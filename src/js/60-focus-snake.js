/* ================= FOKUS-MODUS: DAS MONSTER LERNT ================= */
// Eigene Mini-Schrift (3x5) für Uhr, Tafel und fliegende Zeichen
const SF = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '###'], 6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
  ':': ['.', '#', '.', '#', '.'], '%': ['#.#', '..#', '.#.', '#..', '#.#'], '+': ['...', '.#.', '###', '.#.', '...'], '=': ['...', '###', '...', '###', '...'], '?': ['##.', '..#', '.#.', '...', '.#.'],
  '!': ['#', '#', '#', '.', '#'], A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'], x: ['...', '#.#', '.#.', '#.#', '...'],
};
function stxt(ctx, s, x, y, c) { ctx.fillStyle = C(c); let cx = x; for (const ch of String(s)) { const g = SF[ch]; if (!g) { cx += 2; continue; } g.forEach((row, j) => [...row].forEach((v, k) => { if (v === '#') ctx.fillRect(cx + k, y + j, 1, 1); })); cx += g[0].length + 1; } }
const STUDY_BOOKS = ['#ff5c5c', '#3fa9ff', '#ffcf3f', '#58d26b', '#9b6bff', '#ff8fc7', '#ff9f43', '#5ce1e6'];
const STUDY_GLYPHS = ['A', 'B', 'C', '1', '2', '3', '+', '=', 'x', '?', '7', '9'];
let _studyFx = [], _studyLastMs = -1;
function studyPhase(t) { // Ablauf in Schleife (Sekunden): lesen -> schreiben -> grübeln -> Geistesblitz -> Schluck Kakao
  const c = t % 22; return c < 6 ? 'read' : c < 11 ? 'write' : c < 14 ? 'think' : c < 16.5 ? 'idea' : c < 19 ? 'read' : 'sip';
}
function drawStudy(ctx, p) {
  const f = S.focus; const total = f.dur * 6e4; const el = now() - f.start; const prog = clamp(el / total, 0, 1); const left = Math.max(0, total - el);
  const t = el / 1000; const ph = studyPhase(t); const hr = new Date().getHours(); const nightSky = hr < 7 || hr >= 19;
  // --- Raum ---
  R(ctx, 0, 9, W, 36, '#8a78c8'); for (let x = 0; x < W; x += 6) R(ctx, x, 9, 3, 36, '#9584d2'); // Tapete
  R(ctx, 0, 43, W, 2, '#5a4790'); // Fußleiste
  for (let y = 45; y < H; y += 4) { R(ctx, 0, y, W, 4, y % 8 === 1 ? '#c48a54' : '#b37b47'); R(ctx, ((y * 7) % 23) + 4, y, 1, 4, '#8a5a34'); R(ctx, ((y * 13) % 31) + 40, y, 1, 4, '#8a5a34'); }
  // Fenster rechts oben mit Tag/Nacht
  R(ctx, 60, 12, 17, 14, '#1a1030'); R(ctx, 61, 13, 15, 12, nightSky ? '#1b2a5a' : '#7fd0ff');
  if (nightSky) { P(ctx, 72, 15, '#fff6c8'); P(ctx, 73, 15, '#fff6c8'); P(ctx, 72, 16, '#fff6c8'); for (let i = 0; i < 4; i++) if ((FRAME + i * 5) % 14 < 9) P(ctx, 63 + i * 3, 17 + (i % 2) * 4, '#ffffff'); }
  else { R(ctx, 70, 15, 3, 3, '#ffe14f'); const cx = 61 + ((FRAME >> 2) % 20) - 4; R(ctx, cx, 20, 5, 2, '#ffffff'); R(ctx, cx + 1, 19, 3, 1, '#ffffff'); }
  R(ctx, 68, 13, 1, 12, '#1a1030'); R(ctx, 61, 19, 15, 1, '#1a1030'); R(ctx, 59, 25, 19, 1, '#c9a27a');
  // Bücherregal links
  R(ctx, 2, 11, 16, 32, '#5e3a1e'); R(ctx, 3, 12, 14, 30, '#3a2412');
  [13, 23, 33].forEach((sy, row) => { R(ctx, 3, sy + 8, 14, 1, '#8a5a34'); let x = 4; for (let i = 0; i < 5; i++) { const h = 5 + ((i + row) % 3); const pulled = row === 1 && i === 2 && (FRAME % 160) < 40; R(ctx, x - (pulled ? 0 : 0), sy + 8 - h - (pulled ? 2 : 0), 2, h, STUDY_BOOKS[(i + row * 3) % 8]); P(ctx, x, sy + 8 - h + 1 - (pulled ? 2 : 0), '#ffffff'); x += 3; if (x > 15) break; } });
  // Tafel mit Lernfortschritt
  R(ctx, 22, 11, 34, 18, '#8a5a34'); R(ctx, 23, 12, 32, 16, '#1f4a3a');
  const lines = Math.floor(prog * 12); for (let i = 0; i < Math.min(lines, 6); i++) { const ly = 20 + (i % 3) * 3; const lx = i < 3 ? 24 : 45; const w2c = 1; const w2 = 4 + ((i * 5) % 5) + w2c - 1; for (let k = 0; k < w2; k++) if ((k + i) % 4 !== 3) P(ctx, lx + k, ly + ((k + i) % 2), '#d8f0e0'); }
  const mm = Math.floor(left / 6e4), ss = Math.floor(left % 6e4 / 1000); stxt(ctx, pad(mm) + ':' + pad(ss), 30, 13, '#ffffff');
  if (prog >= 0.5) { P(ctx, 51, 14, '#ffe14f'); P(ctx, 50, 15, '#ffe14f'); P(ctx, 52, 15, '#ffe14f'); P(ctx, 51, 16, '#ffe14f'); } // Sternchen ab Halbzeit
  R(ctx, 26, 28, 4, 1, '#ffffff'); // Kreide
  // Wanduhr
  const ux = 58, uy = 33; const ub = new PixBuf(); ub.ell(0, 0, 4, 4, '#fff6e0'); ub.outline('#1a1030'); ub.draw(ctx, ux, uy); const a = (Date.now() / 1000) % 60 / 60 * Math.PI * 2; P(ctx, ux, uy, '#1a1030'); P(ctx, ux + Math.round(Math.sin(a) * 3), uy - Math.round(Math.cos(a) * 3), '#ff3d6d'); P(ctx, ux + Math.round(Math.sin(a) * 2), uy - Math.round(Math.cos(a) * 2), '#ff3d6d'); P(ctx, ux, uy - 2, '#1a1030');
  // --- Pixelmonster am Schreibtisch ---
  const g = speciesGeo(p.stage, p.line); const ox = 38; let oy = 44 - (p.stage >= 6 ? 1 : 0); let mood = 'happy', armsUp = false, blink = FRAME % 40 < 2;
  if (ph === 'read') { oy += (Math.floor(t * 1.5) % 2); mood = 'happy'; }
  else if (ph === 'write') { armsUp = Math.floor(t * 5) % 2 === 0; }
  else if (ph === 'think') { mood = (Math.floor(t * 2) % 2) ? 'tired' : 'happy'; }
  else if (ph === 'idea') { mood = 'happy'; armsUp = true; oy -= Math.abs(Math.round(Math.sin(t * 9) * 2)); }
  else if (ph === 'sip') { mood = Math.floor(t) % 2 ? 'eat' : 'happy'; }
  if (anim && anim.type !== 'grad') { const at = (now() - anim.t0) / 1000; armsUp = true; oy -= Math.abs(Math.round(Math.sin(at * 8) * 2)); if (at > 1.5) anim = null; }
  const eq = Object.assign({}, p.equip, {hold: null, back: null});
  drawPetCached(ctx, p.line, p.stage, {mood, shiny: p.shiny, blink, frame: FRAME, squash: 0, armsUp, step: false, look: p.look}, eq, ox, oy);
  // Lesebrille
  if (!eq.face) { const ey = oy + g.eyeY; [-1, 1].forEach(sd => { const ex = ox + sd * g.eyeX; [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1], [-2, 0], [2, 0]].forEach(([dx, dy]) => P(ctx, ex + dx, ey + dy, '#2a1d4a')); }); R(ctx, ox - g.eyeX + 3, oy + g.eyeY - 1, Math.max(1, 2 * g.eyeX - 5), 1, '#2a1d4a'); }
  // Schreibtisch
  R(ctx, 8, 47, 64, 3, '#a06a3c'); R(ctx, 8, 47, 64, 1, '#c98a54'); R(ctx, 8, 50, 64, 1, '#5e3a1e'); R(ctx, 11, 51, 3, 13, '#7a4e2c'); R(ctx, 66, 51, 3, 13, '#7a4e2c'); R(ctx, 24, 51, 32, 6, '#8a5a34'); R(ctx, 38, 53, 4, 1, '#ffcf3f');
  // offenes Buch mit Umblättern
  const bx = 32; R(ctx, bx, 44, 7, 3, '#fff6e0'); R(ctx, bx + 8, 44, 7, 3, '#fff6e0'); R(ctx, bx + 7, 44, 1, 3, '#c9b8a0'); R(ctx, bx - 1, 46, 17, 1, '#c0392b');
  for (let i = 0; i < 2; i++) { R(ctx, bx + 1, 45 + i, 5, 1, i ? '#b0a090' : '#9a8a7a'); R(ctx, bx + 9, 45 + i, 5, 1, i ? '#b0a090' : '#9a8a7a'); }
  const flip = (t % 5); if (ph === 'read' && flip < 0.6) { const fx = Math.round(bx + 14 - flip / 0.6 * 13); R(ctx, Math.min(fx, bx + 7), 42, Math.abs(bx + 7 - fx) + 1, 2, '#ffffff'); }
  // Stift + Heft beim Schreiben
  R(ctx, 17, 45, 9, 2, '#e8f4ff'); for (let k = 0; k < 7; k++) if (ph === 'write' ? k < (Math.floor(t * 4) % 8) : k < 3) P(ctx, 18 + k, 45 + (k % 2), '#3a5ab0');
  const px = ph === 'write' ? 18 + (Math.floor(t * 4) % 7) : 25; R(ctx, px, 41, 1, 4, '#ffcf3f'); P(ctx, px, 45, '#1a1030'); P(ctx, px, 40, '#ff8fc7');
  // Tasse mit Dampf
  R(ctx, 13, 43, 3, 4, '#ff5ca8'); P(ctx, 16, 44, '#ff5ca8'); P(ctx, 16, 45, '#ff5ca8'); if (ph !== 'sip') for (let i = 0; i < 2; i++) { const sy = 41 - ((FRAME + i * 4) % 8) / 2; P(ctx, 14 + Math.round(Math.sin((FRAME + i * 6) / 3)), sy, '#e0d8f0'); }
  // Schreibtischlampe mit Lichtkegel
  R(ctx, 62, 45, 5, 2, '#1a1030'); R(ctx, 64, 38, 1, 7, '#1a1030'); R(ctx, 59, 36, 6, 3, '#ffcf3f'); R(ctx, 59, 39, 6, 1, '#c99a1f');
  ctx.globalAlpha = 0.18 + (FRAME % 30 === 0 ? 0.05 : 0); ctx.fillStyle = C('#fff3a0'); ctx.beginPath(); ctx.moveTo(59, 40); ctx.lineTo(65, 40); ctx.lineTo(70, 47); ctx.lineTo(44, 47); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  // Denk-Blase / Geistesblitz
  const hx = ox + g.rx + 3, hy = oy + g.top - 2;
  if (ph === 'think') { [[0, 4], [2, 2]].forEach(([dx, dy]) => P(ctx, hx + dx, hy + dy, '#ffffff')); const bb = new PixBuf(); bb.ell(0, 0, 5, 4, '#ffffff'); bb.outline('#8a80a0'); bb.draw(ctx, hx + 7, hy - 3); stxt(ctx, '?', hx + 6, hy - 5, '#5a3fa0'); }
  if (ph === 'idea') { const lb = new PixBuf(); lb.ell(0, 0, 3, 3, '#ffe14f'); lb.outline('#c99a1f'); lb.draw(ctx, ox, oy + g.top - 7); R(ctx, ox - 1, oy + g.top - 3, 3, 2, '#8a80a0'); if (FRAME % 4 < 2) [[-6, 0], [6, 0], [0, -6], [-4, -4], [4, -4]].forEach(([dx, dy]) => P(ctx, ox + dx, oy + g.top - 7 + dy, '#fff6c8')); }
  // Fliegende Wissens-Zeichen aus dem Buch
  if (ph === 'read' || ph === 'idea') { if (FRAME % 9 === 0) _studyFx.push({x: bx + 3 + Math.random() * 9, y: 42, ch: pick(STUDY_GLYPHS), c: pick(['#ffe14f', '#5ce1e6', '#ff8fc7', '#ffffff']), v: 0.4 + Math.random() * 0.3, w: Math.random() * 6}); }
  _studyFx = _studyFx.filter(o => { o.y -= o.v; return o.y > 11; }).slice(-8);
  _studyFx.forEach(o => stxt(ctx, o.ch, Math.round(o.x + Math.sin((FRAME + o.w * 10) / 6) * 1.5), Math.round(o.y), o.c));
  // Meilensteine: alle 25 % ein Funkenregen
  const ms = Math.floor(prog * 4); if (_studyLastMs >= 0 && ms > _studyLastMs && ms < 4) { sfx('ok'); for (let i = 0; i < 10; i++) _studyFx.push({x: ox - 10 + Math.random() * 20, y: oy + g.top, ch: '+', c: '#ffe14f', v: 0.6 + Math.random() * 0.5, w: i}); } _studyLastMs = ms;
  // Fortschrittsleiste unten
  R(ctx, 0, 61, W, 3, '#1a1030'); R(ctx, 1, 62, Math.round((W - 2) * prog), 1, '#58d26b'); if (FRAME % 6 < 3) P(ctx, 1 + Math.round((W - 2) * prog), 62, '#ffffff');
}
function drawGradFx(ctx, ox, oy, g, at) {
  // Doktorhut + Konfetti nach geschaffter Lerneinheit
  const top = oy + g.top - 1; R(ctx, ox - 5, top - 2, 11, 1, '#1a1030'); R(ctx, ox - 3, top - 1, 7, 2, '#2a1d4a'); P(ctx, ox + 4, top - 1, '#ffcf3f'); P(ctx, ox + 5, top, '#ffcf3f'); P(ctx, ox + 5, top + 1, '#ffcf3f');
  for (let i = 0; i < 16; i++) { const cx = (i * 37 + 11) % W, cy = ((at * (14 + i % 5) * 3 + i * 9) % 50) + 9; P(ctx, cx, cy, STUDY_BOOKS[i % 8]); }
}
function focusDone(m, fx, coins, lp) {
  const p = S.pet; const live = p && p.stage > 0 && !p.dead;
  if (live) anim = {type: 'grad', t0: now()};
  _studyFx = []; _studyLastMs = -1;
  openModal('Lerneinheit geschafft!', `<div class="center">${live ? icPet(p, 96) : ic('clock', ['#fff'], 80)}<p class="bigtxt">🎓 ${m} Minuten fokussiert!</p>
    <div class="kgrid">${[['XP', '+' + fx], ['Intellekt', '+' + lp], ['Münzen', '+' + coins], ['Fokus gesamt', S.stats.focusMin + ' Min']].map(([a, b]) => `<div class="kt"><small>${a}</small><b>${b}</b></div>`).join('')}</div>
    <p class="hint mt">${live ? esc(p.name) + ' hat die ganze Zeit mitgelernt und ist jetzt ein bisschen schlauer.' : ''}${fx === 0 ? ' Das Tageslimit für Fokus-XP (60) ist heute schon erreicht – Münzen gibt es trotzdem.' : ''}</p></div>`);
  readable($('#mbody'));
}

/* ================= MINISPIEL: PIXEL-SNAKE ================= */
function gameSnake() {
  const {ctx} = setupGameCanvas('Pixel-Snake', 'Wischen oder Pfeile tippen. Friss Snacks, wachse – und beiß dich nicht selbst!'); lcdPalette();
  const wrap = $('.gamewrap'); if (wrap) wrap.insertAdjacentHTML('beforeend', `<div class="snpad"><i></i><button data-sd="0,-1">▲</button><i></i><button data-sd="-1,0">◀</button><b></b><button data-sd="1,0">▶</button><i></i><button data-sd="0,1">▼</button><i></i></div>`);
  const p = S.pet; const K = petColors(p.line, {look: p.look, shiny: p.shiny}, Math.max(4, p.stage));
  const CW = 5, COLS = 16, ROWS = 20, TOP = 0; // 80 x 100 Pixel: Spielfeld ohne Extra-Rand, rundum gleich
  const heads = (() => { try { const src = monsterThumb(p.line, Math.max(2, p.stage), p.shiny, 44, 'happy'); const mk = flip => { const c = document.createElement('canvas'); c.width = c.height = 11; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const k = Math.min(11 / src.width, 11 / src.height); const w = Math.max(1, Math.round(src.width * k)), hh = Math.max(1, Math.round(src.height * k)); if (flip) { x.translate(11, 0); x.scale(-1, 1); } x.drawImage(src, Math.floor((11 - w) / 2), 11 - hh, w, hh); return c; }; return [mk(false), mk(true)]; } catch (e) { return null; } })();
  let snake = [{x: 8, y: 10}, {x: 7, y: 10}, {x: 6, y: 10}], dir = {x: 1, y: 0}, queue = [], food = null, score = 0, over = false, tick = 0, acc = 0, last = performance.now(), f = 0, chomp = 0, golden = false;
  const turn = (dx, dy) => { const ref = queue.length ? queue[queue.length - 1] : dir; if (dx === -ref.x && dy === -ref.y) return; if (dx === ref.x && dy === ref.y) return; if (queue.length < 3) queue.push({x: dx, y: dy}); sfx('sel'); };
  const place = () => { let c; do c = {x: rint(0, COLS - 1), y: rint(0, ROWS - 1)}; while (snake.some(s => s.x === c.x && s.y === c.y)); golden = Math.random() < 0.12; food = c; };
  place();
  document.querySelectorAll('[data-sd]').forEach(b => b.onclick = () => { const [x, y] = b.dataset.sd.split(',').map(Number); turn(x, y); });
  const cv = $('#gcv'); let sx = 0, sy = 0;
  cv.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive: true});
  cv.addEventListener('touchmove', e => { const t = e.touches[0]; const dx = t.clientX - sx, dy = t.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) { if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy)); sx = t.clientX; sy = t.clientY; } }, {passive: true});
  const key = e => { const m = {ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}[e.key]; if (m) { e.preventDefault(); turn(...m); } };
  window.addEventListener('keydown', key);
  const finish = () => { over = true; window.removeEventListener('keydown', key); cancelAnimationFrame(gameRAF); const rec = score > (S.stats.bestSnake || 0); S.stats.bestSnake = Math.max(S.stats.bestSnake || 0, score); sfx('hit');
    setTimeout(() => { bgMusic(); gameResult('snake', 'Pixel-Snake', `${score} Snacks${rec && score > 0 ? ' – Rekord!' : ''}`, Math.min(80, score * 3), Math.min(30, 8 + score * 2), Math.min(20, 3 + score), {hunger: Math.min(15, score * 2), score}); }, 600); };
  const step = () => {
    if (queue.length) dir = queue.shift();
    const h = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
    if (h.x < 0 || h.y < 0 || h.x >= COLS || h.y >= ROWS || snake.slice(0, -1).some(s => s.x === h.x && s.y === h.y)) return finish();
    snake.unshift(h);
    if (h.x === food.x && h.y === food.y) { score += golden ? 3 : 1; chomp = 6; sfx(golden ? 'coin' : 'eat'); if (golden) { snake.push({...snake[snake.length - 1]}); } place(); } else snake.pop();
  };
  const cell = (x, y) => [x * CW, TOP + y * CW];
  const loop = ts => {
    const dt = Math.min(100, ts - last); last = ts; f++; acc += dt; const speed = Math.max(80, 210 - score * 5);
    while (acc >= speed && !over) { acc -= speed; step(); tick++; } if (over) return;
    // Spielfeld
    R(ctx, 0, 0, 80, 100, '#2a1a4a'); R(ctx, 0, TOP, 80, ROWS * CW, '#9bbc8f');
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if ((x + y) % 2) R(ctx, x * CW, TOP + y * CW, CW, CW, '#93b487');
    // Snack
    const [fx, fy] = cell(food.x, food.y); const bob = f % 20 < 10 ? 0 : 1;
    { const top = golden ? '#ffcf3f' : '#ff8a5c', hi = golden ? '#fff6c8' : '#ffc0a0'; // Sushi-Snack (wie beim Füttern)
      R(ctx, fx, fy + 2 + bob, 5, 3, '#ffffff'); R(ctx, fx, fy + 1 + bob, 5, 2, top); P(ctx, fx + 1, fy + 1 + bob, hi); R(ctx, fx + 2, fy + 1 + bob, 1, 4, '#1a1030'); P(ctx, fx, fy + 4 + bob, '#d9d9e6'); P(ctx, fx + 4, fy + 4 + bob, '#d9d9e6');
      if (golden && f % 8 < 4) { P(ctx, fx - 1, fy, '#ffffff'); P(ctx, fx + 5, fy + 4, '#ffffff'); } }
    // Körper (vom Schwanz zum Kopf)
    for (let i = snake.length - 1; i >= 1; i--) { const [x, y] = cell(snake[i].x, snake[i].y); R(ctx, x, y, CW, CW, OUT); R(ctx, x + 1, y + 1, CW - 2, CW - 2, i % 2 ? K.base : K.dark); if (i % 3 === 0) P(ctx, x + 2, y + 2, K.belly); }
    // Kopf = Monstergesicht
    const [hx, hy] = cell(snake[0].x, snake[0].y); const ex = dir.x, ey = dir.y;
    if (heads) { const hb = chomp > 0 ? -1 : 0; ctx.drawImage(heads[ex < 0 ? 1 : 0], hx - 3, hy - 3 + hb); if (chomp > 0) { chomp--; P(ctx, hx + 2 + ex * 4, hy - 1, '#ffffff'); P(ctx, hx + 3 + ex * 4, hy - 2, '#ffe14f'); } }
    else { R(ctx, hx - 1, hy - 1, CW + 2, CW + 2, OUT); R(ctx, hx, hy, CW, CW, K.base); P(ctx, hx, hy, K.light); const eyes = ex ? [[2 + ex, 1], [2 + ex, 3]] : [[1, 2 + ey], [3, 2 + ey]]; eyes.forEach(([a, b]) => P(ctx, hx + a, hy + b, K.eye)); if (chomp > 0) chomp--; }
    R(ctx, 0, TOP + ROWS * CW, 80, 100 - TOP - ROWS * CW, '#2a1a4a');
    const h1 = $('#ghud1'), h2 = $('#ghud2'); if (h1) h1.textContent = 'SNACKS ' + score; if (h2) h2.textContent = 'REKORD ' + (S.stats.bestSnake || 0);
    gameRAF = requestAnimationFrame(loop);
  };
  gameRAF = requestAnimationFrame(loop);
}
