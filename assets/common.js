/* مشترك بين الاتجاهات الثلاثة: أيقونات، صوت، تقدم، تابات */
(function () {
  'use strict';
  var P = 'M'; /* اختصار */
  var ICONS = {
    roadmap: '<path d="M4 18.5c3.4 0 4.6-2.6 8-2.6s4.6 2.6 8 2.6"/><path d="M4 5.5h5.2l2 3.4h8.6"/><circle cx="4" cy="5.5" r="1.4"/><circle cx="20" cy="18.5" r="1.4"/>',
    words: '<path d="M4.5 5.5h9.2A3 3 0 0 1 16.7 8.5v10H7.5a3 3 0 0 1-3-3z"/><path d="M19.5 8.2v10.3H9.4"/><path d="M7.6 9.2h5.6M7.6 12.4h4.2"/>',
    sentences: '<path d="M20 11.4c0 3.3-3.6 6-8 6-.9 0-1.8-.1-2.6-.4L5 18.6l1.3-3.3C5.5 14.3 5 12.9 5 11.4c0-3.3 3.4-6 7.5-6s7.5 2.7 7.5 6z"/><path d="M9 10.6h6M9 13h4"/>',
    grammar: '<path d="M12 4.2 20 8l-8 3.8L4 8z"/><path d="M4 12l8 3.8L20 12"/><path d="M4 16l8 3.8L20 16"/>',
    shadow: '<rect x="9" y="3.6" width="6" height="10" rx="3"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0M12 17.8v2.6M8.6 20.4h6.8"/>',
    play: '<path d="M8.4 5.6 18.6 12 8.4 18.4z"/>',
    pause: '<path d="M9 5.6v12.8M15 5.6v12.8"/>',
    bookmark: '<path d="M6.6 4.6h10.8v15.2L12 16.4l-5.4 3.4z"/>',
    check: '<path d="M4.8 12.6 9.4 17l9.8-10"/>',
    arrow: '<path d="M14.5 6 8.5 12l6 6"/>',
    arrowL: '<path d="M9.5 6 15.5 12l-6 6"/>',
    search: '<circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6 20 20"/>',
    flame: '<path d="M12 3.4c3.4 3.2 5.6 5.6 5.6 8.6a5.6 5.6 0 0 1-11.2 0c0-1.6.7-3 1.9-4.4.4 1.4 1.2 2.2 2.2 2.4-.6-2.2.1-4.2 1.5-6.6z"/>',
    spark: '<path d="M12 3.6 13.9 9 19.4 11l-5.5 2L12 18.4 10.1 13 4.6 11 10.1 9z"/>',
    mic: '<rect x="9" y="3.6" width="6" height="10" rx="3"/><path d="M5.6 11.4a6.4 6.4 0 0 0 12.8 0M12 17.8v2.6"/>',
    settings: '<circle cx="12" cy="12" r="2.8"/><path d="M19.4 14.2a7.6 7.6 0 0 0 0-4.4l1.6-1.2-1.8-3.1-1.9.8a7.6 7.6 0 0 0-3.8-2.2L13.2 2h-2.4l-.3 2.1A7.6 7.6 0 0 0 6.7 6.3l-1.9-.8L3 8.6l1.6 1.2a7.6 7.6 0 0 0 0 4.4L3 15.4l1.8 3.1 1.9-.8a7.6 7.6 0 0 0 3.8 2.2l.3 2.1h2.4l.3-2.1a7.6 7.6 0 0 0 3.8-2.2l1.9.8 1.8-3.1z"/>',
    lock: '<rect x="4.8" y="10.4" width="14.4" height="9.6" rx="2.4"/><path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6"/>',
    clock: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3.2 2"/>',
    target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>'
  };

  function svg(name, cls) {
    return '<span class="ico ' + (cls || '') + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + (ICONS[name] || '') + '</svg></span>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ring(pct, size, label) {
    var s = size || 56, r = (s - 7) / 2, c = 2 * Math.PI * r;
    var off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<div class="ring" style="width:' + s + 'px;height:' + s + 'px">' +
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '">' +
      '<circle class="rg-bg" cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '"/>' +
      '<circle class="rg-fg" cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg><b>' + (label != null ? label : Math.round(pct) + '%') + '</b></div>';
  }

  /* ---------- التقدم (localStorage — نفس فكرة الموقع) ---------- */
  var KEY = 'volthub.langdemo.v1';
  var store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; }
  store.words = store.words || {}; store.sentences = store.sentences || {};
  store.grammar = store.grammar || {}; store.shadowing = store.shadowing || {};

  function saved(tab, id) { return !!store[tab][id]; }
  function toggle(tab, id) {
    if (store[tab][id]) delete store[tab][id]; else store[tab][id] = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
    document.dispatchEvent(new CustomEvent('vh:progress'));
    return !!store[tab][id];
  }
  function count(tab) { return Object.keys(store[tab] || {}).length; }

  /* ---------- الصوت ---------- */
  var unlocked = false;
  function unlockOnce() {
    if (unlocked) return; unlocked = true;
    if (window.VHSpeech) VHSpeech.unlock();
  }
  document.addEventListener('pointerdown', unlockOnce, { once: true });
  document.addEventListener('keydown', unlockOnce, { once: true });

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-speak]');
    if (!b) return;
    var txt = b.getAttribute('data-speak');
    var rate = parseFloat(b.getAttribute('data-rate') || '0.9');
    if (!window.VHSpeech) return;
    if (b.classList.contains('playing')) { VHSpeech.stop(); document.querySelectorAll('.playing').forEach(function (x) { x.classList.remove('playing'); }); return; }
    document.querySelectorAll('.playing').forEach(function (x) { x.classList.remove('playing'); });
    b.classList.add('playing');
    VHSpeech.speak(txt, { rate: rate }).then(function (r) {
      b.classList.remove('playing');
      if (!r.ok) {
        var note = document.getElementById('ttsNote');
        if (note) { note.hidden = false; }
      }
    });
  });

  function ttsNote() {
    return '<div id="ttsNote" hidden style="margin-top:10px;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.8;' +
      'border:1px solid rgba(251,191,36,.35);background:rgba(251,191,36,.1);color:#ffe0ad">' +
      'جهازك مافيهوش صوت إنجليزي مثبّت. من إعدادات الجهاز: iOS → Accessibility ← Spoken Content ← Voices ← English · ' +
      'أندرويد → Settings ← Text-to-speech ← تثبيت بيانات الصوت. النطق المكتوب والـIPA شغالين عادي.</div>';
  }

  window.VH = { svg: svg, esc: esc, ring: ring, saved: saved, toggle: toggle, count: count, ttsNote: ttsNote, ICONS: ICONS };
})();
