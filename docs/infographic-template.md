# قالب الإنفوجرافيك العلمي — فولتهب

إنفوجرافيك واحد لكل مراحل العلوم: فيزياء، كيمياء، أحياء، وأي موضوع فيه رقم أو تدرّج.
الشكل والهوية ثابتين، والمحتوى هو اللي بيتغير.

## الملفات

| الملف | مكانه في الريبو | إيه ده |
| --- | --- | --- |
| `infographic.html` | `pages/infographic.html` | الصفحة نفسها (البوستر 1080×1350) — اللينك: `/pages/infographic` |
| `infographic.css` | `css/infographic.css` | ستايل القالب (نفس ألوان وخطوط الموقع) |
| `fire-colors.png` | `assets/infographics/fire-colors.png` | إنفوجرافيك «ليه لون النار مش لون واحد؟» جاهز 1080×1350 |
| `template-guide.png` | `assets/infographics/template-guide.png` | صورة شرح أماكن المحتوى في القالب |
| `infographic-template.md` | `docs/infographic-template.md` | الملف ده |

مفيش أي تعديل على `data.js` ولا على `sw.js`.

## الهوية المستخدمة

كلها من متغيّرات الموقع نفسها (`css/neo.css` + `css/style.css`):

- الخلفية: كحلي-بنفسجي `#06040f` → `#1c0f42` مع هالات بنفسجي `#7c3aed` وسماوي `#00d4e8`
- الكروت: زجاج شفاف بحدود `rgba(255,255,255,.12)` و radius 20px
- الخطوط: Cairo للعربي، Anton للعناوين، JetBrains Mono للأرقام
- الأكسنت: سماوي `#00d4e8` + بنفسجي `#a78bfa`

## أماكن المحتوى في القالب

| المكان | الكود في HTML | الكمية |
| --- | --- | --- |
| العنوان | `h1.p-title` + `p.p-sub` | عنوان + سطر |
| الرسمة | `section` الأولى (SVG أو `<img>`) | ١ |
| المقياس | `section` التانية (`.scale`) | ٣–٦ قيم |
| الكروت | `.fuels` | ٣–٦ كروت |
| خرافة/حقيقة | `.myth` | ٢–٣ صفوف |
| المصدر | `footer.p-foot` | سطر |

## تعمل موضوع جديد

1. انسخ `pages/infographic.html` لاسم جديد، مثلاً `pages/infographic-photosynthesis.html`.
2. غيّر العنوان والشرح من أول الملف.
3. غيّر الرسمة: إما SVG جوه الملف، أو `<img src="../assets/infographics/xxx.svg">`.
4. عدّل أرقام المقياس والكروت. أي رقم مش متأكد منه: يا يتشال، يا يتكتب كنطاق تقريبي مع كلمة «تقريبي».
5. اكتب المصدر في الفوتر. مفيش إنفوجرافيك علمي من غير مصدر.

## تصدير PNG

من كمبيوتر عليه Chrome:

```bash
google-chrome --headless=new --hide-scrollbars \
  --force-device-scale-factor=2 --window-size=1080,1350 \
  --screenshot=fire-colors.png "file:///path/to/pages/infographic.html"
```

- `--force-device-scale-factor=2` بيطلع 2160×2700 (أنشف للطباعة والزوم)، وشيله لو عايز 1080×1350 بالظبط.
- من غير كمبيوتر: افتح الصفحة على الموبايل واعمل سكرين شوت بعرض الشاشة، أو استخدم أمر التصدير من أي خدمة headless.

## تحطها في مرحلة علوم

- **لينك:** `/pages/infographic` في أي مكان بياخد لينكات.
- **جوه المرحلة:** `<iframe src="/pages/infographic" style="width:100%;height:640px;border:0;border-radius:18px"></iframe>`
  (`vercel.json` بيسمح بالـ frames من نفس الأصل)
- **صورة:** حط `assets/infographics/fire-colors.png` جوه المحتوى كصورة عادية.

## الرفع من الترمكس

```bash
cd ~/VoltHub
mkdir -p assets/infographics docs
# انسخ الملفات في أماكنها الأول (pages/ و css/ و assets/infographics/ و docs/)
git add pages/infographic.html css/infographic.css assets/infographics docs/infographic-template.md
git commit -m "infographic: scientific template + fire colours"
git push
```

## قواعد المحتوى العلمي في القالب

- الأرقام متحققة من مصدر، ومكتوب جنبها إنها تقريبية لو هي نطاق.
- مفيش أرقام من الذاكرة: أي رقم مش متأكد منه يتشال أو يبقى نطاق.
- المصدر مكتوب في الفوتر.
- العربي RTL سليم، والأرقام والوحدات في `<span dir="ltr">` عشان متتقلبش.
