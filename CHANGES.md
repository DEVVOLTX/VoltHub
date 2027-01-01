# الزيب المدموج — ١ يناير ٢٠٢٧

`sw.js` الجديد: **`2027-01-01.4`** (رقم واحد يغطي التلاتة: الجرامر + الألماني + البرومبتات).

## ١) جرامر إنجليزي كامل: ٥٠ درس (جديد)

| المسار | الحالة | إيه اللي فيه |
|---|---|---|
| `data/enggrammar-2027-01-01.js` | جديد | ٥٩ محطة (٥٠ درس + ٥ مراجعات + ٤ زيادة) و٨١٣ سؤال |
| `data/enggrammar-pack-2027-01-01.js` | جديد | المرحلة ٧ في مسار الإنجليزي، ٥٩ خطوة، كل خطوة بتفتح محطتها |
| `js/eng-grammar.js` | جديد | ريندر الصفحة + تصحيح فوري |
| `css/eng-grammar.css` | جديد | ستايل الصفحة (neo) + بلوك موبايل |
| `pages/eng-grammar.html` | جديد | صفحة المسار |
| `sitemap.xml` | معدّل | سطر صفحة الجرامر (آخر `<url>` قبل `</urlset>`) |

## ٢) حزمة الألماني B1 (من زيب `volthub-de-b1-2027-01-01-final`)

| المسار | الحالة | ملاحظة |
|---|---|---|
| `data/pack-2027-01-01-de-b1.js` | جديد | ٩ خطوات على مرحلة B1 + ٣ على الامتحان |
| `data/summaries-german-b1.js` | جديد | محطة الملخصات: جرامر B1 + محطة الامتحان |
| `pages/de-b1-email.html` | جديد | تمرين كتابة الإيميل الرسمي |
| `data/exams.js` | معدّل | بلوك ٤٠ سؤال ألماني |
| `data/data.js` · `data/fields-pack-2026-12-24-deepen1.js` · `data/fields-pack-2027-01-01-dialects.js` · `data/pack-2026-12-31-deepweb-leaks.js` | معدّل/جديد | زي ما هم في الزيب الأصلي |
| `js/app.js` · `js/icons.js` · `js/langlab.js` · `js/tools.js` · `js/tools-meta.js` · `js/tools-merge.js` | معدّل | زي ما هم في الزيب الأصلي |
| `pages/all.html` · `pages/request.html` | معدّل | زي ما هم في الزيب الأصلي |

## ٣) مكتبة البرومبتات

| المسار | الحالة | ملاحظة |
|---|---|---|
| `js/general-prompts-loaders.js` | **مستبدل بالكامل** | كارت ٦١٤ (مدرّس محادثة إنجليزي) + كارت الكاميرا + ١٥٤ برومبت جديد + تصليح المكررات. `js/general-prompts.js` الكبير **ماتلمسش** |

## ٤) `index.html`

سطرين الدفعة (لهجات + دارك ويب) + سطرين الألماني + **سطر الجرامر اللي عندي** — كلهم موجودين مع بعض:

```html
<script src="data/enggrammar-pack-2027-01-01.js"></script>
<script src="data/fields-pack-2027-01-01-dialects.js"></script>
<script src="data/pack-2026-12-31-deepweb-leaks.js"></script>
<script src="data/summaries-german-b1.js"></script>
<script src="data/pack-2027-01-01-de-b1.js"></script>
```

## ٥) `sw.js`

`VERSION` من `2027-01-01.3` → **`2027-01-01.4`**، و`SHELL` فيه مدخلات الألماني التلاتة + الخمسة بتوع الجرامر:

```js
  './data/summaries-german-b1.js',
  './data/pack-2027-01-01-de-b1.js',
  './pages/de-b1-email.html',
  './pages/eng-grammar.html',
  './js/eng-grammar.js',
  './css/eng-grammar.css',
  './data/enggrammar-2027-01-01.js',
  './data/enggrammar-pack-2027-01-01.js'
```

## ماتلمسش
`data/langpack-2027-01-01-eng-bac-unit1.js` · `js/general-prompts.js` · كروت الفهرس القديمة · ملخصات الأزمنة · حزمة السببية · تاب الجرامر بتاع langlab.
