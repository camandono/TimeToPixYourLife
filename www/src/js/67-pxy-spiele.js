/* ================= PXY-SPIELE: Startbildschirm, Spieleliste, Lader, Schnittstelle (v3.299) =================
   Baut auf 67-pxy-konsole.js auf (Tasten, Display, pxyRegisterGame/pxyRun). Hier steht alles, was für MEHRERE Spiele gilt:
   - PXY_GAME_LIST: die Spiele auf dem Startbildschirm. Ein neues Spiel = Ordner tools/games/<id>/ + ein Eintrag hier (docs/21-pxy-konsole.md §6).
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
  { id: 'pixel-racing', name: 'PIXEL RACING', sub: 'Kart-Rennen im Pixelmon-Universum', libs: ['three'], stick: true, col: ['#ff4fa3', '#24dbe5', '#ffd335'] }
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
  track('game', { name: id, score: r.score, coins }); if (typeof checkAch === 'function') checkAch(); save();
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
function pxyTileBox(i) { const n = pxyHomeTiles().length, w = 92, gap = 14, x0 = (PXY_CFG.lcdW - (n * w + (n - 1) * gap)) / 2; return { x: x0 + i * (w + gap), y: 92, w, h: 92 }; }
function pxyTileArt(c, g, b, on) {   // eigenes Kachelbild: Pixel-Kart in Spielfarben
  if (g.soon) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '28px "Press Start 2P", monospace'; c.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,.45)'; c.fillText('?', b.x + b.w / 2, b.y + b.h / 2 + 2); c.textBaseline = 'top'; return; }
  const [c1, c2, c3] = g.col || ['#ff4fa3', '#24dbe5', '#ffd335'], u = 4, ox = b.x + b.w / 2 - 9 * u, oy = b.y + 22;
  const K = ['.....aa.....', '....abba....', '..ccbbbbcc..', '.cccccccccc.', 'dcccccccccccd', 'dd.ee..ee.dd', '...ee..ee...'];
  const col = { a: c3, b: '#ffffff', c: c1, d: '#1a1626', e: c2 };
  K.forEach((row, y) => [...row].forEach((ch, x) => { if (col[ch]) { c.fillStyle = col[ch]; c.fillRect(ox + x * u * 1.5, oy + y * u, u * 1.5, u); } }));
  if (on) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(b.x + 10, b.y + 6, 3, 3); c.fillRect(b.x + b.w - 14, b.y + 12, 2, 2); }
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
    c.fillStyle = on ? 'rgba(255,255,255,.22)' : 'rgba(10,18,60,.45)'; c.fillRect(b.x, b.y, b.w, b.h);
    c.strokeStyle = on ? '#ffffff' : 'rgba(255,255,255,.35)'; c.lineWidth = on ? 3 : 1; c.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1);
    pxyTileArt(c, g, b, on);
  });
  const g = T[_pxh.sel] || {}; c.textAlign = 'center';
  c.font = '12px "Press Start 2P", monospace'; c.fillStyle = '#ffffff'; c.fillText(g.name || '', W / 2, 200);
  c.font = '8px "Press Start 2P", monospace'; c.fillStyle = _pxh.err ? '#ff9aa6' : 'rgba(230,240,255,.85)';
  c.fillText(_pxh.busy ? 'LÄDT …' : _pxh.err || g.sub || '', W / 2, 220);
  c.fillStyle = 'rgba(230,240,255,.6)'; c.fillText('✕ STARTEN   ◀ ▶ WÄHLEN   HOME ZURÜCK', W / 2, 250);
}
