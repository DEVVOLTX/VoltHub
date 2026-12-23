/* VoltHub file-format icons — التركيب.
   بيحط أيقونات الصيغ في مكانين من غير ما نلمس app.js ولا tools.js:
   1) مرحلة «صيغ الملفات» جوه مجال الأوفيس — صف أيقونات تحت عنوان كل خطوة.
   2) أدوات التحويل: imgzip (ضاغط ومحوّل الصور) و docxconv (محوّل PDF ↔ Word).
   محتاج js/fileicons.js محمّل قبله. */
(function () {
  'use strict';
  var F = window.VoltHubFileIcons;
  if (!F || !F.svg) return;

  /* ترتيب الأيقونات جوه كل خطوة = نفس ترتيب أسماء الصيغ في عنوان الخطوة */
  var STEPS = {
    'office-3-1':  ['jpg', 'heic', 'raw', 'tiff', 'bmp'],
    'office-3-2':  ['png', 'webp', 'avif', 'gif'],
    'office-3-3':  ['svg', 'ico', 'psd', 'ai', 'xcf'],
    'office-3-4':  ['ttf', 'otf', 'ttc', 'woff', 'woff2', 'eot'],
    'office-3-5':  ['pdf', 'docx', 'odt', 'rtf', 'txt', 'md', 'epub', 'tex'],
    'office-3-6':  ['xlsx', 'csv', 'pptx'],
    'office-3-7':  ['wav', 'aiff', 'mp3', 'aac', 'flac', 'ogg', 'opus', 'wma', 'midi'],
    'office-3-8':  ['mp4', 'mov', 'mkv', 'avi', 'webm', 'wmv', 'flv'],
    'office-3-9':  ['zip', 'rar', '7z', 'tar', 'gz', 'iso'],
    'office-3-10': ['json', 'xml', 'yaml', 'toml', 'csv', 'parquet'],
    'office-3-11': ['sql', 'sqlite', 'html', 'css', 'js', 'ts', 'py'],
    'office-3-12': ['exe', 'msi', 'dmg', 'pkg', 'apk', 'aab', 'deb', 'rpm', 'appimage'],
    'office-3-13': ['obj', 'fbx', 'gltf', 'stl', 'blend', 'c4d'],
    'office-3-14': ['ini', 'conf', 'env', 'plist', 'reg'],
    'office-3-15': ['ffx']
  };

  var CSS = ''
    + '.s-fmt-row{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 8px;padding:0 4px 0 0}'
    + '.s-fmt{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;'
    + 'background:linear-gradient(135deg,rgba(124,58,237,.22),rgba(255,255,255,.04));'
    + 'border:1px solid rgba(168,85,247,.24);transition:transform .15s,border-color .15s}'
    + '.s-fmt:hover{transform:translateY(-2px);border-color:rgba(168,85,247,.6)}'
    + '.s-fmt svg{width:26px;height:26px;display:block}'
    + '.fmt-chips{display:flex;gap:8px;flex-wrap:wrap;margin:2px 0 12px}'
    + '.fmt-chip{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 9px;border-radius:13px;'
    + 'border:1px solid rgba(168,85,247,.28);background:rgba(255,255,255,.045);color:inherit;font:inherit;'
    + 'font-size:12.5px;cursor:pointer;line-height:1}'
    + '.fmt-chip:hover{border-color:rgba(168,85,247,.65)}'
    + '.fmt-chip.on{border-color:#a855f7;background:rgba(168,85,247,.2)}'
    + '.fmt-chip svg{width:24px;height:24px;display:block}'
    + '.fmt-bridge{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-size:12.5px;opacity:.9}'
    + '.fmt-bridge svg{width:30px;height:30px;display:block}'
    + '.fmt-bridge i{font-style:normal;opacity:.6;font-size:15px}'
    + '.fmt-inline{width:18px;height:18px;display:inline-block;vertical-align:-4px;margin-inline-end:6px}'
    + '.tl-chips .chip{display:inline-flex;align-items:center;gap:6px}'
    + '.tl-chips .chip .fmt-inline{width:20px;height:20px;vertical-align:0;margin:0}';

  function style() {
    if (document.getElementById('vh-fmt-css')) return;
    var s = document.createElement('style');
    s.id = 'vh-fmt-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function chip(key, size) {
    return F.svg(key, size || 26);
  }

  /* ---------------- مرحلة صيغ الملفات ---------------- */
  function mountSteps() {
    for (var id in STEPS) {
      var el = document.getElementById('step-' + id);
      if (!el || el.getAttribute('data-fmt') === '1') continue;
      var body = el.querySelector('.s-body') || el;
      var head = el.querySelector('.s-head');
      var row = document.createElement('div');
      row.className = 's-fmt-row';
      row.setAttribute('aria-label', 'صيغ الملفات');
      row.innerHTML = STEPS[id].map(function (k) {
        return '<span class="s-fmt" title="' + k.toUpperCase() + '">' + chip(k) + '</span>';
      }).join('');
      if (head && head.parentNode === body) body.insertBefore(row, head.nextSibling);
      else body.insertBefore(row, body.firstChild);
      el.setAttribute('data-fmt', '1');
    }
  }

  /* ---------------- أدوات التحويل ---------------- */
  function mountImgzip() {
    /* النسخة الحالية من الأداة (tools-lab.js): شيبس جاهزة بصيغة data-f */
    var map = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
    var chips = document.querySelectorAll('.tl-chips[data-fmt] .chip[data-f]');
    for (var i = 0; i < chips.length; i++) {
      var b = chips[i];
      if (b.getAttribute('data-fmt') === '1') continue;
      var k = map[b.getAttribute('data-f')];
      if (!k || !F.has(k)) continue;
      b.insertAdjacentHTML('afterbegin', '<span class="fmt-inline">' + F.svg(k, 20) + '</span>');
      b.setAttribute('data-fmt', '1');
    }
    /* النسخة القديمة (tools.js): select بصيغة fmt2 */
    var sel = document.querySelector('.tool-body select.fmt2, select.fmt2');
    if (!sel || sel.getAttribute('data-fmt') === '1') return;
    var opts = [
      { v: 'image/webp', k: 'webp', t: 'WebP' },
      { v: 'image/jpeg', k: 'jpg', t: 'JPEG' },
      { v: 'image/png', k: 'png', t: 'PNG' }
    ];
    var wrap = document.createElement('div');
    wrap.className = 'fmt-chips';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'صيغة الخروج');
    wrap.innerHTML = opts.map(function (o) {
      return '<button type="button" class="fmt-chip' + (sel.value === o.v ? ' on' : '') +
        '" data-v="' + o.v + '">' + chip(o.k, 24) + '<span>' + o.t + '</span></button>';
    }).join('');
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.fmt-chip') : null;
      if (!b) return;
      sel.value = b.getAttribute('data-v');
      try { sel.dispatchEvent(new Event('change', { bubbles: true })); } catch (err) {}
      wrap.querySelectorAll('.fmt-chip').forEach(function (x) {
        x.classList.toggle('on', x === b);
      });
    });
    sel.style.display = 'none';
    var row = sel.closest('.field-row') || sel.parentNode;
    row.parentNode.insertBefore(wrap, row);
    sel.setAttribute('data-fmt', '1');
  }

  function mountDocx() {
    var dl = document.querySelector('.tool-body .dlw, .dlw');
    var pr = document.querySelector('.tool-body .pr, .pr');
    if (!dl && !pr) return;
    var host = (dl || pr).closest('.field-row') || (dl || pr).parentNode;
    if (!host.getAttribute('data-fmt')) {
      var bridge = document.createElement('div');
      bridge.className = 'fmt-bridge';
      bridge.innerHTML = chip('pdf', 30) + '<i>↔</i>' + chip('docx', 30) +
        '<span>تحويل نصّي — الصيغتين بس</span>';
      host.parentNode.insertBefore(bridge, host);
      host.setAttribute('data-fmt', '1');
    }
    if (dl && !dl.getAttribute('data-fmt')) {
      dl.innerHTML = '<span class="fmt-inline">' + chip('docx', 18) + '</span>' + dl.innerHTML;
      dl.setAttribute('data-fmt', '1');
    }
    if (pr && !pr.getAttribute('data-fmt')) {
      pr.innerHTML = '<span class="fmt-inline">' + chip('pdf', 18) + '</span>' + pr.innerHTML;
      pr.setAttribute('data-fmt', '1');
    }
  }

  var pending = false;
  function run() {
    pending = false;
    try { style(); mountSteps(); mountImgzip(); mountDocx(); } catch (e) {}
  }
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(run, 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
  try {
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  window.addEventListener('hashchange', schedule);
})();
