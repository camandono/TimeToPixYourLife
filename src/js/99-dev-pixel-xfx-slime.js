/* ==========================================================================
   DEV Pixel-FX · 🟢 SCHLEIM-INVASION
   Ersetzt den alten Overlay-Effekt (Zweig 'slime' in 94-dev-crazy-events.js). Alles wird NATIV im 80×64-LCD-Raster gezeichnet
   (pfxLayer-Hooks back/front): kein Overlay-Canvas, Scrollen/Resize/LCD-Farbmodus stimmen automatisch, Esc/■ beendet sauber.
   Zeichenfläche: ab PFX_TOP (= 9) bis Zeile 63 – der Schleim hängt bündig an der Menüleiste.

   Ablauf (10,6 s), das Pixelmon bleibt die ganze Zeit sichtbar und spielt mit:
     0,0–1,4   Es tropft: der Schleim hängt als Saum an der Menüleiste, das Pixelmon schaut nach oben
     1,5–5,1   „BLORP!“: sechs bunte Schleimlinge hüpfen von beiden Seiten herein und umzingeln es
     2,6–5,0   Der Schleimsaum unter der Menüleiste wächst, Tropfsträhnen lösen Tropfen, die am Boden spritzen
     4,3–5,0   Ein großer grüner Schleim springt dem Pixelmon auf den Kopf und lässt Schleim übers Gesicht laufen
     4,6–6,6   Schleim steigt vom Boden auf (bis über die Füße), Blasen blubbern, die Schleimlinge schwimmen oben
     7,9–9,6   Abschütteln: der Kopf-Schleim fliegt weg, der Pegel sinkt, alle hüpfen zur Seite hinaus, Saum zieht sich zurück
   Alles ohne Alpha, nur App-Farben (PFX_PAL). Bei „Bewegung reduzieren“ wellt der Schleim nicht. Katalog: 98-dev-pixel-content.js (runner 'pfx', handler 'slime').
   ========================================================================== */
const PFX_SLM = { dur: 10.6, drip: 2.6, dripFull: 5.0, rise: 4.6, full: 6.6, drainFrom: 8.0, drain: 9.6, head: 4.3, sit: 5.0, shake: 7.9, gone: 8.7 };
const PFX_SLM_SAY = [[0.4, 'Was tropft da …?'], [1.9, 'Schleim?! Überall?!'], [3.7, 'Iiih, sie kommen rein!'], [5.5, 'Bäh … auf meinem Kopf!'], [7.9, 'Weg mit euch!'], [9.5, 'Puh … so klebrig.']];
const PFX_SLM_COL = [['C', 'b'], ['P', 'p'], ['y', 'o'], ['c', 'u'], ['G', 'g'], ['C', 'b']]; // Schleimlinge: [hell, dunkel] aus PFX_PAL
const PFX_SLM_STRANDS = (() => { const r = pfxRng(777); return Array.from({ length: 9 }, (_, i) => ({ x: 5 + i * 8 + Math.floor(r() * 4), len: 5 + Math.floor(r() * 7), per: 1.7 + r() * 0.9, ph: r() * 2 })); })();
const pfxSlmEase = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const pfxSlmNoise = x => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); }; // 0…1, nur von x abhängig
const pfxSlmPut = (c, x, y, col) => { if (x >= 0 && x < W && y >= PFX_TOP && y < H) pfxPx(c, x, y, col); }; // nie in die Menüleiste, nie aus dem Display

/* Zustand je Lauf: Position des Pixelmons, Flugrichtung des Kopf-Schleims, die sechs Schleimlinge */
function pfxSlmState(pet, g) {
  const st = _pfx; if (!st) return null;
  if (!st.slm) {
    const px = Math.round(pet.x), hd = px < 40 ? 1 : -1, r = pfxRng(404);
    st.slm = { said: 0, vib: false, px, hd, list: PFX_SLM_COL.map((pal, i) => { const side = i % 2 ? 1 : -1; return { side, pal, w: 7 + (i % 3), h: 5 + (i % 2), t0: 1.5 + i * 0.42, tout: 8.6 + i * 0.15, ph: r(), xt: clamp(px + side * (g.brx + 6 + Math.floor(i / 2) * 8), 5, 74) }; }) };
  }
  return st.slm;
}

/* Schleimsaum an der Menüleiste: Tiefe je Spalte (0 = keiner); wächst ab „drip“, zieht sich ab „drainFrom“ zurück */
function pfxSlmGrow(t) { const P = PFX_SLM; return pfxSlmEase((t - P.drip) / (P.dripFull - P.drip)) * (1 - pfxSlmEase((t - P.drainFrom) / 1.8)); }
function pfxSlmFringe(x, t) { const k = pfxSlmGrow(t); return k <= 0 ? 0 : Math.max(1, Math.round(k * (1.5 + 2.2 * (Math.sin(x / 5.5 + 1.1) + 1) + 1.8 * pfxSlmNoise(x)))); }
function pfxSlmDrawFringe(c, t) {
  if (pfxSlmGrow(t) <= 0) return;
  for (let x = 0; x < W; x++) {
    const d = pfxSlmFringe(x, t);
    for (let j = 0; j < d; j++) pfxSlmPut(c, x, PFX_TOP + j, j === d - 1 ? 'G' : (x * 3 + j) % 7 === 0 ? 'G' : 'g');
  }
}
/* Tropfsträhnen: wachsen aus dem Saum, ein Tropfen löst sich, fällt (quadratisch) und spritzt am Boden */
function pfxSlmDrawStrands(c, t) {
  const k = pfxSlmGrow(t); if (k <= 0) return;
  PFX_SLM_STRANDS.forEach(s => {
    const len = Math.round(k * s.len), yEnd = PFX_TOP + len;
    pfxRect(c, s.x, PFX_TOP, 2, len, 'g'); pfxRect(c, s.x, yEnd, 2, 1, 'G');
    if (k < 0.95 || t > 8.4) return;
    const per = s.per, ph = (((t - PFX_SLM.dripFull - s.ph) % per) + per) % per, u = ph - 0.3; if (u <= 0) return;
    const fall = 70, uS = Math.sqrt(Math.max(0, (GROUND - 1 - (yEnd + 2)) / fall)), y = yEnd + 2 + Math.round(fall * u * u);
    if (y < GROUND - 1) { pfxRect(c, s.x, y, 2, 2, 'G'); return; }
    if (u - uS < 0.25) { pfxSlmPut(c, s.x - 1, GROUND, 'G'); pfxSlmPut(c, s.x + 2, GROUND, 'G'); pfxSlmPut(c, s.x, GROUND - 1, 'G'); pfxSlmPut(c, s.x + 1, GROUND - 1, 'g'); }
  });
}

/* Schleimling: Halbellipse mit flachem Boden, dunkler Rand unten/rechts, Glanzpunkt, zwei Augen; sq = gestaucht (Landung) */
function pfxSlmDraw(c, x, base, w, h, pal, sq) {
  x = Math.round(x); base = Math.round(base);
  const ww = w + (sq ? 2 : 0), hh = h - (sq ? 1 : 0), half = ww / 2;
  for (let j = 0; j < hh; j++) {
    const hw = Math.round(half * Math.sqrt(1 - Math.pow(j / hh, 2)));
    for (let i = -hw; i <= hw; i++) pfxSlmPut(c, x + i, base - j, j === 0 || i === hw ? pal[1] : pal[0]);
  }
  const ey = base - Math.floor(hh * 0.5);
  pfxSlmPut(c, x - 1, ey, 'k'); pfxSlmPut(c, x + 1, ey, 'k');
  pfxSlmPut(c, x - Math.floor(half / 2), base - hh + 2, 'w');
}
/* Weg eines Schleimlings: dreimal hereinhüpfen, auf der Stelle wippen, ab „tout“ dreimal hinaus */
function pfxSlmPos(S, t) {
  const hl = 0.5, n = 3, edge = S.side < 0 ? -8 : 88;
  if (t < S.t0) return null;
  if (t < S.t0 + n * hl) { const k = (t - S.t0) / hl, i = Math.floor(k), u = k - i; return { x: edge + (S.xt - edge) * (i + u) / n, base: GROUND - Math.round(24 * u * (1 - u)), sq: u < 0.18 || u > 0.82 ? 1 : 0 }; }
  if (t < S.tout) { const ph = (t * 0.9 + S.ph) % 1; return { x: S.xt, base: GROUND - Math.round(pfxArc(ph, 0, 0.25, 2.4)), sq: ph > 0.25 && ph < 0.4 ? 1 : 0 }; }
  const k = (t - S.tout) / hl; if (k >= n) return null;
  const i = Math.floor(k), u = k - i; return { x: S.xt + (edge - S.xt) * (i + u) / n, base: GROUND - Math.round(24 * u * (1 - u)), sq: u < 0.18 || u > 0.82 ? 1 : 0 };
}

/* Schleimpegel am Boden: 0 … 13 Zeilen; welliger Rand */
function pfxSlmLevel(t) { const P = PFX_SLM; return 13 * (pfxSlmEase((t - P.rise) / (P.full - P.rise)) - pfxSlmEase((t - P.drainFrom) / (P.drain - P.drainFrom))); }
function pfxSlmTop(t, x) { const lv = pfxSlmLevel(t); if (lv < 0.5) return H; const tw = (typeof pfxReduced === 'function' && pfxReduced().particles) ? 0 : t; return Math.round(H - lv + Math.sin(x / 5 + tw * 3) * 1.2 + Math.sin(x / 2.3 - tw * 2) * 0.6); }
function pfxSlmPuddle(c, t) {
  const lv = pfxSlmLevel(t); if (lv < 0.5) return;
  const tk = (typeof pfxReduced === 'function' && pfxReduced().particles) ? 0 : pfxTick(t, 6);
  for (let x = 0; x < W; x++) {
    const top = Math.max(PFX_TOP, pfxSlmTop(t, x));
    for (let y = top; y < H; y++) { const d = y - top; pfxPx(c, x, y, d === 0 || (d < 2 && (x + tk) % 3) || (x * 7 + y * 3 + tk) % 11 === 0 ? 'G' : 'g'); }
  }
  for (let i = 0; i < 7; i++) { // Blasen steigen auf und platzen am Rand
    const bx = 6 + i * 11 + (i % 3), by = H - 2 - Math.floor((t * 7 + i * 5) % Math.max(1, Math.floor(lv) - 1));
    if (by > pfxSlmTop(t, bx)) { pfxSlmPut(c, bx, by, 'w'); pfxSlmPut(c, bx + 1, by, 'c'); }
  }
}

/* Der große Kopf-Schleim: springt auf den Kopf, sitzt wackelnd, wird abgeschüttelt, hüpft hinaus */
function pfxSlmHead(t, a, A) {
  const P = PFX_SLM, sx = A.px - A.hd * (a.g.brx + 5), by0 = a.top + 1;
  if (t < P.head) return null;
  if (t < P.sit) { const u = (t - P.head) / (P.sit - P.head); return { x: sx + (a.ox - sx) * u, base: GROUND + (by0 - GROUND) * u - 40 * u * (1 - u), sq: u > 0.85 ? 1 : 0 }; }
  if (t < P.shake) return { x: a.ox + Math.round(Math.sin(t * 6)), base: by0, sq: pfxTick(t, 6) % 2 };
  if (t < P.gone) { const u = (t - P.shake) / (P.gone - P.shake); return { x: a.ox + A.hd * u * 26, base: by0 + (GROUND - by0) * u - 28 * u * (1 - u) * (1 - u), sq: u > 0.9 ? 1 : 0 }; }
  const k = (t - P.gone) / 0.5; if (k >= 3) return null;
  const i = Math.floor(k), u = k - i, x0 = A.px + A.hd * 26, edge = A.hd > 0 ? 88 : -8;
  return { x: x0 + (edge - x0) * (i + u) / 3, base: GROUND - Math.round(24 * u * (1 - u)), sq: u < 0.18 || u > 0.82 ? 1 : 0 };
}
function pfxSlmFace(c, t, a) { // Schleim läuft vom Kopf übers Gesicht (zwei Strähnen), lässt nach dem Abschütteln nach
  const grow = pfxSlmEase((t - PFX_SLM.sit) / 1.2) * (1 - pfxSlmEase((t - PFX_SLM.shake) / 0.6)); if (grow <= 0) return;
  const len = Math.max(1, Math.round(grow * (a.eye - a.top - 1))), dx = Math.max(2, Math.floor(a.g.rx / 2));
  [-1, 1].forEach(s => { pfxRect(c, a.ox + s * dx - (s < 0 ? 1 : 0), a.top + 1, 2, len, 'g'); pfxRect(c, a.ox + s * dx - (s < 0 ? 1 : 0), a.top + 1 + len, 2, 1, 'G'); });
}

PFX_DEFS['slime'] = {
  dur: PFX_SLM.dur, line: 'Bäh … überall klebrig! 🤢', endAnim: 'look',
  pose(t, k) {
    const P = PFX_SLM, tr = pfxTick(t, 8) % 2;
    if (t < 1.4) return t < 0.3 ? {} : { nod: -1 };                                                                                              // schaut nach oben zur Tropfstelle
    if (t < P.rise) return { mood: 'surprised', turn: [0, -1, 0, 1][pfxTick(t, 1.8) % 4], armL: 0.5, armR: 0.5, legL: tr ? 1 : 0, legR: tr ? 0 : 1 }; // staunt, tippelt
    if (t < P.shake) return { mood: 'sad', squash: pfxTick(t, 5) % 3 === 0 ? 1 : 0, armL: tr ? 1 : 0.3, armR: tr ? 0.3 : 1, dx: Math.round(Math.sin(t * 5)) }; // ekelt sich, wedelt
    if (t < 9.4) return { turn: pfxTick(t, 14) % 2 ? 1 : -1, squash: pfxTick(t, 10) % 2, armL: 0.2, armR: 0.2 };                                  // schüttelt sich
    return { mood: 'tired', nod: 1 };
  },
  face(t) {
    if (t < 0.3) return {};
    if (t < 1.4) return { gazeY: -1, mouth: 'o', mouthOpen: 1 };
    if (t < PFX_SLM.rise) return { lid: 0, mouth: 'wide', mouthOpen: 2, gazeX: [0, -1, 0, 1][pfxTick(t, 1.8) % 4] };
    if (t < PFX_SLM.shake) return { lid: (t > 5.4 && t < 5.8) || pfxTick(t, 10) % 19 === 0 ? 1 : 0.5, mouth: 'frown' };
    if (t < 9.4) return { lid: 1, mouth: 'grin' };
    return { mouth: 'flat' };
  },
  back(c, t, a) {
    if (!pfxSlmState(a.p, a.g)) return;
    pfxSlmDrawFringe(c, t);   // Saum direkt unter der Menüleiste, HINTER dem Pixelmon
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const A = pfxSlmState(a.p, a.g); if (!A) return;
    while (A.said < PFX_SLM_SAY.length && t >= PFX_SLM_SAY[A.said][0]) { petSay([PFX_SLM_SAY[A.said][1], null], true); A.said++; }
    if (!A.vib && t >= PFX_SLM.sit) { A.vib = true; if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate([30, 40, 70]); } catch (e) { logErr('slime:vib', e); } } }
    if (t >= 1.6 && t < 2.8 && pfxTick(t, 5) % 3 !== 2) pfxText(c, 'BLORP!', 28, PFX_TOP + 3, 'g', 'w');
    pfxSlmDrawStrands(c, t);
    pfxSlmPuddle(c, t);
    A.list.forEach(S1 => { const p = pfxSlmPos(S1, t); if (!p) return; pfxSlmDraw(c, p.x, Math.min(p.base, pfxSlmTop(t, Math.round(p.x)) + 2), S1.w, S1.h, S1.pal, p.sq); }); // schwimmen oben auf dem Pegel
    const hp = pfxSlmHead(t, a, A); if (hp) pfxSlmDraw(c, hp.x, hp.base, 9, 6, ['G', 'g'], hp.sq);
    pfxSlmFace(c, t, a);
  }
};
