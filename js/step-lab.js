/* ============================================================
   VoltHub — js/step-lab.js
   تمرين تفاعلي جوه خطوة: الطالب بيصلّح ملف (ماركداون · YAML · JSON ·
   XML · TOML · LaTeX · SVG · AsciiDoc) وبيشوف الناتج بيتغيّر قدامه،
   والتمارين بتتصحح على الناتج نفسه مش على الصورة.

   بيتحمّل قبل app.js، وapp.js بيعرض s.lab (أو s.labs) من هنا:
     window.VHStepLab.render(lab)
   الشكل واحد ومكتوب هنا بس، مفيش كلاس جديد بيتضاف للستايل العام.
   ============================================================ */
(function () {
  'use strict';
  if (window.VHStepLab) return;

  var SOLVED_KEY = 'volthub.labs.solved.v1';
  var DRAFT_KEY = 'volthub.labs.draft.v1';

  /* ---------- تخزين صغير (لو التخزين مقفول، الشغل بيكمّل عادي) ---------- */
  function loadMap(key) {
    try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveMap(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  /* ---------- أدوات نص ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) {
    var s = String(u || '').trim();
    if (!s) return '';
    if (/^(https?:|mailto:|tel:|#|\/|\.\/)/i.test(s)) return s;
    return '';
  }

  /* ============================================================
     ١) ماركداون — رندر مبسّط بيغطي اللي في المحطة
     ============================================================ */
  function mdInline(t) {
    var codes = [];
    t = String(t).replace(/`([^`]+)`/g, function (_, c) {
      codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000';
    });
    t = esc(t);
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, function (_, alt, url, title) {
      var u = safeUrl(url);
      if (!u) return alt;
      return '<img src="' + esc(u) + '" alt="' + esc(alt) + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>';
    });
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, function (_, txt, url, title) {
      var u = safeUrl(url);
      if (!u) return txt;
      return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + txt + '</a>';
    });
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    t = t.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    t = t.replace(/(^|[\s(«"'])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    t = t.replace(/(^|[\s(«"'])_([^_\n]+)_/g, '$1<em>$2</em>');
    t = t.replace(/\u0000(\d+)\u0000/g, function (_, i) {
      return '<code>' + esc(codes[+i]) + '</code>';
    });
    return t;
  }

  function isTableSep(l) {
    return l != null && l.indexOf('|') !== -1 && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
  }
  function splitRow(l) {
    return String(l).trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); });
  }

  function mdList(lines, start) {
    var m0 = lines[start].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    var ordered = /\d/.test(m0[2]);
    var base = m0[1].length;
    var items = [], i = start;
    while (i < lines.length) {
      var m = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
      if (!m || m[1].length !== base || /\d/.test(m[2]) !== ordered) break;
      var content = m[3], sub = [];
      i++;
      while (i < lines.length) {
        var nm = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
        var indented = /^\s+\S/.test(lines[i]);
        if (nm && nm[1].length > base) { sub.push(lines[i]); i++; continue; }
        if (!nm && indented && sub.length) { sub.push(lines[i]); i++; continue; }
        if (!nm && lines[i].trim() && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
          content += ' ' + lines[i].trim(); i++; continue;
        }
        break;
      }
      items.push({ content: content, sub: sub });
    }
    var html = '<' + (ordered ? 'ol' : 'ul') + '>' + items.map(function (it) {
      var task = it.content.match(/^\[([ xX])\]\s+(.*)$/);
      var body = task
        ? '<input type="checkbox" disabled' + (task[1].toLowerCase() === 'x' ? ' checked' : '') + '> ' + mdInline(task[2])
        : mdInline(it.content);
      var nested = it.sub.length ? mdList(it.sub, 0).html : '';
      return '<li' + (task ? ' class="task"' : '') + '>' + body + nested + '</li>';
    }).join('') + '</' + (ordered ? 'ol' : 'ul') + '>';
    return { html: html, next: i };
  }

  function mdToHtml(src) {
    var lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
    var out = [], i = 0;
    while (i < lines.length) {
      var line = lines[i], m;
      if (!line.trim()) { i++; continue; }
      /* بلوك كود */
      if ((m = line.match(/^\s*(```|~~~)\s*([A-Za-z0-9_+#.-]*)\s*$/))) {
        var fence = m[1], lang = m[2] || '', buf = [];
        i++;
        while (i < lines.length && !new RegExp('^\\s*' + fence + '\\s*$').test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        out.push('<pre class="mdl-code"><code' + (lang ? ' class="language-' + esc(lang) + '"' : '') + '>' + esc(buf.join('\n')) + '</code></pre>');
        continue;
      }
      /* عنوان */
      if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
        var lv = m[1].length;
        out.push('<h' + lv + '>' + mdInline(m[2].replace(/\s+#+\s*$/, '')) + '</h' + lv + '>');
        i++; continue;
      }
      /* خط فاصل */
      if (/^\s{0,3}([-*_])\s*(?:\1\s*){2,}$/.test(line)) { out.push('<hr>'); i++; continue; }
      /* اقتباس */
      if (/^\s{0,3}>\s?/.test(line)) {
        var qb = [];
        while (i < lines.length && /^\s{0,3}>\s?/.test(lines[i])) { qb.push(lines[i].replace(/^\s{0,3}>\s?/, '')); i++; }
        out.push('<blockquote>' + mdToHtml(qb.join('\n')) + '</blockquote>');
        continue;
      }
      /* جدول */
      if (line.indexOf('|') !== -1 && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        var head = splitRow(line), sep = splitRow(lines[i + 1]);
        i += 2;
        var rows = [];
        while (i < lines.length && lines[i].trim() && lines[i].indexOf('|') !== -1) { rows.push(splitRow(lines[i])); i++; }
        var align = sep.map(function (c) {
          var a = /^:/.test(c), b = /:$/.test(c);
          return a && b ? 'center' : b ? 'left' : a ? 'right' : '';
        });
        var th = '<tr>' + head.map(function (c, k) { return '<th' + (align[k] ? ' style="text-align:' + align[k] + '"' : '') + '>' + mdInline(c) + '</th>'; }).join('') + '</tr>';
        var tb = rows.map(function (r) {
          var cells = [];
          for (var k = 0; k < head.length; k++) cells.push('<td' + (align[k] ? ' style="text-align:' + align[k] + '"' : '') + '>' + mdInline(r[k] || '') + '</td>');
          return '<tr>' + cells.join('') + '</tr>';
        }).join('');
        out.push('<table class="mdl-tbl"><thead>' + th + '</thead><tbody>' + tb + '</tbody></table>');
        continue;
      }
      /* قوايم */
      if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) {
        var r = mdList(lines, i);
        out.push(r.html); i = r.next; continue;
      }
      /* فقرة */
      var para = [];
      while (i < lines.length && lines[i].trim()
        && !/^\s*(```|~~~)/.test(lines[i])
        && !/^(#{1,6})\s+/.test(lines[i])
        && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])
        && !/^\s{0,3}>\s?/.test(lines[i])
        && !(lines[i].indexOf('|') !== -1 && i + 1 < lines.length && isTableSep(lines[i + 1]))) {
        para.push(lines[i]); i++;
      }
      out.push('<p>' + mdInline(para.join('\n')).replace(/\n/g, '<br>') + '</p>');
    }
    return out.join('\n');
  }

  /* ============================================================
     ٢) YAML — محلّل صغير (مسافات، قوايم، تداخل)
     ============================================================ */
  function yScalar(v) {
    var s = String(v).trim();
    if (s === '') return null;
    if (s === 'true' || s === 'yes') return true;
    if (s === 'false' || s === 'no') return false;
    if (s === 'null' || s === '~') return null;
    if (/^[\[{]/.test(s)) {
      if (/^\[.*\]$/.test(s)) {
        var inner = s.slice(1, -1).trim();
        if (!inner) return [];
        return inner.split(',').map(function (x) { return yScalar(x); });
      }
      throw new Error('inline object «' + s + '» مش مدعوم في التمرين ده');
    }
    if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return s.slice(1, -1);
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    return s;
  }

  function parseYaml(src) {
    var lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
    var items = [], i;
    for (i = 0; i < lines.length; i++) {
      var raw = lines[i];
      if (!raw.trim()) continue;
      if (/^\s*#/.test(raw)) continue;
      if (raw.indexOf('\t') !== -1) throw new Error('سطر ' + (i + 1) + ': فيه تاب (Tab). YAML بيمنع التابات — استخدم مسافتين.');
      var indent = raw.match(/^ */)[0].length;
      var s = raw.trim();
      if (/^-(\s|$)/.test(s)) {
        items.push({ indent: indent, kind: 'seq', value: s.replace(/^-\s?/, '') });
      } else {
        var m = s.match(/^([^:]+):(.*)$/);
        if (!m) throw new Error('سطر ' + (i + 1) + ': مش فاهم «' + s + '». الشكل لازم يكون key: value');
        items.push({ indent: indent, kind: 'map', key: m[1].trim(), value: m[2].trim(), line: i + 1 });
      }
    }
    if (!items.length) return {};
    var pos = 0;
    function childIndent(idx, parent) {
      if (idx < items.length && items[idx].indent > parent) return items[idx].indent;
      return parent + 2;
    }
    function build(parentIndent) {
      var isSeq = items[pos].kind === 'seq';
      var node = isSeq ? [] : {};
      while (pos < items.length && items[pos].indent === parentIndent) {
        var it = items[pos];
        if (isSeq && it.kind !== 'seq') throw new Error('سطر ' + (it.line || (pos + 1)) + ': قايمة وفيها مفتاح من غير شرطة.');
        if (!isSeq && it.kind === 'seq') throw new Error('سطر ' + (pos + 1) + ': شرطة جوه كائن من غير مفتاح.');
        if (it.kind === 'seq') {
          if (it.value === '') {
            pos++;
            var r = build(childIndent(pos, parentIndent));
            node.push(r);
          } else {
            node.push(yScalar(it.value)); pos++;
          }
        } else {
          if (it.value === '') {
            pos++;
            if (pos < items.length && items[pos].indent > parentIndent) {
              node[it.key] = build(items[pos].indent);
            } else {
              node[it.key] = null;
            }
          } else {
            node[it.key] = yScalar(it.value); pos++;
          }
        }
      }
      return node;
    }
    return build(items[0].indent);
  }

  /* ============================================================
     ٣) TOML — محلّل صغير (أقسام، مفاتيح، قوايم)
     ============================================================ */
  function tVal(v) {
    var s = String(v).trim();
    if (/^".*"$/.test(s)) return s.slice(1, -1);
    if (/^'.*'$/.test(s)) return s.slice(1, -1);
    if (/^\[.*\]$/.test(s)) {
      var inner = s.slice(1, -1).trim();
      if (!inner) return [];
      return inner.split(',').map(function (x) { return tVal(x); });
    }
    if (s === 'true') return true;
    if (s === 'false') return false;
    if (/^-?\d+$/.test(s)) return parseInt(s, 10);
    if (/^-?\d+\.\d+$/.test(s)) return parseFloat(s);
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
    throw new Error('قيمة مش مفهومة: ' + s);
  }
  function parseToml(src) {
    var lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
    var root = {}, cur = root, path = [];
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i];
      if (!raw.trim()) continue;
      if (/^\s*#/.test(raw)) continue;
      if (raw.indexOf('\t') !== -1 && /^\t/.test(raw)) throw new Error('سطر ' + (i + 1) + ': تاب في أول السطر. TOML بيمنع التابات.');
      var line = raw.trim();
      var sec = line.match(/^\[([^\]]+)\]$/);
      if (sec) {
        path = sec[1].split('.').map(function (x) { return x.trim(); });
        cur = root;
        path.forEach(function (k) {
          if (typeof cur[k] !== 'object' || cur[k] === null || Array.isArray(cur[k])) cur[k] = {};
          cur = cur[k];
        });
        continue;
      }
      var kv = line.match(/^([A-Za-z0-9_.-]+)\s*=\s*(.+)$/);
      if (!kv) throw new Error('سطر ' + (i + 1) + ': مش فاهم «' + line + '». الشكل لازم يكون key = value');
      cur[kv[1].trim()] = tVal(kv[2]);
    }
    return root;
  }

  /* ============================================================
     ٤) LaTeX — مش رندر، تحليل بنية (الأقسام والمعادلات)
     ============================================================ */
  function parseLatex(src) {
    var s = String(src == null ? '' : src);
    var out = { docclass: null, sections: [], subs: [], math: 0, items: 0, hasBegin: /\\begin\s*\{document\}/.test(s), hasEnd: /\\end\s*\{document\}/.test(s) };
    var m = s.match(/\\documentclass(?:\[[^\]]*\])?\{([^}]+)\}/);
    if (m) out.docclass = m[1];
    var re = /\\(section|subsection)\*?\{([^}]*)\}/g, mm;
    while ((mm = re.exec(s))) {
      if (mm[1] === 'section') out.sections.push(mm[2]);
      else out.subs.push(mm[2]);
    }
    out.math = (s.match(/\$[^$]+\$/g) || []).length + (s.match(/\\begin\s*\{(equation|align|gather)\*?\}/g) || []).length;
    out.items = (s.match(/\\item\b/g) || []).length;
    return out;
  }
  function latexPreview(src, info) {
    var rows = [];
    rows.push('المستند: ' + (info.docclass ? '\\documentclass{' + info.docclass + '}' : 'مفيش \\documentclass'));
    rows.push('بيئة المستند: ' + (info.hasBegin && info.hasEnd ? 'تمام' : 'ناقصة'));
    rows.push('أقسام: ' + (info.sections.length ? info.sections.join(' · ') : 'مفيش'));
    rows.push('أقسام فرعية: ' + (info.subs.length ? info.subs.join(' · ') : 'مفيش'));
    rows.push('معادلات: ' + info.math + ' · عناصر قايمة: ' + info.items);
    return '<pre class="mdl-code">' + esc(rows.join('\n')) + '</pre>';
  }

  /* ============================================================
     ٥) AsciiDoc — رندر مبسّط (عناوين، قوايم، بلوكات كود، جداول)
     ============================================================ */
  function adocInline(t) {
    t = esc(t);
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
    t = t.replace(/_([^_\n]+)_/g, '<em>$1</em>');
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/https?:\/\/[^\s\[]+/g, function (u) {
      return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u) + '</a>';
    });
    return t;
  }
  function adocToHtml(src) {
    var lines = String(src == null ? '' : src).replace(/\r\n?/g, '\n').split('\n');
    var out = [], i = 0, listBuf = [], listTag = '';
    function flushList() {
      if (listBuf.length) { out.push('<' + listTag + '>' + listBuf.join('') + '</' + listTag + '>'); listBuf = []; listTag = ''; }
    }
    while (i < lines.length) {
      var line = lines[i];
      if (!line.trim()) { flushList(); i++; continue; }
      if (/^-{4,}$/.test(line)) { flushList(); i++; continue; }
      if (/^\|===/.test(line)) {
        flushList();
        i++;
        var rows = [];
        while (i < lines.length && !/^\|===/.test(lines[i])) {
          var r = lines[i].trim();
          if (r) rows.push(r.replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }));
          i++;
        }
        i++;
        if (rows.length) {
          var head = rows[0], body = rows.slice(1);
          out.push('<table class="mdl-tbl"><thead><tr>' + head.map(function (c) { return '<th>' + adocInline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + body.map(function (rr) {
            return '<tr>' + rr.map(function (c) { return '<td>' + adocInline(c) + '</td>'; }).join('') + '</tr>';
          }).join('') + '</tbody></table>');
        }
        continue;
      }
      if (/^\[source[,\]]/.test(line) || /^\[listing\]/.test(line)) {
        var lang = (line.match(/^\[source\s*,\s*([A-Za-z0-9_+#-]+)/) || [])[1] || '';
        i++;
        if (i < lines.length && /^-{4,}$/.test(lines[i])) i++;
        var buf = [];
        while (i < lines.length && !/^-{4,}$/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        out.push('<pre class="mdl-code"><code' + (lang ? ' class="language-' + esc(lang) + '"' : '') + '>' + esc(buf.join('\n')) + '</code></pre>');
        continue;
      }
      var h = line.match(/^(={1,6})\s+(.*)$/);
      if (h) { flushList(); var lv = h[1].length; out.push('<h' + lv + '>' + adocInline(h[2]) + '</h' + lv + '>'); i++; continue; }
      if (/^\s*[-*]+ /.test(line)) {
        var isOrdered = /^\s*\.\s+/.test(line);
        var tag = isOrdered ? 'ol' : 'ul';
        if (listTag && listTag !== tag) flushList();
        listTag = tag;
        listBuf.push('<li>' + adocInline(line.replace(/^\s*([-*]+|\.)\s+/, '')) + '</li>');
        i++; continue;
      }
      if (/^\s+\S/.test(line) && listBuf.length) { listBuf[listBuf.length - 1] = listBuf[listBuf.length - 1].replace('</li>', ' ' + adocInline(line.trim()) + '</li>'); i++; continue; }
      flushList();
      var para = [line];
      i++;
      while (i < lines.length && lines[i].trim() && !/^(={1,6})\s+/.test(lines[i]) && !/^\s*[-*]+ /.test(lines[i]) && !/^\[source/.test(lines[i]) && !/^\|===/.test(lines[i]) && !/^-{4,}$/.test(lines[i])) { para.push(lines[i]); i++; }
      out.push('<p>' + adocInline(para.join(' ')) + '</p>');
    }
    flushList();
    return out.join('\n');
  }

  /* ============================================================
     ٦) تشغيل التمرين: تحويل المدخل → ناتج + فحص
     ============================================================ */
  function runLab(spec, text) {
    var kind = spec.kind || 'md';
    var out = { text: text, html: '', data: null, err: null, dom: null };
    try {
      if (kind === 'md') {
        out.html = mdToHtml(text);
      } else if (kind === 'json') {
        out.data = JSON.parse(text);
        out.html = '<pre class="mdl-code">' + esc(JSON.stringify(out.data, null, 2)) + '</pre>';
      } else if (kind === 'yaml') {
        out.data = parseYaml(text);
        out.html = '<pre class="mdl-code">' + esc(treeText(out.data)) + '</pre>';
      } else if (kind === 'toml') {
        out.data = parseToml(text);
        out.html = '<pre class="mdl-code">' + esc(treeText(out.data)) + '</pre>';
      } else if (kind === 'xml' || kind === 'svg') {
        var doc = new DOMParser().parseFromString(text, 'application/xml');
        var pe = doc.querySelector('parsererror');
        if (pe) throw new Error(xmlErrText(pe.textContent, text));
        out.data = doc;
        out.html = (kind === 'svg' ? svgBox(text) : '') + '<pre class="mdl-code">' + esc(xmlOutline(doc)) + '</pre>';
      } else if (kind === 'latex') {
        out.data = parseLatex(text);
        out.html = latexPreview(text, out.data);
      } else if (kind === 'adoc') {
        out.html = adocToHtml(text);
      } else {
        out.html = '<pre class="mdl-code">' + esc(text) + '</pre>';
      }
    } catch (e) {
      out.err = e && e.message ? e.message : 'خطأ في الملف';
      out.html = '<div class="mdl-err">' + esc(out.err) + '</div>';
    }
    if (out.html && !out.dom) {
      try {
        var d = document.createElement('div');
        d.innerHTML = out.html;
        out.dom = d;
      } catch (e) { out.dom = null; }
    }
    return out;
  }

  function xmlErrText(msg, src) {
    var m = String(msg || '').match(/line\s+(\d+)/i);
    return 'الملف مش مظبوط (XML)' + (m ? ' — قرب سطر ' + m[1] : '') + '. اتأكد إن كل وسم اتقفل، وإن فيه جذر واحد بس.';
  }
  function xmlOutline(doc) {
    var lines = [];
    (function walk(node, depth) {
      for (var i = 0; i < node.childNodes.length; i++) {
        var ch = node.childNodes[i];
        if (ch.nodeType === 1) {
          var attrs = [];
          for (var a = 0; a < ch.attributes.length; a++) attrs.push(ch.attributes[a].name + '="' + ch.attributes[a].value + '"');
          lines.push(new Array(depth + 1).join('  ') + '<' + ch.tagName + (attrs.length ? ' ' + attrs.join(' ') : '') + '>');
          walk(ch, depth + 1);
        } else if (ch.nodeType === 3 && ch.nodeValue.trim() && depth > 0) {
          lines.push(new Array(depth + 1).join('  ') + '"' + ch.nodeValue.trim().slice(0, 60) + '"');
        }
      }
    })(doc, 0);
    return lines.join('\n');
  }
  function svgBox(text) {
    var clean = String(text);
    return '<div class="mdl-svgbox"><img alt="معاينة SVG" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(clean) + '"></div>';
  }
  function treeText(v, depth) {
    depth = depth || 0;
    var pad = new Array(depth + 1).join('  ');
    if (v === null || v === undefined) return pad + '∅';
    if (typeof v !== 'object') return pad + String(v);
    if (Array.isArray(v)) {
      return v.map(function (x, i) {
        if (x && typeof x === 'object') return pad + '- (' + (i + 1) + ')\n' + treeText(x, depth + 1);
        return pad + '- ' + String(x);
      }).join('\n') || pad + '[]';
    }
    return Object.keys(v).map(function (k) {
      var x = v[k];
      if (x && typeof x === 'object') return pad + k + ':\n' + treeText(x, depth + 1);
      return pad + k + ': ' + String(x);
    }).join('\n') || pad + '{}';
  }

  function runChecks(spec, res) {
    var list = [];
    (spec.checks || []).forEach(function (c) {
      var ok = false, note = '';
      try {
        var r = c.f(res);
        if (r && typeof r === 'object') { ok = !!r.ok; note = r.note || ''; }
        else ok = !!r;
      } catch (e) { ok = false; note = e && e.message ? e.message : ''; }
      list.push({ t: c.t, ok: ok, hint: c.hint || '', note: note });
    });
    return list;
  }

  /* ============================================================
     ٧) الرسم + الأحداث
     ============================================================ */
  function checksHTML(list) {
    if (!list.length) return '';
    return '<ul class="mdl-checks">' + list.map(function (c) {
      return '<li class="' + (c.ok ? 'ok' : 'bad') + '"><i>' + (c.ok ? '✓' : '✕') + '</i><span>' + esc(c.t)
        + (!c.ok && (c.hint || c.note) ? '<em>' + esc(c.note || c.hint) + '</em>' : '') + '</span></li>';
    }).join('') + '</ul>';
  }

  function labHTML(spec, idx) {
    var solved = !!loadMap(SOLVED_KEY)[spec.id];
    var drafts = loadMap(DRAFT_KEY);
    var start = (drafts[spec.id] != null) ? drafts[spec.id] : (spec.start || '');
    var res = runLab(spec, start);
    var list = runChecks(spec, res);
    var all = list.length && list.every(function (c) { return c.ok; });
    return '<section class="mdl" data-mdlab="' + esc(spec.id) + '" data-kind="' + esc(spec.kind || 'md') + '">'
      + '<div class="mdl-h"><span class="mdl-tag">تمرين تفاعلي</span><b>' + esc(spec.title || ('تمرين ' + (idx + 1))) + '</b>'
      + '<span class="mdl-state' + (all || solved ? ' on' : '') + '">' + (all || solved ? '✓ اتحل' : '') + '</span></div>'
      + (spec.task ? '<p class="mdl-task">' + esc(spec.task) + '</p>' : '')
      + '<div class="mdl-grid">'
      + '<div class="mdl-col"><span class="mdl-lbl">اكتب هنا</span>'
      + '<textarea class="mdl-ta" spellcheck="false" dir="ltr" aria-label="' + esc(spec.title || 'تمرين') + '">' + esc(start) + '</textarea></div>'
      + '<div class="mdl-col"><span class="mdl-lbl">' + esc(spec.outLabel || 'الناتج') + '</span>'
      + '<div class="mdl-out" dir="auto">' + res.html + '</div></div>'
      + '</div>'
      + '<div class="mdl-res">' + checksHTML(list) + '</div>'
      + '<div class="mdl-foot">'
      + '<button class="mdl-btn main" type="button" data-lab-act="check">تحقق من الناتج</button>'
      + '<button class="mdl-btn" type="button" data-lab-act="reset">رجّع الملف الأصلي</button>'
      + '<button class="mdl-btn" type="button" data-lab-act="solution">شوف الحل</button>'
      + '</div></section>';
  }

  function render(spec) {
    if (!spec) return '';
    var list = Array.isArray(spec) ? spec : [spec];
    return '<div class="mdl-wrap">' + list.map(labHTML).join('') + '</div>';
  }

  /* الستايل مرة واحدة بس */
  function ensureCSS() {
    if (document.getElementById('mdlCSS')) return;
    var st = document.createElement('style');
    st.id = 'mdlCSS';
    st.textContent = [
      '.mdl-wrap{display:flex;flex-direction:column;gap:14px;margin:14px 0 4px}',
      '.mdl{border:1px solid var(--line);border-radius:16px;background:rgba(255,255,255,.035);padding:12px;display:flex;flex-direction:column;gap:10px}',
      '.mdl-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.mdl-tag{font-size:10.5px;font-weight:700;letter-spacing:.04em;color:#04121a;background:linear-gradient(135deg,#22d3ee,#7dd3fc);border-radius:7px;padding:2px 8px}',
      '.mdl-h b{font-size:.92rem;line-height:1.5}',
      '.mdl-state{margin-inline-start:auto;font-size:11px;font-weight:700;color:var(--muted)}',
      '.mdl-state.on{color:#22c55e}',
      '.mdl-task{margin:0;font-size:.86rem;line-height:1.9;color:var(--muted)}',
      '.mdl-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.mdl-col{display:flex;flex-direction:column;gap:5px;min-width:0}',
      '.mdl-lbl{font-size:11px;font-weight:700;color:var(--muted);letter-spacing:.02em}',
      '.mdl-ta{width:100%;box-sizing:border-box;min-height:190px;resize:vertical;border:1px solid var(--line);border-radius:12px;background:rgba(0,0,0,.42);color:#dbe7f3;font-family:var(--font-mono);font-size:12px;line-height:1.7;padding:10px;outline:none;text-align:left;unicode-bidi:plaintext}',
      '.mdl-ta:focus{border-color:#22d3ee}',
      '.mdl-out{min-height:190px;border:1px solid var(--line);border-radius:12px;background:rgba(255,255,255,.03);padding:10px;font-size:.86rem;line-height:1.85;overflow:auto;word-break:break-word}',
      '.mdl-out>*:first-child{margin-top:0}.mdl-out>*:last-child{margin-bottom:0}',
      '.mdl-out h1,.mdl-out h2,.mdl-out h3,.mdl-out h4{font-size:.98rem;margin:8px 0 4px}',
      '.mdl-out p{margin:6px 0}',
      '.mdl-out ul,.mdl-out ol{margin:6px 0;padding-inline-start:20px}',
      '.mdl-out li{margin:3px 0}',
      '.mdl-out blockquote{margin:6px 0;padding:6px 10px;border-inline-start:3px solid #22d3ee;background:rgba(34,211,238,.07);border-radius:0 8px 8px 0}',
      '.mdl-out code{font-family:var(--font-mono);font-size:11.5px;background:rgba(0,0,0,.45);border:1px solid var(--line);border-radius:5px;padding:1px 4px}',
      '.mdl-code{margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.5);border:1px solid var(--line);font-family:var(--font-mono);font-size:11.5px;line-height:1.7;color:#cfe6ff;overflow:auto;direction:ltr;text-align:left;white-space:pre-wrap}',
      '.mdl-code code{background:none;border:0;padding:0;font-size:inherit}',
      '.mdl-tbl{width:100%;border-collapse:collapse;margin:6px 0;font-size:.8rem}',
      '.mdl-tbl th,.mdl-tbl td{border:1px solid var(--line);padding:5px 7px;text-align:start}',
      '.mdl-tbl th{background:rgba(34,211,238,.10);font-weight:700}',
      '.mdl-err{color:#fca5a5;font-size:.83rem;line-height:1.8;background:rgba(239,68,68,.10);border:1px solid rgba(239,68,68,.35);border-radius:10px;padding:8px 10px}',
      '.mdl-svgbox{display:flex;justify-content:center;padding:6px 0}',
      '.mdl-svgbox img{max-width:100%;max-height:180px}',
      '.mdl-checks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}',
      '.mdl-checks li{display:flex;gap:7px;font-size:.82rem;line-height:1.75;align-items:flex-start}',
      '.mdl-checks i{font-style:normal;font-weight:700;flex:0 0 16px;text-align:center;border-radius:5px;font-size:11px;line-height:17px;height:17px}',
      '.mdl-checks li.ok i{color:#052e16;background:#22c55e}',
      '.mdl-checks li.bad i{color:#450a0a;background:#f87171}',
      '.mdl-checks li.bad span{color:var(--muted)}',
      '.mdl-checks em{display:block;font-style:normal;font-size:11.5px;opacity:.75;margin-top:2px}',
      '.mdl-foot{display:flex;gap:8px;flex-wrap:wrap}',
      '.mdl-btn{border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--text);border-radius:10px;padding:7px 12px;font:inherit;font-size:.8rem;cursor:pointer;line-height:1.5}',
      '.mdl-btn.main{background:linear-gradient(135deg,#22d3ee,#38bdf8);color:#04121a;border-color:transparent;font-weight:700}',
      '.mdl-btn:active{transform:scale(.98)}',
      '@media(max-width:560px){.mdl-grid{grid-template-columns:1fr}.mdl-ta{min-height:150px}.mdl-out{min-height:120px}}'
    ].join('');
    document.head.appendChild(st);
  }

  /* ---------- الأحداث: تفويض واحد على المستند ---------- */
  function specOf(box) {
    var reg = window.__VHLABS || {};
    return reg[box.getAttribute('data-mdlab')] || null;
  }
  function register(spec) {
    window.__VHLABS = window.__VHLABS || {};
    window.__VHLABS[spec.id] = spec;
  }
  function paint(box) {
    var spec = specOf(box);
    if (!spec) return;
    var ta = box.querySelector('.mdl-ta');
    var outEl = box.querySelector('.mdl-out');
    var resEl = box.querySelector('.mdl-res');
    var stEl = box.querySelector('.mdl-state');
    var res = runLab(spec, ta.value);
    outEl.innerHTML = res.html;
    var list = runChecks(spec, res);
    resEl.innerHTML = checksHTML(list);
    var all = list.length && list.every(function (c) { return c.ok; });
    if (all) {
      stEl.textContent = '✓ اتحل';
      stEl.classList.add('on');
      var solved = loadMap(SOLVED_KEY);
      if (!solved[spec.id]) { solved[spec.id] = 1; saveMap(SOLVED_KEY, solved); }
      markStepDone(box);
    } else {
      stEl.textContent = list.filter(function (c) { return c.ok; }).length + '/' + list.length;
      stEl.classList.remove('on');
    }
    var drafts = loadMap(DRAFT_KEY);
    drafts[spec.id] = ta.value;
    saveMap(DRAFT_KEY, drafts);
  }
  function markStepDone(box) {
    var step = box.closest ? box.closest('.step') : null;
    if (!step) return;
    var input = step.querySelector('.chk input[data-step]');
    if (input && !input.checked) {
      input.checked = true;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  function ensureWired() {
    if (window.__VHLABWIRED) return;
    window.__VHLABWIRED = true;
    document.addEventListener('input', function (e) {
      var ta = e.target;
      if (!ta || !ta.classList || !ta.classList.contains('mdl-ta')) return;
      var box = ta.closest('.mdl');
      if (!box) return;
      if (box.__t) clearTimeout(box.__t);
      box.__t = setTimeout(function () { paint(box); }, 220);
    });
    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-lab-act]') : null;
      if (!btn) return;
      var box = btn.closest('.mdl');
      if (!box) return;
      var spec = specOf(box);
      if (!spec) return;
      var act = btn.getAttribute('data-lab-act');
      var ta = box.querySelector('.mdl-ta');
      if (act === 'check') { paint(box); }
      else if (act === 'reset') { ta.value = spec.start || ''; paint(box); }
      else if (act === 'solution') {
        if (!spec.solution) return;
        ta.value = spec.solution;
        paint(box);
        btn.textContent = 'الحل محطوط — عدّله براحتك';
      }
    });
  }

  ensureCSS();
  ensureWired();

  window.VHStepLab = {
    render: function (spec) {
      if (!spec) return '';
      var list = Array.isArray(spec) ? spec : [spec];
      list.forEach(register);
      ensureCSS();
      ensureWired();
      return render(list.length === 1 ? list[0] : list);
    },
    /* للاختبار والتصحيح */
    _md: mdToHtml, _yaml: parseYaml, _toml: parseToml, _latex: parseLatex, _adoc: adocToHtml
  };
})();
