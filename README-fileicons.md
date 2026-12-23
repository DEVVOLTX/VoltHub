# أيقونات صيغ الملفات — VoltHub

٩٨ صيغة، كل واحدة أيقونة زجاج 3D مرسومة من الصفر بنفس مادة `js/icons.js`:
الشكل نفسه هو الجسم الزجاجي (مفيش بلاطة) · هالة بلون الصيغة · ظل جانبي غامق بإزاحة +٩ ·
تدرّج ٥ وقفات · ماركات داخلية غامقة · لمعة بيضاء · حواف إضاءة ٣px.
نفس الـviewBox (512) ونفس مقاس الرسم (200×200 مكبّرة ١.٨) — فالأيقونات بتقف جنب أيقونات الأدوات
القديمة من غير ما تبان غريبة.

مفيش صورة ولا أيقونة جاهزة من أي حتة: كل مسار SVG مولّد بكود، فمفيش حقوق على حد.

## الملفات

| الملف | إيه هو |
|---|---|
| `js/fileicons.js` | الأيقونات كلها + السبرايت اللي بيتحقن لوحده. ٣٢٠ ك.ب، من غير أي fetch. |
| `js/fileicons-mount.js` | بيركّب الأيقونات في المكانين. مش بيلمس أي كود قديم. |
| `index.html` | نفس ملفك الحالي + سطرين بس في الآخر. |
| `pages/tools-frame.html` | نفس ملفك الحالي + سطرين بس. |
| `preview-*.png` | معاينات: كل الصيغ · المرحلة · الأداة. |

## التركيب (٣ خطوات)

1. حط `js/fileicons.js` و `js/fileicons-mount.js` في مجلد `js/` في الريبو.
2. استبدل `index.html` و `pages/tools-frame.html` بالنسختين اللي هنا.
   (أو لو الملفين اتغيروا عندك من وقت الزيب: ضيف السطرين دول قبل `</body>` بنفسك:
   في `index.html`: `<script src="js/fileicons.js" defer></script>` و
   `<script src="js/fileicons-mount.js" defer></script>`.
   وفي `pages/tools-frame.html`: نفس السطرين بـ `../js/`.)
3. ارفع، وبعد الـ deploy اعمل refresh. لو التطبيق متسطّب على الموبايل: زوّد `VERSION` في `sw.js`
   زي أي تحديث عادي.

## إزاي تشوفها

- **مرحلة «صيغ الملفات»**: الأوفيس والإنتاجية ← المسار ← مرحلة ٤. تحت عنوان كل خطوة صف أيقونات
  بنفس ترتيب أسماء الصيغ في العنوان (من اليمين لليسار).
- **ضاغط ومحوّل الصور** (كل الأدوات): فوق خيارات الصيغة WebP / JPG / PNG بقى جنب كل واحدة أيقونتها.
- **محوّل PDF ↔ Word**: سطر صغير فوق الزراير: أيقونة PDF ↔ أيقونة Word.

## مفاتيح الأيقونات

المفاتيح أسماء الصيغ بحروف صغيرة:

`pdf docx odt rtf txt md tex log epub ffx xlsx csv pptx jpg png webp avif bmp tiff heic gif raw ico
svg ai eps cdr psd xcf fla ttf otf ttc woff woff2 eot mp3 aac ogg opus wma midi m3u ac3 wav aiff flac
mp4 mov mkv avi webm wmv flv 3gp zip rar 7z tar gz iso json xml yaml toml parquet html css js ts py php jsp
sql sqlite ink exe bin sys msi pkg deb rpm dmg appimage apk aab obj fbx gltf stl blend c4d ini conf env plist reg`

وفي أسماء بديلة بتشتغل لوحدها: `doc → docx` · `xls → xlsx` · `ppt → pptx` · `jpeg → jpg` · `htm → html`.

### الاستخدام في الكود

```html
<svg class="vh-ico"><use href="#file-pdf"/></svg>
```

```js
window.VoltHubFileIcons.svg('docx', 26)   // بيرجّع <svg>
window.VoltHubFileIcons.has('zip')        // true
window.VoltHubFileIcons.ids               // كل المفاتيح
```

## تغيير لون صيغة

كل صيغة ليها ٤ تدرّجات بأسمائها: `vhfi-<المفتاح>-body` و`-side` و`-rim` و`-detail`.
لو عايز لون تاني لصيغة، غيّر وقفات التدرّج دي في `js/fileicons.js` — أو قولي وأنا أعيد توليد الملف
باللون الجديد (الملف كله مولّد من سكربت واحد، فالتغيير مش يدوي).

## ملاحظات

- مفيش أي تعديل على `app.js` ولا `tools.js` ولا `data.js` — التركيب كله من برّه.
- لو حصل إن الأيقونات ما ظهرتش: اتأكد إن `fileicons.js` محمّل قبل `fileicons-mount.js`،
  وإن مفيش خطأ في الكونسول من ملف تاني بيوقف السكربت.
