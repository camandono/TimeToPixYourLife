/* ================= SPIELE ================= */
function startGame(id) {
  audio(); if (!needAlive() || asleepBlock()) return; if (S.pet.st.energy < 10) { sfx('no'); return toast('Zu müde! Lass es schlafen oder gib ihm einen Power-Drink.'); }
  S.pet.st.energy -= 10; save();
  if (id === 'catch') gameCatch(); else if (id === 'pong') gamePong(); else if (id === 'snake') gameSnake(); else if (id === 'slice') gameSlice(); else if (id === 'doodle') gameDoodle(); /* v3.282: „Links oder Rechts?“ entfernt */
}
let gameRAF = 0;
function endGameMusic() { cancelAnimationFrame(gameRAF); bgMusic(); }
/* v3.256 (Ökonomie-Simulation): Minispiele bringen höchstens GAME_COIN_DAY Münzen am Tag. Vorher unbegrenzt – wer viel spielte,
   verdiente ein Vielfaches dessen, was Quests bringen (bei 12 Spielen am Tag über 80 % aller Münzen). Spaß, Laune und Bindung bleiben. */
const GAME_COIN_DAY = 40;
function gameCoinsLeft() { const k = dkey(); if (!S.gameCoins || S.gameCoins.d !== k) S.gameCoins = {d: k, n: 0}; return Math.max(0, GAME_COIN_DAY - S.gameCoins.n); }
function gameResult(game, title, lines, coins, fun, xp, extra = {}) {
  const p = S.pet; const want = Math.max(0, Math.round(+coins || 0)); const capped = want > gameCoinsLeft(); coins = Math.min(want, gameCoinsLeft()); S.gameCoins.n += coins; addCoins(coins); p.st.fun = clamp(p.st.fun + fun, 0, 100); if (extra.hunger) p.st.hunger = clamp(p.st.hunger + extra.hunger, 0, 100); xp = playXP(xp); addBond(2); S.stats.games++;
  track('game', {name: title, score: extra.score, coins}); checkAch(); save(); renderTop(); sfx(coins > 20 ? 'chest' : 'coin');
  const body = openModal(title, `<div class="center">${icPet(p, 90)}<p class="bigtxt">${lines}</p><p>+${coins} Münzen · +${fun} Laune · ${xp ? '+' + xp + ' XP' : 'XP-Tageslimit für Spiel & Pflege erreicht'}</p>${capped ? `<p class="hint">Münz-Limit für Spiele heute erreicht (${GAME_COIN_DAY}) – spielen macht trotzdem gute Laune. Münzen gibt es weiter für Quests.</p>` : ''}${btnRow('<button class="btn pri" id="again">Nochmal</button><button class="btn" id="gdone">Fertig</button>')}</div>`);
  $('#again', body).onclick = () => startGame(game); $('#gdone', body).onclick = () => { closeModal(); renderView(); };
}
function setupGameCanvas(title, info) {
  openModal(title, `<div class="gamewrap"><div class="hud"><span id="ghud1"></span><span id="ghud2"></span></div><canvas id="gcv" width="80" height="100"></canvas><div class="hint">${info}</div></div>`, endGameMusic);
  const cv = $('#gcv'); const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; playMusic('game');
  const st = {x: 40}; const pos = e => { const r = cv.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; st.x = (t.clientX - r.left) / r.width * 80; };
  cv.addEventListener('touchstart', e => { e.preventDefault(); pos(e); }, {passive: false}); cv.addEventListener('touchmove', e => { e.preventDefault(); pos(e); }, {passive: false}); cv.addEventListener('mousemove', pos);
  return {ctx, st};
}
const gbOff = document.createElement('canvas'); gbOff.width = W; gbOff.height = H;
function gameBG(ctx, id, f) { const c = gbOff.getContext('2d'); drawBG(c, id, f, false); ctx.imageSmoothingEnabled = false; ctx.drawImage(gbOff, 0, 0, W, H, 0, 0, 80, 100); }
function miniPet(ctx, x, y, mood = 'idle', f = 0) { const p = S.pet; const m = buildMonster(p.line, Math.min(p.stage, 3), {mood, shiny: p.shiny, frame: f, step: f % 8 < 4, look: p.look}); drawPet(ctx, m, Math.round(x), Math.round(y - m.geo.bottom), {head: p.equip.head, face: p.equip.face}, f); }
function gameCatch() {
  const {ctx, st} = setupGameCanvas('Pixel-Regen', 'Finger nach links und rechts ziehen.'); lcdPalette();
  const goods = ITEMS.filter(i => i.type === 'food' && !i.ev); let items = [], score = 0, lives = 3, t = 0, f = 0, px = 40, over = false, spawn = 0, last = performance.now(), mood = 'idle', moodT = 0;
  const loop = ts => {
    const dt = Math.min(50, ts - last) / 16.67; last = ts; t += dt; f++;
    px += (st.x - px) * 0.35 * dt; px = clamp(px, 8, 72);
    spawn -= dt; const speed = 0.55 + t / 900; if (spawn <= 0) { spawn = Math.max(16, 48 - t / 30); const r = Math.random(); items.push({x: rnd(6, 66), y: -10, k: r < 0.72 ? 'good' : r < 0.86 ? 'poop' : 'rock', it: pick(goods), vy: speed * rnd(0.9, 1.3), gold: Math.random() < 0.06}); }
    items.forEach(o => { o.y += o.vy * dt; if (!o.done && o.y > 78 && o.y < 92 && Math.abs(o.x + 5 - px) < 11) { o.done = true; if (o.k === 'good') { score += o.gold ? 5 : 1; sfx(o.gold ? 'coin' : 'eat'); mood = 'happy'; moodT = 20; } else { lives--; sfx('hit'); mood = 'sad'; moodT = 30; } } });
    items = items.filter(o => !o.done && o.y < 104); if (--moodT < 0) mood = 'idle';
    gameBG(ctx, S.settings.bg === 'bg_zimmer' ? 'bg_wiese' : S.settings.bg, f >> 2); R(ctx, 0, 94, 80, 6, '#7ad97a');
    items.forEach(o => { if (o.k === 'good') drawSpr(ctx, o.it.spr, Math.round(o.x), Math.round(o.y), o.gold ? ['#ffcf3f', '#ffe14f', '#fff'] : o.it.c); else if (o.k === 'poop') drawSpr(ctx, 'poop', Math.round(o.x), Math.round(o.y), ['#8a5a2a']); else { const b = new PixBuf(); b.ell(0, 0, 4, 3, '#8a8a9a'); b.outline(OUT); b.set(-1, -1, '#c9c9d9'); b.draw(ctx, Math.round(o.x + 5), Math.round(o.y + 5)); } });
    miniPet(ctx, px, 95, mood === 'happy' ? 'chomp' : mood, f);
    const h1 = $('#ghud1'), h2 = $('#ghud2'); if (h1) h1.textContent = 'PUNKTE ' + score; if (h2) h2.textContent = '♥'.repeat(Math.max(0, lives));
    if (lives <= 0 && !over) { over = true; const rec = score > S.stats.bestCatch; S.stats.bestCatch = Math.max(S.stats.bestCatch, score); cancelAnimationFrame(gameRAF); setTimeout(() => { bgMusic(); gameResult('catch', 'Pixel-Regen', `${score} Punkte${rec && score > 0 ? ' – Rekord!' : ''}`, Math.min(80, score * 2), Math.min(30, 8 + score), Math.min(20, 3 + Math.floor(score / 2)), {hunger: Math.min(15, score), score}); }, 500); return; }
    gameRAF = requestAnimationFrame(loop);
  };
  gameRAF = requestAnimationFrame(loop);
}
/* v3.282 (Andi): Pixel-Pong als Skateboard-Duell. Oben ein zufälliger Boss/Sucht-Monster (aus allen Gegner-Figuren) auf einem Skateboard –
   das Brett unter seinen Füßen ist sein Schläger. Unten fährt dein Pixelmonster Skateboard und hält eine Bratpfanne über den Kopf = dein Schläger. */
const PONG_PANW = 18, PONG_BOARDW = 18;
function pongPan(ctx, x, y, f, hit) {   // Bratpfanne (Schläger) mit Stiel nach links, Glanz, bei Treffer kurz hell
  const L = Math.round(x - PONG_PANW / 2); R(ctx, L, y, PONG_PANW, 3, '#1a1030'); R(ctx, L + 1, y, PONG_PANW - 2, 2, hit ? '#ffe14f' : '#6a6a7a'); R(ctx, L + 2, y, 4, 1, '#c9c9d9');
  R(ctx, L - 6, y + 1, 6, 1, '#8a5a2a'); void f;
}
function pongBoard(ctx, x, y, deck, f) {   // Skateboard: Deck + zwei Rollen (drehen sich)
  const L = Math.round(x - PONG_BOARDW / 2); R(ctx, L + 1, y, PONG_BOARDW - 2, 2, '#1a1030'); R(ctx, L + 2, y, PONG_BOARDW - 4, 1, deck); P(ctx, L, y - 1, '#1a1030'); P(ctx, L + PONG_BOARDW - 1, y - 1, '#1a1030');
  const wc = f % 4 < 2 ? '#ffd23f' : '#c99700'; R(ctx, L + 3, y + 2, 2, 2, wc); R(ctx, L + PONG_BOARDW - 5, y + 2, 2, 2, wc);
}
function gamePong() {
  const {ctx, st} = setupGameCanvas('Pixel-Pong', 'Steuere dein Pixelmonster mit dem Finger. Halte die Pfanne unter den Ball – erster bei 5 gewinnt.'); lcdPalette();
  const pool = FOES.filter(x => x && x.look && x.id !== 'custom'), foe = pool.length ? pick(pool) : {look: 'blob', name: 'Boss'}, fcv = document.createElement('canvas'); fcv.width = fcv.height = 48; const fctx = fcv.getContext('2d');
  const p = S.pet, mBase = buildMonster(p.line, Math.min(p.stage, 3), {mood: 'idle', look: p.look}), petH = Math.max(8, Math.min(30, (mBase.geo.bottom || 0) - (mBase.geo.top || -14)));
  const PET_FEET = 95, PAN_Y = clamp(PET_FEET - petH - 5, 62, 84), CPU_Y = 18;   // Pfanne knapp über dem Kopf, Boss-Brett oben
  let px = 40, cx = 40, b = {x: 40, y: 50, vx: 0.7, vy: 1}, me = 0, cpu = 0, f = 0, last = performance.now(), wait = 40, over = false, hitMe = 0, hitCpu = 0, tilt = 0;
  const reset = dir => { b = {x: 40, y: (PAN_Y + CPU_Y) / 2, vx: rnd(-0.9, 0.9) || 0.5, vy: dir * 1}; wait = 40; };
  const loop = ts => {
    const dt = Math.min(50, ts - last) / 16.67; last = ts; f++;
    const opx = px; px += (st.x - px) * 0.4 * dt; px = clamp(px, 10, 70); tilt = clamp((px - opx) * 2, -2, 2); cx += clamp(b.x - cx, -0.75 - me * 0.08, 0.75 + me * 0.08) * dt; cx = clamp(cx, 9, 71);
    if (wait > 0) wait -= dt; else { b.x += b.vx * dt; b.y += b.vy * dt; }
    if (b.x < 2 || b.x > 78) { b.vx *= -1; b.x = clamp(b.x, 2, 78); sfx('pong'); }
    if (b.vy > 0 && b.y >= PAN_Y - 2 && b.y <= PAN_Y + 4 && Math.abs(b.x - px) < PONG_PANW / 2 + 1) { b.vy = -Math.min(2.6, Math.abs(b.vy) * 1.07); b.vx = (b.x - px) / 6; b.y = PAN_Y - 2; hitMe = 6; sfx('pong'); }
    if (b.vy < 0 && b.y <= CPU_Y + 3 && b.y >= CPU_Y - 2 && Math.abs(b.x - cx) < PONG_BOARDW / 2) { b.vy = Math.min(2.6, Math.abs(b.vy) * 1.05); b.vx += rnd(-0.3, 0.3); b.y = CPU_Y + 3; hitCpu = 6; sfx('pong'); }
    if (b.y > 100) { cpu++; sfx('no'); reset(-1); } if (b.y < 0) { me++; sfx('coin'); reset(1); }
    hitMe = Math.max(0, hitMe - dt); hitCpu = Math.max(0, hitCpu - dt);
    R(ctx, 0, 0, 80, 100, '#1a1040'); for (let y = 0; y < 100; y += 4) P(ctx, 40, y, '#3a3a7a'); R(ctx, 0, 50, 80, 1, '#3a3a7a');
    R(ctx, 0, 99, 80, 1, '#2a2a5a'); for (let x = (f * 2) % 8; x < 80; x += 8) P(ctx, x, 99, '#4a4a8a');   // fahrende Straße unten
    // Boss oben: steht auf dem Skateboard (Brett = Schläger), wackelt bei Treffer
    fctx.clearRect(0, 0, 48, 48); { const old = LCD_MODE; LCD_MODE = false; const {b: fb, face} = buildFoe(foe.look, f >> 2, false); fb.draw(fctx, 24, 24); face.draw(fctx, 24, 24); LCD_MODE = old; }
    const bob = hitCpu > 0 ? -1 : (f >> 3) % 2; ctx.drawImage(fcv, 4, 4, 40, 40, Math.round(cx) - 10, CPU_Y - 20 + bob, 20, 20);
    pongBoard(ctx, cx, CPU_Y, hitCpu > 0 ? '#ffe14f' : '#ff3d6d', f);
    R(ctx, Math.round(b.x) - 1, Math.round(b.y) - 1, 3, 3, '#ffe14f'); P(ctx, Math.round(b.x) - 1, Math.round(b.y) - 1, '#fff8c8');
    // Pixelmonster unten: auf dem Skateboard, Arme hoch, Pfanne über dem Kopf
    const by = PET_FEET + (Math.abs(tilt) > 1 ? 1 : 0); pongBoard(ctx, px, by + 1, '#5ce1e6', f); miniPet(ctx, px, by, hitMe > 0 ? 'happy' : 'idle', f);
    R(ctx, Math.round(px) - 5, PAN_Y + 3, 1, Math.max(1, by - petH - PAN_Y - 1), '#1a1030'); R(ctx, Math.round(px) + 4, PAN_Y + 3, 1, Math.max(1, by - petH - PAN_Y - 1), '#1a1030');   // Ärmchen zur Pfanne
    pongPan(ctx, px, PAN_Y, f, hitMe > 0);
    const h1 = $('#ghud1'), h2 = $('#ghud2'); if (h1) h1.textContent = 'DU ' + me; if (h2) h2.textContent = String(foe.name || 'BOSS').toUpperCase().slice(0, 12) + ' ' + cpu;
    if ((me >= 5 || cpu >= 5) && !over) { over = true; cancelAnimationFrame(gameRAF); const win = me >= 5; if (win) S.stats.bestPong++; setTimeout(() => { bgMusic(); gameResult('pong', 'Pixel-Pong', win ? `Gewonnen ${me}:${cpu} gegen ${esc(foe.name || 'den Boss')}!` : `Verloren ${me}:${cpu} gegen ${esc(foe.name || 'den Boss')}`, win ? 40 : 12, win ? 25 : 12, win ? 12 : 4, {score: me}); }, 400); return; }
    gameRAF = requestAnimationFrame(loop);
  };
  gameRAF = requestAnimationFrame(loop);
}
function focusModal() {
  if (S.focus) { const body = openModal('Fokus-Timer', `<div class="center">${ic('clock', ['#fff'], 80)}<p class="bigtxt" id="fl2">${fmtLeft(S.focus.start + S.focus.dur * 6e4 - now())}</p><p>${S.pet && S.pet.stage > 0 && !S.trip ? esc(S.pet.name) + ' sitzt am Schreibtisch und lernt mit – schau mal aufs Display!' : ''}</p><p class="hint">Während des Fokus sind Pixel-Pflege, Spiele, Erleben und Shop gesperrt. Quests, Arena und Statistik gehen weiter.</p><button class="btn bad" id="fstop">Fokus beenden</button></div>`); $('#fstop', body).onclick = () => { const b = $('#fstop'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich beenden? Nochmal tippen'; return; } const m = Math.floor((now() - S.focus.start) / 6e4); if (m > 0) S.stats.focusMin += m; track('focus_stop', {min: m}); S.focus = null; document.body.classList.remove('focuslock'); save(); closeModal(); renderView(); toast(m > 0 ? `Fokus beendet – ${m} Min. zählen trotzdem.` : 'Fokus beendet. Nächstes Mal!'); }; return; }
  focusSetupModal();
}
function checkFocus() {
  if (!S.focus) return; const end = S.focus.start + S.focus.dur * 6e4; const el = $('#focusleft'); if (el) el.textContent = fmtLeft(end - now()); const el2 = $('#fl2'); if (el2) el2.textContent = fmtLeft(end - now());
  if (now() >= end) { const m = S.focus.dur; S.focus = null; S.stats.focusMin += m; { const fk = dkey(); if (S.focusXpDay !== fk) { S.focusXpDay = fk; S.focusXp = 0; } const fx = Math.max(0, Math.min(Math.round(m / 2), (upgUse('fokuslampe') ? 90 : 60) - S.focusXp)); S.focusXp += fx; const lp = Math.round(fx / 2); if (fx) gainXP(fx); if (S.pet && S.pet.traits) S.pet.traits.learn += lp; addCoins(Math.round(m / 2)); track('focus', {min: m}); sfx('quest'); notifyNow('Fokus geschafft!', m + ' Minuten – stark!'); checkAch(); save(); S.ui.tab = 'pet'; renderNav(); renderView(); renderTop(); focusDone(m, fx, Math.round(m / 2), lp); } }
}

