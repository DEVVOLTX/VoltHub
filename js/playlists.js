/* ============================================================
   VoltHub — playlists.js
   نوع محتوى «بلايليست» + مشغل مدمج لليوتيوب + عارض داخلي للمواقع.
   البيانات في data/playlists-2026-12-23.js (window.VH_PLAYLISTS).
   بيعتمد على window.__vhCourseKit من app.js عشان كارت الكورسات
   يبقى بنفس شكل كارت البلايليست.
   ============================================================ */
(function () {
  'use strict';

  var OK = window.VH_EMBED_OK || [];
  var BLOCK = window.VH_EMBED_BLOCK || [];

  /* ---------------- أدوات ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function thumb(id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }
  function hostOf(u) { try { return new URL(u, location.href).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function listIdOf(u) { var m = String(u).match(/[?&]list=([A-Za-z0-9_-]+)/); return m ? m[1] : ''; }
  function ytIdOf(u) {
    var m = String(u).match(/(?:youtube\.com\/watch\?[^#]*v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  function playlistsOf(fieldId) { return (window.VH_PLAYLISTS || {})[fieldId] || []; }
  function findPlaylist(listId) {
    var all = window.VH_PLAYLISTS || {};
    for (var k in all) {
      if (!Object.prototype.hasOwnProperty.call(all, k)) continue;
      for (var i = 0; i < all[k].length; i++) if (all[k][i].listId === listId) return all[k][i];
    }
    return null;
  }

  /* ---------------- CSS ---------------- */
  function ensureCSS() {
    if (document.getElementById('vhPlCSS')) return;
    var st = document.createElement('style');
    st.id = 'vhPlCSS';
    st.textContent = [
      '.vhp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}',
      '.vhp-card{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.03));overflow:hidden;transition:transform .2s,border-color .2s,box-shadow .2s}',
      '.vhp-card{cursor:pointer}',
      '.vhp-card:hover{transform:translateY(-3px);border-color:rgba(167,139,250,.42);box-shadow:0 18px 40px rgba(0,0,0,.45)}',
      '.vhp-card:focus-visible{outline:2px solid var(--accent);outline-offset:3px}',
      '.vhp-card:active{transform:translateY(-1px) scale(.995)}',
      '.vhp-btn{pointer-events:none}',
      '.vhp-cover{position:relative;aspect-ratio:16/9;overflow:hidden;background:#0d0a22;display:block;cursor:pointer}',
      '.vhp-cover img{width:100%;height:100%;object-fit:cover;transform:scale(1.02);transition:transform .35s}',
      '.vhp-card:hover .vhp-cover img{transform:scale(1.07)}',
      '.vhp-cover::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,4,15,.05) 40%,rgba(6,4,15,.8))}',
      '.vhp-cover .cv{position:absolute;inset:0;z-index:1}',
      '.vhp-cover .cv::after{display:none}',
      '.vhp-badge{position:absolute;top:10px;inset-inline-start:10px;z-index:3;display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:9px;background:rgba(6,4,15,.72);border:1px solid rgba(255,255,255,.18);font:600 10.5px var(--font-ar);color:#e7e2ff;backdrop-filter:blur(6px)}',
      '.vhp-badge svg{width:13px;height:13px;color:var(--accent)}',
      '.vhp-count{position:absolute;bottom:10px;inset-inline-end:10px;z-index:3;padding:4px 9px;border-radius:8px;background:rgba(6,4,15,.82);font:600 11px var(--font-mono);color:#fff;direction:ltr}',
      '.vhp-play{position:absolute;inset:0;z-index:3;display:grid;place-items:center;opacity:0;transition:opacity .2s}',
      '.vhp-card:hover .vhp-play{opacity:1}',
      '.vhp-play span{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.94);color:#12102a;box-shadow:0 10px 30px rgba(0,0,0,.5)}',
      '.vhp-play svg{width:24px;height:24px;margin-inline-start:2px}',
      '.vhp-body{padding:13px 14px 14px;display:flex;flex-direction:column;gap:9px}',
      '.vhp-title{margin:0;font-size:14.5px;font-weight:800;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.vhp-meta{display:flex;align-items:center;gap:8px;color:var(--muted-2);font-size:11.5px}',
      '.vhp-av{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#8b5cf6,#00d4e8);color:#0b0826;font:800 11px var(--font-ar);flex:0 0 auto}',
      '.vhp-note{margin:0;color:var(--muted-2);font-size:11.5px;line-height:1.7;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.vhp-actions{display:flex;align-items:center;gap:8px;margin-top:2px}',
      '.vhp-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:1;padding:10px 14px;border:0;border-radius:12px;background:linear-gradient(135deg,#00d4e8,#7dd3fc);color:#04202a;font:800 13px var(--font-ar);cursor:pointer;transition:filter .18s,transform .18s}',
      '.vhp-btn:hover{filter:brightness(1.08);transform:translateY(-1px)}',
      '.vhp-btn svg{width:16px;height:16px}',
      '.vhp-icon{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:var(--muted);text-decoration:none;cursor:pointer;transition:color .18s,border-color .18s}',
      '.vhp-icon:hover{color:var(--accent);border-color:rgba(0,212,232,.45)}',
      '.vhp-icon svg{width:18px;height:18px}',
      '.vhp-tags{display:flex;flex-wrap:wrap;gap:6px}',
      '.vhp-ov{position:fixed;inset:0;z-index:95;display:none;background:rgba(4,3,12,.84);backdrop-filter:blur(8px);padding:24px;overflow:auto}',
      '.vhp-ov.on{display:flex;align-items:center;justify-content:center}',
      '.vhp-modal{width:min(1120px,100%);max-height:calc(100vh - 48px);display:flex;flex-direction:column;border:1px solid var(--line-strong);border-radius:22px;background:linear-gradient(180deg,#0d0a24,#08061a);box-shadow:0 40px 90px rgba(0,0,0,.65);overflow:hidden;animation:vhpPop .28s cubic-bezier(.2,.9,.25,1)}',
      '@keyframes vhpPop{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}',
      '.vhp-head{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line);background:rgba(255,255,255,.03)}',
      '.vhp-head h3{margin:0;font-size:15px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.vhp-head p{margin:2px 0 0;font-size:11.5px;color:var(--muted-2)}',
      '.vhp-x{margin-inline-start:auto;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;border:1px solid var(--line);background:var(--panel);color:var(--muted);cursor:pointer;flex:0 0 auto}',
      '.vhp-x:hover{color:#fff;border-color:rgba(255,107,107,.5)}',
      '.vhp-x svg{width:17px;height:17px}',
      '.vhp-grid2{display:grid;grid-template-columns:1fr 340px;min-height:0;flex:1}',
      '.vhp-stage{background:#000;position:relative;min-height:260px}',
      '.vhp-stage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;transition:opacity .35s}',
      '.vhp-list{overflow:auto;border-inline-start:1px solid var(--line);background:rgba(255,255,255,.02);padding:8px}',
      '.vhp-lh{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 8px 10px;background:linear-gradient(180deg,#0b0822,rgba(11,8,34,.86));font:10px var(--font-mono);letter-spacing:.12em;color:var(--muted-2)}',
      '.vhp-item{display:flex;align-items:center;gap:10px;width:100%;padding:7px 8px;border:0;border-radius:12px;background:none;color:var(--text);text-align:start;cursor:pointer}',
      '.vhp-item:hover{background:rgba(255,255,255,.06)}',
      '.vhp-item.on{background:rgba(0,212,232,.13)}',
      '.vhp-item.on .vhp-it{color:#bff6ff}',
      '.vhp-i{flex:0 0 auto;width:18px;text-align:center;font:600 10.5px var(--font-mono);color:var(--muted-2)}',
      '.vhp-th{position:relative;flex:0 0 auto;width:74px;aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:#12102a}',
      '.vhp-th img{width:100%;height:100%;object-fit:cover}',
      '.vhp-it{margin:0;font-size:11.5px;line-height:1.55;color:var(--muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.vhp-foot{display:flex;align-items:center;gap:10px;padding:10px 16px;border-top:1px solid var(--line);background:rgba(255,255,255,.03);font-size:11.5px;color:var(--muted-2)}',
      '.vhp-foot a{margin-inline-start:auto;color:var(--accent);text-decoration:none;font-weight:700}',
      '.vhs-modal{width:min(1180px,100%);height:calc(100vh - 48px);display:flex;flex-direction:column;border:1px solid var(--line-strong);border-radius:20px;overflow:hidden;background:#08061a;box-shadow:0 40px 90px rgba(0,0,0,.65);animation:vhpPop .28s cubic-bezier(.2,.9,.25,1)}',
      '.vhs-bar{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid var(--line);background:rgba(255,255,255,.04)}',
      '.vhs-url{display:flex;align-items:center;gap:8px;min-width:0;padding:7px 12px;border-radius:11px;border:1px solid var(--line);background:rgba(0,0,0,.28);font:11.5px var(--font-mono);color:var(--muted);direction:ltr;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:1}',
      '.vhs-url svg{width:13px;height:13px;color:#7ef0c0;flex:0 0 auto}',
      '.vhs-tag{padding:5px 9px;border-radius:9px;background:rgba(0,212,232,.12);border:1px solid rgba(0,212,232,.28);color:#bff6ff;font-size:10.5px;white-space:nowrap}',
      '.vhs-wrap{position:relative;flex:1;background:#fff}',
      '.vhs-wrap iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff}',
      '.vhs-load{position:absolute;inset:0;display:grid;place-items:center;background:#0a0820;color:var(--muted-2);font-size:12.5px;z-index:2}',
      '.vhs-spin{width:22px;height:22px;border-radius:50%;border:2px solid rgba(255,255,255,.18);border-top-color:var(--accent);animation:vhsSpin .8s linear infinite;margin:0 auto 10px}',
      '@keyframes vhsSpin{to{transform:rotate(360deg)}}',
      '.vht-toast{position:fixed;inset-inline:0;bottom:26px;z-index:120;display:flex;justify-content:center;pointer-events:none}',
      '.vht-toast span{max-width:min(560px,92vw);padding:12px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(12,10,30,.96);color:var(--text);font-size:12.5px;line-height:1.7;box-shadow:0 18px 40px rgba(0,0,0,.5);opacity:0;transform:translateY(10px);transition:opacity .25s,transform .25s}',
      '.vht-toast.on span{opacity:1;transform:none}',
      /* ===== كارت الكورس المضغوط + بريفيو المؤسسة (اتجاه ١) ===== */
      '.vhp-card.vhp-crs{display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:11px;padding:9px;border-radius:16px;align-items:stretch}',
      '.vhp-c-main{display:flex;flex-direction:column;gap:5px;min-width:0;justify-content:center}',
      '.vhp-c-t{margin:0;font-size:13.5px;font-weight:800;line-height:1.42;color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:38px}',
      '.vhp-c-prov{display:flex;align-items:center;gap:6px;min-width:0;min-height:26px}',
      '.vhp-c-logo{flex:0 0 auto;width:22px;height:22px;border-radius:6px;overflow:hidden;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.16);display:grid;place-items:center}',
      '.vhp-c-logo img{width:100%;height:100%;object-fit:contain;display:block}',
      '.vhp-c-logo.no{border-style:dashed;border-color:rgba(255,255,255,.22);background:rgba(255,255,255,.05)}',
      '.vhp-c-logo.no i{font-style:normal;font-family:var(--font-ar);font-size:8.5px;font-weight:800;color:#b9b2dc}',
      '.vhp-c-txt{display:flex;flex-direction:column;justify-content:center;gap:1px;min-width:0;flex:1 1 auto;text-align:right}',
      '.vhp-c-nm{font-size:11px;font-weight:700;line-height:1.25;color:#e9e4ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
      '.vhp-c-dom{font-family:var(--font-mono);font-size:9px;line-height:1.2;color:#8fa3ad;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
      '.vhp-c-foot{display:flex;align-items:center;gap:6px;min-width:0;margin-top:1px}',
      '.vhp-c-chips{display:flex;gap:4px;min-width:0;overflow:hidden;flex:1 1 auto}',
      '.vhp-c-chips .course-badge{flex:0 0 auto;max-width:96px;font-size:9.5px;padding:1px 7px;line-height:1.7}',
      '.vhp-c-go{flex:0 0 auto;display:inline-flex;align-items:center;gap:4px;height:25px;padding:0 10px;border-radius:999px;background:linear-gradient(135deg,#00d4e8,#7dd3fc);color:#04202a;font-family:var(--font-ar);font-size:10.5px;font-weight:800;text-decoration:none}',
      '.vhp-c-go svg{width:11px;height:11px}',
      '.vhp-c-cv{position:relative;width:92px;height:92px;border-radius:12px;overflow:hidden;align-self:center;display:block;box-shadow:0 10px 22px -14px rgba(0,0,0,.95),inset 0 0 0 1px rgba(255,255,255,.10)}',
      '.vhp-c-cv .cv{position:absolute;inset:0}',
      '.vhp-c-cv .cv svg{position:absolute;inset:0;width:100%;height:100%}',
      '.vhp-c-cv .cv-word{display:none}',
      '@media (min-width:1000px){',
      '.vhp-c-t{font-size:14.5px;min-height:41px}',
      '.vhp-c-logo{width:24px;height:24px}',
      '.vhp-c-nm{font-size:12px}',
      '.vhp-c-dom{font-size:9.5px}',
      '}',
      '@media (max-width:820px){',
      '.vhp-grid{grid-template-columns:1fr;gap:12px}',
      '.vhp-body{padding:11px 12px 12px;gap:7px}',
      '.vhp-ov{padding:0}',
      '.vhp-modal,.vhs-modal{width:100%;height:100%;max-height:100%;border-radius:0;border:0}',
      '.vhp-grid2{grid-template-columns:1fr;grid-template-rows:auto 1fr}',
      '.vhp-stage{min-height:0;aspect-ratio:16/9}',
      '.vhp-list{border-inline-start:0;border-top:1px solid var(--line);max-height:none;min-height:0;flex:1}',
      '.vhs-modal{height:100%}',
      '}',
      /* كروت الفيديو في تاب «فيديوهات»: على الموبايل بقت كارتين في الصف بدل كارت كبير لوحده */
      '@media (max-width:560px){',
      '.uv-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
      '.uv-item{gap:5px}',
      '.uv-item__lbl{font-size:10px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-inline-start:0}',
      '.uv-card{--size:100%;max-width:100%;--rounded:14px;aspect-ratio:1/1.02;font-size:12px;margin-inline:0}',
      '.uv-card__view{height:53%}',
      '.uv-card__content{height:43%;padding-inline:8px}',
      '.uv-channel__video__name{font-size:.8em;margin-bottom:4px;line-height:1.35}',
      '.uv-channel__data{gap:6px;margin-bottom:4px}',
      '.uv-channel__img{--size-channel:22px}',
      '.uv-channel__name{font-size:.78em}',
      '.uv-channel__views,.uv-channel__date{font-size:.62em}',
      '.uv-card__play__icon{transform:scale(.72)}',
      '}'
    ].join('');
    document.head.appendChild(st);
  }

  /* ---------------- أيقونات ---------------- */
  var I = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h11M4 12h11M4 17h7"/><path d="m17 12 4 3-4 3z" fill="currentColor" stroke="none"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1.6 1.6 0 0 1-1.6 1.6H5A1.6 1.6 0 0 1 3.4 19V7.6A1.6 1.6 0 0 1 5 6h5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>'
  };

  /* ---------------- الكارت (مشترك) ---------------- */
  function cardShell(o) {
    /* الكارت كله قابل للضغط: click + Enter + Space، والزرار شكل بس (مش عنصر تفاعلي جوه عنصر تفاعلي) */
    return '<article class="vhp-card" data-open="' + esc(o.href) + '" tabindex="0" role="link" aria-label="' + esc(o.title) + '">'
      + '<span class="vhp-cover">'
      + o.cover
      + '<span class="vhp-badge">' + o.badgeIcon + esc(o.badge) + '</span>'
      + (o.countText ? '<span class="vhp-count">' + esc(o.countText) + '</span>' : '')
      + '<span class="vhp-play"><span>' + I.play + '</span></span>'
      + '</span>'
      + '<div class="vhp-body">'
      + '<h3 class="vhp-title">' + esc(o.title) + '</h3>'
      + '<div class="vhp-meta"><span class="vhp-av">' + esc(o.avatar) + '</span><span>' + esc(o.meta) + '</span></div>'
      + (o.note ? '<p class="vhp-note">' + esc(o.note) + '</p>' : '')
      + (o.tags ? '<div class="vhp-tags">' + o.tags + '</div>' : '')
      + '<div class="vhp-actions">'
      + '<span class="vhp-btn">' + o.btnIcon + esc(o.btnLabel) + '</span>'
      + '<a class="vhp-icon" href="' + esc(o.href) + '" target="_blank" rel="noopener noreferrer" data-plain="1" title="افتح في تاب جديد" aria-label="افتح في تاب جديد">' + I.open + '</a>'
      + '</div></div></article>';
  }

  function playlistCard(pl) {
    var first = pl.videos && pl.videos[0] ? pl.videos[0][0] : '';
    return cardShell({
      href: pl.url,
      cover: first ? '<img loading="lazy" alt="' + esc(pl.title) + '" src="' + thumb(first) + '">' : '',
      badgeIcon: I.list, badge: 'قائمة تشغيل',
      countText: pl.count + ' فيديو',
      title: pl.title,
      avatar: String(pl.channel || 'ي').trim().charAt(0),
      meta: pl.channel + ' · ' + pl.count + ' فيديو',
      note: pl.note,
      btnIcon: I.play, btnLabel: 'شغّل الكل'
    });
  }

  /* الكارت المضغوط + بريفيو المؤسسة: غلاف صغير + العنوان + لوجو المزوّد
     واسمه ودومينه + الشارات + زرار «افتح». الضغط على الكارت بيفتح جوه فولتهب،
     والزرار بيفتح الموقع الأصلي في تاب جديد. */
  function courseCard(c, f) {
    var kit = window.__vhCourseKit || {};
    var isCert = kit.isCertCourse ? kit.isCertCourse(c) : false;
    var cover = kit.coverArt ? kit.coverArt(c, f, isCert) : '';
    var prov = String(c.provider || '').trim();
    var lg = kit.logoFor ? kit.logoFor(c) : null;
    var host = hostOf(c.url || '');
    var priceTxt = String(c.price || '');
    var chips = '';
    if (isCert) chips += '<span class="course-badge kind">شهادة احترافية</span>';
    chips += kit.priceTags ? kit.priceTags(c.price) : '';
    if (!isCert) {
      if (c.cert === 'وسام') chips += '<span class="course-badge gold">وسام</span>';
      else if (c.cert && !/شهاد/.test(priceTxt)) chips += '<span class="course-badge cert">شهادة</span>';
    }
    if (c.level) chips += '<span class="course-badge lvl">' + esc(c.level) + '</span>';
    var logoHTML = lg
      ? '<span class="vhp-c-logo"><img src="' + esc(lg.src) + '" alt="' + esc(prov) + '" loading="lazy"></span>'
      : '<span class="vhp-c-logo no"><i>' + esc(prov.slice(0, 2) || 'ك') + '</i></span>';
    var yt = /youtube\.com|youtu\.be/.test(c.url || '');
    return '<article class="vhp-card vhp-crs" data-open="' + esc(c.url) + '" tabindex="0" role="link" aria-label="' + esc(c.name) + '">'
      + '<span class="vhp-c-main">'
      + '<h3 class="vhp-c-t" dir="auto">' + esc(c.name) + '</h3>'
      + '<span class="vhp-c-prov">' + logoHTML
      + '<span class="vhp-c-txt">'
      + '<span class="vhp-c-nm" dir="auto">' + esc(prov) + '</span>'
      + (host ? '<span class="vhp-c-dom" dir="ltr">' + esc(host) + '</span>' : '')
      + '</span></span>'
      + '<span class="vhp-c-foot">'
      + '<span class="vhp-c-chips">' + chips + '</span>'
      + '<a class="vhp-c-go" href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer" data-plain="1" title="افتح الموقع الأصلي">'
      + (yt ? I.play : I.open) + (yt ? 'شغّل' : 'افتح') + '</a>'
      + '</span>'
      + '</span>'
      + '<span class="vhp-c-cv">' + cover + '</span>'
      + '</article>';
  }

  /* ---------------- رندر التابات ---------------- */
  function render(root, f) {
    ensureCSS();
    var list = playlistsOf(f.id);
    if (!list.length) { root.innerHTML = '<div class="empty">مفيش بلايليست للمجال ده لسه.</div>'; return; }
    var total = list.reduce(function (s, p) { return s + (p.count || 0); }, 0);
    root.innerHTML = '<section>'
      + '<div class="sec-head"><h2>بلايليست ' + esc(f.name) + '</h2><p>' + list.length + ' قائمة · ' + total + ' فيديو · بتشتغل جوه فولتهب وبتكمّل لوحدها</p><div class="rule"></div></div>'
      + '<div class="vhp-grid">' + list.map(playlistCard).join('') + '</div>'
      + '</section>';
  }

  function renderCourses(root, f) {
    ensureCSS();
    var cs = f.courses || [];
    if (!cs.length) { root.innerHTML = '<div class="empty">مفيش كورسات مضافة للمجال ده لسه.</div>'; return; }
    var runs = [], last = null;
    cs.forEach(function (c) {
      var g = c.group || '';
      if (last && last.group === g) last.items.push(c);
      else { last = { group: g, items: [c] }; runs.push(last); }
    });
    root.innerHTML = '<section>'
      + '<div class="sec-head"><h2>أحسن كورسات وشهادات</h2><p>' + cs.length + ' اختيار · بتفتح جوه فولتهب</p><div class="rule"></div></div>'
      + runs.map(function (r) {
        return (r.group ? '<div class="sec-head"><h2>' + esc(r.group) + '</h2><div class="rule"></div></div>' : '')
          + '<div class="vhp-grid">' + r.items.map(function (c) { return courseCard(c, f); }).join('') + '</div>';
      }).join('')
      + '</section>';
  }

  /* ---------------- المشغل ---------------- */
  var playerEl = null, stageEl = null, itemsEl = null, posEl = null, cur = null, curIndex = 0;

  function buildPlayer() {
    if (playerEl) return;
    ensureCSS();
    playerEl = document.createElement('div');
    playerEl.className = 'vhp-ov';
    playerEl.setAttribute('role', 'dialog');
    playerEl.setAttribute('aria-modal', 'true');
    playerEl.innerHTML = '<div class="vhp-modal">'
      + '<div class="vhp-head"><div style="min-width:0"><h3 class="vhp-t"></h3><p class="vhp-s"></p></div>'
      + '<button class="vhp-x" type="button" aria-label="إغلاق">' + I.x + '</button></div>'
      + '<div class="vhp-grid2"><div class="vhp-stage"></div>'
      + '<div class="vhp-list"><div class="vhp-lh"><span>الفيديوهات</span><span class="vhp-pos"></span></div><div class="vhp-items"></div></div></div>'
      + '<div class="vhp-foot"><span class="vhp-f">بيشتغل جوه فولتهب · بيكمّل لوحده للي بعده</span><a class="vhp-yt" href="#" target="_blank" rel="noopener noreferrer">افتح على يوتيوب ←</a></div>'
      + '</div>';
    document.body.appendChild(playerEl);
    stageEl = playerEl.querySelector('.vhp-stage');
    itemsEl = playerEl.querySelector('.vhp-items');
    posEl = playerEl.querySelector('.vhp-pos');
    playerEl.querySelector('.vhp-x').addEventListener('click', closePlayer);
    playerEl.addEventListener('click', function (e) { if (e.target === playerEl) closePlayer(); });
    itemsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.vhp-item');
      if (b) playAt(parseInt(b.getAttribute('data-i'), 10));
    });
  }

  function embedURL(pl, i) {
    var ids = (pl.videos || []).map(function (v) { return v[0]; }).filter(Boolean);
    var base = 'https://www.youtube.com/embed/';
    if (!ids.length) return base + 'videoseries?list=' + encodeURIComponent(pl.listId) + '&rel=0';
    if (ids.length > 50) return base + 'videoseries?list=' + encodeURIComponent(pl.listId) + '&index=' + (i + 1) + '&rel=0';
    return base + ids[i] + '?rel=0&modestbranding=1&playsinline=1&playlist=' + encodeURIComponent(ids.slice(i).join(','));
  }

  function paintList() {
    if (!cur) return;
    if (!(cur.videos || []).length) {
      itemsEl.innerHTML = '<div style="padding:10px 8px;color:var(--muted-2);font-size:11.5px;line-height:1.8">البلايليست ده بيتشغّل كامل جوه المشغل. الليستة التفصيلية مش متاحة هنا.</div>';
      posEl.textContent = '';
      return;
    }
    itemsEl.innerHTML = cur.videos.map(function (v, i) {
      return '<button class="vhp-item' + (i === curIndex ? ' on' : '') + '" data-i="' + i + '" type="button">'
        + '<span class="vhp-i">' + (i + 1) + '</span>'
        + '<span class="vhp-th"><img loading="lazy" alt="" src="' + thumb(v[0]) + '"></span>'
        + '<span class="vhp-it">' + esc(v[1]) + '</span></button>';
    }).join('');
    posEl.textContent = (curIndex + 1) + ' / ' + cur.count;
    var on = itemsEl.querySelector('.vhp-item.on');
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
  }

  function playAt(i) {
    curIndex = i;
    var old = stageEl.querySelector('iframe');
    var fr = document.createElement('iframe');
    fr.src = embedURL(cur, i);
    fr.title = cur.title || 'فيديو';
    fr.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
    fr.setAttribute('allowfullscreen', '');
    fr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    fr.style.opacity = old ? '0' : '1';
    fr.addEventListener('load', function () {
      fr.style.opacity = '1';
      setTimeout(function () { if (old && old.parentNode) old.remove(); }, 400);
    });
    stageEl.appendChild(fr);
    paintList();
  }

  function openPlaylist(pl, start) {
    buildPlayer();
    cur = pl;
    playerEl.querySelector('.vhp-t').textContent = pl.title || '';
    playerEl.querySelector('.vhp-s').textContent = (pl.channel ? pl.channel + ' · ' : '') + (pl.count ? pl.count + ' فيديو' : '');
    playerEl.querySelector('.vhp-yt').href = pl.url || ('https://www.youtube.com/playlist?list=' + pl.listId);
    stageEl.innerHTML = '';
    playAt(start || 0);
    playerEl.classList.add('on');
    document.body.style.overflow = 'hidden';
  }

  function openVideo(id, title) {
    openPlaylist({
      title: title || 'فيديو',
      channel: 'يوتيوب',
      url: 'https://www.youtube.com/watch?v=' + id,
      count: 1,
      videos: [[id, title || '']],
      listId: ''
    }, 0);
  }

  function closePlayer() {
    if (!playerEl) return;
    playerEl.classList.remove('on');
    stageEl.innerHTML = '';
    document.body.style.overflow = '';
  }

  /* ---------------- عارض المواقع ---------------- */
  var siteEl = null, siteWrap = null, siteTimer = null;

  function buildSite() {
    if (siteEl) return;
    ensureCSS();
    siteEl = document.createElement('div');
    siteEl.className = 'vhp-ov';
    siteEl.setAttribute('role', 'dialog');
    siteEl.setAttribute('aria-modal', 'true');
    siteEl.innerHTML = '<div class="vhs-modal">'
      + '<div class="vhs-bar"><span class="vhs-tag">جوّه فولتهب</span>'
      + '<span class="vhs-url">' + I.lock + '<span class="vhs-host">—</span></span>'
      + '<button class="vhp-x" type="button" aria-label="إغلاق">' + I.x + '</button></div>'
      + '<div class="vhs-wrap"><div class="vhs-load"><div><div class="vhs-spin"></div>بنجهّز الصفحة…</div></div></div>'
      + '</div>';
    document.body.appendChild(siteEl);
    siteWrap = siteEl.querySelector('.vhs-wrap');
    siteEl.querySelector('.vhp-x').addEventListener('click', closeSite);
    siteEl.addEventListener('click', function (e) { if (e.target === siteEl) closeSite(); });
  }

  function toast(msg) {
    ensureCSS();
    var t = document.getElementById('vhPlToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'vhPlToast';
      t.className = 'vht-toast';
      t.innerHTML = '<span></span>';
      document.body.appendChild(t);
    }
    t.querySelector('span').textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 3400);
  }

  function closeSite() {
    if (!siteEl) return;
    siteEl.classList.remove('on');
    Array.prototype.forEach.call(siteWrap.querySelectorAll('iframe'), function (f) { f.remove(); });
    var ld = siteEl.querySelector('.vhs-load');
    if (ld) ld.style.display = 'none';
    document.body.style.overflow = '';
    clearTimeout(siteTimer);
  }

  function openSite(url) {
    var host = hostOf(url);
    if (BLOCK.indexOf(host) !== -1) {
      /* معروف إنه بيرفض التضمين: تحويل على الموقع الأصلي في نفس الضغطة */
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
      else toast('«' + host + '» بيمنع التضمين — فتحناه على الموقع الأصلي');
      return;
    }
    buildSite();
    siteEl.querySelector('.vhs-host').textContent = host;
    Array.prototype.forEach.call(siteWrap.querySelectorAll('iframe'), function (f) { f.remove(); });
    var ld = siteEl.querySelector('.vhs-load');
    ld.style.display = 'grid';
    var fr = document.createElement('iframe');
    fr.src = url;
    fr.title = host;
    fr.setAttribute('referrerpolicy', 'no-referrer');
    fr.addEventListener('load', function () { ld.style.display = 'none'; });
    siteWrap.appendChild(fr);
    siteEl.classList.add('on');
    document.body.style.overflow = 'hidden';
    if (OK.indexOf(host) === -1) {
      clearTimeout(siteTimer);
      siteTimer = setTimeout(function () {
        if (ld.style.display !== 'none') {
          closeSite();
          toast('الصفحة مش راضية تفتح جوه المنصة — حوّلناك على الموقع الأصلي');
          location.href = url;
        }
      }, 7000);
    }
  }

  /* ---------------- فتح أي لينك جوه المنصة ---------------- */
  var FILE_RE = /\.(pdf|zip|rar|7z|docx?|xlsx?|pptx?|png|jpe?g|gif|webp|svg|mp4|mp3|wav|csv|txt|apk|exe|dmg)$/i;

  function handleExternal(url, isPlain) {
    if (isPlain) return false;
    var host = hostOf(url);
    var sameOrigin = host && host === location.hostname.replace(/^www\./, '');
    if (sameOrigin) return false;
    if (/^(mailto:|tel:|sms:)/i.test(url)) return false;
    if (FILE_RE.test(url.split('?')[0])) return false;

    var lid = listIdOf(url);
    var vid = ytIdOf(url);
    var isYT = /(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(host);

    if (isYT && lid) {
      var pl = findPlaylist(lid);
      openPlaylist(pl || { title: 'بلايليست يوتيوب', channel: 'يوتيوب', url: url, listId: lid, count: 0, videos: [] }, 0);
      return true;
    }
    if (isYT && vid) { openVideo(vid, ''); return true; }
    if (isYT) return false;           /* قناة أو صفحة يوتيوب عامة: تفتح عادي */
    if (/^https?:/i.test(url)) { openSite(url); return true; }
    return false;
  }

  /* الكارت كله بيفتح المشغل/العارض زي يوتيوب */
  function cardOpen(card, e) {
    var href = card.getAttribute('data-open') || '';
    if (!href) return;
    if (e && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) {
      var w = window.open(href, '_blank', 'noopener');
      if (!w) location.href = href;
      return;
    }
    if (!handleExternal(href, false)) {
      var w2 = window.open(href, '_blank', 'noopener');
      if (!w2) location.href = href;
    }
  }

  /* لو أيقونة المزوّد مش موجودة كملف: حروف بدل صورة مكسورة */
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.parentNode || !img.parentNode.classList) return;
    var box = img.parentNode;
    if (!box.classList.contains('vhp-c-logo')) return;
    var alt = String(img.getAttribute('alt') || 'ك').trim().slice(0, 2) || 'ك';
    box.className = 'vhp-c-logo no';
    box.innerHTML = '<i></i>';
    box.firstChild.textContent = alt;
  }, true);

  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.vhp-card');
    if (card && !e.target.closest('a')) {
      e.preventDefault();
      cardOpen(card, e);
      return;
    }
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var inTab = a.closest('#tabBody');
    if (!inTab) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') return;
    var plain = a.getAttribute('data-plain') === '1';
    var abs;
    try { abs = new URL(href, location.href).href; } catch (err) { return; }
    if (handleExternal(abs, plain)) { e.preventDefault(); }
  }, true);

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar')) {
      var card = e.target.closest && e.target.closest('.vhp-card');
      if (card && e.target === card) { e.preventDefault(); cardOpen(card, e); return; }
    }
    if (e.key !== 'Escape') return;
    if (playerEl && playerEl.classList.contains('on')) closePlayer();
    else if (siteEl && siteEl.classList.contains('on')) closeSite();
  });

  /* ---------------- الواجهة ---------------- */
  ensureCSS();   /* الستايل لازم يكون موجود حتى على تاب «فيديوهات» اللي مش بيمر على render */

  window.VHPlaylists = {
    count: function (fieldId) { return playlistsOf(fieldId).length; },
    render: render,
    renderCourses: renderCourses,
    open: openPlaylist,
    openVideo: openVideo,
    openSite: openSite
  };
})();
