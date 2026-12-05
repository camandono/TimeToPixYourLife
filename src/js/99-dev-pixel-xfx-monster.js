/* ==========================================================================
   DEV Pixel-FX · 👾 MONSTER-AUSBRUCH
   Ersetzt den alten Overlay-Effekt (Zweig 'monster' in 94-dev-crazy-events.js). Alles wird NATIV im 80×64-LCD-Raster gezeichnet
   (pfxLayer-Hooks back/front): kein Overlay-Canvas, Scrollen/Resize/LCD-Farbmodus stimmen automatisch, Esc/■ beendet sauber.
   Das ECHTE Pixelmon kommt an die Scheibe: es wird ganzzahlig vergrößert (2× → 3–4×, Pixel bleiben exakt im Raster).

   Ablauf (10,4 s):
     0,0–0,9   Das Pixelmon schaut sich um („Was ist da draußen?“)
     0,9–1,85  Es duckt sich, springt nach vorn – zwei Zoomstufen bis ganz an die Scheibe (Speedlines)
     1,85–3,3  Gesicht an der Scheibe: Atem beschlägt das Glas, Glanzstreifen zeigen die Scheibe, Blick wandert
     3,3–5,4   KLOPF KLOPF: zwei Fäuste in Körperfarbe hämmern von innen gegen das Glas, Gehäuse wackelt, kleine Rissterne
     5,6–6,3   Luft holen (Backen voll)
     6,3–7,5   „BUH!“: weit offenes Maul, Lichtblitz, Risse wachsen zum Spinnennetz, Gehäuse bebt
     7,8–8,1   Sprung zurück auf normale Größe
     8,4–9,3   Neue Scheibe: Glanzkante wischt von oben nach unten, die Risse verschwinden
     9,3–10,4  Es lacht und hüpft – reingelegt!
   Bei „Bewegung reduzieren“: kein Blitz, kein Gehäusewackeln, kein Gesichtszittern. Katalog: 98-dev-pixel-content.js (runner 'pfx', handler 'monster').
   ========================================================================== */
const PFX_MON = { dur: 10.4, z2: 1.25, z3: 1.55, press: 1.85, fists: 3.3, fistsOff: 5.4, inhale: 5.6, boo: 6.3, booEnd: 7.5, back1: 7.8, back2: 8.1, heal: 8.4, healEnd: 9.3, laugh: 9.3 };
const PFX_MON_KNOCKS = [3.6, 4.0, 4.6, 5.0];                                  // Zeitpunkte der Klopfer (links, rechts, links, rechts)
const PFX_MON_SPOTS = [[14, 25], [65, 23], [17, 38], [62, 40]];              // Einschlagstellen auf dem Glas
const PFX_MON_SAY = [[0.3, 'Hm … was ist da draußen?'], [2.0, 'Hallooo? Lass mich raus!'], [5.6, 'Na warte …'], [8.5, 'Huch … kaputt?']];
const PFX_MON_FIST = ['.kkkkk.', 'kFkFkFk', 'kLFFFFk', 'kFFFFFk', 'kDFFFDk', '.kDDDk.']; // F = Körperfarbe, L = hell, D = dunkel (aus buildMonster().K)
const pfxMonPut = (c, x, y, col) => { if (x >= 0 && x < W && y >= PFX_TOP && y < H) pfxPx(c, x, y, col); }; // nie in die Menüleiste
const pfxMonRect = (c, x, y, w, h, col) => { const x0 = Math.max(0, x), y0 = Math.max(PFX_TOP, y), x1 = Math.min(W, x + w), y1 = Math.min(H, y + h); if (x1 > x0 && y1 > y0) pfxRect(c, x0, y0, x1 - x0, y1 - y0, col); }; // beschnitten wie pfxMonPut
const pfxMonLine = (c, x0, y0, x1, y1, col) => { const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) pfxMonPut(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col); };

/* Zustand je Lauf: Startposition, Zoom-Ziel, Körperfarben, Risse */
function pfxMonState(a) {
  const st = _pfx; if (!st) return null;
  if (!st.mon) {
    let K = null; try { K = buildMonster(a.p.line, a.p.stage, { mood: 'happy', shiny: a.p.shiny, look: a.p.look }).K; } catch (e) { logErr('monster:colors', e); }
    const col = { F: (K && K.base) || PFX_PAL.P, L: (K && K.light) || (K && K.base) || PFX_PAL.Y, D: (K && K.dark) || PFX_PAL.p };
    st.mon = { said: 0, knock: 0, booDone: false, x0: a.ox, eye0: a.eye, zmax: a.g.rx <= 8 ? 4 : 3, col, cracks: [], shake: '' };
  }
  return st.mon;
}

/* Zoomstufe (ganzzahlig): 1 = normal im Zimmer · zmax = Gesicht an der Scheibe */
function pfxMonZoom(t, zmax) {
  const P = PFX_MON;
  if (t < P.z2 || t >= P.back2) return 1;
  if (t < P.z3 || t >= P.back1) return 2;
  return zmax;
}
/* Wo sitzen die Augen auf dem Display? Zwischen Startposition (z = 1) und Bildmitte (z = zmax) */
function pfxMonPlace(t, M) {
  const z = pfxMonZoom(t, M.zmax), k = M.zmax > 1 ? (z - 1) / (M.zmax - 1) : 1, P = PFX_MON;
  let cx = M.x0 + (40 - M.x0) * k, ey = M.eye0 + (29 - M.eye0) * k;
  if (z === M.zmax) {
    if (t >= P.inhale && t < P.boo) ey -= 1;                                                     // holt Luft, lehnt sich zurück
    if (t >= P.boo && t < P.booEnd) { ey += 2; const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles); if (!part) { cx += pfxTick(t, 16) % 2 ? 1 : -1; ey += pfxTick(t, 12) % 2; } } // brüllt, bebt
    else if (t >= P.press && t < P.inhale) { const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles); if (!part) ey += Math.round(Math.sin(t * 2.2) * 0.6); } // atmet am Glas
  }
  return { z, cx: Math.round(cx), ey: Math.round(ey) };
}

/* Zimmer neu malen (wie in render()), damit das kleine Pixelmon verschwindet, solange es groß an der Scheibe klebt */
function pfxMonRoom(c) {
  const bg = S.settings.bg;
  if (LCD_MODE) { R(c, 0, 0, W, H, LCD_PAL[3]); if (bg !== 'bg_zimmer') { c.globalAlpha = 0.45; drawBG(c, bg, FRAME, false); c.globalAlpha = 1; } } // gleiche Abdunklung wie render()
  else drawBG(c, bg, FRAME, false);
  if (typeof drawDeco === 'function') drawDeco(c, FRAME, false);
}
/* Das echte Pixelmon, ganzzahlig vergrößert: Augenhöhe genau auf (cx, ey); unterhalb der Menüleiste beschnitten */
function pfxMonBig(c, p, g, z, cx, ey, o) {
  c.save(); c.beginPath(); c.rect(0, PFX_TOP, W, H - PFX_TOP); c.clip(); c.imageSmoothingEnabled = false;
  c.translate(cx, ey); c.scale(z, z);
  drawPetCached(c, p.line, p.stage, Object.assign({ mood: 'idle', shiny: p.shiny, blink: false, frame: FRAME, squash: 0, armsUp: false, step: false, look: p.look }, o), p.equip, 0, -g.eyeY);
  c.restore();
}
/* Gesicht des großen Pixelmons je Phase (gleiche Gesichtsteile wie pose/face der Pixel-FX) */
function pfxMonBigFace(t) {
  const P = PFX_MON;
  if (t < P.press) return { mood: 'surprised', mouth: 'o', mouthOpen: 1 };
  if (t < P.fists) return { gazeX: [-1, 0, 1, 0][pfxTick(t, 1.6) % 4], mouth: 'flat', cheek: 1, lid: pfxTick(t, 8) % 17 === 0 ? 1 : 0 };
  if (t < P.inhale) { const k = PFX_MON_KNOCKS.findIndex(h => t < h + 0.2); return { mood: 'angry', gazeX: k < 0 ? 0 : k % 2 ? 1 : -1, mouth: 'frown', lid: 0.4, nose: 'scrunch' }; }
  if (t < P.boo) return { mouth: 'flat', cheek: 2, cheekCol: 'hot', lid: 0.6 };
  if (t < P.booEnd) return { mouth: 'wide', mouthOpen: 3, lid: 0, nose: 'scrunch' };
  return { mouth: 'grin', cheek: 1, lid: 0.3 };
}

/* Glas: beschlagener Atemfleck vor dem Mund (gedithert, kein Alpha) und schräge Glanzstreifen */
function pfxMonFog(c, cx, cy, r) {
  if (r < 1) return; const ry = Math.max(1, r * 0.55);
  for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) {
    const d = (x * x) / (r * r) + (y * y) / (ry * ry); if (d > 1) continue;
    const X = cx + x, Y = cy + y;
    if (d > 0.7) { if ((X + Y) % 2 === 0) pfxMonPut(c, X, Y, 'c'); } else if (X % 2 === 0 && Y % 2 === 0) pfxMonPut(c, X, Y, d < 0.3 ? 'w' : 'c'); else if ((X + 3 * Y) % 7 === 0) pfxMonPut(c, X, Y, 'w');
  }
}
function pfxMonGlare(c) {
  for (let y = PFX_TOP; y < 46; y++) for (let x = 0; x < 40; x++) {
    const s = x + y; if ((s >= 26 && s <= 27) || s === 32) { if ((x + (s === 32 ? 1 : 0)) % 2 === 0) pfxMonPut(c, x, y, 'w'); }
  }
}
/* Speedlines beim Heranspringen: kurze Striche von den Rändern zur Mitte */
function pfxMonSpeed(c, t) {
  const P = PFX_MON, u = Math.min(...[P.z2, P.z3].map(h => Math.abs(t - h))); if (u > 0.1) return;
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2 + 0.2, x0 = 40 + Math.cos(a) * 44, y0 = 36 + Math.sin(a) * 34, x1 = 40 + Math.cos(a) * 30, y1 = 36 + Math.sin(a) * 22;
    pfxMonLine(c, x0, y0, x1, y1, i % 2 ? 'w' : 'c');
  }
}

/* Risse: Stern am Einschlag, beim BUH lange Spinnennetz-Strahlen mit Ringen */
function pfxMonCrack(M, seed, x, y, n, len, born, main) {
  const rnd = pfxRng(seed), rays = [];
  for (let i = 0; i < n; i++) {
    let ang = (i / n) * Math.PI * 2 + rnd() * 0.6, px = x, py = y; const pts = [[px, py]], L = len * (0.6 + rnd() * 0.6);
    for (let d = 0; d < L; d += 2) { ang += (rnd() - 0.5) * 0.5; px += Math.cos(ang) * 2; py += Math.sin(ang) * 2; pts.push([px, py]); if (px < -2 || px > 82 || py < PFX_TOP - 2 || py > 66) break; }
    M.cracks.push({ pts, born: born + i * 0.02, main }); rays.push(pts);
  }
  return rays;
}
function pfxMonWeb(M, born) { // nach dem BUH: von jedem Einschlag lange Strahlen + Ringe
  PFX_MON_SPOTS.forEach(([x, y], k) => {
    const rays = pfxMonCrack(M, 900 + k * 31, x, y, 4, 15 + k * 3, born + k * 0.05, true), rnd = pfxRng(70 + k);
    [6, 11].forEach(r => { for (let i = 0; i < rays.length; i++) { if (rnd() < 0.5) continue; const a = rays[i], b = rays[(i + 1) % rays.length], ia = Math.min(a.length - 1, Math.round(r / 2)), ib = Math.min(b.length - 1, Math.round(r / 2));
      M.cracks.push({ pts: [a[ia], [(a[ia][0] + b[ib][0]) / 2 + (rnd() - 0.5) * 2, (a[ia][1] + b[ib][1]) / 2 + (rnd() - 0.5) * 2], b[ib]], born: born + 0.15 + r * 0.01, main: false }); } });
  });
}
function pfxMonDrawCracks(c, t, M, healY) {
  for (const cr of M.cracks) {
    const grow = clamp((t - cr.born) / 0.16, 0, 1); if (grow <= 0) continue;
    const m = Math.max(1, Math.round((cr.pts.length - 1) * grow));
    for (let i = 0; i < m; i++) {
      const [x0, y0] = cr.pts[i], [x1, y1] = cr.pts[i + 1] || cr.pts[i];
      if (Math.max(y0, y1) < healY) continue;                                                    // schon von der neuen Scheibe ersetzt
      if (cr.main) pfxMonLine(c, Math.round(x0) + 1, Math.round(y0) + 1, Math.round(x1) + 1, Math.round(y1) + 1, '#4a5a78'); // Schatten der Bruchkante
      pfxMonLine(c, Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), cr.main ? 'w' : 'c');
    }
  }
}

/* Faust (Sprite ×3) mit Unterarm bis zum unteren Rand; hit = 0…1 (1 = gerade aufgeschlagen) */
function pfxMonFist(c, M, x, y, flip) {
  const pal = { k: PFX_PAL.k, F: M.col.F, L: M.col.L, D: M.col.D };
  const q = 3, aw = 9, ax = x + Math.round((7 * q - aw) / 2), ay = y + 5 * q, ah = H - ay; // Unterarm (schmaler als die Faust)
  if (ah > 0) { pfxMonRect(c, ax - 1, ay, aw + 2, ah, 'k'); pfxMonRect(c, ax, ay, aw, ah, M.col.F); pfxMonRect(c, ax + aw - 3, ay, 3, ah, M.col.D); }
  PFX_MON_FIST.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[flip ? row.length - 1 - i : i]; if (ch !== '.') pfxMonRect(c, x + i * q, y + j * q, q, q, pal[ch]); } });
}
function pfxMonFists(c, t, M) {
  const P = PFX_MON; if (t < P.fists || t >= P.fistsOff) return;
  [0, 1].forEach(side => {
    const rise = clamp((t - P.fists) / 0.3, 0, 1) * (1 - clamp((t - (P.fistsOff - 0.3)) / 0.3, 0, 1)); // kommen von unten herein, gehen wieder
    const mine = PFX_MON_KNOCKS.map((h, k) => [h, k]).filter(([, k]) => k % 2 === side);
    const next = mine.find(([h]) => t < h + 0.22) || mine[mine.length - 1], [hx, hy] = PFX_MON_SPOTS[next[1]], u = t - next[0];
    const lift = u < -0.25 ? 3 : u < 0 ? Math.round(6 * (u + 0.25) / 0.25) + 3 : u < 0.08 ? -1 : 2;   // ausholen (hoch) → zuschlagen (Glas)
    const fx = hx - 10, fy = Math.round(H + (hy - 9 - lift - H) * rise);
    pfxMonFist(c, M, fx, fy, side === 1);
    if (u >= 0 && u < 0.08) { pfxSpr(c, PFX_SPRITES.sparkleL, hx - 2, hy - 8); }               // Aufblitzen am Glas
    if (u >= 0 && u < 0.4 && pfxTick(t, 8) % 3 !== 2) pfxText(c, 'KLOPF!', clamp(hx - 11, 1, 56), Math.max(PFX_TOP + 2, hy - 19), 'k', 'w');
  });
}
/* „BUH!“ in doppelter Größe (eigene 3×5-Schrift, jedes Pixel 2×2) mit weißem Rand */
function pfxMonBigText(c, s, y) {
  const gl = [...s].map(ch => PFX_GLYPH[ch] || PFX_GLYPH[' ']), w = gl.reduce((n, g) => n + g[0].length * 2 + 2, 0) - 2, x0 = Math.round((W - w) / 2);
  const draw = (ox, oy, col) => { let cx = x0 + ox; for (const g of gl) { for (let j = 0; j < 5; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i] === '#') pfxMonRect(c, cx + i * 2, y + j * 2 + oy, 2, 2, col); cx += g[0].length * 2 + 2; } };
  [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]].forEach(([a, b]) => draw(a, b, 'w'));
  draw(1, 1, 'k'); draw(0, 0, 'r');
}
/* Gehäuse wackeln lassen (nur bei Änderung schreiben; cleanup setzt zurück) */
function pfxMonShake(M, t) {
  let v = '';
  const red = typeof pfxReduced === 'function' && pfxReduced(); const shake = red && (red.all || red.screenShake);
  if (!shake) {
    const k = PFX_MON_KNOCKS.find(h => t >= h && t < h + 0.09);
    if (k != null) v = (PFX_MON_KNOCKS.indexOf(k) % 2 ? 2 : -2) + 'px 1px';
    else if (t >= PFX_MON.boo && t < PFX_MON.boo + 0.7) v = [['2px', '-1px'], ['-2px', '1px'], ['1px', '2px'], ['-1px', '-2px']][pfxTick(t, 20) % 4].join(' ');
  }
  if (v === M.shake) return; M.shake = v;
  const dv = document.querySelector('#view .device'); if (dv) dv.style.translate = v;
}

PFX_DEFS['monster'] = {
  dur: PFX_MON.dur, line: 'Hehe … reingelegt! 😜', endAnim: 'laugh',
  pose(t, k) {
    const P = PFX_MON;
    if (t < 0.9) return { turn: t < 0.25 ? 0 : t < 0.5 ? -1 : t < 0.7 ? 1 : 0 };                                                 // schaut sich um
    if (t < P.z2) return t < 1.05 ? { squash: 1, armL: 0.5, armR: 0.5 } : { dy: -Math.round(Math.min(k.room, 5) * (t - 1.05) / 0.2), armL: 1, armR: 1 }; // duckt sich, springt
    if (t < P.back2) return {};                                                                                                  // klebt (groß) an der Scheibe – klein unsichtbar
    if (t < P.heal) return { squash: t < 8.22 ? 1 : 0, armL: 0.6, armR: 0.6 };                                                   // landet wieder im Zimmer
    if (t < P.laugh) return { nod: -1, turn: t < 8.85 ? -1 : 1 };                                                                // schaut der neuen Scheibe zu
    const h = pfxHops(t, P.laugh, 3, 0.36, 4);
    return { dy: -Math.round(h.air), squash: h.local > 0.85 ? 1 : 0, armL: 1, armR: 1, mood: 'happy' };                          // lacht und hüpft
  },
  face(t) {
    const P = PFX_MON;
    if (t < 0.3) return {};
    if (t < 0.9) return { gazeX: t < 0.5 ? -1 : t < 0.7 ? 1 : 0, mouth: 'flat' };
    if (t < P.z2) return { mouth: 'grin', cheek: 1, lid: 0.3 };
    if (t < P.back2) return {};
    if (t < P.heal) return { mouth: 'o', mouthOpen: 2 };
    if (t < P.laugh) return { gazeY: -1, mouth: 'o', mouthOpen: 1 };
    return { mouth: 'wide', mouthOpen: 2, lid: 1, cheek: 1 };
  },
  back(c, t, a) {
    if (!pfxMonState(a)) return;
    if (pfxMonZoom(t, _pfx.mon.zmax) === 1) pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const M = pfxMonState(a); if (!M) return; const P = PFX_MON;
    while (M.said < PFX_MON_SAY.length && t >= PFX_MON_SAY[M.said][0]) { petSay([PFX_MON_SAY[M.said][1], null], true); M.said++; }
    while (M.knock < PFX_MON_KNOCKS.length && t >= PFX_MON_KNOCKS[M.knock]) {                                                    // Klopfer: kleiner Rissstern am Einschlag
      const [x, y] = PFX_MON_SPOTS[M.knock]; pfxMonCrack(M, 300 + M.knock * 17, x, y, 5, 6 + M.knock * 2, PFX_MON_KNOCKS[M.knock], true);
      if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate(25); } catch (e) { logErr('monster:vib', e); } }
      M.knock++;
    }
    if (!M.booDone && t >= P.boo) { M.booDone = true; pfxMonWeb(M, P.boo + 0.05); if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate([40, 30, 120]); } catch (e) { logErr('monster:vib', e); } } }
    pfxMonShake(M, t);

    const L = pfxMonPlace(t, M);
    if (L.z > 1) { pfxMonRoom(c); pfxMonBig(c, a.p, a.g, L.z, L.cx, L.ey, pfxMonBigFace(t)); }
    if (L.z === M.zmax && t >= P.press) {                                                                                         // an der Scheibe: Atemfleck + Glanz
      const mOff = (a.g.s >= 4 || a.p.stage >= 4 ? 5 : 3) * L.z, my = L.ey + mOff + L.z;
      const r = t < P.inhale ? 5 + 3 * (0.5 + 0.5 * Math.sin(t * (t < P.fists ? 4 : 7))) : t < P.boo ? 3 : 13 - 9 * clamp((t - P.boo) / 1.1, 0, 1);
      pfxMonFog(c, L.cx, Math.min(H - 3, my), Math.round(r));
      pfxMonGlare(c);
    }
    pfxMonSpeed(c, t);
    pfxMonFists(c, t, M);
    const healY = t < P.heal ? -1 : PFX_TOP + Math.round((H - PFX_TOP + 2) * clamp((t - P.heal) / (P.healEnd - P.heal), 0, 1));
    pfxMonDrawCracks(c, t, M, healY);
    if (t >= P.heal && t < P.healEnd + 0.1) {                                                                                     // neue Scheibe: Glanzkante wischt nach unten
      for (let x = 0; x < W; x++) { pfxMonPut(c, x, healY, 'w'); if ((x + healY) % 2 === 0) pfxMonPut(c, x, healY - 1, 'c'); }
      for (let x = 4; x < W; x += 11) for (let i = 0; i < 4; i++) pfxMonPut(c, x + i, healY - 3 - i, 'c');                      // schräge Spiegelung
      if (pfxTick(t, 8) % 2) pfxSpr(c, PFX_SPRITES.sparkleS, (pfxTick(t, 4) * 23) % 74 + 2, Math.max(PFX_TOP, healY - 6));
    }
    if (t >= P.boo && t < P.booEnd && pfxTick(t, 6) % 4 !== 3) pfxMonBigText(c, 'BUH!', PFX_TOP + 2);
    const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
    if (!part && t >= P.boo && t < P.boo + 0.14) {                                                                       // Lichtblitz (ohne Alpha: voll, dann gedithert)
      if (t < P.boo + 0.06) pfxMonRect(c, 0, PFX_TOP, W, H - PFX_TOP, 'w'); else pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, 'w', 2);
    }
  },
  cleanup(st) {
    if (st.mon && st.mon.shake) { const dv = document.querySelector('#view .device'); if (dv) dv.style.translate = ''; }
  }
};
