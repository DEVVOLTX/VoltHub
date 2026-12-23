/* ============================================================
   VoltHub — anatomy.js
   أداة التشريح التفاعلية: جسم برسم SVG أصلي (مش صور من أي أطلس
   خارجي)، ٦ أنظمة طبقات بتتشغّل وتتقفل، عدّاد قطع ظاهرة،
   وبطاقة لكل عضو بالعربي والإنجليزي.

   الرسم كله من كودنا: مسارات SVG مكتوبة هنا، فالملف بيشتغل أوفلاين
   ومفيش أي صورة أو موديل محمي الحقوق.

   كل قطعة: { id, sys, ar, en, fn, d, s?, w?, m? }
   s:1 = مسار خط (fill:none) · w = سُمك الخط · m:1 = ليها قطعة
   متطابقة على الناحية التانية (بتترسم بمرآة حوالين المحور x=200).
   ============================================================ */
(function () {
  'use strict';

  var SYSTEMS = [
    { id: 'skeleton', name: 'الهيكل العظمي', short: 'هيكل', color: '#e9edff' },
    { id: 'muscles',  name: 'العضلات',        short: 'عضلات', color: '#e05a80' },
    { id: 'organs',   name: 'الأعضاء الداخلية', short: 'أعضاء', color: '#f2994a' },
    { id: 'nerves',   name: 'الجهاز العصبي',  short: 'أعصاب', color: '#f5d34a' },
    { id: 'arteries', name: 'الشرايين',       short: 'شرايين', color: '#ff3d5f' },
    { id: 'veins',    name: 'الأوردة',        short: 'أوردة', color: '#4f8bff' }
  ];

  var PARTS = [
    /* ---------- الهيكل العظمي ---------- */
    { id:'skull', sys:'skeleton', ar:'الجمجمة', en:'Skull', fn:'علبة عظمية بتحمي المخ، وفيها تجاويف للعينين والأنف والأذن.', d:'M174,62a26,31 0 1,0 52,0a26,31 0 1,0 -52,0', o:.3 },
    { id:'jaw', sys:'skeleton', ar:'الفك السفلي', en:'Mandible', fn:'العظمة الوحيدة المتحركة في الرأس؛ حركتها هي اللي بتخليك تعض وتتكلم.', d:'M180,78q20,18 40,0q-4,20 -20,20q-16,0 -20,-20z' },
    { id:'cervical', sys:'skeleton', ar:'الفقار العنقي', en:'Cervical spine', fn:'٧ فقرات بتحمل الرأس وبتسمح للرقبة تلف وتتني.', d:'M192,96h16v24h-16z' },
    { id:'thoracic', sys:'skeleton', ar:'العمود الصدري', en:'Thoracic spine', fn:'١٢ فقرة بيخرج منها الضلوع؛ هو اللي بيثبّت القفص الصدري.', d:'M192,122h16v126h-16z' },
    { id:'lumbar', sys:'skeleton', ar:'العمود القطني', en:'Lumbar spine', fn:'٥ فقرات هي اللي بتشيل وزن النص العلوي من الجسم، وأكتر جزء بيتعب.', d:'M192,250h16v62h-16z' },
    { id:'sacrum', sys:'skeleton', ar:'العجز والعصعص', en:'Sacrum & coccyx', fn:'عظم مثلث بينضم للحوض وبينقل الوزن من العمود للرجلين.', d:'M192,314h16l-4,26h-8z' },
    { id:'clavicle', sys:'skeleton', ar:'الترقوة', en:'Clavicle', fn:'عظمة المفتاح اللي بتوصل الصدر بعظم الكتف؛ هي أكتر عظمة بتتكسر في الجسم.', d:'M197,129q-18,-6 -33,2', s:1, w:5, m:1 },
    { id:'sternum', sys:'skeleton', ar:'عظمة الصدر (القص)', en:'Sternum', fn:'عظمة مسطحة في وسط الصدر بيوصل بيها أغلب الضلوع من قدام.', d:'M193,132h14v68h-14z' },
    { id:'ribs', sys:'skeleton', ar:'الأضلاع', en:'Ribs', fn:'١٢ زوج بيتقفلوا حوالين القلب والرئتين ويحميوهم من الصدمات.', d:'M196,146q-27,3 -27,16q0,13 24,15M196,168q-29,3 -29,16q0,13 26,15M196,190q-29,3 -29,16q0,12 26,14', s:1, w:4.4, m:1 },
    { id:'humerus', sys:'skeleton', ar:'عظم العضد', en:'Humerus', fn:'عظمة الذراع العلوي بين الكتف والكوع؛ مفصل الكتف فيها هو الأوسع حركة في الجسم.', d:'M155,136L145,292', s:1, w:9, m:1 },
    { id:'radius', sys:'skeleton', ar:'الكعبرة', en:'Radius', fn:'عظمة الساعد اللي على ناحية الإبهام، وبتلف حوالين الزند عشان تلف إيدك.', d:'M144,300L135,418', s:1, w:6, m:1 },
    { id:'ulna', sys:'skeleton', ar:'الزند', en:'Ulna', fn:'عظمة الساعد التانية؛ نهايتها بتعمل مفصل الكوع.', d:'M151,300L142,422', s:1, w:6, m:1 },
    { id:'hand', sys:'skeleton', ar:'عظام اليد', en:'Hand bones', fn:'٢٧ عظمة في كل إيد: رسغ وسلاميات وأصابع، وهي اللي بتخلي قبضتك دقيقة.', d:'M136,424q-3,18 3,30M140,428q2,16 8,26M146,428q4,14 10,22', s:1, w:3, m:1 },
    { id:'pelvis', sys:'skeleton', ar:'الحوض', en:'Pelvis', fn:'حلقة عظمية بتحمل وزن النص العلوي وبتنقله للرجلين، وبتحمي المثانة والأعضاء الداخلية.', d:'M163,306q37,-10 74,0q-6,28 -37,32q-31,-4 -37,-32z' },
    { id:'femur', sys:'skeleton', ar:'عظم الفخذ', en:'Femur', fn:'أطول وأقوى عظمة في الجسم؛ بتستحمل لحد ٣٠ ضعف وزن الجسم وهي واقفة.', d:'M181,322L178,498', s:1, w:11, m:1 },
    { id:'patella', sys:'skeleton', ar:'رضفة الركبة', en:'Patella', fn:'عظمة صغيرة في مقدمة الركبة بتحمي المفصل وبتزوّد قوة عضلة الفخذ.', d:'M171,505a8,8 0 1,0 16,0a8,8 0 1,0 -16,0', m:1 },
    { id:'tibia', sys:'skeleton', ar:'الظنبوب (قصبة الرجل)', en:'Tibia', fn:'العظمة الأساسية في الساق اللي بتشيل الوزن، وبتعمل مفصل الكاحل.', d:'M180,514L176,680', s:1, w:9, m:1 },
    { id:'fibula', sys:'skeleton', ar:'الشظية', en:'Fibula', fn:'عظمة رفيعة جنب الظنبوب؛ وظيفتها تثبيت الكاحل أكتر من حمل الوزن.', d:'M190,516L187,676', s:1, w:5, m:1 },
    { id:'foot', sys:'skeleton', ar:'عظام القدم', en:'Foot bones', fn:'٢٦ عظمة بيعملوا قوس القدم اللي بيوزّع الوزن ويمتص الصدمة مع كل خطوة.', d:'M176,688q-4,14 -16,22h34q4,-12 -2,-22z', m:1 }
  ];

  PARTS.push(
    /* ---------- العضلات ---------- */
    { id:'scm', sys:'muscles', ar:'العضلة القصية الترقوية الحلمية', en:'Sternocleidomastoid', fn:'بتلف الرقبة وتميّل الرأس؛ هي اللي بتبان واقفة لما تبص لجنب.', d:'M194,100q-10,14 -4,26q7,-10 9,-24z', m:1 },
    { id:'trapezius', sys:'muscles', ar:'العضلة شبه المنحرفة', en:'Trapezius', fn:'بترفع الكتف وبتقرّب لوح الكتف للعمود؛ مكان الشد الأشهر من الجلوس الغلط.', d:'M199,123q-24,-3 -40,10q18,9 40,5z', m:1 },
    { id:'deltoid', sys:'muscles', ar:'العضلة الدالية', en:'Deltoid', fn:'غطاء الكتف اللي بيرفع الذراع لجنب ولقدام ولورا.', d:'M153,124q-18,6 -18,30q14,8 26,-2q4,-18 -8,-28z', m:1 },
    { id:'pectoralis', sys:'muscles', ar:'العضلة الصدرية الكبيرة', en:'Pectoralis major', fn:'بتقرّب الذراع على الصدر وبتلفها لجوه؛ هي أساس الدفع في أي تمرين ضغط.', d:'M197,130q-30,0 -42,16q8,26 42,20z', m:1 },
    { id:'biceps', sys:'muscles', ar:'العضلة ذات الرأسين العضدية', en:'Biceps brachii', fn:'بتثني الكوع وبتلف الساعد؛ عضلة المقدمة اللي بتكبر مع السحب والرفع.', d:'M152,158q-13,26 -9,62q11,9 17,-3q0,-34 -8,-59z', m:1 },
    { id:'triceps', sys:'muscles', ar:'العضلة ثلاثية الرؤوس', en:'Triceps brachii', fn:'بتمد الكوع للخلف؛ عكس البايسبس وبتشتغل في أي دفع أو شد.', d:'M164,160q12,28 8,62q-10,8 -15,-4q0,-32 7,-58z', m:1 },
    { id:'forearm', sys:'muscles', ar:'عضلات الساعد', en:'Forearm flexors', fn:'بتحرّك الرسغ والصوابع وبتمسك بقوة؛ فيها عضلات القبضة كلها.', d:'M146,232q-11,30 -6,72q9,9 15,-3q0,-36 -9,-69z', m:1 },
    { id:'abs', sys:'muscles', ar:'العضلة المستقيمة البطنية', en:'Rectus abdominis', fn:'بتثني الجذع للأمام وبتثبّت الحوض؛ اللي بتقسمها خطوط البطن.', d:'M199,198h15v104h-15z', m:1 },
    { id:'oblique', sys:'muscles', ar:'العضلة المائلة الخارجية', en:'External oblique', fn:'بتلف الجذع وتميّله لجنب، وبتساعد في التنفس القوي والسعال.', d:'M188,200q-17,26 -8,62q11,-8 13,-32z', m:1 },
    { id:'quadriceps', sys:'muscles', ar:'العضلة الرباعية الفخذية', en:'Quadriceps', fn:'بتمد الركبة وهي أقوى عضلة في الجسم؛ اللي بتقوم من الكرسي وبتطلع السلالم.', d:'M172,326q-15,60 -7,122q13,10 21,-3q6,-60 -2,-119z', m:1 },
    { id:'tibialis', sys:'muscles', ar:'العضلة الظنبوبية الأمامية', en:'Tibialis anterior', fn:'بترفع مقدمة القدم؛ ضعفها بيعمل تعثّر ومشي غير متوازن.', d:'M175,520q-8,50 -2,98q9,8 15,-5q2,-50 -4,-93z', m:1 },
    { id:'gastro', sys:'muscles', ar:'عضلة السمانة', en:'Gastrocnemius', fn:'بتمد الكاحل فتدفعك لقدام في المشي والجري، وبتمتص صدمة كل خطوة.', d:'M193,516q11,50 5,98q-9,7 -13,-6q-2,-50 8,-92z', m:1 }
  );

  PARTS.push(
    /* ---------- الأعضاء الداخلية ---------- */
    { id:'trachea', sys:'organs', ar:'القصبة الهوائية', en:'Trachea', fn:'أنبوب بيوصّل الهوا من الحنجرة للرئتين، وحلقاته الغضروفية بتمنعه يقفل.', d:'M195,100h10v32h-10z' },
    { id:'thyroid', sys:'organs', ar:'الغدة الدرقية', en:'Thyroid gland', fn:'بتفرز هرمونات التمثيل الغذائي؛ زيادتها بتسرّع الجسم ونقصها بيبطّأه.', d:'M190,110q10,-6 10,6q0,9 -10,9q-10,0 -10,-9q0,-12 10,-6z' },
    { id:'lungs', sys:'organs', ar:'الرئة', en:'Lung', fn:'بتاخد الأكسجين وتطلّع ثاني أكسيد الكربون؛ فيها ٣٠٠ مليون حويصلة هوائية.', d:'M196,140c-15,0 -27,12 -27,32c0,24 4,42 12,52c8,6 15,2 15,-10z', m:1 },
    { id:'heart', sys:'organs', ar:'القلب', en:'Heart', fn:'مضخة عضلية بتدفع الدم لكل الجسم حوالي ١٠٠ ألف مرة في اليوم.', d:'M205,166c8,-7 20,-3 20,9c0,14 -11,24 -19,31c-8,-7 -17,-17 -17,-28c0,-12 9,-19 16,-12z', c:'#ff5470' },
    { id:'liver', sys:'organs', ar:'الكبد', en:'Liver', fn:'أكبر عضو داخلي: بيفلتر الدم وبيصنّع الصفرا وبيخزّن الجلوكوز والفيتامينات.', d:'M168,204c14,-5 28,-1 28,12c0,12 -10,20 -22,19c-9,-1 -12,-25 -6,-31z', c:'#b8663f' },
    { id:'stomach', sys:'organs', ar:'المعدة', en:'Stomach', fn:'بتخزّن الأكل وبتخلطه بحمض قوي قبل ما يروح للأمعاء.', d:'M205,212c10,-6 19,2 18,14c-1,11 -10,17 -17,13c-6,-5 -8,-22 -1,-27z', c:'#d98a4a' },
    { id:'spleen', sys:'organs', ar:'الطحال', en:'Spleen', fn:'بيفلتر خلايا الدم القديمة وبيشارك في مناعة الجسم.', d:'M226,232q10,2 8,14q-2,10 -10,8q-4,-10 2,-22z', c:'#8e5fa8' },
    { id:'pancreas', sys:'organs', ar:'البنكرياس', en:'Pancreas', fn:'بيفرز الأنسولين لضبط السكر وإنزيمات لهضم الأكل.', d:'M186,246q14,8 30,0', s:1, w:7, c:'#e0b04a' },
    { id:'kidney', sys:'organs', ar:'الكلى', en:'Kidney', fn:'بتنقي الدم وبتطلّع البول، وبتظبط الأملاح وضغط الدم.', d:'M176,236q-11,16 0,32q11,4 13,-15q0,-15 -13,-17z', c:'#8b5a9e', m:1 },
    { id:'intestine', sys:'organs', ar:'الأمعاء الدقيقة', en:'Small intestine', fn:'أطول جزء في الجهاز الهضمي (٦–٧ متر) وبيحصل فيه امتصاص الأكل.', d:'M179,262h30q9,0 9,9t-9,9h-30q-9,0 -9,9t9,9h30q9,0 9,8', s:1, w:7, c:'#e6a15c' },
    { id:'colon', sys:'organs', ar:'الأمعاء الغليظة', en:'Large intestine', fn:'بتمتص المية والأملاح وبتكوّن البراز قبل خروجه.', d:'M173,254v46q0,7 7,7h40q7,0 7,-7v-46M199,307v12', s:1, w:8, c:'#c98a4e' },
    { id:'bladder', sys:'organs', ar:'المثانة', en:'Urinary bladder', fn:'كيس عضلي بيخزّن البول لحد ما يطلع.', d:'M190,320q10,-7 20,0q5,13 -10,17q-15,-4 -10,-17z', c:'#e3c07a' }
  );

  PARTS.push(
    /* ---------- الجهاز العصبي ---------- */
    { id:'cerebrum', sys:'nerves', ar:'المخ (المخ الأكبر)', en:'Cerebrum', fn:'مركز التفكير والحركة الإرادية والذاكرة والكلام؛ بياخد أكبر جزء من المخ.', d:'M186,52q13,-10 26,0q8,12 -2,18q-13,6 -22,-1q-8,-7 -2,-17z' },
    { id:'cerebellum', sys:'nerves', ar:'المخيخ', en:'Cerebellum', fn:'بيظبط التوازن وتناسق الحركة؛ تلفه بيعمل ترنّح في المشي.', d:'M190,76a11,7 0 1,0 22,0a11,7 0 1,0 -22,0' },
    { id:'brainstem', sys:'nerves', ar:'جذع الدماغ', en:'Brainstem', fn:'بيوصل المخ بالحبل الشوكي وبيتحكم في التنفس ونبض القلب بلا وعي منك.', d:'M195,86h10v16h-10z' },
    { id:'cord', sys:'nerves', ar:'الحبل الشوكي', en:'Spinal cord', fn:'كابل أعصاب جوه العمود الفقري بينقل الإشارات بين المخ وباقي الجسم.', d:'M197,102v212', s:1, w:5 },
    { id:'plexus', sys:'nerves', ar:'الضفيرة العضدية', en:'Brachial plexus', fn:'شبكة أعصاب عند الرقبة بتغذّي الكتف والذراع والإيد كلها.', d:'M198,124q-22,4 -34,16M188,132q-16,6 -26,18', s:1, w:3, m:1 },
    { id:'armnerve', sys:'nerves', ar:'أعصاب الذراع', en:'Arm nerves', fn:'أعصاب بتوصل الإحساس والحركة للذراع واليد؛ الضغط عليها بيعمل تنميل.', d:'M148,152L138,296L132,412', s:1, w:2.6, m:1 },
    { id:'femoral', sys:'nerves', ar:'العصب الفخذي', en:'Femoral nerve', fn:'بيحرّك عضلات الفخذ الأمامية وبيحسّ مقدمة الفخذ والركبة.', d:'M183,320L179,420', s:1, w:3, m:1 },
    { id:'sciatic', sys:'nerves', ar:'العصب الوركي', en:'Sciatic nerve', fn:'أسمك عصب في الجسم؛ من الحوض لآخر القدم، والضغط عليه هو «عرق النسا».', d:'M188,316q-9,60 -6,130', s:1, w:4, m:1 },
    { id:'tibial', sys:'nerves', ar:'العصب الظنبوبي', en:'Tibial nerve', fn:'بيكمّل الطريق لأسفل الساق والقدم وبيتحكم في عضلات المشي.', d:'M182,450L178,660', s:1, w:3, m:1 },

    /* ---------- الشرايين ---------- */
    { id:'aorta', sys:'arteries', ar:'الأبهر (الأورطي)', en:'Aorta', fn:'أكبر شريان في الجسم؛ بيطلع من القلب وبيوزّع الدم لكل الأعضاء.', d:'M198,150c0,-10 8,-16 16,-12c8,4 8,14 2,20M210,160c-6,6 -8,12 -8,20v92c0,10 -3,18 -8,24', s:1, w:7 },
    { id:'carotid', sys:'arteries', ar:'الشريان السباتي', en:'Carotid artery', fn:'بيغذّي المخ والوش؛ النبض اللي بتحسّه في رقبتك هو ده.', d:'M196,112q-6,-8 -8,-22', s:1, w:4, m:1 },
    { id:'subclavian', sys:'arteries', ar:'الشريان تحت الترقوة', en:'Subclavian artery', fn:'بيغذّي الذراع والكتف وبيوصل للدماغ من ورا.', d:'M198,128q-22,-2 -38,6', s:1, w:5, m:1 },
    { id:'brachial', sys:'arteries', ar:'الشريان العضدي', en:'Brachial artery', fn:'الشريان اللي بيتقاس عنده ضغط الدم في الذراع.', d:'M153,150L142,294', s:1, w:4, m:1 },
    { id:'radial', sys:'arteries', ar:'الشريان الكعبري', en:'Radial artery', fn:'بيمشي على ناحية الإبهام؛ النبض اللي بتقيسه في رسغك هو ده.', d:'M142,300L134,412', s:1, w:3, m:1 },
    { id:'iliac', sys:'arteries', ar:'الشريان الحرقفي', en:'Iliac artery', fn:'بيقسّم الدم من الأبهر للرجلين والحوض.', d:'M201,298q-18,6 -20,22', s:1, w:6, m:1 },
    { id:'femoralA', sys:'arteries', ar:'الشريان الفخذي', en:'Femoral artery', fn:'الشريان الرئيسي للرجل؛ جرحه خطر لأنه بينزف بسرعة.', d:'M180,324L176,466', s:1, w:4, m:1 },
    { id:'tibialA', sys:'arteries', ar:'الشريان الظنبوبي', en:'Tibial artery', fn:'بيوصّل الدم لأسفل الساق والقدم، وضيقه بيعمل ألم في المشي.', d:'M178,510L174,658', s:1, w:3, m:1 },

    /* ---------- الأوردة ---------- */
    { id:'svc', sys:'veins', ar:'الوريد الأجوف العلوي', en:'Superior vena cava', fn:'بيرجّع الدم من الرأس والذراعين للقلب.', d:'M192,140v42', s:1, w:7 },
    { id:'ivc', sys:'veins', ar:'الوريد الأجوف السفلي', en:'Inferior vena cava', fn:'أكبر وريد في الجسم؛ بيرجّع الدم من البطن والرجلين للقلب.', d:'M194,202v98', s:1, w:7 },
    { id:'jugular', sys:'veins', ar:'الوريد الوداجي', en:'Jugular vein', fn:'بيرجّع الدم من الدماغ والوش؛ هو اللي بيتقاس فيه الضغط في العناية.', d:'M190,110v-22', s:1, w:4, m:1 },
    { id:'subclavianV', sys:'veins', ar:'الوريد تحت الترقوة', en:'Subclavian vein', fn:'بيجمّع الدم من الذراع وبيوصّله للوريد الأجوف العلوي.', d:'M198,124q-20,0 -34,10', s:1, w:4, m:1 },
    { id:'cephalic', sys:'veins', ar:'الوريد الرأسي (السيفاليك)', en:'Cephalic vein', fn:'وريد سطحي في الذراع بيمشي من الرسغ للكتف؛ بيستخدم كخط للكانيولا.', d:'M150,162L136,296L128,414', s:1, w:3, m:1 },
    { id:'femoralV', sys:'veins', ar:'الوريد الفخذي', en:'Femoral vein', fn:'بيرجّع الدم من الرجل للحوض؛ نقطة دخول شهيرة للقسطرة.', d:'M186,328L182,466', s:1, w:4, m:1 },
    { id:'saphenous', sys:'veins', ar:'الوريد الصافن الكبير', en:'Great saphenous vein', fn:'أطول وريد في الجسم؛ الدوالي بتحصل فيه لما صماماته تضعف.', d:'M184,470L180,648', s:1, w:3, m:1 }
  );

  /* فهارس سريعة */
  var BY_ID = {}, BY_SYS = {}, TOTALS = {};
  SYSTEMS.forEach(function (s) { BY_SYS[s.id] = []; TOTALS[s.id] = 0; });
  PARTS.forEach(function (p) {
    BY_ID[p.id] = p;
    BY_SYS[p.sys].push(p);
    TOTALS[p.sys] += (p.m ? 2 : 1);
  });
  var GRAND = PARTS.reduce(function (n, p) { return n + (p.m ? 2 : 1); }, 0);
  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function sysOf(id) { for (var i = 0; i < SYSTEMS.length; i++) if (SYSTEMS[i].id === id) return SYSTEMS[i]; return null; }

  /* شكل الجسم (رسم تخطيطي) — بيفضل تحت كل الطبقات */
  function bodySVG() {
    var F = 'fill="rgba(124,58,237,.13)" stroke="rgba(167,139,250,.30)" stroke-width="1.4"';
    var L = 'fill="none" stroke="rgba(167,139,250,.30)" stroke-linecap="round"';
    return '<g class="an-body" aria-hidden="true">' +
      '<ellipse cx="200" cy="742" rx="86" ry="12" fill="rgba(124,58,237,.22)"/>' +
      '<ellipse cx="200" cy="64" rx="33" ry="39" ' + F + '/>' +
      '<rect x="189" y="94" width="22" height="28" rx="9" ' + F + '/>' +
      '<path d="M200,116c-38,0-52,10-55,34l-6,78c-2,26 7,48 14,68 4,14 5,24 5,34h84c0,-10 1,-20 5,-34 7,-20 16,-42 14,-68l-6,-78c-3,-24-17,-34-55,-34z" ' + F + '/>' +
      '<path d="M152,132C142,182 140,242 134,300c-4,42 -7,80 -8,120" ' + L + ' stroke-width="25"/>' +
      '<path d="M248,132C258,182 260,242 266,300c4,42 7,80 8,120" ' + L + ' stroke-width="25"/>' +
      '<ellipse cx="126" cy="440" rx="10" ry="17" ' + F + '/>' +
      '<ellipse cx="274" cy="440" rx="10" ry="17" ' + F + '/>' +
      '<path d="M182,330c-4,70 -4,130 -6,180 -2,60 -4,120 -4,180" ' + L + ' stroke-width="32"/>' +
      '<path d="M218,330c4,70 4,130 6,180 2,60 4,120 4,180" ' + L + ' stroke-width="32"/>' +
      '<path d="M172,690q-4,16 -16,26h34q4,-14 -2,-26" ' + F + '/>' +
      '<path d="M228,690q4,16 16,26h-34q-4,-14 2,-26" ' + F + '/>' +
      '<ellipse cx="188" cy="62" rx="5.4" ry="6" fill="rgba(6,4,15,.55)"/>' +
      '<ellipse cx="212" cy="62" rx="5.4" ry="6" fill="rgba(6,4,15,.55)"/>' +
      '<path d="M200,70v8" stroke="rgba(6,4,15,.35)" stroke-width="2" stroke-linecap="round"/>' +
      '</g>';
  }

  function partSVG(p) {
    var sys = sysOf(p.sys), col = p.c || sys.color;
    var attrs = 'class="an-part" data-part="' + p.id + '" data-sys="' + p.sys + '" tabindex="0" role="button" ' +
      'aria-label="' + esc(p.ar) + ' — ' + esc(sys.name) + '" ' +
      'style="--pc:' + col + '" d="' + p.d + '"';
    if (p.s) attrs += ' fill="none" stroke="' + col + '" stroke-width="' + (p.w || 4) + '" stroke-linecap="round" stroke-linejoin="round"';
    else attrs += ' fill="' + col + '" fill-opacity="' + (p.o || 0.86) + '" stroke="rgba(6,4,15,.5)" stroke-width="1.1"';
    return '<path ' + attrs + '></path>';
  }

  function layersSVG() {
    return SYSTEMS.map(function (s) {
      var single = '', mirrored = '';
      BY_SYS[s.id].forEach(function (p) {
        single += partSVG(p);
        if (p.m) mirrored += partSVG(p);
      });
      return '<g class="an-layer" data-sys="' + s.id + '">' + single +
        (mirrored ? '<g transform="translate(400,0) scale(-1,1)">' + mirrored + '</g>' : '') + '</g>';
    }).join('');
  }

  /* تطبيع البحث: نشيل التشكيل ونوحّد الألف والياء والتاء المربوطة */
  function norm(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ؤئ]/g, 'ء')
      .replace(/[^\w\u0600-\u06FF ]+/g, ' ').toLowerCase().replace(/\s+/g, ' ').trim();
  }
  PARTS.forEach(function (p) { p._n = norm(p.ar + ' ' + p.en + ' ' + p.fn); });

  function mount(root, opts) {
    opts = opts || {};
    var on = {};
    SYSTEMS.forEach(function (s) { on[s.id] = (s.id === 'skeleton' || s.id === 'organs'); });

    root.innerHTML =
      '<div class="an-app" dir="rtl">' +
        '<div class="an-top">' +
          '<div class="an-search"><span class="an-mag" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.4"/><path d="M15.6 15.6 20 20"/></svg>' +
          '</span><input class="an-q" type="search" autocomplete="off" placeholder="دوّر على عضو… قلب، liver، كلى" aria-label="بحث في الأعضاء بالعربي والإنجليزي">' +
          '<button class="an-qx" type="button" aria-label="مسح البحث" hidden>✕</button></div>' +
          '<div class="an-count" aria-live="polite"><b class="an-n">' + ar(GRAND) + '</b> من ' + ar(GRAND) + ' قطعة ظاهرة</div>' +
        '</div>' +
        '<div class="an-toggles" role="group" aria-label="أنظمة الجسم">' +
          SYSTEMS.map(function (s) {
            return '<button type="button" class="an-tg' + (s.id === 'skeleton' || s.id === 'organs' ? ' on' : '') + '" data-sys="' + s.id + '" aria-pressed="' + (s.id === 'skeleton' || s.id === 'organs') + '" style="--sc:' + s.color + '">' +
              '<i class="an-dot" aria-hidden="true"></i><span>' + s.name + '</span><em>' + ar(TOTALS[s.id]) + '</em></button>';
          }).join('') +
          '<button type="button" class="an-tg-all" data-all="1">افتح الكل</button>' +
          '<button type="button" class="an-tg-all" data-all="0">اقفل الكل</button>' +
        '</div>' +
        '<div class="an-main">' +
          '<div class="an-stage">' +
            '<svg class="an-svg" viewBox="34 6 332 764" role="img" aria-label="رسم تخطيطي لجسم الإنسان بأعضاء تفاعلية">' +
              '<g class="an-fig" transform="translate(200,0) scale(1.3) translate(-200,0)">' + bodySVG() + layersSVG() + '</g>' +
            '</svg>' +
            '<div class="an-tip" hidden></div>' +
          '</div>' +
          '<aside class="an-side">' +
            '<div class="an-results" hidden></div>' +
            '<div class="an-card" aria-live="polite">' + emptyCard() + '</div>' +
          '</aside>' +
        '</div>' +
        '<p class="an-note">الرسم SVG أصلي اتعمل لـVoltHub — مفيش صور أو موديلات من أي أطلس خارجي. الرسم تخطيطي 2D بست طبقات (مش مجسّم 3D)، والمعلومات للتعلم مش للتشخيص.</p>' +
      '</div>';

    var app = root.querySelector('.an-app');
    var svg = app.querySelector('.an-svg');
    var qEl = app.querySelector('.an-q');
    var qx = app.querySelector('.an-qx');
    var nEl = app.querySelector('.an-n');
    var cardEl = app.querySelector('.an-card');
    var resEl = app.querySelector('.an-results');
    var tipEl = app.querySelector('.an-tip');
    var state = { q: '', sel: null };

    function pieces() { return svg.querySelectorAll('.an-part'); }
    function updateCount() {
      var n = 0;
      SYSTEMS.forEach(function (s) { if (on[s.id]) n += TOTALS[s.id]; });
      nEl.textContent = ar(n);
    }

    function applySystems() {
      SYSTEMS.forEach(function (s) {
        var layer = svg.querySelector('.an-layer[data-sys="' + s.id + '"]');
        if (layer) layer.classList.toggle('off', !on[s.id]);
        var btn = app.querySelector('.an-tg[data-sys="' + s.id + '"]');
        if (btn) { btn.classList.toggle('on', !!on[s.id]); btn.setAttribute('aria-pressed', on[s.id] ? 'true' : 'false'); }
      });
      updateCount();
    }

    function markHits() {
      var q = norm(state.q);
      var hits = [];
      pieces().forEach(function (el) {
        var p = BY_ID[el.getAttribute('data-part')];
        var hit = !!q && p._n.indexOf(q) !== -1;
        el.classList.toggle('dim', !!q && !hit);
        el.classList.toggle('hit', hit);
        if (hit && hits.indexOf(p) === -1) hits.push(p);
      });
      return hits;
    }

    function showResults(hits) {
      if (!state.q) { resEl.hidden = true; resEl.innerHTML = ''; return; }
      resEl.hidden = false;
      if (!hits.length) {
        resEl.innerHTML = '<div class="an-nores">مفيش عضو بالاسم ده. جرّب كلمة أقصر: «قلب» أو «kidney».</div>';
        return;
      }
      resEl.innerHTML = '<div class="an-rhead">' + ar(hits.length) + ' نتيجة</div>' + hits.map(function (p) {
        var s = sysOf(p.sys);
        return '<button type="button" class="an-r" data-part="' + p.id + '">' +
          '<i class="an-dot" style="--sc:' + s.color + '" aria-hidden="true"></i>' +
          '<span class="an-rn">' + esc(p.ar) + '</span>' +
          '<span class="an-re" dir="ltr">' + esc(p.en) + '</span>' +
          '<span class="an-rs">' + esc(s.short) + '</span></button>';
      }).join('');
    }

    function cardFor(p) {
      var s = sysOf(p.sys);
      var idx = BY_SYS[p.sys].indexOf(p) + 1;
      return '<div class="an-cd">' +
        '<div class="an-csys"><i class="an-dot" style="--sc:' + s.color + '" aria-hidden="true"></i>' + esc(s.name) + '</div>' +
        '<h3 class="an-cname">' + esc(p.ar) + '</h3>' +
        '<div class="an-cen" dir="ltr">' + esc(p.en) + '</div>' +
        '<p class="an-cfn">' + esc(p.fn) + '</p>' +
        '<div class="an-cmeta"><span>قطعة ' + ar(idx) + ' من ' + ar(BY_SYS[p.sys].length) + ' في ' + esc(s.short) + '</span>' +
        '<button type="button" class="an-solo" data-solo="' + p.sys + '">اعرض ' + esc(s.name) + ' لوحده</button></div>' +
        '<div class="an-cparts"><div class="an-cph">باقي قطع ' + esc(s.name) + '</div><div class="an-chips">' +
          BY_SYS[p.sys].map(function (q) {
            return '<button type="button" class="an-chip' + (q.id === p.id ? ' cur' : '') + '" data-part="' + q.id + '">' + esc(q.ar) + '</button>';
          }).join('') +
        '</div></div>' +
        '</div>';
    }

    function emptyCard() {
      return '<div class="an-empty"><b>دوس على أي جزء في الرسم</b><span>أو اكتب اسمه بالعربي أو الإنجليزي في البحث. كل نظام ليه لون، وتقدر تقفل الأنظمة من فوق عشان تشوف اللي تحته.</span>' +
        '<div class="an-syslist">' + SYSTEMS.map(function (s) {
          return '<button type="button" class="an-sysrow" data-solo="' + s.id + '"><i class="an-dot" style="--sc:' + s.color + '"></i>' +
            '<span>' + esc(s.name) + '</span><em>' + ar(TOTALS[s.id]) + ' قطعة</em></button>';
        }).join('') + '</div></div>';
    }

    function select(id, keepScroll) {
      var p = BY_ID[id];
      if (!p) return;
      if (!on[p.sys]) { on[p.sys] = true; applySystems(); }
      state.sel = id;
      pieces().forEach(function (el) { el.classList.toggle('sel', el.getAttribute('data-part') === id); });
      cardEl.innerHTML = cardFor(p);
      if (!keepScroll && window.innerWidth < 860) {
        var y = cardEl.getBoundingClientRect().top + window.scrollY - 12;
        try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, y); }
      }
    }

    /* ---------- الأحداث ---------- */
    app.querySelector('.an-toggles').addEventListener('click', function (e) {
      var b = e.target.closest('.an-tg');
      if (b) {
        var id = b.getAttribute('data-sys');
        on[id] = !on[id];
        applySystems();
        if (state.q) showResults(markHits());
        return;
      }
      var all = e.target.closest('.an-tg-all');
      if (all) {
        var v = all.getAttribute('data-all') === '1';
        SYSTEMS.forEach(function (s) { on[s.id] = v; });
        applySystems();
        if (state.q) showResults(markHits());
      }
    });

    svg.addEventListener('click', function (e) {
      var el = e.target.closest('.an-part');
      if (el) select(el.getAttribute('data-part'));
    });
    svg.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var el = e.target.closest('.an-part');
      if (!el) return;
      e.preventDefault();
      select(el.getAttribute('data-part'));
    });

    /* اسم العضو يبان جنب المؤشر على الديسكتوب */
    svg.addEventListener('mousemove', function (e) {
      var el = e.target.closest('.an-part');
      if (!el) { tipEl.hidden = true; return; }
      var p = BY_ID[el.getAttribute('data-part')];
      if (!p) { tipEl.hidden = true; return; }
      var box = app.querySelector('.an-stage').getBoundingClientRect();
      tipEl.hidden = false;
      tipEl.textContent = p.ar;
      var x = e.clientX - box.left + 12, y = e.clientY - box.top - 30;
      if (x + tipEl.offsetWidth > box.width - 4) x = box.width - tipEl.offsetWidth - 4;
      if (y < 0) y = 4;
      tipEl.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    });
    svg.addEventListener('mouseleave', function () { tipEl.hidden = true; });

    var tmr = null;
    qEl.addEventListener('input', function () {
      clearTimeout(tmr);
      tmr = setTimeout(function () {
        state.q = qEl.value;
        qx.hidden = !state.q;
        var hits = markHits();
        showResults(hits);
        /* على الموبايل النتايج تحت الرسم، فبننزّل عليها أول ما يكتب */
        if (state.q && hits.length && window.innerWidth < 860) {
          try { resEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
        }
      }, 70);
    });
    qx.addEventListener('click', function () {
      qEl.value = ''; state.q = ''; qx.hidden = true;
      showResults(markHits()); qEl.focus();
    });

    resEl.addEventListener('click', function (e) {
      var b = e.target.closest('.an-r');
      if (b) select(b.getAttribute('data-part'));
    });

    cardEl.addEventListener('click', function (e) {
      var part = e.target.closest('[data-part]');
      if (part && cardEl.contains(part)) { select(part.getAttribute('data-part')); return; }
      var b = e.target.closest('.an-solo, .an-sysrow');
      if (!b) return;
      var keep = b.getAttribute('data-solo');
      SYSTEMS.forEach(function (s) { on[s.id] = (s.id === keep); });
      applySystems();
      if (state.q) showResults(markHits());
      var first = BY_SYS[keep][0];
      if (first) select(first.id, true);
    });

    applySystems();

    /* حالة أولية من اللينك: ?sys=skeleton,organs&part=heart&q=كلى */
    var qs = new URLSearchParams(location.search);
    if (opts.sys || qs.get('sys')) {
      var want = String(opts.sys || qs.get('sys')).split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      if (want.length) {
        SYSTEMS.forEach(function (s) { on[s.id] = want.indexOf(s.id) !== -1; });
        applySystems();
      }
    }
    var firstPart = opts.part || qs.get('part');
    if (firstPart && BY_ID[firstPart]) select(firstPart, true);
    var q0 = opts.q || qs.get('q');
    if (q0) { qEl.value = q0; state.q = q0; qx.hidden = false; showResults(markHits()); }

    return { total: GRAND, systems: SYSTEMS.length, parts: PARTS.length };
  }

  window.VH_ANATOMY = {
    mount: mount,
    total: GRAND,
    parts: PARTS.length,
    systems: SYSTEMS.length,
    SYSTEMS: SYSTEMS,
    PARTS: PARTS
  };
})();
