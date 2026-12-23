/* ============================================================
   VoltHub — تصدير الشهادة A4 كصورة PNG
   ------------------------------------------------------------
   الشهادة على الصفحة HTML/CSS، فالتحويل لصورة بيتم بنفس محرّك
   المتصفح: بناخد نسخة من الورقة، بنحط معاها نفس ملف الستايل ونفس
   الخطوط (مدمجة data URI)، وبنلفّها في SVG → canvas → PNG.
   يعني الصورة بتطلع من نفس الشهادة اللي على الشاشة بالحرف، مفيش
   رسم تاني بإيد مختلفة.
   ============================================================ */
(function () {
  'use strict';

  var cssCache = null;
  var fontCache = null;

  function fetchText(url) {
    return fetch(url, { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('fetch_failed');
      return r.text();
    });
  }

  function blobToDataURL(blob) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(new Error('font_read_failed')); };
      fr.readAsDataURL(blob);
    });
  }

  /* الخطوط: بنقرا fonts.css وبنحوّل كل ملف woff2 لـdata URI عشان الصورة
     تطلع بنفس الخطوط من غير ما تحتاج الشبكة وقت الرسم. */
  function fontsCSS() {
    if (fontCache) return fontCache;
    fontCache = fetchText('/fonts/fonts.css').then(function (css) {
      var seen = {};
      var urls = [];
      css.replace(/url\(([^)]+)\)/g, function (m, u) {
        var k = u.replace(/['"]/g, '').trim();
        if (!seen[k]) { seen[k] = 1; urls.push(k); }
        return m;
      });
      return Promise.all(urls.map(function (u) {
        var abs = new URL(u, location.origin + '/fonts/fonts.css').toString();
        return fetch(abs, { cache: 'force-cache' })
          .then(function (r) { return r.blob(); })
          .then(blobToDataURL)
          .then(function (data) { return { u: u, data: data }; })
          .catch(function () { return { u: u, data: '' }; });
      })).then(function (list) {
        var map = {};
        list.forEach(function (x) { if (x.data) map[x.u] = x.data; });
        return css.replace(/url\(([^)]+)\)/g, function (m, u) {
          var k = u.replace(/['"]/g, '').trim();
          return 'url(' + (map[k] || k) + ')';
        });
      });
    });
    return fontCache;
  }

  /* نفس ملف ستايل الشهادة، بس متغيرات :root بتتحوّل على الورقة نفسها
     لأن جوه الـSVG مفيش <html>. */
  function sheetCSS() {
    if (cssCache) return cssCache;
    cssCache = fetchText('/css/cert-a4.css').then(function (t) {
      return t.replace(/:root\s*\{/, '.vh-sheet{');
    });
    return cssCache;
  }

  function buildSVG() {
    var sheet = document.getElementById('sheet');
    if (!sheet) return Promise.reject(new Error('no_sheet'));
    var w = sheet.offsetWidth || 1123;
    var h = sheet.offsetHeight || 794;

    var clone = sheet.cloneNode(true);
    clone.style.transform = 'none';
    clone.style.position = 'static';
    clone.style.left = 'auto';
    clone.style.top = 'auto';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    clone.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');

    return Promise.all([sheetCSS(), fontsCSS()]).then(function (out) {
      var holder = document.createElement('div');
      holder.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
      holder.style.cssText = 'width:' + w + 'px;height:' + h + 'px;overflow:hidden;background:#fff;margin:0;padding:0';

      var style = document.createElement('style');
      style.textContent = out[1] + '\n' + out[0];
      holder.appendChild(style);
      holder.appendChild(clone);

      var xml = new XMLSerializer().serializeToString(holder);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
        '<foreignObject x="0" y="0" width="' + w + '" height="' + h + '">' + xml + '</foreignObject></svg>';
      return { svg: svg, w: w, h: h };
    });
  }

  /* SVG → data URI (base64). مش blob: لأن المتصفح بيعتبر الـcanvas
     «ملوّث» لو الصورة جاية من blob، وبيرفض التصدير. */
  function toBase64(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    var CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    }
    return btoa(bin);
  }

  /* scale = 3.1 بيطلع حوالي 3480×2480 بكسل (300 DPI على A4 بالعرض) */
  function toCanvas(scale) {
    var s = Number(scale) || 3.1;
    return buildSVG().then(function (o) {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        var url = 'data:image/svg+xml;base64,' + toBase64(o.svg);
        img.onload = function () {
          try {
            var c = document.createElement('canvas');
            c.width = Math.round(o.w * s);
            c.height = Math.round(o.h * s);
            var ctx = c.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(img, 0, 0, c.width, c.height);
            resolve(c);
          } catch (e) {
            reject(e);
          }
        };
        img.onerror = function () {
          reject(new Error('svg_render_failed'));
        };
        img.src = url;
      });
    });
  }

  function download(scale, name) {
    return toCanvas(scale).then(function (c) {
      return new Promise(function (resolve) {
        var done = function (blob) {
          var a = document.createElement('a');
          var u = URL.createObjectURL(blob);
          a.href = u;
          a.download = name || 'volthub-certificate.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
          resolve(blob);
        };
        if (c.toBlob) c.toBlob(done, 'image/png');
        else {
          var data = c.toDataURL('image/png');
          var bin = atob(data.split(',')[1]);
          var arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          done(new Blob([arr], { type: 'image/png' }));
        }
      });
    });
  }

  window.VoltCertA4 = window.VoltCertA4 || {};
  window.VoltCertA4.png = toCanvas;
  window.VoltCertA4.downloadPNG = download;
})();
