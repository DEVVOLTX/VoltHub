# إزاي ترفع الزيب ده

فك الزيب جوه فولدر الريبو نفسه (الملفات بمساراتها):

```
index.html
js/app.js
js/group-icons.js
data/lang-logos.js
CHANGES-lang-logos.md
```

بعد الفك:

```bash
git add index.html js/app.js js/group-icons.js data/lang-logos.js CHANGES-lang-logos.md
git commit -m "langs: 12 language logos + group cards"
git push
```

مهم: عدّل `sw.js` بإيدك (الزيب مش فيه `sw.js`):
- سطر ٧: `const VERSION = '2027-01-02.3';`
- بعد السطر اللي فيه `'./js/icons.js',` (سطر ٥٠): `'./js/group-icons.js',`
- بعد السطر اللي فيه `'./data/data.js',` (سطر ٧١، وبعد الإضافة اللي فوقه بيبقى ٧٢): `'./data/lang-logos.js',`

`data/data.js` مش في الزيب لأنه مالمسّتش خالص.
