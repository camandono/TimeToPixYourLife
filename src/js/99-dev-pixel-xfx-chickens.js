/* ==========================================================================
   DEV Pixel-FX · 🐔 HÜHNER-APOKALYPSE
   Ersetzt den alten Overlay-Effekt (Zweig 'chickens' in 94-dev-crazy-events.js). Alles wird NATIV im 80×64-LCD-Raster gezeichnet
   (pfxLayer-Hooks back/front): kein Overlay-Canvas, Scrollen/Resize/LCD-Farbmodus stimmen automatisch, Esc/■ beendet sauber.
   Zeichenfläche: ab PFX_TOP (= 9) bis Zeile 63 – Federn und Hühner kommen bündig unter der Menüleiste herein.

   Ablauf (10,6 s), das Pixelmon bleibt die ganze Zeit sichtbar und spielt mit:
     0,0–1,3   Fernes „POK POK“, das Pixelmon horcht
     1,3–6,2   Erste Hühner rennen von beiden Seiten durchs Bild, weitere flattern vom oberen Rand herunter (Fallschirm-Gackern)
     2,0–9,6   Federn rieseln, Staubwölkchen an den Hühnerfüßen
     3,6–6,6   Eier-Regen: Eier fallen und platzen am Boden zu Spiegeleiern (das Pixelmon wird nie getroffen)
     2,8–8,4   Der Himmel pulsiert orange-rot (Dither, ohne Alpha, kein Vollblitz)
     5,6–9,0   Riesenhuhn stapft hinter dem Pixelmon durchs Bild, jeder Schritt lässt es zusammenzucken
     7,6–10,0  Eine Henne landet auf seinem Kopf, brütet, legt ein Ei daneben und flattert davon
   Alles ohne Alpha, nur App-Farben (PFX_PAL). Katalog: 98-dev-pixel-content.js (runner 'pfx', handler 'chickens').
   ========================================================================== */
const PFX_CHK = { dur: 10.6, giant: 5.6, giantEnd: 9.0, step: 0.6, brood: 7.6, sit: 8.3, lay: 9.0, away: 9.6 };
const PFX_CHK_SAY = [[0.3, 'Hört ihr das auch …?'], [1.7, 'Hühner?! So viele?!'], [3.7, 'Aaah, Eier!'], [5.9, 'Das ist ein RIESENhuhn!'], [8.0, 'Nein … nicht auf den Kopf!'], [9.3, 'Ein Ei … für mich?']];
const PFX_CHK_HEN = [ // Henne nach rechts blickend: w = Körper, s = Flügel, r = Kamm/Kehllappen, k = Auge, o = Schnabel; Zeile 8 = Beine (wechselt)
  '.....rr...', '....wkwoo.', '....wwwr..', 'w..wwwww..', 'wwwwwwwww.', 'wwsssswww.', '.wwssswww.', '..wwwwww..', '...o..o...'];
const PFX_CHK_LEGS = ['...o..o...', '..o....o..'];
const PFX_CHK_TINT = [['w', 's'], ['n', 'o'], ['Y', 'y']]; // [Körper, Flügel] je Hühnerfarbe
const pfxChkEase = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const pfxChkPut = (c, x, y, col) => { if (x >= 0 && x < W && y >= PFX_TOP && y < H) pfxPx(c, x, y, col); }; // nie in die Menüleiste, nie aus dem Display
const pfxChkSolid = (c, x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) pfxChkPut(c, x + i, y + j, col); };
const PFX_CHK_FEATHERS = (() => { const r = pfxRng(1958); return Array.from({ length: 24 }, () => ({ x: 3 + r() * 74, v: 5 + r() * 6, y0: r() * 50, ph: r() * 6 })); })();

/* Henne zeichnen: flip = nach links, fr = Beinbild, air = Flügel schlagen; sc > 1 = Riesenhuhn (jeder Pixel wird sc×sc) */
function pfxChkDraw(c, x, y, flip, fr, air, tint, sc = 1) {
  const rows = PFX_CHK_HEN.slice(0, 8).concat([PFX_CHK_LEGS[fr % 2]]);
  const put = (i, j, col) => pfxChkSolid(c, x + (flip ? 9 - i : i) * sc, y + j * sc, sc, sc, col);
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; put(i, j, ch === 'w' ? tint[0] : ch === 's' ? tint[1] : ch); }));
  if (air && fr % 2 === 0) { put(2, 2, tint[0]); put(3, 2, tint[0]); put(2, 1, tint[1]); put(3, 1, tint[1]); } // Flügel nach oben
}
/* Hühnerliste je Lauf: 14 Hennen – rennende kommen von den Rändern, fallende vom oberen Rand; Eier fallen nie auf das Pixelmon */
function pfxChkState(pet, g) {
  const st = _pfx; if (!st) return null;
  if (!st.chk) {
    const px = Math.round(pet.x), hd = px < 40 ? 1 : -1, r = pfxRng(2026), zone = g.brx + 5;
    const free = x => (Math.abs(x - px) < zone ? (x < px ? px - zone : px + zone) : x); // aus der Pixelmon-Zone schieben
    st.chk = { said: 0, vib: false, px, hd,
      hens: Array.from({ length: 14 }, (_, i) => { const fall = i % 3 === 2, dir = i % 2 ? -1 : 1, v = 22 + r() * 20;
        return { mode: fall ? 'fall' : 'run', t0: 1.3 + i * 0.35 + r() * 0.2, dir, x0: fall ? clamp(free(8 + Math.floor(r() * 64)), 6, 72) : dir > 0 ? -10 : 90, v, hz: 9 + r() * 4, hop: 1 + Math.floor(r() * 3), fall: 1.1 + r() * 0.5, tint: PFX_CHK_TINT[i % 3] }; }),
      eggs: Array.from({ length: 10 }, (_, i) => ({ t0: 3.6 + i * 0.32, x: clamp(free(6 + Math.floor(r() * 68)), 4, 75), v: 52 + r() * 20 })) };
  }
  return st.chk;
}
function pfxChkPos(h, t) { // → { x, y, flip, fr, air } oder null (noch nicht da / schon draußen)
  const u = t - h.t0; if (u < 0) return null;
  const top = GROUND - 8, y0 = PFX_TOP - 9; let x, y, air;
  if (h.mode === 'fall' && u < h.fall) { x = h.x0 + Math.sin(u * 7) * 2; y = y0 + (top - y0) * (u / h.fall); air = true; }
  else { const r = u - (h.mode === 'fall' ? h.fall : 0); x = h.x0 + h.dir * h.v * r; y = top - Math.round(Math.abs(Math.sin(r * h.hz)) * h.hop); air = y < top - 1; }
  if (x < -12 || x > 92) return null;
  return { x: Math.round(x), y: Math.round(y), flip: h.dir < 0, fr: pfxTick(u, 9), air };
}
/* Eier: fallen quadratisch, platzen am Boden zum Spiegelei, das nach ~1,6 s per Raster verschwindet */
function pfxChkDrawEgg(c, e, t) {
  const u = t - e.t0; if (u < 0) return;
  const y = PFX_TOP - 4 + Math.round(e.v * u * u * 2.2), land = GROUND - 3;
  if (y < land) { pfxChkSolid(c, e.x, y, 3, 4, 'w'); pfxChkPut(c, e.x + 2, y + 1, 's'); pfxChkPut(c, e.x + 2, y + 2, 's'); return; }
  const age = u - Math.sqrt((land - PFX_TOP + 4) / (e.v * 2.2)); if (age > 2.0) return; // seit dem Aufprall
  const fade = clamp((age - 1.2) / 0.8, 0, 1);
  const px = (xx, yy, col) => { if (!(fade > 0 && ((xx * 7 + yy * 13) % 5) / 5 < fade)) pfxChkPut(c, xx, yy, col); };
  for (let i = 0; i < 5; i++) px(e.x - 1 + i, GROUND, 'w'); for (let i = 0; i < 3; i++) px(e.x + i, GROUND - 1, 'w'); px(e.x + 1, GROUND - 1, 'y'); px(e.x + 1, GROUND - 2, 'y');
}
/* Henne auf dem Kopf: fliegt herein, brütet (wippt), fliegt wieder fort */
function pfxChkBrood(t, a, A) {
  const P = PFX_CHK; if (t < P.brood || t >= 10.4) return null;
  const tx = a.ox - 5, ty = a.top - 7, sx = A.hd > 0 ? 88 : -12, sy = PFX_TOP + 3, flip = A.hd > 0;
  if (t < P.sit) { const u = (t - P.brood) / (P.sit - P.brood); return { x: sx + (tx - sx) * u, y: sy + (ty - sy) * u - Math.round(30 * u * (1 - u)), flip: sx > tx, fr: pfxTick(t, 12), air: true }; }
  if (t < P.away) return { x: tx + (pfxTick(t, 8) % 2 ? 1 : 0), y: ty + (pfxTick(t, 5) % 3 === 0 ? 1 : 0), flip, fr: 0, air: false };
  const u = (t - P.away) / (10.4 - P.away); return { x: tx - (sx - tx) * u, y: ty - Math.round(24 * u), flip: sx > tx, fr: pfxTick(t, 12), air: true };
}
function pfxChkLayEgg(c, t, a, A) { // Ei fällt neben dem Pixelmon und wird zum Spiegelei (bleibt bis zum Schluss)
  const P = PFX_CHK; if (t < P.lay) return;
  const ex = clamp(a.ox + (A.hd > 0 ? a.g.brx + 3 : -(a.g.brx + 3)), 3, 74), land = GROUND - 3, u = (t - P.lay) / 0.45, y = a.top + 2 + Math.round((land - a.top - 2) * Math.min(1, u * u));
  if (u < 1) { pfxChkSolid(c, ex, y, 3, 4, 'w'); pfxChkPut(c, ex + 2, y + 1, 's'); return; }
  for (let i = 0; i < 5; i++) pfxChkPut(c, ex - 1 + i, GROUND, 'w'); for (let i = 0; i < 3; i++) pfxChkPut(c, ex + i, GROUND - 1, 'w'); pfxChkPut(c, ex + 1, GROUND - 1, 'y'); pfxChkPut(c, ex + 1, GROUND - 2, 'y');
}
function pfxChkFeathers(c, t) { // rieseln von der Menüleiste herunter; Menge steigt bis Mitte, fällt zum Ende
  if (t < 2.0 || t > 10.0) return;
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  const n = Math.round(24 * pfxChkEase((t - 2.0) / 3.0) * (1 - pfxChkEase((t - 8.6) / 1.4))), tw = part ? 0 : t;
  for (let i = 0; i < n; i++) { const f = PFX_CHK_FEATHERS[i], y = PFX_TOP + Math.floor((t * f.v + f.y0) % 52), x = Math.round(f.x + Math.sin(tw * 1.8 + f.ph) * 3); pfxChkPut(c, x, y, 'w'); pfxChkPut(c, x + 1, y, i % 3 ? 'c' : 's'); }
}
const pfxChkStomp = t => t >= PFX_CHK.giant + 0.4 && t < PFX_CHK.giantEnd && (t - PFX_CHK.giant - 0.4) % PFX_CHK.step < 0.12; // Schrittmoment des Riesenhuhns
const pfxChkSky = t => t >= 2.8 && t < 8.4 && pfxTick(t, 3) % 2 === 0;

PFX_DEFS['chickens'] = {
  dur: PFX_CHK.dur, line: 'Gack … mein Kopf klingelt! 🐔', endAnim: 'look',
  pose(t, k) {
    const P = PFX_CHK, tr = pfxTick(t, 8) % 2;
    if (t < 1.3) return t < 0.3 ? {} : { turn: [0, -1, 0, 1][pfxTick(t, 1.6) % 4], nod: 0 };                                                       // horcht
    if (t < 3.6) return { mood: 'surprised', turn: [0, -1, 0, 1][pfxTick(t, 1.8) % 4], armL: 0.5, armR: 0.5, legL: tr ? 1 : 0, legR: tr ? 0 : 1 };   // staunt
    if (t < P.brood) return { mood: 'surprised', armsUp: true, squash: pfxChkStomp(t) ? 1 : (pfxTick(t, 6) % 3 === 0 ? 1 : 0), dx: pfxChkStomp(t) ? (tr ? 1 : -1) : 0 }; // duckt sich, Arme über dem Kopf
    if (t < P.away) return { mood: 'sad', nod: 1, squash: pfxTick(t, 5) % 4 === 0 ? 1 : 0, armL: 0.3, armR: 0.3 };                                  // trägt die Henne
    return { mood: 'tired', turn: [0, -1, 0, 1][pfxTick(t, 1.6) % 4] };
  },
  face(t) {
    if (t < 0.3) return {};
    if (t < 1.3) return { gazeX: [0, -1, 0, 1][pfxTick(t, 1.6) % 4], mouth: 'o', mouthOpen: 1 };
    if (t < PFX_CHK.brood) return { lid: t > 3.7 && t < 4.1 ? 1 : 0, mouth: 'wide', mouthOpen: 2, gazeY: t > PFX_CHK.giant ? -1 : 0 };
    if (t < PFX_CHK.away) return { lid: 0.5, mouth: 'frown', gazeY: -1 };
    return { lid: pfxTick(t, 10) % 13 === 0 ? 1 : 0, mouth: 'flat' };
  },
  back(c, t, a) {
    const A = pfxChkState(a.p, a.g), P = PFX_CHK; if (!A) return;
    if (pfxChkSky(t)) pfxDither(c, 0, PFX_TOP, W, 40, 'o', 1, 0);                                                    // Himmel pulsiert orange
    if (t >= P.giant && t < P.giantEnd) { // Riesenhuhn (3×) stapft hinter dem Pixelmon durchs Bild
      const x = Math.round(-34 + 134 * (t - P.giant) / (P.giantEnd - P.giant));
      pfxChkDraw(c, x, GROUND - 24, false, pfxTick(t, 3), false, PFX_CHK_TINT[0], 3);
      if (pfxChkStomp(t)) for (let i = 0; i < 6; i++) pfxChkPut(c, x + 6 + i * 3 + (i % 2), GROUND - (i % 3), i % 2 ? 'S' : 's'); // Staub unter den Füßen
    }
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const A = pfxChkState(a.p, a.g), P = PFX_CHK; if (!A) return;
    while (A.said < PFX_CHK_SAY.length && t >= PFX_CHK_SAY[A.said][0]) { petSay([PFX_CHK_SAY[A.said][1], null], true); A.said++; }
    if (!A.vib && t >= P.giant + 0.4) { A.vib = true; if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate([50, 40, 50]); } catch (e) { logErr('chickens:vib', e); } } }
    if (t >= 1.2 && t < 2.6 && pfxTick(t, 5) % 3 !== 2) pfxText(c, 'POK POK', 24, PFX_TOP + 3, 'r', 'w');
    if (t >= 4.4 && t < 5.4 && pfxTick(t, 6) % 3 !== 2) pfxText(c, 'GACK!', 28, PFX_TOP + 3, 'r', 'w');
    A.eggs.forEach(e => pfxChkDrawEgg(c, e, t));
    A.hens.forEach((h, i) => { const p = pfxChkPos(h, t); if (!p) return; pfxChkDraw(c, p.x, p.y, p.flip, p.fr, p.air, h.tint);
      if (!p.air && pfxTick(t, 9) % 2 === i % 2) pfxChkPut(c, p.x + (p.flip ? 10 : -1), GROUND, 's'); });                                   // Staubpünktchen am Boden
    const b = pfxChkBrood(t, a, A); if (b) pfxChkDraw(c, Math.round(b.x), Math.round(b.y), b.flip, b.fr, b.air, PFX_CHK_TINT[1]);
    pfxChkLayEgg(c, t, a, A);
    pfxChkFeathers(c, t);
  }
};
