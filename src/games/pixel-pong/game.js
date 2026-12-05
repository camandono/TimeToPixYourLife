/* ================= PIXEL PONG (v3.314) – Cartridge für PXY-Konsole =================
 * Einfaches Pong auf dem PXY-LCD. Steuerung: ◀ ▶ (Pfeile) für Schläger, A/✕ zum Starten/Pausieren.
 * Single-Player gegen KI (Pixelmonster) oder Two-Player (Pass & Play).
 * Keine Three.js-Abhängigkeit – läuft direkt auf dem LCD-Canvas.
 * Registriert sich via pxyRegisterGame('pixel-pong', { mount, unmount, update, key, ... }).
 */
(() => {
  const PXY_CFG = (typeof PXY_CFG !== 'undefined' ? PXY_CFG : { lcdW: 160, lcdH: 144 });
  const LCD_W = PXY_CFG.lcdW;
  const LCD_H = PXY_CFG.lcdH;
  const PADDLE_W = 3;
  const PADDLE_H = 18;
  const BALL_SIZE = 3;
  const PADDLE_SPEED = 3.5;
  const BALL_SPEED_BASE = 2.5;
  const BALL_SPEED_MAX = 6;
  const WIN_SCORE = 5;

  let api = null;
  let cv = null;
  let ctx = null;
  let animId = 0;
  let lastTs = 0;
  let mounted = false;

  // Game state
  let mode = 'menu'; // menu, playing, paused, gameover
  let menuSel = 0; // 0 = 1P, 1 = 2P
  let score = [0, 0];
  let paddleY = [0, 0];
  let ballX = 0, ballY = 0, ballVX = 0, ballVY = 0;
  let ballSpeed = BALL_SPEED_BASE;
  let winner = -1;
  let flash = 0;
  let aiDelay = 0;

  function resetBall(towardPlayer2) {
    ballX = LCD_W / 2;
    ballY = LCD_H / 2;
    ballSpeed = BALL_SPEED_BASE;
    const angle = (Math.random() - 0.5) * 0.8; // -0.4 to 0.4 rad
    const dir = towardPlayer2 ? 1 : -1;
    ballVX = Math.cos(angle) * ballSpeed * dir;
    ballVY = Math.sin(angle) * ballSpeed;
  }

  function resetGame() {
    score = [0, 0];
    paddleY = [(LCD_H - PADDLE_H) / 2, (LCD_H - PADDLE_H) / 2];
    resetBall(true);
    winner = -1;
    flash = 0;
  }

  function startGame(twoPlayer) {
    mode = 'playing';
    resetGame();
  }

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function drawPaddle(x, y) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(x, Math.round(y), PADDLE_W, PADDLE_H);
  }

  function drawBall() {
    ctx.fillStyle = '#fff';
    ctx.fillRect(Math.round(ballX - BALL_SIZE / 2), Math.round(ballY - BALL_SIZE / 2), BALL_SIZE, BALL_SIZE);
  }

  function drawScore() {
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(score[0], LCD_W / 4, 14);
    ctx.fillText(score[1], LCD_W * 3 / 4, 14);
    // Center line
    ctx.strokeStyle = '#888';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(LCD_W / 2, 0);
    ctx.lineTo(LCD_W / 2, LCD_H);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawMenu() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, LCD_W, LCD_H);
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText('PIXEL PONG', LCD_W / 2, 30);
    ctx.font = '10px monospace';
    const options = ['1 SPIELER', '2 SPIELER'];
    options.forEach((opt, i) => {
      const y = 60 + i * 22;
      ctx.fillStyle = i === menuSel ? '#ffd23f' : '#aaa';
      ctx.fillText(opt, LCD_W / 2, y);
      if (i === menuSel) {
        ctx.fillStyle = '#ffd23f';
        ctx.fillText('▶', LCD_W / 2 - 40, y);
      }
    });
    ctx.fillStyle = '#666';
    ctx.font = '8px monospace';
    ctx.fillText('A/✕: Start  ◀▶: Wählen', LCD_W / 2, LCD_H - 15);
  }

  function drawPaused() {
    drawGame();
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, LCD_W, LCD_H);
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#ffd23f';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSE', LCD_W / 2, LCD_H / 2 - 10);
    ctx.font = '9px monospace';
    ctx.fillStyle = '#fff';
    ctx.fillText('A/✕: Weiter  HOME: Menü', LCD_W / 2, LCD_H / 2 + 15);
  }

  function drawGameOver() {
    drawGame();
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, LCD_W, LCD_H);
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = winner === 0 ? '#4ecdc4' : '#ff6b6b';
    ctx.textAlign = 'center';
    ctx.fillText(winner === 0 ? 'GEWONNEN!' : 'VERLOREN', LCD_W / 2, LCD_H / 2 - 10);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${score[0]} : ${score[1]}`, LCD_W / 2, LCD_H / 2 + 10);
    ctx.font = '9px monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText('A/✕: Neues Spiel  HOME: Menü', LCD_W / 2, LCD_H / 2 + 30);
  }

  function drawGame() {
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, LCD_W, LCD_H);
    drawScore();
    drawPaddle(4, paddleY[0]);
    drawPaddle(LCD_W - 4 - PADDLE_W, paddleY[1]);
    drawBall();
    if (flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${flash / 10})`;
      ctx.fillRect(0, 0, LCD_W, LCD_H);
      flash--;
    }
  }

  function render() {
    if (!mounted || !ctx) return;
    if (mode === 'menu') drawMenu();
    else if (mode === 'paused') drawPaused();
    else if (mode === 'gameover') drawGameOver();
    else drawGame();
  }

  function update(ts) {
    if (mode !== 'playing') return;
    const dt = Math.min(50, (ts - lastTs) / 16.67);
    lastTs = ts;

    // Ball movement
    ballX += ballVX * dt;
    ballY += ballVY * dt;

    // Top/bottom wall bounce
    if (ballY - BALL_SIZE / 2 <= 0) {
      ballY = BALL_SIZE / 2;
      ballVY = -ballVY;
    } else if (ballY + BALL_SIZE / 2 >= LCD_H) {
      ballY = LCD_H - BALL_SIZE / 2;
      ballVY = -ballVY;
    }

    // Left paddle (Player 1)
    if (ballX - BALL_SIZE / 2 <= 4 + PADDLE_W &&
        ballY >= paddleY[0] && ballY <= paddleY[0] + PADDLE_H) {
      ballX = 4 + PADDLE_W + BALL_SIZE / 2;
      ballVX = -ballVX;
      // Add spin based on where it hit the paddle
      const hitPos = (ballY - (paddleY[0] + PADDLE_H / 2)) / (PADDLE_H / 2);
      ballVY += hitPos * 1.5;
      ballSpeed = Math.min(BALL_SPEED_MAX, ballSpeed + 0.15);
      const len = Math.hypot(ballVX, ballVY);
      ballVX = (ballVX / len) * ballSpeed;
      ballVY = (ballVY / len) * ballSpeed;
      flash = 4;
      if (typeof api?.sound === 'function' && api.sound()) {
        try { api.sound(); } catch {}
      }
    } else if (ballX - BALL_SIZE / 2 < 0) {
      // Player 2 scores
      score[1]++;
      flash = 8;
      if (score[1] >= WIN_SCORE) { winner = 1; mode = 'gameover'; }
      else resetBall(true);
    }

    // Right paddle (Player 2 or AI)
    if (ballX + BALL_SIZE / 2 >= LCD_W - 4 - PADDLE_W &&
        ballY >= paddleY[1] && ballY <= paddleY[1] + PADDLE_H) {
      ballX = LCD_W - 4 - PADDLE_W - BALL_SIZE / 2;
      ballVX = -ballVX;
      const hitPos = (ballY - (paddleY[1] + PADDLE_H / 2)) / (PADDLE_H / 2);
      ballVY += hitPos * 1.5;
      ballSpeed = Math.min(BALL_SPEED_MAX, ballSpeed + 0.15);
      const len = Math.hypot(ballVX, ballVY);
      ballVX = (ballVX / len) * ballSpeed;
      ballVY = (ballVY / len) * ballSpeed;
      flash = 4;
    } else if (ballX + BALL_SIZE / 2 > LCD_W) {
      // Player 1 scores
      score[0]++;
      flash = 8;
      if (score[0] >= WIN_SCORE) { winner = 0; mode = 'gameover'; }
      else resetBall(false);
    }

    // AI for Player 2 (1P mode)
    if (menuSel === 0) { // 1P mode
      aiDelay += dt;
      if (aiDelay > 3) { // Reaction delay
        const target = ballY - PADDLE_H / 2;
        if (paddleY[1] + PADDLE_H / 2 < target - 2) paddleY[1] += PADDLE_SPEED * dt * 0.85;
        else if (paddleY[1] + PADDLE_H / 2 > target + 2) paddleY[1] -= PADDLE_SPEED * dt * 0.85;
        paddleY[1] = clamp(paddleY[1], 0, LCD_H - PADDLE_H);
      }
    }
  }

  function loop(ts) {
    lastTs = ts;
    update(ts);
    render();
    animId = requestAnimationFrame(loop);
  }

  function key(k, down) {
    if (!down) return;

    if (mode === 'menu') {
      if (k === 'up' || k === 'u') { menuSel = (menuSel - 1 + 2) % 2; if (typeof api?.sound === 'function') api.sound(); render(); }
      else if (k === 'down' || k === 'd') { menuSel = (menuSel + 1) % 2; if (typeof api?.sound === 'function') api.sound(); render(); }
      else if (k === 'cross' || k === 'a' || k === 'start') { startGame(menuSel === 1); lastTs = performance.now(); animId = requestAnimationFrame(loop); }
    } else if (mode === 'playing') {
      if (k === 'left' || k === 'l') paddleY[0] = clamp(paddleY[0] - PADDLE_SPEED * 4, 0, LCD_H - PADDLE_H);
      else if (k === 'right' || k === 'r') paddleY[0] = clamp(paddleY[0] + PADDLE_SPEED * 4, 0, LCD_H - PADDLE_H);
      // 2P mode: W/S for Player 2
      if (menuSel === 1) {
        if (k === 'up' || k === 'u') paddleY[1] = clamp(paddleY[1] - PADDLE_SPEED * 4, 0, LCD_H - PADDLE_H);
        else if (k === 'down' || k === 'd') paddleY[1] = clamp(paddleY[1] + PADDLE_SPEED * 4, 0, LCD_H - PADDLE_H);
      }
      else if (k === 'cross' || k === 'a' || k === 'start') { mode = 'paused'; render(); }
    } else if (mode === 'paused') {
      if (k === 'cross' || k === 'a' || k === 'start') { mode = 'playing'; lastTs = performance.now(); animId = requestAnimationFrame(loop); }
      else if (k === 'home') { mode = 'menu'; render(); }
    } else if (mode === 'gameover') {
      if (k === 'cross' || k === 'a' || k === 'start') { startGame(menuSel === 1); lastTs = performance.now(); animId = requestAnimationFrame(loop); }
      else if (k === 'home') { mode = 'menu'; render(); }
    }
  }

  function mount() {
    if (!api) return;
    cv = document.createElement('canvas');
    cv.width = LCD_W;
    cv.height = LCD_H;
    cv.style.imageRendering = 'pixelated';
    cv.style.width = '100%';
    cv.style.height = '100%';
    ctx = cv.getContext('2d');
    api.mount(cv);
    mounted = true;
    mode = 'menu';
    menuSel = 0;
    resetGame();
    render();
  }

  function unmount() {
    cancelAnimationFrame(animId);
    if (cv && cv.parentNode) cv.remove();
    mounted = false;
  }

  function pause() {
    cancelAnimationFrame(animId);
  }

  function resume() {
    if (mode === 'playing') {
      lastTs = performance.now();
      animId = requestAnimationFrame(loop);
    }
  }

  // Register with PXY
  if (typeof pxyRegisterGame === 'function') {
    pxyRegisterGame('pixel-pong', { mount, unmount, key, pause, resume });
  }
})();