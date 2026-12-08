/* ============================================================
   فولت رويال — أيقونات بكسل بدل الإيموجي (نفس أسلوب عالم المكعبات)
   ============================================================ */
(function () {
  'use strict';
  var CACHE = {};

  function pxIcon(name) {
    if (CACHE[name]) return CACHE[name];
    var c = document.createElement('canvas');
    c.width = c.height = 32;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    var W = '#eef4ff', D = '#0a0910';
    function P(x, y, w, h, col) { g.fillStyle = col || W; g.fillRect(x * 2, y * 2, w * 2, h * 2); }

    if (name === 'fire') {
      /* لهب: برتقالي بره وأصفر جوه */
      var O = '#ff7a2f', Y = '#ffd24a', R = '#e8402a';
      P(7, 1, 2, 2, O); P(6, 3, 4, 2, O); P(5, 5, 6, 2, O);
      P(4, 7, 3, 3, O); P(9, 7, 3, 3, O); P(3, 9, 2, 4, O); P(11, 9, 2, 4, O);
      P(4, 12, 8, 3, O); P(5, 14, 6, 1, R);
      P(7, 6, 2, 3, Y); P(6, 9, 4, 3, Y); P(6, 12, 4, 2, Y);
      P(7, 4, 2, 2, Y);
    }
    if (name === 'up') {
      P(7, 3, 2, 2); P(5, 5, 2, 2); P(9, 5, 2, 2); P(3, 7, 2, 2); P(11, 7, 2, 2); P(7, 7, 2, 8);
    }
    if (name === 'swap') {
      var C = '#7ee6f5';
      P(3, 3, 8, 2, C); P(10, 1, 2, 2, C); P(12, 3, 2, 2, C); P(10, 5, 2, 2, C);
      P(5, 11, 8, 2, C); P(4, 9, 2, 2, C); P(2, 11, 2, 2, C); P(4, 13, 2, 2, C);
    }
    var url = c.toDataURL();
    CACHE[name] = url;
    return url;
  }

  function paint() {
    document.querySelectorAll('.pxi').forEach(function (el) {
      var n = el.dataset.i;
      if (n) el.style.backgroundImage = 'url(' + pxIcon(n) + ')';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint);
  else paint();
  window.__brPxIcon = pxIcon;
})();
