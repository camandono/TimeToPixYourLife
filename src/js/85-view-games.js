/* ================= SPIELE ================= */
function startGame(id) {
  if (gkLocked()) return;   // v3.315: Doppeltipp startet kein zweites Spiel (keine doppelte Energie, keine zweite Schleife)
  audio(); if (!needAlive() || asleepBlock()) return; if (S.pet.st.energy < 10) { sfx('no'); return toast('Zu müde! Lass es schlafen oder gib ihm einen Power-Drink.'); }
  S.pet.st.energy -= 10; save(); gkBegin(id, id !== 'snake');
  if (id === 'catch') gameCatch(); else if (id === 'bridge') gameStickBridge(); else if (id === 'snake') gameSnake(); else if (id === 'slice') gameSlice(); else if (id === 'doodle') gameDoodle(); /* v3.282: „Links oder Rechts?“ entfernt */
}
let gameRAF = 0;
function endGameMusic() { cancelAnimationFrame(gameRAF); gkEnd(); bgMusic(); }
/* v3.256 (Ökonomie-Simulation): Minispiele bringen höchstens GAME_COIN_DAY Münzen am Tag. Vorher unbegrenzt – wer viel spielte,
   verdiente ein Vielfaches dessen, was Quests bringen (bei 12 Spielen am Tag über 80 % aller Münzen). Spaß, Laune und Bindung bleiben. */
const GAME_COIN_DAY = 40;
function gameCoinsLeft() { const k = dkey(); if (!S.gameCoins || S.gameCoins.d !== k) S.gameCoins = {d: k, n: 0}; return Math.max(0, GAME_COIN_DAY - S.gameCoins.n); }
function gameResult(game, title, lines, coins, fun, xp, extra = {}) {
  const p = S.pet; const want = Math.max(0, Math.round(+coins || 0)); const capped = want > gameCoinsLeft(); coins = Math.min(want, gameCoinsLeft()); S.gameCoins.n += coins; addCoins(coins); p.st.fun = clamp(p.st.fun + fun, 0, 100); if (extra.hunger) p.st.hunger = clamp(p.st.hunger + extra.hunger, 0, 100); xp = playXP(xp); addBond(2); S.stats.games++;
  const rec = gkRecord(game, extra.score); gkEnd(); if (rec.rec) lines = String(lines).replace(' – Rekord!', '');   // „NEUER REKORD“ zeigt der Kern-Block   // v3.315: Statistik, Rekord-Vergleich, Medaillen (85-spiele-kern.js)
  track('game', {name: title, score: extra.score, coins}); checkAch(); save(); renderTop(); sfx(rec.newMedal || coins > 20 ? 'chest' : 'coin');
  const body = openModal(title, `<div class="center${rec.rec ? ' grecwin' : ''}">${icPet(p, 90)}<p class="bigtxt">${lines}</p>${gkResultHtml(game, rec)}<p>+${coins} Münzen · +${fun} Laune · ${xp ? '+' + xp + ' XP' : 'XP-Tageslimit für Spiel & Pflege erreicht'}</p>${capped ? `<p class="hint">Münz-Limit für Spiele heute erreicht (${GAME_COIN_DAY}) – spielen macht trotzdem gute Laune. Münzen gibt es weiter für Quests.</p>` : ''}${btnRow('<button class="btn pri" id="again">Nochmal</button><button class="btn" id="gdone">Fertig</button>')}</div>`);
  $('#again', body).onclick = () => startGame(game); $('#gdone', body).onclick = () => { closeModal(); renderView(); };
}
function setupGameCanvas(title, info) {
  openModal(title, `<div class="gamewrap"><div class="hud"><span id="ghud1"></span><button class="gpause px" id="gpause" aria-label="Pause">II</button><span id="ghud2"></span></div><div class="gstage"><canvas id="gcv" width="80" height="100"></canvas><div class="gov" id="gov" hidden></div></div><div class="hint">${info}</div></div>`, endGameMusic);
  gkWire();   // v3.315: Bereit-/Pause-Schicht und Pause-Knopf (85-spiele-kern.js)
  const cv = $('#gcv'); const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; playMusic('game');
  const st = {x: 40}; const pos = e => { const r = cv.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; st.x = (t.clientX - r.left) / r.width * 80; };
  cv.addEventListener('touchstart', e => { e.preventDefault(); pos(e); }, {passive: false}); cv.addEventListener('touchmove', e => { e.preventDefault(); pos(e); }, {passive: false}); cv.addEventListener('mousemove', pos);
  return {ctx, st};
}
const gbOff = document.createElement('canvas'); gbOff.width = W; gbOff.height = H;
function gameBG(ctx, id, f) { const c = gbOff.getContext('2d'); drawBG(c, id, f, false); ctx.imageSmoothingEnabled = false; ctx.drawImage(gbOff, 0, 0, W, H, 0, 0, 80, 100); }
function miniPet(ctx, x, y, mood = 'idle', f = 0) { const p = S.pet; const m = buildMonster(p.line, Math.min(p.stage, 3), {mood, shiny: p.shiny, frame: f, step: f % 8 < 4, look: p.look}); drawPet(ctx, m, Math.round(x), Math.round(y - m.geo.bottom), {head: p.equip.head, face: p.equip.face}, f); }
/* v3.315: Fangen „durchgehend“ prüfen – zählt, wenn der Weg des Teils in diesem Bild (y0 → y1) die Fangzone 78–92 berührt.
   Vorher nur die Endposition: bei schnellem Regen oder ruckelndem Bild (dt bis 3) sprang das Essen durch das Monster hindurch.
   Tempo-Deckel CATCH_VMAX: vorher wuchs die Fallgeschwindigkeit ohne Grenze. */
const CATCH_VMAX = 3.2;
function catchHit(y0, y1, x, px) { return y0 < 92 && y1 > 78 && Math.abs(x + 5 - px) < 11; }
function gameCatch() {
  const {ctx, st} = setupGameCanvas('Pixel-Regen', 'Finger nach links und rechts ziehen.'); lcdPalette();
  const goods = ITEMS.filter(i => i.type === 'food' && !i.ev); let items = [], score = 0, lives = 3, t = 0, f = 0, px = 40, over = false, spawn = 0, last = performance.now(), mood = 'idle', moodT = 0;
  const loop = ts => {
    const dt = Math.min(50, ts - last) / 16.67; last = ts; t += dt; f++;
    px += (st.x - px) * 0.35 * dt; px = clamp(px, 8, 72);
    spawn -= dt; const speed = Math.min(CATCH_VMAX, 0.55 + t / 900); if (spawn <= 0) { spawn = Math.max(16, 48 - t / 30); const r = Math.random(); items.push({x: rnd(6, 66), y: -10, k: r < 0.72 ? 'good' : r < 0.86 ? 'poop' : 'rock', it: pick(goods), vy: speed * rnd(0.9, 1.3), gold: Math.random() < 0.06}); }
    items.forEach(o => { const y0 = o.y; o.y += o.vy * dt; if (!o.done && catchHit(y0, o.y, o.x, px)) { o.done = true; if (o.k === 'good') { score += o.gold ? 5 : 1; sfx(o.gold ? 'coin' : 'eat'); mood = 'happy'; moodT = 20; } else { lives--; sfx('hit'); mood = 'sad'; moodT = 30; } } });
    items = items.filter(o => !o.done && o.y < 104); if (--moodT < 0) mood = 'idle';
    gameBG(ctx, S.settings.bg === 'bg_zimmer' ? 'bg_wiese' : S.settings.bg, f >> 2); R(ctx, 0, 94, 80, 6, '#7ad97a');
    items.forEach(o => { if (o.k === 'good') drawSpr(ctx, o.it.spr, Math.round(o.x), Math.round(o.y), o.gold ? ['#ffcf3f', '#ffe14f', '#fff'] : o.it.c); else if (o.k === 'poop') drawSpr(ctx, 'poop', Math.round(o.x), Math.round(o.y), ['#8a5a2a']); else { const b = new PixBuf(); b.ell(0, 0, 4, 3, '#8a8a9a'); b.outline(OUT); b.set(-1, -1, '#c9c9d9'); b.draw(ctx, Math.round(o.x + 5), Math.round(o.y + 5)); } });
    miniPet(ctx, px, 95, mood === 'happy' ? 'chomp' : mood, f);
    const h1 = $('#ghud1'), h2 = $('#ghud2'); if (h1) h1.textContent = 'PUNKTE ' + score; if (h2) h2.textContent = '♥'.repeat(Math.max(0, lives));
    if (lives <= 0 && !over) { over = true; const rec = score > S.stats.bestCatch; S.stats.bestCatch = Math.max(S.stats.bestCatch, score); cancelAnimationFrame(gameRAF); setTimeout(() => { bgMusic(); gameResult('catch', 'Pixel-Regen', `${score} Punkte${rec && score > 0 ? ' – Rekord!' : ''}`, Math.min(80, score * 2), Math.min(30, 8 + score), Math.min(20, 3 + Math.floor(score / 2)), {hunger: Math.min(15, score), score}); }, 500); return; }
    gkNext(loop);
  };
  gkNext(loop);
}
/* v3.309 (Andi): Pixel-Pong ist entfernt – an seiner Stelle läuft Stick Bridge (js/85-spiele-stick-bridge.js, gameStickBridge). */
function focusModal() {
  if (S.focus) { const body = openModal('Fokus-Timer', `<div class="center">${ic('clock', ['#fff'], 80)}<p class="bigtxt" id="fl2">${fmtLeft(S.focus.start + S.focus.dur * 6e4 - now())}</p><p>${S.pet && S.pet.stage > 0 && !S.trip ? esc(S.pet.name) + ' sitzt am Schreibtisch und lernt mit – schau mal aufs Display!' : ''}</p><p class="hint">Während des Fokus sind Pixel-Pflege, Spiele, Erleben und Shop gesperrt. Quests, Arena und Statistik gehen weiter.</p><button class="btn bad" id="fstop">Fokus beenden</button></div>`); $('#fstop', body).onclick = () => { const b = $('#fstop'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich beenden? Nochmal tippen'; return; } const m = Math.floor((now() - S.focus.start) / 6e4); if (m > 0) S.stats.focusMin += m; track('focus_stop', {min: m}); S.focus = null; document.body.classList.remove('focuslock'); save(); closeModal(); renderView(); toast(m > 0 ? `Fokus beendet – ${m} Min. zählen trotzdem.` : 'Fokus beendet. Nächstes Mal!'); }; return; }
  focusSetupModal();
}
function checkFocus() {
  if (!S.focus) return; const end = S.focus.start + S.focus.dur * 6e4; const el = $('#focusleft'); if (el) el.textContent = fmtLeft(end - now()); const el2 = $('#fl2'); if (el2) el2.textContent = fmtLeft(end - now());
  if (now() >= end) { const m = S.focus.dur; S.focus = null; S.stats.focusMin += m; { const fk = dkey(); if (S.focusXpDay !== fk) { S.focusXpDay = fk; S.focusXp = 0; } const fx = Math.max(0, Math.min(Math.round(m / 2), (upgUse('fokuslampe') ? 90 : 60) - S.focusXp)); S.focusXp += fx; const lp = Math.round(fx / 2); if (fx) gainXP(fx); if (S.pet && S.pet.traits) S.pet.traits.learn += lp; addCoins(Math.round(m / 2)); track('focus', {min: m}); sfx('quest'); notifyNow('Fokus geschafft!', m + ' Minuten – stark!'); checkAch(); save(); S.ui.tab = 'pet'; renderNav(); renderView(); renderTop(); focusDone(m, fx, Math.round(m / 2), lp); } }
}

