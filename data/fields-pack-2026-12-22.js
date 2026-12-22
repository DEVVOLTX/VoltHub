/* ============================================================
   VoltHub — حزمة ٢٢ ديسمبر ٢٠٢٦
   ------------------------------------------------------------
   الملف ده بيشتغل لوحده بعد data.js وبعد باقي الحزم، وبيعمل
   حاجة واحدة بس: بيضيف مرحلة جديدة في آخر مسار «البرمجة»:

     • «قلب بالبارتيكلز: من معادلة لصفحة»  (٦ خطوات + كود بايثون كامل)

   قواعد:
   - المرحلة بتتضاف في الآخر، فترقيم المراحل القديمة ما بيتحركش.
   - ids الخطوات بالشكل programming:x<رقم المرحلة>:<رقم الخطوة> عشان
     ماتتعارضش مع أي خطوة قديمة.
   - لو الملف اتحمّل مرتين، المرحلة ما بتتكررش.
   - الكود كله مكتوب من الصفر هنا (معادلة القلب المعروفة + سبرينج)،
     مفيش أي كود منقول من فيديو أو مشروع تاني.
   ============================================================ */
(function () {
  'use strict';

  var D = window.VOLTHUB_DATA;
  if (!D || !D.fields) return;

  /* ---------- توليد ids ثابتة للخطوات ---------- */
  function stamp(fieldId, phases, startIndex, prefix) {
    (phases || []).forEach(function (ph, i) {
      var pi = startIndex + i;
      (ph.steps || []).forEach(function (st, si) {
        st.id = fieldId + ':' + prefix + pi + ':' + si;
        st.fieldId = fieldId;
        st.phaseTitle = ph.title;
        st.phaseIndex = pi;
        st.order = pi * 100 + si;
      });
    });
  }

  /* ============================================================
     كود بايثون كامل — النسخة اللي بتشتغل في الطرفية
     ============================================================ */
  var PY = [
    '# heart.py — قلب بالبارتيكلز في الطرفية',
    '# شغّله بـ: python heart.py   (بايثون ٣، مفيش مكتبات خارجية)',
    'import math, random, sys, time',
    '',
    'W, H = 64, 32',
    'TAU = math.tau',
    'RED, WHITE, OFF = "\\x1b[38;5;197m", "\\x1b[97m", "\\x1b[0m"',
    '',
    '',
    'def heart(t):',
    '    x = 16 * math.sin(t) ** 3',
    '    y = 13*math.cos(t) - 5*math.cos(2*t) - 2*math.cos(3*t) - math.cos(4*t)',
    '    return x / 17.0, -y / 17.0        # /17 تطبيع، و -y عشان الشاشة بتبدأ من فوق',
    '',
    '',
    'def point(t, r=1.0):',
    '    """نقطة على المحيط (r=1) أو جوّه القلب (r<1)."""',
    '    x, y = heart(t)',
    '    return x * r, 0.15 + (y - 0.15) * r',
    '',
    '',
    'class P:',
    '    def __init__(self, tx, ty, red):',
    '        self.tx, self.ty, self.red = tx, ty, red',
    '        self.x = random.uniform(-1.7, 1.7)',
    '        self.y = random.uniform(-1.7, 1.7)',
    '        self.vx = self.vy = 0.0',
    '',
    '    def step(self, k=0.085, damp=0.86):',
    '        self.vx = (self.vx + (self.tx - self.x) * k) * damp',
    '        self.vy = (self.vy + (self.ty - self.y) * k) * damp',
    '        self.x += self.vx',
    '        self.y += self.vy',
    '',
    '',
    'def build(n=420):',
    '    out = []',
    '    for i in range(n):',
    '        t = TAU * i / n',
    '        if i % 3 == 0:',
    '            out.append(P(*point(t, 1.0), red=False))      # المحيط',
    '        else:',
    '            r = math.sqrt(random.random()) * 0.92          # جوّه القلب',
    '            out.append(P(*point(t, r), red=True))',
    '    return out',
    '',
    '',
    'def pulse(now, period=1.18):',
    '    """ضربتين سريعتين وبعدهم سكون — مش موجة جيبية منتظمة."""',
    '    p = (now % period) / period',
    '    a = math.sin(math.pi * (p / 0.17)) ** 1.6 if p < 0.17 else 0.0',
    '    q = p - 0.26',
    '    b = 0.6 * math.sin(math.pi * (q / 0.15)) ** 1.6 if 0 <= q < 0.15 else 0.0',
    '    return max(a, b)',
    '',
    '',
    'def frame(parts, scale):',
    '    grid = [[" "] * W for _ in range(H)]',
    '    col = [[""] * W for _ in range(H)]',
    '    for p in parts:',
    '        cx = int(W / 2 + p.x * scale * W / 2.6)',
    '        cy = int(H / 2 + p.y * scale * H / 2.1)',
    '        if 0 <= cx < W and 0 <= cy < H:',
    '            grid[cy][cx] = "·" if p.red else "•"',
    '            col[cy][cx] = RED if p.red else WHITE',
    '    rows = []',
    '    for y in range(H):',
    '        row = []',
    '        for x in range(W):',
    '            row.append((col[y][x] if grid[y][x] != " " else "") + grid[y][x])',
    '        rows.append("".join(row))',
    '    return "\\n".join(rows)',
    '',
    '',
    'def main():',
    '    parts = build()',
    '    sys.stdout.write("\\x1b[?25l\\x1b[2J")     # اخفي المؤشر وامسح الشاشة',
    '    t0 = time.time()',
    '    try:',
    '        while True:',
    '            now = time.time() - t0',
    '            for p in parts:',
    '                p.step()',
    '            sys.stdout.write("\\x1b[H" + frame(parts, 1 + 0.07 * pulse(now)))',
    '            sys.stdout.flush()',
    '            time.sleep(1 / 30)',
    '    except KeyboardInterrupt:',
    '        pass',
    '    finally:',
    '        sys.stdout.write(OFF + "\\x1b[?25h\\n")',
    '',
    '',
    'if __name__ == "__main__":',
    '    main()'
  ].join('\n');

  /* ============================================================
     المرحلة الجديدة
     ============================================================ */
  var STAGE = {
    title: 'قلب بالبارتيكلز: من معادلة لصفحة',
    note: 'الإفكت اللي بتشوفه في الفيديوهات مش سحر: معادلة واحدة + شوية جزيئات + حلقة رسم. المرحلة دي تفكّكه خطوة خطوة، وتخليك تعمله بنفسك.',
    steps: [
      {
        title: 'المعادلة اللي بترسم القلب',
        desc: 'القلب هنا مش صورة — ده منحنى بارامتري: x = 16 sin³t، و y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t، و t بتلف من ٠ لـ 2π. النقطة اللي بتتحرك على t هي اللي بترسم الشكل كله.',
        time: '٣٠ دقيقة',
        links: [
          { name: 'MathWorld — Heart Curve (المعادلة وشرحها)', url: 'https://mathworld.wolfram.com/HeartCurve.html' },
          { name: 'Desmos — ارسم المعادلة بنفسك', url: 'https://www.desmos.com/calculator' }
        ],
        explain: {
          lines: [
            'ليه بارامتري: القلب مش دالة في x — عند نفس x فيه قوسين من فوق، فمينفعش تكتبه y = f(x). الحل: نقطة واحدة بزاوية t، وكل قيمة لـ t بتديك نقطة واحدة على الشكل.',
            'الأرقام مش اعتباطية: 16 بتوسّع العرض، و13 و5 و2 و1 هي اللي بتطلع القوسين من فوق والتقويرة من تحت. جرّب تغيّر 5 لـ 3 وشوف الشكل بيتشوه — ده أسرع طريقة تفهم دور كل رقم.',
            't بالراديان، والمدى من ٠ لـ 2π لفة واحدة كاملة. لو كمّلت برّه المدى الشكل بيعيد نفسه، لأن كل الحدود جيب وجيب تمام.',
            'في الكود بنقسم على ١٧ عشان نطبّع المقاس، وبنقلب إشارة y لأن محور y على الشاشة بيتحرك لتحت مش لفوق.'
          ],
          ex: {
            label: 'بايثون',
            code: 'import math\n\ndef heart(t):\n    x = 16 * math.sin(t) ** 3\n    y = 13*math.cos(t) - 5*math.cos(2*t) - 2*math.cos(3*t) - math.cos(4*t)\n    return x / 17, -y / 17\n\nfor i in range(12):\n    print(heart(i * math.tau / 12))',
            note: '١٢ نقطة على المحيط كفاية تشوف الشكل. لو وصلتهم بخطوط هتلاقي قلب مقفول — والكود اللي بعدها بيحوّلهم لبارتيكلز.'
          }
        }
      },
      {
        title: 'من منحنى لنقاط: إزاي تطلع بارتيكلز',
        desc: 'المنحنى خط متصل، والشاشة نقط. السر كله: عدد كبير من النقط على المنحنى، كل واحدة دائرة صغيرة متوهجة، والعين بتكمّل اللي بينهم.',
        time: '٤٥ دقيقة',
        links: [
          { name: 'MDN — Canvas API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API' }
        ],
        explain: {
          lines: [
            'الكثافة هي النعومة: ٢٠٠ نقطة تبان متقطعة، ومن ٦٠٠ لـ ١٢٠٠ تبان خط متصل. في الأداة عندنا السقف ١٢٥٠ على الكمبيوتر و٧٨٠ على الموبايل.',
            'الملء جوه القلب: نفس المعادلة، بس بنضرب النقطة في رقم r بين ٠ و١، فالنقطة تدخل جوه وتقرب من المركز. كل ما r صغرت، النقطة بقت أقرب للنص.',
            'لو r عشوائي منتظم هتكدّس النقط في النص (مساحة الدواير بتصغر مع r²)، عشان كده بناخد جذر عشوائي: Math.sqrt(Math.random()) — التوزيع يبقى متساوي على المساحة.',
            'زحزحة بسيطة (jitter) لكل نقطة حوالين مكانها بتخلي الشكل يبان حي مش مطبوع، وده الفرق بين «قلب مرسوم» و«قلب من جزيئات».'
          ],
          ex: {
            label: 'جافاسكريبت',
            code: 'const pts = [];\nfor (let i = 0; i < 600; i++) {          // المحيط\n  const t = (i / 600) * Math.PI * 2;\n  const [x, y] = heart(t);\n  pts.push({ x, y, white: true });\n}\nfor (let i = 0; i < 800; i++) {          // الملء\n  const t = Math.random() * Math.PI * 2;\n  const r = Math.sqrt(Math.random()) * 0.92;\n  const [x, y] = heart(t);\n  pts.push({ x: x * r, y: 0.15 + (y - 0.15) * r, white: false });\n}',
            note: '٨٠٠ نقطة جوّه + ٦٠٠ على المحيط = قلب مليان وله حافة. لو زوّدت فوق ٢٠٠٠ على موبايل قديم، الحركة هتتقطّع.'
          }
        }
      },
      {
        title: 'كل جزيء عنده هدف وحركة: السبرينج',
        desc: 'كل نقطة بتبدأ مبعترة برّه، وبعدين بتتحرك ناحية هدفها بقوة متناسبة مع المسافة، مع تخميد بيقلّل السرعة كل فريم. النتيجة وصول ناعم مش قفزة.',
        time: '٤٥ دقيقة',
        links: [
          { name: 'The Nature of Code — Springs (شرح الفكرة)', url: 'https://natureofcode.com/' }
        ],
        explain: {
          lines: [
            'الطريقة الساذجة: x += (target - x) * 0.1. بتوصل، بس بتبان ميكانيكية وبتَبطّأ بشكل ملحوظ في آخر المشوار.',
            'السبرينج بيبني سرعة: v += (target - x) * k، بعدها v *= damp، وبعدها x += v. النقطة بتتسارع في الأول وبعدها بتهدى لوحدها.',
            'k هي قوة الشد (٠.٠٨ تقريبًا هنا)، و damp هو الاحتكاك (٠.٨٦). damp أقرب للـ١ = اهتزاز أطول، وأقل = وقفة أسرع.',
            'النبضة بتزوّد k شوية وقت الضربة، فالنقط بتتحرك أسرع لحظة النبض — القلب بيبان بيتنفس مش بس بيكبر.'
          ],
          ex: {
            label: 'جافاسكريبت',
            code: 'function step(p, target, k = 0.085, damp = 0.86) {\n  p.vx = (p.vx + (target.x - p.x) * k) * damp;\n  p.vy = (p.vy + (target.y - p.y) * k) * damp;\n  p.x += p.vx;\n  p.y += p.vy;\n}',
            note: 'حلقة الرسم بتنده step لكل جزيء كل فريم. مفيش أي مسار محفوظ — الحركة كلها طالعة من المعادلة دي.'
          }
        }
      },
      {
        title: 'النبضة: من فين يجي إحساس القلب',
        desc: 'القلب مش بيكبر ويصغر زي البندول. عنده ضربتين سريعتين وبعدهم سكون. موجة جيبية منتظمة بتخلي الشكل يبان «بيتنفس»، والضربتين دول هما اللي بيعملوا الإحساس.',
        time: '٣٠ دقيقة',
        links: [
          { name: 'MDN — easing functions (ليه التوقيت بيفرق)', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function' }
        ],
        explain: {
          lines: [
            'الدورة عندنا ١.١٨ ثانية: ضربة قوية في أول ١٧٪ منها، وضربة تانية أضعف بعدها بـ٠.٢٦ من الدورة، والباقي سكون.',
            'الدالة: sin(π · x) مرفوعة لأس ١.٦ على نافذة قصيرة. الأس بيدي بداية ونهاية حادة، فتبان ضربة مش موجة.',
            'التكبير ٧٪ بس — أي أكتر من كده الشكل بيبان بيكبر، مش بينبض.',
            'التكبير بيحصل حوالين مركز القلب: كل نقطة بتتحرك نسبةً لمركزها، مش الشكل كله بيتزحزح.'
          ],
          ex: {
            label: 'جافاسكريبت',
            code: 'function pulse(now, period = 1180) {\n  const p = (now % period) / period;\n  const a = p < 0.17 ? Math.sin(Math.PI * (p / 0.17)) ** 1.6 : 0;\n  const q = p - 0.26;\n  const b = (q >= 0 && q < 0.15) ? 0.6 * Math.sin(Math.PI * (q / 0.15)) ** 1.6 : 0;\n  return Math.max(a, b);\n}\n\nconst scale = 1 + 0.072 * pulse(performance.now());',
            note: 'شيل الضربة التانية (b) وشوف الفرق — الشكل بيرجع بندول عادي، والإحساس بيروح.'
          }
        }
      },
      {
        title: 'من بايثون للمتصفح: نفس الفكرة، أداتين',
        desc: 'النسخة الأصلية بتترسم في الطرفية بحروف وألوان ANSI، ونسختنا على كانفس. المعادلة والسبرينج زي ما هما — اللي بيتغير طريقة الرسم بس.',
        time: 'ساعة',
        links: [
          { name: 'افتح أداة القلب بالبارتيكلز', url: '#/f/programming/tools/heartfx' },
          { name: 'MDN — Canvas tutorial', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial' }
        ],
        explain: {
          lines: [
            'الطرفية: كل حرف خلية في شبكة، والألوان بأكواد ANSI، وكل فريم بيمسح الشاشة ويرسم من الأول. الشكل بيبان من بعيد لأن الحروف نفسها بتبقى «بكسلات».',
            'الكانفس: إحداثيات حقيقية ونقاط متوهجة. بنرسم النقطة المتوهجة مرة واحدة على كانفس صغير، وبعدها بنرسمها كصورة لكل جزيء — أسرع بكتير من ظل (shadowBlur) لكل نقطة.',
            'الأداء في المتصفح أهم من الطرفية: سقف لعدد الجزيئات، وقف الرسم لما التاب يتقفل أو الأداة تخرج من الشاشة، واحترام إعداد «تقليل الحركة».',
            'الملف اللي تحت ده نسخة كاملة شغالة في الطرفية. انسخه، احفظه باسم heart.py، وشغّله بـ python heart.py.'
          ]
        },
        parts: [
          {
            title: 'heart.py — النسخة الكاملة اللي بتشتغل في الطرفية',
            file: 'heart.py',
            meta: 'PYTHON 3 · UTF-8',
            dir: 'ltr',
            code: PY,
            note: 'بايثون ٣ بس، مفيش أي مكتبة خارجية. Ctrl+C بيوقفها ويرجّع المؤشر.'
          }
        ]
      },
      {
        title: 'جرّب وعدّل: أربع تعديلات بتعلّمك أكتر',
        desc: 'أربع تعديلات صغيرة على الكود بتغيّر شكل الأداة اللي شوفتها، وكل واحدة بتثبت لك حاجة في الرياضيات أو الرسم.',
        time: 'ساعة',
        links: [
          { name: 'افتح الأداة وجرّب', url: '#/f/programming/tools/heartfx' },
          { name: 'CodePen — جرب الكود في المتصفح', url: 'https://codepen.io/pen/' }
        ],
        explain: {
          lines: [
            'غيّر الألوان: بدل الأحمر والأبيض خليهم ذهبي ولبني — التغيير في مصفوفة الألوان بس، والمعادلة ما بتتلمسش.',
            'زوّد قلب تالت في مود «قلبين»: ضيف مجموعة نقط بإزاحة تالتة ودوران مختلف، وشوف الشكل بيتحوّل لإيه.',
            'خلّي الاسم هو اللي بيتكوّن من النقط: ارسم الاسم على كانفس مخفي، اقرأ البكسلات، وخد كل بكسل مش شفاف كهدف لجزيء — دي نفس فكرة الأداة اللي فتحتها بس بالعكس.',
            'غيّر الدورة: ٠.٨ ثانية بدل ١.١٨ = قلب متوتر، و١.٦ = قلب هادي. الأرقام دي إحساس بيتظبط بالتجربة، مش قاعدة ثابتة.'
          ],
          ex: {
            label: 'فكرة',
            text: 'أحسن تمرين: افتح الأداة، غيّر رقم واحد (الدورة أو k أو عدد النقط)، وشوف الفرق قبل ما تقرا أي شرح تاني. اللي بيفرق بين اللي فاهم واللي بيحفظ هو التجربة دي.',
            note: 'كل تعديل بتعمله في الأداة بيفضل على جهازك — مفيش أي حاجة بتترفع لأي سيرفر.'
          }
        }
      }
    ]
  };

  /* ---------- الإضافة ---------- */
  var field = null;
  for (var i = 0; i < D.fields.length; i++) {
    if (D.fields[i] && D.fields[i].id === 'programming') { field = D.fields[i]; break; }
  }
  if (!field) return;
  if (!field.phases) field.phases = [];

  /* ما تتكررش لو الملف اتحمّل أكتر من مرة */
  var exists = false;
  for (var k = 0; k < field.phases.length; k++) {
    if (field.phases[k] && field.phases[k].title === STAGE.title) { exists = true; break; }
  }
  if (!exists) {
    stamp('programming', [STAGE], field.phases.length, 'x');
    field.phases = field.phases.concat([STAGE]);
  }

  /* الأداة تظهر في تاب «الأدوات» جوه مسار البرمجة */
  if (!field.tools) field.tools = [];
  if (field.tools.indexOf('heartfx') === -1) field.tools.push('heartfx');
  /* ---------- أداة «٢٠ لودر CSS» في مجال UI/UX (حزمة اللودرات) ---------- */
  function addToolTo(fieldId, toolId) {
    var f = null;
    for (var m = 0; m < D.fields.length; m++) {
      if (D.fields[m] && D.fields[m].id === fieldId) { f = D.fields[m]; break; }
    }
    if (!f) return;
    f.tools = f.tools || [];
    if (f.tools.indexOf(toolId) === -1) f.tools.push(toolId);
  }
  addToolTo('uiux', 'loaders');
})();

