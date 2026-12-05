/* ==========================================================================
   DEV PIXEL-FX · gemeinsames Toolkit + Laufzeit für Pixelmon-Animationen und -Reaktionen

   Grundidee: Effekte zeichnen NATIV im 80×64-LCD-Raster, mitten in render() (34-lcd.js),
   über zwei Hooks:  pfxLayer(ctx,'back',…) hinter dem Pixelmon, pfxLayer(ctx,'front',…) davor.
   Dadurch sind automatisch richtig:
     · Pixelraster (dasselbe wie die Monster-Sprites, keine krummen Skalierungen)
     · Clip an den runden LCD-Ecken, Scrollen, Resize, Ei-/Konsolenform (kein Overlay nötig)
     · LCD-Farbmodus (alle Farben laufen über P/R → C())
   Alle Positionen kommen aus der ECHTEN Geometrie des gezeichneten Monsters (speciesGeo + ox/oy
   des aktuellen Frames) – jede Linie, Stufe und Größe passt.

   Verhalten (Posen, Requisiten) liegt in PFX_DEFS[id]; Metadaten (kind, Titel, Tags, Trigger,
   Gewicht, Cooldown) liegen im Katalog DEV_PIXEL_CONTENT (98-dev-pixel-content.js).
   ========================================================================== */
let _pfx = null;
const _pfxCooldown = {};
/* Display-Raster 80×64: Menüleiste = Zeilen 0–7, Trennlinie = Zeile 8 → Zeichenfläche der Effekte beginnt bei y = PFX_TOP = 9 (NICHT 10!),
   reicht bis y = H − 1 = 63. Volle Flächen: pfxRect/pfxDither(c, 0, PFX_TOP, W, H − PFX_TOP, …). Nie eine nackte 9/10 als Obergrenze schreiben. */
const PFX_TOP = 9;
const PFX_DEFS = {};
const PFX_FACE_KEYS = ['gazeX', 'gazeY', 'lid', 'wink', 'mouth', 'mouthOpen', 'cheek', 'cheekCol', 'nose']; // Gesichtsteile, die pose() liefern darf (v3.130)   // Verhalten je Katalog-ID (Reaktionen: 99-dev-pixel-reactions.js)

/* ---------- Palette: ausschließlich App-Farben (LCD-Modus mappt sie automatisch) ---------- */
const PFX_PAL = {
  k: '#1a1030', w: '#ffffff', y: '#ffe14f', Y: '#fff6c8', o: '#ff9a3c', r: '#ff3d3d', p: '#ff5ca8', P: '#ff8fa3',
  b: '#3fa9ff', c: '#cfe9ff', C: '#7ad3ff', g: '#3fbf55', G: '#a8f58a', s: '#c9c9d9', S: '#8a8aa0', u: '#9b6cff', n: '#8a5a2a'
};

/* ---------- Kleine Helfer ---------- */
function pfxRng(seed) { // deterministisch (mulberry32) – reproduzierbare Tests
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function pfxElapsed(st) { return (performance.now() - st.t0) / 1000 * (st.speed || 1); } // Sekunden im Tempo des Verhaltens (speed > 1 = schneller, Unruhig-Modus)
function pfxTick(t, fps = 12) { return Math.floor(Math.max(0, t) * fps); } // „auf Zweien“: ruckelt wie echte Pixel-Animation
function pfxArc(t, t0, len, h) { // Sprungbogen 0…h (positiv = nach oben); außerhalb [t0,t0+len] → 0
  const k = (t - t0) / len; return k <= 0 || k >= 1 ? 0 : 4 * h * k * (1 - k);
}
function pfxReduced() {
  try {
    const sys = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (sys) return {all: true, petIdle: true, uiTrans: true, particles: true, screenShake: true, combatFx: true, destruction: true, saver3d: true, tv: true};
    const s = (typeof S !== 'undefined' && S.settings) || {};
    return {
      all: false,
      petIdle: s.m_petIdle === false,
      uiTrans: s.m_uiTrans === false,
      particles: s.m_particles === false,
      screenShake: s.m_screenShake === false,
      combatFx: s.m_combatFx === false,
      destruction: s.m_destruction === false,
      saver3d: s.m_3dSaver === false,
      tv: s.m_tv === false,
    };
  } catch (e) { logErr('pfx:reduced', e); return {all: false, petIdle: false, uiTrans: false, particles: false, screenShake: false, combatFx: false, destruction: false, saver3d: false, tv: false}; }
}
function pfxReducedAny() { const r = pfxReduced(); return r.all || r.petIdle || r.uiTrans || r.particles || r.screenShake || r.combatFx || r.destruction || r.saver3d || r.tv; }
const pfxPx = (c, x, y, col) => P(c, x, y, PFX_PAL[col] || col);
const pfxRect = (c, x, y, w, h, col) => R(c, x, y, w, h, PFX_PAL[col] || col);

/* Sprite aus Textzeilen; '.' = leer, jedes andere Zeichen = PFX_PAL-Farbe */
function pfxSpr(c, rows, x, y, flip = false) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) {
      const ch = row[flip ? row.length - 1 - i : i];
      if (ch !== '.' && PFX_PAL[ch]) pfxPx(c, x + i, y + j, ch);
    }
  }
}

/* Eigene 3×5-Schrift (Großbuchstaben), mit weißem Rand, damit sie auf jedem Hintergrund lesbar ist */
const PFX_GLYPH = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'], '?': ['##.', '..#', '.#.', '...', '.#.'], '.': ['...', '...', '...', '...', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'], z: ['###', '..#', '.#.', '#..', '###'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'], U: ['#.#', '#.#', '#.#', '#.#', '###'], M: ['#.#', '###', '###', '#.#', '#.#'],
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
  3: ['###', '..#', '###', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '###'], C: ['.##', '#..', '#..', '#..', '.##'], L: ['#..', '#..', '#..', '#..', '###'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'], B: ['##.', '#.#', '##.', '#.#', '##.'], G: ['.##', '#..', '#.#', '#.#', '.##'],
  F: ['###', '#..', '##.', '#..', '#..'], K: ['#.#', '##.', '#..', '##.', '#.#'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], E: ['###', '#..', '##.', '#..', '###'], N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'], ' ': ['.', '.', '.', '.', '.']
};
function pfxText(c, s, x, y, col = 'k', halo = 'w') {
  const glyphs = [...s].map(ch => PFX_GLYPH[ch] || PFX_GLYPH[' ']);
  const draw = (ox, oy, color) => {
    let cx = x + ox;
    for (const g of glyphs) { for (let j = 0; j < 5; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i] === '#') pfxPx(c, cx + i, y + j + oy, color); cx += g[0].length + 1; }
  };
  if (halo) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => draw(a, b, halo));
  draw(0, 0, col);
  return glyphs.reduce((w, g) => w + g[0].length + 1, 0) - 1;
}

/* ---------- Geometrie: alles aus dem echten Monster ableiten ---------- */
function pfxAnchor(p, g, ox, oy) {
  const h = g.bottom - g.top;
  return {
    p, g, ox, oy, h,
    tier: h <= 18 ? 's' : h <= 30 ? 'm' : 'l',          // Größenklasse (Stufe 1–3 klein … Endstufen groß)
    top: oy + g.top, eye: oy + g.eyeY, feet: oy + g.bottom,
    left: ox - g.brx, right: ox + g.brx,
    mouth: oy + g.eyeY + (g.s >= 4 || p.stage >= 4 ? 5 : 3),
    nose: oy + faceNoseY(g.eyeY, g.s >= 4 || p.stage >= 4),       // Nasenpunkt (Gesichtsmitte), x = ox (+ Kopfdrehung über pfxFace)
    clown: !!(p.equip && (p.equip.face === 'clownnase' || p.equip.costume === 'k_clown')), // auffällige rote Nase vorhanden
    trunk: p.line === 'elefant',                                 // Rüssel statt Nase
    eyeL: ox - g.eyeX, eyeR: ox + g.eyeX,
    hand: oy + g.armY
  };
}
/* Platz für Sprechblasen & Symbole: bevorzugt über dem Kopf, sonst seitlich – immer innerhalb des Displays */
function pfxSpot(a, w, h, side = 1, lift = 2) {
  const minY = PFX_TOP;                                          // unter der Menüleiste
  let x = a.ox + side * (a.g.rx + 1) - (side < 0 ? w : 0), y = a.top - h - lift;
  if (y < minY) { y = Math.max(minY, a.top + 1); x = a.ox + side * (a.g.rx + 3) - (side < 0 ? w : 0); }
  return { x: clamp(Math.round(x), 1, W - w - 1), y: Math.round(y) };
}

/* ---------- Wiederverwendbare Requisiten ---------- */
const PFX_SPRITES = {
  heart: ['.kk.kk.', 'kpwkppk', 'kpppppk', '.kpppk.', '..kpk..', '...k...'],
  heartS: ['.k.k.', 'kpkpk', 'kppwk', '.kpk.', '..k..'],
  drop: ['..k..', '.kCk.', 'kCwCk', 'kCCCk', '.kkk.'],
  anger: ['rr..rr', 'r....r', '......', '......', 'r....r', 'rr..rr'],
  sparkleL: ['..Y..', '..y..', 'YywyY', '..y..', '..Y..'],
  sparkleS: ['.y.', 'ywy', '.y.'],
  star: ['..y..', '.yYy.', 'yYwYy', '.yYy.', '.y.y.'],
  puffA: ['.SS.', 'SwwS', '.SS.'],
  puffB: ['.SwwS.', 'SwwwwS', '.SwwS.'],
  puffC: ['S..S', '....', 'S..S'],
  steam: ['.S.', 'SwS', '.S.']
};
/* Sprechblase mit 3×5-Symbol; pop = 0…1 lässt sie aufpoppen (Mini → voll) */
const PFX_BUBBLE_BODY = [
  '..kkkkk..', '.kwwwwwk.', 'kwwwwwwwk', 'kwwwwwwwk', 'kwwwwwwwk', 'kwwwwwwwk', 'kwwwwwwwk', '.kwwwwwk.', '..kkkkk..'
];
function pfxBubble(c, x, y, glyph, col = 'r', pop = 1, tail = -1) {
  if (pop <= 0) return;
  if (pop < 0.5) { pfxRect(c, x + 3, y + 3, 3, 3, 'k'); pfxRect(c, x + 4, y + 4, 1, 1, 'w'); return; } // Aufpopp-Frame
  pfxSpr(c, PFX_BUBBLE_BODY, x, y);
  if (tail !== 0) { // kleiner Zipfel nach unten, zeigt zum Monster
    const tx = tail < 0 ? x + 2 : x + 6;
    pfxPx(c, tx, y + 8, 'w'); pfxPx(c, tx, y + 9, 'w'); pfxPx(c, tx - 1, y + 9, 'k'); pfxPx(c, tx + 1, y + 9, 'k'); pfxPx(c, tx, y + 10, 'k');
  }
  if (glyph === 'heart') return pfxHeartGlyph(c, x, y);
  const g = PFX_GLYPH[glyph];
  if (g) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j][i] === '#') pfxPx(c, x + 3 + i, y + 2 + j, col);
}
function pfxHeartGlyph(c, x, y) { // Herz-Symbol für die Blase
  pfxRect(c, x + 2, y + 2, 2, 1, 'p'); pfxRect(c, x + 5, y + 2, 2, 1, 'p'); pfxRect(c, x + 2, y + 3, 5, 2, 'p'); pfxRect(c, x + 3, y + 5, 3, 1, 'p'); pfxPx(c, x + 4, y + 6, 'p');
}
function pfxDust(c, x, y, k, side = 1) { // k = 0…2: Staubwölkchen am Boden
  const spr = [PFX_SPRITES.puffA, PFX_SPRITES.puffB, PFX_SPRITES.puffC][clamp(k, 0, 2)];
  pfxSpr(c, spr, Math.round(x + side * (k * 2)), Math.round(y - spr.length + 1 - (k > 0 ? 1 : 0)), side < 0);
}
function pfxShadow(c, a, lift) { // Schlagschatten auf dem Boden: schrumpft beim Abheben (gedithert, damit es auf jedem Hintergrund passt)
  const half = Math.max(2, a.g.brx - Math.round(lift / 2));
  for (let i = -half; i <= half; i++) if ((i + a.ox) % 2 === 0 || half > a.g.brx - 2) pfxPx(c, a.ox + i, GROUND, 'k');
}
function pfxSprTint(c, rows, x, y, ch, flip = false) { // Sprite einfarbig (z. B. Noten in wechselnden Farben)
  pfxSpr(c, rows.map(r => r.replace(/[^.]/g, ch)), x, y, flip);
}
function pfxDither(c, x, y, w, h, col, mode, tk = 0) { // Pixel-Abdunklung/-Tönung ohne Alpha: 1 = Viertel, 2 = Hälfte, 3 = Dreiviertel
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const ax = x + i, ay = y + j, m = mode === 1 ? (ax + tk) % 2 === 0 && ay % 2 === 0 : mode === 2 ? (ax + ay + tk) % 2 === 0 : !((ax + tk) % 2 === 1 && ay % 2 === 1);
    if (m) pfxPx(c, ax, ay, col);
  }
}
function pfxPop(t, t0, rise = 3) { return t < t0 ? rise + 1 : Math.max(0, rise - Math.floor((t - t0) * 14)); } // Auftauch-Versatz in Pixeln (0 = fertig)
function pfxRingBorder(c, col, tk) { // rotes Dither-Fenster am LCD-Rand (Wut/Alarm) – 1-Pixel-Raster, ohne Alpha
  for (let i = 0; i < W; i++) for (let j = 0; j < 2; j++) { if ((i + j + tk) % 2 === 0) { pfxPx(c, i, 9 + j, col); pfxPx(c, i, H - 1 - j, col); } }
  for (let j = 9; j < H; j++) for (let i = 0; i < 2; i++) { if ((j + i + tk) % 2 === 0) { pfxPx(c, i, j, col); pfxPx(c, W - 1 - i, j, col); } }
}

/* ---------- Pose-Brücke: liefert dem LCD-Renderer Verschiebung/Gesicht/Arme ---------- */
function pfxPose(def, elapsed, pet, geo) {
  const t = Math.max(0, elapsed), g = geo || speciesGeo(pet.stage, pet.line);
  const oy0 = GROUND - g.bottom, room = Math.max(0, oy0 + g.top - PFX_TOP - 1); // Luft über dem Kopf (Menüleiste frei lassen, 1 Zeile Abstand fürs Monster)
  const out = Object.assign({ dx: 0, dy: 0, mood: null, squash: 0, armsUp: false, step: false }, def.pose ? def.pose(t, { pet, g, room, big: pet.stage >= 4 }) : {});
  if (def.face) { try { Object.assign(out, def.face(t, out)); } catch (e) { logErr('pfx:face', e); } } // v3.130 Gesichtsteile
  def._last = out;
  const red = typeof pfxReduced === 'function' && pfxReduced(); const idle = red && (red.all || red.petIdle);
  if (idle) { out.dx = 0; out.dy = 0; out.squash = 0; out.rot = 0; }
  out.dy = Math.max(-room, out.dy);                                  // nie in die Menüleiste springen
  const half = def.reach ? Math.max(g.brx, g.rx) : g.brx, minX = def.reach ? half + 1 : g.brx + 4, maxX = def.reach ? 79 - half - 1 : 76 - g.brx; // reach: bis an die Display-Wand (Gehäuse-Effekte)
  out.dx = clamp(Math.round(pet.x) + Math.round(out.dx), minX, maxX) - Math.round(pet.x);
  out.dx = Math.round(out.dx); out.dy = Math.round(out.dy);
  return out;
}

/* Liegepose (pose.rot ≠ 0): gemeinsame Geometrie für render() und die Effekte.
   k = 0 (steht) … 1 (liegt). Drehpunkt = Körpermitte; liegend sitzt die Körperkante auf dem Boden und das Monster bleibt im Display. */
function pfxLie(g, ox, k) {
  const hh = (g.bottom - g.top) / 2, half = Math.max(g.rx, g.brx), mid = (g.top + g.bottom) / 2, base = GROUND - g.bottom;
  const lo = Math.min(Math.ceil(hh) + 1, 40), hi = Math.max(79 - Math.ceil(hh), 40);
  return { hh, half, mid, cx: Math.round(ox + (clamp(ox, lo, hi) - ox) * k), cy: Math.round((base + mid) + ((GROUND - half) - (base + mid)) * k) };
}

/* ---------- Laufzeit ---------- */
function pfxActive() { return !!_pfx; }
function pfxCanRun() {
  const p = S.pet;
  return !!(p && !p.dead && p.stage > 0 && S.ui.tab === 'pet' && !(p.sleeping || p.lightOff) && mode === 'normal' && !S.petPause && !S.trip && !S.walk && !S.focus && !(typeof snkActive === 'function' && snkActive()));
}
/* opts.source: 'dev' = manueller Test (Standard) · 'game' = automatischer Auslöser (später; hier bewusst nicht verdrahtet) */
function pfxStart(id, opts = {}) {
  const def = PFX_DEFS[id]; if (!def) return false;
  if (opts.source !== 'game' && !S.dev) { toast('Nur im Entwicklermodus.'); return false; }
  if (S.walk) { toast('🌀 Während des Spaziergangs ruhen die DEV-Animationen – erst das magische Tor schließen.'); return false; }
  if (!pfxCanRun()) { toast('Dafür braucht es ein wach geschlüpftes Pixelmonster im Pixel-Reiter.'); return false; }
  if (typeof devAnyAnimationActive === 'function' && devAnyAnimationActive()) { toast('Bitte erst die laufende Animation beenden.'); return false; }
  if (_pfx && _pfx.source === 'game') pfxEnd('interrupt'); // automatisches Pixelmon-Leben macht Platz (DEV-Test oder neues Spielverhalten)
  const st = { id, def, t0: performance.now(), dur: def.dur * 1000, raf: 0, source: opts.source || 'dev', pose: null, speed: opts.speed > 0 ? opts.speed : 1 };
  st.onKey = e => { if (e.key === 'Escape' && _pfx === st) { e.preventDefault(); pfxEnd('abort'); toast('Animation beendet.'); } };
  document.addEventListener('keydown', st.onKey);
  _pfx = st;
  if (def.pose) { st.pose = { kind: id, t0: st.t0, owner: st }; _devPetPose = st.pose; }
  if (typeof pfxSound === 'function') pfxSound(st); else if (def.sound) sfx(def.sound); // geplante Geräusche je Verhalten (99-pixel-life.js)
  st.raf = requestAnimationFrame(pfxWatch);
  return true;
}
function pfxWatch() {
  const st = _pfx; if (!st) return;
  if (!pfxCanRun()) return pfxEnd('state');
  if (st.source === 'game' && typeof devAnyAnimationActive === 'function' && devAnyAnimationActive()) return pfxEnd('interrupt'); // DEV-Display-Effekt gestartet
  if (pfxElapsed(st) * 1000 > st.dur) return pfxEnd('done');
  st.raf = requestAnimationFrame(pfxWatch);
}
function pfxEnd(reason) {
  const st = _pfx; if (!st) return;
  _pfx = null;
  cancelAnimationFrame(st.raf);
  document.removeEventListener('keydown', st.onKey);
  if (st.pose && _devPetPose === st.pose) _devPetPose = null;     // nur die eigene Pose zurücknehmen
  if (st.def.cleanup) { try { st.def.cleanup(st); } catch (e) { logErr('pfx:cleanup:' + st.id, e); } } // Effekt räumt DOM/Overlays weg
  if (typeof lifeEnded === 'function') lifeEnded(st, reason);     // Sounds stoppen, Spur freigeben
  if (reason === 'done' && (st.line || st.def.line) && S.pet && !S.pet.dead) { anim = { type: st.def.endAnim || 'happy', t0: now(), idle: true, _lv: 1 }; petSay([st.line || (typeof pfxSceneLine === 'function' ? pfxSceneLine(st.id) : '') || st.def.line, null], true); } // st.line: Schlusssatz je Lauf (z. B. je Fernsehvideo) // _lv: nicht erneut umleiten
}
/* Hook aus render(): ctx = LCD-Kontext, (ox,oy) = Position des Monsters in genau diesem Frame */
function pfxLayer(ctx, layer, p, g, ox, oy) {
  const st = _pfx; if (!st || !p) return;
  const fn = st.def[layer]; if (!fn) return;
  try { fn(ctx, pfxElapsed(st), pfxAnchor(p, g, ox, oy)); }
  catch (e) { logErr('pfx:' + st.id + ':' + layer, e); pfxEnd('error'); }
}

/* v3.169: oberste Ebene, wird NACH der Menüleiste und nach allen render()-Aufsätzen (Upgrades, Spielzeug, Besucher) gezeichnet: Bildschirm flackert/geht aus. Optional: def.top(ctx, t) */
function pfxTopLayer(ctx) {
  const st = _pfx; if (!st || !st.def.top) return;
  try { st.def.top(ctx, pfxElapsed(st)); }
  catch (e) { logErr('pfx:' + st.id + ':top', e); pfxEnd('error'); }
}

/* v3.170: Tipp aufs LCD während eines Effekts (Hook aus onLcdDown in 34-lcd.js). Optional: def.tap(pt, t, st) → true = Tipp verbraucht (z. B. OK/ABBRECHEN bei „illuminati“) */
function pfxTap(pt) {
  const st = _pfx; if (!st || !st.def.tap) return false;
  try { return !!st.def.tap(pt, pfxElapsed(st), st); }
  catch (e) { logErr('pfx:' + st.id + ':tap', e); return false; }
}

/* ---------- Vorbereitung für später: Auswahl von Animationen/Reaktionen nach Auslöser ----------
   Reine Auswahl-Logik (ohne Spielanbindung). Der Katalog liefert trigger/weight/cooldown/priority. */
function pfxCandidates(trigger, kind) {
  const t = Date.now();
  return DEV_PIXEL_CONTENT.filter(it => it.runner === 'pfx' && PFX_DEFS[it.handler] && (!kind || it.kind === kind) &&
    (it.trigger || []).includes(trigger) && (_pfxCooldown[it.id] || 0) <= t);
}
function pfxPick(trigger, kind, rnd = Math.random) {
  const list = pfxCandidates(trigger, kind); if (!list.length) return null;
  const top = Math.max(...list.map(it => it.priority || 0)), pool = list.filter(it => (it.priority || 0) === top);
  let r = rnd() * pool.reduce((s, it) => s + (it.weight || 1), 0);
  for (const it of pool) { r -= it.weight || 1; if (r <= 0) return it; }
  return pool[pool.length - 1];
}
function pfxMarkPlayed(id) { const it = devPixelContentById(id); if (it) _pfxCooldown[id] = Date.now() + (it.cooldown || 0) * 1000; }


/* Mehrfach-Hüpfer: n Sprünge à len Sekunden ab t0 → { air (px nach oben), idx, local (0…1 im Sprung) } */
function pfxHops(t, t0, n, len, h) {
  const k = (t - t0) / len;
  if (k < 0 || k >= n) return { air: 0, idx: -1, local: 0 };
  const idx = Math.floor(k), local = k - idx;
  return { air: 4 * h * local * (1 - local), idx, local };
}
/* Standard-Hintergrundlayer: Bodenschatten, der beim Abheben schrumpft */
function pfxBackShadow(c, t, a) { pfxShadow(c, a, Math.max(0, GROUND - a.feet)); }
