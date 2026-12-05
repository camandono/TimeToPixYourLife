/* ==========================================================================
   DEV Pixel-FX · ☢️ ATOMIC APOCALYPSE
   Ersetzt den alten Overlay-Effekt aus 96-dev-atomic-apocalypse.js. Alles wird NATIV im 80×64-LCD-Raster gezeichnet
   (pfxLayer-Hooks back/front): Pixelraster, Clip, Scrollen, Resize und LCD-Farbmodus stimmen automatisch, es gibt
   kein Overlay-Canvas mehr, das Display bleibt scrollbar, Esc/■ beendet sauber.

   Ablauf (12,8 s), das Pixelmon bleibt die ganze Zeit sichtbar und spielt mit:
     0,0–1,7  Alarm: roter Rand, „ALARM“, „!“-Blase, eine Rakete stürzt zum Horizont; das Pixelmon schaut hoch
     1,7–2,5  Blitz: Weiß klingt in 10 Bildern ab (bei „Bewegung reduzieren“ nur sanftes Dither, kein Vollweiß)
     1,7–4,6  Feuerball wächst zum Atompilz (Stiel, Kappe, Wulst, Unterseite); Glut kühlt von Gelb über Rot zu Grau
     2,0–4,5  Druckwelle: Ring + Staubwelle rollen über den Boden; trifft sie das Pixelmon, fliegt es zurück
     4,4–10,2 Fallout: Qualm dunkelt das Display ab (Dither + aufsteigende Wolken), Glut und Asche fallen; es hustet
     5,8–11,1 Ruß: das Gesicht wird schwarz, nur die Augen bleiben weiß (blinzeln)
     11,1–12,3 Abschütteln: Ruß bröselt ab, dann „Puuuh …“
   Die Einschlagstelle liegt immer auf der dem Pixelmon abgewandten Seite; Positionen kommen aus der echten Geometrie
   (pfxAnchor). Menüleiste (y < PFX_TOP = 9) bleibt frei. Katalog-Eintrag: 98-dev-pixel-content.js (runner 'pfx', handler 'atomic').
   ========================================================================== */
const PFX_ATOM = { dur: 12.8, boom: 1.7, wave: 2.0, speed: 34, fall: 4.4, clear: 7.8, soot: 5.8, shake: 11.1 };
const PFX_ATOM_SAY = [[0.3, 'Was ist das …?'], [1.2, 'Oh nein … eine Rakete!'], [3.5, 'Aaaah!'], [5.0, '*hust* *hust*'], [6.8, 'Ich sehe nichts mehr …'], [9.1, 'Bin ich … schwarz geworden?']];
const PFX_ATOM_FLASH = [4, 4, 3, 3, 2, 2, 2, 1, 1, 1]; // Blitzstärke je Bild (1/14 s): 4 = ganz weiß, 1 = leichtes Dither
const PFX_ATOM_PUFFS = (() => { const r = pfxRng(1953); return Array.from({ length: 14 }, () => ({ x: 4 + r() * 72, r: 5 + r() * 4, v: 0.12 + r() * 0.1, ph: r() })); })();
const PFX_ATOM_EMBERS = (() => { const r = pfxRng(31); return Array.from({ length: 28 }, () => ({ x: 2 + r() * 76, v: 5 + r() * 7, y0: r() * 46, ph: r() * 6 })); })();
const pfxAtomEase = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const pfxAtomHash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }; // 0…1, ohne Streifenmuster

/* Zustand je Lauf: Einschlagstelle (abgewandte Seite), Richtung, Zeitpunkt der Druckwelle am Pixelmon */
function pfxAtomState(pet, g) {
  const st = _pfx; if (!st) return null;
  if (!st.atom) {
    const px = Math.round(pet.x), tx = px < 40 ? 62 : 17;
    st.atom = { said: 0, vib: false, px, tx, dir: px < tx ? -1 : 1, hit: PFX_ATOM.wave + Math.abs(tx - px) / PFX_ATOM.speed, rx: g.brx };
  }
  return st.atom;
}
function pfxAtomFlash(t) { const k = Math.floor((t - PFX_ATOM.boom) * 14); if (k < 0 || k >= PFX_ATOM_FLASH.length) return 0; const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles); return part ? Math.min(PFX_ATOM_FLASH[k], 1) : PFX_ATOM_FLASH[k]; }
function pfxAtomCough(t) { if (t < 5.0 || t >= PFX_ATOM.clear) return -1; const c = (t - 5.0) % 1.3; return c < 0.45 ? c / 0.45 : -1; } // 0…1 innerhalb eines Hustenstoßes, sonst −1
const pfxAtomSootLv = t => t < PFX_ATOM.soot ? 0 : t < 8.4 ? (t - PFX_ATOM.soot) / 2.6 : t < PFX_ATOM.shake ? 1 : t < 12.3 ? 1 - (t - PFX_ATOM.shake) / 1.2 : 0;
function pfxAtomDark(t) { // Qualmdichte 0…3,4: baut sich ab dem Fallout auf, verzieht sich ab „clear“
  const P = PFX_ATOM; if (t < P.fall) return 0;
  return Math.max(0, pfxAtomEase((t - P.fall) / 2.2) - pfxAtomEase((t - P.clear) / 2.4)) * 3.4;
}
function pfxAtomPal(h) { // Farbbänder hell → dunkel je Glutzustand: gelb → orange → rotbraun → grau
  return h > 0.75 ? ['#fff6c8', '#ffe14f', '#ff9a3c', '#c9441e'] : h > 0.45 ? ['#ffe14f', '#ff9a3c', '#d4532a', '#7a2a1a'] : h > 0.2 ? ['#ff9a3c', '#d4532a', '#8a3a24', '#4a2a22'] : ['#8a8aa0', '#6a6a80', '#4a4a60', '#2e2e42'];
}

/* Gefüllte Pixel-Ellipse: 4 Farbbänder, Licht von oben links, ausgefranster Rand; fade 0…1 löst sie per Raster auf */
function pfxAtomBlob(c, cx, cy, rx, ry, pal, tk, fade = 0) {
  for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
    if (y < PFX_TOP || y >= H) continue;
    for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
      if (x < 0 || x >= W) continue;
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy;
      if (d + ((x * 7 + y * 13 + tk) % 5 === 0 ? 0.14 : 0) > 1.02) continue;
      if (fade > 0 && pfxAtomHash(x, y) < fade) continue;
      const lit = d - (dx + dy) * 0.18;
      pfxPx(c, x, y, pal[lit < 0.22 ? 0 : lit < 0.52 ? 1 : lit < 0.82 ? 2 : 3]);
    }
  }
}

/* Rakete: stürzt schräg vom oberen Rand zum Horizont, Feuerschweif mit Rauch */
function pfxAtomMissile(c, t, A) {
  const P = PFX_ATOM, u = Math.pow(clamp((t - 0.2) / (P.boom - 0.2), 0, 1), 1.5), sx = A.tx < 40 ? A.tx + 30 : A.tx - 30, sy = 11, ex = A.tx, ey = GROUND;
  const L = Math.hypot(ex - sx, ey - sy), dx = (ex - sx) / L, dy = (ey - sy) / L, x = sx + (ex - sx) * u, y = sy + (ey - sy) * u, tk = pfxTick(t, 10);
  for (let i = 9; i >= 1; i--) {
    const px = Math.round(x - dx * i * 1.3), py = Math.round(y - dy * i * 1.3); if (py < PFX_TOP || py >= H || px < 0 || px >= W) continue;
    pfxPx(c, px, py, i < 3 ? 'Y' : i < 5 ? 'o' : i < 7 ? 'r' : (i + tk) % 2 ? 'S' : 's');
  }
  if (y >= PFX_TOP) { pfxRect(c, Math.round(x) - 1, Math.round(y) - 1, 2, 2, 'w'); pfxPx(c, Math.round(x + dx * 2), Math.round(y + dy * 2), 'r'); }
}

/* Feuerball → Atompilz */
function pfxAtomGlow(c, t, A) { // Feuerschein: radial um die Einschlagstelle, innen Schachbrett, außen Viertel-Raster
  const P = PFX_ATOM, k = 1 - clamp((t - 2.6) / 1.8, 0, 1), R = 20 + 22 * pfxAtomEase((t - P.boom) / 1.2); if (k <= 0) return;
  for (let y = PFX_TOP; y < H; y++) for (let x = Math.max(0, Math.floor(A.tx - R)); x <= Math.min(W - 1, Math.ceil(A.tx + R)); x++) {
    const dens = (1 - Math.hypot((x - A.tx) / R, (y - GROUND) / (R * 0.8))) * 2.2 * k;
    if (dens > 1.1 ? (x + y) % 2 === 0 : dens > 0.35 && x % 2 === 0 && y % 2 === 0) pfxPx(c, x, y, 'o');
  }
}
function pfxAtomMushroom(c, t, A) {
  const P = PFX_ATOM; if (t < P.boom) return;
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  const tk = part ? 0 : pfxTick(t, 8), e1 = pfxAtomEase((t - P.boom) / 1.0), q = pfxAtomEase((t - P.boom - 0.15) / 3.0);
  const pal = pfxAtomPal(1 - clamp((t - 2.2) / 5.5, 0, 1)), fade = clamp((t - 8.2) / 2.2, 0, 1); if (fade >= 1) return;
  const cx = A.tx + Math.round(Math.sin(t * 1.1)), rx = 6 + 9 * e1, ry = 6 + 3 * e1, cy = Math.round(GROUND - 5 - q * (GROUND - 5 - 26)), dark = [pal[1], pal[2], pal[3], pal[3]];
  pfxAtomBlob(c, cx, GROUND + 1, 8 + q * 5, 3, ['#e9c48c', '#b9a58a', '#8a7a68', '#5a4a3a'], tk, fade); // Staubfuß am Boden
  for (let y = Math.round(cy + ry * 0.5); y <= GROUND + 3; y++) { // Stiel mit Fuß, links hell, rechts dunkel, Wirbelstreifen
    if (y < PFX_TOP) continue;
    const hw = 2 + (y > GROUND - 6 ? Math.floor((y - (GROUND - 6)) / 1.5) : 0);
    for (let x = cx - hw; x <= cx + hw; x++) {
      if (x < 0 || x >= W || (fade > 0 && pfxAtomHash(x, y) < fade)) continue;
      const rel = x - cx; let band = Math.abs(rel) === hw ? 3 : rel < -hw * 0.4 ? 0 : rel > hw * 0.4 ? 2 : 1;
      if ((y + tk) % 4 === 0) band = Math.min(3, band + 1);
      pfxPx(c, x, y, pal[band]);
    }
  }
  pfxAtomBlob(c, cx, cy + ry * 0.55, rx * 0.8, ry * 0.45, dark, tk, fade);                     // dunkle Unterseite
  pfxAtomBlob(c, cx, cy, rx, ry, pal, tk, fade);                                               // Kappe
  if (q > 0.25) { // Blumenkohl-Wulst: drei kleinere Wolken oben auf der Kappe
    pfxAtomBlob(c, cx - rx * 0.55, cy - ry * 0.55, rx * 0.55, ry * 0.65, pal, tk + 1, fade);
    pfxAtomBlob(c, cx + rx * 0.5, cy - ry * 0.5, rx * 0.5, ry * 0.6, pal, tk + 2, fade);
    pfxAtomBlob(c, cx, cy - ry * 0.8, rx * 0.5, ry * 0.5, [pal[0], pal[0], pal[1], pal[2]], tk + 3, fade);
  }
}

/* Druckwelle: Halbkreis-Ring um die Einschlagstelle (3 Farbstufen) + Staubwelle am Boden in beide Richtungen */
function pfxAtomRing(c, t, A) {
  const r0 = (t - PFX_ATOM.wave) * PFX_ATOM.speed; if (r0 < 1 || r0 > 80) return;
  const cy = GROUND + 1, tk = pfxTick(t, 12), fadeK = r0 > 48 ? (r0 - 48) / 32 : 0;
  [[0, 'Y'], [2.2, 'o'], [4.4, '#c9441e']].forEach(([off, col], j) => {
    const r = r0 - off; if (r < 2) return;
    const n = Math.ceil(r * 3.4);
    for (let i = 0; i <= n; i++) {
      const ang = Math.PI * i / n, x = Math.round(A.tx + Math.cos(ang) * r), y = Math.round(cy - Math.sin(ang) * r * 0.92);
      if (y < PFX_TOP || y >= H || x < 0 || x >= W) continue;
      if (fadeK && pfxAtomHash(x + j * 5, y) < fadeK) continue;
      if (j === 2 && (x + y + tk) % 2) continue; // hinterer Ring gerastert
      pfxPx(c, x, y, col);
    }
  });
}
function pfxAtomDust(c, t, A) {
  const r0 = (t - PFX_ATOM.wave) * PFX_ATOM.speed; if (r0 < 0 || r0 > 90) return;
  const tk = pfxTick(t, 12);
  [-1, 1].forEach(sg => {
    const wx = A.tx + sg * r0;
    for (let k = 0; k < 12; k++) {
      const x = Math.round(wx - sg * k * 1.8), h = Math.max(1, 7 - Math.floor(k * 0.55)); if (x < 0 || x >= W) continue;
      for (let j = 0; j < h; j++) if ((j + k + tk) % 3) pfxPx(c, x, GROUND + 1 - j, j > h - 2 ? '#fff0a0' : k < 4 ? '#e9c48c' : '#b9a58a');
    }
  });
}
function pfxAtomDebris(c, t, A) { // Trümmer fliegen beim Einschlag der Welle am Pixelmon weg
  const u = t - A.hit; if (u < 0 || u > 1.4) return;
  for (let i = 0; i < 10; i++) {
    const x = Math.round(A.px - A.dir * 3 + A.dir * (6 + i * 2.5) * u), y = Math.round(GROUND + -(14 + (i % 4) * 6) * u + 46 * u * u);
    if (y < PFX_TOP || y > GROUND + 2 || x < 0 || x >= W) continue;
    pfxPx(c, x, y, i % 3 ? '#4a3328' : '#ff9a3c');
  }
}

/* Fallout: Qualm als Dither-Schleier (oben dichter) + aufsteigende Rauchwolken, alles HINTER dem Pixelmon */
function pfxAtomSmoke(c, t) {
  const d = pfxAtomDark(t); if (d <= 0.02) return;
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  const tk = part ? 0 : pfxTick(t, 5);
  for (let b = 0; b < 4; b++) {
    const lv = clamp(Math.floor(d + (3 - b) * 0.35 - 0.2), 0, 4), y0 = PFX_TOP + b * 14, hh = b === 3 ? H - PFX_TOP - 42 : 14; if (!lv) continue;
    if (lv >= 4) pfxRect(c, 0, y0, W, hh, '#1c1b22'); else pfxDither(c, 0, y0, W, hh, '#1c1b22', lv, tk); // oben fast schwarz, unten gerastert
  }
  const n = Math.min(PFX_ATOM_PUFFS.length, Math.ceil(d * 4.2)), fade = clamp(1 - d / 2.4, 0, 0.7);
  for (let i = 0; i < n; i++) {
    const p = PFX_ATOM_PUFFS[i], k = (t * p.v + p.ph) % 1, x = Math.round(p.x + Math.sin(t * 0.8 + p.ph * 6) * 3), y = Math.round(GROUND + 8 - k * 62);
    pfxAtomBlob(c, x, y, p.r, p.r * 0.8, ['#56545d', '#46444c', '#34333a', '#26252c'], tk, fade);
  }
}
function pfxAtomEmbers(c, t) { // Glut (bunt, flackert) und graue Aschenflocken fallen langsam durchs Bild
  if (t < 2.6 || t > 10.0) return;
  const cnt = Math.round(28 * clamp((t - 2.6) / 2.0, 0, 1) * (1 - clamp((t - 8.4) / 1.6, 0, 1))), tk = pfxTick(t, 10);
  for (let i = 0; i < cnt; i++) {
    const e = PFX_ATOM_EMBERS[i], y = PFX_TOP + Math.floor((t * e.v + e.y0) % 47), x = Math.round(e.x + Math.sin(t * 1.6 + e.ph) * 3);
    if (i % 3 === 2) { pfxPx(c, x, y, i % 2 ? 's' : 'S'); continue; }
    pfxPx(c, x, y, i % 5 === 0 ? 'Y' : ['o', 'r', 'y'][(i + tk) % 3]); if (i % 4 === 0 && y > PFX_TOP) pfxPx(c, x, y - 1, 'r');
  }
}

/* Ruß im Gesicht: Ellipse zwischen Augen und Mund, aus der echten Geometrie; Dither-Stufen wie ein Einfärben; Augen bleiben weiß */
function pfxAtomSoot(c, t, a, lv) {
  const g = a.g, hw = Math.max(3, Math.min(g.rx - 1, (g.eyeX || 3) + 3)), y0 = a.eye - 2, y1 = a.mouth + 1, cy = (y0 + y1) / 2, hh = (y1 - y0) / 2 + 0.6;
  const mode = lv < 0.25 ? 1 : lv < 0.5 ? 2 : lv < 0.8 ? 3 : 4;
  for (let y = y0; y <= y1; y++) for (let x = a.ox - hw; x <= a.ox + hw; x++) {
    if (x < 0 || x >= W || y < PFX_TOP || y >= H) continue;
    const dx = (x - a.ox) / (hw + 0.5), dy = (y - cy) / hh;
    if (dx * dx + dy * dy + ((x * 7 + y * 3) % 5 === 0 ? 0.25 : 0) > 1) continue;
    const on = mode === 4 || (mode === 3 ? !(x % 2 === 1 && y % 2 === 1) : mode === 2 ? (x + y) % 2 === 0 : x % 2 === 0 && y % 2 === 0);
    if (on) pfxPx(c, x, y, (x * 5 + y * 3) % 7 === 0 ? '#343137' : '#0d0c10');
  }
  if (lv >= 0.8 && pfxTick(t, 10) % 23 !== 0) { // weiße Augen im schwarzen Gesicht, blinzeln gelegentlich
    const ew = a.tier === 's' ? 2 : 3, gz = [0, -1, 0, 1][pfxTick(t, 1.4) % 4];
    [a.eyeL, a.eyeR].forEach(ex => { pfxRect(c, ex - Math.floor(ew / 2), a.eye - 1, ew, ew, 'w'); if (ew === 3) pfxPx(c, ex + gz, a.eye, 'k'); });
  }
}

PFX_DEFS['atomic'] = {
  dur: PFX_ATOM.dur, line: 'Puuuuh … was für ein Knall! 😵‍💫', endAnim: 'look',
  pose(t, k) {
    const A = pfxAtomState(k.pet, k.g), P = PFX_ATOM; if (!A) return {};
    const u = t - A.hit, tr = pfxTick(t, 8) % 2, push = A.dir * 14;
    if (t < P.boom) return t < 0.3 ? {} : { nod: -1, armL: t > 1.1 ? 0.6 : 0, legL: t > 1.1 && tr ? 1 : 0, legR: t > 1.1 && !tr ? 1 : 0 }; // schaut zur Rakete, zittert
    if (u < 0) return { armL: 1, armR: 1, nod: 1, squash: t > A.hit - 0.25 ? 1 : 0 };                                                       // geblendet, duckt sich vor der Welle
    if (u < 0.6) return { dx: A.dir * Math.round(14 * pfxAtomEase(u / 0.35)), dy: -Math.round(pfxArc(t, A.hit, 0.6, 5)), armsUp: true, legL: 1, legR: 1, mood: 'surprised' }; // fliegt zurück
    if (t < P.fall) return { dx: push, squash: u < 0.8 ? 1 : 0, armL: 0.6, armR: 0.6, nod: 1, mood: 'surprised' };
    if (t < P.clear) { const ph = pfxAtomCough(t); return { dx: push, mood: 'sad', squash: ph >= 0 && ph < 0.6 ? 1 : 0, nod: ph >= 0 ? 1 : 0, armL: 0.3, armR: tr ? 1 : 0.4 }; } // hustet, wedelt Rauch weg
    if (t < P.shake) return { dx: Math.round(push * (1 - pfxAtomEase((t - P.clear) / 1.6))), mood: 'sad', turn: [0, -1, 0, 1][pfxTick(t, 1.4) % 4], armL: 0.3 };   // kommt zurück, schaut an sich herunter
    if (t < 12.3) return { turn: pfxTick(t, 14) % 2 ? 1 : -1, squash: pfxTick(t, 10) % 2, armL: 0.2, armR: 0.2 };                          // schüttelt den Ruß ab
    return { mood: 'tired', nod: 1 };
  },
  face(t) {
    const A = _pfx && _pfx.atom, P = PFX_ATOM, hit = A ? A.hit : 3;
    if (t < 0.3) return {};
    if (t < P.boom) return t < 1.2 ? { gazeY: -1, mouth: 'o', mouthOpen: 1 } : { gazeY: -1, mouth: 'wide', mouthOpen: 2 };
    if (t < hit + 0.9) return { lid: 1, mouth: 'wide', mouthOpen: 3 };
    if (t < P.fall + 0.6) return { lid: 0.5, mouth: 'o', mouthOpen: 2, gazeY: 1 };
    if (t < P.clear) return pfxAtomCough(t) >= 0 ? { lid: 1, mouth: 'wide', mouthOpen: 2 } : { lid: 0.5, mouth: 'frown' };
    if (t < P.shake) return { lid: pfxTick(t, 10) % 23 === 0 ? 1 : 0, mouth: 'frown', gazeX: [0, -1, 0, 1][pfxTick(t, 1.4) % 4] };
    if (t < 12.3) return { lid: 1, mouth: 'grin' };
    return { mouth: 'o', mouthOpen: 1 };
  },
  back(c, t, a) {
    const A = pfxAtomState(a.p, a.g), P = PFX_ATOM; if (!A) return;
    if (t >= 0.25 && t < P.boom && pfxTick(t, 4) % 2 === 0) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, '#e86a6a', 1, 0);                 // Alarm: roter Himmel pulsiert
    if (t >= 0.2 && t < P.boom) pfxAtomMissile(c, t, A);
    if (t >= P.boom + 0.2 && t < 4.4) pfxAtomGlow(c, t, A);                                                           // Feuerschein am Himmel
    pfxAtomMushroom(c, t, A);
    pfxAtomSmoke(c, t);
    if (t >= P.wave + 0.4 && t < 10) pfxDither(c, A.tx - 9, GROUND + 2, 19, 2, t < 6 ? '#ff9a3c' : '#8a3a24', t < 8.5 ? 2 : 1, 0);   // glühender Boden am Einschlag, kühlt ab
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const A = pfxAtomState(a.p, a.g), P = PFX_ATOM; if (!A) return;
    while (A.said < PFX_ATOM_SAY.length && t >= PFX_ATOM_SAY[A.said][0]) { petSay([PFX_ATOM_SAY[A.said][1], null], true); A.said++; }
    if (!A.vib && t >= A.hit) { A.vib = true; if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate([60, 40, 160]); } catch (e) { logErr('atomic:vib', e); } } }
    if (t >= 0.3 && t < P.boom) { // Warnung
      if (pfxTick(t, 6) % 2 === 0) pfxRingBorder(c, 'r', pfxTick(t, 6));
      if (t >= 0.4 && pfxTick(t, 5) % 3 !== 2) pfxText(c, 'ALARM', 30, 12, 'r', 'w');
    }
    if (t >= 0.5 && t < P.boom) { const sp = pfxSpot(a, 9, 11, -A.dir, 1); pfxBubble(c, sp.x, sp.y, '!', 'r', clamp((t - 0.5) / 0.2, 0, 1)); }
    pfxAtomDust(c, t, A); pfxAtomRing(c, t, A); pfxAtomDebris(c, t, A);
    const ph = pfxAtomCough(t);
    if (ph >= 0) { const spr = ph < 0.34 ? PFX_SPRITES.puffA : ph < 0.67 ? PFX_SPRITES.puffB : PFX_SPRITES.puffC; pfxSprTint(c, spr, a.ox - 2 - (spr === PFX_SPRITES.puffB ? 1 : 0), a.mouth - 2 - Math.round(ph * 8), 'S'); } // Hustenwölkchen
    pfxAtomEmbers(c, t);
    const lv = pfxAtomSootLv(t); if (lv > 0) pfxAtomSoot(c, t, a, lv);
    if (t >= 8.0 && t < P.shake + 1.2) for (let i = 0; i < 3; i++) { // Rauchfähnchen vom Kopf
      const k = (t * 0.8 + i / 3) % 1, y = a.top - 1 - Math.round(k * 10);
      if (y >= PFX_TOP && (pfxTick(t, 6) + i) % 3) pfxPx(c, a.ox + (i - 1) * 2 + Math.round(Math.sin(t * 3 + i)), y, i % 2 ? 's' : 'S');
    }
    if (t >= P.shake && t < 12.4) for (let i = 0; i < 12; i++) { // Rußbrösel fallen vom Gesicht
      const u = t - P.shake, x = a.ox + Math.round((i - 5.5) * 1.1), y = a.eye + Math.round(u * (8 + (i % 4) * 4) + (i % 3));
      if (y < GROUND + 1) pfxPx(c, x, y, i % 2 ? '#343137' : '#0d0c10');
    }
    const fl = pfxAtomFlash(t); // Blitz zuletzt, liegt über allem
    if (fl >= 4) pfxRect(c, 0, PFX_TOP, W, H - PFX_TOP, 'w'); else if (fl) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, fl >= 3 ? 'w' : 'Y', fl, 0);
  }
};
