/* ============================================================
   VoltHub — متحكّم وضع العرض (نسخة ٢١ ديسمبر ٢٠٢٦)
   الزرار العايم اتشال: الإعداد بقى في «الإعدادات» وبيتحفظ في
   localStorage['volthub.landscape.v1'] عن طريق js/landscape.js.
   الملف ده بقى واجهة توافق بس (لو أي كود قديم بينده على VHOrientation).
   ============================================================ */
(function () {
  'use strict';

  /* لو فيه زرار عايم قديم مرسوم في الصفحة، نشيله */
  function sweep() {
    var old = document.querySelectorAll('.vh-orient, #vhOrientBtn');
    for (var i = 0; i < old.length; i++) old[i].remove();
  }

  function L() { return window.VHLandscape || null; }

  window.VHOrientation = {
    toggle: function () { var l = L(); return l ? l.toggle() : false; },
    on: function () { var l = L(); return l ? l.set(true) : false; },
    off: function () { var l = L(); return l ? l.set(false) : false; },
    isOn: function () { var l = L(); return l ? l.isOn() : false; },
    isLocked: function () { var l = L(); return l ? l.isFullscreen() : false; },
    say: function () {}
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', sweep);
  } else {
    sweep();
  }
  /* بعد أي رسم كمان، لو حاجة رجّعت الزرار */
  setTimeout(sweep, 900);
})();
