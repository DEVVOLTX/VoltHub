/* ============================================================
   VoltHub — dl.js · مدير التحميل
   أداة واحدة بشاشات: التنزيلات · لاقط الروابط · قياس السرعة ·
   المحفوظات · الإعدادات.

   كل حاجة هنا حقيقية:
   • قياس السرعة: بينزّل ملف من speed.cloudflare.com (أو من سيرفر
     الموقع لو الاتصال بيه اتمنع) وبيحسب السرعة من البايتات اللي
     وصلت فعلًا. الپينج من زمن الرد، والرفع من POST حقيقي.
   • لاقط الروابط: بيقرا /api/grab (دالة على Vercel) اللي بتحضر
     الصفحة على السيرفر وبتطلّع منها لينكات m3u8 / mp4 / m4a.
   • التحميل المباشر: fetch بحقول + Range، شريط تقدم حقيقي،
     إيقاف واستكمال من نفس النقطة.
   • magnet و m3u8 و يوتيوب: مفيش تحميل جوه المتصفح، فبيتعرضوا
     بحالة «محتاج برنامج» مع نسخ اللينك — مش زرار وهمي.

   بيتحمّل بعد tools.js وقبل app.js، ويسجّل نفسه في سجل الأدوات.
   ============================================================ */
(function () {
  'use strict';

  var CF = 'https://speed.cloudflare.com';
  var K_SET = 'volthub.dlm.set.v1';
  var K_HIST = 'volthub.dlm.hist.v1';
  var K_SAVED = 'volthub.dlm.saved.v1';

  /* ---------- أدوات مساعدة ---------- */
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function el(h) { var t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; }
  function q(root, s) { return root.querySelector(s); }
  function qa(root, s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }

  function sizeOf(n) {
    if (!isFinite(n) || n <= 0) return '—';
    if (n < 1024) return n + ' B';
    if (n < 1048576) return Math.round(n / 1024) + ' KB';
    if (n < 1073741824) return (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + ' MB';
    return (n / 1073741824).toFixed(2) + ' GB';
  }
  function secsOf(s) {
    if (!isFinite(s) || s <= 0) return '—';
    if (s < 60) return (s < 10 ? s.toFixed(1) : String(Math.round(s))) + 's';
    var m = Math.floor(s / 60), r = Math.round(s % 60);
    if (m < 60) return m + 'm ' + (r ? r + 's' : '');
    return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
  }
  function nameOf(url, kind) {
    var s = String(url || '');
    if (/^magnet:/i.test(s)) {
      var dn = /[?&]dn=([^&]+)/i.exec(s);
      if (dn) { try { return decodeURIComponent(dn[1].replace(/\+/g, ' ')); } catch (e) { return dn[1]; } }
      return 'ملف تورنت';
    }
    try {
      var u = new URL(s);
      var host = u.hostname.replace(/^www\./, '');
      if (kind === 'stream') {
        var v = u.searchParams.get('v');
        return host + (v ? ' · ' + v : (u.pathname && u.pathname !== '/' ? ' · ' + decodeURIComponent(u.pathname.slice(1)) : ''));
      }
      var last = decodeURIComponent((u.pathname.split('/').filter(Boolean).pop() || ''));
      return last || host || 'ملف';
    } catch (e) { return 'ملف'; }
  }
  function kindOf(url) {
    var s = String(url || '').trim();
    if (/^magnet:/i.test(s)) return 'magnet';
    if (!/^https?:\/\//i.test(s)) return 'bad';
    var host = '', path = s;
    try { var u = new URL(s); host = u.hostname.toLowerCase(); path = u.pathname + u.search; } catch (e) {}
    if (/(^|\.)(youtube\.com|youtu\.be|vimeo\.com|dailymotion\.com|tiktok\.com|instagram\.com|facebook\.com|fb\.watch)$/.test(host)) return 'stream';
    if (/\.(m3u8|mpd)(\?|$)/i.test(path)) return 'hls';
    return 'file';
  }
  var TYPE_TAG = { m3u8: 'M3U8', mpd: 'MPD', mp4: 'MP4', m4a: 'M4A', webm: 'WEBM', mp3: 'MP3', mov: 'MOV', zip: 'ZIP', iso: 'ISO', rar: 'RAR', '7z': '7Z', pdf: 'PDF' };
  function typeTag(url, kind) {
    if (kind === 'hls') return 'M3U8';
    if (kind === 'magnet') return 'MAGNET';
    if (kind === 'stream') return 'YT';
    var m = /\.([a-z0-9]{2,5})(?:\?|#|$)/i.exec(String(url || ''));
    var e = m ? m[1].toLowerCase() : '';
    return TYPE_TAG[e] || (kind === 'magnet' ? 'MAGNET' : e ? e.toUpperCase() : 'FILE');
  }

  /* ---------- توحيد اللينك: عشان نفس التحميل ما يتكررش ---------- */
  var TRACK = /^(si|t|feature|pp|ab_channel|list|index|utm_[a-z0-9_]+|fbclid|gclid|igshid|igsh|mibextid|ref|ref_src|ref_url|spm|trk|trk_origin|_r|_t|share|share_id)$/i;

  function normKey(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    if (/^magnet:/i.test(s)) {
      var xt = /xt=urn:btih:([a-z0-9]+)/i.exec(s);
      return xt ? 'magnet:' + xt[1].toLowerCase() : s.toLowerCase();
    }
    var u;
    try { u = new URL(s); } catch (e) { return s.toLowerCase(); }
    var host = u.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
    var path = u.pathname.replace(/\/+$/, '') || '/';

    /* يوتيوب بكل أشكاله شكل واحد: youtu.be/ID · watch?v=ID · m. · shorts · embed · live */
    if (/^(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(host)) {
      var id = '';
      if (host === 'youtu.be') id = path.slice(1).split('/')[0];
      else if (u.searchParams.get('v')) id = u.searchParams.get('v');
      else {
        var m = /^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{6,})/.exec(path);
        if (m) id = m[1];
      }
      if (id) return 'yt:' + id.toLowerCase();
    }

    /* أي لينك تاني: نشيل باراميترات التتبع بس، والباقي بنرتبه */
    var keep = [];
    u.searchParams.forEach(function (v, k) { if (!TRACK.test(k)) keep.push([k, v]); });
    keep.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
    var qs = keep.map(function (p) { return encodeURIComponent(p[0]) + '=' + encodeURIComponent(p[1]); }).join('&');
    return host + path + (qs ? '?' + qs : '');
  }

  function findByKey(key) {
    if (!key) return null;
    for (var i = 0; i < items.length; i++) {
      if (!items[i].key) items[i].key = normKey(items[i].url);
      if (items[i].key === key) return items[i];
    }
    return null;
  }

  /* لمحة على الكارت الموجود بدل ما نضيف كارت متطابق */
  function flash(it) {
    var r = refs[it.id];
    if (!r || !r.card) return;
    var c = r.card;
    try { c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    c.style.transition = 'box-shadow .3s';
    c.style.boxShadow = '0 0 0 2px var(--accent, #38e1ff)';
    setTimeout(function () { c.style.boxShadow = ''; }, 900);
  }

  var NEED = {
    magnet: {
      badge: 'محتاج برنامج',
      msg: 'لينكات magnet مش بتتنزّل جوه المتصفح. انسخ اللينك وافتحه في برنامج تورنت زي qBittorrent أو Transmission على الكمبيوتر، أو Flud على الموبايل.'
    },
    hls: {
      badge: 'محتاج برنامج',
      msg: 'روابط M3U8 / HLS مش ملف واحد — دي قايمة أجزاء، والمتصفح بيعرضها بس مش بينزّلها كاملة. شغّلها في VLC، أو نزّلها بـ yt-dlp أو ffmpeg.'
    },
    stream: {
      badge: 'محتاج برنامج',
      msg: 'الصفحة دي مش بتدّي ملف مباشر. نزّل الفيديو بـ yt-dlp على الكمبيوتر، أو Seal / Snaptube على الموبايل.'
    }
  };

  /* ---------- الإعدادات ---------- */
  var settings = Object.assign({ size: 10, conc: 2, autoClear: false }, jget(K_SET, {}));
  function saveSettings() { jset(K_SET, settings); }

  /* ---------- الحالة ---------- */
  var items = [];
  var seq = 0;
  var refs = {};
  var root = null;
  var grabbed = [];
  var saved = jget(K_SAVED, []);
  var hist = jget(K_HIST, []);
  var busySpeed = false;
  var busyGrab = false;

  function toast(msg) {
    if (!root) return;
    var n = q(root, '#dlmNote');
    if (!n) return;
    n.innerHTML = msg;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { if (n) n.innerHTML = ''; }, 6000);
  }

  /* ============================================================
     1) محرّك التحميل
     ============================================================ */
  function addUrl(url, label) {
    url = String(url || '').trim();
    if (!url) { toast('الصق لينك الأول.'); return null; }
    var kind = kindOf(url);
    if (kind === 'bad') {
      toast('اللينك لازم يبدأ بـ <b>http</b> أو <b>https</b> أو <b>magnet:</b>');
      return null;
    }

    var key = normKey(url);
    var dup = findByKey(key);
    if (dup) {
      /* العنصر القديم فشل؟ ده مش تكرار — ده إعادة محاولة مقصودة */
      if (dup.status === 'error') {
        dup.url = url; dup.kind = kind;
        if (label) dup.name = label;
        dup.got = 0; dup.total = 0; dup.speed = 0; dup.chunks = []; dup.msg = '';
        dup.status = 'paused';
        renderList();
        flash(dup);
        start(dup, false);
        toast('اللينك ده كان فشل — بجرّبه تاني: <b>' + esc(dup.name) + '</b>');
        return dup;
      }
      /* موقوف بإيد المستخدم؟ نكمّله بدل ما نضيف واحد جديد */
      if (dup.status === 'paused') {
        start(dup, dup.got > 0);
        flash(dup);
        toast('اللينك ده موجود وموقوف — كمّلت التحميل بدل ما أكرره.');
        return dup;
      }
      /* موجود خلاص: مفيش إضافة، بس نوري الكارت القديم */
      flash(dup);
      if (dup.status === 'done') toast('اللينك ده متحمّل خلاص في القايمة.');
      else if (dup.status === 'active' || dup.status === 'queued') toast('اللينك ده بينزل خلاص — مش هضيفه تاني.');
      else toast('اللينك ده موجود في القايمة خلاص.');
      return null;
    }

    var it = {
      id: ++seq,
      url: url,
      key: key,
      name: label || nameOf(url, kind),
      kind: kind,
      status: kind === 'file' ? 'queued' : 'need',
      got: 0, total: 0, speed: 0, chunks: [], ctrl: null, msg: ''
    };
    items.unshift(it);
    renderList();
    if (it.status === 'queued') pump();
    return it;
  }

  function activeCount() {
    return items.filter(function (i) { return i.status === 'active'; }).length;
  }

  function pump() {
    var room = Math.max(1, settings.conc) - activeCount();
    var waiting = items.filter(function (i) { return i.status === 'queued'; }).reverse();
    for (var i = 0; i < waiting.length && room > 0; i++) { room--; start(waiting[i], false); }
  }

  function fail(it, why, code) {
    it.speed = 0;
    if (why === 'cors') {
      it.status = 'external';
      it.msg = 'المتصفح مش قادر يقرا الملف من السيرفر ده (السيرفر مش سامح بالوصول من مواقع تانية). مش هقدر أقيس التقدم، بس زرار «افتح التنزيل» بينزّله عادي من المتصفح نفسه.';
    } else if (why === 'http') {
      it.status = 'error';
      it.msg = 'السيرفر رجّع <b>' + code + '</b> — اللينك ممكن يكون قديم أو محتاج تسجيل دخول.';
    } else {
      it.status = 'error';
      it.msg = 'الاتصال اتقطع قبل ما الملف يخلص. جرّب «كمّل» تاني.';
    }
    renderList();
    pump();
  }

  async function start(it, resume) {
    if (it.status === 'active') return;
    it.ctrl = new AbortController();
    it.msg = '';
    if (!resume) { it.got = 0; it.total = 0; it.chunks = []; }
    it.status = 'active';
    it.speed = 0;
    renderList();

    var headers = {};
    if (resume && it.got > 0) headers.Range = 'bytes=' + it.got + '-';

    var res;
    try {
      res = await fetch(it.url, {
        signal: it.ctrl.signal,
        headers: headers,
        cache: 'no-store',
        mode: 'cors',
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
      });
    } catch (e) {
      if (it.ctrl.signal.aborted) { it.status = 'paused'; renderList(); pump(); return; }
      fail(it, 'cors');
      return;
    }
    if (!res.ok && res.status !== 206) { fail(it, 'http', res.status); return; }
    if (res.status !== 206) { it.got = 0; it.chunks = []; }
    var len = parseInt(res.headers.get('content-length') || '0', 10);
    it.total = len > 0 ? it.got + len : 0;
    var type = res.headers.get('content-type') || 'application/octet-stream';

    var last = performance.now(), lastB = it.got;
    try {
      if (!res.body || !res.body.getReader) {
        var buf = await res.arrayBuffer();
        it.chunks.push(new Uint8Array(buf));
        it.got += buf.byteLength;
      } else {
        var reader = res.body.getReader();
        for (;;) {
          var r = await reader.read();
          if (r.done) break;
          it.chunks.push(r.value);
          it.got += r.value.byteLength;
          var now = performance.now();
          if (now - last > 400) {
            it.speed = (it.got - lastB) / ((now - last) / 1000);
            last = now; lastB = it.got;
            tick(it);
          }
        }
      }
    } catch (e) {
      if (it.ctrl.signal.aborted) { it.speed = 0; it.status = 'paused'; renderList(); pump(); return; }
      fail(it, 'net');
      return;
    }
    finish(it, type);
  }

  function finish(it, type) {
    it.speed = 0;
    if (!it.total) it.total = it.got;
    it.status = 'done';
    try {
      var blob = new Blob(it.chunks, { type: type });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = it.name || 'download';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      it.chunks = [];
    } catch (e) {
      it.status = 'error';
      it.msg = 'الملف وصل بس المتصفح رفض يحفظه (حجم كبير أو ذاكرة قليلة). جرّب «افتح التنزيل».';
    }
    remember(it.url, it.name);
    renderList();
    pump();
    if (settings.autoClear) {
      setTimeout(function () {
        items = items.filter(function (x) { return x.id !== it.id; });
        renderList();
      }, 2500);
    }
  }

  function stop(it) {
    if (it.ctrl) { try { it.ctrl.abort(); } catch (e) {} }
    it.speed = 0;
    it.status = 'paused';
    renderList();
    pump();
  }

  function drop(it) {
    if (it.ctrl) { try { it.ctrl.abort(); } catch (e) {} }
    items = items.filter(function (x) { return x.id !== it.id; });
    renderList();
    pump();
  }

  function tick(it) {
    var r = refs[it.id];
    if (!r) return;
    var pct = it.total ? Math.min(100, it.got / it.total * 100) : 0;
    if (r.bar) r.bar.style.width = pct.toFixed(1) + '%';
    if (r.pct) r.pct.textContent = it.total ? Math.round(pct) + '%' : '…';
    if (r.got) r.got.textContent = sizeOf(it.got) + (it.total ? ' / ' + sizeOf(it.total) : '');
    if (r.meta) r.meta.innerHTML = metaLine(it);
  }

  function metaLine(it) {
    if (it.status === 'done') return '<span class="dlm-badge ok">خلص</span><i>·</i><bdi>' + sizeOf(it.total) + '</bdi>';
    if (it.status === 'active') {
      var speed = it.speed > 0 ? (it.speed / 1048576).toFixed(1) + ' MB/s' : '…';
      var eta = (it.speed > 0 && it.total) ? secsOf((it.total - it.got) / it.speed) : '—';
      return '<bdi>' + speed + '</bdi><i>·</i>فاضل <bdi>' + eta + '</bdi>';
    }
    if (it.status === 'paused') return '<span class="dlm-badge warn">واقف</span>';
    if (it.status === 'queued') return 'في الانتظار';
    if (it.status === 'need') return '<span class="dlm-badge warn">محتاج برنامج</span>';
    if (it.status === 'external') return '<span class="dlm-badge warn">هينزل من المتصفح</span>';
    if (it.status === 'error') return '<span class="dlm-badge err">فشل</span>';
    return '';
  }

  function stats() {
    var done = 0, run = 0, speed = 0;
    items.forEach(function (i) {
      if (i.status === 'done') done++;
      if (i.status === 'active') { run++; speed += i.speed; }
    });
    var a = q(root, '#stDone'), b = q(root, '#stRun'), c = q(root, '#stSpeed');
    if (a) a.textContent = done;
    if (b) b.textContent = run;
    if (c) c.textContent = (speed / 1048576).toFixed(1) + ' MB/s';
    var clr = q(root, '#dlmClear');
    if (clr) clr.disabled = done === 0;
  }

  /* ============================================================
     2) رسم كارت التنزيل
     ============================================================ */
  var IC = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M9.5 5.5v13M14.5 5.5v13"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
    restart: '<svg viewBox="0 0 24 24"><path d="M4.2 12a7.8 7.8 0 1 0 3-6.1"/><path d="M4 4.6V9h4.4"/></svg>',
    open: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-8.5 8.5"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6a2.5 2.5 0 0 0-2.5 2.5V13"/></svg>'
  };

  function cardHTML(it) {
    var need = it.status === 'need';
    var isFile = !need;
    var circle = '';
    if (isFile) {
      var icon = IC.play, cls = '';
      if (it.status === 'active') { icon = IC.pause; cls = 'pause'; }
      else if (it.status === 'external') { icon = IC.open; }
      else if (it.status === 'done') { icon = IC.play; }
      circle = '<button type="button" class="dlm-play ' + cls + '" data-a="toggle" aria-label="تشغيل أو إيقاف">' + icon + '</button>';
    } else {
      circle = '<div class="dlm-type">' + esc(typeTag(it.url, it.kind)) + '</div>';
    }

    var acts = '<button type="button" class="dlm-act x" data-a="drop" aria-label="شيل من القايمة">' + IC.x + '</button>';
    if (isFile && (it.status === 'active' || it.status === 'paused' || it.status === 'error')) {
      acts += '<button type="button" class="dlm-act" data-a="restart" aria-label="ابدأ من الأول">' + IC.restart + '</button>';
    }

    var pct = it.total ? Math.min(100, it.got / it.total * 100) : (it.status === 'done' ? 100 : 0);
    var bar = need ? '' : '<div class="dlm-bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>'
      + '<div class="dlm-foot"><b>' + (it.total ? Math.round(pct) + '%' : (it.status === 'done' ? '100%' : '…')) + '</b>'
      + '<span>' + sizeOf(it.got) + (it.total ? ' / ' + sizeOf(it.total) : '') + '</span></div>';

    var msg = '';
    if (need && NEED[it.kind]) msg = '<p class="dlm-msg">' + NEED[it.kind].msg + '</p>';
    else if (it.msg) msg = '<p class="dlm-msg">' + it.msg + '</p>';

    var tools = '';
    if (need) {
      tools = '<div class="dlm-item-tools"><button type="button" class="dlm-mini grad" data-a="copy">انسخ اللينك</button></div>';
    } else if (it.status === 'external') {
      tools = '<div class="dlm-item-tools"><button type="button" class="dlm-mini grad" data-a="open">افتح التنزيل</button>'
        + '<button type="button" class="dlm-mini" data-a="copy">انسخ اللينك</button></div>';
    } else if (it.status === 'error') {
      tools = '<div class="dlm-item-tools"><button type="button" class="dlm-mini" data-a="copy">انسخ اللينك</button></div>';
    }

    var nameCls = /[\u0600-\u06FF]/.test(it.name) ? ' ar' : '';

    return '<article class="dlm-item" data-s="' + it.status + '" data-id="' + it.id + '">'
      + circle
      + '<div class="dlm-item-main">'
      + '<h3 class="dlm-item-name' + nameCls + '" title="' + esc(it.name) + '">' + esc(it.name) + '</h3>'
      + '<p class="dlm-item-meta">' + metaLine(it) + '</p>'
      + '</div>'
      + '<div class="dlm-acts">' + acts + '</div>'
      + bar + msg + tools
      + '</article>';
  }

  function renderList() {
    if (!root) return;
    var list = q(root, '#dlmList');
    if (!list) return;
    refs = {};
    if (!items.length) {
      list.innerHTML = '<div class="dlm-empty"><b>مفيش تنزيلات لسه</b>'
        + 'الصق لينك فوق. mp4 / zip / iso بينزلوا هنا بشريط تقدم حقيقي.<br>'
        + 'magnet و m3u8 و يوتيوب بيظهر «محتاج برنامج» بنص واضح — من غير زرار وهمي.</div>';
      stats();
      return;
    }
    list.innerHTML = '';
    items.forEach(function (it) {
      var node = el(cardHTML(it));
      refs[it.id] = {
        card: node,
        bar: q(node, '.dlm-bar i'),
        pct: q(node, '.dlm-foot b'),
        got: q(node, '.dlm-foot span'),
        meta: q(node, '.dlm-item-meta')
      };
      list.appendChild(node);
      tick(it);
    });
    stats();
  }

  function onListClick(e) {
    var btn = e.target.closest('[data-a]');
    if (!btn) return;
    var card = e.target.closest('.dlm-item');
    if (!card) return;
    var id = parseInt(card.getAttribute('data-id'), 10);
    var it = items.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    var a = btn.getAttribute('data-a');
    if (a === 'drop') drop(it);
    else if (a === 'stop') stop(it);
    else if (a === 'restart') {
      if (it.ctrl) { try { it.ctrl.abort(); } catch (e) {} }
      it.chunks = []; it.got = 0; it.total = 0; it.status = 'paused';
      start(it, false);
    }
    else if (a === 'resume') { if (it.status === 'error') { it.chunks = []; it.got = 0; } start(it, it.got > 0); }
    else if (a === 'toggle') {
      if (it.status === 'active') stop(it);
      else if (it.status === 'paused' || it.status === 'error') start(it, it.got > 0);
      else if (it.status === 'done') { it.chunks = []; it.got = 0; it.total = 0; start(it, false); }
      else if (it.status === 'external') openExternal(it);
      else if (it.status === 'queued') stop(it);
    }
    else if (a === 'copy') copyText(it.url);
    else if (a === 'open') openExternal(it);
  }

  function openExternal(it) {
    var w = window.open(it.url, '_blank', 'noopener');
    if (!w) toast('المتصفح منع فتح تاب جديد — دوس على «انسخ اللينك» والصقه في تاب.');
  }

  function copyText(txt) {
    var done = function () { toast('اتنسخ ✓'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(function () { legacyCopy(txt, done); });
    } else legacyCopy(txt, done);
  }
  function legacyCopy(txt, done) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-100px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('مش عارف أنسخ — انسخه بالإيد من التاب.'); }
    ta.remove();
  }

  /* ============================================================
     3) الهيكل
     ============================================================ */
  var TABS = [
    { id: 'dl', label: 'التنزيلات', svg: '<path d="M12 3v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4 17.5V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1.5"/>' },
    { id: 'grab', label: 'لاقط الروابط', svg: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>' },
    { id: 'speed', label: 'السرعة', svg: '<path d="M4.5 18a9 9 0 1 1 15 0"/><path d="m12 14 4.2-4.2"/>' },
    { id: 'saved', label: 'المحفوظات', svg: '<path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.5L5.5 20.5v-16a1 1 0 0 1 1-1z"/>' },
    { id: 'set', label: 'الإعدادات', svg: '<path d="M4 7h9M17 7h3M4 12h4M12 12h8M4 17h9M17 17h3"/><circle cx="15" cy="7" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="15" cy="17" r="2"/>' }
  ];

  function shell() {
    return ''
      + '<div class="dlm" data-tab="dl">'
      + '  <div class="dlm-top">'
      + '    <a class="back" href="#/">→ الرئيسية</a>'
      + '    <h1>مدير التحميل</h1>'
      + '    <div class="dlm-top-sub">شغال في المتصفح<br>من غير أي رفع لسيرفر</div>'
      + '  </div>'

      /* ---------- شاشة التنزيلات ---------- */
      + '  <section class="dlm-panel on" data-p="dl">'
      + '    <div class="dlm-card dlm-add">'
      + '      <div class="dlm-add-h"><b>إضافة لينك</b></div>'
      + '      <div class="dlm-add-row">'
      + '        <button type="button" class="dlm-go" id="dlmAddBtn" aria-label="أضف اللينك"><svg viewBox="0 0 24 24"><path d="M12 4v13M6 11l6 6 6-6"/></svg></button>'
      + '        <div class="dlm-inwrap">'
      + '          <svg viewBox="0 0 24 24"><rect x="8" y="3" width="8" height="4" rx="1.5"/><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/></svg>'
      + '          <input class="dlm-in" id="dlmInput" type="text" inputmode="url" autocomplete="off" spellcheck="false" dir="auto" placeholder="الصق لينك فيديو، ملف، أو magnet">'
      + '        </div>'
      + '      </div>'
      + '      <div class="dlm-chips">'
      + '        <button type="button" class="dlm-chip" data-hint="magnet">magnet <svg viewBox="0 0 24 24"><path d="M6 4v8a6 6 0 0 0 12 0V4M6 8h4M14 8h4"/></svg></button>'
      + '        <button type="button" class="dlm-chip v" data-hint="hls">M3U8 / HLS <svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="m10 10 4 2-4 2z"/></svg></button>'
      + '        <button type="button" class="dlm-chip" data-hint="stream">YouTube <svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="4"/><path d="m11 9.5 4 2.5-4 2.5z"/></svg></button>'
      + '        <button type="button" class="dlm-chip v" data-hint="file">MP4 / ZIP / ISO <svg viewBox="0 0 24 24"><path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h4l2 2h7A1.5 1.5 0 0 1 20 9.5v8A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"/></svg></button>'
      + '      </div>'
      + '      <p class="dlm-add-note" id="dlmNote"></p>'
      + '    </div>'
      + '    <div class="dlm-stats">'
      + '      <div class="dlm-stat"><div class="dlm-stat-i"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8.4 12.2 2.4 2.4 4.8-5.2"/></svg></div><div class="dlm-stat-n" id="stDone">0</div><div class="dlm-stat-l">خلص</div></div>'
      + '      <div class="dlm-stat"><div class="dlm-stat-i"><svg viewBox="0 0 24 24"><path d="M13 2.5 5 13.5h5.5l-1 8L18 10.5h-5.5z"/></svg></div><div class="dlm-stat-n" id="stRun">0</div><div class="dlm-stat-l">شغال</div></div>'
      + '      <div class="dlm-stat on"><div class="dlm-stat-i"><svg viewBox="0 0 24 24"><path d="M4.5 18a9 9 0 1 1 15 0"/><path d="m12 14 4.2-4.2"/></svg></div><div class="dlm-stat-n" id="stSpeed">0 MB/s</div><div class="dlm-stat-l">السرعة</div></div>'
      + '    </div>'
      + '    <div class="dlm-sec"><h2>التنزيلات</h2><button type="button" id="dlmClear" disabled>مسح المكتمل</button></div>'
      + '    <div class="dlm-list" id="dlmList"></div>'
      + '  </section>'

      /* ---------- شاشة لاقط الروابط ---------- */
      + '  <section class="dlm-panel" data-p="grab">'
      + '    <div class="dlm-card">'
      + '      <div class="dlm-add-h"><b>لاقط الروابط</b></div>'
      + '      <p class="dlm-add-note" style="margin:0 0 10px">الصق لينك صفحة (مش ملف). السيرفر بيجيب الصفحة ويطلّع منها لينكات <b>m3u8</b> و <b>mp4</b> و <b>m4a</b>. محتاج الموقع يكون شغال على السيرفر — لو فاتح الملف من جهازك، اللاقط مش هيشتغل.</p>'
      + '      <form class="dlm-grab-form" id="dlmGrabForm">'
      + '        <input class="dlm-in" id="dlmGrabUrl" type="text" inputmode="url" autocomplete="off" spellcheck="false" dir="ltr" placeholder="https://example.com/video/123">'
      + '        <button type="submit" id="dlmGrabBtn">التقط</button>'
      + '      </form>'
      + '      <p class="dlm-grab-state" id="dlmGrabState">لسه مفيش حاجة. جرّب لينك صفحة فيها فيديو.</p>'
      + '    </div>'
      + '    <div class="dlm-grab-head"><h2>روابط اتلقطت</h2><span class="dlm-count" id="dlmGrabCount">0</span></div>'
      + '    <div id="dlmGrabList"></div>'
      + '  </section>'

      /* ---------- شاشة قياس السرعة ---------- */
      + '  <section class="dlm-panel" data-p="speed">'
      + '    <div class="dlm-card dlm-speed-wrap">'
      + '      <div class="dlm-ring">'
      + '        <svg viewBox="0 0 230 230" aria-hidden="true">'
      + '          <defs><linearGradient id="dlmRingGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00d4e8"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs>'
      + '          <circle class="trk" cx="115" cy="115" r="98"/>'
      + '          <circle class="val" id="dlmRingVal" cx="115" cy="115" r="98" stroke-dasharray="615.75" stroke-dashoffset="615.75"/>'
      + '        </svg>'
      + '        <div class="dlm-ring-in"><div class="dlm-ring-n" id="dlmSpeedNum">0</div><div class="dlm-ring-u">ميجابت/ث</div></div>'
      + '      </div>'
      + '      <button type="button" class="dlm-big" id="dlmSpeedGo">قياس تاني</button>'
      + '      <div class="dlm-speed-cards">'
      + '        <div class="dlm-speed-card"><span>الپينج</span><b id="dlmPing">—</b><i>ms</i></div>'
      + '        <div class="dlm-speed-card"><span>الرفع</span><b id="dlmUp">—</b><i>Mbps</i></div>'
      + '        <div class="dlm-speed-card"><span>التنزيل</span><b id="dlmDown">—</b><i>Mbps</i></div>'
      + '      </div>'
      + '      <p class="dlm-add-note" id="dlmSpeedNote" style="text-align:center;margin:2px 0 0">بينزّل ملف اختبار حقيقي ويقيس اللي وصل. الرقم بيختلف عن سرعة الخط على حسب السيرفر والواي فاي.</p>'
      + '    </div>'
      + '    <div class="dlm-hist"><h3>آخر القياسات</h3><div id="dlmHistList"></div></div>'
      + '  </section>'

      /* ---------- شاشة المحفوظات ---------- */
      + '  <section class="dlm-panel" data-p="saved">'
      + '    <div class="dlm-sec"><h2>لينكات محفوظة</h2><button type="button" id="dlmSavedClear">مسح الكل</button></div>'
      + '    <div id="dlmSavedList"></div>'
      + '  </section>'

      /* ---------- شاشة الإعدادات ---------- */
      + '  <section class="dlm-panel" data-p="set">'
      + '    <div class="dlm-set-row"><div><div class="dlm-set-t">حجم ملف اختبار السرعة</div><div class="dlm-set-d">ملف أكبر = رقم أدق، بس بياخد وقت أطول.</div></div>'
      + '      <div class="dlm-seg" data-set="size"><button type="button" data-v="5">5 MB</button><button type="button" data-v="10">10 MB</button><button type="button" data-v="25">25 MB</button></div></div>'
      + '    <div class="dlm-set-row"><div><div class="dlm-set-t">أقصى عدد تنزيلات في نفس الوقت</div><div class="dlm-set-d">الباقي بيستنى في الطابور.</div></div>'
      + '      <div class="dlm-seg" data-set="conc"><button type="button" data-v="1">1</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button></div></div>'
      + '    <div class="dlm-set-row"><div><div class="dlm-set-t">مسح المكتمل تلقائيًا</div><div class="dlm-set-d">بعد ما الملف ينزل، بيتشال من القايمة لوحده.</div></div>'
      + '      <div class="dlm-seg" data-set="autoClear"><button type="button" data-v="1">شغال</button><button type="button" data-v="0">واقف</button></div></div>'
      + '    <div class="dlm-set-row"><div><div class="dlm-set-t">بيانات الأداة</div><div class="dlm-set-d">الإعدادات والمحفوظات وآخر القياسات — متخزنة على جهازك بس.</div></div>'
      + '      <div class="dlm-seg"><button type="button" id="dlmWipe">امسح كل حاجة</button></div></div>'
      + '  </section>'

      /* ---------- التاب بار ---------- */
      + '  <nav class="dlm-tabs" role="tablist">'
      + TABS.map(function (t, i) {
        return '<button type="button" class="dlm-tab' + (i === 0 ? ' on' : '') + '" data-tab="' + t.id + '" role="tab" aria-selected="' + (i === 0) + '">'
          + '<svg viewBox="0 0 24 24">' + t.svg + '</svg><span>' + t.label + '</span></button>';
      }).join('')
      + '  </nav>'
      + '</div>';
  }

  /* ============================================================
     4) لاقط الروابط
     ============================================================ */
  function renderGrab(state, list) {
    var st = q(root, '#dlmGrabState'), box = q(root, '#dlmGrabList'), cnt = q(root, '#dlmGrabCount');
    if (st) {
      st.className = 'dlm-grab-state' + (state && state.err ? ' err' : '');
      st.innerHTML = state ? state.text : 'لسه مفيش حاجة. جرّب لينك صفحة فيها فيديو.';
    }
    if (cnt) cnt.textContent = (list || []).length;
    if (!box) return;
    if (!list || !list.length) { box.innerHTML = ''; return; }
    box.innerHTML = list.map(function (l, i) {
      var kind = l.kind || kindOf(l.url);
      var need = kind === 'hls' || kind === 'magnet' || kind === 'stream';
      return '<div class="dlm-grab-item" data-i="' + i + '">'
        + '<div class="dlm-type">' + esc(typeTag(l.url, kind)) + '</div>'
        + '<div>'
        + '  <p class="dlm-grab-name" title="' + esc(l.url) + '">' + esc(l.name || nameOf(l.url)) + '</p>'
        + '  <p class="dlm-grab-sub">' + esc(kind === 'hls' ? 'M3U8 / HLS' : kind === 'magnet' ? 'magnet' : 'ملف مباشر')
        + ' · ' + (l.size ? sizeOf(l.size) : 'الحجم مش معروف') + '</p>'
        + '  <div class="dlm-grab-acts">'
        + (need
          ? '<button type="button" class="dlm-mini" data-g="need">محتاج برنامج</button>'
          : '<button type="button" class="dlm-mini grad" data-g="dl">تحميل</button>')
        + '    <button type="button" class="dlm-mini" data-g="copy">انسخ</button>'
        + '  </div>'
        + '</div>'
        + '</div>';
    }).join('');
  }

  async function grab(pageUrl) {
    pageUrl = String(pageUrl || '').trim();
    if (!/^https?:\/\//i.test(pageUrl)) {
      renderGrab({ err: true, text: 'لازم لينك صفحة كامل يبدأ بـ http أو https.' }, grabbed);
      return;
    }
    if (busyGrab) return;
    busyGrab = true;
    var btn = q(root, '#dlmGrabBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'بيجيب…'; }
    renderGrab({ text: 'بجيب الصفحة وأدوّر على لينكات الميديا…' }, grabbed);
    try {
      var res = await fetch('/api/grab?url=' + encodeURIComponent(pageUrl), { cache: 'no-store' });
      var json = null;
      try { json = await res.json(); } catch (e) { json = null; }
      if (!json) throw new Error('السيرفر رجّع ' + res.status + ' — اللاقط محتاج الموقع يكون شغال على Vercel.');
      if (json.ok === false) throw new Error(json.message || 'مش عارف أفتح الصفحة دي.');
      grabbed = json.links || [];
      if (!grabbed.length) {
        renderGrab({ err: true, text: 'الصفحة فتحت (' + esc(json.page && json.page.title ? json.page.title : pageUrl) + ') بس مفيش لينكات m3u8 أو mp4 أو m4a ظاهرة في الـHTML. بعض المواقع بتحمّل الفيديو بالجافاسكريبت، واللاقط مش بينفّذ جافاسكريبت.' }, []);
        return;
      }
      renderGrab({ text: 'لقيت <b>' + grabbed.length + '</b> لينك في «' + esc(json.page && json.page.title ? json.page.title : pageUrl) + '».' }, grabbed);
    } catch (e) {
      var msg = String(e && e.message || e);
      if (/Failed to fetch|NetworkError|load failed/i.test(msg)) msg = 'مش قادر أوصل لـ /api/grab. لو الموقع مفتوح من جهازك (ملف محلي) اللاقط مش بيشتغل — لازم النسخة اللي على Vercel.';
      renderGrab({ err: true, text: msg }, grabbed);
    } finally {
      busyGrab = false;
      if (btn) { btn.disabled = false; btn.textContent = 'التقط'; }
    }
  }

  function onGrabClick(e) {
    var b = e.target.closest('[data-g]');
    if (!b) return;
    var row = e.target.closest('[data-i]');
    if (!row) return;
    var l = grabbed[parseInt(row.getAttribute('data-i'), 10)];
    if (!l) return;
    var a = b.getAttribute('data-g');
    if (a === 'copy') copyText(l.url);
    else if (a === 'need') {
      addUrl(l.url, l.name);
      switchTab('dl');
    } else if (a === 'dl') {
      var it = addUrl(l.url, l.name);
      switchTab('dl');
      if (it) toast('بدأ التحميل: <b>' + esc(it.name) + '</b>');
    }
  }

  /* ============================================================
     5) قياس السرعة
     ============================================================ */
  var RING_C = 615.75;
  var ringMax = 200;
  function ringScale(v) { return v <= 200 ? 200 : v <= 500 ? 500 : v <= 1000 ? 1000 : v <= 2000 ? 2000 : 5000; }
  function setRing(mbpsVal, rescale) {
    var v = q(root, '#dlmRingVal');
    if (!v) return;
    if (rescale) ringMax = ringScale(mbpsVal || 0);
    var pct = Math.max(0, Math.min(1, (mbpsVal || 0) / ringMax));
    v.style.strokeDashoffset = (RING_C * (1 - pct)).toFixed(1);
  }
  function setNum(n) { var x = q(root, '#dlmSpeedNum'); if (x) x.textContent = n; }

  async function measureDown(url, onLive, rounds) {
    rounds = rounds || 1;
    var totalB = 0, totalT = 0;
    for (var i = 0; i < rounds; i++) {
      var u = url + (url.indexOf('?') > -1 ? '&' : '?') + 'r=' + Math.random().toString(36).slice(2);
      var res;
      try { res = await fetch(u, { cache: 'no-store', mode: 'cors', credentials: 'omit' }); } catch (e) { return NaN; }
      if (!res.ok) return NaN;
      var t0 = performance.now(), got = 0, lastT = t0, lastB = 0;
      try {
        if (!res.body || !res.body.getReader) {
          var b = await res.arrayBuffer();
          got = b.byteLength;
        } else {
          var rd = res.body.getReader();
          for (;;) {
            var r = await rd.read();
            if (r.done) break;
            got += r.value.byteLength;
            var now = performance.now();
            if (now - lastT > 300) {
              var live = (got - lastB) / ((now - lastT) / 1000) * 8 / 1e6;
              if (onLive) onLive(live);
              lastT = now; lastB = got;
            }
          }
        }
      } catch (e) { return NaN; }
      totalB += got;
      totalT += (performance.now() - t0) / 1000;
    }
    if (!totalT) return NaN;
    return totalB * 8 / totalT / 1e6;
  }

  async function measureUp() {
    var n = 3 * 1048576;
    var data = new Uint8Array(n);
    for (var i = 0; i < n; i += 997) data[i] = i & 255;
    var t0 = performance.now();
    try {
      var res = await fetch(CF + '/__up', { method: 'POST', body: data, cache: 'no-store', mode: 'cors', credentials: 'omit' });
      if (!res.ok) return NaN;
    } catch (e) { return NaN; }
    var dt = (performance.now() - t0) / 1000;
    if (dt < 0.05) return NaN;
    return n * 8 / dt / 1e6;
  }

  function pingOnce(url) {
    return new Promise(function (resolve) {
      var t = performance.now();
      fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + 'r=' + Math.random().toString(36).slice(2), { cache: 'no-store', mode: 'cors', credentials: 'omit' })
        .then(function () { resolve(performance.now() - t); })
        .catch(function () { resolve(NaN); });
    });
  }

  async function runSpeed() {
    if (busySpeed || !root) return;
    busySpeed = true;
    var btn = q(root, '#dlmSpeedGo');
    var note = q(root, '#dlmSpeedNote');
    var elPing = q(root, '#dlmPing'), elUp = q(root, '#dlmUp'), elDown = q(root, '#dlmDown');
    if (btn) { btn.disabled = true; btn.textContent = 'بيجرّب…'; }
    if (elPing) elPing.textContent = '…';
    if (elUp) elUp.textContent = '…';
    if (elDown) elDown.textContent = '…';
    ringMax = 200;
    setRing(0); setNum('0');

    var useCF = true;
    try {
      await fetch(CF + '/__down?bytes=0&r=' + Math.random().toString(36).slice(2), { cache: 'no-store', mode: 'cors', credentials: 'omit' });
    } catch (e) { useCF = false; }

    var pingUrl = useCF ? CF + '/__down?bytes=0' : '/manifest.webmanifest';
    var pings = [];
    for (var i = 0; i < 3; i++) {
      var p = await pingOnce(pingUrl);
      if (!isNaN(p)) pings.push(p);
    }
    var ping = pings.length ? Math.min.apply(null, pings) : NaN;
    if (elPing) elPing.textContent = isNaN(ping) ? '—' : String(Math.round(ping));

    var down;
    if (useCF) {
      down = await measureDown(CF + '/__down?bytes=' + (settings.size * 1048576), function (live) {
        setRing(live); setNum(live.toFixed(1));
      });
      if (note) note.innerHTML = 'ملف اختبار <b>' + settings.size + ' MB</b> من سيرفر قياس. الرقم بيختلف عن سرعة الخط على حسب الواي فاي والسيرفر.';
    } else {
      down = await measureDown('/data/data.js', function (live) { setRing(live); setNum(live.toFixed(1)); }, 2);
      if (note) note.innerHTML = 'سيرفر القياس الخارجي مش متاح من الصفحة دي، فالقياس اتعمل من <b>سيرفر الموقع نفسه</b> — الرقم تقريبي.';
    }
    if (!isNaN(down)) { setRing(down, true); setNum(down.toFixed(1)); }
    if (elDown) elDown.textContent = isNaN(down) ? '—' : down.toFixed(1);

    var up = useCF ? await measureUp() : NaN;
    if (elUp) elUp.textContent = isNaN(up) ? '—' : up.toFixed(1);

    if (!isNaN(down) || !isNaN(up)) {
      hist.unshift({ t: Date.now(), down: isNaN(down) ? null : +down.toFixed(1), up: isNaN(up) ? null : +up.toFixed(1), ping: isNaN(ping) ? null : Math.round(ping) });
      hist = hist.slice(0, 8);
      jset(K_HIST, hist);
      renderHist();
    }
    if (btn) { btn.disabled = false; btn.textContent = 'قياس تاني'; }
    busySpeed = false;
  }

  function renderHist() {
    var box = q(root, '#dlmHistList');
    if (!box) return;
    if (!hist.length) { box.innerHTML = '<div class="dlm-empty" style="padding:16px">مفيش قياسات لسه.</div>'; return; }
    box.innerHTML = hist.map(function (h) {
      var d = new Date(h.t);
      var when = d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' });
      return '<div class="dlm-hist-row"><span>' + esc(when) + '</span>'
        + '<span><b>' + (h.down == null ? '—' : h.down) + '</b> تنزيل · <b>' + (h.up == null ? '—' : h.up) + '</b> رفع · <b>' + (h.ping == null ? '—' : h.ping) + '</b> ms</span></div>';
    }).join('');
  }

  /* ============================================================
     6) المحفوظات والإعدادات
     ============================================================ */
  function remember(url, name) {
    var k = normKey(url);
    saved = saved.filter(function (s) { return normKey(s.url) !== k; });
    saved.unshift({ url: url, name: name || nameOf(url), kind: kindOf(url), t: Date.now() });
    saved = saved.slice(0, 30);
    jset(K_SAVED, saved);
    renderSaved();
  }

  function renderSaved() {
    var box = q(root, '#dlmSavedList');
    if (!box) return;
    if (!saved.length) {
      box.innerHTML = '<div class="dlm-empty"><b>مفيش محفوظات</b>أي ملف بينزل بيتحفظ هنا، وتقدر تنزّله تاني أو تنسخ اللينك.</div>';
      return;
    }
    box.innerHTML = saved.map(function (s, i) {
      return '<div class="dlm-grab-item" data-s="' + i + '">'
        + '<div class="dlm-type">' + esc(typeTag(s.url, s.kind)) + '</div>'
        + '<div><p class="dlm-grab-name" title="' + esc(s.url) + '">' + esc(s.name) + '</p>'
        + '<p class="dlm-grab-sub">' + esc(new Date(s.t).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' })) + '</p>'
        + '<div class="dlm-grab-acts">'
        + '<button type="button" class="dlm-mini grad" data-sv="dl">حمّل تاني</button>'
        + '<button type="button" class="dlm-mini" data-sv="copy">انسخ</button>'
        + '<button type="button" class="dlm-mini" data-sv="del">شيل</button>'
        + '</div></div></div>';
    }).join('');
  }

  function onSavedClick(e) {
    var b = e.target.closest('[data-sv]');
    if (!b) return;
    var row = e.target.closest('[data-s]');
    if (!row) return;
    var i = parseInt(row.getAttribute('data-s'), 10);
    var s = saved[i];
    if (!s) return;
    var a = b.getAttribute('data-sv');
    if (a === 'copy') copyText(s.url);
    else if (a === 'del') { saved.splice(i, 1); jset(K_SAVED, saved); renderSaved(); }
    else if (a === 'dl') { var it = addUrl(s.url, s.name); switchTab('dl'); if (it) toast('بدأ التحميل: <b>' + esc(it.name) + '</b>'); }
  }

  function renderSet() {
    qa(root, '.dlm-seg[data-set]').forEach(function (seg) {
      var key = seg.getAttribute('data-set');
      qa(seg, 'button').forEach(function (b) {
        var v = b.getAttribute('data-v');
        var on = key === 'autoClear' ? String(settings.autoClear ? 1 : 0) === v : String(settings[key]) === v;
        b.classList.toggle('on', on);
      });
    });
  }

  /* ============================================================
     7) التركيب والتشغيل
     ============================================================ */
  function switchTab(id) {
    if (!root) return;
    var wrap = root.classList && root.classList.contains('dlm') ? root : root.querySelector('.dlm');
    if (!wrap) return;
    wrap.setAttribute('data-tab', id);
    qa(root, '.dlm-tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
    qa(root, '.dlm-panel').forEach(function (p) {
      p.classList.toggle('on', p.getAttribute('data-p') === id);
    });
    if (id === 'speed') renderHist();
    if (id === 'saved') renderSaved();
    if (id === 'set') renderSet();
  }

  function wire(node) {
    root = node;

    qa(node, '.dlm-tab').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
    });

    var input = q(node, '#dlmInput');
    var addBtn = q(node, '#dlmAddBtn');
    function doAdd() {
      var v = input ? input.value : '';
      var it = addUrl(v);
      if (String(v || '').trim() && kindOf(v) !== 'bad') { if (input) input.value = ''; }
      if (it && it.status === 'need') toast('اللينك ده <b>محتاج برنامج</b> — مش هينزل جوه المتصفح.');
      if (input) input.focus();
    }
    if (addBtn) addBtn.addEventListener('click', doAdd);
    if (input) {
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doAdd(); } });
      input.addEventListener('paste', function () {
        setTimeout(function () {
          var v = (input.value || '').trim();
          if (!v) return;
          var k = kindOf(v);
          if (k === 'magnet') toast('ده لينك <b>magnet</b> — هيتحفظ وبيتعرض «محتاج برنامج».');
          else if (k === 'hls') toast('ده لينك <b>M3U8</b> — المتصفح بيعرضه بس مش بينزّله كامل.');
        }, 30);
      });
    }

    var HINT = {
      magnet: 'لينكات <b>magnet</b> مش بتتنزّل في المتصفح — انسخها لبرنامج تورنت.',
      hls: 'روابط <b>M3U8 / HLS</b> محتاجة VLC أو yt-dlp، مش تحميل مباشر.',
      stream: 'يوتيوب مش بيدّي ملف مباشر — محتاج yt-dlp أو Seal.',
      file: '<b>mp4 / zip / iso</b> بينزلوا هنا فعلاً بشريط تقدم.'
    };
    qa(node, '.dlm-chip').forEach(function (c) {
      c.addEventListener('click', function () {
        qa(node, '.dlm-chip').forEach(function (x) { x.classList.remove('on'); });
        c.classList.add('on');
        var h = c.getAttribute('data-hint');
        toast(HINT[h] || '');
        if (input) input.focus();
      });
    });

    var clear = q(node, '#dlmClear');
    if (clear) clear.addEventListener('click', function () {
      items = items.filter(function (i) { return i.status !== 'done'; });
      renderList();
    });

    var list = q(node, '#dlmList');
    if (list) list.addEventListener('click', onListClick);

    var form = q(node, '#dlmGrabForm');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      grab(q(node, '#dlmGrabUrl').value);
    });
    var glist = q(node, '#dlmGrabList');
    if (glist) glist.addEventListener('click', onGrabClick);

    var go = q(node, '#dlmSpeedGo');
    if (go) go.addEventListener('click', runSpeed);

    var slist = q(node, '#dlmSavedList');
    if (slist) slist.addEventListener('click', onSavedClick);
    var sclear = q(node, '#dlmSavedClear');
    if (sclear) sclear.addEventListener('click', function () {
      if (!saved.length) return;
      saved = []; jset(K_SAVED, saved); renderSaved();
    });

    qa(node, '.dlm-seg[data-set]').forEach(function (seg) {
      var key = seg.getAttribute('data-set');
      qa(seg, 'button').forEach(function (b) {
        b.addEventListener('click', function () {
          var v = b.getAttribute('data-v');
          if (key === 'autoClear') settings.autoClear = v === '1';
          else settings[key] = parseInt(v, 10) || 1;
          saveSettings();
          renderSet();
          if (key === 'conc') pump();
        });
      });
    });

    var wipe = q(node, '#dlmWipe');
    if (wipe) wipe.addEventListener('click', function () {
      settings = { size: 10, conc: 2, autoClear: false };
      saveSettings();
      saved = []; hist = [];
      jset(K_SAVED, saved); jset(K_HIST, hist);
      renderSet(); renderSaved(); renderHist();
      toast('اتمسح. الإعدادات رجعت للافتراضي.');
    });

    renderList();
    renderGrab(null, grabbed);
    renderHist();
    renderSaved();
    renderSet();
    loopTimer = setInterval(function () {
      if (!root) return;
      items.forEach(function (i) { if (i.status === 'active') tick(i); });
      stats();
    }, 500);
  }

  var loopTimer = null;

  function mount(container) {
    if (loopTimer) { clearInterval(loopTimer); loopTimer = null; }
    document.body.classList.add('dlm-open');
    var node = el(shell());
    container.appendChild(node);
    wire(node);
    return node;
  }

  /* ---------- التسجيل في سجل الأدوات ---------- */
  var VH = window.VOLTHUB_TOOLS;
  if (VH) {
    VH.meta = VH.meta || {};
    VH.meta.dl = {
      title: 'مدير التحميل',
      icon: '⬇️',
      desc: 'قياس سرعة حقيقي، لاقط روابط m3u8 و mp4، وتحميل مباشر بشريط تقدم'
    };
    var prev = VH.mount;
    VH.mount = function (id, elRoot) {
      if (id === 'dl') { mount(elRoot); return true; }
      return prev ? prev.call(VH, id, elRoot) : false;
    };
  }
  window.VHL_DL = {
    render: function (container) {
      container.innerHTML = '';
      return mount(container);
    }
  };

  /* تسجيل الأداة في تاب «أدوات» جوه المجالات اللي فيها أدوات شبكة */
  try {
    var D = window.VOLTHUB_DATA;
    if (D && D.fields) {
      ['programming', 'devops', 'apidesign', 'seo'].forEach(function (fid) {
        var f = D.fields.filter(function (x) { return x.id === fid; })[0];
        if (f && f.tools && f.tools.indexOf('dl') === -1) f.tools.push('dl');
      });
    }
  } catch (e) {}
})();
