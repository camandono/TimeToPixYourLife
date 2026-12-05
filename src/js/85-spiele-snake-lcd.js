/* ================= SNAKE AUF DEM GERÄT (v3.313, Wunsch von Andi) – ersetzt das alte Pixel-Snake im Fenster =================
 * Läuft DURCHSICHTIG direkt auf dem Display des zuletzt gewählten Geräts (Ei oder Konsole, #lcdslot). Das Pixelmonster lebt dahinter weiter.
 * Steuern: Wischen aufs Display, Steuerkreuz am Gerät, Pfeiltasten/WASD. Menü (START / ENDE) per Tippen.
 * Aus dem Spiel von Andi übernommen: Raster, Richtungs-Warteschlange (keine 180°-Wende), Level alle 4 Snacks mit mehr Tempo,
 * Combo-Fenster 3 s, Spezial-Snack jeder 8., Zerfall der Schlange am Ende. NICHT übernommen: Meteore, Katze, Story, Terminal, Logos, Fremdtöne.
 * Während des Spiels: body.snakeplay (CSS sperrt alles außerhalb des Geräts), Vorrang-Rang „snake“ (keine Szenen/Reaktionen/Blasen),
 * keine Toasts, keine Auto-Fenster. Alle Gerätetasten außer dem Steuerkreuz sind ohne Funktion. Belohnung wie bisher über gameResult('snake'). */
const SNK = {CS: 4, COLS: 20, ROWS: 16, BASE_MS: 150, MIN_MS: 60, EVERY: 4, SPEED: .12, COMBO_MS: 3000, SWIPE: 20, SPECIAL: 8};
const SNK_FOOD = ['#ffff00', '#40e0d0', '#ffffff', '#ff69b4', '#32cd32'];
let _snk = null;
const SNK_FONT = (() => { const o = {}; const d = {
  0: '###|#.#|#.#|#.#|###', 1: '.#.|##.|.#.|.#.|###', 2: '###|..#|###|#..|###', 3: '###|..#|.##|..#|###', 4: '#.#|#.#|###|..#|..#', 5: '###|#..|###|..#|###', 6: '###|#..|###|#.#|###', 7: '###|..#|.#.|.#.|.#.', 8: '###|#.#|###|#.#|###', 9: '###|#.#|###|..#|###',
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#', I: '###|.#.|.#.|.#.|###', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###',
  M: '#.#|###|###|#.#|#.#', N: '##.|#.#|#.#|#.#|#.#', O: '.#.|#.#|#.#|#.#|.#.', P: '##.|#.#|##.|#..|#..', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###', V: '#.#|#.#|#.#|#.#|.#.', W: '#.#|#.#|###|###|#.#', X: '#.#|#.#|.#.|#.#|#.#', Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###',
  '/': '..#|..#|.#.|#..|#..', '-': '...|...|###|...|...', '!': '#|#|#|.|#'}; Object.keys(d).forEach(k => { o[k] = d[k].split('|'); }); return o; })();
function snkTW(s, sc = 1) { let w = 0; for (const ch of String(s)) { const g = SNK_FONT[ch]; w += (g ? g[0].length + 1 : 2) * sc; } return Math.max(0, w - sc); }
function snkText(c, s, x, y, col, sc = 1, sh = null) {
  for (let pass = sh ? 0 : 1; pass < 2; pass++) { let cx = x + (pass === 0 ? sc : 0); const cy = y + (pass === 0 ? sc : 0), cc = pass === 0 ? sh : col;
    for (const ch of String(s)) { const g = SNK_FONT[ch]; if (!g) { cx += 2 * sc; continue; } g.forEach((row, j) => [...row].forEach((v, k) => { if (v === '#') R(c, cx + k * sc, cy + j * sc, sc, sc, cc); })); cx += (g[0].length + 1) * sc; } }
}
function snkPat(c, rows, x, y, map) { rows.forEach((row, j) => [...row].forEach((ch, k) => { if (map[ch]) R(c, x + k, y + j, 1, 1, map[ch]); })); }

/* ---------- Spiellogik (rein, ohne Anzeige) ---------- */
function snkNew(rnd = Math.random) {
  const g = {snake: [{x: 8, y: 8}, {x: 7, y: 8}, {x: 6, y: 8}], dir: {x: 1, y: 0}, queue: [], food: null, foodCol: SNK_FOOD[0], special: false, score: 0, eaten: 0, level: 1, combo: 0, lastEat: 0, ate: null, over: false};
  snkPlace(g, rnd); return g;
}
function snkPlace(g, rnd = Math.random) {
  let c, n = 0; do { c = {x: Math.floor(rnd() * SNK.COLS), y: Math.floor(rnd() * SNK.ROWS)}; n++; } while (g.snake.some(s => s.x === c.x && s.y === c.y) && n < 500);
  g.food = c; g.special = (g.eaten + 1) % SNK.SPECIAL === 0; g.foodCol = SNK_FOOD[Math.floor(rnd() * SNK_FOOD.length)];
}
function snkTurn(g, dx, dy) {
  const ref = g.queue.length ? g.queue[g.queue.length - 1] : g.dir;
  if ((dx === -ref.x && dy === -ref.y) || (dx === ref.x && dy === ref.y) || g.queue.length >= 3) return false;
  g.queue.push({x: dx, y: dy}); return true;
}
function snkInterval(level) { return Math.max(SNK.MIN_MS, Math.round(SNK.BASE_MS / (1 + (level - 1) * SNK.SPEED))); }
/* ein Schritt → 'move' | 'eat' | 'dead' */
function snkStep(g, t, rnd = Math.random) {
  if (g.queue.length) g.dir = g.queue.shift();
  const h = {x: g.snake[0].x + g.dir.x, y: g.snake[0].y + g.dir.y}; g.ate = null;
  if (h.x < 0 || h.y < 0 || h.x >= SNK.COLS || h.y >= SNK.ROWS || g.snake.slice(0, -1).some(s => s.x === h.x && s.y === h.y)) { g.over = true; return 'dead'; }
  g.snake.unshift(h);
  if (h.x === g.food.x && h.y === g.food.y) {
    const sp = g.special, lv = g.level; g.combo = g.lastEat && t - g.lastEat < SNK.COMBO_MS ? g.combo + 1 : 1; g.lastEat = t;
    g.score += (sp ? 3 : 1) + (g.combo >= 3 ? 1 : 0); g.eaten++; if (sp) g.snake.push({...g.snake[g.snake.length - 1]});
    if (g.eaten % SNK.EVERY === 0) g.level++;
    g.ate = {special: sp, levelUp: g.level > lv}; snkPlace(g, rnd); return 'eat';
  }
  g.snake.pop(); return 'move';
}

/* ---------- Anzeige und Bedienung ---------- */
const SNK_BTN = {start: [22, 28, 36, 11], end: [22, 42, 36, 11]};
function snkActive() { return !!_snk; }
function gameSnake() {
  if (_snk) return;
  closeModal();
  if (S.ui.tab !== 'pet') { S.ui.tab = 'pet'; if (typeof renderNav === 'function') renderNav(); renderView(); }
  mode = 'normal'; menuSel = -1; window.scrollTo(0, 0);
  if (typeof rpcQuietBehind === 'function') rpcQuietBehind();
  const slot = $('#lcdslot'); if (!slot) { S.pet.st.energy = Math.min(100, S.pet.st.energy + 10); save(); return; }
  lcdPalette();
  const p = S.pet, cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'snkcv';
  const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  const s = _snk = {g: snkNew(), phase: 'menu', cv, c, last: 0, acc: 0, wait: 0, deadT: 0, f: 0, played: false, chomp: 0, parts: [], down: false, sx: 0, sy: 0, K: petColors(p.line, {look: p.look, shiny: p.shiny}, Math.max(4, p.stage))};
  document.body.classList.add('snakeplay'); document.querySelectorAll('.petbub,.petdock').forEach(e => e.remove());
  const pt = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H}; };
  const hit = (q, b) => q.x >= b[0] && q.x < b[0] + b[2] && q.y >= b[1] && q.y < b[1] + b[3];
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (!_snk) return;
    if (s.phase === 'menu') { const q = pt(e); if (hit(q, SNK_BTN.start)) snkStart(); else if (hit(q, SNK_BTN.end)) snkQuit(); return; }
    if (s.phase === 'pause') { snkResume(); return; }
    s.down = true; s.sx = e.clientX; s.sy = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch (er) { logErr('snk:cap', er); } });
  cv.addEventListener('pointermove', e => { if (!s.down || (s.phase !== 'play' && s.phase !== 'ready')) return; e.preventDefault();
    const dx = e.clientX - s.sx, dy = e.clientY - s.sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < SNK.SWIPE) return;
    if (Math.abs(dx) > Math.abs(dy)) snkTurn(s.g, Math.sign(dx), 0); else snkTurn(s.g, 0, Math.sign(dy)); s.sx = e.clientX; s.sy = e.clientY; });
  const up = () => { s.down = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  s.keyFn = e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, m = {ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0]}[k];
    if (m) { e.preventDefault(); if (s.phase === 'pause') snkResume(); else if (s.phase === 'play' || s.phase === 'ready') snkTurn(s.g, m[0], m[1]); }
    else if ((k === 'Enter' || k === ' ') && s.phase === 'menu') { e.preventDefault(); snkStart(); }
    else if ((k === 'Enter' || k === ' ' || k === 'p') && s.phase === 'pause') { e.preventDefault(); snkResume(); }
    else if (k === 'p') { e.preventDefault(); snkPause(); } else if (k === 'Escape') snkBack(); };
  window.addEventListener('keydown', s.keyFn);
  slot.appendChild(cv); taktAdd('snake', snkFrame); snkDraw();
}
function snkAttach(slot) { if (_snk && slot && _snk.cv.parentNode !== slot) slot.appendChild(_snk.cv); }
function snkStart() { const s = _snk; if (!s || s.phase !== 'menu') return; s.phase = 'ready'; s.wait = 0; s.played = true; sfx('ok'); playMusic('game'); }
function snkKey(k) { const s = _snk; if (!s) return false; const m = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]}[k]; if (m && s.phase === 'pause') snkResume(); else if (m && (s.phase === 'play' || s.phase === 'ready')) snkTurn(s.g, m[0], m[1]); return true; }
/* v3.315: Pause – automatisch, wenn die App in den Hintergrund geht, oder per Taste P. Fortsetzen per Tippen, Steuerkreuz oder Enter;
   danach kommt wieder die kurze Bereit-Phase (700 ms), damit niemand blind in die Wand fährt. */
function snkPause() { const s = _snk; if (!s || (s.phase !== 'play' && s.phase !== 'ready')) return false; s.phase = 'pause'; s.down = false; s.g.queue = []; bgMusic(); snkDraw(); return true; }
function snkResume() { const s = _snk; if (!s || s.phase !== 'pause') return false; s.phase = 'ready'; s.wait = 0; s.last = 0; sfx('ok'); playMusic('game'); return true; }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) snkPause(); });
function snkBack() { if (!_snk) return false; snkQuit(); return true; }
function snkQuit() { const s = _snk; if (!s) return; if (s.phase === 'dead') return; if (s.g.score > 0) snkFinish(); else snkEnd(); }
function snkEnd() {
  const s = _snk; if (!s) return; _snk = null; taktDel('snake'); window.removeEventListener('keydown', s.keyFn);
  document.body.classList.remove('snakeplay'); if (s.cv.parentNode) s.cv.remove(); if (GK.id === 'snake' && !s.g.score) gkEnd();   // mit Punkten beendet gameResult die Sitzung
  if (!s.played && S.pet) { S.pet.st.energy = Math.min(100, S.pet.st.energy + 10); save(); }   // nur Menü angesehen → Energie zurück
  bgMusic();
}
function snkFinish() {
  const s = _snk; if (!s) return; const score = s.g.score; snkEnd();
  const rec = score > (S.stats.bestSnake || 0); S.stats.bestSnake = Math.max(S.stats.bestSnake || 0, score);
  setTimeout(() => gameResult('snake', 'Pixel-Snake', `${score} Snacks${rec && score > 0 ? ' – Rekord!' : ''}`, Math.min(80, score * 3), Math.min(30, 8 + score * 2), Math.min(20, 3 + score), {hunger: Math.min(15, score * 2), score}), 150);
}
function snkDie() {
  const s = _snk, CS = SNK.CS; s.phase = 'dead'; s.deadT = 0; sfx('hit');
  s.parts = s.g.snake.map((q, i) => ({x: q.x * CS + 1, y: q.y * CS + 1, vx: (Math.random() - .5) * 1.2, vy: -Math.random() * 1.4 - .3, col: i % 2 ? s.K.base : s.K.dark}));
}
function snkFrame(ts) {
  const s = _snk; if (!s) return; const dt = s.last ? Math.min(100, ts - s.last) : 16; s.last = ts; s.f++;
  if (s.phase === 'ready') { s.wait += dt; if (s.wait >= 700) { s.phase = 'play'; s.acc = 0; } }
  else if (s.phase === 'play') {
    s.acc += dt; let iv = snkInterval(s.g.level);
    while (s.acc >= iv && s.phase === 'play') { s.acc -= iv; const r = snkStep(s.g, Date.now());
      if (r === 'eat') { s.chomp = 4; sfx(s.g.ate.special ? 'coin' : 'eat'); if (s.g.ate.levelUp) sfx('ok'); } else if (r === 'dead') snkDie(); iv = snkInterval(s.g.level); }
  } else if (s.phase === 'dead') {
    s.deadT += dt; s.parts.forEach(q => { q.vy += .07 * dt / 16.7; q.x += q.vx * dt / 16.7; q.y += q.vy * dt / 16.7; });
    if (s.deadT >= 1100) return snkFinish();
  }
  if (s.f % 30 === 0 && typeof _say !== 'undefined' && _say) _say.until = 0;   // Pixelmonster bleibt stumm
  snkDraw();
}
function snkDraw() {
  const s = _snk; if (!s) return; const c = s.c, g = s.g, CS = SNK.CS, K = s.K, O = OUT;
  c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(20,10,40,.14)'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.14)';
  for (let y = 0; y < H; y += CS) for (let x = 0; x < W; x += CS) c.fillRect(x, y, 1, 1);
  if (s.phase !== 'menu' || true) { // Snack
    const fx = g.food.x * CS, fy = g.food.y * CS;
    if (g.special) snkPat(c, ['..OO..', '.OGGO.', 'OGWGGO', 'OGGGGO', '.OGGO.', '..OO..'], fx - 1, fy - 1, {O, G: '#ffcf3f', W: s.f % 24 < 12 ? '#fff6c8' : '#ff9f1a'});
    else snkPat(c, ['OOOO', 'OWBO', 'OBBO', 'OOOO'], fx, fy, {O, W: '#ffffff', B: g.foodCol});
  }
  const n = g.snake.length, col = i => i % 2 ? K.base : K.dark;
  for (let i = n - 1; i >= 1; i--) { const q = g.snake[i]; R(c, q.x * CS, q.y * CS, CS, CS, O); R(c, q.x * CS + 1, q.y * CS + 1, CS - 2, CS - 2, col(i)); }
  for (let i = 0; i < n - 1; i++) { const a = g.snake[i], b = g.snake[i + 1], cc = i === 0 ? K.base : col(i);
    if (a.y === b.y && a.x !== b.x) R(c, Math.min(a.x, b.x) * CS + CS - 1, a.y * CS + 1, 2, CS - 2, cc); else if (a.x === b.x && a.y !== b.y) R(c, a.x * CS + 1, Math.min(a.y, b.y) * CS + CS - 1, CS - 2, 2, cc); }
  if (s.phase !== 'dead') { // Kopf 6×6 mit Augen
    const h = g.snake[0], hx = h.x * CS - 1, hy = h.y * CS - 1, d = g.dir; R(c, hx, hy, 6, 6, O); R(c, hx + 1, hy + 1, 4, 4, K.base); P(c, hx + 1, hy + 1, K.light);
    const eyes = d.x > 0 ? [[2, 0, 3, 0], [2, 3, 3, 3]] : d.x < 0 ? [[1, 0, 0, 0], [1, 3, 0, 3]] : d.y < 0 ? [[0, 1, 0, 0], [3, 1, 3, 0]] : [[0, 2, 0, 3], [3, 2, 3, 3]];
    eyes.forEach(([a, b, e, f]) => { P(c, hx + 1 + a, hy + 1 + b, '#ffffff'); P(c, hx + 1 + e, hy + 1 + f, '#1a1030'); });
    if (s.chomp > 0) { s.chomp--; P(c, hx + 2 + d.x * 4, hy + 2 + d.y * 4, '#ff3d6d'); P(c, hx + 3 + d.x * 4, hy + 3 + d.y * 4, '#ff3d6d'); }
  } else s.parts.forEach(q => R(c, q.x, q.y, 2, 2, q.col));
  snkText(c, String(g.score), 2, 2, '#ffffff', 1, O); const lv = 'L' + g.level; snkText(c, lv.replace('L', 'L'), W - snkTW(lv) - 2, 2, '#ffe14f', 1, O);
  if (g.combo >= 3 && Date.now() - g.lastEat < SNK.COMBO_MS && s.phase === 'play') snkText(c, 'X' + g.combo, 2, 9, '#ff8fc7', 1, O);
  if (s.phase === 'pause') { c.fillStyle = 'rgba(26,16,48,.72)'; c.fillRect(10, 20, 60, 24); snkText(c, 'PAUSE', Math.round((W - snkTW('PAUSE', 2)) / 2), 23, '#ffe14f', 2, O); snkText(c, 'TIPPEN', Math.round((W - snkTW('TIPPEN')) / 2), 36, '#ffffff', 1, O); }
  if (s.phase === 'dead') snkText(c, 'GAME OVER', Math.round((W - snkTW('GAME OVER')) / 2), 29, '#ffffff', 1, O);
  if (s.phase === 'menu') {
    c.fillStyle = 'rgba(26,16,48,.72)'; c.fillRect(4, 3, 72, 58); R(c, 4, 3, 72, 1, '#ffcf3f'); R(c, 4, 60, 72, 1, '#ffcf3f'); R(c, 4, 3, 1, 58, '#ffcf3f'); R(c, 75, 3, 1, 58, '#ffcf3f');
    snkText(c, 'SNAKE', Math.round((W - snkTW('SNAKE', 2)) / 2), 7, '#58d26b', 2, O);
    const rk = 'REKORD ' + (S.stats.bestSnake || 0); snkText(c, rk, Math.round((W - snkTW(rk)) / 2), 20, '#ffe14f', 1, O);
    [['start', 'START', '#58d26b'], ['end', 'ENDE', '#ff8fc7']].forEach(([k, t, cl]) => { const b = SNK_BTN[k]; R(c, b[0], b[1], b[2], b[3], O); R(c, b[0] + 1, b[1] + 1, b[2] - 2, b[3] - 2, cl); snkText(c, t, b[0] + Math.round((b[2] - snkTW(t)) / 2), b[1] + 3, O); });
    const hn = 'WISCHEN / KREUZ'; snkText(c, hn, Math.round((W - snkTW(hn)) / 2), 55, '#ffffff', 1, O);
  }
}
