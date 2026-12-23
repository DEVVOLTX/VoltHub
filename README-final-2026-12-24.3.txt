VoltHub — زيب واحد نهائي (VERSION 2026-12-24.3)
================================================
ارفع الملفات دي بنفس المسارات بالظبط، وامسح أي js/sw.js لو اترفع بالغلط.

الملفات:
  sw.js                 (الجذر) — نسخة واحدة نهائية، VERSION = 2026-12-24.3
  index.html            — الرف (shelf) متضاف
  css/shelf.css         جديد
  js/shelf.js           جديد
  js/tools.js           أدوات الـAI (عداد الاستهلاك + كاشف النص)
  js/tools-meta.js      أدوات الـAI
  js/icons.js           أدوات الـAI
  js/app.js             مرحلة الكينتيك تايب
  data/data.js          مرحلة الكينتيك تايب
  data/exams.js         محدّث
  data/proofs.js        محدّث

الـsw الجديد شايل في SHELL:
  css/shelf.css · js/shelf.js · js/tools.js · js/tools-meta.js · js/icons.js
  data/proofs.js · js/proofs.js · data/data.js · data/exams.js
  (422 مدخل)

بعد الرفع:
  git add -A
  git commit -m "VoltHub: shelf + AI tools + ktype stage (2026-12-24.3)"
  git push

ثم افتح الموقع واعمل reload مرتين لو الكاش القديم لسه ظاهر.
