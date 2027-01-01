/* ============================================================
   VoltHub — tools-merge.js
   شل «الأداة المدموجة»: أداة واحدة فيها تاب بار بأوضاعها، وكل وضع
   بيتبني أول ما يتفتح بس (lazy) من نفس كود الأداة القديم عن طريق
   window.VOLTHUB_TOOLS.mount. مفيش أي إعادة كتابة لأي أداة.
   كمان فيه خريطة الأسماء القديمة والترحيل بتاع المفضلة والعدّاد.
   ============================================================ */
(function () {
  'use strict';

  var M = {"tools":{"calculator":{"t":"حاسبة","c":"pinned","k":"tools","d":"حساب سريع بالكيبورد أو بالضغط","modes":[{"id":"calculator","t":"حاسبة"}]},"study-calc":{"t":"حاسبات الدراسة","c":"student","k":"tools","d":"المعدل التراكمي ومجموع الثانوية والدرجات والنسبة المئوية والحضور في مكان واحد","modes":[{"id":"gpa","t":"حاسبة المعدل GPA"},{"id":"gradecalc","t":"حاسبة الدرجات"},{"id":"thanaweya","t":"حاسبة مجموع الثانوية"},{"id":"weighted","t":"الوزن النسبي"},{"id":"percentage","t":"النسبة المئوية"},{"id":"attendance","t":"نسبة الحضور والغياب"},{"id":"doom","t":"لو غبت كام يوم هسقط؟"}]},"study-timer":{"t":"المذاكرة","c":"student","k":"tools","d":"بومودورو وجدول مذاكرة وتوزيع الوقت ومؤقت امتحان","modes":[{"id":"pomodoro","t":"مؤقت بومودورو"},{"id":"studyplan","t":"مولّد جدول مذاكرة"},{"id":"studytime","t":"توزيع وقت المذاكرة"},{"id":"examtimer","t":"مؤقت امتحان"}]},"study-cards":{"t":"الكويزات والبطاقات","c":"student","k":"tools","d":"كويز مدرسي وفلاش كاردز وأسئلة من نص وبطاقات مفردات","modes":[{"id":"schoolquiz","t":"كويز مدرسي"},{"id":"schoolcards","t":"فلاش كاردز مدرسية"},{"id":"mcq","t":"أسئلة امتحان من نص"},{"id":"vocab","t":"بطاقات مفردات"}]},"statlab":{"t":"إحصائي للباحثين","c":"student","k":"tools","d":"تحليل بيانات البحث: وصف وt وANOVA وارتباط وكاي تربيع وألفا كرونباخ، وتصدير Word وExcel","modes":[{"id":"statlab","t":"إحصائي للباحثين"}]},"science-lab":{"t":"مختبر العلوم","c":"student","k":"extra","d":"قوانين الفيزياء وحاسبة pH والأرقام العلمية والبادئات","modes":[{"id":"physcalc","t":"حاسبة قوانين الفيزياء"},{"id":"phcalc","t":"حاسبة pH"},{"id":"scinot","t":"الأرقام العلمية والبادئات"}]},"pdf":{"t":"PDF","c":"files","k":"tools,files","d":"دمج وتقسيم وضغط PDF وتحويله لصور وصور لـPDF وPDF ↔ Word","modes":[{"id":"pdfmerge","t":"دمج PDF"},{"id":"pdfsplit","t":"تقسيم PDF"},{"id":"pdf2img","t":"PDF ← صور"},{"id":"img2pdf","t":"صور ← PDF"},{"id":"pdfcompress","t":"ضغط PDF"},{"id":"docxconv","t":"محوّل PDF ↔ Word"}]},"images":{"t":"الصور","c":"files","k":"tools,extra","d":"ضغط وتحويل الصور WebP وJPG وPNG وتغيير المقاس والقص والتدوير وحاسبة التعريض","modes":[{"id":"imgzip","t":"ضاغط ومحوّل الصور"},{"id":"imgcrop","t":"قص وتدوير صورة"},{"id":"imgbase64","t":"صورة → base64"},{"id":"exposure","t":"حاسبة التعريض"}]},"compress":{"t":"الضغط والصيغ","c":"files","k":"tools,extra,files","d":"ZIP وضغط SVG وتصغير HTML وCSS وJS وتحويل YAML وenv وJSON","modes":[{"id":"zip","t":"ZIP ضغط وفك"},{"id":"svgmin","t":"ضاغط SVG"},{"id":"minify","t":"تصغير HTML/CSS/JS"},{"id":"yamlenv","t":"YAML/.env ↔ JSON"}]},"json":{"t":"JSON والبيانات","c":"files","k":"tools,extra","d":"تنسيق JSON وJSON ↔ CSV وشجرة JSON وJSON ← TypeScript","modes":[{"id":"json","t":"منسّق JSON"},{"id":"jsoncsv","t":"JSON ↔ CSV"},{"id":"jsontree","t":"شجرة JSON"},{"id":"json2ts","t":"JSON ← TypeScript"}]},"text":{"t":"النصوص","c":"files","k":"tools,extra","d":"عدّاد كلمات ومقارنة نصين ومعاينة Markdown وأرقام عربية ومولّد Slug","modes":[{"id":"wordcount","t":"عدّاد كلمات"},{"id":"textdiff","t":"مقارنة نصين"},{"id":"mdview","t":"معاينة Markdown"},{"id":"digits","t":"أرقام عربية ↔ إنجليزية"},{"id":"slug","t":"مولّد Slug"}]},"money":{"t":"حاسبات الفلوس","c":"money","k":"tools","d":"التقسيط والتوفير والمليون وضريبة القيمة المضافة والعملات وتقسيم الفاتورة والتفقيط","modes":[{"id":"loan","t":"حاسبة التقسيط بالجنيه"},{"id":"savings","t":"حاسبة التوفير"},{"id":"million","t":"امتى هبقى مليونير؟"},{"id":"vat","t":"حاسبة ضريبة القيمة المضافة"},{"id":"currency","t":"محوّل عملات يدوي"},{"id":"unitprice","t":"أوفر ولا لأ؟"},{"id":"splitbill","t":"تقسيم الفاتورة"},{"id":"walletfee","t":"عمولة انستا باي وفودافون كاش"},{"id":"tafqeet","t":"تفقيط"}]},"salary":{"t":"المرتب والمعيشة","c":"money","k":"tools","d":"المرتب الصافي والدولار والدهب وفاتورة الكهرباء ومصاريف الشقة والبنزين وتكلفة الفرح","modes":[{"id":"salarynet","t":"المرتب الصافي بعد الخصومات"},{"id":"salaryworth","t":"مرتبك بالدولار والدهب"},{"id":"salarycalc","t":"المرتب بيكفي لحد امتى"},{"id":"elecbill","t":"حاسبة فاتورة الكهرباء"},{"id":"appliance","t":"الجهاز بياكل كهربا بكام؟"},{"id":"flatbudget","t":"حاسبة مصاريف الشقة"},{"id":"fuel","t":"استهلاك البنزين"},{"id":"fuelmonth","t":"بنزين العربية في الشهر"},{"id":"wedding","t":"حاسبة تكلفة الفرح"}]},"zakat":{"t":"الزكاة والدهب","c":"money","k":"tools","d":"زكاة المال وزكاة الفطر وسعر الدهب بالمصنعية","modes":[{"id":"zakat","t":"حاسبة الزكاة"},{"id":"fitr","t":"حاسبة زكاة الفطر"},{"id":"goldprice","t":"حاسبة سعر الدهب بالمصنعية"}]},"business":{"t":"البيزنس والتسعير","c":"money","k":"tools","d":"هامش الربح وسعر البيع ونقطة التعادل ومؤشرات التسويق","modes":[{"id":"margin","t":"هامش الربح"},{"id":"pricing","t":"أبيع بكام؟"},{"id":"breakeven","t":"نقطة التعادل"},{"id":"marketing","t":"مؤشرات التسويق"}]},"travel":{"t":"حاسبات السفر","c":"money","k":"tools","d":"تكلفة السفر ومسافة الطيران والوقود","modes":[{"id":"tripcost","t":"حاسبة تكلفة السفر"},{"id":"flight","t":"مسافة وزمن ووقود"}]},"paperwork":{"t":"الفواتير والورق","c":"work","k":"tools","d":"فاتورة أو عرض سعر وسيرة ذاتية وبزنس كارد وإيميل رسمي","modes":[{"id":"invoice","t":"فاتورة / عرض سعر"},{"id":"cvmaker","t":"صانع سيرة ذاتية"},{"id":"bizcard","t":"بزنس كارد PDF"},{"id":"formalemail","t":"مولّد إيميل رسمي"}]},"crm":{"t":"CRM","c":"work","k":"tools","d":"إدارة عملاء على VoltHub، وخمسة أنظمة خارجية للمقارنة","modes":[{"id":"crm","t":"إدارة العملاء CRM"},{"id":"hubspot_crm","t":"HubSpot CRM"},{"id":"zoho_crm","t":"Zoho CRM"},{"id":"salesforce","t":"Salesforce"},{"id":"pipedrive","t":"Pipedrive"},{"id":"notion_crm","t":"Notion (قاعدة عملاء)"}]},"content":{"t":"مولّدات المحتوى","c":"work","k":"tools","d":"عناوين وأفكار مقالات وكابشنات ويوزر نيم واسم مشروع","modes":[{"id":"titles","t":"مولّد عناوين"},{"id":"ideas","t":"مولّد أفكار مقالات"},{"id":"caption","t":"كابشنات سوشيال"},{"id":"username","t":"مولّد يوزر نيم"},{"id":"projectname","t":"مولّد اسم مشروع"}]},"colors":{"t":"الألوان","c":"tech","k":"tools","d":"أداة الألوان والبالِت والتدرج وفاحص التباين وتنسيق ألوان الملابس","modes":[{"id":"color","t":"أداة الألوان"},{"id":"palette","t":"مولّد باليت ألوان"},{"id":"gradient","t":"مولّد التدرج والبالِت"},{"id":"contrast","t":"فاحص التباين WCAG"},{"id":"outfitpalette","t":"تنسيق ألوان ملابس"}]},"assets":{"t":"أصول التصميم","c":"tech","k":"tools","d":"favicon وأفاتار ومقاسات البانر وQR وBarcode وتهنئة العيد","modes":[{"id":"favicon","t":"مولّد favicon"},{"id":"avatarsvg","t":"أفاتار حرفي SVG"},{"id":"bannersize","t":"مقاسات البانر والأفاتار"},{"id":"qr","t":"مولّد QR"},{"id":"barcode","t":"مولّد Barcode"},{"id":"eidcard","t":"تهنئة العيد باسمك"}]},"css":{"t":"CSS والتأثيرات","c":"tech","k":"tools","d":"مولّد CSS وظلال وزجاج ونيون وخلفيات SVG وموجات وعشرين لودر","modes":[{"id":"cssgen","t":"مولّد CSS"},{"id":"shadowgen","t":"مولّد ظلال CSS"},{"id":"glassneon","t":"زجاج ونيون CSS"},{"id":"bgsvg","t":"نمط خلفية SVG"},{"id":"blobwave","t":"موجات و blob"},{"id":"loaders","t":"٢٠ لودر CSS جاهز"}]},"dev":{"t":"أدوات المطوّر","c":"tech","k":"tools","d":"Regex وcurl ↔ fetch وفكّ JWT وUUID وcron وبيانات وهمية وpx ↔ rem وUser-Agent","modes":[{"id":"regex","t":"اختبار Regex"},{"id":"curl2fetch","t":"curl ↔ fetch"},{"id":"jwt","t":"فاكّ JWT"},{"id":"uuidgen","t":"UUID و ULID"},{"id":"cronexplain","t":"شرح cron"},{"id":"mockdata","t":"بيانات وهمية عربي"},{"id":"pxrem","t":"px ↔ rem"},{"id":"uaparse","t":"محلّل User-Agent"}]},"security":{"t":"الأمن والتشفير","c":"tech","k":"tools","d":"AES والتحويل والشفرات والهاشات ومولّد كلمات السر وقوة الباسورد ومفاتيح RSA","modes":[{"id":"aesenc","t":"تشفير AES بكلمة سر"},{"id":"cipher","t":"تحويل وشفرات"},{"id":"hashes","t":"هاشات و CRC32"},{"id":"pwgen","t":"مولّد كلمات سر"},{"id":"pwstrength","t":"فاحص قوة الباسورد"},{"id":"wifipass","t":"باسورد Wi-Fi عشوائي"},{"id":"keygen","t":"مولّد مفاتيح RSA وECDSA"}]},"site":{"t":"الموقع والنشر","c":"tech","k":"tools","d":"gitignore وREADME وPWA starter وsitemap وrobots وفاحص اللينكات","modes":[{"id":"gitignore","t":"‎.gitignore و README"},{"id":"pwastarter","t":"PWA starter"},{"id":"seomap","t":"Sitemap و robots.txt"},{"id":"linkcheck","t":"فاحص لينكات الموقع"}]},"db":{"t":"قواعد البيانات","c":"tech","k":"tools,files","d":"مخطط ER ومولّد SQL ومنسّق SQL","modes":[{"id":"erd","t":"مخطط قاعدة البيانات"},{"id":"sqlgen","t":"مولّد SQL من جدول"},{"id":"sqlfmt","t":"منسّق SQL"}]},"network":{"t":"الشبكة","c":"tech","k":"tools","d":"حاسبة Subnet وقياس سرعة النت","modes":[{"id":"subnet","t":"حاسبة Subnet"},{"id":"netspeed","t":"قياس سرعة النت"}]},"diagrams":{"t":"المخططات","c":"tech","k":"tools","d":"فلو تشارت من الكود وصورة كود بتلوين وإطار","modes":[{"id":"flowchart","t":"كود ← فلو تشارت"},{"id":"codeimg","t":"كود ← صورة"}]},"ai":{"t":"الذكاء الاصطناعي","c":"tech","k":"tools","d":"عدّاد استهلاك مفتاح Gemini وكاشف نسبة الـAI","modes":[{"id":"aimeter","t":"عدّاد استهلاك الـAI"},{"id":"aidetector","t":"كاشف نسبة الـAI"}]},"fx":{"t":"استوديو المؤثرات","c":"tech","k":"tools","d":"إفكتات بكسل وسبريت شيت وقلب بالبارتيكلز","modes":[{"id":"pixelfx","t":"مختبر إفكتات البكسل"},{"id":"heartfx","t":"قلب بالبارتيكلز"}]},"holocall":{"t":"هولو كول","c":"tech","k":"tools","d":"مكالمة هولوغرافية 3D بـThree.js","modes":[{"id":"holocall","t":"هولو كول — مكالمة 3D"}]},"cityplan":{"t":"مخطّط المدينة 3D","c":"tech","k":"city","d":"مباني ومناطق على أرض 3D وتصدير صورة PNG بترويسة","modes":[{"id":"cityplan","t":"مخطّط المدينة 3D"}]},"health":{"t":"الصحة والجسم","c":"daily","k":"tools","d":"BMI ودهون الجسم والسعرات والمياه والنوم ومؤقت التمارين","modes":[{"id":"bmi","t":"حاسبة BMI"},{"id":"bodyfat","t":"نسبة دهون الجسم"},{"id":"calories","t":"حاسبة السعرات والماكروز"},{"id":"water","t":"حاسبة المياه"},{"id":"sleepcalc","t":"حاسبة النوم"},{"id":"worktimer","t":"مؤقت تمارين"}]},"medcalc":{"t":"الحاسبات الطبية","c":"daily","k":"tools","d":"حاسبات إكلينيكية وتحويل وحدات التحاليل ومراجع القيم وكويز وفلاش كاردز","modes":[{"id":"clincalc","t":"حاسبات إكلينيكية"},{"id":"labs","t":"تحويل وحدات التحاليل"},{"id":"refranges","t":"مراجع قيم التحاليل"},{"id":"quiz","t":"كويز طبي"},{"id":"flashcards","t":"فلاش كاردز طبية"}]},"anatomy":{"t":"التشريح التفاعلي","c":"daily","k":"anatomy","d":"هيكل وعضلات وأعضاء وأعصاب وشرايين وأوردة كطبقات تتشغّل وتتقفل","modes":[{"id":"anatomy","t":"التشريح التفاعلي"}]},"datetime":{"t":"الوقت والتواريخ","c":"daily","k":"tools","d":"العمر وفرق التواريخ وUnix وهجري والمدد والوقت بين المدن ورمضان","modes":[{"id":"age","t":"حاسبة العمر"},{"id":"datetime","t":"التواريخ والوقت"},{"id":"unixtime","t":"Unix timestamp"},{"id":"hijri","t":"هجري ↔ ميلادي"},{"id":"legaldates","t":"المدد والمواعيد"},{"id":"citytime","t":"الوقت بين المدن"},{"id":"ramadan","t":"عدّاد رمضان والعيد"}]},"prayer":{"t":"الصلاة والعبادات","c":"daily","k":"tools","d":"مواقيت الصلاة بمعهد المساحة وعدّاد التسبيح","modes":[{"id":"prayer","t":"مواقيت الصلاة"},{"id":"tasbih","t":"عدّاد التسبيح"}]},"units":{"t":"الوحدات والمقاسات","c":"daily","k":"tools","d":"محوّل وحدات ووحدات مصرية ومقاسات الملابس وحاسبة القماش","modes":[{"id":"converter","t":"محوّل وحدات"},{"id":"egunits","t":"وحدات مصرية"},{"id":"sizechart","t":"محوّل المقاسات"},{"id":"fabric","t":"حاسبة القماش"}]},"kitchen":{"t":"المطبخ","c":"daily","k":"tools","d":"جرام ↔ كوب وحاسبة مقادير الوصفة","modes":[{"id":"gramcup","t":"جرام ↔ كوب"},{"id":"scaler","t":"حاسبة مقادير"}]},"engineering":{"t":"هندسة وحسابات فنية","c":"daily","k":"tools","d":"مساحات وكميات خرسانة والإجهاد وتحويل القوى وقانون أوم ومقاس السلك والقاطع من الواط","modes":[{"id":"concrete","t":"مساحات وكميات"},{"id":"stress","t":"الإجهاد وتحويل القوى"},{"id":"ohm","t":"قانون أوم والقدرة"},{"id":"wirecalc","t":"مقاس السلك والقاطع"}]},"games":{"t":"ألعاب وعدّادات","c":"fun","k":"tools","d":"قرعة ومين يعرفني أكتر وميترونوم وضبط جيتار ونوتات واسمك بالهيروغليفي","modes":[{"id":"lottery","t":"قرعة عشوائية"},{"id":"whoquiz","t":"مين يعرفني أكتر؟"},{"id":"metronome","t":"ميترونوم"},{"id":"tuner","t":"نغمات ضبط الجيتار"},{"id":"notes","t":"محوّل النوتات"},{"id":"nameglyph","t":"اسمك بالهيروغليفي والياباني"}]},"video":{"t":"فيديو ← صوت","c":"fun","k":"files","d":"فكّ صوت أي فيديو MP3 أو WAV على جهازك","modes":[{"id":"vid2audio","t":"فيديو ← صوت"}]},"links":{"t":"مواقع وتطبيقات مفيدة","c":"fun","k":"tools","d":"مواقع تعلم وتجربة وتطبيقات مهارات ورياضة","modes":[{"id":"sites","t":"مواقع تعلم وتجربة"},{"id":"skillsapp","t":"تطبيقات المهارات"},{"id":"sportapp","t":"تطبيقات الرياضة"}]}},"sections":[{"id":"student","label":"طالب"},{"id":"files","label":"ملفات"},{"id":"money","label":"فلوس"},{"id":"work","label":"شغل"},{"id":"tech","label":"تقنية"},{"id":"daily","label":"حياة يومية"},{"id":"fun","label":"ترفيه"}],"legacy":{"wirecalc":["engineering","wirecalc"],"calculator":["calculator","calculator"],"gpa":["study-calc","gpa"],"gradecalc":["study-calc","gradecalc"],"thanaweya":["study-calc","thanaweya"],"weighted":["study-calc","weighted"],"percentage":["study-calc","percentage"],"attendance":["study-calc","attendance"],"doom":["study-calc","doom"],"pomodoro":["study-timer","pomodoro"],"studyplan":["study-timer","studyplan"],"studytime":["study-timer","studytime"],"examtimer":["study-timer","examtimer"],"schoolquiz":["study-cards","schoolquiz"],"schoolcards":["study-cards","schoolcards"],"mcq":["study-cards","mcq"],"vocab":["study-cards","vocab"],"statlab":["statlab","statlab"],"physcalc":["science-lab","physcalc"],"phcalc":["science-lab","phcalc"],"scinot":["science-lab","scinot"],"pdfmerge":["pdf","pdfmerge"],"pdfsplit":["pdf","pdfsplit"],"pdf2img":["pdf","pdf2img"],"img2pdf":["pdf","img2pdf"],"pdfcompress":["pdf","pdfcompress"],"docxconv":["pdf","docxconv"],"imgzip":["images","imgzip"],"imgcrop":["images","imgcrop"],"imgbase64":["images","imgbase64"],"exposure":["images","exposure"],"zip":["compress","zip"],"svgmin":["compress","svgmin"],"minify":["compress","minify"],"yamlenv":["compress","yamlenv"],"json":["json","json"],"jsoncsv":["json","jsoncsv"],"jsontree":["json","jsontree"],"json2ts":["json","json2ts"],"wordcount":["text","wordcount"],"textdiff":["text","textdiff"],"mdview":["text","mdview"],"digits":["text","digits"],"slug":["text","slug"],"loan":["money","loan"],"savings":["money","savings"],"million":["money","million"],"vat":["money","vat"],"currency":["money","currency"],"unitprice":["money","unitprice"],"splitbill":["money","splitbill"],"walletfee":["money","walletfee"],"tafqeet":["money","tafqeet"],"salarynet":["salary","salarynet"],"salaryworth":["salary","salaryworth"],"salarycalc":["salary","salarycalc"],"elecbill":["salary","elecbill"],"appliance":["salary","appliance"],"flatbudget":["salary","flatbudget"],"fuel":["salary","fuel"],"fuelmonth":["salary","fuelmonth"],"wedding":["salary","wedding"],"zakat":["zakat","zakat"],"fitr":["zakat","fitr"],"goldprice":["zakat","goldprice"],"margin":["business","margin"],"pricing":["business","pricing"],"breakeven":["business","breakeven"],"marketing":["business","marketing"],"tripcost":["travel","tripcost"],"flight":["travel","flight"],"invoice":["paperwork","invoice"],"cvmaker":["paperwork","cvmaker"],"bizcard":["paperwork","bizcard"],"formalemail":["paperwork","formalemail"],"crm":["crm","crm"],"hubspot_crm":["crm","hubspot_crm"],"zoho_crm":["crm","zoho_crm"],"salesforce":["crm","salesforce"],"pipedrive":["crm","pipedrive"],"notion_crm":["crm","notion_crm"],"titles":["content","titles"],"ideas":["content","ideas"],"caption":["content","caption"],"username":["content","username"],"projectname":["content","projectname"],"color":["colors","color"],"palette":["colors","palette"],"gradient":["colors","gradient"],"contrast":["colors","contrast"],"outfitpalette":["colors","outfitpalette"],"favicon":["assets","favicon"],"avatarsvg":["assets","avatarsvg"],"bannersize":["assets","bannersize"],"qr":["assets","qr"],"barcode":["assets","barcode"],"eidcard":["assets","eidcard"],"cssgen":["css","cssgen"],"shadowgen":["css","shadowgen"],"glassneon":["css","glassneon"],"bgsvg":["css","bgsvg"],"blobwave":["css","blobwave"],"loaders":["css","loaders"],"regex":["dev","regex"],"curl2fetch":["dev","curl2fetch"],"jwt":["dev","jwt"],"uuidgen":["dev","uuidgen"],"cronexplain":["dev","cronexplain"],"mockdata":["dev","mockdata"],"pxrem":["dev","pxrem"],"uaparse":["dev","uaparse"],"aesenc":["security","aesenc"],"cipher":["security","cipher"],"hashes":["security","hashes"],"pwgen":["security","pwgen"],"pwstrength":["security","pwstrength"],"wifipass":["security","wifipass"],"keygen":["security","keygen"],"gitignore":["site","gitignore"],"pwastarter":["site","pwastarter"],"seomap":["site","seomap"],"linkcheck":["site","linkcheck"],"erd":["db","erd"],"sqlgen":["db","sqlgen"],"sqlfmt":["db","sqlfmt"],"subnet":["network","subnet"],"netspeed":["network","netspeed"],"flowchart":["diagrams","flowchart"],"codeimg":["diagrams","codeimg"],"aimeter":["ai","aimeter"],"aidetector":["ai","aidetector"],"pixelfx":["fx","pixelfx"],"heartfx":["fx","heartfx"],"holocall":["holocall","holocall"],"cityplan":["cityplan","cityplan"],"bmi":["health","bmi"],"bodyfat":["health","bodyfat"],"calories":["health","calories"],"water":["health","water"],"sleepcalc":["health","sleepcalc"],"worktimer":["health","worktimer"],"clincalc":["medcalc","clincalc"],"labs":["medcalc","labs"],"refranges":["medcalc","refranges"],"quiz":["medcalc","quiz"],"flashcards":["medcalc","flashcards"],"anatomy":["anatomy","anatomy"],"age":["datetime","age"],"datetime":["datetime","datetime"],"unixtime":["datetime","unixtime"],"hijri":["datetime","hijri"],"legaldates":["datetime","legaldates"],"citytime":["datetime","citytime"],"ramadan":["datetime","ramadan"],"prayer":["prayer","prayer"],"tasbih":["prayer","tasbih"],"converter":["units","converter"],"egunits":["units","egunits"],"sizechart":["units","sizechart"],"fabric":["units","fabric"],"gramcup":["kitchen","gramcup"],"scaler":["kitchen","scaler"],"concrete":["engineering","concrete"],"stress":["engineering","stress"],"ohm":["engineering","ohm"],"lottery":["games","lottery"],"whoquiz":["games","whoquiz"],"metronome":["games","metronome"],"tuner":["games","tuner"],"notes":["games","notes"],"nameglyph":["games","nameglyph"],"vid2audio":["video","vid2audio"],"sites":["links","sites"],"skillsapp":["links","skillsapp"],"sportapp":["links","sportapp"]}};

  var KEY_FAV = 'vh.tools.fav.v1', KEY_REC = 'vh.tools.recent.v1', KEY_CNT = 'vh.tools.cnt.v1';
  var KEY_MIG = 'vh.tools.merged.v2';

  /* id قديم ← [الأداة الجديدة, الوضع] */
  function resolve(id) {
    var l = M.legacy[id];
    return l ? { id: l[0], mode: l[1] } : null;
  }

  function getJSON(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function setJSON(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }

  /* المفضلة وآخر ما فتحت والعدّاد كانوا بأسماء الأدوات القديمة.
     بنرحّلهم مرة واحدة لأسماء الأدوات المدموجة عشان محدش يفقد حاجة. */
  function migrate() {
    try {
      if (localStorage.getItem(KEY_MIG) === '1') return;
      var fav = getJSON(KEY_FAV);
      if (Array.isArray(fav)) {
        var nf = [];
        fav.forEach(function (id) {
          var r = resolve(id), t = r ? r.id : id;
          if (M.tools[t] && nf.indexOf(t) < 0) nf.push(t);
        });
        setJSON(KEY_FAV, nf.slice(0, 60));
      }
      var rec = getJSON(KEY_REC);
      if (Array.isArray(rec)) {
        var nr = [];
        rec.forEach(function (id) {
          var r = resolve(id), t = r ? r.id : id;
          if (M.tools[t] && nr.indexOf(t) < 0) nr.push(t);
        });
        setJSON(KEY_REC, nr.slice(0, 10));
      }
      var cnt = getJSON(KEY_CNT);
      if (cnt && typeof cnt === 'object') {
        var nc = {};
        Object.keys(cnt).forEach(function (id) {
          var r = resolve(id), t = r ? r.id : id;
          if (!M.tools[t]) return;
          nc[t] = (nc[t] || 0) + (Number(cnt[id]) || 0);
        });
        setJSON(KEY_CNT, nc);
      }
      localStorage.setItem(KEY_MIG, '1');
    } catch (e) {}
  }

  function mount(id, root, modeId) {
    var tool = M.tools[id];
    if (!tool || !root) return false;
    var modes = tool.modes;
    var cur = modes[0];
    for (var i = 0; i < modes.length; i++) if (modes[i].id === modeId) cur = modes[i];

    root.innerHTML = '';
    var wrap = document.createElement('div'); wrap.className = 'vhm';
    var bar = document.createElement('div'); bar.className = 'vhm-tabs'; bar.setAttribute('role', 'tablist');
    var box = document.createElement('div'); box.className = 'vhm-panels';

    var btns = {};
    modes.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'vhm-tab'; b.textContent = m.t;
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', 'false');
      b.addEventListener('click', function () { activate(m.id, true); });
      btns[m.id] = b; bar.appendChild(b);
    });
    /* أداة بوضع واحد: مفيش تاب بار أصلاً — تاب لوحده ملهوش لازمة */
    if (modes.length > 1) wrap.appendChild(bar);
    wrap.appendChild(box); root.appendChild(wrap);

    function report() {
      try { parent.postMessage({ vhFrame: 1, h: document.body.scrollHeight }, '*'); } catch (e) {}
    }

    function activate(mid, byUser) {
      Object.keys(btns).forEach(function (k) {
        var on = k === mid;
        btns[k].classList.toggle('on', on);
        btns[k].setAttribute('aria-selected', on ? 'true' : 'false');
      });
      var panel = box.querySelector('.vhm-panel[data-mode="' + mid + '"]');
      if (!panel) {
        panel = document.createElement('div');
        panel.className = 'vhm-panel';
        panel.setAttribute('data-mode', mid);
        panel.setAttribute('data-tool', mid);
        box.appendChild(panel);
        var ok = false;
        try { ok = !!(window.VOLTHUB_TOOLS && window.VOLTHUB_TOOLS.mount(mid, panel)); }
        catch (e) { panel.innerHTML = '<p class="vhm-err">الأداة وقعت وهي بتفتح: ' + String(e && e.message ? e.message : e) + '</p>'; }
        if (!ok && !panel.innerHTML) panel.innerHTML = '<p class="vhm-err">مش قادر أفتح الوضع ده.</p>';
        if (ok && window.VH_SHELL && window.VH_SHELL.apply) { try { window.VH_SHELL.apply(panel); } catch (e) {} }
        setTimeout(report, 80); setTimeout(report, 500);
      }
      Array.prototype.forEach.call(box.children, function (p) { p.hidden = p.getAttribute('data-mode') !== mid; });
      if (byUser) {
        try { parent.postMessage({ vhMode: 1, id: id, mode: mid }, '*'); } catch (e) {}
        try { window.scrollTo(0, 0); } catch (e) {}
      }
      report();
    }

    activate(cur.id, false);
    return true;
  }

  window.VOLTHUB_MERGE = {
    v: 1,
    tools: M.tools,
    sections: M.sections,
    legacy: M.legacy,
    resolve: resolve,
    migrate: migrate,
    mount: mount
  };
})();
