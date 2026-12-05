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
  const rec = gkRecord(game, extra.score); gkEnd(); if (rec.rec) lines = String(lines).replace(' – Rekord!', '');   // v3.315: Statistik, Rekord-Vergleich, Medaillen (85-spiele-kern.js); „NEUER REKORD“ zeigt der Kern-Block
  track('game', {id: game, name: title, score: extra.score, coins, ver: (GAME_META[game] && GAME_META[game].scoreVer) || 1});   // v3.327: stabile ID + Skala (85-spiele-register.js) checkAch(); save(); renderTop(); sfx(rec.newMedal || coins > 20 ? 'chest' : 'coin');
  const body = openModal(title, `<div class="center${rec.rec ? ' grecwin' : ''}">${icPet(p, 90)}<p class="bigtxt">${lines}</p>${gkResultHtml(game, rec)}<p>+${coins} Münzen · +${fun} Laune · ${xp ? '+' + xp + ' XP' : 'XP-Tageslimit für Spiel & Pflege erreicht'}</p>${capped ? `<p class="hint">Münz-Limit für Spiele heute erreicht (${GAME_COIN_DAY}) – spielen macht trotzdem gute Laune. Münzen gibt es weiter für Quests.</p>` : ''}${p.st.energy < 10 ? '<p class="hint">Zu müde für noch eine Runde – erst schlafen lassen oder einen Power-Drink geben.</p>' : ''}${btnRow(`<button class="btn pri" id="again"${p.st.energy < 10 ? ' disabled' : ''}>Nochmal <small>(−10 Energie)</small></button><button class="btn" id="gdone">Fertig</button>`)}</div>`);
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
/* Pixel-Regen (gameCatch) liegt seit v3.316 in 85-spiele-regen.js. */
/* v3.309 (Andi): Pixel-Pong ist entfernt – an seiner Stelle läuft Stick Bridge (js/85-spiele-stick-bridge.js, gameStickBridge). */
function focusModal() {
  if (S.focus) { const body = openModal('Fokus-Timer', `<div class="center">${ic('clock', ['#fff'], 80)}<p class="bigtxt" id="fl2">${fmtLeft(S.focus.start + S.focus.dur * 6e4 - now())}</p><p>${S.pet && S.pet.stage > 0 && !S.trip ? esc(S.pet.name) + ' sitzt am Schreibtisch und lernt mit – schau mal aufs Display!' : ''}</p><p class="hint">Während des Fokus sind Pixel-Pflege, Spiele, Erleben und Shop gesperrt. Quests, Arena und Statistik gehen weiter.</p><button class="btn bad" id="fstop">Fokus beenden</button></div>`); $('#fstop', body).onclick = () => { const b = $('#fstop'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich beenden? Nochmal tippen'; return; } const m = Math.floor((now() - S.focus.start) / 6e4); if (m > 0) S.stats.focusMin += m; track('focus_stop', {min: m}); S.focus = null; document.body.classList.remove('focuslock'); save(); closeModal(); renderView(); toast(m > 0 ? `Fokus beendet – ${m} Min. zählen trotzdem.` : 'Fokus beendet. Nächstes Mal!'); }; return; }
  focusSetupModal();
}
/* v3.343 (Audit-Vorschlag 4): Fokus-XP = Minuten ÷ 3, höchstens 40 am Tag (Fokus-Lampe 60) – etwa so viel wie 2–3 Quests, nicht mehr fast die Hälfte der Quest-XP */
const FOCUS_XP_DIV = 3, FOCUS_XP_DAY = 40, FOCUS_XP_LAMP = 60;
function checkFocus() {
  if (!S.focus) return; const end = S.focus.start + S.focus.dur * 6e4; const el = $('#focusleft'); if (el) el.textContent = fmtLeft(end - now()); const el2 = $('#fl2'); if (el2) el2.textContent = fmtLeft(end - now());
  if (now() >= end) { const m = S.focus.dur; S.focus = null; S.stats.focusMin += m; { const fk = dkey(); if (S.focusXpDay !== fk) { S.focusXpDay = fk; S.focusXp = 0; } const fx = Math.max(0, Math.min(Math.round(m / FOCUS_XP_DIV), (upgUse('fokuslampe') ? FOCUS_XP_LAMP : FOCUS_XP_DAY) - S.focusXp)); S.focusXp += fx; const lp = Math.round(fx / 2); if (fx) gainXP(fx); if (S.pet && S.pet.traits) S.pet.traits.learn += lp; addCoins(Math.round(m / 2)); track('focus', {min: m}); sfx('quest'); notifyNow('Fokus geschafft!', m + ' Minuten – stark!'); checkAch(); save(); S.ui.tab = 'pet'; renderNav(); renderView(); renderTop(); focusDone(m, fx, Math.round(m / 2), lp);
    S.stats.focusBest = Math.max(S.stats.focusBest || 0, m); track('focus_done', {min: m}); document.body.classList.remove('focuslock'); renderView(); }   // v3.318: vorher Wrapper in 73-patches
}
}

