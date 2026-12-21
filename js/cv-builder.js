/* ============================================================
   VoltHub · مولّد الـ CV من التقدم الحقيقي
   ------------------------------------------------------------
   بيقرا من localStorage نفس المفاتيح اللي الموقع بيكتبها:
     volthub.roadmaps.progress.v1   (المجال ← الخطوات اللي خلصت)
     volthub.roadmaps.dates.v1      (تواريخ أول مذاكرة / آخر إنجاز)
     volthub.roadmaps.exams.v1      (نتائج امتحانات المراحل والمجالات)
     volthub.roadmaps.favorites.v1 · volthub.roadmaps.notes.v1
   وبيقرا أسماء المسارات والمراحل من assets/roadmaps.json (نفس ملف الـ API).
   مفيش أي طلب شبكة غير الملف العام ده، ومفيش أي حاجة بتتبعت بره الجهاز.

   الشكل: عمود واحد · من غير جداول ولا أيقونات في النص · من غير رقم تليفون ·
   الإيميل في الهيدر · عناوين أقسام عادية، عشان يعدّي من الـ ATS.
   ============================================================ */
(function () {
  'use strict';

  var K_PROGRESS = 'volthub.roadmaps.progress.v1';
  var K_DATES = 'volthub.roadmaps.dates.v1';
  var K_EXAMS = 'volthub.roadmaps.exams.v1';
  var K_FAV = 'volthub.roadmaps.favorites.v1';
  var K_NOTES = 'volthub.roadmaps.notes.v1';
  var K_FOLLOWS = 'volthub.roadmaps.follows.v1';     /* لو المفتاح اتعمل بعدين */
  var K_ARCHIVED = 'volthub.roadmaps.archived.v1';   /* نفس الحكاية */
  var K_FORM = 'volthub.cv.form.v1';

  var META_URL = '../assets/roadmaps.json';
  var STAGE_PASS = 4;    /* نفس عتبة data/exams.js */
  var FIELD_PASS = 11;
  var MAX_FIELDS = 10;   /* أقصى عدد مجالات بتتكتب بالتفصيل */

  /* ---------- قراءة التخزين بنفس شكل app.js ---------- */
  function readKey(key, fallback) {
    var raw = null;
    try { raw = localStorage.getItem(key); } catch (e) { return fallback; }
    if (!raw) return fallback;
    var parsed = null;
    try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
    if (parsed == null) {
      try {
        var bak = localStorage.getItem(key + '.bak');
        if (bak) parsed = JSON.parse(bak);
      } catch (e2) { parsed = null; }
    }
    if (parsed == null) return fallback;
    var data = parsed;
    if (parsed && typeof parsed === 'object' && parsed.__volthub === 2) data = parsed.data;
    if (data == null) return fallback;
    if (fallback !== null && typeof data !== typeof fallback) return fallback;
    return data;
  }

  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }

  /* ---------- الفورم ---------- */
  var FORM_FIELDS = ['name', 'email', 'github', 'site', 'location', 'title', 'edu', 'extra'];

  function loadForm() {
    var raw = readKey(K_FORM, {});
    var out = {};
    FORM_FIELDS.forEach(function (k) { out[k] = raw && typeof raw[k] === 'string' ? raw[k] : ''; });
    return out;
  }
  function saveForm(form) {
    try { localStorage.setItem(K_FORM, JSON.stringify(form)); } catch (e) { /* المساحة اتملّت */ }
  }

  /* ---------- تحميل بيانات المسارات ---------- */
  function loadMeta() {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    return fetch(META_URL, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) { return j && Array.isArray(j.fields) ? j : null; })
      .catch(function () { return null; });
  }

  /* لو الملف مش متاح: نبني أقل حاجة ممكنة من مفاتيح التقدم نفسها */
  function metaFromProgress(progress) {
    var fields = Object.keys(obj(progress)).map(function (id) {
      return { id: id, name: id, en: id, phases: [], counts: { steps: 0 } };
    });
    return fields.length ? { fields: fields, counts: {} } : null;
  }

  /* ---------- التحليل ---------- */
  function analyze(meta, progress, dates, exams) {
    var byId = {};
    (meta && meta.fields ? meta.fields : []).forEach(function (f) { if (f && f.id) byId[f.id] = f; });

    var examData = obj(exams);
    var dateData = obj(dates);
    var rows = [];
    var startedAt = null;

    Object.keys(obj(progress)).forEach(function (fid) {
      var marks = obj(progress[fid]);
      var doneIds = Object.keys(marks).filter(function (k) { return marks[k]; });
      if (!doneIds.length) return;

      var f = byId[fid] || null;
      var known = {};
      var phaseRows = [];
      var totalSteps = 0;

      if (f && Array.isArray(f.phases) && f.phases.length) {
        f.phases.forEach(function (ph) {
          var steps = Array.isArray(ph.steps) ? ph.steps : [];
          var done = steps.filter(function (s) { return marks[s.id]; }).length;
          totalSteps += steps.length;
          phaseRows.push({ index: ph.index, title: ph.title || '', total: steps.length, done: done });
        });
        f.phases.forEach(function (ph) {
          (ph.steps || []).forEach(function (s) { known[s.id] = 1; });
        });
      }

      /* الخطوات المعروفة بس بتتحسب في المقارنة مع الإجمالي؛ الباقي (ids قديمة بعد إعادة الترقيم) بيتجاهل */
      var doneKnown = f && totalSteps ? doneIds.filter(function (id) { return known[id]; }).length : doneIds.length;
      var done = Math.min(doneKnown, totalSteps || doneKnown);

      var stagesDone = phaseRows.filter(function (p) { return p.total > 0 && p.done === p.total; }).length;

      var ex = obj(examData[fid]);
      var stagesPassed = [];
      var stages = obj(ex.stages);
      Object.keys(stages).forEach(function (k) {
        var r = obj(stages[k]);
        var best = Number(r.best || 0);
        if (best >= STAGE_PASS) {
          var idx = Number(String(k).replace(/^s/, ''));
          stagesPassed.push({ index: isNaN(idx) ? null : idx, best: best, total: Number(r.total || 5), at: r.at || '' });
        }
      });
      var fieldExam = null;
      if (ex.field && Number(ex.field.best || 0) >= FIELD_PASS) {
        fieldExam = { best: Number(ex.field.best), total: Number(ex.field.total || 15), at: ex.field.at || '' };
      }

      var fd = obj(dateData.fields && dateData.fields[fid]);
      var start = fd.started_at || null;
      if (!start) {
        var st = obj(dateData.steps && dateData.steps[fid]);
        var stamps = Object.keys(st).map(function (k) { return st[k]; }).filter(Boolean).sort();
        if (stamps.length) start = stamps[0];
      }
      if (start && (!startedAt || start < startedAt)) startedAt = start;

      rows.push({
        id: fid,
        name: f ? (f.en || f.name || fid) : fid,
        nameAr: f ? (f.name || fid) : fid,
        category: f ? (f.category_en || f.category_name || '') : '',
        url: f ? (f.url || '') : '',
        totalSteps: totalSteps,
        doneSteps: done,
        phases: phaseRows.length,
        stagesDone: stagesDone,
        startedAt: start,
        finished: totalSteps > 0 && done >= totalSteps,
        stagesPassed: stagesPassed,
        fieldExam: fieldExam
      });
    });

    rows.sort(function (a, b) {
      if (b.doneSteps !== a.doneSteps) return b.doneSteps - a.doneSteps;
      return a.name.localeCompare(b.name);
    });

    var totals = {
      fields: rows.length,
      steps: rows.reduce(function (n, r) { return n + r.doneSteps; }, 0),
      stages: rows.reduce(function (n, r) { return n + r.stagesDone; }, 0),
      stageExams: rows.reduce(function (n, r) { return n + r.stagesPassed.length; }, 0),
      fieldExams: rows.filter(function (r) { return r.fieldExam; }).length,
      finishedFields: rows.filter(function (r) { return r.finished; }).length
    };
    totals.exams = totals.stageExams + totals.fieldExams;
    totals.favorites = Array.isArray(readKey(K_FAV, [])) ? readKey(K_FAV, []).length : 0;
    totals.notes = Object.keys(obj(readKey(K_NOTES, {}))).length;
    totals.follows = (Array.isArray(readKey(K_FOLLOWS, null)) ? readKey(K_FOLLOWS, []).length : 0);
    totals.archived = (Array.isArray(readKey(K_ARCHIVED, null)) ? readKey(K_ARCHIVED, []).length : 0);

    return { rows: rows, totals: totals, startedAt: startedAt };
  }

  /* ---------- مساعدات نصية ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function monthYear(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }
  function cleanUrl(u) {
    return String(u || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }
  function listNames(rows, max) {
    var names = rows.map(function (r) { return r.name; }).slice(0, max);
    if (names.length <= 1) return names.join('');
    return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
  }

  /* ---------- بناء المحتوى (مصدر واحد للـ HTML والـ TXT) ---------- */
  function buildDoc(analysis, form) {
    var t = analysis.totals;
    var rows = analysis.rows;
    var name = (form.name || '').trim() || 'Your Name';
    var headline = (form.title || '').trim() || 'Student & Aspiring Developer';

    var contact = [];
    if ((form.email || '').trim()) contact.push(form.email.trim());
    if ((form.github || '').trim()) contact.push(cleanUrl(form.github));
    if ((form.site || '').trim()) contact.push(cleanUrl(form.site));
    if ((form.location || '').trim()) contact.push(form.location.trim());

    var focus = listNames(rows.slice(0, 3), 3);
    var summaryParts = [];
    summaryParts.push('Self-taught learner working through structured, self-paced roadmaps on VoltHub');
    var numbers = [];
    numbers.push(t.steps + (t.steps === 1 ? ' step' : ' steps') + ' completed across ' + t.fields + (t.fields === 1 ? ' field' : ' fields'));
    if (t.stages) numbers.push(t.stages + (t.stages === 1 ? ' stage' : ' stages') + ' finished');
    if (t.exams) numbers.push(t.exams + (t.exams === 1 ? ' assessment' : ' assessments') + ' passed');
    var summary = summaryParts[0] + ': ' + numbers.join(', ') + '.';
    if (focus) summary += ' Current focus: ' + focus + '.';

    var sections = [];

    /* 1) الدراسة الذاتية */
    var shown = rows.slice(0, MAX_FIELDS);
    var studyLines = shown.map(function (r) {
      var bits = [];
      if (r.totalSteps) {
        bits.push(r.doneSteps + ' of ' + r.totalSteps + ' steps completed');
        if (r.phases) bits.push(r.stagesDone + ' of ' + r.phases + ' stages finished');
      } else {
        bits.push(r.doneSteps + (r.doneSteps === 1 ? ' step completed' : ' steps completed'));
      }
      if (r.stagesPassed.length) bits.push(r.stagesPassed.length + (r.stagesPassed.length === 1 ? ' stage assessment passed' : ' stage assessments passed'));
      var line = r.name + ': ' + bits.join('; ') + '.';
      if (r.finished) line += ' Field completed.';
      return line;
    });
    if (rows.length > shown.length) {
      studyLines.push('Plus ' + (rows.length - shown.length) + ' more ' + (rows.length - shown.length === 1 ? 'field' : 'fields') + ' in progress.');
    }
    var range = analysis.startedAt ? monthYear(analysis.startedAt) + ' – present' : '';
    sections.push({
      title: 'Independent Study',
      sub: 'VoltHub: structured learning roadmaps' + (range ? ' (' + range + ')' : ''),
      lines: studyLines
    });

    /* 2) التقييمات والشهادات */
    var examLines = [];
    rows.forEach(function (r) {
      r.stagesPassed.slice().sort(function (a, b) { return (a.index || 0) - (b.index || 0); }).forEach(function (p) {
        examLines.push('Stage assessment: ' + r.name + (p.index != null ? ', stage ' + (p.index + 1) : '') + ', ' + p.best + '/' + p.total + ' (passed)');
      });
      if (r.fieldExam) {
        examLines.push('Field assessment: ' + r.name + ', ' + r.fieldExam.best + '/' + r.fieldExam.total + ' (passed; certificate eligible)');
      }
    });
    if (examLines.length) sections.push({ title: 'Assessments', lines: examLines });

    /* 3) المهارات: أسماء المجالات اللي فيها مرحلة كاملة أو نص المسار */
    var skillRows = rows.filter(function (r) {
      if (r.stagesDone > 0) return true;
      return r.totalSteps > 0 && r.doneSteps / r.totalSteps >= 0.25;
    });
    var skills = skillRows.map(function (r) { return r.name; }).slice(0, 14);
    var extra = String(form.extra || '').split(/[,،]/).map(function (s) { return s.trim(); }).filter(Boolean);
    extra.forEach(function (s) { if (skills.indexOf(s) === -1) skills.push(s); });
    if (skills.length) sections.push({ title: 'Skills', lines: [skills.join(', ')] });

    /* 4) التعليم */
    if ((form.edu || '').trim()) sections.push({ title: 'Education', lines: [form.edu.trim()] });

    return { name: name, headline: headline, contact: contact, summary: summary, sections: sections };
  }

  /* ---------- HTML ---------- */
  function renderHTML(doc) {
    var h = '';
    h += '<h1>' + esc(doc.name) + '</h1>';
    if (doc.contact.length) {
      h += '<p class="cv-contact">' + doc.contact.map(esc).join('<span class="sep">|</span>') + '</p>';
    }
    h += '<p class="cv-headline">' + esc(doc.headline) + '</p>';
    h += '<section><h2>Summary</h2><p>' + esc(doc.summary) + '</p></section>';
    doc.sections.forEach(function (s) {
      h += '<section><h2>' + esc(s.title) + '</h2>';
      if (s.sub) h += '<p class="cv-sub">' + esc(s.sub) + '</p>';
      if (s.lines.length === 1 && s.title === 'Skills') {
        h += '<p>' + esc(s.lines[0]) + '</p>';
      } else if (s.title === 'Education') {
        h += '<p>' + esc(s.lines[0]) + '</p>';
      } else {
        h += '<ul>' + s.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
      }
      h += '</section>';
    });
    return h;
  }

  /* ---------- TXT ---------- */
  function renderText(doc) {
    var L = [];
    L.push(doc.name);
    if (doc.contact.length) L.push(doc.contact.join(' | '));
    L.push(doc.headline);
    L.push('');
    L.push('SUMMARY');
    L.push(doc.summary);
    doc.sections.forEach(function (s) {
      L.push('');
      L.push(s.title.toUpperCase());
      if (s.sub) L.push(s.sub);
      if (s.title === 'Skills' || s.title === 'Education') {
        L.push(s.lines[0]);
      } else {
        s.lines.forEach(function (l) { L.push('- ' + l); });
      }
    });
    L.push('');
    return L.join('\n');
  }

  /* ---------- الواجهة ---------- */
  var el = {
    empty: document.getElementById('cvEmpty'),
    grid: document.getElementById('cvGrid'),
    sheet: document.getElementById('cvSheet'),
    stats: document.getElementById('cvStats'),
    tag: document.getElementById('cvSourceTag'),
    print: document.getElementById('cvPrint'),
    print2: document.getElementById('cvPrint2'),
    txt: document.getElementById('cvTxt'),
    reset: document.getElementById('cvReset')
  };
  var inputs = {};
  FORM_FIELDS.forEach(function (k) {
    var id = 'cv' + k.charAt(0).toUpperCase() + k.slice(1);
    inputs[k] = document.getElementById(id);
  });

  var state = { meta: null, analysis: null, form: loadForm(), doc: null };

  function paint() {
    if (!el.sheet) return;
    var a = state.analysis;
    if (!a || !a.rows.length) {
      if (el.empty) el.empty.classList.add('on');
      if (el.grid) el.grid.hidden = true;
      return;
    }
    if (el.empty) el.empty.classList.remove('on');
    if (el.grid) el.grid.hidden = false;

    var doc = buildDoc(a, state.form);
    state.doc = doc;
    el.sheet.innerHTML = renderHTML(doc);

    if (el.stats) {
      var t = a.totals;
      el.stats.innerHTML = [
        ['steps', t.steps, 'خطوة خلصت'],
        ['stages', t.stages, 'مرحلة كاملة'],
        ['exams', t.exams, 'امتحان ناجح'],
        ['fields', t.fields, 'مجال بدأته']
      ].map(function (x) {
        return '<div class="stat"><b>' + x[1] + '</b><span>' + x[2] + '</span></div>';
      }).join('');
    }
    if (el.tag) {
      el.tag.textContent = state.meta
        ? 'من تقدمك على الجهاز'
        : 'أسماء المسارات مش متاحة: الملف العام مش محمّل';
    }
  }

  function bind() {
    FORM_FIELDS.forEach(function (k) {
      var input = inputs[k];
      if (!input) return;
      input.value = state.form[k] || '';
      input.addEventListener('input', function () {
        state.form[k] = input.value;
        saveForm(state.form);
        paint();
      });
    });

    function doPrint() { window.print(); }
    if (el.print) el.print.addEventListener('click', doPrint);
    if (el.print2) el.print2.addEventListener('click', doPrint);

    if (el.txt) el.txt.addEventListener('click', function () {
      if (!state.doc) return;
      var text = renderText(state.doc);
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      var base = (state.form.name || 'CV').trim().replace(/[^\w\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '') || 'CV';
      a.href = url;
      a.download = 'CV-' + base + '.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    });

    if (el.reset) el.reset.addEventListener('click', function () {
      if (!window.confirm('تمسح الاسم والإيميل واللينكات اللي كتبتها؟ التقدم نفسه مش هيتأثر.')) return;
      state.form = {};
      FORM_FIELDS.forEach(function (k) { state.form[k] = ''; if (inputs[k]) inputs[k].value = ''; });
      try { localStorage.removeItem(K_FORM); } catch (e) {}
      paint();
    });
  }

  function start() {
    var progress = readKey(K_PROGRESS, {});
    var dates = readKey(K_DATES, {});
    var exams = readKey(K_EXAMS, {});
    bind();
    loadMeta().then(function (meta) {
      state.meta = meta;
      state.analysis = analyze(meta || metaFromProgress(progress), progress, dates, exams);
      paint();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
