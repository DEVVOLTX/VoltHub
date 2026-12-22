# باتش صغير — توصيل وحدة السببية على آخر نسخة من main

الملفين دول مبنيين على آخر نسخة في main (كوميت `4482ac1`)، وفيهم بس اللي الوحدة محتاجاه:

- `index.html` — آخر نسخة حية **+ سطر واحد**: سكربت `data/langpack-2026-12-23-causative.js` بعد سطر pack الـ sysdesign. كل شغل الـ field-collapse زي ما هو، مفيش أي سطر اتشال.
- `sw.js` — آخر نسخة حية **+ `VERSION = '2026-12-23.3'`** و٥ سطور في `SHELL` للملفات الجديدة (الـ langpack، الصفحة، الـ css، ملفين الـ js).

باقي ملفات الوحدة (pages/causatives.html · css/causatives.css · data/causatives.js · js/causatives.js · data/langpack-2026-12-23-causative.js · pages/idioms.html) هي هي اللي في الزيب الأول، مفيش تغيير فيها.

`data/exams.js` مش موجود هنا ومش متلمس.

## الترتيب
فكّ الزيب الأول (الوحدة كاملة) وبعده الباتش ده فوقه، عشان index.html يشاور على ملفات موجودة:

```bash
cd ~/VoltHub && git pull --rebase \
 && unzip -o /storage/emulated/0/Download/Telegram/volthub-causatives-2026-12-23.zip -d ~/VoltHub \
 && unzip -o /storage/emulated/0/Download/Telegram/volthub-causatives-patch-2026-12-23.zip -d ~/VoltHub \
 && git add -A && git commit -m "english: causative unit (get something done)" && git push
```

## تنبيه (مش من شغل الوحدة)
`data/exams.js` لسه مكسور syntax على main وفي اللايف (سطر ٣١٦١: ملاحظة عربية مكتوبة بره تعليق) — بنوك امتحانات الشهادات مش هتشتغل لحد ما يتصلح. الوحدة دي مش معتمدة عليه.
