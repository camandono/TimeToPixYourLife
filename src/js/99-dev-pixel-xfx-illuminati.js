/* ==========================================================================
   DEV Pixel-FX · 👁️ DIE WAHRHEIT IST DA DRAUSSEN?!  (v3.170, Idee des Nutzers) – augenzwinkernde Verschwörungs-Parodie
   Alles wird NATIV im 80×64-LCD-Raster gezeichnet (pfxLayer-Hooks back/front + top für die Menüleiste): kein Overlay-Canvas,
   Scrollen/Resize/LCD-Farbmodus stimmen automatisch, Esc/■ beendet sauber. Zeichenfläche: ab PFX_TOP (= 9) bis Zeile 63.
   Nur erfundene Fantasie-Mächte und Anzugträger-Figuren – keine echten Personen, Flaggen oder Gruppen.

   Ablauf (20,6 s) in fünf Akten – das Pixelmon bleibt sichtbar und spielt mit:
     Akt 1   0,0–3,0    Display flackert, eine weiße Backsteinmauer wächst von unten ins Bild, ein einzelner Pixel blinkt („ECHT?!“)
     Akt 2   3,0–6,0    Drittes Auge öffnet sich auf der Stirn (strahlt), dahinter schwebt eine Pyramide mit Auge, violetter Schein
     Akt 3   6,0–11,6   Matrix-Pixelregen, Gitter, Menüleiste leuchtet grün, das Pixelmon zeigt darauf – dann das Fenster
                        „SYSTEM · Sie leben in einer Simulation · [OK] [ABBRECHEN]“ (ab 7,6 s)
                        ► BENUTZERINTERAKTION: OK oder ABBRECHEN antippen (Tipp-Hook def.tap). Wer nichts tippt, bei dem drückt das
                          Pixelmon mit einem Mauszeiger zögerlich selbst auf ABBRECHEN (ab 10,2 s). Egal wie – es geht gleich weiter.
     Akt 4   11,7–16,4  Riesenhände ziehen an Fäden: Anzug-Männchen, Ritter (Templer), Schurz-Männchen, Weltmacht-Wappen als Marionetten;
                        das Pixelmon hängt auch dran – ein Faden endet an DEINEM Daumen
     Akt 5   16,4–20,6  Das Pixelmon kappt alle Fäden, die Figuren fallen als Pixelhaufen, die Mauer bröckelt in Streifen nach unten,
                        Siegerpose mit Zettel „ZUFALL“ – ganz am Schluss blinkt „ODER?“
   Alles ohne Alpha, nur App-Farben (PFX_PAL). Katalog: 98-dev-pixel-content.js (runner 'pfx', handler 'illuminati'),
   Töne: 99-pixel-life.js. Nichts am Spielstand wird verändert.
   ========================================================================== */
const PFX_ILL = { dur: 20.6, wall: [0.5, 1.9], blink: 1.9, eyeOpen: 3.0, eyeShut: 6.0, pyr: 3.9, rain: [6.15, 11.4], grid: [6.6, 7.8], dlg: 7.6, dlgMax: 11.4, auto: 10.2, hands: 11.7, hang: 14.2, thumb: 15.2, cut: 16.4, headCut: 17.1, thumbCut: 17.3, crumble: 17.9, win: 19.0, oder: 20.0 };
const PFX_ILL_SAY = [[0.3, 'Hm? Was flackert da …?'], [2.0, 'Eine Mauer? Hier?! Echt?!'], [3.3, 'Mein … drittes Auge?!'], [4.8, 'Ich sehe … ALLES.'], [6.3, 'Das Gitter … das ist nicht echt?!'], [7.9, 'Sie leben in einer Simulation.'], [11.9, 'Wer zieht da die Fäden?!'], [14.4, 'Moment … ICH hänge auch dran!'], [15.7, 'Ist das … DEIN Daumen?!'], [16.5, 'Schnipp, schnipp!'], [18.6, 'Pah! Alles Zufall.'], [19.9, '… oder?']];
const PFX_ILL_WIN = { x: 4, y: 12, w: 72, h: 36 };
const PFX_ILL_BTN = { ok: { x: 11, y: 37, w: 13, h: 9 }, no: { x: 28, y: 37, w: 41, h: 9 } };
const PFX_ILL_EYE = [null, ['.......', '.kkkkk.', '.......'], ['..kkk..', '.kwwwk.', '..kkk..'], ['..kkk..', '.kwwwk.', 'kwwuwwk', '.kwwwk.', '..kkk..']]; // Stirnauge: Schlitz → halb → offen (7 breit)
const PFX_ILL_HAND = ['..kkkkkkkkkk..', '.kPPPPPPPPPPk.', 'kPPPPPPPPPPPPk', 'kPpPPpPPpPPpPk', 'kPpPPpPPpPPpPk', '.kkkkkkkkkkkk.'];
const PFX_ILL_THUMB = ['....kkkk....', '...kPPPPk...', '..kPPwwPPk..', '..kPPwwPPk..', '.kPPPPPPPPk.', 'kPPPPPPPPPPk', 'kPPPPPPPPPPk', 'kPPPPPPPPPPk'];
const PFX_ILL_SUIT = ['..PPP..', '..PPP..', '.kkwkk.', 'kkkrkkk', 'kkkrkkk', 'kkkkkkk', '.kk.kk.', '.kk.kk.', '.nn.nn.'];
const PFX_ILL_PUPS = [ // x-Mitte, Sprite – Anzugträger, Ritter mit Kreuz, Schurz-Männchen, Welt-Kugel, Wappen, grauer Anzug mit Krawatte
  { cx: 8, hand: 0, rows: PFX_ILL_SUIT },
  { cx: 20, hand: 0, rows: ['..SSS..', '.SSkSS.', '..SSS..', '.wwrww.', 'wwwrwww', 'wrrrrrw', 'wwwrwww', '.ww.ww.', '.SS.SS.'] },
  { cx: 32, hand: 0, rows: ['..PPP..', '..PPP..', '.kkkkk.', 'kwwwwwk', 'kwyywyk', 'kwwywwk', 'kwwwwwk', '.kk.kk.', '.nn.nn.'] },
  { cx: 48, hand: 1, rows: ['..bbb..', '.bgbbb.', 'bbgggbb', 'bbbgbbb', 'bbbbbgb', '.bbbgb.', '..bbb..'] },
  { cx: 60, hand: 1, rows: ['.uuuuu.', 'uuuyuuu', 'uuyyyuu', 'uuuyuuu', '.uuuuu.', '..uuu..', '...u...'] },
  { cx: 72, hand: 1, rows: PFX_ILL_SUIT.map(r => r.replace(/k/g, 'S').replace(/r/g, 'y')) }
];
const PFX_ILL_HANDX = [20, 60]; // Mitte der beiden Riesenhände
const PFX_ILL_COLS = (() => { const r = pfxRng(1337); return Array.from({ length: 19 }, (_, i) => ({ x: 2 + i * 4, v: 14 + r() * 22, o: r() * 80, len: 5 + Math.floor(r() * 5) })); })();
const PFX_ILL_HEAPS = (() => { const r = pfxRng(2027); return PFX_ILL_PUPS.map(p => { const cols = [...new Set(p.rows.join('').replace(/[.]/g, ''))]; return Array.from({ length: 9 }, (_, i) => { const h = 4 - Math.floor(Math.abs(i - 4) * 0.8); return Array.from({ length: h }, () => cols[Math.floor(r() * cols.length)]); }); }); })();
const PFX_ILL_ARROW = ['k....', 'kk...', 'kwk..', 'kwwk.', 'kwwwk', 'kkwk.', '..kk.'];

const pfxIllEase = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const pfxIllP = (c, x, y, col) => { if (x >= 0 && x < W && y >= PFX_TOP && y < H) pfxPx(c, x, y, col); }; // nie in die Menüleiste, nie aus dem Display
function pfxIllR(c, x, y, w, h, col) { const x0 = Math.max(0, x), y0 = Math.max(PFX_TOP, y), x1 = Math.min(W, x + w), y1 = Math.min(H, y + h); if (x1 > x0 && y1 > y0) pfxRect(c, x0, y0, x1 - x0, y1 - y0, col); }
function pfxIllSpr(c, rows, x, y, flip = false) { rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const ch = row[flip ? row.length - 1 - i : i]; if (ch !== '.' && PFX_PAL[ch]) pfxIllP(c, x + i, y + j, ch); } }); }
function pfxIllLine(c, x0, y0, x1, y1, col) { // Bresenham, jeder Punkt wird beschnitten
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx - dy;
  for (let n = 0; n < 220; n++) { pfxIllP(c, x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 > -dy) { err -= dy; x0 += sx; } if (e2 < dx) { err += dx; y0 += sy; } }
}
function pfxIllNew() { return { said: 0, choice: null, tc: 0, auto: false, saidC: false, vib: false }; }
function pfxIllGet(st) { return st ? (st.ill || (st.ill = pfxIllNew())) : null; }
const pfxIllState = () => pfxIllGet(_pfx);
const pfxIllCloseAt = A => (A && A.choice ? Math.min(A.tc + 1.4, PFX_ILL.dlgMax) : PFX_ILL.dlgMax); // Fenster schließt spätestens bei dlgMax – beide Wege laufen danach gleich weiter

/* ---------- Akt 1: Mauer ---------- */
function pfxIllBricks(c, x0, w, yTop, shift) { // weiße Backsteine: Fuge unten je Reihe (8 Zeilen), senkrechte Fugen versetzt
  if (yTop >= H || w <= 0) return;
  pfxIllR(c, x0, yTop, w, H - yTop, 'w');
  for (let b = -1; b < 8; b++) {
    const by = PFX_TOP + shift + b * 8, off = (((b % 2) + 2) % 2) * 8;
    if (by + 7 >= yTop) pfxIllR(c, x0, by + 7, w, 1, 'c');
    for (let jx = off; jx < W; jx += 16) if (jx >= x0 && jx < x0 + w) pfxIllR(c, jx, Math.max(by, yTop), 1, Math.min(by + 7, H) - Math.max(by, yTop), 'c');
  }
  pfxIllR(c, x0, yTop, w, 1, 'S'); // Oberkante
}
function pfxIllWall(c, t) {
  const P = PFX_ILL; if (t < P.wall[0]) return;
  if (t < P.crumble) { const yTop = Math.round(H - pfxIllEase((t - P.wall[0]) / (P.wall[1] - P.wall[0])) * (H - PFX_TOP)); pfxIllBricks(c, 0, W, yTop, 0); return; }
  for (let i = 0; i < 8; i++) { const u = t - (P.crumble + i * 0.09), drop = u <= 0 ? 0 : Math.round(u * u * 90); pfxIllBricks(c, i * 10, 10, PFX_TOP + drop, drop); } // 8 Streifen rutschen nacheinander nach unten
}

/* ---------- Akt 2: drittes Auge, Pyramide ---------- */
function pfxIllEyePos(a) { const hi = a.eye - 4; return { x: a.ox, y: Math.max(PFX_TOP + 3, hi >= a.top + 2 ? hi : a.top - 4) }; } // Stirn über den Augen, bei kleinen Pixelmons knapp über dem Kopf
function pfxIllThirdEye(c, t, a) {
  const P = PFX_ILL; if (t < P.eyeOpen || t >= P.eyeShut + 0.3) return;
  const e = pfxIllEyePos(a); let st = t < P.eyeOpen + 0.3 ? 1 : t < P.eyeOpen + 0.6 ? 2 : 3; if (t >= P.eyeShut) st = t < P.eyeShut + 0.15 ? 2 : 1;
  pfxIllSpr(c, PFX_ILL_EYE[st], e.x - 3, e.y - Math.floor(PFX_ILL_EYE[st].length / 2));
  if (st === 3 && pfxTick(t, 6) % 2) [[-5, 0], [5, 0], [0, -4], [0, 4], [-4, -3], [4, -3], [4, 3], [-4, 3]].forEach(([dx, dy]) => pfxIllP(c, e.x + dx, e.y + dy, 'y'));
  if (t >= 4.0 && t < P.eyeShut) { // Strahlen in alle Richtungen
    const len = 4 + Math.round(pfxIllEase((t - 4.0) / 0.6) * 14);
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  const tw = part ? 0 : t * 0.4;
    for (let j = 0; j < 8; j++) { const ang = j * Math.PI / 4 + tw; for (let r = 5; r <= len; r++) { if ((r + pfxTick(t, 10)) % 3 === 0) continue; pfxIllP(c, Math.round(e.x + Math.cos(ang) * r), Math.round(e.y + Math.sin(ang) * r * 0.8), r % 2 ? 'y' : 'Y'); } }
  }
}
function pfxIllPyramid(c, t) {
  const P = PFX_ILL; if (t < P.pyr || t >= P.eyeShut + 0.3) return; if (t >= P.eyeShut && pfxTick(t, 14) % 2) return;
  const h = 21, cx = 40, u = pfxIllEase((t - P.pyr) / 0.7);
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  const top = PFX_TOP + 3 - Math.round((1 - u) * (h + 6)) + (part ? 0 : pfxTick(t, 3) % 2);
  for (let j = 0; j < h; j++) { const hw = Math.round(j * 13 / (h - 1)), y = top + j; pfxIllR(c, cx - hw, y, 2 * hw + 1, 1, 'k'); pfxIllP(c, cx - hw, y, 'y'); pfxIllP(c, cx + hw, y, 'y'); }
  pfxIllR(c, cx - 13, top + h - 1, 27, 1, 'y');
  const ey = top + 13; pfxIllSpr(c, PFX_ILL_EYE[3], cx - 3, ey - 2);
  if (u >= 1) for (let j = 0; j < 8; j++) { const ang = j * Math.PI / 4; for (let r = 10; r <= 13; r++) if ((r + pfxTick(t, 8)) % 2) pfxIllP(c, Math.round(cx + Math.cos(ang) * r), Math.round(ey + Math.sin(ang) * r * 0.8), 'y'); }
}

/* ---------- Akt 3: Matrix, Gitter, Fenster ---------- */
const pfxIllDarkLevel = t => (t < 6.0 ? 0 : t < 6.15 ? 1 : t < 6.3 ? 2 : t < 11.2 ? 3 : t < 11.4 ? 2 : t < 11.55 ? 1 : 0);
function pfxIllMatrix(c, t) {
  const P = PFX_ILL; if (t < P.rain[0] || t >= P.rain[1]) return; const span = H - PFX_TOP + 14;
  PFX_ILL_COLS.forEach((col, i) => { const head = Math.round(PFX_TOP + ((t * col.v + col.o) % span) - 6); for (let k = 0; k < col.len; k++) { const y = head - k; if (y < PFX_TOP || y >= H || (k + i + pfxTick(t, 8)) % 4 === 3) continue; pfxIllR(c, col.x, y, 2, 1, k === 0 ? 'w' : k < 3 ? 'G' : 'g'); } });
}
function pfxIllGrid(c, t) {
  const P = PFX_ILL; if (t < P.grid[0] || t >= P.grid[1] + 0.4 || pfxTick(t, 10) % 4 === 3) return;
  for (let x = 0; x < W; x += 10) for (let y = PFX_TOP + (x % 20 ? 1 : 0); y < H; y += 2) pfxIllP(c, x, y, 'g');
  for (let y = PFX_TOP + 4; y < H; y += 9) for (let x = 0; x < W; x += 2) pfxIllP(c, x + (y % 2), y, 'g');
  pfxIllR(c, 0, PFX_TOP, W, 1, 'G'); pfxIllR(c, 0, H - 1, W, 1, 'G'); pfxIllR(c, 0, PFX_TOP, 1, H - PFX_TOP, 'G'); pfxIllR(c, W - 1, PFX_TOP, 1, H - PFX_TOP, 'G'); // „der Rahmen“
}
function pfxIllBtn(c, b, label, fill, pressed) {
  pfxRect(c, b.x, b.y, b.w, b.h, 'k'); pfxRect(c, b.x + 1, b.y + 1, b.w - 2, b.h - 2, fill);
  pfxRect(c, b.x + 1, b.y + 1, b.w - 2, 1, pressed ? 'S' : 'w'); pfxRect(c, b.x + 1, b.y + 1, 1, b.h - 2, pressed ? 'S' : 'w');
  pfxRect(c, b.x + 1, b.y + b.h - 2, b.w - 2, 1, pressed ? 'w' : 'S'); pfxRect(c, b.x + b.w - 2, b.y + 1, 1, b.h - 2, pressed ? 'w' : 'S');
  pfxText(c, label, b.x + 3, b.y + 2, 'k', null);
}
function pfxIllDialog(c, t, A) {
  const P = PFX_ILL, Wn = PFX_ILL_WIN, close = pfxIllCloseAt(A); if (t < P.dlg || t >= close + 0.2) return;
  const shake = A.choice === 'cancel' && t - A.tc < 0.6 ? (() => { const red = typeof pfxReduced === 'function' && pfxReduced(); const shakeRed = red && (red.all || red.screenShake); return shakeRed ? 0 : [0, 2, -2, 1, -1, 0][pfxTick(t - A.tc, 16) % 6]; })() : 0, x = Wn.x + shake, y = Wn.y;
  if (t >= close) { pfxDither(c, x, y, Wn.w, Wn.h, 'k', 2, pfxTick(t, 20)); return; } // Fenster verpufft in Pixeln
  const u = pfxIllEase((t - P.dlg) / 0.25);
  if (u < 1) { const hh = Math.max(6, Math.round(Wn.h * u)), yy = y + Math.round((Wn.h - hh) / 2); pfxRect(c, x, yy, Wn.w, hh, 'k'); pfxRect(c, x + 1, yy + 1, Wn.w - 2, hh - 2, 's'); return; } // poppt auf
  pfxRect(c, x, y, Wn.w, Wn.h, 'k'); pfxRect(c, x + 1, y + 1, Wn.w - 2, Wn.h - 2, 's');
  pfxRect(c, x + 1, y + 1, Wn.w - 2, 1, 'w'); pfxRect(c, x + 1, y + 1, 1, Wn.h - 2, 'w'); pfxRect(c, x + 1, y + Wn.h - 2, Wn.w - 2, 1, 'S'); pfxRect(c, x + Wn.w - 2, y + 1, 1, Wn.h - 2, 'S');
  pfxRect(c, x + 3, y + 3, Wn.w - 6, 7, 'b'); pfxText(c, 'SYSTEM', x + 5, y + 4, 'w', null);
  pfxRect(c, x + Wn.w - 12, y + 4, 5, 5, 's'); for (let i = 0; i < 5; i++) { pfxPx(c, x + Wn.w - 12 + i, y + 4 + i, 'k'); pfxPx(c, x + Wn.w - 8 - i, y + 4 + i, 'k'); } // Schließen-Kästchen mit X
  if (!A.choice) { pfxText(c, 'SIE LEBEN IN', x + 5, y + 12, 'k', null); pfxText(c, 'EINER SIMULATION', x + 5, y + 18, 'k', null); }
  else if (A.choice === 'ok') pfxText(c, 'ALLES KLAR', x + 5, y + 15, 'g', null);
  else pfxText(c, 'GEHT NICHT', x + 5, y + 15, 'r', null);
  const blink = A.choice && t - A.tc < 0.7 && pfxTick(t, 10) % 2 === 0;
  pfxIllBtn(c, PFX_ILL_BTN.ok, 'OK', A.choice === 'ok' ? (blink ? 'w' : 'G') : 's', A.choice === 'ok');
  pfxIllBtn(c, PFX_ILL_BTN.no, 'ABBRECHEN', A.choice === 'cancel' ? (blink ? 'w' : 'P') : 's', A.choice === 'cancel');
  if (!A.choice && t >= P.dlg + 0.9) { // das Pixelmon steuert den Mauszeiger – wandert zwischen den Knöpfen und landet zuletzt bei ABBRECHEN
    const k = (t - (P.dlg + 0.9)) / (P.auto - (P.dlg + 0.9)), w = 0.5 + 0.5 * Math.sin(k * 9), s = k < 0.7 ? w : w + (1 - w) * pfxIllEase((k - 0.7) / 0.3);
    pfxIllSpr(c, PFX_ILL_ARROW, Math.round(17 + s * 31) + shake, PFX_ILL_BTN.ok.y + 4 + Math.round(Math.sin(k * 14) * 1.5));
  }
}
/* Tippen auf das LCD (Hook aus 34-lcd.js → pfxTap): nur ein Tipp auf OK/ABBRECHEN zählt; Tipps ins Fenster daneben werden geschluckt */
function pfxIllTap(pt, t, st) {
  const P = PFX_ILL, A = pfxIllGet(st), Wn = PFX_ILL_WIN; if (!A || t < P.dlg || t >= pfxIllCloseAt(A)) return false;
  if (!(pt.x >= Wn.x && pt.x < Wn.x + Wn.w && pt.y >= Wn.y && pt.y < Wn.y + Wn.h)) return false;
  if (A.choice || t < P.dlg + 0.3) return true;
  const hit = b => pt.x >= b.x - 2 && pt.x < b.x + b.w + 2 && pt.y >= b.y - 3 && pt.y < b.y + b.h + 3;
  const kind = hit(PFX_ILL_BTN.no) && !hit(PFX_ILL_BTN.ok) ? 'cancel' : hit(PFX_ILL_BTN.ok) ? 'ok' : null;
  if (kind) { A.choice = kind; A.tc = t; A.auto = false; if (typeof sfx === 'function') sfx(kind === 'ok' ? 'ok' : 'no'); }
  return true;
}

/* ---------- Akt 4 + 5: Marionetten ---------- */
const pfxIllHandY = t => PFX_TOP - 7 + Math.round(7 * pfxIllEase((t - PFX_ILL.hands) / 0.6)) - Math.round(7 * pfxIllEase((t - 17.2) / 0.6)); // fährt von oben herein, nach den Schnitten wieder hinaus
const pfxIllCutT = i => PFX_ILL.cut + i * 0.13;
function pfxIllPupTop(i, t) { // Oberkante des Männchens, solange es hängt (kommt von oben herunter, wippt)
  const p = PFX_ILL_PUPS[i], u = pfxIllEase((t - (PFX_ILL.hands + 0.5 + i * 0.12)) / 0.5);
  return 27 + Math.round(Math.sin(t * 5 + i) * 1) - Math.round((1 - u) * 34) + (p.rows.length < 9 ? 1 : 0);
}
function pfxIllPuppets(c, t, a) {
  const P = PFX_ILL; if (t < P.hands) return;
  const hy = pfxIllHandY(t);
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  const bob = t > P.hands + 0.6 && t < 17.2 && !part ? Math.round(Math.sin(t * 4) * 1.5) : 0;
  PFX_ILL_HANDX.forEach(hx => { pfxIllSpr(c, PFX_ILL_HAND, hx - 7, hy + bob); pfxIllR(c, hx - 9, hy + bob + 6, 19, 1, 'S'); }); // Riesenhand + Steuerkreuz
  PFX_ILL_PUPS.forEach((p, i) => {
    const hx = PFX_ILL_HANDX[p.hand], bx = hx + ((i % 3) - 1) * 8, by = hy + bob + 6, ct = pfxIllCutT(i), top = pfxIllPupTop(i, t), sway = part ? 0 : Math.round(Math.sin(t * 3 + i * 1.3) * 1.2), x = p.cx - 3 + sway, hgt = p.rows.length;
    if (t < ct) { pfxIllLine(c, bx, by, p.cx + sway, top + 1, 'k'); pfxIllSpr(c, p.rows, x, top); return; }
    const u = t - ct, g = 100 * u * u, land = GROUND + 1 - hgt, y = Math.min(top + g, land);
    if (top + g < land) { pfxIllLine(c, bx, by, bx, by + 3, 'k'); pfxIllSpr(c, p.rows, x, Math.round(y)); if (u < 0.2) pfxIllSpr(c, PFX_SPRITES.sparkleS, bx - 1, by + 1); return; } // Schnitt-Funke, dann Fall
    PFX_ILL_HEAPS[i].forEach((col, k) => col.forEach((ch, j) => pfxIllP(c, p.cx - 4 + k, GROUND - j, ch))); // Pixelhaufen am Boden
    if (t < ct + 1.2) pfxIllLine(c, bx, by, bx, by + 3, 'k');
  });
  if (t >= P.hang && t < P.headCut) pfxIllLine(c, a.ox, a.top - 1, a.ox + (part ? 0 : [0, 1, 0, -1][pfxTick(t, 5) % 4]), PFX_TOP, 'k'); // Faden vom Kopf nach oben
}
function pfxIllThumb(c, t, a) { // dein Daumen von unten, ein Faden führt zum Pixelmon
  const P = PFX_ILL; if (t < P.thumb || t >= 18.1) return;
  const rise = Math.round(pfxIllEase((t - P.thumb) / 0.5) * 8) - Math.round(pfxIllEase((t - 17.6) / 0.5) * 8), wig = part ? 0 : [0, 1, 0, -1][pfxTick(t, 4) % 4], tx = 64 + wig, ty = H - rise;
  if (rise <= 0) return;
  if (t < P.thumbCut) pfxIllLine(c, a.ox + a.g.brx - 1, a.hand, tx + 6, ty, 'k');
  else pfxIllLine(c, tx + 6, ty, tx + 6, ty - 3, 'k');
  pfxIllSpr(c, PFX_ILL_THUMB, tx, ty);
}
function pfxIllPaper(c, t, a) { // Zettel „ZUFALL“ über dem Kopf
  if (t < PFX_ILL.win || t >= PFX_ILL.oder) return;
  const x = clamp(a.ox - 13, 1, W - 29), y = Math.max(PFX_TOP + 1, a.top - 14);
  pfxRect(c, x, y, 27, 11, 'k'); pfxRect(c, x + 1, y + 1, 25, 9, 'w'); pfxText(c, 'ZUFALL', x + 2, y + 3, 'k', null);
}

PFX_DEFS['illuminati'] = {
  dur: PFX_ILL.dur, line: 'Alles nur Zufall … oder? 👁️', endAnim: 'look',
  tap: pfxIllTap,                                    // Tipp aufs LCD (OK / ABBRECHEN), siehe pfxTap in 99-dev-pixel-fx.js
  pose(t, k) {
    const P = PFX_ILL, A = pfxIllState(), tr = pfxTick(t, 8) % 2;
    if (t < 0.5) return {};
    if (t < 3.0) return { mood: 'surprised', turn: [0, -1, 0, 1][pfxTick(t, 1.8) % 4] };
    if (t < 6.0) return { mood: 'surprised', armsUp: t >= 3.6 };
    if (t < P.dlg) return { mood: 'surprised', armR: 1 };
    if (t < pfxIllCloseAt(A) + 0.1) return A && A.choice === 'ok' ? { mood: 'happy', nod: 1 } : A && A.choice ? { mood: 'sad', squash: pfxTick(t, 6) % 3 === 0 ? 1 : 0 } : { mood: 'surprised', turn: [0, 1, 0, -1][pfxTick(t, 1.6) % 4] };
    if (t < P.hang) return { mood: 'surprised', armsUp: true, turn: [0, -1, 0, 1][pfxTick(t, 2) % 4] };
    if (t < P.cut) return { mood: 'sad', armsUp: true, dy: pfxTick(t, 6) % 3 === 0 ? -3 : -2, dx: [0, 1, 0, -1][pfxTick(t, 4) % 4] };    // zappelt am Faden
    if (t < P.win - 1.6) return { mood: 'surprised', armR: 1, squash: pfxTick(t, 10) % 3 === 0 ? 1 : 0, dx: tr ? 1 : -1 };                  // schnipp, schnipp
    if (t < P.win) return { mood: 'happy', armsUp: true, dy: -Math.round(pfxArc(t, 17.6, 0.5, 3)) };
    if (t < P.oder) return { mood: 'happy', armsUp: true, nod: 1 };
    return { mood: 'tired', turn: [0, -1, 0, 1][pfxTick(t, 1.6) % 4] };
  },
  face(t) {
    if (t < 1.9) return {};
    if (t < 3.0) return { gazeX: 1, mouth: 'o', mouthOpen: 1 };
    if (t < 6.0) return { lid: 0, mouth: 'wide', mouthOpen: 2, gazeY: -1 };
    if (t < PFX_ILL.dlg) return { gazeY: -1, mouth: 'o', mouthOpen: 1 };
    if (t < PFX_ILL.cut) return { mouth: 'o', mouthOpen: 2 };
    if (t < PFX_ILL.oder) return { mouth: 'wide', mouthOpen: 1 };
    return { lid: pfxTick(t, 10) % 9 === 0 ? 1 : 0, mouth: 'flat', gazeX: [0, -1, 0, 1][pfxTick(t, 3) % 4] };
  },
  back(c, t, a) {
    const A = pfxIllState(), P = PFX_ILL; if (!A) return;
    if (t < P.wall[0] && pfxTick(t, 12) % 3 === 1) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, 'k', 1, pfxTick(t, 12)); // Akt 1: Bild flackert
    pfxIllWall(c, t);
    if (t >= P.blink && t < P.eyeOpen && pfxTick(t, 2) % 2 === 0) pfxIllR(c, 60, 28, 2, 2, 'r');               // der einzelne Pixel
    if (t >= 3.2 && t < P.eyeShut) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, 'u', t < 4.6 ? 1 : 2, pfxTick(t, 6) % 2); // Akt 2: violetter Schein
    pfxIllPyramid(c, t);
    const lv = pfxIllDarkLevel(t); if (lv) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, 'k', lv, pfxTick(t, 6) % 2);       // Akt 3: dunkel + Matrix
    pfxIllMatrix(c, t); pfxIllGrid(c, t);
    pfxIllPuppets(c, t, a);
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const A = pfxIllState(), P = PFX_ILL; if (!A) return;
    while (A.said < PFX_ILL_SAY.length && t >= PFX_ILL_SAY[A.said][0]) { petSay([PFX_ILL_SAY[A.said][1], null], true); A.said++; }
    if (!A.choice && t >= P.auto && t < P.dlgMax) { A.choice = 'cancel'; A.auto = true; A.tc = t; if (typeof sfx === 'function') sfx('no'); } // keine Eingabe: das Pixelmon drückt selbst auf ABBRECHEN
    if (A.choice && !A.saidC) { A.saidC = true; petSay([A.auto ? 'Dann … drück ich eben Abbrechen …' : A.choice === 'ok' ? 'OK … na gut.' : 'Abbrechen? Geht nicht!', null], true); }
    if (!A.vib && t >= P.crumble) { A.vib = true; if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate([40, 30, 40]); } catch (e) { logErr('illuminati:vib', e); } } }
    if (t >= 2.2 && t < 3.0 && pfxTick(t, 5) % 3 !== 2) pfxText(c, 'ECHT?!', 46, PFX_TOP + 5, 'k', 'w');
    pfxIllThirdEye(c, t, a);
    pfxIllThumb(c, t, a);
    pfxIllDialog(c, t, A);
    pfxIllPaper(c, t, a);
    if (t >= P.oder + 0.05 && pfxTick(t, 3) % 3 !== 2) pfxText(c, 'ODER?', 30, PFX_TOP + 3, 'k', 'w');
  },
  top(c, t) { // die Menüleiste leuchtet grün, wenn das Pixelmon auf „den Rahmen“ zeigt (liegt über der Menüleiste)
    if (t >= PFX_ILL.grid[0] && t < PFX_ILL.grid[1] + 0.1 && pfxTick(t, 6) % 2 === 0) { pfxRect(c, 0, 0, W, 1, 'G'); pfxRect(c, 0, 8, W, 1, 'G'); pfxRect(c, 0, 0, 1, 9, 'G'); pfxRect(c, W - 1, 0, 1, 9, 'G'); }
  }
};
