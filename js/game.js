/* ============================================================
   记忆画廊 — 翻牌配对小游戏
   ============================================================ */
(function () {
  'use strict';

  var board = document.getElementById('board');
  if (!board) return;

  var SYMBOLS = ['📷', '🎞️', '🌊', '🏔️', '🌸', '🌙', '☕', '✨'];
  var BEST_KEY = 'shiguang-memory-best';

  var movesEl = document.getElementById('moves');
  var timerEl = document.getElementById('timer');
  var matchedEl = document.getElementById('matched');
  var winOverlay = document.getElementById('winOverlay');
  var winStats = document.getElementById('winStats');
  var winBest = document.getElementById('winBest');

  var cards = [];
  var first = null;
  var second = null;
  var lock = false;
  var moves = 0;
  var matched = 0;
  var seconds = 0;
  var timerId = null;
  var started = false;

  /* —— 构建并洗牌 —— */
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function buildDeck() {
    var deck = SYMBOLS.concat(SYMBOLS).map(function (symbol, i) {
      return { id: i, symbol: symbol };
    });
    return shuffle(deck);
  }

  function render() {
    board.innerHTML = '';
    cards.forEach(function (c) {
      var el = document.createElement('div');
      el.className = 'card';
      el.dataset.id = c.id;
      el.innerHTML =
        '<div class="card-inner">' +
          '<div class="card-face card-front">' + c.symbol + '</div>' +
          '<div class="card-face card-back"><span class="mark">拾</span></div>' +
        '</div>';
      el.addEventListener('click', function () { onCardClick(el, c); });
      board.appendChild(el);
    });
  }

  function reset() {
    stopTimer();
    cards = buildDeck();
    first = second = null;
    lock = false;
    moves = 0;
    matched = 0;
    seconds = 0;
    started = false;
    movesEl.textContent = '0';
    timerEl.textContent = '00:00';
    matchedEl.textContent = '0 / ' + SYMBOLS.length;
    winOverlay.classList.remove('show');
    render();
  }

  /* —— 计时 —— */
  function startTimer() {
    started = true;
    timerId = setInterval(function () {
      seconds++;
      timerEl.textContent = fmt(seconds);
    }, 1000);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }
  function fmt(s) {
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  /* —— 点击 —— */
  function onCardClick(el, card) {
    if (lock || el.classList.contains('flipped') || el.classList.contains('matched')) return;
    if (!started) startTimer();

    el.classList.add('flipped');

    if (!first) {
      first = { el: el, card: card };
      return;
    }
    second = { el: el, card: card };
    moves++;
    movesEl.textContent = moves;

    if (first.card.symbol === second.card.symbol) {
      matchPair();
    } else {
      lock = true;
      first.el.classList.add('wrong');
      second.el.classList.add('wrong');
      setTimeout(function () {
        first.el.classList.remove('flipped', 'wrong');
        second.el.classList.remove('flipped', 'wrong');
        first = second = null;
        lock = false;
      }, 720);
    }
  }

  function matchPair() {
    first.el.classList.add('matched');
    second.el.classList.add('matched');
    matched++;
    matchedEl.textContent = matched + ' / ' + SYMBOLS.length;
    first = second = null;
    if (matched === SYMBOLS.length) win();
  }

  /* —— 胜利 —— */
  function win() {
    stopTimer();
    winStats.textContent = '用时 ' + fmt(seconds) + ' · 步数 ' + moves;
    var best = loadBest();
    if (!best || moves < best.moves || (moves === best.moves && seconds < best.seconds)) {
      saveBest({ moves: moves, seconds: seconds });
      best = { moves: moves, seconds: seconds };
      winBest.textContent = '🎉 新纪录！';
    } else {
      winBest.textContent = '最佳记录：' + fmt(best.seconds) + ' · ' + best.moves + ' 步';
    }
    setTimeout(function () {
      winOverlay.classList.add('show');
      confetti();
    }, 500);
  }

  function loadBest() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY)); } catch (e) { return null; }
  }
  function saveBest(b) {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) {}
  }

  /* —— 纸屑彩带 —— */
  function confetti() {
    var canvas = document.getElementById('confetti');
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.scale(dpr, dpr);

    var colors = ['#C14E28', '#E07A4A', '#B9933F', '#2f5d3a', '#6a5cff', '#36d1dc', '#ff9ec6'];
    var particles = [];
    for (var i = 0; i < 140; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * window.innerHeight * 0.4,
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 10,
        c: colors[(Math.random() * colors.length) | 0],
        vy: 2 + Math.random() * 3.5,
        vx: -1.5 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vr: -0.1 + Math.random() * 0.2
      });
    }

    var frames = 0;
    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles.forEach(function (p) {
        p.y += p.vy;
        p.x += p.vx;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frames++;
      if (frames < 220) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    tick();
  }

  /* —— 按钮 —— */
  document.getElementById('restartBtn').addEventListener('click', reset);
  document.getElementById('shuffleBtn').addEventListener('click', reset);
  document.getElementById('winAgain').addEventListener('click', function () {
    winOverlay.classList.remove('show');
    reset();
  });

  reset();
})();
