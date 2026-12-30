/* مكتبة الأُطر والمكتبات — تاب جوّه مجال البرمجة.
   البيانات في data/frameworks.js (window.VH_FRAMEWORKS)، والعرض هنا. */
(function () {
  var D = window.VH_FRAMEWORKS;
  if (!D || !D.domains) return;

  var TYPE_AR = { framework: 'إطار عمل', library: 'مكتبة', runtime: 'بيئة تشغيل', engine: 'محرك', tool: 'أداة' };
  var TYPE_ORDER = ['framework', 'library', 'runtime', 'engine', 'tool'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (window.VHNorm && window.VHNorm.norm) { try { return window.VHNorm.norm(s); } catch (e) {} }
    return s.replace(/[\u064B-\u0652\u0670]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  }

  var ALL = [];
  D.domains.forEach(function (dom) {
    (dom.items || []).forEach(function (it) {
      it._d = dom.domain;
      it._n = norm([it.name, it.eco, it.what_ar, it.when_ar, it.license, TYPE_AR[it.type] || ''].join(' '));
      ALL.push(it);
    });
  });

  function cardHTML(it) {
    return '<article class="vhf-card">'
      + '<div class="vhf-card-top"><h4 dir="ltr">' + esc(it.name) + '</h4>'
      + '<span class="vhf-badge t-' + esc(it.type) + '">' + esc(TYPE_AR[it.type] || it.type) + '</span></div>'
      + '<div class="vhf-eco">' + esc(it.eco) + (it.pick ? '<span class="vhf-pick">ابدأ هنا</span>' : '') + '</div>'
      + '<p class="vhf-what">' + esc(it.what_ar) + '</p>'
      + '<p class="vhf-when"><span>امتى:</span> ' + esc(it.when_ar) + '</p>'
      + '<div class="vhf-foot"><span class="vhf-lic" dir="ltr">' + esc(it.license) + '</span>'
      + '<a class="vhf-go" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">اللينك الرسمي ↗</a></div>'
      + '</article>';
  }

  function sectionShell(dom, count) {
    return '<section class="vhf-sec" data-dom="' + esc(dom.domain) + '">'
      + '<div class="vhf-sec-head"><h3>' + esc(dom.title_ar) + '</h3><span>' + count + ' مدخل</span></div>'
      + (dom.pick_ar ? '<div class="vhf-begin"><b>لو مبتدئ ابدأ بـ</b><span>' + esc(dom.pick_ar) + '</span></div>' : '')
      + '<div class="vhf-grid" data-dom="' + esc(dom.domain) + '"></div>'
      + '</section>';
  }

  window.VHFrameworks = {
    total: D.total,
    count: function () { return D.total; },
    render: function (root) {
      var types = {};
      ALL.forEach(function (it) { types[it.type] = (types[it.type] || 0) + 1; });

      root.innerHTML = '<section class="vhf">'
        + '<header class="vhf-head"><div class="vhf-head-txt">'
        + '<span class="vhf-kicker" dir="ltr">FRAMEWORKS &amp; LIBRARIES</span>'
        + '<h2>' + esc(D.title_ar) + '</h2>'
        + '<p class="vhf-intro">' + esc(D.intro_ar) + '</p></div>'
        + '<div class="vhf-count"><b dir="ltr">' + D.total + '</b><span>مدخل · ' + D.domains.length + ' مجال</span></div></header>'
        + '<div class="vhf-toolbar">'
        + '<label class="vhf-search"><span aria-hidden="true">⌕</span>'
        + '<input type="search" id="vhfSearch" autocomplete="off" placeholder="ابحث بالاسم أو اللغة أو الوصف…" aria-label="ابحث في الأُطر والمكتبات"></label>'
        + '<div class="vhf-types" role="group" aria-label="فلتر النوع">'
        + '<button type="button" class="vhf-chip on" data-type="all" aria-pressed="true">الكل <i>' + D.total + '</i></button>'
        + TYPE_ORDER.filter(function (t) { return types[t]; }).map(function (t) {
            return '<button type="button" class="vhf-chip" data-type="' + t + '" aria-pressed="false">' + TYPE_AR[t] + ' <i>' + types[t] + '</i></button>';
          }).join('')
        + '</div></div>'
        + '<div class="vhf-domchips" role="group" aria-label="فلتر المجال">'
        + '<button type="button" class="vhf-chip dom on" data-dom="all" aria-pressed="true">كل المجالات <i>' + D.total + '</i></button>'
        + D.domains.map(function (d) {
            return '<button type="button" class="vhf-chip dom" data-dom="' + esc(d.domain) + '" aria-pressed="false">' + esc(d.title_ar) + ' <i>' + (d.items || []).length + '</i></button>';
          }).join('')
        + '</div>'
        + '<p class="vhf-status" role="status" aria-live="polite"></p>'
        + '<div class="vhf-list"></div></section>';

      var input = root.querySelector('#vhfSearch');
      var status = root.querySelector('.vhf-status');
      var list = root.querySelector('.vhf-list');
      var typeChips = Array.prototype.slice.call(root.querySelectorAll('.vhf-types .vhf-chip'));
      var domChips = Array.prototype.slice.call(root.querySelectorAll('.vhf-domchips .vhf-chip'));
      var state = { type: 'all', dom: 'all' };

      function paint() {
        var q = norm(input.value.trim());
        var toks = q ? q.split(/\s+/).filter(Boolean) : [];
        var pool = ALL.filter(function (it) {
          if (state.type !== 'all' && it.type !== state.type) return false;
          if (state.dom !== 'all' && it._d !== state.dom) return false;
          if (!toks.length) return true;
          for (var i = 0; i < toks.length; i++) { if (it._n.indexOf(toks[i]) === -1) return false; }
          return true;
        });
        var pending = {}, html = '';
        D.domains.forEach(function (dom) {
          if (state.dom !== 'all' && dom.domain !== state.dom) return;
          var items = pool.filter(function (it) { return it._d === dom.domain; });
          if (!items.length) return;
          pending[dom.domain] = items;
          html += sectionShell(dom, items.length);
        });
        list.innerHTML = html || '<div class="vhf-empty">مفيش حاجة مطابقة' + (input.value.trim() ? ' لـ «' + esc(input.value.trim()) + '»' : '') + '. جرّب كلمة تانية أو رجّع الفلاتر.</div>';
        status.textContent = 'بيبان ' + pool.length + ' من ' + D.total;

        /* الرسم بالتدريج: كل مجال بيترسم لما يقرب من الشاشة — 780 كارت مرة واحدة بتتقل الموبايل */
        var grids = Array.prototype.slice.call(list.querySelectorAll('.vhf-grid'));
        function fill(g) {
          if (g.getAttribute('data-filled')) return;
          g.setAttribute('data-filled', '1');
          var items = pending[g.getAttribute('data-dom')] || [];
          g.innerHTML = items.map(cardHTML).join('');
        }
        if (window.IntersectionObserver) {
          var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) { if (e.isIntersecting) { fill(e.target); io.unobserve(e.target); } });
          }, { rootMargin: '1000px 0px' });
          grids.forEach(function (g, i) { if (i < 2) fill(g); else io.observe(g); });
        } else {
          grids.forEach(fill);
        }
      }

      typeChips.forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.type = btn.getAttribute('data-type');
          typeChips.forEach(function (b) { var on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
          paint();
        });
      });
      domChips.forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.dom = btn.getAttribute('data-dom');
          domChips.forEach(function (b) { var on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
          paint();
          if (state.dom !== 'all' && list.firstChild && list.firstChild.scrollIntoView) {
            try { list.firstChild.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
          }
        });
      });
      var t = 0;
      input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(paint, 90); });
      paint();
    }
  };
})();
