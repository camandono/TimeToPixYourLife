/* ================= 8 WESEN – jeweils 10 sichtbar verschiedene Entwicklungsstufen ================= */

// Basis-Wesen: glut = Drache · welle = Qualle · spross = Pilzwesen · funke = Alien · schatten = Geist · kristall = Kristallwesen
// Weitere Wesen: Mondfuchs · Mega-Roboter (definiert in 78-wesen-fuchs-robo.js) · Dino · Häufchen (definiert in 78-wesen-urzeit-haufen.js)
// Interne Kennungen bleiben (alte Spielstände funktionieren weiter):
// Alle Wesen liefern dieselben Ankerpunkte (top, eyeX/eyeY, neckY, brx/bry, armY, bottom) – so passt jedes Item.
function polyFill(buf, pts, c) {
  const ys = pts.map(p => p[1]); const y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y + .5 && by > y + .5) || (by <= y + .5 && ay > y + .5)) xs.push(ax + (y + .5 - ay) / (by - ay) * (bx - ax)); }
    xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]) - (xs[k + 1] - xs[k] > 0 ? 0 : 1); x++) buf.set(x, y, c); }
}
const dith = (x, y) => (x + y) % 2 === 0;
// Gemeinsames Gesicht mit Stil je Wesen
function speciesFace(face, g, K, s, o, style) {
  const ex = g.eyeX, ey0 = g.eyeY + (o.squash || 0), big = s >= 4, mood = o.mood || 'idle', E = K.eye; const MC = '#5a1a2a';
  const custom = E !== '#1a1030'; // v3.168: gewählte Augenfarbe gilt auch bei Alien/Geist/Leucht-Augen und füllt das ganze Auge (kein zweiter weißer Punkt)
  const EC = style === 'glow' ? (custom ? E : '#7ae0ff') : (style === 'alien' || style === 'ghost') ? (custom ? E : '#0b0820') : E;
  let ey = ey0; // v3.130 Gesichtsteile: Blick (gazeX/gazeY), Lider (lid, wink), Mund (mouth, mouthOpen), Wangen (cheek), Nase (nose) – siehe faceParts()
  const gx = Math.max(-1, Math.min(1, Math.round(o.gazeX || 0))), gy = Math.max(-1, Math.min(1, Math.round(o.gazeY || 0)));
  const iris = custom ? shade(E, 0.3) : s >= 8 ? K.acc : shade('#3a3a8a', 0.25);
  const open = x => {
    if (style === 'alien') { const h = big ? 4 : 3; face.rect(x - 1, ey - 1, 3, h, EC); face.set(x + (x < 0 ? -2 : 2), ey, EC); face.set(x + (x < 0 ? -2 : 2), ey + 1, EC); face.set(x - (x < 0 ? 0 : 1), ey - 1, '#ffffff'); if (s >= 6) face.set(x + (x < 0 ? 0 : 0), ey + h - 2, K.acc); return; }
    if (style === 'ghost') { const h = big ? 4 : 3; face.rect(x - 1, ey - 1, big ? 3 : 2, h, custom ? E : '#2a1d4a'); face.set(x - 1, ey - 1, '#6a5a9a'); if (s >= 7) face.set(x, ey + h - 2, K.acc); return; }
    if (style === 'glow') { const c = custom ? E : s >= 10 ? '#ffe14f' : '#7ae0ff'; face.rect(x - 1, ey, 2, 2, c); face.set(x - 1, ey, '#ffffff'); face.set(x - 2, ey + 1, shade(c, -.3)); face.set(x + 1, ey + 1, shade(c, -.3)); return; }
    if (style === 'gem') { face.set(x, ey - 1, E); face.rect(x - 1, ey, 3, big ? 2 : 1, E); face.set(x, ey + (big ? 2 : 1), E); face.set(x - 1, ey, '#ffffff'); if (s >= 6) face.set(x + 1, ey + 1, K.acc); return; }
    if (big) { face.rect(x - 1, ey - 1, 3, 3, E); face.set(x - 1, ey - 1, '#ffffff'); if (!custom) face.set(x, ey - 1, '#ffffff'); face.rect(x - 1, ey + 2, 3, 1, iris); face.set(x + 1, ey + 1, iris); if (s >= 6 && style !== 'dot') { face.set(x - 2, ey - 2, E); face.set(x + 2, ey - 2, E); } }
    else if (s >= 2) { face.rect(x, ey, 2, 2, E); if (!custom) face.set(x, ey, '#ffffff'); } else face.set(x, ey, E);
  };
  const eyesAt = style === 'alien' && s >= 3 ? [[-1, 0], [1, 0], [0, -1]] : [[-1, 0], [1, 0]];
  for (const [sg, up] of eyesAt) { const shut = o.blink || (o.lid || 0) >= 0.85 || o.wink === sg, half = !shut && (o.lid || 0) >= 0.4, look = !shut && !half && mood !== 'sleep' && mood !== 'dead' && mood !== 'happy';
    const x = (up ? 0 : sg * ex - (big ? 0 : (sg < 0 ? 1 : 0))) + (look ? gx : 0); ey = ey0 + (look ? gy : 0); const yo = up ? -(big ? 5 : 3) : 0;
    if (up) { // drittes Alien-Auge (kleiner)
      if (mood === 'sleep' || shut || mood === 'dead') face.rect(-1, ey + yo + 1, 3, 1, '#0b0820'); else { face.rect(-1, ey + yo, 3, 2, '#0b0820'); face.set(-1, ey + yo, '#ffffff'); } continue; }
    if (mood === 'dead') { face.set(x - 1, ey - 1, E); face.set(x + 1, ey + 1, E); face.set(x, ey, E); face.set(x + 1, ey - 1, E); face.set(x - 1, ey + 1, E); }
    else if (shut || mood === 'sleep') face.rect(x - (big ? 1 : 0), ey + 1, big ? 3 : 2, 1, EC);
    else if (half) { face.rect(x - (big ? 1 : 0), ey + 1, big ? 3 : 2, 1, EC); face.set(x, ey + 2, style === 'glow' ? '#7ae0ff' : E); if (big) face.set(x + gx, ey + 2, E); } // halb geschlossen
    else if (mood === 'happy') { const c = EC; face.set(x - 1, ey + 1, c); face.set(x, ey, c); face.set(x + 1, ey + 1, c); }
    else if (mood === 'sick') { face.set(x - 1, ey, E); face.set(x, ey + 1, E); face.set(x + 1, ey, E); face.set(x, ey - 1, '#7ae07a'); }
    else if (mood === 'tired') { face.rect(x - (big ? 1 : 0), ey + 1, big ? 3 : 2, 1, E); face.set(x, ey + 2, E); }
    else if (mood === 'sad') { open(x); face.set(x, ey - 2, E); face.set(x + sg * -1, ey + 3, '#7ac8ff'); }
    else if (mood === 'surprised') { // weit aufgerissen: hohes dunkles Auge mit winzigem weißen Punkt, Brauen hoch
      const c = EC, h = big ? 4 : 3;
      face.rect(x - 1, ey - 2, big ? 3 : 2, h, c); face.set(x - (big ? 0 : 0), ey - 1, '#ffffff'); face.set(x + sg * -1, ey - 4, c); face.set(x, ey - 4, c); }
    else if (mood === 'angry') { // offenes Auge + schräge Braue zur Nase hin
      open(x); const c = EC;
      face.set(x - sg, ey - 3, c); face.set(x, ey - 2, c); face.set(x + sg, ey - 1, c); }
    else if (mood === 'cry') { // Auge halb zu, Tränenspur
      const c = EC;
      face.rect(x - (big ? 1 : 0), ey + 1, big ? 3 : 2, 1, c); face.set(x, ey + 2, '#7ac8ff'); face.set(x, ey + 3, '#7ac8ff'); face.set(x + sg, ey + 4, '#bfe8ff'); }
    else open(x);
  }
  ey = ey0; const my = ey + (big ? 5 : 3) + (style === 'alien' && big ? 1 : 0);
  faceParts(face, o, ex, ey, my, big, style);
  if (o.mouth) { if (style === 'glow') { if (o.mouth !== 'flat' && o.mouth !== 'smile') face.rect(-1, my - 1, 3, 1, '#7ae0ff'); return; } faceMouth(face, o.mouth, o.mouthOpen || 1, my, big, MC); return; }
  if (style === 'glow') { if (mood === 'chomp' || mood === 'yawn' || mood === 'eat') face.rect(-1, my - 1, 3, 1, '#7ae0ff'); return; }
  if (style === 'ghost' && mood !== 'happy' && mood !== 'eat' && mood !== 'chomp' && mood !== 'yawn' && mood !== 'dead' && mood !== 'angry' && mood !== 'surprised') { face.ell(0, my + 1, big ? 1 : 0.6, big ? 1.4 : 1, '#2a1d4a'); }
  else if (mood === 'happy' || mood === 'eat') { face.rect(-1, my, 3, 1, MC); face.rect(-1, my + 1, 3, 1, big ? '#ff6a8a' : MC); }
  else if (mood === 'chomp' || mood === 'yawn') { face.rect(-2, my, 5, mood === 'yawn' ? 3 : 2, MC); if (mood === 'chomp') { face.set(-1, my, '#ffffff'); face.set(1, my, '#ffffff'); } else face.set(0, my + 2, '#ff6a8a'); }
  else if (mood === 'sad' || mood === 'sick' || mood === 'cry') { face.set(-1, my + 1, MC); face.set(0, my, MC); face.set(1, my + 1, MC); }
  else if (mood === 'surprised') { face.rect(-1, my, 3, 2, MC); face.set(0, my + 1, '#ff6a8a'); }
  else if (mood === 'angry') { face.rect(-2, my, 5, 2, MC); face.set(-1, my, '#ffffff'); face.set(1, my, '#ffffff'); face.set(0, my + 1, '#ffffff'); }
  else if (mood === 'hungry') { face.ell(0, my + 1, 1, 1, MC); face.set(0, my + 2, '#7ac8ff'); }
  else if (mood !== 'dead') { if (big) { face.set(-2, my, MC); face.set(-1, my + 1, MC); face.set(0, my, MC); face.set(1, my + 1, MC); face.set(2, my, MC); if (style === 'fang') face.set(1, my + 2, '#ffffff'); } else { face.set(-1, my, MC); face.set(0, my + 1, MC); face.set(1, my, MC); } }
  if (K.blush && !o.cheek && mood !== 'dead' && mood !== 'sick' && style !== 'alien') for (const sg of [-1, 1]) { face.set(sg * (ex + 2), my - 1, '#ff8fa3'); if (big) face.set(sg * (ex + 3), my - 1, '#ff8fa3'); }
}
/* v3.130 – Gesichtsteile für Reaktionen/Szenen (alle Linien, alle Stufen). Alle Werte optional, ohne Wert sieht das Monster aus wie vorher.
   gazeX/gazeY −1…1 Blickrichtung (Augen wandern 1 px, Kopf bleibt) · lid 0…1 (≥0,4 halb, ≥0,85 zu) · wink −1/1 ein Auge zu
   mouth: 'o' | 'wide' | 'smile' | 'grin' | 'flat' | 'frown' | 'whistle' | 'tongue' (mouthOpen 1…3 für 'o'/'wide')
   cheek: 1 | 2 (Röte), cheekCol 'hot' = kräftiges Rot · nose: 'sniff' | 'scrunch' | 'red' | 'drip' (Nasenpunkt: faceNoseY) */
function faceNoseY(eyeY, big) { return eyeY + (big ? 3 : 2); }
function faceParts(face, o, ex, ey, my, big, style) {
  if (o.cheek) { const c = o.cheekCol === 'hot' ? '#ff4a5a' : '#ff8fa3';
    for (const sg of [-1, 1]) { face.set(sg * (ex + 2), my - 1, c); if (big || o.cheek > 1) face.set(sg * (ex + 3), my - 1, c); if (o.cheek > 1) { face.set(sg * (ex + 2), my - 2, c); if (big) face.set(sg * (ex + 3), my, c); } } }
  if (!o.nose || style === 'glow') return;
  const ny = faceNoseY(ey, big), N = '#3a1a2a';
  if (o.nose === 'red') { face.set(0, ny, '#e8282f'); if (big) { face.set(-1, ny, '#e8282f'); face.set(0, ny - 1, '#ff8a8a'); } return; }
  face.set(-1, ny, N); if (big) face.set(1, ny, N); else face.set(0, ny, N);               // Nasenlöcher
  if (o.nose === 'scrunch') { face.set(-2, ny - 1, N); face.set(big ? 2 : 1, ny - 1, N); } // gerümpft
  if (o.nose === 'sniff' && (o.frame || 0) % 4 < 2) face.set(0, ny - 1, N);                // zuckt
  if (o.nose === 'drip') { face.set(0, ny + 1, '#bfe8ff'); if (big) face.set(0, ny + 2, '#7ac8ff'); }
}
function faceMouth(face, shape, n, my, big, MC) {
  const T = '#ff6a8a', Wh = '#ffffff', hw = big ? 2 : 1, k = Math.max(1, Math.min(3, Math.round(n)));
  switch (shape) {
    case 'o': { const w = big ? 3 : 2, h = Math.min(k + (big ? 1 : 0), big ? 4 : 3); face.rect(big ? -1 : 0, my, w, h, MC); if (h >= 3) face.set(big ? 0 : 1, my + h - 1, T); break; }
    case 'wide': { const h = Math.min(k + 1, big ? 4 : 3); face.rect(-hw, my, hw * 2 + 1, h, MC); face.set(-1, my, Wh); face.set(1, my, Wh); face.set(0, my + h - 1, T); break; }
    case 'smile': if (big) { face.set(-2, my, MC); face.rect(-1, my + 1, 3, 1, MC); face.set(2, my, MC); } else { face.set(-1, my, MC); face.set(0, my + 1, MC); face.set(1, my, MC); } break;
    case 'grin': face.rect(-hw, my, hw * 2 + 1, 2, MC); for (let x = -hw + 1; x < hw; x++) face.set(x, my, Wh); if (!big) face.set(0, my, Wh); break;
    case 'flat': face.rect(-hw + (big ? 1 : 0), my + 1, big ? 3 : 3, 1, MC); break;
    case 'frown': if (big) { face.set(-2, my + 1, MC); face.rect(-1, my, 3, 1, MC); face.set(2, my + 1, MC); } else { face.set(-1, my + 1, MC); face.set(0, my, MC); face.set(1, my + 1, MC); } break;
    case 'whistle': face.set(0, my + 1, MC); if (big) { face.set(1, my + 1, MC); face.set(0, my, '#7a2a3a'); } break;
    case 'tongue': faceMouth(face, 'smile', 1, my, big, MC); face.set(0, my + 2, T); if (big) face.set(1, my + 2, T); break;
    default: faceMouth(face, 'smile', 1, my, big, MC);
  }
}
function speciesPattern(body, K, hcx, hcy, rx, ry, top) {
  const pp = [[-0.55, -0.45], [0.45, -0.6], [0.1, -0.75], [-0.25, -0.15], [0.62, -0.1]];
  if (K.pat === 'spots') pp.forEach(([a, b], i) => { const x = hcx + Math.round(a * rx), y = hcy + Math.round(b * ry); if (body.has(x, y)) { body.set(x, y, K.light); if (i % 2) body.set(x + 1, y, K.light); } });
  if (K.pat === 'stripes') for (let i = -1; i <= 1; i++) for (let j = 0; j < 3; j++) if (body.has(hcx + i * 3, top + 1 + j)) body.set(hcx + i * 3, top + 1 + j, K.deep);
  if (K.pat === 'stars') [[-0.5, -0.5], [0.5, -0.55]].forEach(([a, b]) => { const x = hcx + Math.round(a * rx), y = hcy + Math.round(b * ry); body.set(x, y, '#ffe14f'); body.set(x - 1, y, '#fff6c8'); body.set(x + 1, y, '#fff6c8'); body.set(x, y - 1, '#fff6c8'); body.set(x, y + 1, '#fff6c8'); });
  if (K.pat === 'hearts') [[-0.55, -0.45], [0.5, -0.5]].forEach(([a, b]) => { const x = hcx + Math.round(a * rx), y = hcy + Math.round(b * ry); [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]].forEach(([u, v]) => body.set(x - 1 + u, y - 1 + v, '#ff5c8a')); });
}
/* ---------- Gliedmaßen-Pose (vorbereitet: links/rechts getrennt) ----------
   Bisher: o.armsUp (beide Arme gleich) und o.step (Beine im Wechsel). Beides bleibt gültig und sieht unverändert aus.
   Zusätzlich optional (undefined = altes Verhalten):
     o.armL / o.armR   Armhebung 0…1 (1 = ganz oben, wie armsUp)
     o.legL / o.legR   Beinhub in Pixeln (0 = Boden, 1 = leicht angehoben, 2+ = Tritt)
   „L“ = linke Bildschirmseite (sg = -1), „R“ = rechte (sg = +1). Die Pose kommt aus devPetPoseFrame()/PFX_DEFS-pose()
   (Felder armL, armR, legL, legR) und wird in render() sowie im Cache-Schlüssel von drawPetCached durchgereicht. */
function limbArm(o, sg) { const v = sg < 0 ? o.armL : o.armR; return v == null ? (o.armsUp ? 1 : 0) : Math.max(0, Math.min(1, v)); }
function limbLeg(o, sg) { const v = sg < 0 ? o.legL : o.legR; if (v != null) return Math.max(0, Math.round(v)); const st = o.step ? 1 : 0; return sg < 0 ? st : 1 - st; }
function limbArmLift(g, r) { return r <= 0 ? 0 : r >= 1 ? -Math.round(g.bry * 0.7) - 1 : -Math.round((Math.round(g.bry * 0.7) + 1) * r); }
// Arme (für Wesen mit Armen); gibt Handposition zurück
function speciesArms(body, g, K, s, o, opt = {}) {
  if (s < (opt.from || 3)) return; const bry = g.bry; const ar = s >= 6 ? 3 : s >= 4 ? 2 : 1; const ax = opt.x || g.brx; const col = opt.col || K.base;
  for (const sg of [-1, 1]) { const ay = g.armY + limbArmLift(g, limbArm(o, sg)); if (opt.stick) { body.line(sg * (ax - 1), g.armY - 2, sg * (ax + ar + 1), ay, col, s >= 6 ? 2 : 1); body.ell(sg * (ax + ar + 1), ay, 1.2, 1.2, opt.hand || col); continue; }
    body.ell(sg * ax, ay, ar, ar + 1, col); body.set(sg * (ax + ar - 1), ay + ar, K.dark); if (opt.claws && s >= 6) { body.set(sg * (ax + ar), ay + ar + 1, '#ffffff'); body.set(sg * (ax + ar - 2), ay + ar + 1, '#ffffff'); } }
}
function speciesLegs(body, g, K, s, o, opt = {}) {
  if (!g.legs) return; const bry = g.bry, lx = Math.round(g.brx * (opt.spread || 0.45)), lw = opt.w || (s >= 6 ? 4 : 3);
  for (const sg of [-1, 1]) { const up = g.blob ? 0 : limbLeg(o, sg); const x0 = sg * lx - Math.floor(lw / 2);
    body.rect(x0, bry - 2 - up, lw, g.legs + 1, opt.col || K.dark); body.rect(x0 - (sg < 0 ? 1 : 0), bry + g.legs - 2 - up, lw + 1, 1, opt.foot || K.deep);
    if (opt.claws && s >= 6) { body.set(x0 - (sg < 0 ? 1 : 0), bry + g.legs - 1 - up, '#ffffff'); body.set(x0 + lw - (sg < 0 ? 1 : 0), bry + g.legs - 1 - up, '#ffffff'); } }
}
function sparkle(buf, x, y, c, c2 = '#ffffff') { buf.set(x, y, c2); buf.set(x - 1, y, c); buf.set(x + 1, y, c); buf.set(x, y - 1, c); buf.set(x, y + 1, c); }

const SPECIES = {
  /* ---------- DRACHE ---------- */
  glut: {
    face: 'fang',
    geo(g, s) { return g; },
    build(L, g, K, s, o, f, sq) {
      const {back, body, front} = L; const {rx, ry, hy, brx, bry} = g; const tailX = brx - 1, tailY = Math.round(bry * 0.35);
      // Schwanz mit Flamme (ab 2), Stachel (ab 5), Pfeilspitze (ab 8)
      if (s >= 2) { const len = 2 + Math.floor(s * 0.95); const pts = []; for (let i = 0; i <= len; i++) pts.push([tailX + i, tailY - Math.round(Math.pow(i / len, 1.6) * (2 + s * 0.65))]);
        pts.forEach(([x, y], i) => { const th = i < len * 0.5 ? (s >= 6 ? 3 : 2) : (s >= 6 ? 2 : 1); for (let t = 0; t < th; t++) back.set(x, y + t, K.base); if (s >= 5 && i % 2 === 1 && i < len - 1) back.set(x, y - 1, K.acc); });
        const [fx, fy] = pts[pts.length - 1]; const fl = (f % 4 < 2) ? 0 : 1;
        if (s >= 8) { polyFill(back, [[fx, fy - 3], [fx + 4, fy], [fx, fy + 3], [fx + 1, fy]], s >= 10 ? K.gold : K.acc); }
        else { const fs = s >= 6 ? 4 : 3; back.tri(fx + 1, fy, fs, fs + fl + 1, '#ff3d3d', 'up'); back.set(fx + 1, fy - 1, '#ffb43d'); back.set(fx + 1, fy - 2 - fl, '#ffe14f'); } }
      // Flügel: 3 Stummel, 5 klein, 6 Fledermaus mit Adern, 9 riesig
      if (s >= 3) for (const sg of [-1, 1]) {
        if (s < 5) { back.tri(sg * (brx + 1), -Math.round(bry * 0.6), 3, 3 + (s - 3), K.light, sg < 0 ? 'left' : 'right'); continue; }
        const span = [0,0,0,0,0,5,8,10,11,13,14][s], hgt = [0,0,0,0,0,5,7,9,10,12,13][s]; const bx = sg * (brx - 2), by = -bry - 1;
        const pts = [[bx, by + 4], [bx + sg * span * .5, by - hgt], [bx + sg * span, by - hgt + 2], [bx + sg * (span + 1), by + 3], [bx + sg * span * .66, by + 1], [bx + sg * span * .33, by + 4]];
        polyFill(back, pts, s >= 10 ? '#ffb43d' : shade(K.base, -0.15)); for (let i = 1; i <= 3; i++) back.line(bx, by + 3, bx + sg * span * i / 3.2, by - hgt + 2 + (i === 3 ? 1 : 0), K.deep);
        if (s >= 7) back.set(bx + sg * span * .5, by - hgt - 1, '#fff3d6');
      }
      // Rückenstacheln ab 5
      if (s >= 5) for (let i = -2; i <= 2; i++) back.tri(i * 3, -bry + 1, 2, 2 + (Math.abs(i) < 2 ? 2 : 1) + (s >= 8 ? 1 : 0), s >= 10 ? K.gold : K.acc, 'up');
      speciesLegs(body, g, K, s, o, {claws: true});
      body.ellS(0, sq, brx + (sq ? 1 : 0), bry - sq, K.base, K.dark, g.blob ? K.light : null);
      // Bauchplatten
      if (s >= 2) { const bx = Math.round(brx * (g.blob ? 0.5 : 0.62)), byy = Math.round(bry * (g.blob ? 0.42 : 0.66)), bcy = Math.round(bry * (g.blob ? 0.38 : 0.18)) + sq; body.ellS(0, bcy, bx, byy, K.belly, K.bellyD, null);
        if (s >= 3) for (let y = bcy - byy + 2; y < bcy + byy; y += 2) for (let x = -bx + 1; x < bx; x++) if (body.m.get(x + ',' + y) === K.belly) body.set(x, y, K.bellyD);
        if (s >= 7) for (let y = bcy - byy + 1; y < bcy + byy; y += 3) { body.set(-bx, y, K.acc); body.set(bx, y, K.acc); } }
      speciesArms(body, g, K, s, o, {claws: true});
      if (!g.blob) { body.ellS(0, hy + sq, rx, ry, K.base, K.dark, K.light); // Schnauze
        const sy = hy + sq + Math.round(ry * 0.35); body.ellS(0, sy, Math.round(rx * 0.55), Math.round(ry * 0.4), shade(K.base, 0.12), K.dark, null); body.set(-2, sy - 1, K.deep); body.set(2, sy - 1, K.deep);
        if (s >= 8 && f % 6 < 3) { front.set(-3, sy - 3 - (f % 3), '#c9c9d9'); front.set(3, sy - 4 - (f % 3), '#e8e8f0'); } }
      const hcy = hy + sq, top = hcy - ry;
      // Hörner: 2 Knubbel, 4 gebogen, 8 zweites Paar, 10 golden
      const hc = s >= 10 ? K.gold : '#fff3d6';
      if (s === 2 || s === 3) for (const sg of [-1, 1]) body.tri(sg * Math.round(rx * 0.45), top + 1, 2, 2 + (s - 2), hc, 'up');
      if (s >= 4) { const hs = 1 + Math.floor(s / 2.2); for (const sg of [-1, 1]) { const hx = sg * Math.round(rx * 0.5); body.tri(hx, top + 2, hs, hs + 1, hc, 'up'); body.set(hx + sg * Math.ceil(hs / 2), top + 1 - hs, hc); if (s >= 6) body.set(hx + sg * (Math.ceil(hs / 2) + 1), top - hs, hc); } }
      if (s >= 8) for (const sg of [-1, 1]) body.tri(sg * Math.round(rx * 0.85), top + 4, 2, 4, hc, 'up');
      if (s >= 6) { body.set(-Math.round(rx * .9), hcy, K.acc); body.set(Math.round(rx * .9), hcy, K.acc); }
      if (s >= 10) [-4, 0, 4].forEach((x, i) => { const hh = 3 + (i === 1 ? 3 : 0) + ((f + i) % 2); for (let j = 1; j <= hh; j++) front.set(x + (j > hh - 2 ? ((f + i) % 2 ? 1 : 0) : 0), top - j - 2, j > hh - 2 ? '#ffe14f' : j > 1 ? '#ff8a3d' : '#ff3d3d'); });
      return {hcx: 0, hcy, top};
    },
  },
  /* ---------- QUALLE ---------- */
  welle: {
    face: 'dot', float: true,
    geo(g, s) { const n = Object.assign({}, g); if (!g.blob) { n.rx = g.rx + 2; n.ry = g.ry + 1; n.hy = g.hy + 3; n.top = n.hy - n.ry; n.eyeY = n.hy + 1; n.eyeX = Math.round(n.rx * 0.4); n.neckY = n.hy + n.ry - 1; n.brx = n.rx - 1; n.bry = g.bry; n.armY = n.hy + n.ry + 2; } return n; },
    build(L, g, K, s, o, f, sq) {
      const {back, body, front} = L; const bob = Math.round(Math.sin(f / 5)); const bellR = g.blob ? g.rx : g.rx, bellRY = g.blob ? Math.round(g.ry * 0.85) : g.ry; const cy = (g.blob ? -2 : g.hy) + bob + sq;
      const rim = cy + Math.round(bellRY * 0.55); const nT = s >= 9 ? 6 : s >= 4 ? 4 : s >= 2 ? 3 : 2; const tLen = Math.max(3, g.bottom - rim - 1);
      // Tentakel (wellig), ab 4 zusätzlich lange Mundarme
      for (let i = 0; i < nT; i++) { const tx = Math.round(-bellR * 0.7 + i * (bellR * 1.4) / (nT - 1)); const ln = tLen - (i % 2) * 2;
        for (let j = 0; j < ln; j++) { const x = tx + Math.round(Math.sin((j + f * .6 + i * 2) / 2.2) * (j > 1 ? 1 : 0)); back.set(x, rim + j, j % 3 === 2 && s >= 5 ? K.acc : shade(K.base, -0.1)); }
        if (s >= 8) { const x = tx + Math.round(Math.sin((ln - 1 + f * .6 + i * 2) / 2.2)); back.set(x, rim + ln, (f + i) % 4 < 2 ? '#ffffff' : K.acc); } }
      if (s >= 4) for (const sg of [-1, 1]) for (let j = 0; j < tLen + 1; j++) { const x = sg * 2 + Math.round(Math.sin((j + f * .5) / 3 + sg) * 1.5); back.set(x, rim + j, K.light); back.set(x + sg, rim + j, j % 2 ? K.light : shade(K.light, -.08)); }
      // Glocke
      const bodyBell = (r, ry, y, col, dk) => { for (let yy = Math.floor(y - ry); yy <= Math.ceil(y + ry * 0.6); yy++) for (let x = -r - 1; x <= r + 1; x++) { const dx = x / (r + .35), dy = (yy - y) / (ry + .35); if (dx * dx + dy * dy <= 1) body.set(x, yy, dy > 0.25 || dx > .6 ? dk : col); } };
      if (s >= 9) bodyBell(bellR + 2, bellRY + 1, cy + 1, shade(K.base, .3), shade(K.base, .1)); // zweite, äußere Glocke
      bodyBell(bellR, bellRY, cy, K.base, K.dark);
      for (let y = cy - bellRY + 1; y < cy - bellRY + 4; y++) for (let x = -Math.round(bellR * .55); x < -Math.round(bellR * .1); x++) if (body.has(x, y) && (s < 6 || dith(x, y))) body.set(x, y, K.light);
      // Rüschenrand ab 3
      if (s >= 3) for (let x = -bellR; x <= bellR; x++) body.set(x, rim + ((x + f) % 3 === 0 ? 1 : 0), x % 2 ? K.light : K.acc);
      // Leuchtpunkte ab 2 / Kleeblatt-Organ ab 6 / Krönchen ab 8
      if (s >= 2) [[-.5, -.2], [.45, -.35], [0, -.6], [-.2, .1], [.6, .05]].slice(0, s >= 5 ? 5 : 3).forEach(([a, b], i) => { const x = Math.round(a * bellR), y = cy + Math.round(b * bellRY); body.set(x, y, s >= 5 && (f + i) % 6 < 3 ? '#ffffff' : K.acc); });
      if (s >= 6) for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) { body.ell(a, cy + 1 + b, 1, 1, shade(K.acc, .2)); }
      if (s >= 8) for (let i = -2; i <= 2; i++) body.tri(i * 3, cy - bellRY, 1, 2 + (i === 0 ? 1 : 0), s >= 10 ? K.gold : K.acc, 'up');
      if (s >= 7) [[-bellR - 3, 2], [bellR + 3, -2], [bellR + 1, -6]].forEach(([x, y], i) => { const yy = y - ((f + i * 3) % 8); front.set(x, cy + yy, '#bfe8ff'); front.set(x + 1, cy + yy, '#ffffff'); });
      if (s >= 10) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + f / 12; front.set(Math.round(Math.cos(a) * (bellR + 5)), cy + Math.round(Math.sin(a) * (bellRY + 4)), i % 2 ? K.gold : '#ffffff'); }
      g.eyeY = cy + (g.blob ? 0 : 1) - (g.blob ? 0 : 0); g.top = cy - bellRY - (s >= 9 ? 1 : 0); g.neckY = rim - 1;
      return {hcx: 0, hcy: cy, top: g.top, rx: bellR, ry: bellRY};
    },
  },
  /* ---------- PILZWESEN ---------- */
  spross: {
    face: 'round',
    geo(g, s) { const n = Object.assign({}, g); const capH = g.blob ? 3 + s : 4 + Math.floor(s / 2); n.capH = capH; if (g.blob) { n.top = -g.ry - capH + 2; } else { n.rx = g.rx + 3; n.ry = g.ry; n.top = g.hy - g.ry - capH + 3; n.eyeY = g.hy + 2; n.neckY = g.neckY + 2; } return n; },
    build(L, g, K, s, o, f, sq) {
      const {back, body, front} = L; const {brx, bry} = g; const CAP = s >= 10 && !(o.look && o.look.col) ? '#ffcf3f' : (o.look && o.look.col ? K.base : K.acc), CAPD = shade(CAP, -0.28), SPOT = s >= 7 ? (f % 8 < 4 ? '#bff7ff' : '#5ce1e6') : '#ffffff';
      // Myzel-Füße
      if (s >= 3) for (const sg of [-1, 1]) for (let i = 0; i < 3 + Math.floor(s / 3); i++) back.set(sg * (brx - 1 + i), g.bottom - 1 - (i % 2), '#e8dcc0');
      // kleiner Pilzkreis ab 9
      if (s >= 9) for (const x of [-brx - 6, brx + 5]) { back.rect(x, g.bottom - 3, 1, 3, '#fff3d6'); back.ell(x, g.bottom - 4, 2, 1, '#ff5c5c'); back.set(x - 1, g.bottom - 4, '#ffffff'); }
      speciesLegs(body, g, K, s, o, {col: shade(K.belly, -0.1), foot: shade(K.belly, -0.3), w: s >= 6 ? 4 : 3});
      // Stiel = Körper (hell, mit Lamellen-Schatten oben)
      const stemW = g.blob ? g.rx : brx, stemH = g.blob ? g.ry : bry + (g.blob ? 0 : Math.round((g.hy + g.ry) - (-bry)) > 0 ? 0 : 0);
      body.ellS(0, sq, stemW + (sq ? 1 : 0), stemH - sq, K.belly, K.bellyD, '#ffffff');
      if (!g.blob) body.ellS(0, g.hy + sq + 2, g.rx - 3, g.ry - 1, K.belly, K.bellyD, '#ffffff'); // Gesichtsbereich
      if (s >= 4) for (let x = -stemW + 2; x < stemW - 1; x += 3) body.set(x, Math.round(stemH * 0.3), K.bellyD);
      if (s >= 6) [[-stemW + 2, 2], [stemW - 3, 4]].forEach(([x, y]) => { body.set(x, y, '#6fbf4a'); body.set(x + 1, y, '#8ad66a'); body.set(x, y + 1, '#4f9a35'); }); // Moos
      speciesArms(body, g, K, s, o, {from: 4, stick: true, col: '#c9a06a', hand: '#8ad66a'});
      // Hut
      const capW = g.blob ? g.rx + 2 + Math.floor(s / 2) : g.rx + 1 + Math.floor((s - 4) / 2), capCY = (g.blob ? -g.ry + 1 : g.hy - 1) + sq, capH = g.capH;
      for (let y = capCY - capH; y <= capCY; y++) for (let x = -capW - 1; x <= capW + 1; x++) { const dx = x / (capW + .4), dy = (y - capCY) / (capH + .4); if (dx * dx + dy * dy <= 1) body.set(x, y, dy > -0.3 ? CAPD : CAP); }
      if (s >= 6) for (let x = -capW; x <= capW; x += 2) body.set(x, capCY + 1, CAPD); // gewellter Rand
      if (s >= 4) for (let x = -capW + 2; x <= capW - 2; x++) if (x % 2) body.set(x, capCY + 1, shade(K.belly, -0.25)); // Lamellen
      const spots = [[-.55, -.45], [.35, -.65], [.05, -.25], [-.2, -.8], [.7, -.3], [-.8, -.15]].slice(0, Math.min(6, 2 + Math.floor(s / 1.5)));
      spots.forEach(([a, b], i) => { const x = Math.round(a * capW), y = capCY + Math.round(b * capH); body.ell(x, y, s >= 4 && i < 2 ? 1.2 : 0.6, s >= 4 && i < 2 ? 1 : 0.5, SPOT); });
      if (s >= 7) spots.slice(0, 3).forEach(([a, b], i) => { if ((f + i) % 6 < 3) { const x = Math.round(a * capW), y = capCY + Math.round(b * capH); front.set(x + 2, y - 2, '#bff7ff'); front.set(x - 2, y - 1, '#e6fdff'); } });
      body.set(-Math.round(capW * .6), capCY - capH + 2, shade(CAP, .45));
      // Mini-Pilze auf dem Hut ab 5, zweite Hutstufe ab 8
      if (s >= 5) { const mx = Math.round(capW * .55), my = capCY - Math.round(capH * .8); body.rect(mx, my - 1, 1, 2, '#fff3d6'); body.ell(mx, my - 2, 1.5, 1, '#ff8fc7'); }
      if (s >= 8) { const ty = capCY - capH; for (let y = ty - 3; y <= ty + 1; y++) for (let x = -5; x <= 5; x++) { const dx = x / 5.4, dy = (y - ty + 1) / 3.4; if (dx * dx + dy * dy <= 1 && y <= ty) body.set(x, y, y > ty - 1 ? CAPD : CAP); } body.set(-2, ty - 2, SPOT); body.set(2, ty - 1, SPOT); g.top = ty - 4; }
      // Sporen
      if (s >= 6) for (let i = 0; i < (s >= 10 ? 6 : 3); i++) { const x = Math.round(Math.sin(i * 2.1 + f / 9) * (capW + 4)), y = capCY - capH - 2 - ((f + i * 5) % 10); front.set(x, y, s >= 10 ? K.gold : (i % 2 ? '#fff6c8' : '#d8ffb0')); }
      if (s >= 10) for (let i = -5; i <= 5; i++) front.set(i, g.top - 3 + (Math.abs(i) > 4 ? 1 : 0), (f + i) % 6 ? K.gold : '#ffffff');
      if (g.blob) { g.eyeY = Math.round(g.ry * 0.1) + sq; } if (s < 8) g.top = capCY - capH;
      return {hcx: 0, hcy: capCY - Math.round(capH / 2), top: g.top, rx: capW, ry: capH, noPatternOnHead: false};
    },
  },
  /* ---------- ALIEN ---------- */
  funke: {
    face: 'alien',
    geo(g, s) { const n = Object.assign({}, g); if (!g.blob) { n.rx = g.rx + 3; n.ry = g.ry + 2; n.hy = g.hy - 2; n.top = n.hy - n.ry; n.eyeY = n.hy + 1; n.eyeX = Math.round(n.rx * 0.45); n.brx = Math.max(4, g.brx - 3); n.bry = g.bry - 1; n.neckY = n.hy + n.ry; } return n; },
    build(L, g, K, s, o, f, sq) {
      const {back, body, front} = L; const {rx, ry, hy, brx, bry} = g;
      // UFO-Ring ab 9
      if (s >= 9) { const cy = Math.round(bry * .35), rr = brx + 7; for (let a = 0; a < Math.PI * 2; a += 0.03) { const x = Math.round(Math.cos(a) * rr), y = cy + Math.round(Math.sin(a) * 2.4); (Math.sin(a) >= 0 ? front : back).set(x, y, Math.sin(a) > .5 ? '#8a8aa0' : '#d8d8e8'); }
        for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + i * 0.133); const x = Math.round(Math.cos(a) * rr), y = cy + Math.round(Math.sin(a) * 2.4); front.set(x, y, (f + i) % 3 ? '#ffe14f' : '#ff4fd8'); } }
      // Tentakel-Füße ab 7 statt Beine
      if (s >= 7) { for (const sg of [-1, 1]) for (let k = 0; k < 2; k++) { const x0 = sg * (2 + k * 3); for (let j = 0; j < g.legs + 2; j++) body.set(x0 + Math.round(Math.sin((j + f * .5 + k) / 2) * (j > 1 ? 1 : 0)) * sg, bry - 2 + j, j === g.legs + 1 ? K.acc : K.dark); } }
      else speciesLegs(body, g, K, s, o, {w: 2, spread: .35});
      body.ellS(0, sq, brx + (sq ? 1 : 0), bry - sq, K.base, K.dark, g.blob ? K.light : null);
      // Raumanzug-Kragen ab 4, Brustlicht ab 5
      if (!g.blob && s >= 4) { for (let x = -brx + 1; x < brx; x++) body.set(x, -bry + 1, '#c9c9d9'); body.set(0, -bry + 1, K.acc); }
      if (s >= 5) { const c = (f % 6 < 3) ? '#ffe14f' : K.acc; body.rect(-1, Math.round(bry * .1), 3, 2, '#3a3a4a'); body.set(0, Math.round(bry * .1), c); body.set(0, Math.round(bry * .1) + 1, c); }
      speciesArms(body, g, K, s, o, {from: 3, stick: s >= 4, col: K.base, hand: K.light});
      if (s >= 8) { const ay = g.armY + 4; for (const sg of [-1, 1]) { body.line(sg * (brx - 1), ay - 1, sg * (brx + 3), ay + 2, K.base); body.set(sg * (brx + 3), ay + 3, K.light); } } // zweites Armpaar
      // Großer Kopf
      if (!g.blob) { body.ellS(0, hy + sq, rx, ry, K.base, K.dark, K.light); for (let x = -2; x <= 2; x++) body.set(x, hy + ry + sq - (Math.abs(x) < 2 ? 0 : 1), K.base); }
      const hcy = hy + sq, top = hcy - ry;
      // Antennen
      const na = s >= 2 ? 2 : 1, ah = 2 + Math.floor(s * 0.55); for (let a = 0; a < na; a++) { const sg = na === 1 ? 0 : (a ? 1 : -1); let x = sg * Math.round(rx * 0.35), y = top + 1; for (let j = 0; j < ah; j++) { y--; if (j % 2 && sg) x += sg; body.set(x, y, K.deep); } const glow = s >= 5 && (f + a * 3) % 8 < 4; body.ell(x, y - 1, s >= 6 ? 1.3 : 0.8, s >= 6 ? 1.3 : 0.8, glow ? '#ffffff' : K.acc); }
      // Glashelm ab 6 mit Gehirn
      if (s >= 6) { for (let a = Math.PI * 1.05; a <= Math.PI * 1.95; a += 0.05) { const x = Math.round(Math.cos(a) * (rx + 2)), y = hcy + Math.round(Math.sin(a) * (ry + 2)); front.set(x, y, '#bfe8ff'); } front.set(-Math.round(rx * .6), top - 1, '#ffffff'); front.set(-Math.round(rx * .5), top - 2, '#ffffff');
        for (let x = -3; x <= 3; x++) for (let y = top + 1; y < top + 4; y++) if ((x + y) % 3) body.set(x, y, '#ff9ad5'); }
      if (s >= 10) { for (let i = 0; i < 3; i++) { const a = f / 10 + i * 2.1; front.ell(Math.round(Math.cos(a) * (brx + 8)), Math.round(Math.sin(a) * 4) - 4, 1.2, 1.2, ['#ffcf3f', '#7ae0ff', '#ff4fd8'][i]); } for (const [x, y] of [[-3, 2], [4, -2], [-2, -bry + 3], [3, bry - 4]]) if (body.has(x, y)) body.set(x, y, '#ffffff'); }
      return {hcx: 0, hcy, top: top - (s >= 6 ? 2 : 0)};
    },
  },
  /* ---------- GEIST: Irrlicht → Laken → Poltergeist → Kapuze → Phantom → Banshee → Geisterkönig ---------- */
  schatten: {
    face: s => s <= 2 ? 'dot' : s <= 5 ? 'ghost' : s === 8 ? 'ghost' : 'glow', float: true,
    geo(g, s) { const n = Object.assign({}, g); n.legs = 0; if (!g.blob) { n.rx = g.rx + 1; n.brx = g.brx + 1; } return n; },
    build(L, g, K, s, o, f, sq) {
      const {back, body, front} = L; const bob = Math.round(Math.sin(f / 6) * 1.3); const custom = o.look && o.look.col;
      const W = g.blob ? g.rx : Math.max(g.rx, g.brx); const headR = g.rx; const headCY = (g.blob ? -1 : g.hy) + bob + sq; const hem = g.bottom - 1 + bob;
      const upL = -Math.round(5 * limbArm(o, -1)), upR = -Math.round(5 * limbArm(o, 1)); const upOf = sg => sg < 0 ? upL : upR, up = upL; let top = headCY - g.ry - 1, eyeY = headCY, armY = g.armY + bob;
      const flame = (buf, cx, cy, r, h, cols, ph) => { // Flammenkörper (Irrlicht)
        for (let y = cy - h; y <= cy + r; y++) { const t = y < cy ? (cy - y) / h : 0; const w = y < cy ? Math.max(0, Math.round(r * (1 - t) * (1 - t * .3))) : Math.round(Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)))); const sx = y < cy ? Math.round(Math.sin(t * 4 + ph) * t * 2.5) : 0;
          for (let x = -w; x <= w; x++) { const d = Math.abs(x) / Math.max(1, w); buf.set(cx + x + sx, y, d > .7 ? cols[2] : d > .35 ? cols[1] : cols[0]); } } };
      if (s <= 2) { // ===== 1–2: Irrlicht =====
        const r = g.blob ? g.rx - (s === 1 ? 1 : 0) : 6, cy = headCY + 1; const cols = custom ? [shade(K.base, .6), K.base, shade(K.base, -.3)] : ['#e6fdff', '#7ae0ff', '#3f8fff'];
        flame(body, 0, cy, r, r + 3 + s * 2 + (f % 4 < 2 ? 1 : 0), cols, f / 3);
        if (s === 2) { for (const sg of [-1, 1]) flame(body, sg * (r + 1), cy + 1 - Math.round(3 * limbArm(o, sg)), 1, 3, cols, f / 3 + sg); [-3, 0, 3].forEach((x, i) => { if ((f + i) % 3) front.set(x, cy - r - 6 - (i === 1 ? 2 : 0) - (f % 2), '#ffffff'); }); }
        for (let i = 0; i < 3; i++) { const yy = cy + r + 2 + ((f + i * 3) % 6); front.set(-2 + i * 2, yy, (i + f) % 2 ? '#bff7ff' : '#7ae0ff'); }
        top = cy - r - 4; eyeY = cy; g.noShell = true;
      } else if (s <= 5) { // ===== 3–5: Laken-Geist (5 = Poltergeist mit Ketten) =====
        const BODY = custom ? K.base : '#f6f4ff', DK = shade(BODY, -.14), SH = shade(BODY, -.28); const hr = s === 3 ? g.rx : headR;
        body.ellS(0, headCY, hr, g.blob ? g.ry : g.ry + 1, BODY, BODY, '#ffffff');
        for (let y = headCY; y <= hem; y++) { const t = (y - headCY) / Math.max(1, hem - headCY); const w = Math.round(hr + t * (s >= 4 ? 3 : 1) + Math.sin(y / 2 + f / 4) * (s >= 4 ? 1 : 0)); for (let x = -w; x <= w; x++) body.set(x, y, BODY); }
        for (let y = headCY - g.ry; y <= hem; y++) for (let x = 0; x <= W + 4; x++) if (body.has(x, y) && !body.has(x + 2, y)) body.set(x, y, DK); // Schattenkante rechts
        const teeth = s === 3 ? 3 : 4, half = Math.round(hr + (s >= 4 ? 3 : 1)), tw = (2 * half + 1) / teeth;
        for (let i = 0; i < teeth; i++) { const cx = -half + tw * (i + .5); body.tri(Math.round(cx), hem + 1, Math.round(tw / 2), 2 + ((i + Math.floor(f / 4)) % 2), i % 2 ? DK : BODY, 'down'); }
        for (let i = 0; i < 3; i++) body.set(-hr + 2 + i * 2, headCY + 2 + i, SH); // Faltenwurf
        if (s >= 4) for (const sg of [-1, 1]) { const ax = sg * (hr + 2), ay = armY + upOf(sg); body.ell(ax, ay, 1.5, 2, BODY); body.set(ax + sg, ay - 2, BODY); body.set(ax + sg * 2, ay - 2 + (f % 2), BODY); }
        if (s === 4) { const a = f / 7; const x = Math.round(Math.cos(a) * (hr + 7)), y = headCY + Math.round(Math.sin(a) * 4); front.ell(x, y, 1, 1.3, '#7ae0ff'); front.set(x, y - 2, '#bff7ff'); front.set(x, y, '#ffffff'); body.rect(-1, headCY + Math.round(g.ry * .5) + 2, 3, 1, '#ff8fb0'); }
        if (s === 3 && (f % 12) < 6) { front.set(hr + 3, headCY - g.ry - 1, '#7ae0ff'); front.set(hr + 3, headCY - g.ry - 2, '#e6fdff'); }
        if (s === 5) { // Poltergeist: Kette mit Kugel + schwebendes Buch
          const cx0 = -hr - 1, cy0 = armY + up + 1; for (let i = 0; i < 7; i++) { const x = cx0 - Math.floor(i / 2), y = cy0 + i; front.set(x, y, i % 2 ? '#8a8aa0' : '#c9c9d9'); }
          front.ell(cx0 - 4, cy0 + 8, 1.8, 1.8, '#4a4a5e'); front.set(cx0 - 5, cy0 + 7, '#8a8aa0'); front.rect(cx0 - 1, cy0 - 1, 3, 2, '#6a6a80');
          const by = headCY - 4 + Math.round(Math.sin(f / 4) * 2), bx = hr + 6; back.rect(bx - 2, by, 5, 4, '#c0392b'); back.rect(bx - 2, by, 5, 1, '#e06a5a'); back.set(bx, by + 1, '#ffe14f'); back.rect(bx - 1, by + 4, 3, 1, '#f6f1e0');
        }
        top = headCY - g.ry - 1;
      } else if (s <= 7) { // ===== 6–7: Kapuzengeist =====
        const CL = custom ? K.base : '#5a3a8a', CLD = shade(CL, -.32), CLL = shade(CL, .25), LIN = '#2a1d4a'; const hr = headR + 1;
        // Umhang (unten zerfetzt)
        for (let y = headCY; y <= hem; y++) { const t = (y - headCY) / Math.max(1, hem - headCY); const w = Math.round(hr + t * (W - hr + 4) + Math.sin(y / 2 + f / 4)); for (let x = -w; x <= w; x++) body.set(x, y, x > w * .5 ? CLD : x < -w * .6 ? CLL : CL); }
        for (let i = 0; i < 6; i++) { const x = -W - 3 + i * Math.round((2 * W + 6) / 5); body.tri(x, hem + 1, 1, 2 + ((i + Math.floor(f / 4)) % 3), i % 2 ? CLD : CL, 'down'); }
        // Kapuze mit dunkler Öffnung
        body.ellS(0, headCY, hr, g.ry + 1, CL, CLD, CLL); body.tri(0, headCY - g.ry, 3, 4, CL, 'up'); body.set(1, headCY - g.ry - 3, CLD);
        body.ell(0, headCY + 1, hr - 2, g.ry - 1, LIN); for (let x = -hr + 3; x <= hr - 3; x++) body.set(x, headCY - g.ry + 2, CLD);
        // Ärmel
        for (const sg of [-1, 1]) { const ax = sg * (W + 1), ay = armY + upOf(sg); body.tri(ax, ay - 1, 3, 4, CL, sg < 0 ? 'left' : 'right'); body.set(ax + sg * 3, ay + 1, '#c9b8ff'); }
        // Runen auf dem Umhang
        [[-3, 2], [2, 4], [-1, 6]].forEach(([x, y], i) => { const yy = headCY + g.ry + y; if (body.has(x, yy)) body.set(x, yy, (f + i) % 6 < 3 ? '#7ae0ff' : '#3fa9ff'); });
        if (s === 7) for (const sg of [-1, 1]) { const cx = sg * (W + 6), cy = headCY + 1 + Math.round(Math.sin(f / 5 + sg) * 2); front.rect(cx, cy, 2, 4, '#fff6e0'); front.set(cx, cy + 4, '#c9b8a0'); front.set(cx + 1, cy + 4, '#c9b8a0'); const fl = f % 3; front.set(cx + (fl === 1 ? 1 : 0), cy - 1, '#ffcf3f'); front.set(cx, cy - 2 - (fl === 2 ? 1 : 0), '#ff8a00'); }
        top = headCY - g.ry - 4; eyeY = headCY + 1;
      } else if (s === 8) { // ===== 8: Phantom mit Maske und Cape =====
        const CA = custom ? K.base : '#1f1a2e', CAD = shade(CA, -.3), RED = '#b0203a', SKIN = '#f2eefc';
        for (let y = headCY - 1; y <= hem; y++) { const t = (y - headCY) / Math.max(1, hem - headCY); const w = Math.round(W + 2 + t * 5 + Math.sin(y / 2 + f / 4)); back.set(-w, y, RED); back.set(w, y, RED); for (let x = -w + 1; x < w; x++) back.set(x, y, x > 0 ? CAD : CA); }
        for (const sg of [-1, 1]) back.tri(sg * (headR + 2), headCY - 1, 3, 6, RED, 'up'); // hoher Kragen
        // Körper/Anzug + Gesicht
        body.ellS(0, headCY + g.ry + 3, W - 2, hem - headCY - g.ry - 2, '#2e2940', '#1f1a2e', null); body.tri(0, headCY + g.ry + 1, 3, 3, '#ffffff', 'down'); body.set(0, headCY + g.ry + 2, RED);
        body.ellS(0, headCY, headR, g.ry + 1, SKIN, shade(SKIN, -.15), '#ffffff');
        for (let y = headCY - g.ry; y <= headCY + g.ry; y++) for (let x = 1; x <= headR; x++) if (body.has(x, y)) body.set(x, y, '#ffffff'); // Halbmaske
        body.line(0, headCY - g.ry, 0, headCY + g.ry, '#d8d0e8');
        for (let x = -headR + 1; x <= headR - 1; x++) body.set(x, headCY - g.ry + 1, '#2e2940'); body.rect(-headR + 2, headCY - g.ry - 1, 2 * headR - 3, 2, '#2e2940'); // Haar
        for (const sg of [-1, 1]) { const ax = sg * (W + 2), ay = armY + upOf(sg); body.ell(ax, ay, 1.5, 2, '#2e2940'); body.set(ax, ay + 2, '#ffffff'); }
        const rx2 = -W - 4, ry2 = armY + up + 1; front.set(rx2, ry2 + 1, '#3fb950'); front.set(rx2, ry2 + 2, '#3fb950'); front.ell(rx2, ry2 - 1, 1.3, 1.3, '#e02040'); // Rose
        top = headCY - g.ry - 2; eyeY = headCY;
      } else { // ===== 9–10: Banshee / Geisterkönig =====
        const leg = s === 10; const C1 = custom ? K.base : leg ? '#2a2f6a' : '#7ae0d8', C2 = shade(C1, leg ? .2 : .35), C3 = shade(C1, -.25);
        // fließendes Haar / Schleier
        for (const sg of [-1, 1]) for (let k = 0; k < 4; k++) { let x = sg * (headR - 1 + k), y = headCY - 2; for (let j = 0; j < 10 + k * 2; j++) { y++; x += sg * ((j + k) % 3 === 0 ? 1 : 0); back.set(x + Math.round(Math.sin((j + f) / 3 + k) * 1.2) * sg, y, k % 2 ? C3 : leg ? '#5a5aa8' : '#bff7ff'); } }
        // ätherischer Körper, unten in Fäden auslaufend
        for (let y = headCY; y <= hem; y++) { const t = (y - headCY) / Math.max(1, hem - headCY); const w = Math.round(headR + t * 3); for (let x = -w; x <= w; x++) if (t < .65 || (x + y + Math.floor(f / 3)) % 3 !== 0) body.set(x, y, t > .7 ? C2 : x > w * .5 ? C3 : C1); }
        for (let i = -2; i <= 2; i++) { const x = i * 3; for (let j = 1; j <= 3 + (i + f) % 3; j++) body.set(x + Math.round(Math.sin((j + f) / 2)), hem + j, j % 2 ? C2 : C1); }
        body.ellS(0, headCY, headR, g.ry + 1, C1, C3, C2);
        if (!leg) { body.ellS(0, headCY + 1, headR - 3, g.ry - 2, '#e6fffb', '#c8f2ee', '#ffffff'); for (let x = -headR + 1; x <= headR - 1; x++) for (let y = headCY - g.ry; y <= headCY - g.ry + 2 + (Math.abs(x) > headR - 4 ? 3 : 0); y++) if (body.has(x, y)) body.set(x, y, (x + y) % 3 ? C3 : C1); }
        if (leg) { for (const [x, y] of [[-4, 3], [3, 6], [-1, 9], [4, 1], [-5, 7]]) { const yy = headCY + g.ry + y; if (body.has(x, yy)) body.set(x, yy, (f + x) % 4 ? '#ffffff' : '#ffe14f'); }
          for (let i = -2; i <= 2; i++) body.tri(i * 3, headCY - g.ry, 1, 3 + (i === 0 ? 2 : Math.abs(i) === 1 ? 1 : 0), K.gold, 'up'); body.rect(-6, headCY - g.ry, 13, 1, K.gold); body.set(0, headCY - g.ry - 3, '#ff4fd8'); }
        for (const sg of [-1, 1]) { const ax = sg * (headR + 3), ay = armY + upOf(sg); body.line(sg * headR, ay - 2, ax, ay, C1, 2); body.set(ax + sg, ay + 1, C2); }
        const n = leg ? 5 : 3; for (let i = 0; i < n; i++) { const a = f / 9 + i * Math.PI * 2 / n; const x = Math.round(Math.cos(a) * (W + 7)), y = headCY + 2 + Math.round(Math.sin(a) * 6); const c = leg ? K.gold : '#7ae0ff'; front.ell(x, y, 1.2, 1.4, c); front.set(x, y, '#ffffff'); front.set(x - Math.round(Math.cos(a) * 2), y - Math.round(Math.sin(a) * 2), shade(c, .4)); }
        if (leg) for (let i = -5; i <= 5; i++) front.set(i, headCY - g.ry - 9 + (Math.abs(i) > 4 ? 1 : 0), (f + i) % 6 ? K.gold : '#ffffff');
        top = headCY - g.ry - (leg ? 4 : 1); eyeY = headCY;
      }
      g.eyeY = eyeY; g.top = top; g.armY = armY; g.neckY = headCY + g.ry;
      return {hcx: 0, hcy: headCY, top, rx: headR, ry: g.ry};
    },
  },
  /* ---------- KRISTALLWESEN ---------- */
  kristall: {
    face: 'gem',
    geo(g, s) { const n = Object.assign({}, g); if (!g.blob) { n.brx = g.brx + 1; } return n; },
    build(L, g, K, s, o, f, sq) {
      const {back, body, front} = L; const {rx, ry, hy, brx, bry} = g; const STONE = s >= 10 ? '#b88a5a' : '#8a8a9e', STONED = shade(STONE, -.25), STONEL = shade(STONE, .25);
      const CR = K.base, CRL = shade(K.base, .45), CRD = shade(K.base, -.32), PR = ['#ff6b6b', '#ffcf3f', '#58d26b', '#5ce1e6', '#9b6bff'];
      const gem = (buf, cx, cy, w, h, col) => { polyFill(buf, [[cx, cy - h], [cx + w, cy - Math.round(h * .3)], [cx + w, cy + Math.round(h * .4)], [cx, cy + h], [cx - w, cy + Math.round(h * .4)], [cx - w, cy - Math.round(h * .3)]], col); buf.line(cx, cy - h + 1, cx, cy + h - 1, shade(col, .3)); for (let y = cy - h + 2; y < cy; y++) buf.set(cx - 1, y, shade(col, .5)); };
      // Kristallflügel ab 9
      if (s >= 9) for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { const x = sg * (brx + 2 + i * 3), y = -bry - 2 + i * 3; polyFill(back, [[x, y - 6 + i], [x + sg * 3, y], [x, y + 3], [x - sg * 1, y]], s >= 10 ? PR[(i + (sg > 0 ? 2 : 0)) % 5] : (i % 2 ? CRL : CR)); }
      // schwebende Splitter ab 8
      if (s >= 8) for (let i = 0; i < 3; i++) { const a = f / 10 + i * 2.1; const x = Math.round(Math.cos(a) * (brx + 7)), y = Math.round(Math.sin(a) * 5) - 2; front.set(x, y - 1, CRL); front.set(x, y, CR); front.set(x, y + 1, CRD); }
      speciesLegs(body, g, K, s, o, {col: STONED, foot: shade(STONED, -.2), w: s >= 6 ? 5 : 3});
      if (g.blob) { // Edelstein-Kiesel
        gem(body, 0, sq, g.rx, g.ry + 1, CR);
        if (s >= 2) { gem(body, -3, -g.ry - 1, 1, 3, CRL); gem(body, 3, -g.ry, 1, 2, CR); }
        if (s >= 3) { for (let x = -g.rx; x <= g.rx; x++) { body.set(x, g.ry - 1, STONE); body.set(x, g.ry, STONED); } body.set(-2, g.ry - 1, STONEL); }
      } else {
        // Steintorso (kantig)
        polyFill(body, [[-brx, -bry + 2], [-brx + 2, -bry], [brx - 2, -bry], [brx, -bry + 2], [brx - 1, bry], [-brx + 1, bry]], STONE);
        for (let y = -bry; y <= bry; y++) for (let x = -brx; x <= brx; x++) if (body.has(x, y) && (x > brx * .4)) body.set(x, y, STONED);
        [[-brx + 3, -bry + 3], [brx - 4, 2], [-2, bry - 3]].forEach(([x, y]) => { body.set(x, y, STONEL); body.set(x + 1, y, STONED); }); // Risse/Kanten
        // Kristall-Kern ab 6 (pulsiert)
        if (s >= 6) { const pul = f % 8 < 4; gem(body, 0, Math.round(bry * .1), 2, 3, pul ? K.acc : shade(K.acc, -.2)); if (pul) body.set(0, Math.round(bry * .1) - 1, '#ffffff'); }
        // Schulterkristalle ab 4 (wachsen)
        if (s >= 4) for (const sg of [-1, 1]) { gem(body, sg * (brx - 1), -bry - 1, s >= 7 ? 2 : 1, 2 + Math.floor((s - 4) * .8), sg < 0 ? CR : CRL); if (s >= 5) gem(body, sg * (brx + 1), -bry + 2, 1, 2, CRD); }
        if (s >= 5) for (let i = 0; i < 4; i++) { const x = -brx + 2 + i * 2, y = -bry + 3 + i * 2; if (body.has(x, y) && Math.abs(x) > 2) body.set(x, y, s >= 10 ? K.gold : K.acc); } // Adern
        if (s >= 10) for (let i = 0; i < 4; i++) body.set(-brx + 2 + i * 3, -1 + (i % 2) * 3, K.gold); // Goldadern
      }
      // Arme: Steinfäuste ab 3, große Kristallfäuste ab 7
      if (s >= 3) { const ar = s >= 7 ? 3 : 2; for (const sg of [-1, 1]) { const ay = g.armY + limbArmLift(g, limbArm(o, sg)); const ax = sg * (brx + 1); body.rect(ax - (sg < 0 ? ar : 0), ay - ar, ar + 1, ar * 2, STONE); body.set(ax + sg * ar, ay + ar - 1, STONED); if (s >= 7) gem(body, ax + sg * 1, ay - ar - 2, 1, 2, CRL); } }
      // Kristallkopf (Sechseck)
      let top;
      if (!g.blob) { const hcy = hy + sq; polyFill(body, [[0, hcy - ry - 1], [rx, hcy - Math.round(ry * .45)], [rx, hcy + Math.round(ry * .5)], [0, hcy + ry], [-rx, hcy + Math.round(ry * .5)], [-rx, hcy - Math.round(ry * .45)]], CR);
        for (let y = hcy - ry; y <= hcy + ry; y++) for (let x = -rx; x <= rx; x++) if (body.has(x, y)) { if (x > rx * .35 && y > hcy - ry * .2) body.set(x, y, CRD); else if (x < -rx * .2 && y < hcy - ry * .2) body.set(x, y, CRL); }
        body.line(0, hcy - ry, -Math.round(rx * .5), hcy - Math.round(ry * .2), shade(CRL, .3)); body.line(0, hcy - ry, Math.round(rx * .6), hcy - Math.round(ry * .1), shade(CR, -.15)); body.line(-rx + 1, hcy + Math.round(ry * .45), 0, hcy + ry - 1, shade(CR, -.15)); body.set(-Math.round(rx * .55), hcy - Math.round(ry * .5), '#ffffff');
        top = hcy - ry - 1;
        // Kristallkrone ab 7
        if (s >= 7) [-Math.round(rx * .5), 0, Math.round(rx * .5)].forEach((x, i) => gem(body, x, top - (i === 1 ? 3 : 2), 1, i === 1 ? 3 : 2, s >= 10 ? PR[i * 2] : (i === 1 ? K.acc : CRL)));
        if (s >= 10) for (const [x, y] of [[-rx + 2, hcy], [rx - 3, hcy - 2], [-2, hcy + 3]]) body.set(x, y, PR[(x + y + f) % 5 < 0 ? 0 : (x + y + f) % 5]);
      } else top = -g.ry - (s >= 2 ? 4 : 1);
      if (s >= 10) for (let i = -5; i <= 5; i++) front.set(i, top - 6 + (Math.abs(i) > 4 ? 1 : 0), (f + i) % 6 ? K.gold : '#ffffff');
      g.top = top - (s >= 7 && !g.blob ? 4 : 0);
      return {hcx: 0, hcy: g.blob ? 0 : hy + sq, top: g.top};
    },
  },
};
/* ---------- Kopfdrehung & Nicken (nur das Gesicht wandert, der Kopf bleibt) ----------
   o.turn  -1 (Blick/Kopf nach links) … +1 (nach rechts), 0 = geradeaus   · links/rechts = Bildschirmseite wie bei limbArm
   o.nod   -1 (Kopf in den Nacken, Blick nach oben) … +1 (Kinn auf die Brust)
   Augen wandern voll, Mund/Wangen nur zu zwei Dritteln (wirkt räumlich). Was dabei über den Kopfrand hinausliefe, wird abgeschnitten,
   so verschwindet das ferne Auge „um die Ecke“. Gibt den Versatz der Augen zurück (für Brille & Co., siehe drawPet). */
function faceTurn(L, g, o) {
  const tn = Math.max(-1, Math.min(1, o.turn || 0)), nd = Math.max(-1, Math.min(1, o.nod || 0));
  if (!tn && !nd) return 0;
  const rx = g.rx || 5, mx = rx >= 11 ? 4 : rx >= 7 ? 3 : 2;
  const dx = Math.round(tn * mx), dy = Math.round(nd * (g.s >= 8 ? 2 : 1)), mdx = Math.trunc(dx * 0.67);
  const rowM = g.eyeY + (o.squash || 0) + 3, out = new Map();
  for (const [k, c] of L.face.m) {
    const [x, y] = k.split(',').map(Number); const nx = x + (y >= rowM ? mdx : dx), ny = y + dy;
    const was = L.body.m.get(k);
    if (was && was !== OUT) { const b = L.body.m.get(nx + ',' + ny); if (!b || b === OUT) continue; }
    out.set(nx + ',' + ny, c);
  }
  L.face.m = out; return dx;
}
/* ---------- Ersatz-Gliedmaßen (v3.124) ----------
   Wo eine Art/Stufe keine eigenen Arme oder Beine hat (Qualle, Geist, Baumwurzeln, Babys …), würden armL/armR/legL/legR sonst nichts bewirken.
   limbCaps() findet das selbst heraus (Probe-Builds, je Linie+Stufe einmal, ohne Rekursion über o._probe). Dann gilt:
   · Arm ≥ 0.3 ohne eigenen Arm → kleines Ärmchen wächst aus der Körperkante, höher = weiter oben (nur während der Pose, Ruhebild unverändert)
   · Bein ≥ 1 ohne eigenes Bein → die Körperunterkante dieser Seite hebt sich um 1–2 px
   Arten mit eigenen Gliedmaßen (inkl. Elefant-Ohren als Arme) bleiben davon unberührt. */
const _limbCaps = new Map();
function limbCaps(line, stage) {
  const key = line + stage; if (_limbCaps.has(key)) return _limbCaps.get(key);
  const snap = x => { const m = buildSpecies(line, stage, Object.assign({mood: 'idle', frame: 0, _probe: 1, armL: 0, armR: 0, legL: 0, legR: 0}, x)); const out = new Map(); for (const l of ['back', 'body', 'front']) for (const [k, c] of m[l].m) out.set(l + k, c); return out; };
  const same = (a, b) => a.size === b.size && [...a].every(([k, c]) => b.get(k) === c);
  const b0 = snap({}), caps = {armL: !same(b0, snap({armL: 1})), armR: !same(b0, snap({armR: 1})), legL: !same(b0, snap({legL: 2})), legR: !same(b0, snap({legR: 2}))};
  _limbCaps.set(key, caps); return caps;
}
function limbFallback(L, g, K, s, o, line, stage) {
  const caps = limbCaps(line, stage);
  const w = s <= 3 ? 2 : s <= 6 ? 3 : 4, h = s <= 3 ? 2 : s <= 6 ? 3 : 4;
  const edge = {}, maxY = [-99, -99]; // Körperkante je Zeile (links/rechts) und unterste Zeile je Seite
  for (const k of L.body.m.keys()) { const i = k.indexOf(','), x = +k.slice(0, i), y = +k.slice(i + 1); const e = edge[y] || (edge[y] = [0, 0]); if (x < e[0]) e[0] = x; if (x > e[1]) e[1] = x; if (x < 0 && y > maxY[0]) maxY[0] = y; if (x > 0 && y > maxY[1]) maxY[1] = y; }
  for (const sg of [-1, 1]) {
    const nm = sg < 0 ? 'L' : 'R', av = sg < 0 ? o.armL : o.armR, lv = sg < 0 ? o.legL : o.legR;
    if (!caps['arm' + nm] && av != null && av >= 0.3) { // Ärmchen
      const y1 = g.armY - Math.round(av * Math.max(2, g.bry * 0.6));
      for (let i = 0; i < h; i++) { const e = edge[y1 + i]; const ex = e ? (sg < 0 ? e[0] : e[1]) : sg * g.brx, len = w - (i === h - 1 ? 1 : 0);
        for (let j = -1; j < len; j++) L.body.set(ex + sg * j, y1 + i, i === h - 1 || j === len - 1 ? K.dark : K.base); }
      if (s >= 7) L.body.set((edge[y1] ? (sg < 0 ? edge[y1][0] : edge[y1][1]) : sg * g.brx) + sg * (w - 1), y1, K.light);
    }
    if (!caps['leg' + nm] && lv != null && lv >= 1) { // Körperhälfte anheben
      const lift = Math.min(2, Math.round(lv));
      for (const k of [...L.body.m.keys()]) { const i = k.indexOf(','), x = +k.slice(0, i), y = +k.slice(i + 1); if (sg * x >= 1 && y > maxY[sg < 0 ? 0 : 1] - lift) L.body.m.delete(k); }
    }
  }
}
function buildSpecies(line, stage, o = {}) {
  const S0 = SPECIES[line]; const s = Math.max(1, stage); const g = Object.assign({}, S0.geo(monsterGeo(s), s)); g.s = s;
  const K = petColors(line, o, s); const f = o.frame || 0; const L = {back: new PixBuf(), body: new PixBuf(), face: new PixBuf(), front: new PixBuf()};
  const H = S0.build(L, g, K, s, o, f, o.squash || 0) || {};
  if (!o._probe && (o.armL != null || o.armR != null || o.legL != null || o.legR != null)) limbFallback(L, g, K, s, o, line, s);
  speciesPattern(L.body, K, H.hcx || 0, H.hcy != null ? H.hcy : g.hy, H.rx || g.rx, H.ry || g.ry, H.top != null ? H.top : g.top);
  // Baby: Eierschale auf dem Kopf
  if (s === 1 && !g.noShell) { const top = g.top; for (let x = -4; x <= 4; x++) { const yy = top - 1 + ((x + 10) % 2); L.body.set(x, yy, K.L.egg[0]); L.body.set(x, yy - 1, K.L.egg[0]); if (Math.abs(x) < 4) L.body.set(x, yy - 2, K.L.egg[0]); } L.body.set(-2, top - 2, K.L.egg[1]); L.body.set(2, top - 3, K.L.egg[1]); g.top = top - 3; }
  if (o.shiny) [[-g.brx - 3, g.top + 3], [g.rx + 3, g.top + 1], [g.brx + 2, g.bry - 2]].forEach(([x, y], i) => { if ((f + i) % 4 < 2) sparkle(L.front, x, y, '#ffe14f'); });
  L.back.outline(OUT); L.body.outline(OUT);
  if (s >= 10) for (const [k, c] of L.body.m) if (c === OUT) { const [x, y] = k.split(',').map(Number); if (y < g.eyeY - 2 && (x + y) % 5 === 0) L.body.m.set(k, '#b88a00'); }
  speciesFace(L.face, g, K, s, o, typeof S0.face === 'function' ? S0.face(s) : S0.face);
  const faceDx = faceTurn(L, g, o);
  return {back: L.back, body: L.body, face: L.face, front: L.front, geo: g, K, faceDx};
}
// Geometrie je Wesen (für Positionierung, Items, Antippen)
const _sgeo = new Map();
function speciesGeo(stage, line) { const s = Math.max(1, stage); if (!SPECIES[line]) return monsterGeo(s); const k = line + s; if (_sgeo.has(k)) return _sgeo.get(k); let g; try { g = buildSpecies(line, s, {mood: 'idle'}).geo; } catch (e) { g = monsterGeo(s); } _sgeo.set(k, g); return g; }
