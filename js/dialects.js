/* ============================================================
   VoltHub — اللهجات (js/dialects.js)
   ------------------------------------------------------------
   خريطة واحدة فيها الدول العربية الـ٢٢، كل دولة بلهجتها،
   والمستخدم بيختار لهجتين ويحوّل جملة بينهم.

   • التحويل بيستخدم مفتاح Gemini بتاع الزائر (نفس مفتاح المساعد)
     المحفوظ في localStorage تحت volthub.ai.settings.v1.
   • مفيش سيرفر ومفيش قاعدة بيانات: النص بيمشي من المتصفح لجوجل
     وبيرجع، ومش بيتخزن عندنا في أي مكان.
   • النسخة الأولى بتحوّل ٨ لهجات + الفصحى. باقي الدول ظاهرة على
     الخريطة ومعلّمة «قريبًا» بدل ما نخفيها.
   • الجداول المرجعية (كلمة واحدة في كل لهجة) لسه موجودة في
     #/quickrefs — الصفحة دي للتحويل الكامل مش للكلمة الواحدة.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- اللهجات ---------- */
  var DIALECTS = [
    { id: 'eg', name: 'المصري', ready: true },
    { id: 'sh', name: 'الشامي', ready: true, note: 'سوريا ولبنان وفلسطين والأردن' },
    { id: 'kh', name: 'الخليجي', ready: true, note: 'السعودية والكويت وقطر والإمارات والبحرين وعُمان' },
    { id: 'iq', name: 'العراقي', ready: true },
    { id: 'ma', name: 'المغربي', ready: true },
    { id: 'tn', name: 'التونسي', ready: true },
    { id: 'sd', name: 'السوداني', ready: true },
    { id: 'ye', name: 'اليمني', ready: true },
    { id: 'ar', name: 'الفصحى', ready: true, note: 'العربية المعيارية' },
    { id: 'ly', name: 'الليبي', ready: false },
    { id: 'dz', name: 'الجزائري', ready: false },
    { id: 'mr', name: 'الموريتاني', ready: false },
    { id: 'so', name: 'الصومالي', ready: false, note: 'لهجة محلية مش عربية فصحى' },
    { id: 'dj', name: 'الجيبوتي', ready: false },
    { id: 'km', name: 'القمري', ready: false, note: 'لهجة محلية مش عربية فصحى' }
  ];

  /* ---------- الدول الـ٢٢ (العلم من ويكيميديا، ملك عام) ---------- */
  var WM = 'https://upload.wikimedia.org/wikipedia/commons/';
  var COUNTRIES = [
    { c: 'مصر', d: 'eg', f: WM + 'f/fe/Flag_of_Egypt.svg' },
    { c: 'السودان', d: 'sd', f: WM + '0/01/Flag_of_Sudan.svg' },
    { c: 'اليمن', d: 'ye', f: WM + '8/89/Flag_of_Yemen.svg' },
    { c: 'السعودية', d: 'kh', f: WM + '0/0d/Flag_of_Saudi_Arabia.svg' },
    { c: 'الكويت', d: 'kh', f: WM + 'a/aa/Flag_of_Kuwait.svg' },
    { c: 'قطر', d: 'kh', f: WM + '6/65/Flag_of_Qatar.svg' },
    { c: 'الإمارات', d: 'kh', f: WM + 'c/cb/Flag_of_the_United_Arab_Emirates.svg' },
    { c: 'البحرين', d: 'kh', f: WM + '2/2c/Flag_of_Bahrain.svg' },
    { c: 'عُمان', d: 'kh', f: WM + 'd/dd/Flag_of_Oman.svg' },
    { c: 'العراق', d: 'iq', f: WM + 'f/f6/Flag_of_Iraq.svg' },
    { c: 'سوريا', d: 'sh', f: WM + '5/54/Flag_of_Syria_%282025-%29.svg' },
    { c: 'لبنان', d: 'sh', f: WM + '5/59/Flag_of_Lebanon.svg' },
    { c: 'فلسطين', d: 'sh', f: WM + '0/00/Flag_of_Palestine.svg' },
    { c: 'الأردن', d: 'sh', f: WM + 'c/c0/Flag_of_Jordan.svg' },
    { c: 'ليبيا', d: 'ly', f: WM + '0/05/Flag_of_Libya.svg' },
    { c: 'تونس', d: 'tn', f: WM + 'c/ce/Flag_of_Tunisia.svg' },
    { c: 'الجزائر', d: 'dz', f: WM + '7/77/Flag_of_Algeria.svg' },
    { c: 'المغرب', d: 'ma', f: WM + '2/2c/Flag_of_Morocco.svg' },
    { c: 'موريتانيا', d: 'mr', f: WM + '4/43/Flag_of_Mauritania.svg' },
    { c: 'الصومال', d: 'so', f: WM + 'a/a0/Flag_of_Somalia.svg' },
    { c: 'جيبوتي', d: 'dj', f: WM + '3/34/Flag_of_Djibouti.svg' },
    { c: 'جزر القمر', d: 'km', f: WM + '9/94/Flag_of_the_Comoros.svg' }
  ];

  var KEY_STORE = 'volthub.ai.settings.v1';
  var DEF_MODEL = 'gemini-3.8-flash';

  var EXAMPLES = [
    'أنا رايح البيت دلوقتي، هكلمك بعدين.',
    'إيه الأخبار؟ إيه اللي حصل امبارح؟',
    'عايز أروح السوق بكرة الصبح بدري.'
  ];

  var SYS = [
    'إنت محوّل لهجات عربية، شغلك تحوّل جملة من لهجة عربية للهجة تانية مع الحفاظ على نفس المعنى ونفس النبرة.',
    'القواعد:',
    '١) متترجمش للفصحى إلا لو الفصحى هي اللهجة المطلوبة.',
    '٢) استخدم الكلمات والتراكيب اللي أهل اللهجة بيقولوها فعلًا، مش ترجمة حرفية.',
    '٣) متغيرش معنى الجملة ومتزيدش معلومات من عندك.',
    '٤) لو كلمة ملهاش مقابل واضح في اللهجة الهدف، سيبها زي ما هي وقول كده في التغييرات.',
    '٥) لو الجملة مش عربية أو مش مفهومة، رجّع converted فاضي وnote بيقول السبب.',
    '٦) الإجابة JSON بس من غير أي كلام حواليه.'
  ].join('\n');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function settings() {
    try { return JSON.parse(localStorage.getItem(KEY_STORE) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveSettings(o) {
    try { localStorage.setItem(KEY_STORE, JSON.stringify(o)); } catch (e) { }
  }
  function byId(id) {
    for (var i = 0; i < DIALECTS.length; i++) if (DIALECTS[i].id === id) return DIALECTS[i];
    return null;
  }
  function nameOf(id) { var d = byId(id); return d ? d.name : ''; }

  function friendly(status, data) {
    var m = (data && data.error && data.error.message) ? String(data.error.message) : '';
    if (status === 400 && /API key|API_KEY/i.test(m)) return 'المفتاح مش مقبول. راجع المفتاح في إعدادات المساعد.';
    if (status === 403) return 'المفتاح مش مسموح له بالخدمة دي، أو الحصة خلصت. جرّب مفتاح تاني من AI Studio.';
    if (status === 429) return 'وصلت لحد الاستخدام دلوقتي. استنى دقيقة وجرّب تاني.';
    if (status === 404) return 'الموديل ده مش متاح لمفتاحك. غيّر الموديل من عدّاد الاستهلاك.';
    if (m) return 'جوجل رفضت الطلب: ' + m.slice(0, 140);
    return 'حصلت مشكلة في الطلب (HTTP ' + status + ').';
  }

  function parseJSON(txt) {
    var t = String(txt || '').trim();
    t = t.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) t = t.slice(a, b + 1);
    try { return JSON.parse(t); } catch (e) { return null; }
  }

  /* ---------- الواجهة ---------- */
  function mount(root) {
    if (!root) return false;
    var pick = ['eg', 'ar'];

    root.innerHTML =
      '<div class="dl">' +
        '<section class="dl-map-sec">' +
          '<div class="dl-sec-head">' +
            '<h2>خريطة اللهجات</h2>' +
            '<p>دوس على الدولة اللي هتحوّل منها، وبعدين على الدولة اللي هتحوّل ليها. الفصحى موجودة في آخر الخريطة.</p>' +
          '</div>' +
          '<div class="dl-map" id="dlMap"></div>' +
          '<div class="dl-legend">' +
            '<span class="lg on">متاح للتحويل</span>' +
            '<span class="lg off">قريبًا</span>' +
          '</div>' +
        '</section>' +

        '<section class="dl-panel">' +
          '<div class="dl-pair">' +
            '<div class="dl-pick"><span>من</span><b id="dlFrom">—</b></div>' +
            '<button type="button" class="dl-swap" id="dlSwap" title="بدّل الاتجاه" aria-label="بدّل الاتجاه">' +
              '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4"/></svg>' +
            '</button>' +
            '<div class="dl-pick"><span>إلى</span><b id="dlTo">—</b></div>' +
          '</div>' +

          '<div class="dl-key" id="dlKey" hidden>' +
            '<p>التحويل بيستخدم مفتاح Gemini بتاعك انت، ومفيش مفتاح محفوظ على الجهاز ده. المفتاح بيتحفظ في المتصفح بس.</p>' +
            '<div class="dl-key-row">' +
              '<input type="password" id="dlKeyIn" placeholder="مفتاح Gemini (بيبدأ بـ AIza)" autocomplete="off" aria-label="مفتاح Gemini">' +
              '<button type="button" class="dl-btn" id="dlKeySave">احفظ المفتاح</button>' +
            '</div>' +
            '<p class="dl-mini">المفتاح مجاني من Google AI Studio، ونفس المفتاح بيشغّل مساعد الموقع وعدّاد الاستهلاك.</p>' +
          '</div>' +

          '<label class="dl-lbl" for="dlIn">الجملة</label>' +
          '<textarea id="dlIn" class="dl-in" rows="3" dir="auto" placeholder="اكتب جملة بلهجتك… مثال: أنا رايح البيت دلوقتي، هكلمك بعدين."></textarea>' +
          '<div class="dl-ex" id="dlEx"></div>' +

          '<div class="dl-acts">' +
            '<button type="button" class="dl-btn primary" id="dlGo">حوّل</button>' +
            '<button type="button" class="dl-btn ghost" id="dlClear">مسح</button>' +
            '<span class="dl-msg" id="dlMsg"></span>' +
          '</div>' +

          '<div class="dl-res" id="dlRes" hidden>' +
            '<div class="dl-res-head">' +
              '<span>النتيجة</span>' +
              '<button type="button" class="dl-copy" id="dlCopy">نسخ</button>' +
            '</div>' +
            '<div class="dl-out" id="dlOut" dir="auto"></div>' +
            '<div class="dl-changes" id="dlChanges"></div>' +
            '<p class="dl-note" id="dlNote"></p>' +
          '</div>' +

          '<p class="dl-fine">التحويل تقريبي: اللهجة مش ترجمة حرفية، وكلمة واحدة ممكن يكون ليها أكتر من مقابل. راجع النتيجة قبل ما تستخدمها في كلام رسمي. الجملة بتروح لجوجل بمفتاحك، ومش بتتخزن على سيرفراتنا.</p>' +
          '<p class="dl-fine"><a href="../index.html#/quickrefs">جداول المقارنة (كلمة واحدة في كل لهجة) ←</a></p>' +
        '</section>' +
      '</div>';

    var $ = function (s) { return root.querySelector(s); };
    var mapEl = $('#dlMap'), fromEl = $('#dlFrom'), toEl = $('#dlTo');
    var msgEl = $('#dlMsg'), resEl = $('#dlRes'), outEl = $('#dlOut');
    var chgEl = $('#dlChanges'), noteEl = $('#dlNote'), keyBox = $('#dlKey');
    var inEl = $('#dlIn'), goBtn = $('#dlGo');

    /* الخريطة */
    var cards = [];
    COUNTRIES.forEach(function (co) {
      var d = byId(co.d) || { name: '', ready: false };
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dl-card' + (d.ready ? '' : ' soon');
      b.setAttribute('data-dialect', co.d);
      b.innerHTML =
        '<img class="dl-flag" src="' + co.f + '" alt="" loading="lazy" width="44" height="30">' +
        '<span class="dl-cn">' + esc(co.c) + '</span>' +
        '<span class="dl-dn">' + esc(d.name) + '</span>' +
        '<span class="dl-badge" hidden></span>';
      mapEl.appendChild(b);
      cards.push(b);
    });
    /* الفصحى */
    var arCard = document.createElement('button');
    arCard.type = 'button';
    arCard.className = 'dl-card std';
    arCard.setAttribute('data-dialect', 'ar');
    arCard.innerHTML =
      '<span class="dl-std">ع</span>' +
      '<span class="dl-cn">الفصحى</span>' +
      '<span class="dl-dn">العربية المعيارية</span>' +
      '<span class="dl-badge" hidden></span>';
    mapEl.appendChild(arCard);
    cards.push(arCard);

    function paint() {
      cards.forEach(function (b) {
        var id = b.getAttribute('data-dialect');
        var badge = b.querySelector('.dl-badge');
        var i = pick.indexOf(id);
        b.classList.toggle('sel-from', i === 0);
        b.classList.toggle('sel-to', i === 1);
        if (i === 0) { badge.hidden = false; badge.textContent = 'من'; }
        else if (i === 1) { badge.hidden = false; badge.textContent = 'إلى'; }
        else { badge.hidden = true; badge.textContent = ''; }
      });
      fromEl.textContent = nameOf(pick[0]) || '—';
      toEl.textContent = nameOf(pick[1]) || '—';
      var ready = pick[0] && pick[1] && pick[0] !== pick[1];
      goBtn.disabled = !ready;
      goBtn.title = ready ? '' : 'اختار لهجتين مختلفتين الأول';
    }

    function toast(t, ok) {
      msgEl.textContent = t || '';
      msgEl.className = 'dl-msg' + (t ? (ok ? ' ok' : ' bad') : '');
    }

    mapEl.addEventListener('click', function (ev) {
      var b = ev.target.closest('.dl-card');
      if (!b) return;
      var id = b.getAttribute('data-dialect');
      var d = byId(id);
      if (!d || !d.ready) {
        toast('اللهجة ' + (d ? d.name : '') + ' لسه مش متاحة للتحويل — جاية في النسخة اللي بعدها. الجداول المرجعية فيها كلمات منها.', false);
        return;
      }
      /* كل ضغطة على دولة بتحدد «إلى»؛ والضغط على «إلى» نفسها بيبدّل الاتجاه،
         والضغط على «من» الحالية مبيعملش حاجة.
         قبل كده أول ضغطة على نفس «من» الافتراضية كانت بتشيلها، فاللي يدوس
         «مصر» وبعدها «السعودية» كان بيطلعله فصحى → خليجي بدل مصري → خليجي. */
      var i = pick.indexOf(id);
      if (i === 0) { toast(''); return; }
      if (i === 1) { var t = pick[0]; pick[0] = pick[1]; pick[1] = t; }
      else if (!pick[0]) { pick[0] = id; }
      else { pick[1] = id; }
      toast('');
      paint();
    });

    $('#dlSwap').addEventListener('click', function () {
      if (!pick[0] || !pick[1]) { toast('اختار لهجتين الأول.', false); return; }
      var t = pick[0]; pick[0] = pick[1]; pick[1] = t;
      paint();
    });

    /* الأمثلة */
    EXAMPLES.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dl-exb';
      b.textContent = t;
      b.addEventListener('click', function () { inEl.value = t; inEl.focus(); });
      $('#dlEx').appendChild(b);
    });

    /* المفتاح */
    function paintKey() {
      var k = settings().key || '';
      keyBox.hidden = !!k;
    }
    $('#dlKeySave').addEventListener('click', function () {
      var v = ($('#dlKeyIn').value || '').trim();
      if (v.length < 20) { toast('المفتاح قصير زيادة — مفتاح Gemini بيبدأ بـ AIza وطوله أطول من كده.', false); return; }
      var c = settings(); c.key = v; if (!c.model) c.model = DEF_MODEL; saveSettings(c);
      $('#dlKeyIn').value = '';
      paintKey();
      toast('المفتاح اتحفظ في المتصفح.', true);
    });

    $('#dlClear').addEventListener('click', function () {
      inEl.value = ''; resEl.hidden = true; toast('');
      inEl.focus();
    });

    $('#dlCopy').addEventListener('click', function () {
      var t = outEl.textContent || '';
      if (!t) return;
      var done = function () { toast('اتنسخت.', true); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { toast('مش قادر أنسخ — حدد النص وانسخه بإيدك.', false); });
      else toast('مش قادر أنسخ — حدد النص وانسخه بإيدك.', false);
    });

    /* التحويل */
    var busy = false;
    function render(data) {
      resEl.hidden = false;
      outEl.textContent = data.converted || '—';
      chgEl.innerHTML = '';
      var list = Array.isArray(data.changes) ? data.changes.slice(0, 14) : [];
      if (list.length) {
        var rows = list.map(function (c) {
          var f = esc(c.from || c.word || ''), t = esc(c.to || '');
          var n = c.note ? ' <i>' + esc(c.note) + '</i>' : '';
          return '<li><b>' + f + '</b> <span>←</span> <b>' + t + '</b>' + n + '</li>';
        }).join('');
        chgEl.innerHTML = '<div class="dl-chg-head">الكلمات اللي اتغيرت</div><ul>' + rows + '</ul>';
      }
      var note = data.note ? String(data.note) : '';
      noteEl.textContent = note || 'التحويل تقريبي — راجع النتيجة قبل الاستخدام.';
    }

    function run() {
      if (busy) return;
      var text = (inEl.value || '').trim();
      if (!text) { toast('اكتب جملة الأول.', false); inEl.focus(); return; }
      if (!pick[0] || !pick[1] || pick[0] === pick[1]) { toast('اختار لهجتين مختلفتين.', false); return; }
      var cfg = settings();
      var key = cfg.key || '';
      if (!key) { keyBox.hidden = false; toast('محتاج مفتاح Gemini الأول.', false); return; }

      busy = true; goBtn.disabled = true; goBtn.textContent = 'بيحوّل…'; toast('');
      var model = (cfg.model || DEF_MODEL).trim();
      var body = {
        systemInstruction: { parts: [{ text: SYS }] },
        contents: [{ role: 'user', parts: [{ text: 'اللهجة المصدر: ' + nameOf(pick[0]) + '\nاللهجة الهدف: ' + nameOf(pick[1]) + '\nالجملة: ' + text }] }],
        generationConfig: { temperature: 0.35, maxOutputTokens: 900, responseMimeType: 'application/json' }
      };

      fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (r) {
        return r.json().catch(function () { return null; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; });
      }).then(function (o) {
        if (!o.ok) throw new Error(friendly(o.status, o.j));
        var cand = o.j && o.j.candidates && o.j.candidates[0];
        var txt = (cand && cand.content && cand.content.parts) ? cand.content.parts.map(function (p) { return p.text || ''; }).join('') : '';
        var data = parseJSON(txt);
        if (!data || !data.converted) {
          if (txt.trim()) data = { converted: txt.trim(), changes: [], note: '' };
          else throw new Error('مفيش نتيجة. جرّب جملة أقصر أو تانية.');
        }
        render(data);
        toast('تم التحويل.', true);
      }).catch(function (e) {
        toast((e && e.message) ? e.message : 'مش قادر أحوّل دلوقتي — جرّب تاني.', false);
      }).then(function () {
        busy = false; goBtn.textContent = 'حوّل'; paint();
      });
    }

    goBtn.addEventListener('click', run);
    inEl.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); }
    });

    paintKey();
    paint();
    return true;
  }

  window.VH_DIALECTS = { mount: mount, dialects: DIALECTS, countries: COUNTRIES };
})();
