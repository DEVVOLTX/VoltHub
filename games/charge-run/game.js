/* ============================================================
   سباق الشحنة — عدّاء لا نهائي جوه كابل كهرباء (VoltHub)
   نط / تزحلق · اجمع ڤولت · ابعد عن الشورت
   ============================================================ */
(function () {
  'use strict';

  var cv = document.getElementById('cr');
  var ctx = cv.getContext('2d');
  var W = cv.width, H = cv.height;
  var GROUND = H - 92;
  var BEST_KEY = 'volthub.chargerun.best.v1';

  var best = 0;
  try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) { best = 0; }

  var state = 'intro';
  var t = 0, speed = 5.2, dist = 0, volts = 0, score = 0;
  var player = { x: 150, y: GROUND, vy: 0, h: 54, w: 34, sliding: 0, onGround: true };
  var obs = [], orbs = [], parts = [], stripes = 0;
  var spawnIn = 520, orbIn = 700, lastT = 0, shake = 0;

  function arNum(n) { return String(Math.round(n)).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function reset() {
    t = 0; speed = 5.2; dist = 0; volts = 0; score = 0;
    player.y = GROUND; player.vy = 0; player.sliding = 0; player.onGround = true;
    obs = []; orbs = []; parts = []; spawnIn = 620; orbIn = 760; shake = 0;
    state = 'play';
  }
  function jump() {
    if (state !== 'play') { if (state !== 'play') reset(); return; }
    if (player.onGround) {
      player.vy = -13.4; player.onGround = false; player.sliding = 0;
      for (var i = 0; i < 8; i++) parts.push({ x: player.x, y: GROUND, vx: rnd(-2, 2), vy: rnd(-3, -.5), l: 1, c: '#22d3ee' });
    }
  }
  function slide() {
    if (state !== 'play') return;
    if (!player.onGround) { player.vy = Math.max(player.vy, 9); }
    player.sliding = 460;
  }

  function spawnObstacle() {
    var kind = Math.random();
    if (kind < .55) obs.push({ x: W + 60, y: GROUND - 46, w: 34, h: 46, type: 'low' });
    else if (kind < .82) obs.push({ x: W + 60, y: GROUND - 84, w: 40, h: 44, type: 'high' });
    else obs.push({ x: W + 60, y: GROUND - 46, w: 30, h: 46, type: 'low' }, { x: W + 60 + 120, y: GROUND - 46, w: 30, h: 46, type: 'low' });
  }
  function spawnOrb() {
    orbs.push({ x: W + 40, y: GROUND - rnd(70, 190), r: 13, got: false });
  }

  function update(dt) {
    t += dt;
    if (state === 'intro') { stripes -= 2.2; return; }
    if (state === 'over') { stripes -= .4; return; }

    speed = 5.2 + Math.min(7.5, t / 22000);
    stripes -= speed;
    dist += speed * dt / 16;
    score = Math.floor(dist / 10) + volts * 12;

    player.vy += 0.72;
    player.y += player.vy * dt / 16;
    if (player.y >= GROUND) { player.y = GROUND; player.vy = 0; player.onGround = true; }
    if (player.sliding > 0) player.sliding -= dt;

    spawnIn -= speed * dt / 16;
    if (spawnIn <= 0) { spawnObstacle(); spawnIn = rnd(560, 880) - Math.min(230, t / 260); }
    orbIn -= speed * dt / 16;
    if (orbIn <= 0) { spawnOrb(); orbIn = rnd(420, 900); }

    var ph = player.sliding > 0 ? 26 : 54;
    var px = player.x - player.w / 2, py = player.y - ph;

    for (var i = obs.length - 1; i >= 0; i--) {
      var o = obs[i];
      o.x -= speed * dt / 16;
      if (o.x + o.w < -40) { obs.splice(i, 1); continue; }
      if (px < o.x + o.w && px + player.w > o.x && py < o.y + o.h && py + ph > o.y) {
        state = 'over'; shake = 12;
        if (score > best) { best = score; try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {} }
        for (var k = 0; k < 22; k++) parts.push({ x: player.x, y: player.y - 26, vx: rnd(-5, 5), vy: rnd(-6, 2), l: 1, c: '#ff3d71' });
      }
    }
    for (var j = orbs.length - 1; j >= 0; j--) {
      var b = orbs[j];
      b.x -= speed * dt / 16;
      if (b.x < -30) { orbs.splice(j, 1); continue; }
      var dx = b.x - player.x, dy = b.y - (player.y - ph / 2);
      if (!b.got && Math.sqrt(dx * dx + dy * dy) < b.r + 26) {
        b.got = true; volts++;
        for (var m = 0; m < 10; m++) parts.push({ x: b.x, y: b.y, vx: rnd(-3, 3), vy: rnd(-3, 3), l: 1, c: '#9ef7ff' });
        orbs.splice(j, 1);
      }
    }
    for (var p = parts.length - 1; p >= 0; p--) {
      var q = parts[p];
      q.x += q.vx; q.y += q.vy; q.vy += .18; q.l -= .035;
      if (q.l <= 0) parts.splice(p, 1);
    }
    if (shake > 0) shake -= dt / 40;
  }

  function drawCable() {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#070516'); g.addColorStop(.6, '#0a0722'); g.addColorStop(1, '#05040f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = .30; ctx.strokeStyle = '#1d2b6b'; ctx.lineWidth = 2;
    for (var x = (stripes % 120); x < W; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x - 60, GROUND - 120); ctx.stroke();
    }
    ctx.restore();

    // أرضية الكابل
    var fg = ctx.createLinearGradient(0, GROUND, 0, H);
    fg.addColorStop(0, 'rgba(34,211,238,.18)'); fg.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 3; ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.lineTo(W, GROUND); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(34,211,238,.35)'; ctx.lineWidth = 2;
    for (var d = (stripes % 60); d < W; d += 60) {
      ctx.beginPath(); ctx.moveTo(d, GROUND + 22); ctx.lineTo(d + 26, GROUND + 22); ctx.stroke();
    }
  }

  function drawPlayer() {
    var ph = player.sliding > 0 ? 26 : 54;
    var cy = player.y - ph / 2;
    ctx.save();
    ctx.shadowColor = '#22d3ee'; ctx.shadowBlur = 26;
    var g = ctx.createRadialGradient(player.x, cy, 4, player.x, cy, 30);
    g.addColorStop(0, '#eafcff'); g.addColorStop(.45, '#22d3ee'); g.addColorStop(1, 'rgba(34,211,238,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(player.x, cy, 28, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#eafcff'; rr(player.x - 11, cy - ph / 2, 22, ph, 11); ctx.fill();
    ctx.fillStyle = 'rgba(6,4,15,.55)'; rr(player.x - 5, cy - ph / 2 + 8, 10, ph - 16, 5); ctx.fill();
    // ذيل الطاقة
    ctx.strokeStyle = 'rgba(34,211,238,.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(player.x - 16, cy); ctx.lineTo(player.x - 46, cy); ctx.stroke();
  }

  function drawHUD() {
    ctx.direction = 'rtl'; ctx.textAlign = 'right';
    ctx.fillStyle = '#8b84b8'; ctx.font = '700 18px Cairo, Tahoma, sans-serif';
    ctx.fillText('النتيجة', W - 26, 40);
    ctx.fillStyle = '#fff'; ctx.font = '900 30px Cairo, Tahoma, sans-serif';
    ctx.fillText(arNum(score), W - 26, 74);
    ctx.textAlign = 'left'; ctx.fillStyle = '#22d3ee'; ctx.font = '900 24px Cairo, Tahoma, sans-serif';
    ctx.fillText('⚡ ' + arNum(volts), 26, 60);
    ctx.fillStyle = '#8b84b8'; ctx.font = '700 15px Cairo, Tahoma, sans-serif';
    ctx.fillText('أعلى ' + arNum(best), 26, 88);
  }

  function drawIntro() {
    ctx.direction = 'rtl'; ctx.textAlign = 'center';
    ctx.fillStyle = '#fff'; ctx.font = '900 50px Cairo, Tahoma, sans-serif';
    ctx.fillText('سباق الشحنة', W / 2, 170);
    ctx.fillStyle = '#a78bfa'; ctx.font = '700 22px Cairo, Tahoma, sans-serif';
    ctx.fillText('إنت شحنة كهرباء جوه الكابل — اجري واجمع الڤولت', W / 2, 215);
    ctx.fillStyle = 'rgba(255,255,255,.05)'; rr(W / 2 - 210, 250, 420, 120, 18); ctx.fill();
    ctx.strokeStyle = 'rgba(34,211,238,.35)'; ctx.stroke();
    ctx.fillStyle = '#cfc6ff'; ctx.font = '700 20px Cairo, Tahoma, sans-serif';
    ctx.fillText('مسافة / كليك = نط', W / 2, 295);
    ctx.fillText('سهم تحت / سحب لتحت = تزحلق', W / 2, 330);
    ctx.fillStyle = '#22d3ee'; ctx.font = '700 18px Cairo, Tahoma, sans-serif';
    ctx.fillText('ابعد عن الشورت الأحمر', W / 2, 420);
    var b = { x: W / 2 - 130, y: 440, w: 260, h: 62 };
    var g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
    g.addColorStop(0, '#22d3ee'); g.addColorStop(1, '#0891b2');
    ctx.fillStyle = g; rr(b.x, b.y, b.w, b.h, 16); ctx.fill();
    ctx.fillStyle = '#04121a'; ctx.font = '900 26px Cairo, Tahoma, sans-serif';
    ctx.fillText('ابدأ', W / 2, b.y + 41);
  }
  function drawOver() {
    ctx.direction = 'rtl'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(6,4,15,.72)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff3d71'; ctx.font = '900 46px Cairo, Tahoma, sans-serif';
    ctx.fillText('قفلت الدايرة', W / 2, 180);
    ctx.fillStyle = '#fff'; ctx.font = '900 64px Cairo, Tahoma, sans-serif';
    ctx.fillText(arNum(score), W / 2, 262);
    ctx.fillStyle = '#a78bfa'; ctx.font = '700 22px Cairo, Tahoma, sans-serif';
    ctx.fillText('أعلى نتيجة: ' + arNum(best) + '   ·   ڤولت: ' + arNum(volts), W / 2, 310);
    var b = { x: W / 2 - 140, y: 350, w: 280, h: 66 };
    var g = ctx.createLinearGradient(b.x, b.y, b.x + b.w, b.y + b.h);
    g.addColorStop(0, '#8b5cf6'); g.addColorStop(1, '#6d28d9');
    ctx.fillStyle = g; rr(b.x, b.y, b.w, b.h, 16); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 26px Cairo, Tahoma, sans-serif';
    ctx.fillText('العب تاني', W / 2, b.y + 44);
  }

  function frame(ts) {
    var dt = Math.min(40, ts - lastT || 16); lastT = ts;
    update(dt);
    ctx.save();
    if (shake > 0) ctx.translate(rnd(-shake, shake) * .3, rnd(-shake, shake) * .3);
    drawCable();
    if (state !== 'intro') {
      for (var i = 0; i < obs.length; i++) {
        var o = obs[i];
        ctx.fillStyle = o.type === 'high' ? '#ff9f1c' : '#ff3d71';
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16;
        rr(o.x, o.y, o.w, o.h, 7); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        rr(o.x + 5, o.y + 6, o.w - 10, 6, 3); ctx.fill();
      }
      for (var j = 0; j < orbs.length; j++) {
        var b = orbs[j];
        ctx.save(); ctx.shadowColor = '#9ef7ff'; ctx.shadowBlur = 22;
        ctx.fillStyle = '#9ef7ff'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.fillStyle = 'rgba(6,4,15,.5)'; ctx.font = '900 14px Cairo, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⚡', b.x, b.y + 5);
      }
      for (var p = 0; p < parts.length; p++) {
        var q = parts[p];
        ctx.globalAlpha = Math.max(0, q.l); ctx.fillStyle = q.c;
        ctx.fillRect(q.x, q.y, 4, 4); ctx.globalAlpha = 1;
      }
      if (state === 'play') drawPlayer();
    }
    drawHUD();
    if (state === 'intro') drawIntro();
    if (state === 'over') drawOver();
    ctx.restore();
    requestAnimationFrame(frame);
  }

  cv.addEventListener('click', function (e) {
    var r = cv.getBoundingClientRect();
    var y = (e.clientY - r.top) * (H / r.height);
    if (state === 'play' && y > H * 0.62) slide(); else jump();
  });
  cv.addEventListener('touchstart', function (e) {
    if (!e.touches[0]) return;
    var r = cv.getBoundingClientRect();
    var y = (e.touches[0].clientY - r.top) * (H / r.height);
    if (state === 'play' && y > H * 0.62) slide(); else jump();
    e.preventDefault();
  }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { jump(); e.preventDefault(); }
    else if (e.key === 'ArrowDown' || e.key === 's') { slide(); e.preventDefault(); }
    else if (e.key === 'Enter' && state !== 'play') reset();
  });
  document.getElementById('vhRestart').addEventListener('click', function () { state = 'intro'; });

  requestAnimationFrame(frame);
})();
