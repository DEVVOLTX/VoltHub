/* ============================================================
   VoltHub Roadmaps — data.js
   كل المحتوى هنا. عشان تضيف مجال جديد: زوّد كائن في FIELDS
   بنفس الشكل، وبس. مفيش أي حاجة تانية تتعدل في الكود.
   ============================================================ */

(function () {
  'use strict';

  /* --- مساعدات صغيرة تخلّي كتابة الخطوات قصيرة --- */
  const L = (name, url) => ({ name, url });                 // لينك مصدر
  const S = (title, desc, time, ...links) => ({ title, desc, time, links });


  /* --- أيقونات SVG (مش إيموجي، عشان تظهر على أي جهاز) --- */
  const ICONS = {
    code: '<svg viewBox="0 0 24 24"><path d="M8.5 7 4 12l4.5 5M15.5 7 20 12l-4.5 5M13.6 5l-3.2 14"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3.2 19 6v5.2c0 4.4-3 7.5-7 8.8-4-1.3-7-4.4-7-8.8V6z"/><path d="M9.3 12.1l1.9 1.9 3.7-3.9"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 3.5 13.9 9 19.5 11l-5.6 2L12 18.5 10.1 13 4.5 11 10.1 9z"/><path d="M18 16.5v3M16.5 18h3"/></svg>',
    net: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18.5" r="2.2"/><circle cx="19" cy="18.5" r="2.2"/><path d="M12 7.2v4.3M11 12l-4.6 5M13 12l4.6 5"/></svg>',
    compass: '<svg viewBox="0 0 24 24"><path d="M12 3.5 4.5 20M12 3.5 19.5 20"/><path d="M7.4 13.5h9.2"/><circle cx="12" cy="3.5" r="1.4"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.2-7-9a3.9 3.9 0 0 1 7-2.4A3.9 3.9 0 0 1 19 11c0 4.8-7 9-7 9z"/><path d="M7.5 12h2.6l1.4-2 1.6 4 1.4-2h2.6"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M5 19C5 11 11 6 19 6c0 8-5 13-13 13z"/><path d="M5 19c3-5 6.5-7.5 11-9"/></svg>',
    briefcase: '<svg viewBox="0 0 24 24"><rect x="3.5" y="8" width="17" height="11.5" rx="2"/><path d="M9 8V6.6A1.6 1.6 0 0 1 10.6 5h2.8A1.6 1.6 0 0 1 15 6.6V8M3.5 13.2h17"/></svg>',
    cap: '<svg viewBox="0 0 24 24"><path d="M3 10 12 6l9 4-9 4z"/><path d="M7 12v4.2c0 1.6 2.2 2.8 5 2.8s5-1.2 5-2.8V12"/></svg>',
    wrench: '<svg viewBox="0 0 24 24"><path d="M14.6 3.4a4.6 4.6 0 0 0-3.9 6.9L4 17.1l2.9 2.9 6.8-6.7a4.6 4.6 0 0 0 6-6.2l-2.9 2.9-2.7-2.7z"/></svg>',
    ruler: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="6" rx="1.6"/><path d="M7 9v2.4M11 9v3M15 9v2.4M19 9v3"/></svg>',
    store: '<svg viewBox="0 0 24 24"><path d="M4.5 9.5V19a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V9.5"/><path d="M3 9.5 5 4.5h14l2 5z"/><path d="M9.5 20v-5.5h5V20"/></svg>',
    calc: '<svg viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 7.5h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/></svg>',
    convert: '<svg viewBox="0 0 24 24"><path d="M4 9h13M13 5l4 4-4 4M20 15H7M11 11l-4 4 4 4"/></svg>',
    percent: '<svg viewBox="0 0 24 24"><path d="M6 18 18 6"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.4 2.5 14.2 0 17M12 3.5c-2.5 2.4-2.5 14.2 0 17"/></svg>',
    braces: '<svg viewBox="0 0 24 24"><path d="M9.5 4.5c-2 0-2.5 1-2.5 2.6v2.3c0 1.4-.8 2.2-2 2.6 1.2.4 2 1.2 2 2.6v2.3c0 1.6.5 2.6 2.5 2.6M14.5 4.5c2 0 2.5 1 2.5 2.6v2.3c0 1.4.8 2.2 2 2.6-1.2.4-2 1.2-2 2.6v2.3c0 1.6-.5 2.6-2.5 2.6"/></svg>',
    route: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.4 6h5.1a3 3 0 0 1 0 6H10a3 3 0 0 0 0 6h5.6"/></svg>',
    toolbox: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="11" rx="2"/><path d="M8.5 8V6.2A1.2 1.2 0 0 1 9.7 5h4.6a1.2 1.2 0 0 1 1.2 1.2V8M3 12.5h18"/></svg>',
    file: '<svg viewBox="0 0 24 24"><path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5"/></svg>',
    pen: '<svg viewBox="0 0 24 24"><path d="M4.5 19.5h4L20 8a2.1 2.1 0 0 0-3-3L5.5 16.5z"/><path d="M15.5 6.5l2 2"/></svg>'
  };

  /* --- أدوات عامة للمجالات المهنية بس (كل مجال ليه قايمة أدواته الخاصة، والشفرات مش هنا) --- (بتتنفذ في tools.js) --- */
const TOOLS_BASIC = ['calculator', 'converter', 'percentage', 'datetime', 'digits', 'fuel', 'salarycalc'];

  /* ============================================================
     1) البرمجة
     ============================================================ */
  const programming = {
    id: 'programming',
    name: 'البرمجة',
    en: 'Programming',
    icon: 'code',
    tagline: 'من أول سطر كود لحد ما تنشر مشروع كامل الناس تستخدمه.',
    level: 'مبتدئ لحد شغل',
    duration: 'من 6 لـ 9 شهور',
    tools: ['calculator','datetime','json','cipher'],
    templates: ['readme', 'project-plan', 'cv'],
    phases: [
      {
        title: 'قبل ما تكتب أول سطر',
        note: 'المرحلة دي بتفرق بين واحد بيحفظ كود وواحد فاهم هو بيعمل إيه.',
        steps: [
          S('افهم الإنترنت والويب', 'إيه اللي بيحصل من لحظة ما تكتب رابط لحد ما الصفحة تظهر: DNS، HTTP، المتصفح، السيرفر.',
            '٣ أيام',
            L('MDN: How the web works', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works'),
            L('Khan: Computer Science', 'https://www.khanacademy.org/computing/computer-science')),
          S('خد منهج كامل مش فيديوهات متفرقة', 'CS50x من هارفارد: بيبدأ من الصفر وبيخليك تبني وتفكر زي مبرمج.',
            'شهر',
            L('CS50x', 'https://cs50.harvard.edu/x/')),
          S('اتعلم Git من الأول', 'لازم تعرف تحفظ نسخ من شغلك وترجع لأي نسخة. ده اللي بيشتغله كل الفريق.',
            'أسبوع',
            L('Pro Git (مجاني)', 'https://git-scm.com/book/en/v2'),
            L('GitHub Skills', 'https://docs.github.com/en/get-started'),
            L('مسار Git', 'https://roadmap.sh/git-github')),
          S('اختار مسارك بشكل مبدئي', 'شوف خريطة المسارات وشوف إيه اللي بيشدك: فرونت، باك، موبايل، أو داتا.',
            'يوم',
            L('roadmap.sh', 'https://roadmap.sh/frontend'),
            L('The Odin Project', 'https://www.theodinproject.com/paths/foundations/courses/foundations'))
        ]
      },
      {
        title: 'HTML و CSS',
        note: 'ده اللي بيخلي أي حاجة تبان. الناس بتحكم على شغلك من هنا.',
        steps: [
          S('HTML صح مش ديفات', 'العناصر الدلالية، الفورم، الصور، السيميانتيك، والـ accessibility الأساسي.',
            'أسبوعين',
            L('MDN: Learn Web Development', 'https://developer.mozilla.org/en-US/docs/Learn_web_development')),
          S('CSS: بوكس موديل و Layout', 'الـ box model، Flexbox، Grid، والوحدات. دول ٨٠٪ من أي تصميم.',
            '٣ أسابيع',
            L('freeCodeCamp', 'https://www.freecodecamp.org/learn/')),
          S('اعمل ٣ صفحات حقيقية', 'مش تمرين. صفحة بورتفوليو، لاندينج، وصفحة من تصميم جاهز.',
            'أسبوعين',
            L('Frontend Mentor', 'https://www.frontendmentor.io/')),
          S('اتقن الريسبونسف', 'الموقع لازم يظبط على الموبايل والتابلت والشاشة الكبيرة.',
            'أسبوع',
            L('MDN: Learn Web Development', 'https://developer.mozilla.org/en-US/docs/Learn_web_development'))
        ]
      },
      {
        title: 'JavaScript',
        note: 'اللغة اللي هتشتغل بيها سنين. خدها بالراحة وبعمق.',
        steps: [
          S('أساسيات اللغة', 'المتغيرات، الدوال، المصفوفات، الكائنات، الـ closures، والـ async.',
            'شهر',
            L('javascript.info', 'https://javascript.info/'),
            L('MDN: JS Guide', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide')),
          S('DOM والأحداث', 'اختار عنصر من الصفحة، غيّره، واستجيب لليوزر من غير أي مكتبة.',
            'أسبوعين',
            L('MDN: DOM', 'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction'),
            L('Eloquent JavaScript', 'https://eloquentjavascript.net/')),
          S('اعمل ٥ أدوات صغيرة', 'تودو، حاسبة، مؤقت، آلة بحث، ومدير مصاريف. كلهم بـ localStorage.',
            'أسبوعين',
            L('freeCodeCamp JS', 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures-v8/')),
          S('حل مسائل كل يوم', 'المسائل بتعلّمك تفكير مش حفظ. ابدأ بسيط وزوّد.',
            'مستمر',
            L('Exercism', 'https://exercism.org/tracks/javascript'),
            L('Codewars', 'https://www.codewars.com/'))
        ]
      },
      {
        title: 'اختار اتجاهك',
        note: 'بعد الأساس تختار: فرونت أو باك أو فل ستاك. الأربع خطوات دول بيغطوا الفل ستاك.',
        steps: [
          S('React', 'أشهر مكتبة واجهات. اتعلم الـ components والـ state والـ hooks.',
            'شهر',
            L('React Docs', 'https://react.dev/learn')),
          S('Tailwind CSS', 'بتصمم أسرع بكتير من غير ما تكتب CSS من الصفر كل مرة.',
            'أسبوع',
            L('Tailwind Docs', 'https://tailwindcss.com/docs/installation')),
          S('TypeScript', 'JavaScript بأنواع. أي شركة بتشتغل بيه اليوم.',
            '٢ أسابيع',
            L('TS Handbook', 'https://www.typescriptlang.org/docs/handbook/intro.html')),
          S('Node.js و Express', 'خليك انت السيرفر. بناء API بسيط وربطه بالفرونت.',
            '٣ أسابيع',
            L('Node Learn', 'https://nodejs.org/en/learn'),
            L('Express', 'https://expressjs.com/'))
        ]
      },
      {
        title: 'البيانات والنشر',
        note: 'المشروع اللي بينشر على النت هو اللي بيتحسب في السي في.',
        steps: [
          S('SQL', 'أهم مهارة باك اند. SELECT، JOIN، وتصميم جدولين مترابطين.',
            '٢ أسابيع',
            L('SQLBolt', 'https://sqlbolt.com/'),
            L('PostgreSQL Tutorial', 'https://www.postgresql.org/docs/current/tutorial.html')),
          S('قواعد بيانات NoSQL', 'متى تستخدم MongoDB ومتى تتجنبها.',
            'أسبوع',
            L('MongoDB Start', 'https://www.mongodb.com/docs/manual/tutorial/getting-started/')),
          S('Docker والنشر', 'تحويل مشروعك لحاجة تشتغل في أي مكان، ورفعه على الإنترنت ببلاش.',
            'أسبوعين',
            L('Docker Get Started', 'https://docs.docker.com/get-started/'),
            L('Cloudflare Pages', 'https://developers.cloudflare.com/pages/'),
            L('Vercel Docs', 'https://vercel.com/docs')),
          S('مشروع تخرج + بورتفوليو', 'مشروع كامل بحساب مستخدمين وقاعدة بيانات، ومنشور بلينك.',
            'شهر',
            L('roadmap.sh', 'https://roadmap.sh/'),
            L('NeetCode', 'https://www.neetcode.io/'))
        ]
      }
    ]
  };

  /* ============================================================
     2) الأمن السيبراني
     ============================================================ */
  const cyber = {
    id: 'cyber',
    name: 'الأمن السيبراني',
    en: 'Cybersecurity',
    icon: 'shield',
    tagline: 'من أساسيات الشبكات واللينكس لحد اختبار الاختراق الأخلاقي والشهادة.',
    level: 'مبتدئ لحد محترف',
    duration: 'من 8 لـ 12 شهر',
    tools: ['calculator','converter','cipher','subnet'],
    templates: ['pentest-report', 'security-checklist', 'cv'],
    phases: [
      {
        title: 'الأرضية اللي أي حد لازم يقف عليها',
        note: 'كل اللي بيتكلم عن «هاكر» من غير الأساس ده بيفضل يقلد فيديوهات.',
        steps: [
          S('أساسيات الشبكات', 'IP، بورتات، TCP/UDP، DNS، والـ HTTP. من غيرها مش هتفهم أي هجوم.',
            '٣ أسابيع',
            L('Practical Networking', 'https://www.practicalnetworking.net/'),
            L('DigitalOcean: Networking', 'https://www.digitalocean.com/community/tutorials/an-introduction-to-networking-terminology-interfaces-and-protocols')),
          S('لينكس من سطر الأوامر', '٩٠٪ من شغلك هيبقى تيرمنال: ملفات، صلاحيات، عمليات، ونتورك.',
            'أسبوعين',
            L('Ubuntu CLI Tutorial', 'https://ubuntu.com/tutorials/command-line-for-beginners'),
            L('Linux Commands', 'https://www.digitalocean.com/community/tutorials/linux-commands')),
          S('Bandit (أول وارجيم)', '٣٤ مستوى بيعلّمك اللينكس بالتطبيق. ده أول انتصار حقيقي.',
            '٢ أسابيع',
            L('OverTheWire: Bandit', 'https://overthewire.org/wargames/bandit/')),
          S('بايثون للأتمتة', 'أي حاجة بتعملها بإيدك مرتين، اعملها سكريبت.',
            '٣ أسابيع',
            L('Automate the Boring Stuff', 'https://automatetheboringstuff.com/'),
            L('CS50 Python', 'https://cs50.harvard.edu/python/'))
        ]
      },
      {
        title: 'أساسيات الأمن',
        note: 'تفهم الهجوم عشان تحمي منه، وتفهم المخاطر عشان ترتبها.',
        steps: [
          S('مثلث CIA وأنواع الهجوم', 'السرية والسلامة والتوفر، والفرق بين هجوم ومخاطرة وثغرة.',
            'أسبوع',
            L('TryHackMe', 'https://tryhackme.com/')),
          S('OWASP Top 10', 'أشهر ١٠ ثغرات في تطبيقات الويب. اقرأها بالتفصيل مش سطور.',
            '٢ أسابيع',
            L('OWASP Top 10', 'https://owasp.org/www-project-top-ten/')),
          S('التشفير عملي', 'هاش، تشفير متماثل وغير متماثل، وشهادات. وجرب بنفسك.',
            'أسبوعين',
            L('CryptoHack', 'https://cryptohack.org/'),
            L('CyberChef', 'https://gchq.github.io/CyberChef/')),
          S('تحليل الترافيك', 'تشوف الباكتس بعينك: Wireshark و tcpdump.',
            'أسبوع',
            L('Wireshark Docs', 'https://www.wireshark.org/docs/wsug_html_chunked/'),
            L('tcpdump', 'https://www.tcpdump.org/'))
        ]
      },
      {
        title: 'أمن تطبيقات الويب',
        note: 'ده أكتر مجال مطلوب في السوق العربي والعالمي، وبيبدأ من هنا.',
        steps: [
          S('PortSwigger Academy من الصفر', 'أفضل مصدر مجاني في الدنيا لتعلم أمن الويب. معامل بتجرب فيها بنفسك.',
            'شهر',
            L('Web Security Academy', 'https://portswigger.net/web-security')),
          S('SQL Injection و XSS بإيدك', 'أشهر ثغرتين. لازم تعملهم وتصلحهم في معمل.',
            '٢ أسابيع',
            L('Learning Paths', 'https://portswigger.net/web-security/learning-paths')),
          S('Burp Suite', 'الأداة الأساسية لأي تست ويب: اعتراض، تعديل، وتكرار الطلبات.',
            'أسبوعين',
            L('Web Security Academy', 'https://portswigger.net/web-security/learning-paths')),
          S('picoCTF', 'مسابقات للمبتدئين. أول فلاج بتحسه إدمان.',
            'مستمر',
            L('picoCTF', 'https://picoctf.org/'))
        ]
      },
      {
        title: 'الاختراق في معمل',
        note: 'كله في بيئة قانونية بس. أي حاجة برة المعمل = جريمة.',
        steps: [
          S('Nmap وتعداد الشبكة', 'تعرف إيه الموجود على الشبكة قبل ما تلمسه.',
            'أسبوع',
            L('Nmap Book', 'https://nmap.org/book/man.html')),
          S('Kali Linux', 'توزيعة فيها الأدوات كلها. اتعلم تنظم بيئتك.',
            'أسبوع',
            L('Kali Docs', 'https://www.kali.org/docs/')),
          S('HackTheBox Academy', 'مسارات مرتبة من الصفر بمعامل حقيقية.',
            'شهرين',
            L('HTB Academy', 'https://academy.hackthebox.com/'),
            L('HackTheBox', 'https://www.hackthebox.com/')),
          S('مكتبة الحمولات', 'PayloadsAllTheThings و Exploit-DB: مرجع لكل ثغرة.',
            'مستمر',
            L('PayloadsAllTheThings', 'https://github.com/swisskyrepo/PayloadsAllTheThings'),
            L('Exploit-DB', 'https://www.exploit-db.com/'))
        ]
      },
      {
        title: 'الدفاع والشهادة',
        note: 'الشركات بتوظف اللي بيعرف يحمي، مش بس اللي بيعرف يهجم.',
        steps: [
          S('MITRE ATT&CK', 'خريطة تكتيكات المهاجمين. بتستخدمها الفرق الدفاعية كلها.',
            'أسبوع',
            L('MITRE ATT&CK', 'https://attack.mitre.org/')),
          S('Blue Team و SIEM', 'لوجات، تنبيهات، وتحقيق في حادثة. ده شغل SOC Analyst.',
            'شهر',
            L('SANS', 'https://www.sans.org/'),
            L('OWASP WSTG', 'https://owasp.org/www-project-web-security-testing-guide/')),
          S('Security+ مع Professor Messer', 'أشهر شهادة دخول للسوق، وكورسها مجاني على يوتيوب.',
            'شهرين',
            L('Security+ SY0-701', 'https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-comptia-security-plus-course/')),
          S('الأخلاق والقانون', 'اتعلم الاختبار الأخلاقي: تصريح مكتوب، نطاق محدد، وسرية. غير كده مفيش شغل.',
            'مستمر',
            L('OffSec', 'https://www.offsec.com/'),
            L('TryHackMe', 'https://tryhackme.com/'))
        ]
      }
    ]
  };

  /* ============================================================
     3) الذكاء الاصطناعي
     ============================================================ */
  const ai = {
    id: 'ai',
    name: 'الذكاء الاصطناعي',
    en: 'Artificial Intelligence',
    icon: 'spark',
    tagline: 'من الرياضيات والبايثون لحد بناء وكيل شغال بموديل LLM.',
    level: 'مبتدئ لحد بناء أنظمة',
    duration: 'من 8 لـ 12 شهر',
    tools: ['calculator','percentage','datetime','json'],
    templates: ['ml-experiment', 'dataset-card', 'cv'],
    phases: [
      {
        title: 'الأساس: رياضة وبايثون',
        note: 'اللي بيقفز على الموديلات من غير الأساس بيبقى نسّاخ.',
        steps: [
          S('بايثون للداتا', 'لغة المجال. متغيرات، دوال، ملفات، ومكتبات.',
            'شهر',
            L('CS50 Python', 'https://cs50.harvard.edu/python/')),
          S('الجبر الخطي', 'المصفوفات والضرب والاتجاهات. ده اللي الموديل بيعمله فعليًا.',
            '٣ أسابيع',
            L('Khan: Linear Algebra', 'https://www.khanacademy.org/math/linear-algebra'),
            L('3Blue1Brown', 'https://www.3blue1brown.com/topics/neural-networks')),
          S('الإحصاء والاحتمالات', 'متوسط، توزيع، ارتباط، ودلالة. من غيرهم مش هتفهم النتائج.',
            '٣ أسابيع',
            L('Khan: Statistics', 'https://www.khanacademy.org/math/statistics-probability')),
          S('NumPy و Pandas', 'التعامل مع الأرقام والجداول. ٨٠٪ من الشغل اليومي.',
            '٢ أسابيع',
            L('NumPy', 'https://numpy.org/learn/'),
            L('Pandas 10 min', 'https://pandas.pydata.org/docs/user_guide/10min.html'))
        ]
      },
      {
        title: 'تعلم الآلة',
        note: 'ابدأ بالموديلات البسيطة. أغلب المشاكل الحقيقية بتتحل بيها.',
        steps: [
          S('Google ML Crash Course', 'كورس مجاني مرتب من جوجل: من الانحدار للشبكات.',
            'شهر',
            L('ML Crash Course', 'https://developers.google.com/machine-learning/crash-course')),
          S('scikit-learn', 'المكتبة اللي هتستخدمها في كل مشروع ML تقليدي.',
            '٣ أسابيع',
            L('Getting Started', 'https://scikit-learn.org/stable/getting_started.html')),
          S('Kaggle Learn + Titanic', 'أول مسابقة حقيقية. توقع ناجين من بيانات فعلية.',
            'أسبوعين',
            L('Kaggle Learn', 'https://www.kaggle.com/learn')),
          S('مشروع توقع كامل', 'داتا حقيقية، تنظيف، موديل، وتقييم. مع دفتر ملاحظات موثّق.',
            'شهر',
            L('ISLR (مجاني)', 'https://www.statlearning.com/'))
        ]
      },
      {
        title: 'التعلم العميق',
        note: 'هنا تبدأ تفهم ChatGPT من جوّه.',
        steps: [
          S('الشبكات العصبية بالبصريات', 'سلسلة 3Blue1Brown بتخليك تشوف اللي بيحصل مش تحفظه.',
            'أسبوع',
            L('Neural Networks', 'https://www.3blue1brown.com/topics/neural-networks')),
          S('PyTorch من الأول', 'المكتبة اللي كل الأبحاث الحديثة بتستخدمها.',
            'شهر',
            L('PyTorch Basics', 'https://pytorch.org/tutorials/beginner/basics/intro.html')),
          S('Karpathy: Zero to Hero', 'تبني GPT من الصفر بكود حقيقي. أفضل كورس في المجال.',
            'شهر',
            L('Zero to Hero', 'https://karpathy.ai/zero-to-hero.html'),
            L('Karpathy', 'https://www.youtube.com/@AndrejKarpathy')),
          S('fast.ai عملي', 'التعلم بالأسلوب العملي: موديل شغال من أول أسبوع.',
            'شهر',
            L('Practical Deep Learning', 'https://course.fast.ai/'))
        ]
      },
      {
        title: 'LLMs والوكلاء',
        note: 'ده السوق الحالي: موديلات جاهزة، برومبت، ووكلاء بيشتغلوا لوحدهم.',
        steps: [
          S('كيف يعمل Transformer', 'الشرح البصري الأشهر: attention خطوة بخطوة.',
            'أسبوع',
            L('Illustrated Transformer', 'https://jalammar.github.io/illustrated-transformer/')),
          S('Hugging Face LLM Course', 'تشغيل وتدريب وتقييم الموديلات المفتوحة.',
            'شهر',
            L('LLM Course', 'https://huggingface.co/learn/llm-course'),
            L('Transformers Docs', 'https://huggingface.co/docs/transformers/index')),
          S('هندسة البرومبت', 'الفرق بين نتيجة فاشلة ونتيجة ممتازة غالبًا في الصياغة والبنية.',
            '٢ أسابيع',
            L('Prompting Guide', 'https://www.promptingguide.ai/'),
            L('Anthropic: Prompt Eng.', 'https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview')),
          S('ابنِ وكيل بـ Gemini + MCP', 'API + أدوات + ذاكرة. ده اللي بيتدفع فيه فلوس اليوم.',
            'شهر',
            L('Gemini API', 'https://ai.google.dev/gemini-api/docs'),
            L('MCP', 'https://modelcontextprotocol.io/'))
        ]
      },
      {
        title: 'تشغيل ونشر',
        note: 'المشروع المنشور هو الفرق بين «اتعلمت» و«بشتغل».',
        steps: [
          S('موديلات محلية بـ Ollama', 'شغّل موديل على جهازك من غير نت ومن غير فلوس.',
            'أسبوع',
            L('Ollama', 'https://ollama.com/')),
          S('LangChain', 'ربط الموديل بأدوات وبيانات وذاكرة في تطبيق واحد.',
            '٣ أسابيع',
            L('LangChain Tutorials', 'https://python.langchain.com/docs/tutorials/')),
          S('المرجع النظري', 'Mathematics for Machine Learning: لما تحتاج تفهم اللي وراء المعادلة.',
            'مرجع',
            L('MML Book', 'https://mml-book.github.io/')),
          S('مشروع نهائي كامل', 'تطبيق AI حقيقي: واجهة + موديل + بيانات + نشر.',
            'شهر',
            L('Kaggle Learn', 'https://www.kaggle.com/learn'),
            L('Hugging Face', 'https://huggingface.co/learn'))
        ]
      }
    ]
  };

  /* ============================================================
     4) الشبكات
     ============================================================ */
  const networks = {
    id: 'networks',
    name: 'الشبكات',
    en: 'Networking',
    icon: 'net',
    tagline: 'من الكابل والراوتر لحد CCNA ومعمل كامل بإيدك.',
    level: 'مبتدئ لحد CCNA',
    duration: 'من 6 لـ 9 شهور',
    tools: ['calculator','converter','subnet'],
    templates: ['network-doc', 'ip-plan', 'cv'],
    phases: [
      {
        title: 'أساسيات الشبكة',
        note: 'الشبكات بتتفهم بالرسم والتجربة، مش بالحفظ.',
        steps: [
          S('إيه هي الشبكة', 'من كابلين متوصلين بشبكة عالمية: الأجهزة، الأدوار، والمصطلحات.',
            'أسبوع',
            L('DigitalOcean: Networking', 'https://www.digitalocean.com/community/tutorials/an-introduction-to-networking-terminology-interfaces-and-protocols'),
            L('Practical Networking', 'https://www.practicalnetworking.net/')),
          S('OSI و TCP/IP', 'الطبقات وإزاي البيانات بتتغلف وتتفك. أهم مفهوم في المجال.',
            '٢ أسابيع',
            L('Network Fundamentals', 'https://www.networkacademy.io/ccna/network-fundamentals')),
          S('الأجهزة والكابلات', 'سويتش، راوتر، أكسس بوينت، والفروق العملية بينهم.',
            'أسبوع',
            L('Cisco NetAcad', 'https://www.netacad.com/courses/networking-basics')),
          S('أول لاب Packet Tracer', 'توصل جهازين وتخليهم يتكلموا. من هنا بتبدأ.',
            'أسبوع',
            L('Cisco NetAcad', 'https://www.netacad.com/'))
        ]
      },
      {
        title: 'IP والـ Subnetting',
        note: 'أكتر حاجة بتفرق بين واحد فاهم وواحد حافظ.',
        steps: [
          S('IPv4 و Subnetting', 'القناع، الشبكة، البث، وعدد الأجهزة. اتعلمها بالورقة والقلم.',
            '٣ أسابيع',
            L('Subnetting Guide', 'https://www.practicalnetworking.net/stand-alone/subnetting/'),
            L('SubnetIPv4', 'https://subnetipv4.com/')),
          S('NAT والعناوين الخاصة', 'ليه ١٩٢.١٦٨ مش بتظهر على النت، وإزاي الراوتر بيخبيها.',
            'أسبوع',
            L('RFC 1918', 'https://www.rfc-editor.org/rfc/rfc1918')),
          S('IPv6', 'العنوان الجديد، ليه موجود، والفرق في التصميم.',
            'أسبوع',
            L('RFC 8200', 'https://www.rfc-editor.org/rfc/rfc8200')),
          S('تدريبات يومية', '١٠ مسائل subnetting في اليوم لحد ما تبقى غريزة.',
            'مستمر',
            L('SubnetIPv4', 'https://subnetipv4.com/'))
        ]
      },
      {
        title: 'السويتشنج والراوتينج',
        note: 'قلب شغل الشبكات، وده اللي CCNA بيسأل عليه.',
        steps: [
          S('VLAN و Trunk', 'تقسم شبكة واحدة لشبكات منطقية، وتربطهم بترنك.',
            '٢ أسابيع',
            L('CCNA Fundamentals', 'https://www.networkacademy.io/ccna/network-fundamentals')),
          S('Static Routing', 'تعريف الراوت وإزاي الراوتر بيختار الطريق.',
            'أسبوعين',
            L('CCNA Course', 'https://www.networkacademy.io/ccna')),
          S('OSPF', 'أشهر بروتوكول راوتنج ديناميكي. اتعمله لاب.',
            '٣ أسابيع',
            L('CCNA Course', 'https://www.networkacademy.io/ccna')),
          S('DNS و DHCP', 'الخدمتين اللي من غيرهم مفيش شبكة شغالة.',
            'أسبوع',
            L('RFC 1035 (DNS)', 'https://www.rfc-editor.org/rfc/rfc1035'),
            L('Practical Networking', 'https://www.practicalnetworking.net/'))
        ]
      },
      {
        title: 'أمن الشبكات',
        note: 'الشبكة اللي مش مؤمّنة مش شبكة، دي مشكلة.',
        steps: [
          S('ACL و Port Security', 'تحكم مين يعدي ومين يتوقف على مستوى السويتش والراوتر.',
            '٢ أسابيع',
            L('CCNA Course', 'https://www.networkacademy.io/ccna')),
          S('الواي فاي', 'WPA2 و WPA3، وإزاي تأمّن شبكة لاسلكية صح.',
            'أسبوع',
            L('Cisco NetAcad', 'https://www.netacad.com/')),
          S('VPN و TLS', 'التشفير في الشبكة: من الفكرة للبروتوكول.',
            'أسبوع',
            L('RFC 8446 (TLS 1.3)', 'https://www.rfc-editor.org/rfc/rfc8446')),
          S('Wireshark عملي', 'تشوف الباكت وتفهم كل طبقة بتحصل فيها إيه.',
            'أسبوعين',
            L('Wireshark User Guide', 'https://www.wireshark.org/docs/wsug_html_chunked/'),
            L('NetworkChuck', 'https://www.youtube.com/@NetworkChuck'))
        ]
      },
      {
        title: 'الشهادة والوظيفة',
        note: 'CCNA هي أقصر طريق لوظيفة شبكات في مصر والخليج.',
        steps: [
          S('Network+ كتمهيد', 'لو حاسس إن الأساس لخبط، الكورس ده بيرتبه.',
            'شهر',
            L('Professor Messer N10-009', 'https://professormesser.com/network-plus/n10-009/n10-009-course/')),
          S('CCNA', 'الشهادة المطلوبة فعليًا في إعلانات الوظائف.',
            'شهرين',
            L('Cisco NetAcad', 'https://www.netacad.com/'),
            L('NetworkAcademy CCNA', 'https://www.networkacademy.io/ccna')),
          S('معمل بيتي', 'Packet Tracer أو أجهزة مستعملة. اللاب هو اللي بيثبت الفهم.',
            'مستمر',
            L('Cisco NetAcad', 'https://www.netacad.com/')),
          S('مشروع توثيق شبكة', 'ارسم ووثّق شبكة كاملة: عناوين، VLANs، راوتنج، وخطة أمان.',
            'أسبوعين',
            L('CCNA Course', 'https://www.networkacademy.io/ccna'))
        ]
      }
    ]
  };

  /* ============================================================
     5) الفايب كودينج
     ============================================================ */
  const vibe = {
    id: 'vibe',
    name: 'الفايب كودينج',
    en: 'Vibe Coding',
    icon: 'wand',
    tagline: 'أدوات AI بتبني معاك، وانت اللي بتخطط وتراجع وتفهم اللي اتكتب.',
    level: 'من الصفر',
    duration: 'من شهر لـ ٣ شهور',
    tools: ['calculator','json'],
    templates: ['context-doc', 'readme', 'project-plan'],
    phases: [
      {
        title: 'الفكرة قبل الأداة',
        note: 'الفايب كودينج بيفشل لما الفكرة تبقى سايبة، مش لما الأداة تبقى ضعيفة.',
        steps: [
          S('اكتب MVP في سطرين', 'المشكلة، مين المستخدم، وأقل حاجة تخلي الحاجة شغالة. ده اللي هتقيس بيه كل طلب من الـ AI.',
            'يوم',
            L('roadmap.sh: Vibe Coding', 'https://roadmap.sh/vibe-coding')),
          S('اتعلم تقرا كود مش تكتبه بس', 'لو مش فاهم اللي الـ AI كتبه، مش هتعرف تصلحه ولا تأمّنه. الأساسيات مش رفاهية.',
            'أسبوعين',
            L('MDN: Learn JavaScript', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting'),
            L('javascript.info', 'https://javascript.info/')),
          S('اختار ستاك مشهور', 'الستاك المشهور الـ AI بيتقنه أكتر، والمشاكل بتتحل أسرع لأن فيه أمثلة كتير على النت.',
            'يوم',
            L('roadmap.sh: Full Stack', 'https://roadmap.sh/full-stack'))
        ]
      },
      {
        title: 'الأدوات',
        note: 'أداة واحدة واتقنها أحسن من خمس أدوات بتجربهم.',
        steps: [
          S('Claude Code في التيرمنال', 'أداة بتشتغل في المشروع نفسه: بتقرا الملفات وتعدل وتشغّل الأوامر. ابدأ بمشروع صغير.',
            'أسبوع',
            L('Claude Code docs', 'https://docs.anthropic.com/en/docs/claude-code/overview')),
          S('Cursor كمحرر', 'محرر كود جواه AI: تعديل داخل الملف، وفهم المشروع كله.',
            'أسبوع',
            L('Cursor docs', 'https://docs.cursor.com/')),
          S('اعمل ملف سياق للمشروع', 'ملف فيه الستاك والقواعد واللي ممنوع. كل أداة ليها اسم للملف ده (CLAUDE.md أو .cursorrules).',
            'يوم',
            L('roadmap.sh: Vibe Coding', 'https://roadmap.sh/vibe-coding'))
        ]
      },
      {
        title: 'البرومبتنج',
        note: 'الفرق بين مشروع شغال ومشروع بايظ غالبًا في صياغة الطلب.',
        steps: [
          S('مهمة واحدة في المرة', 'ماتطلبش خمس حاجات مع بعض. طلب صغير، راجعه، بعدين اللي بعده.',
            'مستمر',
            L('Prompt Engineering Guide', 'https://www.promptingguide.ai/')),
          S('وريه بدل ما توصفله', 'موك أب، صورة، مثال كود، أو ملف مرجعي. الوصف الغامض بيرجع كود غامض.',
            'مستمر',
            L('Google Prompting Essentials', 'https://www.coursera.org/specializations/prompting-essentials-google')),
          S('قول له إيه اللي ميعملهوش', 'القيود أهم من الطلبات: متعملش ملف جديد، متغيرش الستاك، متلمسش الستايل.',
            'مستمر',
            L('Prompt Engineering Guide', 'https://www.promptingguide.ai/')),
          S('خليه يخطط قبل ما يكتب', 'في المشاكل الكبيرة اطلب خطة الأول، راجعها، وبعدين قوله ينفّذ.',
            'مستمر',
            L('DeepLearning.AI: Prompt Engineering', 'https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/'))
        ]
      },
      {
        title: 'الجودة والتحكم',
        note: 'الـ AI بيمشي بأقل مجهود: بيزوّد كود وبيكبر الملفات. انت اللي بتنضف.',
        steps: [
          S('Git بعد كل خطوة شغالة', 'commit مع رسالة واضحة بعد كل فيتشر. ده زرار الرجوع بتاعك.',
            'مستمر',
            L('Pro Git (مجاني)', 'https://git-scm.com/book/en/v2')),
          S('اطلب اختبارات', 'خليه يكتب test بسيط مع كل فيتشر. ولما تلاقي باج، خليه يكتب test بيفشل الأول وبعدين يصلح.',
            'مستمر',
            L('pytest docs', 'https://docs.pytest.org/en/stable/')),
          S('جلسة تنضيف كود كل فترة', 'اطلب منه يقسّم الملفات الكبيرة ويشيل الكود الميت. من غير كده المشروع بيتحول لطبق مكرونة.',
            'كل أسبوع',
            L('roadmap.sh: Vibe Coding', 'https://roadmap.sh/vibe-coding')),
          S('وثّق اللي بتكرره', 'كل تعليمة بتقولها كل مرة، حطها في ملف السياق. ده بيوفر وقت وبيقلل الغلط.',
            'مستمر',
            L('Claude Code docs', 'https://docs.anthropic.com/en/docs/claude-code/overview'))
        ]
      },
      {
        title: 'الأمان والنشر',
        note: 'الحاجات اللي بتتنسى. وهي اللي بتوجع بعدين.',
        steps: [
          S('مفيش سيكرتس في الكود', 'المفاتيح في .env والـ .env في .gitignore. الـ AI بيحطها في الكود لو ماقلتهوش.',
            'يوم',
            L('OWASP Top 10', 'https://owasp.org/www-project-top-ten/')),
          S('راجع قبل ما تنشر', 'اطلب منه security review، وبعدها جرّب انت بنفسك: سجّل، ادخل، اعمل حساب غلط.',
            'قبل كل نشر',
            L('OWASP Top 10', 'https://owasp.org/www-project-top-ten/')),
          S('انشر ببلاش', 'Cloudflare Pages أو Vercel: اربط الريبو وخلاص، كل push بيتنشر لوحده.',
            'يوم',
            L('Cloudflare Pages', 'https://developers.cloudflare.com/pages/')),
          S('اعرف امتى تسيب الفايب', 'الدفع، البيانات الحساسة، والصلاحيات: دي حاجات محتاجة كود انت فاهمه سطر بسطر.',
            'مستمر',
            L('OWASP Top 10', 'https://owasp.org/www-project-top-ten/'))
        ]
      }
    ]
  };

  /* ============================================================
     6) تعلم الآلة
     ============================================================ */
  const ml = {
    id: 'ml',
    name: 'تعلم الآلة',
    en: 'Machine Learning',
    icon: 'brain',
    tagline: 'من الرياضة والبايثون لحد موديل بيفهم داتا حقيقية.',
    level: 'محتاج بايثون أساسي',
    duration: 'من ٨ لـ ١٢ شهر',
    tools: ['calculator','percentage','converter'],
    templates: ['ml-experiment', 'dataset-card', 'cv'],
    phases: [
      {
        title: 'الأساس الرياضي',
        note: 'اللي بيقفز على الموديلات من غير أساس بيبقى نسّاخ، وأول داتا جديدة بيتلخبط.',
        steps: [
          S('التفاضل والتدرج', 'المشتقة والتدرج (gradient) هو اللي الموديل بيتعلم بيه فعليًا.',
            'أسبوعين',
            L('3Blue1Brown: Calculus', 'https://www.3blue1brown.com/topics/calculus'),
            L('Mathematics for ML (كتاب مجاني)', 'https://mml-book.github.io/')),
          S('الجبر الخطي', 'مصفوفات، ضرب، قيم ذاتية. الداتا كلها مصفوفات في الآخر.',
            'أسبوعين',
            L('Mathematics for ML (كتاب مجاني)', 'https://mml-book.github.io/')),
          S('الاحتمالات', 'توزيعات، Bayes، متغير عشوائي. ده لغة عدم اليقين.',
            'أسبوعين',
            L('An Introduction to Statistical Learning', 'https://www.statlearning.com/')),
          S('الإحصاء العملي', 'متوسط، انحراف، ارتباط، واختبار فرض. اللي هتستخدمه في تحليل النتايج.',
            'أسبوعين',
            L('An Introduction to Statistical Learning', 'https://www.statlearning.com/'))
        ]
      },
      {
        title: 'بايثون والداتا',
        note: '٧٠٪ من شغل تعلم الآلة تنضيف داتا. ده مش الجزء الممل، ده الجزء اللي بيفرق.',
        steps: [
          S('NumPy و Pandas', 'التعامل مع المصفوفات والجداول. الاتنين دول هتشغلهم كل يوم.',
            'أسبوعين',
            L('NumPy quickstart', 'https://numpy.org/doc/stable/user/quickstart.html'),
            L('Kaggle: Pandas', 'https://www.kaggle.com/learn/pandas')),
          S('تنضيف الداتا', 'قيم ناقصة، تكرارات، أنواع غلط، وشواذ. اتعلمها على داتا حقيقية.',
            'أسبوعين',
            L('Kaggle: Data Cleaning', 'https://www.kaggle.com/learn/data-cleaning')),
          S('رسم وفهم الداتا', 'قبل أي موديل: شوف الداتا. توزيع، علاقات، وشواذ.',
            'أسبوع',
            L('Kaggle: Data Visualization', 'https://www.kaggle.com/learn/data-visualization')),
          S('تجهيز الأعمدة', 'Scaling، ترميز المتغيرات النصية، واختيار الأعمدة المفيدة.',
            'أسبوعين',
            L('scikit-learn: Preprocessing', 'https://scikit-learn.org/stable/modules/preprocessing.html'))
        ]
      },
      {
        title: 'أساسيات تعلم الآلة',
        note: 'المرحلة دي بتفصل اللي فاهم عن اللي بيجرب عشوائي.',
        steps: [
          S('أنواع التعلم', 'مُشرَف، غير مُشرَف، معزز. ومتى تستخدم كل نوع.',
            'أسبوع',
            L('Google ML Crash Course', 'https://developers.google.com/machine-learning/crash-course')),
          S('تقسيم الداتا صح', 'train/validation/test. الغلط هنا معناه إنك بتغش نفسك وبتفرح برقم مش حقيقي.',
            'يومين',
            L('scikit-learn: Cross-validation', 'https://scikit-learn.org/stable/modules/cross_validation.html')),
          S('Overfitting', 'أهم مفهوم في المجال. الموديل بيحفظ الداتا بدل ما يتعلم منها.',
            'أسبوع',
            L('Google: Overfitting', 'https://developers.google.com/machine-learning/crash-course/overfitting/overfitting')),
          S('موديلك الأول', 'fit و predict على داتاسة صغيرة بـ scikit-learn. من غير ما تفهم كل سطر، بس خلّيه يشتغل.',
            'أسبوع',
            L('scikit-learn: Getting Started', 'https://scikit-learn.org/stable/getting_started.html'))
        ]
      },
      {
        title: 'الموديلات',
        note: 'مش محتاج تعرف كل موديل، محتاج تعرف تختار وتقيس.',
        steps: [
          S('الانحدار الخطي واللوجستي', 'أبسط وأهم اتنين. ابدأ بيهم قبل أي حاجة معقدة.',
            'أسبوعين',
            L('scikit-learn: Linear Models', 'https://scikit-learn.org/stable/modules/linear_model.html')),
          S('شجر القرار والـ Ensembles', 'Random Forest و XGBoost: أقوى حلول الجداول العادية.',
            'أسبوعين',
            L('XGBoost docs', 'https://xgboost.readthedocs.io/en/stable/')),
          S('التجميع', 'K-Means و DBSCAN لما ميكونش عندك إجابات جاهزة.',
            'أسبوع',
            L('scikit-learn: Clustering', 'https://scikit-learn.org/stable/modules/clustering.html')),
          S('الشبكات العصبية', 'الأساس اللي عليه الديب ليرنينج والـ LLMs.',
            'شهر',
            L('Dive into Deep Learning (كتاب مجاني)', 'https://d2l.ai/'))
        ]
      },
      {
        title: 'التقييم والمشروع',
        note: 'الموديل اللي مش منشور مش موجود. والموديل اللي مش مقيس مش موديل.',
        steps: [
          S('المقاييس', 'accuracy مش كل حاجة: precision، recall، F1، ROC-AUC. كل واحدة بتحكي حاجة.',
            'أسبوع',
            L('scikit-learn: Model evaluation', 'https://scikit-learn.org/stable/modules/model_evaluation.html')),
          S('التحقق المتقاطع والضبط', 'cross-validation و GridSearch بدل التخمين.',
            'أسبوع',
            L('scikit-learn: Grid search', 'https://scikit-learn.org/stable/modules/grid_search.html')),
          S('مشروع كامل', 'داتا خام → تنضيف → موديل → تقييم → تقرير. ده اللي بيتحسب في السي في.',
            'شهر',
            L('Kaggle Competitions', 'https://www.kaggle.com/competitions')),
          S('النشر', 'واجهة صغيرة بـ Streamlit أو API بـ FastAPI، ومنشورة بلينك.',
            'أسبوعين',
            L('Streamlit docs', 'https://docs.streamlit.io/'))
        ]
      }
    ]
  };

  /* ============================================================
     7) مسابقات CTF
     ============================================================ */
  const ctf = {
    id: 'ctf',
    name: 'مسابقات CTF',
    en: 'Capture The Flag',
    icon: 'flag',
    tagline: 'تتعلم الأمن باللعب: تحديات حقيقية بتحلها وتاخد فلاج.',
    level: 'مبتدئ',
    duration: 'من ٣ لـ ٦ شهور',
    tools: ['calculator','converter','cipher','subnet'],
    templates: ['ctf-writeup', 'security-checklist', 'cv'],
    phases: [
      {
        title: 'قبل ما تلعب',
        note: 'أغلب اللي بيبدأ CTF بيقف عند أول تحدي لأنه مش مرتاح في التيرمنال.',
        steps: [
          S('إيه هو CTF', 'تحديات في فئات: ويب، تشفير، فورنسيكس، ريفيرس، pwn، OSINT. كل تحدي فيه فلاج بتقدمه.',
            'يوم',
            L('CTFtime', 'https://ctftime.org/'),
            L('picoCTF', 'https://picoctf.org/')),
          S('لينكس والطرفية', 'هتشتغل في تيرمنال طول الوقت. ابدأ من Bandit: تمارين مرتبة بالمستوى.',
            'أسبوعين',
            L('OverTheWire: Bandit', 'https://overthewire.org/wargames/bandit/'),
            L('Linux Journey', 'https://linuxjourney.com/')),
          S('بايثون للسكريبتات', 'أي حاجة بتكررها اكتبها سكريبت. ده اللي بيفرق في المسابقات.',
            'أسبوعين',
            L('Automate the Boring Stuff (مجاني)', 'https://automatetheboringstuff.com/'))
        ]
      },
      {
        title: 'أدوات الشنطة',
        note: 'أدوات قليلة بتعرفها كويس أحسن من عشرين أداة بتفتحهم وتقفلهم.',
        steps: [
          S('CyberChef', 'فك تشفير وتحويلات (Base64، Hex، XOR) من غير كود. أسرع أداة في التحديات السريعة.',
            'يوم',
            L('CyberChef', 'https://gchq.github.io/CyberChef/')),
          S('Burp Suite', 'أهم أداة ويب: بتعدّل الريكوست وتشوف الريسبونس.',
            'أسبوع',
            L('PortSwigger Academy', 'https://portswigger.net/web-security')),
          S('Wireshark و strings', 'تحليل باكيتس وملفات، وتلاقي نص مخفي جوه ملف.',
            'أسبوع',
            L('Wireshark docs', 'https://www.wireshark.org/docs/')),
          S('pwntools', 'مكتبة بايثون لتحديـات pwn: بتكلم البرنامج وتتحكم في الذاكرة.',
            'أسبوع',
            L('pwntools docs', 'https://docs.pwntools.com/en/stable/'))
        ]
      },
      {
        title: 'الفئات واحدة واحدة',
        note: 'اختار فئتين واتقنهم. اللي بيحاول في كل حاجة بيفضل متوسط في كل حاجة.',
        steps: [
          S('الويب', 'SQLi، XSS، SSRF، IDOR. أفضل مكان للتمرين: لابات PortSwigger المجانية.',
            'شهر',
            L('PortSwigger: All labs', 'https://portswigger.net/web-security/all-labs')),
          S('التشفير', 'XOR، تشفير قديم، RSA ضعيف. تحديات CryptoHack مرتبة من الصفر.',
            'شهر',
            L('CryptoHack', 'https://cryptohack.org/')),
          S('الفورنسيكس', 'صور وملفات مضغوطة و metadata و pcap. الأدوات: strings و binwalk و Wireshark.',
            'أسبوعين',
            L('HackTricks', 'https://book.hacktricks.wiki/')),
          S('الريفيرس', 'تفكيك برنامج وفهمه من غير سورس. Ghidra ببلاش من NSA.',
            'شهر',
            L('Ghidra', 'https://ghidra-sre.org/'))
        ]
      },
      {
        title: 'ابدأ تلعب',
        note: 'مش هتتعلم CTF من غير ما تلعب CTF.',
        steps: [
          S('picoCTF', 'أحسن مكان للبداية: تحديات مرتبة بالمستوى ومكتوبة للمبتدئين.',
            'شهر',
            L('picoCTF', 'https://picoctf.org/')),
          S('TryHackMe', 'غرف موجهة خطوة بخطوة، وفيها مسار Pre Security.',
            'شهر',
            L('TryHackMe', 'https://tryhackme.com/')),
          S('Hack The Box', 'ماكينات أصعب. روحلها بعد ما تبقى مرتاح في الأساسيات.',
            'بعد ٣ شهور',
            L('Hack The Box', 'https://www.hackthebox.com/')),
          S('pwn.college', 'تعلم pwn والذاكرة بشكل أكاديمي مجاني من ASU.',
            'شهر',
            L('pwn.college', 'https://pwn.college/'))
        ]
      },
      {
        title: 'الفريق والكتابة',
        note: 'الـ writeup هو اللي بيحوّل اللعب لخبرة تتحسب.',
        steps: [
          S('اكتب writeup لكل تحدي', 'حتى اللي حليته بسرعة. اشرح الفكرة والأداة والخطوات.',
            'مع كل تحدي',
            L('CTF writeups على GitHub', 'https://github.com/topics/ctf-writeups')),
          S('ادخل فريق', 'CTFtime فيه فرق بتقبل مبتدئين، والمسابقات الجماعية بتعلم أسرع.',
            'مستمر',
            L('CTFtime', 'https://ctftime.org/')),
          S('قواعد اللعب', 'كل حاجة في lab أو مسابقة. أي نظام حقيقي من غير إذن = جريمة.',
            'مستمر',
            L('OWASP WSTG', 'https://owasp.org/www-project-web-security-testing-guide/'))
        ]
      }
    ]
  };

  /* ============================================================
     8) الباك إند
     ============================================================ */
  const backend = {
    id: 'backend',
    name: 'الباك إند',
    en: 'Backend',
    icon: 'server',
    tagline: 'السيرفر وقواعد البيانات والـ APIs اللي الواجهة بتتكلم معاها.',
    level: 'بعد أساسيات لغة',
    duration: 'من ٦ لـ ٩ شهور',
    tools: ['calculator','datetime','json','cipher'],
    templates: ['readme', 'project-plan', 'cv'],
    phases: [
      {
        title: 'الإنترنت والويب',
        note: 'مش هتصلح حاجة مش فاهم هي بتشتغل إزاي.',
        steps: [
          S('HTTP من جوه', 'methods، status codes، headers، وbody. كل حاجة في الباك إند HTTP في الآخر.',
            'أسبوع',
            L('MDN: HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP')),
          S('DNS والاستضافة', 'الاسم بيتحول لـ IP إزاي، والسيرفر بيستضيف إيه.',
            'يومين',
            L('Cloudflare: What is DNS', 'https://www.cloudflare.com/learning/dns/what-is-dns/')),
          S('المتصفح بيرندر إزاي', 'عشان تعرف اللي بيوصل للفرونت واللي بيتحسب على السيرفر.',
            'يومين',
            L('MDN: How the web works', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works'))
        ]
      },
      {
        title: 'اللغة و Git',
        note: 'لغة واحدة واتقنها. اللغات بتتشابه بعد الأولى.',
        steps: [
          S('اختار لغة واتقنها', 'Python أو Node أو Go أو PHP. المهم تعمل بيها حاجة كاملة.',
            'شهرين',
            L('roadmap.sh: Backend', 'https://roadmap.sh/backend')),
          S('Git و GitHub', 'branch، merge، pull request. ده اللي بتشتغل بيه أي شركة.',
            'أسبوع',
            L('Pro Git (مجاني)', 'https://git-scm.com/book/en/v2')),
          S('التيرمنال', 'كل حاجة هتعملها في السيرفر من غير واجهة.',
            'أسبوع',
            L('The Linux Command Line (كتاب مجاني)', 'https://linuxcommand.org/tlcl.php'),
            L('Linux Journey', 'https://linuxjourney.com/'))
        ]
      },
      {
        title: 'قواعد البيانات',
        note: 'أهم مهارة باك إند، وأكتر حاجة بتفرق في المقابلات.',
        steps: [
          S('SQL', 'SELECT، JOIN، GROUP BY. ابدأ بـ SQLBolt وبعدين وثائق PostgreSQL.',
            'شهر',
            L('SQLBolt', 'https://sqlbolt.com/'),
            L('PostgreSQL Tutorial', 'https://www.postgresql.org/docs/current/tutorial.html')),
          S('تصميم الجداول', 'المفاتيح والعلاقات والقواعد (constraints) اللي بتمنع الداتا الغلط.',
            'أسبوعين',
            L('PostgreSQL: Constraints', 'https://www.postgresql.org/docs/current/ddl-constraints.html')),
          S('الفهارس والأداء', 'Index و EXPLAIN، ومشكلة N+1 اللي بتوقع أي API.',
            'أسبوعين',
            L('Use The Index, Luke', 'https://use-the-index-luke.com/')),
          S('Transactions', 'ACID، ومتى تحفظ ومتى ترجع. ده اللي بيمنع الداتا النص مكتوبة.',
            'أسبوع',
            L('PostgreSQL: Transactions', 'https://www.postgresql.org/docs/current/tutorial-transactions.html'))
        ]
      },
      {
        title: 'الـ APIs',
        note: 'الـ API هو المنتج الحقيقي بتاعك.',
        steps: [
          S('REST', 'المسارات والأفعال والحالات. الأساس اللي ٩٠٪ من الشغل عليه.',
            'أسبوعين',
            L('roadmap.sh: API Design', 'https://roadmap.sh/api-design')),
          S('المصادقة', 'Sessions مقابل JWT مقابل OAuth. كل واحدة ليها مكان.',
            'أسبوعين',
            L('OWASP: Authentication', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html')),
          S('التحقق من المدخلات', 'أي حاجة جاية من المستخدم مش موثوقة. حتى لو الفرونت بيمنعها.',
            'أسبوع',
            L('OWASP: Input Validation', 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html'))
        ]
      },
      {
        title: 'الأمان والاختبار',
        note: 'كود من غير اختبارات = خوف من كل تعديل.',
        steps: [
          S('OWASP Top 10', 'أشهر ١٠ ثغرات ويب. اتعرف عليهم وانت بتكتب مش بعدين.',
            'أسبوع',
            L('OWASP Top 10', 'https://owasp.org/www-project-top-ten/')),
          S('اختبارات', 'unit للدوال و integration للـ endpoint. ابدأ بـ pytest أو Jest.',
            'أسبوعين',
            L('pytest docs', 'https://docs.pytest.org/en/stable/')),
          S('السيكرتس والإعدادات', 'مفاتيح وكلمات سر في متغيرات بيئة، مش في الكود.',
            'يوم',
            L('The Twelve-Factor App', 'https://12factor.net/'))
        ]
      },
      {
        title: 'النشر والتوسع',
        note: 'مشروعك لازم يكون على النت بلينك، مش على جهازك.',
        steps: [
          S('Docker', 'تحويل المشروع لحاجة تشتغل في أي مكان بنفس الشكل.',
            'أسبوعين',
            L('Docker: Get Started', 'https://docs.docker.com/get-started/')),
          S('CI/CD', 'كل push بيتعملها build وtest وتنشر لوحدها.',
            'أسبوع',
            L('GitHub Actions docs', 'https://docs.github.com/en/actions')),
          S('الكاش', 'Redis أو CDN. أسرع تحسين هتحسه فورًا.',
            'أسبوع',
            L('Redis docs', 'https://redis.io/docs/')),
          S('مشروع كامل منشور', 'مستخدمين، صلاحيات، قاعدة بيانات، API، وواجهة. ده اللي هيتكلم عنك.',
            'شهر',
            L('roadmap.sh: Backend', 'https://roadmap.sh/backend'))
        ]
      }
    ]
  };

  /* ============================================================
     9) تصميم الـ API
     ============================================================ */
  const apidesign = {
    id: 'apidesign',
    name: 'تصميم الـ API',
    en: 'API Design',
    icon: 'plug',
    tagline: 'تصمم واجهة برمجية الناس تقدر تستخدمها من غير ما تتلكع.',
    level: 'بعد أساسيات الباك إند',
    duration: 'من شهرين لـ ٤ شهور',
    tools: ['calculator','json','cipher'],
    templates: ['api-spec', 'readme', 'project-plan'],
    phases: [
      {
        title: 'أساسيات HTTP',
        note: 'الـ API كله مبني على HTTP. لو ده ضعيف، كل حاجة بعده بتتلخبط.',
        steps: [
          S('الريكوست والريسبونس', 'إيه اللي بيمشي في الطلب وإيه اللي بيرجع.',
            'أسبوع',
            L('MDN: HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP')),
          S('Methods و Status codes', 'استخدم الحالات الصح: 200، 201، 400، 401، 404، 409، 422، 500.',
            'أسبوع',
            L('MDN: HTTP status', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status')),
          S('Headers و Caching', 'Cache-Control و ETag بيوفروا باندويدث وبيخلوا الـ API أسرع.',
            'أسبوع',
            L('MDN: HTTP caching', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching')),
          S('CORS والكوكيز', 'أشهر مصدر أخطاء في الفرونت. افهمه بدل ما تعمل حل عشوائي.',
            'أسبوع',
            L('MDN: CORS', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS'))
        ]
      },
      {
        title: 'الأنماط',
        note: 'مفيش نمط أفضل. فيه نمط أنسب لحالتك.',
        steps: [
          S('REST', 'أشهر نمط: موارد + أفعال HTTP. ابدأ بيه.',
            'أسبوعين',
            L('What is REST?', 'https://restfulapi.net/')),
          S('GraphQL', 'الفرونت بيطلب اللي محتاجه بالظبط. مفيد لو الشاشات كتير ومختلفة.',
            'أسبوعين',
            L('GraphQL: Learn', 'https://graphql.org/learn/')),
          S('gRPC', 'سريع بين الخدمات الداخلية، مش للفرونت.',
            'أسبوع',
            L('gRPC: Introduction', 'https://grpc.io/docs/what-is-grpc/introduction/')),
          S('متى تختار إيه', 'REST للحاجات العادية، GraphQL للفرونت المرن، gRPC للاتصال بين السيرفرات.',
            'يوم',
            L('roadmap.sh: API Design', 'https://roadmap.sh/api-design'))
        ]
      },
      {
        title: 'تصميم نظيف',
        note: 'الـ API اللي الناس بتكرهه هو اللي بيغيّر شكل الريسبونس كل شهر.',
        steps: [
          S('تسمية المسارات', 'أسماء جمع، والأفعال من method مش من الرابط: /users/42/orders.',
            'أسبوع',
            L('Google API Design Guide', 'https://cloud.google.com/apis/design')),
          S('النسخ (Versioning)', 'v1 في المسار، وقاعدة: متكسرش حاجة الناس بتستخدمها.',
            'يوم',
            L('Zalando RESTful Guidelines', 'https://opensource.zalando.com/restful-api-guidelines/')),
          S('Pagination و Filtering', 'limit/offset أو cursor. أي لستة كبيرة لازم تتقسم.',
            'أسبوع',
            L('Zalando RESTful Guidelines', 'https://opensource.zalando.com/restful-api-guidelines/')),
          S('Rate limiting و Idempotency', 'حدد عدد الطلبات، وخلي عمليات الدفع idempotent بـ مفتاح.',
            'أسبوع',
            L('Zalando RESTful Guidelines', 'https://opensource.zalando.com/restful-api-guidelines/'))
        ]
      },
      {
        title: 'الأمان',
        note: 'الـ API مكشوف للعالم. أي ثغرة فيه بتتحسب عليك.',
        steps: [
          S('طرق المصادقة', 'API keys، OAuth 2.0، JWT، sessions. اعرف مين بيستخدم إيه.',
            'أسبوعين',
            L('OAuth 2.0', 'https://oauth.net/2/')),
          S('الصلاحيات', 'RBAC أو ABAC. مين مسموح له يعمل إيه على أنهي مورد.',
            'أسبوع',
            L('OWASP: Authorization', 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html')),
          S('أشهر ثغرات الـ API', 'BOLA و broken auth أول اتنين في القائمة.',
            'أسبوع',
            L('OWASP API Security Top 10', 'https://owasp.org/API-Security/editions/2023/en/0x11-t10/')),
          S('التحقق من المدخلات', 'كل حقل: نوع، طول، نطاق. والملفات: النوع والحجم.',
            'أسبوع',
            L('OWASP: Input Validation', 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html'))
        ]
      },
      {
        title: 'التوثيق والاختبار',
        note: 'API من غير توثيق = API محدش هيستخدمه.',
        steps: [
          S('OpenAPI', 'اكتب وصف الـ API مرة، ومنه يتولد توثيق وSDK وتست.',
            'أسبوع',
            L('Swagger: What is OpenAPI', 'https://swagger.io/docs/specification/v3_0/about/')),
          S('Postman', 'جرّب وحفظ أمثلة وشيرها مع الفريق.',
            'أسبوع',
            L('Postman Academy', 'https://academy.postman.com/')),
          S('شكل موحد للأخطاء', 'RFC 7807: نوع المشكلة ورسالة واضحة بدل 500 صامت.',
            'يوم',
            L('RFC 7807', 'https://datatracker.ietf.org/doc/html/rfc7807')),
          S('اختبار الـ API', 'مجموعة اختبارات بتشتغل مع كل تعديل، مش تجربة يدوية.',
            'أسبوع',
            L('Postman Academy', 'https://academy.postman.com/'))
        ]
      }
    ]
  };

  /* ============================================================
     10) ديف أوبس
     ============================================================ */
  const devops = {
    id: 'devops',
    name: 'ديف أوبس',
    en: 'DevOps',
    icon: 'gear',
    tagline: 'تشغيل ونشر: سيرفرات، حاويات، وبيبايبلاين بتبني لوحدها.',
    level: 'بعد أساسيات لينكس',
    duration: 'من ٦ لـ ٩ شهور',
    tools: ['calculator','converter','datetime','subnet'],
    templates: ['network-doc', 'project-plan', 'cv'],
    phases: [
      {
        title: 'لينكس والطرفية',
        note: 'الديف أوبس بيشتغل في التيرمنال. لو مش مرتاح فيه، كل حاجة هتبقى صعبة.',
        steps: [
          S('أوامر لينكس', 'الملفات، الصلاحيات، العمليات، والبحث. دول ٨٠٪ من شغلك اليومي.',
            'أسبوعين',
            L('Linux Journey', 'https://linuxjourney.com/'),
            L('The Linux Command Line (كتاب مجاني)', 'https://linuxcommand.org/tlcl.php')),
          S('المستخدمين والصلاحيات', 'chmod و chown ومبدأ أقل صلاحية. ده أساس الأمان كله.',
            'أسبوع',
            L('Linux Journey: Permissions', 'https://linuxjourney.com/lesson/file-permissions')),
          S('Bash scripting', 'أتمتة أي حاجة بتعملها أكتر من مرة.',
            'أسبوعين',
            L('BashGuide', 'https://mywiki.wooledge.org/BashGuide')),
          S('محرر في التيرمنال', 'vim أو nano. لازم تتعامل من غير ماوس.',
            'يومين',
            L('Linux Journey', 'https://linuxjourney.com/'))
        ]
      },
      {
        title: 'الشبكات',
        note: '٨٠٪ من مشاكل الديف أوبس شبكة في الآخر.',
        steps: [
          S('البروتوكولات', 'TCP/IP، DNS، HTTP، SSH. وإيه اللي بيحصل في كل واحدة.',
            'أسبوعين',
            L('roadmap.sh: DevOps', 'https://roadmap.sh/devops')),
          S('OSI والطبقات', 'الطبقات بتساعدك تحدد المشكلة فين بالظبط.',
            'أسبوع',
            L('Cloudflare: OSI model', 'https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/')),
          S('أدوات التشخيص', 'ping، dig، curl، ss. الاتنين دول بيحلوا أغلب المشاكل.',
            'أسبوع',
            L('MDN: HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP')),
          S('SSH والمفاتيح', 'دخول للسيرفر من غير باسورد، وأمان أعلى.',
            'يومين',
            L('Linux Journey', 'https://linuxjourney.com/'))
        ]
      },
      {
        title: 'Git و CI/CD',
        note: 'الـ pipeline هو اللي بيمنع "شغال عندي" إنه يتكرر.',
        steps: [
          S('Git متقدم', 'branching، rebase، tags، وحل التعارضات.',
            'أسبوع',
            L('Pro Git (مجاني)', 'https://git-scm.com/book/en/v2')),
          S('GitHub Actions', 'أشهر أداة CI/CD ومجانية للريبوهات العامة.',
            'أسبوعين',
            L('GitHub Actions docs', 'https://docs.github.com/en/actions')),
          S('البيبايبلاين الكامل', 'lint → test → build → deploy على كل push.',
            'أسبوع',
            L('GitHub Actions: Quickstart', 'https://docs.github.com/en/actions/quickstart')),
          S('الأسرار في CI', 'المفاتيح في secrets بتاعة الريبو، مش في الملفات.',
            'يوم',
            L('GitHub Actions docs', 'https://docs.github.com/en/actions'))
        ]
      },
      {
        title: 'الحاويات',
        note: 'Docker غيّر الطريقة اللي البرامج بتتشغل بيها.',
        steps: [
          S('Docker', 'image و container. ابني صورة لمشروعك وشغلها في أي مكان.',
            'أسبوعين',
            L('Docker: Get Started', 'https://docs.docker.com/get-started/')),
          S('Docker Compose', 'أكتر من خدمة مع بعض: تطبيق + داتابيز + كاش.',
            'أسبوع',
            L('Docker Compose', 'https://docs.docker.com/compose/')),
          S('Kubernetes', 'تشغيل الحاويات على نطاق. ابدأ بالتوتوريال الرسمي.',
            'شهر',
            L('Kubernetes Tutorials', 'https://kubernetes.io/docs/tutorials/')),
          S('سجل الصور', 'GHCR أو Docker Hub: مكان الصور اللي هتتنشر.',
            'يوم',
            L('GitHub Container Registry', 'https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry'))
        ]
      },
      {
        title: 'السحابة والمراقبة',
        note: 'اللي مش مراقب مش موجود.',
        steps: [
          S('سيرفر على سحابة', 'حساب مجاني على AWS أو Oracle Cloud، وسيرفر لينكس بتاعك.',
            'أسبوع',
            L('AWS Skill Builder', 'https://skillbuilder.aws/'),
            L('Google Skills', 'https://www.cloudskillsboost.google/')),
          S('Terraform', 'تعريف السيرفرات بكود بدل الكليكات.',
            'أسبوعين',
            L('Terraform: Introduction', 'https://developer.hashicorp.com/terraform/intro')),
          S('Nginx كـ reverse proxy', 'يوزّع الطلبات ويدير الدومين والشهادات.',
            'أسبوع',
            L('nginx docs', 'https://nginx.org/en/docs/')),
          S('المراقبة واللوجز', 'Prometheus + Grafana، وتنبيه لما حاجة تقع.',
            'أسبوعين',
            L('Prometheus docs', 'https://prometheus.io/docs/introduction/overview/'))
        ]
      }
    ]
  };

  /* ============================================================
     11) الـ SEO
     ============================================================ */
  const seo = {
    id: 'seo',
    name: 'الـ SEO',
    en: 'SEO',
    icon: 'search',
    tagline: 'تخلي موقعك يظهر في جوجل، وتفهم الناس بتوصله إزاي.',
    level: 'من الصفر',
    duration: 'من شهرين لـ ٤ شهور',
    tools: ['calculator','percentage','datetime'],
    templates: ['seo-audit', 'project-plan', 'weekly-report'],
    phases: [
      {
        title: 'إيه هو SEO',
        note: 'SEO مش تحايل على جوجل. هو إنك تعمل حاجة تستاهل تظهر.',
        steps: [
          S('الفكرة الأساسية', 'جوجل بيدوّر على أفضل إجابة للسؤال. شغلك إنك تبقى أحسن إجابة.',
            'يوم',
            L('Google SEO Starter Guide', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide')),
          S('نية البحث', 'كل كلمة ليها نية: شراء، سؤال، مقارنة، أو بحث عن موقع. المحتوى بيتكتب على حسب النية.',
            'أسبوع',
            L('Moz: Beginner guide', 'https://moz.com/beginners-guide-to-seo')),
          S('صفحة النتايج (SERP)', 'إيه اللي بيظهر: إعلانات، خرائط، فيديو، وأجوبة AI. كل واحد ليه مكان.',
            'يومين',
            L('Google Search Central', 'https://developers.google.com/search'))
        ]
      },
      {
        title: 'إزاي بتشتغل محركات البحث',
        note: 'زحف → فهرسة → ترتيب. أي مشكلة في الأول بتمنع كل اللي بعده.',
        steps: [
          S('الزحف والفهرسة', 'جوجل بيكتشف الصفحة، بيفهمها، وبعدين بيفهرسها.',
            'أسبوع',
            L('Google: Crawling and indexing', 'https://developers.google.com/search/docs/crawling-indexing')),
          S('Search Console', 'أهم أداة، ببلاش. ركّبها من أول يوم للموقع.',
            'يوم',
            L('Search Console', 'https://search.google.com/search-console/about')),
          S('Sitemap و robots.txt', 'قول لجوجل فين صفحاتك، وإيه اللي ميعملهوش زحف.',
            'يومين',
            L('Google: Sitemaps', 'https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview'))
        ]
      },
      {
        title: 'الأساس التقني',
        note: 'الجزء اللي بيتنسى، وهو اللي بيمنع موقعك يظهر أصلًا.',
        steps: [
          S('بنية الموقع والروابط', 'روابط قصيرة ومفهومة، وربط داخلي بيوصّل جوجل للصفحات المهمة.',
            'أسبوع',
            L('Google: URL structure', 'https://developers.google.com/search/docs/crawling-indexing/url-structure')),
          S('Canonical و Redirects', 'منع المحتوى المكرر وتوجيه الروابط القديمة صح.',
            'أسبوع',
            L('Google: Canonicalization', 'https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls')),
          S('السرعة و Core Web Vitals', 'تجربة الصفحة بتأثر في الترتيب وفي التحويل.',
            'أسبوعين',
            L('web.dev: Core Web Vitals', 'https://web.dev/articles/vitals')),
          S('الموبايل', 'أغلب الزيارات من الموبايل. جوجل بيفهرس نسخة الموبايل.',
            'أسبوع',
            L('web.dev: Learn Performance', 'https://web.dev/learn/performance'))
        ]
      },
      {
        title: 'المحتوى والكلمات',
        note: 'المحتوى هو اللي بيجيب الترافيك. الباقي بيساعده.',
        steps: [
          S('بحث الكلمات المفتاحية', 'حجم البحث والمنافسة ونية المستخدم. من غير ده انت بتكتب لنفسك.',
            'أسبوعين',
            L('Ahrefs: Keyword research', 'https://ahrefs.com/blog/keyword-research/')),
          S('محتوى بيجاوب', 'عنوان واضح، إجابة في أول فقرة، وعناوين فرعية مرتبة.',
            'مستمر',
            L('Google SEO Starter Guide', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide')),
          S('E-E-A-T', 'خبرة ومصداقية: مين كاتب المحتوى؟ وليه نثق فيه؟',
            'مستمر',
            L('Google Search Central', 'https://developers.google.com/search')),
          S('SEO للذكاء الاصطناعي', 'GEO و AEO: إن محتواك يظهر في إجابات الـ AI كمان.',
            'أسبوع',
            L('Google: AI features', 'https://developers.google.com/search/docs/appearance/ai-features'))
        ]
      },
      {
        title: 'الروابط والقياس',
        note: 'من غير قياس، كل شغلك تخمين.',
        steps: [
          S('Backlinks', 'لينك من موقع محترم أقوى من ١٠٠ لينك عشوائي.',
            'شهر',
            L('Ahrefs Academy', 'https://ahrefs.com/academy')),
          S('القياس', 'Search Console للبحث، وGA4 للسلوك.',
            'أسبوع',
            L('Analytics Academy', 'https://analytics.google.com/analytics/academy/')),
          S('الغش والجزاء', 'Black hat بيجيب نتيجة شهرين وبعدها ban. مش مستاهل.',
            'يوم',
            L('Google: Spam policies', 'https://developers.google.com/search/docs/essentials/spam-policies')),
          S('خطة شهرية', 'افحص، حدّد أسوأ ٣ صفحات، صلّحهم، وقيس تاني.',
            'مستمر',
            L('Google Search Console', 'https://search.google.com/search-console/about'))
        ]
      }
    ]
  };

  /* ============================================================
     12) الدكتور (الطب)
     ============================================================ */
  const doctor = {
    id: 'doctor',
    name: 'الدكتور',
    en: 'Medicine',
    icon: 'heart',
    tagline: 'مدخل التخصصات الطبية: العلوم الأساسية والأمراض والأدوية والمذاكرة، و١٢ مسار تخصص تبدأ منهم.',
    level: 'من الصفر',
    duration: 'حوالي ٧ سنين دراسة وتدريب إلزامي في مصر (٥+٢ في البرنامج المتكامل أو ٦+١ في القديم)، وبعدها تخصص',
    tools: ['calculator','converter','percentage','datetime','clincalc','refranges','bmi','calories','water','labs','flashcards','quiz','sites'],
    templates: ['med-soap', 'med-case', 'med-history', 'med-exam', 'med-term-plan', 'med-drug-table', 'med-patient-ed', 'med-anki', 'cv'],
    phases: [
      {
        title: 'الطريق وأساسيات الطب',
        note: 'محتوى تعليمي للمذاكرة والفهم. مش بديل عن دكتور، ومش للتشخيص أو العلاج الذاتي.',
        steps: [
          S('خريطة الطريق في مصر', 'الطريق في مصر: البكالوريا (مسار الطب وعلوم الحياة) أو الثانوية العامة، وبعدها بكالوريوس الطب والجراحة. الجامعات اللي راجعناها (القاهرة والمنيا وكلية الطب بالقوات المسلحة) بتدرّس برنامج متكامل ٥ سنين دراسة وبعدها سنتين تدريب إلزامي (الامتياز)، والبرنامج القديم ٦ سنين + سنة امتياز اتوقف في المنيا. الكليات بتختلف، فاسأل كليتك. بعد الامتياز في امتحان وطني لمزاولة المهنة من المجلس الصحي المصري، وبعده التخصص عن طريق البورد المصري (الزمالة سابقًا) أو ماجستير أو برنامج في الخارج. التنسيق وشروط القبول بتتغير كل سنة، فراجع دليل القبول الرسمي.',
            'يوم',
            L('دليل القبول الرسمي (التنسيق)', 'https://tansik.digital.gov.eg/Application/Certificates/Thanwy/Dalel/dalil/%D8%A7%D9%84%D9%82%D9%88%D8%A7%D8%B9%D8%AF-%D8%A7%D9%84%D8%B9%D8%A7%D9%85%D8%A9.html'),
            L('المجلس الصحي المصري', 'https://www.ehc.gov.eg/'),
            L('Khan Academy: Health and medicine', 'https://www.khanacademy.org/science/health-and-medicine')),
          S('المصطلحات الطبية', 'الطب لغة. اتعلم الجذور واللواحق (مثلًا itis = التهاب، ectomy = استئصال، emia = في الدم). ده بيخلي أي مصطلح جديد مفهوم من غير حفظ أعمى.',
            'أسبوعين',
            L('MedlinePlus: Medical terms', 'https://medlineplus.gov/'),
            L('Kenhub', 'https://www.kenhub.com/')),
          S('الأخلاقيات وحدود الدكتور', 'سرية المريض، الموافقة المستنيرة، عدم الإضرار، والعدل. وكمان إنك تعرف حدودك: اللي مش متأكد منه بتسأل عنه أو بتحوله.',
            'أسبوع',
            L('WHO: Health topics', 'https://www.who.int/health-topics')),
          S('ازاي تقرا مصدر طبي', 'ابدأ بالمراجع (كتب ومنظمات) قبل الفيديوهات والمنتديات. اسأل: مين كاتبه؟ تاريخه؟ بيستند لأبحاث؟ والإرشادات الطبية بتتحدث، فاتأكد من السنة.',
            'يومين',
            L('PubMed', 'https://pubmed.ncbi.nlm.nih.gov/'),
            L('Cochrane', 'https://www.cochrane.org/'))
        ]
      },
      {
        title: 'العلوم الأساسية',
        note: 'ده الأساس اللي كل الباقي واقف عليه. اللي بيفهم الأساس بيحتاج يحفظ أقل بعدين.',
        steps: [
          S('التشريح (Anatomy)', 'شكل الجسم وأماكن الأعضاء: الهيكل العظمي، العضلات، القلب والأوعية، الجهاز العصبي، الصدر والبطن والحوض، الرأس والرقبة. بيتذاكر بالصور والنماذج والـ 3D، مش بالقراية بس.',
            'سنة',
            L('Kenhub', 'https://www.kenhub.com/'),
            L('TeachMeAnatomy', 'https://teachmeanatomy.info/')),
          S('الفسيولوجي (Physiology)', 'الأعضاء بتشتغل إزاي: القلب والدورة الدموية، التنفس، الكلى والسوائل، الهضم، الغدد والهرمونات، الأعصاب والعضلات. لو فهمت الطبيعي، المرض هيبان لك كأنه خلل في الطبيعي.',
            'سنة',
            L('Khan Academy: Health and medicine', 'https://www.khanacademy.org/science/health-and-medicine'),
            L('Osmosis', 'https://www.osmosis.org/')),
          S('الكيمياء الحيوية', 'الأيض (السكر والدهون والبروتين)، الإنزيمات، الفيتامينات، والوراثة الجزيئية. ليها علاقة مباشرة بأمراض زي السكر وأمراض الأيض.',
            'ترم',
            L('MIT OCW: Fundamentals of Biology', 'https://ocw.mit.edu/courses/7-01sc-fundamentals-of-biology-fall-2011/')),
          S('الأنسجة والأجنة (Histology وEmbryology)', 'شكل الخلايا والأنسجة تحت الميكروسكوب، وتكوّن الجنين وأسباب العيوب الخلقية. بتفيد في فهم الباثولوجي بعدين.',
            'ترم',
            L('Kenhub', 'https://www.kenhub.com/')),
          S('الميكروبيولوجي والمناعة', 'البكتيريا والفيروسات والفطريات والطفيليات، وإزاي الجسم بيدافع عن نفسه، والتطعيمات والحساسية والمناعة الذاتية.',
            'سنة',
            L('Osmosis', 'https://www.osmosis.org/'),
            L('MSD Manual: Infections', 'https://www.msdmanuals.com/professional')),
          S('الباثولوجي (علم الأمراض)', 'إيه اللي بيحصل في النسيج لما يمرض: التهاب، إصابة الخلية، ورم حميد وخبيث، أمراض الأوعية. هو الجسر بين العلوم الأساسية والإكلينيكي.',
            'سنة',
            L('Pathoma', 'https://www.pathoma.com/'),
            L('MSD Manual', 'https://www.msdmanuals.com/professional')),
          S('الفارماكولوجي (علم الأدوية)', 'الدواء بيدخل الجسم ويتوزع ويتكسر ويخرج إزاي (PK)، وبيأثر على إيه (PD)، وإيه أعراضه الجانبية. اتعلمه بالفئات مش بالأسماء التجارية.',
            'سنة',
            L('WHO Essential Medicines', 'https://www.who.int/groups/expert-committee-on-selection-and-use-of-essential-medicines/essential-medicines-lists'),
            L('MedlinePlus: Drugs', 'https://medlineplus.gov/'))
        ]
      },
      {
        title: 'الأمراض حسب الجهاز',
        note: 'لكل جهاز: الأعراض، السبب، التشخيص، العلاج في سطور. ده ملخص تعليمي مش تفصيل كامل.',
        steps: [
          S('القلب والأوعية', 'ضغط الدم المرتفع، الذبحة الصدرية والجلطة القلبية، فشل القلب، اضطراب ضربات القلب (مثل الرجفان الأذيني)، أمراض الصمامات، تصلب الشرايين، الجلطات الوريدية.',
            'أسبوعين',
            L('MSD Manual: Cardiovascular', 'https://www.msdmanuals.com/professional'),
            L('LITFL ECG library', 'https://litfl.com/ecg-library/')),
          S('الصدر والتنفس', 'الربو، الانسداد الرئوي المزمن (COPD)، الالتهاب الرئوي، السل، الانصباب البلوري، الجلطة الرئوية، سرطان الرئة، وفشل التنفس.',
            'أسبوعين',
            L('MSD Manual: Pulmonary', 'https://www.msdmanuals.com/professional'),
            L('MedlinePlus', 'https://medlineplus.gov/')),
          S('الجهاز الهضمي والكبد', 'قرحة المعدة والارتجاع، التهاب القولون، الإسهال والإمساك، الفيروسات الكبدية (HCV وHBV) وتليف الكبد، الكبد الدهني، حصوات المرارة، التهاب البنكرياس.',
            'أسبوعين',
            L('MSD Manual: Gastro', 'https://www.msdmanuals.com/professional'),
            L('NHS: Conditions', 'https://www.nhs.uk/conditions/')),
          S('الكلى والمسالك البولية', 'الفشل الكلوي الحاد والمزمن، الغسيل الكلوي، حصوات الكلى، التهابات المسالك، متلازمة الكلى النفروتية، وخلل الأملاح والسوائل.',
            'أسبوع',
            L('MSD Manual: Renal', 'https://www.msdmanuals.com/professional'),
            L('NHS: Conditions', 'https://www.nhs.uk/conditions/')),
          S('الغدد الصماء والسكر', 'السكر نوع ١ ونوع ٢ ومضاعفاته، الغدة الدرقية (نشاط وخمول)، الغدة النخامية والكظرية، هشاشة العظام، والسمنة ومتلازمة الأيض.',
            'أسبوعين',
            L('MSD Manual: Endocrine', 'https://www.msdmanuals.com/professional'),
            L('MedlinePlus: Diabetes', 'https://medlineplus.gov/')),
          S('الدم والأورام', 'الأنيميا بأنواعها (نقص حديد، مزمنة، أنيميا البحر المتوسط)، اضطرابات التجلط والنزيف، اللوكيميا والليمفوما، ومبادئ الأورام والعلاج الكيماوي.',
            'أسبوعين',
            L('MSD Manual: Hematology', 'https://www.msdmanuals.com/professional'),
            L('Cochrane', 'https://www.cochrane.org/')),
          S('الأعصاب', 'الصداع والصداع النصفي، الصرع، السكتة الدماغية، باركنسون، الزهايمر، التصلب المتعدد، والتهابات الأعصاب. فحص الأعصاب مهارة لوحدها.',
            'أسبوعين',
            L('MSD Manual: Neurologic', 'https://www.msdmanuals.com/professional'),
            L('NHS: Conditions', 'https://www.nhs.uk/conditions/')),
          S('معلومة بحثية: قلة النوم والزهايمر (دراسة صغيرة)',
            'دراسة Shokri-Kojori وزملاؤه (PNAS ٢٠١٨، معاهد الصحة الأمريكية NIH): ٢٠ شخص أصحاء اتعملتلهم أشعة PET بمادة florbetaben لقياس بروتين بيتا-أميلويد في المخ مرتين: بعد ليلة نوم عادية وبعد ليلة سهر كاملة. بعد ليلة السهر زاد البروتين في الحُصين الأيمن والمهاد بحوالي ٥٪ (متوسط الزيادة في منطقة الحُصين من ١٫٣٥ لـ ١٫٤٢، والزيادة ظهرت في ١٩ من ٢٠). الزيادة ارتبطت بتدهور المزاج بعد السهر، ومالهاش علاقة بالجين الوراثي المرتبط بالزهايمر (APOE). كمان الناس اللي بتنام ساعات أقل ليها بيتا-أميلويد أعلى في مناطق تحت قشرية. تنبيه مهم: الدراسة صغيرة (٢٠ شخص)، والباحثين نفسهم قالوا إنهم مش متأكدين لو الزيادة بترجع بعد نوم كفاية، ومش بتثبت إن السهر بيسبب الزهايمر؛ هي إشارة بتدعم ربط النوم بخطر الزهايمر وتحتاج دراسات أكبر. المصدر: الورقة نفسها مش بوست السوشيال.',
            'قراءة قصيرة',
            L('الدراسة كاملة (PNAS)', 'https://www.pnas.org/doi/10.1073/pnas.1721694115'),
            L('الملخص على PubMed', 'https://pubmed.ncbi.nlm.nih.gov/29632177/'),
            L('النص الكامل (PMC)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5924922/')),
          S('العظام والمفاصل والروماتيزم', 'الكسور، خشونة المفاصل، النقرس، الروماتويد، الذئبة الحمراء، آلام الظهر، وهشاشة العظام.',
            'أسبوع',
            L('MSD Manual: Musculoskeletal', 'https://www.msdmanuals.com/professional'),
            L('NHS: Conditions', 'https://www.nhs.uk/conditions/')),
          S('الجلدية والحساسية', 'الأكزيما، الصدفية، حب الشباب، الفطريات، الجرب، الحساسية والأرتيكاريا، وعلامات الجلد الخطيرة (شامة بتتغير).',
            'أسبوع',
            L('MSD Manual: Dermatologic', 'https://www.msdmanuals.com/professional'),
            L('NHS: Conditions', 'https://www.nhs.uk/conditions/')),
          S('الأمراض المعدية والمتوطنة', 'الحمى التيفودية، الملاريا والبلهارسيا (مهمة في مصر)، السل، الإيدز، الالتهاب الكبدي الفيروسي، الكوفيد والإنفلونزا، والتطعيمات.',
            'أسبوعين',
            L('WHO: Health topics', 'https://www.who.int/health-topics'),
            L('OpenWHO', 'https://openwho.org/'))
        ]
      },
      {
        title: 'التخصصات الطبية',
        note: 'كل تخصص فيه تخصصات دقيقة. اتعرف عليهم كلهم قبل ما تختار. دوس «افتح مسار التخصص الكامل» تحت أي تخصص يوديك لمساره لوحده.',
        steps: [
          S('الباطنة (Internal Medicine) وفروعها', 'أمراض القلب، الصدر، الجهاز الهضمي والكبد، الكلى، الغدد الصماء والسكر، الروماتيزم، الدم، الأمراض المعدية، الأورام الطبية، الحساسية والمناعة. الباطنة هي الأم لكل الفروع دي.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-internal/roadmap'),
            L('MSD Manual', 'https://www.msdmanuals.com/professional')),
          S('الجراحة العامة وفروعها', 'جراحة عامة، قلب وصدر، أوعية دموية، مخ وأعصاب، مسالك بولية، تجميل وحروق، أطفال، أورام، وزراعة الأعضاء. الجراح بيحتاج صبر وتدريب يدوي طويل.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-surg/roadmap'),
            L('MSD Manual: Surgery', 'https://www.msdmanuals.com/professional')),
          S('الأطفال (Pediatrics)', 'حديثي الولادة، النمو والتطعيمات، الأمراض المعدية للأطفال، الحساسية والصدر، أمراض الدم والأورام، وقلب الأطفال. الطفل مش نسخة صغيرة من الكبير، جرعاته وأمراضه مختلفة.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-peds/roadmap'),
            L('MSD Manual: Pediatrics', 'https://www.msdmanuals.com/professional')),
          S('النسا والتوليد', 'متابعة الحمل والولادة الطبيعية والقيصرية، الخصوبة والعقم، أمراض الرحم والمبيض، وسن اليأس. جزء منه جراحي وجزء متابعة.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-obgyn/roadmap'),
            L('MSD Manual: Gynecology', 'https://www.msdmanuals.com/professional')),
          S('العظام', 'الكسور والخلع، إصابات الملاعب، جراحات المفاصل والتبديل، العمود الفقري، وعظام الأطفال.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-ortho/roadmap'),
            L('MSD Manual: Musculoskeletal', 'https://www.msdmanuals.com/professional')),
          S('العيون، والأنف والأذن والحنجرة', 'العيون: ضعف النظر، المياه البيضاء والزرقاء، الشبكية. الأنف والأذن والحنجرة: اللوزتين والجيوب الأنفية والسمع والدوخة. كلهم تخصصات دقيقة مع جراحة صغيرة.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-eye-ent/roadmap'),
            L('MSD Manual: Eye', 'https://www.msdmanuals.com/professional')),
          S('المخ والأعصاب والنفسية', 'مخ وأعصاب (طبي): صرع، سكتة، أمراض عصبية. جراحة مخ وأعصاب. الطب النفسي: اكتئاب، قلق، اضطراب ثنائي القطب، فصام، إدمان. التخصصات دي بتتعامل مع المخ من زوايا مختلفة.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-neuro-psych/roadmap'),
            L('MSD Manual: Neurologic', 'https://www.msdmanuals.com/professional')),
          S('الجلدية والتناسلية والتجميل', 'أمراض الجلد والشعر والأظافر والأمراض التناسلية. والتجميل بيشمل الطبي والجراحي. الجلدية من أكتر التخصصات طلبًا.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-derm/roadmap'),
            L('MSD Manual: Dermatologic', 'https://www.msdmanuals.com/professional')),
          S('الأشعة والتحاليل والباثولوجي', 'أشعة عادية، موجات صوتية، مقطعية، رنين، وطب نووي. ومعمل: كيمياء، دم، ميكروبيولوجي، وباثولوجي لفحص العينات. دكتور مش بيقابل مريض كتير لكن بيحسم التشخيص.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-rad-path/roadmap'),
            L('Radiopaedia', 'https://radiopaedia.org/')),
          S('التخدير والرعاية المركزة والطوارئ', 'التخدير وإدارة الألم، العناية المركزة، والطوارئ والإسعاف. شغل تحت ضغط ومواقف حرجة وقرارات سريعة.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-anes-er/roadmap'),
            L('LITFL', 'https://litfl.com/')),
          S('طب الأسرة والصحة العامة', 'أول دكتور يقابله المريض: متابعة مزمنة ووقاية وتطعيمات. والصحة العامة بتدرس الأوبئة والتغذية والبيئة على مستوى المجتمع.',
            'أسبوع',
            L('افتح مسار التخصص الكامل ←', '#/f/med-family/roadmap'),
            L('WHO', 'https://www.who.int/health-topics')),
          S('مجالات قريبة من الطب', 'طب الأسنان، الصيدلة، التمريض، العلاج الطبيعي، التغذية العلاجية، والتحاليل الطبية. كل واحد ليه كلية وشغل مختلف، ومهمين لفريق العلاج.',
            'يوم',
            L('افتح مسار التخصص الكامل ←', '#/f/med-allied/roadmap'),
            L('Khan Academy', 'https://www.khanacademy.org/science/health-and-medicine'))
        ]
      },
      {
        title: 'كل تخصص بالتفصيل',
        note: 'لكل تخصص: بيعمل إيه، أشهر أمراضه، وأهم فئات أدويته. للتعلم فقط، من غير جرعات، ومش بديل عن الدكتور.',
        steps: [
          S('الباطنة العامة', 'أساس الطب الباطني: تقييم المريض كله وربط الأعراض ببعضها. أمراض شائعة: الضغط، السكر، الأنيميا، التهابات الجهاز البولي، أمراض الالتهاب والروماتيزم. فئات أدوية: خافضات الضغط، أدوية السكر، المضادات الحيوية، الكورتيزون.',
            'ترم',
            L('MSD Manual', 'https://www.msdmanuals.com/professional'),
            L('MedlinePlus', 'https://medlineplus.gov/')),
          S('القلب والأوعية الدموية', 'أمراض القلب والدورة الدموية. أمراض: الجلطات وقصور الشريان التاجي، فشل القلب، اضطراب النبض، ضغط الدم المرتفع، أمراض الصمامات. فئات أدوية: خافضات الضغط (مثبطات ACE، حاصرات بيتا، مدرات البول)، مميعات ومضادات الصفائح، خافضات الدهون (الستاتينات).',
            'شهر',
            L('MSD Manual: Cardiovascular', 'https://www.msdmanuals.com/professional'),
            L('LITFL ECG library', 'https://litfl.com/ecg-library/')),
          S('الصدر والجهاز التنفسي', 'أمراض الرئة والشعب الهوائية. أمراض: الربو، الانسداد الرئوي المزمن (COPD)، الالتهاب الرئوي، الدرن، الانسكاب البلوري، النوم والتنفس. فئات أدوية: موسعات الشعب، الكورتيزون المستنشق، المضادات الحيوية، أدوية الدرن (بروتوكول طويل تحت إشراف).',
            'أسبوعين',
            L('MSD Manual: Pulmonary', 'https://www.msdmanuals.com/professional')),
          S('الجهاز الهضمي والكبد', 'أمراض المعدة والأمعاء والكبد والبنكرياس. أمراض: القرحة والارتجاع، التهاب القولون، الإسهال والإمساك، فيروسات الكبد (B وC)، تليف الكبد، الحصوات المرارية. فئات أدوية: مثبطات حموضة المعدة، مضادات التقلصات، أدوية فيروسات الكبد، مسهلات.',
            'أسبوعين',
            L('MSD Manual: Gastro', 'https://www.msdmanuals.com/professional')),
          S('الغدد الصماء والسكر', 'الهرمونات والأيض. أمراض: السكر النوع الأول والثاني، الغدة الدرقية (نشاط وخمول)، الغدة الكظرية، هشاشة العظام، السمنة. فئات أدوية: الإنسولين، الميتفورمين وأدوية السكر الفموية، هرمون الغدة الدرقية ومثبطاته.',
            'أسبوعين',
            L('MSD Manual: Endocrine', 'https://www.msdmanuals.com/professional'),
            L('MedlinePlus: Diabetes', 'https://medlineplus.gov/')),
          S('الكلى والمسالك', 'أمراض الكلى وتوازن السوائل والأملاح. أمراض: الفشل الكلوي الحاد والمزمن، الغسيل الكلوي، الحصوات، التهابات المسالك، متلازمة النفروتيك. فئات أدوية: مدرات البول، أدوية الضغط الواقية للكلى، تعديل الجرعات حسب وظائف الكلى (دي مهمة جدًا).',
            'أسبوعين',
            L('MSD Manual: Renal', 'https://www.msdmanuals.com/professional')),
          S('أمراض الدم', 'أمراض كرات الدم والتجلط. أمراض: أنيميا نقص الحديد، الثلاسيميا والأنيميا المنجلية، الهيموفيليا، سرطان الدم، اضطرابات التجلط. فئات أدوية: مكملات الحديد وB12، مميعات الدم، علاج كيماوي (للمتخصص).',
            'أسبوعين',
            L('MSD Manual: Hematology', 'https://www.msdmanuals.com/professional')),
          S('الأورام', 'تشخيص وعلاج السرطان بفريق كامل. أمراض: سرطان الثدي والقولون والرئة والكبد والدم. طرق العلاج: جراحة، كيماوي، إشعاعي، علاج مناعي وموجه. التشخيص بيعتمد على الأشعة والباثولوجي.',
            'أسبوعين',
            L('MSD Manual', 'https://www.msdmanuals.com/professional'),
            L('WHO', 'https://www.who.int/health-topics')),
          S('الأمراض المعدية والحميات', 'العدوى بأنواعها. أمراض: الإنفلونزا، الالتهاب الكبدي، الدرن، الملاريا، التيفود، الحمى المخية، العدوى المكتسبة في المستشفيات. فئات أدوية: مضادات البكتيريا والفيروسات والفطريات، وفكرة المقاومة الدوائية.',
            'أسبوعين',
            L('MSD Manual: Infections', 'https://www.msdmanuals.com/professional'),
            L('OpenWHO', 'https://openwho.org/')),
          S('الروماتيزم والمناعة', 'أمراض المناعة الذاتية والمفاصل. أمراض: الروماتويد، الذئبة الحمراء، النقرس، التهاب الفقار اللاصق. فئات أدوية: مسكنات الالتهاب، الكورتيزون، مثبطات المناعة، الأدوية البيولوجية.',
            'أسبوع',
            L('MSD Manual: Musculoskeletal', 'https://www.msdmanuals.com/professional')),
          S('الجراحة العامة', 'جراحات البطن والغدد والفتق. حالات: الزائدة الدودية، المرارة، الفتق، الغدة الدرقية، حالات الإسعاف الجراحي. أدوية: مضادات حيوية وقائية، مسكنات، سوائل وريدية، مع العناية قبل وبعد العملية.',
            'شهر',
            L('MSD Manual: Surgery', 'https://www.msdmanuals.com/professional')),
          S('جراحة القلب والصدر والأوعية', 'عمليات القلب المفتوح والقسطرة الجراحية وأوعية الأطراف. حالات: تحويل مسار الشريان التاجي، استبدال الصمامات، دوالي وانسداد الشرايين. تحتاج سنين تدريب طويلة.',
            'أسبوع',
            L('MSD Manual: Cardiovascular', 'https://www.msdmanuals.com/professional')),
          S('جراحة المخ والأعصاب', 'جراحة المخ والعمود الفقري. حالات: أورام المخ، النزيف، الغضروف، الاستسقاء. بتعتمد على الأشعة المقطعية والرنين.',
            'أسبوع',
            L('MSD Manual: Neurologic', 'https://www.msdmanuals.com/professional')),
          S('جراحة المسالك البولية', 'الكلى والمثانة والبروستاتا. حالات: حصوات الكلى، تضخم البروستاتا، أورام المسالك، العقم عند الرجال. فئات أدوية: مضادات حيوية، موسعات مسالك، مسكنات تقلصات.',
            'أسبوع',
            L('MSD Manual: Renal', 'https://www.msdmanuals.com/professional')),
          S('جراحة التجميل والحروق', 'ترميم وإصلاح الأنسجة. حالات: الحروق، الجروح الكبيرة، العيوب الخلقية، التجميل. اتنين فروع: ترميمي وتجميلي.',
            'أسبوع',
            L('MSD Manual: Dermatologic', 'https://www.msdmanuals.com/professional')),
          S('العظام والإصابات', 'الكسور والمفاصل والعمود الفقري. حالات: الكسور، الخلع، خشونة المفاصل، إصابات الملاعب، تشوهات الأطفال. أدوية: مسكنات والتهاب، مكملات الكالسيوم وD، مع الجبس والتثبيت والعمليات.',
            'شهر',
            L('MSD Manual: Musculoskeletal', 'https://www.msdmanuals.com/professional')),
          S('الأطفال وحديثي الولادة', 'طب الأطفال من الولادة للمراهقة. حالات: الالتهابات التنفسية، الإسهال، التطعيمات والنمو، الصفراء عند الولادة، الحساسية، الأمراض الوراثية. الأدوية للأطفال بتتحسب بالوزن، وده سبب إن الأطفال ملهمش نفس أدوية الكبار.',
            'شهر',
            L('MSD Manual: Pediatrics', 'https://www.msdmanuals.com/professional'),
            L('WHO', 'https://www.who.int/health-topics')),
          S('النساء والتوليد', 'متابعة الحمل والولادة وصحة المرأة. حالات: سكر وضغط الحمل، النزيف، تكيس المبايض، الأورام الليفية، العقم. استخدام أي دواء في الحمل بيتحدد بالدكتور بدقة لأن بعضها بيضر الجنين.',
            'شهر',
            L('MSD Manual: Gynecology', 'https://www.msdmanuals.com/professional')),
          S('العيون', 'طب وجراحة العين. حالات: قصر ونظر وطول نظر، المياه البيضاء، الجلوكوما (المياه الزرقاء)، اعتلال الشبكية السكري، الرمد. فئات أدوية: قطرات مضادة للالتهاب والعدوى وخافضة للضغط داخل العين.',
            'أسبوع',
            L('MSD Manual: Eye', 'https://www.msdmanuals.com/professional')),
          S('الأنف والأذن والحنجرة', 'الأذن والأنف والجيوب والحلق. حالات: التهاب الأذن الوسطى، اللوز واللحمية، الجيوب الأنفية، الحساسية، فقدان السمع. فئات أدوية: مضادات حساسية، بخاخات أنف، مضادات حيوية عند اللزوم.',
            'أسبوع',
            L('MSD Manual', 'https://www.msdmanuals.com/professional')),
          S('المخ والأعصاب (الباطنة العصبية)', 'أمراض المخ والأعصاب بدون جراحة. حالات: الصرع، السكتة الدماغية، الشقيقة (الصداع النصفي)، باركنسون، التصلب المتعدد، الزهايمر. فئات أدوية: مضادات الصرع، أدوية الصداع، أدوية باركنسون.',
            'شهر',
            L('MSD Manual: Neurologic', 'https://www.msdmanuals.com/professional')),
          S('الطب النفسي', 'الصحة النفسية والعلاج بالدواء والكلام. حالات: الاكتئاب، القلق، الوسواس، ثنائي القطب، الفصام، الإدمان. فئات أدوية: مضادات الاكتئاب، مثبتات المزاج، مضادات الذهان. وكتير منها بيحتاج متابعة لأن الإيقاف المفاجئ ممكن يضر.',
            'شهر',
            L('MSD Manual: Psychiatric drugs', 'https://www.msdmanuals.com/professional')),
          S('الجلدية والتناسلية', 'الجلد والشعر والأظافر. حالات: حب الشباب، الأكزيما، الصدفية، الفطريات، الحساسية الجلدية، تساقط الشعر. فئات أدوية: كريمات الكورتيزون، مضادات الفطريات، الريتينويدات (بتحتاج إشراف دقيق).',
            'أسبوعين',
            L('MSD Manual: Dermatologic', 'https://www.msdmanuals.com/professional')),
          S('الأشعة التشخيصية والتداخلية', 'التصوير الطبي للتشخيص وبعض العلاجات. أنواع: أشعة عادية، موجات صوتية، مقطعية، رنين مغناطيسي، قسطرة تداخلية. بتعتمد على قراءة الصور وفهم التشريح.',
            'أسبوعين',
            L('Radiopaedia', 'https://radiopaedia.org/')),
          S('التخدير والعناية المركزة', 'تخدير العمليات وإدارة الألم والمرضى الحرجين. بتتعامل مع التنفس الصناعي، ضغط الدم الحرج، السوائل. فئات أدوية: مخدرات عامة وموضعية، مرخيات عضلات، مسكنات أفيونية، رافعات الضغط.',
            'شهر',
            L('LITFL', 'https://litfl.com/')),
          S('الطوارئ والإسعاف', 'التعامل مع الحالات الحرجة بسرعة. حالات: الحوادث، الغيبوبة، التسمم، الجلطات والنزيف، ضيق التنفس الشديد. بتتعلم ترتيب الأولويات: التنفس، الدورة الدموية، الوعي.',
            'أسبوعين',
            L('LITFL', 'https://litfl.com/'),
            L('Red Cross: First aid', 'https://www.redcross.org/take-a-class/first-aid')),
          S('المعامل والباثولوجي والميكروبيولوجي', 'التحاليل وفحص العينات. بتشمل الكيمياء الحيوية والدم والمناعة والأحياء الدقيقة والباثولوجي (فحص الأنسجة وتشخيص الأورام). دكتور المعمل بيساعد كل التخصصات في التشخيص.',
            'أسبوعين',
            L('MedlinePlus: Lab tests', 'https://medlineplus.gov/'),
            L('Pathoma', 'https://www.pathoma.com/')),
          S('طب الأسرة والصحة العامة', 'متابعة الأسرة والوقاية. حالات: الأمراض المزمنة، الفحص الدوري، التطعيمات، التثقيف الصحي. الصحة العامة بتشتغل على الأوبئة والتغذية والبيئة.',
            'أسبوع',
            L('WHO: Health topics', 'https://www.who.int/health-topics'),
            L('NHS: Conditions', 'https://www.nhs.uk/conditions/')),
          S('التأهيل والعلاج الطبيعي وطب الشيخوخة', 'استعادة الوظيفة بعد الإصابات والسكتات، ورعاية كبار السن. أمراض: آلام الظهر، ما بعد الجراحة، السقوط والهشاشة، الأمراض المزمنة المتعددة وتعدد الأدوية عند الكبار.',
            'أسبوع',
            L('MSD Manual', 'https://www.msdmanuals.com/home'),
            L('NHS: Conditions', 'https://www.nhs.uk/conditions/'))
        ]
      },
      {
        title: 'الأدوية',
        note: 'للتعلم فقط. الجرعات والوصف مسؤولية الدكتور والصيدلي، ومفيش مضاد حيوي ولا دواء من غير وصفة وفحص.',
        steps: [
          S('أساسيات الدواء (PK وPD)', 'الامتصاص والتوزيع والأيض والإخراج، العمر النصفي، وطرق الإعطاء. ومعنى الجرعة والفعالية والسمّية. ده الأساس لفهم أي دواء.',
            'أسبوعين',
            L('MSD Manual: Pharmacology', 'https://www.msdmanuals.com/professional'),
            L('MedlinePlus: Drugs', 'https://medlineplus.gov/')),
          S('المضادات الحيوية', 'البنسلينات، السيفالوسبورينات، الماكروليدات، الكينولونات، الأمينوجليكوزيدات، وغيرها. بتشتغل على بكتيريا بس مش فيروسات. الاستخدام الغلط بيعمل مقاومة بكتيرية وده خطر عام.',
            'أسبوعين',
            L('WHO: Health topics', 'https://www.who.int/health-topics'),
            L('MedlinePlus', 'https://medlineplus.gov/')),
          S('المسكنات وخافضات الحرارة', 'الباراسيتامول، مضادات الالتهاب غير الاستيرويدية (NSAIDs) زي الإيبوبروفين والديكلوفيناك، والأفيونات. NSAIDs ممكن تأثر على المعدة والكلى، والباراسيتامول جرعته الزايدة بتضر الكبد.',
            'أسبوع',
            L('NHS: Medicines', 'https://www.nhs.uk/medicines/'),
            L('MedlinePlus', 'https://medlineplus.gov/')),
          S('أدوية القلب والضغط والسيولة', 'مثبطات ACE وحاصرات مستقبلات الأنجيوتنسين، حاصرات بيتا وكالسيوم، مدرات البول، الستاتينات للكوليسترول، ومضادات التجلط والأسبرين. كل فئة ليها آلية وتحذيرات.',
            'أسبوعين',
            L('MSD Manual: Cardio drugs', 'https://www.msdmanuals.com/professional'),
            L('NHS: Medicines', 'https://www.nhs.uk/medicines/')),
          S('أدوية السكر والغدد', 'الميتفورمين، السلفونيل يوريا، الأنسولين وأنواعه، SGLT2 وGLP-1، وهرمون الغدة الدرقية. خطر نقص السكر من أهم الأعراض الجانبية.',
            'أسبوع',
            L('MedlinePlus: Diabetes', 'https://medlineplus.gov/'),
            L('NHS: Medicines', 'https://www.nhs.uk/medicines/')),
          S('أدوية الهضم والتنفس والحساسية', 'مثبطات مضخة البروتون ومضادات الحموضة، موسعات الشعب (ventolin)، الكورتيزون المستنشق، ومضادات الهيستامين. ومعاهم أدوية الكحة والإسهال.',
            'أسبوع',
            L('MedlinePlus', 'https://medlineplus.gov/'),
            L('NHS: Medicines', 'https://www.nhs.uk/medicines/')),
          S('أدوية الأعصاب والنفسية', 'مضادات الصرع، مضادات الاكتئاب (SSRIs)، مضادات الذهان، المهدئات (البنزوديازيبينات) وخطر الإدمان، وأدوية باركنسون. عدد منها ممنوع الإيقاف المفاجئ.',
            'أسبوعين',
            L('MSD Manual: Psychiatric drugs', 'https://www.msdmanuals.com/professional'),
            L('MedlinePlus', 'https://medlineplus.gov/')),
          S('الكورتيزون والهرمونات', 'الكورتيزون قوي ومفيد في الالتهاب والحساسية لكن استخدامه الطويل له أعراض (سكر، هشاشة عظام، ضغط). وكمان هرمونات الجنس وموانع الحمل.',
            'أسبوع',
            L('MedlinePlus', 'https://medlineplus.gov/')),
          S('التداخلات وأمان الدواء', 'أدوية بتتفاعل مع بعض أو مع الأكل (مثل الجريب فروت)، والحمل والرضاعة والكلى والكبد بيغيروا الجرعات، وحساسية الأدوية. الصيدلي هو أحسن حد تسأله.',
            'أسبوع',
            L('NHS: Medicines', 'https://www.nhs.uk/medicines/'),
            L('MedlinePlus', 'https://medlineplus.gov/')),
          S('الدواء في مصر', 'هيئة الدواء المصرية (EDA) هي الجهة اللي بتسجل وترخص الأدوية. الاسم العلمي (generic) هو اللي بتتعلمه، والأسماء التجارية كتير ومتغيرة. اتأكد دايمًا من المادة الفعالة.',
            'يومين',
            L('هيئة الدواء المصرية', 'https://www.edaegypt.gov.eg/'))
        ]
      },
      {
        title: 'المهارات الإكلينيكية',
        note: 'الطب بيتعلم بالإيد والعين كمان. ابدأ بالمهارات دي بدري.',
        steps: [
          S('أخذ التاريخ المرضي', 'الشكوى الأساسية، تاريخها، الأعراض المصاحبة، التاريخ الدوائي والجراحي والعائلي، والحساسية. منه بيطلع أكتر من نص التشخيص.',
            'أسبوعين',
            L('Geeky Medics', 'https://www.geekymedics.com/')),
          S('الفحص الإكلينيكي', 'المعاينة والجس والقرع والسماع: قلب، صدر، بطن، أعصاب، ومفاصل. الترتيب والنظافة وإذن المريض مهمين.',
            'شهر',
            L('Geeky Medics: OSCE guides', 'https://www.geekymedics.com/')),
          S('التحاليل الأساسية', 'صورة دم كاملة (CBC)، وظائف الكبد والكلى، سكر وHbA1c، الأملاح، ودهون الدم. تتعلم المعدلات الطبيعية وإيه معنى الارتفاع والانخفاض.',
            'أسبوعين',
            L('MedlinePlus: Lab tests', 'https://medlineplus.gov/'),
            L('MSD Manual', 'https://www.msdmanuals.com/home')),
          S('رسم القلب (ECG)', 'الموجات والفترات، الإيقاع الطبيعي، وعلامات الجلطة والاضطرابات الشائعة. بيتعلم بالتكرار على رسومات كتير.',
            'شهر',
            L('LITFL ECG library', 'https://litfl.com/ecg-library/')),
          S('الأشعة الأساسية', 'قراءة أشعة صدر وبطن وعظام بترتيب ثابت (ABCDE مثلًا) قبل ما تحكم على أي حاجة.',
            'شهر',
            L('Radiopaedia', 'https://radiopaedia.org/')),
          S('الإسعافات الأولية والإنعاش', 'الاختناق والنزيف والحروق والإغماء، وإنعاش القلب والرئة (CPR). كل واحد لازم يعرف يتصرف في أول دقايق.',
            'أسبوع',
            L('Red Cross: First aid', 'https://www.redcross.org/take-a-class/first-aid')),
          S('التواصل مع المريض', 'تشرح بلغة بسيطة، تسمع، وتبلغ الخبر الوحش بإنسانية. ده مهارة بتفرق بين دكتور شاطر ودكتور بيحبه الناس.',
            'مستمر',
            L('Geeky Medics: Communication', 'https://www.geekymedics.com/'))
        ]
      },
      {
        title: 'ازاي تذاكر طب',
        note: 'حجم المنهج ضخم. النظام بيكسب على الذكاء.',
        steps: [
          S('التكرار المتباعد (Anki)', 'بدل ما تقرا الحاجة ١٠ مرات في يوم، بتتراجع على فترات متباعدة. Anki بيجدولها لك أوتوماتيك، وده أقوى أسلوب حفظ طويل المدى.',
            'يومي',
            L('Anki', 'https://apps.ankiweb.net/'),
            L('AnkiHub', 'https://www.ankihub.net/')),
          S('الاستدعاء النشط وحل الأسئلة', 'قفل الكتاب وحاول تفتكر وتشرح، وبعدين حل أسئلة MCQ. حل الأسئلة بيكشف اللي مش فاهمه أحسن من القراية.',
            'يومي',
            L('AMBOSS', 'https://www.amboss.com/'),
            L('Lecturio', 'https://www.lecturio.com/')),
          S('خريطة ذهنية وربط', 'اربط التشريح بالفسيولوجي بالباثولوجي بالدواء بدل ما تحفظ كل حاجة لوحدها. مثلًا: الجلطة (باثولوجي) > أعراضها > ECG > الأدوية.',
            'أسبوعي',
            L('Osmosis', 'https://www.osmosis.org/'),
            L('Sketchy', 'https://www.sketchy.com/')),
          S('خطة السنة', 'قسّم المنهج على الأسابيع، حدد يوم للمراجعة، واعمل امتحانات تجريبية. ابدأ بالمواد الكبيرة بدري ومتأخرش الأسئلة لآخر الترم.',
            'أسبوع',
            L('Khan Academy: Health and medicine', 'https://www.khanacademy.org/science/health-and-medicine'))
        ]
      },
      {
        title: 'خطة السنين في مصر',
        note: 'الجامعات بتختلف في اللائحة. دي الأنماط اللي راجعناها من مواقع كليات الطب نفسها.',
        steps: [
          S('نظام ٥+٢ المتكامل', '٥ سنين دراسة وسنتين تدريب إلزامي. في كلية طب المنيا (لائحتي ٢٠١٨ و٢٠٢٣) البرنامج بالنقاط المعتمدة (حوالي ٣١٤ إلى ٣١٨ نقطة)، ومقسم لمقررات أساسية ومتكاملة (بالأجهزة) وإكلينيكية. وفي قصر العيني البرنامج الأساسي ٥ سنين وبعدها سنتين امتياز، والتخرج بـ٣١٤ نقطة معتمدة. كلية طب القوات المسلحة بنفس الشكل: ٥ سنين و٢٤ شهر تدريب.',
            '٥ سنين + سنتين',
            L('طب القاهرة: سياسات القبول والبرنامج', 'https://ar.medicine.cu.edu.eg/acceptance-transfer/'),
            L('طب المنيا: برامج البكالوريوس', 'https://med.minia.edu.eg/courseprogram0.aspx'),
            L('كلية الطب بالقوات المسلحة: نظام الدراسة', 'https://academy.mod.gov.eg/MedStudeyRoles.aspx')),
          S('نظام ٦+١ القديم', '٦ سنين دراسة: ٣ سنين علوم أساسية و٣ سنين إكلينيكي، وبعدها سنة امتياز. في طب المنيا مكتوب إن البرنامج ده منتهي، يعني بيخرج دفعاته الأخيرة. اسأل كليتك عن اللائحة اللي هتدرس بيها.',
            '٦ سنين + سنة',
            L('طب المنيا: برامج البكالوريوس', 'https://med.minia.edu.eg/courseprogram0.aspx')),
          S('مراحل الدراسة (الفكرة العامة)', 'في البرنامج المتكامل: مقررات تأسيسية (فصلين) ثم مقررات متكاملة بالأجهزة (٣ فصول) ثم مقررات إكلينيكية (٥ فصول) حسب لائحة المنيا ٢٠١٨. ولائحة ٢٠٢٣ مقسمة لمرحلتين من ٥ فصول لكل واحدة. المواد الدقيقة في كل سنة بتختلف من كلية لكلية، فاطلع على لائحة كليتك.',
            'مستمر',
            L('طب المنيا: برامج البكالوريوس', 'https://med.minia.edu.eg/courseprogram0.aspx')),
          S('الامتياز ثم الامتحان الوطني', 'بعد التخرج امتياز إلزامي، وبعد ٦ شهور على الأقل بتقدر تدخل الامتحان الوطني لمزاولة المهنة (EMLE) ثم القيد وترخيص المهنة.',
            'سنة أو سنتين',
            L('المجلس الصحي المصري: امتحان مزاولة الطب', 'https://www.ehc.gov.eg/profession-practise-exam-for-human-medicine')),
          S('التخصص بالبورد المصري', 'برنامج تدريب من ٢ لـ ٧ سنين حسب التخصص في مستشفيات معتمدة، وامتحان نهائي مركزي بعد استكمال المهارات المطلوبة.',
            '٢ إلى ٧ سنين',
            L('الإطار العام للبورد المصري', 'https://ims.ehc.gov.eg/medical-egyptian-board'),
            L('المجلس الصحي المصري: البورد المصري', 'https://www.ehc.gov.eg/brd-test'))
        ]
      },
      {
        title: 'بعد التخرج والتخصص',
        note: 'الدراسة مش آخر الطريق. التخصص بيتحدد بميولك وبفرص التدريب.',
        steps: [
          S('الامتياز والامتحان الوطني', 'الامتياز تدريب إلزامي في المستشفيات على كل التخصصات (سنة أو سنتين حسب برنامج كليتك). بعد ٦ شهور تدريب على الأقل بتسجل في الامتحان الوطني لمزاولة المهنة (EMLE) من المجلس الصحي المصري: ١٠٠ سؤال اختيار من متعدد في الباطنة والجراحة والأطفال والنساء والطوارئ، وبيتعمل أونلاين. القيد الأول في سجلات وزارة الصحة لمدة ٥ سنين قابلة للتجديد حسب القانون ١٥٣ لسنة ٢٠١٩. القيد بنقابة الأطباء ليه خطواته: اتأكد منها من موقع النقابة. الشروط والمواعيد بتتغير، فراجع الموقع الرسمي.',
            'سنة أو سنتين',
            L('المجلس الصحي المصري: امتحان مزاولة الطب', 'https://www.ehc.gov.eg/profession-practise-exam-for-human-medicine'),
            L('المجلس الصحي المصري: قواعد الامتحان', 'https://www.ehc.gov.eg/rules-and-conditions'),
            L('نقابة الأطباء', 'https://www.ems.org.eg/')),
          S('اختيار التخصص', 'اسأل نفسك: بتحب جراحة ولا فحص؟ مرضى حالات حادة ولا متابعة مزمنة؟ ساعات عمل وضغط؟ وجرب أكتر من تخصص في الامتياز قبل القرار.',
            'شهور',
            L('Khan Academy', 'https://www.khanacademy.org/science/health-and-medicine')),
          S('البورد المصري والماجستير والدكتوراه', 'البورد المصري (كان اسمه الزمالة المصرية) شهادة بتديها المجلس الصحي المصري بعد برنامج تدريب عملي مدته من ٢ لـ ٧ سنين حسب التخصص، والقبول فيه بتنسيق بيعتمد على التقدير العام وتقدير المادة والسن ورغباتك في المحافظات. وبعدين في مسار الجامعات: ماجستير ودكتوراه. وفي الخارج برامج الإقامة (residency) زي USMLE في أمريكا وPLAB في بريطانيا.',
            'سنين',
            L('المجلس الصحي المصري: البورد المصري', 'https://www.ehc.gov.eg/brd-test'),
            L('الإطار العام للبورد المصري', 'https://ims.ehc.gov.eg/medical-egyptian-board'),
            L('USMLE', 'https://www.usmle.org/'),
            L('PLAB (GMC)', 'https://www.gmc-uk.org/registration-and-licensing/join-the-register/plab')),
          S('الأبحاث والتعلم المستمر', 'الطب بيتغير. اتعلم تقرا ورقة بحثية وتقيّم دليل علمي، وحضور مؤتمرات وكورسات بتفضل طول عمرك.',
            'مستمر',
            L('PubMed', 'https://pubmed.ncbi.nlm.nih.gov/'),
            L('Cochrane', 'https://www.cochrane.org/'))
        ]
      }
    ]
  };

  /* ============================================================
     مجالات المهنة — موجودة كصفحات كاملة (أدوات + قوالب + ملاحظات)
     والمسارات بتتضاف بعدين من نفس الملف
     ============================================================ */
  const pro = (id, name, en, icon, tagline, outline, templates) => ({
    id, name, en, icon, tagline,
    soon: true,
    tools: TOOLS_BASIC,
    templates: templates || ['cv', 'meeting-notes', 'project-plan'],
    outline: outline,
    phases: []
  });

  const student = {
    id: 'student',
    name: 'الطالب',
    en: 'Student',
    icon: 'cap',
    tagline: 'منهج البكالوريا مادة مادة: ملخصات وفلاش كاردز وكويزات، وخطة مذاكرة لكل امتحان.',
    level: 'تانية بكالوريا (الصف الثاني الثانوي)',
    duration: 'التاريخ والعربي والإنجليزي: مواد مشتركة، كل واحدة ١٠٠ درجة من ٦٠٠، والامتحانات من كتاب الوزارة حصرًا',
    tools: TOOLS_BASIC.concat(['schoolcards', 'schoolquiz']),
    templates: ['cv', 'meeting-notes', 'project-plan'],
    outline: ['قالب خطة مذاكرة', 'ملخص محاضرة', 'جدول امتحانات'],
    phases: [
      {
        title: 'التاريخ — الوحدات الست (٢٤ درس)',
        note: 'الملخصات والأسئلة مبنية على كتاب الوزارة «التاريخ الوطني – البكالوريا المصرية» ٢٠٢٦/٢٠٢٧ حسب مراجعات موثقة متطابقة مع الكتاب، والامتحان بييجي من الكتاب حصرًا.',
        steps: [
          S('الوحدة الأولى: مصر بين الماضي والحاضر — ملخص الدروس الأربعة',
            '٤ دروس وقاعدة واحدة: الدولة بتقوى لما تكون متماسكة من جوه، وبتبقى مطمع لما تضعف. الدرس الأول: الدولة وحدة سياسية ليها ٤ أركان (الشعب وهو مصدر السلطات، الحيز الجغرافي: يابس ومياه إقليمية ١٢ ميل ومجال جوي، السلطة: تشريعية وتنفيذية وقضائية، السيادة: داخلية وخارجية)، ومقوماتها الموقع والنيل والتجانس البشري، والعامل الحاسم الحكومة المركزية بعد توحيد مينا للقطرين. التاني: الدولة القديمة ومقاومة الاحتلال — الهكسوس (عاصمتهم أواريس) اتطردوا على ٣ مراحل: سقنن رع ثم كامس ثم أحمس مع دور الملكة إياح حتب، وبعدين الفرس ٥٢٥ ق.م بقيادة قمبيز الثاني، والإسكندر ٣٣٢ ق.م من غير مقاومة، والبطالمة بعد ٣٢٣ ق.م، والرومان بعد أكتيوم و«عصر الشهداء» في عهد دقلديانوس. التالت: العصر الوسيط — من الفتح العربي ٦٤١م بقت مصر مركز قيادي: الطولونية والإخشيدية، الفاطميين أسسوا القاهرة والأزهر، الأيوبيين والمماليك صدوا الصليبيين والمغول، لحد الولاية العثمانية ١٥١٧م «درة التاج». الرابع: العصر الحديث — الحملة الفرنسية صدمة حضارية، محمد علي ١٨٠٥م بنى جيش وصناعة وبعثات واتضرب مشروعه بمعاهدة لندن ١٨٤٠، وإسماعيل أخد لقب الخديو ١٨٦٧ وافتتح قناة السويس ١٨٦٩، والديون قادت للاحتلال البريطاني ١٨٨٢.',
            'يومين',
            L('مراجعة الوحدة الأولى كاملة مع حل التقييم (أحمد غنيم)', 'https://ahmedghoniem.com/%d9%85%d8%b1%d8%a7%d8%ac%d8%b9%d8%a9-%d8%b4%d8%a7%d9%85%d9%84%d8%a9-%d8%b9%d9%84%d9%89-%d8%a7%d9%84%d9%88%d8%ad%d8%af%d8%a9-%d8%a7%d9%84%d8%a3%d9%88%d9%84%d9%89-%d8%aa%d8%a7%d8%b1%d9%8a/'),
            L('فهرس المنهج كامل بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-tarikh-tanya-bac/'),
            L('التقييم الختامي على الوحدة الأولى (Gen Z Study)', 'https://www.genzstudi.com/EgyptianBaccalaureate2/EgyptianHistory/taqyeem-khitami-al-wihda-al-ula-lesson'),
            L('الوحدة الأولى بالدروس والتدريبات (الحامول)', 'https://edu.elhamul.com/unit/alwahda-alola-misr-bain-almadi-walhadir-tania-bakaloria')),
          S('الوحدة الأولى: أسئلة التقييم الختامي وطريقة الإجابة',
            'الأسئلة المقالية بتدور على فكرة «الصراع بين الداخل والخارج»: ناقش العبارة عبر العصور القديمة والوسطى والحديثة؛ فسّر العلاقة الطردية بين ضعف الداخل والأطماع الخارجية (الهكسوس مع ضعف السلطة آخر الدولة الوسطى، الفرس مع اضطراب العصر المتأخر، البريطانيون مع أزمة الديون)؛ قارن أسباب الخضوع قديمًا وحديثًا (قديمًا: ضعف سياسي وعسكري — حديثًا: ضعف اقتصادي ومالي مع تنافس استعماري على القناة)؛ وناقش «الموقع نعمة ونقمة». الحكم الجاهز في كل سؤال: العامل الحاسم دايمًا قوة الداخل، لأن الموقع والموارد ثابتين لكن نتيجتهم بتتغير حسب قوة الدولة. الحلول النموذجية كاملة بأسلوب الامتحان في اللينكات.',
            'نص يوم',
            L('حل أسئلة التقييم الختامي للوحدة الأولى (أحمد غنيم)', 'https://ahmedghoniem.com/%d9%85%d8%b1%d8%a7%d8%ac%d8%b9%d8%a9-%d8%b4%d8%a7%d9%85%d9%84%d8%a9-%d8%b9%d9%84%d9%89-%d8%a7%d9%84%d9%88%d8%ad%d8%af%d8%a9-%d8%a7%d9%84%d8%a3%d9%88%d9%84%d9%89-%d8%aa%d8%a7%d8%b1%d9%8a/'),
            L('تقييم ختامي تفاعلي على الوحدة (Gen Z Study)', 'https://www.genzstudi.com/EgyptianBaccalaureate2/EgyptianHistory/taqyeem-khitami-al-wihda-al-ula-lesson')),
          S('الوحدة الثانية: تحولات القوة وبناء الوعي — ملخص الدروس الأربعة',
            'السؤال المحوري للوحدة: أيهما أخطر في تشكيل مصير الدول، الصراع على الأرض ولا الصراع على الوعي؟ الدرس الأول: سياسات الاحتلال — فرنسا تقربت (منشورات وعلماء ومجمع علمي) ثم قمعت (ثورتا القاهرة)، ووصف مصر وحجر رشيد فك رموزه شامبليون ١٨٢٢؛ والتدخل الأوروبي: بلطة ليمان ١٨٣٨، لندن ١٨٤٠، الديون، المراقبة الثنائية ١٨٧٦، الوزارة المختلطة، التل الكبير ١٨٨٢؛ وبريطانيا احتلال غير مباشر: سيطرة سياسية وتفكيك الجيش ومحاكم مختلطة وقطن وتقليص التعليم. التاني: صمود الشعب — من وثيقة الشرقاوي ١٧٩٥ للطهطاوي (الألسن) والأفغاني (العمل السياسي) ومحمد عبده (تجديد الفكر)، العرابية «مصر للمصريين»، مصطفى كامل (اللواء ودنشواي والحزب الوطني) ومحمد فريد (رفض مد امتياز القناة والنقابات)، وسعد زغلول وثورة ١٩١٩: الهلال مع الصليب، تصريح ١٩٢٢، دستور ١٩٢٣، وهدى شعراوي وصفية زغلول. التالت: ثورة ٢٣ يوليو ١٩٥٢ — عواملها (٤ فبراير ١٩٤٢، نكبة ١٩٤٨، احتكار النصف في المئة، ضعف التنمية)، مقدماتها (إلغاء معاهدة ١٩٣٦، الإسماعيلية ٢٥ يناير، حريق القاهرة ٢٦ يناير ١٩٥٢)، ونتائجها (تنازل فاروق ٢٦ يوليو، الإصلاح الزراعي، مجانية التعليم، الجلاء ١٩٥٤، تأميم القناة ١٩٥٦). الرابع: الهوية الوطنية في مواجهة الاستعمار الجديد — ديون وتكنولوجيا وحروب جيل رابع هدفها احتلال العقول، وأدواته الإعلام المضلل والفقاعات المعلوماتية والقيادات الوهمية وتشويه التاريخ واستهداف القيم، وحمايته الأسرة والأزهر والكنيسة والمدارس والإعلام الوطني.',
            'يومين',
            L('مراجعة الوحدة الثانية كاملة مع حل التقييم (أحمد غنيم)', 'https://ahmedghoniem.com/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%B4%D8%A7%D9%85%D9%84%D8%A9-%D8%B9%D9%84%D9%89-%D8%A7%D9%84%D9%88%D8%AD%D8%AF%D8%A9-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A%D8%A9-%D8%AA%D8%A7%D8%B1/'),
            L('شرح الدرس الأول مكتوب (تاريخاوي)', 'https://mrtarikhawy.com/lectures/2-1'),
            L('فهرس المنهج كامل بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-tarikh-tanya-bac/')),
          S('الوحدة الثانية: أسئلة التقييم الختامي وطريقة الإجابة',
            'الأسئلة المقالية المتوقعة: العلاقة بين التحديث والتبعية والاستقلال (محمد علي موّل ذاتيًا فاقترب من الاستقلال، إسماعيل موّل بالديون فجاب التبعية ثم الاحتلال، والاستقلال رجع بالجلاء ١٩٥٤ والتأميم ١٩٥٦)؛ «تزييف الوعي أخطر من الصراع العسكري» (العرابية فشلت عسكريًا ونجحت فكريًا)؛ المقارنة بين الاستعمار القديم (جيوش واحتلال مباشر وسيطرة على الموارد) والجديد (ديون وإعلام وشائعات وقيادات وهمية، وهدفه احتلال العقول)؛ المقارنة بين ثورتي ١٨٨٢ و١٩١٩ في تشكيل الوعي الوطني؛ وأسباب الاحتلال البريطاني (أهمية قناة السويس والطريق إلى الهند، الديون، ضعف الخديو توفيق). الحلول النموذجية كاملة في اللينكات.',
            'نص يوم',
            L('حل أسئلة التقييم الختامي للوحدة الثانية (أحمد غنيم)', 'https://ahmedghoniem.com/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%B4%D8%A7%D9%85%D9%84%D8%A9-%D8%B9%D9%84%D9%89-%D8%A7%D9%84%D9%88%D8%AD%D8%AF%D8%A9-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A%D8%A9-%D8%AA%D8%A7%D8%B1/')),
          S('خطة مراجعة مقترحة قبل الامتحان',
            'خطة مقترحة على ٦ أيام: اليوم ١ و٢ الوحدة الأولى (ذاكر الملخص، اقلب الفلاش كاردز، اعمل الكويز)؛ اليوم ٣ و٤ الوحدة الثانية بنفس الطريقة؛ اليوم ٥ حل أسئلة التقييم الختامي للوحدتين بإيدك من غير ما تبص في الإجابة؛ اليوم ٦ راجع الجدول الزمني والتواريخ اللي في الفلاش كاردز واعيد الكويزات؛ وليلة الامتحان بص على اللي غلطت فيه بس. الفلاش كاردز والكويز جوه تاب الأدوات في المجال ده (فلاش كاردز مدرسية وكويز مدرسي — اختر قسم التاريخ).',
            '٦ أيام',
            L('النماذج الاسترشادية الرسمية للامتحان (وزارة التربية والتعليم)', 'https://moe.gov.eg/ar/guide_models1_2sec/'),
            L('كتاب الوزارة — المكتبة الإلكترونية', 'https://ellibrary.moe.gov.eg/books/')),
          S('الوحدة 1 (مصر بين الماضي والحاضر) — الدرس الأول: بناء الدولة المصرية واستمرارها عبر التاريخ',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): الدولة كيان سياسي مُنظَّم يقوم على أركان أساسية مترابطة، إذا اختل أحدها تأثَّر كيان الدولة بأكمله، ولا يكتمل وجود الدولة إلا بتوافر مقومات تدعم نشأتها وتحافظ على استقرارها، وقد عرفت مصر فكرة الدولة منذ آلاف السنين. محاور الدرس بالترتيب: مفهوم الدولة، أركان الدولة الأربعة، مقومات نشأة الدولة المصرية. الدرس في كتاب الوزارة من صفحة 9. الفيديو المتأكد منه للدرس: قناة القيصر -Gomaa El Sayed (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-1-1/'),
            L('أسئلة اختيار من متعدد على الوحدة 1', 'https://elbakalorya.com/asila-ikhtiyar-tarikh-wehda-1/'),
            L('فيديو إضافي (من مدرسين عمرو): Mr / Mohamed Nasser - أ / محمد ناصر', 'https://www.youtube.com/watch?v=a2tbj2Ix-Ok')),
          S('الوحدة 1 (مصر بين الماضي والحاضر) — الدرس الثاني: الدولة المصرية القديمة ومقاومة الاحتلال',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): إن الموقع الجغرافي المتميز لمصر ومواردها الاقتصادية الضخمة جعلاها مركزًا مهمًا في العالم القديم، لكن فترات ضعف الدولة جعلتها هدفًا للأطماع الخارجية. محاور الدرس بالترتيب: دوافع احتلال مصر عبر التاريخ، غزو الهكسوس لمصر، الغزو الفارسي لمصر، غزو الإسكندر الأكبر لمصر. الدرس في كتاب الوزارة من صفحة 21. الفيديو المتأكد منه للدرس: قناة Mr / Mohamed Nasser - أ / محمد ناصر (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-1-2/'),
            L('فيديو إضافي (من مدرسين عمرو): Ms /Rania Sharawy رانيا شعراوي ', 'https://www.youtube.com/watch?v=JlITcsMGY0k'),
            L('فيديو إضافي (مدرس تاني): جنرال التاريخ / أحمد بدر الدين ', 'https://www.youtube.com/watch?v=t4DGowCzXYY')),
          S('الوحدة 1 (مصر بين الماضي والحاضر) — الدرس الثالث: التحولات الكبرى في مصر (العصر الوسيط)',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): شهدت مصر خلال العصر الوسيط تحولات سياسية واجتماعية واقتصادية وحضارية، أدت إلى انتقالها من ولاية تابعة للدولة الإسلامية الكبرى إلى مركز قيادي مُؤثِّر في العالم الإسلامي. محاور الدرس بالترتيب: التحول السياسي، التحول الاجتماعي بعد الفتح الإسلامي، التحول الثقافي والفكري، العواصم والمدن الإسلامية، مكانة مصر الإقليمية والدولية. الدرس في كتاب الوزارة من صفحة 31. الفيديو المتأكد منه للدرس: قناة Mr / Mohamed Nasser - أ / محمد ناصر (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-1-3/'),
            L('فيديو إضافي (من مدرسين عمرو): مستر احمد الدهبي - mr. ahmed eldahaby', 'https://www.youtube.com/watch?v=j1x5DRlT2xs'),
            L('فيديو إضافي (من مدرسين عمرو): Ms /Rania Sharawy رانيا شعراوي ', 'https://www.youtube.com/watch?v=6sKzRYe4Bl0'),
            L('فيديو إضافي (مدرس تاني): RaNia El.Mohamedy - رانيا المحمدي', 'https://www.youtube.com/watch?v=CtANfviIYIk')),
          S('الوحدة 1 (مصر بين الماضي والحاضر) — الدرس الرابع: التحولات الكبرى في مصر (العصر الحديث)',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): يُمثِّل تاريخ مصر في العصر الحديث رحلة طويلة ومتداخلة من التحولات السياسية والاقتصادية والاجتماعية، سعت خلالها البلاد إلى بناء دولة حديثة مستقلة، لكن هذه المحاولات واجهت تحديات داخلية وضغوطًا خارجية. محاور الدرس بالترتيب: التحولات السياسية، التحولات الاقتصادية، التحولات الاجتماعية، التحولات الفكرية، مكانة مصر الإقليمية. الدرس في كتاب الوزارة من صفحة 41. الفيديو المتأكد منه للدرس: قناة Mr / Mohamed Nasser - أ / محمد ناصر (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-1-4/'),
            L('فيديو إضافي (من مدرسين عمرو): Ms /Rania Sharawy رانيا شعراوي ', 'https://www.youtube.com/watch?v=fKkrT1WFu94'),
            L('فيديو إضافي (مدرس تاني): ayman elkamash مستر ايمن القماش', 'https://www.youtube.com/watch?v=YKmnYfWg4FQ')),
          S('الوحدة 2 (تحولات القوة وبناء الوعي بمصر في العصر الحديث والمعاصر) — الدرس الأول: سياسات الاحتلال بمصر في العصر الحديث',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): كانت مصر ساحة للتنافس الاستعماري بعد الثورة الصناعية ؛ حيث طمعت الدول الأوروبية في المواد الخام والأسواق، وسرعان ما انتقل هذا التنافس إلى مصر، وكانت الحملة الفرنسية بداية للهجمة الاستعمارية الأوروبية على مصر. محاور الدرس بالترتيب: سياسات فرنسا في مصر، التدخل الأجنبي في شئون مصر، سياسات الاحتلال البريطاني (1882–1914م). الدرس في كتاب الوزارة من صفحة 55. الفيديو المتأكد منه للدرس: قناة Ms /Rania Sharawy رانيا شعراوي  (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-2-1/'),
            L('أسئلة اختيار من متعدد على الوحدة 2', 'https://elbakalorya.com/asila-ikhtiyar-tarikh-wehda-2/'),
            L('فيديو إضافي (مدرس تاني): إسلام الصعيدى - Eslam Elseady', 'https://www.youtube.com/watch?v=pCo1ljtXgew')),
          S('الوحدة 2 (تحولات القوة وبناء الوعي بمصر في العصر الحديث والمعاصر) — الدرس الثاني: صمود الشعب المصري ومقاومة الاحتلال',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): أثبَتَ الشعب المصري على مرِّ العصور قدرته على الصمود في مواجهة الاحتلال والدفاع عن هويته واستقلاله، منذ مقاومة المصريين للغزاة في العصور القديمة، مرورًا بالتصدي للحملة الفرنسية على مصر، ثم استمرار النضال ضد الاحتلال الأجنبي والمطالبة بالاستقلال، مما يعكس روح التحدي لدى المصريين، وإصرارهم على حماية وطنهم والحفاظ على هويتهم رغم كل محاولات السيطرة والهيمنة. محاور الدرس بالترتيب: الحملة الفرنسية وبداية تشكيل الوعي المصري، محمد علي — من الفكر إلى التطبيق، المثقفون والنهضة الفكرية، الثورة العرابية (1881–1882م) — من الوعي إلى الفعل، مصطفى كامل ومحمد فريد وقيادة الحركة الوطنية، سعد زغلول وثورة 1919م، دور المرأة في الحركة الوطنية. الدرس في كتاب الوزارة من صفحة 64. الفيديو المتأكد منه للدرس: قناة القيصر -Gomaa El Sayed (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-2-2/'),
            L('فيديو إضافي (من مدرسين عمرو): أحمد زهران', 'https://www.youtube.com/watch?v=R4Yvr3UGxB8'),
            L('فيديو إضافي (من مدرسين عمرو): Ms /Rania Sharawy رانيا شعراوي ', 'https://www.youtube.com/watch?v=QtWP2EA5UeE'),
            L('فيديو إضافي (مدرس تاني):  الخديوي ابراهيم بحيري - Ibrahim behary ', 'https://www.youtube.com/watch?v=GszgMVXbdfs')),
          S('الوحدة 2 (تحولات القوة وبناء الوعي بمصر في العصر الحديث والمعاصر) — الدرس الثالث: ثورة 23 يوليو والتحولات الكبرى في مصر',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): تراكمت عوامل ضعف النظام الملكي، وتوجهت أنظار القوى السياسية المدنية إلى الضباط الوطنيين باعتبارهم القوى القادرة على تغيير الأوضاع وتحقيق تطلعات الشعب المصري إلى الحرية والاستقلال. محاور الدرس بالترتيب: عوامل قيام ثورة 23 يوليو 1952م، مقدمات الثورة، نتائج ثورة 23 يوليو. الدرس في كتاب الوزارة من صفحة 73. الفيديو المتأكد منه للدرس: قناة Mr Ahmed adel كلام مؤرخين (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-2-3/'),
            L('فيديو إضافي (من مدرسين عمرو): Ms /Rania Sharawy رانيا شعراوي ', 'https://www.youtube.com/watch?v=s-NdoZJEsnQ')),
          S('الوحدة 2 (تحولات القوة وبناء الوعي بمصر في العصر الحديث والمعاصر) — الدرس الرابع: الهُوية الوطنية في مواجهة الاستعمار الجديد',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): تُمثِّل الهُوية الوطنية المصرية ركيزة أساسية للحفاظ على المجتمع وتماسُكه في مواجهة تهديدات العصر الرقمي ؛ حيث لم تعُد التهديدات عسكرية فقط، بل أصبحت تهديدات فكرية وثقافية تستهدف العقول ؛ حيث تعتمد حروب الجيل الرابع وأدوات الاستعمار الجديد على الإعلام والتكنولوجيا في إعادة تشكيل الوعي وتوجيه الإدراك، ومن هنا تبرز أهمية تنمية الوعي النقدي وتعزيز التماسك المجتمعي لحماية الهُوية الوطنية. محاور الدرس بالترتيب: مفهوم الاستعمار الجديد، أدوات حروب الجيل الرابع، حماية الهُوية ومواجهة حروب الجيل الرابع (بناء المناعة الفكرية). الدرس في كتاب الوزارة من صفحة 83. الفيديو المتأكد منه للدرس: قناة Ms /Rania Sharawy رانيا شعراوي  (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-2-4/'),
            L('فيديو إضافي (مدرس تاني): مستر مصطفي ناصر ( الانصاري ) - MR MOSTAF', 'https://www.youtube.com/watch?v=KkfNNK2Jtuc')),
          S('الوحدة 3 (مصر وقضايا التحرر الوطني في الوطن العربي وإفريقيا) — الدرس الأول: حركات التحرر الوطني ضد الاحتلال الفرنسي والإيطالي في العالم العربي',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): لم يقتصر الاستعمار الفرنسي والإيطالي في الوطن العربي على القوة العسكرية، بل مثَّل مشروعًا استعماريًا متكاملًا للسيطرة على الأرض واستغلال الاقتصاد والموارد وفرض الهيمنة الثقافية، و لم يهنأ الاستعمار بوجوده؛ حيث واجهته قوى وطنية أسهمت في تحقيق الاستقلال. محاور الدرس بالترتيب: آليات السيطرة الاستعمارية الفرنسية في الوطن العربي، آليات السيطرة الاستعمارية الإيطالية في ليبيا، أساليب المقاومة. تواريخ وأسماء مهمة: 1830 احتلال فرنسا للجزائر بعد حادثة المروحة 1881 الحماية الفرنسية على تونس 1912 المغرب 1920 الانتداب الفرنسي على سوريا ولبنان 1925 الثورة السورية الكبرى — سلطان باشا الأطرش 1931 إعدام عمر المختار 1954–1962 ثورة التحرير الجزائرية — جبهة التحرير الوطني الأسماء اللي لازم تعرفها: عمر المختار (ليبيا) · سلطان باشا الأطرش (سوريا) · الشيخ ماء العينين (موريتانيا) · أحمد بن بلة وهواري بومدين والعربي بن مهيدي (الجزائر) · علال الفاسي والسلطان محمد الخامس (المغرب) · الحبيب بورقيبة (تونس).. الدرس في كتاب الوزارة من صفحة 95. الفيديو المتأكد منه للدرس: قناة القيصر -Gomaa El Sayed (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-3-1/'),
            L('أسئلة اختيار من متعدد على الوحدة 3', 'https://elbakalorya.com/asila-ikhtiyar-tarikh-wehda-3/'),
            L('فيديو إضافي (من مدرسين عمرو): Mr / Mohamed Nasser - أ / محمد ناصر', 'https://www.youtube.com/watch?v=BlI4mnkexIA'),
            L('فيديو إضافي (مدرس تاني): مستر مصطفي ناصر ( الانصاري ) - MR MOSTAF', 'https://www.youtube.com/watch?v=kf7P4-t0vtg')),
          S('الوحدة 3 (مصر وقضايا التحرر الوطني في الوطن العربي وإفريقيا) — الدرس الثاني: حركات التحرر الوطني ضد الاحتلال البريطاني والإسباني في العالم العربي',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): احتلت بريطانيا مصر وبعض الدول العربية، لكن واجهتها مقاومة عنيفة تعددت صورها، حتى انتهى الأمر بحصول الدول العربية على الاستقلال. محاور الدرس بالترتيب: آليات السيطرة الاستعمارية البريطانية، أشكال المقاومة ضد الاستعمار. تواريخ وأسماء مهمة: 1820 معاهدة الصلح العامة في الخليج العربي 1882 احتلال مصر والسيطرة على قناة السويس 1919 ثورة 1919 في مصر — ومعها المقاومة المسلحة 1920 ثورة العراق · وفرض الانتداب على العراق وفلسطين الأسماء: محمد بن عبد الكريم الخطابي (المغرب — ضد إسبانيا) · جمال عبد الناصر (مصر) · رشيد عالي الكيلاني (العراق) · و جمعية الانتقام و حزب الوفد في مصر.. الدرس في كتاب الوزارة من صفحة 105. الفيديو المتأكد منه للدرس: قناة Ms /Rania Sharawy رانيا شعراوي  (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-3-2/'),
            L('فيديو إضافي (مدرس تاني): التاريخ مع أحمد الجيزي | Mr Ahmed Elgeez', 'https://www.youtube.com/watch?v=IQva6Ov1Gfo')),
          S('الوحدة 3 (مصر وقضايا التحرر الوطني في الوطن العربي وإفريقيا) — الدرس الثالث: مرتكزات الدور المصري إقليميًا ودوليًا',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): لم يكن الدور الإقليمي والدولي لمصر نتاجًا للصدفة، بل هو حصيلة تفاعُل بين موقع جيوسياسي فريد عند ملتقى قارات العالم القديم وإرادة سياسية وطنية عُزِّزت بعد ثورة 1952م ؛ حيث تبنت مبادئ الاستقلال والتوازن الدولي ودعم حركات التحرر، إلى جانب توظيف أدوات القوة المختلفة، وعلى رأسها القوة الناعمة ؛ بما رسَّخ مكانة مصر بوصفها عضوًا فعالًا مؤثرًا في محيطها الإقليمي والدولي. محاور الدرس بالترتيب: الموقع الجيوسياسي لمصر، السياسة الخارجية بعد عام 1952م، القوة الناعمة المصرية. الدرس في كتاب الوزارة من صفحة 112. الفيديو المتأكد منه للدرس: قناة Ms /Rania Sharawy رانيا شعراوي  (من مدرسين عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-3-3/'),
            L('فيديو إضافي (مدرس تاني): احكيلي تاريخ', 'https://www.youtube.com/watch?v=SgxhpUuVT_Y')),
          S('الوحدة 3 (مصر وقضايا التحرر الوطني في الوطن العربي وإفريقيا) — الدرس الرابع: دور مصر في دعم حركات التحرر الوطني',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): بعد نجاح ثورة 23 يوليو اتضحت معالم السياسة المصرية تجاه الدول العربية؛ حيث كانت قناعة القيادة المصرية أن استمرار احتلال الدول العربية فيه تهديد للأمن القومي المصري، ومن هنا زادت قناعة تأييد مصر لحركات التحرر الوطني؛ استكمالًا لدورها الفعال قبل الثورة. ولم يقف الأمر عند الدول العربية في الجزائر وليبيا واليمن وغيرها، بل انطلقت مصر تؤيد الدول الإفريقية، خاصة جنوب إفريقيا، وسرعان ما أصبحت مصر قِبلة للثوار والفدائيين من الدول المحتلة حول العالم. محاور الدرس بالترتيب: التحرر الوطني للجزائر، التحرر الوطني لليمن، التحرر الوطني للعراق، التحرر الوطني لجنوب إفريقيا. الدرس في كتاب الوزارة من صفحة 118. الفيديو المتأكد منه للدرس: قناة مستر يوسف ميلاد | Mr. Youssef Milad (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-3-4/')),
          S('الوحدة 4 (الحرب العالمية الأولى والثانية وتحولات النظام الدولي) — الدرس الأول: مقدمات الحرب العالمية الأولى',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): شهدت أوروبا فترة ما قبل الحرب العالمية الأولى تقدمًا صناعيًا وعلميًا سريعًا، أسهم في تعزيز قوتها ودفعها إلى التوسع والاحتلال ؛ و تصاعدت حدة التنافس بين الدول الأوروبية، حيث اتجهت إلى تكوين تحالفات عسكرية متصارعة، و تنامت النزعات القومية، و تسارعت حدة سباق التسلح ؛ مما مهَّد لاندلاع الحرب العالمية الأولى. محاور الدرس بالترتيب: عوامل اندلاع الحرب العالمية الأولى، الأزمات الكبرى — الأزمة البلقانية (1912–1913م)، مصر في بؤرة التنافس الدولي قبل الحرب. الدرس في كتاب الوزارة من صفحة 9. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-4-1/'),
            L('أسئلة اختيار من متعدد على الوحدة 4', 'https://elbakalorya.com/asila-ikhtiyar-tarikh-wehda-4/')),
          S('الوحدة 4 (الحرب العالمية الأولى والثانية وتحولات النظام الدولي) — الدرس الثاني: الحرب العالمية الأولى: المعارك الكبرى',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): تحوَّلت الحرب العالمية الأولى من نزاع أوروبي محدود إلى صراع عالمي شامل نتيجة لتصادم المصالح بين الدول الرأسمالية الأوروبية الكبرى ؛ مما أدى إلى اتساع نطاق الحرب وامتداد آثارها عالميًا. و كان لمصر نصيب من هذه الآثار؛ إذ تأثرت أوضاعها السياسية والاقتصادية والاجتماعية نتيجة وقوعها تحت الاحتلال البريطاني، واستغلال مواردها وإمكاناتها لخدمة المجهود الحربي البريطاني. محاور الدرس بالترتيب: خصائص الحرب العالمية الأولى، أطراف الحرب، بداية الحرب، مراحل الحرب وأهم المعارك، مصر في الحرب العالمية الأولى، نتائج الحرب العالمية الأولى. الدرس في كتاب الوزارة من صفحة 17. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-4-2/')),
          S('الوحدة 4 (الحرب العالمية الأولى والثانية وتحولات النظام الدولي) — الدرس الثالث: مقدمات الحرب العالمية الثانية',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): لم تنجح معاهدة فرساي بعد الحرب العالمية الأولى في تحقيق استقرار حقيقي في أوروبا؛ إذ أسهمت شروطها القاسية، إلى جانب ضعف عصبة الأمم، في تصاعد مشاعر الغضب والرغبة في الانتقام، خاصة داخل ألمانيا؛ مما جعل السلام هشًّا ومهَّد لصعود الأنظمة الديكتاتورية وتصاعد التوتر الدولي، لتنتهي أوروبا والعالم إلى اندلاع الحرب العالمية الثانية. محاور الدرس بالترتيب: المعاهدات السياسية، عصبة الأمم، الأزمة الاقتصادية العالمية 1929م، صعود الأنظمة الديكتاتورية، التحالفات العسكرية الجديدة، مصر وأهميتها الإستراتيجية قُبيل الحرب. الدرس في كتاب الوزارة من صفحة 25. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-4-3/')),
          S('الوحدة 4 (الحرب العالمية الأولى والثانية وتحولات النظام الدولي) — الدرس الرابع: من الحرب العالمية الثانية إلى الحرب الباردة',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): قُدِّر على العالم أن يشهد حربًا عالمية ثانية كانت أشرس وأكثر دمارًا على البشرية من الحرب العالمية الأولى، وقد ارتبط بهذه الحرب تدشين النظام العالمي الجديد، ومن ثم أدى ذلك إلى إحداث تغيرات كبيرة في رسم خريطة الصراعات في العالم وصولًا إلى الحرب الباردة. محاور الدرس بالترتيب: الحرب العالمية الثانية، وضع مصر أثناء الحرب، الحرب الباردة وصراع المعسكرين، مصر بين صراع النفوذ الدولي وسياسة الحياد الإيجابي. الدرس في كتاب الوزارة من صفحة 32. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-4-4/')),
          S('الوحدة 5 (مصر والقضية الفلسطينية) — الدرس الأول: القضية الفلسطينية والتحولات الدولية حتى عام 1948م',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): توضح القضية الفلسطينية كيف أدى تداخُل الفكر الصهيوني مع الانتداب البريطاني والمصالح الدولية إلى تحويلها من قضية شعب يحاول الحفاظ على أرضه إلى قضية دولية معقدة، وقد بلغ هذا التحول ذروته بقرار التقسيم عام 1947م واغتصاب إسرائيل للأراضي الفلسطينية عام 1948م. محاور الدرس بالترتيب: نشأة الحركة الصهيونية، أهداف الحركة الصهيونية، فلسطين بين قداسة المكان وأهمية الموقع، دور بريطانيا في دعم الحركة الصهيونية، المقاومة الفلسطينية ومواجهة الاستيطان، دور الولايات المتحدة الأمريكية، قرار تقسيم فلسطين عام 1947م، إعلان قيام دولة إسرائيل 1948م. تواريخ وأسماء مهمة: 1869 افتتاح قناة السويس — وازدياد أهمية فلسطين 1897 مؤتمر بازل بسويسرا — تيودور هرتزل 1917 تصريح بلفور 1920 · 1922 مؤتمر سان ريمو · واعتماد عصبة الأمم للانتداب 1922 · 1930 · 1939 الكتب البيضاء الثلاثة 1929 ثورة البراق 1936–1939 الثورة الفلسطينية الكبرى — الحاج أمين الحسيني 1937 لجنة بيل — وفشل مشروعها 1946 اللجنة الأنجلو أمريكية وتوصية الـ100 ألف 29 نوفمبر 1947 القرار 181 — قرار التقسيم 14 مايو 1948 بن جوريون يعلن قيام دولة إسرائيل. الدرس في كتاب الوزارة من صفحة 45. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-5-1/'),
            L('أسئلة اختيار من متعدد على الوحدة 5', 'https://elbakalorya.com/asila-ikhtiyar-tarikh-wehda-5/')),
          S('الوحدة 5 (مصر والقضية الفلسطينية) — الدرس الثاني: مصر والصراع العربي الإسرائيلي',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): تُعَد الحروب العربية الإسرائيلية محطات تاريخية فارقة اختبرت قدرة مصر على حماية أمنها القومي والدفاع عن سيادتها؛ فقد كشفت حرب 1948م ضعف النظام الملكي، وأكد العدوان الثلاثي 1956م أهمية التمسك بالسيادة الوطنية واستقلال القرار الوطني، بينما أظهرت حرب 1967م خطورة سوء التقدير وضعف الاستعداد العسكري، وجاءت حرب الاستنزاف لتعيد بناء قدرات القوات المسلحة وتعزِّز الثقة وتمهِّد الطريق لاستعادة الأرض. محاور الدرس بالترتيب: حرب فلسطين 1948م، العدوان الثلاثي 1956م، حرب 1967م، مرحلة الصمود والتصدي، حرب الاستنزاف (1969–1970م). تواريخ وأسماء مهمة: 14 مايو 1948 إعلان قيام إسرائيل — ودخول الجيوش العربية في اليوم التالي 1949 اتفاقية الهدنة ونهاية حصار الفالوجا 29 أكتوبر 1956 بدء العدوان بالهجوم الإسرائيلي على سيناء 30 أكتوبر 1956 الإنذار الأنجلو فرنسي — أنطوني إيدن مطلع 1957 انسحاب الدول المعتدية ونهاية العدوان 5 يونيو 1967 النكسة يوليو 1967 معركة رأس العش أكتوبر 1967 تدمير المدمرة إيلات 22 نوفمبر 1967 صدور قرار مجلس الأمن 242 بالإجماع 1969–1970 حرب الاستنزاف — الفريق أول عبد المنعم رياض. الدرس في كتاب الوزارة من صفحة 54. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-5-2/')),
          S('الوحدة 5 (مصر والقضية الفلسطينية) — الدرس الثالث: حرب أكتوبر 1973م (ملحمة العبور والنصر)',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): لم تكن حرب أكتوبر 1973م مجرد استعادة للثقة في القدرة العسكرية المصرية، بل كانت نموذجًا في إدارة الصراع؛ حيث استخدمت مصر القوة العسكرية لتغيير الواقع، ثم استخدمت الدبلوماسية والقانون لاستكمال استرداد الأرض. محاور الدرس بالترتيب: التخطيط العسكري للمعركة، التنسيق العربي، عبقرية الأداء العسكري، نتائج حرب أكتوبر 1973م. الدرس في كتاب الوزارة من صفحة 63. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-5-3/')),
          S('الوحدة 5 (مصر والقضية الفلسطينية) — الدرس الرابع: مصر والقضية الفلسطينية بعد حرب أكتوبر 1973م',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): بعد انتصار مصر في حرب أكتوبر 1973م، انتقل الدور المصري في القضية الفلسطينية من ميدان المواجهة العسكرية المباشرة إلى مسار السياسة والدبلوماسية والوساطة، وواصلت مصر دعم الحقوق الفلسطينية، والمشاركة في جهود التسوية، ووقف التصعيد في غزة. محاور الدرس بالترتيب: القضية الفلسطينية ومعاهدة السلام 1979م، الانتفاضة الفلسطينية الأولى 1987م، مؤتمر مدريد للسلام 1991م، اتفاقية أوسلو 1993م، الانتفاضة الفلسطينية الثانية 2000م، الحروب على غزة (2008–2023)، قمة شرم الشيخ للسلام 2025م. الدرس في كتاب الوزارة من صفحة 74. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-5-4/')),
          S('الوحدة 6 (السلام العالمي بين الواقع والمأمول) — الدرس الأول: مفهوم السلام العالمي وتطوره',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): السلام العالمي لا يتحقق بمجرد غياب الحرب، بل بقيام نظام عادل يضمن الحقوق، ويدعم التنمية، ويعزز التعاون بين الدول والشعوب. وقد تطور عبر التاريخ من معاهدات محدودة لوقف القتال إلى منظومة شاملة. محاور الدرس بالترتيب: مفهوم السلام العالمي، المراحل التاريخية للسلام العالمي، نماذج تطبيقية لتحقيق السلام العالمي. الدرس في كتاب الوزارة من صفحة 86. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-6-1/'),
            L('أسئلة اختيار من متعدد على الوحدة 6', 'https://elbakalorya.com/asila-ikhtiyar-tarikh-wehda-6/')),
          S('الوحدة 6 (السلام العالمي بين الواقع والمأمول) — الدرس الثاني: تحديات تحقيق السلام العالمي',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): تعتمد الدول في تحقيق السلام العالمي على عدة أساليب منها الدبلوماسية الثقافية والتحكيم القضائي الدولي، وحفظ السلام الأممي، ومعاهدات نزع السلاح، غير أن نجاحها يتوقف على معالجة جذور الصراع، وتحقيق العدالة، وتوافُر الإرادة السياسية؛ فمن دون ذلك يتحول السلام إلى هدنة هشة. محاور الدرس بالترتيب: مساعي الدول لتحقيق السلام العالمي، تحديات تحقيق السلام العالمي. الدرس في كتاب الوزارة من صفحة 93. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-6-2/')),
          S('الوحدة 6 (السلام العالمي بين الواقع والمأمول) — الدرس الثالث: المنظمات الدولية والإقليمية ودورها في حفظ السلام العالمي',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): المنظمات الدولية والإقليمية ليست مجرد هياكل إدارية جامدة، بل كيانات حية تعكس إرادة الدول والشعوب في التعاون لتجاوز الصراعات، وحل المشكلات بالطرق السلمية، ولا يتحقق الأمن الدولي الحقيقي إلا بتكامل الأدوار بين المنظمات الدولية والمنظمات الإقليمية المتخصصة. محاور الدرس بالترتيب: نشأة المنظمات الدولية الكبرى — الأمم المتحدة، المنظمات الإقليمية. الدرس في كتاب الوزارة من صفحة 100. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-6-3/')),
          S('الوحدة 6 (السلام العالمي بين الواقع والمأمول) — الدرس الرابع: دور مصر في دعم السلام العالمي',
            'الفكرة الرئيسة للدرس (منقولة عن كتاب الوزارة حسب البكالوريا دوت كوم): امتد دور مصر في دعم السلام عبر تاريخها، وتطور ليصبح رؤية شاملة تجمع بين المشاركة في عمليات حفظ السلام، والوساطة لتسوية النزاعات، وتعزيز التعاون الإقليمي والدولي، وربط الأمن بالتنمية والعدالة. وانطلاقًا من إيمانها بأن السلام المستدام لا يقتصر على وقف القتال، بل يتطلب معالجة الأسباب الجذرية للصراعات، تؤكد مصر أهمية تكاُمُل الجهود الدولية والإقليمية لتحقيق الأمن والاستقرار والتنمية المستدامة. محاور الدرس بالترتيب: رؤية مصر للسلام العالمي، مقومات الدور المصري في دعم السلام، مسيرة مصر في حفظ السلام العالمي. الدرس في كتاب الوزارة من صفحة 105. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('شرح الدرس وحل أسئلته (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-tarikh-6-4/'))
        ]
      },
      {
        title: 'اللغة العربية',
        note: 'المحتوى مبني على فهرس كتاب الوزارة (مقروء من صور الفهرس نفسه) ومراجعات موثقة. قواعد النحو قواعد ثابتة، والكتاب هو المرجع النهائي.',
        steps: [
          S('المنهج وشكل الامتحان في سطور',
            'المنهج ١٨ درس في ٦ وحدات (٣ لكل ترم) و٨ أقسام نحو و٦ نصوص شعرية، ٣٣٩ صفحة. كل وحدة فيها نصان نثريان ونص شعري. العربي مادة مشتركة بـ ١٠٠ درجة من إجمالي ٦٠٠. الامتحان نصه اختيار من متعدد ونصه مقالي، والأسئلة من الكتاب المدرسي حصرًا. ولازم تحقق ٦٠٪ من التقييمات الأسبوعية والشهرية عشان تدخل امتحان الفرصة الأولى. النحو مش منفصل: أقسامه متداخلة بين دروس الجزء الأول، والجزء التاني نصوص بس.',
            'تعرف عليه',
            L('فهرس المنهج كامل بالنحو وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('كتب الوزارة الرسمية — المكتبة الإلكترونية', 'https://ellibrary.moe.gov.eg/books/')),
          S('الوحدة الأولى: العلم والضمير (+ نحو: الأسماء الخمسة)',
            'الدروس: «العلم بين القانون والضمير» و«الخلق جوهر الفضيلة» والنص الشعري «العلم نور». الفكرة: أخلاقيات العلم والفضيلة، والخُلق مسئولية داخلية. النحو: الأسماء الخمسة (أب، أخ، حم، فو، ذو) — تُرفع بالواو وتُنصب بالألف وتُجر بالياء، بشرط تكون مضافة لغير ياء المتكلم (رأيتُ أخاكَ، سلمتُ على أخيكَ).',
            '٣ أيام',
            L('أسئلة الوحدة الأولى بالإجابات (البكالوريا دوت كوم)', 'https://elbakalorya.com/asila-ikhtiyar-arabi-wehda-1/'),
            L('درس الأسماء الخمسة بالفيديو (الحامول)', 'https://edu.elhamul.com/lesson/nahw-alasmaa-alkhamsa-alwahda-alola-tania-bakaloria')),
          S('الوحدة الثانية: سلطان الكلمة الرقمية (+ نحو: الممنوع من الصرف)',
            'الدروس: «التقنية وصناعة الرأي العام» و«بين الذَّوْق والعقل» والنص الشعري «أثر الكلمة وحفظ اللسان». الفكرة: التقنية بتصنع الرأي العام، والكلمة مسئولية. النحو: الممنوع من الصرف — اسم مُنع من التنوين ويُجر بالفتحة بدل الكسرة (غير المضاف وغير المعرف بأل). أسبابه: صيغة منتهى الجموع (مساجد)، التأنيث (فاطمة)، العدل (عُمَر)، الألف والنون الزائدتان (عثمان، رمضان)، والعلمية مع العجمة أو التنوين أو التركيب المزجي. ويُجر بالكسرة لو أُضيف أو عُرّف بأل.',
            '٣ أيام',
            L('أسئلة الوحدة الثانية بالإجابات (البكالوريا دوت كوم)', 'https://elbakalorya.com/asila-ikhtiyar-arabi-wehda-2/'),
            L('درس الممنوع من الصرف بالفيديو (الحامول)', 'https://edu.elhamul.com/lesson/nahw-almamnoo-min-alsarf-alwahda-althania-tania-bakaloria')),
          S('الوحدة الثالثة: الإنسان وكرامته (+ نحو: النعت والبدل والعطف)',
            'الدروس: «حقوق الإنسان بين العالمية والخصوصية» و«الحرية الفكرية» والنص الشعري «يا أخي الإنسان». الفكرة: الكرامة الإنسانية وحرية الفكر. النحو: النعت يتبع المنعوت في التذكير والتأنيث والإفراد والتثنية والجمع والنكرة والمعرفة والإعراب؛ والبدل يتبع المبدل منه في الإعراب فقط (بدل كل من كل، بدل بعض من كل، بدل الاشتمال)؛ وحروف العطف: الواو (مشاركة)، الفاء (ترتيب وتعقيب)، حتى (الغاية)، أو، أم، لا، بل، لكن.',
            '٣ أيام',
            L('فهرس المنهج كامل بالنحو وأرقام الصفحات', 'https://elbakalorya.com/manhag-arabi-tanya-bac/')),
          S('القصة: عشرة أعمال لعشرة كُتّاب',
            'كتاب القصة منفصل وفيه ١٠ أعمال: «حكاية الغريب» لجمال الغيطاني، «عودة الروح» لتوفيق الحكيم، «كفاح طيبة» لنجيب محفوظ، «الأرض» لعبد الرحمن الشرقاوي، «شمس وليل» لمحمود تيمور، «العَبَرات» للمنفلوطي، «وا إسلاماه» لباكثير، «عبقرية عمر» للعقاد، «رجل تحت الصفر» لمصطفى محمود، «صح النوم» ليحيى حقي. الكتاب بيقفل بأسئلة عامة من غير إجابات، وحلها في اللينكات. العمل واسم كاتبه محفوظين في الفلاش كاردز.',
            'أسبوع',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/')),
          S('الوحدة 1 — الدرس الأول: العلم بين القانون والضمير',
            'الوحدة الأولى: العلم والضمير. نص نثري: العلم بين القانون والضمير، في كتاب الوزارة الجزء الأول من صفحة 8. بعده قسم النحو «الأسماء الخمسة» من صفحة 21. الفيديو المتأكد منه للدرس: قناة أحمد عيد (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('أسئلة اختيار من متعدد على الوحدة 1', 'https://elbakalorya.com/asila-ikhtiyar-arabi-wehda-1/'),
            L('فيديو إضافي (مدرس تاني): محمود رضا الزعبلاوي', 'https://www.youtube.com/watch?v=kZqtMenahQ8'),
            L('فيديو نحو «الأسماء الخمسة» (من مدرسين عمرو): Reda El Farouk - رضا الفاروق', 'https://www.youtube.com/watch?v=iYQBUGIQU44'),
            L('فيديو نحو «الأسماء الخمسة» (من مدرسين عمرو): الأستاذ وليد محسن', 'https://www.youtube.com/watch?v=1GqN3dfB00o'),
            L('فيديو نحو «الأسماء الخمسة» (من مدرسين عمرو): أسطورة العربي | محمد رمضان ', 'https://www.youtube.com/watch?v=WjIbHbcpYho')),
          S('الوحدة 1 — الدرس الثاني: الخلق جوهر الفضيلة',
            'الوحدة الأولى: العلم والضمير. نص نثري: الخلق جوهر الفضيلة، في كتاب الوزارة الجزء الأول من صفحة 26. بعده قسم النحو «تابع الأسماء الخمسة» من صفحة 37. الفيديو المتأكد منه للدرس: قناة العراب محمد عفت (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): أحمد عيد', 'https://www.youtube.com/watch?v=Z6AiuDf23QY')),
          S('الوحدة 1 — الدرس الثالث: العلم نور',
            'الوحدة الأولى: العلم والضمير. نص شعري: العلم نور، في كتاب الوزارة الجزء الأول من صفحة 41. بعده قسم النحو «تطبيق على الأسماء الخمسة» من صفحة 50. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/')),
          S('الوحدة 2 — الدرس الأول: التقنية وصناعة الرأي العام',
            'الوحدة الثانية: سلطان الكلمة الرقمية. نص نثري: التقنية وصناعة الرأي العام، في كتاب الوزارة الجزء الأول من صفحة 56. بعده قسم النحو «الممنوع من الصرف وعلل منعه» من صفحة 68. الفيديو المتأكد منه للدرس: قناة الدكتور  طه صلاح | مدرس اللغة العربية (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('أسئلة اختيار من متعدد على الوحدة 2', 'https://elbakalorya.com/asila-ikhtiyar-arabi-wehda-2/'),
            L('فيديو نحو «الممنوع من الصرف وعلل منعه» (من مدرسين عمرو): Reda El Farouk - رضا الفاروق', 'https://www.youtube.com/watch?v=CXRtEuYuOQ8'),
            L('فيديو نحو «الممنوع من الصرف وعلل منعه» (من مدرسين عمرو): الأستاذ وليد محسن', 'https://www.youtube.com/watch?v=3__r3gXXpPU'),
            L('فيديو نحو «الممنوع من الصرف وعلل منعه» (مدرس تاني): عبدالله أبوالعلا', 'https://www.youtube.com/watch?v=0_N2gCUcBk4')),
          S('الوحدة 2 — الدرس الثاني: بين الذَّوْق والعقل',
            'الوحدة الثانية: سلطان الكلمة الرقمية. نص نثري: بين الذَّوْق والعقل، في كتاب الوزارة الجزء الأول من صفحة 73. بعده قسم النحو «تابع الممنوع من الصرف وعلل منعه» من صفحة 85. الفيديو المتأكد منه للدرس: قناة أسطورة العربي | محمد رمضان  (من مدرسين عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): الأستاذ عبدالله عواد', 'https://www.youtube.com/watch?v=SvtPFpCK7O8'),
            L('فيديو إضافي (مدرس تاني): أحمد عيد', 'https://www.youtube.com/watch?v=V3OKhfpiwV4')),
          S('الوحدة 2 — الدرس الثالث: أثر الكلمة وحفظ اللسان',
            'الوحدة الثانية: سلطان الكلمة الرقمية. نص شعري: أثر الكلمة وحفظ اللسان، في كتاب الوزارة الجزء الأول من صفحة 90. بعده قسم النحو «تطبيق على الممنوع من الصرف وعلل منعه» من صفحة 99. الفيديو المتأكد منه للدرس: قناة أسطورة العربي | محمد رمضان  (من مدرسين عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): الأستاذ عبدالله عواد', 'https://www.youtube.com/watch?v=WR6JygQ0edc'),
            L('فيديو إضافي (مدرس تاني): أحمد عيد', 'https://www.youtube.com/watch?v=Rpx7sntpg2E')),
          S('الوحدة 3 — الدرس الأول: حقوق الإنسان بين العالمية والخصوصية',
            'الوحدة الثالثة: الإنسان وكرامته. نص نثري: حقوق الإنسان بين العالمية والخصوصية، في كتاب الوزارة الجزء الأول من صفحة 106. بعده قسم النحو «النعت والبدل والفرق بينهما» من صفحة 120. الفيديو المتأكد منه للدرس: قناة الأستاذ عبدالله عواد (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('أسئلة اختيار من متعدد على الوحدة 3', 'https://elbakalorya.com/asila-ikhtiyar-arabi-wehda-3/'),
            L('فيديو إضافي (مدرس تاني): أحمد عيد', 'https://www.youtube.com/watch?v=1_7q76A-wxE')),
          S('الوحدة 3 — الدرس الثاني: الحرية الفكرية',
            'الوحدة الثالثة: الإنسان وكرامته. نص نثري: الحرية الفكرية، في كتاب الوزارة الجزء الأول من صفحة 124. بعده قسم النحو «العطف» من صفحة 139. الفيديو المتأكد منه للدرس: قناة الأستاذ عبدالله عواد (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): منصة الصقر الجرئ في اللغة العربية', 'https://www.youtube.com/watch?v=AOvwrAvI4Ac'),
            L('فيديو نحو «العطف» (مدرس تاني): مس يسرا غريب عربي', 'https://www.youtube.com/watch?v=E2ptPzdoHT0'),
            L('فيديو نحو «العطف» (مدرس تاني): الديوان | باسم عطوي', 'https://www.youtube.com/watch?v=MwKLPtf1nYM')),
          S('الوحدة 3 — الدرس الثالث: يا أخي الإنسان',
            'الوحدة الثالثة: الإنسان وكرامته. نص شعري: يا أخي الإنسان، في كتاب الوزارة الجزء الأول من صفحة 143. الفيديو المتأكد منه للدرس: قناة الأستاذ عبدالله عواد (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): جابر حسن - مدرس لغة عربية', 'https://www.youtube.com/watch?v=TbF1uemLa-o')),
          S('الوحدة 4 — الدرس الأول: المرأة وبناء الدولة الحديثة',
            'الوحدة الرابعة: بِناء الوَعْي. نص نثري: المرأة وبناء الدولة الحديثة، في كتاب الوزارة الجزء التاني من صفحة 8. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('أسئلة اختيار من متعدد على الوحدة 4', 'https://elbakalorya.com/asila-ikhtiyar-arabi-wehda-4/')),
          S('الوحدة 4 — الدرس الثاني: مِصْر الحقيقة والمَرأةُ المِصريَّةُ',
            'الوحدة الرابعة: بِناء الوَعْي. نص نثري: مِصْر الحقيقة والمَرأةُ المِصريَّةُ، في كتاب الوزارة الجزء التاني من صفحة 30. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/')),
          S('الوحدة 4 — الدرس الثالث: أهواكَ يا وطني',
            'الوحدة الرابعة: بِناء الوَعْي. نص شعري: أهواكَ يا وطني، في كتاب الوزارة الجزء التاني من صفحة 46. الفيديو المتأكد منه للدرس: قناة الأستاذ وليد محسن (من مدرسين عمرو).',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/')),
          S('الوحدة 5 — الدرس الأول: التفاوض… إستراتيجية القيادة الواعية',
            'الوحدة الخامسة: فن التفاوض والقيادة. نص نثري: التفاوض… إستراتيجية القيادة الواعية، في كتاب الوزارة الجزء التاني من صفحة 64. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('أسئلة اختيار من متعدد على الوحدة 5', 'https://elbakalorya.com/asila-ikhtiyar-arabi-wehda-5/')),
          S('الوحدة 5 — الدرس الثاني: القيادة أمانة وعدل',
            'الوحدة الخامسة: فن التفاوض والقيادة. نص نثري: القيادة أمانة وعدل، في كتاب الوزارة الجزء التاني من صفحة 84. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/')),
          S('الوحدة 5 — الدرس الثالث: دعوة إلى السلام',
            'الوحدة الخامسة: فن التفاوض والقيادة. نص شعري: دعوة إلى السلام، في كتاب الوزارة الجزء التاني من صفحة 100. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/')),
          S('الوحدة 6 — الدرس الأول: المُثقَّف في العصر الرَّقْمِي',
            'الوحدة السادسة: الثقافة أسلوب حياة. نص نثري: المُثقَّف في العصر الرَّقْمِي، في كتاب الوزارة الجزء التاني من صفحة 120. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('أسئلة اختيار من متعدد على الوحدة 6', 'https://elbakalorya.com/asila-ikhtiyar-arabi-wehda-6/')),
          S('الوحدة 6 — الدرس الثاني: الثقافة أداةٌ لا حِلْية',
            'الوحدة السادسة: الثقافة أسلوب حياة. نص نثري: الثقافة أداةٌ لا حِلْية، في كتاب الوزارة الجزء التاني من صفحة 139. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/')),
          S('الوحدة 6 — الدرس الثالث: غُرْبة وحَنِين',
            'الوحدة السادسة: الثقافة أسلوب حياة. نص شعري: غُرْبة وحَنِين، في كتاب الوزارة الجزء التاني من صفحة 157. مفيش فيديو متأكد منه للدرس ده لسه.',
            'درس واحد',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/')),
          S('النحو: الأسماء الخمسة',
            'قسم نحو في كتاب الوزارة: الأسماء الخمسة (ص٢١)، تابع الأسماء الخمسة (ص٣٧)، تطبيق على الأسماء الخمسة (ص٥٠) في الجزء الأول. بتترفع بالواو وتنتصب بالألف وتنجر بالياء بشرط إضافتها لغير ياء المتكلم. الفيديو المتأكد منه: قناة Reda El Farouk - رضا الفاروق (من مدرسين عمرو).',
            '٣ أيام',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (من مدرسين عمرو): الأستاذ وليد محسن', 'https://www.youtube.com/watch?v=1GqN3dfB00o'),
            L('فيديو إضافي (من مدرسين عمرو): أسطورة العربي | محمد رمضان ', 'https://www.youtube.com/watch?v=WjIbHbcpYho'),
            L('فيديو إضافي (مدرس تاني): أحمد عيد', 'https://www.youtube.com/watch?v=fJa6BA3DUJI'),
            L('فيديو إضافي (مدرس تاني): عبدالله أبوالعلا', 'https://www.youtube.com/watch?v=XH6qTXLo09c')),
          S('النحو: الممنوع من الصرف وعلل منعه',
            'قسم نحو في كتاب الوزارة: الممنوع من الصرف وعلل منعه (ص٦٨)، تابع (ص٨٥)، تطبيق (ص٩٩) في الجزء الأول. الفيديو المتأكد منه: قناة Reda El Farouk - رضا الفاروق (من مدرسين عمرو).',
            '٣ أيام',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (من مدرسين عمرو): الأستاذ وليد محسن', 'https://www.youtube.com/watch?v=3__r3gXXpPU'),
            L('فيديو إضافي (مدرس تاني): عبدالله أبوالعلا', 'https://www.youtube.com/watch?v=0_N2gCUcBk4'),
            L('فيديو إضافي (مدرس تاني): خالد الرفاعي - أبجديتي في اللغة العربية', 'https://www.youtube.com/watch?v=GuTmCypXo4k')),
          S('النحو: النعت والبدل',
            'قسم نحو في كتاب الوزارة: النعت والبدل والفرق بينهما (ص١٢٠) في الجزء الأول. الفيديو المتأكد منه: قناة أسطورة العربي | محمد رمضان (من مدرسين عمرو).',
            '٣ أيام',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): أحمد عيد', 'https://www.youtube.com/watch?v=xpZHD8dz5oQ')),
          S('النحو: العطف',
            'قسم نحو في كتاب الوزارة: العطف (ص١٣٩) في الجزء الأول. الفيديو المتأكد منه: قناة مس يسرا غريب عربي (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): الديوان | باسم عطوي', 'https://www.youtube.com/watch?v=MwKLPtf1nYM')),
          S('القصة 1: «حكاية الغريب» لـجمال الغيطاني',
            'العمل رقم 1 من ١٠ أعمال في كتاب القصة المنفصل. الفيديو المتأكد منه: قناة نيروز محمد - لغة عربية (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): Mr. Wael Eissa - أ. وائل عيسى ', 'https://www.youtube.com/watch?v=g3pfQ4rtG48')),
          S('القصة 2: «عودة الروح» لـتوفيق الحكيم',
            'العمل رقم 2 من ١٠ أعمال في كتاب القصة المنفصل. الفيديو المتأكد منه: قناة محمد ماهر - Mohamed Maher (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): أحمد عيد', 'https://www.youtube.com/watch?v=vqaZ4_X3QCI')),
          S('القصة 3: «كفاح طيبة» لـنجيب محفوظ',
            'العمل رقم 3 من ١٠ أعمال في كتاب القصة المنفصل. الفيديو المتأكد منه: قناة محمد ماهر - Mohamed Maher (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): مستر نور الدين', 'https://www.youtube.com/watch?v=E_Iw6YI8dT8')),
          S('القصة 4: «الأرض» لـعبد الرحمن الشرقاوي',
            'العمل رقم 4 من ١٠ أعمال في كتاب القصة المنفصل. الفيديو المتأكد منه: قناة دليلك في اللغة العربية _محمد سعيد (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): طريقك إلى القمة | د. محمد دياب', 'https://www.youtube.com/watch?v=Hw_vX-uEXe4')),
          S('القصة 5: «شمس وليل» لـمحمود تيمور',
            'العمل رقم 5 من ١٠ أعمال في كتاب القصة المنفصل. الفيديو المتأكد منه: قناة Mr_Ahmed Saied - أ/أحمد سعيد  (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): المتخصص | Al Motakhasis', 'https://www.youtube.com/watch?v=L69d4aIwna8')),
          S('القصة 6: «العَبَرات» لـالمنفلوطي',
            'العمل رقم 6 من ١٠ أعمال في كتاب القصة المنفصل. مفيش فيديو متأكد منه لده لسه.',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/')),
          S('القصة 7: «وا إسلاماه» لـباكثير',
            'العمل رقم 7 من ١٠ أعمال في كتاب القصة المنفصل. الفيديو المتأكد منه: قناة 𝗞𝗵𝗮𝗹𝗲𝗱 𝗔𝘁𝗶𝗮 • خالد عطية (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/'),
            L('مراجعة القصة (ثانوي عام — مش بكالوريا، للاطلاع)', 'https://www.youtube.com/watch?v=w5rVpSr4FGQ')),
          S('القصة 8: «عبقرية عمر» لـالعقاد',
            'العمل رقم 8 من ١٠ أعمال في كتاب القصة المنفصل. مفيش فيديو متأكد منه لده لسه.',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/')),
          S('القصة 9: «رجل تحت الصفر» لـمصطفى محمود',
            'العمل رقم 9 من ١٠ أعمال في كتاب القصة المنفصل. الفيديو المتأكد منه: قناة 𝗞𝗵𝗮𝗹𝗲𝗱 𝗔𝘁𝗶𝗮 • خالد عطية (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/'),
            L('فيديو إضافي (مدرس تاني): بكالوريا بلس', 'https://www.youtube.com/watch?v=x0XyYNrO3b8')),
          S('القصة 10: «صح النوم» لـيحيى حقي',
            'العمل رقم 10 من ١٠ أعمال في كتاب القصة المنفصل. الفيديو المتأكد منه: قناة بكالوريا بلس (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('كتاب القصة الرسمي PDF (موقع البكالوريا)', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf'),
            L('مراجعة القصة وحل الأسئلة العامة (البكالوريا دوت كوم)', 'https://elbakalorya.com/moragaa-qesa-arabi-tanya-bac/'),
            L('مراجعة القصة (ثانوي عام — مش بكالوريا، للاطلاع)', 'https://www.youtube.com/watch?v=w4g6MQu50Yk')),
          S('البلاغة (مكمّلة — مش في فهرس كتاب الوزارة)',
            'تنبيه: البلاغة مش موجودة في فهرس كتاب الوزارة لمنهج تانية بكالوريا (الفهرس فيه النصوص والنحو بس، ومفيش أقسام بلاغة). الفيديوهات دي لمدرسين بيدّوا البلاغة كمكمّل، فخدها كإضافة مش كمنهج رسمي، والامتحان من الكتاب حصرًا.',
            'اختياري',
            L('فيديو (من مدرسين عمرو): بسطتهالك', 'https://www.youtube.com/watch?v=xpndcdEmJVs'),
            L('فيديو (من مدرسين عمرو): Reda El Farouk - رضا الفاروق', 'https://www.youtube.com/watch?v=tTf8dmT1Y8g'),
            L('فيديو (من مدرسين عمرو): الأستاذ وليد محسن', 'https://www.youtube.com/watch?v=1xLhwgRvGLE'),
            L('فيديو (من مدرسين عمرو): أسطورة العربي | محمد رمضان ', 'https://www.youtube.com/watch?v=ozXE5UdUpuM'),
            L('فهرس منهج العربي بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-arabi-tanya-bac/'))
        ]
      },
      {
        title: 'اللغة الإنجليزية',
        note: 'المحتوى مبني على فهرس كتاب الوزارة (مقروء من صور الفهرس نفسه) ومصادر موثقة. الكتاب هو المرجع النهائي.',
        steps: [
          S('المنهج وشكل الامتحان في سطور',
            'المنهج مش دروس تقليدية: ١٠ وحدات مبنية على ١٠ مفاهيم (Concepts)، كل وحدة فيها قسمان (Sections) وكل قسم فيه موضوعان، يعني ٤٠ موضوع، مع ٥ مراجعات Consolidation Reviews (A–E)، و٣٣٦ صفحة. الكتاب معتمد من International Baccalaureate، وكل وحدة بتفتح بسؤال مفتوح Driving Inquiry Question. الإنجليزي مادة مشتركة (اللغة الأجنبية الأولى) بـ ١٠٠ درجة من ٦٠٠، والامتحان نصه اختيار من متعدد ونصه مقالي من الكتاب حصرًا. وفي لغة فرنسية كلغة أولى بديل رسمي.',
            'تعرف عليه',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('كتاب الوزارة — المكتبة الإلكترونية', 'https://ellibrary.moe.gov.eg/books/')),
          S('نموذج JRE+ — قلب المنهج',
            'كل وحدة ماشية على إطار اسمه JRE+ Inquiry Model في ٤ مراحل: Justification (تبدأ بمشكلة حقيقية وتكوّن موقف مبدئي)، Reasoning (تحلل معلومات من مصادر متعددة وتقارن وجهات النظر)، Evidence (تدعم كل ادعاء بدليل من نص أو بحث أو بيانات)، وReflect and Act (تراجع تفكيرك وتربطه بتطبيق واقعي). ده نفس منطق أسئلة «دلّل» و«حلّل» في المواد العربية، فافهمه كويس — أسئلة المقالي مبنية عليه.',
            'يوم',
            L('شرح المنهج ونموذج JRE+', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('الجزء الأول: الوحدات ١–٥',
            'Unit 1 «Living Well in a Complex World» (مفهوم Well-being): السوشيال ميديا والصورة الذاتية، أنماط الحياة الحديثة، المسئولية المشتركة، والصحة النفسية. Unit 2 «Leisure Time» (Experiences): وقت الشاشة والشباب، الفنون كهواية، الرياضة كنشاط دائم. Unit 3 «Echoes of the Past» (Identity): مواقع الذاكرة، المتحف كراوي، الماضي المتداول والسوشيال ميديا. Unit 4 «The Power of Choice» (Consumption and Choice): هدر الطعام، ما وراء العلامة التجارية، الاستهلاك الرقمي، وثقافة الخصومات. Unit 5 «The Greenhouse Effect» (Sharing the Planet): أزمة المناخ، الطاقة المتجددة، ومشروعات التخضير في مصر والأفعال الفردية والجماعية.',
            'الترم الأول',
            L('شرح Unit 1 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-1/'),
            L('ملخص Unit 1 (ذاكر مصر)', 'https://zakermasr.com/%D8%A7%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%88%D9%8A/%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A7%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9/unit-1-living-well-in-a-complex-world/'),
            L('دروس مشروحة قسم قسم (دَرْس)', 'https://dars.education/lessons/sec-2-english-15a820d3-3185-4d01-abc7-841c70fdb13f')),
          S('الجزء التاني: الوحدات ٦–١٠',
            'Unit 6 «The Space We Share» (A World for All): المسئولية العالمية والدفاع عن الآخرين. Unit 7 «Discovering Your Passion» (Passion & Purpose): من الهواية للفرصة وترك الأثر. Unit 8 «Pathways to Progress» (Identity Across Time): التعليم الفني في مصر، المدارس المصرية-اليابانية، والمهارات اللي بيدور عليها أصحاب العمل. Unit 9 «Circles of Belonging» (Belonging & Well-being): الانتماء والعلاقات والشمول المجتمعي. Unit 10 «Behind the Buy» (Invisible Consumption): التكلفة الخفية للضغطة، السعر الحقيقي للأزياء السريعة، وإعادة التفكير في الشراء.',
            'الترم التاني',
            L('فهرس المنهج كامل', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('المهارات الأربعة والتدريب العملي',
            'التقييم موزع على ٤ مهارات: Reading (تحليل أدبي ونصوص معلوماتية وتفسير بصري)، Listening (محادثات ومقابلات ومحاضرات)، Speaking (عروض ومناقشات ومناظرات)، Writing (كتابة تأملية وردود تحليلية ومقالات رأي وتقارير). تدرب على نماذج الوزارة الرسمية، والمراجعات المجانية بالفيديو وملفات PDF عند إنجلشاوي.',
            'مستمر',
            L('النماذج الاسترشادية الرسمية (وزارة التربية والتعليم)', 'https://moe.gov.eg/ar/guide_models1_2sec/'),
            L('المراجعات المجانية — فيديو و PDF (إنجلشاوي)', 'https://www.mrenglishawy.com/ar/free-revisions'),
            L('شرح الإنجليزي للصف الثاني بكالوريا (نت-علم)', 'https://net-alem.com/subject/48')),
          S('Unit 1 — الدرس 1.1: Social Media and Self-Image',
            'Unit 1 «Living Well in a Complex World» (مفهوم Well-being)، قسم A — Social Reflection، في كتاب الوزارة الجزء الأول صفحة 15 – 20. أهم اللي فيه: لغة الإعلام والتحيّز. الفيديو المتأكد منه للدرس: قناة Mr. Bassam Al-Tayyeb - بسام الطيب (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 1 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-1/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=FaDPe1gdtV0')),
          S('Unit 1 — الدرس 1.2: Exploring Modern Lifestyles',
            'Unit 1 «Living Well in a Complex World» (مفهوم Well-being)، قسم A — Social Reflection، في كتاب الوزارة الجزء الأول صفحة 21 – 27. أهم اللي فيه: نص القراءة + المفردات + القواعد. الفيديو المتأكد منه للدرس: قناة Mr. Bassam Al-Tayyeb - بسام الطيب (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 1 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-1/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=FaDPe1gdtV0')),
          S('Unit 1 — الدرس 1.3: Whose Responsibility Is It?',
            'Unit 1 «Living Well in a Complex World» (مفهوم Well-being)، قسم B — Shared Responsibility، في كتاب الوزارة الجزء الأول صفحة 28 – 32. أهم اللي فيه: نص القراءة + المفردات + الكتابة. الفيديو المتأكد منه للدرس: قناة Mr. Bassam Al-Tayyeb - بسام الطيب (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 1 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-1/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=FaDPe1gdtV0')),
          S('Unit 1 — الدرس 1.4: Understanding Mental Health',
            'Unit 1 «Living Well in a Complex World» (مفهوم Well-being)، قسم B — Shared Responsibility، في كتاب الوزارة الجزء الأول صفحة 33 – 35. أهم اللي فيه: استماع + قواعد الشرط. الفيديو المتأكد منه للدرس: قناة Mr. Bassam Al-Tayyeb - بسام الطيب (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 1 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-1/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=FaDPe1gdtV0')),
          S('Unit 2 — الدرس 2.1: Screen Time and Young People',
            'Unit 2 «Leisure Time» (مفهوم Experiences)، قسم A — Leisure in a Digital World، في كتاب الوزارة الجزء الأول صفحة 42 – 47. الفيديو المتأكد منه للدرس: قناة Mr. Bassam Al-Tayyeb - بسام الطيب (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 2 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-2/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=UCWmKf6GbPA')),
          S('Unit 2 — الدرس 2.2: Creative Arts as Leisure Activities',
            'Unit 2 «Leisure Time» (مفهوم Experiences)، قسم A — Leisure in a Digital World، في كتاب الوزارة الجزء الأول صفحة 48 – 52. الفيديو المتأكد منه للدرس: قناة Mr. Bassam Al-Tayyeb - بسام الطيب (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 2 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-2/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=UCWmKf6GbPA')),
          S('Unit 2 — الدرس 2.3: Sport and Physical Activity as Leisure',
            'Unit 2 «Leisure Time» (مفهوم Experiences)، قسم B — Lifelong Activity، في كتاب الوزارة الجزء الأول صفحة 53 – 57. الفيديو المتأكد منه للدرس: قناة Mr. Bassam Al-Tayyeb - بسام الطيب (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 2 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-2/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=UCWmKf6GbPA')),
          S('Unit 2 — الدرس 2.4: Not Exactly a Relaxing Day',
            'Unit 2 «Leisure Time» (مفهوم Experiences)، قسم B — Lifelong Activity، في كتاب الوزارة الجزء الأول صفحة 58 – 63. الفيديو المتأكد منه للدرس: قناة Mr. Bassam Al-Tayyeb - بسام الطيب (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 2 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-2/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=UCWmKf6GbPA')),
          S('مراجعة تجميعية A — بعد الوحدتين 1 و2',
            'Consolidation Review A في كتاب الوزارة بعد تقييم الوحدة 2، وبتجمع مفردات وقواعد وأسئلة فهم الوحدتين 1 و2 (الصفحات جوّه نطاق الوحدة 2 اللي بينتهي عند صفحة 73). الفيديو المتأكد منه: مراجعة الوحدة الثانية كاملة مع شرح وحل النماذج والتقييمات الوزارية (قناة إنجلشاوي)، ومعاها ملف مراجعة الوحدة PDF مجاني من نفس المنصة.',
            'أسبوع',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('مراجعة الوحدة الثانية كاملة وحل التقييمات الوزارية (فيديو)', 'https://www.youtube.com/watch?v=VFviKvqoq9E'),
            L('ملف مراجعة الوحدة الثانية PDF مجاني (إنجلشاوي)', 'https://www.mrenglishawy.com/ar/free-revisions/bac-unit2-revision')),
          S('Unit 3 — الدرس 3.1: Sites of Memory',
            'Unit 3 «Echoes of the Past» (مفهوم Identity)، قسم A — Historical Landscape، في كتاب الوزارة الجزء الأول صفحة 77 – 81. الفيديو المتأكد منه للدرس: قناة Doctor English (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 3 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-3/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=mc0WhKrJ3A8')),
          S('Unit 3 — الدرس 3.2: The Museum as a Storyteller',
            'Unit 3 «Echoes of the Past» (مفهوم Identity)، قسم A — Historical Landscape، في كتاب الوزارة الجزء الأول صفحة 82 – 88. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 3 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-3/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=mc0WhKrJ3A8')),
          S('Unit 3 — الدرس 3.3: The Viral Past',
            'Unit 3 «Echoes of the Past» (مفهوم Identity)، قسم B — Documenting History، في كتاب الوزارة الجزء الأول صفحة 89 – 93. الفيديو المتأكد منه للدرس: قناة Doctor English (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 3 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-3/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=mc0WhKrJ3A8')),
          S('Unit 3 — الدرس 3.4: Social Media and Historical Events',
            'Unit 3 «Echoes of the Past» (مفهوم Identity)، قسم B — Documenting History، في كتاب الوزارة الجزء الأول صفحة 94 – 98. الفيديو المتأكد منه للدرس: قناة Doctor English (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 3 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-3/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=mc0WhKrJ3A8')),
          S('Unit 4 — الدرس 4.1: Food Waste',
            'Unit 4 «The Power of Choice» (مفهوم Consumption and Choice)، قسم A — Food Awareness، في كتاب الوزارة الجزء الأول صفحة 105 – 110. الفيديو المتأكد منه للدرس: قناة Doctor English (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 4 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-4/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=OpeYHShAKwo')),
          S('Unit 4 — الدرس 4.2: Beyond the Brand',
            'Unit 4 «The Power of Choice» (مفهوم Consumption and Choice)، قسم A — Food Awareness، في كتاب الوزارة الجزء الأول صفحة 111 – 116. الفيديو المتأكد منه للدرس: قناة Doctor English (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 4 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-4/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=OpeYHShAKwo')),
          S('Unit 4 — الدرس 4.3: Digital Consumption',
            'Unit 4 «The Power of Choice» (مفهوم Consumption and Choice)، قسم B — Online Consumption، في كتاب الوزارة الجزء الأول صفحة 117 – 122. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 4 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-4/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=OpeYHShAKwo')),
          S('Unit 4 — الدرس 4.4: Black Friday and Sales Culture',
            'Unit 4 «The Power of Choice» (مفهوم Consumption and Choice)، قسم B — Online Consumption، في كتاب الوزارة الجزء الأول صفحة 123 – 129. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 4 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-4/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=OpeYHShAKwo')),
          S('مراجعة تجميعية B — بعد الوحدتين 3 و4',
            'Consolidation Review B في كتاب الوزارة بعد تقييم الوحدة 4، وبتجمع مفردات وقواعد وأسئلة فهم الوحدتين 3 و4 (الصفحات جوّه نطاق الوحدة 4 اللي بينتهي عند صفحة 139). مفيش فيديو متأكد منه للمراجعة دي.',
            'أسبوع',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('Unit 5 — الدرس 5.1: The Climate Crisis',
            'Unit 5 «The Greenhouse Effect» (مفهوم Sharing the Planet)، قسم A — Climate Change، في كتاب الوزارة الجزء الأول صفحة 143 – 149. الفيديو المتأكد منه للدرس: قناة مستر محمد كامل (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 5 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-5/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=w00HYybKxFE')),
          S('Unit 5 — الدرس 5.2: Renewable Energy',
            'Unit 5 «The Greenhouse Effect» (مفهوم Sharing the Planet)، قسم A — Climate Change، في كتاب الوزارة الجزء الأول صفحة 150 – 156. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 5 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-5/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=w00HYybKxFE')),
          S('Unit 5 — الدرس 5.3: Greening Projects in Egypt',
            'Unit 5 «The Greenhouse Effect» (مفهوم Sharing the Planet)، قسم B — Egypt’s Green Change Makers، في كتاب الوزارة الجزء الأول صفحة 157 – 161. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 5 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-5/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=w00HYybKxFE')),
          S('Unit 5 — الدرس 5.4: Individual and Collective Actions',
            'Unit 5 «The Greenhouse Effect» (مفهوم Sharing the Planet)، قسم B — Egypt’s Green Change Makers، في كتاب الوزارة الجزء الأول صفحة 162 – 166. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 5 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-5/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=w00HYybKxFE')),
          S('Unit 6 — الدرس 6.1: A World We Borrow',
            'Unit 6 «The Space We Share» (مفهوم A World for All)، قسم A — Global Responsibility، في كتاب الوزارة الجزء التاني صفحة 9 – 16. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 6 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-6/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=176-RCMiHvs')),
          S('Unit 6 — الدرس 6.2: When Needs Compete',
            'Unit 6 «The Space We Share» (مفهوم A World for All)، قسم A — Global Responsibility، في كتاب الوزارة الجزء التاني صفحة 17 – 20. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 6 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-6/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=176-RCMiHvs')),
          S('Unit 6 — الدرس 6.3: Voices for the Voiceless',
            'Unit 6 «The Space We Share» (مفهوم A World for All)، قسم B — Speaking Up for Others، في كتاب الوزارة الجزء التاني صفحة 21 – 25. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 6 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-6/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=176-RCMiHvs')),
          S('Unit 6 — الدرس 6.4: Global Citizens, Local Actions',
            'Unit 6 «The Space We Share» (مفهوم A World for All)، قسم B — Speaking Up for Others، في كتاب الوزارة الجزء التاني صفحة 26 – 30. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 6 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-6/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=176-RCMiHvs')),
          S('مراجعة تجميعية C — بعد الوحدتين 5 و6',
            'Consolidation Review C في كتاب الوزارة بعد تقييم الوحدة 6، وبتجمع مفردات وقواعد وأسئلة فهم الوحدتين 5 و6 (الصفحات جوّه نطاق الوحدة 6 اللي بينتهي عند صفحة 39). مفيش فيديو متأكد منه للمراجعة دي.',
            'أسبوع',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('Unit 7 — الدرس 7.1: From Hobby to Opportunity',
            'Unit 7 «Discovering Your Passion» (مفهوم Passion & Purpose)، قسم A — Where Passion Begins، في كتاب الوزارة الجزء التاني صفحة 43 – 48. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 7 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-7/'),
            L('فيديو كتابة Unit 7: Proposal (Egyptian Baccalaureate Writing)', 'https://www.youtube.com/watch?v=q8zjeWYj9oE')),
          S('Unit 7 — الدرس 7.2: Building a Community Around Your Passion',
            'Unit 7 «Discovering Your Passion» (مفهوم Passion & Purpose)، قسم A — Where Passion Begins، في كتاب الوزارة الجزء التاني صفحة 49 – 52. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 7 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-7/')),
          S('Unit 7 — الدرس 7.3: Leaving Your Mark',
            'Unit 7 «Discovering Your Passion» (مفهوم Passion & Purpose)، قسم B — What Passion Leaves Behind، في كتاب الوزارة الجزء التاني صفحة 53 – 58. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 7 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-7/')),
          S('Unit 7 — الدرس 7.4: Time Well-Spent: Balancing Passion',
            'Unit 7 «Discovering Your Passion» (مفهوم Passion & Purpose)، قسم B — What Passion Leaves Behind، في كتاب الوزارة الجزء التاني صفحة 59 – 63. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 7 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-7/')),
          S('Unit 8 — الدرس 8.1: Vocational Education in Egypt',
            'Unit 8 «Pathways to Progress» (مفهوم Identity Across Time)، قسم A — Bridging Skills and Future Careers، في كتاب الوزارة الجزء التاني صفحة 69 – 72. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 8 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-8/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=6BjO4dpTJIY')),
          S('Unit 8 — الدرس 8.2: International Vocational Voices Online',
            'Unit 8 «Pathways to Progress» (مفهوم Identity Across Time)، قسم A — Bridging Skills and Future Careers، في كتاب الوزارة الجزء التاني صفحة 73 – 80. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 8 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-8/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=6BjO4dpTJIY')),
          S('Unit 8 — الدرس 8.3: The Egyptian-Japanese Schools (EJS)',
            'Unit 8 «Pathways to Progress» (مفهوم Identity Across Time)، قسم B — Building Future Professionals، في كتاب الوزارة الجزء التاني صفحة 81 – 85. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 8 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-8/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=6BjO4dpTJIY')),
          S('Unit 8 — الدرس 8.4: The Skills Employers Really Want',
            'Unit 8 «Pathways to Progress» (مفهوم Identity Across Time)، قسم B — Building Future Professionals، في كتاب الوزارة الجزء التاني صفحة 86 – 90. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 8 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-8/'),
            L('شرح الوحدة كلها (فيديو)', 'https://www.youtube.com/watch?v=6BjO4dpTJIY')),
          S('مراجعة تجميعية D — بعد الوحدتين 7 و8',
            'Consolidation Review D في كتاب الوزارة بعد تقييم الوحدة 8، وبتجمع مفردات وقواعد وأسئلة فهم الوحدتين 7 و8 (الصفحات جوّه نطاق الوحدة 8 اللي بينتهي عند صفحة 100). مفيش فيديو متأكد منه للمراجعة دي.',
            'أسبوع',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('Unit 9 — الدرس 9.1: Finding My Place',
            'Unit 9 «Circles of Belonging» (مفهوم Belonging & Well-being)، قسم A — A Sense of Belonging، في كتاب الوزارة الجزء التاني صفحة 104 – 108. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 9 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-9/'),
            L('فيديو كتابة Unit 9: Personal Narrative (Egyptian Baccalaureate Writing)', 'https://www.youtube.com/watch?v=TRB0w0UVzxg'),
            L('فيديو كتابة Unit 9: Building Belonging — Discursive Essay', 'https://www.youtube.com/watch?v=cUGSo6xy5-A')),
          S('Unit 9 — الدرس 9.2: Relationships That Help Us Grow',
            'Unit 9 «Circles of Belonging» (مفهوم Belonging & Well-being)، قسم A — A Sense of Belonging، في كتاب الوزارة الجزء التاني صفحة 109 – 113. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 9 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-9/')),
          S('Unit 9 — الدرس 9.3: No One Left Behind',
            'Unit 9 «Circles of Belonging» (مفهوم Belonging & Well-being)، قسم B — Inclusion and Community Action، في كتاب الوزارة الجزء التاني صفحة 114 – 118. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 9 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-9/')),
          S('Unit 9 — الدرس 9.4: Community That Cares',
            'Unit 9 «Circles of Belonging» (مفهوم Belonging & Well-being)، قسم B — Inclusion and Community Action، في كتاب الوزارة الجزء التاني صفحة 119 – 123. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 9 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-9/')),
          S('Unit 10 — الدرس 10.1: Hidden Cost of a Click',
            'Unit 10 «Behind the Buy» (مفهوم Invisible Consumption)، قسم A — What We Don’t See، في كتاب الوزارة الجزء التاني صفحة 129 – 135. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 10 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-10/'),
            L('فيديو كتابة Unit 10: Problem-Solution Paragraph (Egyptian Baccalaureate Writing)', 'https://www.youtube.com/watch?v=rZ2E6pwCot4'),
            L('فيديو كتابة Unit 10: Hidden Costs — Discursive Essay', 'https://www.youtube.com/watch?v=w6b7zsLbEfo')),
          S('Unit 10 — الدرس 10.2: Chasing Validation',
            'Unit 10 «Behind the Buy» (مفهوم Invisible Consumption)، قسم A — What We Don’t See، في كتاب الوزارة الجزء التاني صفحة 136 – 139. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 10 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-10/')),
          S('Unit 10 — الدرس 10.3: True Price of Fast Fashion',
            'Unit 10 «Behind the Buy» (مفهوم Invisible Consumption)، قسم B — The Price We Don’t Count، في كتاب الوزارة الجزء التاني صفحة 140 – 145. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 10 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-10/')),
          S('Unit 10 — الدرس 10.4: Rethinking What We Buy: A Community Response',
            'Unit 10 «Behind the Buy» (مفهوم Invisible Consumption)، قسم B — The Price We Don’t Count، في كتاب الوزارة الجزء التاني صفحة 146 – 151. مفيش فيديو متأكد منه للدرس ده بالتحديد لسه.',
            'درس واحد',
            L('فهرس المنهج كامل بالوحدات والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('شرح Unit 10 وحل تدريباتها (البكالوريا دوت كوم)', 'https://elbakalorya.com/dars-english-10/')),
          S('مراجعة تجميعية E — بعد الوحدتين 9 و10',
            'Consolidation Review E في كتاب الوزارة بعد تقييم الوحدة 10، وبتجمع مفردات وقواعد وأسئلة فهم الوحدتين 9 و10 (الصفحات جوّه نطاق الوحدة 10 اللي بينتهي عند صفحة 161). مفيش فيديو متأكد منه للمراجعة دي.',
            'أسبوع',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('جرامر Unit 1: Participial phrases (اسم الفاعل والمفعول) · Relative clauses (ضمائر الوصل) · Conditionals (حالات الشرط مع التحوّط)',
            'القواعد المستهدفة في Unit 1 حسب صفحة أهداف الوحدة: Participial phrases (اسم الفاعل والمفعول) · Relative clauses (ضمائر الوصل) · Conditionals (حالات الشرط مع التحوّط). الفيديو المتأكد منه: قناة انجليزي ع الرايق - Walid Elkholy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('فيديو Relative clauses (Dr. Omar Ahmed Abdelfattah)', 'https://www.youtube.com/watch?v=WIPShcc9mA4'),
            L('فيديو If Conditionals (English Maven)', 'https://www.youtube.com/watch?v=RnUwz5fCfMk')),
          S('جرامر Unit 2: Gerunds & Infinitives (الأفعال اللي بعدها V-ing أو to + مصدر)، ومعاها أزمنة السرد التلاتة (Past Simple / Past Continuous / Past Perfect)',
            'القواعد المستهدفة في Unit 2 حسب صفحة أهداف الوحدة: Gerunds & Infinitives (الأفعال اللي بعدها V-ing أو to + مصدر)، ومعاها أزمنة السرد التلاتة (Past Simple / Past Continuous / Past Perfect). الفيديو المتأكد منه: قناة Mr. Ahmed Gamal (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('جرامر Unit 3: Prepositional phrases of place and time (عبارات الجر للمكان والزمان) · Concession clauses (روابط التناقض)',
            'القواعد المستهدفة في Unit 3 حسب صفحة أهداف الوحدة: Prepositional phrases of place and time (عبارات الجر للمكان والزمان) · Concession clauses (روابط التناقض). الفيديو المتأكد منه: قناة مستر انجلش (Mr.Mohamed shaaban) (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/'),
            L('فيديو Concession Clauses', 'https://www.youtube.com/watch?v=hkKxLVWjeDU')),
          S('جرامر Unit 4: Present Perfect (المضارع التام)',
            'القواعد المستهدفة في Unit 4 حسب صفحة أهداف الوحدة: Present Perfect (المضارع التام). الفيديو المتأكد منه: قناة Mr.mohamed Hosny (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('جرامر Unit 5: Cause-and-effect structures (روابط السبب والنتيجة)',
            'القواعد المستهدفة في Unit 5 حسب صفحة أهداف الوحدة: Cause-and-effect structures (روابط السبب والنتيجة). الفيديو المتأكد منه: قناة مستر انجلش (Mr.Mohamed shaaban) (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('جرامر Unit 6: Reported Speech (الكلام المنقول)',
            'القواعد المستهدفة في Unit 6 حسب صفحة أهداف الوحدة: Reported Speech (الكلام المنقول). مفيش فيديو متأكد منه للقاعدة دي لسه — القواعد دي لسه مدرسين كتير ماوصلوش لها في منهج 2027.',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('جرامر Unit 7: used to / would',
            'القواعد المستهدفة في Unit 7 حسب صفحة أهداف الوحدة: used to / would. مفيش فيديو متأكد منه للقاعدة دي لسه — القواعد دي لسه مدرسين كتير ماوصلوش لها في منهج 2027.',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('جرامر Unit 8: Present Continuous (المضارع المستمر)',
            'القواعد المستهدفة في Unit 8 حسب صفحة أهداف الوحدة: Present Continuous (المضارع المستمر). مفيش فيديو متأكد منه للقاعدة دي لسه — القواعد دي لسه مدرسين كتير ماوصلوش لها في منهج 2027.',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('جرامر Unit 9: have / get something done (الصيغة السببية) · so…that / such…that (الدرجة والنتيجة)',
            'القواعد المستهدفة في Unit 9 حسب صفحة أهداف الوحدة: have / get something done (الصيغة السببية) · so…that / such…that (الدرجة والنتيجة). مفيش فيديو متأكد منه للقاعدة دي لسه — القواعد دي لسه مدرسين كتير ماوصلوش لها في منهج 2027.',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('جرامر Unit 10: Stative vs Action verbs (الأفعال الساكنة والحركية) · Quantifiers (أدوات الكمّية)',
            'القواعد المستهدفة في Unit 10 حسب صفحة أهداف الوحدة: Stative vs Action verbs (الأفعال الساكنة والحركية) · Quantifiers (أدوات الكمّية). مفيش فيديو متأكد منه للقاعدة دي لسه — القواعد دي لسه مدرسين كتير ماوصلوش لها في منهج 2027.',
            '٣ أيام',
            L('فهرس المنهج كامل (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-english-tanya-bac/')),
          S('كويز جرامر: V-ing و to + inf (٢٧ سؤال من عندنا)',
            'ده أهم موضوع جرامر في المنهج: إمتى الفعل اللي بعد الفعل التاني بييجي V-ing، وإمتى to + مصدر، وإمتى الاتنين صح بفرق في المعنى (remember / forget / stop / try / regret / go on / mean). الأسئلة كلها مكتوبة عندنا مش منقولة من أي مذكرة، و٢٧ سؤال بالإجابات. تفتحه من تاب «الأدوات» ← «كويز مدرسي» وتختار «إنجليزي — جرامر (V-ing و to + inf)»: بيسحب ١٠ أسئلة عشوائية كل مرة، ولو غلطت بيقولك الإجابة الصح.',
            'ساعة')
        ]
      },
      {
        title: 'البرمجة والذكاء الاصطناعي',
        note: 'المحتوى مبني على فهرس كتاب الوزارة بالعربي والإنجليزي (مقروء من صور الفهرس) وكتاب الوزارة الرسمي PDF. الكتاب هو المرجع النهائي.',
        steps: [
          S('المنهج في سطور',
            '٢٣ درس في ٧ فصول على ترمين، ١٧٢ صفحة. المادة اختيارية في مسار الهندسة وعلوم الحاسب — بتختار بينها وبين الكيمياء — وبـ ١٠٠ درجة من ٦٠٠. الامتحان نصه اختيار من متعدد ونصه مقالي من الكتاب حصرًا. المنهج مش بيفترض خلفية برمجة، والجزء الأكبر فهم وتطبيق مش حفظ. الكتاب متاح عربي وإنجليزي بنفس المنهج ونفس ترقيم الدروس. الجانب العملي (Qureo/Tofas) خلصته — المطلوب هنا النظري والمفاهيم.',
            'تعرف عليه',
            L('فهرس المنهج كامل بالعربي والإنجليزي (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/'),
            L('كتاب الوزارة الرسمي — الجزء الأول PDF', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Programming-ArtificialIntelligence-Ar-EB-part1.pdf')),
          S('الفصل ١ و٢: تكنولوجيا المعلومات والمجتمع + الأمن السيبراني',
            'الفصل ١: تطور تكنولوجيا المعلومات والتحول الاجتماعي — كيف يعمل الذكاء الاصطناعي — الذكاء الاصطناعي في الحياة اليومية والصناعة — القضايا الأخلاقية للذكاء الاصطناعي. الفصل ٢: تقنيات التشفير والمصادقة — تصميم أمن الشبكات — الاستجابة للحوادث وإدارة المخاطر.',
            'أسبوع',
            L('شرح الفصل ١ (مايند سوفت)', 'https://mindsoftacademy.com/chapters/1-information-technology-and-society'),
            L('شرح الوحدة الأولى (بايت لاب)', 'https://byte-lab.online/second-secondary/unit-1')),
          S('الفصل ٣ و٤: تطبيقات الويب + تصميم الويب والوسائط',
            'الفصل ٣: البنية العامة لتطبيقات الويب — طرق الاتصال في تطبيقات الويب — أساسيات تكنولوجيا الواجهة الأمامية. الفصل ٤: أنواع الوسائط وخصائصها — تصميم المعلومات وتجربة المستخدم للمواقع — أساليب تقييم المواقع — عملية التحسين التكراري للمواقع.',
            'أسبوع',
            L('فهرس المنهج كامل', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الفصل ٥ و٦: البيانات + التحليل والتواصل',
            'الفصل ٥: طرق جمع البيانات — تنقية البيانات وتحويلها — البيانات المفتوحة وواجهات برمجة التطبيقات (APIs). الفصل ٦: الاستدلال الإحصائي — استخدام تحليل الانحدار وتقييمه — تمثيل البيانات المرئي والتواصل.',
            'أسبوع',
            L('فهرس المنهج كامل', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الفصل ٧: التعلم الآلي والذكاء الاصطناعي',
            'أساسيات التعلم الآلي — الشبكات العصبية والتعلم العميق — نماذج اللغة الكبيرة (LLM) والذكاء الاصطناعي التوليدي. ده الفصل اللي بيربط المادة بفصل «الذكاء الاصطناعي والتمويل» في الثقافة المالية.',
            'أسبوع',
            L('فهرس المنهج كامل', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('مصادر الشرح والمصطلحات',
            'قاموس مصطلحات البرمجة والذكاء الاصطناعي: ٢٤٢ مصطلحًا بالإنجليزية والعربية مرتبة حسب الوحدات مع جدول للمصطلحات المتلخبطة — مهم لطلاب مدارس اللغات لأن الامتحان ممكن ييجي بمصطلح من أي نسخة. شرح الدروس بالفيديو على المنصات اللي في اللينكات.',
            'مستمر',
            L('قاموس المصطلحات وفهرس المنهج', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/'),
            L('البرمجة والذكاء الاصطناعي (الحامول)', 'https://edu.elhamul.com/unit/program-ai'),
            L('منهج البرمجة وعلوم الحاسب — تانية بكالوريا (أيمن أبو العلا)', 'https://aymanaboelela.com/courses/programming-cs-year2-2027-general')),
          S('الدرس 1-1: تطور تكنولوجيا المعلومات والتحول الاجتماعي',
            'الفصل 1 «تكنولوجيا المعلومات والمجتمع»، في كتاب الوزارة الجزء الأول صفحة 5. العنوان بالإنجليزي: Development of Information Technology and Social Transformation. الفيديو المتأكد منه: قناة البرمجة مع غنيم Coding With Ghonaim — ودي من مدرسين عمرو.',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 1-2: كيف يعمل الذكاء الاصطناعي',
            'الفصل 1 «تكنولوجيا المعلومات والمجتمع»، في كتاب الوزارة الجزء الأول صفحة 13. العنوان بالإنجليزي: How AI Works. الفيديو المتأكد منه: قناة Mohamed Talaat  (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 1-3: الذكاء الاصطناعي في الحياة اليومية والصناعة',
            'الفصل 1 «تكنولوجيا المعلومات والمجتمع»، في كتاب الوزارة الجزء الأول صفحة 19. العنوان بالإنجليزي: AI in Daily Life and Industry. الفيديو المتأكد منه: قناة المهندس عماد طارق - Emad Tarek (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 1-4: القضايا الأخلاقية للذكاء الاصطناعي',
            'الفصل 1 «تكنولوجيا المعلومات والمجتمع»، في كتاب الوزارة الجزء الأول صفحة 25. العنوان بالإنجليزي: Ethical Issues with AI. الفيديو المتأكد منه: قناة Eng. Mohamed El-sherif / Mr. Kodo منهج البرمجة مع (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 2-1: تقنيات التشفير والمصادقة',
            'الفصل 2 «الأمن السيبراني»، في كتاب الوزارة الجزء الأول صفحة 32. العنوان بالإنجليزي: Cryptographic Technologies and Authentication. الفيديو المتأكد منه: قناة TEKNO.Education (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 2-2: تصميم أمن الشبكات',
            'الفصل 2 «الأمن السيبراني»، في كتاب الوزارة الجزء الأول صفحة 39. العنوان بالإنجليزي: Network Security Design. الفيديو المتأكد منه: قناة Eng.Mahmoud Abdo (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 2-3: الاستجابة للحوادث وإدارة المخاطر',
            'الفصل 2 «الأمن السيبراني»، في كتاب الوزارة الجزء الأول صفحة 45. العنوان بالإنجليزي: Incident Response and Risk Management. الفيديو المتأكد منه: قناة مستر خالد أشرف - برمجة بكالوريا (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 3-1: البنية العامة لتطبيقات الويب',
            'الفصل 3 «تطبيقات الويب»، في كتاب الوزارة الجزء الأول صفحة 51. العنوان بالإنجليزي: The Overall Structure of Web Applications. الفيديو المتأكد منه: قناة م/ محمد حسين - Mohamed Hussein (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 3-2: طرق الاتصال في تطبيقات الويب',
            'الفصل 3 «تطبيقات الويب»، في كتاب الوزارة الجزء الأول صفحة 57. العنوان بالإنجليزي: Web Application Communication Methods. الفيديو المتأكد منه: قناة مستر خالد أشرف - برمجة بكالوريا (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 3-3: أساسيات تكنولوجيا الواجهة الأمامية',
            'الفصل 3 «تطبيقات الويب»، في كتاب الوزارة الجزء الأول صفحة 63. العنوان بالإنجليزي: Fundamentals of Frontend Technology. الفيديو المتأكد منه: قناة مستر خالد أشرف - برمجة بكالوريا (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 4-1: أنواع الوسائط وخصائصها',
            'الفصل 4 «تصميم الويب والوسائط»، في كتاب الوزارة الجزء الأول صفحة 69. العنوان بالإنجليزي: Types and Characteristics of Media. الفيديو المتأكد منه: قناة دروسى كاملة (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 4-2: تصميم المعلومات وتجربة المستخدم للمواقع',
            'الفصل 4 «تصميم الويب والوسائط»، في كتاب الوزارة الجزء الأول صفحة 75. العنوان بالإنجليزي: Information Design and User Experience. الفيديو المتأكد منه: قناة Ahmed Mohamed Emara | أحمد محمد عمارة (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 4-3: أساليب تقييم المواقع الإلكترونية',
            'الفصل 4 «تصميم الويب والوسائط»، في كتاب الوزارة الجزء الأول صفحة 82. العنوان بالإنجليزي: Methods for Evaluating Websites. الفيديو المتأكد منه: قناة Dr. Yousry Academy |  د. يسري أكاديمي (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 4-4: عملية التحسين التكراري للمواقع',
            'الفصل 4 «تصميم الويب والوسائط»، في كتاب الوزارة الجزء الأول صفحة 88. العنوان بالإنجليزي: The Iterative Improvement Process. الفيديو المتأكد منه: قناة دروسى كاملة (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 5-1: طرق جمع البيانات',
            'الفصل 5 «جمع البيانات وتنقيتها»، في كتاب الوزارة الجزء التاني صفحة 5. العنوان بالإنجليزي: Methods of Data Collection. الفيديو المتأكد منه: قناة robot co (robot co) (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 5-2: تنقية البيانات وتحويلها',
            'الفصل 5 «جمع البيانات وتنقيتها»، في كتاب الوزارة الجزء التاني صفحة 12. العنوان بالإنجليزي: Data Cleaning and Transformation. الفيديو المتأكد منه: قناة robot co (robot co) (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 5-3: البيانات المفتوحة وواجهات برمجة التطبيقات',
            'الفصل 5 «جمع البيانات وتنقيتها»، في كتاب الوزارة الجزء التاني صفحة 20. العنوان بالإنجليزي: Open Data and APIs. الفيديو المتأكد منه: قناة robot co (robot co) (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 6-1: الاستدلال الإحصائي',
            'الفصل 6 «التحليل والتواصل»، في كتاب الوزارة الجزء التاني صفحة 27. العنوان بالإنجليزي: Statistical Inference. الفيديو المتأكد منه: قناة robot co (robot co) (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 6-2: استخدام تحليل الانحدار وتقييمه',
            'الفصل 6 «التحليل والتواصل»، في كتاب الوزارة الجزء التاني صفحة 35. العنوان بالإنجليزي: Use and Evaluation of Regression Analysis. الفيديو المتأكد منه: قناة robot co (robot co) (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 6-3: تمثيل البيانات المرئي والتواصل',
            'الفصل 6 «التحليل والتواصل»، في كتاب الوزارة الجزء التاني صفحة 43. العنوان بالإنجليزي: Data Visualization and Communication. الفيديو المتأكد منه (مختصر ١١ دقيقة): قناة منصة سناوي - Senawy Platform (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 7-1: أساسيات التعلم الآلي',
            'الفصل 7 «التعلم الآلي والذكاء الاصطناعي»، في كتاب الوزارة الجزء التاني صفحة 51. العنوان بالإنجليزي: The Basics of Machine Learning. الفيديو المتأكد منه (مختصر ٣ دقايق): قناة برمجة وذكاء اصطناعي (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 7-2: الشبكات العصبية والتعلم العميق',
            'الفصل 7 «التعلم الآلي والذكاء الاصطناعي»، في كتاب الوزارة الجزء التاني صفحة 60. العنوان بالإنجليزي: Neural Networks and Deep Learning. الفيديو المتأكد منه: قناة Dr. Yousry Academy |  د. يسري أكاديمي (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('الدرس 7-3: نماذج اللغة الكبيرة والذكاء الاصطناعي التوليدي',
            'الفصل 7 «التعلم الآلي والذكاء الاصطناعي»، في كتاب الوزارة الجزء التاني صفحة 68. العنوان بالإنجليزي: Large Language Models and Generative AI. الفيديو المتأكد منه (مختصر ٣ دقايق): قناة برمجة وذكاء اصطناعي (مدرس تاني مش في قايمة عمرو).',
            'درس واحد',
            L('فهرس المنهج كامل بالدروس والصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('قاموس المصطلحات — الفصل ١: تكنولوجيا المعلومات والمجتمع',
            '٢٦ مصطلح من الفصل الأول، مرتبين زي ما جه في مذكرة المصطلحات ومراجعين على كتاب الوزارة.  • الأساسيات: إينياك (ENIAC): من أول الحواسيب الإلكترونية الرقمية واسعة النطاق، وكان بحجم غرفة. الويب (Web): خدمة بتشتغل فوق الإنترنت وبتخليك تفتح صفحات مترابطة بلينكات. الحوسبة السحابية (Cloud Computing): سيرفرات وتخزين وبرامج بتتقدم عبر الإنترنت بدل ما تكون على جهازك. الحوسبة الطرفية (Edge Computing): معالجة البيانات على الجهاز نفسه أو قريب منه بدل ما تتبعت للسحابة، فالتأخير يقل. الشبكات الاجتماعية (SNS): منصات بتخلي المستخدمين يشاركوا محتوى ويبنوا علاقات. التجارة الإلكترونية (E-commerce): بيع وشراء سلع وخدمات عبر الإنترنت. العمل عن بعد (Remote Work): أداء الشغل من مكان تاني غير مقر الشركة بالاتصال الشبكي. التعلم الإلكتروني (Online Learning): تعليم ومحتوى تدريبي بيتقدم عبر الإنترنت. الدفع بدون نقد (Cashless Payment): تحويل فلوس إلكترونيًا من غير ورق نقدي. القيادة الذاتية (Autonomous Driving): عربية بتقدر تعمل مهام السواقة بنفسها بالحساسات والذكاء الاصطناعي. الحوسبة الكمية (Quantum Computing): حوسبة بتستخدم خصائص الكم، ووحدتها الكيوبت (Qubit) اللي بيقدر يكون في أكتر من حالة في نفس الوقت، بخلاف البت (Bit) اللي إما صفر أو واحد.  • الذكاء الاصطناعي: قانون مور (Moore Law): عدد الترانزستورات في الدائرة المتكاملة بيتضاعف تقريبًا كل سنتين، وده ملاحظة تجريبية مش قانون طبيعي. الشبكة العصبية الاصطناعية (ANN): وحدات مترابطة بأوزان بتتعدل بالتدريب عشان تتعلم أنماط. الوزن (Weight): رقم بيحدد قوة تأثير مدخل على مخرج، والتدريب هو اللي بيظبطه. الطبقات (Layers): مجموعات متتالية من الوحدات، وكل طبقة بتستخرج مستوى أعلى من الملامح. بيانات التدريب (Training Data): الأمثلة اللي النموذج بيتعلم منها. الذكاء الاصطناعي الضيق (Narrow AI): نظام متخصص في مهمة محددة، مش ذكاء عام زي الإنسان. الذكاء الاصطناعي التوليدي (GenAI): نماذج بتنشئ محتوى جديد (نص أو صورة أو كود) من أنماط اتعلمتها. شات جي بي تي (ChatGPT): تطبيق محادثة مبني على نموذج لغوي كبير. أنظمة التوصية (Recommendation Systems): بتقترح محتوى أو منتجات بناءً على سلوكك وبيانات مشابهة. الصيانة التنبؤية (Predictive Maintenance): توقع عطل المعدة قبل ما يحصل من بيانات الحساسات.  • الأخلاق والحكم: الهلوسة (Hallucination): إن النموذج يطلع معلومة غلط أو مش مدعومة لكنها مقنعة في شكلها. مشكلة الصندوق الأسود (Black Box Problem): تعرف النتيجة من غير ما تعرف إزاي النموذج وصلها. الذكاء الاصطناعي القابل للتفسير (XAI): أساليب بتوضح العوامل اللي أوصلت النموذج لقراره. التحيز الخوارزمي (Algorithmic Bias): نتائج غير عادلة أو ضارة سببها البيانات أو التصميم أو طريقة الاستخدام. الشفافية (Transparency): وضوح طريقة عمل النظام وحدوده للمستخدمين. العدالة (Fairness): معاملة متساوية للمجموعات المختلفة من غير تمييز. حماية الخصوصية (Privacy Protection): تقليل جمع البيانات الشخصية وحمايتها. الإشراف البشري (Human Oversight): وجود إنسان بيراجع قرارات النظام ويوقفها لو لزم. المسؤولية (Responsibility) والمساءلة (Accountability): واجب على جهة محددة عن استخدام النظام، وجهة بتتحاسب على نتايجه.',
            'ساعة',
            L('فهرس كتاب الوزارة — الفصل', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('قاموس المصطلحات — الفصل ٢: الأمن السيبراني',
            '٢٧ مصطلح من الفصل التاني، مرتبين زي مذكرة المصطلحات ومراجعين على الكتاب.  • التشفير والمصادقة: التشفير المتماثل (Symmetric Encryption): نفس المفتاح بيستخدم للتشفير وفك التشفير، وسريع بس لازم المفتاح يوصل للطرفين بأمان. تشفير المفتاح العام (Public-Key Encryption): مفتاح عام للتشفير ومفتاح خاص لفك التشفير، فمش محتاج تسليم مفتاح سري. TLS: بروتوكول بيأمّن الاتصال بين المتصفح والسيرفر. مصافحة TLS (TLS Handshake): خطوات أول الاتصال اللي بيتفق فيها الطرفان على مفاتيح الجلسة ويتأكدوا من الشهادة. مفاتيح الجلسة (Session Keys): مفاتيح مؤقتة للاتصال الحالي بس، بتتولد وقت المصافحة. الشهادة الرقمية (Digital Certificate): وثيقة إلكترونية بتربط المفتاح العام بجهة معينة بعد تحقق جهة الإصدار. التوقيع الرقمي (Digital Signature): إثبات إن الرسالة جاية من صاحب المفتاح الخاص وإنها ما اتغيرتش. عوامل المصادقة (Authentication Factors): حاجة أنت عارفها (كلمة سر) أو حاجة معاك (موبايل أو توكن) أو حاجة فيك (بصمة). المصادقة متعددة العوامل (MFA): استخدام أكتر من عامل قبل الدخول. كلمة مرور لمرة واحدة (OTP): كود صالح لمرة واحدة ووقت قصير.  • حماية الشبكة: الجدار الناري (Firewall): فلتر بيراقب الاتصالات ويسمح أو يمنع حسب قواعد. المنطقة المنزوعة (DMZ): شبكة فرعية للسيرفرات المكشوفة للإنترنت، معزولة عن الشبكة الداخلية. الدفاع في العمق (Defense in Depth): طبقات حماية متعددة، لو طبقة سقطت فيه غيرها. الثقة الصفرية (Zero Trust): مبدأ إن مفيش حد أو جهاز موثوق تلقائيًا، والتحقق بيتعمل كل مرة. المحيط الأمني (Security Perimeter): الحد اللي بيفصل الشبكة الداخلية عن الخارج. الشبكة الخاصة الافتراضية (VPN) والنفق (Tunnel): اتصال مشفّر بيعزل ترافيك جهازك جوه قناة آمنة على شبكة عامة. Wi-Fi: شبكة لاسلكية محلية، ومحتاجة تشفير قوي وباسورد قوي عشان ما تتخترقش بسهولة.  • المخاطر والاستجابة: مثلث CIA: السرية (Confidentiality) والسلامة (Integrity) والإتاحة (Availability)، وهم أهداف أمن المعلومات. الحادث الأمني (Security Incident): أي حدث بيضر أو بيهدد سرية أو سلامة أو إتاحة البيانات. المخاطر (Risk): احتمال إن تهديد يستغل ثغرة ويسبب ضرر. درجة المخاطر (Risk Score) ومصفوفة المخاطر (Risk Matrix): أدوات لترتيب المخاطر حسب الاحتمال والأثر. الاستجابة للحوادث (Incident Response): خطة الكشف والاحتواء والاستئصال والاستعادة. الاحتواء (Containment): وقف انتشار الحادث ومنع ضرر أكبر. الاستئصال (Eradication): إزالة سبب الحادث زي البرمجية الخبيثة أو الثغرة. الاستعادة (Recovery): رجوع الأنظمة والبيانات للحالة الطبيعية بعد التأكد من الأمان.',
            'ساعة',
            L('فهرس كتاب الوزارة — الفصل', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
          S('قاموس المصطلحات — الفصل ٣: تطبيقات الويب',
            '٢٥ مصطلح من الفصل التالت، مرتبين زي مذكرة المصطلحات ومراجعين على الكتاب.  • البنية: تطبيق الويب (Web Application): برنامج بيشتغل في المتصفح وبيتعامل مع سيرفر. العميل (Client): الجهاز أو المتصفح اللي بيطلب. السيرفر (Server): الجهاز أو البرنامج اللي بيرد على الطلبات. الواجهة الأمامية (Front-end): الجزء اللي بيشتغل في المتصفح. الواجهة الخلفية (Back-end): السيرفر ومنطق التطبيق وقاعدة البيانات. قاعدة البيانات (Database): مكان تخزين البيانات بشكل منظم. الطبقات (Tiers): تقسيم التطبيق لطبقات (عرض، منطق، بيانات) عشان كل طبقة تتطور لوحدها. الطلب والرد (Request / Response): دورة الاتصال، المتصفح بيبعت طلب والسيرفر بيرجع رد. API: واجهة برمجية بتخلي نظام يطلب بيانات أو خدمة من نظام تاني بصيغة متفق عليها. JSON: صيغة نصية خفيفة لتبادل البيانات بين الأنظمة.  • البروتوكول: HTTP: بروتوكول الطلب والرد على الويب. GET: طلب لجلب بيانات من غير تعديل. POST: طلب لإرسال بيانات للسيرفر زي فورم. أكواد الحالة (Status Codes): أرقام بترجع مع الرد وبتقول النتيجة، زي 200 نجاح و404 مش موجود و500 خطأ سيرفر.  • الواجهة الأمامية: HTML: لغة بناء هيكل الصفحة. HTML الدلالي (Semantic HTML): استخدام وسوم بمعناها زي header وnav وmain وfooter بدل div لكل حاجة، وده بيحسن الوصول ومحركات البحث. CSS: لغة التنسيق والألوان والتخطيط. JavaScript: لغة البرمجة اللي بتخلي الصفحة تفاعلية. التصميم المتجاوب (Responsive Design): تخطيط بيتكيف مع مقاس الشاشة. موبايل فيرست (Mobile First): تصميم بيبدأ من شاشة الموبايل وبعدين يتوسع للشاشات الكبيرة. إطار العمل (Framework): مكتبة جاهزة بتنظم الكود وتوفر شغل متكرر. React وVue: مكتبات وأطر لبناء واجهات تفاعلية بمكونات. Next.js: إطار عمل فوق React بيدعم عرض الصفحات من السيرفر وتوجيه أفضل.',
            'ساعة',
            L('فهرس كتاب الوزارة — الفصل', 'https://elbakalorya.com/manhag-bermaga-tanya-bac/')),
        ]
      },
      {
        title: 'الثقافة المالية',
        note: 'الوحدات الستة والدروس الـ٢٢ كلها مقروءة من فهرس كتاب الوزارة الرسمي نفسه (ملف PDF على سيرفر البكالوريا الرسمي): ٦ وحدات، ٢٢ درس، وأرقام الصفحات زي ما هي في الفهرس. المادة لا تدخل المجموع.',
        steps: [
          S('المادة في سطور',
            'الثقافة المالية مادة مقررة على كل مسارات البكالوريا بس مش بتدخل المجموع: حصتين أسبوعيًا، ٥٠ ساعة دراسية، و١٠٠ درجة. الكتاب ٦ فصول بيتدرج من دور النقود والزكاة لحد أثر الذكاء الاصطناعي في التمويل، ومادة الزكاة والتمويل الإسلامي فيه معتمدة من الأزهر الشريف. المحتوى التدريبي على منصة QUREO بالتعاون بين الوزارة وشركاء يابانيين منهم SPRIX — والمدارس بتلزم الطلبة يكمّلوا فصول المنصة قبل امتحان الفرصة الأولى.',
            'تعرف عليه',
            L('كتاب الوزارة الرسمي — الثقافة المالية PDF', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf'),
            L('إزاي تشتغل منصة كيرو (Qureo)', 'https://elbakalorya.com/mansa/qureo/')),
          S('الوحدة ١: أساسيات النقود والتمويل (4 دروس)',
            '1) دور النقود (ص3) — 2) دور التمويل في المجتمع (ص6) — 3) البنية الأساسية للاقتصاد (ص9) — 4) فهم الزكاة (ص13)',
            'أسبوع',
            L('فهرس كتاب الوزارة — الوحدة ١', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf')),
          S('الدرس 1: دور النقود',
            'الوحدة ١ — أساسيات النقود والتمويل. الدرس 1 في كتاب الوزارة، صفحة 3. أهم النقط: المقايضة وعيوبها (صعوبة مقارنة قيمة السلع، شرط التوافق المزدوج في الرغبات، وسلع ما تنفعش تتخزن) هي اللي خلّت النقود تظهر. للنقود ٣ وظائف: وحدة حساب، ووسيط تبادل، ومخزن للقيمة (والتضخم بيقلل قوتها الشرائية). النقود الورقية إما قابلة للتحويل ومضمونة بذهب أو فضة، أو إلزامية وقيمتها من ثقة الناس مش من ذهب. ووسائل الدفع النهارده: نقود إلكترونية، وحساب مصرفي، وبطاقة دفع، ومحفظة موبايل.',
            'يومين',
            L('الدرس 1 في كتاب الوزارة — صفحة 3', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=3'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 1)', 'https://edusuez.com/financial-literacy-ep-1/')),
          S('الدرس 2: دور التمويل في المجتمع',
            'الوحدة ١ — أساسيات النقود والتمويل. الدرس 2 في كتاب الوزارة، صفحة 6. أهم النقط: التمويل بينقل المال من اللي عنده فائض للي عنده عجز. تمويل مباشر: المنشأة تجيب فلوس من المستثمرين بإصدار أسهم (ملكية) أو سندات (دين). تمويل غير مباشر: مؤسسات مالية بتجمع مدخرات وتقرضها، زي البنك. البنك التجاري وسيط مالي بيجمع ودائع ويقرض، والبنك المركزي بيصدر النقد ويحافظ على استقرار الأسعار والنظام المالي وما عندوش حسابات للجمهور. والشمول المالي معناه إن الناس توصل لخدمات مالية مناسبة.',
            'يومين',
            L('الدرس 2 في كتاب الوزارة — صفحة 6', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=6'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 1)', 'https://edusuez.com/financial-literacy-ep-1/')),
          S('الدرس 3: البنية الأساسية للاقتصاد',
            'الوحدة ١ — أساسيات النقود والتمويل. الدرس 3 في كتاب الوزارة، صفحة 9. أهم النقط: السعر بيتحدد بتفاعل العرض والطلب عند نقطة التوازن: لو السعر أعلى منها يبقى فيض عرض والسعر يميل ينخفض، ولو أقل يبقى فيض طلب والسعر يميل يرتفع. وحال الاقتصاد بنقيسه بمؤشرات: الناتج والنمو والتضخم والبطالة وسعر الصرف، ولازم نبص على أكتر من مؤشر مش مؤشر واحد.',
            'يومين',
            L('الدرس 3 في كتاب الوزارة — صفحة 9', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=9'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 2)', 'https://edusuez.com/financial-literacy-ep-2/')),
          S('الدرس 4: فهم الزكاة',
            'الوحدة ١ — أساسيات النقود والتمويل. الدرس 4 في كتاب الوزارة، صفحة 13. أهم النقط: الزكاة فريضة مش تبرع. شروط وجوبها: الإسلام، وبلوغ المال النصاب (يعادل ٨٥ جرام من الذهب)، وحوَلان الحول عليه (عام هجري، غير الزروع والثمار اللي بتُجب يوم الحصاد)، وإنه يكون ملك تام وزايد عن الحاجات الأساسية. ونسبة الزكاة على المال النقدي ٢٫٥٪. وللزكاة مصارف شرعية (زي ابن السبيل)، وفي الحالات الفردية نرجع لعالم مؤهل.',
            'يومين',
            L('الدرس 4 في كتاب الوزارة — صفحة 13', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=13'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 2)', 'https://edusuez.com/financial-literacy-ep-2/')),
          S('الوحدة ٢: أساسيات الأعمال والاقتصاد (4 دروس)',
            '5) ما المنشأة؟ (ص15) — 6) عمليات الأعمال والاقتصاد (ص18) — 7) الدخل والنفقات والسلوك الاقتصادي (ص21) — 8) توسّع: ابحث عن شركة تعرفها (ص23)',
            'أسبوع',
            L('فهرس كتاب الوزارة — الوحدة ٢', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf')),
          S('الدرس 5: ما المنشأة؟',
            'الوحدة ٢ — أساسيات الأعمال والاقتصاد. الدرس 5 في كتاب الوزارة، صفحة 15. أهم النقط: المنشآت نوعين: خاصة بيملكها أفراد أو جهات خاصة وغرضها الأول الربح، وعامة بتملكها أو بتسيطر عليها جهة عامة وغرضها خدمة المصلحة العامة زي النقل والمياه. والمنشأة الخاصة ليها شكلين: منشأة فردية (إجراءات بدايتها أيسر) وشركة ببنية قانونية منفصلة. والمسؤولية المحدودة معناها إن المساهم ما بيتحملش عادة خسارة أكبر من حصته.',
            'يومين',
            L('الدرس 5 في كتاب الوزارة — صفحة 15', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=15'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 3)', 'https://edusuez.com/financial-literacy-ep-3/')),
          S('الدرس 6: عمليات الأعمال والاقتصاد',
            'الوحدة ٢ — أساسيات الأعمال والاقتصاد. الدرس 6 في كتاب الوزارة، صفحة 18. أهم النقط: الاقتصاد بيتقسم لقطاعات، والتدفق الدائري بيوضح إن الدخل بيتنقل بين الأسر والمنشآت والحكومة. وفي الأعمال: تقسيم العمل الدولي (كل دولة بتتخصص في اللي ليها فيه ميزة)، والتعهيد (إحالة جزء من العمليات لشركة خارجية)، وسلسلة القيمة اللي بتحلل تراكم القيمة المضافة في كل مرحلة. والقيمة المضافة = قيمة المنتج ناقص المدخلات الوسيطة.',
            'يومين',
            L('الدرس 6 في كتاب الوزارة — صفحة 18', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=18'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 3)', 'https://edusuez.com/financial-literacy-ep-3/')),
          S('الدرس 7: الدخل والنفقات والسلوك الاقتصادي',
            'الوحدة ٢ — أساسيات الأعمال والاقتصاد. الدرس 7 في كتاب الوزارة، صفحة 21. أهم النقط: الأجر النقدي هو المبلغ اللي بتقبضه، والأجر الحقيقي هو قيمته بعد تعديل التضخم، يعني بتشتري بيه قد إيه فعلاً. والأجور الحقيقية بتزيد لما زيادة الأجور النقدية تسبق زيادة الأسعار. والنفقات نوعين: ثابتة (زي الإيجار) ومتغيرة. ولكل قرار تكلفة فرصة بديلة، يعني قيمة أفضل بديل اتخليت عنه. وفي القراءة نفرق بين حقيقة ورأي.',
            'يومين',
            L('الدرس 7 في كتاب الوزارة — صفحة 21', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=21'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 4)', 'https://edusuez.com/financial-literacy-ep-4/')),
          S('الدرس 8: توسّع: ابحث عن شركة تعرفها',
            'الوحدة ٢ — أساسيات الأعمال والاقتصاد. الدرس 8 في كتاب الوزارة، صفحة 23. أهم النقط: ده درس توسّع تطبيقي: اختار شركة تعرفها واسأل بتعمل إيه والسلع أو الخدمات اللي بتقدمها ومين عملاؤها، وازاي بتحقق أرباحها (الإيراد وهيكل التكاليف)، وإيه صلتها بالمجتمع ومسؤوليتها الاجتماعية. واستخدم مصادر موثوقة زي المواقع الرسمية، وفرّق بين المعلومة والتقييم.',
            'يومين',
            L('الدرس 8 في كتاب الوزارة — صفحة 23', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=23'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 4)', 'https://edusuez.com/financial-literacy-ep-4/')),
          S('الوحدة ٣: المالية الشخصية والائتمان واتخاذ القرار (4 دروس)',
            '9) الموازنة وتخصيص الموارد (ص28) — 10) الادخار والاستقرار والتخطيط للمستقبل (ص31) — 11) العقود والشروط والمسئولية المالية (ص34) — 12) توسّع: جدول بيانات لإدارة المصروف (ص37)',
            'أسبوع',
            L('فهرس كتاب الوزارة — الوحدة ٣', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf')),
          S('الدرس 9: الموازنة وتخصيص الموارد',
            'الوحدة ٣ — المالية الشخصية والائتمان واتخاذ القرار. الدرس 9 في كتاب الوزارة، صفحة 28. أهم النقط: الموازنة تقدير للدخل والإنفاق، وأول خطواتها التفرقة بين الحاجات (نفقات لازمة زي الطعام والمسكن) والرغبات (زي الترفيه والهوايات)، والتمييز بينهم ممكن يختلف حسب الظروف. النفقات الأساسية بتقابل الحاجات والاختيارية بتقابل الرغبات. والرصيد إما فائض أو عجز، وقاعدة ٥٠/٣٠/٢٠ دليل عام مش قانون.',
            'يومين',
            L('الدرس 9 في كتاب الوزارة — صفحة 28', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=28'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 5)', 'https://edusuez.com/financial-literacy-ep-5/')),
          S('الدرس 10: الادخار والاستقرار والتخطيط للمستقبل',
            'الوحدة ٣ — المالية الشخصية والائتمان واتخاذ القرار. الدرس 10 في كتاب الوزارة، صفحة 31. أهم النقط: الادخار بيحمي من مخاطر المستقبل، والفايدة نوعين: بسيطة بتتحسب على أصل المال وحده، ومركبة بتتحسب على الأصل وعلى الفوايد اللي اتحققت قبله. وقاعدة ٧٢ تقدير سريع لعدد السنين اللي بيتضاعف فيها المال (٧٢ ÷ نسبة الفايدة) مش حساب دقيق. وأموال الطوارئ لازم تلاقي مكانها في الموازنة، والتأمين وتقاسم المخاطر بيساعدوا على مواجهة المستقبل.',
            'يومين',
            L('الدرس 10 في كتاب الوزارة — صفحة 31', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=31'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 5)', 'https://edusuez.com/financial-literacy-ep-5/')),
          S('الدرس 11: العقود والشروط والمسئولية المالية',
            'الوحدة ٣ — المالية الشخصية والائتمان واتخاذ القرار. الدرس 11 في كتاب الوزارة، صفحة 34. أهم النقط: العقد اتفاق ملزم وله شروط صحة، وبيكون شفوي (زي مشترياتنا اليومية) أو مكتوب، وبعض العقود القانون بيلزم إنها تتكتب. والحق سلطة الاقتضاء والالتزام واجب الأداء. والائتمان معناه تاخد المال دلوقتي وتسدد بعدين، بالسداد دفعة واحدة أو بالتقسيط، وممكن يترتب عليه أعباء إضافية، والتأخر في السداد بيأثر على الجدارة الائتمانية. وفي الاحتيال والتصيد ما تشاركش الأرقام السرية ولا رموز التحقق مع حد.',
            'يومين',
            L('الدرس 11 في كتاب الوزارة — صفحة 34', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=34'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 6)', 'https://edusuez.com/financial-literacy-ep-6/')),
          S('الدرس 12: توسّع: جدول بيانات لإدارة المصروف',
            'الوحدة ٣ — المالية الشخصية والائتمان واتخاذ القرار. الدرس 12 في كتاب الوزارة، صفحة 37. أهم النقط: ده درس توسّع تطبيقي: اعمل جدول بيانات يرتب الدخل والإنفاق ويطلع الرصيد، زي المثال: دخل ١٤٠٠ جنيه وإنفاق ١١٧٠ يبقى فائض ٢٣٠. وبيوريك نسبة الرغبات من الدخل وتقدر تقارنها بقاعدة ٥٠/٣٠/٢٠ كدليل. وما تحطش في الجدول اللي هتشاركه بيانات شخصية أو أرقام بطاقات أو كلمات مرور، استخدم أرقام مقربة أو مفترضة.',
            'يومين',
            L('الدرس 12 في كتاب الوزارة — صفحة 37', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=37'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 6)', 'https://edusuez.com/financial-literacy-ep-6/')),
          S('الوحدة ٤: ريادة الأعمال (4 دروس)',
            '13) ما ريادة الأعمال؟ (ص41) — 14) نماذج العمل وهياكل الإيراد (ص44) — 15) التكاليف والأرباح وإعادة الاستثمار (ص47) — 16) توسّع: أنشئ خطة عمل (ص50)',
            'أسبوع',
            L('فهرس كتاب الوزارة — الوحدة ٤', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf')),
          S('الدرس 13: ما ريادة الأعمال؟',
            'الوحدة ٤ — ريادة الأعمال. الدرس 13 في كتاب الوزارة، صفحة 41. أهم النقط: ريادة الأعمال عقلية مبادرة وابتكار وتحمل مخاطر محسوبة، مش مجرد فتح مشروع. والفرق بين الشركة الناشئة (نمو سريع وتقنيات ونماذج عمل جديدة)، والمشروع الصغير (عمل ثابت من غير تركيز على التوسع السريع)، والمشروع الاجتماعي (بيحل مشكلة اجتماعية والربح فيه وسيلة). والابتكار مش منتجات جديدة بس، لكن أساليب وأنظمة جديدة كمان. والفكرة بتتختبر بمنتج أدنى قابل للتطبيق وبحث سوق.',
            'يومين',
            L('الدرس 13 في كتاب الوزارة — صفحة 41', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=41'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 7)', 'https://edusuez.com/financial-literacy-ep-7/')),
          S('الدرس 14: نماذج العمل وهياكل الإيراد',
            'الوحدة ٤ — ريادة الأعمال. الدرس 14 في كتاب الوزارة، صفحة 44. أهم النقط: نموذج العمل بيبين العميل والقيمة اللي بتوصل له وإزاي بتكسب إيراد وتكاليفك ومخاطرك. وهياكل الإيراد: شراء لمرة واحدة، واشتراك (دفعات منتظمة)، ومجاني ومدفوع (Freemium)، وإعلانات، وعمولة. وتكلفة اكتساب العميل = المبلغ اللي اتصرف ÷ عدد العملاء اللي جبتهم، وهي تقدير مش ضامن.',
            'يومين',
            L('الدرس 14 في كتاب الوزارة — صفحة 44', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=44'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 7)', 'https://edusuez.com/financial-literacy-ep-7/')),
          S('الدرس 15: التكاليف والأرباح وإعادة الاستثمار',
            'الوحدة ٤ — ريادة الأعمال. الدرس 15 في كتاب الوزارة، صفحة 47. أهم النقط: التكاليف ثابتة (بتفضل على حالها مهما تغير حجم الإنتاج في حدود مدى ومدة معينة، زي الإيجار والتأمين) ومتغيرة (بتزيد وتنقص بحسب الإنتاج أو المبيعات، زي الخامات). والمفاضلة بين التكلفة والجودة ورضا العميل مطلوبة. ونقطة التعادل هي مستوى المبيعات اللي الإيراد فيه يساوي التكاليف، وتتحسب: التكاليف الثابتة ÷ (سعر الوحدة − التكلفة المتغيرة للوحدة). ومجمل الربح = المبيعات ناقص تكلفة المبيعات، والربح حاجة والتدفق النقدي حاجة تانية.',
            'يومين',
            L('الدرس 15 في كتاب الوزارة — صفحة 47', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=47'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 8)', 'https://edusuez.com/financial-literacy-ep-8/')),
          S('الدرس 16: توسّع: أنشئ خطة عمل',
            'الوحدة ٤ — ريادة الأعمال. الدرس 16 في كتاب الوزارة، صفحة 50. أهم النقط: ده درس توسّع تطبيقي: خطة عمل بتبدأ من حاجة أو مشكلة حقيقية في حياتك أو مجتمعك، وبعدها القيمة المقترحة، وبحث سوق بسيط (الكتاب بيقترح استبيان على ٥ طلاب في جدول بيانات من غير أسماء ولا معلومات شخصية)، وبعدها نموذج العمل، وجدول بالتكاليف والإيرادات المقدرة. وكل الأرقام في الأمثلة افتراضية.',
            'يومين',
            L('الدرس 16 في كتاب الوزارة — صفحة 50', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=50'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 8)', 'https://edusuez.com/financial-literacy-ep-8/')),
          S('الوحدة ٥: أساسيات الاستثمار وإدارة الثروة (4 دروس)',
            '17) ما الاستثمار؟ (ص53) — 18) ما الأسهم؟ (ص55) — 19) التنويع وتقييم الشركة (ص58) — 20) توسّع: استثمر في شركتك (ص61)',
            'أسبوع',
            L('فهرس كتاب الوزارة — الوحدة ٥', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf')),
          S('الدرس 17: ما الاستثمار؟',
            'الوحدة ٥ — أساسيات الاستثمار وإدارة الثروة. الدرس 17 في كتاب الوزارة، صفحة 53. أهم النقط: الادخار إيداع المال في بنك أو مؤسسة مالية، عوائده في العموم أقل وخطر ضياع أصل المال فيه أضعف. والاستثمار عوائده في العموم أعلى وخطره أعلى. والمضاربة تداول قصير الأجل رجاء أرباح من تقلب الأسعار وخطرها مرتفع. والخطر والعائد مرتبطين، وفي أنواع للمخاطر زي مخاطر السيولة (إنك ما تقدرش تحول الأصل لنقد لما تحب)، وقدرة تحمل المخاطرة بتختلف من شخص لشخص.',
            'يومين',
            L('الدرس 17 في كتاب الوزارة — صفحة 53', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=53'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 9)', 'https://edusuez.com/financial-literacy-ep-9/')),
          S('الدرس 18: ما الأسهم؟',
            'الوحدة ٥ — أساسيات الاستثمار وإدارة الثروة. الدرس 18 في كتاب الوزارة، صفحة 55. أهم النقط: السهم وحدة ملكية في الشركة، وبيقدم للمساهم حقوق: توزيعات أرباح (مش مضمونة)، وحق تصويت في الجمعيات العامة، ومسؤولية محدودة (ما بيتسألش في العموم بأكتر مما استثمره). والعائد الجاري في الأسهم هو توزيعات الأرباح في الغالب. وسعر السهم بيتأثر بالعرض والطلب وأداء الشركة والبيئة الاقتصادية، والرسم البياني لوحده ما يكفيش للحكم على سهم، وأي وعد بعائد مضمون مرتفع من غير خطر علامة إنذار.',
            'يومين',
            L('الدرس 18 في كتاب الوزارة — صفحة 55', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=55'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 9)', 'https://edusuez.com/financial-literacy-ep-9/')),
          S('الدرس 19: التنويع وتقييم الشركة',
            'الوحدة ٥ — أساسيات الاستثمار وإدارة الثروة. الدرس 19 في كتاب الوزارة، صفحة 58. أهم النقط: التنويع تلاتة أنواع: بين أصول مختلفة (أسهم وسندات وصناديق)، وجغرافي بين دول ومناطق، وزمني (تستثمر على دفعات في أوقات متفرقة بدل مبلغ كبير مرة واحدة، زي الاستثمار الدوري بمبلغ ثابت كل شهر). والتنويع بيخفف أثر هبوط استثمار واحد لكنه مش بيلغي الخسارة. وبنقيّم الشركة بمؤشرات زي مكرر الربحية (سعر السهم ÷ ربحية السهم) والعائد على حقوق الملكية، ومفيش مؤشر واحد كفاية لوحده.',
            'يومين',
            L('الدرس 19 في كتاب الوزارة — صفحة 58', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=58'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 10)', 'https://edusuez.com/financial-literacy-ep-10/')),
          S('الدرس 20: توسّع: استثمر في شركتك',
            'الوحدة ٥ — أساسيات الاستثمار وإدارة الثروة. الدرس 20 في كتاب الوزارة، صفحة 61. أهم النقط: ده درس توسّع تطبيقي (لعبة استثمار في الفصل): بتقارن خطط شركات وتشوف هل الحاجات اللي افترضتها واقعية، وهل أسلوب كسب الإيراد محدد، وهل عدد المستثمرين أو السعر مبالغ فيه، وهل للشركة إمكان نمو. واللعبة تمثيل مبسط مش بيحاكي الواقع، وكل الأرقام فيها افتراضية للتمرين.',
            'يومين',
            L('الدرس 20 في كتاب الوزارة — صفحة 61', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=61'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 10)', 'https://edusuez.com/financial-literacy-ep-10/')),
          S('الوحدة ٦: الذكاء الاصطناعي والتمويل ومستقبل الأعمال (درسان)',
            '21) شركات الذكاء الاصطناعي ونماذج عملها (ص64) — 22) أثر الذكاء الاصطناعي والوعي به (ص67)',
            'أسبوع',
            L('فهرس كتاب الوزارة — الوحدة ٦', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf')),
          S('الدرس 21: شركات الذكاء الاصطناعي ونماذج عملها',
            'الوحدة ٦ — الذكاء الاصطناعي والتمويل ومستقبل الأعمال. الدرس 21 في كتاب الوزارة، صفحة 64. أهم النقط: الذكاء الاصطناعي بيتعلم أنماط من البيانات ويستخدمها في قدرات زي التنبؤ (توقع نتائج محتملة)، والتصنيف (فرز المعلومات فئات)، ودعم القرار، والتوليد (إنشاء نص أو صورة). وشركات الذكاء الاصطناعي ليها نماذج عمل مختلفة (اشتراك، استخدام بحسب الاستهلاك، إعلانات، بيع الخدمة لشركات). وأدواته ممكن تهلوس، فلازم نتحقق من المعلومات المهمة، وما ندخلش فيها بيانات بطاقات ولا أرقام سرية ولا رموز تحقق ولا كلمات مرور.',
            'يومين',
            L('الدرس 21 في كتاب الوزارة — صفحة 64', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=64'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 11)', 'https://edusuez.com/financial-literacy-ep-11/')),
          S('الدرس 22: أثر الذكاء الاصطناعي والوعي به',
            'الوحدة ٦ — الذكاء الاصطناعي والتمويل ومستقبل الأعمال. الدرس 22 في كتاب الوزارة، صفحة 67. أهم النقط: الأتمتة معناها إن أنظمة الذكاء الاصطناعي تتولى مهام كانت للإنسان، والمهام الروتينية أسهل في أتمتتها من الإبداعية. وده بيعمل تحول في الوظائف: مهام بتتغير والطلب على بعض الوظائف ممكن يقل، وفي نفس الوقت بتظهر وظائف جديدة، والتعلم مدى الحياة ومزيج المهارات بيساعد. وللوعي بالذكاء الاصطناعي ٣ دعائم: التمييز والحماية وحسن الاستعمال. والقرار الأخير والمسؤولية عن النتائج بيفضلوا للإنسان.',
            'يومين',
            L('الدرس 22 في كتاب الوزارة — صفحة 67', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/EB-Assessments/FinancialLiteracy-Ar-EB-part1.pdf#page=67'),
            L('شرح مكتوب لنفس الدرس (سلسلة الثقافة المالية — الحلقة 11)', 'https://edusuez.com/financial-literacy-ep-11/')),
          S('مصادر مجانية إضافية للمادة (ملخصات ومراجعات وبنك أسئلة)',
            'روابط مجانية منشورة للعموم، كلها اتأكدت إنها بتفتح: منصة MindSoft فيها شرح وتدريبات وبنك أسئلة وامتحان لكل فصل من غير اشتراك، وملخص مكتوب للمادة درس-درس على مدونة مستر علي، ومراجعتين لجريدة المساء (شرح الدرسين الأول والثاني، و٥ أسئلة بالإجابات)، وصفحة ملفات وملازم ونماذج PDF مجانية للترم الأول، ودرس رسمي من موقع وزارة المالية عن البنوك والادخار والاستثمار ووسائل التمويل. دي لينكات لمواقع أصحابها، المحتوى بتاعهم مش بتاعنا، وبنوجهك للمصدر الأصلي.',
            'ساعة',
            L('منصة MindSoft — شرح وتدريبات وبنك أسئلة وامتحان لكل فصل (مجانية)', 'https://mindsoftacademy.com/finance'),
            L('ملخص مكتوب للمادة درس-درس (مدونة مستر علي)', 'https://www.alawayil.com/2026/10/Financial-Literacy.html'),
            L('مراجعة المساء «درس خصوصي» — شرح الدرسين الأول والثاني', 'https://www.gomhuriaonline.com/5045130'),
            L('مراجعة المساء «درس خصوصي» — ٥ أسئلة بالإجابات', 'https://www.gomhuriaonline.com/5054004'),
            L('ملفات وملازم ونماذج PDF مجانية — الثقافة المالية ترم أول (بوابة نتيجة نت)', 'https://edu.natega4dk.net/collections/221'),
            L('درس رسمي من وزارة المالية — البنوك والادخار والاستثمار ووسائل التمويل', 'https://budget.gov.eg/budget/lessons/introduction-to-banks-and-the-importance-of-saving-investment-and-financing-methods/'))
        ]
      }
      ,{
        title: 'الفيزياء',
        note: 'ترتيب الدروس وأرقام الصفحات مقروءة من فهرس كتاب الوزارة (البكالوريا دوت كوم). القوانين المكتوبة قوانين فيزياء عامة، والكتاب هو المرجع النهائي في الرموز والوحدات.',
        steps: [
          S('المادة وشكل الامتحان في سطور',
            'الفيزياء مادة اختيارية في مسار الطب وعلوم الحياة: بتختارها بدل الرياضيات في تانية بكالوريا، وبـ ١٠٠ درجة من إجمالي ٦٠٠. المنهج ٤٥ درس في ٣٢٨ صفحة: الجزء الأول ٢٣ درس في فصلين (الميكانيكا، والحركة الاهتزازية والموجات)، والجزء التاني ٢٢ درس في ٥ فصول. ترقيم الفصول بيبدأ من الأول في كل جزء، فخد بالك من الجزء اللي فاتحه. الامتحان نصه اختيار من متعدد ونصه مقالي، والأسئلة من كتاب الوزارة حصرًا. المادة مسائل وقوانين أكتر من الحفظ.',
            'تعرف عليه',
            L('فهرس المنهج كامل بأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/'),
            L('كتاب الطالب الجزء الأول', 'https://elbakalorya.com/physics-ar-eb-part1/'),
            L('كتاب الطالب الجزء التاني', 'https://elbakalorya.com/physics-ar-eb-part2/')),
          S('الجزء ١ — الفصل ١: الميكانيكا (١٢ درس)',
            'الدروس بأرقام صفحاتها: ١-١ متجهات السرعة والسرعة النسبية (ص٢)، ١-٢ حركة المقذوفات الأفقية (ص٨)، ١-٣ حركة المقذوفات بزاوية (ص١٤)، ١-٤ عزم القوة (ص٢١)، ١-٥ اتزان القوى (ص٢٧)، ١-٦ القدرة والكفاءة (ص٣٣)، ١-٧ كمية التحرك والدفع (ص٤٠)، ١-٨ حفظ كمية الحركة (ص٤٦)، ١-٩ كمية التحرك والطاقة الميكانيكية (ص٥٣)، ١-١٠ الحركة الدائرية المنتظمة والقوة المركزية (ص٥٩)، ١-١١ الحركة الدائرية الأفقية والرأسية (ص٦٥)، ١-١٢ قوانين كبلر والجاذبية الكونية (ص٧٢). قوانين عامة بتتكرر: كمية التحرك = الكتلة × السرعة، والدفع = القوة × الزمن = التغير في كمية التحرك، وعزم القوة = القوة × ذراع العزم، وفي الاتزان مجموع العزوم صفر. اتفاق الكتاب هو المرجع النهائي في الرموز والوحدات.',
            '٣ أسابيع',
            L('فهرس المنهج بأرقام الصفحات', 'https://elbakalorya.com/manhag-physics-tanya-bac/'),
            L('الميكانيكا — فيزياء كاملة (المأذون)', 'https://www.elmaazon.net/%D8%A7%D9%84%D9%85%D8%B1%D8%AD%D9%84%D8%A9/7/'),
            L('وحدات الفيزياء بالدروس (الحامول)', 'https://edu.elhamul.com/unit/physic-bacloria')),
          S('الجزء ١ — الفصل ٢: الحركة الاهتزازية والموجات (١١ درس)',
            'الدروس: ٢-١ الحركة التوافقية البسيطة (ص٨٠)، ٢-٢ البندول الزنبركي (ص٨٦)، ٢-٣ البندول البسيط (ص٩٣)، ٢-٤ الموجات الجيبية (ص٩٩)، ٢-٥ تداخل الموجات والموجات الموقوفة (ص١٠٧)، ٢-٦ انكسار الموجات (ص١١٤)، ٢-٧ تداخل موجات الصوت (ص١٢١)، ٢-٨ تأثير دوبلر (ص١٢٨)، ٢-٩ انكسار الضوء والانعكاس الكلي الداخلي (ص١٣٥)، ٢-١٠ العدسات والصور (ص١٤٢)، ٢-١١ تجربة الشق المزدوج ليونج (ص١٥١). قاعدة عامة: سرعة الموجة = التردد × الطول الموجي، والزمن الدوري = ١ ÷ التردد.',
            '٣ أسابيع',
            L('فهرس المنهج بأرقام الصفحات', 'https://elbakalorya.com/manhag-physics-tanya-bac/'),
            L('وحدات الفيزياء بالدروس (الحامول)', 'https://edu.elhamul.com/unit/physic-bacloria')),
          S('الجزء ٢ — الفصل ١: الغازات والحرارة (٦ دروس)',
            'الدروس: ١-١ قانون بويل–شارل (ص٢)، ١-٢ معادلة الحالة للغاز المثالي — القانون العام للغازات (ص٩)، ١-٣ حركة جزيئات الغاز (ص١٤)، ١-٤ الطاقة الداخلية للغاز (ص٢٢)، ١-٥ تغيرات حالة الغاز والحرارة والشغل (ص٣٠)، ١-٦ السعة الحرارية المولية (ص٣٧). معادلة الغاز المثالي: PV = nRT. في قانون بويل عند ثبوت درجة الحرارة: P١V١ = P٢V٢. درجة الحرارة في كل قوانين الغازات بتتحط بالكلفن.',
            'أسبوعين',
            L('فهرس المنهج بأرقام الصفحات', 'https://elbakalorya.com/manhag-physics-tanya-bac/'),
            L('كتاب الطالب الجزء التاني', 'https://elbakalorya.com/physics-ar-eb-part2/')),
          S('الجزء ٢ — الفصل ٢: الكهرباء الساكنة (٦ دروس)',
            'الدروس: ٢-١ قانون كولوم (ص٤٤)، ٢-٢ المجال الكهربي (ص٥٢)، ٢-٣ الجهد الكهربي (ص٥٩)، ٢-٤ المجال الكهربائي المنتظم وفرق الجهد (ص٦٦)، ٢-٥ حركة الشحنات تحت تأثير قوة كهروستاتيكية (ص٧٢)، ٢-٦ المكثف (ص٧٨). قانون كولوم: القوة بين شحنتين نقطيتين تتناسب طرديًا مع حاصل ضرب الشحنتين وعكسيًا مع مربع المسافة بينهما.',
            'أسبوعين',
            L('فهرس المنهج بأرقام الصفحات', 'https://elbakalorya.com/manhag-physics-tanya-bac/'),
            L('كتاب الطالب الجزء التاني', 'https://elbakalorya.com/physics-ar-eb-part2/')),
          S('الجزء ٢ — الفصل ٣: التيار الكهربي والدوائر (درسان)',
            'الدروس: ٣-١ الأميتر والفولتميتر (ص٨٥)، ٣-٢ قانونا كيرشوف (ص٩٢). قانون كيرشوف الأول: مجموع التيارات الداخلة لأي نقطة تفرع يساوي مجموع الخارجة منها (حفظ الشحنة). التاني: المجموع الجبري لفروق الجهد حوالين أي مسار مغلق في الدائرة يساوي صفر (حفظ الطاقة).',
            'أسبوع',
            L('فهرس المنهج بأرقام الصفحات', 'https://elbakalorya.com/manhag-physics-tanya-bac/'),
            L('كتاب الطالب الجزء التاني', 'https://elbakalorya.com/physics-ar-eb-part2/')),
          S('الجزء ٢ — الفصل ٤: المغناطيسية والحث الكهرومغناطيسي (٥ دروس)',
            'الدروس: ٤-١ المجال المغناطيسي الناتج عن تيار كهربي (ص١٠١)، ٤-٢ القوة المؤثرة على تيار كهربي بواسطة مجال مغناطيسي (ص١٠٨)، ٤-٣ حركة الجسيمات المشحونة في مجال مغناطيسي (ص١١٥)، ٤-٤ الحث الكهرومغناطيسي (ص١٢٢)، ٤-٥ الحث الذاتي (ص١٢٩). قاعدة فاراداي: القوة الدافعة الكهربية المستحثة بتتناسب مع معدل تغير الفيض المغناطيسي.',
            'أسبوعين',
            L('فهرس المنهج بأرقام الصفحات', 'https://elbakalorya.com/manhag-physics-tanya-bac/'),
            L('كتاب الطالب الجزء التاني', 'https://elbakalorya.com/physics-ar-eb-part2/')),
          S('الجزء ٢ — الفصل ٥: الطبيعة الكمية للضوء والمادة (٣ دروس)',
            'الدروس: ٥-١ الطبيعة الجسيمية للضوء (ص١٣٧)، ٥-٢ الأشعة السينية (ص١٤٤)، ٥-٣ موجات المادة (ص١٥١). طاقة الفوتون = ثابت بلانك × التردد (E = hf). طول موجة دي برولي للجسيم = ثابت بلانك ÷ كمية التحرك (λ = h/p).',
            'أسبوع',
            L('فهرس المنهج بأرقام الصفحات', 'https://elbakalorya.com/manhag-physics-tanya-bac/'),
            L('كتاب الطالب الجزء التاني', 'https://elbakalorya.com/physics-ar-eb-part2/'),
            L('مصطلحات الفيزياء — ٦٩ مصطلح عربي وإنجليزي', 'https://elbakalorya.com/mostalahat-physics/')),
          S('ج١ — الدرس 1-1: متجهات السرعة والسرعة النسبية',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 2. الفيديو المتأكد منه للدرس: قناة Mohamed Hemdan (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-2: حركة المقذوفات الأفقية',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 8. الفيديو المتأكد منه للدرس: قناة م/زكريا يحيي (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-3: حركة المقذوفات بزاوية',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 14. الفيديو المتأكد منه للدرس: قناة عادل بسيوني - Adel Basyouny  (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-4: عزم القوة',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 21. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-5: اتزان القوى',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 27. الفيديو المتأكد منه للدرس: قناة متبقاش جهاز (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-6: القدرة والكفاءة',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 33. الفيديو المتأكد منه مراجعة بتغطي الدرس مع اللي قبله: قناة المهندس في الفيزياء  (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-7: كمية التحرك والدفع',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 40. الفيديو المتأكد منه للدرس: قناة ساينس زون 📚في الكيمياء والعلوم  (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-8: حفظ كمية الحركة',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 46. الفيديو المتأكد منه للدرس: قناة فيزياغورس - Fezyaghors (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-9: كمية التحرك والطاقة الميكانيكية',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 53. الفيديو المتأكد منه للدرس: قناة تبسيط/ وائل عبد المولى (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-10: الحركة الدائرية المنتظمة والقوة المركزية',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 59. الفيديو المتأكد منه للدرس: قناة Mr Saad Eldin Tarek (الشارح) (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-11: الحركة الدائرية: الأفقية والرأسية',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 65. الفيديو المتأكد منه للدرس: قناة Ahmed Bastawy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 1-12: قوانين كبلر والجاذبية الكونية',
            'الفصل الأول — الميكانيكا، في كتاب الوزارة الجزء الأول صفحة 72. الفيديو المتأكد منه للدرس: قناة Poula Sameih Academy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-1: الحركة التوافقية البسيطة',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 80. الفيديو المتأكد منه للدرس: قناة علي مصطفى - Eng Ali Mostafa (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-2: البندول الزنبركي',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 86. الفيديو المتأكد منه للدرس: قناة  مستر احمد صقر | Mr Ahmed Sakr (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-3: البندول البسيط',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 93. الفيديو المتأكد منه للدرس: قناة تبسيط/ وائل عبد المولى (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-4: الموجات الجيبية',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 99. الفيديو المتأكد منه للدرس: قناة Mr Omar shabaan الاستاذ عمر شعبان  (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-5: تداخل الموجات والموجات الموقوفة',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 107. الفيديو المتأكد منه للدرس: قناة القمة فى الفيزياء (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-6: انكسار الموجات',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 114. الفيديو المتأكد منه للدرس: قناة DR Albert (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-7: تداخل موجات الصوت',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 121. الفيديو المتأكد منه للدرس: قناة القمة فى الفيزياء (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-8: تأثير دوبلر',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 128. الفيديو المتأكد منه للدرس: قناة عادل بسيوني - Adel Basyouny  (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-9: انكسار الضوء والانعكاس الكلي الداخلي',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 135. الفيديو المتأكد منه للدرس: قناة Ahmed Bastawy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-10: العدسات والصور',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 142. الفيديو المتأكد منه للدرس: قناة Ahmed Bastawy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج١ — الدرس 2-11: تجربة الشق المزدوج ليونج',
            'الفصل الثاني — الحركة الاهتزازية والموجات، في كتاب الوزارة الجزء الأول صفحة 151. الفيديو المتأكد منه للدرس: قناة Ahmed Bastawy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 1-1: قانون بويل–شارل',
            'الفصل الأول — الغازات والحرارة، في كتاب الوزارة الجزء التاني صفحة 2. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 1-2: معادلة الحالة للغاز المثالي (القانون العام للغازات)',
            'الفصل الأول — الغازات والحرارة، في كتاب الوزارة الجزء التاني صفحة 9. الفيديو المتأكد منه مختصر جدًا (٣ دقايق تقريبًا): قناة NeXtec Academy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 1-3: حركة جزيئات الغاز',
            'الفصل الأول — الغازات والحرارة، في كتاب الوزارة الجزء التاني صفحة 14. الفيديو المتأكد منه مختصر جدًا (٣ دقايق تقريبًا): قناة NeXtec Academy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 1-4: الطاقة الداخلية للغاز',
            'الفصل الأول — الغازات والحرارة، في كتاب الوزارة الجزء التاني صفحة 22. الفيديو المتأكد منه مختصر جدًا (٣ دقايق تقريبًا): قناة NeXtec Academy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 1-5: تغيرات حالة الغاز والحرارة والشغل',
            'الفصل الأول — الغازات والحرارة، في كتاب الوزارة الجزء التاني صفحة 30. الفيديو المتأكد منه مختصر جدًا (٣ دقايق تقريبًا): قناة قفلها - qaffelha (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 1-6: السعة الحرارية المولية',
            'الفصل الأول — الغازات والحرارة، في كتاب الوزارة الجزء التاني صفحة 37. الفيديو المتأكد منه مختصر جدًا (٣ دقايق تقريبًا): قناة قفلها - qaffelha (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 2-1: قانون كولوم',
            'الفصل الثاني — الكهرباء الساكنة، في كتاب الوزارة الجزء التاني صفحة 44. الفيديو المتأكد منه مختصر جدًا (٣ دقايق تقريبًا): قناة NeXtec Academy (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 2-2: المجال الكهربي',
            'الفصل الثاني — الكهرباء الساكنة، في كتاب الوزارة الجزء التاني صفحة 52. الفيديو المتأكد منه مختصر جدًا (٣ دقايق تقريبًا): قناة قفلها - qaffelha (مدرس تاني مش في قايمة عمرو).',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 2-3: الجهد الكهربي',
            'الفصل الثاني — الكهرباء الساكنة، في كتاب الوزارة الجزء التاني صفحة 59. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 2-4: المجال الكهربائي المنتظم وفرق الجهد',
            'الفصل الثاني — الكهرباء الساكنة، في كتاب الوزارة الجزء التاني صفحة 66. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 2-5: حركة الشحنات تحت تأثير قوة كهروستاتيكية',
            'الفصل الثاني — الكهرباء الساكنة، في كتاب الوزارة الجزء التاني صفحة 72. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 2-6: المكثف',
            'الفصل الثاني — الكهرباء الساكنة، في كتاب الوزارة الجزء التاني صفحة 78. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 3-1: الأميتر والفولتميتر',
            'الفصل الثالث — التيار الكهربي والدوائر، في كتاب الوزارة الجزء التاني صفحة 85. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 3-2: قانونا كيرشوف',
            'الفصل الثالث — التيار الكهربي والدوائر، في كتاب الوزارة الجزء التاني صفحة 92. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 4-1: المجال المغناطيسي الناتج عن تيار كهربي',
            'الفصل الرابع — المغناطيسية والحث الكهرومغناطيسي، في كتاب الوزارة الجزء التاني صفحة 101. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 4-2: القوة المؤثرة على تيار كهربي بواسطة مجال مغناطيسي',
            'الفصل الرابع — المغناطيسية والحث الكهرومغناطيسي، في كتاب الوزارة الجزء التاني صفحة 108. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 4-3: حركة الجسيمات المشحونة في مجال مغناطيسي',
            'الفصل الرابع — المغناطيسية والحث الكهرومغناطيسي، في كتاب الوزارة الجزء التاني صفحة 115. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 4-4: الحث الكهرومغناطيسي',
            'الفصل الرابع — المغناطيسية والحث الكهرومغناطيسي، في كتاب الوزارة الجزء التاني صفحة 122. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 4-5: الحث الذاتي',
            'الفصل الرابع — المغناطيسية والحث الكهرومغناطيسي، في كتاب الوزارة الجزء التاني صفحة 129. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 5-1: الطبيعة الجسيمية للضوء',
            'الفصل الخامس — الطبيعة الكمية للضوء والمادة، في كتاب الوزارة الجزء التاني صفحة 137. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 5-2: الأشعة السينية',
            'الفصل الخامس — الطبيعة الكمية للضوء والمادة، في كتاب الوزارة الجزء التاني صفحة 144. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/')),
          S('ج٢ — الدرس 5-3: موجات المادة',
            'الفصل الخامس — الطبيعة الكمية للضوء والمادة، في كتاب الوزارة الجزء التاني صفحة 151. مفيش فيديو متأكد منه للدرس ده لسه.',
            '٣ أيام',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-physics-tanya-bac/'))
        ]
      },
      {
        title: 'الكيمياء',
        note: 'ترتيب الدروس وأرقام الصفحات مقروءة من فهرس كتاب الوزارة (البكالوريا دوت كوم). مادة اختيارية بدل البرمجة في مسار الهندسة وعلوم الحاسب. الكتاب هو المرجع النهائي.',
        steps: [
          S('المادة وشكل الامتحان في سطور',
            'الكيمياء مادة اختيارية في مسار الهندسة وعلوم الحاسب: بتختارها بدل البرمجة والذكاء الاصطناعي، وبـ ١٠٠ درجة من إجمالي ٦٠٠. المنهج ٥٢ درس في ٤ فصول و٢٩٤ صفحة (١٤٦ + ١٤٨) على جزءين: ٢٦ درس في كل جزء. الجزء الأول فصل حالات المادة وفصل التغير والاتزان، والجزء التاني فصل المواد غير العضوية وفصل المركبات العضوية. ترقيم الدروس بيبدأ من جديد في كل جزء وفي الصفحات كمان. الامتحان نصه اختيار من متعدد ونصه مقالي، والأسئلة من كتاب الوزارة حصرًا.',
            'تعرف عليه',
            L('فهرس المنهج بالدروس وأرقام الصفحات (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-kimya-tanya-bac/'),
            L('كتاب الطالب الجزء الأول', 'https://elbakalorya.com/chemistry-ar-eb-part1/'),
            L('كتاب الطالب الجزء التاني', 'https://elbakalorya.com/chemistry-ar-eb-part2/'),
            L('قاموس مصطلحات الكيمياء (٣٠٩ مصطلح)', 'https://elbakalorya.com/mostalahat-kimya/')),
          S('الجزء الأول — الفصل الأول: حالات المادة (13 درس)',
            'الدروس بأرقام صفحاتها في الجزء الأول: 1-1 تغيرات الحالة (ص1)، 1-2 اتزان السائل والبخار وضغط البخار (ص7)، 1-3 مخطط الطور (ص13)، 1-4 قوانين الغازات (ص17)، 1-5 معادلة الغاز المثالي (ص22)، 1-6 الضغط الكلي والضغط الجزئي (ص26)، 1-7 الغاز المثالي والغاز الحقيقي (ص31)، 1-8 خصائص المحاليل (ص37)، 1-9 ارتفاع درجة الغليان وانخفاض درجة التجمد (ص43)، 1-10 الضغط الأسموزي (ص50)، 1-11 الغرويات (محاليل الغرويات) (ص54)، 1-12 بنية البلورات الفلزية (ص58)، 1-13 بنية البلورات الأيونية (ص63). ركّز على فهم الدرس ومسائله، والكتاب المدرسي هو المرجع الوحيد للأسئلة. أرقام الدروس والصفحات مأخوذة من فهرس الكتاب.',
            '٣ أسابيع',
            L('فهرس المنهج بالدروس وأرقام الصفحات', 'https://elbakalorya.com/manhag-kimya-tanya-bac/'),
            L('كتاب الطالب الجزء الأول', 'https://elbakalorya.com/chemistry-ar-eb-part1/')),
          S('الجزء الأول — الفصل الثاني: التغيُّر والاتزان في المادة (13 درس)',
            'الدروس بأرقام صفحاتها في الجزء الأول: 2-1 التفاعلات الكيميائية وتغيرات الإنثالبي (ص68)، 2-2 قانون هس (ص75)، 2-3 الخلية الكهروكيميائية (١) (خلية دانيال) (ص79)، 2-4 الخلية الكهروكيميائية (٢) (خلايا متنوعة) (ص84)، 2-5 التفاعلات عند الأقطاب الكهربائية (١) (ص89)، 2-6 التحليل الكهربائي (٢) (كمية الكهرباء، خليتان تحليليتان) (ص94)، 2-7 سرعة التفاعل (ص100)، 2-8 العوامل المؤثرة في سرعة التفاعل (ص105)، 2-9 الاتزان الكيميائي (ص111)، 2-10 مبدأ لوشاتيليه (ص116)، 2-11 الاتزان الأيوني (ص121)، 2-12 الأملاح والمحاليل المائية (ص127)، 2-13 حاصل الإذابة (ص133). ركّز على فهم الدرس ومسائله، والكتاب المدرسي هو المرجع الوحيد للأسئلة. أرقام الدروس والصفحات مأخوذة من فهرس الكتاب.',
            '٣ أسابيع',
            L('فهرس المنهج بالدروس وأرقام الصفحات', 'https://elbakalorya.com/manhag-kimya-tanya-bac/'),
            L('كتاب الطالب الجزء الأول', 'https://elbakalorya.com/chemistry-ar-eb-part1/')),
          S('الجزء الثاني — الفصل الثالث: المواد غير العضوية (11 درس)',
            'الدروس بأرقام صفحاتها في الجزء الثاني: 3-1 الهيدروجين والغازات النبيلة (ص1)، 3-2 الهالوجينات ومركباتها (ص6)، 3-3 الأكسجين والكبريت ومركباتهما (ص11)، 3-4 النيتروجين والفوسفور ومركباتهما (ص17)، 3-5 الكربون والسيليكون ومركباتهما (ص22)، 3-6 الفلزات القلوية ومركباتها (ص27)، 3-7 العناصر الأرضية القلوية ومركباتها (ص33)، 3-8 الفلزات الممثلة بخلاف المجموعتين ١ و ٢ (ص39)، 3-9 العناصر الانتقالية ومركباتها (١) (الحديد، النحاس، الفضة) (ص45)، 3-10 العناصر الانتقالية ومركباتها (٢) (الذهب، الكروم، المنجنيز) (ص51)، 3-11 تفاعلات الترسيب وفصل أيونات الفلزات (ص56). ركّز على فهم الدرس ومسائله، والكتاب المدرسي هو المرجع الوحيد للأسئلة. أرقام الدروس والصفحات مأخوذة من فهرس الكتاب.',
            '٣ أسابيع',
            L('فهرس المنهج بالدروس وأرقام الصفحات', 'https://elbakalorya.com/manhag-kimya-tanya-bac/'),
            L('كتاب الطالب الجزء الثاني', 'https://elbakalorya.com/chemistry-ar-eb-part2/')),
          S('الجزء الثاني — الفصل الرابع: المركبات العضوية (15 درس)',
            'الدروس بأرقام صفحاتها في الجزء الثاني: 4-1 الروابط التساهمية (ص64)، 4-2 خصائص وتراكيب المركبات العضوية (ص68)، 4-3 تحديد الصيغ البنائية للمركبات العضوية (ص74)، 4-4 الهيدروكربونات المشبعة (ص80)، 4-5 الهيدروكربونات غير المشبعة (١) (الألكينات) (ص85)، 4-6 الهيدروكربونات غير المشبعة (٢) (الألكاينات) (ص91)، 4-7 الكحولات والإيثرات (ص96)، 4-8 الألدهيدات والكيتونات (ص102)، 4-9 الأحماض الكربوكسيلية (ص108)، 4-10 الإسترات (ص113)، 4-11 الدهون والزيوت / الصابون (ص118)، 4-12 الهيدروكربونات الأروماتية (ص123)، 4-13 الفينولات والأحماض الكربوكسيلية الأروماتية (ص127)، 4-14 الأمينات الأروماتية ومركبات الآزو (ص132)، 4-15 فصل المركبات الأروماتية (ص137). ركّز على فهم الدرس ومسائله، والكتاب المدرسي هو المرجع الوحيد للأسئلة. أرقام الدروس والصفحات مأخوذة من فهرس الكتاب.',
            '٣ أسابيع',
            L('فهرس المنهج بالدروس وأرقام الصفحات', 'https://elbakalorya.com/manhag-kimya-tanya-bac/'),
            L('كتاب الطالب الجزء الثاني', 'https://elbakalorya.com/chemistry-ar-eb-part2/'))
        ]
      },
      {
        title: 'الرياضيات — ٨ فصول (١٧٧ بند)',
        note: 'الرياضيات مادة اختيارية في مسار الطب وعلوم الحياة — الطالب بيختار بينها وبين الفيزياء، وبيدخل المجموع بـ١٠٠ درجة من ٦٠٠. المنهج ١٧٧ بند في ٨ فصول (٨٨ بند في الجزء الأول و٨٩ في التاني)، ٤١٤ صفحة. البنود قصيرة (صفحتين في المتوسط)، فالفصول هنا مجمّعة على مستوى الفصل زي ما اتفقنا. نقطتين مهمين: أرقام الصفحات مش منشورة لأن استخراجها من الكتاب غير موثوق (والترقيم الرسمي هو ترقيم البنود زي 1-1 و2-5)، والجزء التاني بالعربي لسه مش مرفوع على المكتبة الإلكترونية — الفصول ٥–٨ متاحة بالإنجليزي بس دلوقتي.',
        steps: [
          S('الفصل 1: البراهين الجبرية (16 بند)',
            'الفصل 1 «البراهين الجبرية» — 16 بند، في كتاب الوزارة الجزء الأول. العنوان بالإنجليزي: Algebraic Proofs. الفيديو المتأكد منه للفصل: قناة أ/إسلام الصعيدي (مدرس تاني مش في قايمة عمرو).',
            'أسبوعين',
            L('فهرس المنهج كامل بالبنود (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-riyadiyat-tanya-bac/')),
          S('الفصل 2: المتتابعات (26 بند)',
            'الفصل 2 «المتتابعات» — 26 بند، في كتاب الوزارة الجزء الأول. العنوان بالإنجليزي: Sequences. الفيديو المتأكد منه للفصل: قناة Hossam Mirah Math (مدرس تاني مش في قايمة عمرو).',
            'أسبوعين',
            L('فهرس المنهج كامل بالبنود (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-riyadiyat-tanya-bac/')),
          S('الفصل 3: الأعداد المركّبة والمعادلات (20 بند)',
            'الفصل 3 «الأعداد المركّبة والمعادلات» — 20 بند، في كتاب الوزارة الجزء الأول. العنوان بالإنجليزي: Complex Numbers and Equations. الفيديو المتأكد منه للفصل: قناة Hossam Mirah Math (مدرس تاني مش في قايمة عمرو).',
            'أسبوعين',
            L('فهرس المنهج كامل بالبنود (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-riyadiyat-tanya-bac/')),
          S('الفصل 4: الهندسة والمعادلات (26 بند)',
            'الفصل 4 «الهندسة والمعادلات» — 26 بند، في كتاب الوزارة الجزء الأول. العنوان بالإنجليزي: Geometry and Equations. الفيديو المتأكد منه للفصل: قناة ركن الرياضيات Mohamed Azab (مدرس تاني مش في قايمة عمرو).',
            'أسبوعين',
            L('فهرس المنهج كامل بالبنود (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-riyadiyat-tanya-bac/')),
          S('الفصل 5: الدوال المثلثية (25 بند)',
            'الفصل 5 «الدوال المثلثية» — 25 بند، في كتاب الوزارة الجزء التاني. العنوان بالإنجليزي: Trigonometric Functions. مفيش فيديو متأكد منه للفصل ده لسه (المدرسين لسه بيكمّلوا فصول ١–٤).',
            'أسبوعين',
            L('فهرس المنهج كامل بالبنود (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-riyadiyat-tanya-bac/')),
          S('الفصل 6: الأسس واللوغاريتمات (22 بند)',
            'الفصل 6 «الأسس واللوغاريتمات» — 22 بند، في كتاب الوزارة الجزء التاني. العنوان بالإنجليزي: Exponents and Logarithms. مفيش فيديو متأكد منه للفصل ده لسه (المدرسين لسه بيكمّلوا فصول ١–٤).',
            'أسبوعين',
            L('فهرس المنهج كامل بالبنود (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-riyadiyat-tanya-bac/')),
          S('الفصل 7: التفاضل والتكامل (30 بند)',
            'الفصل 7 «التفاضل والتكامل» — 30 بند، في كتاب الوزارة الجزء التاني. العنوان بالإنجليزي: Differentiation and Integration. مفيش فيديو متأكد منه للفصل ده لسه (المدرسين لسه بيكمّلوا فصول ١–٤).',
            'أسبوعين',
            L('فهرس المنهج كامل بالبنود (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-riyadiyat-tanya-bac/')),
          S('الفصل 8: الاستدلال الإحصائي (12 بند)',
            'الفصل 8 «الاستدلال الإحصائي» — 12 بند، في كتاب الوزارة الجزء التاني. العنوان بالإنجليزي: Statistical Inference. مفيش فيديو متأكد منه للفصل ده لسه (المدرسين لسه بيكمّلوا فصول ١–٤).',
            'أسبوعين',
            L('فهرس المنهج كامل بالبنود (البكالوريا دوت كوم)', 'https://elbakalorya.com/manhag-riyadiyat-tanya-bac/'))
        ]
      },
      {
        title: 'الجيولوجيا — مجال عام (مش مقرر بكالوريا)',
        note: 'المرحلة دي معرفة عامة عن الأرض، مش مادة في امتحان البكالوريا. المصادر كلها جامعية مفتوحة أو هيئات رسمية (LibreTexts وUSGS).',
        steps: [
          S('الأرض من جوه',
            'الأرض متقسمة لطبقات: القشرة اللي احنا واقفين عليها، والوشاح تحتها وهو صخور بتبطأ تتحرك على مدى ملايين السنين، وبعده اللب الخارجي سائل واللب الداخلي صلب. اللي عرّفنا الشكل ده مش حفر، لكن سلوك موجات الزلازل: الموجات بتتغير سرعتها واتجاهها لما تعدي من مادة لمادة، ومن التغيرات دي بنستنتج إن اللب الخارجي سائل.',
            'أسبوع',
            L('LibreTexts: Geosciences (كتاب مفتوح)', 'https://geo.libretexts.org'),
            L('USGS: Educational Resources', 'https://www.usgs.gov/educational-resources')),
          S('الصفائح التكتونية',
            'قشرة الأرض مكسّرة لصفائح بتتحرك ببطء (سنتيمترات في السنة). عند الحدود بينها بيحصل اللي بنشوفه: لو بيتباعدوا بيطلع مادة من جوه الأرض وتتكوّن قشرة جديدة، ولو بيتقاربوا واحدة بتغرق تحت التانية وبتطلع جبال وبراكين، ولو بيزحلقوا جانب بعض بيحصل زلازل. الفكرة دي هي اللي بتفسر توزيع الزلازل والبراكين على الخريطة.',
            'أسبوع',
            L('LibreTexts: Geosciences', 'https://geo.libretexts.org'),
            L('USGS: Earthquake Hazards Program', 'https://www.usgs.gov/programs/earthquake-hazards')),
          S('الزلازل: القوة والشدة',
            'الزلزال ليه مركز (نقطة الأصل جوه الأرض) ومركز سطحي فوقه. القوة بتتقاس بمقياس العزم وهو رقم واحد للزلزال، أما الشدة فهي تأثير الزلزال على مكان معين، وبتختلف من مكان لمكان حسب المسافة ونوع الأرض والمباني. عشان كده زلزال واحد بيبقى ليه شدة مختلفة في كل مدينة.',
            '٣ أيام',
            L('USGS: Earthquake Hazards Program', 'https://www.usgs.gov/programs/earthquake-hazards')),
          S('الصخور الثلاثة ودورة الصخور',
            'كل صخور الأرض بتدخل في ثلاث فئات: نارية (من مادة منصهرة بردت)، رسوبية (من فتات وترسبات اترصّت واتلحّمت)، ومتحولة (صخور قديمة اتغيرت بحرارة وضغط). ودورة الصخور هي إن الفئة بتتحول لفئة على مدى طويل: الرسوبي بيتحول، والمتحول بينصهر ويرجع ناري.',
            '٤ أيام',
            L('LibreTexts: Geosciences', 'https://geo.libretexts.org')),
          S('التعرية والترسيب',
            'التعرية هي نقل فتات الصخور بالمياه والرياح والجليد، والترسيب هو تركه في مكان تاني. الأنهار بتعمل وديان وترسب دلتا عند المصب، والرياح بتعمل كثبان، والجليد بيرسم ركام. ده اللي بيفسر شكل الأرض اللي بنشوفه والتربة اللي بنزرع فيها.',
            '٤ أيام',
            L('LibreTexts: Geosciences', 'https://geo.libretexts.org'),
            L('USGS: Educational Resources', 'https://www.usgs.gov/educational-resources')),
          S('مشروع: خريطة صغيرة لبيئة قريبة منك',
            'اختار مكان قريب (تل، شاطئ، مجرى مياه، أو حتى مبنى قديم) واكتب صفحة: إيه نوع الصخور اللي تشوفها أو ترجّحها، إيه علامات التعرية، وهل فيه أثر لنشاط بشري. الهدف إنك تربط اللي قريته بأرض حقيقية قدامك.',
            'يومين')
        ]
      },
      {
        title: 'الفلك — مجال عام (مش مقرر بكالوريا)',
        note: 'معرفة عامة عن الكون، مش مادة في امتحان البكالوريا. المصادر: كتاب Astronomy المفتوح من OpenStax وصفحات NASA.',
        steps: [
          S('السماء اللي بتتحرك',
            'النجوم بتتحرك في السماء في الليل، والشمس بتتحرك في النهار. السبب مش إنها بتلف حوالينا في يوم، لكن دوران الأرض حول محورها. ومحور الأرض مايل، والميل ده هو سبب الفصول: النص الشمالي بياخد شمس أكتر في الصيف والعكس في الشتاء.',
            '٣ أيام',
            L('OpenStax: Astronomy 2e (كتاب مفتوح)', 'https://openstax.org/details/books/astronomy-2e'),
            L('NASA Science: Universe', 'https://science.nasa.gov/universe/')),
          S('المجموعة الشمسية',
            'الشمس نجم في المركز، وحواليها كواكب بتقسم لنوعين: صخرية قريبة (عطارد، الزهرة، الأرض، المريخ) وعملاقة غازية وجليدية بعيدة (المشتري، زحل، أورانوس، نبتون). فيه كمان أحزمة كويكبات ومذنبات. النظام كله متولد من سحابة غاز وغبار اترصّت واتجمعت بالجذب.',
            '٤ أيام',
            L('NASA: Solar System Exploration', 'https://science.nasa.gov/solar-system/'),
            L('OpenStax: Astronomy 2e', 'https://openstax.org/details/books/astronomy-2e')),
          S('القمر والمد والجزر والكسوف',
            'القمر بيلف حوالين الأرض، ووشه اللي بيبان لينا بيتغير على مدار الشهر (أطوار القمر) لأن الإضاءة بتيجي من الشمس. جذب القمر هو السبب الأساسي للمد والجزر. والكسوف والخسوف بيحصلوا لما الشمس والأرض والقمر يبقوا على خط واحد، وده مش بيحصل كل شهر لأن مستوى دوران القمر مايل شوية عن مستوى دوران الأرض.',
            '٣ أيام',
            L('NASA: Solar System Exploration', 'https://science.nasa.gov/solar-system/')),
          S('النجوم: من الميلاد للموت',
            'النجم سحابة غاز اتجمعت وحرارتها زادت لحد ما بدأ فيها اندماج نووي، وده اللي بيخليه يلمع. لونه بيدل على حرارته. وبعد ما يخلص وقوده بيمر بمراحل موت مختلفة حسب كتلته: نجوم شبه الشمس بتتحول لقزم أبيض، والنجوم الضخمة بتعمل انفجار وبتسيب نجم نيوتروني أو ثقب أسود.',
            'أسبوع',
            L('NASA Science: Universe', 'https://science.nasa.gov/universe/'),
            L('OpenStax: Astronomy 2e', 'https://openstax.org/details/books/astronomy-2e')),
          S('المجرات والكون',
            'الشمس واحدة من مئات المليارات من النجوم في مجرة درب التبانة، وفيه مليارات المجرات غيرها. المجرات بتبعد عن بعضها، والانزياح الأحمر في ضوء المجرات البعيدة هو الدليل الأساسي على التوسع، وهو أساس فكرة إن الكون كان أكثف وأسخن في الماضي.',
            'أسبوع',
            L('NASA Science: Universe', 'https://science.nasa.gov/universe/'),
            L('OpenStax: Astronomy 2e', 'https://openstax.org/details/books/astronomy-2e')),
          S('مشروع: خريطة سماء',
            'في ليلة صافية، ارسم اللي تشوفه: القمر في أنهي طور، وألمع ٥ نجوم أو كواكب، واتجاههم. كررها بعد أسبوع وقارن. هتلاحظ بنفسك حركة السماء وتغير طور القمر من غير ما حد يقولك.',
            'يومين')
        ]
      }
    ]
  };

  /* --- مسارات الهندسة: كل تخصص مسار كامل (مصادر MIT OCW وOpenStax والجمعيات المهنية) --- */
  const engCivil = pro('eng-civil', 'الهندسة المدنية', 'Civil Engineering', 'compass',
    'مسار كامل: ستاتيكا وميكانيكا مواد، خرسانة وتحليل إنشائي، جيوتقنية، وتنفيذ — بمصادر MIT المفتوحة.',
    ['ستاتيكا وميكانيكا المواد', 'خرسانة وتحليل إنشائي', 'جيوتقنية وأساسات', 'تنفيذ وإدارة مشروع']);
  engCivil.soon = false;
  engCivil.level = 'مسار كامل — من الأساس للمشروع';
  engCivil.duration = '٤ مراحل · ١١ خطوة';
  engCivil.phases = [
    {
      title: 'الأساس: ستاتيكا وميكانيكا المواد',
      note: 'قبل أي تصميم: تفهم إزاي القوى بتنتقل في الجسم، وإزاي المادة بتتحمل وتتشكل. المصادر مساقات MIT المفتوحة.',
      steps: [
        S('الستاتيكا: توازن الأجسام',
          'الستاتيكا هي إن الجسم ساكن: مجموع القوى صفر ومجموع العزوم صفر. منها بتطلع ردود الأفعال في الكمرات والجمالونات، وهي أول خطوة في أي تحليل إنشائي.',
          '٣ أسابيع',
          L('MIT OCW: Solid Mechanics (1.050)', 'https://ocw.mit.edu/courses/1-050-solid-mechanics-fall-2004/'),
          L('ASCE — الجمعية الأمريكية للمهندسين المدنيين', 'https://www.asce.org')),
        S('ميكانيكا المواد: إجهاد وانفعال',
          'الإجهاد هو القوة على المساحة، والانفعال هو التغير النسبي في الطول، والعلاقة بينهم هي خصائص المادة (معامل يونج). منها بتعرف المقطع هيتحمل ولا هينهار.',
          '٣ أسابيع',
          L('MIT OCW: Solid Mechanics (1.050)', 'https://ocw.mit.edu/courses/1-050-solid-mechanics-fall-2004/')),
        S('رياضيات المهندس المدني',
          'تفاضل وتكامل ومعادلات تفاضلية — لأن توزيع الأحمال والانحناءات بيتوصف بمعادلات. من غيرها التحليل بيبقى حفظ.',
          'شهر',
          L('OpenStax: Calculus Volume 1', 'https://openstax.org/details/books/calculus-volume-1'))
      ]
    },
    {
      title: 'التصميم: خرسانة وتحليل إنشائي',
      note: 'الجزء اللي بيتحول فيه الحساب لتصميم فعلي بمقاطع وحديد وكود.',
      steps: [
        S('التحليل الإنشائي',
          'إزاي تطلع القوى الداخلية (عزم وقص وضغط) في كمرة أو إطار أو جمالون. ده اللي بيحدد كل مقطع في المبنى.',
          'شهر',
          L('MIT OCW: Solid Mechanics', 'https://ocw.mit.edu/courses/1-050-solid-mechanics-fall-2004/'),
          L('MIT OCW: Unified Engineering — Materials and Structures', 'https://ocw.mit.edu/courses/16-001-unified-engineering-materials-and-structures-fall-2021/')),
        S('الخرسانة المسلحة',
          'الخرسانة قوية في الضغط وضعيفة في الشد، والحديد بيعوّض الضعف ده. اتعلم التصميم بالكود: المقاطع، حديد التسليح، والتفاصيل.',
          'شهر',
          L('MIT OCW: Mechanics and Design of Concrete Structures', 'https://ocw.mit.edu/courses/1-054-mechanics-and-design-of-concrete-structures-spring-2004/')),
        S('المنشآت المعدنية',
          'الحديد بيتحمل شد وضغط، لكن بيعمل مشاكل زي الانبعاج (Buckling) والالتواء. الفرق بين تصميم خرسانة وتصميم حديد هو الفرق في أنماط الانهيار.',
          '٣ أسابيع',
          L('MIT OCW: Unified Engineering — Materials and Structures', 'https://ocw.mit.edu/courses/16-001-unified-engineering-materials-and-structures-fall-2021/'))
      ]
    },
    {
      title: 'الأرض: جيوتقنية وأساسات',
      note: 'المبنى بيقف على تربة. لو التربة مش مفهومة، التصميم كله نظري.',
      steps: [
        S('ميكانيكا التربة',
          'التربة مادة ثلاثية (حبيبات + مية + هواء). اتعلم نفاذية التربة، الضغط الفعّال، والهبوط — دي اللي بتحدد نوع الأساس.',
          'شهر',
          L('MIT OCW: Advanced Soil Mechanics', 'https://ocw.mit.edu/courses/1-361-advanced-soil-mechanics-fall-2004/')),
        S('الأساسات والجيوتقنية المتقدمة',
          'أساسات سطحية وعميقة (خوازيق)، جدران ساندة، واستقرار الميول. اربطها بتقرير التربة (الجسات) قبل أي رقم.',
          'شهر',
          L('MIT OCW: Advanced Geotechnical Engineering', 'https://ocw.mit.edu/courses/1-364-advanced-geotechnical-engineering-fall-2003/'),
          L('USGS — Educational Resources', 'https://www.usgs.gov/educational-resources'))
      ]
    },
    {
      title: 'التنفيذ والمشروع',
      note: 'الفرق بين مهندس مدني شاطر ومهندس ورق: إنه يعرف الموقع.',
      steps: [
        S('قراءة المخططات والكميات',
          'المخطط التنفيذي فيه: المساقط، القطاعات، تفاصيل الحديد، والجداول. اتعلم تطلع منه كمية (حصر) — ده أهم مهارة عملية في أول شغل.',
          '٣ أسابيع',
          L('ASCE — موارد مهنية', 'https://www.asce.org')),
        S('إدارة التنفيذ والسلامة',
          'الجدول الزمني، تتابع الأنشطة، والسلامة في الموقع. الحوادث بتحصل من تفاصيل صغيرة، فالسلامة جزء من التصميم مش حاجة زيادة.',
          'شهر',
          L('ASCE — السلامة والأخلاقيات', 'https://www.asce.org')),
        S('مشروع: تصميم منشأ صغير',
          'اختار منشأ بسيط (سلم، سقف غرفة، كوبري مشاة) واعمل: تحليل، اختيار مقاطع، رسم، وحصر كميات. ده أول حاجة في البورتفوليو.',
          '٣ أسابيع',
          L('MIT OCW: Solid Mechanics', 'https://ocw.mit.edu/courses/1-050-solid-mechanics-fall-2004/'))
      ]
    }
  ];

  const engMech = pro('eng-mech', 'الهندسة الميكانيكية', 'Mechanical Engineering', 'gear',
    'مسار كامل: ديناميكا حرارية وموائع، ديناميكا وتحكم، تصميم ماكينات وتصنيع — بمصادر MIT المفتوحة.',
    ['حرارة وموائع', 'ديناميكا وتحكم', 'تصميم ماكينات', 'تصنيع ومشروع']);
  engMech.soon = false;
  engMech.level = 'مسار كامل — من الأساس للمشروع';
  engMech.duration = '٤ مراحل · ١١ خطوة';
  engMech.phases = [
    {
      title: 'الأساس: حرارة وموائع',
      note: 'الميكانيكا الهندسية بتبدأ من إزاي الطاقة بتتحول وإزاي السوائل بتتحرك.',
      steps: [
        S('الديناميكا الحرارية',
          'قوانين الثلاثة: الطاقة، والإنتروبيا، ودرجة الصفر. منها بتفهم المحركات والتبريد ومحطات الطاقة — كل ماكينة في الدنيا بتشتغل بقانون الطاقة.',
          'شهر',
          L('OpenStax: University Physics Volume 2', 'https://openstax.org/details/books/university-physics-volume-2'),
          L('ASME — الجمعية الأمريكية للمهندسين الميكانيكيين', 'https://www.asme.org')),
        S('ميكانيكا الموائع',
          'السوائل الساكنة والمتحركة: الضغط، برنولي، اللزوجة، وفقد الضغط في المواسير. أي نظام تكييف أو مضخة أو توربين مبني على الباب ده.',
          'شهر',
          L('MIT OCW: Fluid Dynamics (2.06)', 'https://ocw.mit.edu/courses/2-06-fluid-dynamics-spring-2013/')),
        S('انتقال الحرارة',
          'توصيل وحمل وإشعاع. الفرق بينهم مهم: التوصيل في الصلب، الحمل في الهوا والمية، والإشعاع مش محتاج وسط.',
          '٣ أسابيع',
          L('OpenStax: University Physics Volume 2', 'https://openstax.org/details/books/university-physics-volume-2'))
      ]
    },
    {
      title: 'الحركة والتحكم',
      note: 'الماكينة اللي بتتحرك محتاجة فهم الحركة والتحكم فيها.',
      steps: [
        S('الديناميكا والاهتزازات',
          'معادلات الحركة، الاهتزاز الحر والقسري، والرنين. الرنين هو اللي بيكسر الكباري والماكينات لو التصميم ماطنّش عليه.',
          'شهر',
          L('MIT OCW: Modeling Dynamics and Control I (2.003)', 'https://ocw.mit.edu/courses/2-003-modeling-dynamics-and-control-i-spring-2005/')),
        S('التحكم الآلي',
          'إزاي تخلي نظام يتصرف زي ما إنت عايز: رد الفعل، الاستقرار، والتحكم في السرعة والموضع. أساس أي ماكينة CNC أو روبوت.',
          'شهر',
          L('MIT OCW: Dynamics and Control I', 'https://ocw.mit.edu/courses/2-003-modeling-dynamics-and-control-i-spring-2005/'),
          L('IEEE — الأنظمة والتحكم', 'https://www.ieee.org'))
      ]
    },
    {
      title: 'التصميم والتصنيع',
      note: 'من الفكرة للقطعة: تصميم أجزاء، اختيار مواد، وتصنيع.',
      steps: [
        S('عناصر الماكينات',
          'مسامير، رولمان بلي، تروس، سيور، وسلالم. اتعلم تحسب كل عنصر وتختاره من كتالوج، مش من التخمين.',
          'شهر',
          L('MIT OCW: Elements of Mechanical Design (2.72)', 'https://ocw.mit.edu/courses/2-72-elements-of-mechanical-design-spring-2009/')),
        S('إزاي الماكينات بتشتغل',
          'مساق MIT اللي بيفكك الماكينة لفكرتها: الحركة، نقل القدرة، والآليات. مناسب جدًا كبداية عملية قبل التصميم.',
          '٣ أسابيع',
          L('MIT OCW: How and Why Machines Work (2.000)', 'https://ocw.mit.edu/courses/2-000-how-and-why-machines-work-spring-2002/')),
        S('التصنيع: التصميم للتصنيع',
          'القطعة اللي مش بتتصنع بسهولة تصميمها غلط، مهما كان شكلها حلو. اتعلم حدود التصنيع: الخراطة، التفريز، واللحام، وتفاوتات التصنيع.',
          'شهر',
          L('MIT OCW: Design and Manufacturing I (2.007)', 'https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/'),
          L('ASME — موارد التصنيع', 'https://www.asme.org/topics-resources'))
      ]
    },
    {
      title: 'الأدوات والمشروع',
      note: 'البرامج جزء من الشغل، والمشروع هو اللي بيثبت إنك اتعلمت.',
      steps: [
        S('برامج التصميم الميكانيكي',
          'CAD للرسم الثلاثي الأبعاد (SolidWorks أو Fusion 360 أو FreeCAD المجاني)، وبعده تحليل العناصر المحدودة (FEA) للأحمال. ابدأ بالرسم، وبعدها التحليل.',
          'شهر',
          L('MIT OCW: Precision Machine Design', 'https://ocw.mit.edu/courses/2-75-precision-machine-design-fall-2001/')),
        S('مشروع: ماكينة صغيرة',
          'صمم وابني حاجة بتتحرك: عربة، رافعة صغيرة، أو ماكينة بسيطة. المطلوب: رسم، حساب عناصر، اختيار مواد، وتجربة فعلية تقيس نتيجتها.',
          'شهر',
          L('MIT OCW: Design and Manufacturing I', 'https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/'))
      ]
    }
  ];



  const engElec = pro('eng-elec', 'الهندسة الكهربائية', 'Electrical Engineering', 'spark',
    'مسار كامل: دوائر وكهرومغناطيسية، إلكترونيات قدرة وآلات، تحكم وشبكات — بمصادر MIT المفتوحة.',
    ['دوائر وكهرومغناطيسية', 'إلكترونيات القدرة والآلات', 'التحكم والشبكات', 'مشروع']);
  engElec.soon = false;
  engElec.level = 'مسار كامل — من الأساس للمشروع';
  engElec.duration = '٤ مراحل · ٩ خطوات';
  engElec.phases = [
    {
      title: 'الأساس: دوائر وكهرومغناطيسية',
      note: 'كل حاجة كهربائية بتتحسب بقانون أوم وقوانين كيرشوف، وبعدهم المجالات.',
      steps: [
        S('الدوائر الكهربائية',
          'مقاومات ومكثفات وملفات، وقوانين كيرشوف، وتحليل الدوائر في التيار المستمر والمتردد. ده الباب اللي كل حاجة بعده مبنية عليه.',
          'شهر',
          L('MIT OCW: Circuits and Electronics (6.002)', 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
          L('IEEE — الجمعية الأمريكية للمهندسين الكهربائيين', 'https://www.ieee.org')),
        S('الكهرومغناطيسية',
          'المجال الكهربائي والمغناطيسي، ومعادلات ماكسويل، والموجات. منها بتيجي المحولات والموتورات والاتصالات.',
          'شهر',
          L('MIT OCW: Electromagnetics and Applications (6.013)', 'https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/')),
        S('رياضيات وبرامج الحساب',
          'تفاضل وتكامل ومعادلات تفاضلية، وبعدها برنامج حساب هندسي (MATLAB/Simulink أو بديل مجاني). الحساب اليدوي بيفهم، والبرنامج بيختصر.',
          'شهر',
          L('OpenStax: Calculus Volume 1', 'https://openstax.org/details/books/calculus-volume-1'))
      ]
    },
    {
      title: 'القدرة والآلات',
      note: 'الجزء اللي بيولّد وينقل الكهرباء للمدينة كلها.',
      steps: [
        S('إلكترونيات القدرة',
          'تحويل الكهرباء بين صورها: متردد↔مستمر، وتغيير الجهد والتردد بمفاتيح إلكترونية. أساس أي شاحن أو انفرتر أو محطة.',
          'شهر',
          L('MIT OCW: Power Electronics (6.622)', 'https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/')),
        S('الآلات الكهربائية',
          'محركات ومولدات ومحولات: مبدأ الشغل، الفقد، والكفاءة. اختيار المحرك الصح بيوفر طاقة وفلوس.',
          'شهر',
          L('MIT OCW: Power Electronics', 'https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/'),
          L('IEEE — القدرة والطاقة', 'https://www.ieee.org'))
      ]
    },
    {
      title: 'التحكم والشبكات',
      note: 'كهرباء من غير تحكم = خطر. والشبكة ككل نظام لازم يتوازن.',
      steps: [
        S('أنظمة التحكم',
          'رد الفعل والحلقة المغلقة والاستقرار. نفس الأساس اللي في الميكانيكا، لكن هنا بيتحكم في جهد وتيار وتردد.',
          'شهر',
          L('MIT OCW: Circuits and Electronics', 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/'),
          L('IEEE — أنظمة التحكم', 'https://www.ieee.org')),
        S('شبكات النقل والتوزيع',
          'توليد، نقل بجهد عالي، توزيع، وحساب الفقد وتوازن الأحمال. الشبكة الحديثة فيها مصادر متجددة متغيرة، وده بيغير طريقة التشغيل.',
          'شهر',
          L('IEEE — الشبكات الذكية', 'https://www.ieee.org'))
      ]
    },
    {
      title: 'المشروع والسلامة',
      note: 'كهرباء من غير مشروع عملي = كلام نظري.',
      steps: [
        S('مشروع: دايرة عملية',
          'ابنِ دايرة حقيقية: منظم جهد، شاحن بسيط، أو دايرة تحكم بمحرك. قيس الجهد والتيار بنفسك وقارن بالحساب.',
          'شهر',
          L('MIT OCW: Circuits and Electronics', 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/')),
        S('السلامة الكهربائية',
          'الكهرباء مش بتغفر الغلط. اتعلم التأريض، القواطع، وفصل المصدر قبل أي شغل — دي أول حاجة بتتعلمها في الموقع.',
          'أسبوع',
          L('IEEE — السلامة', 'https://www.ieee.org'))
      ]
    }
  ];

  const engChem = pro('eng-chem', 'الهندسة الكيميائية', 'Chemical Engineering', 'cube',
    'مسار كامل: حرارة هندسية وانتقال حرارة وكتلة، وتشغيل الوحدات — بمصادر MIT المفتوحة.',
    ['حرارة هندسية', 'انتقال حرارة وكتلة', 'تشغيل الوحدات والتفاعلات', 'سلامة ومشروع']);
  engChem.soon = false;
  engChem.level = 'مسار كامل — من الأساس للمشروع';
  engChem.duration = '٤ مراحل · ٨ خطوات';
  engChem.phases = [
    {
      title: 'الأساس: كيمياء وحرارة هندسية',
      note: 'المهندس الكيميائي مش كيميائي: بيفهم الكيمياء لكن شغله تحويلها لمصنع.',
      steps: [
        S('الديناميكا الحرارية الهندسية',
          'توازن الطور، الطاقة الحرة، والاتزان الكيميائي. منها بتعرف التفاعل ممكن يحصل ولا لأ وكام طاقة هيدّي.',
          'شهر',
          L('MIT OCW: Chemical Engineering Thermodynamics (10.40)', 'https://ocw.mit.edu/courses/10-40-chemical-engineering-thermodynamics-fall-2003/'),
          L('AIChE — الجمعية الأمريكية للمهندسين الكيميائيين', 'https://www.aiche.org')),
        S('الأساس الكيميائي والرياضي',
          'الاتزان في المحاليل، الحركية، والرياضيات اللي بتوصف المعدلات. من غيرها مفيش حسابات مفاعل.',
          'شهر',
          L('OpenStax: Calculus Volume 1', 'https://openstax.org/details/books/calculus-volume-1'))
      ]
    },
    {
      title: 'انتقال الحرارة والكتلة',
      note: 'القلب بتاع التخصص: إزاي تتحكم في الحرارة والمواد وهي بتتحرك.',
      steps: [
        S('انتقال الحرارة',
          'توصيل وحمل وإشعاع في الأنظمة الصناعية: مبادلات حرارية، أفران، وتبريد. حساب المبادل هو أول حساب مصنع حقيقي.',
          'شهر',
          L('MIT OCW: Transport Processes (10.302)', 'https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/')),
        S('انتقال الكتلة',
          'انتشار وحمل، والتقطير والامتصاص والتجفيف. كل وحدة فصل في مصنع مبنية على الباب ده.',
          'شهر',
          L('MIT OCW: Transport Processes (10.302)', 'https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/'))
      ]
    },
    {
      title: 'تشغيل الوحدات والتفاعلات',
      note: 'هنا بتحوّل الحساب لمصنع شغال.',
      steps: [
        S('تشغيل الوحدات (Unit Operations)',
          'المفاعلات، أبراج التقطير، المبادلات، والمضخات — كل وحدة ليها حساباتها وحدودها. اتعلم ترسم مخطط العملية (PFD) قبل أي رقم.',
          'شهر',
          L('MIT OCW: Transport Processes', 'https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/'),
          L('AIChE — موارد هندسة العمليات', 'https://www.aiche.org')),
        S('حركية التفاعلات وتصميم المفاعل',
          'سرعة التفاعل وحجم المفاعل المطلوب ونوعه (دفعي أو مستمر). الغلط هنا بيكلف مصنع كامل.',
          'شهر',
          L('MIT OCW: Chemical Engineering Thermodynamics', 'https://ocw.mit.edu/courses/10-40-chemical-engineering-thermodynamics-fall-2003/'))
      ]
    },
    {
      title: 'السلامة والمشروع',
      note: 'الكيمياء صناعة، والصناعة من غير سلامة بتبقى كارثة.',
      steps: [
        S('السلامة في العمليات',
          'المواد الخطرة، الضغط والحرارة، وأنظمة الإغلاق الطارئ. تحليل المخاطر (HAZOP) بيتعلم قبل ما تحتاجه.',
          'شهر',
          L('AIChE — السلامة الكيميائية', 'https://www.aiche.org')),
        S('مشروع: مخطط عملية بسيط',
          'اختار منتج بسيط (مثلًا تنقية مية أو إنتاج خل) واعمل: مخطط عملية، حساب طاقة، واختيار وحدة واحدة بالحساب.',
          'شهر',
          L('MIT OCW: Transport Processes', 'https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/'))
      ]
    }
  ];


  const engArch = pro('eng-arch', 'الهندسة المعمارية', 'Architecture', 'palette',
    'مسار كامل: تصميم معماري وتقنية بناء ومواد واستدامة — بمصادر MIT المفتوحة وجمعية AIA.',
    ['تصميم معماري', 'تقنية البناء والمواد', 'البيئة والاستدامة', 'بورتفوليو ومشروع']);
  engArch.soon = false;
  engArch.level = 'مسار كامل — من الأساس للبورتفوليو';
  engArch.duration = '٤ مراحل · ٩ خطوات';
  engArch.phases = [
    {
      title: 'التصميم المعماري',
      note: 'المعماري بيبدأ من المساحة والإنسان، وبعدها يجي الحساب. المصادر مساقات MIT المفتوحة.',
      steps: [
        S('مقدمة في العمارة والتصميم البيئي',
          'إزاي تقرا المساحة وتحوّلها لمكان بيتعاش فيه: الضوء، الحركة، المقياس، والعلاقة بالبيئة المحيطة. ده أول مساق في أي كلية عمارة.',
          'شهر',
          L('MIT OCW: Introduction to Architecture & Environmental Design (4.111)', 'https://ocw.mit.edu/courses/4-111-introduction-to-architecture-environmental-design-spring-2014/'),
          L('AIA — المعهد الأمريكي للمعماريين', 'https://www.aia.org')),
        S('التصميم المعماري: النية والفكرة',
          'الفكرة المعمارية مش شكل حلو، هي قرار: ليه المكان كده؟ المساق ده بيربط بين الفكرة والرسم والتنفيذ.',
          'شهر',
          L('MIT OCW: Architectural Design: Intentions (4.104)', 'https://ocw.mit.edu/courses/4-104-architectural-design-intentions-spring-2004/')),
        S('الرسم والتعبير المعماري',
          'اسكتش، مساقط، قطاعات، ومنظور. قبل أي برنامج، إيدك لازم تعرف تعبّر — لأن البرنامج بينفذ مش بيفكر.',
          'شهر',
          L('AIA — موارد الطلاب', 'https://www.aia.org'))
      ]
    },
    {
      title: 'تقنية البناء والمواد',
      note: 'المعماري اللي مش فاهم الإنشاء بيرسم حاجة مستحيلة.',
      steps: [
        S('مقدمة في تقنية البناء',
          'الإنشاء والهيكل والغلاف الخارجي والعزل: إزاي الفكرة المعمارية تتحول لمبنى بيقف ويتحمل المية والشمس.',
          'شهر',
          L('MIT OCW: Introduction to Building Technology (4.401)', 'https://ocw.mit.edu/courses/4-401-introduction-to-building-technology-spring-2006/')),
        S('المواد والتنفيذ',
          'خرسانة، طوب، حديد، خشب، وزجاج — كل مادة ليها سلوكها وتفاصيلها. التفاصيل هي اللي بتفرق بين مشروع طالب ومشروع مهندس.',
          'شهر',
          L('MIT OCW: Building Technology I — Materials and Construction (4.461)', 'https://ocw.mit.edu/courses/4-461-building-technology-i-materials-and-construction-fall-2004/')),
        S('الكود والسلامة',
          'كود البناء بيحدد أدنى متطلبات السلامة والحرائق والوصول. التصميم الجميل اللي مش مطابق كود مرفوض — وده مش رأي، ده قانون.',
          'شهر',
          L('AIA — الكود والمعايير', 'https://www.aia.org'))
      ]
    },
    {
      title: 'البيئة والاستدامة',
      note: 'المبنى بيستهلك طاقة أكتر مما الناس بتتخيل، والعمارة الحديثة مسؤولة عن جزء كبير من ده.',
      steps: [
        S('التحكم البيئي والطاقة',
          'الضوء الطبيعي، التهوية، الحرارة، والصوت: إزاي تصمم مبنى مريح بأقل طاقة. ده اللي بيفرق في فاتورة الكهرباء وفي صحة السكان.',
          'شهر',
          L('MIT OCW: Introduction to Building Technology', 'https://ocw.mit.edu/courses/4-401-introduction-to-building-technology-spring-2006/'),
          L('AIA — الاستدامة', 'https://www.aia.org'))
      ]
    },
    {
      title: 'البورتفوليو والمشروع',
      note: 'العمارة بتتقاس بالبورتفوليو مش بالكلام.',
      steps: [
        S('مشروع تصميم كامل',
          'اختار قطعة أرض صغيرة واعمل مشروع من A لـ Z: تحليل موقع، فكرة، مساقط، قطاع، ومنظور، مع تفاصيل مادة واحدة. ده قلب البورتفوليو.',
          'شهرين',
          L('MIT OCW: Architectural Design: Intentions', 'https://ocw.mit.edu/courses/4-104-architectural-design-intentions-spring-2004/')),
        S('بناء البورتفوليو',
          '٥–٧ مشاريع بأسلوب عرض واحد: الغلاف، الفكرة في سطر، الرسومات، والنتيجة. الكلية وسوق العمل بيبصوا على البورتفوليو قبل أي حاجة.',
          'شهر',
          L('AIA — إرشادات البورتفوليو', 'https://www.aia.org'))
      ]
    }
  ];

  const engInd = pro('eng-ind', 'الهندسة الصناعية', 'Industrial Engineering', 'chart',
    'مسار كامل: بحوث عمليات، إنتاج وتصنيع، جودة وتحسين مستمر — بمصادر MIT المفتوحة وIISE.',
    ['بحوث العمليات', 'الإنتاج والتصنيع', 'الجودة والتحسين', 'مشروع']);
  engInd.soon = false;
  engInd.level = 'مسار كامل — من الأساس للمشروع';
  engInd.duration = '٤ مراحل · ٧ خطوات';
  engInd.phases = [
    {
      title: 'الأساس: بحوث العمليات',
      note: 'المهندس الصناعي بيحل مشكلة «إزاي نعمل ده بأقل وقت وفلوس وهدر». أدواته رياضية.',
      steps: [
        S('البرمجة الخطية والتحسين',
          'إزاي توزع موارد محدودة على أنشطة كتير بأفضل نتيجة: نقل، توزيع، جدولة. الطريقة الأساسية في بحوث العمليات.',
          'شهر',
          L('MIT OCW: Optimization Methods in Management Science (15.053)', 'https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/'),
          L('IISE — معهد المهندسين الصناعيين', 'https://www.iise.org')),
        S('الاحتمالات والإحصاء للقرار',
          'القرار الهندسي في الحياة الحقيقية بيتاخد في وجود عدم يقين: طلب متغير، أعطال، وأوقات تسليم. الإحصاء هو اللغة اللي بتوصف ده.',
          'شهر',
          L('MIT OCW: Optimization Methods', 'https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/'))
      ]
    },
    {
      title: 'الإنتاج والتصنيع',
      note: 'هنا بتتحول الأرقام لخط إنتاج.',
      steps: [
        S('عمليات التصنيع',
          'أنواع عمليات التصنيع واختيار العملية حسب الكمية والمنتج، وتخطيط المصنع وحركة المواد. المهندس الصناعي بيسأل: ليه القطعة بتتنقل ٧ مرات؟',
          'شهر',
          L('MIT OCW: Design and Manufacturing II (2.008)', 'https://ocw.mit.edu/courses/2-008-design-and-manufacturing-ii-spring-2025/'),
          L('IISE — موارد الإنتاج', 'https://www.iise.org')),
        S('إدارة المخزون وسلسلة التوريد',
          'كام أطلب ومتى؟ المخزون الزيادة بيحبس فلوس، والنقص بيوقف خط. الفرق بينهم هو ربح الشركة.',
          'شهر',
          L('IISE — سلسلة التوريد', 'https://www.iise.org'))
      ]
    },
    {
      title: 'الجودة والتحسين المستمر',
      note: 'الجودة مش تفتيش في الآخر، الجودة تصميم للعملية.',
      steps: [
        S('ضبط الجودة الإحصائي',
          'خرائط التحكم، أسباب التباين، والقدرة الإحصائية للعملية. بتعرف الفرق بين مشكلة عشوائية ومشكلة نظامية.',
          'شهر',
          L('IISE — الجودة', 'https://www.iise.org')),
        S('التحسين المستمر (Lean وSix Sigma)',
          'الهدر بأنواعه (زيادة إنتاج، انتظار، نقل، حركة، مخزون، عمليات زايدة، عيوب)، والأدوات اللي بتشيله. الأساس إنك تقيس قبل ما تحسّن.',
          'شهر',
          L('MIT OCW: Optimization Methods', 'https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/'),
          L('IISE — التحسين', 'https://www.iise.org'))
      ]
    },
    {
      title: 'المشروع',
      note: 'مشروع حقيقي في مكان حقيقي = أقوى من ١٠ كورسات.',
      steps: [
        S('مشروع: تحسين عملية حقيقية',
          'اختار عملية (طابور في مطعم، ترتيب شغل في محل، أو خطوة في مصنع صغير) وقيسها: الوقت، الخطوات، والهدر. بعدها اقترح تحسين وقيس الفرق.',
          'شهر',
          L('IISE — مشاريع وأدوات', 'https://www.iise.org'))
      ]
    }
  ];


  const engMecha = pro('eng-mecha', 'الميكاترونيكس والروبوتيكس', 'Mechatronics & Robotics', 'gear',
    'مسار كامل: ميكانيكا وإلكترونيات وتحكم وبرمجة في نظام واحد — بمصادر MIT المفتوحة.',
    ['ميكانيكا وإلكترونيات وبرمجة', 'حساسات ومشغلات', 'تحكم وروبوتيكس', 'مشروع روبوت']);
  engMecha.soon = false;
  engMecha.level = 'مسار كامل — من الأساس للمشروع';
  engMecha.duration = '٤ مراحل · ٨ خطوات';
  engMecha.phases = [
    {
      title: 'الأساس: ثلاث لغات في تخصص واحد',
      note: 'الميكاترونيكس مش تخصص رابع، هو الجمع بين تلاتة. لو واحدة ضعيفة، النظام كله بيقف.',
      steps: [
        S('الميكاترونيكس: المساق الأساسي',
          'مساق MIT في الميكاترونيكس بيربط الميكانيكا بالإلكترونيات والتحكم والبرمجة في مشروع واحد. ابدأ بيه عشان تشوف الصورة كاملة.',
          'شهر',
          L('MIT OCW: Mechatronics (2.737)', 'https://ocw.mit.edu/courses/2-737-mechatronics-fall-2014/'),
          L('IEEE — الروبوتيكس والأتمتة', 'https://www.ieee.org')),
        S('الإلكترونيات والبرمجة',
          'دوائر، متحكمات دقيقة (Microcontrollers)، ولغة برمجة للتحكم (C/C++ أو Python). الفرق بين ميكانيكي وميكاترونيكي هو السطر البرمجي اللي بيخلي الموتور يتحرك صح.',
          'شهر',
          L('MIT OCW: Circuits and Electronics (6.002)', 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/')),
        S('الميكانيكا والحركة',
          'الكينماتيكا (حركة الأجسام بدون قوى) والديناميكا. الروبوت بيتحرك في مساحة، فلازم تحسب الموضع والسرعة بدقة.',
          'شهر',
          L('MIT OCW: Introduction to Robotics (2.12)', 'https://ocw.mit.edu/courses/2-12-introduction-to-robotics-fall-2005/'))
      ]
    },
    {
      title: 'الحساسات والمشغلات',
      note: 'النظام الذكي بيحس وبيتحرك. من غيرهم هو صندوق.',
      steps: [
        S('الحساسات',
          'إزاي النظام يعرف حالته: إنكودر، مسافة، قوة، حرارة، وكاميرا. اختيار الحساس الصح أهم من كترتهم.',
          'شهر',
          L('MIT OCW: Mechatronics (2.737)', 'https://ocw.mit.edu/courses/2-737-mechatronics-fall-2014/')),
        S('المشغلات والمحركات',
          'موتور DC، ستيبر، وسيرفو، وأنظمة النقل (تروس وسيور). الفرق بينهم في الدقة والقدرة والتكلفة.',
          'شهر',
          L('MIT OCW: Mechatronics', 'https://ocw.mit.edu/courses/2-737-mechatronics-fall-2014/'),
          L('IEEE', 'https://www.ieee.org'))
      ]
    },
    {
      title: 'التحكم والروبوتيكس',
      note: 'هنا النظام بيبقى ذكي فعلًا.',
      steps: [
        S('التحكم في الأنظمة',
          'حلقة مغلقة، PID، والاستقرار. الحلقة المغلقة هي اللي بتخلي الروبوت يمشي في خط مستقيم بدل ما ينحرف.',
          'شهر',
          L('MIT OCW: Introduction to Robotics (2.12)', 'https://ocw.mit.edu/courses/2-12-introduction-to-robotics-fall-2005/')),
        S('مقدمة في الروبوتيكس',
          'التحكم الحركي، تخطيط المسار، والمناورة. مساق MIT الكلاسيكي في الروبوتيكس — بيتكلم رياضيات وتطبيق.',
          'شهر',
          L('MIT OCW: Introduction to Robotics (2.12)', 'https://ocw.mit.edu/courses/2-12-introduction-to-robotics-fall-2005/'),
          L('IEEE — الروبوتيكس', 'https://www.ieee.org'))
      ]
    },
    {
      title: 'المشروع',
      note: 'الميكاترونيكس بيتعلم بالإيد مش بالكلام.',
      steps: [
        S('مشروع: روبوت صغير',
          'ابنِ عربية روبوت بسيطة: متحكم + حساس مسافة + موتورين، وخليها تتبع خط أو تتجنب عائق. سجّل كل خطوة وحسّن الأداء بالقياس.',
          'شهرين',
          L('MIT OCW: Mechatronics (2.737)', 'https://ocw.mit.edu/courses/2-737-mechatronics-fall-2014/'))
      ]
    }
  ];

  const engAero = pro('eng-aero', 'هندسة الفضاء', 'Aerospace Engineering', 'compass',
    'مسار كامل: ديناميكا هوائية، أنظمة طائرات، وأنظمة فضاء — بمصادر MIT المفتوحة وAIAA.',
    ['ديناميكا هوائية وأساسيات', 'أنظمة الطائرات', 'أنظمة الفضاء', 'مشروع']);
  engAero.soon = false;
  engAero.level = 'مسار كامل — من الأساس للمشروع';
  engAero.duration = '٤ مراحل · ٧ خطوات';
  engAero.phases = [
    {
      title: 'الأساس: الطيران',
      note: 'الطيران بيتحكم فيه أربع قوى: رفع، وزن، دفع، ومقاومة. كل المسار مبني على العلاقة بينهم.',
      steps: [
        S('مقدمة في هندسة الفضاء والتصميم',
          'مساق MIT التمهيدي: إزاي تتصمم طائرة أو مركبة، والقرارات الأساسية من أول فكرة. مناسب كبداية قبل أي تخصص دقيق.',
          'شهر',
          L('MIT OCW: Introduction to Aerospace Engineering and Design (16.00)', 'https://ocw.mit.edu/courses/16-00-introduction-to-aerospace-engineering-and-design-spring-2003/'),
          L('AIAA — معهد الملاحة الجوية والفضاء', 'https://www.aiaa.org')),
        S('الديناميكا الهوائية',
          'إزاي الهوا بيتصرف حوالين الجسم: الرفع والمقاومة والسرعات المختلفة. الأساس النظري لأي جناح أو جسم طائر.',
          'شهر',
          L('MIT OCW: Aircraft Systems Engineering (16.885J) — Aerodynamics Primer', 'https://ocw.mit.edu/courses/16-885j-aircraft-systems-engineering-fall-2004/')),
        S('ميكانيكا الطيران والمواد',
          'قوى الطيران والتحكم في الاتجاه، ومواد خفيفة بتتحمل إجهاد عالي. الوزن في الطيران مش تفصيل، هو القرار.',
          'شهر',
          L('MIT OCW: Introduction to Aerospace Engineering', 'https://ocw.mit.edu/courses/16-00-introduction-to-aerospace-engineering-and-design-spring-2003/'))
      ]
    },
    {
      title: 'أنظمة الطائرات',
      note: 'الطائرة نظام متكامل: هيكل، محركات، أنظمة تحكم، وسلامة.',
      steps: [
        S('هندسة أنظمة الطائرات',
          'إزاي بتتجمع أنظمة الطائرة وتتكامل، وإزاي بتتاخد القرارات في مشروع حقيقي. مساق MIT مبني على دراسة حالة.',
          'شهر',
          L('MIT OCW: Aircraft Systems Engineering (16.885J)', 'https://ocw.mit.edu/courses/16-885j-aircraft-systems-engineering-fall-2004/'),
          L('AIAA — موارد الطيران', 'https://www.aiaa.org'))
      ]
    },
    {
      title: 'أنظمة الفضاء',
      note: 'الفرق بين طيارة وقمر صناعي: مفيش صيانة. كل حاجة لازم تشتغل من أول مرة.',
      steps: [
        S('هندسة أنظمة الفضاء',
          'تصميم مهمة: المدار، الطاقة، الاتصال، الحرارة، والكتلة. كل كيلو جرام بيتحسب، وكل واط طاقة بيتحسب.',
          'شهر',
          L('MIT OCW: Space Systems Engineering (16.89J)', 'https://ocw.mit.edu/courses/16-89j-space-systems-engineering-spring-2007/')),
        S('الدفع والمدارات',
          'معادلة الصاروخ، أنواع الدفع، وكيفية حساب المدار. من غيرها مفيش وصول للفضاء أصلًا.',
          'شهر',
          L('MIT OCW: Space Systems Engineering', 'https://ocw.mit.edu/courses/16-89j-space-systems-engineering-spring-2007/'),
          L('NASA — أنظمة الفضاء', 'https://science.nasa.gov/universe/'))
      ]
    },
    {
      title: 'المشروع',
      note: 'مشروع تصميم مهمة صغيرة هو أفضل تمرين.',
      steps: [
        S('مشروع: تصميم مهمة صغيرة',
          'صمم مهمة على ورق: هدف، مدار أو مسار، كتلة، طاقة، وتكلفة تقديرية. واشتغل على جزء واحد بالحساب (مثلًا ميزانية الطاقة أو حساب المدار).',
          'شهرين',
          L('MIT OCW: Space Systems Engineering', 'https://ocw.mit.edu/courses/16-89j-space-systems-engineering-spring-2007/'),
          L('AIAA', 'https://www.aiaa.org'))
      ]
    }
  ];


  const engPetr = pro('eng-petr', 'هندسة البترول والتعدين', 'Petroleum & Mining Engineering', 'toolbox',
    'مسار كامل: جيولوجيا ومكامن وحفر وتعدين — بمصادر MIT المفتوحة وSPE.',
    ['جيولوجيا ومواد الأرض', 'المكامن والحفر', 'التعدين واستخراج الخام', 'مشروع']);
  engPetr.soon = false;
  engPetr.level = 'مسار كامل — من الأساس للمشروع';
  engPetr.duration = '٤ مراحل · ٧ خطوات';
  engPetr.phases = [
    {
      title: 'الأساس: جيولوجيا ومواد الأرض',
      note: 'مفيش بترول ولا تعدين من غير ما تفهم الأرض. المصادر مساقات MIT المفتوحة.',
      steps: [
        S('مقدمة في الجيولوجيا',
          'الصخور والطبقات والزمن الجيولوجي. البترول بيتواجد في صخور معينة بترتيب معين، والتعدين بيبدأ من خريطة جيولوجية.',
          'شهر',
          L('MIT OCW: Introduction to Geology (12.001)', 'https://ocw.mit.edu/courses/12-001-introduction-to-geology-fall-2013/'),
          L('SPE — جمعية مهندسي البترول', 'https://www.spe.org')),
        S('بنية وخصائص مواد الأرض',
          'المعادن وتركيبها، والمسامية والنفاذية — دي اللي بتحدد الصخر يشيل بترول ولا لأ، والخام يستحق تعدين ولا لأ.',
          'شهر',
          L('MIT OCW: Structure of Earth Materials (12.108)', 'https://ocw.mit.edu/courses/12-108-structure-of-earth-materials-fall-2004/'))
      ]
    },
    {
      title: 'المكامن والحفر',
      note: 'الجزء اللي بيحول الجيولوجيا لهندسة.',
      steps: [
        S('هندسة المكامن',
          'ضغط المكمن، خصائص الصخر والسوائل، وطرق تقدير الاحتياطي. الحساب هنا بيحدد استثمار بمليارات.',
          'شهر',
          L('SPE — هندسة المكامن', 'https://www.spe.org')),
        S('الحفر وإكمال الآبار',
          'أنواع الحفر، سوائل الحفر، تثبيت البئر، والإكمال. السلامة هنا مش رفاهية: ضغط عالي وغاز.',
          'شهر',
          L('SPE — الحفر والإكمال', 'https://www.spe.org'),
          L('MIT OCW: Introduction to Geology', 'https://ocw.mit.edu/courses/12-001-introduction-to-geology-fall-2013/'))
      ]
    },
    {
      title: 'التعدين واستخراج الخام',
      note: 'التعدين هندسة استخراج: إزاي تطلع الخام بأمان وبأقل تكلفة وتعيد تأهيل الأرض.',
      steps: [
        S('طرق التعدين',
          'التعدين السطحي والتحت سطحي، اختيار الطريقة حسب العمق وشكل الخام، وحساب نسبة الغطاء للخام.',
          'شهر',
          L('MIT OCW: Structure of Earth Materials', 'https://ocw.mit.edu/courses/12-108-structure-of-earth-materials-fall-2004/')),
        S('تجهيز الخام والبيئة',
          'تكسير وطحن وفصل المعدن، ومعالجة المخلفات وإعادة تأهيل الموقع. الجانب البيئي جزء من المشروع مش إضافة.',
          'شهر',
          L('SPE — الاستدامة', 'https://www.spe.org'))
      ]
    },
    {
      title: 'المشروع',
      note: 'مشروع تقييم أولي لمكمن أو خام.',
      steps: [
        S('مشروع: تقييم أولي',
          'اعمل تقرير صغير: خريطة، تقدير حجم، حساب مبدئي للاحتياطي، والمخاطر الرئيسية. ده شكل أول تقرير في الشغل الحقيقي.',
          'شهر',
          L('SPE — موارد الطلاب', 'https://www.spe.org'))
      ]
    }
  ];

  const engEnv = pro('eng-env', 'هندسة البيئة والمياه', 'Environmental & Water Engineering', 'leaf',
    'مسار كامل: معالجة مياه وصرف، جودة هواء ومخلفات — بمصادر MIT المفتوحة وWEF.',
    ['كيمياء ومياه', 'معالجة المياه والصرف', 'هواء ومخلفات', 'مشروع']);
  engEnv.soon = false;
  engEnv.level = 'مسار كامل — من الأساس للمشروع';
  engEnv.duration = '٤ مراحل · ٦ خطوات';
  engEnv.phases = [
    {
      title: 'الأساس: كيمياء المياه',
      note: 'المية كيمياء قبل ما تكون مواسير.',
      steps: [
        S('معالجة المياه والصرف',
          'مساق MIT الكامل: الترويب والترسيب والترشيح والتطهير، والمعالجة البيولوجية للصرف. ده أساس أي محطة مياه.',
          'شهرين',
          L('MIT OCW: Water and Wastewater Treatment Engineering (1.85)', 'https://ocw.mit.edu/courses/1-85-water-and-wastewater-treatment-engineering-spring-2006/'),
          L('WEF — اتحاد البيئة المائية', 'https://www.wef.org')),
        S('كيمياء وميكروبيولوجيا المياه',
          'الأس الهيدروجيني، العسرة، المعادن الثقيلة، والكائنات الدقيقة. من غيرها مش هتعرف تعالج إيه ولا ليه.',
          'شهر',
          L('MIT OCW: Water and Wastewater Treatment', 'https://ocw.mit.edu/courses/1-85-water-and-wastewater-treatment-engineering-spring-2006/'))
      ]
    },
    {
      title: 'المعالجة والتصميم',
      note: 'هنا بتتحول الكيمياء لوحدات ومحطة.',
      steps: [
        S('تصميم وحدات المعالجة',
          'حساب أحجام الأحواض والمرشحات ومعدلات التحميل، واختيار العملية حسب مصدر المية ومواصفاتها.',
          'شهر',
          L('MIT OCW: Water and Wastewater Treatment (1.85)', 'https://ocw.mit.edu/courses/1-85-water-and-wastewater-treatment-engineering-spring-2006/')),
        S('شبكات المياه والصرف',
          'تصميم الشبكة: الأقطار، الميول، الضغوط، ومحطات الرفع. الفرق بين شبكة مية وشبكة صرف هو اتجاه الجريان والتصميم.',
          'شهر',
          L('WEF — الشبكات', 'https://www.wef.org'))
      ]
    },
    {
      title: 'الهواء والمخلفات',
      note: 'الهندسة البيئية مش مية بس.',
      steps: [
        S('جودة الهواء والمخلفات الصلبة',
          'ملوثات الهواء ومصادرها، وأنظمة التحكم، وإدارة المخلفات (إعادة تدوير، دفن صحي، ومعالجة). مشروع MIT ده بيجمعهم في مشروع هندسي.',
          'شهر',
          L('MIT OCW: Environmental Engineering Project (1.782)', 'https://ocw.mit.edu/courses/1-782-environmental-engineering-masters-of-engineering-project-fall-2007-spring-2008/'),
          L('WEF', 'https://www.wef.org'))
      ]
    },
    {
      title: 'المشروع',
      note: 'مشروع محطة صغيرة على ورق.',
      steps: [
        S('مشروع: تصميم محطة مياه صغيرة',
          'اختار مصدر مية (نهر أو بئر) واعمل: تحليل، اختيار سلسلة معالجة، حساب الوحدات، ومخطط. ده أول مشروع حقيقي في التخصص.',
          'شهر',
          L('MIT OCW: Water and Wastewater Treatment (1.85)', 'https://ocw.mit.edu/courses/1-85-water-and-wastewater-treatment-engineering-spring-2006/'))
      ]
    }
  ];


  const engBio = pro('eng-bio', 'الهندسة الطبية الحيوية', 'Biomedical Engineering', 'heart',
    'مسار كامل: فسيولوجي وأجهزة طبية وهندسة أنسجة — بمصادر MIT المفتوحة وBMES.',
    ['فسيولوجي وأساس هندسي', 'أجهزة طبية وإشارات', 'مواد حيوية وأنسجة', 'مشروع']);
  engBio.soon = false;
  engBio.level = 'مسار كامل — من الأساس للمشروع';
  engBio.duration = '٤ مراحل · ٦ خطوات';
  engBio.phases = [
    {
      title: 'الأساس: الجسم كهندسة',
      note: 'الهندسة الطبية بتتعلم من الطبيب والهندسة مع بعض. مش بديل عن دكتور ولا تشخيص.',
      steps: [
        S('الفسيولوجي للمهندس',
          'القلب والأوعية، التنفس، والكلى — كنظم فيها ضغط وتدفق وتحكم. المهندس بيسأل: إيه المدخلات وإيه المخرجات؟',
          'شهر',
          L('BMES — جمعية الهندسة الطبية الحيوية', 'https://www.bmes.org'),
          L('MIT OCW — مساقات الهندسة الطبية', 'https://ocw.mit.edu')),
        S('المبادئ الهندسية في الطب',
          'ميكانيكا الأنسجة، انتقال الحرارة في الجسم، وديناميكا الموائع في الدم. نفس قوانين الهندسة بس على جسم حي.',
          'شهر',
          L('MIT OCW — الهندسة الطبية الحيوية', 'https://ocw.mit.edu'))
      ]
    },
    {
      title: 'الأجهزة والإشارات',
      note: 'الجهاز الطبي لازم يقيس بدقة وأمان.',
      steps: [
        S('الإشارات الحيوية',
          'إشارات القلب والمخ والعضلات: إزاي تتسجل، وإزاي تفلتر الضوضاء. الإشارة اللي مش مفهومة خطر على المريض.',
          'شهر',
          L('MIT OCW — إشارات حيوية', 'https://ocw.mit.edu'),
          L('BMES', 'https://www.bmes.org')),
        S('تصميم الأجهزة الطبية',
          'الحساسات، الأمان الكهربائي، والتعقيم. أي جهاز بيلمس المريض ليه متطلبات أمان مختلفة تمامًا عن أي إلكترونيات تانية.',
          'شهر',
          L('BMES — الأجهزة', 'https://www.bmes.org'))
      ]
    },
    {
      title: 'المواد الحيوية والأنسجة',
      note: 'الجسم بيرفض الغريب — دي المشكلة الأساسية في التخصص.',
      steps: [
        S('المواد الحيوية',
          'التوافق الحيوي، التآكل داخل الجسم، واختيار المادة حسب مكان الزرع. مادة ممتازة في المعمل ممكن تفشل في الجسم.',
          'شهر',
          L('MIT OCW — المواد الحيوية', 'https://ocw.mit.edu'))
      ]
    },
    {
      title: 'المشروع',
      note: 'مشروع بسيط آمن: قياس، مش علاج.',
      steps: [
        S('مشروع: قياس إشارة حيوية',
          'اعمل مشروع قياس (نبض أو نشاط عضلي) باستخدام حساس ومتحكم، وسجّل الإشارة وحللها. المشروع قياس وتعليم، مش جهاز تشخيص.',
          'شهر',
          L('MIT OCW — مشاريع طبية', 'https://ocw.mit.edu'),
          L('BMES', 'https://www.bmes.org'))
      ]
    }
  ];

  const engMat = pro('eng-mat', 'هندسة المواد واللحام', 'Materials & Welding Engineering', 'cube',
    'مسار كامل: خصائص المواد، معالجات حرارية، ولحام وفحص — بمصادر MIT المفتوحة وAWS.',
    ['بنية المواد وخصائصها', 'معالجات حرارية', 'لحام وفحص', 'مشروع']);
  engMat.soon = false;
  engMat.level = 'مسار كامل — من الأساس للمشروع';
  engMat.duration = '٤ مراحل · ٦ خطوات';
  engMat.phases = [
    {
      title: 'الأساس: بنية المواد',
      note: 'خصائص أي مادة بتيجي من بنيتها الداخلية. ده مفتاح التخصص.',
      steps: [
        S('بنية المعادن والسبائك',
          'البلورات، الحبيبات، والعيوب في الشبكة. منها بتفهم ليه الصلب بيصدّي وليه الألومنيوم خفيف.',
          'شهر',
          L('MIT OCW — علوم وهندسة المواد', 'https://ocw.mit.edu'),
          L('AWS — الجمعية الأمريكية للحام', 'https://www.aws.org')),
        S('الخصائص الميكانيكية والاختبار',
          'إجهاد وانفعال، الصلادة، المتانة، واختبار الشد. أي مادة لازم تتقاس قبل ما تتصمم بيها.',
          'شهر',
          L('MIT OCW — المواد', 'https://ocw.mit.edu'))
      ]
    },
    {
      title: 'المعالجات الحرارية',
      note: 'نفس المعدن بيبقى له خصائص مختلفة حسب المعالجة.',
      steps: [
        S('المعالجة الحرارية',
          'التسخين والتبريد والتصليد والمراجعة، ومعالجة السبائك. الفرق بين حد سكين وحد سيف هو المعالجة الحرارية.',
          'شهر',
          L('MIT OCW — المعالجات', 'https://ocw.mit.edu'))
      ]
    },
    {
      title: 'اللحام والفحص',
      note: 'اللحام مش توصيل حديد، هو وصلة لازم تتفحص.',
      steps: [
        S('عمليات اللحام',
          'اللحام بالقوس والكهرباء والغاز، واختيار العملية حسب المعدن والسماكة. AWS هي المرجع المهني هنا.',
          'شهر',
          L('AWS — عمليات اللحام', 'https://www.aws.org')),
        S('الفحص غير الإتلافي',
          'فحص الوصلة من غير ما تتكسر: بالموجات فوق الصوتية، الأشعة، والسوائل المتسربة. الوصلة اللي مش متفحصة مش آمنة.',
          'شهر',
          L('AWS — الفحص', 'https://www.aws.org'))
      ]
    },
    {
      title: 'المشروع',
      note: 'مشروع عملي: وصلة أو عينة، مع قياس.',
      steps: [
        S('مشروع: عينة ولحام',
          'اعمل عينة معدنية، افحصها بصريًا وقيس صلابتها أو قوة وصلتها، وسجّل النتيجة. لو عندك ورشة، اتعلم لحام أساسي تحت إشراف.',
          'شهر',
          L('AWS — موارد تعليمية', 'https://www.aws.org'))
      ]
    }
  ];

  /* --- مسارات طبية: كل تخصص مسار كامل (مصادر ACOG/AAP/AAOS/AAN/AAD/ACR/ASA/AAFP وWHO وNIH) --- */
  const medInternal = pro('med-internal', 'الباطنة', 'Internal Medicine', 'heart',
    'مسار كامل: فسيولوجي وباثولوجي تطبيقي، أمراض القلب والصدر والهضم والكلى والغدد، والمهارات الإكلينيكية — بمصادر ACP وESC وMedlinePlus.',
    ['فسيولوجي وباثولوجي تطبيقي', 'الأمراض الشائعة', 'المهارات والقرار']);
  medInternal.soon = false;
  medInternal.level = 'مسار كامل — من الأساس للمشروع';
  medInternal.duration = '٣ مراحل · ١١ خطوة';
  medInternal.phases = [
      {
        title: 'الأساس: من الفسيولوجي للقرار الطبي',
        note: 'الباطنة قرار مبني على فهم: إزاي العضو بيشتغل، وإيه اللي بيتغير لما يمرض، وإيه اللي الدواء بيعمله.',
        steps: [
        S('الفسيولوجي التطبيقي',
          'الأعضاء بتشتغل كأنظمة مترابطة: القلب بيضخ، الكلى بتنظم السوائل والأملاح، والرئة بتبادل الغازات. الفشل في عضو بيظهر في عضو تاني، وده أساس فهم أي مريض عنده أكتر من مرض.',
          '٣ أسابيع',
          L('OpenStax: Anatomy & Physiology', 'https://openstax.org/details/books/anatomy-and-physiology-2e'),
          L('Khan Academy: Health & Medicine', 'https://www.khanacademy.org/science/health-and-medicine')),
        S('الباثولوجي: إيه اللي بيحصل في النسيج',
          'الالتهاب، موت الخلية، الورم الحميد والخبيث، وتصلب الشرايين. الباثولوجي هو الجسر بين الأعراض والتشخيص، ومن غيره العلاج بيبقى تجربة.',
          'شهر',
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional'),
          L('PubMed — قاعدة الأبحاث الطبية', 'https://pubmed.ncbi.nlm.nih.gov/')),
        S('الفارماكولوجي: الدواء بيعمل إيه',
          'امتصاص وتوزيع وأيض وإخراج (PK)، وتأثير الدواء على مستقبله (PD)، والأعراض الجانبية والتداخلات. القاعدة: مفيش دواء بدون ضرر محتمل، والجرعة والوصف مسؤولية الدكتور.',
          'شهر',
          L('OpenStax: Pharmacology', 'https://openstax.org/details/books/pharmacology'),
          L('هيئة الدواء المصرية (EDA)', 'https://www.edaegypt.gov.eg/')),
        S('قراءة تحليل وتقرير طبي',
          'صورة الدم (CBC)، وظائف الكبد والكلى، السكر وHbA1c، الأملاح، ودهون الدم: كل واحدة بتقول إيه، وإيه اللي بيخليها طبيعية أو لأ. التحليل بيتقرا في سياق المريض، ومش بيفسّر لوحده.',
          'أسبوعين',
          L('MedlinePlus — مكتبة الطب الأمريكية (NIH)', 'https://medlineplus.gov/'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/'))
        ]
      },
      {
        title: 'الأمراض الشائعة حسب الجهاز',
        note: 'الأمراض اللي بتشوفها في أي عيادة باطنة، بترتيب: العَرَض، السبب، التشخيص، والخط العام للعلاج. للتعلم فقط ومش للتشخيص الذاتي.',
        steps: [
        S('القلب والأوعية والضغط',
          'ارتفاع الضغط، الذبحة والجلطة القلبية، فشل القلب، واضطراب النبض (زي الرجفان الأذيني). الفكرة اللي تربطهم: القلب إما بيضخ ضعيف، أو شرايينه مسدودة، أو كهربته مضطربة.',
          'شهر',
          L('ACC — الكلية الأمريكية لأمراض القلب', 'https://www.acc.org'),
          L('ESC — الجمعية الأوروبية لأمراض القلب', 'https://www.escardio.org')),
        S('الصدر والجهاز التنفسي',
          'الربو، الانسداد الرئوي المزمن (COPD)، الالتهاب الرئوي، والسل. الفرق بينهم في نوع الانسداد والالتهاب، وكلهم بيتقاسوا بوظائف الرئة والأشعة.',
          'شهر',
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('الجهاز الهضمي والكبد',
          'القرحة والارتجاع، التهاب القولون، الإسهال والإمساك، والفيروسات الكبدية (HBV وHCV) وتليف الكبد. الأعراض بتتكرر بين أمراض مختلفة، فالتفريق بيحتاج فحص ومحاولة علاج مرتبة.',
          'شهر',
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional'),
          L('MedlinePlus — مكتبة الطب الأمريكية (NIH)', 'https://medlineplus.gov/')),
        S('الكلى والغدد والدم',
          'الفشل الكلوي الحاد والمزمن وحصوات الكلى، السكر بأنواعه والغدة الدرقية، والأنيميا واضطرابات التجلط. دول أكتر أمراض بتترابط مع بعض في نفس المريض.',
          'شهر',
          L('MedlinePlus — مكتبة الطب الأمريكية (NIH)', 'https://medlineplus.gov/'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/'))
        ]
      },
      {
        title: 'المهارات والقرار',
        note: 'الباطنة بتتعلم بالإيد والأذن. المهارات دي اللي بتخلي التحليل ينفع على مريض حقيقي.',
        steps: [
        S('التاريخ المرضي والفحص الإكلينيكي',
          'الشكوى وتاريخها والأعراض المصاحبة والتاريخ الدوائي والعائلي، وبعدها الفحص: معاينة وجس وقرع وسماع. ٨٠٪ من التشخيص بيطلع من التاريخ المرضي لو اتاخد صح.',
          'شهر',
          L('ACP — الكلية الأمريكية للأطباء الباطنيين', 'https://www.acponline.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('رسم القلب والأشعة الأساسية',
          'قراءة ECG بإيقاع منتظم: الموجات والفترات وعلامات الجلطة، وقراءة أشعة الصدر والبطن بترتيب ثابت قبل الحكم. التكرار على حالات حقيقية هو اللي بيثبّت المهارة.',
          '٣ أسابيع',
          L('LITFL — مكتبة رسم القلب (ECG Library)', 'https://litfl.com/ecg-library/'),
          L('Radiopaedia — مرجع الأشعة', 'https://radiopaedia.org/')),
        S('مشروع: ملف حالة منمذج',
          'اكتب ملف حالة كامل لحالة منشورة أو متخيلة: الشكوى، التاريخ، الفحص، الفروض التشخيصية، والتحاليل المطلوبة وليه. ده تمرين القرار اللي الباطنة كلها مبنية عليه.',
          'أسبوعين',
          L('ACP — الكلية الأمريكية للأطباء الباطنيين', 'https://www.acponline.org'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      }
  ];
  const medSurg = pro('med-surg', 'الجراحة العامة', 'General Surgery', 'toolbox',
    'مسار كامل: تشريح جراحي وتعقيم، الحالات الجراحية الشائعة، والمهارات العملية قبل وبعد العملية — بمصادر ACS وSAGES.',
    ['أساس جراحي: تشريح وتعقيم', 'الحالات الشائعة', 'المهارات والمشروع']);
  medSurg.soon = false;
  medSurg.level = 'مسار كامل — من الأساس للمشروع';
  medSurg.duration = '٣ مراحل · ٩ خطوة';
  medSurg.phases = [
      {
        title: 'الأساس الجراحي',
        note: 'الجراحة مش مهارة إيد بس: تعقيم وتشريح وقرار «نعمل عملية ولا لأ» كلهم قبل المشرط.',
        steps: [
        S('التشريح الجراحي',
          'التشريح اللي بيحتاجه الجراح غير تشريح الكتاب: طبقات البطن، مسار الأوعية والأعصاب، والمناطق الآمنة. أي شق بيتحدد بالطبقات اللي هتتقطع.',
          'شهر',
          L('OpenStax: Anatomy & Physiology', 'https://openstax.org/details/books/anatomy-and-physiology-2e'),
          L('Khan Academy: Health & Medicine', 'https://www.khanacademy.org/science/health-and-medicine')),
        S('التعقيم ومكافحة العدوى',
          'غسل الإيد، التعقيم، العُدّة المعقّمة، والفصل بين النظيف والملوث. العدوى بعد العملية من أهم أسباب فشلها، وأغلبها بيتجنب بشغل بسيط ومنتظم.',
          'أسبوعين',
          L('ACS — الكلية الأمريكية للجراحين', 'https://www.facs.org'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics')),
        S('تقييم المريض قبل العملية',
          'المخاطر: القلب والرئة والسكر والتغذية والأدوية (خصوصًا السيولة). التقييم ده اللي بيحدد لو المريض يتحمل التخدير، وبيتشارك فيه الجراح والتخدير والباطنة.',
          '٣ أسابيع',
          L('ACS — الكلية الأمريكية للجراحين', 'https://www.facs.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional'))
        ]
      },
      {
        title: 'الحالات الجراحية الشائعة',
        note: 'الحالات اللي بتيجي للطوارئ والعيادة، وكل واحدة ليها قرار واضح: عملية فورية، عملية مبرمجة، أو متابعة.',
        steps: [
        S('الزائدة والمرارة والفتق',
          'التهاب الزائدة (ألم بيبدأ حول السرة وينزل يمين تحت)، حصوات المرارة والتهابها، والفتق بأنواعه. الأعراض النمطية بتساعد، لكن الفحص والموجات الصوتية هما اللي بيأكدوا.',
          'شهر',
          L('SAGES — جمعية جراحة الجهاز الهضمي بالمنظار', 'https://www.sages.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('الغدة الدرقية والثدي',
          'عقد الغدة وفرط نشاطها، وكتل الثدي الحميدة والخبيثة. قاعدة مهمة: أي كتلة ثدي لازم تتفحص، والفحص الثلاثي (إكلينيكي + أشعة + عينة) هو الأساس.',
          '٣ أسابيع',
          L('ACS — الكلية الأمريكية للجراحين', 'https://www.facs.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('الجهاز الهضمي بالمنظار',
          'منظار المعدة والقولون: تشخيص وعلاج في نفس الوقت (استئصال بوليب أو وقف نزيف). SAGES مرجع في جراحة المناظير اللي بقت الأساس في المرارة والزائدة.',
          'شهر',
          L('SAGES — جمعية جراحة الجهاز الهضمي بالمنظار', 'https://www.sages.org'))
        ]
      },
      {
        title: 'المهارات والمشروع',
        note: 'المهارات الأساسية اللي بتتعلمها بدري، واللي بتفرق في أول تدريب.',
        steps: [
        S('الغيار والجروح والخياطة',
          'تنظيف الجرح، تقييم الالتهاب، اختيار الغيار، وأنواع الخيوط وطريقة الإغلاق. الجرح اللي بيتغطى صح بيلتئم أسرع وبيسيب أثر أقل.',
          '٣ أسابيع',
          L('ACS — الكلية الأمريكية للجراحين', 'https://www.facs.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('متابعة ما بعد العملية والمضاعفات',
          'الحمى والسائل والنزيف وعلامات الالتهاب، ومتى تنادي حد أكبر. أهم مهارة في المتابعة: تعرف الطبيعي من غير الطبيعي بسرعة.',
          'أسبوعين',
          L('ACS — الكلية الأمريكية للجراحين', 'https://www.facs.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('مشروع: خطة حالة جراحية',
          'اكتب خطة كاملة لحالة (زائدة أو مرارة): التشخيص، التحضير، نوع العملية، والمتابعة. لو قدرت تشرحها في صفحة واحدة، يبقى فهمت القرار الجراحي.',
          'أسبوعين',
          L('ACS — الكلية الأمريكية للجراحين', 'https://www.facs.org'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      }
  ];
  const medPeds = pro('med-peds', 'الأطفال', 'Pediatrics', 'smile',
    'مسار كامل: النمو والتغذية والتطعيمات، أمراض الأطفال الشائعة، وحديثي الولادة — بمصادر AAP وWHO.',
    ['النمو والتغذية والتطعيمات', 'أمراض الأطفال الشائعة', 'حديثي الولادة والمشروع']);
  medPeds.soon = false;
  medPeds.level = 'مسار كامل — من الأساس للمشروع';
  medPeds.duration = '٣ مراحل · ١٠ خطوة';
  medPeds.phases = [
      {
        title: 'النمو والتغذية والتطعيمات',
        note: 'الطفل مش «بالغ صغير»: الجرعات والنمو والاحتياجات كلها بتتغير بالعمر.',
        steps: [
        S('مراحل النمو والتطور',
          'الطفل بيتابع في ٤ محاور: الحركة، الكلام، التفاعل الاجتماعي، والمهارات الدقيقة. أي تأخر في محور لازم يتسجل ويتابع، لأن التدخل المبكر بيفرق كتير.',
          'شهر',
          L('AAP — الأكاديمية الأمريكية لطب الأطفال', 'https://www.aap.org'),
          L('HealthyChildren — من الأكاديمية الأمريكية لطب الأطفال', 'https://www.healthychildren.org')),
        S('التغذية: رضاعة وإدخال الأكل',
          'الرضاعة الطبيعية والتغذية الصناعية، ومتى يبدأ الأكل الجامد، وفيتامين د والحديد. منظمة الصحة العالمية بتوصي بالرضاعة الطبيعية الحصرية ٦ شهور، وبعدها أكل تكميلي لحد سنتين.',
          '٣ أسابيع',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('AAP — الأكاديمية الأمريكية لطب الأطفال', 'https://www.aap.org')),
        S('جدول التطعيمات',
          'التطعيمات الإجبارية في مصر بتتظبط من وزارة الصحة، والجدول بيبدأ من الولادة. اعرف التطعيمات وأوقاتها وليه كل واحد في الميعاد ده، ومتى تأجيل التطعيم مقبول ومتى لأ.',
          'أسبوعين',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('HealthyChildren — من الأكاديمية الأمريكية لطب الأطفال', 'https://www.healthychildren.org'))
        ]
      },
      {
        title: 'أمراض الأطفال الشائعة',
        note: 'أغلب شغل الأطفال: التهابات تنفسية وإسهال وحساسية ونمو. القرار المهم دايمًا: يتحوّل للمستشفى ولا يتابع في البيت.',
        steps: [
        S('التهابات الجهاز التنفسي',
          'البرد، التهاب الحلق واللوزتين، التهاب الأذن الوسطى، والالتهاب الرئوي. علامات الخطر: سرعة تنفس، سحب بالصدر، وزرقة — دول معناهم مستشفى فورًا.',
          'شهر',
          L('HealthyChildren — من الأكاديمية الأمريكية لطب الأطفال', 'https://www.healthychildren.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('الإسهال والجفاف',
          'أهم حاجة في إسهال الأطفال مش الدواء، الجفاف. محلول معالجة الجفاف (ORS) والزنك هما العلاج الأساسي، ومؤشرات الجفاف الشديد (قلة البول، سبات، عين غارقة) معناها ورق فوري.',
          '٣ أسابيع',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('HealthyChildren — من الأكاديمية الأمريكية لطب الأطفال', 'https://www.healthychildren.org')),
        S('الحساسية والربو عند الأطفال',
          'الأكزيما وحساسية الغذاء والربو. الربو عند الأطفال بيتشخص بالتاريخ والتكرار، والعلاج الأساسي بخاخ وقائي مش بس موسّع شعب عند الأزمة.',
          'شهر',
          L('AAP — الأكاديمية الأمريكية لطب الأطفال', 'https://www.aap.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('الحمى والتشنجات الحرارية',
          'الحمى في حد ذاتها مش مرض، ومهم تعرف مصدرها. التشنج الحراري شائع وبينتهي غالبًا لوحده، لكن لازم يتفرق عن التهاب السحايا وده اللي بيحدد القرار.',
          'أسبوعين',
          L('HealthyChildren — من الأكاديمية الأمريكية لطب الأطفال', 'https://www.healthychildren.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional'))
        ]
      },
      {
        title: 'حديثي الولادة والمشروع',
        note: 'أول ٢٨ يوم هي أخطر فترة في حياة الإنسان، والملاحظة فيها بتفرق.',
        steps: [
        S('حديثي الولادة: الطبيعي والخطير',
          'الوزن والرضاعة واليرقان (الصفراء) والتنفس. اليرقان شائع، لكن اللي بيظهر في أول ٢٤ ساعة أو بيزيد بسرعة محتاج فحص فوري.',
          'شهر',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('HealthyChildren — من الأكاديمية الأمريكية لطب الأطفال', 'https://www.healthychildren.org')),
        S('الإنعاش الأولي للمولود',
          'خطوات الإنعاش الأولى: تدفئة، تجفيف، تحفيز، وتقييم التنفس والنبض. أول دقيقة بتحدد الباقي، والدورات التدريبية المعتمدة هي الطريق الصح لتعلمها.',
          'أسبوعين',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('AAP — الأكاديمية الأمريكية لطب الأطفال', 'https://www.aap.org')),
        S('مشروع: نموذج متابعة طفل',
          'اعمل نموذج متابعة لطفل من الولادة لسنتين: الوزن والطول والتطور والتطعيمات والزيارات. النموذج ده هو اللي بيشتغل بيه طبيب الأسرة والأطفال فعليًا.',
          'أسبوعين',
          L('AAP — الأكاديمية الأمريكية لطب الأطفال', 'https://www.aap.org'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      }
  ];
  const medObgyn = pro('med-obgyn', 'النساء والتوليد', 'Obstetrics & Gynecology', 'spark',
    'مسار كامل: الدورة والحمل ومتابعته والولادة، وأمراض النساء والخصوبة — بمصادر ACOG وWHO.',
    ['الدورة والحمل', 'متابعة الحمل والولادة', 'أمراض النساء والمشروع']);
  medObgyn.soon = false;
  medObgyn.level = 'مسار كامل — من الأساس للمشروع';
  medObgyn.duration = '٣ مراحل · ١٠ خطوة';
  medObgyn.phases = [
      {
        title: 'الدورة والحمل: الفسيولوجي',
        note: 'كل حاجة في النساء والتوليد مبنية على فهم الهرمونات والدورة والحمل من أوله.',
        steps: [
        S('الدورة الشهرية والهرمونات',
          'محور تحت المهاد-الغدة النخامية-المبيض، وهرمونات FSH وLH والإستروجين والبروجسترون. اضطراب الدورة بيتقري على الخريطة دي: مشكلة في المبيض ولا في الغدة ولا في الرحم.',
          'شهر',
          L('OpenStax: Anatomy & Physiology', 'https://openstax.org/details/books/anatomy-and-physiology-2e'),
          L('ACOG — الكلية الأمريكية لأطباء النساء والتوليد', 'https://www.acog.org')),
        S('الحمل: من التلقيح للانغراس',
          'التلقيح، الانغراس، تكوّن المشيمة، وتغيرات الجسم في الحمل (دم، قلب، كلى، تنفس). المشيمة هي عضو الحمل، ومشاكلها بتفسّر أغلب مضاعفات الحمل.',
          'شهر',
          L('ACOG — الكلية الأمريكية لأطباء النساء والتوليد', 'https://www.acog.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('حساب العمر الحمل ومتابعة الأسابيع',
          'حساب العمر من آخر دورة ومراجعة الموجات الصوتية، والزيارات الأساسية: تحاليل أول حمل، سونار، ومتابعة النمو. الفحص المبكر بيمنع مشاكل كبيرة بعدين.',
          'أسبوعين',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('ACOG — الكلية الأمريكية لأطباء النساء والتوليد', 'https://www.acog.org'))
        ]
      },
      {
        title: 'متابعة الحمل والولادة',
        note: 'أهم شغل عملي في التخصص: متابعة تحمي الأم والجنين، وقرار ولادة في التوقيت الصح.',
        steps: [
        S('مضاعفات الحمل',
          'سكر الحمل، تسمم الحمل (ضغط + بروتين في البول)، الأنيميا، والحمل خارج الرحم. تسمم الحمل طارئ: الصداع الشديد وزغللة العين وتورم مفاجئ معناها مستشفى فورًا.',
          'شهر',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('ACOG — الكلية الأمريكية لأطباء النساء والتوليد', 'https://www.acog.org')),
        S('رعاية ما قبل الولادة والولادة',
          'متابعة الأم والجنين، علامات بداية الولادة، مراحل الولادة الطبيعية، ومتى اللجوء للقيصرية. منظمة الصحة العالمية بتوصي بعدم التدخل غير الضروري في الولادة الطبيعية.',
          'شهر',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('ما بعد الولادة والرضاعة',
          'النزيف بعد الولادة (أهم سبب وفيات أمومة في العالم)، التهاب بطانة الرحم، واكتئاب ما بعد الولادة، والرضاعة. المتابعة في أول ٦ أسابيع بتلتقط أغلب المشاكل.',
          '٣ أسابيع',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('ACOG — الكلية الأمريكية لأطباء النساء والتوليد', 'https://www.acog.org'))
        ]
      },
      {
        title: 'أمراض النساء والمشروع',
        note: 'الشكاوى اللي بتيجي للعيادة: نزيف واضطراب دورة وألم وحمل متأخر.',
        steps: [
        S('تكيس المبايض واضطراب الدورة',
          'متلازمة تكيس المبايض (PCOS) بتجمع: دورة غير منتظمة، زيادة الأندروجين، وتكيسات في السونار. التشخيص استبعادي بالدرجة الأولى، والعلاج حسب الشكوى: دورة، خصوبة، أو بشرة.',
          '٣ أسابيع',
          L('ACOG — الكلية الأمريكية لأطباء النساء والتوليد', 'https://www.acog.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('أورام الرحم والمبيض',
          'الورم الليفي (Fibroid) وتأثيره على النزيف والخصوبة، وتكيسات وأورام المبيض. أهم تفريق: حميد ولا خبيث، وده بيتحدد بالسونار والعلامات والعينة.',
          'شهر',
          L('ACOG — الكلية الأمريكية لأطباء النساء والتوليد', 'https://www.acog.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('الخصوبة والعقم',
          'تقييم الزوجين مع بعض: التبويض، أنابيب الرحم، وتحليل السائل المنوي. التقييم بيبدأ بعد سنة من المحاولة (أو ٦ شهور لو السن فوق ٣٥) — وده اللي بيحدد خطة العلاج.',
          'شهر',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/')),
        S('مشروع: خطة متابعة حمل',
          'اعمل خطة متابعة حمل كاملة: الزيارات والتحاليل والسونار وعلامات الخطر اللي تستدعي المستشفى. الخطة دي هي اللي بتفرق بين متابعة منظمة وانتظار.',
          'أسبوعين',
          L('ACOG — الكلية الأمريكية لأطباء النساء والتوليد', 'https://www.acog.org'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'))
        ]
      }
  ];
  const medOrtho = pro('med-ortho', 'العظام', 'Orthopedics', 'motion',
    'مسار كامل: تشريح الحركة والكسور، إصابات الملاعب والمفاصل، والتشخيص بالصور — بمصادر AAOS وOrthoInfo.',
    ['تشريح الحركة والكسور', 'الإصابات والمفاصل', 'التشخيص والمشروع']);
  medOrtho.soon = false;
  medOrtho.level = 'مسار كامل — من الأساس للمشروع';
  medOrtho.duration = '٣ مراحل · ٩ خطوة';
  medOrtho.phases = [
      {
        title: 'الأساس: حركة وكسر',
        note: 'العظام تخصص ميكانيكي: كل إصابة ليها قوة وعمر ومكان، والقراءة دي بتحدد العلاج.',
        steps: [
        S('تشريح العضلات والعظام والمفاصل',
          'العظم والغضروف والرباط والوتر والعضلة: كل واحد بيتأذى بشكل مختلف وبيحتاج وقت شفاء مختلف. المفصل الكبير (كتف، ورك، ركبة) هو اللي بيحدد الحركة.',
          'شهر',
          L('OpenStax: Anatomy & Physiology', 'https://openstax.org/details/books/anatomy-and-physiology-2e'),
          L('Khan Academy: Health & Medicine', 'https://www.khanacademy.org/science/health-and-medicine')),
        S('شفاء الكسر ومراحل الالتئام',
          'الكسر بيلتئم في مراحل: دموي، غضروفي، عظمي، وإعادة تشكيل. الوقت اللي الكسر بياخده بيعتمد على العظم ونوع الكسر والسن والتثبيت.',
          '٣ أسابيع',
          L('AAOS — الأكاديمية الأمريكية لجراحي العظام', 'https://www.aaos.org'),
          L('OrthoInfo — من الأكاديمية الأمريكية لجراحي العظام', 'https://orthoinfo.aaos.org')),
        S('أنواع الكسور والتثبيت',
          'الكسر البسيط والمفتوح والمتفتت، والكسور اللي بتحتاج جراحة (تثبيت داخلي بشرائح ومسامير). قاعدة: الكسر المفتوح طارئ بسبب العدوى.',
          'شهر',
          L('AAOS — الأكاديمية الأمريكية لجراحي العظام', 'https://www.aaos.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional'))
        ]
      },
      {
        title: 'الإصابات والمفاصل',
        note: 'أغلب العيادة: إصابات رياضية وخشونة وآلام ظهر، والقرار بين علاج تحفظي وجراحة.',
        steps: [
        S('إصابات الملاعب: الرباط والصليبي والغضروف',
          'قطع الرباط الصليبي (ACL)، إصابات الغضروف الهلالي، والتواء الكاحل. الفحص الإكلينيكي والرنين هما اللي بيحددوا الحاجة للجراحة وإعادة التأهيل.',
          'شهر',
          L('AAOS — الأكاديمية الأمريكية لجراحي العظام', 'https://www.aaos.org'),
          L('OrthoInfo — من الأكاديمية الأمريكية لجراحي العظام', 'https://orthoinfo.aaos.org')),
        S('خشونة المفاصل وآلام الظهر',
          'الخشونة تغيّر تدريجي في الغضروف مش «تآكل بسيط»، والعلاج بيبدأ بحركة ووزن وعضلات قبل الحقن والتبديل. آلام الظهر أغلبها ميكانيكي، وعلامات الخطر (تنميل، ضعف، مشكلة بول) هي اللي بتغيّر المسار.',
          'شهر',
          L('OrthoInfo — من الأكاديمية الأمريكية لجراحي العظام', 'https://orthoinfo.aaos.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('هشاشة العظام والكسور في الكبار',
          'هشاشة العظام بتخلي الكسر ييجي من وقعة بسيطة، وأخطر مكان هو الورك. الوقاية: كالسيوم وفيتامين د وحركة وتقييم خطر الكسر.',
          '٣ أسابيع',
          L('OrthoInfo — من الأكاديمية الأمريكية لجراحي العظام', 'https://orthoinfo.aaos.org'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'))
        ]
      },
      {
        title: 'التشخيص والمشروع',
        note: 'الأشعة في العظام جزء من الفحص، مش طلب روتيني.',
        steps: [
        S('قراءة أشعة العظام والرنين',
          'أشعة عادية أول، وبعدها رنين للأنسجة الرخوة (رباط وغضروف)، والموجات الصوتية أحيانًا. الترتيب الصح بيوفر وقت وفلوس وبيقلل أشعة غير لازمة.',
          '٣ أسابيع',
          L('Radiopaedia — مرجع الأشعة', 'https://radiopaedia.org/'),
          L('OrthoInfo — من الأكاديمية الأمريكية لجراحي العظام', 'https://orthoinfo.aaos.org')),
        S('الجبس والتثبيت والإسعاف الأولي',
          'التثبيت المؤقت، الجبس والدعامة، والتعامل مع الكسر قبل المستشفى. الحركة والمفاصل اللي فوق وتحت الكسر لازم تفضل شغالة قد ما يمكن.',
          'أسبوعين',
          L('AAOS — الأكاديمية الأمريكية لجراحي العظام', 'https://www.aaos.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('مشروع: خطة تأهيل إصابة',
          'اعمل خطة تأهيل لإصابة شائعة (التواء كاحل أو بعد إصلاح صليبي): مراحل، تمارين، ومؤشرات تقدم. ده اللي بيرجّع اللاعب للملعب بأمان.',
          'أسبوعين',
          L('Physiopedia — مرجع العلاج الطبيعي', 'https://www.physio-pedia.com/'),
          L('AAOS — الأكاديمية الأمريكية لجراحي العظام', 'https://www.aaos.org'))
        ]
      }
  ];
  const medEyeEnt = pro('med-eye-ent', 'العيون والأنف والأذن', 'Ophthalmology & ENT', 'search',
    'مسار كامل: العين والنظر، والأنف والجيوب والأذن والحنجرة — بمصادر AAO وNEI وAAO-HNS.',
    ['العين والنظر', 'الأنف والأذن والحنجرة', 'المهارات والمشروع']);
  medEyeEnt.soon = false;
  medEyeEnt.level = 'مسار كامل — من الأساس للمشروع';
  medEyeEnt.duration = '٣ مراحل · ١٠ خطوة';
  medEyeEnt.phases = [
      {
        title: 'العين والنظر',
        note: 'العين جهاز حساس جدًا: تشريحها بيشرح أمراضها، وفحص النظر هو أول خطوة في أي شكوى.',
        steps: [
        S('تشريح العين ومسار الضوء',
          'القرنية والعدسة والشبكية والعصب البصري: كل جزء بيعمل حاجة، وعيب كل جزء بيظهر بشكل مختلف (زغللة، هالة، فقدان مجال نظر).',
          '٣ أسابيع',
          L('AAO — الأكاديمية الأمريكية لطب العيون', 'https://www.aao.org'),
          L('NEI — المعهد الوطني الأمريكي للعيون', 'https://www.nei.nih.gov')),
        S('عيوب الإبصار والنظارات',
          'قصر النظر وطوله والاستجماتيزم، وتصحيحها بالنظارة والعدسات والليزك. الفحص الموضوعي (Autorefractor) والتجربة هما اللي بيحددوا المقاس الصح.',
          'أسبوعين',
          L('AAO — الأكاديمية الأمريكية لطب العيون', 'https://www.aao.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('المياه البيضاء والزرقاء',
          'الكاتاراكت: عتامة العدسة وعلاجها جراحة بسيطة. الجلوكوما: ارتفاع ضغط العين اللي بياكل العصب البصري بهدوء — وده اللي بيخليها خطيرة، لأنها بتبقى بدون أعراض لحد متأخر.',
          'شهر',
          L('NEI — المعهد الوطني الأمريكي للعيون', 'https://www.nei.nih.gov'),
          L('AAO — الأكاديمية الأمريكية لطب العيون', 'https://www.aao.org')),
        S('الشبكية والسكر',
          'اعتلال الشبكية السكري وانفصال الشبكية والتنكس البقعي. مريض السكر لازم يفحص قاع العين بانتظام، لأن التغيرات بتبدأ قبل ما يحس بحاجة.',
          'شهر',
          L('NEI — المعهد الوطني الأمريكي للعيون', 'https://www.nei.nih.gov'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional'))
        ]
      },
      {
        title: 'الأنف والأذن والحنجرة',
        note: 'التخصص ده بيغطي أعضاء التنفس العلوي والسمع والتوازن والصوت.',
        steps: [
        S('الأنف والجيوب والحساسية',
          'التهاب الجيوب الحاد والمزمن، وحساسية الأنف، وانحراف الوتيرة. أغلب «التهاب الجيوب» المتكرر سببه حساسية أو مشكلة بنيوية، مش عدوى محتاجة مضاد حيوي كل شهر.',
          'شهر',
          L('AAO-HNS — أكاديمية الأنف والأذن والحنجرة', 'https://www.entnet.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('الأذن والسمع والتوازن',
          'التهاب الأذن الوسطى (خصوصًا في الأطفال)، ثقب الطبلة، وفقدان السمع التوصيلي والحسي، والدوار. اختبار السمع هو اللي بيفرّق بين الأنواع.',
          'شهر',
          L('AAO-HNS — أكاديمية الأنف والأذن والحنجرة', 'https://www.entnet.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('الحلق واللوز والصوت',
          'التهاب اللوز المتكرر ومتى تكون الجراحة منطقية، وبحة الصوت المزمنة. أي بحة صوت مستمرة أكتر من ٣ أسابيع لازم تتفحص.',
          '٣ أسابيع',
          L('AAO-HNS — أكاديمية الأنف والأذن والحنجرة', 'https://www.entnet.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/'))
        ]
      },
      {
        title: 'المهارات والمشروع',
        note: 'مهارات بسيطة بتتعلم بدري وبتفرق في الفحص اليومي.',
        steps: [
        S('فحص النظر بالأشكال وفحص العين الخارجي',
          'لوحة سنيلين، فحص القرنية بالضوء، ورد فعل البؤبؤ. المهارات دي أساس فحص أي مريض عنده صداع أو إصابة في العين.',
          'أسبوعين',
          L('AAO — الأكاديمية الأمريكية لطب العيون', 'https://www.aao.org'),
          L('NEI — المعهد الوطني الأمريكي للعيون', 'https://www.nei.nih.gov')),
        S('فحص الأذن بالمنظار',
          'استخدام الأوتوسكوب: الطبلة، الشمع، وعلامات الالتهاب. نظافة الأذن بالقطن مضرة وممكن تدفع الشمع لجوه.',
          'أسبوعين',
          L('AAO-HNS — أكاديمية الأنف والأذن والحنجرة', 'https://www.entnet.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('مشروع: عيادة افتراضية',
          'اعمل سيناريو لمريض عنده زغللة أو طنين: الأسئلة، الفحص، والفحوصات المطلوبة. ده تمرين على الترتيب التشخيصي الصح.',
          'أسبوعين',
          L('AAO — الأكاديمية الأمريكية لطب العيون', 'https://www.aao.org'),
          L('AAO-HNS — أكاديمية الأنف والأذن والحنجرة', 'https://www.entnet.org'))
        ]
      }
  ];
  const medNeuroPsych = pro('med-neuro-psych', 'المخ والأعصاب والنفسية', 'Neurology & Psychiatry', 'brain',
    'مسار كامل: الفحص العصبي، الأمراض العصبية، والصحة النفسية — بمصادر AAN وAPA وNIMH.',
    ['أساس عصبي وفحص', 'الأمراض العصبية', 'الصحة النفسية والمشروع']);
  medNeuroPsych.soon = false;
  medNeuroPsych.level = 'مسار كامل — من الأساس للمشروع';
  medNeuroPsych.duration = '٣ مراحل · ١٠ خطوة';
  medNeuroPsych.phases = [
      {
        title: 'الأساس والفحص العصبي',
        note: 'الفحص العصبي هو اللي بيحدد مكان المشكلة في المخ أو النخاع أو العصب، وده اللي بيوجّه كل حاجة بعده.',
        steps: [
        S('تشريح المخ والأعصاب',
          'المخ والمخيخ وجذع الدماغ والنخاع، والأعصاب القحفية والطرفية. كل منطقة ليها وظيفة، وفقدان الوظيفة بيدل على مكان الإصابة.',
          'شهر',
          L('OpenStax: Anatomy & Physiology', 'https://openstax.org/details/books/anatomy-and-physiology-2e'),
          L('Khan Academy: Health & Medicine', 'https://www.khanacademy.org/science/health-and-medicine')),
        S('الفحص العصبي المنظم',
          'الوعي والذاكرة والأعصاب القحفية والقوة والحس والمنعكسات والتوازن والمشي. الفحص بيتمشي بترتيب ثابت عشان مفيش حاجة تتنسي.',
          'شهر',
          L('AAN — الأكاديمية الأمريكية لطب الأعصاب', 'https://www.aan.com'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('الصداع: التفريق المهم',
          'الصداع النصفي والتوتري، وعلامات الصداع الخطير (مفاجئ جدًا، مع حمى أو تيبس رقبة، أو ضعف في جانب). القاعدة: الصداع اللي بيصحى المريض من النوم أو بيزيد بسرعة محتاج تصوير.',
          '٣ أسابيع',
          L('AAN — الأكاديمية الأمريكية لطب الأعصاب', 'https://www.aan.com'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/'))
        ]
      },
      {
        title: 'الأمراض العصبية',
        note: 'أمراض مزمنة بتحتاج تشخيص دقيق ومتابعة طويلة.',
        steps: [
        S('الصرع والتشنجات',
          'أنواع النوبات، الفرق بين النوبة الصرعية والإغماء، والأدوية الأساسية. تشخيص الصرع بالتاريخ والوصف والشهود ورسم المخ، مش بنوبة واحدة مجهولة.',
          'شهر',
          L('AAN — الأكاديمية الأمريكية لطب الأعصاب', 'https://www.aan.com'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('السكتة الدماغية',
          'السكتة طارئ زمني: كل دقيقة بتفقد خلايا. علامات FAST (وش، ذراع، كلام، وقت) — ولو ظهرت، إسعاف فورًا مش استشارة.',
          '٣ أسابيع',
          L('AAN — الأكاديمية الأمريكية لطب الأعصاب', 'https://www.aan.com'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics')),
        S('باركنسون والزهايمر والتصلب المتعدد',
          'باركنسون: رجفة ورجاجة وبطء حركة. الزهايمر: تدهور تدريجي في الذاكرة والوظائف. التصلب المتعدد: أعراض عصبية متفرقة متكررة. كلهم تشخيصهم إكلينيكي بالأساس.',
          'شهر',
          L('AAN — الأكاديمية الأمريكية لطب الأعصاب', 'https://www.aan.com'),
          L('NIMH — المعهد الوطني الأمريكي للصحة النفسية', 'https://www.nimh.nih.gov'))
        ]
      },
      {
        title: 'الصحة النفسية والمشروع',
        note: 'الطب النفسي تخصص طبي زي أي تخصص: تشخيص ومعالجة، ومش «ضعف شخصية».',
        steps: [
        S('الاكتئاب والقلق',
          'الاكتئاب: مزاج منخفض وفقدان المتعة وأعراض جسمية لمدة أسبوعين أو أكتر. القلق: خوف مفرط مستمر مع أعراض جسمية. الاثنان قابلان للعلاج بدرجة عالية.',
          'شهر',
          L('APA — الجمعية الأمريكية للطب النفسي', 'https://www.psychiatry.org'),
          L('NIMH — المعهد الوطني الأمريكي للصحة النفسية', 'https://www.nimh.nih.gov')),
        S('الوسواس والفصام وثنائي القطب',
          'الوسواس القهري: أفكار متسلطة وسلوكيات لتخفيفها. الفصام: اضطراب إدراك بالهلاوس والأوهام. ثنائي القطب: نوبات هوس واكتئاب. الفرق بينهم في مسار المرض والتوقيت.',
          'شهر',
          L('APA — الجمعية الأمريكية للطب النفسي', 'https://www.psychiatry.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('التقييم النفسي وخطر الإيذاء',
          'المقابلة المنظمة وتقييم خطر إيذاء النفس هو أهم جزء في أي تقييم نفسي. لو في خطر، التحويل الفوري لجهة مختصة هو الصح — وده مش موضوع بيتأجل.',
          '٣ أسابيع',
          L('NIMH — المعهد الوطني الأمريكي للصحة النفسية', 'https://www.nimh.nih.gov'),
          L('APA — الجمعية الأمريكية للطب النفسي', 'https://www.psychiatry.org')),
        S('مشروع: خريطة تشخيص لحالة',
          'اختار حالة عصبية أو نفسية واكتب خريطة: الأعراض، الفحص، الفحوصات، والتشخيصات البديلة. الخريطة دي بتثبت إنك بتفكر زي طبيب مش بتقرا أعراض.',
          'أسبوعين',
          L('AAN — الأكاديمية الأمريكية لطب الأعصاب', 'https://www.aan.com'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      }
  ];
  const medDerm = pro('med-derm', 'الجلدية والتجميل', 'Dermatology', 'brush',
    'مسار كامل: تشريح الجلد ووصف الطفح، الأمراض الجلدية الشائعة، والتجميل الطبي — بمصادر AAD وNHS.',
    ['الجلد ووصف الطفح', 'الأمراض الشائعة', 'التجميل والمشروع']);
  medDerm.soon = false;
  medDerm.level = 'مسار كامل — من الأساس للمشروع';
  medDerm.duration = '٣ مراحل · ٩ خطوة';
  medDerm.phases = [
      {
        title: 'الجلد ووصف الطفح',
        note: 'الجلد أكبر عضو في الجسم، والتشخيص فيه بيبدأ من وصف دقيق: الشكل والمكان والتوزيع.',
        steps: [
        S('تشريح الجلد ووظايفه',
          'البشرة والأدمة وتحت الجلد، والغدد العرقية والدهنية والشعر والأظافر. الجلد مش غلاف: هو عضو مناعي وحراري وحسي.',
          '٣ أسابيع',
          L('OpenStax: Anatomy & Physiology', 'https://openstax.org/details/books/anatomy-and-physiology-2e'),
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org')),
        S('وصف الطفح بطريقة منظمة',
          'نوع الآفة (حطاطة، لويحة، حويصلة، بثرة)، لونها، حدودها، توزيعها، وتطورها. الوصف الصح بيوصل للتشخيص أسرع من أي تحليل.',
          'شهر',
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('الأمراض الجلدية المعدية',
          'الفطريات (تينة، قدم رياضي)، الجرب، القوباء (Herpes)، والثآليل. معظمها تشخيص إكلينيكي وعلاج بسيط، والخطأ الشائع هو الكورتيزون في عدوى فطرية.',
          '٣ أسابيع',
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/'))
        ]
      },
      {
        title: 'الأمراض الجلدية الشائعة',
        note: 'أغلب العيادة: أكزيما وحب شباب وصدفية وحساسية، وكلهم مزمنين بيمشوا ويرجعوا.',
        steps: [
        S('الأكزيما والحساسية الجلدية',
          'الأكزيما (التهاب جلد تأتبي) بتيجي بحكة وجفاف وتزيد بالشتا. العلاج الأساسي: مرطب بكمية كافية + كورتيزون موضعي بالطريقة الصح، مش تجنبه.',
          'شهر',
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('حب الشباب والصدفية',
          'حب الشباب: انسداد المسام مع بكتيريا والتهاب، وعلاجه مراحل حسب الشدة. الصدفية: مرض مناعي بلويحات متقشرة، وليها علاقة بمفاصل وأمراض تانية.',
          'شهر',
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('أورام الجلد وعلامات الخطر',
          'الشامة اللي بتتغير، والخلية القاعدية والحرشفية والميلانوما. قاعدة ABCDE (تماثل، حدود، لون، قطر، تطور) هي الفحص السريع اللي لازم يعرفه أي حد.',
          '٣ أسابيع',
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/'))
        ]
      },
      {
        title: 'التجميل والمشروع',
        note: 'التجميل الطبي فرع من الجلدية، وأساسه تقييم بشرة ووضوح في التوقعات.',
        steps: [
        S('أساسيات التجميل غير الجراحي',
          'التقشير والليزر والفيلر والبوتوكس: كل واحد بيعمل إيه، ومخاطره، ومين اللي مسموح له يعمله. الشغل ده طبي ومحتاج ترخيص، مش خدمة تجميل عادية.',
          'شهر',
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org'),
          L('هيئة الدواء المصرية (EDA)', 'https://www.edaegypt.gov.eg/')),
        S('العناية بالبشرة بالأدلة',
          'واقي شمس وتنظيف ومرطب ومكونات فعّالة (ريتينويد، فيتامين سي). أغلب المنتجات المكلفة مش بتضيف على الأساسيات، والواقي الشمسي هو أهم خطوة فعليًا.',
          'أسبوعين',
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org'),
          L('PubMed — قاعدة الأبحاث الطبية', 'https://pubmed.ncbi.nlm.nih.gov/')),
        S('مشروع: وصف حالة جلدية',
          'اختار صورة تعليمية لحالة (من مصدر تعليمي) واكتب وصف منظم + تشخيصات محتملة + خطة. ده تمرين العين اللي الجلدية كلها بتقوم عليه.',
          'أسبوعين',
          L('AAD — الأكاديمية الأمريكية للأمراض الجلدية', 'https://www.aad.org'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      }
  ];
  const medRadPath = pro('med-rad-path', 'الأشعة والتحاليل والباثولوجي', 'Radiology & Pathology', 'image',
    'مسار كامل: التصوير الطبي، تحاليل المعمل، وعلم الأمراض — بمصادر ACR وASCP وRadiopaedia.',
    ['التصوير الطبي', 'المعمل والتحاليل', 'الباثولوجي والمشروع']);
  medRadPath.soon = false;
  medRadPath.level = 'مسار كامل — من الأساس للمشروع';
  medRadPath.duration = '٣ مراحل · ٩ خطوة';
  medRadPath.phases = [
      {
        title: 'التصوير الطبي',
        note: 'كل نوع تصوير ليه سؤال بيجاوب عليه. اختيار التصوير الصح بيوفر وقت وفلوس وأشعة غير لازمة.',
        steps: [
        S('الأشعة العادية والموجات الصوتية',
          'الأشعة السينية للعظام والصدر، والموجات الصوتية للبطن والحمل والغدة. الاتنين أول خط وأرخص وأسرع، وبيكشفوا كتير قبل أي تصوير متقدم.',
          '٣ أسابيع',
          L('RadiologyInfo — مرجع الأشعة للمرضى', 'https://www.radiologyinfo.org'),
          L('Radiopaedia — مرجع الأشعة', 'https://radiopaedia.org/')),
        S('المقطعية والرنين المغناطيسي',
          'المقطعية (CT) سريعة وممتازة للعظام والنزيف، والرنين (MRI) أفضل للأنسجة الرخوة والأعصاب. الرنين بياخد وقت وله شروط سلامة صارمة (معادن وجسم غريب).',
          'شهر',
          L('Radiopaedia — مرجع الأشعة', 'https://radiopaedia.org/'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('الطب النووي والأشعة التداخلية',
          'الطب النووي بيقيس الوظيفة مش الشكل بس (زي الغدة الدرقية والعظام)، والأشعة التداخلية بتعالج من غير جراحة مفتوحة (قسطرة، تصريف، خزعة موجهة).',
          '٣ أسابيع',
          L('ACR — الكلية الأمريكية للأشعة', 'https://www.acr.org'),
          L('RadiologyInfo — مرجع الأشعة للمرضى', 'https://www.radiologyinfo.org'))
        ]
      },
      {
        title: 'المعمل والتحاليل',
        note: 'التحليل الصح في التوقيت الصح بيغيّر القرار، والتحليل العشوائي بيلخبط.',
        steps: [
        S('صورة الدم والكيمياء',
          'CBC وتفريقه، ووظائف الكبد والكلى، والأملاح والسكر وHbA1c والدهون. اعرف المدى الطبيعي وحدود التحليل، ومتى تكون النتيجة مؤكدة ومتى محتاجة إعادة.',
          'شهر',
          L('MedlinePlus — مكتبة الطب الأمريكية (NIH)', 'https://medlineplus.gov/'),
          L('ASCP — الجمعية الأمريكية لعلم الأمراض السريري', 'https://www.ascp.org')),
        S('الميكروبيولوجي والمناعة',
          'المزرعة والحساسية للمضادات الحيوية، والاختبارات السريعة، وتحاليل المناعة (أجسام مضادة). المزرعة هي اللي بتقول المضاد الحيوي المناسب، مش التخمين.',
          'شهر',
          L('OpenStax: Microbiology', 'https://openstax.org/details/books/microbiology'),
          L('ASCP — الجمعية الأمريكية لعلم الأمراض السريري', 'https://www.ascp.org')),
        S('ضبط الجودة وأخطاء النتائج',
          'التحليل الغلط أخطر من عدم إجراء التحليل: عينة غلط، توقيت غلط، أو تداخل دواء. ضبط الجودة في المعمل هو اللي بيحمي القرار الطبي.',
          'أسبوعين',
          L('ASCP — الجمعية الأمريكية لعلم الأمراض السريري', 'https://www.ascp.org'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      },
      {
        title: 'الباثولوجي والمشروع',
        note: 'الباثولوجي هو الحكم النهائي في كتير من الحالات: ورم ولا لأ، وحميد ولا خبيث.',
        steps: [
        S('أخذ العينة والخزعة',
          'أنواع الخزعات (سكين، إبرة، بالمنظار)، وتحضير العينة والتثبيت. عينة سيئة = نتيجة غير قابلة للحكم، مهما كان المعمل شاطر.',
          '٣ أسابيع',
          L('ASCP — الجمعية الأمريكية لعلم الأمراض السريري', 'https://www.ascp.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('المجهر: خلية سليمة وخبيثة',
          'شكل الخلية والنواة وتنظيم النسيج، والفرق بين hyperplasia وdysplasia والورم. الدرجة (Grade) والمرحلة (Stage) بيفرقوا في العلاج تمامًا.',
          'شهر',
          L('Radiopaedia — مرجع الأشعة', 'https://radiopaedia.org/'),
          L('PubMed — قاعدة الأبحاث الطبية', 'https://pubmed.ncbi.nlm.nih.gov/')),
        S('مشروع: قراءة تقرير أشعة وباثولوجي',
          'هات تقرير تعليمي (منشور) وحلّله: السؤال اللي اتعمل عشانه، النتيجة، والخطوة الجاية. ده تمرين على فهم اللغة اللي بيتكلم بيها الأطباء.',
          'أسبوعين',
          L('ACR — الكلية الأمريكية للأشعة', 'https://www.acr.org'),
          L('ASCP — الجمعية الأمريكية لعلم الأمراض السريري', 'https://www.ascp.org'))
        ]
      }
  ];
  const medAnesEr = pro('med-anes-er', 'التخدير والرعاية المركزة والطوارئ', 'Anesthesia, ICU & Emergency', 'shield',
    'مسار كامل: التخدير وإدارة الألم، الرعاية المركزة، وطب الطوارئ — بمصادر ASA وSCCM وACEP.',
    ['التخدير وإدارة الألم', 'الرعاية المركزة', 'الطوارئ والمشروع']);
  medAnesEr.soon = false;
  medAnesEr.level = 'مسار كامل — من الأساس للمشروع';
  medAnesEr.duration = '٣ مراحل · ١٠ خطوة';
  medAnesEr.phases = [
      {
        title: 'التخدير وإدارة الألم',
        note: 'التخدير مش «تنويم»: هو إدارة وعي وتنفس وألم وضغط في نفس الوقت.',
        steps: [
        S('أنواع التخدير',
          'عام، نصفي (سبينال/إبيشورال)، موضعي، وتسكين مراقب. اختيار النوع بيعتمد على العملية والمريض والأمراض المصاحبة.',
          'شهر',
          L('ASA — الجمعية الأمريكية لأطباء التخدير', 'https://www.asahq.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('تأمين مجرى الهواء',
          'التنبيب والوسائل البديلة (LMA، قناع)، وتقييم مجرى الهواء الصعب قبل التخدير. فقدان مجرى الهواء هو أخطر طارئ في التخدير.',
          'شهر',
          L('ASA — الجمعية الأمريكية لأطباء التخدير', 'https://www.asahq.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('المراقبة والإنعاش بالسوائل',
          'المراقبة الأساسية: أكسجين الدم، ثاني أكسيد الكربون، الضغط، النبض، والحرارة. والسوائل والأدوية اللي بتحافظ على استقرار المريض أثناء العملية.',
          '٣ أسابيع',
          L('ASA — الجمعية الأمريكية لأطباء التخدير', 'https://www.asahq.org'),
          L('SCCM — جمعية الرعاية المركزة', 'https://www.sccm.org'))
        ]
      },
      {
        title: 'الرعاية المركزة',
        note: 'العناية المركزة هي المكان اللي فيه المريض محتاج دعم عضو أو أكتر، والقرار فيها بالأرقام والاتجاه.',
        steps: [
        S('الصدمة وأنواعها',
          'صدمة نقص حجم (نزيف/جفاف)، قلبية، توزيعية (إنتان)، وانسدادية. كل نوع ليه علاج مختلف، والخطأ في التصنيف بيقتل.',
          'شهر',
          L('SCCM — جمعية الرعاية المركزة', 'https://www.sccm.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('التنفس الصناعي',
          'أوضاع التهوية، الأكسجين، وضغط نهاية الشهيق (PEEP)، وفطام المريض من الجهاز. الهدف: تهوية كافية بأقل ضرر ممكن على الرئة.',
          'شهر',
          L('SCCM — جمعية الرعاية المركزة', 'https://www.sccm.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('الإنتان والفشل متعدد الأعضاء',
          'الإنتان: عدوى مع خلل وظيفي في الأعضاء، وهو من أهم أسباب الوفيات اللي ممكن تمنع. القاعدة: تعرف بدرى + مضاد حيوي سريع + سوائل + متابعة.',
          'شهر',
          L('SCCM — جمعية الرعاية المركزة', 'https://www.sccm.org'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'))
        ]
      },
      {
        title: 'الطوارئ والمشروع',
        note: 'الطوارئ مهارة ترتيب: مين الأول، وإيه اللي ميتأجلش.',
        steps: [
        S('الفرز (Triage) وتقييم الحالة الحرجة',
          'ترتيب المرضى حسب الخطر مش حسب الوصول. العلامات الحيوية المبكرة (تنفس، ضغط، وعي) بتحدد مين داخل فورًا.',
          '٣ أسابيع',
          L('ACEP — الكلية الأمريكية لأطباء الطوارئ', 'https://www.acep.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('الإنعاش القلبي الرئوي (CPR)',
          'ضغطات صدر بعمق وسرعة صح، تنفس، وإزالة الرجفان بالجهاز (AED). التدريب المعتمد المتكرر هو الفرق بين إنقاذ حياة وعدمها.',
          'أسبوعين',
          L('ACEP — الكلية الأمريكية لأطباء الطوارئ', 'https://www.acep.org'),
          L('ASA — الجمعية الأمريكية لأطباء التخدير', 'https://www.asahq.org')),
        S('التسمم والحوادث',
          'التسمم الدوائي والكيميائي، الحروق، والكسور. المبدأ: استقرار المريض أولًا، وبعدين التفاصيل — وتقرير عما اتاخد مهم للعلاج.',
          'شهر',
          L('ACEP — الكلية الأمريكية لأطباء الطوارئ', 'https://www.acep.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('مشروع: سيناريو طارئ',
          'اعمل سيناريو كامل (مثلًا مريض صدمة بعد حادث): الترتيب، الفحوصات، والقرارات في أول ١٠ دقايق. ده تمرين التفكير تحت ضغط.',
          'أسبوعين',
          L('ACEP — الكلية الأمريكية لأطباء الطوارئ', 'https://www.acep.org'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      }
  ];
  const medFamily = pro('med-family', 'طب الأسرة والصحة العامة', 'Family Medicine & Public Health', 'leaf',
    'مسار كامل: المتابعة المزمنة والوقاية، والأوبئة والتطعيمات وصحة المجتمع — بمصادر AAFP وAPHA وWHO.',
    ['طب الأسرة والوقاية', 'الصحة العامة والأوبئة', 'المشروع']);
  medFamily.soon = false;
  medFamily.level = 'مسار كامل — من الأساس للمشروع';
  medFamily.duration = '٣ مراحل · ٨ خطوة';
  medFamily.phases = [
      {
        title: 'طب الأسرة والوقاية',
        note: 'طبيب الأسرة بيشوف الشخص كله في سياق بيته ومجتمعه، وده اللي بيخلي الوقاية ممكنة.',
        steps: [
        S('المتابعة المزمنة',
          'الضغط والسكر والدهون: متابعة منتظمة، أهداف واقعية، وتعديل خطة على نتائج مش على مواعيد. المتابعة الطويلة هي اللي بتقلل المضاعفات.',
          'شهر',
          L('AAFP — الأكاديمية الأمريكية لطب الأسرة', 'https://www.aafp.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('الفحص الدوري والوقاية',
          'الفحوصات حسب السن والجنس والتاريخ العائلي، والتحصين، والإقلاع عن التدخين. الوقاية أرخص وأنفع من علاج المضاعفات.',
          '٣ أسابيع',
          L('AAFP — الأكاديمية الأمريكية لطب الأسرة', 'https://www.aafp.org'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics')),
        S('صحة الأم والطفل والتغذية',
          'رعاية الحمل والمتابعة بعد الولادة ونمو الطفل والتغذية. طب الأسرة بيغطي الأسرة كلها في مكان واحد، وده بيقلل تفويت المشاكل.',
          'شهر',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('Academy of Nutrition and Dietetics — أكاديمية التغذية', 'https://www.eatright.org'))
        ]
      },
      {
        title: 'الصحة العامة والأوبئة',
        note: 'الصحة العامة بتشتغل على الأعداد: لو المرض منتشر، العلاج الفردي مش كفاية.',
        steps: [
        S('علم الأوبئة الأساسي',
          'الحدوث (Incidence) والانتشار (Prevalence)، ومعدل الوفيات، وعوامل الخطر. الأرقام دي هي اللي بتحدد أولويات الصحة في بلد كامل.',
          'شهر',
          L('APHA — الجمعية الأمريكية للصحة العامة', 'https://www.apha.org'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics')),
        S('التطعيمات ومكافحة العدوى',
          'مناعة المجتمع، تغطية التطعيم، ومكافحة العدوى في المستشفيات. التطعيم أنجح تدخل صحي عام في التاريخ الحديث.',
          '٣ أسابيع',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('APHA — الجمعية الأمريكية للصحة العامة', 'https://www.apha.org')),
        S('الصحة البيئية والمهنية',
          'المية والهوا والغذاء، والتلوث، والمخاطر في أماكن العمل. كثير من الأمراض المزمنة أصلها بيئة شغل أو سكن.',
          '٣ أسابيع',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('APHA — الجمعية الأمريكية للصحة العامة', 'https://www.apha.org'))
        ]
      },
      {
        title: 'المشروع',
        note: 'طب الأسرة بيتقاس بالاستمرارية، والصحة العامة بالأرقام.',
        steps: [
        S('تقييم مجتمع صغير',
          'اختار حي أو مدرسة واعمل تقييم مبسط: أهم مشكلتين صحيّتين، وأسبابهم، وخطة تدخل واقعية. ده شكل شغل الصحة العامة الحقيقي.',
          'أسبوعين',
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics'),
          L('APHA — الجمعية الأمريكية للصحة العامة', 'https://www.apha.org')),
        S('ملف مريض مزمن',
          'اعمل ملف متابعة لمريض ضغط أو سكر: القياسات، الأدوية، الأهداف، وخطة الزيارات. الاستمرارية هي اللي بتفرق في النتيجة.',
          'أسبوعين',
          L('AAFP — الأكاديمية الأمريكية لطب الأسرة', 'https://www.aafp.org'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      }
  ];
  const medAllied = pro('med-allied', 'مجالات صحية قريبة', 'Allied Health', 'briefcase',
    'أسنان وصيدلة وتمريض وعلاج طبيعي وتغذية علاجية: مسار لكل واحد منهم ومصادره الرسمية.',
    ['أسنان وصيدلة', 'تمريض وعلاج طبيعي', 'تغذية ومشروع']);
  medAllied.soon = false;
  medAllied.level = 'مسار كامل — من الأساس للمشروع';
  medAllied.duration = '٣ مراحل · ١١ خطوة';
  medAllied.phases = [
      {
        title: 'أسنان وصيدلة',
        note: 'تخصصين قريبين من الطب، كل واحد له مساره وتعليمه المستقل.',
        steps: [
        S('طب الأسنان: الأساس',
          'تشريح الفم والأسنان، التسوس والتهاب اللثة، والوقاية (تفريش وخيط وفلورايد). أغلب مشاكل الأسنان قابلة للوقاية، والعلاج بيكلف أضعاف الوقاية.',
          'شهر',
          L('ADA — الجمعية الأمريكية لطب الأسنان', 'https://www.ada.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('طب الأسنان: التخصصات',
          'علاج الجذور، التقويم، جراحة الفم، تركيبات وتعويضات، وأسنان الأطفال. كل تخصص له سنين تدريب إضافية بعد البكالوريوس.',
          '٣ أسابيع',
          L('ADA — الجمعية الأمريكية لطب الأسنان', 'https://www.ada.org'),
          L('MSD Manual — المرجع الطبي الاحترافي', 'https://www.msdmanuals.com/professional')),
        S('الصيدلة: الدواء من المصنع للمريض',
          'الصيدلي هو آخر حلقة قبل المريض: الجرعة، التداخلات، طريقة الاستخدام، والبدائل. في مصر التسجيل والترخيص مسؤولية هيئة الدواء المصرية (EDA).',
          'شهر',
          L('APhA — الجمعية الأمريكية للصيادلة', 'https://www.pharmacist.com'),
          L('هيئة الدواء المصرية (EDA)', 'https://www.edaegypt.gov.eg/')),
        S('الصيدلة الإكلينيكية',
          'متابعة العلاج في المستشفى مع الفريق الطبي: جرعات حسب وظائف الكلى، متابعة الفعالية والأعراض الجانبية، والتثقيف الدوائي للمريض.',
          '٣ أسابيع',
          L('APhA — الجمعية الأمريكية للصيادلة', 'https://www.pharmacist.com'),
          L('OpenStax: Pharmacology', 'https://openstax.org/details/books/pharmacology'))
        ]
      },
      {
        title: 'تمريض وعلاج طبيعي',
        note: 'التخصصين دول هما أكتر ناس بتقضي وقت مع المريض، ومسؤوليتهم كبيرة.',
        steps: [
        S('التمريض: الأساسيات',
          'العلامات الحيوية، النظافة، الوقاية من قرح الفراش، إعطاء الأدوية بأمان، والتوثيق. أخطاء التمريض أغلبها بيتمنع بقوائم تحقق بسيطة.',
          'شهر',
          L('ANA — الجمعية الأمريكية للتمريض', 'https://www.nursingworld.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('التمريض: الرعاية الحرجة والمجتمعية',
          'رعاية المريض الحرج، إدارة الأجهزة والخطوط، والتثقيف الصحي في المجتمع. التمريض هو اللي بيلاحظ التغيّر الأول.',
          'شهر',
          L('ANA — الجمعية الأمريكية للتمريض', 'https://www.nursingworld.org'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics')),
        S('العلاج الطبيعي: التقييم والتأهيل',
          'تقييم الحركة والقوة والمدى، وخطة تمارين تدريجية. التأهيل بعد الجراحة أو السكتة هو اللي بيرجّع الوظيفة.',
          'شهر',
          L('APTA — الجمعية الأمريكية للعلاج الطبيعي', 'https://www.apta.org'),
          L('Physiopedia — مرجع العلاج الطبيعي', 'https://www.physio-pedia.com/')),
        S('العلاج الطبيعي: الإصابات والأجهزة',
          'إصابات الملاعب، آلام الظهر، والعلاج المائي والكهربائي. الفرق بين ألم محتاج حركة وألم محتاج راحة هو أول قرار.',
          '٣ أسابيع',
          L('APTA — الجمعية الأمريكية للعلاج الطبيعي', 'https://www.apta.org'),
          L('Physiopedia — مرجع العلاج الطبيعي', 'https://www.physio-pedia.com/'))
        ]
      },
      {
        title: 'تغذية ومشروع',
        note: 'التغذية العلاجية بتتعامل مع الغذاء كعلاج مساعد أساسي، مش كماليات.',
        steps: [
        S('التغذية العلاجية: الأساس',
          'الطاقة والبروتين والفيتامينات والمعادن، والتغذية في السكر والكلى والكبد. حساب الاحتياج بيتغير مع المرض، مش رقم ثابت للكل.',
          'شهر',
          L('Academy of Nutrition and Dietetics — أكاديمية التغذية', 'https://www.eatright.org'),
          L('WHO — منظمة الصحة العالمية', 'https://www.who.int/health-topics')),
        S('السمنة وسوء التغذية',
          'السمنة كمشكلة طبية (مقاييس، مضاعفات، وخطة تدريجية)، وسوء التغذية اللي بيظهر في المرضى والمستشفيات. الاتنين محتاجين خطة مش نصيحة عامة.',
          '٣ أسابيع',
          L('Academy of Nutrition and Dietetics — أكاديمية التغذية', 'https://www.eatright.org'),
          L('NHS — دليل الحالات والأمراض', 'https://www.nhs.uk/conditions/')),
        S('مشروع: خطة تغذية لحالة',
          'اعمل خطة تغذية لحالة مزمنة (سكر أو كلى) بمصادر موثوقة: احتياج، وجبات، ومتابعة. ده تمرين التطبيق العملي لللي اتعلمته.',
          'أسبوعين',
          L('Academy of Nutrition and Dietetics — أكاديمية التغذية', 'https://www.eatright.org'),
          L('Cochrane — مراجعات منهجية في الطب', 'https://www.cochrane.org/'))
        ]
      }
  ];

  const professions = [
    pro('engineer', 'المهندس', 'Engineering', 'compass',
      'مدخل التخصصات: اختار تخصصك من الـ١٢ وابدأ مساره الكامل.',
      ['حاسبة وحدات وأحمال', 'قالب تقرير فني', 'مخطط مراحل المشروع']),
    doctor,
    pro('farmer', 'المزارع', 'Agriculture', 'leaf',
      'حسابات مساحة وتقاوي، وسجل موسم كامل.',
      ['حاسبة مساحة وكميات', 'قالب سجل موسم', 'خطة ري']),
    pro('employee', 'الموظف', 'Employee', 'briefcase',
      'طلبات، تقارير، وتنظيم مهام اليوم.',
      ['قالب طلب إجازة', 'تقرير أسبوعي', 'محضر اجتماع']),
    student,
    pro('plumber', 'السباك', 'Plumbing', 'wrench',
      'عروض سعر، حسابات مقاسات، وسجل عملاء.',
      ['قالب عرض سعر', 'فاتورة', 'قائمة قطع ومقاسات']),
    pro('carpenter', 'النجار', 'Carpentry', 'ruler',
      'مقاسات، تكاليف خام، وعروض سعر.',
      ['حاسبة مساحة وتكلفة', 'قالب عرض سعر', 'فاتورة']),
    pro('merchant', 'التاجر', 'Merchant', 'store',
      'فواتير، مخزون، وحسابات ربح.',
      ['فاتورة', 'حاسبة نسبة وتغير سعر', 'قالب جرد مخزون']),
    engCivil,
    engMech,
    engElec,
    engChem,
    engArch,
    engInd,
    engMecha,
    engAero,
    engPetr,
    engEnv,
    engBio,
    engMat,
    medInternal,
    medSurg,
    medPeds,
    medObgyn,
    medOrtho,
    medEyeEnt,
    medNeuroPsych,
    medDerm,
    medRadPath,
    medAnesEr,
    medFamily,
    medAllied,
    pro('fitness', 'الجيم والتغذية', 'Fitness', 'dumbbell',
      'تمارين، تغذية، وسجل وزن في مكان واحد.',
      ['حاسبة سعرات وبروتين', 'قالب سجل تمرين', 'خطة أكل اليوم'],
      ['workout-log', 'meal-plan']),
    pro('graphic', 'الجرافيك ديزاين', 'Graphic Design', 'palette',
      'الهوية البصرية، الألوان والخطوط، وتصميم البوسترات والشعارات.',
      ['أساسيات التصميم والألوان', 'الخطوط والتخطيط', 'مشروع هوية بصرية']),
    pro('motion', 'الموشن جرافيك', 'Motion Graphics', 'motion',
      'تحريك النصوص والأشكال والشعارات لفيديوهات وإعلانات.',
      ['مبادئ الحركة والتوقيت', 'التحريك بالكي فريم', 'مشروع إنترو أو إعلان قصير']),
    pro('editing', 'المونتاج', 'Video Editing', 'film',
      'قص وتركيب الفيديو والصوت والتلوين وإخراج الفيديو النهائي.',
      ['قواعد القص والإيقاع', 'الصوت والمؤثرات', 'التلوين والتصدير']),
    pro('photoedit', 'تعديل الصور والفيديو', 'Photo & Video Retouching', 'image',
      'تعديل الصور والفيديوهات: الإضاءة والألوان والريتاتش والمؤثرات.',
      ['تعديل الإضاءة والألوان', 'الريتاتش والتنظيف', 'تعديل الفيديو السريع']),
    pro('drawing', 'الرسم والتلوين', 'Drawing & Painting', 'brush',
      'من الخطوط والأشكال الأساسية لحد الظل والنور والتلوين.',
      ['الخطوط والأشكال والمنظور', 'الظل والنور', 'التلوين والألوان']),
    pro('cooking', 'الطبخ', 'Cooking', 'chef',
      'أساسيات المطبخ والوصفات وإدارة الوقت والنظافة وسلامة الأكل.',
      ['أساسيات المطبخ والسكاكين', 'طرق الطهي', 'وصفات وسلامة الغذاء']),
    pro('business', 'إدارة الأعمال', 'Business Administration', 'chart',
      'التسويق والمحاسبة الأساسية والإدارة والتخطيط لمشروع.',
      ['أساسيات الإدارة والتسويق', 'المحاسبة والتمويل', 'خطة مشروع']),
    pro('islam', 'الدين الإسلامي', 'Islamic Studies', 'book',
      'مصادر معتمدة فقط: القرآن والسنة الصحيحة وكتب أهل العلم المعروفة، وكل معلومة بمصدرها.',
      ['القرآن وتفسيره من مصادر معتمدة', 'الحديث الصحيح وشروحه', 'العقيدة والفقه من كتب أهل العلم']),
    pro('games', 'ألعاب الفيديو', 'Video Games', 'gamepad',
      'صناعة الألعاب وتصميمها واللعب كمحترف.',
      ['أساسيات تصميم الألعاب', 'المحركات: Unity وGodot وUnreal', 'مشروع لعبة صغيرة']),
    pro('anime', 'الأنمي والمانجا والمانهوا', 'Anime, Manga, Manhwa & Manhua', 'smile',
      'الأنمي الياباني، والمانجا اليابانية، والمانهوا الكورية (Manhwa) والصينية (Manhua): التاريخ والأنواع والترشيحات والرسم.',
      ['أنواع وتاريخ الأنمي والمانجا والمانهوا', 'قراءة ونقد وترشيحات', 'رسم مانجا ومانهوا']),
    pro('art3d', 'ثنائي وثلاثي الأبعاد', '2D & 3D', 'cube',
      'النمذجة والتحريك وفن الألعاب وتصميمها، ثنائي وثلاثي الأبعاد.',
      ['أساسيات 2D و3D: الأشكال والإضاءة والألوان', 'النمذجة والتحريك وفن الألعاب', 'مشروع شخصية أو مشهد أو لعبة صغيرة']),
    pro('music', 'صناعة الأغاني', 'Music Production & Songwriting', 'music',
      'الكتابة والتلحين والتسجيل والميكس.',
      ['أساسيات الموسيقى والإيقاع', 'التأليف والتوزيع', 'التسجيل والميكس']),
    pro('office', 'الأوفيس والإنتاجية', 'Office & Productivity', 'sheet',
      'Excel وWord وPowerPoint وOutlook وOneNote وAccess، وجوجل شيتس ودوكس وسلايدز، مع الاختصارات وتنظيم الشغل.',
      ['Excel من الأساس لـ Power Query وPower BI', 'Word وPowerPoint وOutlook وOneNote', 'Google Sheets وDocs وSlides وAccess واختصارات الكيبورد']),
    {
      id: 'sport',
      name: 'الرياضة',
      en: 'Sports',
      icon: 'heart',
      tagline: 'رياضات من ركوب الخيل والسباحة للكاراتيه والتزلج: قنوات رسمية لكل نوع تبدأ منها.',
      level: '١٠ رياضات',
      duration: 'قنوات عربية وأجنبية متأكد منها لكل رياضة',
      tools: TOOLS_BASIC,
      templates: ['sport-week', 'run-plan', 'sport-log', 'cv'],
      outline: ['خطة تمرين أسبوعية', 'سجل تمرين', 'قائمة معدات'],
      tips: ['إحماء ٥ دقايق قبل أي مجهود، وتمدد بعده — أهم من أي تمرين متقدم.', 'التدرّج أهم من الشدة: زود حوالي ١٠٪ في الأسبوع، مش الضعف.', 'يوم راحة على الأقل في الأسبوع، والنوم جزء من التمرين.', 'ألم حاد أو مستمر مش شد عضلي عادي: وقّف واستشير مختص.', 'اشرب قبل ما تعطش، خصوصًا في الجو الحار.'],
            phases: [
      { title: 'الأساس المشترك', note: 'قبل أي رياضة: جسم مستعد وتنفس منظم.', steps: [
        { title: 'الإحماء والمرونة', desc: 'الإحماء بيفتح المفاصل ويرفع الحرارة قبل المجهود، والتمدد بعده بيقلل الشد. ابدأ بـ٥ دقايق حركة خفيفة وتمدد للجزء اللي هتشتغل عليه.', time: 'أسبوعين', links: [{ name: 'Yoga With Adriene', url: 'https://www.youtube.com/channel/UCFKE7WVJfvaHW5q283SxchA' }, { name: 'Karama Yoga', url: 'https://www.youtube.com/channel/UCP9wknPaekzfeVLzazVKh_A' }] },
        { title: 'التنفس والإيقاع والتحمل', desc: 'التنفس المنتظم هو اللي بيحدد لسه تقدر تكمل ولا لأ. اتعلم تتنفس بإيقاع ثابت وانت بتبذل مجهود، وابدأ بمجهود تقدر تتكلم معاه.', time: 'أسبوعين', links: [{ name: 'James Dunne', url: 'https://www.youtube.com/channel/UCEBjuHm_Z6hz8Q6C_dm8bSg' }, { name: 'Yassine Running', url: 'https://www.youtube.com/channel/UCOVeS-7hWh8Xh4RQ6R3sYlA' }] }
      ] },
      { title: 'ابدأ في رياضتك', note: 'لكل رياضة أول خطوة مختلفة — دي البداية في الأنواع العشرة.', steps: [
        { title: 'ركوب الخيل', desc: 'ابدأ بالتعامل مع الحصان من الأرض: التمسيد ورباط الرسن وتنضيف السرج، وبعدها الوقوف والتوازن على ظهره خطوة، وبعدها الخطوات والتحكم في اللجام.', time: 'شهر', links: [{ name: 'النصري', url: 'https://www.youtube.com/channel/UC2Yb2bVUqR-qyHQuJNtxG4A' }, { name: 'أسطبل فهد للخيل العربية', url: 'https://www.youtube.com/channel/UCVjeI-vFkSSderQL79Jx5fA' }, { name: 'Carmella Abel', url: 'https://www.youtube.com/channel/UCKwMw0JXdRYzXtO6QzEx-9g' }] },
        { title: 'السباحة', desc: 'ابدأ بالتأقلم مع الماء والطفو، وبعدها التنفس الجانبي، وبعدها الجلطة (الفري ستايل) والظهر. متبدأش بالمسافات قبل ما التنفس يبقى مظبوط.', time: 'شهر', links: [{ name: 'SWIM WELL', url: 'https://www.youtube.com/channel/UC9rNsvAcWRh5QIRkPFdhwLg' }, { name: 'Marwan Elbaroudy', url: 'https://www.youtube.com/channel/UCsjcUFY2PmPQQEXC2CCzAog' }, { name: 'Go Deeper', url: 'https://www.youtube.com/channel/UCfwbOaPu5rFWEVZWnYPslJg' }] },
        { title: 'كرة القدم', desc: 'اللمسة الأولى والتحكم في الكرة قبل المهارات، وبعدها التمرير والتحرك من غير كرة، وبعدها التسديد والمهارات.', time: 'شهرين', links: [{ name: 'عمرو شوقي', url: 'https://www.youtube.com/channel/UCEPt_IWibAy0Y8uP9KWSccA' }, { name: 'AllAttack', url: 'https://www.youtube.com/channel/UC0Ik25PHaiHCbfGrzu-lBFQ' }, { name: 'Unisport', url: 'https://www.youtube.com/channel/UC5SQGzkWyQSW_fe-URgq7xw' }] },
        { title: 'كرة السلة', desc: 'الوقفة والتحكم في الكرة بالاتنين، وبعدها التصويب من قريب، وبعدها الحركة بالكرة والتوقف والتصويب.', time: 'شهرين', links: [{ name: 'Abdi basket', url: 'https://www.youtube.com/channel/UCdtiqtILgnnrnpG55BGqF7Q' }, { name: 'ILoveBasketballTV', url: 'https://www.youtube.com/channel/UCgP1mu1UXba9r2owhCHo--g' }, { name: 'ShotMechanics', url: 'https://www.youtube.com/channel/UCqjq2Zq6QUwpDR45Ns89YDw' }] },
        { title: 'الكاراتيه والفنون القتالية', desc: 'ابدأ بالوقفات (الزنكوتسو داتشي) واللكمة المستقيمة، وبعدها الكاتا الأولى، وبعدها الكوميتيه مع شريك.', time: 'شهرين', links: [{ name: 'مركز الفاتح الرياضي', url: 'https://www.youtube.com/channel/UCdZIn_sNS4GhH0pFVkJrpoQ' }, { name: 'Amjed Mahyoub', url: 'https://www.youtube.com/channel/UCCryTtuhBZFHNdVa7S6ieUQ' }, { name: 'karate professional', url: 'https://www.youtube.com/channel/UC7k-kmjmZZEStZ7KpxDMfCA' }] },
        { title: 'الملاكمة', desc: 'الوقفة والخطوة واللكمة المستقيمة (الجاب) قبل أي كومبينيشن، وبعدها الدفاع والتحرك، وبعدها التمرين على الكيس.', time: 'شهرين', links: [{ name: 'أحمد سلامة FiTSplitz', url: 'https://www.youtube.com/channel/UCIZQME6sv62JYPYx-JNXd4w' }, { name: 'Precision Striking', url: 'https://www.youtube.com/channel/UC4PwJo76WpTOk-3N8dazt1A' }, { name: 'Skillr Boxing', url: 'https://www.youtube.com/channel/UCczcxCUOJu9agXPKQcTa2RQ' }] },
        { title: 'التنس', desc: 'الإمساك بالمضرب والضربة الأمامية، وبعدها الخلفية، وبعدها الإرسال. التمرين على الحيطة بيبني التحكم أسرع من الملعب في البداية.', time: 'شهرين', links: [{ name: 'Aziz Tennis', url: 'https://www.youtube.com/channel/UCZNILGrKm4v8k6ae5LDxVFw' }, { name: 'Essential Tennis', url: 'https://www.youtube.com/channel/UCeCmnibUIaXUI1WEbUO7lVw' }, { name: 'Intuitive Tennis', url: 'https://www.youtube.com/channel/UCtak3C1t8k3u8CVzVGYvemA' }] },
        { title: 'الجري والماراثون', desc: 'ابدأ بالجري البطيء اللي تقدر تتكلم وانت بتجري (نصف ساعة ٣ مرات في الأسبوع)، وبعدها شكل الجري الصح، وبعدها المسافات.', time: 'شهر', links: [{ name: 'Yassine Running', url: 'https://www.youtube.com/channel/UCOVeS-7hWh8Xh4RQ6R3sYlA' }, { name: 'James Dunne', url: 'https://www.youtube.com/channel/UCEBjuHm_Z6hz8Q6C_dm8bSg' }, { name: 'Ben Parkes', url: 'https://www.youtube.com/channel/UCZPqG0yh_xPm2AyLjffbDvw' }] },
        { title: 'اليوغا والتمدد', desc: 'ابدأ بوضعيات الوقوف الأساسية مع التنفس، وبعدها تمدد الظهر والحوض، وبعدها التسلسلات (فلو) الأطول.', time: 'شهر', links: [{ name: 'Karama Yoga', url: 'https://www.youtube.com/channel/UCP9wknPaekzfeVLzazVKh_A' }, { name: 'Yoga With Adriene', url: 'https://www.youtube.com/channel/UCFKE7WVJfvaHW5q283SxchA' }, { name: 'Yoga with Kassandra', url: 'https://www.youtube.com/channel/UCX32D3gKXENrhOXdZjWWtMA' }] },
        { title: 'التزلج على الجليد', desc: 'الوقفة والتوازن والفرملة (شكل البيتزا) على منحدر هادي، وبعدها الانعطاف، وبعدها المنحدرات والسرعة.', time: 'شهر', links: [{ name: 'Alpine Tutorials', url: 'https://www.youtube.com/channel/UCX9eQazPI3uB9OHG7cKZ_ow' }, { name: 'Stomp It Tutorials', url: 'https://www.youtube.com/channel/UC1Ho5YvHCtyReazatbhBowA' }, { name: 'Maison Sport', url: 'https://www.youtube.com/channel/UCee2z4tQp6bgG5bff-KKUXa' }] }
      ] }
      ]
    },
    {
      id: 'skills',
      name: 'مهارات',
      en: 'Skills',
      icon: 'spark',
      tagline: 'مهارات تتعلمها لوحدك: ذاكرة وكود مورس، وبقاء في البرية والاتجاهات.',
      level: 'مهارات فردية',
      duration: 'قنوات متأكد منها',
      tools: TOOLS_BASIC,
      templates: ['morse-card', 'memory-drill', 'trip-kit', 'cv'],
      outline: ['تمرين ذاكرة يومي', 'جدول كود مورس', 'قائمة معدات رحلة'],
      tips: ['الذاكرة بتتحسن بالربط (قصة أو مكان) مش بالتكرار الغاشم.', '١٠ دقايق كل يوم أحسن من ساعة مرة في الأسبوع.', 'مورس: ابدأ بالحروف الشائعة واربط كل حرف بإيقاع.', 'قبل أي رحلة: قول لشخص وين رايح وامتى راجع، وخد خريطة أوفلاين.', 'النباتات البرية: متكلش حاجة مش متأكد منها ١٠٠٪.'],
            phases: [
      { title: 'الذاكرة وكود مورس', note: 'مهارتين مختلفتين: واحدة بتتمرن بالتكرار، والتانية بالنمط.', steps: [
        { title: 'تمارين الذاكرة', desc: 'الذاكرة بتتبني بالربط مش بالحفظ الغاشم: اربط كل عنصر بصورة أو مكان، وابدأ بـ١٠ عناصر وارفع العدد كل مرة.', time: 'أسبوعين', links: [{ name: 'Nelson Dellis', url: 'https://www.youtube.com/channel/UCnINhoHWuVjUDXp7dav5e3A' }] },
        { title: 'كود مورس', desc: 'ابدأ بالحروف الأكثر استخدامًا، واربط كل حرف بإيقاع، وبعدها كلمات كاملة، وبعدها اسمع وأكتب.', time: 'أسبوعين', links: [{ name: 'Nelson Dellis', url: 'https://www.youtube.com/channel/UCnINhoHWuVjUDXp7dav5e3A' }] }
      ] },
      { title: 'البقاء في البرية والاتجاهات', note: 'الترتيب بيوفر وقت ومجهود: مأوى، ماء، نار، أكل.', steps: [
        { title: 'الاتجاهات والملاحة', desc: 'اعرف الشمال من غير بوصلة (النجم القطبي والشمس)، واقرا الخريطة، وقدّر المسافة بخطواتك.', time: 'أسبوع', links: [{ name: 'AlfieAesthetics', url: 'https://www.youtube.com/channel/UC2TXg45Dbt2de8auakllW8g' }] },
        { title: 'البقاء في البرية', desc: 'الأولويات: مأوى، ماء، نار، وبعدهم أكل. اتعلم النباتات الصالحة للأكل بحذر ومن مصدر متخصص، ومتكلش حاجة مش متأكد منها.', time: 'أسبوعين', links: [{ name: 'AlfieAesthetics', url: 'https://www.youtube.com/channel/UC2TXg45Dbt2de8auakllW8g' }] }
      ] }
      ]
    }
  ];

  /* ============================================================
     القوالب — بتظهر حسب اللي كل مجال بيطلبه
     ============================================================ */
  const TEMPLATES = {
    'readme': {
      title: 'README لمشروع',
      desc: 'الملف اللي أي حد بيفتحه أول حاجة في مستودعك.',
      filename: 'README.md',
      body: `# اسم المشروع

وصف سطر واحد: المشروع ده بيعمل إيه ولمين.

## المميزات
- ميزة ١
- ميزة ٢

## التقنيات
HTML · CSS · JavaScript

## التشغيل محليًا
\`\`\`bash
git clone https://github.com/USER/REPO.git
cd REPO
# افتح index.html في المتصفح
\`\`\`

## هيكل المشروع
| مسار | الوظيفة |
| --- | --- |
| index.html | الصفحة الرئيسية |
| style.css | التنسيق |
| app.js | المنطق |

## لقطات
ضع صورة هنا

## الترخيص
MIT
`
    },
    'project-plan': {
      title: 'خطة مشروع',
      desc: 'تقسيم الشغل لمراحل بمهام ومواعيد قبل ما تبدأ.',
      filename: 'project-plan.md',
      body: `# خطة مشروع: [الاسم]

## الهدف
[جملة واحدة: المشروع بيحل إيه]

## النطاق
- داخل النطاق: …
- خارج النطاق: …

## المراحل
| المرحلة | المهام | المدة | الحالة |
| --- | --- | --- | --- |
| ١. التحليل | متطلبات، مستخدمين | ٣ أيام | ⬜ |
| ٢. التصميم | واجهات، بيانات | ٤ أيام | ⬜ |
| ٣. التنفيذ | كود، اختبار | ٢ أسابيع | ⬜ |
| ٤. الإطلاق | نشر، توثيق | ٣ أيام | ⬜ |

## المخاطر
- خطر: … / خطة التعامل: …

## معيار النجاح
- [ ] المستخدم يقدر يعمل [الحاجة الأساسية]
- [ ] الشغل منشور بلينك
`
    },
    'cv': {
      title: 'سيرة ذاتية',
      desc: 'قالب CV نظيف بالإنجليزي، مناسب لأول شغل أو تدريب.',
      filename: 'cv.md',
      body: `# الاسم الكامل
City, Egypt · phone · email · github.com/user · portfolio

## Summary
Self-taught developer focused on [field]. Building [type of projects] with [stack].

## Skills
- Languages: JavaScript, Python, HTML, CSS
- Tools: Git, GitHub, VS Code, Linux
- Concepts: REST APIs, responsive design, OOP

## Projects
### Project name — link
Short line: what it does and the stack. One measurable result.
### Project name — link
Short line: what it does and the stack.

## Education
Secondary school — Egyptian Baccalaureate (expected 20XX)
Self-study: CS50x, freeCodeCamp, [course]

## Certificates
- JavaScript Level 1 & 2
- Cisco Networking Basics
- IBM SkillsBuild
`
    },
    'pentest-report': {
      title: 'تقرير اختبار اختراق',
      desc: 'الشكل اللي العميل بيتوقع يقرأه: ملخص، ثغرات، وخطوات إصلاح.',
      filename: 'pentest-report.md',
      body: `# تقرير اختبار اختراق

- العميل: …
- النطاق: … (مصرح بيه كتابةً من … بتاريخ …)
- المدة: من … إلى …
- الفريق: …

## الملخص التنفيذي
ثلاث جمل: إيه اللي اتلاقى، قد إيه خطير، وإيه أول حاجة تتعمل.

## جدول الثغرات
| # | الثغرة | الخطورة | CVSS | الحالة |
| --- | --- | --- | --- | --- |
| 1 | … | حرجة | 9.8 | مفتوحة |

## تفاصيل كل ثغرة
### 1. [اسم الثغرة]
- الوصف:
- المكان: URL / endpoint
- خطوات إعادة الإنتاج: 1) … 2) …
- الأثر:
- الإصلاح المقترح:
- المراجع: OWASP / CWE

## ملاحظات عامة
- ما تم اختباره
- ما لم يتم اختباره ولماذا
- القيود

> كل الاختبارات تمت داخل نطاق مصرح بيه. ممنوع النشر أو المشاركة بدون إذن.
`
    },
    'security-checklist': {
      title: 'قائمة تأمين تطبيق',
      desc: 'تشيك ليست سريعة قبل ما تنشر أي تطبيق ويب.',
      filename: 'security-checklist.md',
      body: `# قائمة تأمين قبل النشر

## المصادقة
- [ ] كلمات السر متخزنة بـ hash قوي (bcrypt/argon2)
- [ ] تحقق من قوة كلمة السر
- [ ] حد لمحاولات الدخول
- [ ] جلسات بتقفل بعد وقت
- [ ] 2FA للمستخدمين المهمين

## المدخلات
- [ ] كل مدخل متحقق منه على السيرفر
- [ ] استعلامات SQL بـ parameterized فقط
- [ ] تنقية أي HTML من المستخدم (XSS)
- [ ] حد لحجم الملفات المرفوعة ونوعها

## النقل والإعداد
- [ ] HTTPS فقط + HSTS
- [ ] كوكيز Secure + HttpOnly + SameSite
- [ ] مفاتيح API في متغيرات بيئة مش في الكود
- [ ] رسائل الخطأ مش بتكشف تفاصيل داخلية
- [ ] نسخ احتياطي مجرب فعليًا

## المراقبة
- [ ] تسجيل للأحداث المهمة
- [ ] تنبيه على سلوك غريب
- [ ] خطة استجابة للحوادث
`
    },
    'ml-experiment': {
      title: 'سجل تجربة موديل',
      desc: 'توثيق كل تجربة ML عشان تقدر ترجع وتقارن.',
      filename: 'experiment-log.md',
      body: `# تجربة: [الاسم] — #001

## السؤال
إيه اللي بتحاول تعرفه في التجربة دي؟

## البيانات
- المصدر:
- الحجم: … صف / … عمود
- التنظيف اللي اتعمل:
- تقسيم: train 70% / val 15% / test 15%

## الموديل
- النوع:
- أهم الهايبر بارامترز:
- وقت التدريب:

## النتائج
| المقياس | Train | Val | Test |
| --- | --- | --- | --- |
| Accuracy | | | |
| F1 | | | |

## الملاحظات
- إيه اللي اشتغل:
- إيه اللي فشل:
- التجربة الجاية:
`
    },
    'dataset-card': {
      title: 'بطاقة مجموعة بيانات',
      desc: 'وصف مختصر للداتا قبل ما حد يستخدمها (أو انت بعد شهر).',
      filename: 'dataset-card.md',
      body: `# Dataset Card

## الوصف
الداتا دي فيها إيه، ومصدرها إيه، واتجمعت إمتى.

## الحجم
- عدد الصفوف:
- عدد الأعمدة:
- حجم الملف:

## الأعمدة
| العمود | النوع | الوصف | ناقص؟ |
| --- | --- | --- | --- |

## جودة البيانات
- القيم الناقصة:
- التكرار:
- القيم الشاذة:

## الاستخدام
- مناسب لـ:
- غير مناسب لـ:
- اعتبارات خصوصية:
`
    },
    'network-doc': {
      title: 'توثيق شبكة',
      desc: 'مستند واحد يوصف الشبكة كلها: أجهزة، عناوين، وVLANs.',
      filename: 'network-documentation.md',
      body: `# توثيق شبكة: [الاسم]

## نظرة عامة
عدد المباني/الطوابق، عدد المستخدمين، والخدمات الأساسية.

## الأجهزة
| الجهاز | النوع | الموديل | الموقع | IP الإدارة |
| --- | --- | --- | --- | --- |

## VLANs
| VLAN | الاسم | الشبكة | البوابة | الاستخدام |
| --- | --- | --- | --- | --- |

## الراوتنج
- بروتوكول:
- الشبكات المعلنة:
- الراوت الافتراضي:

## الخدمات
- DNS:
- DHCP:
- NTP:

## الأمان
- ACLs:
- Port security:
- سياسة النسخ الاحتياطي للإعدادات:

## التغييرات
| التاريخ | التغيير | نفّذه | تم اختباره |
| --- | --- | --- | --- |
`
    },
    'ip-plan': {
      title: 'خطة عناوين IP',
      desc: 'توزيع عناوين منظم قبل ما تبدأ التوصيل.',
      filename: 'ip-plan.md',
      body: `# خطة عناوين IP

## الشبكة الأم
192.168.0.0 /16 — مثال، عدّلها

## التوزيع
| القسم | الشبكة | القناع | المدى | عدد الأجهزة |
| --- | --- | --- | --- | --- |
| إدارة | 192.168.10.0 | /24 | .1 – .254 | 254 |
| طابق ١ | 192.168.20.0 | /24 | .1 – .254 | 254 |
| سيرفرات | 192.168.50.0 | /28 | .1 – .14 | 14 |

## عناوين ثابتة
| الجهاز | IP | MAC |
| --- | --- | --- |

## محجوز
- .1 البوابة
- .2 – .9 أجهزة شبكة
- .250 – .254 احتياطي
`
    },
    'cv-ar': {
      title: 'سيرة ذاتية (عربي)',
      desc: 'نفس القالب لكن بالعربي، جاهز للتعديل.',
      filename: 'cv-ar.md',
      body: `# الاسم الكامل
المدينة، مصر · الموبايل · الإيميل · لينك البورتفوليو

## نبذة
طالب/مطور بيشتغل على [المجال]، بنى [عدد] مشاريع بـ [التقنيات].

## المهارات
- لغات: …
- أدوات: …
- مفاهيم: …

## المشاريع
### اسم المشروع — اللينك
سطر واحد: بيعمل إيه وبأي تقنيات. وأي نتيجة رقمية.

## التعليم
… 

## الشهادات
- …
`
    },
    'meeting-notes': {
      title: 'محضر اجتماع',
      desc: 'قرارات ومهام واضحة، مش كلام مكتوب.',
      filename: 'meeting-notes.md',
      body: `# محضر اجتماع

- التاريخ:
- الحضور:
- الغائب:
- الموضوع:

## النقاط
1. …
2. …

## القرارات
| القرار | المسؤول | الموعد |
| --- | --- | --- |

## مهام متابعة
- [ ] … — [الاسم] — [التاريخ]
- [ ] … — [الاسم] — [التاريخ]

## الاجتماع القادم
… — … — …
`
    },
    'study-plan': {
      title: 'خطة مذاكرة',
      desc: 'جدول أسبوعي واقعي بمراجعة، مش طموح بلا تنفيذ.',
      filename: 'study-plan.md',
      body: `# خطة مذاكرة

## الهدف
الامتحان/المهارة: … — التاريخ: …

## الوقت المتاح
| اليوم | الساعة | المادة | النوع |
| --- | --- | --- | --- |
| السبت | 6 – 7:30 م | | مذاكرة جديدة |
| الأحد | 6 – 7 م | | مراجعة |

## قواعد
- جلسة ٢٥ دقيقة + ٥ راحة
- مفيش موبايل في الجلسة
- آخر ١٠ دقايق تلخيص بكلامك

## مراجعة
- [ ] مراجعة يوم ١
- [ ] مراجعة بعد أسبوع
- [ ] امتحان تجريبي
`
    },
    'weekly-report': {
      title: 'تقرير أسبوعي',
      desc: 'تقرير قصير للمدير: اتعمل إيه، إيه اللي واقف، وإيه الجاي.',
      filename: 'weekly-report.md',
      body: `# تقرير أسبوعي — [الاسم]

الأسبوع: من … إلى …

## تم إنجازه
- …
- …

## قيد التنفيذ
| المهمة | النسبة | الملاحظة |
| --- | --- | --- |

## معوقات
- … (ومحتاج إيه عشان تتحل)

## الأسبوع القادم
- …
- …
`
    },
    'invoice': {
      title: 'فاتورة / عرض سعر',
      desc: 'فاتورة بسيطة بالبنود والإجمالي، تقدر تطبعها.',
      filename: 'invoice.md',
      body: `# فاتورة

- رقم الفاتورة:
- التاريخ:
- العميل:
- الموبايل:

## البنود
| # | البند | الكمية | السعر | الإجمالي |
| --- | --- | --- | --- | --- |
| 1 | | | | |
| 2 | | | | |

- الإجمالي: …
- خصم: …
- الصافي: …

## الشروط
- طريقة الدفع:
- مدة التنفيذ:
- الضمان:
`
    },
    'inventory': {
      title: 'جرد مخزون',
      desc: 'جدول بسيط للمخزون والحد الأدنى والربح.',
      filename: 'inventory.md',
      body: `# جرد المخزون

التاريخ: …

| الصنف | الكمية | سعر الشراء | سعر البيع | الحد الأدنى | الحالة |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## حركة الشهر
- مبيعات:
- مشتريات:
- ربح تقديري:
`
    },
    'leave-request': {
      title: 'طلب إجازة',
      desc: 'نموذج طلب إجازة رسمي وقصير.',
      filename: 'leave-request.md',
      body: `# طلب إجازة

- الاسم:
- القسم:
- الوظيفة:
- نوع الإجازة: سنوية / مرضية / عارضة
- من تاريخ: … إلى: …
- عدد الأيام:
- الشخص اللي هيغطي شغلي:

## السبب
…

## الموافقة
- المدير المباشر: … التوقيع: …
- الموارد البشرية: … التوقيع: …
`
    },
    'patient-followup': {
      title: 'متابعة مريض',
      desc: 'ورقة متابعة مختصرة: شكوى، قياسات، وخطة.',
      filename: 'patient-followup.md',
      body: `# متابعة مريض

- الاسم:
- السن:
- التاريخ:

## الشكوى
…

## القياسات
| القياس | القيمة | التاريخ |
| --- | --- | --- |
| الضغط | | |
| النبض | | |
| الحرارة | | |
| الوزن | | |

## الملاحظات
…

## الخطة والموعد القادم
…
`
    },
    'season-log': {
      title: 'سجل موسم',
      desc: 'تسجيل كل عملية في الموسم: تاريخ، تكلفة، ونتيجة.',
      filename: 'season-log.md',
      body: `# سجل موسم

المحصول: … — المساحة: … — من … إلى …

| التاريخ | العملية | التكلفة | ملاحظات |
| --- | --- | --- | --- |
| | حرث | | |
| | تقاوي | | |
| | ري | | |
| | تسميد | | |
| | حصاد | | |

## الحساب النهائي
- إجمالي التكلفة:
- الإنتاج:
- سعر البيع:
- الربح:
`
    },
    'sport-week': {
      title: 'جدول تمرين أسبوعي',
      desc: 'أسبوع كامل بأنواع التمرين والراحة، تعدله على مقاسك.',
      filename: 'weekly-training.md',
      body: `# جدول تمرين أسبوعي

الأسبوع: من … إلى …

| اليوم | النوع | المدة | الشدة | ملاحظات |
| --- | --- | --- | --- | --- |
| السبت | قوة | ٤٥ د | متوسطة |  |
| الأحد | كارديو خفيف | ٣٠ د | خفيفة |  |
| الاثنين | راحة | — | — |  |
| الثلاثاء | مهارة (رياضتك) | ٤٥ د | متوسطة |  |
| الأربعاء | كارديو | ٣٠ د | متوسطة |  |
| الخميس | مرونة وتمدد | ٢٠ د | خفيفة |  |
| الجمعة | راحة | — | — |  |

## قواعد
- يوم راحة على الأقل بين كل يومين شدة عالية.
- إحماء ٥ دقايق قبل أي مجهود، وتمدد بعده.
- ألم حاد أو مستمر مش شد عضلي عادي: وقّف واستشير مختص.
`
    },
    'run-plan': {
      title: 'خطة جري ٨ أسابيع',
      desc: 'من الصفر لحد ٣٠ دقيقة جري متواصل، ٣ حصص في الأسبوع.',
      filename: 'run-plan-8w.md',
      body: `# خطة جري ٨ أسابيع

٣ حصص في الأسبوع، ويوم راحة بينهم. كل حصة تبدأ بمشي ٥ دقايق.

| الأسبوع | الحصة | جري | مشي | التكرار |
| --- | --- | --- | --- | --- |
| ١ | ٣ | ١ د | ٢ د | ٨ مرات |
| ٢ | ٣ | ٢ د | ٢ د | ٦ مرات |
| ٣ | ٣ | ٣ د | ٢ د | ٥ مرات |
| ٤ | ٣ | ٥ د | ٢ د | ٤ مرات |
| ٥ | ٣ | ٨ د | ٢ د | ٣ مرات |
| ٦ | ٣ | ١٠ د | ١ د | ٣ مرات |
| ٧ | ٣ | ١٥ د | ١ د | ٢ مرات |
| ٨ | ٣ | ٣٠ د متواصل | — | مرة |

## ملاحظات
- الجري البطيء اللي تقدر تتكلم وانت بتجري هو السرعة الصح في البداية.
- لو أسبوع صعب، كرره بدل ما تزود.
- الألم في الصدر أو الدوخة: وقّف فورًا.
`
    },
    'sport-log': {
      title: 'سجل تمرين',
      desc: 'ورقة واحدة تسجل فيها كل حصة ومقاس تقدمك.',
      filename: 'training-log.md',
      body: `# سجل تمرين

| التاريخ | الرياضة | المدة | الشدة | المسافة/المجموعات | الإحساس بعد التمرين |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |
|  |  |  |  |  |  |
|  |  |  |  |  |  |

## كل ٤ أسابيع
- أعلى رقم وصلت له:
- الحاجة اللي اتحسنت:
- الحاجة اللي لسه محتاجة شغل:
`
    },
    'morse-card': {
      title: 'بطاقة مورس المرجعية',
      desc: 'الحروف والأرقام بكود مورس في صفحة واحدة.',
      filename: 'morse-card.md',
      body: `# كود مورس — بطاقة مرجعية

النقطة (·) إشارة قصيرة، والشرطة (−) إشارة طويلة.

| حرف | مورس | حرف | مورس |
| --- | --- | --- | --- |
| A | ·− | N | −· |
| B | −··· | O | −−− |
| C | −·−· | P | ·−−· |
| D | −·· | Q | −−·− |
| E | · | R | ·−· |
| F | ··−· | S | ··· |
| G | −−· | T | − |
| H | ···· | U | ··− |
| I | ·· | V | ···− |
| J | ·−−− | W | ·−− |
| K | −·− | X | −··− |
| L | ·−·· | Y | −·−− |
| M | −− | Z | −−·· |

| رقم | مورس |
| --- | --- |
| 1 | ·−−−− |
| 2 | ··−−− |
| 3 | ···−− |
| 4 | ····− |
| 5 | ····· |
| 6 | −···· |
| 7 | −−··· |
| 8 | −−−·· |
| 9 | −−−−· |
| 0 | −−−−− |

## إشارات
- SOS: ··· −−− ···
- نهاية الرسالة: ·−·−· 
`
    },
    'memory-drill': {
      title: 'جدول تدريب ذاكرة',
      desc: 'تمرين يومي ١٠ دقايق: قائمة عناصر وربطها بقصة.',
      filename: 'memory-drill.md',
      body: `# تدريب ذاكرة — ١٠ دقايق

## التمرين
1. اكتب ١٠ عناصر عشوائية.
2. اربط كل عنصر باللي بعده بصورة غريبة أو قصة قصيرة.
3. غطي القايمة واكتب اللي فاكره.
4. سجل النتيجة وارفع العدد لما توصل ١٠/١٠.

| اليوم | العدد | الصح | الوقت |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |

## أنواع الربط
- قصر الذاكرة: حط كل عنصر في مكان في بيتك.
- القصة: خلي العناصر تتفاعل مع بعض.
- الأرقام: حوّل الأرقام لصور ثابتة عندك.
`
    },
    'trip-kit': {
      title: 'قائمة معدات رحلة',
      desc: 'تشيك ليست قبل الخروج: ماء، مأوى، نار، اتجاهات.',
      filename: 'trip-kit.md',
      body: `# قائمة معدات رحلة

## قبل الخروج
- [ ] قولت لشخص وين رايح وامتى راجع.
- [ ] خريطة أوفلاين أو خريطة ورقية + بوصلة.
- [ ] بطارية كاملة وباور بانك.
- [ ] توقعات الطقس اتقرأت.

## الأساسيات
- [ ] ماء يكفي أطول من الخطة.
- [ ] مأوى (جاكيت/غطاء حراري).
- [ ] ولاعة أو قداحة (نار).
- [ ] سكينة صغيرة.
- [ ] إسعافات أولية.
- [ ] أكل خفيف عالي الطاقة.
- [ ] صفارة أو وسيلة تنبيه.

## بعد الرجوع
- [ ] راجع اللي استخدمته واللي ناقص.
`
    },
  };

  /* --- أيقونات جديدة --- */
  const NEW_ICONS = {
    wand: '<path d="M5 19 15.5 8.5"/><path d="M13.2 6.2l4.6 4.6"/><path d="M17.5 3.5v2M20.5 6.5h-2M18.6 11l1.4 1.4M14.6 3.4 13.2 2"/>',
    brain: '<circle cx="5.5" cy="7" r="2"/><circle cx="5.5" cy="17" r="2"/><circle cx="18" cy="12" r="2.2"/><circle cx="11.5" cy="12" r="1.6"/><path d="M7.3 7.7 10 11M7.3 16.3 10 13M13.1 12h2.7"/>',
    flag: '<path d="M6 3.5v17"/><path d="M6 5.2h11.2l-2.4 3.7 2.4 3.7H6z"/>',
    server: '<rect x="3.5" y="4.5" width="17" height="6" rx="1.6"/><rect x="3.5" y="13.5" width="17" height="6" rx="1.6"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h4M11 16.5h4"/>',
    plug: '<path d="M9 3v4M15 3v4"/><path d="M6.5 7h11v3.2a5.5 5.5 0 0 1-11 0z"/><path d="M12 15.7V21"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.4v2.3M12 18.3v2.3M4.7 7.7l2 1.2M17.3 15.1l2 1.2M4.7 16.3l2-1.2M17.3 8.9l2-1.2"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4 20 20"/>',
    dumbbell: '<path d="M4 9.5v5M6.8 7.5v9M17.2 7.5v9M20 9.5v5M6.8 12h10.4"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-.9 2-1.8 0-1.3-1.2-1.5-1.2-2.7 0-1 .8-1.7 1.9-1.7H17a3.5 3.5 0 0 0 3.5-3.5C20.5 6.7 16.8 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1.1"/><circle cx="10.5" cy="7.3" r="1.1"/><circle cx="15" cy="7.8" r="1.1"/>',
    motion: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.7v6.6l5.4-3.3z"/>',
    film: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v14M16 5v14M3.5 9.5H8M3.5 14.5H8M16 9.5h4.5M16 14.5h4.5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.7"/><path d="m4 17 5-4.5 3.5 3 3-2.5 4.5 4"/>',
    brush: '<path d="M18.5 3.5 10 12l2 2 8.5-8.5a1.4 1.4 0 0 0-2-2z"/><path d="M9 13c-2.2 0-3.5 1.5-3.5 3.5 0 1.2-.8 2.6-2 3.5 3.5.5 8-.3 8-4"/>',
    chef: '<path d="M7 11.5a3.6 3.6 0 0 1 .8-7 4.2 4.2 0 0 1 8.4 0 3.6 3.6 0 0 1 .8 7z"/><path d="M7 11.5V20h10v-8.5M7 16h10"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    book: '<svg viewBox="0 0 24 24"><path d="M12 6.5C10.3 5.2 8 4.7 4.5 5v13c3.5-.3 5.8.2 7.5 1.5 1.7-1.3 4-1.8 7.5-1.5V5c-3.5-.3-5.8.2-7.5 1.5z"/><path d="M12 6.5v13"/></svg>',
    gamepad: '<rect x="3" y="7.5" width="18" height="10" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><circle cx="15" cy="11.5" r=".9"/><circle cx="17.5" cy="13.5" r=".9"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1 1.6 2.2 2.3 3.5 2.3s2.5-.7 3.5-2.3"/><path d="M9 9.5v1M15 9.5v1"/>',
    cube: '<path d="M12 3.5 4.5 7.8v8.4L12 20.5l7.5-4.3V7.8z"/><path d="M4.8 8 12 12.2 19.2 8M12 12.2v8"/>',
    music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
    sheet: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.2 4.5v15M14.8 4.5v15"/>'
  };

  Object.keys(NEW_ICONS).forEach(k => {
    if (NEW_ICONS[k].indexOf('<svg') !== 0) NEW_ICONS[k] = '<svg viewBox="0 0 24 24">' + NEW_ICONS[k] + '</svg>';
  });

  /* --- قوالب جديدة --- */
  const NEW_TEMPLATES = {
    'context-doc': {
      title: 'ملف سياق المشروع',
      desc: 'الملف اللي بتقوله للـ AI مين انت وبتشتغل إزاي. كل ما يكون أدق، الكود يبقى أنضف.',
      filename: 'CLAUDE.md',
      body: `# سياق المشروع

## المشروع
اسم المشروع: ...
هو بيعمل إيه في سطر: ...
مين المستخدم: ...

## الستاك
- الفرونت: ...
- الباك: ...
- قاعدة البيانات: ...
- النشر: ...

## قواعد الكود
- الملفات تفضل صغيرة (أقل من ٢٠٠ سطر).
- أي منطق متكرر يتحول لدالة واحدة.
- الأسماء بالإنجليزي، والتعليقات بالعربي لو محتاجة توضيح.

## ممنوع
- مفيش مفاتيح أو كلمات سر في الكود (استخدم .env).
- متغيرش الستاك من غير ما أسأل.
- متضيفش مكتبة جديدة من غير سبب.
- متعملش ملف جديد لو مكانه الطبيعي موجود.

## أوامر
- تشغيل: ...
- تست: ...
- بناء: ...

## ملاحظات من جلسات سابقة
- ...
`
    },
    'ctf-writeup': {
      title: 'writeup لتحدي CTF',
      desc: 'شكل موحد تكتب بيه حل أي تحدي. ده اللي بيتقرأ ويتحسب.',
      filename: 'writeup.md',
      body: `# [اسم المسابقة] — [اسم التحدي]

- الفئة: web / crypto / forensics / reversing / pwn / OSINT
- الصعوبة: ...
- الفلاج: \`flag{...}\`

## وصف التحدي
الوصف زي ما جه في المسابقة، وأي ملفات أو لينكات اتعطت.

## الاستكشاف
إيه أول حاجة جربتها، وإيه اللي لقيته.

## الحل
1. ...
2. ...
3. ...

## الأداة اللي استخدمتها
- ...

## الدرس
إيه الحاجة اللي هتفتكرها المرة الجاية؟
`
    },
    'api-spec': {
      title: 'مخطط API',
      desc: 'قبل ما تكتب سطر كود، اكتب الـ endpoints والريسبونس.',
      filename: 'api-plan.md',
      body: `# API — [اسم المشروع]

## القاعدة
https://api.example.com/v1

## المصادقة
- النوع: Bearer token / API key / session
- الهيدر: Authorization: Bearer <token>

## الموارد
| Method | Path | الوصف | مصادقة | صلاحية |
|---|---|---|---|---|
| GET | /users | لستة المستخدمين | نعم | admin |
| GET | /users/:id | مستخدم واحد | نعم | owner/admin |
| POST | /users | إنشاء | لا | - |
| PATCH | /users/:id | تعديل | نعم | owner |
| DELETE | /users/:id | حذف | نعم | admin |

## شكل الريسبونس
\`\`\`json
{
  "data": {},
  "meta": { "page": 1, "per_page": 20, "total": 120 }
}
\`\`\`

## شكل الخطأ
\`\`\`json
{
  "type": "https://example.com/errors/validation",
  "title": "Validation failed",
  "status": 422,
  "errors": [{ "field": "email", "message": "غير صالح" }]
}
\`\`\`

## حدود
- Rate limit: 60 طلب في الدقيقة لكل مستخدم.
- Pagination: cursor أو page/per_page.
- Idempotency: هيدر Idempotency-Key على عمليات الدفع.
`
    },
    'seo-audit': {
      title: 'فحص SEO لصفحة',
      desc: 'قائمة سريعة تفحص بيها أي صفحة قبل ما تنشرها.',
      filename: 'seo-check.md',
      body: `# فحص SEO — [اسم الصفحة]

## الأساسيات
- [ ] عنوان الصفحة (title) أقل من ٦٠ حرف وفيه الكلمة المفتاحية
- [ ] وصف (meta description) بين ١٤٠ و١٦٠ حرف
- [ ] عنوان H1 واحد بس
- [ ] عناوين فرعية H2/H3 مرتبة
- [ ] روابط داخلية للصفحات المهمة
- [ ] alt لكل صورة

## تقني
- [ ] الصفحة بتفتح على الموبايل
- [ ] مفيش خطأ 404 أو redirect متسلسل
- [ ] canonical مضبوط
- [ ] الصفحة في الـ sitemap
- [ ] مش blocked في robots.txt

## سرعة
- [ ] الصور مضغوطة (WebP)
- [ ] مفيش خطوط أو سكربتات زيادة
- [ ] Core Web Vitals مقاسة

## محتوى
- [ ] الصفحة بتجاوب سؤال واحد واضح
- [ ] الإجابة في أول فقرة
- [ ] مفيش محتوى مكرر من صفحة تانية
`
    },
    'workout-log': {
      title: 'سجل تمرين',
      desc: 'سجل بسيط للتمارين والوزن، عشان تشوف التقدم بالأرقام مش بالإحساس.',
      filename: 'workout-log.md',
      body: `# سجل تمرين — [اليوم]

- التاريخ: ...
- نوع التمرين: ...
- مدة: ... دقيقة

## التمارين
| التمرين | المجموعات | التكرار | الوزن |
|---|---|---|---|
| ... | 3 | 10 | ... |
| ... | 3 | 12 | ... |

## الكارديو
- النوع: ...
- المدة: ...

## ملاحظات
- الإحساس العام: ...
- وجع أو إصابة: ...
- نوم وأكل اليوم: ...
`
    },
    'meal-plan': {
      title: 'خطة أكل اليوم',
      desc: 'توزيع السعرات والبروتين على اليوم.',
      filename: 'meal-plan.md',
      body: `# خطة أكل — [التاريخ]

## الأرقام
- السعرات المستهدفة: ...
- البروتين: ... جم
- الكارب: ... جم
- الدهون: ... جم

## الوجبات
| الوجبة | إيه | سعرات | بروتين |
|---|---|---|---|
| فطار | ... | ... | ... |
| غدا | ... | ... | ... |
| عشا | ... | ... | ... |
| سناك | ... | ... | ... |

## مياه
- ... لتر

## ملاحظات
- ...
`
    },
    'med-soap': {
      title: 'ملاحظة SOAP للمريض',
      desc: 'الشكل المعتاد لتسجيل زيارة مريض: ذاتي، موضوعي، تقييم، خطة. للتدريب على بيانات مريض وهمي أو من غير هوية.',
      filename: 'soap-note.md',
      body: `# ملاحظة SOAP

لا تكتب اسم مريض حقيقي أو أي بيانات تعرّف بيه.

- التاريخ:
- العمر والنوع:

## S: الشكوى والتاريخ (Subjective)
- الشكوى الرئيسية بكلام المريض:
- تاريخ الشكوى (البداية، المدة، التطور):
- أعراض مصاحبة:
- التاريخ المرضي والجراحي:
- الأدوية والحساسية:
- التاريخ العائلي والاجتماعي:

## O: الفحص والنتائج (Objective)
- العلامات الحيوية (الضغط، النبض، التنفس، الحرارة، SpO2):
- الفحص العام:
- فحص الجهاز المعني:
- التحاليل والأشعة:

## A: التقييم (Assessment)
- التشخيص الأرجح:
- تشخيصات تفريقية:

## P: الخطة (Plan)
- فحوصات مطلوبة:
- علاج (يحدده الدكتور المسؤول):
- متابعة ونصائح للمريض:
`
    },
    'med-case': {
      title: 'عرض حالة (Case presentation)',
      desc: 'ترتيب عرض الحالة قدام الأستاذ في دقيقتين.',
      filename: 'case-presentation.md',
      body: `# عرض حالة

## الافتتاحية (جملة واحدة)
مريض/ة عمره ... سنة، عنده ... من ... بيشتكي من ...

## تاريخ المرض الحالي
- بدأ:
- طبيعة العَرَض (الموقع، الشدة، النوع):
- ما بيزوده وما بيخففه:
- أعراض مصاحبة مهمة (موجودة وغايبة):

## التاريخ السابق
- أمراض مزمنة:
- عمليات:
- أدوية وحساسية:
- عائلي واجتماعي (تدخين، شغل):

## الفحص
- حيوية:
- عام:
- الجهاز المعني:

## الملخص
جملتان: أهم الأعراض والعلامات.

## التشخيص التفريقي
1. الأرجح:
2.
3.

## الخطة
- فحوصات:
- علاج وإدارة (بإشراف الأستاذ):
`
    },
    'med-history': {
      title: 'قائمة أخذ التاريخ المرضي',
      desc: 'الأسئلة بالترتيب عشان ما تنسى حاجة.',
      filename: 'history-checklist.md',
      body: `# قائمة أخذ التاريخ

- [ ] عرّف نفسك واستأذن المريض واحفظ الخصوصية
- [ ] الاسم والسن والشغل والمكان
- [ ] الشكوى الرئيسية بكلامه
- [ ] تاريخ الشكوى: متى بدأت وإزاي؟

## تحليل العَرَض (SOCRATES)
- [ ] Site: مكانه
- [ ] Onset: بدأ فجأة ولا تدريجي
- [ ] Character: نوعه
- [ ] Radiation: بينتشر فين
- [ ] Associations: أعراض معاه
- [ ] Time course: مستمر ولا نوبات
- [ ] Exacerbating/relieving: إيه بيزوده وبيخففه
- [ ] Severity: الشدة من ١ لـ ١٠

## باقي التاريخ
- [ ] مراجعة الأجهزة (Systems review)
- [ ] الأمراض السابقة والعمليات
- [ ] الأدوية والحساسية
- [ ] التاريخ العائلي
- [ ] التاريخ الاجتماعي (تدخين، كحول، شغل، سفر)
- [ ] أفكار المريض ومخاوفه وتوقعاته
- [ ] لخّص للمريض واسأله لو في حاجة نسيتها
`
    },
    'med-exam': {
      title: 'قائمة الفحص الإكلينيكي',
      desc: 'ترتيب الفحص: شوف، حس، اطرق، اسمع.',
      filename: 'clinical-exam-checklist.md',
      body: `# قائمة الفحص

## قبل البداية
- [ ] اغسل إيدك، عرّف نفسك، واستأذن
- [ ] وضعية مريحة وتغطية مناسبة

## الفحص العام
- [ ] المظهر العام والوعي
- [ ] اليد: لون الأظافر، تشنج، حرارة
- [ ] الوجه والعين: شحوب، صفار
- [ ] الرقبة: الغدد، الوريد
- [ ] الوذمة في الساقين

## العلامات الحيوية
- [ ] النبض (المعدل، الانتظام)
- [ ] الضغط
- [ ] التنفس
- [ ] الحرارة
- [ ] SpO2

## الجهاز (بنفس الترتيب)
- [ ] الفحص بالنظر (Inspection)
- [ ] الجس (Palpation)
- [ ] القرع (Percussion)
- [ ] السمع (Auscultation)

## الختام
- [ ] اشكر المريض وغطيه
- [ ] اغسل إيدك
- [ ] لخّص ما وجدت
`
    },
    'med-term-plan': {
      title: 'خطة ترم للطب',
      desc: 'تقسيم المنهج على الأسابيع مع المراجعة.',
      filename: 'term-study-plan.md',
      body: `# خطة الترم

- الترم:
- تاريخ الامتحان:
- عدد الأسابيع المتبقية:

## المواد
| المادة | عدد المحاضرات | الوزن | مستوى الثقة (١–٥) |
|---|---|---|---|
| | | | |

## الأسبوع بأسبوع
| الأسبوع | المادة والمحاضرات | مراجعة | أسئلة |
|---|---|---|---|
| ١ | | | |
| ٢ | | | |
| ٣ | | | |
| ٤ | | | |

## قواعد ثابتة
- مراجعة بطاقات Anki كل يوم.
- يوم في الأسبوع للمراجعة بس.
- امتحان تجريبي قبل الامتحان بأسبوعين.
- نوم كافي. الحفظ من غير نوم بيضيع.
`
    },
    'med-drug-table': {
      title: 'جدول مقارنة فئات الأدوية',
      desc: 'للمذاكرة: الآلية والاستخدام والعرض الجانبي ومين ممنوع عليه. مفيش جرعات.',
      filename: 'drug-class-table.md',
      body: `# جدول فئات الأدوية (للمذاكرة)

| الفئة | مثال | الآلية | الاستخدام | أهم عرض جانبي | موانع مهمة |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |
| | | | | | |

## تذكير
- الجرعات والوصف من اختصاص الدكتور والصيدلي.
- اكتب المصدر (كتاب أو موقع موثوق) تحت كل صف.
`
    },
    'med-patient-ed': {
      title: 'ورقة توعية للمريض',
      desc: 'شرح مرض أو إجراء بلغة بسيطة. للتدريب على التواصل.',
      filename: 'patient-education.md',
      body: `# ورقة توعية: (اسم الحالة)

## إيه هو؟
جملتين بلغة بسيطة.

## الأعراض
-

## إيه اللي بيسببه؟
-

## إزاي بنتأكد؟
-

## إيه اللي ممكن أعمله؟
- نمط الحياة:
- المتابعة:

## امتى أروح للطوارئ فورًا؟
-

## ملاحظة
الورقة دي للتوعية العامة. دكتورك هو اللي يحدد العلاج المناسب ليك.

المصدر:
`
    },
    'med-anki': {
      title: 'ورقة بطاقات Anki',
      desc: 'صيغة جاهزة للاستيراد: سؤال وجواب في كل سطر بفاصل Tab.',
      filename: 'anki-cards.txt',
      body: `السؤال	الجواب
إيه معنى اللاحقة itis؟	التهاب
إيه معنى اللاحقة ectomy؟	استئصال
اكتب سؤالك هنا	اكتب جوابك هنا
`
    }
  };

  /* --- كورسات وشهادات لكل مجال (روابط متأكد منها) --- */
  const C = (name, provider, url, price, cert, note, group) => ({ name, provider, url, price, cert: !!cert, note, group });
  const COURSES = {
    student: [
      C('التاريخ المصري — بكالوريا ٢ (دروس وتقييمات لكل وحدة)', 'Gen Z Study', 'https://www.genzstudi.com/EgyptianBaccalaureate2/EgyptianHistory/taqyeem-khitami-al-wihda-al-ula-lesson', 'راجع الموقع', false, 'دروس مقسمة على وحدات كتاب الوزارة مع تقييم ختامي لكل وحدة.', 'التاريخ'),
      C('تاريخاوي — شرح مكتوب درس درس', 'تاريخاوي', 'https://mrtarikhawy.com/lectures/2-1', 'راجع الموقع', false, 'شرح نصي مرتب بدروس الوحدة، مثل سياسات الاحتلال بمصر في العصر الحديث.', 'التاريخ'),
      C('الحامول للتعلّم — وحدات التاريخ بالتدريبات', 'الحامول', 'https://edu.elhamul.com/unit/alwahda-alola-misr-bain-almadi-walhadir-tania-bakaloria', 'راجع الموقع', false, 'الوحدات منظمة بالدروس مع أسئلة تدريب.', 'التاريخ'),
      C('العربي للبكالوريا — مراجعات شهرية', 'منصة دكتورة جهاد أشرف', 'https://dr-gehad-ashraf.com/years/2?education_type=baccalaureate', '٧٥ جنيه للمراجعة الشهرية', false, 'منصة متخصصة في عربي البكالوريا، فيها مراجعات شهرية مدفوعة.', 'اللغة العربية'),
      C('شرح الإنجليزي — الصف الثاني بكالوريا', 'نت-علم', 'https://net-alem.com/subject/48', 'راجع الموقع', false, 'شرح منظم للمنهج الجديد بالترم الأول.', 'اللغة الإنجليزية'),
      C('المراجعات المجانية — فيديو و PDF', 'إنجلشاوي (مستر محمود رضوان)', 'https://www.mrenglishawy.com/ar/free-revisions', 'مجاني', false, 'مراجعات وحدات مجانية بالفيديو مع ملفات.', 'اللغة الإنجليزية'),
      C('البرمجة والذكاء الاصطناعي (عربي) — الثانية بكالوريا', 'جوبكالوريا', 'https://gobachaloria.com/ar/subjects/year-2-programming', 'راجع الموقع', false, 'منصة فيها مادة البرمجة والذكاء الاصطناعي للصف التاني. السعر مش متأكد منه.', 'البرمجة والذكاء الاصطناعي'),
      C('Oracle University — تدريب وشهادات Foundations مجانية', 'Oracle', 'https://www.oracle.com/education/', 'مجاني جزئيًا', true, 'تدريب Foundations على السحابة والـAI مجاني بشهادات حسب صفحة أوراكل، وباقي المسارات والشهادات أسعارها على الموقع.', 'البرمجة والذكاء الاصطناعي'),
      C('مهارة-تك (Mahara-Tech) — مسارات ITI مجانية بشهادات', 'معهد تكنولوجيا المعلومات (ITI)', 'https://maharatech.gov.eg/', 'مجاني', true, 'منصة معهد تكنولوجيا المعلومات تحت إشراف وزارة الاتصالات: مسارات برمجة وAI وأمن سيبراني، مجانية وشهادة إتمام.', 'البرمجة والذكاء الاصطناعي'),
      C('منصة كيرو (Qureo) — المحتوى التدريبي للثقافة المالية', 'البكالوريا دوت كوم (شرح المنصة)', 'https://elbakalorya.com/mansa/qureo/', 'راجع الموقع', false, 'صفحة بتشرح إزاي تشتغل منصة Qureo اللي عليها المحتوى التدريبي للمادة.', 'الثقافة المالية'),
      C('فيزياء تانية بكالوريا — الدرس الأول: السرعة النسبية', 'Eng Fadi Tawfek (يوتيوب)', 'https://www.youtube.com/watch?v=LI7zj8clkJU', 'مجاني', false, 'شرح الدرس الأول من منهج الجزء الأول، من قناة مدرس تاني.', 'الفيزياء'),
      C('وحدة الفيزياء — تانية بكالوريا', 'الحامول', 'https://edu.elhamul.com/unit/physic-bacloria', 'راجع الموقع', false, 'منصة بتشرح وحدات الفيزياء بالدروس. السعر مش متأكد منه.', 'الفيزياء'),
      C('الفيزياء — المنهج كامل', 'المأذون', 'https://www.elmaazon.net/%D8%A7%D9%84%D9%85%D8%B1%D8%AD%D9%84%D8%A9/7/', 'راجع الموقع', false, 'منصة فيها منهج الفيزياء بفصوله ودروسه. السعر مش متأكد منه.', 'الفيزياء')
    ],
    programming: [
      C('CS50x — مقدمة علوم الحاسب', 'Harvard', 'https://cs50.harvard.edu/x/', 'مجاني', true, 'منهج كامل من أول سطر لمشروع نهائي. الشهادة المجانية من CS50 نفسها.'),
      C('شهادات freeCodeCamp', 'freeCodeCamp', 'https://www.freecodecamp.org/', 'مجاني', true, 'مسارات كاملة بمشاريع، وكل مسار فيه شهادة مجانية.'),
      C('The Odin Project', 'The Odin Project', 'https://www.theodinproject.com/paths', 'مجاني', false, 'مسار بمشاريع حقيقية، من غير شهادة.'),
      C('javascript.info', 'Ilya Kantor', 'https://javascript.info/', 'مجاني', false, 'أدق مرجع لجافاسكريبت، وبيتبني عليه أساس قوي.'),
      C('Meta Front-End Developer', 'Coursera', 'https://www.coursera.org/professional-certificates/meta-front-end-developer', 'مدفوع', true, 'شهادة مهنية معترف بيها، بفلوس أو بمساعد مالي.'),
      C('Learn Dart From Scratch 2026 — كورس عربي', 'خالد كمال (يوتيوب)', 'https://www.youtube.com/playlist?list=PLFgc6YpWugUoNwZydn3HYNBIe1_LUkJq1', 'مجاني', false, '٣٣ فيديو: تجهيز البيئة، المتغيرات، الشروط والتكرار، الدوال — أساس اللغة اللي Flutter مكتوب بيها.'),
      C('Object-Oriented Programming (OOP) in Dart — كورس عربي', 'خالد كمال (يوتيوب)', 'https://www.youtube.com/playlist?list=PLblVOSDy_kO0', 'مجاني', false, '٧ فيديوهات: الكلاسات والكائنات ومفاهيم الـ OOP بلغة Dart — الخطوة بين أساسيات اللغة وFlutter.'),
      C('Learn Flutter from Zero to Hero — كورس عربي', 'خالد كمال (يوتيوب)', 'https://www.youtube.com/playlist?list=PLFgc6YpWugUpdjirdOR2NcxQk8wIJu0O9', 'مجاني', false, '٥٤ درس في أهم الـ Widgets لبناء أي تطبيق موبايل، من الصفر للاحتراف.'),
      C('Flutter Apps for Beginners — Figma to Flutter', 'خالد كمال (يوتيوب)', 'https://www.youtube.com/playlist?list=PLFgc6YpWugUpEZ98_JQU-tgT1zvCiiClJ', 'مجاني', false, '٦ فيديوهات مشاريع: تحويل تصميم Figma لتطبيق Flutter كامل خطوة بخطوة، زي شغل الشركات.'),
      C('Command Line — كورس عربي', 'Elzero Web School (يوتيوب)', 'https://www.youtube.com/playlist?list=PLPekubhUiZ90', 'مجاني', false, '٢٧ فيديو: الطرفية والشل والأوامر الأساسية من الصفر — مهارة لازمة لأي مبرمج.'),
      C('Learn Reactjs — كورس عربي', 'Elzero Web School (يوتيوب)', 'https://www.youtube.com/playlist?list=PLOORLoXkJA58', 'مجاني', false, '٥٠ فيديو: React من الصفر — المكونات والـ Hooks وبناء الواجهات.'),
      C('Oracle University — تدريب وشهادات Foundations مجانية', 'Oracle', 'https://www.oracle.com/education/', 'مجاني جزئيًا', true, 'تدريب Foundations على السحابة والـAI مجاني بشهادات حسب صفحة أوراكل، وباقي المسارات والشهادات أسعارها على الموقع.'),
      C('مهارة-تك (Mahara-Tech) — مسارات ITI مجانية بشهادات', 'معهد تكنولوجيا المعلومات (ITI)', 'https://maharatech.gov.eg/', 'مجاني', true, 'منصة معهد تكنولوجيا المعلومات تحت إشراف وزارة الاتصالات: مسارات برمجة وAI وأمن سيبراني، مجانية وشهادة إتمام.'),
      C('GDG Cairo — مجتمع مطورين جوجل', 'Google Developer Groups', 'https://gdg.community.dev/gdg-cairo/', 'راجع الموقع', false, 'فصل GDG القاهرة: فعاليات ولقاءات وورش من مجتمع مطورين جوجل، والتسجيل على صفحة الفصل.'),
      C('Creativa — مراكز إبداع مصر الرقمية', 'وزارة الاتصالات', 'https://creativa.gov.eg/', 'راجع الموقع', false, 'مراكز إبداع مصر الرقمية: ورش ومحاضرات وفعاليات تقنية في فروع المحافظات.'),
      C('Route Academy — برامج ودبلومات برمجة', 'Route', 'https://routeeg.com/', 'راجع الموقع', false, 'أكاديمية مصرية ببرامج ودبلومات في البرمجة والتقنية، بفروع في القاهرة والإسكندرية وأونلاين.'),
      C('Instant Courses — برمجة وذكاء اصطناعي', 'Instant', 'https://instanteg.com/', 'راجع الموقع', false, 'أكاديمية مصرية بمسارات في البرمجة وعلوم البيانات والذكاء الاصطناعي من الصفر للاحتراف.'),
    ],
    cyber: [
      C('Introduction to Cybersecurity', 'Cisco Networking Academy', 'https://www.netacad.com/courses/introduction-to-cybersecurity', 'مجاني', true, 'أول كورس رسمي من سيسكو، وبياخد بادج.'),
      C('Networking Basics', 'Cisco Networking Academy', 'https://www.netacad.com/courses/networking-basics', 'مجاني', true, 'كورس مجاني بشهادة من سيسكو — أساس الشبكات وأي مسار أمن سيبراني.'),
      C('Cybersecurity Fundamentals', 'IBM SkillsBuild', 'https://skillsbuild.org/', 'مجاني', true, 'مسارات مجانية بشهادات رقمية من IBM في الأمن السيبراني.'),
      C('Certified Cybersecurity Foundations (CORE)', 'Hackviser', 'https://hackviser.com/', 'حسب الصفحة', true, 'معامل تدريب عملية في الأمن السيبراني من الصفر — خطة مجانية وخطة شهرية، والأسعار على الموقع.'),
      C('Pre Security', 'TryHackMe', 'https://tryhackme.com/path/outline/presecurity', 'مجاني جزئيًا', false, 'مسار موجه للمبتدئين، وفيه غرف مجانية كتير.'),
      C('Academy', 'Hack The Box', 'https://academy.hackthebox.com/', 'مجاني جزئيًا', true, 'موديولات عملية، والشهادات بفلوس.'),
      C('Google Cybersecurity', 'Coursera', 'https://www.coursera.org/professional-certificates/google-cybersecurity', 'مدفوع', true, 'شهادة مهنية لبداية الشغل في SOC.'),
      C('مهارة-تك (Mahara-Tech) — مسارات ITI مجانية بشهادات', 'معهد تكنولوجيا المعلومات (ITI)', 'https://maharatech.gov.eg/', 'مجاني', true, 'منصة معهد تكنولوجيا المعلومات تحت إشراف وزارة الاتصالات: مسارات برمجة وAI وأمن سيبراني، مجانية وشهادة إتمام.'),
      C('Creativa — مراكز إبداع مصر الرقمية', 'وزارة الاتصالات', 'https://creativa.gov.eg/', 'راجع الموقع', false, 'مراكز إبداع مصر الرقمية: ورش ومحاضرات وفعاليات تقنية في فروع المحافظات.'),
    ],
    ai: [
      C('Machine Learning Crash Course', 'Google', 'https://developers.google.com/machine-learning/crash-course', 'مجاني', false, 'أسرع طريق لفهم الأساسيات بمثال عملي.'),
      C('Short Courses', 'DeepLearning.AI', 'https://www.deeplearning.ai/short-courses/', 'مجاني', false, 'كورسات قصيرة (ساعة لساعتين) عن LLMs والوكلاء والبرومبتنج.'),
      C('Practical Deep Learning for Coders', 'fast.ai', 'https://course.fast.ai/', 'مجاني', false, 'ديب ليرنينج بالكود من أول درس.'),
      C('AI Fundamentals', 'IBM SkillsBuild', 'https://skillsbuild.org/', 'مجاني', true, 'أساسيات AI بشهادات مجانية من IBM.'),
      C('CS229: Machine Learning', 'Stanford', 'https://cs229.stanford.edu/', 'مجاني', false, 'الكورس الجامعي الكامل، محاضرات وملفات مفتوحة.'),
      C('Oracle University — تدريب وشهادات Foundations مجانية', 'Oracle', 'https://www.oracle.com/education/', 'مجاني جزئيًا', true, 'تدريب Foundations على السحابة والـAI مجاني بشهادات حسب صفحة أوراكل، وباقي المسارات والشهادات أسعارها على الموقع.'),
      C('مهارة-تك (Mahara-Tech) — مسارات ITI مجانية بشهادات', 'معهد تكنولوجيا المعلومات (ITI)', 'https://maharatech.gov.eg/', 'مجاني', true, 'منصة معهد تكنولوجيا المعلومات تحت إشراف وزارة الاتصالات: مسارات برمجة وAI وأمن سيبراني، مجانية وشهادة إتمام.'),
      C('GDG Cairo — مجتمع مطورين جوجل', 'Google Developer Groups', 'https://gdg.community.dev/gdg-cairo/', 'راجع الموقع', false, 'فصل GDG القاهرة: فعاليات ولقاءات وورش من مجتمع مطورين جوجل، والتسجيل على صفحة الفصل.'),
      C('Creativa — مراكز إبداع مصر الرقمية', 'وزارة الاتصالات', 'https://creativa.gov.eg/', 'راجع الموقع', false, 'مراكز إبداع مصر الرقمية: ورش ومحاضرات وفعاليات تقنية في فروع المحافظات.'),
      C('Instant Courses — برمجة وذكاء اصطناعي', 'Instant', 'https://instanteg.com/', 'راجع الموقع', false, 'أكاديمية مصرية بمسارات في البرمجة وعلوم البيانات والذكاء الاصطناعي من الصفر للاحتراف.'),
    ],
    networks: [
      C('Networking Basics', 'Cisco Networking Academy', 'https://www.netacad.com/courses/networking-basics', 'مجاني', true, 'البداية الصح، وشهادة مجانية.'),
      C('CCNA', 'Cisco', 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html', 'مدفوع', true, 'أشهر شهادة شبكات. الامتحان بفلوس، والمصادر المجانية كتير.'),
      C('Network+', 'CompTIA', 'https://www.comptia.org/certifications/network', 'مدفوع', true, 'شهادة محايدة عن الشركات، بتفتح شغل IT.'),
      C('Learning Center', 'Cloudflare', 'https://www.cloudflare.com/learning/', 'مجاني', false, 'شرح مجاني ومرتب لكل مفاهيم الشبكة والإنترنت.'),
      C('Cisco Networking Academy', 'Cisco', 'https://www.netacad.com/', 'مجاني جزئيًا', true, 'كل كورسات سيسكو في مكان واحد: سايبر، بايثون، شبكات.'),
      C('مهارة-تك (Mahara-Tech) — مسارات ITI مجانية بشهادات', 'معهد تكنولوجيا المعلومات (ITI)', 'https://maharatech.gov.eg/', 'مجاني', true, 'منصة معهد تكنولوجيا المعلومات تحت إشراف وزارة الاتصالات: مسارات برمجة وAI وأمن سيبراني، مجانية وشهادة إتمام.'),
    ],
    vibe: [
      C('Claude Code docs', 'Anthropic', 'https://docs.anthropic.com/en/docs/claude-code/overview', 'مجاني', false, 'الدليل الرسمي: التخطيط، ملف السياق، والصلاحيات.'),
      C('Cursor docs', 'Cursor', 'https://docs.cursor.com/', 'مجاني', false, 'دليل المحرر: الأوامر، والـ agents، والقواعد.'),
      C('ChatGPT Prompt Engineering for Developers', 'DeepLearning.AI', 'https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/', 'مجاني', false, 'كورس قصير مجاني بيخليك تكتب طلبات أدق.'),
      C('Prompting Essentials', 'Google / Coursera', 'https://www.coursera.org/specializations/prompting-essentials-google', 'مدفوع', true, 'تخصص من جوجل في البرومبتنج بشهادة.'),
      C('Prompt Engineering Guide', 'DAIR.AI', 'https://www.promptingguide.ai/', 'مجاني', false, 'مرجع مفتوح لكل تقنيات البرومبتنج.')
    ],
    ml: [
      C('Machine Learning Crash Course', 'Google', 'https://developers.google.com/machine-learning/crash-course', 'مجاني', false, 'الأساس النظري بمثال عملي وتمارين.'),
      C('Learn (Pandas, ML, Feature Engineering)', 'Kaggle', 'https://www.kaggle.com/learn', 'مجاني', true, 'كورسات قصيرة بشهادات مجانية، وبيداتا حقيقية.'),
      C('CS229: Machine Learning', 'Stanford', 'https://cs229.stanford.edu/', 'مجاني', false, 'الرياضة والموديلات بشكل جامعي كامل.'),
      C('Practical Deep Learning for Coders', 'fast.ai', 'https://course.fast.ai/', 'مجاني', false, 'بعد الأساس: ديب ليرنينج بالتطبيق.'),
      C('Short Courses', 'DeepLearning.AI', 'https://www.deeplearning.ai/short-courses/', 'مجاني', false, 'كورسات مركزة في مواضيع محددة.')
    ],
    ctf: [
      C('picoCTF', 'Carnegie Mellon', 'https://picoctf.org/', 'مجاني', false, 'أحسن مكان للبداية: تحديات مرتبة ومكتوبة للمبتدئين.'),
      C('Pre Security', 'TryHackMe', 'https://tryhackme.com/', 'مجاني جزئيًا', false, 'غرف موجهة خطوة بخطوة، فيها المجاني والمدفوع.'),
      C('Web Security Academy', 'PortSwigger', 'https://portswigger.net/web-security', 'مجاني', false, 'لابات ويب مجانية بالكامل من فريق Burp Suite.'),
      C('Academy', 'Hack The Box', 'https://academy.hackthebox.com/', 'مجاني جزئيًا', true, 'موديولات عملية وشهادات (HTB CPTS وغيرها).'),
      C('pwn.college', 'Arizona State University', 'https://pwn.college/', 'مجاني', false, 'تعلم pwn والذاكرة بشكل أكاديمي مجاني.'),
      C('CryptoHack', 'CryptoHack', 'https://cryptohack.org/', 'مجاني', false, 'تحديات تشفير مرتبة من الصفر.')
    ],
    backend: [
      C('CS50x', 'Harvard', 'https://cs50.harvard.edu/x/', 'مجاني', true, 'أساس قوي في البرمجة وقواعد البيانات والويب.'),
      C('شهادات freeCodeCamp', 'freeCodeCamp', 'https://www.freecodecamp.org/', 'مجاني', true, 'فيها مسار كامل للباك إند والـ APIs.'),
      C('Full Stack JavaScript', 'The Odin Project', 'https://www.theodinproject.com/paths', 'مجاني', false, 'مسار كامل بمشاريع: Node، Express، قواعد بيانات.'),
      C('MongoDB University', 'MongoDB', 'https://learn.mongodb.com/', 'مجاني', true, 'كورسات مجانية بشهادات في قواعد البيانات.'),
      C('Learn Node.js', 'Node.js', 'https://nodejs.org/en/learn', 'مجاني', false, 'الدليل الرسمي من الصفر.'),
      C('Oracle University — تدريب وشهادات Foundations مجانية', 'Oracle', 'https://www.oracle.com/education/', 'مجاني جزئيًا', true, 'تدريب Foundations على السحابة والـAI مجاني بشهادات حسب صفحة أوراكل، وباقي المسارات والشهادات أسعارها على الموقع.'),
      C('Route Academy — برامج ودبلومات برمجة', 'Route', 'https://routeeg.com/', 'راجع الموقع', false, 'أكاديمية مصرية ببرامج ودبلومات في البرمجة والتقنية، بفروع في القاهرة والإسكندرية وأونلاين.'),
      C('Instant Courses — برمجة وذكاء اصطناعي', 'Instant', 'https://instanteg.com/', 'راجع الموقع', false, 'أكاديمية مصرية بمسارات في البرمجة وعلوم البيانات والذكاء الاصطناعي من الصفر للاحتراف.'),
    ],
    apidesign: [
      C('Postman Academy', 'Postman', 'https://academy.postman.com/', 'مجاني', true, 'كورسات API مجانية، وفيها شهادة Student Expert.'),
      C('What is OpenAPI', 'Swagger', 'https://swagger.io/docs/specification/v3_0/about/', 'مجاني', false, 'المرجع الرسمي لوصف الـ API.'),
      C('API Design Guide', 'Google', 'https://cloud.google.com/apis/design', 'مجاني', false, 'قواعد تصميم API من جوجل، عملي ومباشر.'),
      C('RESTful API Guidelines', 'Zalando', 'https://opensource.zalando.com/restful-api-guidelines/', 'مجاني', false, 'دليل شركة حقيقي لتصميم API كبير.'),
      C('API Design Roadmap', 'roadmap.sh', 'https://roadmap.sh/api-design', 'مجاني', false, 'خريطة الموضوع كله في صفحة واحدة.'),
      C('Route Academy — برامج ودبلومات برمجة', 'Route', 'https://routeeg.com/', 'راجع الموقع', false, 'أكاديمية مصرية ببرامج ودبلومات في البرمجة والتقنية، بفروع في القاهرة والإسكندرية وأونلاين.'),
    ],
    devops: [
      C('Introduction to Linux', 'Linux Foundation (edX)', 'https://www.edx.org/learn/linux/the-linux-foundation-introduction-to-linux', 'مجاني', false, 'أساس لينكس بشكل مرتب (مجاني للاستماع).'),
      C('Get Started', 'Docker', 'https://docs.docker.com/get-started/', 'مجاني', false, 'التوتوريال الرسمي: من الصفر لصورة شغالة.'),
      C('Tutorials', 'Kubernetes', 'https://kubernetes.io/docs/tutorials/', 'مجاني', false, 'التوتوريال الرسمي لـ K8s.'),
      C('AWS Skill Builder', 'AWS', 'https://skillbuilder.aws/', 'مجاني جزئيًا', true, 'كورسات AWS، فيها المجاني والمدفوع.'),
      C('Google Skills', 'Google Cloud', 'https://www.cloudskillsboost.google/', 'مجاني جزئيًا', true, 'كورسات سحابة وشارات (badges) مجانية.'),
      C('Oracle University — تدريب وشهادات Foundations مجانية', 'Oracle', 'https://www.oracle.com/education/', 'مجاني جزئيًا', true, 'تدريب Foundations على السحابة والـAI مجاني بشهادات حسب صفحة أوراكل، وباقي المسارات والشهادات أسعارها على الموقع.'),
      C('GDG Cairo — مجتمع مطورين جوجل', 'Google Developer Groups', 'https://gdg.community.dev/gdg-cairo/', 'راجع الموقع', false, 'فصل GDG القاهرة: فعاليات ولقاءات وورش من مجتمع مطورين جوجل، والتسجيل على صفحة الفصل.'),
    ],
    seo: [
      C('SEO Starter Guide', 'Google Search Central', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide', 'مجاني', false, 'أول حاجة تقراها. من جوجل نفسها.'),
      C('Search Central Documentation', 'Google', 'https://developers.google.com/search', 'مجاني', false, 'المرجع الرسمي لكل حاجة في جوجل سرش.'),
      C('Ahrefs Academy', 'Ahrefs', 'https://ahrefs.com/academy', 'مجاني', true, 'كورسات مجانية بشهادات في SEO والكلمات المفتاحية.'),
      C('Semrush Academy', 'Semrush', 'https://www.semrush.com/academy/', 'مجاني', true, 'كورسات مجانية بشهادات معتمدة.'),
      C('Skillshop', 'Google', 'https://skillshop.withgoogle.com/', 'مجاني', true, 'شهادات جوجل الرسمية في Analytics وAds.')
    ],
    sport: [
      C('Get running with Couch to 5K', 'NHS', 'https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/', 'مجاني', false, 'خطة جري ٩ أسابيع من الصفر لحد ٥ كيلومتر، من هيئة الصحة البريطانية.'),
      C('Exercise — أدلة النشاط البدني', 'NHS', 'https://www.nhs.uk/live-well/exercise/', 'مجاني', false, 'تمارين وأدلة نشاط بدني بأهداف أسبوعية واضحة.'),
      C('Physical activity — التوصيات', 'WHO', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity', 'مجاني', false, 'توصيات منظمة الصحة العالمية للنشاط البدني حسب العمر.'),
      C('parkrun — جري جماعي أسبوعي', 'parkrun', 'https://www.parkrun.com/', 'راجع الموقع', false, 'جري ٥ كيلومتر في حدائق كل أسبوع؛ التفاصيل والتسجيل على الموقع.'),
    ],
    skills: [
      C('Art of Memory — تدريب الذاكرة', 'Art of Memory', 'https://artofmemory.com/', 'راجع الموقع', false, 'تمارين وتقنيات حفظ وربط، ومجتمع للمتدربين.'),
      C('Leave No Trace — سبعة مبادئ', 'Leave No Trace', 'https://lnt.org/', 'مجاني', false, 'المبادئ السبعة للتعامل مع الطبيعة في الرحلات والتخييم.'),
      C('Ready.gov — الاستعداد للطوارئ', 'FEMA', 'https://www.ready.gov/', 'مجاني', false, 'خطط ومعدات الاستعداد للطوارئ، من وكالة إدارة الطوارئ الأمريكية.'),
    ],
  };

  const B = (title, author, url, note, free) => ({ title, author, url, note, free: free !== false });
  const BOOKS = {
    student: [
      B('كتاب التاريخ الوطني — البكالوريا المصرية (كتاب الوزارة)', 'وزارة التربية والتعليم', 'https://ellibrary.moe.gov.eg/books/', 'الكتاب الرسمي اللي الامتحان بييجي منه حصرًا، موجود في المكتبة الإلكترونية للوزارة.'),
      B('النماذج الاسترشادية ومفاهيم الاختبار للصف الثاني الثانوي', 'وزارة التربية والتعليم', 'https://moe.gov.eg/ar/guide_models1_2sec/', 'نماذج امتحانات رسمية من الوزارة — شكل الورقة الحقيقي.'),
      B('كتاب القصة — عشرة أعمال لعشرة كُتّاب', 'وزارة التربية والتعليم', 'https://egyptianbaccalaureate.blob.core.windows.net/egyptianbaccalaureate/Story-Ar-EB.pdf', 'كتاب القصة الرسمي PDF من موقع البكالوريا المصرية (١٣٠ صفحة).'),
      B('كتاب اللغة الإنجليزية — الجزء الأول (كتاب الوزارة)', 'وزارة التربية والتعليم', 'https://elbakalorya.com/eng-l1-eb-part1/', 'الكتاب الرسمي، وصفحة التحميل بتوجه للملف الرسمي من المكتبة الإلكترونية.')
    ],
    programming: [
      B('Eloquent JavaScript', 'Marijn Haverbeke', 'https://eloquentjavascript.net/', 'كتاب جافاسكريبت كامل ومجاني أونلاين، بتمارين.'),
      B('You Don\'t Know JS Yet', 'Kyle Simpson', 'https://github.com/getify/You-Dont-Know-JS', 'سلسلة بتفكك أجزاء اللغة الغامضة.'),
      B('Pro Git', 'Scott Chacon', 'https://git-scm.com/book/en/v2', 'كتاب Git الرسمي، مجاني بالكامل.')
    ],
    cyber: [
      B('Web Security Testing Guide', 'OWASP', 'https://owasp.org/www-project-web-security-testing-guide/', 'المرجع العملي لاختبار أمن تطبيق ويب.'),
      B('CyBOK', 'CyBOK Project', 'https://www.cybok.org/', 'خريطة المعرفة الأمنية كاملة، مجانية.')
    ],
    ai: [
      B('Dive into Deep Learning', 'Zhang et al.', 'https://d2l.ai/', 'كتاب ديب ليرنينج تفاعلي بالكود، مجاني.'),
      B('Mathematics for Machine Learning', 'Deisenroth et al.', 'https://mml-book.github.io/', 'الرياضة اللي محتاجها فعلًا، مجاني.')
    ],
    networks: [
      B('Computer Networks: A Systems Approach', 'Peterson & Davie', 'https://www.systemsapproach.org/', 'كتاب شبكات جامعي مجاني أونلاين.'),
      B('Learning Center', 'Cloudflare', 'https://www.cloudflare.com/learning/', 'شرح مرتب لكل مفاهيم الإنترنت والشبكات.')
    ],
    vibe: [
      B('Prompt Engineering Guide', 'DAIR.AI', 'https://www.promptingguide.ai/', 'مرجع مفتوح لكل تقنيات البرومبتنج.'),
      B('Claude Code docs', 'Anthropic', 'https://docs.anthropic.com/en/docs/claude-code/overview', 'أفضل مرجع لطريقة الشغل الصح مع الأداة.')
    ],
    ml: [
      B('An Introduction to Statistical Learning', 'James et al.', 'https://www.statlearning.com/', 'أفضل كتاب لتعلم الآلة التطبيقي، PDF مجاني.'),
      B('Mathematics for Machine Learning', 'Deisenroth et al.', 'https://mml-book.github.io/', 'الرياضة اللي تحتاجها للموديلات.'),
      B('Dive into Deep Learning', 'Zhang et al.', 'https://d2l.ai/', 'من الموديلات للشبكات العصبية بالكود.')
    ],
    ctf: [
      B('HackTricks', 'Carlos Polop', 'https://book.hacktricks.wiki/', 'ويكي ضخم للحيل والتقنيات في الاختراق والـ CTF.'),
      B('Web Security Testing Guide', 'OWASP', 'https://owasp.org/www-project-web-security-testing-guide/', 'المرجع اللي ترجع له في تحديات الويب.')
    ],
    backend: [
      B('The Twelve-Factor App', 'Adam Wiggins', 'https://12factor.net/', '١٢ قاعدة لتطبيق بيشتغل على السيرفر صح.'),
      B('Architecture Patterns with Python', 'Percival & Gregory', 'https://www.cosmicpython.com/book/preface.html', 'كتاب مجاني عن تنظيم كود الباك إند.'),
      B('Use The Index, Luke', 'Markus Winand', 'https://use-the-index-luke.com/', 'كل حاجة عن الفهارس وأداء SQL.')
    ],
    apidesign: [
      B('RESTful API Guidelines', 'Zalando', 'https://opensource.zalando.com/restful-api-guidelines/', 'دليل شركة حقيقي، مرجع للقرارات الصغيرة.'),
      B('API Design Guide', 'Google', 'https://cloud.google.com/apis/design', 'قواعد جوجل في تصميم API كبير.')
    ],
    devops: [
      B('Site Reliability Engineering', 'Google', 'https://sre.google/books/', 'كتب جوجل عن تشغيل أنظمة كبيرة، مجانية أونلاين.'),
      B('The Twelve-Factor App', 'Adam Wiggins', 'https://12factor.net/', 'أساس أي تطبيق هينشر على سيرفر.')
    ],
    seo: [
      B('SEO Starter Guide', 'Google', 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide', 'دليل جوجل الرسمي للمبتدئين.'),
      B('Beginner\'s Guide to SEO', 'Moz', 'https://moz.com/beginners-guide-to-seo', 'شرح مرتب لكل جزء من SEO.')
    ],
    fitness: [
      { title: 'كتاب التنشيف', author: 'ملف PDF', url: '', free: true,
        note: 'كتاب عربي بيشرح خسارة الدهون مع الحفاظ على العضل: عجز السعرات، التدريب، التغذية، وخطة أول ٤ أسابيع.',
        chapters: ['المقدمة', 'الأساسيات', 'التدريب وقت التنشيف', 'التغذية بالتفصيل', 'مشروبات سكر فري', 'التحكم في الرغبة الشديدة للسكر', 'نقاط ذهبية وحيل عملية', 'الخاتمة وخطة أول ٤ أسابيع'] },
      B('Physical activity guidelines', 'WHO', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity', 'التوصيات الرسمية لعدد دقايق الحركة في الأسبوع.'),
      B('Healthy weight', 'NHS', 'https://www.nhs.uk/live-well/healthy-weight/', 'مرجع مبسط لوزن صحي وأكل متوازن.')
    ],
    sport: [
      B('قوانين اللعبة — كرة القدم', 'IFAB', 'https://www.theifab.com/laws', 'القوانين الرسمية لكرة القدم، متاحة أونلاين.'),
      B('Official Basketball Rules', 'FIBA', 'https://www.fiba.basketball/documents', 'قوانين كرة السلة الرسمية ووثائق الاتحاد الدولي.'),
      B('Book of Rules', 'World Athletics', 'https://worldathletics.org/about-iaaf/documents/book-of-rules', 'قوانين ألعاب القوى الرسمية.'),
      B('Rules of Tennis', 'ITF', 'https://www.itftennis.com/en/about-us/governance/rules-and-regulations/', 'قوانين التنس الرسمية من الاتحاد الدولي.'),
      B('World Aquatics Rules', 'World Aquatics', 'https://www.worldaquatics.com/rules', 'قوانين السباحة والرياضات المائية الرسمية.'),
      B('FIS General Regulations', 'FIS', 'https://www.fis-ski.com/inside-fis/document-library/general-regulations', 'لوائح التزلج الرسمية من الاتحاد الدولي للتزلج.'),
    ],
    skills: [
      B('ITU-R M.1677 — معيار كود مورس', 'ITU', 'https://www.itu.int/rec/R-REC-M.1677', 'المعيار الدولي الرسمي لشيفرة مورس من الاتحاد الدولي للاتصالات.'),
    ],
  };

  /* --- مشروع صغير لكل مرحلة (مشروع الأسبوع) --- */
  const P = (t, d) => ({ t, d });
  const PROJECTS = {
    programming: [
      P('صفحة «مين أنا»', 'صفحة HTML واحدة فيها صورتك وسيرتك ولينكاتك، منشورة على GitHub Pages.'),
      P('لاندينج لمنتج خيالي', 'صفحة هبوط ريسبونسف بـ Flexbox و Grid، من غير أي مكتبة.'),
      P('أداة مصاريف', 'تضيف مصروف، تحسب الإجمالي، والبيانات بتفضل بعد الريفريش بـ localStorage.'),
      P('قائمة مهام بـ React', 'إضافة وحذف وتعليم منجز، وحالة محفوظة.'),
      P('API صغير + واجهة', 'سيرفر بيرجع JSON من قاعدة بيانات، وواجهة بتقرا منه وتعرض.')
    ],
    cyber: [
      P('خريطة شبكة البيت', 'ارسم كل جهاز وIP والبروتوكولات اللي شغالة، وحدد أكتر نقطة ضعف.'),
      P('تحليل CIA Triad', 'اختار تطبيق بتستخدمه وحلل الـ Confidentiality والـ Integrity والـ Availability فيه.'),
      P('١٠ لابات ويب', 'خلص أول ١٠ لابات من PortSwigger واكتب ملاحظاتك على كل واحد.'),
      P('أول ماكينة', 'خلّص غرفة مبتدئين على TryHackMe واكتب writeup مختصر.'),
      P('خطة أمان شخصية', 'checklist: باسوردات، 2FA، نسخ احتياطي، تحديثات، وأجهزة.'),
    ],
    ai: [
      P('دفتر أرقام', 'NumPy و Pandas على داتا CSV حقيقية: تنظيف + إحصاء وصفي + رسم.'),
      P('مصنّف أول', 'تصنيف بـ scikit-learn، وتقرير بالمقاييس (precision/recall).'),
      P('موديل صور صغير', 'شبكة بسيطة على MNIST، وقارن نتيجتك بالـ baseline.'),
      P('شات بوت بسيط', 'استدعاء API لموديل LLM مع برومبت نظام محترم وحد للطول.'),
      P('نشر موديل', 'واجهة Streamlit بتاخد إدخال وترجع توقع، منشورة بلينك.')
    ],
    networks: [
      P('خريطة الشبكة', 'ارسم كل جهاز وIP والبروتوكول، وحدد فين بتحصل أغلب المشاكل.'),
      P('جدول Subnetting', 'قسّم شبكة /24 لـ ٤ شبكات فرعية بجدول كامل بالعناوين.'),
      P('Packet Tracer', 'شبكة ٣ راوترات و٦ أجهزة، static routing شغال من الأول للآخر.'),
      P('فحص شبكة معمل', 'nmap على شبكة معمل، وتقرير بالمنافذ المفتوحة والخدمات.'),
      P('ملخص CCNA', 'ملخص شخصي في ٥ صفحات لكل مواضيع الامتحان.')
    ],
    vibe: [
      P('فكرة في صفحة', 'اكتب MVP والستاك والمستخدم في صفحة واحدة، وحدد أول ٣ فيتشرز.'),
      P('أول مشروع بالأداة', 'موقع صفحة واحدة بالأداة اللي اخترتها، من الفكرة للنشر.'),
      P('مكتبة برومبتات', '١٠ برومبتات جربتهم، ونتيجة كل واحد في سطر.'),
      P('جلسة تنضيف', 'خد مشروعك القديم وقسّم أكبر ملف فيه لـ ٣ ملفات.'),
      P('نشر آمن', 'اربط الدومين، حط المفاتيح في env، وراجع الفورم والإدخال.')
    ],
    ml: [
      P('ورقة رياضة', 'ورقة واحدة فيها المشتقة والتدرج والمصفوفات بأمثلة صغيرة.'),
      P('داتا نضيفة', 'خد داتاسة فيها قيم ناقصة ونضفها ووثّق كل خطوة.'),
      P('مقارنة موديلين', 'نفس الداتا ونفس التقسيم: مين أحسن وليه، بالأرقام.'),
      P('تجربة Ensembles', 'قارن Random Forest بـ XGBoost على داتا جدولية.'),
      P('مشروع منشور', 'من الداتا الخام لتقرير وموديل منشور بلينك.')
    ],
    ctf: [
      P('Bandit كامل', 'خلص أول ١٥ مستوى في OverTheWire، واكتب كل أمر جديد اتعلمته.'),
      P('شنطة أدوات', 'ملف فيه أوامر CyberChef وBurp وWireshark اللي بتستخدمها.'),
      P('١٠ لابات ويب', 'خلص ١٠ لابات من PortSwigger واكتب ملاحظاتك.'),
      P('أول مسابقة', 'شارك في مسابقة مبتدئين على CTFtime وحل تحدي واحد على الأقل.'),
      P('٣ writeups', 'انشر ٣ writeups على GitHub Pages أو مدونة.')
    ],
    backend: [
      P('تتبع ريكوست', 'افتح DevTools وسجّل ريكوست كامل: headers وstatus والوقت.'),
      P('سيرفر صغير', 'API بيرجع JSON، مع Git وREADME وشرح التشغيل.'),
      P('تصميم قاعدة بيانات', 'صمم جداول متجر صغير بعلاقات وفهارس، واكتب الاستعلامات.'),
      P('API كامل', 'CRUD كامل مع مصادقة JWT وتحقق من المدخلات.'),
      P('اختبارات وأمان', 'اختبارات للـ endpoints، ومراجعة على OWASP Top 10.'),
      P('نشر', 'Docker + نشر على سيرفر مجاني، مع CI/CD بيشتغل لوحده.')
    ],
    apidesign: [
      P('تشريح API', 'اختار API عام (زي GitHub) وسجّل methods وحالات الأخطاء بتاعته.'),
      P('قارن نمطين', 'نفس الفيتشر بـ REST وبـ GraphQL: الفرق في عدد الطلبات والشكل.'),
      P('تصميم على ورق', 'اكتب ١٠ endpoints لموقع صغير قبل ما تكتب سطر كود.'),
      P('مراجعة أمان', 'خد API عملته وافحصه على OWASP API Top 10.'),
      P('OpenAPI spec', 'اكتب spec لـ API بتاعك، وولّد منه توثيق.')
    ],
    devops: [
      P('سكربت نسخ احتياطي', 'سكربت Bash بيعمل نسخة من مجلد ويسجل الوقت والحجم.'),
      P('تشخيص شبكة', 'حل ٣ مشاكل شبكة محاكاة بأوامر dig وcurl وss.'),
      P('بيبايبلاين', 'GitHub Actions بيعمل lint وtest على كل push.'),
      P('حاوية كاملة', 'Dockerfile لمشروعك + compose فيه داتابيز.'),
      P('سيرفر مراقب', 'سيرفر صغير عليه Nginx وPrometheus ولوحة Grafana.')
    ],
    seo: [
      P('تحليل صفحة', 'اختار ٣ صفحات بتظهر في جوجل وحلل ليه ظاهرة.'),
      P('Search Console', 'اربط موقعك بـ Search Console وسجّل أول أسبوع بيانات.'),
      P('تدقيق تقني', 'افحص موقعك: sitemap وrobots وcanonical والسرعة.'),
      P('صفحة واحدة قوية', 'اكتب صفحة بتجاوب سؤال واحد، بعنوان ووصف وعناوين فرعية.'),
      P('تقرير شهري', 'تقرير بأرقام Search Console: إيه اللي اتحسن وإيه اللي لأ.')
    ]
  };

  COURSES.doctor = [
    C('Health and Medicine', 'Khan Academy', 'https://www.khanacademy.org/science/health-and-medicine', 'مجاني', false, 'شروحات بسيطة لفسيولوجي وأمراض وصحة عامة، بداية كويسة.'),
    C('Osmosis', 'Osmosis', 'https://www.osmosis.org/', 'مجاني جزئيًا', false, 'فيديوهات مصورة وبطاقات مراجعة لمعظم المواد الطبية.'),
    C('Kenhub', 'Kenhub', 'https://www.kenhub.com/', 'مجاني جزئيًا', false, 'تشريح بالصور والـ 3D وأسئلة.'),
    C('Fundamentals of Biology', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/7-01sc-fundamentals-of-biology-fall-2011/', 'مجاني', false, 'أساس البيولوجي والكيمياء الحيوية بمستوى جامعي.'),
    C('OpenWHO', 'منظمة الصحة العالمية', 'https://openwho.org/', 'مجاني', true, 'كورسات مجانية عن الأوبئة والطوارئ الصحية، وبعضها بشهادة.'),
    C('Geeky Medics', 'Geeky Medics', 'https://www.geekymedics.com/', 'مجاني جزئيًا', false, 'شروحات مهارات إكلينيكية وفحوصات OSCE خطوة بخطوة.'),
    C('[تشريح] AnatomyZone', 'AnatomyZone (YouTube)', 'https://www.youtube.com/@AnatomyZone', 'مجاني', false, 'شروحات تشريح بالرسم والـ 3D، منظمة حسب الجسم.'),
    C('[تشريح] TeachMeAnatomy', 'TeachMeAnatomy', 'https://teachmeanatomy.info/', 'مجاني جزئيًا', false, 'ملخصات تشريح مكتوبة بالصور، وفيها بنك أسئلة.'),
    C('[تشريح] مكتبة Kenhub', 'Kenhub', 'https://www.kenhub.com/en/library/anatomy', 'مجاني جزئيًا', false, 'مقالات تشريح مرتبة بالأجهزة والمناطق.'),
    C('[فسيولوجي وباثولوجي ومايكرو] Armando Hasudungan', 'Armando Hasudungan (YouTube)', 'https://www.youtube.com/@armandohasudungan', 'مجاني', false, 'رسم بخط اليد يشرح الفسيولوجي والباثولوجي والمايكروبيولوجي والمناعة.'),
    C('[فسيولوجي وكيمياء حيوية وباثولوجي] Ninja Nerd', 'Ninja Nerd', 'https://www.ninjanerd.org/', 'مجاني', false, 'محاضرات طويلة على السبورة لمعظم المواد الأساسية.'),
    C('[مواد متعددة] Osmosis على يوتيوب', 'Osmosis (YouTube)', 'https://www.youtube.com/@Osmosis', 'مجاني', false, 'فيديوهات قصيرة مصورة للفسيولوجي والباثولوجي والفارما.'),
    C('[باطنة وعناية] MedCram', 'MedCram (YouTube)', 'https://www.youtube.com/@MedCram', 'مجاني', false, 'محاضرات باطنة وتنفس وقلب وعناية مركزة بشرح واضح.'),
    C('[باثولوجي] Pathology Student', 'Pathology Student', 'https://www.pathologystudent.com/', 'مجاني', false, 'شرح مبسط لمفاهيم الباثولوجي.'),
    C('[باثولوجي] WebPath', 'University of Utah', 'https://webpath.med.utah.edu/', 'مجاني', false, 'صور باثولوجي حقيقية مع شرح، وفيها أسئلة ومراجعة.'),
    C('[هستولوجي] Histology Guide', 'Histology Guide', 'https://histologyguide.com/', 'مجاني', false, 'ميكروسكوب افتراضي وشرائح هستولوجي مع شرح.'),
    C('[هستولوجي] Histology-World', 'Histology World', 'https://www.histology-world.com/', 'مجاني', false, 'شرح هستولوجي وباثولوجي بالصور.'),
    C('[فارماكولوجي] IUPHAR Pharmacology Education', 'IUPHAR', 'https://www.pharmacologyeducation.org/', 'مجاني', false, 'موارد تعليمية للفارماكولوجي من الاتحاد الدولي للفارماكولوجي.'),
    C('[مراجعة وأسئلة] Zero to Finals', 'Zero To Finals', 'https://zerotofinals.com/', 'مجاني جزئيًا', false, 'ملاحظات مراجعة وفيديوهات وأسئلة للباطنة والجراحة وغيرهم.'),
    C('[مراجعة] قناة Sketchy', 'Sketchy (YouTube)', 'https://www.youtube.com/@Sketchy', 'مدفوع (القناة فيها مقاطع مجانية)', false, 'حفظ بالصور والقصص للمايكرو والفارما. المحتوى الكامل باشتراك.'),
    C('[أسئلة وملخصات] AMBOSS', 'AMBOSS', 'https://www.amboss.com/us', 'مدفوع', false, 'مكتبة وبنك أسئلة كبير. مفيد في السنين الأخيرة.'),
    C('[عربي] التشريح للسنة الأولى', 'د. محمد الفار', 'https://www.drmohamed-elfar.com/courses/anatomy', 'محاضرة مجانية والباقي حسب الموقع', false, 'شرح تشريح بالعربي لطلاب السنة الأولى مع ملفات وكويزات. اتأكد من السعر في الموقع.'),
    C('[عربي] Brocali', 'Brocali', 'https://www.brocali.co/', 'غير مؤكد (اتأكد في الموقع)', false, 'منصة طبية بالعربي: كورسات وبنك أسئلة وفلاش كاردز وخطط مذاكرة.'),
    C('[عربي] إدراك', 'Edraak', 'https://edraak.org/', 'اتأكد في الموقع', false, 'منصة كورسات بالعربي. فتّش على الكورسات الصحية والعلوم الأساسية.'),
    C('[فسيولوجي] TeachMePhysiology', 'TeachMePhysiology', 'https://teachmephysiology.com/', 'مجاني جزئيًا', false, 'ملخصات فسيولوجي مكتوبة بالصور والمخططات.'),
    C('[علاج طبيعي] Physiopedia', 'Physiopedia', 'https://www.physio-pedia.com/', 'مجاني', false, 'موسوعة للعلاج الطبيعي والتشريح الحركي.'),
    C('[تشريح 3D] Visible Body', 'Visible Body', 'https://www.visiblebody.com/', 'اتأكد في الموقع', false, 'تشريح ثلاثي الأبعاد. الاشتراك الكامل غالبًا مدفوع.'),
    C('[محاضرات] Dr. Najeeb Lectures', 'Dr. Najeeb', 'https://www.drnajeeblectures.com/', 'اتأكد من السعر في الموقع', false, 'محاضرات طويلة مفصلة في العلوم الأساسية.'),
    C('[امتحانات أمريكية] USMLE: جهز للامتحان', 'USMLE', 'https://www.usmle.org/prepare-your-exam', 'مجاني', false, 'الموقع الرسمي: مواد التحضير ومحتوى الامتحان.'),
    C('[امتحانات بريطانية] PLAB', 'GMC (المجلس الطبي العام)', 'https://www.gmc-uk.org/registration-and-licensing/join-the-register/plab', 'المعلومات مجانية والامتحان برسوم', false, 'المصدر الرسمي لشروط وخطوات امتحان PLAB.'),
    C('[حفظ] Anki', 'Anki', 'https://apps.ankiweb.net/', 'مجاني', false, 'برنامج بطاقات مراجعة متباعدة. تلاقي ديكات جاهزة لكل مادة.')
  ];
  BOOKS.islam = [
      B('أذكار الوضوء والمسجد', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/227', 'PDF 7 صفحة'),
      B('آداب تلاوة القرآن الكريم', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/146', 'PDF 7 صفحة'),
      B('الأذكار والأدعية المتعلقة بالركوب والسفر', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/adhkar/420', 'PDF 11 صفحة'),
      B('أذكار النوم والرؤى والاستيقاظ من النوم', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/360', 'PDF 17 صفحة'),
      B('الأدعية المطلقة الواردة في السنة', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/216', 'PDF 11 صفحة'),
      B('الحث على قراءة سور وآيات مخصوصة', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/144', 'PDF 9 صفحة'),
      B('ما يتعلق بيوم الجمعة والعيدين', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/files', 'PDF 16 صفحة · اللينك لصفحة الملفات الرسمية'),
      B('التعوذات المطلقة الواردة في السنة', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/220', 'PDF 9 صفحة'),
      B('آداب الدعاء', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/97', 'PDF 3 صفحة'),
      B('الأذكار المتعلقة بالمرض والموت', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/adhkar/447', 'PDF 22 صفحة'),
      B('الأدعية الواردة في القرآن الكريم', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/214', 'PDF 9 صفحة'),
      B('ما يُقرأ في قيام الليل وصلاة الوتر وما يقال بعدها', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/296', 'PDF 12 صفحة'),
      B('أذكار وأدعية الصلاة', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/224', 'PDF 48 صفحة'),
      B('إلقاء السلام ورده', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/390', 'PDF 12 صفحة'),
      B('أوقات وحالات إجابة الدعاء', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/48', 'PDF 10 صفحة'),
      B('أذكار الحج والعمرة', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/325', 'PDF 15 صفحة'),
      B('أذكار الأذان والإقامة وما يتصل بهما', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/files', 'PDF 15 صفحة · اللينك لصفحة الملفات الرسمية'),
      B('أذكار وأدعية متعلقة بالنكاح والمولود والذرية', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/adhkar/405', 'PDF 8 صفحة'),
      B('أذكار الصباح والمساء', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/341', 'PDF 19 صفحة'),
      B('آداب الذكر', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/40', 'PDF 16 صفحة'),
      B('الأذكار والأدعية المتعلقة بالعطاس', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/399', 'PDF 6 صفحة'),
      B('أذكار الطعام والشراب', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/367', 'PDF 7 صفحة'),
      B('الأدعية المطلقة التي كان النبي ﷺ يكثر منها أو حث على المواظبة عليها', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/218', 'PDF 7 صفحة'),
      B('فضائل الذكر وفوائده', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/mukhtasar/7', 'PDF 5 صفحة'),
      B('الأذكار والأدعية بعد التسليم من الصلاة', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/adhkar/284', 'PDF 18 صفحة'),
      B('الأذكار والأدعية المتعلقة بالظواهر الكونية', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/adhkar/499', 'PDF 10 صفحة'),
      B('الأذكار المتعلقة بالعوارض النفسية', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/adhkar/478', 'PDF 15 صفحة'),
      B('أذكار وأدعية متفرقة', 'الدرر السنية — dorar.net', 'https://dorar.net/azkar/adhkar/516', 'PDF 20 صفحة')
  ];

  BOOKS['eng-civil'] = [
      B('Solid Mechanics (MIT OCW 1.050)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/1-050-solid-mechanics-fall-2004/', 'مساق كامل مجاني: ستاتيكا وميكانيكا المواد بمحاضرات وتمارين.'),
      B('Mechanics and Design of Concrete Structures (MIT OCW 1.054)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/1-054-mechanics-and-design-of-concrete-structures-spring-2004/', 'تصميم الخرسانة المسلحة بالكود.'),
      B('Advanced Geotechnical Engineering (MIT OCW 1.364)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/1-364-advanced-geotechnical-engineering-fall-2003/', 'الأساسات والجيوتقنية المتقدمة.'),
      B('Advanced Soil Mechanics (MIT OCW 1.361)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/1-361-advanced-soil-mechanics-fall-2004/', 'ميكانيكا التربة.'),
      B('Calculus Volume 1', 'OpenStax', 'https://openstax.org/details/books/calculus-volume-1', 'كتاب رياضيات مفتوح.')
  ];

  BOOKS['eng-mech'] = [
      B('Fluid Dynamics (MIT OCW 2.06)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/2-06-fluid-dynamics-spring-2013/', 'مساق ميكانيكا الموائع كامل.'),
      B('Elements of Mechanical Design (MIT OCW 2.72)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/2-72-elements-of-mechanical-design-spring-2009/', 'تصميم عناصر الماكينات.'),
      B('Design and Manufacturing I (MIT OCW 2.007)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/', 'تصميم وتصنيع عملي.'),
      B('University Physics Volume 2', 'OpenStax', 'https://openstax.org/details/books/university-physics-volume-2', 'حرارة وديناميكا حرارية وكهرباء — مرجع مفتوح.')
  ];

  BOOKS['eng-elec'] = [
      B('Circuits and Electronics (MIT OCW 6.002)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/', 'مساق الدوائر والإلكترونيات كامل.'),
      B('Power Electronics (MIT OCW 6.622)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/', 'إلكترونيات القدرة.'),
      B('Electromagnetics and Applications (MIT OCW 6.013)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/', 'الكهرومغناطيسية وتطبيقاتها.')
  ];

  BOOKS['eng-chem'] = [
      B('Chemical Engineering Thermodynamics (MIT OCW 10.40)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/10-40-chemical-engineering-thermodynamics-fall-2003/', 'ديناميكا حرارية هندسية.'),
      B('Transport Processes (MIT OCW 10.302)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/', 'انتقال الحرارة والكتلة.')
  ];

  BOOKS['eng-arch'] = [
      B('Introduction to Architecture & Environmental Design (MIT OCW 4.111)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/4-111-introduction-to-architecture-environmental-design-spring-2014/', 'مقدمة في العمارة والتصميم البيئي.'),
      B('Building Technology I: Materials and Construction (MIT OCW 4.461)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/4-461-building-technology-i-materials-and-construction-fall-2004/', 'مواد وتنفيذ.'),
      B('Introduction to Building Technology (MIT OCW 4.401)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/4-401-introduction-to-building-technology-spring-2006/', 'تقنية البناء.')
  ];

  BOOKS['eng-ind'] = [
      B('Optimization Methods in Management Science (MIT OCW 15.053)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/', 'بحوث العمليات والتحسين.'),
      B('Design and Manufacturing II (MIT OCW 2.008)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/2-008-design-and-manufacturing-ii-spring-2025/', 'عمليات التصنيع.')
  ];

  BOOKS['eng-mecha'] = [
      B('Mechatronics (MIT OCW 2.737)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/2-737-mechatronics-fall-2014/', 'الميكاترونيكس كامل بمشروع.'),
      B('Introduction to Robotics (MIT OCW 2.12)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/2-12-introduction-to-robotics-fall-2005/', 'مقدمة في الروبوتيكس.'),
      B('Circuits and Electronics (MIT OCW 6.002)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/', 'الإلكترونيات الأساسية.')
  ];

  BOOKS['eng-aero'] = [
      B('Introduction to Aerospace Engineering and Design (MIT OCW 16.00)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/16-00-introduction-to-aerospace-engineering-and-design-spring-2003/', 'مقدمة في هندسة الفضاء.'),
      B('Aircraft Systems Engineering (MIT OCW 16.885J)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/16-885j-aircraft-systems-engineering-fall-2004/', 'أنظمة الطائرات.'),
      B('Space Systems Engineering (MIT OCW 16.89J)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/16-89j-space-systems-engineering-spring-2007/', 'أنظمة الفضاء.')
  ];

  BOOKS['eng-petr'] = [
      B('Introduction to Geology (MIT OCW 12.001)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/12-001-introduction-to-geology-fall-2013/', 'جيولوجيا عامة.'),
      B('Structure of Earth Materials (MIT OCW 12.108)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/12-108-structure-of-earth-materials-fall-2004/', 'مواد الأرض والمعادن.')
  ];

  BOOKS['eng-env'] = [
      B('Water and Wastewater Treatment Engineering (MIT OCW 1.85)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/1-85-water-and-wastewater-treatment-engineering-spring-2006/', 'معالجة المياه والصرف كاملة.'),
      B('Environmental Engineering Project (MIT OCW 1.782)', 'MIT OpenCourseWare', 'https://ocw.mit.edu/courses/1-782-environmental-engineering-masters-of-engineering-project-fall-2007-spring-2008/', 'مشروع هندسي بيئي متكامل.')
  ];

  BOOKS['eng-bio'] = [
      B('BMES — موارد الهندسة الطبية الحيوية', 'BMES', 'https://www.bmes.org', 'جمعية الهندسة الطبية الحيوية: موارد ومجلات ومعايير.'),
      B('MIT OpenCourseWare — الهندسة الطبية', 'MIT OpenCourseWare', 'https://ocw.mit.edu', 'مساقات مفتوحة في الهندسة الطبية الحيوية.')
  ];

  BOOKS['eng-mat'] = [
      B('AWS — موارد اللحام', 'American Welding Society', 'https://www.aws.org', 'مرجع مهني لعمليات اللحام والفحص.'),
      B('MIT OpenCourseWare — علوم المواد', 'MIT OpenCourseWare', 'https://ocw.mit.edu', 'مساقات مفتوحة في بنية المواد وخصائصها.')
  ];

  COURSES.fitness = [
    C('Forge Fitness — متابعة التمرين', 'VoltHub', 'https://devvoltx.github.io/FORGE-FITNESS/', 'مجاني', false,
      'موقع VoltHub: تسجيل التمرين، خطة أسبوعية، خطوات ومية، وتصحيح شكل التمرين بالكاميرا على الجهاز نفسه.', 'أدوات')
  ];

  BOOKS.doctor = [
    B('MSD Manual (النسخة المهنية)', 'MSD', 'https://www.msdmanuals.com/professional', 'مرجع طبي شامل ومجاني عن الأمراض والأدوية والتشخيص.'),
    B('MSD Manual (النسخة العامة)', 'MSD', 'https://www.msdmanuals.com/home', 'نفس المحتوى بلغة مبسطة، ممتاز للبداية.'),
    B('MedlinePlus', 'المكتبة الوطنية الأمريكية للطب', 'https://medlineplus.gov/', 'معلومات موثوقة عن الأمراض والأدوية والتحاليل.'),
    B('LITFL', 'Life in the Fast Lane', 'https://litfl.com/', 'مرجع طوارئ وECG وحالات حرجة بشرح واضح.'),
    B('Radiopaedia', 'Radiopaedia', 'https://radiopaedia.org/', 'مكتبة أشعة مجانية بحالات حقيقية.'),
    B('WHO Essential Medicines', 'WHO', 'https://www.who.int/groups/expert-committee-on-selection-and-use-of-essential-medicines/essential-medicines-lists', 'قائمة الأدوية الأساسية اللي أي نظام صحي يحتاجها.'),
    B('Anatomy and Physiology 2e', 'OpenStax', 'https://openstax.org/details/books/anatomy-and-physiology-2e', 'كتاب تشريح وفسيولوجي كامل ومجاني.'),
    B('Microbiology', 'OpenStax', 'https://openstax.org/details/books/microbiology', 'كتاب ميكروبيولوجي مجاني، بداية قبل المراجع الكبيرة.'),
    B('Biology 2e', 'OpenStax', 'https://openstax.org/details/books/biology-2e', 'أساس الأحياء والجينات والخلية، مجاني.'),
    B('Chemistry 2e', 'OpenStax', 'https://openstax.org/details/books/chemistry-2e', 'كيمياء عامة للأساس، مجاني.'),
    B('Molecular Biology of the Cell', 'Alberts وآخرون (NCBI Bookshelf)', 'https://www.ncbi.nlm.nih.gov/books/NBK21054/', 'مرجع بيولوجيا الخلية الكبير، متاح كامل مجانًا.'),
    B('Medical Microbiology', 'Baron (NCBI Bookshelf)', 'https://www.ncbi.nlm.nih.gov/books/NBK7627/', 'كتاب مايكروبيولوجي طبي كامل ومجاني.'),
    B('Pharmacology for Nurses', 'OpenStax', 'https://openstax.org/details/books/pharmacology', 'كتاب فارماكولوجي مجاني، مناسب للأساسيات والمفاهيم.'),
    B('StatPearls', 'NCBI Bookshelf', 'https://www.ncbi.nlm.nih.gov/books/NBK430685/', 'آلاف المقالات المراجعة عن الأمراض والأدوية والإجراءات، مجانية.')
  ];
  PROJECTS.doctor = [
    P('خريطة سنين الطب', 'ارسم على ورقة الطريق من الكلية للتخصص مع السنين، واكتب ٣ تخصصات مهتم بيهم وليه.'),
    P('جدول مذاكرة Anki', 'اعمل ٢٠ كارت من فصل تشريح أو فسيولوجي وراجعهم ٧ أيام ورا بعض.'),
    P('ملف مرض', 'اختار مرض واحد (مثلًا السكر) واكتب صفحة: الأعراض، السبب، التشخيص، العلاج، المضاعفات.'),
    P('مقارنة تخصصين', 'قارن تخصصين تفكر فيهم: يوم الشغل، السنين، الميزة والعيب.'),
    P('جدول فئات أدوية', 'جدول لـ ٥ فئات: الآلية، الاستخدام، العرض الجانبي الأهم، ومين ممنوع عليه.'),
    P('تدريب ECG وإسعافات', 'حل ١٠ رسومات ECG، وتدرب على خطوات CPR نظري وسجل الخطوات.'),
    P('خطة ترم', 'خطة ٤ أسابيع لمادة واحدة: أيام مذاكرة وأيام مراجعة وامتحان تجريبي.'),
    P('ملف مسارك', 'اكتب فقرة عن التخصص اللي تميل له وليه، وخطواتك لحد ما توصله.')
  ];


  /* --- مجال الدين الإسلامي: مراحل مبنية على مصادر معتمدة ومفتوحة --- */
  const islamField = professions.find(f => f.id === 'islam');
  if (islamField) {
    islamField.soon = false;
    islamField.level = 'من الصفر — مجال عام (مش مقرر على سنة دراسية)';
    islamField.duration = '٩ مراحل · تبدأ بالقرآن وتنتهي بالمكتبة';
    islamField.outline = ['القرآن والتجويد', 'التفسير والحديث', 'الفقه والعقيدة والسيرة', 'اللغة العربية'];
    islamField.phases = [
      {
        title: 'أساس طلب العلم',
        note: 'الترتيب اللي بيبنيه أهل العلم: قرآن أولًا، وبعده حديث، وبعده فقه وعقيدة. المرحلة دي قصيرة بس هي اللي بتحدد إنت هتذاكر إزاي.',
        steps: [
          S('إزاي تطلب علم صح',
            'ابدأ بمتن صغير في كل فن وخلصه قبل ما تبدأ غيره، وراجع كل فترة. اعتمد على كتاب أو شرح مكتوب مش على مقاطع متفرقة، واكتب اللي بتتعلمه بأسلوبك. وقاعدة مهمة: أي مسألة مش فاهمها ترجع فيها لكتاب معتمد أو تسأل أهل العلم، مش تستنتج لوحدك.',
            'أسبوع',
            L('المكتبة الشاملة (كتب كلاسيكية كاملة ومجانية)', 'https://shamela.ws')),
          S('ترتيب العلوم',
            'القرآن (قراءة وتجويد وحفظ)، وبعده التفسير عشان تفهم اللي بتحفظه، وبعده الحديث عشان تعرف السنة، وبعده الفقه (عملي: طهارة وصلاة وصيام وزكاة وحج)، والعقيدة (أصل الإيمان)، والسيرة (حياة النبي ﷺ)، واللغة العربية (مفتاح كل ده).',
            '٣ أيام',
            L('المكتبة الشاملة', 'https://shamela.ws')),
          S('الفرق بين المصدر الأصلي والشرح',
            'المصدر الأصلي زي صحيح البخاري أو كتاب فقهي معتمد، والشرح كتاب بيوضحه. اتعلم تقرا المصدر وترجع للشرح لما تقف. وابعد عن أي كلام مش مكتوب مصدره.',
            'يومين',
            L('الموسوعة الحديثية — الدرر السنية', 'https://dorar.net/hadith'))
        ]
      },
      {
        title: 'القرآن والتجويد',
        note: 'القراءة الصحيحة أولًا، وبعدها الحفظ. مفيش فتاوى هنا — دي مهارة قراءة وحفظ.',
        steps: [
          S('المصحف: القراءة والتلاوة',
            'اقرا كل يوم صفحة على الأقل من مصحف، واسمع تلاوة لنفس الصفحة من قارئ متقن، وكرر وراه. المصحف الرسمي من مجمع الملك فهد متاح للقراءة والتحميل.',
            'مستمر',
            L('مصحف مجمع الملك فهد لطباعة المصحف الشريف', 'https://qurancomplex.gov.sa'),
            L('Quran.com — مصحف وتلاوات', 'https://quran.com/1')),
          S('التجويد: أحكام النون والميم',
            'أحكام التجويد بتتعلم بالمشافهة (تسمع وتقلد) وبعدها تفهم القواعد: الإظهار والإدغام والإقلاب والإخفاء للنون الساكنة والتنوين، وأحكام الميم الساكنة. القاعدة مش هدف لوحدها، الهدف تنطق صح.',
            '٣ أسابيع',
            L('Quran.com — مصحف وتلاوات للمقارنة', 'https://quran.com/1'),
            L('المكتبة الشاملة — كتب التجويد', 'https://shamela.ws')),
          S('الحفظ: خطة عملية',
            'اختار مقدار صغير ثابت يوميًا (٥ سطور مثلًا)، واقرا الجديد بصوت عالي، وسمّعه على نفسك، وراجع القديم كل يوم قبل الجديد. الحفظ بالمراجعة مش بالكمية.',
            'مستمر',
            L('Quran.com — صفحة المصحف للمتابعة', 'https://quran.com/1')),
          S('أول سورة تبدأ بيها',
            'ابدأ بالفاتحة وقصار السور مع فهم معناها قبل الحفظ. الفاتحة بتتكرر في كل صلاة، وفهمها بيفرق.',
            'أسبوع',
            L('سورة الفاتحة كاملة', 'https://quran.com/1'))
        ]
      },
      {
        title: 'التفسير',
        note: 'التفسير المعتمد: ابن كثير والطبري والسعدي. مفيش تفسير من عندنا، ومفيش فتاوى — ننقل من كتب التفاسير بأسمائها.',
        steps: [
          S('إزاي تقرا تفسير',
            'اقرا الآية، وبعدها التفسير، وبعدها اكتب المعنى بأسلوبك في سطرين. لو لقيت كلام مختلف بين المفسرين، اكتبه كده: «قال فلان كذا، وقال فلان كذا» — من غير ما تختار برأيك.',
            'أسبوع',
            L('موقع التفسير — موسوعة التفاسير', 'https://altafsir.com'),
            L('التفاسير على Quran.com', 'https://quran.com/tafsirs')),
          S('تفسير ابن كثير',
            'من أشهر التفاسير بالمأثور: بيفسر القرآن بالقرآن وبالحديث وأقوال السلف. ابدأ بجزء عمّ لأنه أقصر وأسهل.',
            '٣ أسابيع',
            L('التفاسير على Quran.com', 'https://quran.com/tafsirs'),
            L('موقع التفسير', 'https://altafsir.com')),
          S('تفسير السعدي',
            'أسلوبه سهل ومباشر وبيشرح المعنى من غير إطالة، فمناسب للمبتدئ. اقرا معاه آية آية.',
            '٣ أسابيع',
            L('التفاسير على Quran.com', 'https://quran.com/tafsirs')),
          S('تفسير الطبري',
            'أوسع التفاسير بالمأثور: بيجمع الأقوال بأسانيدها. استخدمه لما تحتاج تفصيل أو أقوال مختلفة، مش كبداية.',
            'مرجع',
            L('موقع التفسير — موسوعة التفاسير', 'https://altafsir.com'))
        ]
      },
      {
        title: 'الحديث',
        note: 'الصحيحان أولًا، وبعدهم السنن. والحكم على الحديث من الموسوعة الحديثية مش من رأينا.',
        steps: [
          S('الصحيحان: البخاري ومسلم',
            'ابدأ بكتاب الإيمان ثم الطهارة ثم الصلاة من صحيح البخاري. اقرا الحديث وشرحه لو متاح، واكتب فايدة واحدة من كل حديث.',
            'شهر',
            L('صحيح البخاري', 'https://sunnah.com/bukhari'),
            L('صحيح مسلم', 'https://sunnah.com/muslim')),
          S('السنن الأربعة',
            'بعد الصحيحين: سنن أبي داود والترمذي والنسائي وابن ماجه. فيها أحاديث صحيحة وحسنة وضعيفة، فمتعتمدش على حديث فيها قبل ما تشوف حكمه.',
            'مرجع',
            L('Sunnah.com — الصحيحان والسنن', 'https://sunnah.com/bukhari')),
          S('الحكم على الحديث',
            'قبل ما تنقل حديث، اتأكد من درجته: صحيح، حسن، ضعيف، موضوع. الموسوعة الحديثية للدرر السنية بتجمع التخريج والحكم من كتب أهل العلم.',
            'مستمر',
            L('الموسوعة الحديثية — الدرر السنية', 'https://dorar.net/hadith')),
          S('المصطلح: إزاي تفهم إسناد',
            'الإسناد سلسلة الرواة، والمتن هو نص الحديث. اتعلم الأساسيات: اتصال السند، عدالة الراوي وضبطه، والشذوذ والعلة. ده اللي بيخليك تفهم ليه حديث صحيح وحديث ضعيف.',
            'أسبوعين',
            L('الموسوعة الحديثية', 'https://dorar.net/hadith'),
            L('المكتبة الشاملة — كتب مصطلح الحديث', 'https://shamela.ws'))
        ]
      },
      {
        title: 'العقيدة',
        note: 'المتون المعتمدة بشروحها. مفيش فتاوى من عندنا — النقل من الكتب بأسمائها.',
        steps: [
          S('أصول الإيمان',
            'الإيمان بالله وملائكته وكتبه ورسله واليوم الآخر والقدر خيره وشره. اتعلم كل أصل بدليله من القرآن والسنة، مش بالحفظ الأجوف.',
            'أسبوعين',
            L('المكتبة الشاملة — كتب العقيدة', 'https://shamela.ws')),
          S('المتون: الطحاوية والواسطية',
            'متن العقيدة الطحاوية وشرحه لابن أبي العز، ومتن العقيدة الواسطية لابن تيمية وشرحه. اقرا المتن الأول، وبعدين الشرح على جرعات.',
            'شهر',
            L('المكتبة الشاملة', 'https://shamela.ws')),
          S('الأسماء والصفات',
            'باب كبير ومحتاج أصوله. القاعدة: نثبت ما أثبته الله لنفسه أو أثبته له رسوله ﷺ، من غير تحريف ولا تعطيل ولا تكييف ولا تمثيل. المرجع كتب العقيدة المعتمدة.',
            'مرجع',
            L('المكتبة الشاملة — كتب العقيدة', 'https://shamela.ws'))
        ]
      },
      {
        title: 'الفقه',
        note: 'العبادات الأول. كل مسألة بمصدرها واسم الكتاب. مفيش فتاوى من عندنا، والخلاف يتكتب بمصادره.',
        steps: [
          S('الطهارة',
            'الوضوء والغسل والتيمم وشروط الماء. ابدأ بالباب من كتاب فقهي معتمد زي «الفقه الميسر» واكتب خطوات كل عبادة.',
            'أسبوعين',
            L('المكتبة الشاملة — كتب الفقه', 'https://shamela.ws')),
          S('الصلاة',
            'شروطها وأركانها وواجباتها وسننها، وصلاة الجماعة والجمعة، وصلاة المسافر والمريض. طبّق على صلاتك نفسها وراجعها.',
            '٣ أسابيع',
            L('المكتبة الشاملة — كتب الفقه', 'https://shamela.ws')),
          S('الصيام والزكاة',
            'أحكام الصيام ومفطراته والقضاء، وأصناف الزكاة الثمانية ونصاب كل نوع. الزكاة فيها حسابات، فارجع لكتاب فقهي مش لرأي.',
            '٣ أسابيع',
            L('المكتبة الشاملة — كتب الفقه', 'https://shamela.ws')),
          S('الحج والعمرة',
            'المناسك بالترتيب: إحرام، طواف، سعي، عرفة، مزدلفة، منى، رمي، هدي، طواف الإفاضة. اتعلمها بالترتيب من كتاب مناسك معتمد.',
            'أسبوعين',
            L('المكتبة الشاملة — كتب المناسك', 'https://shamela.ws'),
            L('موسوعة الآداب الشرعية — الدرر السنية', 'https://dorar.net/aadab'))
        ]
      },
      {
        title: 'السيرة',
        note: 'السيرة من مصادرها: الرحيق المختوم وابن هشام. الترتيب الزمني هو اللي بيثبت المعلومة.',
        steps: [
          S('من الميلاد للبعثة',
            'نسب النبي ﷺ، مولده، نشأته، زواجه بخديجة، وتفاصيل حياته قبل البعثة. اكتب خط زمني على ورقة.',
            'أسبوع',
            L('المكتبة الشاملة — كتب السيرة', 'https://shamela.ws')),
          S('الدعوة في مكة',
            'الدعوة السرية ثم الجهرية، الأذى، الهجرة للحبشة، حصار بني هاشم، الإسراء والمعراج، بيعة العقبة، والهجرة للمدينة. افهم التسلسل والسبب.',
            'أسبوعين',
            L('المكتبة الشاملة — الرحيق المختوم وابن هشام', 'https://shamela.ws')),
          S('المدينة والفتوحات',
            'بناء المسجد، المؤاخاة، الصحيفة، بدر وأحد والخندق، صلح الحديبية، فتح مكة، وحجة الوداع. اربط كل غزوة بسببها ونتيجتها.',
            '٣ أسابيع',
            L('المكتبة الشاملة — كتب السيرة', 'https://shamela.ws'))
        ]
      },
      {
        title: 'اللغة العربية',
        note: 'اللغة مفتاح العلوم الشرعية. نحو وصرف ومفردات، بمصادر مجانية.',
        steps: [
          S('النحو: الآجرومية',
            'ابدأ بمتن الآجرومية وشرحه: الكلام وأقسامه، الإعراب، المرفوعات والمنصوبات والمجرورات. المتن صغير وبيخلص في أسابيع.',
            'شهر',
            L('المكتبة الشاملة — شروح الآجرومية', 'https://shamela.ws')),
          S('الصرف',
            'الوزن الصرفي، المجرد والمزيد، الأسماء والأفعال، والإعلال والإبدال. بيفرق كتير في فهم معاني الكلمات.',
            '٣ أسابيع',
            L('المكتبة الشاملة — كتب الصرف', 'https://shamela.ws')),
          S('مفردات القرآن',
            'اتعلم معاني الكلمات المتكررة في القرآن (مفردات ألفاظ القرآن للراغب الأصفهاني مرجع معتمد). كل كلمة جديدة اكتبها في دفتر.',
            'مستمر',
            L('المكتبة الشاملة — مفردات ألفاظ القرآن', 'https://shamela.ws'),
            L('Madinah Arabic — عربي بمنهج تعليمي', 'https://madinaharabic.com'))
        ]
      },
      {
        title: 'المكتبة والمراجع',
        note: 'كل اللي محتاجه بعد كده: كتب مجانية، أذكار، وآداب — من مصادرها الرسمية.',
        steps: [
          S('كتب PDF مجانية',
            'IslamHouse بيوفر كتب PDF مجانية بلغات كتير، وكل كتاب مكتوب مؤلفه وناشره. اتأكد من اسم المؤلف قبل ما تعتمد على كتاب.',
            'مرجع',
            L('IslamHouse — كتب مجانية', 'https://islamhouse.com/ar'),
            L('المكتبة الشاملة', 'https://shamela.ws')),
          S('الأذكار والأدعية',
            '٢٨ ملف PDF من «الجامع الصحيح في الأذكار والأدعية» في قسم «كتب ومراجع» تحت — مرتبين باب باب، وكلهم بلينكاتهم الرسمية على dorar.net.',
            'مرجع',
            L('الجامع الصحيح في الأذكار والأدعية', 'https://dorar.net/azkar'),
            L('ملفات PDF الرسمية', 'https://dorar.net/azkar/files')),
          S('الآداب الشرعية',
            'موسوعة الآداب الشرعية للدرر السنية بتجمع آداب اليوم والليلة بأدلتها. مناسبة للقراءة اليومية القصيرة.',
            'مرجع',
            L('موسوعة الآداب الشرعية', 'https://dorar.net/aadab'))
        ]
      }
    ];
  }


  /* --- مجال الجيم والتغذية: مراحل بمصادر رسمية (WHO / NHS / Harvard / ACSM / Examine) --- */
  const fitnessField = professions.find(f => f.id === 'fitness');
  if (fitnessField) {
    fitnessField.soon = false;
    fitnessField.level = 'من الصفر — للبالغين الأصحاء';
    fitnessField.duration = '٤ مراحل · ١٤ خطوة · تبدأ بالحركة الصح وتنتهي بخطة ٨ أسابيع';
    fitnessField.phases = [
      {
        title: 'الأساسيات قبل أول تمرين',
        note: 'المعلومات هنا عامة لشخص بالغ سليم. لو عندك مرض مزمن أو إصابة أو بتاخد دوا، اسأل دكتور قبل ما تبدأ. مش بديل عن أخصائي.',
        steps: [
          S('أنماط الحركة الستة',
            'كل تمرين في الدنيا تقريبًا داخل في نمط من دول: دفع (زي الضغط)، سحب (زي السحب لأعلى)، قرفصاء (Squat)، ميل من الحوض (Hinge زي الرفعة الميتة)، حمل (Carry)، ودوران مقاوم. لو برنامجك فيه الأنماط دي، فهو متوازن؛ ولو كله دفع وبايسبس، فيه حاجة ناقصة.',
            'أسبوع',
            L('ACSM — الكلية الأمريكية للطب الرياضي', 'https://www.acsm.org/'),
            L('NHS — التمرين', 'https://www.nhs.uk/live-well/exercise/')),
          S('الإحماء والتدرج',
            'الإحماء ٥–١٠ دقايق حركة خفيفة بترفع الحرارة وتجهّز المفاصل، وبعده مجموعات تمهيدية بوزن خفيف على أول تمرين تقيل. متبدأش بأقصى وزن من أول مجموعة — الجسم محتاج يتدرج.',
            '٣ أيام',
            L('NHS — التمرين', 'https://www.nhs.uk/live-well/exercise/')),
          S('ألم تمرين ولا ألم إصابة',
            'شد عضلي خفيف بعد ٢٤–٤٨ ساعة طبيعي، وبيخف بالحركة والنوم. أما وجع حاد في مفصل، أو طقطقة مع ألم، أو تنميل، أو ألم بيزيد مع كل تمرين — دي إشارة توقف وتراجع، ولو استمرت روح لدكتور.',
            'يومين',
            L('NHS — التمرين', 'https://www.nhs.uk/live-well/exercise/'),
            L('WHO — النشاط البدني', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity'))
        ]
      },
      {
        title: 'برنامج مبتدئ (٣ أيام في الأسبوع)',
        note: 'البداية الصح: ٣ أيام كامل الجسم، مش ٦ أيام تقسيم عضلات. العضلة بتكبر في الراحة مش في التمرين.',
        steps: [
          S('الجرعة اللي منظمة الصحة بتوصي بيها',
            'للبالغين: ١٥٠–٣٠٠ دقيقة نشاط هوائي معتدل في الأسبوع، أو ٧٥–١٥٠ دقيقة نشاط شديد، **وكمان** تمرين مقاومة للعضلات في يومين على الأقل أسبوعيًا. الرقم ده هو الأساس اللي أي برنامج لازم يغطيه.',
            'أسبوع',
            L('WHO — إرشادات النشاط البدني', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity')),
          S('كامل الجسم ٣ أيام',
            'كل يوم تمرين فيه: قرفصاء أو دفع بالأرجل، دفع أفقي (بنش أو ضغط)، سحب (سحب أرضي أو عقلة)، ميل من الحوض (رفعة رومانية)، ودفع فوق الراس، وبطن. ٣ مجموعات لكل تمرين، ٨–١٢ تكرار، ويوم راحة بين كل يومين.',
            '٤ أسابيع',
            L('ACSM — إرشادات التمرين', 'https://www.acsm.org/'),
            L('NHS — التمرين', 'https://www.nhs.uk/live-well/exercise/')),
          S('الوزن والتكرارات: إزاي تختار',
            'اختار وزن تقدر تعمل بيه العدد المطلوب وفي آخر تكرارين بتحس إنك قربت تخلص (مش بتحاول ترفع وانت مش قادر أصلًا). لو قدرت تعمل ٣–٤ تكرارات زيادة عن المطلوب بسهولة، زوّد الوزن المرة الجاية. ده مقياس أبسط من أي حساب معقد.',
            'مستمر',
            L('ACSM', 'https://www.acsm.org/')),
          S('التقدم التدريجي',
            'الجسم بيتأقلم، فلو التمرين نفسه بنفس الوزن كل مرة مش هتتقدم. زوّد حاجة واحدة كل أسبوع أو أسبوعين: وزن بسيط، أو تكرار، أو مجموعة، أو تقليل الراحة. وسجّل كل تمرين عشان تعرف إنت زودت ولا لأ.',
            'مستمر',
            L('ACSM — إرشادات التمرين', 'https://www.acsm.org/'))
        ]
      },
      {
        title: 'التغذية',
        note: 'الأرقام هنا عامة. لو عندك حالة صحية أو بتاخد دوا، أو هدفك تغيير وزن كبير، اسأل أخصائي تغذية. مش بنبيع ولا بنوصف مكملات.',
        steps: [
          S('السعرات: الفكرة كلها',
            'لو أكلت سعرات أكتر من اللي بتصرفه، الوزن بيزيد؛ وأقل، بينقص. مفيش حاجة بتكسر القاعدة دي. اللي بيتغير هو إزاي توصله: أكل حقيقي فيه بروتين وخضار وكارب معقد، مش حرمان.',
            'أسبوع',
            L('Harvard — The Nutrition Source', 'https://nutritionsource.hsph.harvard.edu/'),
            L('NHS — الوزن الصحي', 'https://www.nhs.uk/live-well/healthy-weight/')),
          S('البروتين',
            'البروتين هو اللي بيبني العضلة، والمصادر الحقيقية: فراخ، سمك، لحمة، بيض، لبن، زبادي، بقوليات، وعدس. وزّعه على الوجبات بدل ما تحطه كله في وجبة واحدة، واربطه بتمرين المقاومة عشان الجسم يستخدمه.',
            'مستمر',
            L('Harvard — The Nutrition Source', 'https://nutritionsource.hsph.harvard.edu/')),
          S('المكملات: إيه اللي عليه دليل',
            'معظم المكملات مالهاش دليل قوي، وبعضها مش متأكد من محتواه أصلًا. اللي عليه أدلة أكتر من غيره: البروتين البودرة (لو مش بتوصل بروتين من الأكل)، والكرياتين مونوهيدرات. متشتريش حاجة قبل ما تقرا دليلها بنفسك، ومتاخدش «حرق دهون» من غير استشارة.',
            'أسبوع',
            L('Examine — تحليل المكملات بالأدلة', 'https://examine.com/'),
            L('Harvard — The Nutrition Source', 'https://nutritionsource.hsph.harvard.edu/')),
          S('المية والأملاح',
            'العرق بيريح مية وأملاح، ولو التمرين طويل أو الجو حر، المية لوحدها مش كفاية. اشرب على مدار اليوم، وزوّد شربك في أيام التمرين، ولو حسيت بدوخة أو صداع أو تشنجات ده مؤشر إنك مش شاربل كفايتك.',
            'مستمر',
            L('NHS — التمرين', 'https://www.nhs.uk/live-well/exercise/'))
        ]
      },
      {
        title: 'الاستمرارية والقياس',
        note: 'أهم مرحلة. البرنامج اللي مبتكملوش مابيعملش نتيجة، مهما كان مكتوب حلو.',
        steps: [
          S('إزاي تقيس تقدمك صح',
            'الوزن اليومي بيتقلب بسبب المية والأكل، فمتقيسوش كل يوم وتحكم. قيس وزنك مرة في الأسبوع بنفس الظروف، وقيس محيط الوسط، وصوّر نفسك مرة في الشهر. الأرقام اللي بتفرق هي الاتجاه على ٤–٨ أسابيع مش رقم يوم.',
            'مستمر',
            L('NHS — الوزن الصحي', 'https://www.nhs.uk/live-well/healthy-weight/')),
          S('النوم والراحة',
            'العضلة بتتبني وانت نايم مش وانت بترفع. قلة النوم بتقلل الأداء وبتزود الجوع. هدف عملي: ٧–٩ ساعات، وثبّت وقت النوم قدر الإمكان، وخلي يوم راحة كامل في الأسبوع على الأقل.',
            'مستمر'),
          S('خطة ٨ أسابيع',
            'اكتب خطة ٨ أسابيع في قالب سجل التمرين: ٣ أيام تمرين + أيام مشي، وهدف واحد للوزن أو القوة. راجع الخطة كل أسبوعين، وعدّل حاجة واحدة بس في المرة عشان تعرف إيه اللي نفع.',
            '٨ أسابيع',
            L('WHO — إرشادات النشاط البدني', 'https://www.who.int/news-room/fact-sheets/detail/physical-activity'),
            L('ACSM — إرشادات التمرين', 'https://www.acsm.org/'))
        ]
      }
    ];
  }


  /* --- مجال المهندس: ١٢ تخصص + أساس مشترك، بمصادر جامعية مفتوحة وجمعيات مهنية --- */
  const engineerField = professions.find(f => f.id === 'engineer');
  if (engineerField) {
    engineerField.soon = false;
    engineerField.level = 'من الصفر — اختيار التخصص';
    engineerField.duration = '٣ مراحل · ٢٠ خطوة · ١٢ تخصص';
    engineerField.outline = ['أساس مشترك: رياضة وفيزياء ورسم', 'التخصصات الـ١٢', 'مشروع وبورتفوليو'];
    engineerField.phases = [
      {
        title: 'الأساس المشترك (قبل ما تختار تخصص)',
        note: 'كل التخصصات الهندسية واقفة على نفس الأساس. اللي بيأسس صح بيختار تخصصه وهو عارف، مش بالسمع.',
        steps: [
          S('رياضيات: التفاضل والتكامل',
            'التفاضل والتكامل مش مادة بتعدي، ده لغة كل حاجة هندسية: معدلات التغير، المساحات، الحجوم، والأمثل. كتاب Calculus المفتوح من OpenStax بيغطي الأساس كامل بتمارين.',
            'شهر',
            L('OpenStax: Calculus Volume 1', 'https://openstax.org/details/books/calculus-volume-1'),
            L('MIT OpenCourseWare — رياضيات', 'https://ocw.mit.edu')),
          S('فيزياء: الميكانيكا',
            'القوى والحركة والشغل والطاقة والزخم — دي اللي بتفسر أي مبنى أو ماكينة أو محرك. كتاب University Physics المفتوح بيشرحها بحساباتها.',
            'شهر',
            L('OpenStax: University Physics Volume 1', 'https://openstax.org/details/books/university-physics-volume-1'),
            L('MIT OpenCourseWare — فيزياء', 'https://ocw.mit.edu')),
          S('الرسم الهندسي وبرامج التصميم',
            'المهندس بيوصف اللي عايزه بالرسم: مسقط، مقطع، أبعاد وتفاوتات. اتعلم أساس الرسم اليدوي الأول (لأنه بيخليك تفهم)، وبعده برنامج CAD.',
            'شهر',
            L('MIT OpenCourseWare — مساقات هندسية', 'https://ocw.mit.edu')),
          S('الوحدات والقياسات ودقة الأرقام',
            'أغلب أخطاء الحساب الهندسي بتيجي من الوحدات ومن تدوير الأرقام بدري. اتعلم تتبع الوحدة في كل خطوة، وتدوّر في الآخر بس، وتكتب النتيجة بالوحدة الصح.',
            'أسبوعين',
            L('MIT OpenCourseWare', 'https://ocw.mit.edu'))
        ]
      },
      {
        title: 'التخصصات الـ١٢',
        note: 'كل تخصص: يعني إيه، وبيشتغل في إيه، ومصدره المهني الرسمي. دوس «افتح مسار التخصص الكامل» تحت أي تخصص يوديك لمساره لوحده من الأول لآخر خطوة. مفيش برمجة هنا — البرمجة مجالها لوحده.',
        steps: [
          S('الهندسة المدنية',
            'كل اللي بيقف ويتحرك في المدن: مباني، كباري، طرق، سدود، وشبكات مياه وصرف. أساسها ميكانيكا الإنشاءات وتحليل الأحمال والخرسانة والحديد. جمعيتها المهنية ASCE.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-civil/roadmap'),
            L('ASCE — الجمعية الأمريكية للمهندسين المدنيين', 'https://www.asce.org'),
            L('MIT OpenCourseWare — هندسة مدنية', 'https://ocw.mit.edu')),
          S('الهندسة الميكانيكية',
            'أوسع تخصص: آلات، محركات، تبريد وتكييف، توربينات، وتصنيع. أساسها الديناميكا الحرارية وميكانيكا الموائع والمواد. جمعيتها ASME.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-mech/roadmap'),
            L('ASME — الجمعية الأمريكية للمهندسين الميكانيكيين', 'https://www.asme.org'),
            L('MIT OpenCourseWare — ميكانيكا', 'https://ocw.mit.edu')),
          S('الهندسة الكهربائية',
            'توليد ونقل وتوزيع الكهرباء، والآلات والمحركات، والإلكترونيات والقدرة. أساسها الدوائر والمجالات الكهرومغناطيسية. جمعيتها IEEE.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-elec/roadmap'),
            L('IEEE', 'https://www.ieee.org'),
            L('MIT OpenCourseWare — كهرباء', 'https://ocw.mit.edu')),
          S('الهندسة الكيميائية',
            'بتحوّل المواد الخام لمنتجات على نطاق صناعي: بتروكيماويات، أدوية، أغذية، أسمدة. أساسها انتقال الحرارة والكتلة وتشغيل الوحدات (Unit Operations). جمعيتها AIChE.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-chem/roadmap'),
            L('AIChE — الجمعية الأمريكية للمهندسين الكيميائيين', 'https://www.aiche.org'),
            L('MIT OpenCourseWare — هندسة كيميائية', 'https://ocw.mit.edu')),
          S('الهندسة المعمارية',
            'بتصمم المساحة اللي الناس بتعيش فيها: الشكل والضوء والحركة والمواد، مع الالتزام بالكود والسلامة. المعماري بيميل للتصميم، والمهندس المدني للتنفيذ والإنشاء. جمعيتها AIA.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-arch/roadmap'),
            L('AIA — المعهد الأمريكي للمعماريين', 'https://www.aia.org'),
            L('MIT OpenCourseWare — عمارة', 'https://ocw.mit.edu')),
          S('الهندسة الصناعية',
            'بتحسّن النظام كله: تدفق الإنتاج، المخزون، الجودة، الوقت، وتقليل الهدر. أقرب للرياضيات والإحصاء وبحوث العمليات من الماكينات. جمعيتها IISE.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-ind/roadmap'),
            L('IISE — معهد المهندسين الصناعيين', 'https://www.iise.org'),
            L('MIT OpenCourseWare', 'https://ocw.mit.edu')),
          S('الميكاترونيكس والروبوتيكس',
            'بيدمج ميكانيكا + إلكترونيات + تحكم + برمجة في جهاز واحد: روبوت، ماكينة CNC، أنظمة آلية. اللي بيميزه إنه بيشتغل على الحدود بين التخصصات.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-mecha/roadmap'),
            L('IEEE — الروبوتيكس والأنظمة', 'https://www.ieee.org'),
            L('MIT OpenCourseWare', 'https://ocw.mit.edu')),
          S('هندسة الفضاء',
            'مركبات وأقمار وصواريخ، واللي بيحكمها: الديناميكا الهوائية، الدفع، المواد الخفيفة، والتحكم. جمعيتها AIAA.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-aero/roadmap'),
            L('AIAA — معهد الملاحة الجوية والفضاء', 'https://www.aiaa.org'),
            L('MIT OpenCourseWare — فضاء', 'https://ocw.mit.edu')),
          S('هندسة البترول والتعدين',
            'استخراج الموارد من باطن الأرض بأمان وبأقل تكلفة: حفر، مكامن، ضغط، وسوائل. جمعية البترول SPE.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-petr/roadmap'),
            L('SPE — جمعية مهندسي البترول', 'https://www.spe.org'),
            L('MIT OpenCourseWare', 'https://ocw.mit.edu')),
          S('الهندسة البيئية والمياه',
            'معالجة مياه الشرب والصرف، جودة الهواء، وإدارة المخلفات. تخصصه بقى أساسي مع ندرة المياه. جمعيته WEF.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-env/roadmap'),
            L('WEF — اتحاد البيئة المائية', 'https://www.wef.org'),
            L('MIT OpenCourseWare — بيئة', 'https://ocw.mit.edu')),
          S('الهندسة الطبية الحيوية',
            'بتربط الطب بالهندسة: أجهزة طبية، أطراف صناعية، أعضاء، وهندسة أنسجة. محتاج أساس قوي في الفسيولوجي مع الميكانيكا والإلكترونيات. جمعيتها BMES.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-bio/roadmap'),
            L('BMES — جمعية الهندسة الطبية الحيوية', 'https://www.bmes.org'),
            L('MIT OpenCourseWare', 'https://ocw.mit.edu')),
          S('هندسة المواد واللحام',
            'بتدرس ليه الحديد بيصدّي، وليه الألومنيوم خفيف، وإزاي تلحم معدنين صح. أي صناعة بتقف على المواد واللحام. جمعية اللحام AWS.',
            'أسبوعين',
            L('افتح مسار التخصص الكامل ←', '#/f/eng-mat/roadmap'),
            L('AWS — الجمعية الأمريكية للحام', 'https://www.aws.org'),
            L('MIT OpenCourseWare — مواد', 'https://ocw.mit.edu'))
        ]
      },
      {
        title: 'مشروع وبورتفوليو',
        note: 'الشركات بتسأل: إنت عملت إيه؟ مش إنت درست إيه.',
        steps: [
          S('أول مشروع صغير',
            'اختار مشروع صغير يقدر يخلص في أسبوعين وله رسم وحساب: جسر من أعواد خشب باختبار حمل، دايرة كهربائية بسيطة، أو تصميم قطعة بسيطة في CAD. المهم إنك تكمله وتقيس نتيجته.',
            'أسبوعين',
            L('MIT OpenCourseWare', 'https://ocw.mit.edu')),
          S('كيف تكتب تقرير فني',
            'التقرير الفني: الهدف، الفروض، الحسابات، النتيجة، والأخطاء والحدود. مفيش تقرير هندسي من غير وحدات وأرقام ومراجع.',
            'أسبوع',
            L('ASME — موارد مهنية', 'https://www.asme.org/topics-resources')),
          S('الأخلاقيات والسلامة',
            'المهندس مسؤول عن سلامة الناس اللي هيستخدموا اللي هو عمله. لو حساب مش مطمّن أو كود مش متحقق، الصح إنك تقول مش هأمضي — ده مش تعطيل، ده شغل المهندس.',
            'أسبوع',
            L('ASCE — أخلاقيات المهنة', 'https://www.asce.org'),
            L('IEEE — الأخلاقيات', 'https://www.ieee.org')),
          S('بورتفوليو التخصص',
            'اجمع في ملف واحد: المشاريع، الرسومات، التقارير، وأي شهادة تدريب. ده اللي بتقدمه مع الـCV، وهو اللي بيفرق بين متخرج شاطر ومتخرج شبه غيره.',
            'مستمر',
            L('MIT OpenCourseWare', 'https://ocw.mit.edu'))
        ]
      }
    ];
  }


  /* ============================================================
     التجميع + توليد IDs ثابتة للخطوات
     ============================================================ */
  const FIELDS = [programming, cyber, ai, networks, vibe, ml, ctf, backend, apidesign, devops, seo].concat(professions);
  /* --- 7 مجالات جديدة: اللغات، القانون، التصوير، التسويق الرقمي، الكتابة، الطيران، الخياطة --- */
  const NEW_FIELDS = [
 {
  "id": "languages",
  "name": "اللغات",
  "en": "Languages",
  "icon": "globe",
  "tagline": "من اختيار اللغة والهدف، لعادة يومية واستماع وكلام، لمستوى موثق بشهادة معترف بها.",
  "level": "من الصفر — لغة واحدة لحد مستوى محادثة شغل",
  "duration": "٣ مراحل · ٩ خطوات",
  "tools": [
   "datetime",
   "percentage",
   "calculator"
  ],
  "templates": [
   "study-plan",
   "weekly-report",
   "cv"
  ],
  "outline": [
   "خطة لغة ٩٠ يوم",
   "سجل كلمات أسبوعي",
   "خطة تحضير امتحان"
  ],
  "phases": [
   {
    "title": "الأساس: اللغة والهدف",
    "note": "الهدف الواضح بيوفر شهور. حدد ليه ووصل فين قبل ما تبدأ.",
    "steps": [
     {
      "title": "اختيار اللغة والهدف",
      "desc": "السبب هو اللي بيمشي المشوار: سفر، شغل، دراسة، أو محتوى. اكتب هدف محدد بمستوى وتاريخ (مثلاً B1 في ٨ شهور) عشان تقيس عليه.",
      "time": "أسبوع",
      "links": [
       {
        "name": "CEFR — مجلس أوروبا",
        "url": "https://www.coe.int/en/web/common-european-framework-reference-languages"
       },
       {
        "name": "BBC Learning English",
        "url": "https://www.bbc.co.uk/learningenglish"
       }
      ],
      "video": {
       "id": "6i0G9-sEtUU",
       "title": "إزاي تختار اللغة الصح؟ وأهم لغة لازم تتعلمها في 2025!",
       "channel": "Mahmoud Elhusseini",
       "lang": "ar"
      }
     },
     {
      "title": "مستويات CEFR الستة",
      "desc": "A1 وA2 وB1 وB2 وC1 وC2: كل مستوى وصفه وقدرته. السوق والشغل والجامعات بيتكلموا بالمستويات دي، فأي هدف لازم يتكتب بواحد منها.",
      "time": "أسبوع",
      "links": [
       {
        "name": "CEFR — council of Europe",
        "url": "https://www.coe.int/en/web/common-european-framework-reference-languages"
       },
       {
        "name": "Cambridge English — المستويات",
        "url": "https://www.cambridgeenglish.org/exams-and-tests/cefr/"
       }
      ],
      "video": {
       "id": "xlvU_TIxJTc",
       "title": "ماهي مستويات اللغة الإنجليزية؟! معنى A1-A2-B1-B2-C1-C2 ...",
       "channel": "LinguaNancy",
       "lang": "ar"
      }
     },
     {
      "title": "الحروف والأصوات",
      "desc": "نظام الكتابة والصوتيات: أصوات مش موجودة في العربي (مثل th وr الإنجليزي، أو umlaut الألماني) بتحتاج تدريب منفصل. ابدأ بالصوت قبل الكلمة.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "International Phonetic Association",
        "url": "https://www.internationalphoneticassociation.org"
       },
       {
        "name": "Cambridge Dictionary — نطق مسموع",
        "url": "https://dictionary.cambridge.org"
       }
      ],
      "video": {
       "id": "x8tBLSjzmF4",
       "title": "كورس  الصوتيات:تعلم كل الرموز الصوتية فقط فى 25 دقيقة:: كورس شامل للمبتدئين",
       "channel": "Easy English",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "العادة والمدخلات",
    "note": "التكرار اليومي أهم من الجلسات الطويلة، والاستماع هو اللي بيبني الأذن.",
    "steps": [
     {
      "title": "عادة يومية ١٥–٣٠ دقيقة",
      "desc": "الجلسة القصيرة كل يوم بتغلب ٣ ساعات مرة في الأسبوع. حدد وقت ثابت، وسجل الأيام، وراجع الكلمات بالحفظ المتباعد بدل التكرار المباشر.",
      "time": "شهر",
      "links": [
       {
        "name": "Anki — الحفظ المتباعد",
        "url": "https://apps.ankiweb.net"
       },
       {
        "name": "BBC Learning English",
        "url": "https://www.bbc.co.uk/learningenglish"
       }
      ],
      "video": {
       "id": "zui7wMW-keQ",
       "title": "21 يوم لتطوير عادة تعلم اللغة",
       "channel": "د.وليد خالد",
       "lang": "ar"
      }
     },
     {
      "title": "الاستماع والفهم",
      "desc": "المدخلات المفهومة: محتوى أصعب شوية من مستواك بفهم منه أغلب المعنى. ابدأ بترجمة، وبعدها استمع من غير ترجمة، وكرر نفس المقطع.",
      "time": "شهر",
      "links": [
       {
        "name": "BBC Learning English — استماع",
        "url": "https://www.bbc.co.uk/learningenglish"
       },
       {
        "name": "DW — تعلّم الألمانية",
        "url": "https://learngerman.dw.com/en/overview"
       }
      ],
      "video": {
       "id": "FoxJ1JzYnbs",
       "title": "كورس شامل لتحسين وتقوية مهارة الاستماع في اللغة الانجليزية من الصفر : تعلم مهارة الاستماع : الحلقة 1",
       "channel": "ZAmericanEnglish",
       "lang": "ar"
      }
     },
     {
      "title": "الكلمات في سياق",
      "desc": "قائمة الكلمات عالية التكرار (٥٠٠–١٠٠٠ كلمة) بتغطي أغلب الكلام اليومي. احفظ الكلمة في جملة، مش لوحدها، وسجلها ببطاقة فيها مثال وصوت.",
      "time": "شهر",
      "links": [
       {
        "name": "Anki — الحفظ المتباعد",
        "url": "https://apps.ankiweb.net"
       },
       {
        "name": "Cambridge Dictionary",
        "url": "https://dictionary.cambridge.org"
       }
      ],
      "video": {
       "id": "fCkL-lGTayo",
       "title": "نسيان الكلمات الانجليزية : افضل طريقة لحفظ الكلمات الانجليزية بسهولة و بسرعة ✅",
       "channel": "ZAmericanEnglish",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "الكلام والامتحان",
    "note": "المستوى بيتقاس بالكلام والامتحان، مش بعدد الكلمات.",
    "steps": [
     {
      "title": "المحادثة والنطق",
      "desc": "اتكلم من أول أسبوع ولو بجمل قصيرة، والصوت المسجل بيراجع نفسك. شريك محادثة أو مدرس بيركز على التصحيح في الوقت المناسب، مش على كل غلطة.",
      "time": "شهرين",
      "links": [
       {
        "name": "CEFR — مجلس أوروبا",
        "url": "https://www.coe.int/en/web/common-european-framework-reference-languages"
       },
       {
        "name": "BBC Learning English",
        "url": "https://www.bbc.co.uk/learningenglish"
       }
      ],
      "video": {
       "id": "-bLTifwgqis",
       "title": "كيف تتكلم انجليزي بطلاقة؟ 8 خطوات تخلصك من الترجمة بمخك",
       "channel": "دليلك للانجليزي",
       "lang": "ar"
      }
     },
     {
      "title": "القراءة والكتابة",
      "desc": "القواعد اللي بتفرق فعلاً في الفهم، وبعدها كتابة قصيرة كل يوم (١٠٠ كلمة) بمراجعة. القراءة بمستوى أعلى شوية بتوسع المفردات بسرعة.",
      "time": "شهرين",
      "links": [
       {
        "name": "Cambridge Dictionary",
        "url": "https://dictionary.cambridge.org"
       },
       {
        "name": "Purdue OWL — كتابة",
        "url": "https://owl.purdue.edu/owl/purdue_owl.html"
       }
      ],
      "video": {
       "id": "hCOkuCBVrqM",
       "title": "Academic Writing Crash Course| الكورس الشامل للكتابة بالإنجليزية (من الجملة إلى المقال)",
       "channel": "IELTS Academy 9",
       "lang": "ar"
      }
     },
     {
      "title": "امتحان أو هدف موثق",
      "desc": "كل شهادة ليها معنى وصلاحية: IELTS وTOEFL للإنجليزي، Goethe وTestDaF للألماني، DELF وDALF للفرنسي، TÖMER للتركي. اختار اللي بيطلبه جهة العمل أو الجامعة، مش الأشهر.",
      "time": "شهر",
      "links": [
       {
        "name": "IELTS — الموقع الرسمي",
        "url": "https://ielts.org"
       },
       {
        "name": "TOEFL — ETS",
        "url": "https://www.ets.org/toefl.html"
       },
       {
        "name": "Cambridge English — CEFR",
        "url": "https://www.cambridgeenglish.org/exams-and-tests/cefr/"
       }
      ],
      "video": {
       "id": "m3D7Vg2yCdo",
       "title": "أشهر امتحان إنجليزي في العالم | كل شئ تحتاج أن تعرفه عن امتحان الأيلتس  IELTS",
       "channel": "دروس أونلاين",
       "lang": "ar"
      }
     }
    ]
   }
  ],
  "courses": [
   {
    "name": "BBC Learning English",
    "provider": "BBC",
    "url": "https://www.bbc.co.uk/learningenglish",
    "price": "مجاني",
    "cert": false,
    "note": "دروس ومقاطع قصيرة بمستويات، مجانية بالكامل من غير شهادة."
   },
   {
    "name": "DW — تعلّم الألمانية",
    "provider": "Deutsche Welle",
    "url": "https://learngerman.dw.com/en/overview",
    "price": "مجاني",
    "cert": false,
    "note": "كورسات ألمانية بمستويات A1 لـ C، مجانية، وشهادات الكورسات الداخلية مش معتمدة رسميًا."
   },
   {
    "name": "Duolingo",
    "provider": "Duolingo",
    "url": "https://www.duolingo.com",
    "price": "مجاني جزئيًا",
    "cert": false,
    "note": "تمارين يومية بلغات كتير. النسخة المجانية كافية للبداية، والمدفوعة بتشيل الإعلانات."
   },
   {
    "name": "Cambridge English — امتحانات معتمدة",
    "provider": "Cambridge University Press & Assessment",
    "url": "https://www.cambridgeenglish.org/exams-and-tests/",
    "price": "مدفوع",
    "cert": true,
    "group": "مدفوع · شهادة معتمدة",
    "note": "امتحانات إنجليزي بشهادة معترف بها دوليًا (B1 Preliminary، B2 First، C1 Advanced). الرسوم على صفحة المركز المحلي وقت التسجيل."
   },
   {
    "name": "IELTS",
    "provider": "British Council / IDP / Cambridge",
    "url": "https://ielts.org",
    "price": "مدفوع",
    "cert": true,
    "group": "مدفوع · شهادة معتمدة",
    "note": "امتحان إنجليزي للدراسة والهجرة، شهادة صالحة سنتين. الرسوم بتختلف بالبلد."
   }
  ],
  "books": [],
  "soon": false
 },
 {
  "id": "law",
  "name": "القانون والمحاماة",
  "en": "Law",
  "icon": "flag",
  "tagline": "من مصادر القانون وأقسامه، لقراءة النص وصياغة العقد والمذكرة، لمسار المحامي من التدريب للتخصص.",
  "level": "من الصفر — معرفة قانونية أو طريق مهنة",
  "duration": "٣ مراحل · ٩ خطوات",
  "tools": [
   "datetime",
   "percentage",
   "calculator"
  ],
  "templates": [
   "context-doc",
   "meeting-notes",
   "cv"
  ],
  "outline": [
   "ملخص مادة قانونية",
   "قالب مذكرة دفاع",
   "خطة تدريب في مكتب"
  ],
  "phases": [
   {
    "title": "الأساس: مصادر القانون",
    "note": "القانون مش رأي: نص ومصدر واختصاص. الترتيب هو اللي بيحل التعارض.",
    "steps": [
     {
      "title": "القانون وأقسامه",
      "desc": "قانون عام وقانون خاص: العام بين الدولة والفرد (دستوري وإداري وجنائي)، والخاص بين الأفراد (مدني وتجاري وعمل وأسرة). كل قسم له محاكمه وأصوله.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "United Nations — القانون الدولي",
        "url": "https://www.un.org/en/global-issues/international-law-and-justice"
       },
       {
        "name": "WIPO — الملكية الفكرية",
        "url": "https://www.wipo.int"
       }
      ],
      "video": {
       "id": "ymxZZVcf7vo",
       "title": "نظرية القانون - فروع القانون ( القانون العام - القانون الخاص ) - أ/ فرج ناجي",
       "channel": "Farag Nagi",
       "lang": "ar"
      }
     },
     {
      "title": "مصادر القانون",
      "desc": "الدستور، ثم التشريع واللوائح، ثم العرف والاجتهاد القضائي والفقه. فيه أنظمة بتعتمد السابقة القضائية (common law) وأنظمة بتعتمد النص المكتوب (civil law) — والفرق بيأثر على طريقة الاستدلال.",
      "time": "شهر",
      "links": [
       {
        "name": "ICRC — القانون الدولي الإنساني",
        "url": "https://ihl-databases.icrc.org/en/ihl-treaties"
       },
       {
        "name": "International Court of Justice",
        "url": "https://www.icj-cij.org"
       }
      ],
      "video": {
       "id": "wEDe6ydbFuo",
       "title": "مصادر القانون | التشريع والعرف والشريعة الإسلامية ببساطة | الحلقة 4",
       "channel": "alqanun bibasata | القانون ببساطة ",
       "lang": "ar"
      }
     },
     {
      "title": "النظام القضائي ودرجات التقاضي",
      "desc": "ابتدائي واستئناف ونقض: كل درجة بتعيد النظر في إيه بالظبط، ومتى يسقط الحق في الطعن. معرفة الاختصاص المكاني والنوعي قبل أي قضية.",
      "time": "شهر",
      "links": [
       {
        "name": "United Nations — المحاكم",
        "url": "https://www.icj-cij.org"
       },
       {
        "name": "ICC — المحكمة الجنائية الدولية",
        "url": "https://www.icc-cpi.int"
       }
      ],
      "video": {
       "id": "4RwrGCtZcC0",
       "title": "درجات التقاضي 1.2.3 ⚖️👨‍⚖️",
       "channel": "NEXT ;",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "الشغل الورقي",
    "note": "المحامي بيكسب بالقلم: قراءة نص، صياغة عقد، ومذكرة مقنعة.",
    "steps": [
     {
      "title": "قراءة النص القانوني",
      "desc": "المادة بتتقري بأركانها وشروطها واستثناءاتها ونطاق تطبيقها. التفسير بيبدأ بمعنى النص، وبعدها الأعمال التحضيرية والغاية، مش بالرأي الشخصي.",
      "time": "شهر",
      "links": [
       {
        "name": "ICRC — المعاهدات",
        "url": "https://ihl-databases.icrc.org/en/ihl-treaties"
       },
       {
        "name": "WIPO Lex — قوانين الدول",
        "url": "https://www.wipo.int/wipolex/en/"
       }
      ],
      "video": {
       "id": "Wf1j9_NI9xI",
       "title": "كيفيه تفسير ماده من مواد القانون بكل سهوله",
       "channel": "حقوق المنصوره",
       "lang": "ar"
      }
     },
     {
      "title": "صياغة عقد",
      "desc": "أركان العقد: رضا، محل، سبب، أهلية. العقد الجيد بيحدد الالتزامات والمواعيد والجزاءات وطريقة فض النزاع (محكمة أو تحكيم) والقانون الواجب التطبيق.",
      "time": "شهر",
      "links": [
       {
        "name": "UNCITRAL — نصوص التجارة الدولية",
        "url": "https://uncitral.un.org/en/texts"
       },
       {
        "name": "WIPO — الملكية الفكرية",
        "url": "https://www.wipo.int"
       }
      ],
      "video": {
       "id": "rPmPUc_Cz6w",
       "title": "أركان العقد في القانون ⚖️",
       "channel": "نافذة على القانون",
       "lang": "ar"
      }
     },
     {
      "title": "المذكرات والمرافعة",
      "desc": "المذكرة: وقائع مختصرة، دفوع مرتبة، مستندات مرقمة، وطلبات واضحة. الترتيب والاختصار بيأثروا على القارئ أكتر من الطول.",
      "time": "شهر",
      "links": [
       {
        "name": "ICJ — قرارات وأحكام",
        "url": "https://www.icj-cij.org"
       }
      ],
      "video": {
       "id": "olpSO3KiVjY",
       "title": "إزاي تكتب مذكرة قانونية قوية؟ | شرح عملي لكتابة المذكرات للمحامين وطلاب الحقوق",
       "channel": "شيماء حسني المحامية",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "المسار المهني",
    "note": "التخصص والتدريب هما اللي بيحولوا المعرفة لمهنة.",
    "steps": [
     {
      "title": "التخصص",
      "desc": "تجاري، جنائي، أسرة، عمل، ضرائب، ملكية فكرية، أو تحكيم. التخصص بيبني سمعة وسعر، بس محتاج أساس عام قوي الأول.",
      "time": "شهرين",
      "links": [
       {
        "name": "WIPO — الملكية الفكرية",
        "url": "https://www.wipo.int"
       },
       {
        "name": "UNCITRAL",
        "url": "https://uncitral.un.org/en/texts"
       }
      ],
      "video": {
       "id": "5fL9rydQx-Q",
       "title": "تخصص القانون | تخصص القضاة والمحامين",
       "channel": "بوصلة التخصّص",
       "lang": "ar"
      }
     },
     {
      "title": "التدريب والمحاماة",
      "desc": "التدريب في مكتب بيعلم أصول العمل: صياغة، إيداع، مواعيد، وسرية. أخلاقيات المهنة وسرية العميل وتضارب المصالح مش رفاهية — مخالفتها بتكلف الترخيص.",
      "time": "٦ شهور",
      "links": [
       {
        "name": "United Nations — سيادة القانون",
        "url": "https://www.un.org/ruleoflaw/"
       }
      ],
      "video": {
       "id": "B1Ac6Ux4SWA",
       "title": "فترة التدريب في المحاماة ...السنين اللي بتصنع المحامي",
       "channel": "يوسف محمود | القانون ببساطة",
       "lang": "ar"
      }
     },
     {
      "title": "القانون الدولي والأنظمة المقارنة",
      "desc": "الاتفاقيات الدولية والمعاهدات بتنطبق على الدول بعد التصديق، وبعضها بينزل في القانون الداخلي. مقارنة نظامين بتوسع الحلول، ومهمة في التحكيم والعقود العابرة للحدود.",
      "time": "شهر",
      "links": [
       {
        "name": "UNCITRAL — التحكيم والتجارة",
        "url": "https://uncitral.un.org/en/texts"
       },
       {
        "name": "ICRC — القانون الدولي الإنساني",
        "url": "https://ihl-databases.icrc.org/en/ihl-treaties"
       }
      ],
      "video": {
       "id": "4qyZ8muyD9o",
       "title": "القانون الدولي العام 4: مصادر القانون الدولي وتصنيفها وتدرجها",
       "channel": "Said Saddiki سعيد الصديقي",
       "lang": "ar"
      }
     }
    ]
   }
  ],
  "courses": [
   {
    "name": "Justice — Harvard University",
    "provider": "edX · HarvardX",
    "url": "https://www.edx.org/learn/justice/harvard-university-justice",
    "price": "مجاني · شهادة مدفوعة",
    "cert": true,
    "group": "مدفوع · شهادة معتمدة",
    "note": "مقدمة في الفلسفة السياسية والقانونية (ساندل). الشهادة على edX مقابل رسوم موضحة على صفحة الكورس وقت الفحص ٤ ديسمبر ٢٠٢٦."
   },
   {
    "name": "Introduction to English Common Law",
    "provider": "Coursera · University of London",
    "url": "https://www.coursera.org/learn/english-common-law",
    "price": "مجاني · شهادة مدفوعة",
    "cert": true,
    "group": "مدفوع · شهادة معتمدة",
    "note": "أساس النظام الإنجليزي والسابقة القضائية. الشهادة مدفوعة، وممكن تطلب مساعدة مالية من كورسيرا."
   },
   {
    "name": "WIPO Academy",
    "provider": "WIPO",
    "url": "https://www.wipo.int/academy/en/",
    "price": "مجاني جزئيًا",
    "cert": true,
    "group": "شهادة مقابل رسوم في بعض الكورسات",
    "note": "كورسات ملكية فكرية، بعضها مجاني وبعضها بشهادة مقابل رسوم موضحة على صفحة الكورس."
   },
   {
    "name": "UNCITRAL — نصوص ومراجع",
    "provider": "United Nations",
    "url": "https://uncitral.un.org/en/texts",
    "price": "مجاني",
    "cert": false,
    "note": "نصوص اتفاقيات التجارة والتحكيم بالعربي والإنجليزي، مرجع مش كورس."
   }
  ],
  "books": [],
  "soon": false
 },
 {
  "id": "photography",
  "name": "التصوير الفوتوغرافي والفيديو",
  "en": "Photography & Video",
  "icon": "image",
  "tagline": "من مثلث التعريض والعدسة، للإضاءة والتكوين، لتصوير عميل وتسليم شغل كامل.",
  "level": "من الصفر — بكاميرا موبايل أو كاميرا احترافية",
  "duration": "٣ مراحل · ٩ خطوات",
  "tools": [
   "percentage",
   "calculator",
   "datetime"
  ],
  "templates": [
   "project-plan",
   "invoice",
   "weekly-report"
  ],
  "outline": [
   "خطة تصوير جلسة",
   "قالب عرض سعر",
   "تشيك ليست يوم تصوير"
  ],
  "phases": [
   {
    "title": "الكاميرا والأساس",
    "note": "التعريض مش تخمين: ثلاث إعدادات وعلاقتهم ببعض.",
    "steps": [
     {
      "title": "مثلث التعريض",
      "desc": "فتحة العدسة وسرعة الغالق وISO: كل واحد بيغير كمية الضوء ونتيجة تانية (عمق الميدان، تجميد الحركة، التشويش). تعلم تقرأ هيستوجرام الصورة بدل شاشة الكاميرا.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "Cambridge in Colour — أساسيات",
        "url": "https://www.cambridgeincolour.com/tutorials.htm"
       },
       {
        "name": "Nikon — تعلّم التصوير",
        "url": "https://www.nikonusa.com/learn-and-explore"
       }
      ],
      "video": {
       "id": "ydRFWMR6PUo",
       "title": "كل ما تريد معرفته عن مثلث التعريض | شرح مفصل وتطبيق عملي",
       "channel": "Feras Awad Films",
       "lang": "ar"
      }
     },
     {
      "title": "العدسات والمسافات البؤرية",
      "desc": "العدسة الواسعة بتوسع المنظر وبتشوه الأطراف، والطويلة بتضغط الخلفية وتفصل الوجه. عمق الميدان بيتحكم فيه الفتحة والمسافة والبعد البؤري مع بعض.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "Cambridge in Colour — العدسات",
        "url": "https://www.cambridgeincolour.com/tutorials.htm"
       },
       {
        "name": "DPReview — مرجع الكاميرات",
        "url": "https://www.dpreview.com"
       }
      ],
      "video": {
       "id": "msMWm60nG6A",
       "title": "كورس التصوير الفوتوغرافي للمتبدئين | حلقة (26) البعد البؤري Focal Lenght",
       "channel": "Mohammad Salama",
       "lang": "ar"
      }
     },
     {
      "title": "الملفات والألوان",
      "desc": "RAW بيحتفظ بأكبر قدر من البيانات وبيدي مساحة تعديل، وJPEG جاهز للنشر بحجم أصغر. مساحة اللون ودرجة حرارة اللون (توازن البياض) بيتحددوا قبل التصوير مش بعده.",
      "time": "أسبوع",
      "links": [
       {
        "name": "DPReview — مرجع الصيغ",
        "url": "https://www.dpreview.com"
       },
       {
        "name": "Cambridge in Colour — إدارة الألوان",
        "url": "https://www.cambridgeincolour.com/tutorials.htm"
       }
      ],
      "video": {
       "id": "RCjXFfYUq14",
       "title": "الفرق بين JPEG vs Raw في التصوير الفوتوغرافي | شرح RAW مقابل JPEG | Raw V.S JPG",
       "channel": "نواف الخالدي NAWAF ALKHALDI",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "الصورة",
    "note": "الإضاءة والتكوين بيفرقوا أكتر من الكاميرا.",
    "steps": [
     {
      "title": "الإضاءة الطبيعية",
      "desc": "اتجاه الضوء بيحدد شكل الوجه والظل: جانبي للنحت، أمامي للنعومة، وخلفي للصورة الظلية. ساعة قريبة من الشروق والغروب ضوءها أدفأ وأخف على البشرة.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "Cambridge in Colour — الإضاءة",
        "url": "https://www.cambridgeincolour.com/tutorials.htm"
       },
       {
        "name": "Nikon — تعلّم التصوير",
        "url": "https://www.nikonusa.com/learn-and-explore"
       }
      ],
      "video": {
       "id": "tdSjbzagWaw",
       "title": "٥ نصائح عملية للاستفادة من الإضاءة الطبيعية في تصويرك",
       "channel": "Faisal Hasnoon",
       "lang": "ar"
      }
     },
     {
      "title": "التكوين",
      "desc": "قاعدة الأثلاث والخطوط والإطار: العين بتقرأ الصورة في مسار. ابعد العنصر المهم عن النص وخلي فيه مساحة للحركة أو النظر.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "Cambridge in Colour — التكوين",
        "url": "https://www.cambridgeincolour.com/tutorials.htm"
       }
      ],
      "video": {
       "id": "VpTmxijreiY",
       "title": "التكوين | أساسيات التصوير | الجزء الأول",
       "channel": "Fady Habashy فادي حبشي",
       "lang": "ar"
      }
     },
     {
      "title": "الفلاش والإضاءة الصناعية",
      "desc": "الفلاش المباشر بيقسى الظل، والسوفت بوكس بيوسع مصدر الضوء فينعمه. إضاءة استوديو بسيطة: مفتاح + مالئ + خلفية، وسلّم الإضاءة (key/fill ratio) بيتقاس.",
      "time": "شهر",
      "links": [
       {
        "name": "Cambridge in Colour — الإضاءة",
        "url": "https://www.cambridgeincolour.com/tutorials.htm"
       },
       {
        "name": "Nikon — تعلّم التصوير",
        "url": "https://www.nikonusa.com/learn-and-explore"
       }
      ],
      "video": {
       "id": "3WFA2RVKMGw",
       "title": "شرح الإضاءة الفرق بين السوفت بوكس والأوكتا",
       "channel": "تصوير | Hisham Elrefaie",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "الفيديو والشغل",
    "note": "الفيديو مش صور متحركة: إعدادات وصوت وتسليم.",
    "steps": [
     {
      "title": "إعدادات الفيديو",
      "desc": "٢٤ و٢٥ و٣٠ و٦٠ إطار في الثانية لكل واحد استخدامه. قاعدة ١٨٠ درجة بتخلي سرعة الغالق ضعف معدل الإطارات، وبروفايل Log بيوسع المدى الديناميكي مقابل معالجة لاحقة.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "DaVinci Resolve — تدريب رسمي",
        "url": "https://www.blackmagicdesign.com/products/davinciresolve/training"
       }
      ],
      "video": {
       "id": "w2q6kIXEmVk",
       "title": "ما هو أنسب إطار بالثانية للتصوير Frame Rate ؟ (الدليل للشامل)",
       "channel": "Abdullah Nimeh - عبدالله نعمه",
       "lang": "ar"
      }
     },
     {
      "title": "الصوت في الفيديو",
      "desc": "الصوت الضعيف بيهد الفيديو القوي: مايك خارجي أقرب للفم، ومستوى تسجيل آمن، ومزامنة بالكلاك أو تلقائيًا في المونتاج.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "DaVinci Resolve — تدريب رسمي",
        "url": "https://www.blackmagicdesign.com/products/davinciresolve/training"
       }
      ],
      "video": {
       "id": "XGhl2SWEEQ0",
       "title": "تسجيل الصوت بأكثر من مايك فى الفيديو وضبط الصوت على الصورة | record video with multi mics",
       "channel": "يحيى الحاكم - Yahia Elhakem",
       "lang": "ar"
      }
     },
     {
      "title": "تسليم شغل العميل",
      "desc": "قبل التصوير: عرض سعر مكتوب وعدد الصور والتعديلات ومواعيد التسليم وحقوق الاستخدام. بعده: نسخة معدلة + نسخة أصلية + أرشفة بترقيم.",
      "time": "شهر",
      "links": [
       {
        "name": "Cambridge in Colour — مرجع",
        "url": "https://www.cambridgeincolour.com/tutorials.htm"
       },
       {
        "name": "DPReview",
        "url": "https://www.dpreview.com"
       }
      ],
      "video": {
       "id": "SL5koAfpOpc",
       "title": "ازاى تسعر شغلك كمصور فوتوغرافى ؟",
       "channel": "Ahmed Saeed",
       "lang": "ar"
      }
     }
    ]
   }
  ],
  "courses": [
   {
    "name": "Cambridge in Colour — دروس تصوير",
    "provider": "Cambridge in Colour",
    "url": "https://www.cambridgeincolour.com/tutorials.htm",
    "price": "مجاني",
    "cert": false,
    "note": "مرجع مجاني في التعريض والعدسات والإضاءة والألوان."
   },
   {
    "name": "Nikon — تعلّم التصوير",
    "provider": "Nikon",
    "url": "https://www.nikonusa.com/learn-and-explore",
    "price": "مجاني",
    "cert": false,
    "note": "دروس أساسيات من صانع كاميرات، مجانية."
   },
   {
    "name": "DaVinci Resolve — تدريب رسمي",
    "provider": "Blackmagic Design",
    "url": "https://www.blackmagicdesign.com/products/davinciresolve/training",
    "price": "مجاني",
    "cert": false,
    "note": "كتاب تدريب رسمي ومجاني لبرنامج المونتاج والتصحيح اللوني، والبرنامج نفسه بنسخة مجانية."
   },
   {
    "name": "DPReview",
    "provider": "DPReview",
    "url": "https://www.dpreview.com",
    "price": "مجاني",
    "cert": false,
    "note": "مراجعات ومقارنات كاميرات وعدسات، مرجع مجاني."
   }
  ],
  "books": [],
  "soon": false
 },
 {
  "id": "marketing",
  "name": "التسويق الرقمي وريادة الأعمال",
  "en": "Digital Marketing",
  "icon": "chart",
  "tagline": "من العميل والقيمة، لقنوات ومحتوى وإعلانات وقياس، لخطة تسويق وإطلاق أول منتج.",
  "level": "من الصفر — لصاحب مشروع أو شغل تسويق",
  "duration": "٣ مراحل · ٩ خطوات",
  "tools": [
   "percentage",
   "calculator",
   "datetime"
  ],
  "templates": [
   "seo-audit",
   "project-plan",
   "weekly-report"
  ],
  "outline": [
   "خطة تسويق ٩٠ يوم",
   "قالب تحليل منافسين",
   "لوحة قياس القمع"
  ],
  "phases": [
   {
    "title": "الأساس",
    "note": "التسويق مش إعلانات: عميل وقيمة ورسالة.",
    "steps": [
     {
      "title": "العميل والقيمة",
      "desc": "العميل المثالي (ICP) ومشكلته الحقيقية، وعرض القيمة اللي بيحلها. الرسالة بتتكتب بلغة العميل مش بلغة الشركة.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "HubSpot — التسويق",
        "url": "https://blog.hubspot.com/marketing"
       },
       {
        "name": "Google Digital Garage",
        "url": "https://learndigital.withgoogle.com/digitalgarage"
       }
      ],
      "video": {
       "id": "ymBsJTuobBA",
       "title": "اهمية وطريقة تحديد و تحليل العميل المستهدف",
       "channel": "Zalabany",
       "lang": "ar"
      }
     },
     {
      "title": "القمع والتسعير",
      "desc": "من زائر لعميل: قمع التحويل ومراحله. LTV مقابل CAC: لو تكلفة جلب العميل أعلى من قيمته، الإعلان بيخسر مهما زادت المبيعات.",
      "time": "شهر",
      "links": [
       {
        "name": "Google Digital Garage",
        "url": "https://learndigital.withgoogle.com/digitalgarage"
       },
       {
        "name": "HubSpot — التسويق",
        "url": "https://blog.hubspot.com/marketing"
       }
      ],
      "video": {
       "id": "vZqo9nxhkvY",
       "title": "تكلفة اكتساب العميل وقيمة العميل ومعدل الفقد (CAC and LTV and Churn) | شرح مبسط بالمصري",
       "channel": "BD Talks",
       "lang": "ar"
      }
     },
     {
      "title": "خطة التسويق",
      "desc": "هدف قابل للقياس بمدة، وميزانية، وقنوات مختارة على أساس الجمهور مش على أساس الشهرة. خطة صفحة واحدة أفضل من ملف ٤٠ صفحة مش بيتنفذ.",
      "time": "شهر",
      "links": [
       {
        "name": "Google Digital Garage",
        "url": "https://learndigital.withgoogle.com/digitalgarage"
       },
       {
        "name": "HubSpot — التسويق",
        "url": "https://blog.hubspot.com/marketing"
       }
      ],
      "video": {
       "id": "KVi0pqn9zcs",
       "title": "طريقة عمل خطة تسويقية ناجحة ؟ | الشرح بمنتهي البساطة بدون تعقيدات",
       "channel": "Bassem Magdy - Media Buyer",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "القنوات",
    "note": "قناة واحدة بتشتغل غلط أحسن من خمسة نص نص.",
    "steps": [
     {
      "title": "المحتوى وSEO",
      "desc": "المحتوى بيبدأ من سؤال العميل مش من اسم المنتج. الـSEO: نية البحث، عنوان ووصف، روابط داخلية، وسرعة الصفحة. مجال SEO المستقل في الموقع بيوسع الجزء ده.",
      "time": "شهرين",
      "links": [
       {
        "name": "Google Search Central",
        "url": "https://developers.google.com/search/docs"
       },
       {
        "name": "Google Analytics",
        "url": "https://support.google.com/analytics"
       }
      ],
      "video": {
       "id": "9AcpLGRaya0",
       "title": "كورس سيو - تعلم تحسين محركات البحث بالعربية SEO full course",
       "channel": "انطلق أونلاين",
       "lang": "ar"
      }
     },
     {
      "title": "السوشيال والإعلانات",
      "desc": "كل منصة ليها شكل إعلان وأهلية جمهور. ابدأ بميزانية صغيرة، اختبر أكثر من نسخة، وحدد مقياس واحد للنجاح (نقرة، رسالة، أو عملية شراء) قبل ما تصرف.",
      "time": "شهرين",
      "links": [
       {
        "name": "Google Ads — المساعدة",
        "url": "https://support.google.com/google-ads"
       },
       {
        "name": "HubSpot — التسويق",
        "url": "https://blog.hubspot.com/marketing"
       }
      ],
      "video": {
       "id": "e1crNlVzFZE",
       "title": "كورس اعلانات فيسبوك كامل في 15 دقيقة بعد تحديثات 2026 خطوة بخطوة بالتفصيل ",
       "channel": "محمود ابو دوله Mahmoud abo Dola",
       "lang": "ar"
      }
     },
     {
      "title": "البريد والاحتفاظ",
      "desc": "قائمة بريد مملوكة أحسن من متابعين مستأجرين. رسالة ترحيب وتسلسل قصير وإرسال منتظم بلا إغراق، وقائمة بتنضف كل فترة.",
      "time": "شهر",
      "links": [
       {
        "name": "Mailchimp — مراجع",
        "url": "https://mailchimp.com/resources/"
       },
       {
        "name": "HubSpot — التسويق",
        "url": "https://blog.hubspot.com/marketing"
       }
      ],
      "video": {
       "id": "9P86F3H4rcg",
       "title": "دليل التسويق عبر البريد الإلكتروني للمبتدئين (2026)",
       "channel": "Metics Media | عربى",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "القياس والإطلاق",
    "note": "اللي مش بيتقاس مش بيتحسن، والإطلاق تعلم مش احتفال.",
    "steps": [
     {
      "title": "التحليلات والأحداث",
      "desc": "GA4 ووسوم UTM: تعرف مصدر كل زيارة وأي قناة بتجيب ناس بتشتري. الأحداث (event) أهم من الزيارات وحدها.",
      "time": "شهر",
      "links": [
       {
        "name": "Google Analytics — المساعدة",
        "url": "https://support.google.com/analytics"
       },
       {
        "name": "Google Tag Manager",
        "url": "https://support.google.com/tagmanager"
       }
      ],
      "video": {
       "id": "hle-VAnbQ6g",
       "title": "Google Analytics 4 (GA4) شرح كامل + ربط بالموقع + تطبيق عملي لكل جزئية | Google Ads Practice Course",
       "channel": "Content Is Content",
       "lang": "ar"
      }
     },
     {
      "title": "اختبار A/B",
      "desc": "غيّر عنصر واحد في المرة، وحدد حجم عينة ومدة قبل ما تبدأ. النتيجة اللي مش ذات دلالة إحصائية مش نتيجة.",
      "time": "شهر",
      "links": [
       {
        "name": "Google Optimize — أساسيات الاختبار",
        "url": "https://support.google.com/optimize"
       }
      ],
      "video": {
       "id": "ehzbTR5wWKs",
       "title": "كيف تختبر اعلاناتك لتضمن افضل نتيجة | اختبار ال  AB - test",
       "channel": "مصطفى المهندس - تسويق الكتروني ",
       "lang": "ar"
      }
     },
     {
      "title": "الإطلاق وأول ١٠ عملاء",
      "desc": "منتج صغير (MVP) بيحل مشكلة واحدة، وتجربة مع ١٠ عملاء حقيقيين بتعلم أكتر من ستة شهور تطوير. بعدها كرر على أساس ملاحظاتهم.",
      "time": "شهرين",
      "links": [
       {
        "name": "Google Digital Garage",
        "url": "https://learndigital.withgoogle.com/digitalgarage"
       },
       {
        "name": "HubSpot — التسويق",
        "url": "https://blog.hubspot.com/marketing"
       }
      ],
      "video": {
       "id": "2-jz7VlDzxU",
       "title": "عشر خطوات عملية لبناء منتجك الرقمي الأول (دورة / كتاب / كوتشنج / استشارات / قوالب..الخ)|  ثابت حجازي",
       "channel": "الدكتور ثابت حجازي Dr. Thabit Hejazi",
       "lang": "ar"
      }
     }
    ]
   }
  ],
  "courses": [
   {
    "name": "Google Digital Garage — أساسيات التسويق الرقمي",
    "provider": "Google",
    "url": "https://learndigital.withgoogle.com/digitalgarage",
    "price": "مجاني",
    "cert": true,
    "group": "شهادة مجانية",
    "note": "كورس مجاني بشهادة إتمام من Google (مش شهادة مهنية معتمدة)."
   },
   {
    "name": "Google Analytics Certification",
    "provider": "Google Skillshop",
    "url": "https://skillshop.exceedlms.com/student/catalog",
    "price": "مجاني",
    "cert": true,
    "group": "شهادة مجانية",
    "note": "امتحان وشهادة Google Analytics 4 من Google Skillshop، مجانية."
   },
   {
    "name": "HubSpot Academy — التسويق",
    "provider": "HubSpot",
    "url": "https://academy.hubspot.com/courses",
    "price": "مجاني",
    "cert": true,
    "group": "شهادة مجانية",
    "note": "كورسات تسويق ومحتوى بشهادة HubSpot مجانية."
   },
   {
    "name": "Google Digital Marketing & E-commerce Professional Certificate",
    "provider": "Coursera · Google",
    "url": "https://www.coursera.org/professional-certificates/google-digital-marketing-ecommerce",
    "price": "مدفوع",
    "cert": true,
    "group": "مدفوع · شهادة معتمدة",
    "note": "شهادة مهنية من Google على كورسيرا، باشتراك شهري (الصفحة بتذكر ٤٩ دولار في الشهر بعد تجربة ٧ أيام، والمدة المتوقعة أقل من ٦ شهور) — السعر وقت الفحص ٤ ديسمبر ٢٠٢٦."
   }
  ],
  "books": [],
  "soon": false
 },
 {
  "id": "writing",
  "name": "الكتابة والصحافة وصناعة المحتوى",
  "en": "Writing & Journalism",
  "icon": "pen",
  "tagline": "من الفكرة والزاوية والبحث، للبنية والصياغة والتحرير، للنشر وبناء جمهور ودخل من الكتابة.",
  "level": "من الصفر — لمدونة أو شغل صحافة أو محتوى",
  "duration": "٣ مراحل · ٩ خطوات",
  "tools": [
   "datetime",
   "percentage"
  ],
  "templates": [
   "context-doc",
   "weekly-report",
   "project-plan"
  ],
  "outline": [
   "خطة تحرير شهرية",
   "قالب مقال",
   "تشيك ليست مراجعة نص"
  ],
  "phases": [
   {
    "title": "الأساس: الفكرة والمصدر",
    "note": "النص القوي بيبدأ من سؤال واضح ومصدر موثوق.",
    "steps": [
     {
      "title": "الفكرة والزاوية",
      "desc": "الموضوع مش زاوية: الزاوية هي اللي بتقول للقارئ ليه يقرأ دلوقتي. حدد القارئ والسؤال اللي النص بيجاوب عليه في جملة واحدة.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "Poynter — صحافة",
        "url": "https://www.poynter.org"
       },
       {
        "name": "Purdue OWL — كتابة",
        "url": "https://owl.purdue.edu/owl/purdue_owl.html"
       }
      ],
      "video": {
       "id": "bJ9pHx9sT28",
       "title": "كورس صحافة .. 5 خطوات مهمة لكتابة مقال صحفي احترافي .. المقال الصحفي من الالف الى الياء",
       "channel": "إعلام أونلاين",
       "lang": "ar"
      }
     },
     {
      "title": "البحث والمصادر",
      "desc": "المصدر الأول (وثيقة، إحصاء، شاهد) قبل المصدر الثاني (خبر ناقل). سجل الرابط والتاريخ، وافصل الاقتباس عن كلامك، وتحقق من الاسم والرقم مرتين.",
      "time": "شهر",
      "links": [
       {
        "name": "AP Stylebook",
        "url": "https://www.apstylebook.com"
       },
       {
        "name": "Poynter — التحقق",
        "url": "https://www.poynter.org"
       }
      ],
      "video": {
       "id": "Lxf4gYIIdY0",
       "title": "ورشة تدريبية في تدقيق المعلومات والتحقق من المصادر لفائدة طلبة المعهد العالي للصحافة والاتصال",
       "channel": "Le7tv ",
       "lang": "ar"
      }
     },
     {
      "title": "البنية",
      "desc": "الخبر بالهرم المقلوب: الأهم الأول. المقال: مقدمة بتشد، جسم بفكرة لكل فقرة، ونهاية بتقفل السؤال. البنية بتتخطط قبل الكتابة.",
      "time": "شهر",
      "links": [
       {
        "name": "Purdue OWL — تنظيم النص",
        "url": "https://owl.purdue.edu/owl/purdue_owl.html"
       }
      ],
      "video": {
       "id": "DXTUlaLCddQ",
       "title": "ابدأ صحافة اا الحلقة 12 - قالب السرد الصحفي - الهرم المقلوب",
       "channel": "ياسين عبدالمنعم",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "الكتابة",
    "note": "الوضوح مهارة بتتعلم: جملة قصيرة وفعل واضح وحشو أقل.",
    "steps": [
     {
      "title": "الجملة الواضحة",
      "desc": "صوت نشط، فعل قوي، وجملة واحدة لكل فكرة. احذف الحشو (في رأيي، جداً، بشكل كبير) واستبدل المصطلح الغامض بمثال.",
      "time": "شهر",
      "links": [
       {
        "name": "Purdue OWL — أسلوب",
        "url": "https://owl.purdue.edu/owl/purdue_owl.html"
       },
       {
        "name": "Plain Language —美国政府",
        "url": "https://www.plainlanguage.gov/guidelines/"
       }
      ]
     },
     {
      "title": "الخبر والتقرير",
      "desc": "الخبر بيجاوب: مين، إيه، إمتى، فين، ليه، وإزاي. العنوان لازم يكون دقيق ومش مبالغ، والمصدر مذكور في النص مش في الهامش بس.",
      "time": "شهرين",
      "links": [
       {
        "name": "Poynter — كتابة الخبر",
        "url": "https://www.poynter.org"
       },
       {
        "name": "AP Stylebook",
        "url": "https://www.apstylebook.com"
       }
      ],
      "video": {
       "id": "BBVct4vXQ_c",
       "title": "فن كتابة الخبر الصحفي ( أسهل طريقة في المجرة) ج1",
       "channel": "Ahmed ElGoday",
       "lang": "ar"
      }
     },
     {
      "title": "المقال والقصة",
      "desc": "المقال بيبني حجة، والقصة بتبني شخصية ورغبة وعقبة. الحوار بيرسم الشخصية أسرع من الوصف، والتفصيل الصغير المحدد أقوى من العمومي.",
      "time": "شهرين",
      "links": [
       {
        "name": "Purdue OWL — السرد",
        "url": "https://owl.purdue.edu/owl/purdue_owl.html"
       }
      ],
      "video": {
       "id": "Qadw3evV0Eo",
       "title": "✍️ كيف تكتب قصة قصيرة ناجحة ؟ دليل عملي للمبتدئين من كوكب الكتب",
       "channel": "كوكب الكتب - طارق عز",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "النشر والجمهور",
    "note": "النص ما خلصش لما كتبته، خلص لما حد قراه.",
    "steps": [
     {
      "title": "التحرير والمراجعة",
      "desc": "سيب النص يوم، وبعدين اقراه بصوت عالي، واقطع ١٠٪. المراجعة على ثلاث مراحل: بنية، ثم جملة، ثم إملاء وتشكيل وعلامات ترقيم.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "Purdue OWL — مراجعة",
        "url": "https://owl.purdue.edu/owl/purdue_owl.html"
       }
      ]
     },
     {
      "title": "النشر والحقوق",
      "desc": "النشر على منصة أو موقعك: ملكية النص، حقوق الصورة، والإفصاح عن أي تعاون مدفوع. الاقتباس الطويل من غير مصدر مش أمانة مهنية بس، ده ممكن يكون مخالف.",
      "time": "شهر",
      "links": [
       {
        "name": "Poynter — أخلاقيات",
        "url": "https://www.poynter.org/ethics-trust/"
       }
      ],
      "video": {
       "id": "-i38GWUPc1E",
       "title": "كيف أقتبس من الكتب؟  وكيف أهمش؟ د/سامية جباري",
       "channel": "samia djebari",
       "lang": "ar"
      }
     },
     {
      "title": "الجمهور والدخل",
      "desc": "نشرة بريدية بتجمع جمهور مملوك، والكتابة المستقلة بتحتاج بورتفوليو وأسعار مكتوبة وعقود. مصادر دخل: تحرير مستقل، رعاية، محتوى لشركات، أو منتج رقمي.",
      "time": "شهرين",
      "links": [
       {
        "name": "Columbia Journalism Review",
        "url": "https://www.cjr.org"
       }
      ],
      "video": {
       "id": "TWa7igxHJtc",
       "title": "أزاي تبدأ  صناعة المحتوى من الصفر؟",
       "channel": "Waleed - وليد",
       "lang": "ar"
      }
     }
    ]
   }
  ],
  "courses": [
   {
    "name": "Poynter — صحافة وأخلاقيات",
    "provider": "The Poynter Institute",
    "url": "https://www.poynter.org",
    "price": "مجاني جزئيًا",
    "cert": false,
    "note": "مقالات ودروس تحرير مجانية، وبعض الكورسات المدفوعة بشهادة داخلية."
   },
   {
    "name": "Purdue OWL",
    "provider": "Purdue University",
    "url": "https://owl.purdue.edu/owl/purdue_owl.html",
    "price": "مجاني",
    "cert": false,
    "note": "مرجع كتابة أكاديمية ومهنية مجاني من جامعة."
   },
   {
    "name": "AP Stylebook",
    "provider": "Associated Press",
    "url": "https://www.apstylebook.com",
    "price": "مدفوع",
    "cert": false,
    "note": "دليل الأسلوب الصحفي الأشهر، باشتراك."
   },
   {
    "name": "Plain Language Guidelines",
    "provider": "plainlanguage.gov",
    "url": "https://www.plainlanguage.gov/guidelines/",
    "price": "مجاني",
    "cert": false,
    "note": "قواعد الكتابة الواضحة للحكومة الأمريكية، مجانية."
   }
  ],
  "books": [],
  "soon": false
 },
 {
  "id": "aviation",
  "name": "الطيران والطيّار",
  "en": "Aviation",
  "icon": "compass",
  "tagline": "من أساسيات الطيران والملاحة والطقس، لرخصة الطيار والفحص الطبي، لمسار الشركات وساعات الطيران.",
  "level": "من الصفر — معرفة أو طريق رخصة طيار",
  "duration": "٣ مراحل · ٩ خطوات",
  "tools": [
   "converter",
   "calculator",
   "datetime",
   "percentage"
  ],
  "templates": [
   "study-plan",
   "weekly-report",
   "cv"
  ],
  "outline": [
   "خطة ساعات طيران",
   "سجل رحلات وتدريب",
   "تشيك ليست قبل الطيران"
  ],
  "phases": [
   {
    "title": "الأساس: كيف تطير",
    "note": "الأربع قوى والملاحة والطقس: الأساس اللي أي رخصة بتقيسه.",
    "steps": [
     {
      "title": "كيف تطير الطيارة",
      "desc": "أربع قوى: رفع ووزن ودفع ومقاومة. الجناح بيولد الرفع بفرق الضغط وسرعة الهواء، والزاوية الحرجة هي اللي بتسبب الستول مهما كانت السرعة.",
      "time": "شهر",
      "links": [
       {
        "name": "FAA — دليل الطيران",
        "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation"
       },
       {
        "name": "ICAO",
        "url": "https://www.icao.int"
       }
      ],
      "video": {
       "id": "GfHnCJabLaI",
       "title": "كيف تطير الطائرة وماهي القوى المؤثرة عليها بالتفصيل / How does airplane Fly 3D Animation",
       "channel": "ALMAWED TECH",
       "lang": "ar"
      }
     },
     {
      "title": "الملاحة والخرائط",
      "desc": "VFR وIFR: شروط الطيران المرئي وقواعد الأدوات. الخريطة الجوية والمخططات ونقاط التقارير، والأجهزة: بوصلة، VOR، GPS، وINS.",
      "time": "شهر",
      "links": [
       {
        "name": "FAA — دليل الطيران",
        "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation"
       },
       {
        "name": "FAA AIM",
        "url": "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/"
       }
      ],
      "video": {
       "id": "YgE6SZbQygg",
       "title": "ما الفرق بين IFR و VFR في الطيران؟ | What’s the difference between IFR & VFR in aviation?",
       "channel": "Captain Amir",
       "lang": "ar"
      }
     },
     {
      "title": "الطقس والطيران",
      "desc": "METAR وTAF تقارير وتوقعات، والرياح والضغط والارتفاع بيأثروا على الأداء. طيران VFR بيفضل بمسافة من السحب والرؤية حسب القواعد.",
      "time": "شهر",
      "links": [
       {
        "name": "Aviation Weather Center",
        "url": "https://aviationweather.gov"
       },
       {
        "name": "FAA — الطقس",
        "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation"
       }
      ],
      "video": {
       "id": "QLwYsmGOgCA",
       "title": "TAF - كيف الطيار يقرأ النشرة الجوية؟ (خرّبَت علي النظارة😡)  #1",
       "channel": "Abdulaziz Almawash",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "الرخصة والتدريب",
    "note": "الرخصة مسار مرتب: شروط، ساعات، امتحانات، وفحص.",
    "steps": [
     {
      "title": "أنواع الرخص",
      "desc": "PPL للطيران الخاص، CPL للعمل المدفوع، ATPL لقيادة شركات الطيران، وIR للطيران بالأدوات. كل رخصة ليها حد أدنى من الساعات والامتحانات، والتفاصيل على الجهة التنظيمية في بلدك.",
      "time": "شهر",
      "links": [
       {
        "name": "FAA — رخص الطيارين",
        "url": "https://www.faa.gov/pilots"
       },
       {
        "name": "EASA — الطاقم الجوي",
        "url": "https://www.easa.europa.eu/en/domains/aircrew-and-medical"
       }
      ],
      "video": {
       "id": "PR2nCWclh0M",
       "title": "شرح كل رخص الطيران اللي تخليك طيار بالتفصيل",
       "channel": "Pilot course ",
       "lang": "ar"
      }
     },
     {
      "title": "الفحص الطبي واللغة",
      "desc": "شهادة طبية من نوع معتمد (Class 1 للطيران التجاري) بصلاحية محددة، ومستوى لغة إنجليزي تشغيلي ICAO Level 4 على الأقل للعمل الدولي.",
      "time": "شهر",
      "links": [
       {
        "name": "FAA — الشهادة الطبية",
        "url": "https://www.faa.gov/pilots/medical"
       },
       {
        "name": "EASA — الطبية",
        "url": "https://www.easa.europa.eu/en/domains/aircrew-and-medical"
       }
      ],
      "video": {
       "id": "bnX-2J9AUFc",
       "title": "كيف يتم الفحص الطبي للطيار التجاري Class 1 Medical",
       "channel": "Ready for Takeoff",
       "lang": "ar"
      }
     },
     {
      "title": "التدريب والامتحانات",
      "desc": "كورس أرضي، ساعات طيران مع مدرب، رحلات منفردة، ثم اختبار معرفي وفحص مهارة (checkride). المحاكي بيستخدم للطيران بالأدوات وتدريب الطوارئ.",
      "time": "٦ شهور",
      "links": [
       {
        "name": "FAA — معايير المعرفة",
        "url": "https://www.faa.gov/pilots"
       },
       {
        "name": "ICAO — تدريب",
        "url": "https://www.icao.int"
       }
      ],
      "video": {
       "id": "BJ3uag4PsRk",
       "title": "تعرف على مرحله ATPL في نظام modular",
       "channel": "British Aviation Center kw",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "المسار المهني",
    "note": "الساعات والتكلفة والسلامة هم اللي بيوصلوا لكابينة الشركة.",
    "steps": [
     {
      "title": "الساعات والتكلفة",
      "desc": "بناء الساعات وتأجير الطائرة والتكلفة لكل ساعة، ثم type rating على نوع الطائرة. التكلفة بتختلف جدًا بالبلد والمدرسة، فقارن بالساعات الشاملة مش بسعر الكورس.",
      "time": "٦ شهور",
      "links": [
       {
        "name": "FAA — الطيران العام",
        "url": "https://www.faa.gov/pilots"
       }
      ],
      "video": {
       "id": "d51U2_NtRZQ",
       "title": "شروط و تكلفة دراسه الطيران كاملة 2026",
       "channel": "Pilot Beshoy Ghobrial",
       "lang": "ar"
      }
     },
     {
      "title": "الشركات والوظيفة",
      "desc": "برامج الكاديت في الشركات، والساعات المطلوبة، والمقابلة والسماعات. السيرة بتركيز على الساعات ونوع الطائرة والفحوص.",
      "time": "شهر",
      "links": [
       {
        "name": "IATA",
        "url": "https://www.iata.org"
       },
       {
        "name": "ICAO",
        "url": "https://www.icao.int"
       }
      ],
      "video": {
       "id": "oqKSdHpEXZs",
       "title": "كيف تصبح طياراً؟ الشروط والرخص والخطوات",
       "channel": "الطيران المدني",
       "lang": "ar"
      }
     },
     {
      "title": "السلامة وإدارة المخاطر",
      "desc": "قرار الطيار (ADM) وIMSAFE قبل الرحلة، وإدارة موارد الطاقم (CRM) في الطيران متعدد الطاقم. ثقافة الإبلاغ عن الأخطاء هي اللي بتمنع الحوادث.",
      "time": "شهر",
      "links": [
       {
        "name": "FAA — السلامة",
        "url": "https://www.faa.gov"
       },
       {
        "name": "ICAO — السلامة",
        "url": "https://www.icao.int/safety"
       }
      ]
     }
    ]
   }
  ],
  "courses": [
   {
    "name": "FAA — أدلة الطيران الرسمية",
    "provider": "FAA",
    "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation",
    "price": "مجاني",
    "cert": false,
    "note": "Pilot's Handbook of Aeronautical Knowledge وغيره، PDF مجاني ورسمي، مش كورس بشهادة."
   },
   {
    "name": "ICAO — إصدارات وتدريب",
    "provider": "ICAO",
    "url": "https://www.icao.int",
    "price": "مجاني جزئيًا",
    "cert": false,
    "note": "معايير وملاحق رسمية مجانية، وبعض كورسات ICAO مدفوعة."
   },
   {
    "name": "FAA — AIM",
    "provider": "FAA",
    "url": "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/",
    "price": "مجاني",
    "cert": false,
    "note": "دليل المعلومات الجوية: إجراءات وقواعد، مرجع رسمي مجاني."
   },
   {
    "name": "Aviation Weather Center",
    "provider": "NOAA / NWS",
    "url": "https://aviationweather.gov",
    "price": "مجاني",
    "cert": false,
    "note": "تقارير METAR وTAF حقيقية للتدريب على قراءة الطقس."
   }
  ],
  "books": [],
  "soon": false
 },
 {
  "id": "tailoring",
  "name": "الخياطة والموضة",
  "en": "Tailoring & Fashion",
  "icon": "ruler",
  "tagline": "من المقاسات والباترون، للتشغيل والماكينة والتشطيب، لتصميم قطعة وتسويق براند صغير.",
  "level": "من الصفر — للبيت أو ورشة صغيرة",
  "duration": "٣ مراحل · ٩ خطوات",
  "tools": [
   "percentage",
   "calculator",
   "converter"
  ],
  "templates": [
   "project-plan",
   "invoice",
   "weekly-report"
  ],
  "outline": [
   "جدول مقاسات",
   "حساب تكلفة قطعة",
   "خطة مجموعة صغيرة"
  ],
  "phases": [
   {
    "title": "الأساس: المقاس والباترون",
    "note": "القطعة بتظبط من الباترون مش من الماكينة.",
    "steps": [
     {
      "title": "أخذ المقاسات",
      "desc": "المقاسات الأساسية: صدر، وسط، أرداف، طول الكتف، طول الكم، والطول الكلي. القياس على الجسم أو على قطعة مريحة، وسجل التاريخ لأن الجسم بيتغير.",
      "time": "أسبوعين",
      "links": [
       {
        "name": "Threads — مجلة خياطة",
        "url": "https://www.threadsmagazine.com"
       },
       {
        "name": "Mood Fabrics — مراجع",
        "url": "https://www.moodfabrics.com/blog"
       }
      ],
      "video": {
       "id": "fFc56n_J8nI",
       "title": "طريقة أخذ المقاسات بدقة قبل الخياطة | خطوات سهلة للمبتدئين",
       "channel": "تعليم الخياطة بسهوله",
       "lang": "ar"
      }
     },
     {
      "title": "الباترون الأساسي",
      "desc": "باترون أساسي واحد لكل مقاس، وبعدها التعديل بيبقى أسهل. خط النسيج (grain line) ومساحة الخياطة (seam allowance) وعلامات القص هي اللي بتفرق بين قطعة مظبوطة ومائلة.",
      "time": "شهر",
      "links": [
       {
        "name": "Burda — باترونات",
        "url": "https://www.burdastyle.com"
       },
       {
        "name": "Threads — باترون",
        "url": "https://www.threadsmagazine.com"
       }
      ],
      "video": {
       "id": "FUOiCEjUWIQ",
       "title": "أسهل طريقه لعمل الباترون الاساسي المسطح بدون بنس⁉️أصنع كل ثيابي بهذا الباترون السهل💯الدرس الأول",
       "channel": "ALMOHNDSA style&ideas المهندسة ستايل ",
       "lang": "ar"
      }
     },
     {
      "title": "الأقمشة والخيوط",
      "desc": "كل قماش له اتجاه وشد وانكماش: القطن بيتقلص بالغسيل، والساتان بينزلق، والتريكو بيتمدد. الإبرة والخيط بيتغيروا حسب وزن القماش، وتجربة عينة قبل القص بتوفر القطعة.",
      "time": "شهر",
      "links": [
       {
        "name": "Mood Fabrics — أنواع الأقمشة",
        "url": "https://www.moodfabrics.com/blog"
       },
       {
        "name": "Coats — خيوط",
        "url": "https://www.coats.com"
       }
      ],
      "video": {
       "id": "xL0ObqctDYY",
       "title": "ماهي الأقمشة و أنواعها | الخياطة للمبتدئات",
       "channel": "Sewing With Fto",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "التشغيل",
    "note": "الماكينة أداة: الغرزة الصح والشد الصح نص الشغل.",
    "steps": [
     {
      "title": "الماكينة والغرز",
      "desc": "الغرزة المستقيمة للتجميع، والزجزاج للتثبيت، والأوفرلوك لتنظيف الحواف. شد الخيط والإبرة والفتلة بيتحكموا في شكل الغرزة، والعقدة أو التكتيل علامة على شد غلط.",
      "time": "شهر",
      "links": [
       {
        "name": "Singer — دليل الماكينة",
        "url": "https://www.singer.com"
       },
       {
        "name": "Threads — غرز",
        "url": "https://www.threadsmagazine.com"
       }
      ],
      "video": {
       "id": "Eb25cYBkq60",
       "title": "شرح ماكينة singer 1408 للمبتدئين",
       "channel": "Alaa Ayad",
       "lang": "ar"
      }
     },
     {
      "title": "التجميع والبروفة",
      "desc": "التجميع بترتيب: أكتاف، أكمام، جوانب، وبعدها البروفة على الجسم. التعديل بيتعلم بالدبابيس ويتنقل للباترون عشان يتكرر صح.",
      "time": "شهرين",
      "links": [
       {
        "name": "Threads — تجميع",
        "url": "https://www.threadsmagazine.com"
       },
       {
        "name": "Burda — تعليمات",
        "url": "https://www.burdastyle.com"
       }
      ]
     },
     {
      "title": "التشطيب",
      "desc": "الحواف والسحابات والأزرار والكي: التشطيب هو اللي بيفرق بين شغل هاوٍ وشغل جاهز. الكي بين كل خطوة بيغير النتيجة كلها.",
      "time": "شهر",
      "links": [
       {
        "name": "Threads — تشطيب",
        "url": "https://www.threadsmagazine.com"
       }
      ],
      "video": {
       "id": "RgjMuQxy9B0",
       "title": "الدرس العاشر : تشطيب الرقبة الخلفية بفتحة",
       "channel": "ألف باء الخياطة ",
       "lang": "ar"
      }
     }
    ]
   },
   {
    "title": "التصميم والشغل",
    "note": "من القطعة الواحدة لبراند صغير بيكسب.",
    "steps": [
     {
      "title": "التصميم والموضة",
      "desc": "رسم الفاشن بيوصل الفكرة قبل التنفيذ: خط الجسم والقماش والتفاصيل. المجموعة الصغيرة (٥–٨ قطع) بتشترك في قماش ولون ومقاس، وده اللي بيخليها تبان براند.",
      "time": "شهرين",
      "links": [
       {
        "name": "Vogue Business — صناعة الموضة",
        "url": "https://www.voguebusiness.com"
       },
       {
        "name": "Mood Fabrics — مراجع",
        "url": "https://www.moodfabrics.com/blog"
       }
      ],
      "video": {
       "id": "xBGhR1Gnqgo",
       "title": "رسم المانيكان الهندسي خطوه بخطوه للمبتدئين | مانيكان ثابت",
       "channel": "مكان فن | Aya eldeeb ",
       "lang": "ar"
      }
     },
     {
      "title": "حساب التكلفة والإنتاج",
      "desc": "تكلفة القطعة = قماش + خيوط وإكسسوار + تشغيل + هالك + تغليف. الهامش بيتحسب على التكلفة الكاملة، والدفعات الصغيرة بتقلل المخاطرة والكاش المعلق.",
      "time": "شهر",
      "links": [
       {
        "name": "Threads — تكلفة",
        "url": "https://www.threadsmagazine.com"
       }
      ],
      "video": {
       "id": "ETFTlZ_fUkE",
       "title": "الدرس 6: تسعير الخياطة بذكاء 💰 | كيف تربحي بدون ما تخسري الزبائن؟",
       "channel": "مشاريع الخياطة والتسويق ",
       "lang": "ar"
      }
     },
     {
      "title": "البيع والبراند",
      "desc": "صور نظيفة على خلفية محايدة، مقاسات واضحة وجدول، وسياسة استبدال مكتوبة. السعر بيتحدد من التكلفة والهامش والسوق، والتسويق بيبدأ من الناس القريبة والطلبات الخاصة.",
      "time": "شهرين",
      "links": [
       {
        "name": "Vogue Business — صناعة الموضة",
        "url": "https://www.voguebusiness.com"
       }
      ],
      "video": {
       "id": "JIzjpgIDgzA",
       "title": "عاوز تبدأ براند ملابس في 2026؟ الموضوع أسهل مما تتخيل! (كورس مجاني)",
       "channel": "Sigma",
       "lang": "ar"
      }
     }
    ]
   }
  ],
  "courses": [
   {
    "name": "Threads — مجلة الخياطة",
    "provider": "Threads (Taunton)",
    "url": "https://www.threadsmagazine.com",
    "price": "مجاني جزئيًا",
    "cert": false,
    "note": "دروس ومقالات تقنية مجانية، وبعض الكورسات المدفوعة."
   },
   {
    "name": "Burda — باترونات وتعليمات",
    "provider": "BurdaStyle",
    "url": "https://www.burdastyle.com",
    "price": "مجاني جزئيًا",
    "cert": false,
    "note": "باترونات مجانية وبعضها مدفوع مع تعليمات تنفيذ."
   },
   {
    "name": "Mood Fabrics — مرجع الأقمشة",
    "provider": "Mood Fabrics",
    "url": "https://www.moodfabrics.com/blog",
    "price": "مجاني",
    "cert": false,
    "note": "أدلة أقمشة ومصطلحات خياطة مجانية من متجر أقمشة."
   }
  ],
  "books": [],
  "soon": false
 }
];
  NEW_FIELDS.forEach(function (nf) { FIELDS.push(nf); });

  Object.assign(ICONS, NEW_ICONS);
  Object.assign(TEMPLATES, NEW_TEMPLATES);

  FIELDS.forEach(field => {
    (field.phases || []).forEach((phase, pi) => {
      phase.steps.forEach((step, si) => {
        step.id = field.id + ':' + pi + ':' + si;
        step.fieldId = field.id;
        step.phaseTitle = phase.title;
        step.phaseIndex = pi;
        step.order = pi * 100 + si;
      });
    });
    field.templates = (field.templates || []).filter(id => TEMPLATES[id]);
    (field.phases || []).forEach((ph, pi) => { if (PROJECTS[field.id] && PROJECTS[field.id][pi]) ph.project = PROJECTS[field.id][pi]; });
    field.courses = COURSES[field.id] || [];
    field.books = BOOKS[field.id] || [];
  });
  /* --- كورسات المجالات السبعة الجديدة --- */
  const NEW_COURSES = {
 "languages": [
  {
   "name": "BBC Learning English",
   "provider": "BBC",
   "url": "https://www.bbc.co.uk/learningenglish",
   "price": "مجاني",
   "cert": false,
   "note": "دروس ومقاطع قصيرة بمستويات، مجانية بالكامل من غير شهادة."
  },
  {
   "name": "DW — تعلّم الألمانية",
   "provider": "Deutsche Welle",
   "url": "https://learngerman.dw.com/en/overview",
   "price": "مجاني",
   "cert": false,
   "note": "كورسات ألمانية بمستويات A1 لـ C، مجانية، وشهادات الكورسات الداخلية مش معتمدة رسميًا."
  },
  {
   "name": "Duolingo",
   "provider": "Duolingo",
   "url": "https://www.duolingo.com",
   "price": "مجاني جزئيًا",
   "cert": false,
   "note": "تمارين يومية بلغات كتير. النسخة المجانية كافية للبداية، والمدفوعة بتشيل الإعلانات."
  },
  {
   "name": "Cambridge English — امتحانات معتمدة",
   "provider": "Cambridge University Press & Assessment",
   "url": "https://www.cambridgeenglish.org/exams-and-tests/",
   "price": "مدفوع",
   "cert": true,
   "group": "مدفوع · شهادة معتمدة",
   "note": "امتحانات إنجليزي بشهادة معترف بها دوليًا (B1 Preliminary، B2 First، C1 Advanced). الرسوم على صفحة المركز المحلي وقت التسجيل."
  },
  {
   "name": "IELTS",
   "provider": "British Council / IDP / Cambridge",
   "url": "https://ielts.org",
   "price": "مدفوع",
   "cert": true,
   "group": "مدفوع · شهادة معتمدة",
   "note": "امتحان إنجليزي للدراسة والهجرة، شهادة صالحة سنتين. الرسوم بتختلف بالبلد."
  }
 ],
 "law": [
  {
   "name": "Justice — Harvard University",
   "provider": "edX · HarvardX",
   "url": "https://www.edx.org/learn/justice/harvard-university-justice",
   "price": "مجاني · شهادة مدفوعة",
   "cert": true,
   "group": "مدفوع · شهادة معتمدة",
   "note": "مقدمة في الفلسفة السياسية والقانونية (ساندل). الشهادة على edX مقابل رسوم موضحة على صفحة الكورس وقت الفحص ٤ ديسمبر ٢٠٢٦."
  },
  {
   "name": "Introduction to English Common Law",
   "provider": "Coursera · University of London",
   "url": "https://www.coursera.org/learn/english-common-law",
   "price": "مجاني · شهادة مدفوعة",
   "cert": true,
   "group": "مدفوع · شهادة معتمدة",
   "note": "أساس النظام الإنجليزي والسابقة القضائية. الشهادة مدفوعة، وممكن تطلب مساعدة مالية من كورسيرا."
  },
  {
   "name": "WIPO Academy",
   "provider": "WIPO",
   "url": "https://www.wipo.int/academy/en/",
   "price": "مجاني جزئيًا",
   "cert": true,
   "group": "شهادة مقابل رسوم في بعض الكورسات",
   "note": "كورسات ملكية فكرية، بعضها مجاني وبعضها بشهادة مقابل رسوم موضحة على صفحة الكورس."
  },
  {
   "name": "UNCITRAL — نصوص ومراجع",
   "provider": "United Nations",
   "url": "https://uncitral.un.org/en/texts",
   "price": "مجاني",
   "cert": false,
   "note": "نصوص اتفاقيات التجارة والتحكيم بالعربي والإنجليزي، مرجع مش كورس."
  }
 ],
 "photography": [
  {
   "name": "Cambridge in Colour — دروس تصوير",
   "provider": "Cambridge in Colour",
   "url": "https://www.cambridgeincolour.com/tutorials.htm",
   "price": "مجاني",
   "cert": false,
   "note": "مرجع مجاني في التعريض والعدسات والإضاءة والألوان."
  },
  {
   "name": "Nikon — تعلّم التصوير",
   "provider": "Nikon",
   "url": "https://www.nikonusa.com/learn-and-explore",
   "price": "مجاني",
   "cert": false,
   "note": "دروس أساسيات من صانع كاميرات، مجانية."
  },
  {
   "name": "DaVinci Resolve — تدريب رسمي",
   "provider": "Blackmagic Design",
   "url": "https://www.blackmagicdesign.com/products/davinciresolve/training",
   "price": "مجاني",
   "cert": false,
   "note": "كتاب تدريب رسمي ومجاني لبرنامج المونتاج والتصحيح اللوني، والبرنامج نفسه بنسخة مجانية."
  },
  {
   "name": "DPReview",
   "provider": "DPReview",
   "url": "https://www.dpreview.com",
   "price": "مجاني",
   "cert": false,
   "note": "مراجعات ومقارنات كاميرات وعدسات، مرجع مجاني."
  }
 ],
 "marketing": [
  {
   "name": "Google Digital Garage — أساسيات التسويق الرقمي",
   "provider": "Google",
   "url": "https://learndigital.withgoogle.com/digitalgarage",
   "price": "مجاني",
   "cert": true,
   "group": "شهادة مجانية",
   "note": "كورس مجاني بشهادة إتمام من Google (مش شهادة مهنية معتمدة)."
  },
  {
   "name": "Google Analytics Certification",
   "provider": "Google Skillshop",
   "url": "https://skillshop.exceedlms.com/student/catalog",
   "price": "مجاني",
   "cert": true,
   "group": "شهادة مجانية",
   "note": "امتحان وشهادة Google Analytics 4 من Google Skillshop، مجانية."
  },
  {
   "name": "HubSpot Academy — التسويق",
   "provider": "HubSpot",
   "url": "https://academy.hubspot.com/courses",
   "price": "مجاني",
   "cert": true,
   "group": "شهادة مجانية",
   "note": "كورسات تسويق ومحتوى بشهادة HubSpot مجانية."
  },
  {
   "name": "Google Digital Marketing & E-commerce Professional Certificate",
   "provider": "Coursera · Google",
   "url": "https://www.coursera.org/professional-certificates/google-digital-marketing-ecommerce",
   "price": "مدفوع",
   "cert": true,
   "group": "مدفوع · شهادة معتمدة",
   "note": "شهادة مهنية من Google على كورسيرا، باشتراك شهري (الصفحة بتذكر ٤٩ دولار في الشهر بعد تجربة ٧ أيام، والمدة المتوقعة أقل من ٦ شهور) — السعر وقت الفحص ٤ ديسمبر ٢٠٢٦."
  }
 ],
 "writing": [
  {
   "name": "Poynter — صحافة وأخلاقيات",
   "provider": "The Poynter Institute",
   "url": "https://www.poynter.org",
   "price": "مجاني جزئيًا",
   "cert": false,
   "note": "مقالات ودروس تحرير مجانية، وبعض الكورسات المدفوعة بشهادة داخلية."
  },
  {
   "name": "Purdue OWL",
   "provider": "Purdue University",
   "url": "https://owl.purdue.edu/owl/purdue_owl.html",
   "price": "مجاني",
   "cert": false,
   "note": "مرجع كتابة أكاديمية ومهنية مجاني من جامعة."
  },
  {
   "name": "AP Stylebook",
   "provider": "Associated Press",
   "url": "https://www.apstylebook.com",
   "price": "مدفوع",
   "cert": false,
   "note": "دليل الأسلوب الصحفي الأشهر، باشتراك."
  },
  {
   "name": "Plain Language Guidelines",
   "provider": "plainlanguage.gov",
   "url": "https://www.plainlanguage.gov/guidelines/",
   "price": "مجاني",
   "cert": false,
   "note": "قواعد الكتابة الواضحة للحكومة الأمريكية، مجانية."
  }
 ],
 "aviation": [
  {
   "name": "FAA — أدلة الطيران الرسمية",
   "provider": "FAA",
   "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation",
   "price": "مجاني",
   "cert": false,
   "note": "Pilot's Handbook of Aeronautical Knowledge وغيره، PDF مجاني ورسمي، مش كورس بشهادة."
  },
  {
   "name": "ICAO — إصدارات وتدريب",
   "provider": "ICAO",
   "url": "https://www.icao.int",
   "price": "مجاني جزئيًا",
   "cert": false,
   "note": "معايير وملاحق رسمية مجانية، وبعض كورسات ICAO مدفوعة."
  },
  {
   "name": "FAA — AIM",
   "provider": "FAA",
   "url": "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/",
   "price": "مجاني",
   "cert": false,
   "note": "دليل المعلومات الجوية: إجراءات وقواعد، مرجع رسمي مجاني."
  },
  {
   "name": "Aviation Weather Center",
   "provider": "NOAA / NWS",
   "url": "https://aviationweather.gov",
   "price": "مجاني",
   "cert": false,
   "note": "تقارير METAR وTAF حقيقية للتدريب على قراءة الطقس."
  }
 ],
 "tailoring": [
  {
   "name": "Threads — مجلة الخياطة",
   "provider": "Threads (Taunton)",
   "url": "https://www.threadsmagazine.com",
   "price": "مجاني جزئيًا",
   "cert": false,
   "note": "دروس ومقالات تقنية مجانية، وبعض الكورسات المدفوعة."
  },
  {
   "name": "Burda — باترونات وتعليمات",
   "provider": "BurdaStyle",
   "url": "https://www.burdastyle.com",
   "price": "مجاني جزئيًا",
   "cert": false,
   "note": "باترونات مجانية وبعضها مدفوع مع تعليمات تنفيذ."
  },
  {
   "name": "Mood Fabrics — مرجع الأقمشة",
   "provider": "Mood Fabrics",
   "url": "https://www.moodfabrics.com/blog",
   "price": "مجاني",
   "cert": false,
   "note": "أدلة أقمشة ومصطلحات خياطة مجانية من متجر أقمشة."
  }
 ]
};
  Object.keys(NEW_COURSES).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (f) f.courses = NEW_COURSES[id].slice();
  });

  /* --- فيديوهات يوتيوب (IDs متأكد منها) : المفتاح = المجال:المرحلة:الخطوة --- */
  const VIDEOS = {
 "student:5:7": {"id": "Zm2J0LY52Kw", "title": 'شرح درس متجهات السرعة والسرعة النسبية بالكامل 🔥| الدرس الاول فيزياء تانيه بكالوريا 2027 | محمد حمدان', "channel": 'Mohamed Hemdan'},
 "student:5:8": {"id": "zMkCXjvnPTI", "title": 'شرح الدرس الثاني المقذوفات الافقية |  فيزياء تانية بكالوريا 2027 - حركة المقذوفات بزاوية | 2 بكاوريا', "channel": 'م/زكريا يحيي'},
 "student:5:9": {"id": "zonBe4sdlhE", "title": 'شرح درس حركة المقذوفات بزاوية | الدرس الثالث فيزياء تانية بكالوريا 2027', "channel": 'عادل بسيوني - Adel Basyouny '},
 "student:5:11": {"id": "zXbP_LUJlIU", "title": 'شرح درس إتزان القوي تانية بكالوريا ٢٠٢٧ _شرح الدرس الخامس فيزياء تانيه بكالوريا ٢٠٢٧  |متبقاش جهاز', "channel": 'متبقاش جهاز'},
 "student:5:12": {"id": "qW9qVN1qOyc", "title": 'مراجعة عزم القوة واتزان القوى والقدرة والكفاءة | فيزياء تانية بكالوريا 2027 | المهندس في الفيزياء', "channel": 'المهندس في الفيزياء '},
 "student:5:13": {"id": "SIcqCX45JeE", "title": 'شرح الدرس السابع |كمية التحرك والدفع  | فيزياء تانية بكالوريا 2027 | دكتور إبراهيم حسن –Science Zone', "channel": 'ساينس زون 📚في الكيمياء والعلوم '},
 "student:5:14": {"id": "xbuIuMpn4JQ", "title": 'حفظ كميه الحركه | الدرس الثامن فيزياء تانية بكالوريا 2027 | فيزياغورس', "channel": 'فيزياغورس - Fezyaghors'},
 "student:5:15": {"id": "Y2p7SPfsvqc", "title": 'كميه التحرك والطاقة الميكانيكية بالكامل | فيزياء تانية بكالوريا المنهج الجديد 2027🔥 | وائل عبدالمولي', "channel": 'تبسيط/ وائل عبد المولى'},
 "student:5:16": {"id": "hOVXDcSbc7A", "title": 'الحركة الدائرية المنتظمة والقوة المركزية | فيزياء تانية بكالوريا 2027 | الدرس العاشر | سعدالدين طارق', "channel": 'Mr Saad Eldin Tarek (الشارح)'},
 "student:5:17": {"id": "KJtNfedzRvE", "title": 'شرح فيزياء تانية بكالوريا 2027 - الحركة الدائرية: الأفقية والرأسية | الفصل الاول | المحاضرة 11', "channel": 'Ahmed Bastawy'},
 "student:5:18": {"id": "w0Odlyr748c", "title": '12-1 قوانين كبلر والجاذبية الكونية | الدرس الثانى عشر | فيزياء تانية بكالوريا |ميكانيكا| م.بولا سميح', "channel": 'Poula Sameih Academy'},
 "student:5:19": {"id": "fArFabXw_3A", "title": 'شرح الحركة التوافقية البسيطة فيزياء تانية بكالوريا 2027 | المحاضرة الأولى من الفصل الثاني مع الحريف', "channel": 'علي مصطفى - Eng Ali Mostafa'},
 "student:5:20": {"id": "ceyZ6cZTlbc", "title": 'شرح البندول الزنبركي من الصفر للاحتراف | فيزياء تانية بكالوريا 2027 | الفصل الثاني | مستر أحمد صقر', "channel": ' مستر احمد صقر | Mr Ahmed Sakr'},
 "student:5:21": {"id": "v1uAejxEW8U", "title": 'درس الزنبرك الرأسي والبندول البسيط بالكامل🔥|فيزياء تانية بكالوريا المنهج الجديد 2027| وائل عبدالمولي', "channel": 'تبسيط/ وائل عبد المولى'},
 "student:5:22": {"id": "ovrhObj2LCM", "title": 'الموجات الجيبية | الدرس 16 | الفصل الثاني | فيزياء الصف الثاني الثانوي بكالوريا 2027 |مستر عمر شعبان', "channel": 'Mr Omar shabaan الاستاذ عمر شعبان '},
 "student:5:23": {"id": "PdYh47aeezs", "title": 'شرح الفيزياء للصف الثاني بكالوريا | الفصل الثانى | الدرس الخامس : تداخل الموجات والموجات الموقوفة ', "channel": 'القمة فى الفيزياء'},
 "student:5:24": {"id": "yvvht6d6gHE", "title": 'انكسار الموجات من الصفر للاحتراف 🔥 | شرح كامل ومسائل محلولة | فيزياء تانية بكالوريا', "channel": 'DR Albert'},
 "student:5:25": {"id": "6WHoJ-wOqhI", "title": 'شرح الفيزياء للصف الثاني بكالوريا | الفصل الثانى | الدرس السابع : تداخل موجات الصوت ', "channel": 'القمة فى الفيزياء'},
 "student:5:26": {"id": "x-vEg5OSCss", "title": 'تأثير دوبلر تانيه بكالوريا | شرح الدرس الثامن فيزياء تانيه بكالوريا 2027 الفصل الثاني', "channel": 'عادل بسيوني - Adel Basyouny '},
 "student:5:27": {"id": "G5OzTW5nXas", "title": 'شرح فيزياء تانية بكالوريا 2027 - انكسار الضوء والانعكاس الكلي الداخلي | الفصل الثاني | المحاضرة 21', "channel": 'Ahmed Bastawy'},
 "student:5:28": {"id": "KAj3KmobiCQ", "title": 'شرح فيزياء تانية بكالوريا 2027 - العدسات والصور | الفصل الثاني | المحاضرة 22', "channel": 'Ahmed Bastawy'},
 "student:5:29": {"id": "mhUaXw2AtXI", "title": 'شرح فيزياء تانية بكالوريا 2027 - تجربة الشق المزدوج ليونج | الفصل الثاني | المحاضرة 23', "channel": 'Ahmed Bastawy'},
 "student:5:31": {"id": "NJbUq-LPxeg", "title": 'معادلة الحالة للغاز المثالي | الجزء 2 - الدرس 2-1 | فيزياء تانية بكالوريا مصر', "channel": 'NeXtec Academy'},
 "student:5:32": {"id": "sxcaEQY4_CA", "title": 'حركة جزيئات الغاز | الجزء 2 - الدرس 3-1 | فيزياء تانية بكالوريا مصر', "channel": 'NeXtec Academy'},
 "student:5:33": {"id": "WvUe_RI_2lk", "title": 'الطاقة الداخلية للغاز | الجزء 2 - الدرس 4-1 | فيزياء تانية بكالوريا مصر', "channel": 'NeXtec Academy'},
 "student:5:34": {"id": "oZIwJ8L8HWk", "title": 'شرح تغيرات حالة الغاز والحرارة والشغل | فيزياء تانية بكالوريا طب وعلوم الحياة', "channel": 'قفلها - qaffelha'},
 "student:5:35": {"id": "ygeaZ0aOK8w", "title": 'شرح السعة الحرارية المولية وعلاقة ماير | فيزياء تانية بكالوريا طب وعلوم الحياة', "channel": 'قفلها - qaffelha'},
 "student:5:36": {"id": "evZV22LuZow", "title": 'قانون كولوم | الجزء 2 - الدرس 1-2 | فيزياء تانية بكالوريا مصر', "channel": 'NeXtec Academy'},
 "student:5:37": {"id": "utqmWt2FEbU", "title": 'شرح المجال الكهربي: الشحنة النقطية ومبدأ التراكب | فيزياء تانية بكالوريا', "channel": 'قفلها - qaffelha'},
 "student:7:0": {"id": "O_QTnpeyONM", "title": 'ورشة مراجعة الفصل الثاني: المتتابعات — شرح وتلخيص وحل | تانية بكالوريا', "channel": 'Hossam Mirah Math'},
 "student:7:1": {"id": "IyHFG96E_PU", "title": 'بداية الفصل الثالث: شرح الأعداد المركبة | تانية بكالوريا 2027', "channel": 'Hossam Mirah Math'},
 "student:7:2": {"id": "T7o9f01d7vg", "title": 'مراجعة الوحدة الرابعة: مراجعة شاملة وحل أهم الأفكار | رياضة تانية بكالوريا', "channel": 'ركن الرياضيات Mohamed Azab'},
 "student:3:5": {"id": "pk0rJAENbyQ", "title": 'تطور تكنولوجيا المعلومات والتحول الاجتماعي | شرح الدرس الأول برمجة تانية بكالوريا 2027 | محمد غنيم', "channel": 'البرمجة مع غنيم Coding With Ghonaim'},
 "student:3:6": {"id": "urNfZt-CYr4", "title": 'الدرس التانى برمجه | كيف يعمل الذكاء الاصطناعى | تانيه بكالوريا 2027', "channel": 'Mohamed Talaat '},
 "student:3:7": {"id": "roBZgDdzIW8", "title": 'الدرس الثالث | الذكاء الاصطناعي في الحياة اليومية والصناعة | تانية بكالوريا 2027 | لغات', "channel": 'المهندس عماد طارق - Emad Tarek'},
 "student:3:8": {"id": "zp7ZCYxgvlE", "title": 'شرح القضايا الأخلاقية للذكاء الاصطناعي | الدرس الرابع برمجه تانية بكالوريا ترم أول 2027 | الشريف', "channel": 'Eng. Mohamed El-sherif / Mr. Kodo منهج البرمجة مع'},
 "student:3:9": {"id": "xxsA1rjh22U", "title": 'شرح الدرس الأول الفصل الثاني 🔐 تقنيات التشفير والمصادقة | برمجة تانية بكالوريا 2027', "channel": 'TEKNO.Education'},
 "student:3:10": {"id": "zjF2lGnKrvw", "title": 'تصميم امان الشبكات |الفصل التاني | الدرس التاني برمجة تانية بكالوريا 2027 | م.محمود عبده', "channel": 'Eng.Mahmoud Abdo'},
 "student:3:11": {"id": "rScPzpZF7IA", "title": 'الاستجابة للحوادث وإدارة المخاطر| الدرس الثالث | الفصل الثاني |برمجة تانية بكالوريا 2027 | خالد أشرف', "channel": 'مستر خالد أشرف - برمجة بكالوريا'},
 "student:3:12": {"id": "yUCFTus5bRE", "title": '🌐 الدرس الثامن: البنية العامة لتطبيقات الويب  | مادة برمجة تانية بكالوريا 2027', "channel": 'م/ محمد حسين - Mohamed Hussein'},
 "student:3:13": {"id": "xFo1Uq0zY08", "title": 'طرق الاتصال في تطبيقات الويب | الدرس الثانى الفصل الثالث | برمجة تانية بكالوريا 2027 | خالد أشرف', "channel": 'مستر خالد أشرف - برمجة بكالوريا'},
 "student:3:14": {"id": "rk3joQ1zsNE", "title": 'أساسيات تكنولوجيا الواجهة الأمامية | الدرس الثالث الفصل الثالث | برمجة تانية بكالوريا 2027|خالد أشرف', "channel": 'مستر خالد أشرف - برمجة بكالوريا'},
 "student:3:15": {"id": "p4eeenYsAhQ", "title": 'برمجة وذكاء اصطناعي | تانية بكالوريا | الوحدة الرابعة الدرس الأول | أنواع الوسائط وخصائصها', "channel": 'دروسى كاملة'},
 "student:3:16": {"id": "mgvyJStCT90", "title": 'تصميم المعلومات وتجربة المستخدم للمواقع الإلكترونية | الدرس 2 - الوحدة 4 | برمجة تانية باكالوريا', "channel": 'Ahmed Mohamed Emara | أحمد محمد عمارة'},
 "student:3:17": {"id": "7AffmdSh5-0", "title": 'المحاضرة رقم 13 | برمجة تانية بكالوريا 2027 | الدرس 4-3 — أساليب تقييم المواقع الإلكترونية | د. يسري', "channel": 'Dr. Yousry Academy |  د. يسري أكاديمي'},
 "student:3:18": {"id": "t0N6JX8BRBM", "title": 'برمجة وذكاء اصطناعي | تانية بكالوريا | الوحدة الرابعة الدرس الرابع | عملية التحسين التكراري للمواقع', "channel": 'دروسى كاملة'},
 "student:3:19": {"id": "_LLz-sqETas", "title": 'برجة تانية بكالوريا طرق جمع البيانات', "channel": 'robot co (robot co)'},
 "student:3:20": {"id": "IdiqOGiVDUU", "title": 'برمجة تانية بكالوريا تنظيف البيانات وتحويلها', "channel": 'robot co (robot co)'},
 "student:3:21": {"id": "lT2S_uNiWDU", "title": 'برمجة تانية بكالوريا البيانات المفتوحة وواجهات برمجة التطبيقات', "channel": 'robot co (robot co)'},
 "student:3:22": {"id": "vyOWeK0DfDo", "title": 'برمجة تانية بكالوريا الاستدلال الإحصائي الجزء الاول', "channel": 'robot co (robot co)'},
 "student:3:23": {"id": "P0ZgOwturxs", "title": 'برمجة تانية بكالوريا استخدام وتقييم تحليل الانحدار الجزء الاول', "channel": 'robot co (robot co)'},
 "student:3:24": {"id": "IfE7xkEGSi0", "title": 'الدرس الثالث: تمثيل البيانات المرئي والتواصل | الوحدة السادسة', "channel": 'منصة سناوي - Senawy Platform'},
 "student:3:25": {"id": "rTZl65oFpro", "title": '21 | أساسيات التعلم الآلي | البرمجة والذكاء الاصطناعي تانية بكالوريا', "channel": 'برمجة وذكاء اصطناعي'},
 "student:3:26": {"id": "NRf6dWw4SGs", "title": 'التعلم العميق والشبكات العصبية الاصطناعية | شرح البرمجة ٢ بكالوريا 2027 | د. يسري أحمد', "channel": 'Dr. Yousry Academy |  د. يسري أكاديمي'},
 "student:3:27": {"id": "Nh7h5ToNQn4", "title": '23 | نماذج اللغة الكبيرة والذكاء الاصطناعي التوليدي | البرمجة والذكاء الاصطناعي تانية بكالوريا', "channel": 'برمجة وذكاء اصطناعي'},
 "student:2:4": {"id": "Ain5JIDERDg", "title": 'Unit 1 - Lesson 1.1 - Social Media and Self-Image - تانية بكالوريا', "channel": 'Mr. Bassam Al-Tayyeb - بسام الطيب'},
 "student:2:5": {"id": "itJllo7o88M", "title": 'Unit 1 - Lesson 2 - Exploring Modern Lifestyles - الصف الثاني الثانوي بكالوريا', "channel": 'Mr. Bassam Al-Tayyeb - بسام الطيب'},
 "student:2:6": {"id": "_d7qXDl_wqE", "title": 'Unit 1 - Lesson 3 - Whose responsibility is it? - الصف الثاني الثانوي بكالوريا', "channel": 'Mr. Bassam Al-Tayyeb - بسام الطيب'},
 "student:2:7": {"id": "Bt68stFZj9E", "title": 'Unit 1 - Lesson 4&5 - الصف الثاني الثانوي بكالوريا', "channel": 'Mr. Bassam Al-Tayyeb - بسام الطيب'},
 "student:2:8": {"id": "6SNB106uHwQ", "title": 'Unit 2 - Screen Time and Young People - Lesson 1 - الصف الثاني الثانوي بكالوريا', "channel": 'Mr. Bassam Al-Tayyeb - بسام الطيب'},
 "student:2:9": {"id": "Ku0d_A7qK2E", "title": 'Unit 2 - Lesson 2 - Creative Arts - الصف الثاني الثانوي بكالوريا', "channel": 'Mr. Bassam Al-Tayyeb - بسام الطيب'},
 "student:2:10": {"id": "sIhEzlY8zSw", "title": 'Unit 2 - Lesson 3 - Sport and Physical Activity as Leisure - الصف الثاني بكالوريا', "channel": 'Mr. Bassam Al-Tayyeb - بسام الطيب'},
 "student:2:11": {"id": "fTo84ZHvMFg", "title": 'Unit 2 - Lessons 4&5 - الصف الثاني بكالوريا', "channel": 'Mr. Bassam Al-Tayyeb - بسام الطيب'},
 "student:2:13": {"id": "qY_mjyNqQv4", "title": 'شرح Unit 3 Lesson 1 | إنجليزي تانية بكالوريا 2027', "channel": 'Doctor English'},
 "student:2:15": {"id": "wVG9azs4fiA", "title": 'شرح Unit 3 Lesson 3 | إنجليزي تانية بكالوريا 2027', "channel": 'Doctor English'},
 "student:2:16": {"id": "la1Iug2fL8U", "title": 'شرح Unit 3 Lessons 4&5 | Echoes of the Past', "channel": 'Doctor English'},
 "student:2:17": {"id": "q3e2k945inE", "title": 'Unit 4 Lesson 1 | Food Waste | The Power of Choice', "channel": 'Doctor English'},
 "student:2:18": {"id": "Vgf4PQm9MVE", "title": 'شرح Unit 4 Lesson 2 | Beyond the Brand | إنجليزي تانية بكالوريا 2027', "channel": 'Doctor English'},
 "student:2:22": {"id": "LsRpFXypo0g", "title": 'شرح قطع القراءة والاستماع _ Unit 5 lesson 1 _ إنجليزى تانية بكالوريا 2027', "channel": 'مستر محمد كامل'},
 "student:2:49": {"id": "BwIA3_auKEE", "title": 'Participial phrases I شرح أول درس جرامر تانية بكالوريا', "channel": 'انجليزي ع الرايق - Walid Elkholy'},
 "student:2:50": {"id": "4MOjrxzUeNE", "title": 'Unit 2 Grammar Gerund & Infinitive (ing & to+inf.)', "channel": 'Mr. Ahmed Gamal'},
 "student:2:51": {"id": "dQ0orF86r3c", "title": 'شرح جرامر Unit 3 Lesson 1 | Prepositional Phrases', "channel": 'مستر انجلش (Mr.Mohamed shaaban)'},
 "student:2:52": {"id": "a2dZHbmfUEA", "title": 'المضارع التام تانية بكالوريا 2027 | شرح Present Perfect', "channel": 'Mr.mohamed Hosny'},
 "student:2:53": {"id": "szT-_6eXNyY", "title": 'شرح جرامر Unit 5 Cause and Effect Structures | إنجليزي تانية بكالوريا 2027', "channel": 'مستر انجلش (Mr.Mohamed shaaban)'},
 "student:1:24": {"id": "5mz3uu1Ul48", "title": "شرح درس النعت الحقيقي و السببي بالكامل عربي تانية بكالوريا 2027 | هتقفل أفكار الدرس التالت نحو", "channel": "أسطورة العربي | محمد رمضان "},
 "student:1:22": {"id": "iYQBUGIQU44", "title": "الخلاصة في الأسماء الخمسة | خلاصة المحاضرة الأولى عربي تانية بكالوريا 2027 مع رضا الفاروق", "channel": "Reda El Farouk - رضا الفاروق"},
 "student:1:23": {"id": "CXRtEuYuOQ8", "title": "شرح الممنوع من الصرف l رضا الفاروق", "channel": "Reda El Farouk - رضا الفاروق"},
 "student:1:25": {"id": "E2ptPzdoHT0", "title": "تانية بكالوريا (( شرح العطف سهل وبسيط ))", "channel": "مس يسرا غريب عربي"},
 "student:1:26": {"id": "iP-2yl1tTDg", "title": "شرح قصة حكاية الغريب في تلت ساعة 🔥 | قصة تانية بكالوريا المنهج الجديد 2027 | ميس نيروز محمد", "channel": "نيروز محمد - لغة عربية"},
 "student:1:27": {"id": "l7d_6V4pFac", "title": "شرح منهج تانية بكالوريا 2027 - رواية عودة الروح", "channel": "محمد ماهر - Mohamed Maher"},
 "student:1:28": {"id": "uJk5y1EVVvY", "title": "شرح منهج تانية بكالوريا 2027 - رواية كفاح طيبة", "channel": "محمد ماهر - Mohamed Maher"},
 "student:1:29": {"id": "fJfw6mTHOZ0", "title": "الأرض مش مجرد تراب.. دي كرامة وعمر | شرح رواية الأرض | عبد الرحمن الشرقاوي الصف الثاني بكالوريا ", "channel": "دليلك في اللغة العربية _محمد سعيد"},
 "student:1:30": {"id": "HUFJg_h8yX0", "title": " شرح قصة «شمس وليل» | محمود تيمور | الصف الثاني بكالوريا 2027 | أ/ أحمد سعيد", "channel": "Mr_Ahmed Saied - أ/أحمد سعيد "},
 "student:1:32": {"id": "zQjRXNQP60w", "title": "رواية وا إسلاماه كاملة 📚 تانية بكالوريا دفعة 2027 | شرح ومراجعة أهم الأحداث والشخصيات", "channel": "𝗞𝗵𝗮𝗹𝗲𝗱 𝗔𝘁𝗶𝗮 • خالد عطية"},
 "student:1:34": {"id": "9wRwgnuApkk", "title": "رواية رجل تحت الصفر كاملة | روائع الأدب تانية بكالوريا 2027 | شرح وتحليل أهم الأحداث والشخصيات", "channel": "𝗞𝗵𝗮𝗹𝗲𝗱 𝗔𝘁𝗶𝗮 • خالد عطية"},
 "student:1:35": {"id": "9W-STTWP0G0", "title": "شرح صح النوم كاملة | عربي ثانية بكالوريا | الجزء الأول", "channel": "بكالوريا بلس"},
 "student:1:4": {"id": "5agMX43mEns", "title": "شرح الدرس الأول لغة عربية | العلم بين القانون والضمير | تانية بكالوريا 2027", "channel": "أحمد عيد"},
 "student:1:5": {"id": "DhOPw3vCd-w", "title": "شرح درس الخلق جوهر الفضيلة | قراءة | لغة عربية | الصف الثانى بكالوريا | دفعة 2027", "channel": "العراب محمد عفت"},
 "student:1:7": {"id": "suWOTs5mEqs", "title": "شرح الدرس الاول الوحدة الثانية عربي تانية بكالوريا 2027 | التقنية وصناعة الرأي العام | د/ طه صلاح", "channel": "الدكتور  طه صلاح | مدرس اللغة العربية"},
 "student:1:8": {"id": "6sHZlbB4xSQ", "title": "شرح درس بين الذوق والعقل عربي تانية بكالوريا2027 | شرح الدرس التاني الوحدة التانية نصوص | محمد رمضان", "channel": "أسطورة العربي | محمد رمضان "},
 "student:1:9": {"id": "mp6Weg-Ljr0", "title": "شرح أثر الكلمة وحفظ اللسان عربي تانية بكالوريا ترم أول2027| الدرس التاني الوحدة التالتة🔥| محمد رمضان", "channel": "أسطورة العربي | محمد رمضان "},
 "student:1:10": {"id": "2r7IVIztqSo", "title": "شرح درس حقوق الإنسان بين العالمية والخصوصية | عربي تانية ثانوي بكالوريا 2027 الترم الأول 🔥", "channel": "الأستاذ عبدالله عواد"},
 "student:1:11": {"id": "u---Hxsls3Y", "title": "شرح نص الحرية الفكرية عباس العقاد | عربي تانية ثانوي بكالوريا 2027 الترم الاول 🔥", "channel": "الأستاذ عبدالله عواد"},
 "student:1:12": {"id": "sHizPPafcXs", "title": "شرح نص يا أخي الإنسان إيليا أبو ماضي | عربي تانية ثانوي بكالوريا 2027 الترم الأول 🔥", "channel": "الأستاذ عبدالله عواد"},
 "student:1:15": {"id": "eLux-do0z00", "title": "أفضل شرح لنص \"أهواك يا وطني\" | الأستاذ وليد محسن", "channel": "الأستاذ وليد محسن"},
 "student:0:15": {"id": "khWqVHNdB-8", "title": "شرح دور مصر في دعم حركات التحرر | تاريخ تانية ثانوي 2027", "channel": "مستر يوسف ميلاد | Mr. Youssef Milad"},
 "student:0:14": {"id": "UNDodSKIbIk", "title": "شرح درس مرتكزات الدور المصرى اقليمياً و دولياً بالكامل |الوحدة التالتة تاريخ تانية بكالوريا  2027", "channel": "Ms /Rania Sharawy رانيا شعراوي "},
 "student:0:13": {"id": "bwlaOZfkjBI", "title": "شرح حركات التحرر الوطني ضد الاحتلال البريطاني والاسباني بالكامل | تاريخ تانية بكالوريا منهج جديد2027", "channel": "Ms /Rania Sharawy رانيا شعراوي "},
 "student:0:12": {"id": "Jr8UWcWxFPU", "title": "شرح درس حركات التحرر ضد الاحتلال الفرنسي والإيطالي في العالم العربي I تاريخ وطني تانية بكالوريا 2027", "channel": "القيصر -Gomaa El Sayed"},
 "student:0:11": {"id": "N33F_-LitEQ", "title": "شرح درس الهوية الوطنية فى مواجهة الاستعمار الجديد| تاريخ تانية بكالوريا منهج جديد 2027| رانيا شعراوى", "channel": "Ms /Rania Sharawy رانيا شعراوي "},
 "student:0:10": {"id": "gqF_6Ef-Bhk", "title": "المؤرخ | تاريخ تالتة ثانوي | شرح الفصل الرابع | الجزء الاخير | ثورة ٢٣ يوليو 1952  ثانوية عامة 2023", "channel": "Mr Ahmed adel كلام مؤرخين"},
 "student:0:9": {"id": "eyVogsKq6Cw", "title": "ملخص درس صمود الشعب المصري ومقاومة الاحتلال كامل في 10 دقائق 🔥 | تاريخ تانية بكالوريا 2027", "channel": "القيصر -Gomaa El Sayed"},
 "student:0:8": {"id": "4MgckBHvV-8", "title": "شرح درس سياسات الاحتلال لمصر فى العصر الحديث بالكامل | تاريخ تانية بكالوريا منهج جديد 2027", "channel": "Ms /Rania Sharawy رانيا شعراوي "},
 "student:0:7": {"id": "2b5URn4FL50", "title": "شرح درس التحولات الكبرى في مصر ( العصر الحديث ) - تانية باكالوريا تاريخ", "channel": "Mr / Mohamed Nasser - أ / محمد ناصر"},
 "student:0:6": {"id": "VDOcPuMLV9Q", "title": "التحولات الكبرى في مصر ( العصر الوسيط ) | شرح تاريخ تانية باكالوريا 2027", "channel": "Mr / Mohamed Nasser - أ / محمد ناصر"},
 "student:0:5": {"id": "qCiII3GmLz0", "title": "شرح الدولة المصرية القديمة ومقاومة الاحتلال - التاريخ الوطني تانية باكالوريا", "channel": "Mr / Mohamed Nasser - أ / محمد ناصر"},
 "student:0:4": {"id": "1altskA05xw", "title": "شرح درس I بناء الدولة المصرية I تاريخ 2بكالوريا I بكل أفكار اسئلته في الإمتحان #دفعة_2027 📚👌🏽", "channel": "القيصر -Gomaa El Sayed"},
 "student:5:0": { "id": "jhGOeptRyaQ", "title": "شرح الدرس الأول \"السرعة النسبية و المتجهات\" تانية بكالوريا", "channel": "B.N.Physics" },
 "student:0:0": { "id": "nxGc5iJRteM", "title": "مراجعة الوحدة الاولي تاريخ وطني - مصر بين الماضي والحاضر | تاريخ تانية بكالوريا 2027", "channel": "مستر مصطفي ناصر ( الانصاري ) - MR MOSTAFA NASSER" },
 "student:0:1": { "id": "4i7yuT_LMbI", "title": "مراجعة الوحدة الثانية كاملة 🔥 تاريخ تانية بكالوريا 2027 | من الاحتلال إلى حروب الجيل الرابع", "channel": "الاكمل في التاريخ" },
 "student:2:1": { "id": "Igx5TySwrac", "title": "مراجعة الوحدة الأولى | تانية بكالوريا | شرح وحل كلمات وجرامر وحل تقييمات الوزارة", "channel": "Mahmoud Radwan - إنجلشاوي" },
 "student:1:1": { "id": "D_YzIr2Yd5o", "title": "اللغة العربية | الممنوع من الصرف (الجزء الأول)", "channel": "unrwatv" },
 "student:0:2": { "id": "gKbrK_ISQrA", "title": "حل بنك أسئلة الوحدة الثانية تاريخ تانية بكالوريا 2027 | كتاب المصدر تاريخ تانية بكالوريا", "channel": "قيصر التاريخ محمد رضا" },
 "student:3:0": { "id": "rn2WU5wLNSg", "title": "شرح الدرس التاني | كيف يعمل الذكاء الاصطناعي | برمجه تانيه بكالوريا", "channel": "ENG\Seif Allah" },
 "programming:0:2": {
  "id": "SWYqp7iY_Tc",
  "title": "Git & GitHub Crash Course For Beginners",
  "channel": "Traversy Media"
 },
 "programming:0:3": {
  "id": "OeEHJgzqS1k",
  "title": "The Complete Backend Developer Roadmap",
  "channel": "Programming with Mosh"
 },
 "programming:1:0": {
  "id": "gtSTsmLAy-Y",
  "title": "HTML Full Course for Beginners 2025 – lesson 1",
  "channel": "WebGlowCademy"
 },
 "programming:1:1": {
  "id": "DWk2mndNTHY",
  "title": "CSS Flexbox - Ultimate MasterClass | Sigma Web Development Course - Tutorial #38",
  "channel": "CodeWithHarry"
 },
 "programming:1:2": {
  "id": "-8LTPIJBGwQ",
  "title": "HTML & CSS Project Tutorial - Build a Recipes Website",
  "channel": "freeCodeCamp.org"
 },
 "programming:1:3": {
  "id": "K24lUqcT0Ms",
  "title": "Master Media Queries And Responsive CSS Web Design Like a Chameleon!",
  "channel": "Slaying The Dragon"
 },
 "programming:2:0": {
  "id": "W6NZfCO5SIk",
  "title": "JavaScript Course for Beginners – Your First Step to Web Development",
  "channel": "Programming with Mosh"
 },
 "programming:2:1": {
  "id": "5fb2aPlgoys",
  "title": "JavaScript DOM Manipulation – Full Course for Beginners",
  "channel": "freeCodeCamp.org"
 },
 "programming:2:2": {
  "id": "U693xrQKFy4",
  "title": "Learn localStorage in JavaScript by building a project!",
  "channel": "Max Programming"
 },
 "programming:2:3": {
  "id": "N65RvNkZFGE",
  "title": "JavaScript Practice Exercises For Beginners: Beginner Exercises Part 1",
  "channel": "Code With Bubb"
 },
 "programming:3:0": {
  "id": "SqcY0GlETPk",
  "title": "React Tutorial for Beginners",
  "channel": "Programming with Mosh"
 },
 "programming:3:1": {
  "id": "UBOj6rqRUME",
  "title": "Tailwind CSS Crash Course",
  "channel": "Traversy Media"
 },
 "programming:3:2": {
  "id": "d56mG7DezGs",
  "title": "TypeScript Tutorial for Beginners",
  "channel": "Programming with Mosh"
 },
 "programming:3:3": {
  "id": "CnH3kAXSrmU",
  "title": "Express Crash Course",
  "channel": "Traversy Media"
 },
 "programming:4:0": {
  "id": "kbKty5ZVKMY",
  "title": "Learn Basic SQL in 15 Minutes | Business Intelligence For Beginners | SQL Tutorial For Beginners 1/3",
  "channel": "Adam Finer - Learn BI"
 },
 "programming:4:1": {
  "id": "ofme2o29ngU",
  "title": "MongoDB Crash Course",
  "channel": "Web Dev Simplified"
 },
 "programming:4:2": {
  "id": "pTFZFxd4hOI",
  "title": "Docker Tutorial for Beginners",
  "channel": "Programming with Mosh"
 },
 "programming:4:3": {
  "id": "MTc2CTYoszY",
  "title": "Deploy your website for free with Cloudflare Pages and GitHub!",
  "channel": "Coder Coder"
 },
 "cyber:0:0": {
  "id": "lYvijnPI1Rg",
  "title": "Networking For Cybersecurity | What you NEED to know",
  "channel": "Ryan John"
 },
 "cyber:0:1": {
  "id": "gd7BXuUQ91w",
  "title": "60 Linux Commands you NEED to know (in 10 minutes)",
  "channel": "NetworkChuck"
 },
 "cyber:0:2": {
  "id": "ff2Au8BIy_A",
  "title": "OverTheWire Bandit Walkthrough - Level 0 - 6",
  "channel": "HackerSploit"
 },
 "cyber:1:0": {
  "id": "vq4cEvaP6_Y",
  "title": "The CIA Triad Explained: The Three Pillars of Cybersecurity",
  "channel": "Cyber Vigilante"
 },
 "cyber:1:2": {
  "id": "bijRIP0-rMs",
  "title": "Cryptography Basics Explained | Hashing, Encryption & Shared Secrets (Ep 1)",
  "channel": "Backend Tech King"
 },
 "cyber:1:3": {
  "id": "DWczGG1Hrso",
  "title": "Wireshark Tutorial For Beginners | How Wireshark Works | Packet Analysis Explained | Simplilearn",
  "channel": "Simplilearn"
 },
 "cyber:2:1": {
  "id": "8XVHftQskxk",
  "title": "SQL Injection Explained | SQL Injection Attack in Cyber Security | Cybersecurity | Simplilearn",
  "channel": "Simplilearn"
 },
 "cyber:2:2": {
  "id": "o1-0w2-kVgo",
  "title": "Burp Suite - Web Application Basics for Beginners (Kali Linux Tutorial)",
  "channel": "CyberForge"
 },
 "cyber:2:3": {
  "id": "P07NH5F-t3s",
  "title": "BEGINNER Capture The Flag - PicoCTF 2021 001 \"Obedient Cat\"",
  "channel": "John Hammond"
 },
 "cyber:3:0": {
  "id": "W7076RPIgfQ",
  "title": "NMAP Basics Tutorial for Kali Linux Beginners - Cyber Security",
  "channel": "GetCyber"
 },
 "cyber:3:1": {
  "id": "Yg4tV98y69I",
  "title": "Kali Linux Basics for Beginners || Tutorial (2023/2024)",
  "channel": "CyberForge"
 },
 "cyber:3:2": {
  "id": "xfqjYcFAZ9E",
  "title": "How to get started in cybersecurity: HTB Academy - Episode #1",
  "channel": "Hack The Box"
 },
 "cyber:3:3": {
  "id": "8lR27r8Y_ik",
  "title": "Metasploit For Beginners - #1 - The Basics - Modules, Exploits & Payloads",
  "channel": "HackerSploit"
 },
 "cyber:4:0": {
  "id": "h7j7zl6xrdc",
  "title": "MITRE ATT&CK Framework Explained: The Enemy's Playbook",
  "channel": "The CISO Perspective"
 },
 "cyber:4:2": {
  "id": "6CIN-_cSegQ",
  "title": "CompTIA Security+ Full Course for Beginners - Module 1 - Fundamental Security Concepts",
  "channel": "BurningIceTech"
 },
 "cyber:4:3": {
  "id": "rwuQfIOBU5E",
  "title": "Ethical Hacking Legal Boundaries & Rules of Engagement | iTCA",
  "channel": "iTeachCybersecurity Academy"
 },
 "ai:0:1": {
  "id": "-KKxtHwxKhE",
  "title": "How Linear Algebra Powers Machine Learning (ML)",
  "channel": "IBM Technology"
 },
 "ai:0:3": {
  "id": "FniLzpaSFGk",
  "title": "NumPy and Pandas Tutorial | Data Analysis With Python | Python Tutorial for Beginners | Simplilearn",
  "channel": "Simplilearn"
 },
 "ai:1:0": {
  "id": "jsWauo_yczY",
  "title": "Google Machine Learning Crash Course - Full Review",
  "channel": "Greg Hogg"
 },
 "ai:1:1": {
  "id": "SW0YGA9d8y8",
  "title": "Python Machine Learning for Dummies: Scikit-Learn Tutorial for Beginners",
  "channel": "Code with Josh"
 },
 "ai:1:3": {
  "id": "o6vbe5G7xNo",
  "title": "End-to-End Machine Learning Project – AI, MLOps",
  "channel": "freeCodeCamp.org"
 },
 "ai:2:0": {
  "id": "IHZwWFHWa-w",
  "title": "Gradient descent, how neural networks learn | Deep Learning Chapter 2",
  "channel": "3Blue1Brown"
 },
 "ai:2:1": {
  "id": "o5gPABcGZwc",
  "title": "PyTorch Tutorial",
  "channel": "MIT OpenCourseWare"
 },
 "ai:2:2": {
  "id": "kCc8FmEb1nY",
  "title": "Let's build GPT: from scratch, in code, spelled out.",
  "channel": "Andrej Karpathy"
 },
 "ai:3:0": {
  "id": "zxQyTK8quyY",
  "title": "Transformer Neural Networks, ChatGPT's foundation, Clearly Explained!!!",
  "channel": "StatQuest with Josh Starmer"
 },
 "ai:3:1": {
  "id": "DkzbCJtFvqM",
  "title": "Tutorial 1-Transformer And Bert Implementation With Huggingface",
  "channel": "Krish Naik"
 },
 "ai:3:2": {
  "id": "_ZvnD73m40o",
  "title": "Prompt Engineering Tutorial – Master ChatGPT and LLM Responses",
  "channel": "freeCodeCamp.org"
 },
 "ai:4:0": {
  "id": "3gfD7mjY2nQ",
  "title": "Run AI Locally on Windows 100% Offline in 7 minutes! (Ollama Setup Tutorial)",
  "channel": "Devtamin"
 },
 "ai:4:1": {
  "id": "nAmC7SoVLd8",
  "title": "LangChain Crash Course For Beginners | LangChain Tutorial",
  "channel": "codebasics"
 },
 "ai:4:2": {
  "id": "1VSZtNYMntM",
  "title": "Mathematics for Machine Learning [Full Course] | Essential Math for Machine Learning | Edureka",
  "channel": "edureka!"
 },
 "ai:4:3": {
  "id": "mvleESOUTRw",
  "title": "Production-Grade AI Project Tutorial – Build & Deploy",
  "channel": "freeCodeCamp.org"
 },
 "networks:0:0": {
  "id": "1zVZ9cWFnCc",
  "title": "Network Protocols Explained: Networking Basics",
  "channel": "WhiteboardDoodles"
 },
 "networks:0:1": {
  "id": "vv4y_uOneC0",
  "title": "OSI Model Explained | OSI Animation | Open System Interconnection Model | OSI 7 layers | TechTerms",
  "channel": "TechTerms"
 },
 "networks:0:2": {
  "id": "yFP2RZWje-I",
  "title": "Network Devices Explained(Animated): What is a Hub, Switch, Router, Modem & Wireless Access Point",
  "channel": "Sunny Dimalu The Cyborg"
 },
 "networks:0:3": {
  "id": "9HB2mc7M8z0",
  "title": "Cisco Packet Tracer Full Tutorial for Beginners (2026)",
  "channel": "101Labs"
 },
 "networks:1:0": {
  "id": "qulRjRFavJI",
  "title": "Subnetting Explained for Beginners (2026) — Subnet Mask, CIDR & Network ID Made Easy",
  "channel": "IT k Funde"
 },
 "networks:1:1": {
  "id": "8bhvn9tQk8o",
  "title": "we’re out of IP Addresses….but this saved us (Private IP Addresses)",
  "channel": "NetworkChuck"
 },
 "networks:1:2": {
  "id": "6kw2kfMxlzA",
  "title": "IPv6 Explained for Beginners | What is IPv6, How It Works & Its Benefits",
  "channel": "NextGen-Networking"
 },
 "networks:1:3": {
  "id": "5-wlfAdcmFQ",
  "title": "How to solve ANY Subnetting Problems in 60 seconds or less - Subnetting Mastery - Part 3 of 7",
  "channel": "Practical Networking"
 },
 "networks:2:0": {
  "id": "CVN4L_1j_Lk",
  "title": "VLANs and Trunking Explained in Simple Terms | Must-Know for Network Engineers",
  "channel": "Network Kings"
 },
 "networks:2:1": {
  "id": "Hk9VZnBcdpA",
  "title": "Static Routing Configuration | 3 Router 3 Switch and 6 PCs | Cisco Packet Tracer",
  "channel": "The Adiga"
 },
 "networks:2:2": {
  "id": "pvuaoJ9YzoI",
  "title": "Free CCNA | OSPF Part 1 | Day 26 | CCNA 200-301 Complete Course",
  "channel": "Jeremy's IT Lab"
 },
 "networks:2:3": {
  "id": "e6-TaH5bkjo",
  "title": "DHCP Explained - Dynamic Host Configuration Protocol",
  "channel": "PowerCert Animated Videos"
 },

 "vibe:0:0": { "id": "RKOXmCK4Khw", "title": "Vibe Coding Full Course for Beginners", "channel": "Vibe Coding with Naman" },
 "vibe:1:0": { "id": "-yJwNA0T1CU", "title": "Full Claude Code Tutorial: Beginner to Advanced in 44 Minutes", "channel": "Andrew Codesmith" },
 "vibe:1:1": { "id": "Gqpk7-FruqI", "title": "The beginner's guide to coding with Cursor | Lee Robinson", "channel": "How I AI" },
 "ml:0:0": { "id": "IHZwWFHWa-w", "title": "Gradient descent, how neural networks learn | Deep Learning Chapter 2", "channel": "3Blue1Brown" },
 "ml:2:0": { "id": "i_LwzRVP7bg", "title": "Machine Learning for Everybody – Full Course", "channel": "freeCodeCamp.org" },
 "ml:2:3": { "id": "hDKCxebp88A", "title": "Machine Learning with Python and Scikit-Learn – Full Course", "channel": "freeCodeCamp.org" },
 "ctf:0:1": { "id": "ff2Au8BIy_A", "title": "OverTheWire Bandit Walkthrough - Level 0 - 6", "channel": "HackerSploit" },
 "ctf:3:0": { "id": "P07NH5F-t3s", "title": "BEGINNER Capture The Flag - PicoCTF 2021 001 \"Obedient Cat\"", "channel": "John Hammond" },
 "ctf:3:2": { "id": "xfqjYcFAZ9E", "title": "How to get started in cybersecurity: HTB Academy - Episode #1", "channel": "Hack The Box" },
 "backend:1:1": { "id": "SWYqp7iY_Tc", "title": "Git & GitHub Crash Course For Beginners", "channel": "Traversy Media" },
 "backend:2:0": { "id": "7S_tz1z_5bA", "title": "SQL Course for Beginners [Full Course]", "channel": "Programming with Mosh" },
 "backend:5:0": { "id": "pTFZFxd4hOI", "title": "Docker Tutorial for Beginners", "channel": "Programming with Mosh" },
 "backend:5:3": { "id": "MTc2CTYoszY", "title": "Deploy your website for free with Cloudflare Pages and GitHub!", "channel": "Coder Coder" },
 "apidesign:1:0": { "id": "qbLc5a9jdXo", "title": "REST API Crash Course - Introduction + Full Python API Tutorial", "channel": "Caleb Curry" },
 "apidesign:1:3": { "id": "Rrd6xkyjPB8", "title": "How to Design APIs Like a Senior Engineer (REST, GraphQL, Auth, Security)", "channel": "Hayk Simonyan" },
 "devops:0:0": { "id": "gd7BXuUQ91w", "title": "60 Linux Commands you NEED to know (in 10 minutes)", "channel": "NetworkChuck" },
 "devops:2:1": { "id": "0PbxpIao_EU", "title": "GitHub Actions Tutorial for Beginners – CI/CD Pipeline from Scratch (2026)", "channel": "Thetips4you" },
 "devops:3:2": { "id": "d6WC5n9G_sM", "title": "Kubernetes Course - Full Beginners Tutorial (Containerize Your Apps!)", "channel": "freeCodeCamp.org" },
 "seo:0:0": { "id": "DvwS7cV9GmQ", "title": "SEO For Beginners: A Basic Search Engine Optimization Tutorial for Higher Google Rankings", "channel": "Ahrefs" },
 "seo:3:0": { "id": "Okn3oaJfi20", "title": "Complete SEO Guide for Beginners: How to Rank Higher on Google", "channel": "Learn With Shopify" },
 "doctor:0:1": { "id": "lxQFHKGvGJE", "title": "Medical Terminology | Full Course", "channel": "MedicoMedics" },
 "doctor:5:0": { "id": "E1a-MIbAGdU", "title": "Introduction to Pharmacokinetics", "channel": "Pharmacology & Toxicology University of Toronto" },
 "doctor:6:0": { "id": "Id5WG38qzG4", "title": "Abdominal Pain History | OSCE Guide | UKMLA | CPSA | PLAB 2", "channel": "Geeky Medics" },
 "doctor:6:1": { "id": "XU_xeUMJ3Zc", "title": "Cardiovascular Examination | OSCE Guide | UKMLA | CPSA | PLAB 2", "channel": "Geeky Medics" },
 "doctor:6:3": { "id": "CNN30YHsJw0", "title": "ECG Basics | How to Read & Interpret ECGs: Updated Lecture", "channel": "Ninja Nerd" },
 "doctor:6:5": { "id": "1YWy5UOwx3s", "title": "Learn Hands-Only CPR", "channel": "American Heart Association" },
 "doctor:7:0": { "id": "cVf38y07cfk", "title": "Spaced repetition in learning theory", "channel": "Osmosis from Elsevier" },
 "doctor:7:3": { "id": "f06a8aHJK30", "title": "How to Study in Medical School", "channel": "Strong Medicine" },
 "doctor:0:2": { "id": "VYyQOnrjJmw", "title": "The 4 Pillars of Medical Ethics", "channel": "The Excellent Physician Project" },
 "doctor:1:0": { "id": "QhiVnFvshZg", "title": "Circulatory system and the heart | Human anatomy and physiology | Health & Medicine | Khan Academy", "channel": "Khan Academy" },
 "doctor:1:1": { "id": "UHfUapG5KeY", "title": "الفيزيولوجيا الطبية 1 - القلب - مخطط الدورة القلبية المفصل Cardiac Cycle", "channel": "Dr.Yazan Al-khaled" },
 "doctor:1:2": { "id": "rr7IRYLqleg", "title": "Metabolism | The Krebs Cycle", "channel": "Ninja Nerd" }
};
  const FEATURED = {
 "programming": {
  "id": "W6NZfCO5SIk",
  "title": "JavaScript Course for Beginners – Your First Step to Web Development",
  "channel": "Programming with Mosh"
 },
 "cyber": {
  "id": "gd7BXuUQ91w",
  "title": "60 Linux Commands you NEED to know (in 10 minutes)",
  "channel": "NetworkChuck"
 },
 "ai": {
  "id": "IHZwWFHWa-w",
  "title": "Gradient descent, how neural networks learn | Deep Learning Chapter 2",
  "channel": "3Blue1Brown"
 },
 "networks": {
  "id": "pvuaoJ9YzoI",
  "title": "Free CCNA | OSPF Part 1 | Day 26 | CCNA 200-301 Complete Course",
  "channel": "Jeremy's IT Lab"
 },

 "vibe": { "id": "RKOXmCK4Khw", "title": "Vibe Coding Full Course for Beginners", "channel": "Vibe Coding with Naman" },
 "ml": { "id": "hDKCxebp88A", "title": "Machine Learning with Python and Scikit-Learn – Full Course", "channel": "freeCodeCamp.org" },
 "ctf": { "id": "P07NH5F-t3s", "title": "BEGINNER Capture The Flag - PicoCTF 2021 001 \"Obedient Cat\"", "channel": "John Hammond" },
 "backend": { "id": "7S_tz1z_5bA", "title": "SQL Course for Beginners [Full Course]", "channel": "Programming with Mosh" },
 "apidesign": { "id": "Rrd6xkyjPB8", "title": "How to Design APIs Like a Senior Engineer (REST, GraphQL, Auth, Security)", "channel": "Hayk Simonyan" },
 "devops": { "id": "gd7BXuUQ91w", "title": "60 Linux Commands you NEED to know (in 10 minutes)", "channel": "NetworkChuck" },
 "seo": { "id": "DvwS7cV9GmQ", "title": "SEO For Beginners: A Basic Search Engine Optimization Tutorial for Higher Google Rankings", "channel": "Ahrefs" }
};
  Object.keys(VIDEOS).forEach(k => {
    const [fid, pi, si] = k.split(':');
    const f = FIELDS.find(x => x.id === fid);
    const st = f && f.phases[+pi] && f.phases[+pi].steps[+si];
    if (st) st.video = VIDEOS[k];
  });
  FIELDS.forEach(f => { if (FEATURED[f.id]) f.featured = FEATURED[f.id]; });

  /* ============================================================
     كورسات وفيديوهات تخصصات الهندسة (كل لينك اتفتح واتأكد)
     ============================================================ */
  const ENG_MEDIA = {
    'eng-civil': {
      courses: [
        { name: 'Solid Mechanics (MIT 1.050)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/1-050-solid-mechanics-fall-2004/', price: 'مجاني', cert: false, note: 'مساق كامل مجاني: ستاتيكا وميكانيكا المواد بمحاضرات وتمارين محلولة.' },
        { name: 'Mechanics and Design of Concrete Structures (MIT 1.054)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/1-054-mechanics-and-design-of-concrete-structures-spring-2004/', price: 'مجاني', cert: false, note: 'تصميم الخرسانة المسلحة بالكود: مقاطع وحديد وتفاصيل.' },
        { name: 'Advanced Geotechnical Engineering (MIT 1.364)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/1-364-advanced-geotechnical-engineering-fall-2003/', price: 'مجاني', cert: false, note: 'أساسات وجيوتقنية متقدمة: خوازيق وجدران ساندة واستقرار ميول.' },
        { name: 'Calculus Volume 1', provider: 'OpenStax', url: 'https://openstax.org/details/books/calculus-volume-1', price: 'مجاني', cert: false, note: 'كتاب تفاضل وتكامل مجاني — أساس الرياضيات الهندسية.' },
      ],
      videos: [
        [0, 1, 'STCNg1AzXik', 'Introduction to the Stress Concept — Strength of Materials', 'Aleksandar Haber PhD'],
        [1, 0, 'oNqSzzycRhw', 'Lec 1 | MIT Finite Element Procedures for Solids and Structures', 'MIT OpenCourseWare'],
        [1, 1, 'opeOkSJ2Po0', 'Concrete as a sustainability solution — Dr. Randolph Kirchain (MIT)', 'Building Resilience Coalition'],
      ]
    },
    'eng-mech': {
      courses: [
        { name: 'Fluid Dynamics (MIT 2.06)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/2-06-fluid-dynamics-spring-2013/', price: 'مجاني', cert: false, note: 'ميكانيكا الموائع: معادلات الحفظ واللزوجة والجريان.' },
        { name: 'Elements of Mechanical Design (MIT 2.72)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/2-72-elements-of-mechanical-design-spring-2009/', price: 'مجاني', cert: false, note: 'عناصر الماكينات: تحميل وتعب وإجهادات وتصميم قطع.' },
        { name: 'Design and Manufacturing I (MIT 2.007)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/2-007-design-and-manufacturing-i-spring-2009/', price: 'مجاني', cert: false, note: 'تصميم وتصنيع عملي بمشروع ماكينة — أفضل مدخل للشغل بالإيد.' },
        { name: 'University Physics Volume 2', provider: 'OpenStax', url: 'https://openstax.org/details/books/university-physics-volume-2', price: 'مجاني', cert: false, note: 'فيزياء جامعية مجانية: كهرباء ومغناطيسية وحرارة.' },
      ],
      videos: [
        [0, 1, 'XHeoQ0F6hYc', 'Lecture 1: Fluid Dynamics (MIT 2.06)', 'MIT OpenCourseWare'],
        [1, 0, '9CPA6WG6mRo', 'Finding Natural Frequencies & Mode Shapes of a 2 DOF System', 'MIT OpenCourseWare'],
        [2, 2, 'bXSSQgtF9zA', 'Lecture 2: Iterative Design', 'MIT OpenCourseWare'],
      ]
    },
    'eng-elec': {
      courses: [
        { name: 'Circuits and Electronics (MIT 6.002)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/', price: 'مجاني', cert: false, note: 'المساق الأساسي في الدوائر: من القانون الأساسي للمضخمات والمنطق.' },
        { name: 'Power Electronics (MIT 6.622)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-622-power-electronics-spring-2023/', price: 'مجاني', cert: false, note: 'إلكترونيات القدرة: محوّلات ومفاتيح وتحويل الطاقة.' },
        { name: 'Electromagnetics and Applications (MIT 6.013)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-013-electromagnetics-and-applications-spring-2009/', price: 'مجاني', cert: false, note: 'الكهرومغناطيسية وتطبيقاتها: موجات وخطوط نقل وهواتائيات.' },
      ],
      videos: [
        [0, 0, 'RsJ1eg7XNVs', 'Lec 3 | MIT 6.002 Circuits and Electronics, Spring 2007', 'MIT OpenCourseWare'],
      ]
    },
    'eng-chem': {
      courses: [
        { name: 'Chemical Engineering Thermodynamics (MIT 10.40)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/10-40-chemical-engineering-thermodynamics-fall-2003/', price: 'مجاني', cert: false, note: 'ديناميكا حرارية هندسية: اتزان وخليط وطاقة حرة.' },
        { name: 'Transport Processes (MIT 10.302)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/', price: 'مجاني', cert: false, note: 'انتقال الحرارة والكتلة والزخم — قلب الهندسة الكيميائية.' },
        { name: 'Chemistry 2e', provider: 'OpenStax', url: 'https://openstax.org/details/books/chemistry-2e', price: 'مجاني', cert: false, note: 'كيمياء عامة مجانية تغطي الأساس المطلوب قبل المساقات الهندسية.' },
      ],
      videos: [
        [0, 0, 'eQe0zaJRwgM', 'Lecture 4: Temperature, Pressure, Chemical Potentials; the Clausius Statement of the Second Law', 'MIT OpenCourseWare'],
        [1, 1, 'N8S-wV3Ggyo', 'Lecture 25: Thermodiffusive Effects; Multicomponent Transport', 'MIT OpenCourseWare'],
      ]
    },
    'eng-arch': {
      courses: [
        { name: 'Introduction to Architecture & Environmental Design (MIT 4.111)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/4-111-introduction-to-architecture-environmental-design-spring-2014/', price: 'مجاني', cert: false, note: 'مدخل للتصميم المعماري والبيئي: فكرة ومسقط ومجسم.' },
        { name: 'Building Technology I: Materials and Construction (MIT 4.461)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/4-461-building-technology-i-materials-and-construction-fall-2004/', price: 'مجاني', cert: false, note: 'تقنية البناء: مواد وإنشاء وتفاصيل تنفيذية.' },
        { name: 'Introduction to Building Technology (MIT 4.401)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/4-401-introduction-to-building-technology-spring-2006/', price: 'مجاني', cert: false, note: 'مدخل لتقنية المباني: إنشاء وتحميل وبيئة داخلية.' },
      ],
      videos: [
        [0, 1, 'k2_wuThLG6o', '1. Introduction to Theory of City Form', 'MIT OpenCourseWare'],
        [3, 1, 'dE4wYfWeqlM', 'MIT Architecture / Course 4 Undergraduate Program', 'MIT Architecture'],
      ]
    },
    'eng-ind': {
      courses: [
        { name: 'Optimization Methods in Management Science (MIT 15.053)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/15-053-optimization-methods-in-management-science-spring-2013/', price: 'مجاني', cert: false, note: 'برمجة خطية وتحسين واتخاذ قرار بالأرقام.' },
        { name: 'Design and Manufacturing II (MIT 2.008)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/2-008-design-and-manufacturing-ii-spring-2025/', price: 'مجاني', cert: false, note: 'تصنيع وعمليات إنتاج وضبط جودة.' },
        { name: 'IISE — معهد المهندسين الصناعيين', provider: 'IISE', url: 'https://www.iise.org', price: 'مجاني', cert: false, note: 'موارد مهنية ومسارات تدريب في الهندسة الصناعية وأنظمة الخدمة.' },
      ],
      videos: [
        [0, 0, 'feb9j65Iz4w', '24. Linear Programming and Two-Person Games', 'MIT OpenCourseWare'],
        [0, 1, 's0gfi3OrtQk', 'Lecture 5: Uncertainty and Linear Programs', 'MIT OpenCourseWare'],
      ]
    },
    'eng-mecha': {
      courses: [
        { name: 'Mechatronics (MIT 2.737)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/2-737-mechatronics-fall-2014/', price: 'مجاني', cert: false, note: 'ميكاترونيكس: حساسات ومشغلات وتحكم في نظام واحد.' },
        { name: 'Introduction to Robotics (MIT 2.12)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/2-12-introduction-to-robotics-fall-2005/', price: 'مجاني', cert: false, note: 'مدخل للروبوتيكس: حركية وتحكم وتخطيط حركة.' },
        { name: 'Circuits and Electronics (MIT 6.002)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/', price: 'مجاني', cert: false, note: 'الإلكترونيات اللي كل مشروع ميكاترونيكس بيقف عليها.' },
      ],
      videos: [
        [2, 1, 'PGY-4LOPs7U', 'Lecture 1 | MIT 6.881 (Robotic Manipulation) — Anatomy of a Manipulation System', 'underactuated'],
        [0, 2, '9CPA6WG6mRo', 'Finding Natural Frequencies & Mode Shapes of a 2 DOF System', 'MIT OpenCourseWare'],
      ]
    },
    'eng-aero': {
      courses: [
        { name: 'Introduction to Aerospace Engineering and Design (MIT 16.00)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/16-00-introduction-to-aerospace-engineering-and-design-spring-2003/', price: 'مجاني', cert: false, note: 'مدخل هندسة الفضاء: تصميم وتجربة عملية بطائرة صغيرة.' },
        { name: 'Aircraft Systems Engineering (MIT 16.885J)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/16-885j-aircraft-systems-engineering-fall-2004/', price: 'مجاني', cert: false, note: 'أنظمة الطائرات: تصميم متكامل وموثوقية وصيانة.' },
        { name: 'Space Systems Engineering (MIT 16.89J)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/16-89j-space-systems-engineering-spring-2007/', price: 'مجاني', cert: false, note: 'أنظمة الفضاء: مدارات ودفع وتصميم مهمة.' },
      ],
      videos: [
        [1, 0, 'iiYhQtGpRhc', 'Lec 1 | MIT 16.885J Aircraft Systems Engineering, Fall 2005', 'MIT OpenCourseWare'],
      ]
    },
    'eng-petr': {
      courses: [
        { name: 'Introduction to Geology (MIT 12.001)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/12-001-introduction-to-geology-fall-2013/', price: 'مجاني', cert: false, note: 'جيولوجيا عامة: صخور ومعادن وطبقات — أساس أي شغل بترول أو تعدين.' },
        { name: 'Structure of Earth Materials (MIT 12.108)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/12-108-structure-of-earth-materials-fall-2004/', price: 'مجاني', cert: false, note: 'بنية مواد الأرض وخصائصها تحت الضغط والحرارة.' },
        { name: 'SPE — جمعية مهندسي البترول', provider: 'SPE', url: 'https://www.spe.org', price: 'مجاني', cert: false, note: 'المرجع المهني العالمي لهندسة البترول: أوراق ومسارات تدريب.' },
      ],
      videos: [
        [0, 0, 'ypH6dR7YGfU', 'Intro to Geology: Crash Course Geology #1', 'CrashCourse'],
        [1, 1, 'fTF0cVkrlsE', 'Drilling, Completing & Producing from Oil & Gas Wells — Stanford Understand Energy', 'Stanford Understand Energy'],
      ]
    },
    'eng-env': {
      courses: [
        { name: 'Water and Wastewater Treatment Engineering (MIT 1.85)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/1-85-water-and-wastewater-treatment-engineering-spring-2006/', price: 'مجاني', cert: false, note: 'معالجة المياه والصرف: وحدات المعالجة والتصميم.' },
        { name: 'Environmental Engineering Project (MIT 1.782)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/1-782-environmental-engineering-masters-of-engineering-project-fall-2007-spring-2008/', price: 'مجاني', cert: false, note: 'مشروع هندسي بيئي كامل من التصميم للتقرير.' },
        { name: 'WEF — اتحاد البيئة المائية', provider: 'WEF', url: 'https://www.wef.org', price: 'مجاني', cert: false, note: 'موارد مهنية في معالجة المياه ومياه الصرف.' },
      ],
      videos: [
        [0, 0, 'nGu94OHM1a4', 'Fundamentals of Environmental Engineering — Class 17: Wastewater Treatment Introduction', 'Yang Wang PMTL'],
        [0, 1, 'rwKa-uEQvy8', 'Lecture 01: Water Chemistry Basics', 'Mim Rahimi'],
      ]
    },
    'eng-bio': {
      courses: [
        { name: 'Anatomy & Physiology 2e', provider: 'OpenStax', url: 'https://openstax.org/details/books/anatomy-and-physiology-2e', price: 'مجاني', cert: false, note: 'فسيولوجي وتشريح مجاني — اللغة اللي المهندس الطبي محتاجها.' },
        { name: 'Circuits and Electronics (MIT 6.002)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/', price: 'مجاني', cert: false, note: 'الإلكترونيات اللي كل جهاز طبي مبني عليها.' },
        { name: 'BMES — جمعية الهندسة الطبية الحيوية', provider: 'BMES', url: 'https://www.bmes.org', price: 'مجاني', cert: false, note: 'المرجع المهني: أجهزة ومواد حيوية ومسارات تدريب.' },
      ],
      videos: [
        [2, 0, 'yZKdFVAJcrE', 'Mod-01 Lec-01 Introduction to Biomaterials', 'nptelhrd'],
      ]
    },
    'eng-mat': {
      courses: [
        { name: 'Chemistry 2e', provider: 'OpenStax', url: 'https://openstax.org/details/books/chemistry-2e', price: 'مجاني', cert: false, note: 'كيمياء عامة مجانية — أساس فهم الروابط والبنية البلورية.' },
        { name: 'AWS — الجمعية الأمريكية للحام', provider: 'AWS', url: 'https://www.aws.org', price: 'مجاني', cert: false, note: 'مراجع وإجراءات لحام وشهادات معتمدة.' },
      ],
      videos: [
        [0, 0, 'vPQ9a_xIqRg', 'Lec 1 | MIT 3.091SC Introduction to Solid State Chemistry, Fall 2010', 'MIT OpenCourseWare'],
        [2, 0, 'm2B8t8vzeUE', 'Introduction to Welding Engineering', 'nptelhrd'],
      ]
    },
  };

  Object.keys(ENG_MEDIA).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    const m = ENG_MEDIA[id];
    if (m.courses && m.courses.length) f.courses = m.courses;
    (m.videos || []).forEach(function (v) {
      const ph = f.phases[v[0]];
      if (!ph) return;
      const st = ph.steps[v[1]];
      if (!st) return;
      st.video = { id: v[2], title: v[3], channel: v[4] };
    });
  });

  /* ============================================================
     كورسات وفيديوهات التخصصات الطبية (كل لينك اتفتح واتأكد)
     ============================================================ */
  const MED_MEDIA = {
    'med-internal': {
      courses: [
        { name: 'MSD Manual — النسخة المهنية', provider: 'MSD', url: 'https://www.msdmanuals.com/professional', price: 'مجاني', cert: false, note: 'مرجع شامل مجاني للأمراض والتشخيص والعلاج.' },
        { name: 'ACC — الكلية الأمريكية لأمراض القلب', provider: 'ACC', url: 'https://www.acc.org', price: 'مجاني جزئيًا', cert: false, note: 'إرشادات القلب والضغط والأوعية وأحدث التوصيات.' },
        { name: 'MedlinePlus — مكتبة الطب الأمريكية', provider: 'NIH', url: 'https://medlineplus.gov/', price: 'مجاني', cert: false, note: 'شروحات موثوقة للأمراض والتحاليل والأدوية بلغة واضحة.' },
      ],
      videos: [
        [1, 0, 'ypYI_lmLD7g', 'Congestive Heart Failure (CHF) Explained', 'Osmosis from Elsevier'],
        [2, 1, 'xIZQRjkwV9Q', 'Electrocardiography (ECG/EKG) — basics', 'Osmosis from Elsevier'],
      ]
    },
    'med-surg': {
      courses: [
        { name: 'MSD Manual — الجراحة', provider: 'MSD', url: 'https://www.msdmanuals.com/professional', price: 'مجاني', cert: false, note: 'الحالات الجراحية والتشخيص والتحضير قبل العملية.' },
        { name: 'ACS — الكلية الأمريكية للجراحين', provider: 'ACS', url: 'https://www.facs.org', price: 'مجاني جزئيًا', cert: false, note: 'موارد مهنية في الجراحة والتعقيم والسلامة والمضاعفات.' },
        { name: 'SAGES — جراحة المناظير', provider: 'SAGES', url: 'https://www.sages.org', price: 'مجاني جزئيًا', cert: false, note: 'مرجع جراحة المناظير: المرارة والزائدة والجهاز الهضمي.' },
      ],
      videos: [
        [0, 0, 'Qj4WqjLxmg4', 'Anatomy of the Abdomen | Quadrants, Regions, and Planes', 'Ninja Nerd'],
        [1, 0, 'dPgx_vEKt9E', 'Acute Appendicitis Explained | Pathophysiology, Diagnosis, and Management', 'Medcrine'],
      ]
    },
    'med-peds': {
      courses: [
        { name: 'AAP — الأكاديمية الأمريكية لطب الأطفال', provider: 'AAP', url: 'https://www.aap.org', price: 'مجاني جزئيًا', cert: false, note: 'مراجع وتوصيات طب الأطفال والنمو والتطعيمات.' },
        { name: 'HealthyChildren — من الأكاديمية الأمريكية لطب الأطفال', provider: 'AAP', url: 'https://www.healthychildren.org', price: 'مجاني', cert: false, note: 'معلومات نمو وتغذية وتطعيمات بلغة الأهل.' },
        { name: 'WHO — مواضيع الصحة', provider: 'WHO', url: 'https://www.who.int/health-topics', price: 'مجاني', cert: false, note: 'توصيات منظمة الصحة العالمية في تغذية الرضّع والتطعيمات والإسهال.' },
      ],
      videos: [
        [0, 0, '98ZbPLmOuRE', 'Complete Developmental Milestones (Pediatrics)', 'DocTutorials FMGE'],
        [1, 1, 'bZw2exkVdh8', 'Lactose intolerance', 'Osmosis from Elsevier'],
      ]
    },
    'med-obgyn': {
      courses: [
        { name: 'ACOG — الكلية الأمريكية لأطباء النساء والتوليد', provider: 'ACOG', url: 'https://www.acog.org', price: 'مجاني جزئيًا', cert: false, note: 'إرشادات الحمل والولادة وأمراض النساء.' },
        { name: 'WHO — صحة الأم', provider: 'WHO', url: 'https://www.who.int/health-topics', price: 'مجاني', cert: false, note: 'توصيات رعاية الحمل والولادة وما بعد الولادة.' },
        { name: 'NHS — الحالات والأمراض', provider: 'NHS', url: 'https://www.nhs.uk/conditions/', price: 'مجاني', cert: false, note: 'شروحات موثوقة لأمراض النساء والحمل بلغة بسيطة.' },
      ],
      videos: [
        [0, 0, 'hW4XpW7LfIM', 'Estrogen & progesterone', 'Osmosis from Elsevier'],
        [1, 1, '-vABmAEur9s', 'Obstetrics (6): Normal labor — stages, presentation, position', 'Custom Clinical Education'],
      ]
    },
    'med-ortho': {
      courses: [
        { name: 'AAOS — الأكاديمية الأمريكية لجراحي العظام', provider: 'AAOS', url: 'https://www.aaos.org', price: 'مجاني جزئيًا', cert: false, note: 'مراجع العظام والإصابات والكسور والجراحة.' },
        { name: 'OrthoInfo — من الأكاديمية الأمريكية لجراحي العظام', provider: 'AAOS', url: 'https://orthoinfo.aaos.org', price: 'مجاني', cert: false, note: 'شروحات مبسطة للأمراض والإصابات العظمية.' },
        { name: 'NHS — الحالات والأمراض', provider: 'NHS', url: 'https://www.nhs.uk/conditions/', price: 'مجاني', cert: false, note: 'خطوط العلاج المعتمدة لآلام الظهر والمفاصل والكسور.' },
      ],
      videos: [
        [0, 1, 'TYNGyZrUXEk', 'Fracture Healing Part 1 — Everything You Need To Know', 'nabil ebraheim'],
        [1, 1, 'sUOlmI-naFs', 'Osteoarthritis — causes, symptoms, diagnosis, treatment & pathology', 'Osmosis from Elsevier'],
      ]
    },
    'med-eye-ent': {
      courses: [
        { name: 'AAO — الأكاديمية الأمريكية لطب العيون', provider: 'AAO', url: 'https://www.aao.org', price: 'مجاني جزئيًا', cert: false, note: 'مرجع العيون: الفحص والعتامة والزرقاء والشبكية.' },
        { name: 'NEI — المعهد الوطني الأمريكي للعيون', provider: 'NIH', url: 'https://www.nei.nih.gov', price: 'مجاني', cert: false, note: 'معلومات علمية مجانية عن أمراض العين والوقاية.' },
        { name: 'AAO-HNS — أكاديمية الأنف والأذن والحنجرة', provider: 'AAO-HNS', url: 'https://www.entnet.org', price: 'مجاني جزئيًا', cert: false, note: 'مرجع الأنف والجيوب والأذن والحلق والصوت.' },
      ],
      videos: [
        [0, 0, 'FNzh_5cTlMY', 'Eye anatomy', 'American Academy of Ophthalmology'],
        [2, 0, 'WnR8IQO25mg', 'Ophthalmology History and Physical — Part 1', 'Tim Root'],
      ]
    },
    'med-neuro-psych': {
      courses: [
        { name: 'AAN — الأكاديمية الأمريكية لطب الأعصاب', provider: 'AAN', url: 'https://www.aan.com', price: 'مجاني جزئيًا', cert: false, note: 'مراجع الفحص العصبي والصرع والسكتة والأمراض العصبية.' },
        { name: 'APA — الجمعية الأمريكية للطب النفسي', provider: 'APA', url: 'https://www.psychiatry.org', price: 'مجاني جزئيًا', cert: false, note: 'مرجع الاضطرابات النفسية والتشخيص والعلاج.' },
        { name: 'NIMH — المعهد الوطني للصحة النفسية', provider: 'NIH', url: 'https://www.nimh.nih.gov', price: 'مجاني', cert: false, note: 'معلومات علمية مجانية عن الاكتئاب والقلق والفصام.' },
      ],
      videos: [
        [1, 0, '98ctrjf_320', 'Seizures and epilepsy', 'Osmosis from Elsevier'],
        [1, 1, 'MgCjRfmPLQ4', 'Introduction To Stroke', 'The Neurophile (Rutgers RWJMS Neurology)'],
      ]
    },
    'med-derm': {
      courses: [
        { name: 'AAD — الأكاديمية الأمريكية للأمراض الجلدية', provider: 'AAD', url: 'https://www.aad.org', price: 'مجاني جزئيًا', cert: false, note: 'مرجع الأمراض الجلدية ووصف الآفات وعلامات الخطر.' },
        { name: 'MSD Manual — الجلدية', provider: 'MSD', url: 'https://www.msdmanuals.com/professional', price: 'مجاني', cert: false, note: 'أمراض الجلد والتشخيص التفريقي والعلاج.' },
        { name: 'NHS — الحالات الجلدية', provider: 'NHS', url: 'https://www.nhs.uk/conditions/', price: 'مجاني', cert: false, note: 'خطوط العلاج المعتمدة للأكزيما والصدفية وحب الشباب.' },
      ],
      videos: [
        [0, 1, '7QJHJL0ljog', 'Primary Skin Lesions', 'Patricia Peng'],
        [1, 0, 'HSHMqVyiAnc', 'Atopic dermatitis (eczema) — causes, symptoms, diagnosis, treatment, pathology', 'Osmosis from Elsevier'],
      ]
    },
    'med-rad-path': {
      courses: [
        { name: 'Radiopaedia — مرجع الأشعة', provider: 'Radiopaedia', url: 'https://radiopaedia.org/', price: 'مجاني جزئيًا', cert: false, note: 'حالات أشعة بالصور والتشخيص التفريقي.' },
        { name: 'RadiologyInfo — من الكلية الأمريكية للأشعة', provider: 'ACR', url: 'https://www.radiologyinfo.org', price: 'مجاني', cert: false, note: 'شرح كل نوع تصوير وليه بيتعمل ومخاطره.' },
        { name: 'ASCP — الجمعية الأمريكية لعلم الأمراض السريري', provider: 'ASCP', url: 'https://www.ascp.org', price: 'مجاني جزئيًا', cert: false, note: 'المعمل والتحاليل وضبط الجودة وعلم الأمراض.' },
      ],
      videos: [
        [0, 0, '3Ok6wIiu0zk', 'Chest X Rays (CXR) Made Easy! — Learn in 10 Minutes', 'Dr Ollie Burton'],
        [0, 1, '9J8rcmCVoes', 'How to Interpret a Chest X-Ray (Lesson 4 — Airways, Bones, and Soft Tissues)', 'Strong Medicine'],
      ]
    },
    'med-anes-er': {
      courses: [
        { name: 'ASA — الجمعية الأمريكية لأطباء التخدير', provider: 'ASA', url: 'https://www.asahq.org', price: 'مجاني جزئيًا', cert: false, note: 'مراجع التخدير ومجرى الهواء والمراقبة وإدارة الألم.' },
        { name: 'SCCM — جمعية الرعاية المركزة', provider: 'SCCM', url: 'https://www.sccm.org', price: 'مجاني جزئيًا', cert: false, note: 'الرعاية المركزة: الصدمة والتنفس الصناعي والإنتان.' },
        { name: 'ACEP — الكلية الأمريكية لأطباء الطوارئ', provider: 'ACEP', url: 'https://www.acep.org', price: 'مجاني جزئيًا', cert: false, note: 'طب الطوارئ: الفرز والإنعاش والتسمم.' },
      ],
      videos: [
        [1, 0, 'Y4m-e3fgOGk', 'The Rapid Trauma Exam', 'The Center for Medical Education'],
        [2, 0, '56eyRKW8kIA', 'ABCDE Approach in Emergency — Step-by-Step Primary Survey', 'Stethoscope 360'],
      ]
    },
    'med-family': {
      courses: [
        { name: 'AAFP — الأكاديمية الأمريكية لطب الأسرة', provider: 'AAFP', url: 'https://www.aafp.org', price: 'مجاني جزئيًا', cert: false, note: 'مرجع طب الأسرة: المتابعة المزمنة والوقاية والفحص الدوري.' },
        { name: 'APHA — الجمعية الأمريكية للصحة العامة', provider: 'APHA', url: 'https://www.apha.org', price: 'مجاني جزئيًا', cert: false, note: 'الصحة العامة والأوبئة وصحة المجتمع.' },
        { name: 'WHO — مواضيع الصحة', provider: 'WHO', url: 'https://www.who.int/health-topics', price: 'مجاني', cert: false, note: 'توصيات الصحة العامة والتطعيمات وصحة الأم والطفل.' },
      ],
      videos: [
        [0, 0, 'KzGBI4TYkew', 'New Hypertension Guidelines Explained (2026 Primary Care Update)', 'Real World NP'],
        [2, 1, 'OCSwZI8DZdU', 'Patient-Centred Care: The Three Stage Assessment & Management', 'WSU Family Medicine & Rural Health Seminars'],
      ]
    },
    'med-allied': {
      courses: [
        { name: 'ADA — الجمعية الأمريكية لطب الأسنان', provider: 'ADA', url: 'https://www.ada.org', price: 'مجاني جزئيًا', cert: false, note: 'مرجع طب الأسنان: الوقاية والتسوس واللثة والتخصصات.' },
        { name: 'APhA — الجمعية الأمريكية للصيادلة', provider: 'APhA', url: 'https://www.pharmacist.com', price: 'مجاني جزئيًا', cert: false, note: 'الصيدلة والصيدلة الإكلينيكية والتداخلات الدوائية.' },
        { name: 'APTA — الجمعية الأمريكية للعلاج الطبيعي', provider: 'APTA', url: 'https://www.apta.org', price: 'مجاني جزئيًا', cert: false, note: 'التقييم والتأهيل والإصابات في العلاج الطبيعي.' },
        { name: 'Academy of Nutrition and Dietetics', provider: 'eatright.org', url: 'https://www.eatright.org', price: 'مجاني جزئيًا', cert: false, note: 'التغذية العلاجية وحساب الاحتياج في الأمراض المزمنة.' },
      ],
      videos: [
        [0, 0, 'V7_-k7nkuNw', 'Dental Anatomy: Long axis of the tooth', 'Dental Hygiene Basics'],
        [1, 2, '8G0l6vy3v6Y', 'Back Examination — McMaster University', 'RheumTutor'],
      ]
    },
  };

  Object.keys(MED_MEDIA).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    const m = MED_MEDIA[id];
    if (m.courses && m.courses.length) f.courses = m.courses;
    (m.videos || []).forEach(function (v) {
      const ph = f.phases[v[0]];
      if (!ph) return;
      const st = ph.steps[v[1]];
      if (!st) return;
      st.video = { id: v[2], title: v[3], channel: v[4] };
    });
  });
  /* --- كورسات وفيديوهات: المهندس والدين والجيم (كل لينك اتأكد) --- */
  const MISC_MEDIA = {
    'engineer': {
      courses: [
        { name: 'Unified Engineering: Materials and Structures (MIT 16.001)', provider: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu/courses/16-001-unified-engineering-materials-and-structures-fall-2021/', price: 'مجاني', cert: false, note: 'مساق هندسي متكامل: مواد وإنشاءات وتحليل — أساس مشترك لأي تخصص هندسي.' },
        { name: 'University Physics Volume 1', provider: 'OpenStax', url: 'https://openstax.org/details/books/university-physics-volume-1', price: 'مجاني', cert: false, note: 'فيزياء جامعية مجانية: ميكانيكا وحركة وقوى — اللي كل هندسة بتقف عليه.' },
        { name: 'Calculus Volume 1', provider: 'OpenStax', url: 'https://openstax.org/details/books/calculus-volume-1', price: 'مجاني', cert: false, note: 'تفاضل وتكامل مجاني — الرياضيات اللي بتستخدمها في كل مساق هندسي.' },
      ],
      videos: [
        [0, 0, '7K1sB05pE0A', 'Lec 1 | MIT 18.01 Single Variable Calculus, Fall 2007', 'MIT OpenCourseWare'],
        [2, 1, 'kH-ddyHAQPQ', 'Technical Writing for Scientists and Engineers', 'APMonitor.com'],
      ]
    },
    'islam': {
      courses: [
        { name: 'الدرر السنية — الموسوعة الحديثية', provider: 'dorar.net', url: 'https://dorar.net', price: 'مجاني', cert: false, note: 'أحاديث مع الحكم على الإسناد وروابط الشروح — المرجع الأساسي في المجال ده.' },
        { name: 'Quran.com — المصحف والتلاوات', provider: 'Quran.com', url: 'https://quran.com', price: 'مجاني', cert: false, note: 'المصحف كامل بالتلاوات والترجمات والتفاسير.' },
        { name: 'توزيع المناهج الأزهرية', provider: 'الأزهر الشريف', url: 'https://www.azhar.eg/education/curriculums', price: 'مجاني', cert: false, note: 'مناهج الأزهر الرسمية مادة مادة — مرجع لترتيب الدراسة.' },
        { name: 'قناة الأزهر الشريف الرسمية', provider: 'الأزهر الشريف', url: 'https://www.youtube.com/@OfficialAzharEG', price: 'مجاني', cert: false, note: 'القناة الرسمية للأزهر على يوتيوب — دروس وخطب ومقاطع من علماء الأزهر.' },
        { name: 'قناة دار الإفتاء المصرية الرسمية', provider: 'دار الإفتاء المصرية', url: 'https://www.youtube.com/c/EgyptDarAlIfta', price: 'مجاني', cert: false, note: 'القناة الرسمية لدار الإفتاء المصرية — إجابات فتاوى موثقة بالفيديو.' },
      ],
      videos: [
        [4, 0, 'O32bBB46f3Q', 'شيخ الأزهر يتحدث عن قصة نبي الله إدريس عليه السلام', 'الأزهر الشريف'],
        [5, 1, '5TU7uxRexok', 'ما حكم الاستعاذة قبل قراءة القرآن الكريم في الصلاة؟', 'دار الإفتاء المصرية'],
        [8, 2, 'j4RKv6mpxWo', 'ما معنى الغبطة؟ وما الفرق بينها وبين الحسد؟', 'دار الإفتاء المصرية'],
      ]
    },
    'fitness': {
      courses: [
        { name: 'WHO — الصحة والنشاط البدني', provider: 'WHO', url: 'https://www.who.int/health-topics', price: 'مجاني', cert: false, note: 'توصيات منظمة الصحة العالمية لحجم النشاط البدني حسب السن.' },
        { name: 'Anatomy & Physiology 2e', provider: 'OpenStax', url: 'https://openstax.org/details/books/anatomy-and-physiology-2e', price: 'مجاني', cert: false, note: 'فسيولوجي العضلات والقلب والتنفس — عشان تفهم التمرين مش تحفظه.' },
      ],
      videos: [
        [0, 0, 'PlDqgNcJJ2U', 'How to do a squat.', 'Cleveland Clinic'],
      ]
    },
  };

  /* --- مصادر عربية إضافية: منصات عربية موثقة، بتتضاف لكورسات المجال --- */
  const AR_SOURCES = {
    'apidesign': [
      { name: 'أكاديمية حسوب — تطوير الويب والـAPI', provider: 'أكاديمية حسوب', url: 'https://academy.hsoub.com', price: 'مجاني جزئيًا', cert: false, note: 'دورات عربية في تطوير الويب والـAPI وقواعد البيانات — بعض الدورات مجاني وبعضها مدفوع (اتأكد من الصفحة).' },
    ],
    'devops': [
      { name: 'أكاديمية حسوب — البرمجة والسيرفرات', provider: 'أكاديمية حسوب', url: 'https://academy.hsoub.com', price: 'مجاني جزئيًا', cert: false, note: 'شرح عربي للينكس والسيرفرات والنشر — بعض الدورات مجاني وبعضها مدفوع (اتأكد من الصفحة).' },
    ],
    'motion': [
      { name: 'رواق — التصميم والإبداع', provider: 'رواق', url: 'https://www.rwaq.org/courses', price: 'مجاني', cert: false, note: 'مسارات عربية مفتوحة في التصميم والإبداع — التسجيل مجاني.' },
    ],
    'office': [
      { name: 'مهارات من Google — بالعربي', provider: 'Google', url: 'https://learndigital.withgoogle.com/maharatgoogle/courses', price: 'مجاني', cert: true, group: 'مجاني', note: 'دورات عربية مجانية في المهارات الرقمية والأوفيس والتسويق، بشهادة إتمام مجانية من Google.' },
    ],
    'islam': [
      { name: 'دورة الاستعداد لرمضان ١٤٤٨ هـ', provider: 'أمجد سمير', url: 'https://www.amgadsamir.com/course/prepare-for-ramadan-1448', price: 'السعر على الموقع', cert: false, note: '«ازرع في رجب، واسقِ في شعبان، واحصد في رمضان» — دورة عربية من الموقع الرسمي للمدرّب. التفاصيل والسعر على صفحة الدورة.' },
      { name: 'إسلام ويب — المكتبة والفتاوى', provider: 'إسلام ويب', url: 'https://www.islamweb.net/ar/', price: 'مجاني', cert: false, note: 'موسوعة عربية للفتاوى والكتب والأذكار — مصدر مرجعي للقراءة مش منهج دراسة.' },
    ],
    'employee': [
      { name: 'رواق — الإدارة والأعمال', provider: 'رواق', url: 'https://www.rwaq.org/courses', price: 'مجاني', cert: false, note: 'مسارات عربية مفتوحة في الإدارة والمهارات المكتبية.' },
    ],
    'business': [
      { name: 'رواق — إدارة الأعمال والتسويق', provider: 'رواق', url: 'https://www.rwaq.org/courses', price: 'مجاني', cert: false, note: 'مسارات عربية مفتوحة في إدارة الأعمال والتسويق.' },
    ],
  };
  Object.keys(AR_SOURCES).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.courses = (f.courses || []).concat(AR_SOURCES[id]);
  });

  Object.keys(MISC_MEDIA).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    const m = MISC_MEDIA[id];
    if (m.courses && m.courses.length) f.courses = (f.courses || []).concat(m.courses);
    (m.videos || []).forEach(function (v) {
      const ph = f.phases[v[0]];
      if (!ph) return;
      const st = ph.steps[v[1]];
      if (!st) return;
      st.video = { id: v[2], title: v[3], channel: v[4] };
    });
  });
  /* ============================================================
     مسارات مجالات كانت فاضية: الطبخ والأوفيس والجرافيك والمونتاج
     ============================================================ */
  const EXTRA_FIELDS = {
    'cooking': {
      level: 'من الصفر — للمطبخ اليومي',
      duration: '٣ مراحل · ١١ خطوة',
      tagline: 'من السكينة والنار لحد خطة وجبات أسبوع كاملة — تقنيات مش وصفات بس.',
      phases: [
      { title: 'أساسيات المطبخ', note: 'قبل أي وصفة: إيدك تعرف تقطع وتتحكم في النار وتقيس صح.', steps: [
        { title: 'السكاكين والتقطيع', desc: 'السكينة الشيف ٢٠ سم تكفي ٩٠٪ من الشغل. التقطيع بيتعلم بالحركة: أصابع مثنية ومفصل السكينة ثابت، والنوع (شرائح، مكعبات، رفيع) بيغير نتيجة الوصفة نفسها.', time: 'أسبوع', links: [{ name: 'BBC Good Food — How To', url: 'https://www.bbcgoodfood.com/howto' }, { name: 'Serious Eats — الأساسيات والتقنيات', url: 'https://www.seriouseats.com' }] },
        { title: 'التحكم في الحرارة', desc: 'كل طهي هو حرارة ووقت: تسوية، تحمير، أو سلق. عرفت الفرق بين حرارة عالية لتحمير سريع وحرارة متوسطة لتسوية متساوية، بقيت تتحكم في النتيجة بدل ما تتبع الوصفة عمي.', time: 'أسبوعين', links: [{ name: 'Serious Eats — الأساسيات والتقنيات', url: 'https://www.seriouseats.com' }] },
        { title: 'المقادير والوزن', desc: 'الميزان أدق من الكوب، خصوصًا في المخبوزات. نسبة الدقيق للمية والملح هي اللي بتحدد النتيجة، فالتوزين بيخلي الوصفة تتكرر بنفس الطعم.', time: 'أسبوع', links: [{ name: 'BBC Good Food — How To', url: 'https://www.bbcgoodfood.com/howto' }] },
        { title: 'النظافة وسلامة الغذاء', desc: 'غسل الإيد واللوح، وفصل اللحوم النيئة عن الجاهز للأكل، ودرجة حفظ الأكل المطبوخ. أغلب حالات التسمم الغذائي سببها تفاصيل زي دي مش أكل بايظ.', time: 'أسبوع', links: [{ name: 'WHO — سلامة الغذاء والصحة', url: 'https://www.who.int/health-topics' }] }
      ] },
      { title: 'طرق الطهي', note: 'كل طريقة بتدي نتيجة مختلفة: قشرة، طعم، وقوام.', steps: [
        { title: 'السلق والبخار', desc: 'السلق في مية مغلية، والبخار للخضار اللي عايز تحافظ على لونه وقيمته. الملح في مية السلق بيعمل فرق في الطعم أكتر من أي توابل بعدين.', time: 'أسبوع', links: [{ name: 'Serious Eats — الأساسيات والتقنيات', url: 'https://www.seriouseats.com' }] },
        { title: 'التحمير والقلي', desc: 'التحمير محتاج سطح جاف وحرارة عالية ومساحة كافية — لو حطيت كمية كبيرة، الحرارة تنزل والنتيجة تبقى سلق مش تحمير. القلي العميق محتاج زيت مناسب وحرارة ثابتة.', time: 'أسبوعين', links: [{ name: 'Serious Eats — الأساسيات والتقنيات', url: 'https://www.seriouseats.com' }] },
        { title: 'الفرن والشوي', desc: 'الفرن بيسوي بالهوا السخن، فالحرارة والرف والوقت بيتحكموا في النتيجة. الشوي بيدي طعم دخان وقشرة، ومحتاج تسوية داخلية بالترمومتر عشان تتأكد إنه استوى.', time: 'أسبوع', links: [{ name: 'BBC Good Food — How To', url: 'https://www.bbcgoodfood.com/howto' }] },
        { title: 'التسبيك والتوابل', desc: 'التسبيك (البصل والثوم والبهارات في زيت) هو اللي بيبني طعم الأكل الشرقي. إضافة البهارات في الآخر بتحافظ على رائحتها، وفي الأول بتدي عمق.', time: 'أسبوعين', links: [{ name: 'Serious Eats — الأساسيات والتقنيات', url: 'https://www.seriouseats.com' }] }
      ] },
      { title: 'التنظيم والوجبات', note: 'الطبخ اليومي مش موهبة، هو تنظيم.', steps: [
        { title: 'خطة أسبوع وقائمة مشتريات', desc: 'اختار ٥ وصفات، شوف المكونات المشتركة، واشتري مرة واحدة. الخطة بتقلل الهدر والفلوس والوقت، وبتمنع سؤال «نأكل إيه النهاردة» كل يوم.', time: 'أسبوع', links: [{ name: 'BBC Good Food — How To', url: 'https://www.bbcgoodfood.com/howto' }] },
        { title: 'الطهي بالكمية والتخزين', desc: 'اطبخ ضعف الكمية وخزّن: التبريد السريع والتجميد بيمنعوا نمو البكتيريا. اعرف مدة صلاحية كل حاجة في التلاجة والفريزر قبل ما تعتمد عليها.', time: 'أسبوع', links: [{ name: 'WHO — سلامة الغذاء والصحة', url: 'https://www.who.int/health-topics' }] },
        { title: 'مشروع: وجبة كاملة', desc: 'اعمل وجبة من ٣ حاجات: بروتين بطريقة تحمير أو شوي، نشويات، وخضار. اكتب الخطوات والتوقيتات، وصور النتيجة — ده أول حاجة في مطبخك الحقيقي.', time: 'أسبوعين', links: [{ name: 'Serious Eats — الأساسيات والتقنيات', url: 'https://www.seriouseats.com' }] }
      ] }
      ],
      courses: [
        { name: 'BBC Good Food — How To', provider: 'BBC Good Food', url: 'https://www.bbcgoodfood.com/howto', price: 'مجاني', cert: false, note: 'تقنيات أساسية بالخطوات: تقطيع، سلق، شوي، وتخزين.' },
        { name: 'Serious Eats — التقنيات', provider: 'Serious Eats', url: 'https://www.seriouseats.com', price: 'مجاني', cert: false, note: 'شروحات مبنية على تجارب: ليه الطريقة دي بتشتغل وليه التانية لأ.' },
        { name: 'WHO — سلامة الغذاء', provider: 'WHO', url: 'https://www.who.int/health-topics', price: 'مجاني', cert: false, note: 'قواعد منظمة الصحة العالمية في حفظ وتداول الأكل.' },
      ],
      videos: [
        [0, 0, 'YrHpeEwk_-U', '9 Essential Knife Skills To Master | Epicurious 101', 'Epicurious'],
        [2, 2, 'lM9uXnd0_Sw', '5 Essential Cooking Skills Every Beginner Should Master', "America's Test Kitchen"],
      ]
    },
    'office': {
      level: 'من الصفر — للشغل والدراسة',
      duration: '٣ مراحل · ١٢ خطوة',
      tagline: 'Excel وWord وPowerPoint وجوجل شيتس ودوكس: من أول صيغة لحد ملف منظم بيخلص شغل في نص الوقت.',
      phases: [
      { title: 'Excel من الأساس', note: 'Excel أقوى أداة إنتاجية في أي شغل — وأكتر حاجة بتتوظف بيها.', steps: [
        { title: 'الشيت والخلايا والصيغ', desc: 'الخلية عنوانها (A1)، والصيغة بتبدأ بـ =. المرجع النسبي بيتحرك مع النسخ، والمطلق ($A$1) بيثبت — ده أهم فرق بيوقف أغلب المبتدئين.', time: 'أسبوع', links: [{ name: 'Exceljet — دوال وصيغ Excel', url: 'https://exceljet.net' }, { name: 'Microsoft Learn — تدريب مجاني', url: 'https://learn.microsoft.com/en-us/training/' }] },
        { title: 'الدوال المهمة', desc: 'SUM وAVERAGE وIF وCOUNTIF وVLOOKUP/XLOOKUP: دول ٨٠٪ من الشغل اليومي. IF بتحول الشيت من جدول بيانات لأداة قرار.', time: 'أسبوعين', links: [{ name: 'Exceljet — دوال وصيغ Excel', url: 'https://exceljet.net' }] },
        { title: 'الجداول والتنسيق الشرطي', desc: 'حوّل المدى لجدول (Ctrl+T) عشان الصيغ تتوسع لوحدها. التنسيق الشرطي بيخلي الأرقام المهمة تبان من غير ما تدور عليها.', time: 'أسبوع', links: [{ name: 'Microsoft Learn — تدريب مجاني', url: 'https://learn.microsoft.com/en-us/training/' }] },
        { title: 'المخططات والملخص', desc: 'المخطط بيوصل فكرة أسرع من ١٠٠ رقم. اختار النوع حسب السؤال: اتجاه زمني (خط)، مقارنة (أعمدة)، نسبة من الكل (دائري).', time: 'أسبوع', links: [{ name: 'Microsoft Learn — تدريب مجاني', url: 'https://learn.microsoft.com/en-us/training/' }] }
      ] },
      { title: 'Word وPowerPoint', note: 'التنسيق الصح بيخلي المستند يبان احترافي ويوفر وقت التعديل.', steps: [
        { title: 'Word: التنسيق والأنماط', desc: 'الأنماط (Styles) بتخلي العناوين موحدة وتسمح بفهرس أوتوماتيك. التنسيق اليدوي بيكسر أي مستند طويل.', time: 'أسبوع', links: [{ name: 'Microsoft Learn — تدريب مجاني', url: 'https://learn.microsoft.com/en-us/training/' }] },
        { title: 'Word: المراجع والفهرس', desc: 'جدول المحتويات والفهرس والمراجع بتتولد أوتوماتيك من الأنماط. ده اللي بيفرق بين تقرير طالب وتقرير شغل.', time: 'أسبوع', links: [{ name: 'Microsoft Learn — تدريب مجاني', url: 'https://learn.microsoft.com/en-us/training/' }] },
        { title: 'PowerPoint: عرض بيقنع', desc: 'شريحة = فكرة واحدة. نص أقل وصورة أو مخطط أوضح، والكلام في شرحك مش على الشاشة.', time: 'أسبوعين', links: [{ name: 'Microsoft Learn — تدريب مجاني', url: 'https://learn.microsoft.com/en-us/training/' }] },
        { title: 'جداول ومخططات جوه العرض', desc: 'اربط الشارت من Excel أو الصق كصورة. الأرقام في العرض لازم تكون محدثة قبل التسليم.', time: 'أسبوع', links: [{ name: 'Microsoft Learn — تدريب مجاني', url: 'https://learn.microsoft.com/en-us/training/' }] }
      ] },
      { title: 'جوجل والتنظيم', note: 'الشغل السحابي بيوفر مشاركة وتعديل جماعي في نفس اللحظة.', steps: [
        { title: 'Google Sheets', desc: 'نفس منطق الصيغ في Excel، وزيادة: IMPORTRANGE وQUERY للربط بين الملفات، والمشاركة الحية بدل إرسال نسخ.', time: 'أسبوع', links: [{ name: 'Google Workspace Learning Center', url: 'https://support.google.com/a/users' }] },
        { title: 'Docs وSlides', desc: 'التعليقات والاقتراحات وتاريخ النسخ بتخلي المراجعة أسهل. القوالب بتوفر وقت في التقارير والعروض المتكررة.', time: 'أسبوع', links: [{ name: 'Google Workspace Learning Center', url: 'https://support.google.com/a/users' }] },
        { title: 'تنظيم الملفات والاختصارات', desc: 'تسمية موحدة للملفات + مجلدات بالمشروع، واختصارات الكيبورد (Ctrl+C/V/Z/F، Alt+Tab) بتوفر ساعات على مدار الشهر.', time: 'أسبوع', links: [{ name: 'Microsoft Learn — تدريب مجاني', url: 'https://learn.microsoft.com/en-us/training/' }] },
        { title: 'مشروع: تقرير أو جدول متابعة', desc: 'اعمل ملف واحد فيه: جدول بيانات، ٣ صيغ على الأقل، تنسيق شرطي، ومخطط. ده اللي بيعرض في أي انترفيو.', time: 'أسبوعين', links: [{ name: 'Exceljet — دوال وصيغ Excel', url: 'https://exceljet.net' }] }
      ] }
      ],
      courses: [
        { name: 'Microsoft Learn', provider: 'Microsoft', url: 'https://learn.microsoft.com/en-us/training/', price: 'مجاني', cert: false, note: 'مسارات تدريب رسمية مجانية لـ Excel وWord وPowerPoint.' },
        { name: 'Google Workspace Learning Center', provider: 'Google', url: 'https://support.google.com/a/users', price: 'مجاني', cert: false, note: 'دروس رسمية لشيتس ودوكس وسلايدز.' },
        { name: 'Exceljet', provider: 'Exceljet', url: 'https://exceljet.net', price: 'مجاني', cert: false, note: 'مرجع سريع لكل دوال Excel بأمثلة.' },
      ],
      videos: [
        [0, 0, 'wbJcJCkBcMg', 'Excel for Beginners — The Complete Course', 'Technology for Teachers and Students'],
        [2, 0, '_UWPaPer1MY', 'Google Sheets Beginner Tutorial', 'Learn Skills Daily'],
      ]
    },
    'graphic': {
      level: 'من الصفر — للتصميم الرقمي',
      duration: '٣ مراحل · ١٠ خطوة',
      tagline: 'مبادئ التصميم (تكوين، ألوان، خطوط) وأدوات الشغل (Illustrator وPhotoshop وFigma) لحد بورتفوليو.',
      phases: [
      { title: 'مبادئ التصميم', note: 'الأدوات بتتغير، المبادئ هي اللي بتخلي التصميم شغال.', steps: [
        { title: 'العناصر والمبادئ', desc: 'نقطة وخط وشكل ولون ومساحة وخامة. والمبادئ: تكوين، تباين، محاذاة، تكرار، تسلسل بصري. لو التصميم مش واضح، المشكلة دايمًا في واحد من دول.', time: 'أسبوعين', links: [{ name: 'Adobe Learn — دروس مجانية', url: 'https://helpx.adobe.com/creative-cloud/tutorials.html' }, { name: 'Figma — مكتبة الموارد', url: 'https://www.figma.com/resource-library/' }] },
        { title: 'الألوان', desc: 'دائرة الألوان: متكاملات، متجاورة، وتباين كافٍ للقراءة. قاعدة عملية: لون أساسي + لون ثانوي + رمادي محايد، ومش أكتر من ٣ ألوان في الشغل الواحد.', time: 'أسبوع', links: [{ name: 'Adobe Learn — دروس مجانية', url: 'https://helpx.adobe.com/creative-cloud/tutorials.html' }] },
        { title: 'الخطوط والتايبوغرافي', desc: 'خط للعناوين وخط للنص، وحجم وسطر كافي للقراءة (line-height). الهرم البصري بيتعمل بالحجم والوزن والمسافة، مش بالزينة.', time: 'أسبوع', links: [{ name: 'Adobe Learn — دروس مجانية', url: 'https://helpx.adobe.com/creative-cloud/tutorials.html' }, { name: 'Figma — مكتبة الموارد', url: 'https://www.figma.com/resource-library/' }] },
        { title: 'الشبكة والمساحات', desc: 'الشبكة (Grid) بتخلي التصميم منظم والمساحة الفاضية بتخلي العين تعرف تبدأ منين. الزحمة أكبر عيب في تصميمات المبتدئين.', time: 'أسبوع', links: [{ name: 'Figma — مكتبة الموارد', url: 'https://www.figma.com/resource-library/' }] }
      ] },
      { title: 'الأدوات', note: 'كل أداة ليها شغلها؛ اختار حسب نوع المخرج.', steps: [
        { title: 'Illustrator: المتجهات', desc: 'المتجهات بتكبر من غير ما تفقد جودة، فمناسبة للوجوه والأيقونات والطباعة. اتعلم القلم (Pen) والمسارات والدمج.', time: 'شهر', links: [{ name: 'Adobe Learn — Illustrator', url: 'https://helpx.adobe.com/illustrator/tutorials.html' }] },
        { title: 'Photoshop: الصور', desc: 'الصور النقطية (Raster) للتصحيح والتركيب والتعديل. الطبقات (Layers) والأقنعة (Masks) هما أهم حاجتين في البرنامج.', time: 'شهر', links: [{ name: 'Adobe Learn — Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] },
        { title: 'Figma: واجهات وسرعة', desc: 'Figma مجاني في المتصفح وبيشتغل تعاوني، فبقى الأساس في تصميم الواجهات. اتعلم الـFrames والمكونات (Components) والـAuto layout.', time: 'شهر', links: [{ name: 'Figma — مكتبة الموارد', url: 'https://www.figma.com/resource-library/' }] }
      ] },
      { title: 'الشغل العملي', note: 'التصميم بيتقاس بالمخرج، مش بالكورسات.', steps: [
        { title: 'هوية بسيطة', desc: 'اعمل هوية لمشروع صغير: لوجو بسيط، لونين، خط، وطريقة استخدام. الهوية مش صورة حلوة، هي نظام بيمشي على كل حاجة.', time: 'شهر', links: [{ name: 'Adobe Learn — Illustrator', url: 'https://helpx.adobe.com/illustrator/tutorials.html' }] },
        { title: 'سوشيال ميديا: المقاسات', desc: 'اعرف مقاسات المنصات (منشور مربع، ستوري رأسي، غلاف). التصميم اللي بيتقص أو يتشوه بيفقد قيمته مهما كان حلو.', time: 'أسبوعين', links: [{ name: 'Figma — مكتبة الموارد', url: 'https://www.figma.com/resource-library/' }] },
        { title: 'بورتفوليو + مشروع', desc: '٣ لـ٥ أعمال أحسن من ٢٠ عمل عشوائي. اكتب في كل عمل: المشكلة، الفكرة، والقرارات — ده اللي بيسألوا عنه.', time: 'شهر', links: [{ name: 'Adobe Learn — دروس مجانية', url: 'https://helpx.adobe.com/creative-cloud/tutorials.html' }] }
      ] }
      ],
      courses: [
        { name: 'Adobe Learn — دروس مجانية', provider: 'Adobe', url: 'https://helpx.adobe.com/creative-cloud/tutorials.html', price: 'مجاني', cert: false, note: 'دروس رسمية لكل برامج Adobe، مرتبة حسب المستوى.' },
        { name: 'Adobe Learn — Illustrator', provider: 'Adobe', url: 'https://helpx.adobe.com/illustrator/tutorials.html', price: 'مجاني', cert: false, note: 'دروس المتجهات والأيقونات واللوجو.' },
        { name: 'Figma — مكتبة الموارد', provider: 'Figma', url: 'https://www.figma.com/resource-library/', price: 'مجاني', cert: false, note: 'مقالات ودروس في التصميم والواجهات وأساسيات التكوين.' },
      ],
      videos: [
        [0, 0, 'GQS7wPujL2k', 'Graphic Design Basics | FREE COURSE', 'Envato'],
      ]
    },
    'editing': {
      level: 'من الصفر — للمونتاج الرقمي',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من لغة القطع والإيقاع، لـ DaVinci Resolve وPremiere، لفيديو كامل جاهز للنشر.',
      phases: [
      { title: 'أساسيات المونتاج', note: 'المونتاج سرد بالوقت: إيه اللي يتشال، وإمتى يتقطع.', steps: [
        { title: 'لغة القطع', desc: 'القطع (Cut) هو أبسط انتقال وأقواه. الانتقالات الزينة بتتحل محل الفكرة لما الفكرة مش موجودة — فابدأ بالقطع النظيف.', time: 'أسبوعين', links: [{ name: 'DaVinci Resolve — التدريب الرسمي', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training' }] },
        { title: 'الإيقاع والمدة', desc: 'طول المشهد بيحدد إحساس المشاهد: قصير = توتر وسرعة، طويل = تأمل. المونتاج بيتظبط على إيقاع الصوت أو الحركة.', time: 'أسبوع', links: [{ name: 'DaVinci Resolve — التدريب الرسمي', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training' }] },
        { title: 'السرد وترتيب المشاهد', desc: 'ابدأ من النهاية: إيه اللي عايز المشاهد يحس بيه؟ وبعدها رتّب المشاهد عشان توصل له. المونتاج إعادة كتابة للقصة.', time: 'أسبوعين', links: [{ name: 'DaVinci Resolve — التدريب الرسمي', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training' }] }
      ] },
      { title: 'الأدوات', note: 'DaVinci Resolve مجاني بالكامل وقوي، وPremiere الأشهر في سوق الشغل.', steps: [
        { title: 'DaVinci: الواجهة والاستيراد', desc: 'الميديا Pool والتايم لاين والـInspector. اتعلم تنظيم المشروع (مجلدات وبينّات) من أول يوم، لأن المشاريع الكبيرة بتتدفن في الفوضى.', time: 'أسبوعين', links: [{ name: 'DaVinci Resolve — التدريب الرسمي', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training' }] },
        { title: 'الصوت والموسيقى', desc: 'الصوت أهم من الصورة في الإحساس. مستويات الصوت، إزالة الضوضاء، واختيار موسيقى بمزاج مناسب — كلهم بيغيروا الفيديو أكتر من أي فلتر.', time: 'أسبوع', links: [{ name: 'DaVinci Resolve — التدريب الرسمي', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training' }] },
        { title: 'الألوان والتصحيح', desc: 'تصحيح اللون (Color correction) الأول لتوحيد التعريض والأبيض، وبعدها التدرج (Grading) للمزاج. التصحيح مش فلتر جاهز.', time: 'أسبوعين', links: [{ name: 'DaVinci Resolve — التدريب الرسمي', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training' }] },
        { title: 'Premiere: بديل احترافي', desc: 'نفس المفاهيم بواجهة مختلفة. اتعلم التسلسلات (Sequences) والـEffects والربط مع After Effects لو هتشتغل في شركة.', time: 'شهر', links: [{ name: 'Adobe Learn — Premiere Pro', url: 'https://helpx.adobe.com/premiere-pro/tutorials.html' }] }
      ] },
      { title: 'الشغل العملي', note: 'المخرج النهائي هو اللي بيتحكم في الجودة.', steps: [
        { title: 'التصدير والمقاسات', desc: 'اعرف المقاس ومعدل الإطارات والبت ريت (bitrate) لكل منصة. تصدير غلط بيضيع شغل أسبوع في دقيقة.', time: 'أسبوع', links: [{ name: 'DaVinci Resolve — التدريب الرسمي', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training' }] },
        { title: 'فيديو قصير كامل + مشروع', desc: 'اعمل فيديو ٦٠ ثانية من تصوير موبايل: سكربت، تصوير، مونتاج، صوت، تصدير. الفيديو الكامل أهم من عشر تجارب ناقصة.', time: 'أسبوعين', links: [{ name: 'DaVinci Resolve — التدريب الرسمي', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training' }] }
      ] }
      ],
      courses: [
        { name: 'DaVinci Resolve — التدريب الرسمي', provider: 'Blackmagic Design', url: 'https://www.blackmagicdesign.com/products/davinciresolve/training', price: 'مجاني', cert: false, note: 'كتب ودروس رسمية مجانية من الشركة المنتجة، وفيها شهادة مجانية بعد الاختبار.' },
        { name: 'Adobe Learn — Premiere Pro', provider: 'Adobe', url: 'https://helpx.adobe.com/premiere-pro/tutorials.html', price: 'مجاني', cert: false, note: 'دروس رسمية للمونتاج والتصدير.' },
        { name: 'Adobe Learn — دروس مجانية', provider: 'Adobe', url: 'https://helpx.adobe.com/creative-cloud/tutorials.html', price: 'مجاني', cert: false, note: 'دروس في المونتاج والمؤثرات وتصحيح الألوان.' },
      ],
      videos: [
        [1, 0, 'SrJOE2pEp7A', 'DaVinci Resolve Beginners Tutorial: Edit like a PRO for FREE!', 'Ben Claremont'],
        [2, 1, 'MCDVcQIA3UM', 'Introduction to DaVinci Resolve - [Full Course] for Beginners (2026)', 'Casey Faris'],
      ]
    },
  };

  Object.keys(EXTRA_FIELDS).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    const d = EXTRA_FIELDS[id];
    f.soon = false;
    if (d.level) f.level = d.level;
    if (d.duration) f.duration = d.duration;
    if (d.tagline) f.tagline = d.tagline;
    f.phases = (d.phases || []).map(function (ph, pi) {
      return {
        title: ph.title,
        note: ph.note,
        steps: ph.steps.map(function (st, si) {
          return {
            title: st.title, desc: st.desc, time: st.time, links: st.links,
            id: id + ':' + pi + ':' + si, fieldId: id,
            phaseTitle: ph.title, phaseIndex: pi, order: pi * 100 + si
          };
        })
      };
    });
    if (d.courses && d.courses.length) f.courses = (f.courses || []).concat(d.courses);
    (d.videos || []).forEach(function (v) {
      const ph = f.phases[v[0]]; if (!ph) return;
      const st = ph.steps[v[1]]; if (!st) return;
      st.video = { id: v[2], title: v[3], channel: v[4] };
    });
  });
  /* --- مسارات الدفعة ٢: المزارع والسباك والنجار والتاجر --- */
  const EXTRA_FIELDS2 = {
    'farmer': {
      level: 'من الصفر — لمزرعة صغيرة أو موسم',
      duration: '٣ مراحل · ١٠ خطوة',
      tagline: 'من التربة والمية لاختيار الصنف والتسميد والآفات لحد خطة موسم كاملة بالأرقام.',
      phases: [
      { title: 'الأساس: التربة والمية', note: 'الفدان مش أرض بس: تربة ومية وموسم. اللي يفهمهم بيوفر فلوس وشغل.', steps: [
        { title: 'التربة وأنواعها', desc: 'التربة الطينية بتمسك المية والصفراء بتصرفها بسرعة، والطمي بينهم. اعرف نوع أرضك ودرجة الحموضة (pH) قبل أي قرار تسميد، لأن كل محصول له مدى مناسب.', time: 'أسبوعين', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }, { name: 'OpenStax: Biology 2e', url: 'https://openstax.org/details/books/biology-2e' }] },
        { title: 'المية والري', desc: 'احتياج المحصول للمية بيتغير بالمرحلة والجو. الري بالتنقيط بيوفر مية وبيمنع أمراض الورق، والري بالغمر بيهدر ويغرق الجذور.', time: 'أسبوعين', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }] },
        { title: 'دورة النمو والموسم', desc: 'من البذرة للحصاد: إنبات، نمو خضري، إزهار، عقد، ونضج. لو عرفت المحصول في أنهي مرحلة، عرفت هو محتاج إيه دلوقتي (مية، تسميد، أو حماية).', time: 'أسبوع', links: [{ name: 'OpenStax: Biology 2e', url: 'https://openstax.org/details/books/biology-2e' }] }
      ] },
      { title: 'المحصول', note: 'قرارات الموسم اللي بتحدد النتيجة.', steps: [
        { title: 'اختيار الصنف والتقاوي', desc: 'الصنف بيتختار حسب الجو والأرض والسوق، مش حسب سعر التقاوي. التقاوي المعتمدة أغلى لكنها بتحمي المحصول من الأمراض ومن انخفاض الإنبات.', time: 'أسبوع', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }] },
        { title: 'الزراعة والشتل', desc: 'الكثافة والمسافات والتوقيت: كلهم بيأثروا على التهوية والضوء والمنافسة. الشتل بيحتاج تعويد تدريجي للنبات قبل الأرض المستديمة.', time: 'أسبوعين', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }] },
        { title: 'التسميد', desc: 'النيتروجين للنمو الخضري، والفوسفور للجذور، والبوتاسيوم للثمرة والجودة. الزيادة بتضر زي النقص وبتكلف فلوس، فالتسميد بيتحسب على تحليل التربة والاحتياج.', time: 'شهر', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }] },
        { title: 'الآفات والأمراض', desc: 'افحص الورق بانتظام — الاكتشاف المبكر أرخص علاج. المكافحة المتكاملة بتبدأ بالوقاية والزراعة السليمة، والمبيدات آخر خيار وبالجرعة المسجلة.', time: 'شهر', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }] }
      ] },
      { title: 'الإدارة', note: 'المزرعة مشروع: تكلفة وإنتاج وسوق.', steps: [
        { title: 'حساب المساحة والكميات', desc: 'القيراط والفدان والهكتار، وحساب كمية التقاوي والسماد والمية للمساحة. الأرقام دي هي أساس أي عرض سعر أو قرض.', time: 'أسبوع', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }] },
        { title: 'الحصاد والتخزين', desc: 'وقت الحصاد بيفرق في الجودة والسعر. التخزين محتاج تهوية وبرودة وجفاف، والعفن والفقد بيتحسبوا من أول يوم.', time: 'أسبوعين', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }] },
        { title: 'مشروع: خطة موسم', desc: 'اكتب خطة لموسم واحد: المساحة، الصنف، الري، التسميد، التكلفة المتوقعة، والإنتاج المتوقع. الخطة دي هي اللي بتخليك تعرف تكسبت ولا لأ.', time: 'أسبوعين', links: [{ name: 'FAO — منظمة الأغذية والزراعة', url: 'https://www.fao.org' }] }
      ] }
      ],
      courses: [
        { name: 'FAO — منظمة الأغذية والزراعة', provider: 'FAO', url: 'https://www.fao.org', price: 'مجاني', cert: false, note: 'مراجع وأدلة إرشادية مجانية في المحاصيل والتربة والري والآفات.' },
        { name: 'OpenStax: Biology 2e', provider: 'OpenStax', url: 'https://openstax.org/details/books/biology-2e', price: 'مجاني', cert: false, note: 'أساس علمي للنبات والنمو والتربة والأمراض.' },
        { name: 'OSHA — السلامة في الزراعة', provider: 'OSHA', url: 'https://www.osha.gov', price: 'مجاني', cert: false, note: 'مخاطر المعدات والمبيدات والحرارة في العمل الزراعي.' },
      ],
      videos: [
        [0, 0, 'bVYInsXDlYE', 'Definition of Agriculture, Meaning and Scope of Agronomy', 'Babu Jagjivan Ram Agricultural College'],
        [2, 2, 'xx_Cu7Le3ZY', 'How Do We Produce Food? Crash Course Geography #43', 'CrashCourse'],
      ]
    },
    'plumber': {
      level: 'من الصفر — للشغل في السباكة',
      duration: '٣ مراحل · ١٠ خطوة',
      tagline: 'من قراءة المخططات ومقاسات المواسير، لتركيب التغذية والصرف، لإصلاح التسريبات والسلامة.',
      phases: [
      { title: 'الأساس', note: 'قبل الماسورة: تفهم الشبكة والمقاسات والانحدار.', steps: [
        { title: 'قراءة المخططات والرموز', desc: 'مخطط السباكة فيه رموز للمواسير والوصلات والمحابس. اللي بيقرا المخطط بيشتغل مرة واحدة، واللي بيشتغل بالتخمين بيرجع يخرب تاني.', time: 'أسبوعين', links: [{ name: 'This Old House — سباكة وتركيبات', url: 'https://www.thisoldhouse.com' }] },
        { title: 'أنواع المواسير والوصلات', desc: 'PPR وPVC والنحاس والحديد: كل واحد له استخدام وضغط وحرارة. الوصلة الغلط بتعمل تسريب حتى لو الشغل نظيف.', time: 'أسبوعين', links: [{ name: 'This Old House — سباكة وتركيبات', url: 'https://www.thisoldhouse.com' }] },
        { title: 'المقاسات والضغط والانحدار', desc: 'قطر الماسورة بيحدد التصرف، والانحدار الصح هو اللي بيخلي الصرف يمشي بالجاذبية من غير انسداد. الانحدار القليل بيترسب، والكبير بيسيب مية ورا الزفرة.', time: 'أسبوعين', links: [{ name: 'This Old House — سباكة وتركيبات', url: 'https://www.thisoldhouse.com' }] }
      ] },
      { title: 'الشغل', note: 'التركيب والصيانة: أهم حاجة إنه مايسربش.', steps: [
        { title: 'تركيب خطوط التغذية', desc: 'من العداد للسخان وللخلاطات: مقاسات، محابس، واختبار ضغط قبل التغطية. الاختبار قبل التلييس هو اللي بيمنع تكسير بعدين.', time: 'شهر', links: [{ name: 'This Old House — سباكة وتركيبات', url: 'https://www.thisoldhouse.com' }] },
        { title: 'الصرف والتهوية', desc: 'مواسير الصرف والزفرة (Vent) بيمنعوا الشفط وروائح المجاري. أي وصلة صرف محتاجة انحدار وماسورة تهوية صح.', time: 'شهر', links: [{ name: 'This Old House — سباكة وتركيبات', url: 'https://www.thisoldhouse.com' }] },
        { title: 'تسليك وإصلاح التسريبات', desc: 'السيفون والسيفون الأرضي والخلاط: تعرف تفك وتغيّر الجلدة أو الحشو. التسريب البسيط بيتحول تلف كبير لو استنى.', time: 'أسبوعين', links: [{ name: 'This Old House — سباكة وتركيبات', url: 'https://www.thisoldhouse.com' }] },
        { title: 'السخانات', desc: 'أنواع السخان (كهرباء/غاز)، الصيانة الدورية، وصمام الأمان. سخان الغاز من غير تهوية صح خطر قاتل، وده مش مجال للتجربة.', time: 'أسبوعين', links: [{ name: 'This Old House — سباكة وتركيبات', url: 'https://www.thisoldhouse.com' }] }
      ] },
      { title: 'السلامة والعمل', note: 'الشغل في السباكة فيه كهرباء وغاز ومية — السلامة أولًا.', steps: [
        { title: 'السلامة والغاز', desc: 'قفل المية والكهرباء قبل الشغل، وعدة واقية، وتأكد من تهوية أي شغل غاز. لو فيه ريحة غاز: بلّغ وقفل المحبس ومتشغّلش مفاتيح.', time: 'أسبوع', links: [{ name: 'OSHA — السلامة والصحة المهنية', url: 'https://www.osha.gov' }] },
        { title: 'التسعير وعرض السعر', desc: 'اعرض بالمهمة مش بالساعة، وبفك وتوريد منفصلين. حدد في العرض: النطاق، المدة، والضمان — ده اللي بيمنع الخلافات.', time: 'أسبوع', links: [{ name: 'OSHA — السلامة والصحة المهنية', url: 'https://www.osha.gov' }] },
        { title: 'مشروع: تركيب كامل صغير', desc: 'ركّب حمام صغير (أو اعمل خطة تركيب كاملة على ورق): التغذية، الصرف، التهوية، والميول. راجعها مع سباك محترف قبل التنفيذ.', time: 'أسبوعين', links: [{ name: 'This Old House — سباكة وتركيبات', url: 'https://www.thisoldhouse.com' }] }
      ] }
      ],
      courses: [
        { name: 'This Old House — سباكة', provider: 'This Old House', url: 'https://www.thisoldhouse.com', price: 'مجاني', cert: false, note: 'شروحات وفيديوهات تركيب وإصلاح بالخطوات.' },
        { name: 'OSHA — السلامة والصحة المهنية', provider: 'OSHA', url: 'https://www.osha.gov', price: 'مجاني', cert: false, note: 'قواعد السلامة في العمل اليدوي والغاز والكهرباء.' },
      ],
      videos: [
        [0, 2, 'e8ZcDaTxg54', 'Plumbing Basics. A Quick Guide for Beginners', 'Universal Explora'],
        [1, 0, 'EUIKy7vmc40', 'How to Plumb a Bathroom | Drain Lines, Vents & Water Lines Step-by-Step', 'The Excellent Laborer'],
      ]
    },
    'carpenter': {
      level: 'من الصفر — للنجارة والموبيليا',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من أنواع الخشب والعدة والقياس، للوصلات والتجميع والتشطيب، لقطعة كاملة بكميات وسعر.',
      phases: [
      { title: 'الأساس', note: 'النجارة قياس ودقة قبل أي عدة.', steps: [
        { title: 'الخشب وأنواعه', desc: 'الخشب الطبيعي (زان، موسكي، عزيزي) والأبلكاش والـMDF: كل واحد له استخدام. الخشب بيتحرك مع الرطوبة، فالاتجاه والمسافة بين الألواح بيفرقوا.', time: 'أسبوعين', links: [{ name: 'FineWoodworking — نجارة', url: 'https://www.finewoodworking.com' }] },
        { title: 'العدة اليدوية والقياس', desc: 'المتر والزاوية والقلم والمنشار والصنفرة: الدقة في القياس والقص هي الفرق بين شغل محترم وشغل مقلوب. القاعدة: قيس مرتين واقطع مرة.', time: 'أسبوعين', links: [{ name: 'FineWoodworking — نجارة', url: 'https://www.finewoodworking.com' }] },
        { title: 'العدة الكهربائية والسلامة', desc: 'المنشار الدائري والراوتر والدريل: كل واحدة لها مخاطرها. نظارات وحماية سمع وقفازات مناسبة، ومتشيلش واقي الماكينة أبدًا.', time: 'أسبوعين', links: [{ name: 'OSHA — السلامة والصحة المهنية', url: 'https://www.osha.gov' }] }
      ] },
      { title: 'الشغل', note: 'الوصلات والتجميع هما اللي بيميزوا النجار.', steps: [
        { title: 'الوصلات (Joinery)', desc: 'من وصلة الزر (Dowel) واللسان والحز (Tongue and Groove) للتعشيق (Dovetail). الوصلة الصح بتقوي القطعة من غير مسامير ظاهرة.', time: 'شهر', links: [{ name: 'FineWoodworking — نجارة', url: 'https://www.finewoodworking.com' }] },
        { title: 'التجميع واللصق', desc: 'اللصق والمسامير والزيج: الضغط المتساوي والوقت الكافي هما سر التجميع القوي. أي زاوية مش مربعة هتظهر في آخر القطعة.', time: 'أسبوعين', links: [{ name: 'FineWoodworking — نجارة', url: 'https://www.finewoodworking.com' }] },
        { title: 'التشطيب والدهان', desc: 'الصنفرة على درجات (من الخشن للناعم)، ثم المعجون، ثم الدهان أو الورنيش. التشطيب هو اللي بيبان في الصورة النهائية.', time: 'أسبوعين', links: [{ name: 'FineWoodworking — نجارة', url: 'https://www.finewoodworking.com' }] }
      ] },
      { title: 'المشروع', note: 'القطعة الكاملة بتحسب كمية وسعر.', steps: [
        { title: 'القراءة من الرسم والكميات', desc: 'من الرسم تطلع قائمة القطع (Cut list) بالأبعاد والعدد، ومنها تحسب أمتار الخشب والتكلفة. ده اللي بيمنع الشراء الزيادة أو النقص.', time: 'أسبوع', links: [{ name: 'FineWoodworking — نجارة', url: 'https://www.finewoodworking.com' }] },
        { title: 'التسعير والتسليم', desc: 'السعر = خامات + وقت شغل + هالك + ربح. حدد مدة التسليم بواقعية، والتأخير بيكسر السمعة أكتر من السعر العالي.', time: 'أسبوع', links: [{ name: 'FineWoodworking — نجارة', url: 'https://www.finewoodworking.com' }] },
        { title: 'مشروع: قطعة بسيطة', desc: 'اعمل رف أو كرسي بسيط من رسم: قائمة قطع، قص، وصلة، تجميع، وتشطيب. القطعة اللي تخلصها أحسن من عشر كورسات.', time: 'أسبوعين', links: [{ name: 'FineWoodworking — نجارة', url: 'https://www.finewoodworking.com' }] }
      ] }
      ],
      courses: [
        { name: 'FineWoodworking — نجارة', provider: 'FineWoodworking', url: 'https://www.finewoodworking.com', price: 'مجاني جزئيًا', cert: false, note: 'شروحات ومشاريع وخطط نجارة بالخطوات.' },
        { name: 'OSHA — سلامة العدة', provider: 'OSHA', url: 'https://www.osha.gov', price: 'مجاني', cert: false, note: 'مخاطر المناشير والراوتر وحماية السمع والعين.' },
        { name: 'This Old House — ورشة', provider: 'This Old House', url: 'https://www.thisoldhouse.com', price: 'مجاني', cert: false, note: 'مشاريع تنفيذ وتركيب بالخطوات.' },
      ],
      videos: [
        [0, 1, 'zCNgrOR8FEU', "A Total Beginner's Guide to Woodworking", 'Steve Ramsey - Woodworking for Mere Mortals'],
        [2, 2, 'm3CqH4DjVlI', '15 woodworking basics you should know', 'DIY Montreal'],
      ]
    },
    'merchant': {
      level: 'من الصفر — لتجارة صغيرة',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'حساب التكلفة والربح والهامش، الفاتورة والمخزون، والتسعير والتعامل مع الموردين لحد خطة توسع.',
      phases: [
      { title: 'أساسيات الحساب', note: 'التجارة أرقام: اللي مش حاسبها بيكسب في حسابه ويخسر في جيبه.', steps: [
        { title: 'التكلفة والربح والهامش', desc: 'سعر البيع ناقص التكلفة = الربح. الهامش نسبة الربح لسعر البيع، والماركب نسبة الربح للتكلفة — خلطهم بيعمل خسارة مخفية. احسب المصاريف الثابتة (إيجار، كهرباء، نقل) قبل ما تحسب ربحك.', time: 'أسبوعين', links: [{ name: 'OpenStax: Principles of Accounting', url: 'https://openstax.org/details/books/principles-accounting' }] },
        { title: 'الفاتورة والضريبة', desc: 'الفاتورة لازم فيها: التاريخ، الأصناف والكميات، السعر، الإجمالي، وبيانات البائع. اعرف متطلبات الفاتورة الضريبية في مصر قبل ما تتعامل مع شركات.', time: 'أسبوع', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] },
        { title: 'المخزون والجرد', desc: 'الجرد الدوري بيكشف الفرق بين اللي اتشرى واللي اتباع — والفرق ده هو الهالك أو السرقة أو خطأ التسجيل. مخزون كبير بيحبس فلوسك في بضاعة راكدة.', time: 'أسبوعين', links: [{ name: 'OpenStax: Principles of Accounting', url: 'https://openstax.org/details/books/principles-accounting' }] }
      ] },
      { title: 'الإدارة', note: 'التعامل اليومي: تسعير وموردين ودفاتر.', steps: [
        { title: 'تسعير المنتج', desc: 'التسعير مش تكلفة + رقم. لازم يحسب: المنافسة، قيمة المنتج للعميل، والكميات. سعر أرخص من التكلفة بيجيب زباين وبيقتل الشغل.', time: 'أسبوع', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] },
        { title: 'التعامل مع الموردين', desc: 'اتفق على السعر والتوريد والدفع والأجل كتابةً. مورد واحد = خطر، وثلاثة عروض أسعار قبل أي شراء كبيرة هي عادة صحية.', time: 'أسبوع', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] },
        { title: 'السجل النقدي والدفاتر', desc: 'سجّل كل داخل وخارج في نفس اليوم. دفتر نقدي بسيط + دفتر مخزون بيكشفوا الحقيقة أكتر من أي إحساس.', time: 'أسبوعين', links: [{ name: 'OpenStax: Principles of Accounting', url: 'https://openstax.org/details/books/principles-accounting' }] }
      ] },
      { title: 'النمو', note: 'خطة صغيرة بتحمي من قرارات كبيرة غلط.', steps: [
        { title: 'دراسة السوق البسيطة', desc: 'اعرف مين عميلك وفين بيتجمع وإيه اللي بيشتريه من مين. ٢٠ محادثة مع عميل حقيقي أنفع من أي دراسة نظرية.', time: 'أسبوعين', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] },
        { title: 'خطة توسع', desc: 'التوسع قرار مالي: رأس مال إضافي، مكان، ومخزون. اكتب السيناريو المتحفظ والمتفائل، وابدأ بالأصغر.', time: 'أسبوعين', links: [{ name: 'OpenStax: Principles of Management', url: 'https://openstax.org/details/books/principles-management' }] },
        { title: 'مشروع: دفتر ومخزون', desc: 'اعمل شيت واحد فيه: أصناف، تكلفة، سعر بيع، كمية، وربح لكل صنف. ده أول أداة إدارة حقيقية لأي تجارة.', time: 'أسبوعين', links: [{ name: 'OpenStax: Principles of Accounting', url: 'https://openstax.org/details/books/principles-accounting' }] }
      ] }
      ],
      courses: [
        { name: 'OpenStax: Principles of Accounting', provider: 'OpenStax', url: 'https://openstax.org/details/books/principles-accounting', price: 'مجاني', cert: false, note: 'محاسبة من الصفر: قيود ودفاتر وقوائم مالية.' },
        { name: 'SBA — إدارة الأعمال الصغيرة', provider: 'SBA', url: 'https://www.sba.gov', price: 'مجاني', cert: false, note: 'أدلة مجانية في التخطيط والتسعير والتسجيل والسوق.' },
        { name: 'OpenStax: Principles of Management', provider: 'OpenStax', url: 'https://openstax.org/details/books/principles-management', price: 'مجاني', cert: false, note: 'إدارة وتنظيم وخطط نمو.' },
      ],
      videos: [
        [0, 0, 'yYX4bvQSqbo', 'ACCOUNTING BASICS: a Guide to (Almost) Everything', 'Accounting Stuff'],
        [1, 2, '51VdwWjYOa0', 'Bookkeeping Basics for Small Business Owners', 'Office for Research and Innovation at SBU'],
      ]
    },
  };

  Object.keys(EXTRA_FIELDS2).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    const d = EXTRA_FIELDS2[id];
    f.soon = false;
    if (d.level) f.level = d.level;
    if (d.duration) f.duration = d.duration;
    if (d.tagline) f.tagline = d.tagline;
    f.phases = (d.phases || []).map(function (ph, pi) {
      return { title: ph.title, note: ph.note, steps: ph.steps.map(function (st, si) {
        return { title: st.title, desc: st.desc, time: st.time, links: st.links,
          id: id + ':' + pi + ':' + si, fieldId: id, phaseTitle: ph.title, phaseIndex: pi, order: pi * 100 + si };
      }) };
    });
    if (d.courses && d.courses.length) f.courses = (f.courses || []).concat(d.courses);
    (d.videos || []).forEach(function (v) {
      const ph = f.phases[v[0]]; if (!ph) return;
      const st = ph.steps[v[1]]; if (!st) return;
      st.video = { id: v[2], title: v[3], channel: v[4] };
    });
  });
  /* --- مسارات الدفعة ٣: الرسم والموشن وتعديل الصور والبزنس --- */
  const EXTRA_FIELDS3 = {
    'drawing': {
      level: 'من الصفر — رسم بالورقة والقلم',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من التحكم في القلم والمنظور والظل، للتشريح والوجه، للرسم الرقمي وبورتفوليو.',
      phases: [
      { title: 'الأساس', note: 'الرسم مهارة بتتبني بالتمرين مش بالموهبة.', steps: [
        { title: 'الخط والتحكم في القلم', desc: 'الخط المستقيم والدائرة والبيضاوي من غير مسطرة: تمرين يومي ١٥ دقيقة بيفرق أكتر من أي كورس. استخدم الكتف مش الرسغ، والخط الواحد الطويل أنضف من القصير المتكرر.', time: 'شهر', links: [{ name: 'Drawabox — أساسيات الرسم', url: 'https://drawabox.com' }] },
        { title: 'المنظور والأشكال', desc: 'المكعب والأسطوانة والكرة هي كل حاجة حواليك. المنظور بنقطة ونقطتين بيخلي الرسم له عمق، والأشكال البسيطة هي اللي بتتبني عليها كل الأشكال.', time: 'شهر', links: [{ name: 'Drawabox — أساسيات الرسم', url: 'https://drawabox.com' }] },
        { title: 'القيم والضوء والظل', desc: 'الرسم مش خطوط بس: قيمة (فاتح/غامق) وحدود ظل. افهم منين جاي الضوء وشكله، وهتلاقي الرسم بقى له حجم.', time: 'شهر', links: [{ name: 'Proko — رسم وتشريح', url: 'https://www.proko.com' }] }
      ] },
      { title: 'الشكل البشري', note: 'أصعب حاجة وأكتر حاجة بتتطلب.', steps: [
        { title: 'التشريح والجسم', desc: 'النسب والهيكل العظمي والعضلات الأساسية: مش حفظ أسماء، لكن فهم ليه الجسم بيتحرك كده. ابدأ بالهيكل البسيط (Mannequin) قبل التفاصيل.', time: 'شهرين', links: [{ name: 'Proko — رسم وتشريح', url: 'https://www.proko.com' }] },
        { title: 'الوجه والملامح', desc: 'مكان العين والأنف والفم ومسافاتهم هي اللي بتخلي الوجه يشبه صاحبه. ارسم من صور حقيقية مش من خيالك في الأول.', time: 'شهر', links: [{ name: 'Proko — رسم وتشريح', url: 'https://www.proko.com' }] },
        { title: 'الحركة والوضعيات', desc: 'الخط الحركة (Gesture) في ٣٠ ثانية: امسك الحركة والإحساس قبل التفاصيل. الرسم من الحياة (شخص قاعد قدامك) أسرع طريق للتحسن.', time: 'شهر', links: [{ name: 'Proko — رسم وتشريح', url: 'https://www.proko.com' }] }
      ] },
      { title: 'الشغل', note: 'من الورقة للشاشة وللبورتفوليو.', steps: [
        { title: 'الرسم الرقمي', desc: 'الطبقات والفرش والضغط على القلم. الرسم الرقمي مش أسهل من الورق، لكنه بيسمح بالتراجع والتعديل، فجرّب نفس التمارين على التابلت.', time: 'شهر', links: [{ name: 'Clip Studio TIPS — رسم رقمي ومانجا', url: 'https://www.clipstudio.net/en/tips/' }] },
        { title: 'الممارسة اليومية والبورتفوليو', desc: '١٠-٢٠ دقيقة كل يوم أحسن من ٤ ساعات كل أسبوع. البورتفوليو ١٢-١٥ شغلة قوية أفضل من ٥٠ شغلة متوسطة.', time: 'شهر', links: [{ name: 'Drawabox — أساسيات الرسم', url: 'https://drawabox.com' }] },
        { title: 'مشروع: سلسلة ٢٠ رسمة', desc: '٢٠ رسمة في ٢٠ يوم، كل واحدة بتمرين محدد (خط، شكل، وجه، إيد، وضعية). في الآخر راجعهم جنب بعض وشوف الفرق بنفسك.', time: 'شهر', links: [{ name: 'Drawabox — أساسيات الرسم', url: 'https://drawabox.com' }] }
      ] }
      ],
      courses: [
        { name: 'Drawabox — أساسيات الرسم', provider: 'Drawabox', url: 'https://drawabox.com', price: 'مجاني', cert: false, note: 'كورس تمارين متدرج من الصفر، بتمارين عملية وتصحيح.' },
        { name: 'Proko — رسم وتشريح', provider: 'Proko', url: 'https://www.proko.com', price: 'مجاني جزئيًا', cert: false, note: 'تشريح ووجه وحركة بفيديوهات تفصيلية.' },
        { name: 'Clip Studio TIPS — رسم رقمي', provider: 'Clip Studio', url: 'https://www.clipstudio.net/en/tips/', price: 'مجاني', cert: false, note: 'دروس رسم رقمي ومانجا مجانية.' },
      ],
      videos: [
        [0, 0, 'OezMavBqWXc', "Beginner's Drawing (1) - Discover Outlines, Edges and Shading - The Fundamentals of Drawing", 'Paul Priestley Art'],
        [2, 1, '4D35DoS9BiE', 'Basic Drawing Lessons for Beginners: Complete Series of 23 Exercises', 'The Portrait Guru'],
      ]
    },
    'motion': {
      level: 'من الصفر — موشن جرافيك',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من مبادئ الحركة والتوقيت، لـAfter Effects والأشكال والتايبوجرافي، للوجو متحرك جاهز للنشر.',
      phases: [
      { title: 'الأساس', note: 'الحركة اللي بتبان غلط بتبان غلط قبل أي مؤثر.', steps: [
        { title: 'مبادئ الأنيميشن', desc: 'التسارع والتباطؤ والتوقع والثقل: الـ١٢ مبدأ اللي بيخلوا الحركة طبيعية. الحركة الخطية (Linear) هي سبب الإحساس إن الشغل «رخيص».', time: 'أسبوعين', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] },
        { title: 'التوقيت والمنحنى (Easing)', desc: 'السرعة والتوقيت هما الفرق بين حركة خفيفة وحركة تقيلة. منحنيات الـEasing هي أهم أداة في After Effects.', time: 'أسبوعين', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] },
        { title: 'الستوري بورد', desc: 'ارسم الحركة على ورق قبل ما تفتح البرنامج: مشهد، حركة، خروج. الفيديو اللي مش متخطط بيستهلك وقت أضعاف في التعديل.', time: 'أسبوع', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] }
      ] },
      { title: 'After Effects', note: 'البرنامج وأدواته.', steps: [
        { title: 'الواجهة والكومبوزيشن', desc: 'كومبوزيشن، فريم ريت، ومقاس النشر (1080×1920 للريلز، 1920×1080 لليوتيوب). ابدأ صح في المقاس الصح.', time: 'أسبوع', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] },
        { title: 'الأشكال والطبقات والكاميرا', desc: 'Shape Layers والـKeyframes والكاميرا والـNull Object. الأب والابن (Parenting) بيوفروا ساعات شغل.', time: 'شهر', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] },
        { title: 'التايبوجرافي المتحرك', desc: 'النص المتحرك هو ٨٠٪ من شغل الموشن في السوشيال: إدخال، تأكيد، خروج. جرّب ٥ ستايلات على نفس الجملة.', time: 'أسبوعين', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] }
      ] },
      { title: 'الشغل', note: 'الصوت والتصدير والمشروع.', steps: [
        { title: 'الصوت والمزامنة', desc: 'الحركة بتتزامن مع البيت (Beat) والضربة. اعمل مشهد على تراك وحدد النقط قبل ما تحرك.', time: 'أسبوع', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] },
        { title: 'التصدير للإنستا واليوتيوب', desc: 'Media Encoder أو التصدير المباشر: H.264 للويب، ومراعاة الـSafe Area في الريلز.', time: 'أسبوع', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] },
        { title: 'مشروع: لوجو متحرك ١٠ ثواني', desc: 'حرّك اسم/لوجو في ١٠ ثواني: إدخال، تأكيد، خروج، مع صوت. ده أول شغلة تحطها في البورتفوليو.', time: 'أسبوعين', links: [{ name: 'Adobe Learn: After Effects', url: 'https://helpx.adobe.com/after-effects/tutorials.html' }] }
      ] }
      ],
      courses: [
        { name: 'Adobe Learn: After Effects', provider: 'Adobe', url: 'https://helpx.adobe.com/after-effects/tutorials.html', price: 'مجاني', cert: false, note: 'دروس رسمية مجانية من Adobe بالخطوات.' },
      ],
      videos: [
        [0, 2, '5tQ0hf2SCeo', 'Motion Graphics for BEGINNERS (After Effects Tutorial)', 'After Effects Basics'],
        [1, 1, 'jFbRZZmMW7c', "I'll Teach You After Effects in 60 Minutes...", 'Ben Marriott'],
        [1, 2, 'F3h2pbZkMT4', 'After Effects Tutorial - Basic Typography & Motion Graphics', 'thevfxbro'],
      ]
    },
    'photoedit': {
      level: 'من الصفر — تعديل الصور',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من التعريض واللون، للطبقات والأقنعة والتنقيح، لخمس صور قبل/بعد جاهزة.',
      phases: [
      { title: 'الأساس', note: 'الصورة بتبدأ صح في الكاميرا وتخلص في البرنامج.', steps: [
        { title: 'التعريض والتباين', desc: 'Histogram هو أصدق مقياس للتعريض: اقرأه قبل ما تحرك أي سلايدر. الـShadows والـHighlights بيرجعوا تفاصيل الضايعة.', time: 'أسبوعين', links: [{ name: 'Adobe Learn: Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] },
        { title: 'الألوان والتوازن', desc: 'White Balance ودرجة التشبع: لون الجلد لازم يبقى طبيعي، وده أهم من أي فلتر. جرّب تعدل صورة واحدة على ٣ درجات دفء مختلفة.', time: 'أسبوعين', links: [{ name: 'Adobe Learn: Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] },
        { title: 'القص والتصحيح', desc: 'قواعد التكوين (الثلث) والتصحيح بالمنظور (Lens Correction). الصورة المقصوصة صح بتحتاج تعديل أقل.', time: 'أسبوع', links: [{ name: 'Adobe Learn: Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] }
      ] },
      { title: 'الشغل', note: 'الطبقات والأقنعة والتنقيح.', steps: [
        { title: 'الطبقات والأقنعة', desc: 'Layers وLayer Masks وAdjustment Layers: كل تعديل في طبقة منفصلة عشان ترجع فيه. الأقنعة هي اللي تخليك تعدل جزء من الصورة بس.', time: 'شهر', links: [{ name: 'Adobe Learn: Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] },
        { title: 'التنقيح والبورتريه', desc: 'تنقيح البشرة والملامح بشكل طبيعي: قليل ومتدرج أفضل من «ممسوح». حافظ على تفاصيل الجلد.', time: 'أسبوعين', links: [{ name: 'Adobe Learn: Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] },
        { title: 'إزالة العناصر', desc: 'Healing Brush وClone Stamp وContent-Aware Fill: شيل عنصر مش مرغوب فيه من غير أثر.', time: 'أسبوعين', links: [{ name: 'Adobe Learn: Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] }
      ] },
      { title: 'المشروع', note: 'من الصورة للطباعة والسوشيال.', steps: [
        { title: 'GIMP كبديل مجاني', desc: 'نفس المفاهيم (طبقات، أقنعة، منحنيات) في برنامج مجاني بالكامل لو مش معاك اشتراك Adobe.', time: 'أسبوعين', links: [{ name: 'GIMP — بديل مجاني', url: 'https://www.gimp.org' }] },
        { title: 'التصدير للطباعة والسوشيال', desc: 'sRGB للويب، ودقة الطباعة 300dpi. الحجم والمقاس بيفرقوا حسب المكان اللي هتنشر فيه.', time: 'أسبوع', links: [{ name: 'Adobe Learn: Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] },
        { title: 'مشروع: ٥ صور قبل/بعد', desc: '٥ صور من موبايلك، عدّلهم، واحفظ قبل/بعد لكل واحدة. ده بورتفوليو تعديل بسيط ومقنع.', time: 'أسبوعين', links: [{ name: 'Adobe Learn: Photoshop', url: 'https://helpx.adobe.com/photoshop/tutorials.html' }] }
      ] }
      ],
      courses: [
        { name: 'Adobe Learn: Photoshop', provider: 'Adobe', url: 'https://helpx.adobe.com/photoshop/tutorials.html', price: 'مجاني', cert: false, note: 'دروس رسمية مجانية في التعديل والتنقيح.' },
        { name: 'GIMP — بديل مجاني', provider: 'GIMP', url: 'https://www.gimp.org', price: 'مجاني', cert: false, note: 'برنامج تعديل صور مفتوح المصدر بدون اشتراك.' },
      ],
      videos: [
        [0, 0, '61mkx_OV61s', 'Photoshop Tutorial for Beginners 2022 | Everything You NEED to KNOW!', 'Vince Opra'],
        [1, 1, 's-aqmNkjk_Q', 'Learn Photoshop In 40 Minutes | Photoshop Tutorial For Complete Beginners ✅', 'Brendan Williams'],
      ]
    },
    'business': {
      level: 'من الصفر — إدارة أعمال',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من نموذج العمل ودراسة السوق، لخطة عمل وتسويق وأرقام، لخطة من صفحة واحدة.',
      phases: [
      { title: 'الأساس', note: 'قبل الفلوس: تفهم بتشتغل في إيه ولمين.', steps: [
        { title: 'نموذج العمل', desc: 'بتاخد فلوس منين؟ (بيع منتج، خدمة، اشتراك، عمولة). اكتبها في جملة واحدة — لو مش قادر، الفكرة مش واضحة.', time: 'أسبوعين', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] },
        { title: 'دراسة السوق والعميل', desc: 'مين عميلك بالتحديد وفين بيدور على حل مشكلته؟ ٢٠ محادثة حقيقية أنفع من أي دراسة نظرية، والمنافس بيتعلم منه مش بيتخاف منه.', time: 'شهر', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] },
        { title: 'الأرقام: تكلفة وإيراد', desc: 'التكلفة الثابتة والمتغيرة، ونقطة التعادل (Break-even). اعرف كام لازم تبيع شهريًا عشان تغطي مصاريفك.', time: 'شهر', links: [{ name: 'OpenStax: Principles of Accounting', url: 'https://openstax.org/details/books/principles-accounting' }] }
      ] },
      { title: 'الخطة', note: 'الخطة مكتوبة بتخلي الفكرة قابلة للتنفيذ.', steps: [
        { title: 'خطة العمل', desc: 'الملخص، العميل، المنتج، السوق، التسويق، الفريق، والأرقام المالية. ابدأ بصفحة واحدة وطوّلها بعدين.', time: 'شهر', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] },
        { title: 'التسويق والمبيعات', desc: 'قنوات الوصول للعميل، الرسالة، والسعر. جرّب قناة واحدة صح قبل ما تجرب خمسة.', time: 'شهر', links: [{ name: 'OpenStax: Principles of Management', url: 'https://openstax.org/details/books/principles-management' }] },
        { title: 'التمويل والتسعير', desc: 'مصادر التمويل (مدخرات، قرض، مستثمر) وتكلفة كل واحد. التسعير لازم يغطي التكلفة والربح، مش يطارد أرخص منافس.', time: 'شهر', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] }
      ] },
      { title: 'التنفيذ', note: 'الإدارة والقياس.', steps: [
        { title: 'الفريق والإدارة', desc: 'مين بيعمل إيه، ومين بياخد القرار. الأدوار المكتوبة بتمنع الشغل المكرر والنزاع.', time: 'شهر', links: [{ name: 'OpenStax: Principles of Management', url: 'https://openstax.org/details/books/principles-management' }] },
        { title: 'القياس والمتابعة', desc: '٣-٥ أرقام بس تتابعهم شهريًا: إيراد، تكلفة، عملاء جدد، وتسرب. اللي مش بيتقاس مش بيتحسن.', time: 'شهر', links: [{ name: 'OpenStax: Principles of Accounting', url: 'https://openstax.org/details/books/principles-accounting' }] },
        { title: 'مشروع: خطة عمل من صفحة واحدة', desc: 'صفحة واحدة: العميل، المشكلة، الحل، السعر، القناة، التكلفة، وهدف ٦ شهور. اعرضها على شخص واحد صريح.', time: 'أسبوعين', links: [{ name: 'SBA — إدارة الأعمال الصغيرة', url: 'https://www.sba.gov' }] }
      ] }
      ],
      courses: [
        { name: 'SBA — إدارة الأعمال الصغيرة', provider: 'SBA', url: 'https://www.sba.gov', price: 'مجاني', cert: false, note: 'أدلة مجانية في التخطيط والتسويق والتمويل.' },
        { name: 'OpenStax: Principles of Management', provider: 'OpenStax', url: 'https://openstax.org/details/books/principles-management', price: 'مجاني', cert: false, note: 'إدارة وتنظيم وقيادة.' },
        { name: 'OpenStax: Principles of Accounting', provider: 'OpenStax', url: 'https://openstax.org/details/books/principles-accounting', price: 'مجاني', cert: false, note: 'محاسبة وأرقام مالية من الصفر.' },
      ],
      videos: [
        [1, 0, 'ZEMbKzy7FD8', 'How to Write a Business Plan - Entrepreneurship 101', 'Gillian Perkins'],
        [1, 2, 'zlrb_X6fYZ0', 'Business Plan Writing 101: Wharton Entrepreneurship Series', 'Wharton School'],
      ]
    },
  };

  Object.keys(EXTRA_FIELDS3).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    const d = EXTRA_FIELDS3[id];
    f.soon = false;
    if (d.level) f.level = d.level;
    if (d.duration) f.duration = d.duration;
    if (d.tagline) f.tagline = d.tagline;
    f.phases = (d.phases || []).map(function (ph, pi) {
      return { title: ph.title, note: ph.note, steps: ph.steps.map(function (st, si) {
        return { title: st.title, desc: st.desc, time: st.time, links: st.links,
          id: id + ':' + pi + ':' + si, fieldId: id, phaseTitle: ph.title, phaseIndex: pi, order: pi * 100 + si };
      }) };
    });
    if (d.courses && d.courses.length) f.courses = (f.courses || []).concat(d.courses);
    (d.videos || []).forEach(function (v) {
      const ph = f.phases[v[0]]; if (!ph) return;
      const st = ph.steps[v[1]]; if (!st) return;
      st.video = { id: v[2], title: v[3], channel: v[4] };
    });
  });
  /* --- مسارات الدفعة ٤: الألعاب والأنمي والثري دي والموسيقى والموظف --- */
  const EXTRA_FIELDS4 = {
    'games': {
      level: 'من الصفر — تصميم وتطوير ألعاب',
      duration: '٥ مراحل · ١٥ خطوة',
      tagline: 'من مبادئ تصميم اللعبة وحلقة اللعب، لـUnity وGodot وUnreal وأول لعبة شغالة، للنشر.',
      phases: [
      { title: 'الأساس', note: 'اللعبة تصميم قبل كود.', steps: [
        { title: 'مبادئ تصميم اللعبة', desc: 'اللعبة هدف + قواعد + تحدي + مكافأة. اللعبة الحلوة بتعلم اللاعب قواعدها من غير ما تشرحله، وكل مستوى بيضيف فكرة مش بس صعوبة.', time: 'أسبوعين', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] },
        { title: 'حلقة اللعب والتوازن', desc: 'حلقة اللعب (Game Loop) هي اللي اللاعب بيكررها: تصرف ← نتيجة ← مكافأة. التوازن (صعوبة متدرجة، اقتصاد اللعبة) هو اللي بيخليها ممتعة مش محبطة.', time: 'أسبوعين', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] },
        { title: 'الستوري وتصميم المراحل', desc: 'المرحلة بتعلّم مهارة جديدة وتستخدم اللي اتعلم قبلها. ابدأ بمرحلة واحدة صغيرة كاملة قبل ما تتخيل عالم مفتوح.', time: 'أسبوعين', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] }
      ] },
      { title: 'المحرك', note: 'Unity من الصفر لأول لعبة شغالة.', steps: [
        { title: 'Unity من الصفر', desc: 'الواجهة، Scene، GameObject، وComponent. فهم إن كل حاجة في يونتي كومبوننتات بيخلي الباقي سهل.', time: 'شهر', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] },
        { title: 'أول لعبة', desc: 'اتبع لعبة بسيطة كاملة (زي الثعبان أو منصة بسيطة) لحد ما تلعبها بنفسك. اللعبة اللي بتخلصها أهم من الكورس اللي بتخلصه.', time: 'شهر', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] },
        { title: 'C# أساسيات', desc: 'المتغيرات والشروط والحلقات والدوال والأحداث. مش محتاج تكون مبرمج محترف، محتاج تفهم الكود اللي بتكتبه.', time: 'شهر', links: [{ name: 'Microsoft Learn — مجاني', url: 'https://learn.microsoft.com' }] }
      ] },
      { title: 'Godot', note: 'محرك مجاني ومفتوح المصدر — 2D و3D.', steps: [
        { title: 'Godot من الصفر', desc: 'الواجهة، الـScene، والـNode: كل حاجة في Godot شجرة نودز، والمشهد نفسه نود. المحرك مجاني بالكامل من غير رسوم ولا اشتراك.', time: 'شهر', links: [{ name: 'Godot Docs — مقدمة رسمية', url: 'https://docs.godotengine.org/en/stable/getting_started/introduction/index.html' }] },
        { title: 'أول لعبة 2D في Godot', desc: 'اتبع الدرس الرسمي خطوة بخطوة لحد لعبة 2D شغالة: لاعب، تصادم، ونقاط. Godot أسرع بداية لو الهدف لعبة 2D.', time: 'شهر', links: [{ name: 'Godot Docs — Your first 2D game', url: 'https://docs.godotengine.org/en/stable/getting_started/first_2d_game/index.html' }] },
        { title: 'GDScript والتصدير', desc: 'GDScript لغة المحرك الرسمية: المتغيرات، الإشارات (Signals)، والنودز. بعدها تصدير اللعبة (Export) لويندوز أو الويب أو أندرويد.', time: 'شهر', links: [{ name: 'Godot Docs — GDScript', url: 'https://docs.godotengine.org/en/stable/tutorials/scripting/gdscript/index.html' }] }
      ] },
      { title: 'Unreal Engine', note: 'محرك Epic — جرافيكس عالي وBlueprints من غير كود.', steps: [
        { title: 'Unreal من الصفر', desc: 'الواجهة، الـLevel، والـActor. Unreal محرك بيطلب جهاز قوي، ومكسبه الجرافيكس الجاهز والإضاءة.', time: 'شهر', links: [{ name: 'Epic — توثيق Unreal الرسمي', url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine' }] },
        { title: 'Blueprints من غير كود', desc: 'Blueprints نظام برمجة بصري بالعقد والوصلات: تبني منطق اللعبة من غير كود، ومدخل كويس للفهم قبل C++.', time: 'شهر', links: [{ name: 'Epic — Blueprints', url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/blueprints-visual-scripting-in-unreal-engine' }] },
        { title: 'أول لعبة 3D والنشر', desc: 'مشروع Third Person الجاهز، تعديل المستوى، وبعدها تعبئة اللعبة (Packaging) لملف تشغيل. ابدأ بمستوى واحد صغير.', time: 'شهر', links: [{ name: 'Epic — Packaging', url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-unreal-engine-projects' }] }
      ] },
      { title: 'النشر', note: 'الاختبار والنشر.', steps: [
        { title: 'اختبار اللعبة', desc: 'اختبرها على ناس مش لاعبين. راقب فين بيتوهوا وفين بيزهقوا، ومتشرحش لهم — ده أهم اختبار في التصميم.', time: 'أسبوعين', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] },
        { title: 'النشر على itch.io وجوجل بلاي', desc: 'بناء اللعبة (Build) وحجمها وأذونات الأندرويد. itch.io أسهل مكان لأول نشر، وبيجيب أول فيدباك حقيقي.', time: 'أسبوعين', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] },
        { title: 'مشروع: لعبة صغيرة كاملة', desc: 'لعبة بمستوى واحد أو مستويين: قواعد، فوز/خسارة، شاشة بداية، وصوت. المنشورة أفضل من المثالية.', time: 'شهر', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] }
      ] }
      ],
      courses: [
        { name: 'Unity Learn — تعلّم يونتي', provider: 'Unity', url: 'https://unity.com/learn', price: 'مجاني', cert: false, note: 'مسارات رسمية مجانية من Unity.' },
        { name: 'Microsoft Learn — C#', provider: 'Microsoft', url: 'https://learn.microsoft.com', price: 'مجاني', cert: false, note: 'أساسيات C# مجانًا من مايكروسوفت.' },
        { name: 'Blender — مجاني', provider: 'Blender', url: 'https://www.blender.org', price: 'مجاني', cert: false, note: 'مودلينج مجاني لأصول اللعبة.' },
        { name: 'Godot Docs — ابدأ مع Godot', provider: 'Godot', url: 'https://docs.godotengine.org/en/stable/getting_started/step_by_step/index.html', price: 'مجاني', cert: false, note: 'دليل رسمي مجاني: من الصفر لأول لعبة.' },
        { name: 'Epic — توثيق Unreal الرسمي', provider: 'Epic Games', url: 'https://dev.epicgames.com/documentation/en-us/unreal-engine', price: 'مجاني', cert: false, note: 'توثيق رسمي مجاني للمحرك بالكامل.' },
      ],
      videos: [
        [1, 0, 'XtQMytORBmM', 'The Unity Tutorial For Complete Beginners', "Game Maker's Toolkit"],
        [1, 1, 'TKPtXUoek5Q', 'Make Your First Game in Unity: Full Snake Tutorial', 'Coding Mojo'],
        [2, 0, 'GwCiGixlqiU', 'Your First 2D Game From Zero in Godot 4', 'GDQuest'],
        [3, 0, 'k-zMkzmduqI', 'Unreal Engine 5 Beginner Tutorial - UE5 Starter Course', 'Unreal Sensei'],
        [3, 1, 'e_SPuvO_l1w', 'How to Make Your First Game in Unreal Engine 5 in 2026 - Full Beginner Course', 'Gorka Games'],
      ]
    },
    'anime': {
      level: 'من الصفر — رسم أنمي ومانجا',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من أسلوب المانجا والوجه والعيون، للرسم الرقمي والتظليل، لصفحة مانجا كاملة.',
      phases: [
      { title: 'الأساس', note: 'أسلوب المانجا قواعده واضحة، مش موهبة.', steps: [
        { title: 'أسلوب المانجا والخطوط', desc: 'المانجا أسلوب مبني على تبسيط الواقع: خطوط نظيفة، تفاصيل أقل، وتعبير أقوى. ابدأ بنسخ صفحات تعجبك — النسخ تمرين مش سرقة.', time: 'أسبوعين', links: [{ name: 'Clip Studio TIPS — مانجا ورسم رقمي', url: 'https://www.clipstudio.net/en/tips/' }] },
        { title: 'الوجه والعيون', desc: 'العيون هي ٦٠٪ من شخصية المانجا: حجمها وشكل الرمش وموضعها. الوجه بيتقسم لثلثات، والمسافات هي اللي بتخلي الشكل صح.', time: 'شهر', links: [{ name: 'Clip Studio TIPS — مانجا ورسم رقمي', url: 'https://www.clipstudio.net/en/tips/' }] },
        { title: 'الجسم والوضعيات', desc: 'النسب في المانجا (٦-٨ رؤوس) والوضعيات الديناميكية. ابدأ بالهيكل البسيط قبل الملامح والملابس.', time: 'شهر', links: [{ name: 'Drawabox — أساسيات الرسم', url: 'https://drawabox.com' }] }
      ] },
      { title: 'الرسم', note: 'رقمي بالأساس.', steps: [
        { title: 'الرسم الرقمي', desc: 'الطبقات والفرش والخط النظيف. في المانجا الخط (Lineart) هو الأساس، فالتمرين على الخط النظيف أهم من التلوين.', time: 'شهر', links: [{ name: 'Clip Studio TIPS — مانجا ورسم رقمي', url: 'https://www.clipstudio.net/en/tips/' }] },
        { title: 'التظليل والتون', desc: 'التظليل بالخطوط (Hatching) والتون (Screen Tone). ظل واحد بسيط صح أنضف من عشر طبقات ظل.', time: 'شهر', links: [{ name: 'Clip Studio TIPS — مانجا ورسم رقمي', url: 'https://www.clipstudio.net/en/tips/' }] },
        { title: 'الخلفيات والمنظور', desc: 'المنظور البسيط للخلفيات والسرعة (Speed Lines) للمشاهد الحركية. خلفية بسيطة بتخلي الشخصية تبان أحسن.', time: 'شهر', links: [{ name: 'Proko — رسم وتشريح', url: 'https://www.proko.com' }] }
      ] },
      { title: 'الشغل', note: 'الصفحة والبورتفوليو.', steps: [
        { title: 'الصفحات والبانلز', desc: 'قراءة الصفحة من اليمين للشمال، ترتيب البانلز، والإيقاع بين المشاهد. البانل الكبير = لحظة مهمة.', time: 'شهر', links: [{ name: 'Clip Studio TIPS — مانجا ورسم رقمي', url: 'https://www.clipstudio.net/en/tips/' }] },
        { title: 'البورتفوليو', desc: '٣-٥ صفحات مانجا كاملة أقوى من ٥٠ رسمة مفردة. اعرض الشخصيات، التعبيرات، ومشهد حركة.', time: 'شهر', links: [{ name: 'Clip Studio TIPS — مانجا ورسم رقمي', url: 'https://www.clipstudio.net/en/tips/' }] },
        { title: 'مشروع: صفحة مانجا قصيرة', desc: '٤-٦ بانلز بمشهد واحد: بداية، حدث، رد فعل، نهاية. الصفحة الكاملة هي اللي بتفرق.', time: 'شهر', links: [{ name: 'Clip Studio TIPS — مانجا ورسم رقمي', url: 'https://www.clipstudio.net/en/tips/' }] }
      ] }
      ],
      courses: [
        { name: 'Clip Studio TIPS — مانجا', provider: 'Clip Studio', url: 'https://www.clipstudio.net/en/tips/', price: 'مجاني', cert: false, note: 'دروس مانجا ورسم رقمي مجانية.' },
        { name: 'Drawabox — أساسيات', provider: 'Drawabox', url: 'https://drawabox.com', price: 'مجاني', cert: false, note: 'تمارين أساس الرسم والتحكم في الخط.' },
        { name: 'Proko — تشريح', provider: 'Proko', url: 'https://www.proko.com', price: 'مجاني جزئيًا', cert: false, note: 'تشريح ووجه وحركة.' },
      ],
      videos: [
        [0, 0, 'SCYvFfEvqi0', 'Learn to Draw Manga in 15 Minutes Flat | with Misako Rocks!', 'Popverse'],
        [1, 0, '4NABndKnAzo', 'How to Draw a Manga girl [ Step-by-step Tutorial ]', 'Sophie chan'],
      ]
    },
    'art3d': {
      level: 'من الصفر — ثري دي',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من واجهة Blender والمودلينج، للإضاءة والخامات والرندر، لمشهد كامل.',
      phases: [
      { title: 'الأساس', note: 'Blender مجاني بالكامل ويقوم بالشغل.', steps: [
        { title: 'واجهة Blender والتحكم', desc: 'الفيوبورت، تحريك الكاميرا، وأوضاع التعديل (Object/Edit). أول ساعة في Blender بتوفر أسابيع بعدين.', time: 'أسبوعين', links: [{ name: 'Blender — برنامج مجاني', url: 'https://www.blender.org' }] },
        { title: 'المودلينج', desc: 'من المكعب لكل حاجة: Extrude وBevel وLoop Cut. المودلينج النضيف (كوادريس Quad) أسهل في التعديل والتظليل.', time: 'شهر', links: [{ name: 'Blender — برنامج مجاني', url: 'https://www.blender.org' }] },
        { title: 'الإضاءة والخامات', desc: 'إضاءة ثلاثية (Key/Fill/Rim) وخامات PBR (لون، خشونة، معدن). الإضاءة هي اللي بتخلي المودل النضيف يبان احترافي.', time: 'شهر', links: [{ name: 'Blender — برنامج مجاني', url: 'https://www.blender.org' }] }
      ] },
      { title: 'الشغل', note: 'الأنيميشن والرندر.', steps: [
        { title: 'الأنيميشن البسيط', desc: 'Keyframes والـGraph Editor. حركة الكاميرا الدائرية على مجسم ثابت بتعمل مشهد كامل.', time: 'شهر', links: [{ name: 'Blender — برنامج مجاني', url: 'https://www.blender.org' }] },
        { title: 'الرندر', desc: 'Cycles وEevee: الفرق في الجودة والوقت. ابدأ بـEevee للسرعة، وCycles للمشهد النهائي.', time: 'أسبوعين', links: [{ name: 'Blender — برنامج مجاني', url: 'https://www.blender.org' }] },
        { title: 'Sculpting', desc: 'النحت الرقمي للتفاصيل العضوية (شخصية، حيوان). محتاج مودل أساسي الأول، والنحت بعدين.', time: 'شهر', links: [{ name: 'Blender — برنامج مجاني', url: 'https://www.blender.org' }] }
      ] },
      { title: 'المشروع', note: 'من المجسم للمشهد.', steps: [
        { title: 'مشروع دونات', desc: 'المشروع الشهير للمبتدئين في Blender: مودل، خامة، إضاءة، ورندر — في مشهد واحد صغير.', time: 'أسبوعين', links: [{ name: 'Blender — برنامج مجاني', url: 'https://www.blender.org' }] },
        { title: 'الـPipeline مع محرك ألعاب', desc: 'تصدير FBX/GLTF واستيراده في Unity مع الخامات. ده اللي بيوصلك لشغل الألعاب.', time: 'أسبوعين', links: [{ name: 'Unity Learn — تعلّم يونتي', url: 'https://unity.com/learn' }] },
        { title: 'مشروع: مشهد كامل', desc: 'مشهد من ٣-٥ مجسمات بإضاءة وخامات ورندر نهائي. ده أول شغلة تحطها في بورتفوليو ثري دي.', time: 'شهر', links: [{ name: 'Blender — برنامج مجاني', url: 'https://www.blender.org' }] }
      ] }
      ],
      courses: [
        { name: 'Blender — مجاني', provider: 'Blender', url: 'https://www.blender.org', price: 'مجاني', cert: false, note: 'برنامج ثري دي مفتوح المصدر مجاني بالكامل.' },
        { name: 'Unity Learn — مجاني', provider: 'Unity', url: 'https://unity.com/learn', price: 'مجاني', cert: false, note: 'استيراد الأصول والـpipeline مع الألعاب.' },
        { name: 'GIMP — مجاني', provider: 'GIMP', url: 'https://www.gimp.org', price: 'مجاني', cert: false, note: 'تعديل الخامات والصور للمجسمات.' },
      ],
      videos: [
        [0, 0, '-tbSCMbJA6o', 'Blender Donut Tutorial Part 1 (2026)', 'Blender Guru'],
        [1, 0, 'z-Xl9tGqH14', 'Beginner Blender Tutorial (2026)', 'Blender Guru'],
      ]
    },
    'music': {
      level: 'من الصفر — موسيقى وإنتاج',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من الإيقاع والكوردات والأذن، لـAbleton والبرمجة والتوزيع، لتراك كامل.',
      phases: [
      { title: 'الأساس', note: 'الموسيقى لغة: إيقاع ونغمة وتناغم.', steps: [
        { title: 'الإيقاع والنوتة', desc: 'البيت (Beat) والمازورة (Bar) والسرعة (BPM) والنوتة. لو عرفت تعد للـ٤ وانت بتسمع، انت فهمت الأساس.', time: 'شهر', links: [{ name: 'Ableton Learning Music — مجاني', url: 'https://learningmusic.ableton.com/' }] },
        { title: 'السلالم والكوردات', desc: 'المقام (Scale) والكوردات الثلاثية (Triad): ليه الكوردات بتحس حلوة مع بعض. جرّب ٤ كوردات وابني عليهم لحن.', time: 'شهر', links: [{ name: 'Ableton Learning Music — مجاني', url: 'https://learningmusic.ableton.com/' }] },
        { title: 'الأذن والتدريب', desc: 'تمارين سماع: تعرف الكورد من غير ما تشوفه، وتفرق بين المقامات. الأذن بتتحسن بالتمرين اليومي القصير.', time: 'شهر', links: [{ name: 'Ableton Learning Music — مجاني', url: 'https://learningmusic.ableton.com/' }] }
      ] },
      { title: 'الإنتاج', note: 'الـDAW هو الورشة.', steps: [
        { title: 'الـDAW وAbleton', desc: 'التراك والـClip والـSession View. ابدأ بمشروع فيه ٤ تراكات: درامز، بيس، كورد، ولحن.', time: 'شهر', links: [{ name: 'Ableton: Learn Live', url: 'https://www.ableton.com/en/live/learn-live/' }] },
        { title: 'البرمجة والإيقاع', desc: 'برمجة الدرامز (MIDI) والإيقاع والـGroove. الفرق بين إيقاع ميت وإيقاع حي هو التوقيت والـVelocity.', time: 'شهر', links: [{ name: 'Ableton: Learn Live', url: 'https://www.ableton.com/en/live/learn-live/' }] },
        { title: 'التوزيع والميكس', desc: 'التوزيع (Arrangement) والميكس: مستويات، EQ أساسي، ومساحة (Reverb). القاعدة: كل حاجة مسموعة من غير ما تزاحم.', time: 'شهر', links: [{ name: 'Ableton: Learn Live', url: 'https://www.ableton.com/en/live/learn-live/' }] }
      ] },
      { title: 'الشغل', note: 'الماسترنج والنشر.', steps: [
        { title: 'الماسترنج الأساسي', desc: 'الماسترنج مش سر: مستوى متوازن، Loudness مناسب للمنصة، ومراجعة على سماعات وموبايل.', time: 'أسبوعين', links: [{ name: 'Ableton: Learn Live', url: 'https://www.ableton.com/en/live/learn-live/' }] },
        { title: 'النشر والتوزيع', desc: 'النشر على سبوتيفاي وأبل ميوزك عبر موزع (Distributor). اعرف حقوق الموسيقى والـSample قبل النشر.', time: 'أسبوعين', links: [{ name: 'Ableton: Learn Live', url: 'https://www.ableton.com/en/live/learn-live/' }] },
        { title: 'مشروع: تراك كامل', desc: 'تراك ٢-٣ دقايق من الأول للآخر: فكرة، توزيع، ميكس، وماستر. التراك الكامل بيعلم أكتر من عشر مقطوعات ناقصة.', time: 'شهر', links: [{ name: 'Ableton: Learn Live', url: 'https://www.ableton.com/en/live/learn-live/' }] }
      ] }
      ],
      courses: [
        { name: 'Ableton Learning Music — مجاني', provider: 'Ableton', url: 'https://learningmusic.ableton.com/', price: 'مجاني', cert: false, note: 'كورس تفاعلي مجاني في أساسيات الموسيقى من غير برنامج.' },
        { name: 'Ableton: Learn Live', provider: 'Ableton', url: 'https://www.ableton.com/en/live/learn-live/', price: 'مجاني', cert: false, note: 'دروس رسمية مجانية في Ableton Live.' },
      ],
      videos: [
        [1, 0, 'zaL5bD_w8U0', 'Ableton Live 12 for Absolute Beginners (The Only Guide You Need)', 'Sequence One'],
        [1, 1, 'JaSK3Q8vyGA', 'Ableton Live Tutorial | FREE COURSE | Ableton Live 11 Beginner Tutorial', 'Tomas George'],
      ]
    },
    'employee': {
      level: 'من الصفر — شغل مكتبي ووظيفة',
      duration: '٣ مراحل · ٩ خطوة',
      tagline: 'من أدوات المكتب وتنظيم الوقت، للتواصل والتقارير، للسيرة الذاتية والمسار الوظيفي.',
      phases: [
      { title: 'الأساس', note: 'الموظف الناجح بيعرف أدواته وينظم وقته.', steps: [
        { title: 'Excel من الصفر', desc: 'الجداول والدوال (SUM, IF, VLOOKUP/XLOOKUP) والـPivot. ٨٠٪ من شغل المكتب أرقام في شيت.', time: 'شهر', links: [{ name: 'Microsoft Learn — مجاني', url: 'https://learn.microsoft.com' }] },
        { title: 'Word وPowerPoint', desc: 'تنسيق المستندات والتقارير، وعرض تقديمي واضح: شريحة = فكرة واحدة.', time: 'شهر', links: [{ name: 'Microsoft Learn — مجاني', url: 'https://learn.microsoft.com' }] },
        { title: 'إدارة الوقت والمهام', desc: 'قائمة مهام يومية، تحديد الأولويات، وتقسيم المهمة الكبيرة لخطوات. المواعيد النهائية بتتحقق بالتخطيط مش بالضغط.', time: 'أسبوعين', links: [{ name: 'Google Workspace Learning Center', url: 'https://support.google.com/a/users' }] }
      ] },
      { title: 'الشغل', note: 'التواصل والتنفيذ.', steps: [
        { title: 'الإيميل والتواصل المهني', desc: 'إيميل واضح: موضوع محدد، طلب في أول سطرين، ومدة رد متوقعة. الردود السريعة القصيرة أفضل من المتأخرة الطويلة.', time: 'أسبوعين', links: [{ name: 'Google Workspace Learning Center', url: 'https://support.google.com/a/users' }] },
        { title: 'العمل الجماعي والمشاريع', desc: 'توزيع الأدوار، المتابعة، وتسليم الحاجات في وقتها. سجّل كل اتفاق كتابةً بعد أي اجتماع.', time: 'شهر', links: [{ name: 'Microsoft Learn — مجاني', url: 'https://learn.microsoft.com' }] },
        { title: 'التقارير والعروض', desc: 'تقرير قصير: الخلاصة أولًا، الأرقام، والتوصية. المدير مش عنده وقت يقرأ ١٠ صفحات عشان يوصل للنتيجة.', time: 'شهر', links: [{ name: 'Microsoft Learn — مجاني', url: 'https://learn.microsoft.com' }] }
      ] },
      { title: 'المسار', note: 'من الوظيفة للنمو.', steps: [
        { title: 'السيرة الذاتية', desc: 'صفحة واحدة، إنجازات بأرقام مش مهام. كل سطر يجاوب: عملت إيه ونتيجته إيه.', time: 'أسبوعين', links: [{ name: 'Grow with Google — مهارات ومسار مهني', url: 'https://grow.google/' }] },
        { title: 'مهارات المقابلة', desc: 'جهّز ٥ قصص من شغلك (مشكلة، تصرف، نتيجة). اسأل عن الدور والفريق، مش بس عن الراتب.', time: 'أسبوعين', links: [{ name: 'Grow with Google — مهارات ومسار مهني', url: 'https://grow.google/' }] },
        { title: 'مشروع: شيت متابعة + CV', desc: 'اعمل شيت فيه: مهامي، مواعيدي، وإنجازاتي الشهرية — وده مصدر السيرة الذاتية بعدين.', time: 'أسبوعين', links: [{ name: 'Microsoft Learn — مجاني', url: 'https://learn.microsoft.com' }] }
      ] }
      ],
      courses: [
        { name: 'Microsoft Learn — مجاني', provider: 'Microsoft', url: 'https://learn.microsoft.com', price: 'مجاني', cert: false, note: 'Excel وOffice وأساسيات التقنية مجانًا.' },
        { name: 'Google Workspace Learning Center', provider: 'Google', url: 'https://support.google.com/a/users', price: 'مجاني', cert: false, note: 'دروس Docs وSheets وGmail وMeet.' },
        { name: 'Grow with Google', provider: 'Google', url: 'https://grow.google/', price: 'مجاني', cert: false, note: 'مهارات مهنية ومسار وظيفي وشهادات مجانية.' },
      ],
      videos: [
        [0, 0, 'QTgvX5MLPC8', 'Google Sheets - Tutorial 01 - Creating and Basic Formatting', 'Flipped Classroom Tutorials'],
      ]
    },
  };

  Object.keys(EXTRA_FIELDS4).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    const d = EXTRA_FIELDS4[id];
    f.soon = false;
    if (d.level) f.level = d.level;
    if (d.duration) f.duration = d.duration;
    if (d.tagline) f.tagline = d.tagline;
    f.phases = (d.phases || []).map(function (ph, pi) {
      return { title: ph.title, note: ph.note, steps: ph.steps.map(function (st, si) {
        return { title: st.title, desc: st.desc, time: st.time, links: st.links,
          id: id + ':' + pi + ':' + si, fieldId: id, phaseTitle: ph.title, phaseIndex: pi, order: pi * 100 + si };
      }) };
    });
    if (d.courses && d.courses.length) f.courses = (f.courses || []).concat(d.courses);
    (d.videos || []).forEach(function (v) {
      const ph = f.phases[v[0]]; if (!ph) return;
      const st = ph.steps[v[1]]; if (!st) return;
      st.video = { id: v[2], title: v[3], channel: v[4] };
    });
  });
  /* --- كورسات مدفوعة وشهادات معتمدة: دفعة أ (الدكتور، المهندس، الجيم، الأوفيس) --- */
  const PAID_A = {
    'doctor': [
      { name: 'Introduction to Pharmacology', provider: 'edX · DoaneX', url: 'https://www.edx.org/learn/medicine/doane-university-introduction-to-pharmacology', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$119 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Human Anatomy: Musculoskeletal Cases', provider: 'edX · HarvardX', url: 'https://www.edx.org/learn/human-anatomy/harvard-university-human-anatomy-musculoskeletal-cases', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$209 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Human Anatomy and Medical Terminology Fundamentals', provider: 'Coursera', url: 'https://www.coursera.org/specializations/human-anatomy-medical-terminology-fundamentals', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'engineer': [
      { name: 'Thermodynamics and Phase Equilibria', provider: 'edX · StanfordOnline', url: 'https://www.edx.org/learn/thermodynamics/stanford-university-thermodynamics-and-phase-equilibria', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$150 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Engineering Thermodynamics (I)', provider: 'edX · TsinghuaX', url: 'https://www.edx.org/learn/thermodynamics/tsinghua-university-engineering-thermodynamics-i-gong-cheng-re-li-xue-shang', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$179 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Engineering Project Management', provider: 'Coursera', url: 'https://www.coursera.org/specializations/engineering-project-management', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'fitness': [
      { name: 'The Science of Fitness', provider: 'edX · CurtinX', url: 'https://www.edx.org/learn/biology/curtin-university-the-science-of-fitness', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$99 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Science of Diet and Exercise (NASM)', provider: 'Coursera', url: 'https://www.coursera.org/specializations/nasm-science-of-diet-and-exercise', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'office': [
      { name: 'Project Management Fundamentals: Scope, Schedule and Cost', provider: 'edX · GTx', url: 'https://www.edx.org/learn/business-management/the-georgia-institute-of-technology-pm-fundamentals-triple-constraints-scope-schedule-and-cost', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$149 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Excel Skills for Business', provider: 'Coursera', url: 'https://www.coursera.org/specializations/excel', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
  };

  Object.keys(PAID_A).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.courses = (f.courses || []).concat(PAID_A[id]);
  });
  /* --- كورسات مدفوعة وشهادات معتمدة: دفعة ب (الطبخ، المزارع، السباك، النجار، التاجر) --- */
  const PAID_B = {
    'cooking': [
      { name: 'Science & Cooking: From Haute Cuisine to Soft Matter Science', provider: 'edX · HarvardX', url: 'https://www.edx.org/learn/food-science/harvard-university-science-cooking-from-haute-cuisine-to-soft-matter-science-chemistry', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$249 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Cooking 101- The Basics of Cooking', provider: 'Udemy', url: 'https://www.udemy.com/course/cooking-101-the-basics-of-cooking/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $54.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Essential Knife Skills For Cooking', provider: 'Udemy', url: 'https://www.udemy.com/course/learning-to-use-a-knife-for-beginner-home-cooks/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $19.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
    ],
    'farmer': [
      { name: 'Farm to Fork: Sustainable Food Production', provider: 'edX · EIT Food', url: 'https://www.edx.org/learn/food-nutrition/eit-food-farm-to-fork-sustainable-food-production-in-a-changing-environment', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$100 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Sustainable Food Systems: A Mediterranean Perspective', provider: 'edX · SDGAcademyX', url: 'https://www.edx.org/learn/agriculture/sdg-academy-sustainable-food-systems-a-mediterranean-perspective', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$69 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Agribusiness and Sustainable Food Production Economics', provider: 'Coursera', url: 'https://www.coursera.org/specializations/agribusiness-and-sustainable-food-production-economics', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'plumber': [
      { name: 'Home Plumbing Course + Simulator (Plumber)', provider: 'Udemy', url: 'https://www.udemy.com/course/residential-plumbing-training-simulator-trades/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $39.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Plumbing 101: Plumbing Design Basics (DUAL Certification)', provider: 'Udemy', url: 'https://www.udemy.com/course/plumbing-design-engineering/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $54.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
    ],
    'carpenter': [
      { name: 'Woodworking & Carpentry Masterclass: Beginner To Advanced', provider: 'Udemy', url: 'https://www.udemy.com/course/woodworking-carpentry-masterclass/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $89.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Woodworking for Beginners', provider: 'Udemy', url: 'https://www.udemy.com/course/woodworking-for-beginners/', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · الكورس مجاني وقت الفحص (٤ ديسمبر ٢٠٢٦) — Udemy بيسيب كورسات مجانية فترة وبيتغير السعر، فاتأكد من الصفحة' },
    ],
    'merchant': ['pricing', 
      { name: 'Understanding Agribusiness, Value Chains and Consumers', provider: 'edX · AdelaideX', url: 'https://www.edx.org/learn/agribusiness/university-of-adelaide-understanding-agribusiness-value-chains-and-consumers-in-global-food-systems', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$149 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Business Foundations (Wharton)', provider: 'Coursera', url: 'https://www.coursera.org/specializations/wharton-business-foundations', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
  };

  Object.keys(PAID_B).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.courses = (f.courses || []).concat(PAID_B[id]);
  });
  /* --- كورسات مدفوعة وشهادات معتمدة: دفعة ج (الجرافيك، المونتاج، الموشن، تعديل الصور، الرسم) --- */
  const PAID_C = {
    'graphic': [
      { name: 'Graphic Design Masterclass: Master Illustrator & Photoshop', provider: 'Udemy', url: 'https://www.udemy.com/course/graphic-design-masterclass-master-illustrator-photoshop/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $34.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Graphic Design Masterclass - Learn GREAT Design', provider: 'Udemy', url: 'https://www.udemy.com/course/graphic-design-masterclass-everything-you-need-to-know/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $174.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
    ],
    'editing': [
      { name: 'Beginner Video Editing in Adobe Premiere Pro', provider: 'Udemy', url: 'https://www.udemy.com/course/video-editing-basics-premiere-pro/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $19.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Adobe Premiere Pro Masterclass: Video Editing for Beginners', provider: 'Udemy', url: 'https://www.udemy.com/course/adobe-premiere-pro-masterclass-video-editing-for-beginners/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $19.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Video Editing and Creative Post-Production', provider: 'Coursera', url: 'https://www.coursera.org/specializations/video-editing-creative-post-production', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'motion': [
      { name: 'Motion Graphics Masterclass In Adobe After Effects', provider: 'Udemy', url: 'https://www.udemy.com/course/motion-graphics-masterclass-in-adobe-after-effects/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $29.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Adobe After Effects: Motion Graphics & VFX for Beginners', provider: 'Udemy', url: 'https://www.udemy.com/course/adobe-after-effects-motion-graphics-vfx-for-beginners/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $44.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
    ],
    'photoedit': [
      { name: 'Adobe Photoshop Masterclass: Beginner to Pro Photo Editor', provider: 'Udemy', url: 'https://www.udemy.com/course/adobe-photoshop-masterclass-beginner-to-pro-photo-editor/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $19.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Photoshop for Beginners: Photography Editing Techniques', provider: 'Udemy', url: 'https://www.udemy.com/course/photoshop-photography-editing-photoshop-beginners/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $49.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Photography Basics and Beyond: From Smartphone to DSLR', provider: 'Coursera', url: 'https://www.coursera.org/specializations/photography-basics', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'drawing': [
      { name: 'Drawing Fundamentals: A Beginners Course', provider: 'Udemy', url: 'https://www.udemy.com/course/drawing-fundamentals-a-beginners-course/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $49.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Drawing Fundamentals 1: Basic Skills & Sketching Accurately', provider: 'Udemy', url: 'https://www.udemy.com/course/drawing-fundamentals-1/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $94.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
    ],
  };

  Object.keys(PAID_C).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.courses = (f.courses || []).concat(PAID_C[id]);
  });
  /* --- كورسات مدفوعة وشهادات معتمدة: دفعة د (البزنس، الألعاب، الأنمي، الثري دي، الموسيقى، الموظف) --- */
  const PAID_D = {
    'business': [
      { name: 'Entrepreneurship: Launching an Innovative Business', provider: 'Coursera', url: 'https://www.coursera.org/specializations/business-entrepreneurship', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Google Career Certificates — مسارات بشهادة مهنية', provider: 'Google', url: 'https://grow.google/certificates/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادات جوجل المهنية · اشتراك $49/شهر (سعر صفحة grow.google وقت الفحص ٤ ديسمبر ٢٠٢٦) — بتخلص في ٣-٦ شهور' },
    ],
    'games': [
      { name: 'Unity 6 3D Game Development for Absolute Beginners', provider: 'Udemy', url: 'https://www.udemy.com/course/unity-6-3d-game-development-for-absolute-beginners/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $19.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'The Ultimate Guide to Game Development with Unity (Official)', provider: 'Udemy', url: 'https://www.udemy.com/course/the-ultimate-guide-to-game-development-with-unity/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $139.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Godot 4 for Beginners', provider: 'Coursera · Packt', url: 'https://www.coursera.org/learn/packt-godot-4-for-beginners', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera من Packt · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Learning GDScript by Developing a Game with Godot 4', provider: 'Coursera · Packt', url: 'https://www.coursera.org/learn/packt-learning-gdscript-by-developing-a-game-with-godot-4', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera من Packt · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Unreal Engine Fundamentals', provider: 'Coursera · Epic Games', url: 'https://www.coursera.org/learn/unreal-engine-fundamentals', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'كورس رسمي من Epic Games · شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'anime': [
      { name: 'Manga Art School: The Complete Anime & Manga Drawing Course', provider: 'Udemy', url: 'https://www.udemy.com/course/manga-art-school-anime-and-manga-style-character-drawing/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $149.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Manga Drawing Course: How To Draw Manga & Anime For Beginners', provider: 'Udemy', url: 'https://www.udemy.com/course/how-to-draw-manga-anime-drawing-course-for-beginners/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $44.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
    ],
    'art3d': [
      { name: 'Complete Blender Creator: 3D Modelling', provider: 'Udemy', url: 'https://www.udemy.com/course/blendertutorial/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $199.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Blender for Complete and Total Beginners', provider: 'Udemy', url: 'https://www.udemy.com/course/blender-3d-for-complete-and-total-beginners/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $99.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
    ],
    'music': [
      { name: 'Ableton Live 12 for Music Production: Quick Start Guide', provider: 'Udemy', url: 'https://www.udemy.com/course/ableton-live-beginners/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $19.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
      { name: 'Ableton Live 12 - Music Production in Ableton Live', provider: 'Udemy', url: 'https://www.udemy.com/course/ableton-live-course/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة إتمام Udemy · السعر المعروض على صفحة الكورس وقت الفحص $84.99 (٤ ديسمبر ٢٠٢٦) — أسعار Udemy بتتغير بالعروض، فاتأكد من الصفحة قبل الشراء' },
    ],
    'employee': [
      { name: 'EF SET Certificate — شهادة إنجليزي مجانية', provider: 'EF SET', url: 'https://www.efset.org/english-certificate/', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة EF SET مجانية للغة الإنجليزية (تست معتمد من EF) — بتتقاس على الإطار الأوروبي A1-C2 وتتحط في الـCV (مجاني بالكامل وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Excel Skills for Business', provider: 'Coursera', url: 'https://www.coursera.org/specializations/excel', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
  };

  Object.keys(PAID_D).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.courses = (f.courses || []).concat(PAID_D[id]);
  });
  /* --- كورسات مدفوعة وشهادات: دفعة هـ (مجالات التقنية + Cisco/IBM/Hackviser/Google) --- */
  const PAID_E = {
    'programming': [
      { name: "CS50's Introduction to Computer Science", provider: 'edX · HarvardX', url: 'https://www.edx.org/learn/computer-science/harvard-university-cs50-s-introduction-to-computer-science', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$219 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'IBM SkillsBuild — كتالوج البرمجة', provider: 'IBM SkillsBuild', url: 'https://skillsbuild.org/learning-catalog?q=programming', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني من IBM SkillsBuild مع شهادة رقمية (Digital Credential) — سعر صفحة SkillsBuild وقت الفحص ٤ ديسمبر ٢٠٢٦' },
    ],
    'backend': [
      { name: 'Meta Back-End Developer Professional Certificate', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/meta-back-end-developer', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'apidesign': [
      { name: 'API Development and Architecture', provider: 'Coursera', url: 'https://www.coursera.org/specializations/api-development-and-architecture', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'devops': [
      { name: 'Preparing for Google Cloud Certification: Cloud DevOps Engineer', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/sre-devops-engineer-google-cloud', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'cyber': [
      { name: 'Ethical Hacker', provider: 'Cisco Networking Academy', url: 'https://www.netacad.com/courses/ethical-hacker', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني من Cisco Networking Academy بشهادة إتمام (سعر صفحة netacad وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Google Cybersecurity Professional Certificate', provider: 'Coursera', url: 'https://www.coursera.org/professional-certificates/google-cybersecurity', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Hackviser — معامل اختبار اختراق عملية', provider: 'Hackviser', url: 'https://hackviser.com/', price: 'مجاني جزئيًا', cert: false, group: 'مدفوع · شهادة معتمدة', note: 'خطة مجانية $0 للأبد وخطة $10/شهر (سعر صفحة Hackviser وقت الفحص ٤ ديسمبر ٢٠٢٦) — معامل تدريب عملية في الأمن السيبراني، مفيش شهادة رسمية' },
    ],
    'networks': [
      { name: 'Networking Basics', provider: 'Cisco Networking Academy', url: 'https://www.netacad.com/courses/networking-basics', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني من Cisco Networking Academy بشهادة إتمام (سعر صفحة netacad وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Cybersecurity Essentials', provider: 'Cisco Networking Academy', url: 'https://www.netacad.com/courses/cybersecurity-essentials', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني من Cisco Networking Academy بشهادة إتمام (سعر صفحة netacad وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'ai': [
      { name: 'Artificial Intelligence (AI)', provider: 'edX · ColumbiaX', url: 'https://www.edx.org/learn/artificial-intelligence/columbia-university-artificial-intelligence-ai', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$249 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'IBM SkillsBuild — كتالوج الذكاء الاصطناعي', provider: 'IBM SkillsBuild', url: 'https://skillsbuild.org/learning-catalog', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني من IBM SkillsBuild مع شهادة رقمية (Digital Credential) — سعر صفحة SkillsBuild وقت الفحص ٤ ديسمبر ٢٠٢٦' },
      { name: 'Google Career Certificates — مسارات بشهادة مهنية', provider: 'Google', url: 'https://grow.google/certificates/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادات جوجل المهنية · اشتراك $49/شهر (سعر صفحة grow.google وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'ml': [
      { name: 'Machine Learning Specialization (Andrew Ng)', provider: 'Coursera', url: 'https://www.coursera.org/specializations/machine-learning-introduction', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: "CS50's Introduction to Artificial Intelligence with Python", provider: 'edX · HarvardX', url: 'https://www.edx.org/learn/artificial-intelligence/harvard-university-cs50-s-introduction-to-artificial-intelligence-with-python', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$299 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'ctf': [
      { name: 'Hackviser — معامل اختبار اختراق عملية', provider: 'Hackviser', url: 'https://hackviser.com/', price: 'مجاني جزئيًا', cert: false, group: 'مدفوع · شهادة معتمدة', note: 'خطة مجانية $0 للأبد وخطة $10/شهر (سعر صفحة Hackviser وقت الفحص ٤ ديسمبر ٢٠٢٦) — معامل تدريب عملية في الأمن السيبراني، مفيش شهادة رسمية' },
      { name: 'Ethical Hacker', provider: 'Cisco Networking Academy', url: 'https://www.netacad.com/courses/ethical-hacker', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني من Cisco Networking Academy بشهادة إتمام (سعر صفحة netacad وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'IBM SkillsBuild — مسار الأمن السيبراني', provider: 'IBM SkillsBuild', url: 'https://skillsbuild.org/learning-catalog?topic=security', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني من IBM SkillsBuild مع شهادة رقمية (Digital Credential) — سعر صفحة SkillsBuild وقت الفحص ٤ ديسمبر ٢٠٢٦' },
    ],
    'vibe': [
      { name: 'IBM SkillsBuild — كتالوج الذكاء الاصطناعي', provider: 'IBM SkillsBuild', url: 'https://skillsbuild.org/learning-catalog', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني من IBM SkillsBuild مع شهادة رقمية (Digital Credential) — سعر صفحة SkillsBuild وقت الفحص ٤ ديسمبر ٢٠٢٦' },
      { name: 'Google Career Certificates — مسارات بشهادة مهنية', provider: 'Google', url: 'https://grow.google/certificates/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادات جوجل المهنية · اشتراك $49/شهر (سعر صفحة grow.google وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'seo': [
      { name: 'Search Engine Optimization (SEO)', provider: 'Coursera', url: 'https://www.coursera.org/specializations/seo', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'Google Career Certificates — مسارات بشهادة مهنية', provider: 'Google', url: 'https://grow.google/certificates/', price: 'مدفوع · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادات جوجل المهنية · اشتراك $49/شهر (سعر صفحة grow.google وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
  };

  Object.keys(PAID_E).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.courses = (f.courses || []).concat(PAID_E[id]);
  });
  /* --- كورسات مدفوعة وشهادات: دفعة و (تخصصات الهندسة والطب + الطالب) --- */
  const PAID_F = {
    'eng-civil': [
      { name: 'The Art of Structural Engineering: Bridges', provider: 'edX · PrincetonX', url: 'https://www.edx.org/learn/structural-engineering/princeton-university-the-art-of-structural-engineering-bridges', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة · الكورس متاح للاستماع مجانًا، وصفحة edX ما كانتش بتعرض سعر الشهادة وقت الفحص (٤ ديسمبر ٢٠٢٦) — السعر بيظهر عند التسجيل' },
    ],
    'eng-mech': [
      { name: 'Introduction to Engineering Design', provider: 'edX · MathWorks', url: 'https://www.edx.org/learn/engineering/mathworks-introducing-engineering-system-design', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$59 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-elec': [
      { name: 'Principles of Electric Circuits', provider: 'edX · TsinghuaX', url: 'https://www.edx.org/learn/circuits/tsinghua-university-principles-of-electric-circuits-dian-lu-yuan-li', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$179 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-chem': [
      { name: 'Advanced Chemical Engineering Thermodynamics', provider: 'edX · TsinghuaX', url: 'https://www.edx.org/learn/chemical-engineering/tsinghua-university-advanced-chemical-engineering-thermodynamicsgao-de', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$49 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-arch': [
      { name: 'Sustainable Housing Design', provider: 'edX · DelftX', url: 'https://www.edx.org/learn/architecture/delft-university-of-technology-sustainable-housing-design', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$169 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-ind': [
      { name: 'Lean Production', provider: 'edX · TUMx', url: 'https://www.edx.org/learn/manufacturing/technische-universitat-munchen-lean-production', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$199 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-mecha': [
      { name: 'The Mechatronics Revolution: Fundamentals and Core Concepts', provider: 'edX · GTx', url: 'https://www.edx.org/learn/engineering/the-georgia-institute-of-technology-the-mechatronics-revolution-fundamentals-and-core-concepts', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$149 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-aero': [
      { name: 'Introduction to Aeronautical Engineering', provider: 'edX · DelftX', url: 'https://www.edx.org/learn/aeronautical-engineering/delft-university-of-technology-introduction-to-aeronautical-engineering', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$169 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-petr': [
      { name: 'Reservoir Geomechanics', provider: 'edX · StanfordOnline', url: 'https://www.edx.org/learn/geology/stanford-university-reservoir-geomechanics', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$159 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-env': [
      { name: 'Introduction to Water and Climate', provider: 'edX · DelftX', url: 'https://www.edx.org/learn/water/delft-university-of-technology-introduction-to-water-and-climate', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$185 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-bio': [
      { name: 'Biomedical Equipment: Repairing and Maintaining Devices', provider: 'edX · DelftX', url: 'https://www.edx.org/learn/biomedical-engineering/delft-university-of-technology-biomedical-equipment-repairing-and-maintaining-biomedical-devices', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$50 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'eng-mat': [
      { name: 'Introduction to Computational Materials Design', provider: 'edX · OsakaUx', url: 'https://www.edx.org/learn/engineering/osaka-university-introduction-to-computational-materials-design', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$139 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-internal': [
      { name: 'Introduction to Pharmacology', provider: 'edX · DoaneX', url: 'https://www.edx.org/learn/medicine/doane-university-introduction-to-pharmacology', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$119 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-surg': [
      { name: 'Surgical Technology Basics', provider: 'Coursera', url: 'https://www.coursera.org/learn/surgical-technology-basics', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-peds': [
      { name: 'School Health for Children and Adolescents', provider: 'Coursera', url: 'https://www.coursera.org/specializations/school-health-for-children-and-adolescents', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-obgyn': [
      { name: 'Newborn Baby Care', provider: 'Coursera', url: 'https://www.coursera.org/specializations/newborn-baby-care', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-ortho': [
      { name: 'Human Anatomy: Musculoskeletal Cases', provider: 'edX · HarvardX', url: 'https://www.edx.org/learn/human-anatomy/harvard-university-human-anatomy-musculoskeletal-cases', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$209 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-eye-ent': [
      { name: 'Introduction to Ear, Nose, and Throat Disorders', provider: 'Coursera', url: 'https://www.coursera.org/specializations/introduction-ear-nose-throat-disorders', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-neuro-psych': [
      { name: 'Medicating for Mental Health: Judicious Use of Psychiatric Drugs', provider: 'edX · ColgateX', url: 'https://www.edx.org/learn/medicine/colgate-university-medicating-for-mental-health-judicious-use-of-psychiatric-drugs', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة edX موثقة بـ$49 · الدراسة مجانية والامتحان المدفوع هو اللي بيطلع الشهادة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-derm': [
      { name: 'Dermatology for Darker Skin Tones', provider: 'Coursera', url: 'https://www.coursera.org/learn/dermatology-for-darker-skin-tones', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-rad-path': [
      { name: 'Visualizing the Living Body: Diagnostic Imaging', provider: 'Coursera', url: 'https://www.coursera.org/learn/diagnosticimaging', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-anes-er': [
      { name: 'Sterile Processing / Surgical Technology Fundamentals', provider: 'Coursera', url: 'https://www.coursera.org/specializations/sterile-processing-surgical-technology-fundamentals', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-family': [
      { name: 'Epidemiology for Public Health', provider: 'Coursera', url: 'https://www.coursera.org/specializations/public-health-epidemiology', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'med-allied': [
      { name: 'Medical Terminology', provider: 'Coursera', url: 'https://www.coursera.org/specializations/medicalterminology', price: 'مجاني · شهادة مدفوعة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر، أو اشتراك الكورس من $49 لـ$79/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'student': [
      { name: 'EF SET Certificate — شهادة إنجليزي مجانية', provider: 'EF SET', url: 'https://www.efset.org/english-certificate/', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'شهادة EF SET مجانية للغة الإنجليزية (A1-C2 على الإطار الأوروبي) — تتحط في الـCV وتكلفتها صفر (صفحة efset.org وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
      { name: 'IBM SkillsBuild — كتالوج المهارات الرقمية', provider: 'IBM SkillsBuild', url: 'https://skillsbuild.org/learning-catalog', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'مجاني بشهادات رقمية من IBM في التقنية والذكاء الاصطناعي والأمن — مناسب لطالب بيبني CV' },
    ],
  };

  Object.keys(PAID_F).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.courses = (f.courses || []).concat(PAID_F[id]);
  });
  /* --- إضافات منصات الشهادات: TOFAS وTED-Ed --- */
  const PAID_G = {
    'programming': [
      { name: 'TOFAS — اختبار مهارات بشهادة', provider: 'TOFAS', url: 'https://www.tofas.education/en', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'اختبارات مهارات مجانية بشهادة (برمجة ومكتب) — سجّل وشوف الاختبار المناسب لمستواك (صفحة tofas.education وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'student': [
      { name: 'TED-Ed — دروس مصوّرة مجانية', provider: 'TED-Ed', url: 'https://ed.ted.com/lessons', price: 'مجاني', cert: false, group: 'مدفوع · شهادة معتمدة', note: 'دروس مصوّرة قصيرة مجانية بأسئلة ومصادر إضافية — مفيدة كمراجعة سريعة، من غير شهادة' },
      { name: 'TOFAS — اختبار مهارات بشهادة', provider: 'TOFAS', url: 'https://www.tofas.education/en', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'اختبارات مهارات مجانية بشهادة (برمجة ومكتب) — سجّل وشوف الاختبار المناسب لمستواك (صفحة tofas.education وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
    'office': [
      { name: 'TOFAS — اختبار مهارات بشهادة', provider: 'TOFAS', url: 'https://www.tofas.education/en', price: 'مجاني · شهادة', cert: true, group: 'مدفوع · شهادة معتمدة', note: 'اختبارات مهارات مجانية بشهادة (برمجة ومكتب) — سجّل وشوف الاختبار المناسب لمستواك (صفحة tofas.education وقت الفحص ٤ ديسمبر ٢٠٢٦)' },
    ],
  };

  Object.keys(PAID_G).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.courses = (f.courses || []).concat(PAID_G[id]);
  });
  /* --- مجال مهني جديد: مدرب لياقة وأخصائي تغذية (منفصل عن جيم وتمرين) --- */
  (function () {
    const fit = FIELDS.find(function (x) { return x.id === 'fitness'; });
    if (fit) {
      fit.name = 'جيم وتمرين';
      fit.en = 'Gym & Training';
      fit.tagline = 'تمارين وتغذية لنفسك: حركة صح، برنامج بسيط، وسجل وزن في مكان واحد.';
    }
    if (FIELDS.some(function (x) { return x.id === 'fitpro'; })) return;
    const phases = [
      { title: 'الأساس العلمي', note: 'قبل ما تدرّب حد: تفهم الجسم والبرنامج والتغذية.', steps: [
        { title: 'تشريح وفسيولوجيا التمرين', desc: 'العضلات والمفاصل وأنظمة الطاقة (فوسفاجين، لاكتيك، هوائي). من غير الفهم ده، البرنامج بيبقى نسخ ولصق من النت.', time: 'شهرين', links: [{ name: 'OpenStax: Anatomy & Physiology 2e', url: 'https://openstax.org/details/books/anatomy-and-physiology-2e' }, { name: 'ACSM — الكلية الأمريكية للطب الرياضي', url: 'https://www.acsm.org/' }] },
        { title: 'مبادئ التدريب', desc: 'الحمل والتكرار والشدة والراحة والتقدم التدريجي. القاعدة: العضلة بتكبر لما الحمل يزيد بالتدريج والراحة تكفي.', time: 'شهر', links: [{ name: 'ACSM — الكلية الأمريكية للطب الرياضي', url: 'https://www.acsm.org/' }] },
        { title: 'تغذية أساسية', desc: 'السعرات والماكروز (بروتين/كارب/دهون) والمية. الأرقام بتتحسب للعميل حسب وزنه ونشاطه وهدفه، مش رقم واحد للكل.', time: 'شهر', links: [{ name: 'Harvard — The Nutrition Source', url: 'https://www.hsph.harvard.edu/nutritionsource/' }, { name: 'OpenStax: Anatomy & Physiology 2e', url: 'https://openstax.org/details/books/anatomy-and-physiology-2e' }] },
        { title: 'قراءة الأدلة', desc: 'فرّق بين دراسة صغيرة ومراجعة منهجية. اقرأ ملخص المراجعات على PubMed ومواقف الجمعيات (ISSN/ACSM) قبل ما تتبنى رأي.', time: 'شهر', links: [{ name: 'ISSN — الجمعية الدولية لتغذية الرياضة', url: 'https://www.issn.org/' }] }
      ] },
      { title: 'الشغل مع العميل', note: 'المهنة بتبدأ لما تتعامل مع حد غير نفسك.', steps: [
        { title: 'تقييم العميل والفحص', desc: 'تاريخ صحي وأدوية وإصابات سابقة + استبيان جاهزية للنشاط (PAR-Q) + قياسات (وزن، محيطات، صورة وضع). أي علامة خطر = تحويل لدكتور قبل أي تمرين.', time: 'أسبوعين', links: [{ name: 'ACSM — الكلية الأمريكية للطب الرياضي', url: 'https://www.acsm.org/' }] },
        { title: 'تصميم برنامج أسبوعي', desc: 'توزيع الأيام، اختيار التمارين لكل نمط حركة، والـSets/Reps والراحة. البرنامج المكتوب بيتعدل كل ٤-٦ أسابيع.', time: 'شهر', links: [{ name: 'ACSM — الكلية الأمريكية للطب الرياضي', url: 'https://www.acsm.org/' }] },
        { title: 'تعليم الحركة والتصحيح', desc: 'التدريب الحقيقي هو تعليم الحركة: مشاهدة، تصحيح، وتكرار. العميل اللي بيتحرك صح مايتصابش وبيستمر.', time: 'شهر', links: [{ name: 'ACSM — الكلية الأمريكية للطب الرياضي', url: 'https://www.acsm.org/' }, { name: 'NHS — التمرين', url: 'https://www.nhs.uk/live-well/exercise/' }] },
        { title: 'التغذية العملية للعميل', desc: 'تبني خطة أكل واقعية من أكل البلد وبميزانيته، وتعدّل السعرات كل أسبوعين حسب النتيجة. مش بس تصدّر له جدول.', time: 'شهر', links: [{ name: 'Harvard — The Nutrition Source', url: 'https://www.hsph.harvard.edu/nutritionsource/' }, { name: 'ISSN — الجمعية الدولية لتغذية الرياضة', url: 'https://www.issn.org/' }] }
      ] },
      { title: 'الشهادات والسوق', note: 'الشهادة المعتمدة هي تصريح دخول السوق.', steps: [
        { title: 'اختيار الشهادة', desc: 'NASM وACE وISSA وACSM أشهر الشهادات الدولية، وكل واحدة لها امتحان ومنهج. اختار واحدة وخلّصها بدل ما تجمع كورسات.', time: 'أسبوعين', links: [{ name: 'NASM — شهادات تدريب معتمدة', url: 'https://www.nasm.org/' }, { name: 'ACE — شهادات مدرب شخصي', url: 'https://www.acefitness.org/' }] },
        { title: 'الامتحان والتجديد', desc: 'معظم الشهادات محتاجة شهادة إنعاش قلبي (CPR/AED) وساعات تعليم مستمر (CEC) كل سنتين عشان تفضل سارية.', time: 'شهر', links: [{ name: 'ACE — شهادات مدرب شخصي', url: 'https://www.acefitness.org/' }] },
        { title: 'التسعير والعمل', desc: 'سعر الجلسة بيتحدد بالسوق والخبرة والنتيجة. ابدأ بباقات (٨-١٢ جلسة) مش جلسة واحدة، واكتب عقد بسيط للنطاق والإلغاء.', time: 'أسبوعين', links: [{ name: 'NASM — شهادات تدريب معتمدة', url: 'https://www.nasm.org/' }] },
        { title: 'مشروع: باقة تدريب ٨ أسابيع', desc: 'اعمل باقة كاملة: تقييم، برنامج ٨ أسابيع، خطة تغذية مبسطة، ومتابعة أسبوعية. ده أول منتج تبيعه كمدرب.', time: 'شهر', links: [{ name: 'ACSM — الكلية الأمريكية للطب الرياضي', url: 'https://www.acsm.org/' }] }
      ] }
    ];
    const steps = phases.reduce(function (a, p) { return a + p.steps.length; }, 0);
    phases.forEach(function (ph, pi) { ph.steps.forEach(function (st, si) {
      st.id = 'fitpro:' + pi + ':' + si; st.fieldId = 'fitpro'; st.phaseTitle = ph.title; st.phaseIndex = pi; st.order = pi * 100 + si;
    }); });
    const courses = [
      { name: 'OpenStax: Anatomy & Physiology 2e', provider: 'OpenStax', url: 'https://openstax.org/details/books/anatomy-and-physiology-2e', price: 'مجاني', cert: false, note: 'كتاب مجاني كامل في التشريح والفسيولوجيا — الأساس العلمي للمدرب.' },
      { name: 'ACSM — الكلية الأمريكية للطب الرياضي', provider: 'ACSM', url: 'https://www.acsm.org/', price: 'مجاني', cert: false, note: 'إرشادات ومصادر رسمية في التمرين والوصفات الصحية.' },
      { name: 'ISSN — الجمعية الدولية لتغذية الرياضة', provider: 'ISSN', url: 'https://www.issn.org/', price: 'مجاني جزئيًا', cert: false, note: 'مواقف علمية رسمية في التغذية والمكملات — المرجع اللي بترجع له.' },
      { name: 'NASM — شهادات تدريب معتمدة', provider: 'NASM', url: 'https://www.nasm.org/', price: 'مدفوع', cert: true, note: 'شهادة مدرب شخصي معتمدة (CPT) وغيرها — السعر بيظهر على صفحة NASM وقت التسجيل.' },
      { name: 'ACE — شهادة مدرب شخصي (CPT)', provider: 'ACE', url: 'https://www.acefitness.org/', price: 'مدفوع · شهادة', cert: true, note: 'سعر الامتحان الرسمي $609، وكان معروض $304.50 وقت الفحص (٤ ديسمبر ٢٠٢٦) — راجع صفحة ACE قبل الدفع.' },
      { name: 'Nutrition for a Healthy and Sustainable Lifestyle', provider: 'edX · DoaneX', url: 'https://www.edx.org/learn/nutrition/doane-university-nutrition-for-a-healthy-and-sustainable-lifestyle', price: 'مجاني · شهادة مدفوعة', cert: true, note: 'شهادة edX موثقة بـ$119 · الدراسة مجانية (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦).' },
      { name: 'Clinical Nutrition – evidence-based practice', provider: 'edX · KULeuvenX', url: 'https://www.edx.org/learn/nutrition/ku-leuven-clinical-nutrition-evidence-based-practice', price: 'مجاني · شهادة مدفوعة', cert: true, note: 'شهادة edX موثقة بـ$59 · تغذية إكلينيكية على الأدلة (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦).' },
      { name: 'Science of Diet and Exercise (NASM)', provider: 'Coursera', url: 'https://www.coursera.org/specializations/nasm-science-of-diet-and-exercise', price: 'مجاني · شهادة مدفوعة', cert: true, note: 'شهادة Coursera · مشمول في Coursera Plus بـ$59/شهر (أسعار صفحة Coursera وقت الفحص ٤ ديسمبر ٢٠٢٦).' },
      { name: 'The Science of Fitness', provider: 'edX · CurtinX', url: 'https://www.edx.org/learn/biology/curtin-university-the-science-of-fitness', price: 'مجاني · شهادة مدفوعة', cert: true, note: 'شهادة edX موثقة بـ$99 · أساس علمي للتمرين (سعر صفحة edX وقت الفحص ٤ ديسمبر ٢٠٢٦).' }
    ];
    const vids = [
      [0, 2, 'mJwht9p5Zek', 'Nutrition 101', 'Healthy UC Davis'],
      [0, 3, 'GgLw1ygG6rc', 'Nutrition and Physical Activity: The Science Works', 'ACSM'],
      [1, 3, '_GEhu3vdL7w', 'The Fundamentals of Nutrition, Hydration & Performance Fueling', 'Andy Galpin'],
      [2, 0, '9R6KR_08rQg', 'Best Personal Trainer Certifications Ranked', 'Show Up Fitness']
    ];
    vids.forEach(function (v) {
      const ph = phases[v[0]]; if (!ph) return; const st = ph.steps[v[1]]; if (!st) return;
      st.video = { id: v[2], title: v[3], channel: v[4] };
    });
    FIELDS.push({ id: 'fitpro', name: 'مدرب لياقة وأخصائي تغذية', en: 'Fitness Coach & Nutrition',
      icon: (fit && fit.icon) || 'fitness', tagline: 'مهنة: تقييم عميل، برنامج تدريبي، تغذية عملية، وشهادة معتمدة تدخلك السوق.',
      soon: false, tools: [], templates: [], outline: [], books: [],
      level: 'من الصفر — كمهنة',
      duration: '٣ مراحل · ' + steps + ' خطوة',
      phases: phases, courses: courses });
  })();
  /* --- أدوات كل مجال: كل أداة في المجال اللي بتخصه --- */
  const FIELD_TOOLS = {
    'med-internal': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-surg': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-peds': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-obgyn': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-ortho': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-eye-ent': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-neuro-psych': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-derm': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-rad-path': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-anes-er': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-family': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'med-allied': ['clincalc', 'refranges', 'labs', 'bmi', 'flashcards', 'quiz', 'calculator', 'converter'],
    'fitness': ['bmi', 'calories', 'water', 'calculator', 'percentage'],
    'fitpro': ['bmi', 'calories', 'water', 'percentage', 'calculator'],
    'islam': ['calculator', 'percentage', 'datetime'],
    'games': ['calculator', 'json', 'datetime'],
    'music': ['calculator', 'datetime', 'percentage']
  };
  Object.keys(FIELD_TOOLS).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (f) f.tools = FIELD_TOOLS[id].slice();
  });
  /* --- أدوات جديدة: كل أداة في مجالها بس --- */
  const EXTRA_TOOLS = {
    'programming': ['regex', 'color', 'jwt', 'unixtime', 'textdiff', 'jsoncsv', 'cronexplain'], 'backend': ['regex', 'jsoncsv', 'unixtime'], 'cyber': ['pwgen', 'pwstrength', 'jwt', 'textdiff'],
    'eng-elec': ['ohm'], 'eng-civil': ['stress', 'concrete'], 'eng-mech': ['stress'], 'eng-arch': ['concrete'],
    'languages': ['vocab', 'wordcount', 'mcq', 'nameglyph'], 'writing': ['wordcount', 'titles', 'ideas', 'textdiff', 'caption'], 'law': ['legaldates', 'tafqeet'],
    'marketing': ['marketing'], 'business': ['breakeven', 'margin', 'projectname', 'loan', 'tafqeet'],
    'sport': ['sportapp'], 'skills': ['skillsapp', 'whoquiz'],
    'islam': ['prayer', 'zakat', 'tasbih', 'hijri', 'fitr', 'ramadan', 'eidcard'], 'photography': ['exposure'], 'aviation': ['flight'],
    'student': ['gpa', 'pomodoro', 'studyplan', 'gradecalc', 'attendance', 'weighted'], 'office': ['qr', 'currency', 'imgzip', 'wordcount', 'jsoncsv', 'unixtime', 'tafqeet', 'hijri', 'digits'],
    'tailoring': ['sizechart', 'fabric', 'outfitpalette'],
    'graphic': ['palette', 'contrast', 'gradient', 'color'],
    'drawing': ['color'],
    'cooking': ['calories', 'gramcup', 'scaler'],
    'fitness': ['bodyfat', 'worktimer'], 'fitpro': ['bodyfat', 'worktimer'],
    'music': ['tuner', 'metronome', 'notes'],
    'devops': ['cronexplain']
  };
  Object.keys(EXTRA_TOOLS).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.tools = (f.tools || []).concat(EXTRA_TOOLS[id].filter(function (t) { return (f.tools || []).indexOf(t) === -1; }));
  });
  /* --- دفعتين أدوات إضافية (٢٦ أداة) موزعة على المجالات --- */
  const EXTRA_TOOLS_B2 = {
    'programming': ['cssgen', 'linkcheck', 'netspeed', 'barcode', 'aesenc', 'keygen', 'uuidgen', 'hashes', 'curl2fetch', 'uaparse', 'gitignore', 'pxrem', 'favicon', 'sqlgen', 'mockdata', 'imgbase64', 'svgmin', 'pwastarter', 'seomap'],
    'cyber': ['aesenc', 'keygen', 'hashes'],
    'backend': ['aesenc', 'keygen', 'uuidgen', 'hashes', 'curl2fetch', 'gitignore', 'sqlgen', 'mockdata', 'pwastarter'],
    'apidesign': ['curl2fetch', 'uaparse', 'mockdata', 'netspeed'],
    'devops': ['gitignore', 'pwastarter', 'linkcheck', 'netspeed', 'seomap'],
    'graphic': ['pxrem', 'avatarsvg', 'favicon', 'bgsvg', 'svgmin', 'shadowgen', 'glassneon', 'blobwave', 'cssgen', 'eidcard'],
    'drawing': ['avatarsvg', 'bgsvg', 'svgmin', 'shadowgen', 'glassneon', 'blobwave'],
    'seo': ['favicon', 'bgsvg', 'shadowgen', 'linkcheck', 'netspeed', 'cssgen', 'seomap'],
    'photoedit': ['imgbase64'],
    'office': ['elecbill', 'splitbill', 'egunits', 'imgbase64', 'citytime', 'lottery', 'savings', 'flatbudget', 'barcode', 'tripcost', 'salarynet', 'invoice', 'wedding', 'pricing', 'docxconv', 'walletfee', 'appliance'],
    'business': ['elecbill', 'splitbill', 'citytime', 'savings', 'flatbudget', 'tripcost', 'salarynet', 'invoice', 'wedding', 'pricing', 'fuelmonth', 'million', 'appliance', 'walletfee'],
    'cooking': ['splitbill'],
    'farmer': ['egunits'],
    'eng-civil': ['egunits'],
    'employee': ['lottery', 'savings', 'flatbudget', 'salarynet', 'fuelmonth', 'million', 'appliance', 'username', 'walletfee'],
    'marketing': ['lottery', 'invoice', 'caption', 'whoquiz', 'username'],
    'aviation': ['citytime', 'tripcost'],
    'student': ['studytime', 'examtimer', 'salarycalc', 'thanaweya', 'mcq', 'doom', 'docxconv', 'username', 'million', 'walletfee']
  };
  Object.keys(EXTRA_TOOLS_B2).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.tools = (f.tools || []).concat(EXTRA_TOOLS_B2[id].filter(function (t) { return (f.tools || []).indexOf(t) === -1; }));
  });
  /* --- دفعة أدوات تالتة: ضريبة، سعر الوحدة، بزنس كارد، النوم --- */
  const EXTRA_TOOLS_B3 = {
    'business': ['vat', 'unitprice', 'bizcard', 'sleepcalc', 'salaryworth'],
    'employee': ['vat', 'bizcard', 'sleepcalc', 'salaryworth'],
    'office': ['vat', 'unitprice', 'bizcard', 'salaryworth'],
    'marketing': ['vat', 'bizcard'],
    'cooking': ['unitprice'],
    'student': ['unitprice', 'bizcard', 'sleepcalc', 'salaryworth'],
    'skills': ['bizcard', 'sleepcalc'],
    'fitness': ['sleepcalc'],
    'sport': ['sleepcalc'],
    'merchant': ['vat', 'unitprice', 'salaryworth']
  };
  Object.keys(EXTRA_TOOLS_B3).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.tools = (f.tools || []).concat(EXTRA_TOOLS_B3[id].filter(function (t) { return (f.tools || []).indexOf(t) === -1; }));
  });
  /* --- دفعة رابعة: ربط الأدوات اللي كانت متسجلة في tools.js من غير ما تتضاف لمجال --- */
  const EXTRA_TOOLS_B4 = {
    'employee': ['cvmaker', 'formalemail', 'goldprice', 'age'],
    'business': ['cvmaker', 'formalemail', 'goldprice'],
    'skills': ['cvmaker'],
    'student': ['age'],
    'writing': ['formalemail'],
    'marketing': ['formalemail'],
    'cyber': ['wifipass'],
    'networks': ['wifipass'],
    'programming': ['wifipass'],
    'office': ['wifipass', 'goldprice', 'age'],
    'merchant': ['goldprice']
  };
  Object.keys(EXTRA_TOOLS_B4).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f) return;
    f.tools = (f.tools || []).concat(EXTRA_TOOLS_B4[id].filter(function (t) { return (f.tools || []).indexOf(t) === -1; }));
  });
  /* --- فيديوهات عربية لكل مجال: قنوات عربية متأكد منها واحد واحد --- */
  const AR_VIDEOS = {
    'programming': ['ij6qQQlGKtE', "كورس لغة بايثون في 300 دقيقة | برمجة من الصفر", "اتعلم ببساطة"],
    'cyber': ['V23nXEVrbAY', "كيف تبدأ في الأمن السيبراني من الصفر 2026", "Cyber Nexus"],
    'ai': ['QBd3dBmPVvU', "الذكاء الاصطناعي للجميع: الشرح الكامل لنماذج اللغة الكبيرة", "Nazeeh Harfoush"],
    'networks': ['_ZxbvwNN_8o', "الشبكات من الصفر — المدخل الشامل (CCNA part 1)", "راكوان للبرمجة - CodeRK"],
    'vibe': ['aN37nkNiwtk', "أهم أدوات البرمجة بالذكاء الاصطناعي في 2026", "كورسات في البرمجة"],
    'ml': ['ewZegNYwflM', "مشروع تعلم الآلة من البداية إلى النهاية بـ Python وScikit-learn", "freeCodeCamp Arabic"],
    'ctf': ['OJq8NG3ChKc', "شرح ثغرات Local File Inclusion بالعربي — CTF", "Mina Ashraf"],
    'backend': ['bSId0EYnFIo', "بناء RESTful API — Laravel Project", "Muhammed Essa"],
    'apidesign': ['2o1HBWfXs3k', "تصميم وإدارة الـAPI — الخصائص المشتركة", "Software ArchTalks"],
    'devops': ['PrusdhS2lmo', "Docker وKubernetes بالعربي", "بالعربي Big Data"],
    'seo': ['RLEjb8dpZ9s', "كورس سيو عربي 2026 — نظام التفكير في SEO", "Omar Liela | SEO Night"],
    'engineer': ['JO65jSb1Bms', "الفرق بين الهندسة والتقنية ومن هو المهندس", "Smart Gate"],
    'farmer': ['Qs_v3_vksTQ', "زراعة الخضراوات الصيفية — كيف تزرع", "مختصر الزراعة"],
    'employee': ['Qp7-5Vu8ZyQ', "إدارة وقتك بفعالية", "مهارات من Google"],
    'plumber': ['Q8TCZxfSFkM', "دليلك الشامل للقطع وأساسيات السباكة", "روائع دهببوكا"],
    'carpenter': ['N6A1_LcbDRs', "دورة تعليم النجارة للمبتدئين ١ — منشار الخشب", "M3b3dina"],
    'merchant': ['v7keJ_K6L8Q', "دورة التجارة الإلكترونية للمبتدئين من الصفر", "ilyes derradji"],
    'eng-civil': ['5EqwyaXGTSk', "أساسيات الأسس في الهندسة المدنية", "مهندس ابوالفضل منذر"],
    'eng-mech': ['2dRbAIhR8vU', "دليلك الشامل لفهم الهندسة الميكانيكية", "Madyan Bakkar"],
    'eng-elec': ['gtiT3e2xw3c', "أساسيات توصيل المقاومات على التوالي والتوازي", "الحسينى السمان"],
    'eng-chem': ['D9xRXZKqzDY', "محاكاة وتصميم العمليات الكيميائية بـ Aspen HYSYS", "Chemical Eng UOB"],
    'eng-arch': ['wfp0Exd9Sio', "الفرق بين الهندسة المعمارية والتخطيط الحضري", "المعلم زكرياء"],
    'eng-ind': ['QoE6CquGpkc', "الهندسة الصناعية — مدخل", "Mohammed Alebrahim"],
    'eng-mecha': ['xpTdI16bEgU', "الميكاترونكس والروبوتكس: المسار والشغل", "Gammal Tech"],
    'eng-aero': ['xkLoMk9-N8s', "تخصص هندسة الطيران — كل ما تحتاج معرفته", "Oussama CN"],
    'eng-petr': ['cyDrUimolEI', "الهندسة النفطية", "Muhab Omar"],
    'eng-env': ['bahgsLH8LgM', "مبادئ تطبيق الاستدامة البيئية", "المقررات المفتوحة"],
    'eng-bio': ['ereN3o6ONOs', "تخصص الهندسة الطبية الحيوية وسوق العمل", "الهندسة الطبية الحيوية بالعربي"],
    'eng-mat': ['tn6rqsbLvS4', "المواد الهندسية المستخدمة في الصناعة", "هندساوي"],
    'med-internal': ['0Ob_hMmzAp0', "شرح الباطنة العامة", "Easy Medicine"],
    'med-surg': ['oK3dHX7DwF0', "General Surgery — العدوى الجراحية (SSI)", "Doctor 2018 JU"],
    'med-peds': ['Qv7WcYjpnsg', "عدم تحمل اللاكتوز عند الرضع والأطفال", "طبيب أطفال د/ محمد دسوقي"],
    'med-obgyn': ['-23fDwz_DCo', "التغيرات الفسيولوجية في الحمل وتشخيصه", "د/ خالد الشرقاوي"],
    'med-ortho': ['hCIeCJZ-OfY', "مبادئ كسور العظام — Orthopedic in Arabic", "Learn with Dr. Wahdan"],
    'med-eye-ent': ['wnGt3l6HwSQ', "المياه الزرقاء (Glaucoma) — محاضرة", "Arab Eye Academy"],
    'med-neuro-psych': ['ztnJzzKcGUw', "شرح المخ والرعاش والصرع وإصابات المخ", "البروفيسور ضياء العوضي"],
    'med-derm': ['_w9Ox4OKdPI', "شرح الجلدية: الجرب والقمل", "د. عبدالرحمن رضا"],
    'med-rad-path': ['LQrLxhTSVNs', "تعلم قراءة الأشعة للمبتدئين", "Dr. Amr Mousa"],
    'med-anes-er': ['tzZyt1z7Lwg', "محاضرات التخدير الموضعي", "د. وضاح الحاج"],
    'med-family': ['3467dw_oA3Q', "طب الأسرة والرعاية الأولية", "AlziadiQ8"],
    'med-allied': ['ALztPYEDzB8', "تخصص التمريض ودراسته", "Nurse Abdulelah"],
    'fitness': ['kLuJhItV_LE', "تمارين كاليسثنكس للمبتدئين — اليوم الأول", "كاليسثنكس بالعربي"],
    'graphic': ['-vUzoYx3CT4', "كورس الجرافيك ديزاين على Canva من الصفر", "MR_GRD"],
    'motion': ['DLdX7-PZsg8', "كورس After Effects — الكي فريم وتحريك العناصر", "mostafa makram TV"],
    'editing': ['4QRhZL2UZvc', "كورس مونتاج كامل للأجهزة الضعيفة والمتوسطة", "معاذ عاطف"],
    'photoedit': ['_XddgQIp5l8', "تصحيح وتعديل الألوان — Color Correction & Grading", "AHMED MOSTAFA"],
    'drawing': ['GmFE3UkjF8g', "تعلم أساسيات الرسم الصحيحة: من وين أبدأ؟", "Wafa Alshami"],
    'cooking': ['GzK5QH-adR8', "وصفات طبخ سهلة وسريعة", "icook"],
    'business': ['cSmtspCIN7w', "كورس إدارة الأعمال — الحلقة الأولى", "Dr Mohamed Seif"],
    'games': ['KWcEYQQtFuM', "Unity 2D Platform — برمجة ألعاب من الصفر", "Code With Fadi"],
    'anime': ['KagmdzpSmNk', "رسم أنمي بالقلم الحبر", "Sola Art"],
    'art3d': ['TqKtXlaEjAE', "كورس بلندر 4.4 — الدرس الثاني (Navigation)", "Blender for Arab"],
    'music': ['AOkAXnYJG9I', "أول مرة تفتح Logic Pro — خطوة بخطوة", "Logic Pro بالعربي"],
    'office': ['uRs8_EJqTFo', "اتعلم إكسل من الصفر للمبتدئين — الحلقة ١", "اتعلم مع العسال"],
    'fitpro': ['k3_J0h4DqeQ', "التغذية العلاجية | Clinical Nutrition", "مبادرة مَـدَدْ"],
  };
  Object.keys(AR_VIDEOS).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (!f || !f.phases) return;
    const v = AR_VIDEOS[id];
    let target = null;
    for (let pi = 0; pi < f.phases.length && !target; pi++) {
      const steps = f.phases[pi].steps || [];
      for (let si = 0; si < steps.length; si++) { if (!steps[si].video) { target = steps[si]; break; } }
    }
    if (!target) {
      for (let pi = 0; pi < f.phases.length && !target; pi++) {
        const steps = f.phases[pi].steps || [];
        if (steps.length) target = steps[0];
      }
    }
    if (target && !target.video) target.video = { id: v[0], title: v[1], channel: v[2], lang: 'ar' };
  });
  /* --- فيديو عربي لكل خطوة: قنوات عربية اتأكدت واحدة واحدة (oEmbed) --- */
  const STEP_VIDEOS_AR = {
    "ai|0|1": ["YYCR9HvXhFQ", "Dot Product في الجبر الخطي  عملية أساسية لفهم الذكاء الاصطناعي", "AI Family", 2],
    "ai|0|3": ["vBRMRV6YYQ8", "🔥🔥 مشروع تحليل بيانات كامل باستخدام Python  شرح Pandas و NumPy و Matplotlib خطوة بخطوة 🔥🔥", "افهمها ببساطه", 4],
    "ai|1|0": ["o3YcfROqd8I", "machine learning crash course for beginners in arabic | كورس تعلم الآلة للمبتدئين باللغة العربية", "Ahmad Alseirafi", 4],
    "ai|1|1": ["mS-1YlW70wA", "الحلقه العاشره : Scikit-learn in Python | شرح مكتبة sklearn لبناء موديلات Machine Learning للمبتدئين", "Mohamed Al Assaal - اتعلم مع العسال", 4],
    "ai|1|2": ["Byzjt8G8yjs", "مشروع داتا ساينس كامل ( مسابقة تايتانك - موقع كاجل ) .. Full Data Science Project (Kaggel -Titanic)", "داتا ساينس بالعربي .. Data Science ", 2],
    "ai|2|0": ["zy40NN3tU8w", "شرح الشبكات العصبية الالتفافية مع مثال |  Convolutional Neural Networks (CNN)", "Data Joy | متعة البيانات", 2],
    "ai|2|1": ["q1Hk7YiR5SA", "01 - pytorch بالعربى - introduction", "عمرو عبداللطيف", 2],
    "ai|3|0": ["0COfO_GzrEA", "Transformer Neural Network | كيف غيّرت هذه المعمارية عالم الذكاء الاصطناعي؟", "Data Joy | متعة البيانات", 2],
    "ai|3|1": ["VTBDB5y1CrE", "#1- دورة منصة Hugging Face- شرح مكتبة المحولات و نماذج اللغات الكبيرة LLM", "freeCodeCamp Arabic", 6],
    "ai|3|2": ["SEwkCSWUoD8", "كورس هندسة المطالبات مع ChatGPT | تعلم كتابة البرومبت باحتراف لزيادة إنتاجيتك بالذكاء الاصطناعي", "Emad Eid عماد عيد", 2],
    "ai|3|3": ["XHrFRCMA-U0", "Odoo Gemini Integration – ربط أودو مع ال AI", "Ahmed Amin", 2],
    "ai|4|0": ["vJnVKgcztWE", "شغّل الذكاء الاصطناعي على جهازك مجانًا وبدون إنترنت! | شرح Ollama بالعربي", "4STARSS", 2],
    "ai|4|1": ["m0MvYmIKV9w", "LangChain AI Agent | شرح عربي خطوة بخطوة", "Ahmad Alseirafi", 2],
    "anime|1|0": ["_oqcj2b__zU", "تعلم احتراف الرسم الرقمي خلال 10 دقايق بس | بدون موهبة 🔥😏✅️", "كانامي كيويا ", 2],
    "apidesign|0|1": ["GLp9jwe7e-c", "HTTP Methods و Status Codes | متى تستخدم كل واحد؟ (شرح عملي):", "Yousef Abu Amireh", 6],
    "apidesign|0|2": ["GoXhYuM9gjw", "Caching - part 1 بالعربى", "Mohamed Salem", 2],
    "apidesign|0|3": ["0GX8LFlp3m0", "CORS Explained in Tamil |  Why Your API Calls Fail? | Simply Byte", "Simply Byte - Tamil", 2],
    "apidesign|1|0": ["pLl1aQv07D0", "ما هو API وكيف يعمل؟ شرح REST API وأهميته لكل مبرمج | تعلم API بالعربي", "putcodes", 2],
    "apidesign|1|1": ["teE6MPt9dL8", "مقدمة في GraphQL للهندسة البرمجية والـ API Testing🪄🖇️", " Testing with Manoona💞", 2],
    "apidesign|1|2": ["UQ-nXHwdSFU", "99% of Developers Don't Get gRPC", "The Coding Gopher", 2],
    "apidesign|2|2": ["Oh5-jmDDGtk", "pagination ترقيم الصفحات وانشاء الجداول | flutter | flutter design", "Flutter With Hammam", 2],
    "apidesign|2|3": ["tJwAF22xzck", "شرح Rate Limiting بالعربي | حل وفهم خطأ 429 Too Many Requests", "Ahmed Mohamed", 4],
    "apidesign|3|2": ["qV-sGWG0mBk", "ازاي تجيب Free API Key لأقوى نماذج الذكاء الاصطناعي؟ (كنز للمطورين ببلاش!)", "عبداللطيف سعيد Abdellatif Said", 2],
    "apidesign|3|3": ["IRR46ScIoKs", "34. دورة ASP.NET Core - التحقق من المدخلات عن طريق Model Validation", "خالد السعداني - Khalid ESSAADANI", 2],
    "apidesign|4|0": ["JpM7i5UCHCc", "شرح بالعربي ||  swagger مع Nestjs ويعني ايه OpenAPI وليه استخدم Swagger ومستخدمش Postman", "Mahmoud Anani", 2],
    "apidesign|4|1": ["RWfbf6b2lCI", "ماهو الـ API؟ شرح سهل لطريقة عمل الـ API مع أمثلة عملية باستخدام Postman", "BraaSite براسايت", 2],
    "apidesign|4|3": ["RWfbf6b2lCI", "ماهو الـ API؟ شرح سهل لطريقة عمل الـ API مع أمثلة عملية باستخدام Postman", "BraaSite براسايت", 2],
    "art3d|0|0": ["I3Nxd6M9nH8", "كيف تصنع أنميشن 2D في BLENDER - البرنامج التعليمي للرسوم المتحركة (قلم الشحوم للرسم )", "بلندر بالعربي / Blender Arabic", 2],
    "art3d|2|1": ["MiejI68zyCk", "PlayCanvas 2.5 - The Best 3D Game Engine for Web?", "Gamefromscratch", 2],
    "art3d|2|2": ["gS56afuo_IU", "شرح تحريك مشهد كامل من الصفر في أفتر إفكتس 🚀 | After Effects Tutorial", "boim studio", 2],
    "backend|0|1": ["c49CnW-4yDo", "شرح Domain Name System (DNS) بالعربي | كل اللي محتاج تعرفه!", "Ahmed El-Gendy", 2],
    "backend|1|1": ["6NoflyMMP0U", "كورس Git و GitHub كامل في فيديو واحد | من الصفر للاحتراف 🚀", "Eng Ahmed Sameh", 4],
    "backend|2|0": ["tglqvWmH4AM", "تعلم لغة SQL للتعامل مع قواعد البيانات من الصفر حتى الاحتراف | تحليل بيانات | عمر الطاهر", "Omar ELtaher - عمر الطاهر", 2],
    "backend|3|0": ["WiwR0Cgzuww", "REST API شرح  + REST API و API الفرق بين", "SamerPro", 2],
    "backend|3|2": ["7QiTTokmZKE", "4 - backend MySQL  رفع المدخلات في قاعدة بيانات و التحقق منها", "riadh coding", 2],
    "backend|4|0": ["bX54s-ulg8I", "شرح OWASP Top 10 كامل – 31 Slide بوضوح وبطريقة مبسّطة | أقوى شرح للثغرات الأمنية", "TechnoWizard ", 4],
    "backend|5|0": ["yRkE-1Lq0qo", "دوكر في 5 دقائق | Docker in 5 mins", "Yehia Tech يحيى تك", 2],
    "backend|5|1": ["l_ih7lVHBII", "شرح مفصل (CI/CD) Continuous Integration و continuous delivery  و continuous deployment", "Abd AbuGhazaleh - عبد ابوغزالة", 4],
    "business|0|0": ["w4ceSLJVNns", "Business Model Canvas  مخطط نموذج العمل لأي مشروع", "Simply Learned", 2],
    "business|0|1": ["lKNOSTUeVgY", "كيفية دراسة السوق في الخطة التسويقية | المحاضرة #3 | محمد الفقي", "Mohamed Elfiky - محمد الفقي", 2],
    "business|2|2": ["LrGEPVbIlbA", "السبب الحقيقي لنمو أي مشروع - كتاب خطة تسويق في صفحة واحدة - دوباميكافين", "دوباميكافين Dupamicaffeine", 2],
    "carpenter|1|0": ["dljd8HhCwts", "ابتكار في النجارة: طريقة عمل وصلة خشبية متينة وسهلة للمبتدئين | Joinery Secrets", "Riyadh Decoration_رياض للديكور", 2],
    "cooking|0|1": ["b7VOqMFHEn4", "كيفية استخدام جهاز التحكم في درجة الحرارة TCN4L-24R Autonics مع PT100 - C.B.Electronics  - Beirut", "Lebanese Park", 2],
    "cooking|0|3": ["Kh6GOwnYTWM", "Quality and food safety introduction شرح مبسط عن جودة وسلامة الغذاء  وارشادات عامة لرفع كفائة جهاز ا", "omar elshayeb", 2],
    "cooking|2|0": ["tpA9fiR71-A", "الحلقة 33: إزاي تجهز خطة أكل أسبوعية وقائمة مشتريات بالذكاء الاصطناعي", "AI بالعربي", 2],
    "ctf|0|0": ["XGBsJqO_usA", "شرح تحديات CTF للمبتدئين | يعني إيه Capture The Flag وتبدأ منين؟", " MrLimbo | أمن سيبراني واختراق أخلاقي", 2],
    "ctf|1|1": ["gaTGZn8wu_g", "شرح Burp Suite للمبتدئين: دليل شامل لاختبار اختراق تطبيقات الويب | Web Pentesting Tutorial", "Beta3 Elcyber", 4],
    "ctf|1|2": ["z7Rdac61aRs", "CTF Challenges ( Wireshark Challenges ) - Arabic #6", "SATTAM", 2],
    "ctf|3|0": ["XnfWEIGyAE8", "حل تحديات #التشفير من #picoctf  #ctf  #encryption", "Tecnho Hub", 2],
    "ctf|3|1": ["1kCOGLGi20k", "بالعربى شرح خطوة بخطوة حل اول خمس غرف من |TryHackMe Hacker Holidays Walkthrough Days 0-4", "Tecnho Hub", 2],
    "ctf|3|2": ["goGFwJLah7M", "شهادة CPTS من Hack The Box | كل ما تحتاج معرفته قبل الاختبار", "k0dR3d", 6],
    "ctf|4|0": ["wnlREePHXuk", "KUBTSU CTF 2026 - CapyBlog Writeup | اكتشاف الثغرة واستخراج الفلاق 🚩", "iiZa3iiM - زعيم", 2],
    "cyber|0|1": ["w7EvfsYDWbQ", "أوامر لينكس الأساسية | الأوامر الأساسية - الدرس 3 (لينكس)", "دورات الأمن السيبراني 🛡️", 2],
    "cyber|1|0": ["oyvwjW9jn9o", "CIA Triad, AAA, Zero Trust and Security Controls Explained: SY0-801|Ep 1", "InfoTechSite", 3],
    "cyber|1|1": ["bX54s-ulg8I", "شرح OWASP Top 10 كامل – 31 Slide بوضوح وبطريقة مبسّطة | أقوى شرح للثغرات الأمنية", "TechnoWizard ", 4],
    "cyber|1|3": ["DXBy9r75OJk", "1# Wireshark | تحليل الشبكات وطرق التقاط الترافيك من الشبكة", "MrALSHABIB", 2],
    "cyber|2|0": ["wrEwYELAoN0", "#web  #security  Academy -#portswigger  Security-#sql  #injection-Into. part1 شرح", "Esam Abdullah - Automation & ICS  OT Cybersecurity", 4],
    "cyber|2|1": ["FINIYfXTszQ", "أخطر ثغرة في تاريخ الويب: SQL Injection", "حذيفه المشهداني ", 4],
    "cyber|2|2": ["TncROwc3jdU", "شرح Burp Suite للمبتدئين في 15 دقيقة فقط", "NetSpark", 4],
    "cyber|2|3": ["sqiLDi_rZG8", "شرح تحدي #17 whitepages | picoCTF Forensics Walkthrough", "Dhype7", 2],
    "cyber|3|0": ["a9a3-s8vipU", "تعلم أساسيات Nmap في أقل من 15 دقيقة!", "تيك سيكيورد", 2],
    "cyber|3|1": ["qjqiPF0QBJ0", "تعلم Kali Linux من الصفر | كل ما تحتاجه لدخول عالم Cyber Security", "Security Jordan", 4],
    "cyber|3|2": ["Kb2hvSQwx_w", "مش تحت الخمسة ||| إخترق الصندوق - HackTheBox", "Dr. Maamoun - د. مأمون", 2],
    "cyber|4|0": ["uwsOIq4D1UI", "شرح MITRE ATT@CK الي كنت منزلة على لينكدإن مبسط اكتر ومختصر", "MajinSec", 6],
    "cyber|4|1": ["PQZ4hDEoy9I", "مين أقوى في الأمن السيبراني؟ 🔥 الفرق بين Blue Team و Red Team و GRC!", "‏MyrTech | ميرتك", 4],
    "cyber|4|2": ["xHAMEF7-inQ", "Public Key Infrastructure - CompTIA Security+ Sy0-701 - 1.4", "Professor Messer", 2],
    "devops|0|1": ["bWjMarIhELU", "Linux System Management | Managing Users, Groups, Permissions | Package Management Using yum", "SRTechOps", 2],
    "devops|0|2": ["Ba65frCLQ-Y", "كورس Bash Scripting كامل للـ DevOps من الصفر للاحتراف (عربي)", "Ahmed Elfakharany", 4],
    "devops|1|1": ["A31bxOyj5mk", "OSI Layers - ملخص ايه اللى بيحصل من وراك لما بتفتح موقع انترنت", "Metwally Labs", 2],
    "devops|1|3": ["SkLl6Bph0Cg", "SSH يعني إيه؟ 🔐 شرح SSH من الصفر + تطبيق عملي على AWS EC2", "سعيد يتعلم | Saeed Learns", 2],
    "devops|2|0": ["ujFXMtsLgTk", "Git Advanced Tutorial for DevOps | Commands You Must Know", "AI Career Level Up", 3],
    "devops|2|1": ["RvrpIPhk9ME", "GitHub Actions CI/CD Tutorial | اهم خصائص Github ", "Code Aether By Walaa", 4],
    "devops|2|3": ["Ae6enb26bJk", "Pipeline Parameters Tutorial: Centralize CI/CD Settings and Secrets in Opsera", "Opsera", 3],
    "devops|3|0": ["yRkE-1Lq0qo", "دوكر في 5 دقائق | Docker in 5 mins", "Yehia Tech يحيى تك", 2],
    "devops|3|1": ["-FUZCvUecn8", "Docker Compose شرح كامل من الصفر", "DevOps with David", 4],
    "devops|3|2": ["Hx7E72LwD-c", "What is Kubernetes | ?Kubernetes شرح |  يعني ايه Kubernetes", "Mostafa Magdy", 2],
    "devops|4|1": ["lV2-NjirIoo", "What is Terraform ? | Terraform شرح - يعني ايه Terraform", "Mostafa Magdy", 2],
    "devops|4|2": ["d31RMRcUrZM", "Traefik بالعربي: Reverse Proxy ذكي من غير Kubernetes | Kube-Ops Cafe", " Kube-ops Academy ", 4],
    "doctor|0|0": ["ukmkrUQbNwk", "خريطة الطريق للأسهم الأربعة (HRHO, BIOC, LUTS, AMIA) | الاتجاهات وإشارات الدخول المطلوبة 📈", "سهم البورصة المصرية | QHK Trading AI", 2],
    "doctor|0|1": ["JyNz9QUvy5k", "L1-Element of Medical Term P2 د تقي شرح المصطلحات الطبية ٢٠٢٧", "اكاديمية العطاء الطبية PRO", 2],
    "doctor|1|0": ["Dqti_6eOa5o", "أول حلقة من كورس أساسيات التشريح | Basic Anatomy | Anatomical position and anatomical planes", "Dr Hero", 3],
    "doctor|1|1": ["Q0wQAxzRXOk", "Homeostasis Physiology 1مقدمه الفسيولوجي المحاضره الاولى ", "Dr. Amr Abdallah", 3],
    "doctor|1|2": ["7YX0YK8aqdw", "مقدمة الكيمياء الحيوية لطلاب الطب البشري في الجامعات السورية - الدكتور يوسف البردان ", "yousef albardan", 2],
    "doctor|1|3": ["x_B51a6nCBU", "embryology 1 _ oral histology || عزت شومان", "Ezzat Shouman الباش دينتيست", 4],
    "doctor|2|10": ["imIi9qu9750", "الصحة: الطب الوقائى يستهدف الأمراض المعدية والمتوطنة والوافدة", "Mobtada / مبتدا", 3],
    "doctor|2|2": ["i1aEt8IQfmg", "الطب رسالة وعطاء: مسيرة الدكتور مكي حمادي فياض في عالم الجهاز الهضمي والكبد", "المنتدى الثقافي العربي في المملكة المتحدة", 3],
    "doctor|2|3": ["INqLtasW-4c", "جولة بمركز د. ياسين حمري: خدمات متطورة في جراحة الكلى والمسالك البولية والطب الجنسي", "Hamri Urology Center | مركز د. حمري", 3],
    "doctor|2|4": ["Fb-SuqKT3p4", "ما هي الغدد الصماء", "سطور - Sotor", 2],
    "doctor|2|5": ["v4fp_sUmWTs", "\"أمراض الدم العامة\"... مع استشاري أمراض الدم والأورام شاكر الصددي", "AlwasatTube", 2],
    "doctor|2|8": ["9mz9up4Ope0", "الفرق بين دكتور العظام والروماتيزم - لو عندك الام في المفاصل تزور طبيب عظام أم طبيب روماتيزم؟", "دكتور هشام عبدالباقي", 2],
    "doctor|3|0": ["Rg8ea-qv4B8", "( نصائح لكلية طب ) 📚 الباطنة وحش الطب internal medicine 💉", "Dr. Mostafa Elkhwaas - د. مصطفى الخواص", 5],
    "doctor|3|1": ["V-ii-VYSLf8", "كل شيء عن تخصص الجراحة العامة بالتفصيل الممل", "طبيب مناوب", 2],
    "doctor|3|2": ["YMO2idFfPLs", "Pediatrics | Congenital Heart Diseases.      طب الأطفال |أمراض القلب الخلقية", "Hz_Study ", 3],
    "doctor|3|3": ["wgvQiIxKAO0", "مراجعة General Gynecology كاملة - النسا في شوال - شرح النساء والتوليد - طلبة طب بشري - د.اسلام سيد 🤍", "Islam Sayed - Dr.S", 2],
    "doctor|3|5": ["wY9yKr2IFeo", "كورس المصطلحات الطبية Systemic Terminology (أجهزة الجسم) - مصطلحات العيون والأنف والأذن والحنجرة", "Dr. Ehab's Online Med School - دروس طبية بالعربي", 3],
    "doctor|3|6": ["o7Jm0q9HJgk", "أعراض مرض المخ والأعصاب - ج1 | د أحمد الشريف #83", "El Sherif Neurosurgery ", 2],
    "doctor|3|7": ["Kj092cRzESA", "ما هو تخصص الجلدية والتجميل ؟ | Dermatology", "Medical intelligence | الذكاء الطبي", 2],
    "doctor|3|9": ["P6Mo4ryPagw", "الدبلوما الأوروبية في التخدير والرعاية المركزة EDAIC", "Mohamed Mesaeid", 3],
    "doctor|4|1": ["UPO6yoHlHxA", "Cardio vascular anatomy 🫀 تشريح القلب والاوعية الدموية", " Dentasty", 2],
    "doctor|4|10": ["olN0SKtGqG0", "كورس الجراحة العامة المبسط | Hemostasis", "Dr Osama Maghraby", 2],
    "doctor|4|11": ["0VsY14dZBaQ", "جراحة القلب والأوعية الدموية في العراق مع الدكتور ياسر عامر اللهيبي", "DR CAST", 3],
    "doctor|4|12": ["ofEbNMZkQlU", "iChoose Med || تخصص جراحة المخ والأعصاب والعمود الفقري - د.محمد الاسماعيل", "iEducate", 3],
    "doctor|4|13": ["H2WWheAMHZ8", "ا.د حسين على حسين، أستاذ جراحة الكلى و المسالك البولية والتناسلية القصر العينى", " المستشفى الدولي للكلى والمسالك البولية", 3],
    "doctor|4|14": ["SIZoTYcv_7k", "مع الدكتور حسام أبوالعطا استشاري جراحة التجميل والحروق كلية الطب جامعة عين شمس الجزيء السادس", "wa2ool1984", 3],
    "doctor|4|16": ["vZ05EChWfBw", "ما هو الفتق الإربي فى الأطفال وحديثي الولادة  | ا.د محمد مجدي البربري", "ا.د محمد البربري - جراحة الأطفال وحديثي الولادة", 3],
    "doctor|4|17": ["krygKrOXJmA", "Anatomy of female genital system || تمريض النساء والتوليد", "Dr Manar Sobhy", 2],
    "doctor|4|19": ["T_z7R1U2DO8", "انسداد قناة استاكيوس واسبابه المحتملة | اهلا يا دكتور  تخصص أمراض الأنف والأذن والحنجرة", "اهلا يادكتور", 3],
    "doctor|4|2": ["NVfJzooRFLY", "مدمــ رات الرئة والجهاز التنفسي والعلاج 👌", "دكتور جودة محمد عواد", 2],
    "doctor|4|20": ["GJSQq9g2d9Y", "تخطيط الدماغ و الاعصاب ....د. رامي الأتات استشاري أمراض المخ والأعصاب", "New Mowasat Hospital", 2],
    "doctor|4|21": ["ftbgcarkxS0", "الدحيح - الطب النفسي", "AJ+ كبريت", 2],
    "doctor|4|22": ["iAer6c8O1jk", "المليساء المعدية  مع د.  مجدي زايد عبد الله _ دكتور الجلدية والتناسلية بالمعادي", "3yadtty", 2],
    "doctor|4|23": ["nBiPEOut-X0", "الحاضر والمستقبل للأشعة التشخيصية والتداخلية مع أ.د حمدي إبراهيم | زيديات بودكاست | حلقة 60", "زيديات | مع عبدالرحمن الزيدي", 2],
    "doctor|4|24": ["9WYBuw_Gns8", "اختصاص التخدير والعناية المركزة | منصة تنافسي | محاضرة تجريبية 2027", "tanafusy iq", 3],
    "doctor|4|28": ["mooUGhbuboc", "الفرق بين العلاج الطبيعي و التأهيل ؟! فيديو هام جدا !!physical therapy or Rehabilitation", "Tarek Abdelhafez PT,DPT د. طارق عبدالحافظ", 2],
    "doctor|4|3": ["8EbR6C-Qsr0", "شرح الكبد و الجهاز الهضمي د. ضياء العوضي", "Mohammad Bataineh", 2],
    "doctor|4|4": ["Fb-SuqKT3p4", "ما هي الغدد الصماء", "سطور - Sotor", 2],
    "doctor|4|5": ["hADIOJryZK4", "أطباء عالهواء د.محمد عدنان خليفة د.مازن الكلى والمسالك البولية ح 11 ج5 - Doctors Live ep11pt5", "Mohammad Adnan Khalifeh", 2],
    "doctor|4|6": ["jW8appXLnBk", "أمراض الدم \"9\" فقر الدم المنجلي | دافيدسون بالعربي | Sickle cell anemia", "Macro Page", 2],
    "doctor|4|8": ["n5u_pmKU15k", "تخصص الأمراض المعدية😷 | Infectious diseases", "Medical intelligence | الذكاء الطبي", 2],
    "doctor|5|0": ["SktsKxTUgu0", "مدخل علم الفارماكولوجي: رحلة الدواء في الجسم (PK و PD وطرق إعطاء الدواء) | شرح بالسبورة", "الفارماكولجي بالمصري", 5],
    "doctor|5|1": ["42Mxg7c91A4", "المضادات الحيوية شرح بالعربي Antibiotics - Antimicrobial chemotherapy", "Elmicrobiologist الميكروبيولوجيست", 2],
    "doctor|5|3": ["d_3TJM4EwTI", "أهمية أدوية السيولة بعد عمليات القلب المفتوح", "KeyHole Heart Clinic | د. محمد الغنام لجراحة القلب", 2],
    "doctor|6|0": ["5qOFaA-9qLE", "Oral Medicine Case Sheet | طريقة أخذ التاريخ المرضي للمريض", "Dentity دينتيتي", 2],
    "doctor|6|3": ["ZUgOOHoVSKE", "ECG شرح بالعربي لرسم القلب", "Science Bites", 3],
    "doctor|6|5": ["k3e0fQ6ZdPM", "(4)- الإنعاش القلبي الرئوي للبالغين CPR for Adults - كورس الإسعافات الأولية SOS", "Alaa Makram Kharoub - علاء مكرم خروب", 2],
    "doctor|6|6": ["IRHVeMqFzT0", "مهارات التواصل مع المريض", "Jordan palliative", 2],
    "doctor|7|0": ["h7pqbfWHSSU", "أفضل تطبيق للحفظ و المراجعة ∥ شرح تطبيق انكي Anki الجزء(1)", "Tech Lab", 2],
    "doctor|7|2": ["8B7YQlaSFTw", "سوره الانفطار (خريطة ذهنية )", "بالقلم", 2],
    "doctor|9|1": ["d23Nb0f9onU", "كيف تختار تخصصك الجامعي - اختيار التخصص الجامعي للعام 2018 - الدكتور محمد بشارات", "قناة الدكتور محمد بشارات للتنمية البشرية", 2],
    "doctor|9|2": ["0mVdzbk0O6Y", "شروط التقدم للزمالة المصرية او البورد المصري ب اسمه الجديد 😇", "Dr. Mostafa Elkhwaas - د. مصطفى الخواص", 2],
    "drawing|0|0": ["oWz3U1OMY-s", "تعليم مسكة القلم. كيف امسك قلم الخط", "ايمن حامد خلاف - مهتم بفن الخط العربي", 2],
    "drawing|0|2": ["yDiOa0Hkp7w", "اساسيات الرسم | بارت ١| تعلم الرسم من الصفر للمبتدئين |  القيم والضوء والألوان", "Hope | هوب", 2],
    "drawing|2|0": ["X0JAAIeNP60", "تعلم الرسم الرقمي digital painting - استخدام درجات الألوان لاظهار الضوء و الظل", "Draw with Ahmad", 2],
    "editing|0|2": ["geAJ1LM5k9s", "تعرف علي أشكال المونتاج من حيث وصل اللقطات وترتيب المشاهد.", "مدرسة المونتاج - Montage School", 2],
    "editing|1|0": ["BImWfGSXg-Y", "تعلم أساسيات المونتاج - شرح برنامج دافنشى ريسولف المجاني - Davinci resolve", "Malek Etman - مالك عتمان", 2],
    "editing|1|3": ["eFgWqbGq-78", "اقوي برنامج مونتاج مجاني بديل adobe premiere !!!", "Computer_Abdo", 3],
    "editing|2|1": ["WQ-BxfU4GIc", "شرح كاب كات عملي: مونتاج فيديو قصير كامل من هاتفك", "فلوس أونلاين", 3],
    "employee|0|0": ["uRs8_EJqTFo", "اتعلم اكسل من الصفر للمبتدئين- الحلقه 1 - EXCEL from scratch", "Mohamed Al Assaal - اتعلم مع العسال", 3],
    "employee|0|1": ["3wJQcKFZ01Q", "حل امتحان ICDL أوفيس Word + Excel + PowerPoint | شرح عملي لكل الأسئلة 💻🔥", "MERIT Training And Information Technology", 4],
    "employee|0|2": ["RQj3Qlcwacs", "إدارة الوقت في زمن الـ AI! هذا النظام سيغير حياتك (دليلك للعمل العميق Deep work!)", "Python Arabic Community", 2],
    "employee|1|0": ["2peCshlvTSU", "الدرس 3: الإيميل المهني والتواصل | التسيير الإداري الرقمي بالدارجة – Hirfa Academy", "HIRFA ACADEMY", 3],
    "employee|1|1": ["7ZAP4UggsjE", "مهارات العمل الجماعي - مفهوم الفريق وأنواع فرق العمل", "إدراك للتعليم الإلكتروني", 2],
    "employee|2|0": ["YTetY4-V43Y", "١٤. مطابقة السيرة الذاتية مع متطلبات الوظيفة  Jobscan", "Scientisemia", 2],
    "employee|2|1": ["l7vA_mZI5NM", "مهارات المقابلة - Interviewing skills", "CETL Production Unit", 2],
    "employee|2|2": ["dQJ2oMirRQg", "عمل cv احترافي بنظام ATS لكل مهنة بطريقة احترافية ومجانية ١٠٠٪", "احمد علام - Ahmed Allam", 2],
    "eng-aero|0|0": ["zt7exFwzG10", "ما هي هندسة الفضاء وما مستقبل خريجيها وما هي رواتبهم ومجالات عملهم؟", "أنا مهندس I am an Engineer", 2],
    "eng-aero|1|0": ["fz-Ha9HNJUQ", "هندسة الطيران: كيف تُصان الطائرات العملاقة | بودكاست ديناميكا", "مهندس مختلف", 2],
    "eng-aero|2|0": ["zt7exFwzG10", "ما هي هندسة الفضاء وما مستقبل خريجيها وما هي رواتبهم ومجالات عملهم؟", "أنا مهندس I am an Engineer", 2],
    "eng-arch|0|1": ["az6S612SKHE", "دليلك الكامل لمادة التصميم المعماري كل ترم وكل مشروع", "Eid Architect - عيد المعماري", 2],
    "eng-arch|0|2": ["O8F9kWv7wZs", "كورس أونلاين | احتراف الرسم المعماري", "Rami Sketcher - معماري", 2],
    "eng-arch|3|0": ["6fOWnke6EM4", "Solidworks tutorial mechanical design- complete project_سوليدووركس بالعربي مشروع تصميم كامل -1", "Zaher Taleb (Mechanical design Engineer)", 2],
    "eng-bio|1|1": ["ME19bictKiw", "صف 6 فصل 2 جهاز 1 تكنولوجيا الأجهزة الطبية - تصميم ونشر موقع إلكتروني | كانفا", "1PTP", 3],
    "eng-bio|2|0": ["TMm9x3gd16Y", "المواد الحيوية (biomaterials )", "Eslam Lafi", 2],
    "eng-chem|0|0": ["BWNKDT24OHE", "(1) اساسيات الديناميكا الحرارية (Thermodynamics) لطلبة كلية الهندسة قسم ميكانيكا او كهرباء", "Dr Mohamed Gamal", 2],
    "eng-chem|1|0": ["lTf3trw03uM", "اساسيات انتقال الحرارة", "مركز الهندسة الكيميائية", 2],
    "eng-chem|1|1": ["wKzZ7dAFXWY", "Introduction to Mass Transfer | Engineering Lecture محاضرة مبادىء انتقال الكتلة", "Mostafa Abouelsoud", 2],
    "eng-chem|3|0": ["5jNykB---94", "تعرف علي قائمة السلامة فى غرفة العمليات | مستشفى العربي", "Elaraby Hospital", 2],
    "eng-civil|1|0": ["wcElHmobJ18", "Structural analysis I التحليل الإنشائي (هندسة مدنية)", " خصوصي اونلاين", 2],
    "eng-civil|1|1": ["uswKOG3eZ3Y", "الدرس الأول في الخرسانة المسلحة 3 تقني رياضي هندسة مدنية", "الأستاذ فيلالي الهندسة المدنية", 2],
    "eng-civil|1|2": ["Y5i4b1eWK5g", "قعدة مهندسين | الحلقة (25) | إزاي أدخل مجال المنشآت المعدنية بأسرع طريقة وإيه أهم شركات الاستيل ؟", "Benaa Online", 2],
    "eng-civil|2|0": ["up8zAnTY98c", "شرح معادلة تيرزاجي في تحليل قدرة التحمل للتربة  (Terzaghi formula) | ميكانيكا التربة والأساسات", "Hesham tarek", 2],
    "eng-civil|3|0": ["jSoSw7LQpQw", "تلعم قراءة المخططات المعمارية للمنازل | المهندس محمد عرب", "المهندس محمد عرب MOHAMAD ARAB", 2],
    "eng-elec|0|0": ["I2RcgfDc8vw", "تحليل الدوائر الكهربائية | الهندسة الكهربائية | أساسيات الكهرباء ", "Moosa TV", 2],
    "eng-elec|1|0": ["4eJMP9ZQ4ps", "020 إلكترونيات القدرة ببساطة: كيف تتحول الكهرباء وتتحكم فيها؟", "فولت و معرفة", 2],
    "eng-elec|1|1": ["rRCmmAH88-I", "المحاضرة الأولى من باب أساسيات الهندسة الكهربائية - الصف الثالث ثانوي (الآلات الكهربائية)", "دروس", 2],
    "eng-elec|2|0": ["tDEACDaiNfE", "محاضرة (9): تصميم حوامل الكابلات وشرح أنظمة التحكم في الإنارة والتكييف المركزي.", "Mohamed Emam", 2],
    "eng-elec|2|1": ["dlyisbYsINI", "نظام القضبان العمومية/شبكات النقل والتوزيع الكهربائية م: زياد اللبابنة", "Eng-ziad lababneh", 3],
    "eng-elec|3|1": ["FviPhFamXeQ", " دليلك المبسط لفهم الوحدة الأولى: السلامة الصناعية والمعدات الكهربائية ", "فولت و معرفة", 2],
    "eng-env|0|0": ["CbzA7oWfk6k", "كيفية معالجة المياه المستعملة", "Ona Officiel", 2],
    "eng-env|1|1": ["rHhLEPrKLLI", "الموضوع الأول: المواسير المستخدمة في شبكات المياه والصرف الصحي - مشروع الهندسة الصحية", "Mohamed Ashraf Halawa محمد أشرف", 3],
    "eng-env|2|0": ["bG2kJhLGbNc", "استقرار جودة الهواء في السعودية آخر ثلاثين يوماً", "العربية إف إم Alarabiya FM", 2],
    "eng-env|3|0": ["drhCLL7S6Wc", "شرح تصميم محطة مدمجة لمعالجة مياه الصرف العادمة Blackwater عن طريق Excel Sheet - وطبقاً للكود المصري", "Mohamed Ashraf Halawa محمد أشرف", 3],
    "eng-ind|1|1": ["_5SfwBuxLeU", "إدارة سلاسل التوريد SCM | بودكاست اوبريشن", "The Stage l ذا ستيج", 2],
    "eng-ind|2|1": ["hCHbV4tl6hI", "Poka-Yoke Explained | شرح Poka-Yoke بالتفصيل | أفضل أداة لمنع الأخطاء في Lean Six Sigma", "Ibrahim Lashin", 6],
    "eng-mat|0|0": ["SY7_Xyj4zd4", "1. Materials Technology & Metallurgy: Metals and Alloys - Arabic Lecture", "Innovate Academy", 2],
    "eng-mat|0|1": ["Ug6RIeJGDn8", "Mechanical properties of materials", "Taylor Sparks", 2],
    "eng-mat|1|0": ["-duYKUzHDpk", "المعالجة الحرارية", "abdallah kawaf", 2],
    "eng-mat|2|0": ["IGgIgb6qDR0", "Welding Processing (عمليات اللحام)", "Raheem Al-Sabur", 2],
    "eng-mech|0|0": ["BWNKDT24OHE", "(1) اساسيات الديناميكا الحرارية (Thermodynamics) لطلبة كلية الهندسة قسم ميكانيكا او كهرباء", "Dr Mohamed Gamal", 2],
    "eng-mech|0|1": ["4dgWkOFQvyE", "Fluid Statics 01 - Static Fluid Pressure - ميكانيكا الموائع", "Yasser El-Batawy ياسر البطاوى", 2],
    "eng-mech|0|2": ["B9T8W5rGDqU", "المحاضرة العاشرة طريقة التحليل الرسومي في انتقال الحرارة الحثي ثنائي الابعاد graphical method", "قناة الهندسة الميكانيكية العراقية", 2],
    "eng-mech|3|0": ["-gt_k7pm2ig", "أهم برامج التصميم في مجال الهندسة الميكانيكية  برنامج catia", "الهندسة الميكانيكية مع يوسف 1", 2],
    "eng-petr|1|0": ["-851DnPWhMM", "توضيح للمرحلة الرابعة هندسة النفط والتعدين جامعة الموصل قسم المكامن الجزء الأول", "المهندس ظاهر العداي", 2],
    "engineer|0|0": ["j80HAgpC-uk", "ورشة التفاضل والتكامل كاملة المنهج كامل في فيديو واحد | شرح ومراجعة شاملة | 3 ثانوي علمي رياضة 💥💥💥🔥🔥", "Eng.Rafeak Mousalam الرياضيات مع المهندس رفيق مسلم", 2],
    "engineer|0|2": ["f-N8Xy5626s", "مقدمة عن الرسم الهندسي والاسقاطات الهندسية ( plan - elevation - section ) الجزء الأول", "Joda Sketching", 2],
    "engineer|1|0": ["atSQ9e1O9QI", "هل الهندسة المدنية ليها مستقبل؟ | المهندس مصطفى عفيفي يجيب | من فعاليات مؤتمر الهندسة المدنية 2025", "Benaa Online", 2],
    "engineer|1|1": ["yW5IVsP0b7I", "الهندسة الميكانيكية | تخصص العباقرة", "بوصلة التخصّص", 2],
    "engineer|1|10": ["7wY6nL7eDuc", "وظائف الهندسة الطبية الحيوية  - مهندس الجودة", "الهندسة الطبية الحيوية بالعربي", 3],
    "engineer|1|11": ["AsEy10yjixg", "تقنيات هندسة المواد لمشرفي الدعم والصيانة Materials and Corrosions Engineering", "Mercury Training", 2],
    "engineer|1|2": ["uIMRhtl0f-E", "تعريف التخصصات | الهندسة الكهربائية - ُElectrical Engineering", "مبادرة ثراء", 2],
    "engineer|1|3": ["Kwx0qTDM2TM", "ما لا تعرفه عن الهندسة الكيميائية", "أنا مهندس I am an Engineer", 2],
    "engineer|1|4": ["g9qTCTxmYv4", "قسم الهندسة المعمارية في العراق 👷‍♂️| كل ما يخص القسم و الدراسة والتخصص و تعيين المهندس المعماري", "Smart Gate | الدكــتور عــــلي ", 2],
    "engineer|1|5": ["8ZvDDUnrP5o", "معلومات لازم تعرفها عن تخصص الهندسة الصناعية", "راكان علي", 2],
    "engineer|1|7": ["zt7exFwzG10", "ما هي هندسة الفضاء وما مستقبل خريجيها وما هي رواتبهم ومجالات عملهم؟", "أنا مهندس I am an Engineer", 2],
    "engineer|1|8": ["L-ZwYcXWLIU", "كلية هندسة البترول والتعدين: أدخلها ولا لأ وايه مميزاتها وعيوبها؟(2021)", "Amr Meligi | Petroleum Engineer", 3],
    "engineer|1|9": ["W0ROmuQ3Rp4", "تعرف على تخصص الهندسة البيئية مع م. خالد الخميس", "منصة #اكتشاف", 2],
    "engineer|2|1": ["euelHYDD-Ww", "كيف تكتب تقرير إداري باحتراف؟ | Professional Report Writing", "د. سامر عوض | مستشار إدارة وموارد بشرية", 2],
    "farmer|1|3": ["lV2I5N0iXL8", "ادارة الآفات والأمراض لمحاصيل الخضر والفاكهة", "دانية الزراعية | Dania agricultural", 2],
    "fitness|1|0": ["lrW4uuT-uVQ", "منظمة الصحة العالمية تجدد معارضتها للجرعات المعززة ضد كوفيد-19", "euronews (عــربي)", 2],
    "fitness|1|1": ["jPuNAxY_JM0", "BEST 3 DAY FULL BODY WORKOUT SPLIT | FULL WEEK GYM WORKOUT PLAN | ", "Workout Health and Fitness", 3],
    "fitness|3|0": ["WOVPERwXnNo", "متابعة التقدم في الجيم ازاي تقيس تقدمك وتفضل مستمر", "تجربة أونلاين", 2],
    "fitpro|1|1": ["asZBmcgetOc", "برنامج رياضي أسبوعي لاكتساب الوزن بناء على تجربتي الخاصة 🙋", "Sara PopFit", 2],
    "games|1|0": ["7tapssv3Hh8", "إنشاء أول مشروع وشرح نافذات يونيتي: تعلم Unity من الصفر للإحتراف", "OctuCode", 3],
    "games|1|2": ["ow5hlYceRNI", "Learn C# in one video تعلم سي شارب في فيديو واحد (ساعة ونصف)", "تكنو U", 2],
    "games|2|0": ["WjgdnDVzd40", "تعلم Godot 3D من الصفر 🔥 | اصنع أول لعبة 3D للمبتدئين خطوة بخطوة #1", "DevScreen | ديفسكرين", 3],
    "games|2|1": ["Tbg-kTYYk8M", "كيف تصنع أول لعبة لك اليوم ! | Godot", "سوب | Sop", 3],
    "games|2|2": ["_U64CGo30RI", "شرح لغة GDScript  - تصدير المتغيرات", "Arab GameDev", 2],
    "games|3|0": ["VWUawniSunE", "تعلم Unreal Engine من الصفر | شرح الواجهة وأساسيات البداية", "GX | UnrealEngine", 3],
    "games|3|1": ["c6qW2NP8TP4", "Unreal Engine 5 | Blueprint For Beginners (2026)", "Smart Poly", 2],
    "games|4|1": ["fsQNO5eXih0", "🔥 كيف تنشر لعبتك على itch.io خطوة بخطوة (للمبتدئين)", "𝕊𝕊_ℙℝ𝕆.𝟜𝟜𝟜", 2],
    "games|4|2": ["vVJJfJLIvL4", "python projects - tic tac toe X O game | عمل لعبة كاملة بلغة بايثون", "كورسات في البرمجة - Korsat X Parmaga", 2],
    "graphic|0|0": ["VI30KjNWJ10", "اساسيات التصميم ( العناصر والمبادئ ) في فديو واحد / المحاضره 2", "Aya Ebrahim ", 2],
    "graphic|1|0": ["n1kQSCC67tI", "01 - شرح برنامج اليستريتور للتصميم وتدريب على تصميم السوشيال ميديا 2021 - Adobe illustrator Course", "mohd shaban محمد شعبان", 2],
    "graphic|1|1": ["Yd01lGn8AbM", "من مبتدء إلى محترف في دمج الصور وتصحيح الالوان بالفوتوشوب ! Color matching in photoshop", "Nour Design", 3],
    "graphic|1|2": ["bTWhtAh-YlE", "شرح فيجما Figma في 25 دقيقة | تعلم تصميم واجهات المستخدم [ Figma Crash Course 2023 ]", "هفيدك تك - Hafedktech", 3],
    "graphic|2|1": ["trMVZ3KTeak", "تصميم بوستات سوشيال ميديا احترافية باستخدام Grid في فوتوشوب | دليل شامل 2025", "Wael Graphics", 2],
    "islam|0|2": ["6g-I2D04eLQ", "الفرق بين المصدر واسم المصدر", "كيف تتقن اللغة العربية ", 2],
    "islam|1|1": ["atPlyoezsys", "أحكام النون والميم (١) ( كتاب المنير في أحكام التجويد ) شرح خادم القرآن الكريم علاء معن نصيرات", "علوم القرآن الكريم والسنة النبوية", 4],
    "islam|2|1": ["9bNpCOJeZWo", "[37] أهمية تفسير الإمام ابن كثير - الشيخ صالح الفوزان", "العلامة الدكتور صالح الفوزان", 2],
    "islam|2|2": ["_cT23Q8-SIQ", "1 - تفسير البسملة | شرح تفسير السعدي | الشيخ #صالح_العصيمي", "قطوف العصيمي", 2],
    "islam|2|3": ["ylg0d_EzKFg", "التعليق على تفسير الطبري الدرس [01] - مقدمة تفسير الطبري", "مركز تفسير للدراسات القرآنية", 2],
    "islam|3|0": ["0GDlJX2r4q4", "أكاذيب صحيح البخاري I وثائقي I حقيقة البخاري ومسلم !", "عبداللطيف +", 2],
    "islam|3|1": ["tWosIC6YbUQ", "الصف الحادي عشر - التربية الإسلامية - 6  أصحاب السنن الأربعة", "مدرسة التميز النموذجية AltamayouzSChool", 2],
    "islam|3|2": ["cmZYQJ6hRUE", "الحكم على الحديث يحتاج الى اتقان # د.عدنان ابراهيم", "إقرأ ۞ iRead", 2],
    "islam|4|0": ["4nvLyb7P34I", "دورة شرح أصول الإيمان: (المقدمة).", "أيمن خطاب", 2],
    "islam|4|2": ["4rNq-yZc95o", "مختصر قواعد الأسماء والصفات | قراءة عبد الله الزوري", "فوائد علمية للشيخ د. عبد المحسن القاسم", 2],
    "islam|5|2": ["vtXlK4hQj6o", "شرح كتاب الصيام والزكاة من كتاب اخصر المختصرات للشيخ د علي الوسمي", "جامع سعد الشلاحي", 2],
    "islam|5|3": ["GGOihx9UiRs", "من أحكام الحج والعمرة منهج الدين الجديد ثانية إعدادي الترم الثاني 2026", "Mr. Osama Aboelsoud", 2],
    "islam|7|0": ["1Oa8kcbN1iI", "155 - 155 هل فعلا علم النحو علم صعب وليس بسهل؟ شرح الآجرومية - ابن عثيمين", "فضيلة الشيخ محمد بن صالح العثيمين", 2],
    "islam|7|2": ["c2C4MXxuoEY", "310- مفردات القرآن - شرح الإتقان في علوم القرآن", "Dr. Yosry Gabr أ.د. يسري جبر ", 2],
    "islam|8|0": ["M0u5D9jax7M", "وداعا كتب ال PDF || تطبيق المكتبة الشاملة مع رابط التحميل || هل نستغني عن الكتب الورقية ؟؟", "سامح الجنداوي ( القناة الرسمية )", 2],
    "islam|8|2": ["0rfkjP-bG7U", "1—الآداب الشرعية الكبرى—ابن مفلح — تحقيق وائل زهران — حاتم الدسوقي", "برنامج الخزانة", 2],
    "med-allied|0|1": ["_01miXpeyEg", "كلية طب الأسنان 🦷 | شرح التخصصات الجامعية 🎓 | د إياد سحلول 👤 | منصة لبيب التعليمية 📱", "منصة لبيب | Labib Platform ", 2],
    "med-allied|1|2": ["IlrzM4Xmgf8", "العلاج الوظيفي والتأهيل مع أ.مصعب عزيز | بودكاست مِشكاة", "Physiocast | فيزيوكاست", 2],
    "med-allied|1|3": ["EmI8I1UIZYU", "شرح جهاز العلاج الطبيعي بالنبضات الكهربائيه - هيلث ترونيك", "الهندسية جروب eng group ", 2],
    "med-anes-er|0|1": ["6zkYrwYQcRg", "oropharyngeal airway    فتح مجرى الهواء الفموي البلعومي", "مهارات تمريض العناية المركزة Critical RN Skills", 2],
    "med-anes-er|1|1": ["UhKWjY3sLNU", "شرح جهاز التنفس الصناعي | (MV) الجزء الأول - EgyNursology", "إيجي نيرسولوجي - EgyNursology", 2],
    "med-anes-er|2|0": ["aw5hZ0yVEWk", "كيفية تصنيف حالات الطوارئ HOW TO DO TRIAGING . TRIAGING LEVELS , PATIENT TRIAGING, TRIAGE", "NURSE NOTE 1", 2],
    "med-anes-er|2|1": ["r2FjOmHtPpQ", "الاسعافات الاولية الحلقة الاولى | الانعاش القلبي الرئوي CPR", "Dr Amr Elbaraky د.عمرو البركي", 4],
    "med-derm|0|0": ["xTTr7W4G26w", "الدرس الثاني : تشريح الجلد | Skin and Fascia | General Anatomy", "Dentity دينتيتي", 2],
    "med-derm|0|2": ["EQOi0KDRlGA", "الدكتور | اهم الأمراض الجلدية الأكثر شيوعا في الصيف وطرق العلاج مع دكتور فايق موريس", "القاهرة والناس", 2],
    "med-derm|2|0": ["l6IhqIVGPNU", "كورسات ليزر | laser course | كورس تجميل غير جراحي | دراسة التجميل غير الجراحي | تخصص ليزر", "gate academy", 2],
    "med-derm|2|1": ["CUAMRKNE8Qs", "الدليل الكامل للعناية بالبشرة - روتين العناية بالبشرة من الالف الي الياء (بالتفصيل وطريقة الاستخدام)", "Doctor Ayman", 2],
    "med-family|0|1": ["zhSlgFifKJY", "ساعة صباح .. ضرورة الفحص الطبي الدوري الشامل", "Aljazeera Mubasher - الجزيرة مباشر", 2],
    "med-internal|0|3": ["nk2ZeIPQwqw", "قراءة تحليل البول الكامل بالتفصيل بشرح بسيط Urine analysis", "تبسيط التمريض / Easy Nursology", 2],
    "med-internal|1|0": ["z2hN9Ci9bPU", "First chapter, internal medicine, angina Pectoris طب باطنة الباب الاول أمراض القلب والأوعية الدموية ", "Nursing Science, Dr Nora ", 2],
    "med-internal|1|2": ["FLqEOeZCSDA", "الجهاز الهضمي || مصطلحات طبيه المستوي الاول", "المختصر المفيد", 2],
    "med-neuro-psych|0|0": ["UYD7ezNd36o", "تشريح أجزاء الدماغ || [ 6 ]فصوص المخ cerebral lobes", "المختصر المفيد", 2],
    "med-neuro-psych|1|1": ["tEhJYe8ICyM", "السكتة الدماغية .. كيف تحدث وما هي علامات الإصابة بها وكيف يمكن علاجها؟", "العربي - أخبار ", 2],
    "med-neuro-psych|2|0": ["gqKlZj4QUkc", "فيتامينات لعلاج الاكتئاب والقلق والتوتر والفزعة | أهم الفيتامينات والمعادن لصحة الأعصاب والمزاج", "د. محمود الرجاج Dr.Mahmoud Alraggag", 2],
    "med-obgyn|0|0": ["PIn-givpaE0", "الدحيح | الدورة الشهرية", "New Media Academy Life ", 2],
    "med-obgyn|0|2": ["AN0kBYYq_Xk", "طريقة حساب أسابيع الحمل", "سطور - Sotor", 2],
    "med-obgyn|1|0": ["AoZxZpwEiTk", "تمريض النساء والتوليد | مضاعفات الحمل | الباب الثالث - الجزء 3", "AL Helal Academy", 2],
    "med-obgyn|1|1": ["RiBUqLyOcgU", "شرح LCG * Labour Care Guide * دليل رعاية الولادة", "منصة ارتقِ الطبية", 2],
    "med-obgyn|2|0": ["ey9ui5j3gsQ", "تعرف على طرق الكشف عن تكيس المبايض وأهم أعراضه مع د. ميساء دكنش (أخصائية أمراض النساء والتوليد)", "AL Tadawi ", 2],
    "med-obgyn|2|1": ["Da-Q5iZuvZk", "أورام بطانة الرحم - د. ميساء الحسيني", "King Hussein Cancer Foundation and Center", 2],
    "med-ortho|0|0": ["lxCoCAcPmZM", "Skeletal muscle anatomy introduction", "Sam Webster", 2],
    "med-ortho|0|2": ["bykECyNyazQ", "أنواع الكسور وكيف يلتئم العظام || TYPES OF FRACTURES", "المختصر المفيد", 2],
    "med-ortho|1|1": ["tJJpX9fW2e0", "آلام أسفل الظهر بسبب خشونه المفاصل الوجهية: القاتل الصامت لألم الظهر", "قناة وداعًا للألم (قناة طبية تثقيفية للعامة)", 2],
    "med-ortho|1|2": ["lPVoPnjFXis", "أسباب وأعراض هشاشة العظام وكيفية علاجها", "سطور - Sotor", 2],
    "med-ortho|2|0": ["EnTiA4qjfVo", "MRI spine ,disc prolapse  كيفية قراءة أشعة الرنين المغناطيسي  للعمود الفقري", "دكتور محمود هدهود عظام وعمود فقريMahmoud Hadhoud ", 2],
    "med-ortho|2|2": ["yrRhxuOH8kI", "Tibial Plateau Injury Rehab Exercises  Weeks 2 through 6 Post-Surgery", "AmericanPTstuttgart", 2],
    "med-peds|0|0": ["MiW16SoN1RA", "مراحل النمو والتطور عند الأطفال حسب منهج المونتيسوري", "مريم شفيق - شمس المونتيسوري", 3],
    "med-peds|0|2": ["jTU2py-vKqM", "مستحيل بعد كده تتلغبط فى جدول التطعيمات الاجباريه للاطفال Mr Mahmoud Aboutaleb أخصائي العيال", "أخصائي تعليم التمريض ", 2],
    "med-peds|1|0": ["usQVi8WjxLI", "Pediatric Respiratory Tract Infections | امراض الجهاز التنفسي في الاطفال", "All Aspects", 2],
    "med-peds|1|1": ["8Ulk4s0I5-A", "الإسهال والجفاف", "Alaa Kassem", 2],
    "med-peds|2|0": ["OIYZlnEjhqU", "الحدبة المصلية الدموية الرأسية عند الأطفال حديثي الولادة مع د.رولانا", "kids clinic with Dr.Rolana Ali", 2],
    "med-rad-path|0|1": ["76Du9HMLTIY", ": \"كيفية التصوير الإشعاعي للركبة: الأشعة السينية والتصوير المقطعي والرنين المغناطيسي\"", "Salama Saber CT MR X_RAY", 2],
    "med-rad-path|0|2": ["3L2C8aS17NU", "متى يكون الطب النووي الخيار الأدق؟ - لقاء مع د. أشجان كاسب", "برنامج سيدتي", 2],
    "med-rad-path|1|0": ["1M7VJLVr_bA", "CBC ازاى تقرا تحليل صورة الدم الكاملة", "طبيب الباطنة العامة", 2],
    "med-surg|0|1": ["mfNzFStHHdY", "مقدمة تعريفية عن أجهزة التعقيم ومكافحة العدوى ما لا تريد المستشفيات أن تعرفه!", "Techno Medical", 3],
    "med-surg|0|2": ["Cex-7G1PZKM", "تقييم المريض قبل العملية Preoperative assessment  - الجزء 1", "تخدير وفارما - خالد العايد", 3],
    "med-surg|1|1": ["E3bPyWdM-Ng", "عملية استئصال الغدة الدرقية وكل ما تريد معرفته عن مدتها واجراءتها  ومضاعفاتها ونصائح بعد العملية", "Doctor Shater I دكتور شاطر", 2],
    "med-surg|1|2": ["5ZZfywCbg2U", "الفرق بين جراحات المناظير و مناظير الجهاز الهضمي مع دكتور هادي الأسمر | Medicazone", "Medicazone", 2],
    "merchant|1|0": ["PYpk48mUcus", "Lhadra Fe Terrain Episode 3 ( كيفاش درنا تسعير المنتج)", "Ismail Rouji", 2],
    "ml|0|1": ["HDOppwiJzKc", "Linear Algebra for Machine Learning || الجبر الخطي لتعلم الآلة", "Elgouhary AI", 2],
    "ml|1|0": ["HFvW6Nf-3IE", "شرح مكتبة Numpy للمبتدئين (الجزء 1): ماهي مكتبة Numpy | ابدأ صح❗️", "Pythonic", 2],
    "ml|2|1": ["EQuD4iVF5KI", "3.7-Data Splitting in Scikit Learn - تقسيم الداتا فى مكتبة السايكت ليرن", "Dr. Ahmed Yousry", 2],
    "ml|2|2": ["kg-A6xNHzpU", "Overfitting And Underfitting | شرح عربي", "Ahmad Alseirafi", 2],
    "ml|3|0": ["rQSay6FwEj8", "Introduction to Linear Regression | شرح الانحدار الخطي (بالعربي)", "بالعربي ML", 2],
    "ml|3|3": ["xiFWo_T85Og", "شرح الشبكات العصبية الاصطناعية مع مثال | Artificial Neural Networks (ANN)", "Data Joy | متعة البيانات", 2],
    "motion|0|2": ["N-tvWkt600A", "كورس: فن الستوري بورد ومبادئ إخراج الفيديو والأنيميشن (فيديو تعريفي) ـ", "TaherART عالم طاهر آرت", 2],
    "motion|2|2": ["O_WIgVMWpZY", "كيفية تصميم لوجو متحرك إحترافي على Canva | فى 5 دقائق و بدون أى خبرة فى التصميم", "اعرف تفهم", 2],
    "music|0|1": ["Oxi2ra0ApqY", "شرح كيفيه صناعه السلالم والكوردات لكل اعمالك ببرنامج fl studio", "Egy Tutorial", 2],
    "music|1|0": ["f7Z_HZ6RrQw", "ابلتون للمبتدئين باللغة العربية Ableton Live / هيا بنا نبدأ", "MANTRA STUDIO♬", 2],
    "networks|0|1": ["MfNheIcKCmM", "شرح ال TCP/IP بالتفصيل والفرق بينه و بين OSI Model", "IT Dose", 6],
    "networks|0|2": ["5c4-O4zPfvs", "CCNA الدرس الثاني | الأجهزة وأنواع الشبكات والكابلات والبورتات بالعربي", "Fawzy Tech", 2],
    "networks|0|3": ["zjmHvjHscz0", "مقدمة في Cisco Packet Tracer  وبناء شبكة", "IT Dose", 4],
    "networks|1|0": ["LCTZ1kJvC70", "شرح ال subnetting خطوة بخطوة - ازاي تقسم الشبكة ذي المحترفين- جزء ١", "IT Dose", 2],
    "networks|1|1": ["nSFqzh-KU0E", "شرح Network Address Translation (NAT) | شرح عملي Static, Dynamic, PAT (Overloading) | الجزء الثاني", "MrALSHABIB", 2],
    "networks|1|2": ["mdEM1FFRPng", "22- CompTIA Network+ | IPv6 شرح بروتوكول", "Sameh Ramadan Tech", 2],
    "networks|2|0": ["Axvfpa3zjr4", "VLAN e TRUNK (Part1) أجي تفهم مزياااااان", "LKHIR F SHARE 🇲🇦", 4],
    "networks|2|1": ["pl_8vmWV9pw", "أبسط شرح للراوتنج Routing | الفرق بين Static Routing و Dynamic Routing", "IT Dose", 4],
    "networks|2|2": ["7n5ZrDwqNcU", "شرح تفصيلي لل OSPF - أهم بروتوكول في الشبكات", "IT Dose", 2],
    "networks|2|3": ["cmIE0nmLBEU", "شبكات شرح خدمات HTTP/DNS/DHCP على محاكي Cisco", "عباس مضر عباس", 4],
    "networks|3|0": ["q7SNYQSDnWo", "شرح موضوع port security أو حماية المنافذ", "سايبر خليل | Cyber Khalil", 4],
    "networks|3|3": ["3xgrM0ft6ig", "شرح Wireshark عملي | فهم حركة البيانات داخل الشبكات", "STY IT", 3],
    "networks|4|0": ["xvvYc7vMJ6I", "مقدمة احترافية لتعلم الشبكات من الصفر | Network+ N10-009", "UCYBERS", 2],
    "networks|4|1": ["6QgVj0Y2eD8", "شرح بالعربى ملخص كورس CCNA - مفاتيح الحياة", "مفاتيح الحياة", 2],
    "office|1|0": ["dxq8lPcmwyk", "شرح برنامج وورد كاامل بكل سهولة - How to use Word 2023", "جيل تكس - Geel Techs", 2],
    "office|1|1": ["93kWwM76QY8", "طريقة ادارة المصادر\"المراجع \" في برنامج وورد Word", "غادة بنت مساعد", 3],
    "office|2|0": ["urlG0Hr4frk", "Google Sheets -  دليلك لتعلم جوجل شيت من البداية للإحتراف", "Nology - نولوجي", 4],
    "office|2|1": ["UOr3R-PbNWs", "2. Google Docs Tutorial Live: Create & Format Documents", "GBG Analytics", 2],
    "photoedit|1|2": ["TrsE6ZqMAQE", "شرح Remove Tool في Photoshop 2027 🔥 | إزالة العناصر والظلال والانعكاسات بالذكاء الاصطناعي", "Mohammed Madieh", 2],
    "photoedit|2|0": ["kh0GPNhyRaQ", "بديل مجاني للفوتوشوب | شرح GIMP كامل", "حقيبة مصممين ", 3],
    "plumber|0|0": ["jSoSw7LQpQw", "تلعم قراءة المخططات المعمارية للمنازل | المهندس محمد عرب", "المهندس محمد عرب MOHAMAD ARAB", 2],
    "plumber|1|1": ["9jNGwt_AuQA", "الصرف الصحي: لماذا الميل والتهوية مهمان؟", "عالم الصغار", 2],
    "plumber|2|1": ["JaFyEMh44gQ", "لا تبدأ البيع قبل أن تقرر السعر الصحيح ! - أهم ما يجب معرفته عن التسعير -  ثابت حجازي", "الدكتور ثابت حجازي Dr. Thabit Hejazi", 2],
    "plumber|2|2": ["ASonJDyEoxk", "تركيب وتثبيت القاعدة الإفرنجي من البداية للنهاية ✔️ بدون سباك (شرح عملي كامل)", "سباك محترف | Professional Plumber", 2],
    "programming|0|2": ["ACOiGZoqC8w", "[Arabic] Learn Git & GitHub #01 - Whats Git & GitHub & Why U Should Learn Part 1", "Elzero Web School", 3],
    "programming|1|1": ["vUkhZyiETTI", "3.Mastering CSS Design: Borders, Margins, Padding, Height/Width, and Box Model Explained شرح بالعربي", "كورس في الخمسينة", 2],
    "programming|2|1": ["GJHhiw7vCXo", "تعلم Javascript بالعربي 2025 | #11 |  شرح الاحداث في Javascript DOM | احداث click, change وغيره", "جمال محفل Jamal Mohafil", 2],
    "programming|3|0": ["ztEtLzzUYPY", "شرح كل مفاهيم الريأكت في 12 دقيقة |  React js in Arabic", "كورسات في البرمجة - Korsat X Parmaga", 2],
    "programming|3|1": ["Pk3hhCJG2Dk", "تعلم Tailwind CSS في مقطع واحد", "أكاديمية ترميز", 4],
    "programming|3|2": ["ipBw3f6kaMg", "تايبسكريبت في 15 دقيقة | Typescript in 15 mins", "Yehia Tech يحيى تك", 2],
    "programming|3|3": ["LG7ff9TVWjM", "كورس node js في ٣ ساعات | شرح نظري و تطبيقي |  Node JS - MongoDB - Express - API - Postman", "أكاديمية ترميز", 2],
    "programming|4|0": ["CZiLTQ9ezlg", "تثبيت SQL Server 2025 وSSMS خطوة بخطوة | شرح كامل للمبتدئين بالعربي", "Dev with Darwish – AI, Cloud, ML Simplified", 2],
    "programming|4|1": ["1Sb2wC7S5Rw", "الفرق بين قواعد البيانات SQL و NoSQL", "أكاديمية حسوب", 3],
    "programming|4|2": ["yRkE-1Lq0qo", "دوكر في 5 دقائق | Docker in 5 mins", "Yehia Tech يحيى تك", 2],
    "seo|0|2": ["VPYkKYSCMxQ", "كورس SEO من الصفر | الدرس الثاني: إزاي تتصدر نتائج البحث؟ شرح صفحة SERP بالتفصيل 📈", " محمد دسوقي", 3],
    "seo|1|0": ["7FXzAcS1G8A", "كيفية عمل جوجل في الزحف والفهرسة : تعلم سيو بالعربي : نديم حدادين", "اكاديمية السيو العربي - Arabic SEO Academy", 2],
    "seo|1|1": ["42qeuUlOXCY", "شرح كامل جوجل سيرش كونسول في فيديو واحد | Google Search Console", "Karim Toulba", 4],
    "seo|1|2": ["i1Z3gMNfRBE", "شرح Google Search Console 2026 | إنشاء Sitemap + ملف Robots.txt خطوة بخطوة", "Baher Hafez | باهر حافظ", 4],
    "seo|2|1": ["yQd0faPDnN4", "This Simple Canonical Tag Change Increased SEO Traffic by 22%", "Edward Sturm", 2],
    "seo|2|2": ["gPuXQxaoc2M", "ازاي تقرأ نتائج Google PageSpeed Insights؟ وشرح كل قياس من قياسات Core Web Vitals", "Ahmed Nagdy - أحمد نجدي", 6],
    "seo|3|0": ["PrhBMo0tHAs", "البحث عن الكلمات المفتاحية keyword research - كورس سيو كامل seo full course", "عالم السيو | SEO World", 2],
    "seo|3|3": ["OFhxN_4zHO0", "الـSEO للذكاء الاصطناعي بكليك | SEO 101", "Walid Taha", 4],
    "seo|4|0": ["SR_hvPol4fU", "دورة SEO بالمجان الجزء 7 (Backlinks 1)", "ADIL OUTLIT | عادل اتليت", 2],
    "student|0|0": ["5otrfYS-3vY", "حل تقييم الوحدة الأولى من الكتاب المدرسي ⚡️ رياضيات تالتة إعدادي 2027", "مستر محمد حسين (رياضيات)", 2],
    "student|0|9": ["QxspTwTZ8SY", "شرح الدرس الثاني الوحدة التانية| صمود الشعب المصري ومقاومة الاحتلال| تاريخ وطني تانية بكالوريا 2027✅", "صاحب الكنز  -  Mohamed Elfakey", 8],
    "student|0|10": ["v-hwOM4Q0Cs", "ثورة 23 يوليو 1952 والتحولات الكبرى في مصر| الدرس التالت الوحدة التانية تانية بكالوريا 2027 | الدهبي", "مستر احمد الدهبي - mr. ahmed eldahaby", 6],
    "student|0|11": ["HFfvFq9rmJw", "الهوية الوطنية في مواجهة الاستعمار الجديد | الدرس الرابع الوحدة التانية تاريخ تانية بكالوريا 2027", "مستر احمد الدهبي - mr. ahmed eldahaby", 7],
    "student|0|12": ["ppPUMQOnh-g", "تاريخ | تانية بكالوريا | الوحدة 3 - الدرس 1 | حركات ضد الاحتلال الفرنسي والإيطالي في العالم العربي", "دروسى كاملة", 7],
    "student|0|13": ["MgsAtuAhwrM", "حركات التحرر الوطني ضد الاحتلال البريطاني والإسباني | الدرس الثاني الوحدة الثالثة | تاريخ بكالوريا", "مستر أحمد ربيع فى التاريخ والجغرافيا", 9],
    "student|0|14": ["X4-dPu1Lf8Y", "حركات التحرر الوطني في العالم العرب |الدرس الأول الوحدة الثالثة|تاريخ 2 بكالوريا 2027|مستر أحمد ربيع", "مستر أحمد ربيع فى التاريخ والجغرافيا", 4],
    "student|0|15": ["X4-dPu1Lf8Y", "حركات التحرر الوطني في العالم العرب |الدرس الأول الوحدة الثالثة|تاريخ 2 بكالوريا 2027|مستر أحمد ربيع", "مستر أحمد ربيع فى التاريخ والجغرافيا", 5],
    "student|0|16": ["saYVbgdn3VU", "الدحيح - الحرب العالمية الأولى", "AJ+ كبريت", 3],
    "student|0|17": ["QYwrowgCquw", "الحرب العالمية الأولى باختصار", " حسين عبدالله Hussain Abdullah", 3],
    "student|0|18": ["QYwrowgCquw", "الحرب العالمية الأولى باختصار", " حسين عبدالله Hussain Abdullah", 3],
    "student|0|1": ["4i7yuT_LMbI", "مراجعة الوحدة الثانية كاملة 🔥 تاريخ تانية بكالوريا 2027 | من الاحتلال إلى حروب الجيل الرابع", "الاكمل في التاريخ", 2],
    "student|0|19": ["QYwrowgCquw", "الحرب العالمية الأولى باختصار", " حسين عبدالله Hussain Abdullah", 3],
    "student|0|21": ["3AYsAJNxMBE", "مصر والقضية الفلسطينية للصف الثالث الإعدادى | الجزء 2 | دراسات اجتماعية", "مستر عطا زكى شحتو", 2],
    "student|0|23": ["epPHV8Uaptg", "دراسات تالتة اعدادي الترم التاني | الوحدة التالتة | الدرس الرابع - مصر و الصراع العربي الاسرائيلي", "ASHRA7LY - اشرحلي", 3],
    "student|0|25": ["ts4Csh9KmvY", "أخيرًا... شرح قواعد منهج تالتة إعدادي 2026 الجديد | الوحدة الأولى Personal Identity | الدرس 2 🚀", "مستر عمرو رجب", 2],
    "student|0|2": ["BgThXe6Ms0U", "حل أسئلة الكتاب المدرسي دراسات اجتماعية | الوحدة الثانية | الصف الثالث الإعدادي | منهج جديد 2027", "محمد ربيع \" المؤرخ العالمي\"", 3],
    "student|0|3": ["7WH9YYQU-6g", "2009 خطة المكثف وجدول مراجعة ليالي الامتحان #الدكتور_خالد_الدعجة", "الدكتور خالد الدعجة - انجليزي", 2],
    "student|0|4": ["5spWEtFTBJk", "مراجعة الدرس الأول - بناء الدولة المصرية واستمرارها عبر التاريخ - تانية بكالوريا - تاريخ وطني 2027", "Mohamed Tolba - القيصر محمد طلبة ", 7],
    "student|0|5": ["QdNwSsVB19A", "شرح الدرس الثاني الدولة المصرية القديمة ومقاومة الاحتلال | تاريخ تانية ثانوي بكالوريا 2027", "مستر مصطفي ناصر ( الانصاري ) - MR MOSTAFA NASSER", 7],
    "student|0|6": ["xwFJhz6izns", "تاريخ تانية بكالوريا | الدرس الثالث التحولات في مصر خلال العصر الوسيط | الصف الثاني بكالوريا ٢٠٢٧", "Mahmoud Abdelhady - محمود عبدالهادي ", 5],
    "student|0|7": ["2vTiOSkDZ2U", "الدرس الرابع | الوحدة الاولي | التحولات الكبرى في العصر الحديث | تاريخ تانية بكالوريا 2027 | الدهبي", "مستر احمد الدهبي - mr. ahmed eldahaby", 7],
    "student|0|8": ["g004nd6EJtM", "سياسات الاحتلال في العصر الحديث | الدرس الاول الوحدة التانية تاريخ تانية بكالوريا 2027 | الدهبي", "مستر احمد الدهبي - mr. ahmed eldahaby", 7],
    "student|1|0": ["fJa6BA3DUJI", "شرح الأسماء الخمسة | الوحدة الأولى | تانية بكالوريا 2027", "أحمد عيد", 4],
    "student|1|9": ["3G7oSGVeJP8", "اللغة العربية | الصف الثاني الثانوي (البكالوريا) | الوحدة 2 | الدرس الثالث | أثر الكلمة وحفظ اللسان", "دروسى كاملة", 6],
    "student|1|10": ["V6vxZ9aSsEo", "اللغة العربية | الصف الثاني بكالوريا | الوحدة 3 | الدرس الأول | حقوق الإنسان بين العالمية والخصوصية", "دروسى كاملة", 7],
    "student|1|11": ["uyzuIaJeJIA", "اللغة العربية | الصف الثاني الثانوي (البكالوريا) | الوحدة الثالثة | الدرس الثاني | الحرية الفكرية", "دروسى كاملة", 5],
    "student|1|12": ["Zm9l_kbpqrE", "اللغة العربية | الصف الثاني بكالوريا | الوحدة الثالثة | الدرس الثالث | نص شعري | يا أخي الإنسان", "دروسى كاملة", 4],
    "student|1|13": ["8Nu7-UTKszc", "شرح درس محمد علي وبناء الدولة الحديثة في مصر | الدرس التاني| دراسات تالته اعدادي المنهج الجديد 2027", "Mr. Seif Elwaly_م.سيف الوالي ", 4],
    "student|1|14": ["QTOvG020QOA", "الوحدة الأولى | الدرس الأول | نص استماع: مصر مهد العلم | د.احمد زويل | ا.متولي حسين", "مدرسة العائلة المصرية", 2],
    "student|1|15": ["F05tiiMzUi4", "تدريب سريع على قصيدة(أهواك يا وطني)من ديوان نهر الحقيقة للصف الثالث الثانوي", "النبراس #محمد -إسماعيل", 2],
    "student|1|17": ["5vlB_fHZNWY", "أداء الأمانة والعدل بين الناس | الدرس الأول | تفسير | الصف الثاني الإعدادي الازهري .", "المواد الشرعية مع مس إسلام.", 2],
    "student|1|18": ["_gwvbURzSWY", "دين الصف الثالث دعوة سيدنا محمد صلى الله عليه وسلم الناس إلى الاسلام الوحدة الثالثة الدرس الثاني", " اريج الريحاني للمنهاج الاردني", 4],
    "student|1|1": ["yQNszhrGDco", "ورشة حل على الوحدة التانية عربي تانية بكالوريا 2027 🔥|  حل اسئلة سلطان الكلمة الرقمية | مسترعلي سيد", "افهمها صح مع علي سيد ", 4],
    "student|1|19": ["PIARAuUs4W8", "برمجه اولي ثانوي | الوحدة السادسة الدرس الرابع | شرح درس التمثيل الرقمي لأحرف", "Mr Said El Sayed - ذاكرلي برمجة", 2],
    "student|1|20": ["c7inqoR0B5I", "الثقافة المالية الصف السابع حل أسئِلة الدرس الثاني صفحة 18 الفصل الاول استخدامات المال ", "Bilal Academy", 3],
    "student|1|22": ["b4XhdzBL92g", "الأسماء الخمسة ( إعرابها وشروطها ) شرح وتدريبات", "أ. معوض عبدالتواب", 2],
    "student|1|23": ["y6L82sxDGKs", "الممنوع من الصرف كاملًا | شرح شامل من كتاب الامتحان | الصف الثاني بكالوريا نحو", "أ. محمود قنصل", 2],
    "student|1|25": ["VroQ1H4mJdQ", "حروف العطف ومعانيها | الصف الثاني عشر | النحو", "Madrasa", 2],
    "student|1|26": ["-XjkgW6hX2o", "قصة حكايات الغريب تانية ثانوي بكالوريا | للكاتب جمال الغيطاني وأهم أسئلة الامتحان", "دروس عربية", 2],
    "student|1|27": ["20atHOu5pbs", "رواية عودة الروح لتوفيق الحكيم 2ث بكالوريا", "أ/كريم عاشور ـ افهم العربي صح للثانوية والبكالوريا", 3],
    "student|1|28": ["2scI7AcgzYU", "كفاح طيبة وعبقرية نجيب محفوظ.  لطلاب البكالوريا  حل وشرح تدريبات  الأضواء  ص ٤٧ للعام ٢٠٢٧", "ا. عصام جابر اللغة العربية ", 3],
    "student|1|2": ["_-f8JiJ3KlE", "النعت والبدل والفرق بينهما | شرح وحل تدريبات | عربي تانية ثانوي 2027", "بكالوريا عربي | الصف الثاني", 2],
    "student|1|29": ["fJfw6mTHOZ0", "الأرض مش مجرد تراب.. دي كرامة وعمر | شرح رواية الأرض | عبد الرحمن الشرقاوي الصف الثاني بكالوريا ", "دليلك في اللغة العربية _محمد سعيد", 3],
    "student|1|30": ["eUCskEH7wyU", "\"شمس وليل\" – محمود تيمور | من روائع الادب العربي | تانية بكالوريا 2027", "طريقك إلى القمة | د. محمد دياب", 2],
    "student|1|4": ["wucs2rq2N64", "🎯 لغة عربية تانية بكالوريا 2027 | الدرس الأول: العلم بين القانون والضمير (أسهل شرح)", "المالكي في اللغة العربية", 5],
    "student|1|5": ["daU8H1iee7g", "اللغة العربية | الصف الثاني الثانوي (البكالوريا) | الوحدة الأولى | الدرس الثاني | الخلق جوهر الفضيلة", "دروسى كاملة", 6],
    "student|1|6": ["4ZsvtpeN_TQ", "اللغة العربية | الصف الثاني الثانوي (البكالوريا) | الوحدة الأولى | الدرس الثالث | نص شعري- العلم نور", "دروسى كاملة", 4],
    "student|1|7": ["uU43gG0spZQ", "التقنية وصناعة الرأي العام | الدرس الأول – الوحدة الثانية | تانية بكالوريا 2027", "طريقك إلى القمة | د. محمد دياب", 7],
    "student|1|8": ["6sHZlbB4xSQ", "شرح درس بين الذوق والعقل عربي تانية بكالوريا2027 | شرح الدرس التاني الوحدة التانية نصوص | محمد رمضان", "أسطورة العربي | محمد رمضان ", 3],
    "student|2|9": ["O7iaMv0yOwQ", "بكالوريا مصرية | Unit 2 Lesson 1 | Creative Arts as Leisure Activities | Leisure Time", "Mr Ahmed Adly | English 7–12 & GAT", 12],
    "student|2|10": ["KxgQdV9l0Mg", "شرح كلمات الدرس الأول يونيت 2 | تانية بكالوريا 2027 | Leisure Time | مستر ياسر امام", "Mr. Yasser Emam | مستر ياسر امام", 3],
    "student|2|11": ["1XZXfbgvoFY", "🔥 شرح وحل كلمات المعاصر Unit 2 الدرس 4 و5 | تانية بكالوريا 2027 💪 من صفحة 188 إلى 201", "مستر سيد الجزار", 3],
    "student|2|13": ["HeHZmfZ6xNU", "شرح قطع القراءة والاستماع Unit 3 lesson 1 _ إنجليزى تانية بكالوريا 2027", "THE FULL MARK | مستر محمد كامل", 2],
    "student|2|14": ["KsCvhyyyrIw", "Lesson 3.2 - The Museum as A story Teller - الصف الثاني الثانوي بكالوريا ", "Mr. Bassam Al-Tayyeb - بسام الطيب", 6],
    "student|2|1": ["t4uhhW4Ahxw", "( 05 ) الدرس الأول : الاقترانات المتشعبة ( كتاب الطالب ) الجزء الأول", "الرياضيات مع الاستاذ عمار الكركي ", 2],
    "student|2|23": ["gMTtQRapxlU", "الوحدة الثالثة - Renewable energy - كتاب الطالب - الصف العاشر- الفصل الأول", "المناهج الدراسية", 4],
    "student|2|27": ["TQWZey1ez-g", "🔥 Math Grade 4 | Unit 6 | Lesson 3 Greatest Common Factor ( GCF ) 2027 اسهل شرح ماث رابعه المعاصر ", "Fullmark In Math - عمر سلطان ", 2],
    "student|2|40": ["FCmXwGfSyZQ", "شرح الدرس الأول الوحدة الرابعة للصف الأول الابتدائي | Unit 4 Lesson 1 Grade 1 | Parts of the Body", "تعليمو", 3],
    "student|2|41": ["4mjGnf95oOY", "integrated science sec 1 unit 1 lesson 6 | ساينس اولي ثانوي 2027 | biological adaptation", "Dr. Mina Zakaria - Chemistry ", 2],
    "student|2|4": ["s84oI6tGPYo", "شرح وحل 1.1 Lesson  بالكامل من Unit 1  تانية بكالوريا 2027 | كتاب المعاصر", "Bebasata - ببساطة | Mr Amr Taher", 2],
    "student|2|51": ["gpUx2E12lyg", "شرحUnit 2+3 من الصفر | مراجعة شهر نوفمبر -تانية بكالوريا 2027", "عبقري لغة - Ahmed Tarek", 2],
    "student|2|52": ["tl1UZOaA8EU", "شرح جرامر المضارع التام unit 1 الوحده الاولي لطلاب الثانويه العامه  2024 present perfect tense", "More English - Mai Magedy", 9],
    "student|2|53": ["w4ryzSDY4Jk", "How to Write a Cause and Effect Essay", "Hampton Writing Skills Academy", 2],
    "student|2|54": ["aX_FvumCFoo", "unit 6 / Reported speech / الوحدة السادسة / الكلام المنقول", "Mr. Ali Al-Azzawi (EL. Teacher and Trainer)", 8],
    "student|2|55": ["jBbVoGqAcXA", "افضل شرح لقاعدة Used to vs Would ✨ مع أ. أنس البلوي", "جو أكاديمي - توجيهي 2009", 6],
    "student|2|56": ["_Y1UFFgddIs", "شرح قاعدة المضارع المستمر بأسهل طريقة Present Continuous ، صف ثامن فصل اول", "المعلمة آسيا أبوطوق", 6],
    "student|2|5": ["jAk-6WISM2Y", "شرح Unit 1 بالكامل من الصفر | تانية بكالوريا-بكالوريا من الزيرو -عبقري لغة2027", "عبقري لغة - Ahmed Tarek", 2],
    "student|2|59": ["izjUOBr75Vk", "توتو وجى جى ا الافعال اللى بيجى بعدها to + inf  والافعال اللى بيجى وراها V+Ing", "Ashraf Abed مستر أشرف عابد", 4],
    "student|2|6": ["YimZ270ZJBk", "🔥شرح  unit 1 lesson 3 تانية بكالوريا إنجليزى 2027  منهج البكالوريا الجديد مستر محمد كمال Mr Balance", "Mr Balance | Mohamed Kamal", 2],
    "student|2|7": ["sPJEh5ldxJg", "Unit 1: Lesson 4 Understanding Mental Health| الصف الثاني الثانوي – البكالوريا 2027", "Mr Ahmed Adly | English 7–12 & GAT", 8],
    "student|2|8": ["bgmy11ES_HM", "بكالوريا مصرية | Unit 2 Lesson 1 | Screen Time and Young People | Leisure Time", "Mr Ahmed Adly | English 7–12 & GAT", 12],
    "student|3|0": ["fuPe8gSpeBE", "تكنولوجيا |الصف السادس| الدرس الثالث الوحدة 2 :كن بطل الامن  السيبراني #ict  |ترم اول 2027", "New tec with Noha Alahwany", 2],
    "student|3|9": ["Xwj2pvfvEMU", "الدرس 5 | شرح تقنيات التشفير والمصادقة بالكامل 🔐 | تانية بكالوريا عربي 2027 | دكتور البرمجة", "دكتور البرمجة | د. أحمد حجازي", 4],
    "student|3|10": ["Z4s5pA6MtmQ", "حل الدرس الثاني| الوحـدة الثانية |  تصميم امان الشبكات |  تانية ثانوي بكالوريا 2027 | م.محمد ماهر", "Mr Mohamed Maher", 3],
    "student|3|11": ["nxjre-iHxHs", "الدرس 2-3 | الاستجابة للحوادث وإدارة المخاطر | تانية ثانوي بكالوريا | برمجة وذكاء اصطناعي", "Moataz Emad", 5],
    "student|3|12": ["9JBaPhLRW9k", "البنية العامة لتطبيقات الويب | شرح الدرس الاول الوحده الثالثه برمجه تانيه بكالوريا", "Mohamed Abdallah", 5],
    "student|3|13": ["xFo1Uq0zY08", "طرق الاتصال في تطبيقات الويب | الدرس الثانى الفصل الثالث | برمجة تانية بكالوريا 2027 | خالد أشرف", "مستر خالد أشرف - برمجة بكالوريا", 4],
    "student|3|14": ["rk3joQ1zsNE", "أساسيات تكنولوجيا الواجهة الأمامية | الدرس الثالث الفصل الثالث | برمجة تانية بكالوريا 2027|خالد أشرف", "مستر خالد أشرف - برمجة بكالوريا", 4],
    "student|3|15": ["NzqO9RByP4A", "الدرس ١١ | برمجة تانية بكالوريا 2027 | درس 4-1 — أنواع الوسائط وخصائصها", "Dr. Yousry Academy |  د. يسري أكاديمي", 4],
    "student|3|16": ["QIXVjfZB8lk", "الدرس الثاني الوحدة الرابعة | برمجة تانية ثانوي2027 | تصميم المعلومات وتجربة المستخدم للمواقع 🎨💻🌐", "الباشمهندس ديـجـيـكـول عـبـدالـلّـه", 6],
    "student|3|17": ["Hh0h1ldu_c8", "برمجة وذكاء اصطناعي | تانية بكالوريا | الوحدة الرابعة الدرس الثالث| أساليب تقييم المواقع الإلكترونية", "دروسى كاملة", 5],
    "student|3|18": ["0BJ-YfPcAlM", "المحاضرة رقم 14 | برمجة تانية بكالوريا 2027 |الدرس 4-4 — عملية التحسين التكراري | د. يسري", "Dr. Yousry Academy |  د. يسري أكاديمي", 4],
    "student|3|28": ["Xz1Udvm2EVs", "شرح تكنولوجيا المعلومات الفصل الاول🔥| معادلة دبلوم ومعاهد تجارية | العاصمة 2026 | احمد سعيد", "د/محمد عامر Dr.Mohamed amer", 3],
    "student|3|29": ["x4lZ8Cd-a1g", "مصطلحات في الأمن السيبراني (الأختراق وغيرها) على جميع مستخدمي الإنترنت معرفتها بشكل بسيط وممتع", "امان ١٠١ | AL-AMAN101", 2],
    "student|3|30": ["lF1-nbFtucE", "المحاضرة العاشرة   قاموس المصطلحات", "Project", 2],
    "student|3|3": ["ukKK6jWEPeE", "اولى ثانوي 2026 : الفصل السابع ( شرح مفصل + حل )  مادة البرمجة والذكاء الاصطناعي | الدرس الأول", "الخبير في التكنولوجيا - مستر محمد عادل", 3],
    "student|3|5": ["asi89KDPafA", "الدرس 1-1 | تطور تكنولوجيا المعلومات والتحول الاجتماعي | برمجة تانية بكالوريا 2027", "Eng. Mazen El-Dar", 6],
    "student|3|6": ["LKugeafnJ74", "02 شرح وتحليل كتاب الوزارة | الدرس 1-2 كيف يعمل الذكاء الاصطناعي | تانية بكالوريا | د  يسري أحمد", "Dr. Yousry Academy |  د. يسري أكاديمي", 4],
    "student|3|7": ["5BWvsoErPBw", "برمجة البكالوريا | شرح الدرس 1-3: الذكاء الاصطناعي في الحياة اليومية والصناعة - تانية ثانوي", "برمجة البكالوريا", 6],
    "student|3|8": ["WF9Kon1JeM0", "الدرس الرابع | برمجة تانية بكالوريا 2027 | الدرس ١-٤ | القضايا الأخلاقية للذكاء الاصطناعي", "Dr. Yousry Academy |  د. يسري أكاديمي", 5],
    "student|4|11": ["n4xYPGfffAs", "الثقافة المالية  للصف الثاني الثانوي (البكالوريا) مريم حسان نوبي الوحدة الثالثة", "مريم حسان نوبي", 2],
    "student|4|12": ["QVcDd1ZvOVI", "الدرس التاسع ٩|الموازنة وتخصيص الموارد |ثقافة مالية |تانية بكالوريا|2027", "البرمجة والذكاء الاصطناعى ", 4],
    "student|4|13": ["JLpNw4_AYDA", "الدرس العاشر 10|الثقافة المالية| الادخار والاستقرار المالي والتخطيط للمستقبل|تانية بكالوريا|2027", "البرمجة والذكاء الاصطناعى ", 5],
    "student|4|14": ["JLpNw4_AYDA", "الدرس العاشر 10|الثقافة المالية| الادخار والاستقرار المالي والتخطيط للمستقبل|تانية بكالوريا|2027", "البرمجة والذكاء الاصطناعى ", 2],
    "student|4|16": ["-bP9qmmZfas", "شرح درس ريادة الأعمال الدرس الأول من الوحدة الثانية | للصف الأول الاعدادي ترم ثاني 2026", "ميس عزة المالكي - Mrs / Azza Elmalky", 3],
    "student|4|17": ["-bP9qmmZfas", "شرح درس ريادة الأعمال الدرس الأول من الوحدة الثانية | للصف الأول الاعدادي ترم ثاني 2026", "ميس عزة المالكي - Mrs / Azza Elmalky", 2],
    "student|4|2": ["knpr0oFEJ4k", "الدرس 1: النقود شرح مبسط ثالثة ثانوي تسيير وإقتصاد .", "الاستاذة صبرينة", 2],
    "student|4|26": ["FAWpCvCb50w", "كلية ذكاء اصطناعي ⚡️| كل ما تريد معرفته عن كلية الذكاء الاصطناعي : نظام الدراسة الاقسام والمستقبل ❤️", "Dr. Omar Ahmed Abdelfattah", 2],
    "student|4|27": ["WVzNoXBqNSY", "كيفية بناء وكلاء الذكاء الاصطناعي: الدليل الشامل للمبتدئين", "Metics Media | عربى", 2],
    "student|4|28": ["fFo-g6bPGgY", "مين صاحب الإبداع؟! 🔥 الذكاء الاصطناعي وحقوق الملكية الفكرية | الدرس الثاني – الصف الثالث الإعدادي", "‫الكمبيوتر وتكنولوجيا المعلومات والاتصالات (م/منصور ابوهريدى)‬‎", 3],
    "student|4|5": ["v0pN74A2h40", "الدرس ( 4  : 5 ) الزكاة -  الوحدة ( 4 )   رياضيات سادس", "صديق الطالب. أ / محمد الدوكري", 2],
    "student|4|6": ["PBmkBYwJlJ8", "🔥 شرح الوحدة الثانية بالكامل | إدارة الأعمال تانية بكالوريا 2027 | المنهج الجديد", "tamersafwatتامر صفوت ", 2],
    "student|4|8": ["tWsmmyVW7Dw", "الوحدة الأولى وحدة الاستثمار الدرس السادس:تأثير التحول الرقمي في عمليات الاستثمار | الثقافة المالية ", "أستاذ محمد فايز ", 2],
    "student|5|9": ["7NfUjiqJsVg", "شرح درس حركة المقذوفات الأفقية | الدرس الثاني فيزياء تانيه بكالوريا | الترم الاول 2027", "مستر رشوان | داتا داتا فيزياء ", 3],
    "student|5|10": ["VcRSBNXTzcI", "الوحدة الاولى  -  الدرس  -   3  -  تمارين على عزم القوة", "صديق الطالب. أ / محمد الدوكري", 2],
    "student|5|11": ["ny4YGHwQ6VU", "5-1 تمارين اتزان القوى | الدرس الخامس | فيزياء تانية ثانوى | بكالوريا | الفصل الأول ميكانيكا", "Poula Sameih Academy", 3],
    "student|5|14": ["PBNo8GEr1-w", "8-1 حفظ كمية الحركة | الدرس الثامن | فيزياء تانية ثانوى | بكالوريا | ميكانيكا | م.بولا سميح", "Poula Sameih Academy", 3],
    "student|5|1": ["lCaZ4_eWSv4", "الحركة الاهتزازية -   فيزياء ثاني ثانوي (   1 )", "صديق الطالب. أ / محمد الدوكري", 2],
    "student|5|19": ["Em7p0o1MRhs", "بداية الحركة التوافقية البسيطة وقوانين البندول | فيزياء علمي وتكنولوجي|أ. أبو السليم |المنهاج القطري", "الثانوية العامة قطر", 3],
    "student|5|20": ["jrE77CsGVa0", "شرح الدرس الثالث الفصل الثاني فيزياء تانية بكالوريا 2027 | البندول البسيط | المهندس في الفيزياء ", "المهندس في الفيزياء ", 2],
    "student|5|21": ["vg3Pp-WhMs0", "3-2 البندول البسيط |  الدرس الثالث (شرح+حل) الفصل الثانى | الحركة الاهتزازية والموجات | م. بولا سميح", "Poula Sameih Academy", 3],
    "student|5|22": ["MdZ4kQUHYTg", "حل الأداء الصفي والمنزلي | الدرس الرابع: الموجات الجيبية | فيزياء 2 بكالوريا 2027", "فولت وثانية", 3],
    "student|5|24": ["F0oj6z5OTJ0", "انكسار الموجات | شرح الدرس السادس فيزياء تانيه بكالوريا 2027 الفصل الثاني", "عادل بسيوني - Adel Basyouny ", 3],
    "student|5|26": ["chyVCf921ps", "الفيزياء 12 ف 2 || تأثير دوبلر ( 4 - 6 ) Doppler Effect || أ. سعود الحضرمي", "مدرسة دار القرآن المعبيلة الجنوبية", 2],
    "student|5|30": ["mdSmvlyvKGU", "كيمياء 4 الفصل الأول الدرس الأول قوانين الغازات قانون بويل", "ثانوية تبوك النموذجية الأهلية", 3],
    "student|5|36": ["TcRUmXZDIyw", "الفيزياء 12 || الفصل الأول || قانون كولوم و المجالات الشعاعية ( 2 - 4 )  || أ. سعود الحضرمي", "مدرسة دار القرآن المعبيلة الجنوبية", 2],
    "student|5|38": ["a9xIxQSLFqA", "فيزياء ثالثة ثانوي2027 الدرس الاول فرق الجهد وقانون أوم ll المحاضرة الثانية  ", "عمرو سامي _Amr Sami", 2],
    "student|5|3": ["yZZ8y3xXkmU", "الكهرباء الساكنة (11 - 6) / العلوم / الصف الثامن / الفصل الثاني", "المناهج الدراسية", 3],
    "student|5|39": ["DoZ50mzhZ-M", "الصف الثاني عشر، الفصل الأول، الوحدة الثانية:2-2: شدة المجال الكهربائي", "مستر فيزيائي", 2],
    "student|5|43": ["RUeIsFwE59o", "الفيزياء 12 - الفصل الأول || قانونا كيرشوف (3-4) الجزء الأول || أ. سعود الحضرمي", "مدرسة دار القرآن المعبيلة الجنوبية", 2],
    "student|5|45": ["EwbQYxmzf9M", "الصف العاشر، الفصل الثاني، الوحدة السابعة عشر: 17-1: القوة المؤثرة على موصل+17-2: المحرك الكهربائي", "مستر فيزيائي", 2],
    "student|5|47": ["r1befIGa7bE", "الفيزياء 12 ف1 || الحث الكهرومغناطيسي (5-5) || أ. سعود الحضرمي", "مدرسة دار القرآن المعبيلة الجنوبية", 2],
    "student|5|4": ["jPTTxlvSF4U", "الوحدة 3 : التيار الكهربائي القسم 1: التيار والدوائر الكهربائية (الجزء الأول)", "فيزياء منهاج الإمارات(قطوف فيزيائية)", 3],
    "student|5|49": ["YMKPqw0oSy8", "4-2 الطبيعة الموجية للضوء / الحيود والنموذج الموجي للضوء/ الألوان 1 الفيزياء (3) - المرحلة الثانوية", "عين دروس", 2],
    "student|5|5": ["xXMAGHfpnAw", "التدفق المغناطيسي والحث الكهرومغناطيسي ( الجزء 2 ) الفيزياء الصناعي - الأستاذ رأفت القواسمي", "منصة روتس - Roots Online", 3],
    "student|5|7": ["tFIzzOTM0Fo", "فيزياء تانية ثانوي بكالوريا 2027 متجهات السرعة والسرعة النسبية الدرس الاول ll المحاضرة الاولي ", "عمرو سامي _Amr Sami", 5],
    "student|5|8": ["w9rWoGF4WXU", "شرح Horizontal Projectile المقذوفات الأفقية | فيزياء تانية ثانوي بكالوريا لغات 2027 | الدرس 2", "Geo4physics | George Edris", 3],
    "student|6|0": ["gQe-DV-AqCw", "فيزياء الاول متوسط | الفصل الاول | منهج 2026 | المحاضرة 1 - الدرس الاول حالات المادة", "الاستاذ علي السوداني", 3],
    "student|6|1": ["6lm2udb6UJE", "كيمياء السادس العلمي // الفصل الثاني / المحاضرة 12 /  منهج الجديد", "الاستاذ نور الدين الدليمي", 2],
    "student|6|2": ["hD_Ps7ZSYL8", "التحليل العنصري للمركبات العضوية حل اختبر نفسي 🔥 الدرس8️⃣ الجزء2️⃣ الصف الحادي عشر المنهاج السوري", "منصة دليل التعليمية", 2],
    "student|6|3": ["DcRymH47-Pw", "الكيمياء - الثالث المتوسط -  الفصل السادس المركبات العضوية الجزء الثاني", "العراقية التربوية", 5],
    "student|7|3": ["JIjgfhnoN-4", "مشتقات الدوال المثلثية | رياضيات الثاني عشر علمي وتكنولوجي | أ. عمر رزق | المنهاج القطري", "الثانوية العامة قطر", 2],
    "student|8|1": ["tlwainU-shs", "الصفائح التكتونية ( علوم الصف الثامن )", "الاستاذ يزن قويدر", 2],
    "student|8|3": ["eFO88FdzDx0", "اول علمي / علوم أرض ( مقدمة عن أنواع الصخور الثلاثة ودورة الصخور في الطبيعة)", "المهندسة صفاء أمين", 3],
    "student|9|1": ["8KF0sYnPDmY", "تعليم اسماء الكواكب باللغة العربية للأطفال I المجموعة الشمسية I كواكب المجموعة الشمسية", "تعلم مع نور learn with Noor", 2],
    "student|9|2": ["jIVEf2fuuIE", "الدرس الثاني :الدوريه في النظام الشمسي   تكمله الدرس كسوف الشمس وخسوف القمر والمد والجزر  فيديو ١", "bahaa gharaibeh", 3],
    "vibe|1|0": ["CE60fFNZ0Go", "اتقن 90 بالمية من claude code في 23 دقيقة", "Abdallah Khraisat", 4],
    "vibe|1|1": ["i0YNnyk_hwE", "كورس  Cursor في ساعتين | ابنِ تطبيق Full-Stack كامل بدون كتابة كود!", "فيصل العنقودي", 2],
  };
  Object.keys(STEP_VIDEOS_AR).forEach(function (k) {
    const parts = k.split('|');
    const f = FIELDS.find(function (x) { return x.id === parts[0]; });
    if (!f || !f.phases) return;
    const ph = f.phases[+parts[1]]; if (!ph) return;
    const st = (ph.steps || [])[+parts[2]]; if (!st) return;
    const v = STEP_VIDEOS_AR[k];
    const cur = st.video;
    const isAr = !!(cur && (cur.lang === 'ar' || /[\u0600-\u06FF]/.test(cur.title || '') || /[\u0600-\u06FF]/.test(cur.channel || '')));
    if (isAr) return;
    if (cur && v[3] < 2) return;
    st.video = { id: v[0], title: v[1], channel: v[2], lang: 'ar' };
  });
  /* --- الدفعة التالتة: فيديوهات عربية للمجالات الضعيفة (مراجعة بعيني واحدة واحدة) --- */
  const STEP_VIDEOS_AR2 = {
    "anime|0|2": ["66icUneHttA", "أساسيات رسم وضعيات الجسم", "Magdi l مجدي"],
    "anime|1|1": ["NLnylpRvAIc", "تعلم التظليل بالقلم الرصاص للمبتدئين خطوة بخطوة | Pencil Shading Tutorial", "Abdo o Samhan"],
    "anime|1|2": ["TPizqn8GbGc", "10 معلومات حتساعدك في رسم الخلفيات/الطبيعة", "Magdi l مجدي"],
    "business|1|0": ["j8XMB2vzqMk", "خطة العمل Business Plan", "Simply Learned"],
    "business|1|1": ["2n1yTL-BA1Q", "الفرق بين التسويق و المبيعات: كيف تصنع تجربة عميل ناجحة؟ - دوباميكافين", "دوباميكافين Dupamicaffeine"],
    "carpenter|0|0": ["20gCNv0L7AE", "إزاي تعرف تفرق بين أنواع الخشب", "Alaa Elwakil - THINGS!!"],
    "carpenter|1|2": ["yjdCndzAQTc", "طريقة عمل الدولاب الجزء الثاني التشطيب النهائي والدهان", "شطب بيتك بايدك"],
    "cooking|0|0": ["wh1qF8-WsTk", "اسماء السكاكين وكيفية استعمالاتهم  وتقنيات و طريقة التقطيع", "cuisine de moh /cooking with moh"],
    "cooking|1|1": ["Hz42ea9pX3U", "الطريقه الصحيه للطبخ - زيوت التحمير والقلي - و ايه افضل نوع سمنه ؟", "Dr Ahmed Fares - Nutritionist"],
    "eng-mecha|0|1": ["9OMuATUFKak", "🚀 شرح Ultrasonic Sensor مع ESP32 | التوصيل والبرمجة + مشروع عملي من الصفر", "Elaraby Tech Studio"],
    "eng-mecha|0|2": ["0YRzkblUbTM", "الميكانيكا 1 - قوانين نيوتن ملخص عام", "Feeras Bohadi / فراس بوهادي"],
    "eng-mecha|1|0": ["qgC6_KPrHC8", "Common Sensors | شرح أهم الحساسات وتركيبها وطرق عملها", "Ahmed Elgammal"],
    "eng-mecha|2|0": ["KumSSTIl92o", "إستقرار أنظمة التحكم - الجزء 1 | Stability of control systems Part 1: An Introduction", "Dr. Ayman Yousef"],
    "farmer|0|0": ["-2tkD06GcgU", "تعرف على انواع التربة و خصائص كل نوع منها  | الدبال | الرمل | الطين |  الطمي", "Aafaqed Education قناة افاق العلوم التعليمية "],
    "farmer|1|0": ["aUec0I1Y0-w", "البذور والتقاوي وكيفية اختيار الصنف المناسب", "مستشارك الزراعي - Agriadvisor"],
    "farmer|1|1": ["2pF_MYThwYw", "برنامج زراعة البصل بالتفصيل خطوة بخطوة | الزراعة / الري /الحشائش/التسميد/ المكافحة /رش المغذيات", "زتونة زراعية"],
    "farmer|1|2": ["181MZqw6yGw", "فوائد التسميد الحيوي والاثار البيئية للاسراف فى الاسمدة الكيماوية ادارة الانتاج فى الزراعة", "قناة مصر الزراعية"],
    "farmer|2|1": ["PFv5SzpvtWI", "خطوات الحصاد والتخزين الصحيحة", "منصة البطاطس"],
    "fitpro|0|2": ["0-oAW8zUXxc", "نصائح تغذية مهمة تمنيت لو عرفتها ببداية دخولي إلى عالم كمال الأجسام", "Wael Karout"],
    "fitpro|1|3": ["8ZOr0lInWF8", "كورس التغذية المعتمد من ISSA 2026 | ليه العميل عارف الصح ومابيعملوش؟ مفتاح تغيير السلوك", "كورسات مدرب شخصي - أسس بالعربي"],
    "fitpro|2|0": ["Qv1dJj5UgTU", "كيفية اختيار الشهادة المهنية المناسبة | نصيحة لحديثي التخرج ، وأسس الإختيار لذوي الخبرة", "Mahmoud Hamouda"],
    "med-allied|0|2": ["QNTnO7vk0Ow", "رحلة الدواء من المصنع إلى المريض #د_عمرو_عادل ", "Amr Adel Hassan"],
    "med-allied|0|3": ["CXTAwcyairM", "ما هو الفرق بين برنامج الصيدلة الإكلينيكية وبرنامج الفارم دي؟ وأيهما أفضل لسوق العمل؟", "قناة الناس"],
    "med-allied|1|0": ["l-kEeYwaxPk", "اساسيات التمريض | (11) حقوق المريض - The 10 Rights of Drug Administration", "إيجي نيرسولوجي - EgyNursology"],
    "med-allied|2|0": ["lZraYiYcctA", "التغذية العلاجية: كيف نأكل لنساعد أجسامنا على الشفاء في أول بث مباشر", "Dr. Mohamed Khalil - شفائي"],
    "med-eye-ent|0|0": ["n706rZ3ckqY", "👁 تشريح العين 3D رحلة النور إلى الدماغ ", "دقائق بيولوجية"],
    "med-eye-ent|0|1": ["2qCigMYsbLo", "عيوب الإبصار والنظارات الطبية   YouTube", "naceur latifa"],
    "med-eye-ent|0|2": ["yoHYmqubbI4", "الفرق بين المياه البيضاء والزرقاء في العين | د.أحمد اسامة", "Doctor Shater I دكتور شاطر"],
    "med-eye-ent|0|3": ["AvVsyCHzw1U", "Diabetic Retinopathy | اعتلال الشبكية السكري", "Syrian Ophthalmologists Initiative"],
    "med-eye-ent|1|0": ["1dl5TEidU6E", "ايه الفرق بين حساسية الأنف والجيوب الأنفية", "القاهرة والناس"],
    "med-eye-ent|1|1": ["cfUfb_eV6n8", "أبسط شرح للأذن (الأذن الخارجيه-الأذن الوسطي - الأذن الداخليه) || ANATOMY OF THE EAR", "المختصر المفيد"],
    "med-eye-ent|2|1": ["r30AH3K0bKI", "Otoscopy Examination | شرح عملي لفحص الأذن بالمنظار", "(yasmin-saadeh)"],
    "med-family|0|0": ["daTdJg_AkFs", "انقطاع مرضى الأمراض المزمنة عن المتابعة الطبية | حلول تقنية وذكية – هاكاثون شِراع 2026", "EduMastar Central"],
    "med-family|1|0": ["hqz2E7oyV7o", "أهم مقاييس علم الأوبئة | Incidence vs Prevalence 📊", "MedSimplified Academy"],
    "med-family|1|2": ["3eKjbkM3FrU", "المحاضرة الاولى الصحة و السلامة البيئية", "ALI DAWOOD SALIM"],
    "med-neuro-psych|0|2": ["h7zJN2ofRrE", "أنواع الصداع وكيفية التخلص منها ؟", "CONSULTO"],
    "med-neuro-psych|1|0": ["LZ1N8MHoDi0", "في العضل | الاسعافات الأولية | 26. نوبات الصرع والتشنجات", "برنامج في العضل"],
    "merchant|0|0": ["5bbn90hgSJk", "إزاي تحدد سعر بيع الصنف صح؟ التكلفة والهامش", "hisham mohamed"],
    "merchant|0|1": ["7mxljKVCsNw", "ما هى الفاتورة وأنواع الفواتير التجارية", "أبو الأفكار - ABO AL AFKAR"],
    "merchant|0|2": ["kaTw4YFQQKk", "Mobile Inventory: شرح شامل لإدارة المخزون والجرد | AR", "Mobile Inventory"],
    "merchant|1|1": ["ylWfX31tj6Y", "شرح التعامل مع الموردين", "mahmoud mahmed"],
    "merchant|2|0": ["w9dLyQSh2Uo", "دراسة السوق في ٤ خطوات: قبل ما تصرف جنيه", "Ultra Business "],
    "motion|0|0": ["0n6WeA884vI", "مبادئ الأنيميشن ال 12 / التحضير/Principles of Animation 12 / Anticipation/.", "Animation Garage"],
    "motion|1|2": ["Q-k4FqRqLGM", "الفرق بين التايبوجرافي و الكاليجرافي وفن التعريب", "محـمـد خـيـال Mohamed Khayal I"],
    "motion|2|0": ["yGzcRHfD2nQ", "تزامن الصوت + فنيات للتعديل بسرعة واحترافية في دافنشي ريزولف", "Amr Atallah - عمرو عطاالله"],
    "music|0|0": ["KANG-jqdJyU", "تعلم الموسيقى من الصفر | استخراج الإيقاع من تا تي + شرح الرباط الزمني بسهولة (الحلقة 4)", "بيت الموسيقي- Hesham Ahmed Matter"],
    "music|0|2": ["oEL1Hu5A2aM", "الأذن الموسيقية | الدحيح", "New Media Academy Life "],
    "music|1|2": ["w5iSyrDlUlA", "التوزيع الموسيقي/ عمروعبد العزيز |  لحن/ سليم سلامة  | ميكس وماستر/ أمير محروس", "Amr Abd-El Aziz / الموزع الموسيقي / عمرو عبد العزيز"],
    "music|2|0": ["kLQnTssgPBM", "استعراض ملفات كورس كيف تتقن الماسترنج", "Ali Al Zayer"],
    "photoedit|0|1": ["Vk7apgX3PAs", "ازاي تحترف نظرية الألوان | Color Theory in Graphic Design", "FatGraphics"],
    "photoedit|0|2": ["XZgdwwt6LpY", "أدوات القص والتصحيح Crop Tool - كورس فوتوشوب من الصفر للاحتراف | الحلقة 7", "Amr Gaber - عمرو جابر"],
    "photoedit|2|1": ["tuWRtRRV2Mg", "شرح تصميم يافطة للطباعة 🤩 ومعرفة جميع المقاسات والأساسيات المطلوبة 😲", "Ahmed Hamdy - احمد حمدي"],
    "vibe|0|0": ["aEdgM6wnrNQ", "ما هو MVP ؟ لماذا يجب أن تقوم بعمل MVP لمشروعك قبل إطلاقه؟", "Ahmad Sekmani"],
    "vibe|2|0": ["IyziXw1komY", "مهمة واحدة في كل مرة: سر الإنتاجية الهادئة", "GsA"],
    "vibe|3|0": ["6pfpJJZC-MY", "Git كأنه أول مرة يتشرحلك", "By Ahmed"],
    "vibe|4|2": ["Ze0rZ0DXaLA", "انشر موقعك ببلاش | درس 4", "DevPro"],
    "vibe|4|3": ["x04pTrEQxUE", "ما هو الفايب كودينج؟ الحقيقة بعد ما بنيت به مشاريع حقيقية", "عاصم الكامل"],
  };
  Object.keys(STEP_VIDEOS_AR2).forEach(function (k) {
    const parts = k.split('|');
    const f = FIELDS.find(function (x) { return x.id === parts[0]; });
    if (!f || !f.phases) return;
    const ph = f.phases[+parts[1]]; if (!ph) return;
    const st = (ph.steps || [])[+parts[2]]; if (!st) return;
    const v = STEP_VIDEOS_AR2[k];
    const cur2 = st.video;
    const isAr2 = !!(cur2 && (cur2.lang === 'ar' || /[\u0600-\u06FF]/.test(cur2.title || '') || /[\u0600-\u06FF]/.test(cur2.channel || '')));
    if (isAr2) return;
    st.video = { id: v[0], title: v[1], channel: v[2], lang: 'ar' };
  });
  /* --- صنّاع المحتوى: قنوات رسمية متأكد منها لكل مجال (العربي الأول وبعده الأجنبي) --- */
  const CR = (name, ar, logo, links, sec) => ({ name, ar: !!ar, logo, links, sec: sec || null });
  const CREATORS = {
    programming: [
      CR('Elzero Web School', 1, 'https://yt3.googleusercontent.com/hgXbSgOaBmqVrhsS7w6qFEmwFfNOJ-V8AnURCU3XwvyQ_RKucgYW4VcV1auLeeEDA3rjAYTuzg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ElzeroWebSchool' }], 'برمجة وتطوير'),
      CR('OctuCode', 1, 'https://yt3.googleusercontent.com/3otUeAczUzCAi3mmdu2AtJ6fAGvwghdLS-qoPvmcvZxg4Pz1jVv4wmfbPowWmlcsrtiyllD5=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Octucode' }], 'برمجة وتطوير'),
      CR('Yehia Tech — يحيى تك', 1, 'https://yt3.googleusercontent.com/7wePiHbCShlyjbTjWV8E6IuwFa-7rcZ7DCpqKDRUOGnmscHwwbdRfXSWwRHIcBrN71Fsl0YrsQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@yehiatech' }, { p: 'الموقع الرسمي', u: 'https://yehia.tech/ar' }], 'برمجة وتطوير'),
      CR('Codezilla', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nYbuEqGSXjzmOSI465CIJYU8wilmDifFYUxNR9zWELClg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@codezilla' }], 'برمجة وتطوير'),
      CR('Abdelrahman Gamal', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_l5AYO9yPcxvzu3zybDvEIRc2n39ZqEfvz0eS_II0iPPVo=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@AbdelrahmanGamal' }], 'برمجة وتطوير'),
      CR('Tresmerge', 1, 'https://yt3.googleusercontent.com/pxKcnObi7LEEZ7YtbBgx0H4qJIxRLtriJ6-XUR3lqrAjhc3ogfH6PtPGFzNhhlREdhhXaeS-=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@tresmerge' }], 'برمجة وتطوير'),
      CR('غريب الشيخ || Ghareeb Elshaikh', 1, 'https://yt3.googleusercontent.com/rztdG4ptYGkgGWbECUHP5BPU_dr6YdV6c7nxecrXeecDJGVCbbJHkyy4Myd0Erqg5WCTWA9_lw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@GhareebElshaikh' }, { p: 'الموقع الرسمي', u: 'https://ghareeb.website' }], 'برمجة وتطوير'),
      CR('Ali Shahin — علي شاهين', 1, 'https://yt3.googleusercontent.com/jVkZNv7aNBZFFQsTDCLlHM1qqX2ZJSwh_khC7n4JCgZCxescg8AQgYlozZ9xHq7phfS5WoL1wfs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@AliShahin' }, { p: 'الموقع الرسمي', u: 'https://itlegend.net' }, { p: 'فيسبوك', u: 'https://www.facebook.com/alishahin8811' }], 'برمجة وتطوير'),
      CR('Haytrix', 1, 'https://yt3.googleusercontent.com/2E4K6mNjCbRIzViGx7DwPLZr6O2IJqjhMAU8I0SHO4grDbyfSHFWF5_kWIlIuHP6Kum4IN_e_A=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Hay-trix' }], 'هاردوير وتقنية'),
      CR('سفير المعرفة', 1, 'https://yt3.googleusercontent.com/2G-yLUknTWsQMLKsSEhbh0JWnOi5CdJRI9Wwzd_jcrk5AMm2kt4G2V-qJUh-kY7RdYlAHiT_cA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@%D8%B3%D9%81%D9%8A%D8%B1_%D8%A7%D9%84%D9%85%D8%B9%D8%B1%D9%81%D8%A9' }], 'هاردوير وتقنية'),
      CR('Arabhardware — عرب هاردوير', 1, 'https://yt3.googleusercontent.com/8nMDcJJKOLBSPZKJOBNk6KrpMjI4vnBCVv4Wr5plKus9_-SmOWA8B9HXpxXBb1ifDuFrA-Wc0w=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Arabhardware' }], 'هاردوير وتقنية'),
      CR('BEITech | بيتك', 1, 'https://yt3.googleusercontent.com/W14a-4P76OVmHD-btis0-2Npv4UIg6alvhgyA7O1d21oJ4d_dw7F0Gwyy-eHgJaxlEASsy-xtA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@bei_tech' }], 'هاردوير وتقنية'),
      CR('Dr Maker | دكتور ميكر', 1, 'https://yt3.googleusercontent.com/Yh98kJKbieyMjS-MONwGSaHB4Oskf5SvTi1GyJre9VBmW3JBWpBQwhx9NNrXQh0azkt89-c9pg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@drmakerr' }], 'هاردوير وتقنية'),
      CR('شرح خالد — Shar7Khaled', 1, 'https://yt3.googleusercontent.com/wzDOjsixMikUAuqxQa9zSKMuxT8yNd5ZTwySV1DdNHTi28Y6gcWJcxrpvWVCMb0JD99zNjXEGic=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@shar7khaled' }], 'هاردوير وتقنية'),
      CR('Mustafa Kamal', 1, 'https://yt3.googleusercontent.com/xKJTl__E2BjH0d3Sbq_rOxLqikzmXwxmc1ho3Nt9WN6zB-l8kOUVbEaIJrFh7ME8pClSxDZ3_bc=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@MK_lQ' }], 'علوم ومعرفة'),
      CR('Misaha | مساحة', 1, 'https://yt3.googleusercontent.com/NsWgLC_5RoDBmZtiE-BhXGo8SpHjIOkA3kTm0N1KB-cl9BaTlsv3SxHipmO3mWxfGBJOhk73MQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@misaha' }], 'علوم ومعرفة'),
      CR('Da7ee7 — الدحيح', 1, 'https://yt3.googleusercontent.com/SDLFB659XZjI9SeVFhJDS1Gj7mAZsg1_8-xLR5rTdW_ud41zkS3taOXTs7N5qGkPSgG1nSop=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Da7ee7' }], 'علوم ومعرفة'),
      CR('Kumaa', 1, 'https://yt3.googleusercontent.com/8b7UgbRSNh3P_lCAlnuZhDgJRg4nvqw5bHZLWBvvubsG9i16tXPYSYUBO-jZkg5p54KIPr-0yg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@the-kumaa' }], 'علوم ومعرفة'),
      CR('أسئلة نص الليل', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kxYPB4xzuLlGKHIS6mokEETXMwXiF18VxEgoxxR3zqTJg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@noselleel' }], 'علوم ومعرفة'),
      CR('freeCodeCamp.org', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_lGRc-05M2OoE1ejQdxeFhyP7OkJg9h4Y-7CK_5je3QqFI=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@freecodecamp' }]),
      CR('Traversy Media', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mLysKc36lc_FVk2j777olWvLOjgDz6NCNGdiQBnAKRENM=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@TraversyMedia' }]),
      CR('Net Ninja', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mk2Ex-8sW03SBlBX7D1EC5skH0kv9rS3rU9IXq2I-q2Zg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@NetNinja' }]),
      CR('Fireship', 0, 'https://yt3.googleusercontent.com/3fPNbkf_xPyCleq77ZhcxyeorY97NtMHVNUbaAON_RBDH9ydL4hJkjxC8x_4mpuopkB8oI7Ct6Y=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Fireship' }]),
      CR('Programming with Mosh', 0, 'https://yt3.googleusercontent.com/HCv0fXFEEcD0HRyF0_qR1K7b7qO3KCzmIoyH1DEJYB94CIUFhIE5i2t2IDIPX97W1-DK4hegww=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@programmingwithmosh' }])
    ],
    cyber: [
      CR('صحيح', 1, 'https://yt3.googleusercontent.com/UTjXfWmfJ3glSwHMIoOPy4y2v67rOGPARAhiLb5vspiycOkOrQp-0z3qAycPtZz2XHyLRPtBUQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@S7ee7' }]),
      CR('SECstien — سكشتاين', 1, 'https://yt3.googleusercontent.com/z5-G-zGtJp5y5W6cWnOo60VjT5dOt-kvFEyrjMaLGH9KjaZocqb6232YG9MCcaHJw4qdCvCAdHw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@secstien' }]),
      CR('Mohammed Fathy | محمد فتحي', 1, 'https://yt3.googleusercontent.com/lbP8YyZB0jOI4IANQCS149pPsi54BtppSVoROy-gnBBbhxGgklRFl6ueCHk49l8Qq-P9edZT_6c=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@MohammedFathy' }, { p: 'فيسبوك', u: 'https://www.facebook.com/Sir.MaTrix' }]),
      CR('تيك سيكيورد', 1, 'https://yt3.googleusercontent.com/IDmmGAD71vcv_3BMIOgjS3kbh-cIm89FHeAbh9s36igMTN68WxXztwhukPBnotjPYZU6y0ma=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@techsecured_' }]),
      CR('NetworkChuck', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_k01-_GpvVZW8w4ULtaQaa55ls8aMf2a5dXhIe56pjMvG0=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@NetworkChuck' }]),
      CR('LiveOverflow', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kBtDJJEl5_NzLvYTlkuAS8q0uPsCj8pUP4IVFJN5wIBTQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@LiveOverflow' }]),
      CR('David Bombal', 0, 'https://yt3.googleusercontent.com/BHBUxrUCPIYlg0k0m80ik0B72cSvovty6pLH6oQaBW3YsIigZrivjzK9J08BhNff5_xJkS2feQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@davidbombal' }]),
      CR('The Cyber Mentors', 0, 'https://yt3.googleusercontent.com/FfDH-lJK10r0THgONwUYVGICaVujqFIFjz6JIeaISI2wGClclU28nyKETbNP49ga1kOpuhnOQA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@TCMSecurityAcademy' }])
    ],
    ai: [
      CR('الذكاء الاصطناعي بالعربية', 1, 'https://yt3.googleusercontent.com/hUAWpSTNQXKBixY2FF3AHr7BXP8VPhvQLhWxbeL28cBb_iEaHKIzNAhS9GCIZSxGkVg27XIPJQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@AI_Arabic1' }]),
      CR('Andrej Karpathy', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_nDvyq2NoPL626bk1IbxQ94SfQsD-B0qgZchghtQNkLWoEz=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@AndrejKarpathy' }]),
      CR('Two Minute Papers', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_ljAkSpv16cJNUsE_rI1X-Kz9s78w1WNojUga-aZ1uVzEQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@TwoMinutePapers' }]),
      CR('3Blue1Brown', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_nFzZFPLxPZRHcE3SSwzdrbuWqfoWYwLAu0_2iO6blQYAU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@3blue1brown' }]),
      CR('sentdex', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mWT-3HaBiihhDy3TGYNqjZt-OP8PivU_lMUjdhwntZ2LM=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@sentdex' }]),
      CR('فهم للذكاء الاصطناعي | Fihm AI', 1, 'https://yt3.googleusercontent.com/Zo0r8IMmC-RRLBLX0JGFV9ZqyBhbz50G4kltfAAj147znVLh3P4IdEiOyMZxDw4ilsksM4Fb3A=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@fihmai' }], 'شرح الذكاء الاصطناعي'),
      CR('Infology', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nRziAZkYjywKrq2wM64hnaOff88aX2gY15IbqZoPQlwng=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Infology1' }], 'أدوات الذكاء الاصطناعي'),
    ],
    networks: [
      CR('Ahmed Osman Networking Academy', 1, 'https://yt3.googleusercontent.com/7jXpBuFJpBzcbw5aik8OZfjy8lyZ8jFuMqbRoEbJVP7rrTJPIe6vtoTWTOIr5p2UiISoukFluA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCG9DaPW_ebvUaM46hOEATyg' }]),
      CR('IT Dose', 1, 'https://yt3.googleusercontent.com/RFr_C4lmQEeHUZX0fkTIoPfS1LU_ZiumXkdIL-cr5D7zhXJFVaUZy5A31GvvfqRn0lYSUhMuoQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@itdose22' }], null),
      CR('NetworkChuck', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_k01-_GpvVZW8w4ULtaQaa55ls8aMf2a5dXhIe56pjMvG0=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@NetworkChuck' }]),
      CR('David Bombal', 0, 'https://yt3.googleusercontent.com/BHBUxrUCPIYlg0k0m80ik0B72cSvovty6pLH6oQaBW3YsIigZrivjzK9J08BhNff5_xJkS2feQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@davidbombal' }]),
      CR('Jeremy\'s IT Lab', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_lSErQGE40HlxuZHfZfeeUh97HVGhvNqoCRLPt_-A3DQQ4=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@JeremysITLab' }])
    ],
    ml: [
      CR('sentdex', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mWT-3HaBiihhDy3TGYNqjZt-OP8PivU_lMUjdhwntZ2LM=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@sentdex' }]),
      CR('StatQuest with Josh Starmer', 0, 'https://yt3.googleusercontent.com/Lzc9YzCKTkcA1My5A5pbsqaEtOoGc0ncWpCJiOQs2-0win3Tjf5XxmDFEYUiVM9jOTuhMjGs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@statquest' }]),
      CR('Krish Naik', 0, 'https://yt3.googleusercontent.com/r0lRsN4EgVg_h9TfhKoK-oa9SGtmC4QxvwhEYFB4VWoRXtxsQoyhh2WvrRxpxciTYwh4D4_W=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@krishnaik06' }]),
      CR('Data Joy | متعة البيانات', 1, 'https://yt3.googleusercontent.com/OdZ0p9Gz9SMSFO6XRXkEPoVCt-J98-uq3xDwE87yGZcLtXEEKTsy0xMqJSh0p_C-QWAx4lLq=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Byntjoy' }], 'تعلم الآلة'),
    ],
    backend: [
      CR('Hussein Nasser', 1, 'https://yt3.googleusercontent.com/wdZxAigelIgebOT-NlWwVnvOijYuHttaa5jSpCuxlYajSEbfp75dVPSItmer-6jCrKACKChheAE=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@hnasr' }]),
      CR('ByteByteGo', 0, 'https://yt3.googleusercontent.com/ZDRUyBUwc2WXZzvNKP9VS9myI6Mg2puQLaWyp4hibRu-owlsasZ3DVNGSQJwzO1IU-tqoMiGgdc=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@ByteByteGo' }]),
      CR('NoorBoi', 1, 'https://yt3.googleusercontent.com/0O0ET4QQXu0tUyu8fwTLcp2wnlvaROCNFJo7qaGWBYZUX43vaYBgbm9HF4YWsJot7pROYx2EMco=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@noorboi6706' }], 'باك إند Node.js'),
    ],
    apidesign: [
      CR('ByteByteGo', 0, 'https://yt3.googleusercontent.com/ZDRUyBUwc2WXZzvNKP9VS9myI6Mg2puQLaWyp4hibRu-owlsasZ3DVNGSQJwzO1IU-tqoMiGgdc=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@ByteByteGo' }]),
      CR('Fullstack Yazan', 1, 'https://yt3.googleusercontent.com/DXRG8eWpGHfL6wtkprX19PVbFyTh4JWshNr-opErSd1dpJopDruOwD7BfiLTPzNvx1i5UoE_WA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@FullstackYazan' }], 'باك إند وواجهات API'),
    ],
    devops: [
      CR('Kube-ops Academy', 1, 'https://yt3.googleusercontent.com/mCqZSaz7zg-App_9I2f7ycz7eJzW87c-YjrbXXdCGcNdGxmyyqQ7shrCUUcHzIZsZpI4TJu0qg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC5W6556RbD68pmHGwREqo3w' }]),
      CR('JohnyDev', 1, 'https://yt3.googleusercontent.com/7C61j_JwjhGrmHH3bV3AMwXZI_SneUHOV_CkJri3efrlgbxmZno7ow0otlmKQnsUq9ltzQQ5VA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCxvd-DdyFsE_07lCa4kRINA' }]),
      CR('TechWorld with Nana', 0, 'https://yt3.googleusercontent.com/ZAuMKdMcyV3mhX857oCGWzQAQ4AqZhiDIO76MTC_DqckrujSNg5Mh2AQh6ngWYv7bzfu7TBoj24=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@TechWorldwithNana' }]),
      CR('KodeKloud', 0, 'https://yt3.googleusercontent.com/_pHLjGmYVp9Qv6r57IhDnEsej2tgpxSyBzD8kUUvDetLLPLGSkDlh77JLxtchccZhBwG8iqq=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@kodekloud' }])
    ],
    ctf: [
      CR('John Hammond', 0, 'https://yt3.googleusercontent.com/z4IRMWHxCA23E2Xb9z5-Aob4Wt1I6StDTUFUoGADbedjRWT3ycbdWJBI2uRFwVEyzgcftrF7eFk=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@_JohnHammond' }]),
      CR('MrLimbo | أمن سيبراني واختراق أخلاقي', 1, 'https://yt3.googleusercontent.com/E_cnFtlElDVYiWUa1xy1VAn6nRFj-eTgYx-hHrXG_YVn5i0hGPM637wub2jm8YIybW9qOBrxEJ4=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Limbo0x01' }], 'مسابقات CTF'),
      CR('Yossef Ibrahim | يوسف إبراهيم', 1, 'https://yt3.googleusercontent.com/L1rV7O9nS_EefjeHWp39WWvI9bTwlaf_R9Fcjkzu8FcjMMJC76sPaquYGabPMNxmNVsdev0EUg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@yossefibrahim2001' }], 'مسابقات CTF'),
    ],
    seo: [
      CR('SEO بالعربي', 1, 'https://yt3.googleusercontent.com/EmJasiLGKp0tDeXRsRLJVewL30TQ9ZvkhlYKO0gaPijfiLnQjiG5098_ebnm_tzSkQntGt8_C80=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCmEeRrUbh-Y5tKLSqJk_g4g' }]),
      CR('Ahrefs', 0, 'https://yt3.googleusercontent.com/WGSuLikxFMe3DsJ6z4n1-V0Md5q6RWJDP-QYWjoxHOAzT7Xxv_rGxNzUKimI8Ff_Lc9Q2bTjpQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@AhrefsCom' }]),
      CR('Walid Taha', 1, 'https://yt3.googleusercontent.com/hoU2IJXoXu08X_gpeoMgq_EuvBmqFWXU7fC71axrDN1Fq00xCpA4lH6MoLusP4hOD5DEPWh_=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@WalidTaha' }], 'سيو وتسويق'),
    ],
    vibe: [
      CR('Ali Shahin — علي شاهين', 1, 'https://yt3.googleusercontent.com/jVkZNv7aNBZFFQsTDCLlHM1qqX2ZJSwh_khC7n4JCgZCxescg8AQgYlozZ9xHq7phfS5WoL1wfs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@AliShahin' }, { p: 'الموقع الرسمي', u: 'https://itlegend.net' }, { p: 'فيسبوك', u: 'https://www.facebook.com/alishahin8811' }]),
      CR('متعلم - MOTALIM', 1, 'https://yt3.googleusercontent.com/PqhpdRyLHhgxd8HfVysF5s0aCedlDf1rfrJ0VMWZT8rqxw_5lQfUhMYy3OrooVYxi3TMZfGH=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@motalim-ai' }], 'فايب كودينج وأدوات AI'),
    ],
    engineer: [
      CR('أنا مهندس I am an Engineer', 1, 'https://yt3.googleusercontent.com/U-Gj0eOp6VbYEvLojMrpZ-wKhknqN7nJF2tc_OPQFgrecEW2U851rqnMFjYi9h0msrHBtbsghx0=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCkIC9ANdmaSh8BiSQ7GU8vg' }]),
      CR('Real Engineering', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mzOoa3L9W_0hApabWg66Ryujuw7FGmLt23dOpIoO5mVNaC=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@RealEngineering' }])
    ],
    'eng-civil': [
      CR('Hussein Sabah', 1, 'https://yt3.googleusercontent.com/wKLjhRbCnEGLn7tcwhH9G0PP9sX01Eb-B7ARwKNjlboxPhRM6MUlMZMtKsn_aiQt45zrAxlg-w=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCDQLp7AWtAVF8x8WthbLpZA' }]),
      CR('The B1M', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_nja6vcyrzxCwZPPWo3bpfjrilOQWA3WHrzOTWsAIZSYlM=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@TheB1M' }]),
      CR('محمد محمود', 1, 'https://yt3.googleusercontent.com/oG4WqQoDGftuOqvSDnxWGisKlDrl4z4ltLWYeZ7OAruaQMu2alqyasJoZxk6pYQNUFGGFFPdRA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@UdoiDkk' }], 'خرسانة مسلحة وتصميم إنشائي'),
      CR('هندسة | د. محمد ابراهيم متولي', 1, 'https://yt3.googleusercontent.com/eLNFuI4i0oJa7SC9slRdR6AZjx-tcFDIrpAsbDhuC0G0GDpPR4QrurlvobI9PpJOAHx9L_wyVJs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@DrMohamedIbrahimMetwally' }], 'تصميم إنشائي'),
    ],
    'eng-mech': [
      CR('The Efficient Engineer', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kVURGdwSc6h5PfaHvRSUBPheWIqspFLKs_MJywBKtLkpQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@TheEfficientEngineer' }]),
      CR('د. حميد شمخي', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nzp0-IZpeVP-dth1BjrMC4sVfa9ZHVuml8xVQOHj5yAD8=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC63aOr-2Uu2tc9qWqIPVoyQ' }], 'تصميم ميكانيكي'),
    ],
    'eng-elec': [
      CR('ElectroBOOM', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_nnG7-mZVY0oCnbM1yY_pGC_uOA-AoWYlpvDI9kOW5JDFE=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@ElectroBOOM' }]),
      CR('The Engineering Mindset', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kfAij6p5pW1Mz69fluoU2bNEWRy4jFoom9BtIcX3e02g=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@EngineeringMindset' }]),
      CR('Walid Issa', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_lNt5eEZyEehS1C0WMvok5wlO7E2CxGLnHRAxHLnkZtzkE=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@WalidIssa' }], 'كهرباء وإلكترونيات'),
    ],
    'eng-mecha': [
      CR('How To Mechatronics', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_m859TplH3a8hVkAL6UejP3t_fsbja4BuOV5fIVPTv7Rg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@HowToMechatronics' }]),
      CR('المخترع المجنون', 1, 'https://yt3.googleusercontent.com/45WdlTeUoaB8OWCcZ3YbKBXYD_NVDWo2SgMfKHwDwbNDmSCXwTg2A6kXuRIHLJFWtYvxYEfyVg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCbfnCQ2fAt56747Xho9g_yg' }], 'روبوتيكس وأردوينو'),
    ],
    'eng-arch': [
      CR('Rami Sketcher - معماري', 1, 'https://yt3.googleusercontent.com/tzBLA1PrrD-0_aqOdR-YMfuM7yUWkldN2BcowswVbI2F4vISSxH_td20DPUyt3xkoXjbU08LtWU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCdtuY7UPdbeY8wJY5rErEQg' }]),
      CR('Eid Architect - عيد المعماري', 1, 'https://yt3.googleusercontent.com/QFNuNNFWX4Tg4foC6dzspGv8iaLWvOH-nMfCgLZUf03AOjnBZOV2uGq6dqiOTgnMxJhmrJzC=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@-eidmohamed2002' }], 'تصميم معماري'),
      CR('ArchKhanah', 1, 'https://yt3.googleusercontent.com/gldnEheBfrhHKQUt5GD1FqlJHl9PaPmkwXOuEOMymGQkJQ7VB7pLJFC3uYDbZUUmVAKaV7Jvaw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ArchKhanah' }], 'عمارة وكونسبت'),
    ],
    graphic: [
      CR('mostafa makram TV', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_knA3m_UWkNSgsORGKAXUD0uc97Or6OkUsdUcrwyXsDIqA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mostafamakram' }, { p: 'فيسبوك', u: 'https://www.facebook.com/mostafa.makram' }, { p: 'انستجرام', u: 'https://www.instagram.com/mostafamakram' }, { p: 'إكس (تويتر)', u: 'https://twitter.com/mostafamakram0' }]),
      CR('Nour Homsi', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_lpN__dkiXbeEJb9GvYUitEb1KrCOB4vq76JW3UOEy50Gs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@nourhomsi' }]),
      CR('The Futur', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_nMoHSipNGFS_Uw9P3Rp69VUaDKBIqPY3-rmCJdHQwXTpw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@TheFutur' }]),
      CR('Satori Graphics', 0, 'https://yt3.googleusercontent.com/f1Qb4Tr1oUzbLBWFXdRBXvvohqJhWeFfkmii3OivodD-V128BE3-gDhUoswBnzOk-gqiDJnc-Jo=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@SatoriGraphics' }]),
      CR('Flux Academy', 0, 'https://yt3.googleusercontent.com/D-wuZT2I_1Y_DKzP6pg-jZIJwfiBanfX1YN7iIvk_u6thQT2bH7jO7tQor6PvoFMp_q7MeW4vg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@FluxAcademy' }])
    ],
    motion: [
      CR('After Effects بالعربي', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kg4BgTYhBFYZs6VjWPHijPQwYhTdSq8DyRh2SKiwnv2w=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@adobeae_ar' }]),
      CR('mostafa makram TV', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_knA3m_UWkNSgsORGKAXUD0uc97Or6OkUsdUcrwyXsDIqA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mostafamakram' }, { p: 'فيسبوك', u: 'https://www.facebook.com/mostafa.makram' }, { p: 'انستجرام', u: 'https://www.instagram.com/mostafamakram' }, { p: 'إكس (تويتر)', u: 'https://twitter.com/mostafamakram0' }]),
      CR('Ben Marriott', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_larhpv3MaxluXgD3HM0SsBSd4-G06zBkkhAP5dWVNVuJhN=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@BenMarriott' }])
    ],
    editing: [
      CR('mostafa makram TV', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_knA3m_UWkNSgsORGKAXUD0uc97Or6OkUsdUcrwyXsDIqA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mostafamakram' }, { p: 'فيسبوك', u: 'https://www.facebook.com/mostafa.makram' }, { p: 'انستجرام', u: 'https://www.instagram.com/mostafamakram' }, { p: 'إكس (تويتر)', u: 'https://twitter.com/mostafamakram0' }]),
      CR('This Guy Edits', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kXFbfL_cYx3xx6d-DKtCXJbsOP3u7O6zAIpa8aCr1dbWQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@ThisGuyEdits' }]),
      CR('محمد عادل Muhamad Adel', 1, 'https://yt3.googleusercontent.com/q9HkBZ7I366xjQ-Di73TvdRuN5XbbOBdsj9gmhuwzWouhf8WWlDiVWL7TsNxrRp0t9a_dZQIaw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@muhamadadel' }], 'مونتاج وإنتاج فيديو'),
    ],
    photoedit: [
      CR('mostafa makram TV', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_knA3m_UWkNSgsORGKAXUD0uc97Or6OkUsdUcrwyXsDIqA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mostafamakram' }, { p: 'فيسبوك', u: 'https://www.facebook.com/mostafa.makram' }, { p: 'انستجرام', u: 'https://www.instagram.com/mostafamakram' }, { p: 'إكس (تويتر)', u: 'https://twitter.com/mostafamakram0' }]),
      CR('PiXimperfect', 0, 'https://yt3.googleusercontent.com/5_3VwTn9YD0bH3TtcY8ZNrxmsQkUkZl8OxV1djiAyMeYd8pU4UVaCOChNXlrOLL9LLoq_-SvMg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@PiXimperfect' }]),
      CR('Amr Atallah - عمرو عطاالله', 1, 'https://yt3.googleusercontent.com/IsxgCLijHiY15tZaTEakYd1F4JngFSV1k-YgN1FDJk9j7Gb1ejCcNQ5iQSVj0nEOIjdRsOBJsQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@amr13330' }], 'فوتوشوب وتصميم'),
    ],
    drawing: [
      CR('Proko', 0, 'https://yt3.googleusercontent.com/xZLK7rDETLEwI1Q6lNOikFzvea03yi6TxVEsaQS4hmE7uZzZwducX8hikxMANmgFMWdyOa2-fQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@ProkoTV' }]),
      CR('Lenie Pabelonia', 0, 'https://yt3.googleusercontent.com/epWR3cAzHcpWC4dq4cAOYK6nwjny6wf5W1w7zF9vBExADjzRJiVDlVtyE9afORdusH_58CHRZA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Ln3arts' }]),
      CR('HimaVibes Art', 1, 'https://yt3.googleusercontent.com/ZZ0CItuZRHXTsnQkDJFhH0yrJV7rtYc4wClZTqIlMMkz_qPWspMTmQriVBUtrZ7TNNDmns2J-g=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@himavibesart' }], 'رسم وتلوين'),
    ],
    art3d: [
      CR('Blender Guru', 0, 'https://yt3.googleusercontent.com/DSzMBU-1G4ZvdLS6YtnItbZliceGWE2uS8VIo2jYcxEDqPtSmYIFcDk6NXgjn99qXoab06XWnw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@blenderguru' }]),
      CR('Omar Atef', 1, 'https://yt3.googleusercontent.com/mwquiMPpdSKTjMWTPdsGJvnIrwev56ZkaA0i2ynLNF3skPrwgF5VItgTQnATT__Kr0LQkGu9DQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@cueomar' }], 'ثري دي وبلندر'),
    ],
    student: [
      CR('القيصر (جمعة السيد)', 1, 'https://yt3.googleusercontent.com/zItUR24SwmnSAT0pi830jbnVQK6xbjjUXYQE4WNBTyXhf1lZPFXMayHp0tgavRjXQ7UZLZpmo_c=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@gomaaelsayed' }], 'تاريخ'),
      CR('أ/ محمد ناصر', 1, 'https://yt3.googleusercontent.com/jd5vihkehmW8CQM0X3euCzCoM3Qnk_Yn-vuwI06A4OsnSlSLzgQq9a5fgwHgk6x0fabF2c2d=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mr.mohamednasser' }], 'تاريخ'),
      CR('مس رانيا شعراوي', 1, 'https://yt3.googleusercontent.com/KMXMFerXxGtcLvh_RhZTCJK_ssvAYpLnrgFpEO4t8OddnGdEDi46qSQXt4CrzkCe1uwSwRUCwQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Ms.Rania_Sharawy' }], 'تاريخ'),
      CR('أ/ أحمد زهران', 1, 'https://yt3.googleusercontent.com/r5Ryx-dq06Dz6Ce65z540GQa4bPgq4yk8STZYaKuyc6x84vQJCzbc_WrUSFor3RQi-pwNJ-yZQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ahmedzahran_1' }], 'تاريخ'),
      CR('أ/ أحمد عادل (كلام مؤرخين)', 1, 'https://yt3.googleusercontent.com/wOiE8YbSkCc7gsYdAgT430XT3MO2T7-Sfuyg4CBc1VkpbAFChRhbkom70-1l0hx0KzbikGTiZA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mrahmedadel9962' }], 'تاريخ'),
      CR('أ/ أحمد الدهبي', 1, 'https://yt3.googleusercontent.com/vUSs4XvKy7xEzDmRZ4IAE_QytUc7-p8YTyWwckUjtUs9whMWR5xfss35uubGZWUpw1TAz6V9gW0=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mr_Ahmedeldahaby' }], 'تاريخ'),
      CR('مس رانيا المحمدي', 1, 'https://yt3.googleusercontent.com/xMsDZpAT9JNkjw50HwHB_g3twWiKSYCgvVhVc3dLvsNxa_RSVqHV6YskmLIHtW746Q1TbrI8ag=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@RaNiaEl.Mohamedy-' }], 'تاريخ'),
      CR('أ/ ابراهيم بحيري (الخديوي)', 1, 'https://yt3.googleusercontent.com/LXVtKwAp1Zk1tVGzrtDfvdqC78Sc2XkKEhvVGjivQljJwZDMOw7dKmI-KzFsZm-JlUYFCWiYqg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@elkhdewy1' }], 'تاريخ'),
      CR('أ/ أحمد الجيزي', 1, 'https://yt3.googleusercontent.com/3dLF9y2P-G23tFOVqhcN0Wb4HQwAPHc1aCGz4CaKSnvMirjh5InZoafHpZ-nfzSpXc5HWX8P9_c=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mrahmedelgeezy' }], 'تاريخ'),
      CR('أ/ مصطفى ناصر (الانصاري)', 1, 'https://yt3.googleusercontent.com/w8xme12dLrHtQ---PhhQs_Xlpe0NKVh5YBNAOzYYAC-3VGB4V4CXSuUrGr0_kqTz1SMfpbBg7Q=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Mr.mostafanasser' }], 'تاريخ'),
      CR('قناة احكيلي تاريخ', 1, 'https://yt3.googleusercontent.com/ZP726u2GylN6kQyxMe10lx5qzNvKJOIqZssHwwer03r9Fv61g1UqodpMCIgqXNSi8NblGOx0mQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@%D8%A7%D8%AD%D9%83%D9%8A%D9%84%D9%8A%D8%AA%D8%A7%D8%B1%D9%8A%D8%AE-%D8%A84%D9%85' }], 'تاريخ'),
      CR('أ/ أيمن القماش', 1, 'https://yt3.googleusercontent.com/gFMSKM1i4S_JKXKD2zgXTFXT6NrfqiwzjBBSueNZQCcq4ncVkg3RE3NkQS1DiEec_-RcuaFxcg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@aymanelkamash6' }], 'تاريخ'),
      CR('أ/ إسلام الصعيدى', 1, 'https://yt3.googleusercontent.com/XzomvcLmENijhmdOlaRBpkq6S1wLUOOV2rnF3G9HioX4LSDQMcS3wc4ZEHEEpp27Z0R3kOyjUQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Eslamelseadyofficial' }], 'تاريخ'),
      CR('أ/ أحمد بدر الدين (جنرال التاريخ)', 1, 'https://yt3.googleusercontent.com/EX2WbL7HrJj4SwPsM98Uhwjk1a30hmiC-Odn8JGiwq-TAburGrL_iep51YYCUJVLLSCBdTK4yw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@AhmedBadrHistory' }], 'تاريخ'),
      CR('مستر أحمد غنيم', 1, null, [{ p: 'الموقع الرسمي', u: 'https://ahmedghoniem.com/' }], 'تاريخ'),
      CR('مستر حسن رضوان (تاريخاوي)', 1, null, [{ p: 'الموقع الرسمي', u: 'https://mrtarikhawy.com/' }], 'تاريخ'),
      CR('أ/ وليد محسن', 1, 'https://yt3.googleusercontent.com/IgTKe-0CW8yULNMNxGDPb3dOXGo2FwG89zOTL0baKdVVUrRvhDbEwVdSEGeWHooEAScEZIiF9n8=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@waleedmohsen' }], 'عربي'),
      CR('أ/ رضا الفاروق', 1, 'https://yt3.googleusercontent.com/75hrm3Dqk5xOF9RTv9cR1eSlR58vHpurntP9QnwRfog1HqvGUvcPAuM2oIjbeqkoeT-MQ64O=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@RedaElFaroukOfficial' }], 'عربي'),
      CR('أ/ محمد رمضان (أسطورة العربي)', 1, 'https://yt3.googleusercontent.com/aqZPRZTUIWS4ET0TALmtxPvzSp4VJQcfQ8k4i_KlaeJkGjb5bu25MmUMq-2L3-fUPzAjBh7gew=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mr_m0hamed_ramadan' }], 'عربي'),
      CR('أ/ محمد صلاح (بسطتهالك)', 1, 'https://yt3.googleusercontent.com/VwiiU3UV7L-bGy-XmUeR8kXUleLhosdN_intRpn-qYWd9ptxLlONabZx_6bhvZgDhDzXBbQEzA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mohamedsalah.bassthalk' }], 'عربي'),
      CR('أ/ أحمد عيد', 1, 'https://yt3.googleusercontent.com/2hgLVINwjxPrw6hOc82-FOlBPMhcjifAlaVHJwZZxYpy3C5ZRHir65-OtWvTy9-gC9MpeUXO_Q=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Mr.AhmedEid' }], 'عربي'),
      CR('أ/ عبدالله أبوالعلا', 1, 'https://yt3.googleusercontent.com/kRST_vwdVx9IgMOd9i2_YOM5a-IPkyl0YubmyUK9X_jPbc9wNzrmttoGsYc_qVgyUjFx38z8XQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Abu-Elela' }], 'عربي'),
      CR('أ/ عبدالله عواد', 1, 'https://yt3.googleusercontent.com/tzqZrzuvPTn96TrWmIV5LeYenvl1SJvNcPQYNhdL6EsxM2odjz_3RUcDrzy-58qar08g15S9=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@El_2ostaz' }], 'عربي'),
      CR('أ/ خالد الرفاعي (أبجديتي)', 1, 'https://yt3.googleusercontent.com/eS71zdgUZ-vi5Q8ql-V1s_75VKEAEk4h2yUmFQtZg1XbXP7oi8SDdEX0ZFNXShqwmC2Adc-Ipw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Khaled_Abgadity' }], 'عربي'),
      CR('د/ محمد دياب (طريقك إلى القمة)', 1, 'https://yt3.googleusercontent.com/j6CW918QbTZ49aSrTTkKOIwdsbsD0acXNCj3GvL9qI2bgQNFlzk7L-zQYghRXCkr2l6gcEDC=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Dr_MohamedDiab1' }], 'عربي'),
      CR('أ/ باسم عطوي (الديوان)', 1, 'https://yt3.googleusercontent.com/4mPmpr22fbsu84JxDpI-dUWhbzLmv10AX20JtzMw8JXmE558N6HKa4SDPT5ztYpi5IbKQsCH=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@BassemAtwie' }], 'عربي'),
      CR('مس يسرا غريب', 1, 'https://yt3.googleusercontent.com/R9RnI9NQ0UgILg92g6ZpOrvwCp8AhiQmqTdHU-edE11oe4XI1DHB7RB45PArK1GW6WFPcwKY=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Yosragareeb' }], 'عربي'),
      CR('أ/ نور الدين', 1, 'https://yt3.googleusercontent.com/ZkDlw5mp1m5BALAfIaPn7HZKL5zcU8ZtZw2Qu6y7bttVJYhrNaCgjZJwJB-Fi3cHZMdGINya=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@NourAlDin7070' }], 'عربي'),
      CR('أ/ وائل عيسى', 1, 'https://yt3.googleusercontent.com/hJbCJ_1LXt8lxy7uJudqN-QYYiuvBuFu4b1Bg1sY-kdWSeYB2r7TipGS2I8KbV1kobesglKE6Q=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mr.waeleissa' }], 'عربي'),
      CR('أ/ جابر حسن', 1, 'https://yt3.googleusercontent.com/wrGkBcI99T84ncJh3iS7urB2s3aQ5tWS8QznmOPGzdFLJjKFuR4Jy1cKrA2VbQujGHqpyT24Cek=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Arabicteachergaber' }], 'عربي'),
      CR('أ/ محمود رضا الزعبلاوي (كبسولات نحوية)', 1, 'https://yt3.googleusercontent.com/T_ticm6EiVt7ZyswJtyLxEZ7ZdmCNs4iZM6GijVonuZUAEOWzxL0r3NYm4c8uP12RiPciF-Uvro=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@%D9%83%D8%A8%D8%B3%D9%88%D9%84%D8%A7%D8%AA%D9%86%D8%AD%D9%88%D9%8A%D8%A9' }], 'عربي'),
      CR('أ/ طلعت الشناوي (منصة الصقر الجرئ)', 1, 'https://yt3.googleusercontent.com/Xh8BF7KKTzLypAOc3Evl_lT9dU0nnILvhQytyDdFySC8CdkEDlb8gUpj-I5ot3r-hhHPqrOl=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@talaatelshenawy' }], 'عربي'),
      CR('Mr. Mohammed Nabil Khalil', 1, 'https://yt3.googleusercontent.com/tSeBSHHspGSS8NUq0jmGw2A6lMxqDRoMA0Otr28TgzcvezsdBUXgTc27utSSuj6aWZY-l_riVvU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@MrMohammedNabilKhalil' }], 'إنجليزي'),
      CR('مستر محمود رضوان (إنجلشاوي)', 1, 'https://yt3.googleusercontent.com/Sz-2VfzbmCGRDtAFDqf3Cnqh_CFR2DkTTYuDREa3iPrn9ZDFESCxbBIVeYWQmIKC_Ea9j-7vCA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@MahmoudRadwan.Englishawy' }, { p: 'الموقع الرسمي', u: 'https://www.mrenglishawy.com/' }], 'إنجليزي'),
      CR('مستر أحمد صبحي', 1, 'https://yt3.googleusercontent.com/rQAcgHKTRoaT4vZpsd_kvhhYcUgs4rWRIr5bV2mE62aGZY3MmM7C31wRBXFs5Pb5Zxp3g1O7Og=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ahmedsobhy9055' }], 'إنجليزي'),
      CR('مس زينب سعيد (English Maven)', 1, 'https://yt3.googleusercontent.com/DYAHdvaN9YdUVYAiwtRk-ighY4yncEHO7Snzauw6vgIu0QmDjEfVvDTMop4MQFd5HkT5j1Kknss=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@EnglishMaven_misszainabsaeed' }], 'إنجليزي'),
      CR('د/ عمر أحمد عبدالفتاح', 1, 'https://yt3.googleusercontent.com/bw3-3GqABdAs0FGvezM3ezwPgmrXwVA-TB-XBU87Fes4sbXxXvNncvl1Tw-b7eiGO8vefl_w=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Dr_Omar' }], 'إنجليزي'),
      CR('مستر محمد شعبان (مستر انجلش)', 1, 'https://yt3.googleusercontent.com/O3c0CtEUWMrQr2eAEZHK5UiBN5dWOqa3-90Sshkg-AxB50vwW8bmR8NAzMc0b6XoiYdIDtrS8w=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mr.mohamedshaaban' }], 'إنجليزي'),
      CR('مستر أحمد طارق (عبقري لغة)', 1, 'https://yt3.googleusercontent.com/fwOMHsXFis4DFiaJTfnvfiNy_uv2deQZcj0i0lOgLDjCGhsIGM5ibb6q4_2QZ0BGxvXu8YYB=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mr-genius.' }], 'إنجليزي'),
      CR('مس ياسمين (English with Yasmina)', 1, 'https://yt3.googleusercontent.com/SI1I3gVktaswbnkdqaMC9rTU_4Vm6z-MlDR1RQ5IKgo63qOp0zeLJpoop03VQuEIeB3vd7asYz4=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@englishwithyasmina' }], 'إنجليزي'),
      CR('مس مي ماجدي (More English)', 1, 'https://yt3.googleusercontent.com/bgtpSgOJ1NV0s3kGURO0jln2EkSM_TCIjdnCgdpSsSJbYuoKu_GvRPgDrJG1i7UOaoM2BYntOQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@moreenglish88' }], 'إنجليزي'),
      CR('مستر بسام الطيب', 1, 'https://yt3.googleusercontent.com/5Mpq8EXUPPeeCNBD6Ar5HCgwzirSQfsQwI0Y9WqVXXrHEit8WDGqR2bfvTWEKI3f29IVnHu6AA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@english.courses84' }], 'إنجليزي'),
      CR('قناة Doctor English', 1, 'https://yt3.googleusercontent.com/FrYWqdLWxJYvtRx-A-bQ5LRV4TJ5507-RWsOpR13Ye1Vvv4Z5xMgAr-UVf4xPGlSuRpLy03xCA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@DrEnglishLearn' }], 'إنجليزي'),
      CR('أ/ أحمد السقا', 1, 'https://yt3.googleusercontent.com/DznWJ0NNOGkU-9coum9jyd0mMES1qiinTam2PgxTskT17S_k82_QJAwHc2i4g9v9VRjMuw952HQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mrelsaka' }], 'برمجة وذكاء اصطناعي'),
      CR('م. سما علي (برموجة)', 1, 'https://yt3.googleusercontent.com/Noz0ZIyvJZ7l9Xadhv0cD1wDEPecj6qJ_VII1ryytXwtYA4wudVCzK7-l7Zrpm0nb1N-lDCpQlM=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@parmoga' }], 'برمجة وذكاء اصطناعي'),
      CR('أ/ محمد غنيم (البرمجة مع غنيم)', 1, 'https://yt3.googleusercontent.com/ZRe3GoPjAle_J3MYS4lvr5xsP7r4_iGpENpoksYD3FyMI5m55H0TRd9bwHVg0Jl1-UPA6X64=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@CodingWithGhonaim' }], 'برمجة وذكاء اصطناعي'),
      CR('أ/ أحمد حامد', 1, 'https://yt3.googleusercontent.com/csvarPRhkSNJ6wkS5rjUjBwpi1eLzMSTmd9UnKlOPIWuayO4XTHuj5kEqijPCNcs0D0tXstfSg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ahmedhamed-db2bw' }], 'برمجة وذكاء اصطناعي'),
      CR('م/ فادي توفيق', 1, 'https://yt3.googleusercontent.com/aYlsGt0_lzEqiTE0l0qaDzr7fhkaPW3UcXPD8hnGwh3VgmwA7PX_nZ-aykRq81yFy_HX1kQmwWw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@engfaditawfek7624' }], 'فيزياء'),
      CR('د/ أحمد المأذون', 1, null, [{ p: 'الموقع الرسمي', u: 'https://www.elmaazon.net/' }], 'فيزياء'),
      CR('د/ جوزيف عادل', 1, 'https://yt3.googleusercontent.com/KF3MqodPfOOw2T49asYsJeuu4m9rX-0N2B1c6YwZRZTSW0i7GYogCHbGqsPZjjYMjzx1kyukEGk=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCio8Cb_y13hw1zhuFIM-fWQ' }], 'كيمياء'),
      CR('مستر أحمد الفواخري', 1, null, [{ p: 'الموقع الرسمي', u: 'https://ahmed-fawakhri.com/' }], 'رياضيات'),
      CR('Ali Abdaal', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_m2xx6mCZwsyjARnkwBKJxEv0FqGxGS2NwWNkjWH__Smw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@aliabdaal' }]),
      CR('tecmath', 0, 'https://yt3.googleusercontent.com/JFKdbjL1CeCNSu2yM47hhExVXGMSElWHC6amiAF9sFA-MAM-hQr5fmGK2ToqXnf_QYQ1OjSO=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@tecmath' }]),
    ],
    plumber: [
      CR('أعمال السباكة بالامارات', 1, 'https://yt3.googleusercontent.com/IIK_R4cOFNXxQlGEWFVau5mgh7aUOlq7NqJjhIq-cOwATGwKnYuHh8XEdnRW9hP7HxEWZAWomA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCZZYmEdhYi168xa2jbA8kZA' }]),
      CR('رمضان وعالم السباكه اليوم فوزي', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_mofTcf-Oh58zUHcZ1SWmnxjJMOcqDE0r38GYzCEIt6WP8=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC1_DQU6INLQ5H5ktM0upKcA' }], 'سباكة'),
    ],
    carpenter: [
      CR('m3b3dina', 1, 'https://yt3.googleusercontent.com/vGc3wuc9VHmsEk4kLayGW0PFwiLV5k3x4OBgVMhanuOeTLh3qhuv07MGJAXuVaLsQCaJaAz6lg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC2uJVej_m1JvYRaegTNiXUw' }]),
      CR('فن النجارة والديكور', 1, 'https://yt3.googleusercontent.com/-2o8atIPR-hUpqkmffdizafF2Kv1da6wT_N76oUUPIvnms_lV3shzn2q4YrBpfM2j04THYsj=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCHp3kb5in_cPQ0b1f-KPfkA' }], 'نجارة وديكور'),
    ],
    tailoring: [
      CR('مع بعض نتعلم الخياطه والتفصيل', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kEtgwZO2_VMXvufKcZp9g64UUo-0lkn3heLmcX9W0KLw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC-sjqNKxjafaXpyEwd0734g' }]),
      CR('Couturière Saloumi', 1, 'https://yt3.googleusercontent.com/NReIZUg5Q-1cPk54NGDcYmx4NvHYIEYk3l2xgwsM72IUIUWAUtVBxaHsEn7fbFQTaeYS0olmuA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Saloumi-v7k' }], 'خياطة وتفصيل'),
    ],
    law: [
      CR('Lawyers TV - Qanonbelaraby', 1, 'https://yt3.googleusercontent.com/4stFx2h-1M1GveiqSyUw3bC7v47PVbDrwQi7kfWym4jFVl_-kSQPB3vYWzXVDkcDEhiPXYSzjg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCFgK_2UFe8NVCHVsJudkcvw' }]),
      CR('LegalEagle', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kwW7uBHNuJln3mwjAD39KvwvTbVKtoTONHGwiaAp3Njw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@LegalEagle' }]),
      CR('نقابة المحامين المصرية', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_mu2WELlvYO7spmTHHw25Gz37KaIQ--7Iesfl6JN3qgxus=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Egyptian-Bar-Association' }], 'نقابة المحامين'),
      CR('alqanun bibasata | القانون ببساطة', 1, 'https://yt3.googleusercontent.com/hNzax1OsLvt2ZCmpDykExIefrLCprSjjOa7G8jqOjnyX4PmZMwZk4Kja38iEBOwPiDIjdqwk=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCWErXAwydjjm-0gMwrF0f8Q' }], 'قانون مصري'),
    ],
    aviation: [
      CR('Mentour Pilot', 0, 'https://yt3.googleusercontent.com/fGvWBj_aMZpY0aIKj0QqHC-1H77mdaNOEaCnhNgsWJaR5FTV1MD19weFhWUIGR97FHtuIRCE=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@MentourPilot' }]),
      CR('Pilot Beshoy Ghobrial', 1, 'https://yt3.googleusercontent.com/RePh42JaJb4FJDKq3pGsj-3zrikTuqcJN4vvUxft37g3dxbvo2t6qkbi2TZ985k_ZpBfPlSDMjk=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Pilot_Beshoy_Ghobrial' }], 'طيران ودراسة الطيران'),
    ],
    marketing: [
      CR('Ayman Rabiie', 1, 'https://yt3.googleusercontent.com/SdIHJ4cyCCD9QFD8G2OwbJ0C-mcYjlF7hw3jzUKCt_ESUbwUtgkYJP0e4EJZyWeO8jMJ2nsK=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC6Mjob1252VW7hwKEdbb_AQ' }]),
      CR('Y Combinator', 0, 'https://yt3.googleusercontent.com/dGyATx87Fp_s1nZvnupUFSnMqbAPZ6nqRby9Esk1m6YE41iBq-9Z8iGoIgHTCT9SiDBUpP2V=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@ycombinator' }]),
      CR('عمر كمال - Omar Kamal', 1, 'https://yt3.googleusercontent.com/SlMsGvz8xp_1IUkRUDbIuvE-61XWWHaMnzpLPhA4D7-jkT_o3ATGZ_oCGU-S2aPJ_ozwd1P5Cf0=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Omar_Kamal3' }], 'تسويق رقمي'),
    ],
    business: [
      CR('Y Combinator', 0, 'https://yt3.googleusercontent.com/dGyATx87Fp_s1nZvnupUFSnMqbAPZ6nqRby9Esk1m6YE41iBq-9Z8iGoIgHTCT9SiDBUpP2V=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@ycombinator' }]),
      CR('Business بالعربي', 1, 'https://yt3.googleusercontent.com/lIeQlq6iC1Z541PawJgtgAmDo1xEFptdEZkJhyl_J78KrcrH7IRdibsqZA3g2BJ08zmwuORyjes=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Businessbelarabi' }], 'إدارة أعمال وريادة'),
    ],
    office: [
      CR('Leila Gharani', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_nRcy9yiYCsCEjQ0_Dwi_BjpnrMbBa2ov10Y2flDk-otH0=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@LeilaGharani' }]),
      CR('Kevin Stratvert', 0, 'https://yt3.googleusercontent.com/FHaircC3fnPqOhk3M4POJQlPF2_yVnCj5W60SNbFL_zK5jzmJ5mNyFVaoLKZufC4uPo4WP8gQw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@KevinStratvert' }]),
      CR('Aymen Excel', 1, 'https://yt3.googleusercontent.com/sZXnUur6BftzjaS3sHXcsiKgZCfZ7SdA5OadhDf-pywxl8h_YymdbJXk8pGTTlNXNagys63v=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@aymenexcel1921' }], 'إكسل وPower BI'),
    ],
    languages: [
      CR('zAmericanEnglish', 1, 'https://yt3.googleusercontent.com/NyQ3REFO7rvV-BwxEDcnMxElh5Q-QMIH5EGUU84JVxFPW5pesTq4Ee4bPzW2Lyf25BlwXEE3Fw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@zAmericanEnglish' }]),
      CR('Easy Languages', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kx83_wwoCXhqWgBw4RuB95RuL1g8DjNxyIf6aYt-yaPqI=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@EasyLanguages' }]),
      CR('Slovak Girl', 0, 'https://yt3.googleusercontent.com/0aCCnocxjwcrfSvGj77DKI9kY9pk_oyPJ_fgdbOWulYZebn3YmETYxNnwzNsyG_5vGw3eZgW0b4=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@SlovakGirlTami' }]),
      CR('تعلم الانجليزية مع مراد', 1, 'https://yt3.googleusercontent.com/HT6BlzKoB9rO2OyCDcRKKNxISSMA1GHki03KnkdEgKVOCoO4RczwtXy4qufk5ehBugng_mm-1Q=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@moradenglish1' }], 'تعلم الإنجليزية'),
    ],
    fitpro: [
      CR('Jeff Nippard', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_k3d_sCJXZcQk5KQTlFzdGMIJwJpZ9g2W07Z616E5DENGI=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@JeffNippard' }]),
      CR('PhysioFit', 1, 'https://yt3.googleusercontent.com/rpzpdAmboLuHKojjIp3DHFCYFeVtHvLRTZJIRgf7bNX_WEug-ezudH5SOJtvlLOGPSN72CCq=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@PhysioFit_Official' }], 'لياقة وتغذية'),
    ],
    games: [
      CR('شبكة العاب العرب | Arab Games Network', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_mid9j0O4gqIjBuoWNK3CG72LRvFpxzoFtEdjhngld91l0=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCV2JkEBmtfSYGAIlprAhAyQ' }], 'تختيم وليتس بلاي'),
      CR('محطة عبدالعزيز للالعاب', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nisRywA_mFin1vq3ikdCPOIXZApKXjRBKEVtXOwKAXMoI=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC2KMG2D2ITTCGJhULjkpWHw' }], 'تختيم وليتس بلاي'),
      CR('مـلـزلـز MLZLZ', 1, 'https://yt3.googleusercontent.com/FCrhXsjVV1QEErUeIHWNJEuAS8PUGJ9nGo0LdxErVjuMp4v5VRtH9X6Zt-K_o9qWC0O2LolF8A=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCneq-pXhApziFpje2tIfofw' }], 'تختيم وليتس بلاي'),
      CR('Doctor Misho', 1, 'https://yt3.googleusercontent.com/jIZgGyPuNgpdI1g0dxbxm7Cfe4TKZVOIBoHiVIi6feT6WoA0yB8LX1BQ1piv5JonYTgOVWNhIw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@DoctorMisho' }], 'تختيم وليتس بلاي'),
      CR('وار بيست - WarBeast', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kZQ5MlFJ9SATdz-hbik0B3Bd-MiTeLQqYcPy_zz04kKA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@sheriftharwat7' }], 'تختيم وليتس بلاي'),
      CR('عمر بويكا', 1, 'https://yt3.googleusercontent.com/MUGlCpfEBUPVITwFpH8lQwyU4lRL5vW_LHMopsf3iscaG1nIy21MVKQ46k-_3Yu5ZuwyHMeMyA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@omarboyka1' }], 'تختيم وليتس بلاي'),
      CR('EstubeGaming', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_mVbhp3nJg7LJKR28YqwrOs5ywZ01fzMu-EnrGModC22es=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@estubegaming' }], 'تختيم وليتس بلاي'),
      CR('سوب | Sop', 1, 'https://yt3.googleusercontent.com/BSUHZYdZVvTO1woARcVA81Q730QsELgLERzc0J-EkmweKGoa7GVo0bRjV58MuAN2FEcN3QuM=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@sop_dev' }], 'تختيم وليتس بلاي'),
      CR('العم ميدو جيمر Al3mMedo Gamer', 1, 'https://yt3.googleusercontent.com/zWVOjADnxEAceiAhdZ70b8ThZTv-BLsbx08MPkqZSp5orrgJloRCWjFZMmO_O-zd3h24l75hZgA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@al3mmedo' }], 'تختيم وليتس بلاي'),
      CR('Mkamel', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kBoaMNf5SNliGlcqCebM6WhysPJ9RmqgFju8850DGhniY=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@MkamelAndSmsmaaa' }], 'تختيم وليتس بلاي'),
      CR('احمد - ستورم', 1, 'https://yt3.googleusercontent.com/7n0inUZ2QrIe15U6Fn9MLhuTI9btUX-HjAS0dbrnL_9Y9648f6g5Hati1bqplFZKSRo2ZEpJcg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@AhmedStorm' }], 'تختيم وليتس بلاي'),
      CR('IQ FATHI', 1, 'https://yt3.googleusercontent.com/aBMt45teFt6YxF-iBczHrYdL4-t9DvL2VNyqcyG2wO4sE5-2O7HHZtwkJtAsD8Nn1XRx6Os-UVk=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@iqfathi' }], 'تختيم وليتس بلاي'),
      CR('Abdullah Reviews', 1, 'https://yt3.googleusercontent.com/Wb3jdXL3A2wbS9Lpl2IRF5Zm-HdDQ3vc_atIb1BsAEVk6mFO9b9Jj8O3WTv4170aJsDvsyR45Q=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC1C2VTdEHmQD-3GINYSHuFA' }], 'مراجعات وأخبار'),
      CR('GAMER SNACK | جيمر سناك', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_ky8qyzq3_iBDFV_1xZc0UBii_ze801g8utdZg383p-IW8=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC1KysDNrX5h8f5Hid62wX_Q' }], 'مراجعات وأخبار'),
      CR('VGA4A', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_loWVaBzkgXGeyqWx-aJecph-G1ShEdXF4xUUXrRidH1HQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCJWIMH12DxtsJZL3u0afHYA' }], 'مراجعات وأخبار'),
      CR('إلْ سورس | L-Source', 1, 'https://yt3.googleusercontent.com/v7FUcJThJV2Di4ODGpNpD2Ir61oVOp4FjkQJK5udiK4jeHlms5qGdlnFQr6_P4CHklNJqzAYXA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCpiuXOvAuP-nC6uEPooAFNg' }], 'تحليل وتغطية'),
      CR('IGN', 0, 'https://yt3.googleusercontent.com/4jRpju9vRtgoIA6SxuIomVcCmjub6ydA1TzGRHts853ZzxRITi41gxP50jTuGBdUlvAgehZJK8Y=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@IGN' }]),
      CR('GameSpot', 0, 'https://yt3.googleusercontent.com/2q8-YlqtAs3pWHamRcooAOvt_M88afnTwo7DYwqvHV9OSGlf2pBa5h3QJGeHrBkBidUjaL0mpA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@gamespot' }]),
      CR('Skill Up', 0, 'https://yt3.googleusercontent.com/CcyQzLCpV1rVfUWeaEgRut_FZGTkOfM7VFc0dG80dm6UraKtid4Tbetka8elQPn-4AABg3k-8A=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@SkillUp' }]),
      CR('Game Maker\'s Toolkit', 0, 'https://yt3.googleusercontent.com/fZzS7tuwCW14i6tAAtGG6q8E1Y3-_k2G36mbn7VNKHOwtaJ4vKF8Es8Ky6745TiNGOAVSAyR6A=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@GMTK' }]),
      CR('theScore esports', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mEpsvCCkBrxRjU2YNUrNcdwS24be9mRbhpWrnSyGJnhUI=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@theScoreesports' }])
    ],
    anime: [
      CR('ANEX SENPAI', 1, 'https://yt3.googleusercontent.com/guS3O40yDSdbJpA4gklyDevs83v8wcxDB1AwxOlotLmG7WGocyosHqPzOUYSQPilQ9tFWW7hnZQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCWkhP_z9_LmLCA-ni3Cjh_g' }], 'تحليل ونقاش'),
      CR('Yeager Senshi - سامر', 1, 'https://yt3.googleusercontent.com/LSCWPKUF4a2s3YZ1DAv6eq9NVgNSHCvd20x1pHt5GtkeszQHbr1vu5wcebvVRUtFSepSUD66=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCg-NLj2DwmBWIW6EoKb7BTA' }], 'تحليل ونقاش'),
      CR('SupeR PrestigE', 1, 'https://yt3.googleusercontent.com/6X9UQBbzTb-DFAvEW85m0L_p07oBp2JCaO2k0wyfr2Y9VCZgNH5_86t_-Hy2dgijsrRI7TXD=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@superprestige1' }], 'تلخيصات'),
      CR('انمى تراك | AnimeTrack', 1, 'https://yt3.googleusercontent.com/L33J-osmWjYcROwcyjLVdqtIv67OKYapjSuR_1hYXuObUs6we_V216PGZ2Lf6EMLMmh1HX_Vcw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@aniiimetrack' }], 'تلخيصات'),
      CR('محطة الانمي', 1, 'https://yt3.googleusercontent.com/dxqEK5Io-fUrykydixYbnAIj_7MLUYXL8nEkVdO-tdG-h99KRZLuLFilqbATObfu4tXmu6CNlw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@mlkhsatanime' }], 'تلخيصات'),
      CR('أنمي من الآخر', 1, 'https://yt3.googleusercontent.com/X_ih0HLWAeKeKdm5hxvs-7s7wSw3i9br-3teaNYR77pk8fhqVWeHR3GDEQBwPf4VY3WurI4Z=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@animeyou719' }], 'تلخيصات'),
      CR('حكايه انمي كامل', 1, 'https://yt3.googleusercontent.com/MceIkXyrpLyEUkoUchQcfqEL7vB1cJLsV_Ncc_ddQE79hMdk1zLHJd9kt49wMzaBXY-FlqDc=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@hekayt-anime' }], 'تلخيصات'),
      CR('مقهى الانمي_Anime cafa', 1, 'https://yt3.googleusercontent.com/7NmWoXHWGVDjH2YzzWhBkE-kW5X9uJj2bcCZiqXUozJoXmnAd2lkXjvhGxFSjfp9toN48hWzGw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@anime_cafe1' }], 'تلخيصات'),
      CR('Dark AnimE', 1, 'https://yt3.googleusercontent.com/XsOFqBkJ-Mi9XZ_2hFbeHFbhdBkfiCwVNEKMVtl8wd6yO6edOOO2RgmBwdjFyOvvW7R61ebQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@darkanime_11' }], 'تلخيصات'),
      CR('HERKLIZ - هركليز', 1, 'https://yt3.googleusercontent.com/NpKuAl0bfHze81QvG1tSsA1tWLZ_IgGNhb5hHGzb129WMskPvHHybWqHBLW33PyGQFIR3TW6VQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@herkliz-anime' }], 'تلخيصات'),
      CR('Gigguk', 0, 'https://yt3.googleusercontent.com/ex06TVdD67trgeP-PKsnz48deASh64ktURCTVJ1i4eIq_U4Px0c0ATNRxCSyiV9jJEyWdH6gtw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@gigguk' }]),
      CR('Mother\'s Basement', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mf9reSjYm5GJHCk_cfF6KUHlw978Qt1aKVnp0eMCScaA4=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@mothersbasement' }])
    ],
    cooking: [
      CR('مطبخنا اليمني Our Yemeni Kitchen', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kIBNpTmrrdLFUGSHp9XjSJjbmiibOSEgsFHFVX21JFxTs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC1JoCw5K0iVcmA1Sf5SQv9g' }]),
      CR('هدوء الطبخ Peaceful Cooking', 1, 'https://yt3.googleusercontent.com/FUwseMYiAQSL4Cd0B19Zua-RJ1n-8tUkV5GgzC74bOwT4WPSa4Dsl8Ht-nirEnB0dhXfxQ8bG9g=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCqWAcrRzruoa1L2koYDkiaw' }])
    ],
    fitness: [
      CR('كوتش كايدو - KOcoach', 1, 'https://yt3.googleusercontent.com/5nIysgz6DuZEg0RSyfUvAz13HtoUQ2Zhigt61axlDQQr5WLTDztnqT4n_CxtFsei1D4Af1LmwA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC49d2h9V782HSW4tWe6t1Ng' }]),
      CR('من غير فزلكة', 1, 'https://yt3.googleusercontent.com/HR8yUZ8bY5MIUIXnI2QO8Hio5sgTdLTdOvnV_-qA0n9ZT_EBLCG34QAlDMRkEx1SIT9ORbqN=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCNMncdFxaUgbd1zYkVi6I7w' }]),
      CR('نبض العضلة', 1, 'https://yt3.googleusercontent.com/IOldMNQRAKLud_6lIACu3CCWp0Bg0GpwyaOKx5JPRP9w0N4Y8GMDQpkOFGRgsPHrtiruEoDo=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@nabdmusclear' }], null),
      CR('Jeff Nippard', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_k3d_sCJXZcQk5KQTlFzdGMIJwJpZ9g2W07Z616E5DENGI=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@JeffNippard' }]),
      CR('ATHLEAN-X', 0, 'https://yt3.googleusercontent.com/UN93iXdFUqIzbOHUOneFgq4hxmqbZVXAxNx-e_OJJ6FRwiQH3Id0SBYa99ezjeZd82wow6nE=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@athleanx' }])
    ],
    photography: [
      CR('Peter McKinnon', 0, 'https://yt3.googleusercontent.com/MGXZihlZFGjJEP3ew_ptOdSfvx1jXFXlMGrEuNMD864fp17F4rEqIEboNxljlw0kJpr3Ss6qRw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@PeterMcKinnon' }]),
      CR('Fady Habashy فادي حبشي', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_lZj69sTdSWUEEL8u6u30qpetpV0PYLuze-YZjV1VDyvHk=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@FadyHabashy' }], 'تصوير فوتوغرافي'),
    ],
    music: [
      CR('Rick Beato', 0, 'https://yt3.googleusercontent.com/ZfDOigTWKzMkwaokreALniSPfAzaAq4v2T9hawgoFmjX4mHULaVyCcySqKjmvcBqvoPyWX7gsg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@RickBeato' }]),
      CR('Ehab Abou-Donia l إيهاب أبودنيا', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_lxnbpteRldcty1WSNpmGQ7ldRPWhhCNeeNeHZAD9sRA2Y=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@EhabAbouDonia' }], 'إنتاج موسيقي'),
    ],
    writing: [
      CR('AJ+ كبريت', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kkTWbv9dhD9ou6ii8dpBFM4zzI7V6ZTH0GAxF_ikbMUcc=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ajpluskibreet' }]),
      CR('Brandon Sanderson', 0, 'https://yt3.googleusercontent.com/nfuxYKdKi_Y6cVrE3uc8PT3unSqgcL3eekHvnQfSBbhry4P31-yNO7O2Qs-d82aIxZ9uHiqe5g=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@BrandSanderson' }]),
      CR('Kettaba', 1, 'https://yt3.googleusercontent.com/HHQBt6qVXQk6a1etPscgsYdyt6FVruzXoQnroGOUIuPZsgYxvIWO-sKKIB6qeHgp4RatqMww1R8=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Kettabacom' }], 'كتابة المحتوى'),
    ],
    islam: [
      CR('قناة الأزهر الشريف الرسمية', 1, null, [{ p: 'يوتيوب', u: 'https://www.youtube.com/@OfficialAzharEG' }], 'جهات رسمية'),
      CR('دار الإفتاء المصرية', 1, null, [{ p: 'يوتيوب', u: 'https://www.youtube.com/c/EgyptDarAlIfta' }], 'جهات رسمية'),
      CR('فاهم بودكاست', 1, null, [{ p: 'يوتيوب', u: 'https://www.youtube.com/@fahem.podcast' }], 'بودكاست')
    ],
    'med-internal': [
      CR('Dr. Ahmed Mowafy د احمد موافي', 1, 'https://yt3.googleusercontent.com/jqxo9HW_a_QVolp5akgymWvGVWX7bxsyv2vNzJTOPMHrXAFeFF4ds0Kxc2InA9VQjkh7eg3l8vs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCW0IAiHXJKPicTjNBVTtpEw' }]),
      CR('Dr. Moaaz Tolba M.D.', 1, 'https://yt3.googleusercontent.com/Yqb-uxfKQk34uHoNs4w-XvyBCVzUi-_091Ola4HqQxNxzQ6rS8fnHnptWsOWnrRSfLxiXJmpJ2s=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCHNzBjxOREruSTjnGgBqKXA' }]),
      CR('طبيب الباطنة العامة', 1, 'https://yt3.googleusercontent.com/jzVotycMfErkE1A6QKtg58UdtI16sQx473ALNdn0BB6CEzdMjX4yIyjZmk7QySpKhOMOomrR=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCYCn1qmrkQiIytJwOB-A-9A' }]),
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('Ninja Nerd', 0, 'https://yt3.googleusercontent.com/K5DaLdWe9bFkSqHePP8Y-19DtmY1TLqxOCjSQ71LEoFYyY_fCgMN27GILWfNnhhVV1HkXlBl=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@NinjaNerdOfficial' }]),
      CR('MedCram', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_krKiLRjxCri5bS9fCfph7natALtsb4XsgN_dlfrcZHJOQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@MedCram' }])
    ],
    'med-surg': [
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('Armando Hasudungan', 0, 'https://yt3.googleusercontent.com/7My0J2MV9BS6TBwe89oRlR-U2QwDjSCz35yAOVYEjtiy1QGuZLyH3_vMRy_Wmq5UzeGwFWim=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@armandohasudungan' }]),
      CR('Dr Osama Maghraby', 1, 'https://yt3.googleusercontent.com/EQwW0zxaEfSOhhYEcuBFXWvCt1v90jMCT2tKuGBMHafguSjuwQ5M1iXqE9qWXSsuQMceM9E_HGA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@OsamaMohamed-tz6um' }], 'جراحة عامة'),
    ],
    'med-peds': [
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('Pediatrics طب الاطفال د/رشا', 1, 'https://yt3.googleusercontent.com/gt1OVDO1gQc81zVRjVtU1n2G7GJhopAD8D5JwM0uOExLJn8UFlsHTqsXhaeoUHy2FGqbzewA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@pediatrics742' }], 'طب أطفال'),
      CR('Dr Ayman Morsy د أيمن مرسي', 1, 'https://yt3.googleusercontent.com/sgkPB2EHD7igI6VAuYmqv5ewoIWwWOfqLQFVZZtZQtTcaNSi1_YaL9cf50acNiNrewiBJPQJ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@draymanmorsy2819' }], 'طب أطفال'),
    ],
    'med-obgyn': [
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('دكتور خالد عبدالملك', 1, 'https://yt3.googleusercontent.com/_l_cJccmPazDNZOt-500djxwJ18xv1wGskksWrun5n0SCZr6QtskWKMav4FJOWSBTvjee_dawQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@drkhaledabdelmalek2468' }], 'نساء وتوليد'),
      CR('Dr.Nadine Alaa Sherif', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_mSPwHCXbM-kPvnZ0_u7WHkmND_zE8CLYsepyQ0kkkTVA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Dr.NadineAlaaSherif' }], 'نساء وتوليد'),
    ],
    'med-ortho': [
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('Khaled Emara', 1, 'https://yt3.googleusercontent.com/uaoShLlPArQzVusBvIYWiCH310f-qHHaQoM-YpdCyjLfX6s_EOsF0cFLOOLoEdip-JLqCcO6NA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Cme4doctorsNGO' }], 'جراحة عظام'),
      CR('Arabic Ortho Juniors', 1, 'https://yt3.googleusercontent.com/sm7-lW0ffJwoeJbbfXbcgox9V0dEsDGTaYy0CmkRPIzwlHli49gqB6QvCW52LxAIbLdv3Y4ZcA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Arabicorthojuniors' }], 'جراحة عظام'),
    ],
    'med-eye-ent': [
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('Dr. AlSayed Abdulmageed', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_lHAaDWyh_BUAhHb0O2QhYUtSr9C-TkxG6h3X3HZLuroW0H=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@dr.alsayedabdulmageed1920' }], 'أنف وأذن وحنجرة'),
      CR('Arab Eye Academy', 1, 'https://yt3.googleusercontent.com/9EhmUL3zqbqKzcbAxjymYasxme9VKf3EoeLQMYIG7Lo3Cbqykl296NF0OVnzxxzvFZqMa0UOHw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ArabEyeAcademy' }], 'طب وجراحة العيون'),
    ],
    'med-neuro-psych': [
      CR('Ninja Nerd', 0, 'https://yt3.googleusercontent.com/K5DaLdWe9bFkSqHePP8Y-19DtmY1TLqxOCjSQ71LEoFYyY_fCgMN27GILWfNnhhVV1HkXlBl=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@NinjaNerdOfficial' }]),
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('علم الأعصاب | The Brainy Brain', 1, 'https://yt3.googleusercontent.com/qdzv8LRrxJkn1xjsgsEv8comvk35MXAod6blCv3IrQnDn38W4ANUGjuGUYdRh1kDiTYPwDrwHcc=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@BrainyBrainpodcast' }], 'علم الأعصاب'),
    ],
    'med-derm': [
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('D.Abdelrahman Reda Dermatology', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kpBoZ1sIN0Xya6Tp1Z5GS4A96BINaWjgs3vU5opeZcXw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@d.abdelrahmanredadermatolo5441' }], 'جلدية'),
      CR('Doctor Ayman', 1, 'https://yt3.googleusercontent.com/xb5eBVg-VlJqYCc2HwHoNjN1IEuxKvRsm6ynPMCGbduQvOWutqNN8wGKQF5Q8UhIkeFHupqRMAs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@DocAyman' }], 'جلدية'),
    ],
    'med-rad-path': [
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('Faysal Zaafarani', 1, 'https://yt3.googleusercontent.com/AU0zYn9i79s7esnAWtoidPh45-YTzXPhZoZRkE2TOiO-pOto4rMgu5L7lIlUc23VWnD-8rdT=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@faysalzaafarani' }], 'أشعة تشخيصية'),
      CR('Pathology - د. أحمد النمر', 1, 'https://yt3.googleusercontent.com/Q4F9tRLHrPd3vXbhwzcarMbK4_iAgrGFacq5P8qQo-3JkOKkt_wjoaQr8mSgHDuDEUqQaxnN=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@pathology-.4382' }], 'باثولوجي'),
    ],
    'med-anes-er': [
      CR('MedCram', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_krKiLRjxCri5bS9fCfph7natALtsb4XsgN_dlfrcZHJOQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@MedCram' }]),
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('تخدير وفارما - خالد العايد', 1, 'https://yt3.googleusercontent.com/By7VlPnKi7UW-fsYZNdh4t2jS-8WPcw8hzPZvdL8UK01AU-haD_PCwUiN-BKhn5xFlBTRmw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Anes_drugs' }], 'تخدير'),
    ],
    'med-family': [
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('Islam khalaf', 1, 'https://yt3.googleusercontent.com/loCHAgx1bWQCpRiPmf50VfyrTGybU-xlGJi2cN1KvVoIPs_xahkRvrvfhhJm-u7l2Cki60r7fl4=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Islamkhalaf' }], 'طب أسرة'),
    ],
    'med-allied': [
      CR('Nursing Zone', 1, 'https://yt3.googleusercontent.com/p795s5PCe8p7ZsMiIpJnvPLy1Atg-tBIUBuClgGe8XqFpyySsIUWV-ZUpnX_cA5FdChoGUS6qg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCUW27cXj1CUWEtCbr83Gczw' }]),
      CR('Dr. Mahmoud The Top', 1, 'https://yt3.googleusercontent.com/rI-SPCi438S3G7jRNWQLRwii7RpdPQJZoAUjpuxV6l2kvk3v4KfXu4rKr4WliJ7aVYzdbrhV=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@dr.mahmoud100' }], 'تمريض'),
      CR('منصة ارتقِ الطبية', 1, 'https://yt3.googleusercontent.com/LYXpWmasNhqnadeB6pvl7v-xjBTQEXdiwoWR98Lzz4PF2cJ-gp8chygPre0tmMgn_rrY9nQ2mA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ErtaqiMedicalPlatform' }], 'تمريض'),
    ],
    doctor: [
      CR('AnatomyZone', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_n4P6IqfPMEEZI_vYd_4lDw7J5mWy6cH2LkrBMbum15wjY=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@AnatomyZone' }]),
      CR('Armando Hasudungan', 0, 'https://yt3.googleusercontent.com/7My0J2MV9BS6TBwe89oRlR-U2QwDjSCz35yAOVYEjtiy1QGuZLyH3_vMRy_Wmq5UzeGwFWim=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@armandohasudungan' }]),
      CR('Osmosis from Elsevier', 0, 'https://yt3.googleusercontent.com/Ws-gG2wpac47eFx0sdkZK9EC3OqL-1tz-P9nCI1u0vMMikAiEFGN4UxtQne5ASENlCS-FlSlMgU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@Osmosis' }]),
      CR('MedCram', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_krKiLRjxCri5bS9fCfph7natALtsb4XsgN_dlfrcZHJOQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/@MedCram' }]),
      CR('للدكاترة فقط', 1, 'https://yt3.googleusercontent.com/uDyZkZt5sgVMiSl8rlT_fyKmidFOGMTfB9CUZ7b9V_jJMuvu71kZGfH5tntlDMfNlG48nltDjw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ForDoctorsOnly' }], 'مصادر ومساعدات للأطباء'),
      CR('Dalia Nabulsi', 1, 'https://yt3.googleusercontent.com/S6u1HZ4dek_8YKN0uHh5Gp6K7pFPnpe9P5rbtSdEKGQ0IvrsqJ4d1bCyfN8Wi7wL29ntOa82ig=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@dalianabulsi' }], 'ملخصات طب باطني'),
    ],
    sport: [
      CR('النصري Des0020', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nP5kbi4ZVas_NnQVTK-ICoXV7qELCcuWZl_cvvaqyK9g=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC2Yb2bVUqR-qyHQuJNtxG4A' }], 'ركوب الخيل'),
      CR('أسطبل فهد عبدالرحمن السويلم للخيل العربية', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nnm3iWrm4GdeF3eLrOV5K_yxgX1Q5GRYnsbY3X_kvFlSw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCVjeI-vFkSSderQL79Jx5fA' }], 'ركوب الخيل'),
      CR('Carmella Abel - Equine Helper', 0, 'https://yt3.googleusercontent.com/4ag7AVHI5zFt9Avkep_pZUZWe4kwxbhPHFzn65RLaWGWlgPVGqvZbP4YwzxsAMSiL-CqIYu-lV0=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCKwMw0JXdRYzXtO6QzEx-9g' }], 'ركوب الخيل'),
      CR('JSHorsemanship', 0, 'https://yt3.googleusercontent.com/PFR2ZauZ0xvQ1wOi7f1orvA9qSEqakE7CpItxJ2EtRba8WX7wyaagYv66epk3OY6pAb_JBcSJq4=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCiNk4xV5fmu6x8HBExSqvug' }], 'ركوب الخيل'),
      CR('SWIM WELL', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_lvbZgYOguoWrELgq3LmLWiTOGgbpEuoZyC_xCy1GLtoQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC9rNsvAcWRh5QIRkPFdhwLg' }], 'السباحة'),
      CR('Marwan Elbaroudy', 1, 'https://yt3.googleusercontent.com/SqwVg1ZfDb9WOV7mWjwAUnaP5gIZ9WVa5I1hZK1_FHtGCycYsXClgl0vSpBjI6Lj9QOlYePf=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCsjcUFY2PmPQQEXC2CCzAog' }], 'السباحة'),
      CR('Kariss Mounir', 1, 'https://yt3.googleusercontent.com/pZytYOMuVHC3WiMjZNhexv25GqGzOtc78rg2Zn38vUSXsHolM4KPOf4T4uVWDyX60MuqWXin=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCjjIhJ-XNrrabwMG2Bnwd3g' }], 'السباحة'),
      CR('Go Deeper', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kcW4XXHbBc7Uxfo_f52Q38jtjmW1e6FrkGA2PptQW0SLg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCfwbOaPu5rFWEVZWnYPslJg' }], 'السباحة'),
      CR('عمرو شوقي - Amr Shawky', 1, 'https://yt3.googleusercontent.com/-bpdYj6DD8mrFjZtanMdBtTj_TZf4ieYO4_UrHpn5dB41t--uPDhENGEeKg5oszgsxuZpYfj2RA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCEPt_IWibAy0Y8uP9KWSccA' }], 'كرة القدم'),
      CR('FIRO', 1, 'https://yt3.googleusercontent.com/F-mDiT7u3oxqidbj2Hl9vtVflvrH1HImYCVCj-2u5ELw7lI_lTEfERPZwV7AqxbCvYyMMo58bg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC4WsQ8Pi_AtRQoQXFnu_lww' }], 'كرة القدم'),
      CR('AllAttack', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kmqQt8yOlN5A8DFkGdnedC6CuZQwH5eG9Bum4lFMafYoI=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UC0Ik25PHaiHCbfGrzu-lBFQ' }], 'كرة القدم'),
      CR('Unisport', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_m696NmAzDS2bA7umyvcpLdFfZqLZ_NSm7ejD7bqLcmavs=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UC5SQGzkWyQSW_fe-URgq7xw' }], 'كرة القدم'),
      CR('Abdi basket', 1, 'https://yt3.googleusercontent.com/R-ZESx_KJja9arNi4XrlEc2Iygcyuy8uWwrskV_79FJ4POv8LmD8C1oPL38aoYzCRonkWQVDqQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCdtiqtILgnnrnpG55BGqF7Q' }], 'كرة السلة'),
      CR('ILoveBasketballTV', 0, 'https://yt3.googleusercontent.com/4Pr6ZJ1lel0mgpvJKMepKvIAKd08X14jyP4yLfhdq_LgFNmCBmzy52Qf4Bo0pH6ebyFnW_qbsQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCgP1mu1UXba9r2owhCHo--g' }], 'كرة السلة'),
      CR('ShotMechanics', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_kZFbc6eX978cmJyHgSaVNMuAqbhZ0xGNdt693QS9kwBFE=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCqjq2Zq6QUwpDR45Ns89YDw' }], 'كرة السلة'),
      CR('SeeMikeDunn', 0, 'https://yt3.googleusercontent.com/Kle6Y-1iFcoRUF00H9b9mKm3xrlJ4KFqVVOLnzbVoJ9Vxcc9AkgZQwWvR1CbMeiTpicfQjoA4Kg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCBopgKE8I0CHtd4490NeWNQ' }], 'كرة السلة'),
      CR('مركز الفاتح الرياضي Alfatih Sports Center', 1, 'https://yt3.googleusercontent.com/mKAjyZO4PaQXXfJnP2Ud5uA4L81a27vTlocLtDZvuKXb0MPrY3417zpYI_UHjEr598L6LxdE=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCdZIn_sNS4GhH0pFVkJrpoQ' }], 'الكاراتيه والفنون القتالية'),
      CR('Amjed Mahyoub', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nLjg3cy_1eCZzMFtlcpVPKas3ROsDKfO4BzEGPgbEMPA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCCryTtuhBZFHNdVa7S6ieUQ' }], 'الكاراتيه والفنون القتالية'),
      CR('karate professional', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_m1zX-owcaGea7O7fkXERpCSy-bVq_K103-OAVyCuT7oA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UC7k-kmjmZZEStZ7KpxDMfCA' }], 'الكاراتيه والفنون القتالية'),
      CR('أحمد سلامة FiTSplitz', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_kvP5Ysflt9YVDuj69USJxFfeoyZb-eP-GSrjsvkQUgaXEj=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCIZQME6sv62JYPYx-JNXd4w' }], 'الملاكمة'),
      CR('Precision Striking', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_lJ2rr_1B4KmmyqV9NWF3zXYbWQZG6Q20OrwYUfsMyjNQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UC4PwJo76WpTOk-3N8dazt1A' }], 'الملاكمة'),
      CR('Skillr Boxing', 0, 'https://yt3.googleusercontent.com/7ZqAqdjptkvio-cRbhKlUHY_FZ_AavstWxVUy1rPWHyvz1JPx_9xg3fMqRdPTZhRS4tHHFstTg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCczcxCUOJu9agXPKQcTa2RQ' }], 'الملاكمة'),
      CR('Aziz Tennis', 1, 'https://yt3.googleusercontent.com/mQlT3NjcF6VTH7H8WNhPLqJR9WwV09iDxQS2s6vCJLkvAYtMdoZ6whnOYN3fLHaW4UWYHjhsPQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCZNILGrKm4v8k6ae5LDxVFw' }], 'التنس'),
      CR('Essential Tennis', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_krPA8xhMsTAezMQaws4fWWKp9Z626JMa7n5TpV40J0qwQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCeCmnibUIaXUI1WEbUO7lVw' }], 'التنس'),
      CR('Intuitive Tennis', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mpRkVjXsq0jssm0eNS7JhXRMp2FxHAg-OWgFRRLLG69Eo=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCtak3C1t8k3u8CVzVGYvemA' }], 'التنس'),
      CR('Top Tennis Training', 0, 'https://yt3.googleusercontent.com/2wBmTOhefxQ3LCTiLjt7YpmCetS-VNXbmeQx5x8jMiLlDy_S57JLjcjxmkEPLqqaq-eFlwne2qU=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCNOhED7RHmzzoxS3YnAUwPQ' }], 'التنس'),
      CR('Yassine Running', 1, 'https://yt3.googleusercontent.com/0rQYqblbZmyFBcBQGNNCflzbD5qXmLJMD6qp8m36vF7idSM5921EXd1FWL5DAylrnKrnhCqYwQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCOVeS-7hWh8Xh4RQ6R3sYlA' }], 'الجري والماراثون'),
      CR('James Dunne', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_nuW9GrUpQkJXdZyoty-oA89bMZkErbJZDz3_7RaIYAqSk=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCEBjuHm_Z6hz8Q6C_dm8bSg' }], 'الجري والماراثون'),
      CR('Ben Parkes', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_mDy4ZoQqcj7DiO_-1z6j2Y6Nu_PvFESGAsJagEM5FdPg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCZPqG0yh_xPm2AyLjffbDvw' }], 'الجري والماراثون'),
      CR('Karama Yoga كراما يوغا', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nmOighwJ7OpBHhRMen2mrH8AiuzTR9kpmgkgk0Hdj_OQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/channel/UCP9wknPaekzfeVLzazVKh_A' }], 'اليوغا والتمدد'),
      CR('Yoga With Adriene', 0, 'https://yt3.googleusercontent.com/qm6um_oBgmmXadNn1CbzvnatZC5uA9mbhhIb_fYx2qOdz16pXmVD8ZoQMoO-LQU98S6PXwJaSA=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCFKE7WVJfvaHW5q283SxchA' }], 'اليوغا والتمدد'),
      CR('Yoga with Kassandra', 0, 'https://yt3.googleusercontent.com/WhS9NJxvfykEmhpyPYw0d14bA3hAKBzbey_PZcKoVX9zygqmduKATnH_EL1q_W4en_XVAooomKI=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCX32D3gKXENrhOXdZjWWtMA' }], 'اليوغا والتمدد'),
      CR('Charlie Follows', 0, 'https://yt3.googleusercontent.com/sVG6ifHLRj9PiX0Cx6KjPCO73mhFCreqaU0TEt2X3HgA1K-5UtNC738WUmUwF47itcZ89nWD=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UC5HdAapbvqWN65GIqpWWL3Q' }], 'اليوغا والتمدد'),
      CR('Alpine Tutorials with George', 0, 'https://yt3.googleusercontent.com/Uz2H_0ZnVU2MlNLlN29NRoRiIJoVx5eWdo64y1aGgZpcp0X7pY3cnrbuA7kFKTdm6QkfURM0gys=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCX9eQazPI3uB9OHG7cKZ_ow' }], 'التزلج على الجليد'),
      CR('Stomp It Tutorials', 0, 'https://yt3.googleusercontent.com/NScPvlZMWRPrA0t_vtkJR3NpqOjxAmWnt5JN8UMMVm-q9iaF2yypNLOvy77gwFf4-mq486iwJg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UC1Ho5YvHCtyReazatbhBowA' }], 'التزلج على الجليد'),
      CR('Maison Sport', 0, 'https://yt3.googleusercontent.com/lpgLsILYtk9BWXwkZxJySZv9CN_j9IzkQO8_KHOZZa5YXjuSx_pdaTQZsh_RxewCpfMW4Dm87w=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCee2z4tQp6bgG5bff-KKUXA' }], 'التزلج على الجليد')
    ],
    skills: [
      CR('Nelson Dellis', 0, 'https://yt3.googleusercontent.com/ytc/AIdro_nS0O7OXvAbyGxVeXbWLbajNRw78ziPM-PBhKkehHLzObo=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UCnINhoHWuVjUDXp7dav5e3A' }], 'ذاكرة وكود مورس'),
      CR('AlfieAesthetics', 0, 'https://yt3.googleusercontent.com/83EWH5hCTud0cLEzg79Wl_sv-cD7vsCWefMiCFCe9plK1-G1S4IGKY7MA4ZekGCQ8EVYMMKw_9s=s128-c-k-c0x00ffffff-no-rj', [{ p: 'YouTube', u: 'https://www.youtube.com/channel/UC2TXg45Dbt2de8auakllW8g' }], 'بقاء في البرية والاتجاهات'),
      CR('Saed Younes', 1, 'https://yt3.googleusercontent.com/4UBb__Zl5vVP1PseoaFQ42H-k-yCaPXufw2m0vwR5wyH-Q_u6cWjhCOQ2C6KOtzX2-YPHzMnOw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@SaedYouness' }], 'مهارات وتطوير ذات'),
    ],
    'employee': [
      CR('سوق العمل', 1, 'https://yt3.googleusercontent.com/BVCM4xxVie06ov-nj_TfYUV-yiWAEk9PpXdcwYmLACxuB_Awz3HtoysAh_9B3Bd3Ronb4WIW9A=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@souqel3amal' }], 'سوق العمل والوظائف')
    ],
    'eng-aero': [
      CR('طيران بالعربي', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_lE8_RVfK8cKlcjiIib6O7AKXqDkzguoEphVKYTuamFvQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@ara.aviation1' }], 'الطيران والفضاء')
    ],
    'eng-bio': [
      CR('الهندسة الطبية الحيوية بالعربي', 1, 'https://yt3.googleusercontent.com/tZAzYz2Vzgq7N_5kVPyVvVwam9J1XyON36LWUHU3Wy0VUXN9TM4QIvJzCzXqweeHIhz8F7WC=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@BMEArabic' }], 'هندسة طبية حيوية'),
      CR('Biomedical Engineering - هندسة طبية', 1, 'https://yt3.googleusercontent.com/oW3jaxkT3UzfYJCDwkgjNqAYgZxtz37Dget-J6X_5I4tYXwAktY2AfKBWnYTTs8HSyb68R5w=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@wesam.shahat' }], 'هندسة طبية حيوية')
    ],
    'eng-chem': [
      CR('Refining Academy', 1, 'https://yt3.googleusercontent.com/I70GhrLry135z83Ls9eb9Fex95PY4AQOpQsl5cHN90khp9AoFOs20T_CJtTBUcmdCpl0TBxX=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@RefiningAcademy' }], 'هندسة كيميائية وعمليات')
    ],
    'eng-env': [
      CR('PhD Hassan Thabet Khrisat', 1, 'https://yt3.googleusercontent.com/lwD5npI2lS0w-rkmsqMmGhZ2yzaI6-PjAAArlZ_XCCA52NiQejMqF06rlz44BcyWrAv-4h7N=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@hassankhrisat' }], 'هندسة المياه والبيئة')
    ],
    'eng-ind': [
      CR('Industro | اندسترو', 1, 'https://yt3.googleusercontent.com/QxkOxeIwQxw5HFEJnP-jRjsz2OXYnkG6LPf8XTrQVbNsrujtzgGT2WuvfDV_VRbZh_TFMh2SlQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Industro' }], 'هندسة صناعية')
    ],
    'eng-mat': [
      CR('قناة اللحام welding', 1, 'https://yt3.googleusercontent.com/0QX4Mt4ILdPdy9O0hIrIu1AJ1PBVrJ0kRSQllQdaDsGxoAZ1WWWB8LgtIQZfodjlHtCq015QwQ=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@welding2246' }], 'لحام وتشكيل المعادن')
    ],
    'eng-petr': [
      CR('Petroleum Engineering_مهندس البترول', 1, 'https://yt3.googleusercontent.com/L67q5p5gTLOwNZaPMmnIp4dMtwT2XoQH26V-vQd_uk3ZWnU1RIm6yR3YcwfXaskK9DLwdFqPZ7Q=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Petroleum_engineer99' }], 'هندسة بترول وحفر'),
      CR('PEH Academy (PEH)', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nIuZ8js79bGOi2Qwg1DJH_mbBjowaay41I6RFIU-qlzg=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@pehacademy247' }], 'بترول وأنابيب')
    ],
    'farmer': [
      CR('إرشادات زراعية مزرعتي', 1, 'https://yt3.googleusercontent.com/ENAu4DdaFPiw5zZxNyEkfxLpgAgb8x6i4KORQ5Wu3oJJHinO_r6QSvnGe_S-dwJcsbxAO_51=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@irshadat.Ziraeia-mazrati' }], 'زراعة وإرشاد زراعي'),
      CR('اسرار الزراعة Farming secrets', 1, 'https://yt3.googleusercontent.com/ytc/AIdro_nEf5gVeT8VATzLNNQd_RC0Hq-gcnNvtgq_2u99C05r3ujm=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Farmingsecrets1' }], 'زراعة ومحاصيل')
    ],
    'merchant': [
      CR('خليفة الحمادي | Khalifa Al Hammadi', 1, 'https://yt3.googleusercontent.com/xKpfV8tHJWP_vjvxPA95CDDCdBDwk4IPWnpZyhN3gD9kv2evgOSnT4RDVrdJq94dlby_MGIsWw=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Khalifakahh' }], 'تجارة إلكترونية'),
      CR('رغيب لايف تيفي', 1, 'https://yt3.googleusercontent.com/E9n0zT0r7el1vmEcGubC1uIK93Qbb0_dKMk7bFsMoKytCrVkFkF03nAPn1HoWWLW39q5lC5EoZM=s128-c-k-c0x00ffffff-no-rj', [{ p: 'يوتيوب', u: 'https://www.youtube.com/@Raghib_live_tv' }], 'تجارة إلكترونية ومشاريع')
    ],
  };
  Object.keys(CREATORS).forEach(function (id) {
    const f = FIELDS.find(function (x) { return x.id === id; });
    if (f) f.creators = CREATORS[id];
  });
  /* ملفات PDF للطلبة: بتتحمّل من مجلد files/student/ على نفس الاستضافة، ومش بتتخزن في الكاش. */
  const STUDENT_FILES = [
    { f: 'student', pi: 0, si: 4,  name: 'ملف PDF — مراجعة نوفمبر في التاريخ (11 صفحة)', url: 'files/student/history-nov-review.pdf' },
    { f: 'student', pi: 0, si: 5,  name: 'ملف PDF — الوحدة 1، الدرس الأول: بناء الدولة المصرية واستمرارها عبر التاريخ (129 صفحة)', url: 'files/student/history-unit1-lesson1.pdf' },
    { f: 'student', pi: 2, si: 4,  name: 'ملف PDF — Unit 21: Performance Tasks & Assessments (139 صفحة)', url: 'files/student/english-unit21-performance-tasks.pdf' },
    { f: 'student', pi: 2, si: 4,  name: 'ملف PDF — إجابات Performance Tasks (101 صفحة)', url: 'files/student/english-performance-tasks-answers.pdf' },
    { f: 'student', pi: 2, si: 51, name: 'ملف PDF — Gerunds & Infinitives (9 صفحات)', url: 'files/student/english-gerund-infinitive.pdf' },
    { f: 'student', pi: 3, si: 1,  name: 'ملف PDF — ورشة الوحدة الأولى (27 صفحة)', url: 'files/student/prog-unit1-workshop.pdf' },
    { f: 'student', pi: 3, si: 5,  name: 'ملف PDF — مذكرة الإجابات النموذجية الموسعة (إعداد: ABDO HASSAN · 56 صفحة)', url: 'files/student/prog-model-answers.pdf' },
    { f: 'student', pi: 3, si: 5,  name: 'ملف PDF — حل تقييمات الترم الأول (72 صفحة)', url: 'files/student/prog-term1-assessments-solutions.pdf' },
    { f: 'student', pi: 3, si: 6,  name: 'ملف PDF — تطور تكنولوجيا المعلومات والتحول الاجتماعي (أحمد السقا · صفحتان)', url: 'files/student/prog-it-transformation.pdf' },
    { f: 'student', pi: 3, si: 10, name: 'ملف PDF — تقنيات التشفير والمصادقة (أحمد السقا · صفحتان)', url: 'files/student/prog-crypto-auth.pdf' }
  ];
  STUDENT_FILES.forEach(function (x) {
    const f = FIELDS.find(function (y) { return y.id === x.f; });
    if (!f) return;
    const ph = (f.phases || [])[x.pi];
    if (!ph) return;
    const st = (ph.steps || [])[x.si];
    if (!st) return;
    st.links = (st.links || []).concat([{ name: x.name, url: x.url }]);
  });

  window.VOLTHUB_DATA = {
    fields: FIELDS,
    icons: ICONS,
    templates: TEMPLATES,
    techIds: ['programming', 'cyber', 'ai', 'networks', 'vibe', 'ml', 'ctf', 'backend', 'apidesign', 'devops', 'seo', 'doctor'],
    version: 2
  };
})();
