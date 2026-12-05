/* ================= PXY-GAMING-ROOM (v3.338, Story S5c · B9) =================
   docs/26-story-konzept.md §3 Kapitel 3, §4 B9. Im PXY-Modus zeigt der Knopf „Gaming-Room“ im Display eine kleine Szene:
   Das Pixelmon sitzt auf einem Gaming-Stuhl vor einem Bildschirm und zockt (kleines Rennspiel läuft), jubelt ab und zu
   oder ärgert sich (wenige Posen, feste Abfolge). Antippen des Bildschirms (echter Knopf darüber) öffnet das PXY-Spielemenü
   (pxyOpen → Pixel Racing, Pixel Runner). Erneutes Tippen auf „Gaming-Room“ schließt ihn wieder.
   - Pixel-Ebene 120 × (Display-Seitenverhältnis), 8 Bilder pro Sekunde, nur solange sichtbar (Pixel-Reiter, Seite sichtbar).
   - Bewegung reduzieren: ein ruhiges Standbild (Pose „zocken“), keine Schleife.
   - Still bei Snake (Display gehört dann Snake). Kein Speicherfeld: _pxr.on gilt nur bis zum Neustart.
   - Vorrang: Szene im Display ohne Rang (wie das Zimmer); andere Abläufe dürfen darüber (Blasen, Hochfahren). */
const PXR_FPS = 8, PXR_CYCLE = 9000;
const _pxr = { on: false, iv: 0, t0: 0, cv: null };
function pxyRoomOn() { return _pxr.on && typeof pxyModeOn === 'function' && pxyModeOn(); }
function pxyRoomToggle(on) {
  _pxr.on = on == null ? !_pxr.on : !!on; track('pxy_room', { on: _pxr.on ? 1 : 0 }); if (typeof sfx === 'function') sfx('sel');
  if (typeof renderView === 'function') renderView();
  return _pxr.on;
}
/* Pose aus der Zeit: 0–6 s zocken, dann 1,5 s jubeln – jede dritte Runde ärgert es sich stattdessen */
function pxyRoomPose(t) {
  const k = Math.floor(t / PXR_CYCLE), r = t % PXR_CYCLE;
  if (r < 6000 || r >= 7500) return 'play';
  return k % 3 === 2 ? 'grr' : 'cheer';
}
function pxyRoomMount() {
  pxyRoomStop();
  if (!pxyRoomOn() || !S.ui || S.ui.tab !== 'pet' || (typeof snkActive === 'function' && snkActive())) return false;
  const box = document.querySelector('#lcdslot'); if (!box) return false;
  const r = box.getBoundingClientRect(), W = 120, H = Math.max(48, Math.round(W * ((r.height || 72) / (r.width || 120))));
  box.insertAdjacentHTML('beforeend', `<div class="pxyroom"><canvas width="${W}" height="${H}" aria-hidden="true"></canvas><button type="button" class="pxyroomscr" aria-label="Spiele öffnen (Pixel Racing, Pixel Runner)"></button><span class="pxyroomhint" aria-hidden="true">Bildschirm antippen</span></div>`);
  const el = box.querySelector('.pxyroom'), cv = el.querySelector('canvas'), btn = el.querySelector('.pxyroomscr');
  const m = pxyRoomGeo(W, H); Object.assign(btn.style, { left: (m.mx - 2) / W * 100 + '%', top: (m.my - 2) / H * 100 + '%', width: (m.mw + 4) / W * 100 + '%', height: (m.mh + 4) / H * 100 + '%' });
  btn.onclick = e => { e.stopPropagation(); track('pxy_room_play'); if (typeof pxyOpen === 'function') pxyOpen(); };
  _pxr.cv = cv; _pxr.t0 = performance.now(); pxyRoomDraw(cv, 0);
  if (typeof pfxReduced === 'function' && pfxReduced()) return true;
  _pxr.iv = setInterval(() => { if (!cv.isConnected) return pxyRoomStop(); if (document.hidden) return; pxyRoomDraw(cv, performance.now() - _pxr.t0); }, 1000 / PXR_FPS);
  return true;
}
function pxyRoomStop() { if (_pxr.iv) clearInterval(_pxr.iv); _pxr.iv = 0; _pxr.cv = null; }
/* Lage von Tisch, Bildschirm, Stuhl und Pixelmon in der Pixel-Ebene */
function pxyRoomGeo(W, H) {
  const fy = Math.round(H * .8), dy = Math.round(H * .6), mw = Math.round(W * .3), mh = Math.round(mw * .62), mx = Math.round(W * .56), my = dy - mh - 3;
  const ps = Math.max(18, Math.min(34, Math.round(H * .42)));
  return { fy, dy, mw, mh, mx, my, ps, px: Math.round(W * .2), py: fy - ps - 2 };
}
function pxyRoomDraw(cv, t) {
  const c = cv && cv.getContext && cv.getContext('2d'); if (!c) return; c.imageSmoothingEnabled = false;
  const W = cv.width, H = cv.height, g = pxyRoomGeo(W, H), pose = pxyRoomPose(t), f = Math.floor(t / (1000 / PXR_FPS));
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x | 0, y | 0, w | 0, h | 0); };
  // Wand mit LED-Leiste, Poster und Regal
  R(0, 0, W, g.fy, '#1c1b38'); R(0, Math.round(g.fy * .55), W, g.fy, '#211f42');
  const led = ['#33e1ff', '#7a7dff', '#ff5ad1', '#7a7dff'][Math.floor(t / 1500) % 4]; R(0, 3, W, 1, led); c.globalAlpha = .18; R(0, 4, W, 6, led); c.globalAlpha = 1;
  R(10, 13, 16, 20, '#2d2a55'); R(11, 14, 14, 18, '#3b2f6e'); R(13, 17, 10, 4, '#ff8fc3'); R(13, 23, 10, 2, '#ffd86b'); R(15, 27, 6, 3, '#8dffc4');
  R(W - 30, 16, 24, 2, '#3a345e'); R(W - 28, 10, 3, 6, '#ff5a3a'); R(W - 24, 12, 3, 4, '#5b8cff'); R(W - 19, 9, 4, 7, '#ffd23f');
  // Boden
  R(0, g.fy, W, H - g.fy, '#15142a'); for (let x = 0; x < W; x += 8) R(x, g.fy + 2, 4, 1, '#1d1c36');
  // Bildschirm-Licht auf der Wand
  const flash = pose === 'cheer' && f % 2 === 0; c.globalAlpha = flash ? .3 : .16; R(g.mx - 6, g.my - 6, g.mw + 12, g.mh + 12, '#5b8cff'); c.globalAlpha = 1;
  // Tisch
  R(g.mx - 14, g.dy, g.mw + 26, 3, '#4a3f6b'); R(g.mx - 12, g.dy + 3, 2, g.fy - g.dy - 3, '#332c4f'); R(g.mx + g.mw + 8, g.dy + 3, 2, g.fy - g.dy - 3, '#332c4f');
  // Bildschirm: kleines Rennspiel (Himmel, Straße mit wandernden Streifen, Kart)
  R(g.mx - 2, g.my - 2, g.mw + 4, g.mh + 4, '#0b0c10'); R(g.mx + g.mw / 2 - 2, g.my + g.mh + 2, 4, 2, '#0b0c10');
  const hz = g.my + Math.round(g.mh * .45); R(g.mx, g.my, g.mw, hz - g.my, '#ff9a5a'); R(g.mx, g.my, g.mw, Math.round((hz - g.my) / 2), '#7a4fd0');
  R(g.mx, hz, g.mw, g.my + g.mh - hz, '#2f8a4a');
  const cx = g.mx + g.mw / 2, rows = g.my + g.mh - hz;
  for (let y = 0; y < rows; y++) { const w = Math.round(4 + y / rows * g.mw * .8); R(cx - w / 2, hz + y, w, 1, (Math.floor((y * y) / 6 + f * 1.5) % 4 < 2) ? '#555a66' : '#646a78');
    if ((Math.floor(y / 2 + f) % 3) === 0) R(cx - .5, hz + y, 1, 1, '#f3f5f9'); }
  const kx = cx - 3 + (pose === 'grr' ? (f % 2 ? 4 : -4) : Math.round(Math.sin(t / 700) * 3)); R(kx, g.my + g.mh - 6, 6, 3, '#ff5a3a'); R(kx + 1, g.my + g.mh - 7, 4, 1, '#ffd23f');
  if (pose === 'cheer') { R(g.mx + 2, g.my + 2, g.mw - 4, 4, '#0b0c10'); for (let i = 0; i < 5; i++) R(g.mx + 4 + i * 4, g.my + 3, 3, 2, f % 2 ? '#ffd23f' : '#ffffff'); }
  // Stuhl (Lehne hinter dem Pixelmon)
  R(g.px - 3, g.py - 4, g.ps + 6, g.ps * .8, '#2b2f45'); R(g.px - 1, g.py - 2, g.ps + 2, g.ps * .7, '#3a3f5c'); R(g.px + g.ps / 2 - 4, g.py, 8, g.ps * .6, '#5b8cff');
  R(g.px, g.fy - 6, g.ps, 3, '#2b2f45'); R(g.px + g.ps / 2 - 1, g.fy - 3, 2, 3, '#1b1d2c'); R(g.px + 2, g.fy - 1, g.ps - 4, 1, '#1b1d2c');
  // Pixelmon
  let ox = 0, oy = 0; if (pose === 'play') oy = f % 4 < 2 ? 0 : -1; else if (pose === 'cheer') oy = -[0, 3, 5, 3][f % 4]; else ox = f % 2 ? 1 : -1;
  const p = S.pet; let spr = null;
  try { spr = p && !p.dead && p.stage > 0 && typeof monsterThumb === 'function' ? monsterThumb(p.line, p.stage, p.shiny, g.ps, pose === 'grr' ? 'sad' : 'happy', p.equip, p.look) : null; } catch (e) { logErr('pxr:spr', e); }
  if (spr) c.drawImage(spr, g.px + ox, g.py + oy, g.ps, g.ps); else { R(g.px + 4 + ox, g.py + 6 + oy, g.ps - 8, g.ps - 8, '#9b6bff'); }
  // Controller in der Hand
  R(g.px + g.ps * .55 + ox, g.py + g.ps * .62 + oy, 7, 3, '#1b1d2c'); R(g.px + g.ps * .55 + 1 + ox, g.py + g.ps * .62 + 1 + oy, 1, 1, f % 2 ? '#ff5a3a' : '#33e1ff');
  // Jubel-Sterne / Ärger-Wolke
  if (pose === 'cheer') [[-4, -6], [g.ps + 2, -4], [g.ps / 2, -10]].forEach(([sx, sy], i) => { if ((f + i) % 3) { const x = g.px + sx, y = g.py + sy + oy; R(x, y - 1, 1, 3, '#ffd23f'); R(x - 1, y, 3, 1, '#ffd23f'); } });
  if (pose === 'grr') { const x = g.px + g.ps / 2 - 7, y = g.py - 9; R(x, y + 1, 14, 5, '#9a9ab4'); R(x + 3, y - 1, 8, 2, '#9a9ab4'); R(x + 1, y + 2, 12, 3, '#c3c3d6');   // Ärger-Wolke mit Blitz
    R(x + 6, y + 6, 2, 2, '#ffd23f'); R(x + 5, y + 8, 2, 2, '#ffd23f'); R(x + 6, y + 10, 1, 1, '#ffd23f'); if (f % 2) { R(x + 3, y + 3, 1, 1, '#ff3a3a'); R(x + 10, y + 3, 1, 1, '#ff3a3a'); } }
}
