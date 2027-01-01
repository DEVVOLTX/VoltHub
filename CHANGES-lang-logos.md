# لوجوهات لغات البرمجة — النسخة النهائية (٢ يناير ٢٠٢٧)

## اللي اتغير في الزيب ده

| المسار | الحالة | إيه اللي فيه |
|---|---|---|
| `data/lang-logos.js` | **جديد** | خريطة عنوان اللغة → SVG. **١٢ لوجو** (١٨.٧ ك.ب): الـ٨ القديمة + COBOL · SAS · Assembly · Pascal اللي عمرو بعتهم |
| `js/app.js` | **معدّل** | `langLogoOf()` + `langChipHTML()` + `groupCardHTML()` (شغل الكروت) + استخدام اللوجو في صفحة الخطوة |
| `js/group-icons.js` | **جديد** | ١٩ أيقونة زجاجية لأيقونة كل جروب (من زيب الجروبات) |
| `index.html` | **معدّل** | سطرين: `<script src="data/lang-logos.js"></script>` قبل `js/app.js`، و`<script src="js/group-icons.js" defer></script>` |
| `data/data.js` | **مالمسّتش** | كل الـ٤٣ لغة اللي كانت `mono` سايبينها زي ما هي بالحرفين المختصرين |

## الـ١٢ لوجو ومصادرهم

| اللغة | المصدر | الشكل |
|---|---|---|
| SQL | صورة عمرو (٢ يناير) | أسطوانة قاعدة بيانات + ٣ فواصل |
| Vyper | https://www.vyperlang.org/assets/images/vyper-logo.svg | العلامة الرسمية |
| Move | ريبو Move الرسمي (العلامة لوحدها) | العلامة الرسمية |
| Mojo | ريبو Mojo (أيقونة الكيرنل) | اللهب |
| Odin | https://odin-lang.org/favicon.svg | الدايرة + الشرطة |
| Raku | https://upload.wikimedia.org/wikipedia/commons/8/85/Camelia.svg | الكاميليا |
| Vala | simple-icons (مطابقة لـ Vala_Logo_New) | حرف V |
| Hack | كومونز (المثلث الأبيض اتشال) | العلامة |
| **COBOL** | صورة عمرو (٢ يناير) | **السداسي الأزرق لوحده، من غير كلمة COBOL** |
| **SAS** | صورة عمرو (٢ يناير) | **علامة الـS لوحدها، من غير «sas»** |
| **Assembly** | صورة عمرو (٢ يناير) | **المثلث الأزرق لوحده، من غير «ASM» ومن غير الشرط السودا** |
| **Pascal** | صورة عمرو (٢ يناير) | **حرف الـP من الـwordmark، مش المربّع الأزرق** |

**MySQL:** مش خطوة في مجال اللغات (اتأكدت من `data.js`)، فمتلمسش. لو دخل كخطوة بعدين، الدولفين جاهز يترسم بنفس الطريقة.

## القاعدة اللي مشي عليها الشكل

- `viewBox="0 0 24 24"` · من غير خلفية · من غير نص جوه · لون واحد (`fill` بيجي من الـCSS: `color-mix(var(--lc) 72%, #fff)`).
- اللوجو بيظهر في شرايح الكارت على **١٢px**، وفي صفحة الخطوة على ٢٦px / ٣٨px + المار الكبير.
- أي لغة مش في الماب بترجع `''` وبتفضل على `mono` بالظبط زي الأول. **مفيش أي لغة اتغير شكلها غير الـ١٢.**
- الـ٣١ الباقيين (Ada · Smalltalk · Cairo · ALGOL 60 · Simula · BCPL و B · BASIC · APL · Forth · SNOBOL · Logo · Brainfuck · Befunge · Piet · Shakespeare · Malbolge · LOLCODE · GolfScript و Jelly · Ballerina · SPARQL · XQuery و XPath · Regex · Verilog / SystemVerilog · VHDL · ColdFusion / CFML · Lean · Idris و Agda · Scheme / Lisp · Prolog · Tcl · AWK) **سايبين mono زي ما هم بالحرفين المختصرين**.

## إزاي بيشتغل

```js
function langLogoOf(st) {
  const M = window.VOLTHUB_LANG_LOGOS;
  if (!M || !st) return '';
  return M[st.title] || M[st.id] || '';
}
```

- `langChipHTML()`: `const lg = st.logo || langLogoOf(st)` — اللوجو الجاهز في الداتا الأول، وبعده الماب، وبعده `mono`.
- `stepHTML()`: نفس الترتيب للشريحة الصغيرة (`.s-logo`) وللمار الكبير (`.s-hero-mark`).
- لو الملف ماتحمّلش، `window.VOLTHUB_LANG_LOGOS` بيبقى `undefined` ومفيش أي كسر.

## التحقق (٢ يناير، الساعة ١:٢٧ ص)

- الموقع اشتغل محلي على **٤٣٠px** بالداتا الحقيقية: ١٩ كارت جروب، كلهم بأيقونات، والـ١٢ لوجو ظاهرين فعلاً (مش مربعات فاضية).
- صفر خطأ JS من `app.js` / `lang-logos.js` / `group-icons.js`. الـ٤٠٤ الوحيدة هي ٩ ملفات من شغل تاني لسه ماترفعش (تحت).
- الـmono في «لغات غريبة» و«تاريخية» و«J2EE» مش متأثر — نفس الحرفين ونفس اللون.

## sw.js (مالمسّتوش خالص)

- **سطر ٧**: `const VERSION = '2026-12-30.17';` ← `'2027-01-02.3'`
- **بعد السطر اللي فيه** `'./js/icons.js',` (دلوقتي سطر ٥٠): زوّد `'./js/group-icons.js',`
- **بعد السطر اللي فيه** `'./data/data.js',` (دلوقتي سطر ٧١، وبعد الإضافة اللي فوقه هيبقى ٧٢): زوّد `'./data/lang-logos.js',`

## ملاحظة على `index.html`

الـ`index.html` اللي في الزيب ده هو آخر نسخة تراكمية، وفيه سطور سكربتات لـ٩ ملفات لسه **مش** في الريبو ومش في الزيب (شغل تاني في نفس الليلة):
`data/enggrammar-pack-2027-01-01.js` · `data/fields-pack-2027-01-01-dialects.js` · `data/pack-2026-12-31-deepweb-leaks.js` · `data/summaries-german-b1.js` · `data/pack-2027-01-01-de-b1.js` · `data/langpack-2027-01-01-eng-bac-unit1.js` · `data/pack-2027-01-01-eng-bac-unit1.js` · `data/pack-2027-01-02-markup.js` · `js/step-lab.js`

سبتها زي ما هي عشان ماتضيعش لما بقية الشغل يترفع. لو اترفعوا بعد كده ومعاهم `index.html` تاني، لازم يكون مبني على النسخة دي.
