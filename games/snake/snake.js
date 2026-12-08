/* ============================================================
   سنايك — مكتوبة لـ VoltHub (كود أصلي، من غير أي مكتبة)
   ============================================================ */
(function () {
  'use strict';

  var cv = document.getElementById('snCanvas');
  var ctx = cv.getContext('2d');
  var scoreEl = document.getElementById('snScore');
  var bestEl = document.getElementById('snBest');
  var overEl = document.getElementById('snOver');
  var msgEl = document.getElementById('snMsg');
  var playEl = document.getElementById('snPlay');

  var CELLS = 20;
  var SIZE = cv.width / CELLS;
  var BEST_KEY = 'vh.snake.best';

  var snake, dir, nextDir, food, score, timer, alive;

  function ar(n) {
    return String(n);
  }
  function best() {
    try { return parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) { return 0; }
  }
  function saveBest(v) {
    try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) {}
  }

  function reset() {
    snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0;
    alive = true;
    placeFood();
    scoreEl.textContent = ar(0);
    bestEl.textContent = ar(best());
  }

  function placeFood() {
    var free = [];
    for (var y = 0; y < CELLS; y++) {
      for (var x = 0; x < CELLS; x++) {
        var hit = false;
        for (var i = 0; i < snake.length; i++) {
          if (snake[i].x === x && snake[i].y === y) { hit = true; break; }
        }
        if (!hit) free.push({ x: x, y: y });
      }
    }
    food = free[Math.floor(Math.random() * free.length)] || { x: 0, y: 0 };
  }

  function step() {
    if (!alive) return;
    dir = nextDir;
    var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS) return gameOver();
    for (var i = 0; i < snake.length - 1; i++) {
      if (snake[i].x === head.x && snake[i].y === head.y) return gameOver();
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      scoreEl.textContent = ar(score);
      if (score > best()) { saveBest(score); bestEl.textContent = ar(score); }
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function gameOver() {
    alive = false;
    clearTimeout(timer);
    msgEl.textContent = 'خلصت بنتيجة ' + ar(score) + '. تلعب تاني؟';
    playEl.textContent = 'من جديد';
    overEl.classList.add('show');
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  function draw() {
    ctx.fillStyle = '#0a0718';
    ctx.fillRect(0, 0, cv.width, cv.height);

    ctx.strokeStyle = 'rgba(255,255,255,.045)';
    ctx.lineWidth = 1;
    for (var g = 1; g < CELLS; g++) {
      ctx.beginPath(); ctx.moveTo(g * SIZE, 0); ctx.lineTo(g * SIZE, cv.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, g * SIZE); ctx.lineTo(cv.width, g * SIZE); ctx.stroke();
    }

    ctx.save();
    ctx.shadowColor = '#e879f9';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(food.x * SIZE + SIZE / 2, food.y * SIZE + SIZE / 2, SIZE * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    for (var i = snake.length - 1; i >= 0; i--) {
      var s = snake[i];
      var t = i / Math.max(1, snake.length);
      var r = Math.round(0 + 167 * t);
      var gg = Math.round(212 - 73 * t);
      var b = Math.round(232 + 18 * t);
      ctx.fillStyle = 'rgb(' + r + ',' + gg + ',' + b + ')';
      if (i === 0) { ctx.save(); ctx.shadowColor = '#00d4e8'; ctx.shadowBlur = 16; }
      var pad = i === 0 ? 1.5 : 2.5;
      roundRect(s.x * SIZE + pad, s.y * SIZE + pad, SIZE - pad * 2, SIZE - pad * 2, 5);
      if (i === 0) ctx.restore();
    }
  }

  function speed() {
    return Math.max(75, 150 - Math.floor(score / 50) * 10);
  }

  function loop() {
    if (!alive) return;
    step();
    if (alive) timer = setTimeout(loop, speed());
  }

  function start() {
    reset();
    overEl.classList.remove('show');
    clearTimeout(timer);
    draw();
    timer = setTimeout(loop, 350);
  }

  function turn(x, y) {
    if (dir.x === -x && dir.y === -y) return;
    nextDir = { x: x, y: y };
  }

  document.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') { turn(0, -1); e.preventDefault(); }
    else if (k === 'ArrowDown' || k === 's' || k === 'S') { turn(0, 1); e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { turn(-1, 0); e.preventDefault(); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { turn(1, 0); e.preventDefault(); }
    else if (k === ' ' && !alive) { start(); e.preventDefault(); }
  });

  var sx = 0, sy = 0;
  cv.addEventListener('touchstart', function (e) {
    var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY;
  }, { passive: true });
  cv.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0];
    var dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? 1 : -1, 0);
    else turn(0, dy > 0 ? 1 : -1);
  }, { passive: true });

  playEl.addEventListener('click', start);
  document.getElementById('vhRestart').addEventListener('click', start);

  reset();
  draw();
})();
