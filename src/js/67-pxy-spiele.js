/* ================= PXY-SPIELE: Startbildschirm, Spieleliste, Lader, Schnittstelle (v3.299) =================
   Baut auf 67-pxy-konsole.js auf (Tasten, Display, pxyRegisterGame/pxyRun). Hier steht alles, was für MEHRERE Spiele gilt:
   - PXY_GAME_LIST: die Spiele auf dem Startbildschirm. Ein neues Spiel = Ordner tools/games/<id>/ + ein Eintrag hier (docs/21-pxy-konsole.md §6).
     v3.327: scoreKind ('high'|'low'|'time'), unit und optional scoreVer für das Spiele-Register/Gameboard (85-spiele-register.js).
   - Startbildschirm (pxyHomeDraw/pxyHomeKey): Kacheln im Display, ◀ ▶ wählen, ✕/START starten, HOME schließt die PXY.
     Gezeichnet wird nur bei Eingabe (keine Dauerschleife, Akku).
   - Lader (pxyLaunch): lädt beim ersten Start die gemeinsamen Bibliotheken (src/games/lib/<lib>.js, z. B. three) und das Spiel
     (src/games/<id>/game.js) als <script>; das Spiel meldet sich mit pxyRegisterGame(id, def). Die App-Datei selbst wächst nicht.
   - Schnittstelle für Spiele (pxyApi in 67-pxy-konsole.js, erweitert über pxyApiExtra): eigenes Bild einhängen (mount), Pixelmonster-
     Gesicht (petFace), Gegner aus der App (rivals), Speicher je Spiel (store), Belohnung im Minispiel-Limit (reward), Ton-Erlaubnis (sound),
     Asset-Pfad (asset), zurück zum Startbildschirm (quit).
   Spielstand: S.pxy = { games: { <id>: {...} } } – wird bei Bedarf angelegt (kein Schema-Sprung, wie fwState). */
const PXY_GAME_BASE = 'games/';
const PXY_GAME_LIST = [
  { id: 'pixel-racing', name: 'PIXEL RACING', scoreKind: 'low', unit: 'Platz', sub: 'Kart-Rennen im Pixelmon-Universum', libs: ['three'], stick: true, col: ['#ff4fa3', '#24dbe5', '#ffd335'] },
  { id: 'pixel-hopper', name: 'PIXEL RUNNER', scoreKind: 'high', unit: 'm', sub: 'Pixelmon-Lauf über deine Gegner', libs: ['three'], col: ['#58d26b', '#ffd335', '#24dbe5'] }   // v3.307: zweites Spiel (Endlos-Läufer, 3 Spuren)
];
const _pxh = { sel: 0, busy: '', err: '', libs: {}, games: {} };

/* ---------- Speicher je Spiel ---------- */
function pxyState() { if (!S.pxy || typeof S.pxy !== 'object') S.pxy = { games: {} }; if (!S.pxy.games || typeof S.pxy.games !== 'object') S.pxy.games = {}; return S.pxy; }
function pxyStore(id) {
  return {
    get() { const g = pxyState().games[id]; return g && typeof g === 'object' ? JSON.parse(JSON.stringify(g)) : {}; },
    set(obj) { try { const s = JSON.stringify(obj || {}); if (s.length > 20000) throw new Error('zu groß'); pxyState().games[id] = JSON.parse(s); save(); return true; } catch (e) { logErr('pxy:store', e); return false; } }
  };
}

/* ---------- Belohnung: wie die Minispiele (GAME_COIN_DAY am Tag), aber ohne Fenster – das Spiel zeigt das Ergebnis selbst ---------- */
function pxyReward(id, r = {}) {
  const p = S.pet; if (!p || p.dead || typeof gameCoinsLeft !== 'function') return { coins: 0, capped: false, xp: 0 };
  const want = Math.max(0, Math.min(60, Math.round(+r.coins || 0))), left = gameCoinsLeft(), coins = Math.min(want, left);
  S.gameCoins.n += coins; if (coins) addCoins(coins, 'pxy:' + id);
  if (p.st) p.st.fun = clamp((p.st.fun || 0) + Math.max(0, Math.min(30, +r.fun || 0)), 0, 100);
  const xp = typeof playXP === 'function' ? playXP(Math.max(0, Math.min(20, +r.xp || 0))) : 0;
  if (typeof addBond === 'function') addBond(1); S.stats.games = (S.stats.games || 0) + 1;
  const gm = PXY_GAME_LIST.find(g => g.id === id) || {};   // v3.327: einheitliches Ereignis wie die Minispiele
  track('game', { id, name: gm.name || id, score: r.score, coins, ver: gm.scoreVer || 1 }); if (typeof checkAch === 'function') checkAch(); save();
  return { coins, capped: want > left, xp };
}

/* ---------- Gesichter für Fahrer & Co. ---------- */
function pxyPetFace(size = 64) {
  const p = S.pet; if (!p || p.dead || !p.stage || typeof monsterThumb !== 'function') return null;
  try { return monsterThumb(p.line, p.stage, p.shiny, size, 'happy', p.equip, p.look); } catch (e) { logErr('pxy:face', e); return null; }
}
/* Gegner aus der App: zuerst deine aktiven Gegner/Bosse, dann die übrigen Gewohnheits-Bosse (ohne Sucht-Monster) */
function pxyRivals(n = 7) {
  const out = [], seen = new Set(), add = (look, name, boss) => { if (!look || seen.has(look) || out.length >= n) return; seen.add(look); out.push({ look, name: String(name || look), boss: !!boss }); };
  try {
    (S.foes || []).filter(f => f && !f.dead && f.look).forEach(f => add(f.look, f.name, true));   // deine aktiven Gegner = Bosse im Spiel
    (typeof FOES !== 'undefined' ? FOES : []).filter(f => !f.addict).forEach(f => add(f.look, f.name, false));
  } catch (e) { logErr('pxy:rivals', e); }
  return out.map(r => ({ name: r.name, look: r.look, boss: r.boss, face: size => { try { return typeof foeThumb === 'function' ? foeThumb(r.look, size || 64) : null; } catch (e) { logErr('pxy:foe', e); return null; } } }));
}
function pxySoundOk() { const s = (S && S.settings) || {}; return !!(s.sound !== false && !s.mute && !(typeof soundQuiet === 'function' && soundQuiet())); }
function pxyMount(el) { const scr = document.querySelector('#pxy .pxyscr'); if (!scr || !el) return false; scr.insertBefore(el, scr.querySelector('.pxygloss')); (_pxy.mounted || (_pxy.mounted = [])).push(el); return true; }
function pxyUnmountAll() { (_pxy.mounted || []).splice(0).forEach(el => { try { el.remove(); } catch (e) { logErr('pxy:unmount', e); } }); }
/* Zusatz-Teile der Spiel-Schnittstelle (pxyApi hängt sie an) */
function pxyApiExtra(id) {
  return {
    id, mount: pxyMount, petFace: pxyPetFace, petName: () => (S.pet && S.pet.name) || 'Pixelmonster', petLine: () => (S.pet && S.pet.line) || 'glut', rivals: pxyRivals,
    store: pxyStore(id), reward: r => pxyReward(id, r), sound: pxySoundOk, volume: () => clamp(+(S.settings && S.settings.vol) || .7, 0, 1),
    reduced: () => typeof pfxReduced === 'function' && pfxReduced(), asset: p => PXY_GAME_BASE + id + '/assets/' + p, quit: () => pxyStopGame()
  };
}

/* ---------- Laden ---------- */
function pxyScript(src) {
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = () => res(); s.onerror = () => rej(new Error('Laden fehlgeschlagen: ' + src)); document.head.appendChild(s); });
}
async function pxyLaunch(id) {
  const meta = PXY_GAME_LIST.find(g => g.id === id); if (!meta || _pxh.busy) return false;
  if (PXY_GAMES[id]) return pxyRun(id);
  _pxh.busy = id; _pxh.err = ''; pxyHomeDraw();
  try {
    for (const l of meta.libs || []) { if (!_pxh.libs[l]) _pxh.libs[l] = pxyScript(PXY_GAME_BASE + 'lib/' + l + '.js'); await _pxh.libs[l]; }
    if (!_pxh.games[id]) _pxh.games[id] = pxyScript(PXY_GAME_BASE + id + '/game.js'); await _pxh.games[id];
    if (!PXY_GAMES[id]) throw new Error('Spiel hat sich nicht angemeldet: ' + id);
  } catch (e) { logErr('pxy:launch', e); _pxh.err = 'Konnte nicht laden'; _pxh.games[id] = null; _pxh.busy = ''; if (pxyActive()) pxyHomeDraw(); return false; }
  _pxh.busy = ''; return pxyActive() ? pxyRun(id) : false;
}

/* ---------- Startbildschirm ---------- */
/* Kacheln = Spiele + eine „BALD“-Kachel als Platzhalter (so reagieren ◀ ▶ / L R auch mit nur einem Spiel sichtbar) */
const PXY_SOON_TILE = { id: '', name: 'BALD MEHR', sub: 'Weitere Spiele kommen mit Updates', soon: true };
function pxyHomeTiles() { return PXY_GAME_LIST.concat([PXY_SOON_TILE]); }
function pxyHomeKey(k, down) {
  if (!down || _pxh.busy) return; const T = pxyHomeTiles(), n = T.length, snd = n2 => { if (typeof sfx === 'function') sfx(n2); };
  if (k === 'left' || k === 'l') { _pxh.sel = (_pxh.sel - 1 + n) % n; _pxh.err = ''; snd('sel'); return pxyHomeDraw(); }
  if (k === 'right' || k === 'r') { _pxh.sel = (_pxh.sel + 1) % n; _pxh.err = ''; snd('sel'); return pxyHomeDraw(); }
  if (k === 'cross' || k === 'start') { const g = T[_pxh.sel]; if (!g) return; if (g.soon) { snd('no'); return; } snd('sel'); pxyLaunch(g.id); }
}
/* Tippen ins Display: Kachel wählen bzw. starten */
function pxyHomeTap(x, y) {
  if (_pxy.game || _pxh.busy) return; const i = pxyHomeTiles().findIndex((g, j) => { const b = pxyTileBox(j); return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; });
  if (i < 0) return; if (i === _pxh.sel) return pxyHomeKey('cross', true); _pxh.sel = i; pxyHomeDraw();
}
function pxyTileBox(i) { const n = pxyHomeTiles().length, w = 106, gap = 18, x0 = (PXY_CFG.lcdW - (n * w + (n - 1) * gap)) / 2; return { x: x0 + i * (w + gap), y: 36, w, h: 150 }; }
/* v3.306: Spiel-Cover im Hochformat wie eine Spielehülle (Pixel Racing: Sonnenuntergang, zwei Monde, Rennstrecke mit Regenbogen-Randsteinen, Kart, Logo, PXY-Leiste).
   Wird einmal in eine eigene Leinwand gezeichnet und zwischengespeichert (Startbildschirm zeichnet nur bei Eingabe, kein Dauer-Neuzeichnen). */
function pxyCoverRacing(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  const R = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  const HZ = 86, cx = w / 2;
  // Himmel: Lila → Pink → Orange in Pixelbändern
  const bands = ['#1d0846', '#2a0b5e', '#3d1070', '#561578', '#7a1a82', '#a21f88', '#cc2a86', '#ee4a86', '#ff7a7a', '#ffa86a', '#ffd27a'];
  bands.forEach((col, i) => R(0, i * HZ / bands.length, w, Math.ceil(HZ / bands.length) + 1, col));
  [[8, 6], [20, 42], [34, 12], [58, 5], [92, 10], [100, 30], [14, 62], [96, 56], [46, 46]].forEach(([x, y], i) => R(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#fff7d6'));
  // zwei Monde
  const moon = (mx, my, r, col, sh) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) R(mx + x, my + y, 1, 1, (x + y > r * .5) ? sh : col); };
  moon(78, 56, 10, '#fff1c9', '#e0c690'); R(74, 52, 3, 3, '#e8d3a0'); R(80, 59, 2, 2, '#e8d3a0');
  moon(24, 50, 5, '#b9f3ff', '#7fc6dc');
  // Sonnenband am Horizont + ferne Pilzhügel
  R(0, HZ - 5, w, 5, '#ffe29a'); [[12, 12], [40, 18], [72, 14], [96, 10]].forEach(([x, r]) => { for (let y = 0; y < r * .55; y++) { const hw = Math.round(Math.sqrt(Math.max(0, r * r - (r - y * 1.8) * (r - y * 1.8)))); R(x - hw / 2 * .9, HZ - 1 - y, hw * .9, 1, y % 5 === 4 ? '#3a1466' : '#2a0f4e'); } });
  // Boden: Gras-Streifen und Strecke in Perspektive, leichte Linkskurve
  for (let y = HZ; y < h; y++) {
    const t = (y - HZ) / (h - HZ), z = 1 / (t + .09), st = Math.floor(z * 1.7) % 2, bend = (1 - t) * (1 - t) * -16, half = 3 + t * 66, cc = cx + bend;
    R(0, y, w, 1, st ? '#1b6b52' : '#145a45');
    const cw = Math.max(1, half * .2), rainbow = ['#ff4fa3', '#24dbe5', '#ffd335', '#9b5cff'][Math.floor(z * 1.7) % 4];
    R(cc - half - cw, y, cw, 1, st ? rainbow : '#ffffff'); R(cc + half, y, cw, 1, st ? rainbow : '#ffffff');
    R(cc - half, y, half * 2, 1, st ? '#3b3660' : '#35305a');
    if (Math.floor(z * 1.1) % 2 === 0) R(cc - Math.max(.5, half * .03), y, Math.max(1, half * .06), 1, '#ffd335');
  }
  // Kart (Pixel-Sprite 13 × 9, ×3) mit Pixelmon-Fahrer
  const K = ['....hhhh.....', '...hhyyhh....', '...hyeyyh....', '...hhyyhh....', '..ppppppp....', '.pppwwwwppp..', 'ppppppppppppp', 'dpppppppppppd', 'dddd.....dddd'];
  const col = { h: '#ffd335', y: '#ffe98a', e: '#1a1030', p: '#ff4fa3', w: '#ffffff', d: '#14101f' }, u = 3, kx = Math.round(cx - 6.5 * u + 2), ky = 108;
  R(kx - 2, ky + 9 * u, 13 * u + 4, 3, 'rgba(0,0,0,.35)');
  K.forEach((row, yy) => [...row].forEach((ch, xx) => { if (col[ch]) R(kx + xx * u, ky + yy * u, u, u, col[ch]); }));
  R(kx + 4 * u, ky + 4 * u, u, u, '#24dbe5'); R(kx + 8 * u, ky + 6 * u, u, u, '#24dbe5');   // Zierstreifen
  // Tempo-Streifen
  [[4, 100, 16], [10, 112, 12], [84, 104, 16], [92, 118, 10], [2, 126, 12]].forEach(([x, y, l]) => R(x, y, l, 1, 'rgba(255,255,255,.7)'));
  // Logo: PIXEL / RACING mit dunkler Kontur und Farbverlauf
  const fontOk = !document.fonts || !document.fonts.check || document.fonts.check('12px "Press Start 2P"');
  c.textAlign = 'center'; c.textBaseline = 'top';
  const logo = (t, y, sz, c1, c2) => { c.font = sz + 'px "Press Start 2P", monospace'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#150a30'; c.strokeText(t, cx + 1, y + 2); c.fillStyle = '#ff4fa3'; c.fillText(t, cx + 2, y + 3);
    const g = c.createLinearGradient(0, y, 0, y + sz); g.addColorStop(0, c1); g.addColorStop(1, c2); c.lineWidth = 3; c.strokeStyle = '#150a30'; c.strokeText(t, cx, y); c.fillStyle = g; c.fillText(t, cx, y); };
  logo('PIXEL', 8, 15, '#fff7a8', '#ffb02e'); logo('RACING', 28, 12, '#aef6ff', '#24dbe5');
  // Cover-Rahmen + PXY-Leiste unten
  R(0, h - 12, w, 12, '#0b0c10'); R(0, h - 12, w, 1, '#3b4050');
  c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#e6e9ef'; c.fillText('PXY', 5, h - 5);
  ['#ff4fa3', '#24dbe5', '#ffd335', '#9b5cff'].forEach((cl, i) => R(w - 30 + i * 6, h - 8, 4, 4, cl));
  R(0, 0, w, 1, 'rgba(255,255,255,.35)'); R(0, 0, 1, h, 'rgba(255,255,255,.2)'); R(w - 1, 0, 1, h, 'rgba(0,0,0,.35)');
  return { cv, ok: fontOk };
}
function pxyCoverHopper(w, h) {   // v3.307: Cover „Pixel Runner“ (bis v3.322 „Pixel Hopper“) – Bonbon-Himmel, drei Spuren, Pixelmonster von hinten, Gegner und Stern, Logo, PXY-Leiste
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  const R = (x, y, ww, hh, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(ww), Math.round(hh)); };
  const HZ = 80, cx = w / 2;
  const bands = ['#2fc9d6', '#4fd6dc', '#7ce2e0', '#a6ecea', '#ffd9e6', '#ffc2da', '#ffa9cf', '#ff8fc3', '#ffd27a'];
  bands.forEach((col, i) => R(0, i * HZ / bands.length, w, Math.ceil(HZ / bands.length) + 1, col));
  const sun = (mx, my, r) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) R(mx + x, my + y, 1, 1, y > r * .35 ? '#ff7ab8' : '#fff3a8'); };
  sun(cx + 6, HZ - 12, 14);
  [[12, 52, 14], [88, 56, 12]].forEach(([x, y, ww]) => { R(x, y, ww, 4, '#ffffff'); R(x + 3, y - 3, ww - 6, 3, '#ffffff'); });
  // Hügel + Pixel-Bäume am Horizont
  R(0, HZ - 6, w, 6, '#58d26b'); [[6, 9], [24, 7], [82, 8], [98, 10]].forEach(([x, r]) => { R(x, HZ - 6 - r, 3, r, '#6b4a2a'); R(x - 4, HZ - 6 - r - 7, 11, 8, '#2fae52'); R(x - 2, HZ - 6 - r - 10, 7, 4, '#3fcf68'); });
  // Boden + Straße mit drei Spuren in Perspektive
  for (let y = HZ; y < h; y++) {
    const t = (y - HZ) / (h - HZ), z = 1 / (t + .09), st = Math.floor(z * 1.7) % 2, half = 6 + t * 62;
    R(0, y, w, 1, st ? '#7be27a' : '#6ad56b'); R(cx - half - 2, y, half * 2 + 4, 1, '#ffffff'); R(cx - half, y, half * 2, 1, st ? '#4a4572' : '#443f6a');
    if (Math.floor(z * 1.1) % 2 === 0) [-1, 1].forEach(sx => R(cx + sx * half / 3 - .5, y, Math.max(1, half * .05), 1, '#ffd335'));
  }
  // Gegner (Gewohnheits-Boss) links, Stern rechts
  const foe = ['.rrrrrr.', 'rrrrrrrr', 'rwwrrwwr', 'rwkrrwkr', 'rrrrrrrr', 'rkkkkkkr', '.rrrrrr.'], fc = { r: '#ff5a5a', w: '#ffffff', k: '#1a0f2e' };
  foe.forEach((row, yy) => [...row].forEach((ch, xx) => fc[ch] && R(cx - 30 + xx * 2.6, 96 + yy * 2.6, 2.6, 2.6, fc[ch])));
  [[0, 2, 0], [-1, 1, 1], [1, 1, 1], [0, 0, 1], [0, -1, 1], [0, 1, 1], [-2, 0, 2], [2, 0, 2]].forEach(([dx, dy]) => R(cx + 30 + dx * 3, 92 + dy * 3, 3, 3, '#ffd335'));
  // Pixelmonster von hinten, mitten auf der Strecke, mitten im Sprung
  const M = ['.a.......a.', '.aa.....aa.', '..bbbbbbb..', '.bbbbbbbbb.', 'bbbbbbbbbbb', 'bbbbbcbbbbb', 'bbbbbbbbbbb', '.bbbbbbbbb.', '..bb...bb..'], mc = { a: '#ffd335', b: '#58d26b', c: '#2fae52' }, u = 3.4, mx = Math.round(cx - 5.5 * u), my = 112;
  R(cx - 14, my + 9 * u + 6, 28, 3, 'rgba(0,0,0,.3)');
  M.forEach((row, yy) => [...row].forEach((ch, xx) => mc[ch] && R(mx + xx * u, my + yy * u, u, u, mc[ch])));
  R(mx + 2 * u, my + 4 * u, u, u, '#ffffff'); R(mx + 8 * u, my + 4 * u, u, u, '#ffffff');   // Glanzpunkte
  [[6, 100, 14], [10, 114, 10], [86, 104, 14], [92, 120, 9]].forEach(([x, y, l]) => R(x, y, l, 1, 'rgba(255,255,255,.75)'));
  // Logo
  c.textAlign = 'center'; c.textBaseline = 'top';
  const logo = (t, y, sz, c1, c2) => { c.font = sz + 'px "Press Start 2P", monospace'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#150a30'; c.strokeText(t, cx + 1, y + 2); c.fillStyle = '#24dbe5'; c.fillText(t, cx + 2, y + 3);
    const g = c.createLinearGradient(0, y, 0, y + sz); g.addColorStop(0, c1); g.addColorStop(1, c2); c.lineWidth = 3; c.strokeStyle = '#150a30'; c.strokeText(t, cx, y); c.fillStyle = g; c.fillText(t, cx, y); };
  logo('PIXEL', 8, 15, '#fff7a8', '#ffb02e'); logo('RUNNER', 28, 12, '#c8ffc0', '#3fcf68');
  R(0, h - 12, w, 12, '#0b0c10'); R(0, h - 12, w, 1, '#3b4050');
  c.font = '6px "Press Start 2P", monospace'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#e6e9ef'; c.fillText('PXY', 5, h - 5);
  ['#58d26b', '#ffd335', '#24dbe5', '#ff4fa3'].forEach((cl, i) => R(w - 30 + i * 6, h - 8, 4, 4, cl));
  R(0, 0, w, 1, 'rgba(255,255,255,.35)'); R(0, 0, 1, h, 'rgba(255,255,255,.2)'); R(w - 1, 0, 1, h, 'rgba(0,0,0,.35)');
  return { cv, ok: !document.fonts || !document.fonts.check || document.fonts.check('12px "Press Start 2P"') };
}
function pxyCoverGeneric(g, w, h) {   // Platzhalter-Cover für künftige Spiele: Farbverlauf in Spielfarben + Name
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), [c1, c2, c3] = g.col || ['#ff4fa3', '#24dbe5', '#ffd335'];
  const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c2); gr.addColorStop(.6, c1); gr.addColorStop(1, c3); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.fillStyle = '#0b0c10'; c.fillRect(0, h - 12, w, 12); c.font = '8px "Press Start 2P", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(String(g.name || '').slice(0, 9), w / 2, h / 2);
  return { cv, ok: true };
}
const _pxCover = {};
function pxyTileArt(c, g, b, on) {
  if (g.soon) {   // dunkle Hülle mit Fragezeichen
    c.fillStyle = '#10131c'; c.fillRect(b.x, b.y, b.w, b.h); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.strokeRect(b.x + 5.5, b.y + 5.5, b.w - 11, b.h - 23);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '30px "Press Start 2P", monospace'; c.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,.4)'; c.fillText('?', b.x + b.w / 2, b.y + b.h / 2 - 6);
    c.font = '6px "Press Start 2P", monospace'; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillText('BALD', b.x + b.w / 2, b.y + b.h - 8); c.textBaseline = 'top'; return;
  }
  let e = _pxCover[g.id]; if (!e) { e = g.id === 'pixel-racing' ? pxyCoverRacing(b.w, b.h) : g.id === 'pixel-hopper' ? pxyCoverHopper(b.w, b.h) : pxyCoverGeneric(g, b.w, b.h); if (e.ok) _pxCover[g.id] = e; }   // erst nach geladener Schrift zwischenspeichern
  c.imageSmoothingEnabled = false; c.drawImage(e.cv, b.x, b.y);
  if (on) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(b.x + b.w - 16, b.y + 52, 2, 2); }
}
function pxyHomeDraw() {
  const c = pxyCtx(); if (!c || _pxy.game) return; pxyWallpaperBg(c);
  const W = PXY_CFG.lcdW; c.textAlign = 'left'; c.textBaseline = 'top';
  c.font = '10px "Press Start 2P", monospace'; c.fillStyle = '#eef4ff'; c.fillText('PXY', 14, 12);
  c.font = '8px "Press Start 2P", monospace'; c.fillStyle = 'rgba(230,240,255,.7)'; c.fillText('SPIELE', 50, 14);
  try { const d = new Date(); c.textAlign = 'right'; c.fillText(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), W - 14, 14); } catch (e) { logErr('pxy:clock', e); }
  const T = pxyHomeTiles(); if (_pxh.sel >= T.length) _pxh.sel = 0;
  T.forEach((g, i) => {
    const b = pxyTileBox(i), on = i === _pxh.sel;
    c.save(); if (on) { c.shadowColor = 'rgba(255,255,255,.75)'; c.shadowBlur = 14; c.fillStyle = '#000'; c.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6); } c.restore();
    pxyTileArt(c, g, b, on);
    if (!on) { c.fillStyle = 'rgba(10,18,60,.5)'; c.fillRect(b.x, b.y, b.w, b.h); }
    c.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,.3)'; c.lineWidth = on ? 3 : 1; c.strokeRect(b.x - (on ? 1 : -.5), b.y - (on ? 1 : -.5), b.w + (on ? 2 : -1), b.h + (on ? 2 : -1));
  });
  const g = T[_pxh.sel] || {}; c.textAlign = 'center';
  c.font = '12px "Press Start 2P", monospace'; c.fillStyle = '#ffffff'; c.fillText(g.name || '', W / 2, 200);
  c.font = '8px "Press Start 2P", monospace'; c.fillStyle = _pxh.err ? '#ff9aa6' : 'rgba(230,240,255,.85)';
  c.fillText(_pxh.busy ? 'LÄDT …' : _pxh.err || g.sub || '', W / 2, 220);
  c.fillStyle = 'rgba(230,240,255,.6)'; c.fillText('✕ STARTEN   ◀ ▶ WÄHLEN   HOME ZURÜCK', W / 2, 250);
}
