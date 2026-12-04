// ===== Zwei neue Wesen – Dino (Element Urzeit) und Häufchen (Element Kompost) =====
// Liegt hinter 72/73/78-fuchs, weil STORY_LINES (72) und SCENES/SAY_LINE (62) schon existieren müssen. Aufbau wie Mondfuchs/Roboter (78-wesen-fuchs-robo.js):
// LINES (Daten) → EMBLEM → SPECIES (Zeichnen) → SAY_LINE/SCENES (Sprüche, Alltag) → STORY_LINES (10 Kapitel, Index = Stufe − 1).
// Reihenfolge der LINES-Einträge = Reihenfolge der Eier in der Auswahl (Dino und Häufchen kommen hinter dem Roboter).
LINES.dino = {name: 'Dino', elem: 'Urzeit', base: '#3fb8a0', belly: '#fff0b8', acc: '#ff8a3d', shiny: '#ffc83f', egg: ['#f6f0dc', '#3fb8a0'], desc: 'Vom wackeligen Eier-Dino zum Dino-König: erst Zacken, dann orange Rückenplatten, Stachelschwanz, Hörner, ein riesiger Nackenschild und am Ende Gold.'};
LINES.haufen = {name: 'Häufchen', elem: 'Kompost', base: '#8a5a2e', belly: '#c9955a', acc: '#7ae04a', shiny: '#ffd23f', egg: ['#f3e3c8', '#8a5a2e'], desc: 'Ein kleiner brauner Haufen mit Riesen-Ego: wächst Etage für Etage, bekommt Fliegen, eine Blume, einen Mistkäfer-Freund – und wird zum Goldenen Häufchen mit Krone.'};
EMBLEM.dino = ['..#..', '.##..', '.###.', '####.', '#####']; EMBLEM.haufen = ['..#..', '.###.', '..##.', '.###.', '#####'];

// ---------- DINO ----------
// Stufe 1–3 Chibi-Klecks mit Schwanz · 4–5 aufrecht, Mini-Ärmchen, Rückenplatten · 6 Stachelschwanz + Brauen · 7 Hörner · 8 Nackenschild · 9 Zacken-Schild + Schwanzkeule · 10 Gold, Zahnkette, Glut.
const dinoPlates = s => s <= 2 ? 0 : s <= 4 ? 3 : s === 5 ? 4 : s <= 7 ? 5 : s === 8 ? 6 : 7;
SPECIES.dino = {
  face: 'fang',
  geo(g) { return g; }, // Standard-Proportionen: alle Anker (Hut, Brille, Blasen) passen wie bei den anderen Wesen
  build(L, g, K, s, o, f, sq) {
    const {back, body, front} = L; const {rx, ry, hy, brx, bry} = g;
    const SK = K.base, SD = K.dark, SL = K.light, CR = K.belly, CD = K.bellyD, GOLD = s >= 10;
    const PL = GOLD ? K.gold : K.acc, PD = shade(PL, -.3), PH = shade(PL, .35), IV = GOLD ? K.gold : '#fff3d6', INK = shade(K.base, -.62);
    const hcy = (g.blob ? 0 : hy) + sq, top = hcy - ry, er = g.eyeY + sq, happy = o.mood === 'happy' || o.armsUp;
    // Schwanz: dick am Körper, läuft spitz nach rechts oben aus; unten dunkler. Bei Freude wedelt er stärker.
    const len = g.blob ? 4 + s * 2 : 8 + Math.round(s * 1.1), lift = g.blob ? 2 + s * .8 : 3 + s * .7, r0 = g.blob ? 1.8 + s * .5 : 2.6 + s * .32;
    const ox = g.blob ? rx - 2 : brx - 1, oy = (g.blob ? Math.round(ry * .4) : Math.round(bry * .4)) + sq, wag = Math.sin(f / 9) * (happy ? 1.8 : .8);
    const tp = []; for (let i = 0; i <= len; i++) { const t = i / len; tp.push({x: ox + i * .92, y: oy - Math.pow(t, 1.6) * lift + wag * t * t * 2, r: Math.max(.7, r0 * (1 - t * .82)), t}); }
    tp.forEach(p => back.ell(p.x, p.y, p.r, p.r * .92, SD)); tp.forEach(p => back.ell(p.x, p.y - .5, p.r * .85, p.r * .7, SK));
    const tip = tp[tp.length - 1];
    if (s >= 6) [.35, .55, .75].forEach(t => { const p = tp[Math.round(t * len)]; back.tri(p.x, p.y - p.r + 1, 3, 3, PL, 'up'); });                       // Zacken auf dem Schwanz
    if (s >= 6 && s < 9) { back.tri(tip.x, tip.y - 1, 3, 4, IV, 'up'); back.tri(tip.x + 1, tip.y, 3, 4, IV, 'right'); }                                       // Stachelspitze
    if (s >= 9) { back.ellS(tip.x + 1, tip.y - 1, 3.5, 3, SD, shade(SD, -.3), SL); [[0, -4], [4, -1], [0, 2]].forEach(([dx, dy]) => back.tri(tip.x + 1 + dx, tip.y - 1 + dy, 2, 3, IV, dx > 0 ? 'right' : dy < 0 ? 'up' : 'down')); } // Keule mit Dornen
    // Rückenplatten: Dreiecke entlang der Rückenlinie vom Kopf zum Schwanzansatz (Mitte am höchsten)
    const nP = dinoPlates(s);
    if (nP) {
      const cont = [], arc = (cx, cy, ax, ay, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, nx = Math.cos(a) / ax, ny = Math.sin(a) / ay, l = Math.hypot(nx, ny); cont.push({x: cx + Math.cos(a) * ax, y: cy + Math.sin(a) * ay, nx: nx / l, ny: ny / l}); } };
      if (g.blob) arc(0, sq + 1, rx, ry, -Math.PI * .5, Math.PI * .12, 16); else { arc(0, hcy, rx, ry, -Math.PI * .5, Math.PI * .02, 8); arc(0, sq, brx, bry, -Math.PI * .22, Math.PI * .2, 8); }
      const hmax = 2 + s * .45;
      for (let i = 0; i < nP; i++) {
        const c = cont[Math.round(1 + (cont.length - 3) * (nP === 1 ? .5 : i / (nP - 1)))], h = Math.max(2, Math.round(hmax * (.55 + .45 * Math.sin(Math.PI * (i + .5) / nP)))), w = h * .42 + .8, tx = -c.ny, ty = c.nx;
        polyFill(back, [[c.x - tx * w - c.nx, c.y - ty * w - c.ny], [c.x + tx * w - c.nx, c.y + ty * w - c.ny], [c.x + c.nx * h, c.y + c.ny * h]], i % 2 ? PD : PL);
      }
    }
    // Nackenschild (ab 8): Fächer hinter dem Kopf mit Zierpunkten, ab 9 mit Dornenrand
    if (s >= 8 && !g.blob) {
      const fw = rx + 4 + (s - 8), fh = ry + 3 + (s - 8);
      back.ellS(0, hcy - 1, fw, fh, PL, PD, PH);
      for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 + k / 8), x = Math.cos(a) * (fw + .5), y = hcy - 1 + Math.sin(a) * (fh + .5); back.ell(x, y, 1.6, 1.6, k % 2 ? PD : PH); if (s >= 9 && k % 2 === 0) back.tri(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5 - 1, 2, 3, IV, 'up'); }
      [[-.6, -.25], [0, -.5], [.6, -.25], [-.35, -.05], [.35, -.05]].forEach(([a, b]) => back.ell(Math.round(a * fw), hcy - 1 + Math.round(b * fh), 1, 1, CR));
    }
    if (g.legs) speciesLegs(body, g, K, s, o, {col: SD, foot: shade(SD, -.2), w: g.blob ? 3 : (s >= 6 ? 5 : 4), spread: .5, claws: true});
    // Körper (Blob bei 1–3), Bauch mit Rippenstreifen ab Stufe 5
    if (g.blob) body.ellS(0, sq + 1, rx, ry, SK, SD, SL);
    else { body.ellS(0, sq, brx, bry, SK, SD, SL); const bc = Math.round(bry * .28) + sq, bx = Math.round(brx * .58), byy = Math.round(bry * .66); body.ell(0, bc, bx, byy, CR);
      if (s >= 5) for (let y = bc - byy + 2; y <= bc + byy - 1; y += 2) for (let x = -bx + 1; x < bx; x++) if (body.m.get(Math.round(x) + ',' + y) === CR) body.set(x, y, CD); }
    speciesArms(body, g, K, s, o, {from: 4, col: SK, claws: true}); // Mini-Ärmchen wie beim T-Rex
    // Kopf mit heller Schnauze (Kinn ragt 1 px über den Kopf), Nasenlöcher, Brauenwulst ab 6
    if (!g.blob) body.ellS(0, hcy, rx, ry, SK, SD, SL);
    const big = s >= 4, mcy = er + (big ? 5 : 3), mrx = Math.round(rx * (big ? .62 : .5)), mry = big ? 3 : 2;
    for (let y = mcy - mry - 1; y <= mcy + mry + 1; y++) for (let x = -mrx; x <= mrx; x++) { const dx = x / (mrx + .35), dy = (y - mcy) / (mry + .35); if (dx * dx + dy * dy <= 1 && (body.has(x, y) || body.has(x, y - 1))) body.set(x, y, CR); }
    if (s >= 2) { body.set(-2, er + (big ? 3 : 2), INK); body.set(2, er + (big ? 3 : 2), INK); }
    if (s >= 6 && !g.blob) for (const sg of [-1, 1]) { body.rect(sg * g.eyeX - 2, er - 3, 5, 1, SD); body.set(sg * g.eyeX + sg * 3, er - 2, SD); }
    // Hörner (ab 7): Stirnhörner, ab 8 zusätzlich Nasenhorn; Stufe 3: drei kleine Beulen als „Hörnchen“
    if (s === 3 || s === 4) for (const x of [-3, 0, 3]) body.set(x, top, SL);
    if (s >= 7 && !g.blob) { const hh = 3 + (s - 7); for (const sg of [-1, 1]) { const x = sg * Math.round(rx * .55); body.tri(x, top + 2, 3, hh, IV, 'up'); body.set(x + sg, top + 2 - hh, IV); } if (s >= 8) body.tri(0, er + 3, 3, 3, IV, 'up'); }
    // Legende: Zahnkette am Hals, Glut in der Luft
    if (GOLD && !g.blob) { const ny = hcy + ry - 1; for (let x = -rx + 2; x <= rx - 2; x += 2) { front.set(x, ny, '#ffffff'); front.set(x, ny + 1, '#ffffff'); front.set(x, ny + 2, '#e8e0c8'); } front.rect(-rx + 2, ny - 1, 2 * rx - 3, 1, SD); }
    if (s >= 10) for (let i = 0; i < 5; i++) { const x = [-brx - 4, brx + 4, -rx - 2, rx + 5, 0][i], y = g.bottom - 2 - ((f + i * 7) % 20); front.set(x, y, (f + i) % 4 < 2 ? '#ffe14f' : '#ff8a3d'); }
    if (o.mood === 'angry') for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) front.set(sg * (rx + 2) + ((f + i) % 3) - 1, hcy - 3 - ((f * 2 + i * 3) % 8), '#cfd6e0');
    return {hcx: 0, hcy, top, rx, ry};
  },
};

// ---------- HÄUFCHEN ----------
// Ein Turm aus 1–4 Soft-Eis-Etagen mit Locke oben. Stufe 1–2 Klecks · 3 zweite Etage · 4 drei Etagen + Ärmchen + Fliege · 5 Keimling · 6 Blume + Glanz ·
// 7 Mistkäfer-Freund + Schmetterlinge · 8 vier Etagen + Sonnenblume · 9 Blumenkranz · 10 Goldränder, Krone, Glitzer statt Gestank.
const HAUF_R = [0, 7, 9, 10, 10, 11, 12, 12, 13, 14, 15], HAUF_RX = [1, .78, .58, .4], HAUF_RY = [.5, .42, .34, .28];
function haufenShape(s) {
  const n = s <= 2 ? 1 : s === 3 ? 2 : s <= 7 ? 3 : 4, R = HAUF_R[Math.max(1, Math.min(10, s))], T = [];
  for (let i = 0; i < n; i++) T.push({rx: n === 1 ? R : Math.round(R * HAUF_RX[i]), ry: n === 1 ? Math.round(R * (s === 1 ? .86 : .78)) : Math.max(3, R * HAUF_RY[i]), cy: 0});
  for (let i = 1; i < n; i++) T[i].cy = T[i - 1].cy - (T[i - 1].ry + T[i].ry) * .62;      // jede Etage überlappt die untere
  const topY = T[n - 1].cy - T[n - 1].ry, botY = T[0].cy + T[0].ry, mid = (topY + botY) / 2;
  T.forEach(t => { t.cy = Math.round(t.cy - mid); });                                   // Körper um die Mitte zentrieren
  const fi = n >= 3 ? 1 : 0, F = T[fi], bry = Math.round((botY - topY) / 2);
  return {T, n, fi, R, bry, topY: Math.round(topY - mid), botY: Math.round(botY - mid), F};
}
SPECIES.haufen = {
  face: 'dot',
  geo(g, s) { // eigene Proportionen: Anker (Gesicht, Hals, Arme, Hutkante) aus dem Turm abgeleitet – alle abhängigen Felder mitgezogen
    const n = Object.assign({}, g), H = haufenShape(s), F = H.F; n.blob = s <= 3; n.s = s;
    n.brx = H.T[0].rx; n.bry = H.bry; n.hy = F.cy; n.rx = Math.max(4, F.rx); n.ry = Math.max(3, Math.round(F.ry));
    n.legs = s >= 2 ? (s >= 6 ? 2 : 1) : 0; n.top = H.topY - 1; n.bottom = n.bry + n.legs;
    n.eyeX = Math.max(3, Math.round(F.rx * .45)); n.eyeY = Math.round(F.cy - F.ry * .4); n.neckY = Math.round(F.cy + F.ry * .7); n.armY = H.T[0].cy - 1; return n;
  },
  build(L, g, K, s, o, f, sq) {
    const {back, body, front} = L; const H = haufenShape(s), T = H.T, n = H.n, brx = g.brx, bry = g.bry, GOLD = s >= 10;
    const BR = K.base, BD = K.dark, BL = K.light, EDGE = GOLD ? K.gold : shade(K.base, -.55), ST = K.acc, LEAF = '#4ab83a', LEAFL = '#8ae07a', PETAL = '#ff8fc7', SUN = '#ffd23f';
    const topT = T[n - 1], topY = topT.cy - Math.round(topT.ry) + sq;
    if (g.legs) speciesLegs(body, g, K, s, o, {col: BD, foot: K.deep, w: 3, spread: .5});
    // Etagen von unten nach oben; jede bekommt unten eine dunkle Kante (Gold bei Legende) und einen hellen Glanzpunkt
    T.forEach((t, i) => {
      body.ellS(0, t.cy + sq, t.rx, t.ry, BR, BD, BL);
      for (let x = -t.rx; x <= t.rx; x++) { const dx = x / (t.rx + .35); if (Math.abs(dx) >= 1) continue; body.set(x, Math.round(t.cy + sq + (t.ry + .35) * Math.sqrt(1 - dx * dx)), i === 0 && n > 1 ? BD : EDGE); }
      if (s >= 6) { body.set(-Math.round(t.rx * .6), Math.round(t.cy + sq - t.ry * .45), '#fff1d8'); body.set(-Math.round(t.rx * .6) + 1, Math.round(t.cy + sq - t.ry * .45), K.belly); }
    });
    // heller Gesichtsfleck auf der Gesichts-Etage (sonst verschwinden dunkle Augen im braunen Körper); die Etagenkante bleibt stehen
    { const F = H.F, fcy = F.cy + sq + 1, frx = F.rx * .82, fry = Math.max(3, F.ry * .8);
      for (let y = Math.floor(fcy - fry); y <= Math.ceil(fcy + fry); y++) for (let x = -Math.ceil(frx); x <= Math.ceil(frx); x++) { const dx = x / (frx + .35), dy = (y - fcy) / (fry + .35), c0 = body.m.get(x + ',' + y); if (dx * dx + dy * dy <= 1 && c0 && c0 !== EDGE && c0 !== BD) body.set(x, y, K.belly); } }
    // Locke oben (ab Stufe 5 mit Keimling, ab 6 mit Blume, ab 10 Krone)
    const k = s <= 2 ? 2 : s <= 4 ? 3 : 4; let cx = 0, cy = topY;
    if (!GOLD) for (let j = 0; j < k; j++) { const r = Math.max(.9, topT.rx * (.42 - j * .09)); body.ellS(Math.round(j * .8), cy - j * 1.6 - .5, r, Math.max(1, r * .75), BR, BD, BL); cx = Math.round(j * .8); }
    const tipY = cy - (GOLD ? 0 : (k - 1) * 1.6 + 1);
    if (!GOLD) { body.set(cx + 1, Math.round(tipY - 1), BR); body.set(cx + 1, Math.round(tipY - 2), BD); }
    const stem = (h, sway) => { for (let j = 0; j < h; j++) front.set(cx + Math.round(Math.sin((f / 14) + j * .6) * sway), tipY - 2 - j, '#3f9a3a'); return [cx + Math.round(Math.sin(f / 14 + (h - 1) * .6) * sway), tipY - 2 - h]; };
    const flower = (x, y, col, r) => { for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r + 1, -r + 1], [r - 1, -r + 1], [-r + 1, r - 1], [r - 1, r - 1]]) front.set(x + dx, y + dy, col); front.rect(x - (r >= 2 ? 1 : 0), y - (r >= 2 ? 1 : 0), r >= 2 ? 2 : 1, r >= 2 ? 2 : 1, r >= 2 ? '#7a4a1a' : '#ffe14f'); if (r < 2) front.set(x, y, '#ffe14f'); };
    if (s === 5) { const [sx, sy] = stem(3, .5); front.ell(sx - 2, sy + 1, 1.8, 1, LEAF); front.ell(sx + 2, sy, 1.8, 1, LEAFL); front.set(sx, sy, LEAFL); }
    if (s >= 6 && s <= 7) { const [sx, sy] = stem(5, .6); flower(sx, sy - 1, PETAL, 1); front.set(sx - 1, sy + 3, LEAF); front.set(sx + 1, sy + 2, LEAF); }
    if (s === 8) { const [sx, sy] = stem(5, .5); flower(sx, sy - 2, SUN, 2); front.set(sx - 1, sy + 3, LEAF); front.set(sx + 1, sy + 3, LEAF); }
    if (s === 9) { const [sx, sy] = stem(5, .5); flower(sx, sy - 2, SUN, 2); [-1, 1].forEach(sg => { const fx = sg * Math.round(topT.rx + 1), fy = topT.cy + sq - Math.round(topT.ry * .3); front.rect(fx, fy, 1, 3, '#3f9a3a'); flower(fx, fy - 2, sg < 0 ? PETAL : '#9be0ff', 1); });
      [-1, 1].forEach(sg => { const gx = sg * Math.round(T[0].rx * .6), gy = T[0].cy + sq - Math.round(T[0].ry * .7); front.rect(gx, gy - 2, 1, 3, '#3f9a3a'); flower(gx, gy - 4, sg < 0 ? '#ffffff' : PETAL, 1); }); }
    if (GOLD) { // Krone mit Edelsteinen auf der obersten Etage
      const cyc = topY - 1; front.rect(-4, cyc - 1, 9, 3, K.gold); front.rect(-4, cyc + 1, 9, 1, '#b88a00'); [-4, 0, 4].forEach((x, i) => front.tri(x, cyc - 2, 2, 3 + (i === 1 ? 2 : 0), K.gold, 'up'));
      front.set(0, cyc, '#ff2e88'); front.set(-3, cyc, '#7df9ff'); front.set(3, cyc, '#7df9ff'); front.set(0, cyc - 5, '#ffffff'); if (f % 6 < 3) front.set(-4, cyc - 5, '#ffffff'); }
    // Arme (ab 4): kleine Stummel an der unteren Etage
    speciesArms(body, g, K, s, o, {from: 4, col: BR, x: T[0].rx});
    // Gestank: grüne Wellenlinien steigen auf (ab 2); in der Legende glitzert es golden statt zu stinken
    if (s >= 2) for (let i = 0; i < (s >= 6 ? 3 : 2); i++) { const bx = [-Math.round(brx * .55), Math.round(brx * .55), 0][i], ph = (f + i * 9) % 22, y = topY - 4 - ph * (s >= 6 ? .55 : .45) + (i === 2 ? -4 : 0), x = bx + Math.round(Math.sin(f / 5 + i * 2) * 1.2);
      if (ph < 16) { front.set(x, y, GOLD ? '#ffe14f' : ST); front.set(x + 1, y + 1, GOLD ? '#ffffff' : shade(ST, -.2)); front.set(x, y + 2, GOLD ? '#ffe14f' : ST); } }
    // Fliegen (3–6) kreisen um den Haufen, ab 7 werden daraus Schmetterlinge
    const nF = s === 3 ? 1 : s >= 4 && s <= 6 ? 2 : s >= 7 ? 3 : 0;
    for (let i = 0; i < nF; i++) { const a = f / 9 + i * 2.1, x = Math.round(Math.cos(a) * (brx + 4)), y = Math.round(Math.sin(a * 1.3) * bry * .55 - bry * .25) + sq, wing = (f + i) % 4 < 2;
      if (s < 7) { front.set(x, y, '#1a1030'); front.set(x + 1, y, '#1a1030'); front.set(x, y - 1, wing ? '#e8f4ff' : '#9bb8d0'); front.set(x + 1, y - (wing ? 1 : 0), wing ? '#e8f4ff' : '#9bb8d0'); }
      else { const wc = ['#ff8fc7', '#7ae0ff', '#ffe14f'][i % 3], d = (f + i * 2) % 6 < 3 ? 1 : 0; front.set(x, y, '#1a1030'); front.set(x - 1, y - d, wc); front.set(x - 2, y - d, wc); front.set(x + 1, y - d, wc); front.set(x + 2, y - d, wc); front.set(x - 1, y + 1, shade(wc, -.2)); front.set(x + 1, y + 1, shade(wc, -.2)); } }
    // Mistkäfer-Freund (ab 7) sitzt auf der linken Schulter
    if (s >= 7) { const t1 = T[Math.min(1, n - 1)], bx = -t1.rx - 1, by = t1.cy + sq - Math.round(t1.ry * .2), BC = GOLD ? K.gold : '#2a3a8a', tmp = new PixBuf();
      tmp.ell(bx, by, 2.2, 1.6, BC); tmp.set(bx - 1, by - 1, shade(BC, .5)); tmp.set(bx - 3, by, shade(BC, -.3)); tmp.outline(OUT); front.merge(tmp); front.set(bx - 4, by - 1, OUT); front.set(bx - 4, by + 1, OUT); front.set(bx - 2, by + 2, OUT); front.set(bx + 1, by + 2, OUT); }
    // Glitzer (ab 9; Legende mehr)
    if (s >= 9) for (let i = 0; i < (GOLD ? 5 : 3); i++) { const a = f / 14 + i * 1.3, x = Math.round(Math.cos(a) * (brx + 6)), y = Math.round(Math.sin(a * 1.1) * (bry + 2)) + sq; if ((f + i) % 6 < 3) sparkle(front, x, y, GOLD ? '#ffe14f' : '#fff6c8'); }
    return {hcx: 0, hcy: g.hy + sq, top: g.top, rx: g.rx, ry: g.ry};
  },
};

// Sprüche & Alltagsszenen
SAY_LINE.dino = [['Rawr! … Das heißt „Ich hab dich lieb“. 🦖', 'wave'], ['Ich hab heute Quests gewittert wie ein Urzeit-Jäger!', 'look'], ['Mein Schwanz hat schon wieder eine Vase erwischt. Ups.', 'laugh'], ['Früher war alles besser. Da gab es noch Meteoriten!', 'hop']];
SAY_LINE.haufen = [['Ich bin Bio, regional und sehr stolz. 💩', 'wave'], ['Ich dufte heute nach … Charakter.', 'laugh'], ['Du bist der Einzige, der mich nicht wegspült. Danke!', 'hop'], ['Die Fliegen sind meine Fans. Ehrlich.', 'look']];
SCENES.push(
  {id: 'dinobruell', n: 'Brüllt wie ein Urzeit-Dino', st: [4, 10], line: 'dino', dur: 7, say: ['RAAAWR! … War das laut genug? 🦖', 'Ich übe nur für die Urzeit-Karaoke.'], draw(c, p, g, t) { const roar = t > 1.5 && t < 4.5; _scn.x = 30; const r = poseP(c, p, g, {mood: roar ? 'chomp' : 'happy', armsUp: roar, squash: roar && FRAME % 4 < 2 ? 1 : 0, dy: roar ? 0 : hop(t, 4, 1)});
    if (roar) for (let k = 0; k < 3; k++) { const rr = ((t * 9 + k * 4) % 12) + 3; for (let a = -.9; a <= .9; a += .3) P(c, r.x + g.rx + Math.round(Math.cos(a) * rr), r.mouthY + Math.round(Math.sin(a) * rr * .8), k ? '#ffffff' : '#ffe14f'); }
    if (t > 1.8 && t < 6) { const bx = 78 - Math.round((t - 1.8) * 22); [[bx, 14], [bx + 9, 20]].forEach(([x, y], i) => { const up = (FRAME + i * 2) % 4 < 2; P(c, x, y + (up ? 0 : 1), '#1a1030'); P(c, x + 1, y + (up ? -1 : 0), '#1a1030'); P(c, x - 1, y + (up ? -1 : 0), '#1a1030'); }); } }},
  {id: 'fossil', n: 'Gräbt ein Fossil aus', st: [3, 10], line: 'dino', dur: 8, say: ['Ein Knochen! Von meinem Ur-Ur-Ur-Opa? 🦴', 'Fossil gefunden – Museum, ich komme!'], draw(c, p, g, t) { _scn.x = 30; const dig = t < 4.5, r = poseP(c, p, g, {mood: dig ? 'happy' : 'chomp', armsUp: dig ? Math.floor(t * 4) % 2 === 0 : true, dy: dig ? 0 : hop(t, 6, 2)});
    const mx = 50; R(c, mx - 6, GROUND - 3, 14, 3, '#8a5a2e'); R(c, mx - 3, GROUND - 5, 8, 2, '#a0703a'); R(c, mx, GROUND - 6, 3, 1, '#a0703a');
    if (dig) for (let i = 0; i < 4; i++) P(c, mx - 3 + ((FRAME * 2 + i * 5) % 12), GROUND - 7 - ((FRAME + i * 3) % 6), '#a0703a');
    else { const by = GROUND - 12 - Math.round(Math.sin((t - 4.5) * 3) * 1); R(c, mx - 2, by, 7, 2, '#fff6e0'); R(c, mx - 3, by - 1, 2, 4, '#fff6e0'); R(c, mx + 5, by - 1, 2, 4, '#fff6e0'); sparkPx(c, mx + 2, by - 5); } }},
  {id: 'fliegenfans', n: 'Hat Fliegenbesuch', st: [3, 10], line: 'haufen', dur: 7, say: ['Meine Fans! Sie lieben mich. Wirklich.', 'Surr surr – das heißt „Hallo“ auf Fliege.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', armsUp: t > 3 && t < 5, dy: hop(t, 3, 1)});
    for (let i = 0; i < 5; i++) { const a = t * 2.4 + i * 1.26, k = Math.min(1, t / 1.5), x = Math.round(r.x + Math.cos(a) * (g.brx + 3 + i % 2 * 3) * k + (1 - k) * 40), y = Math.round(r.cy - 4 + Math.sin(a * 1.4) * (g.bry * .6) * k); P(c, x, y, '#1a1030'); P(c, x + 1, y, '#1a1030'); P(c, x, y - 1, FRAME % 2 ? '#e8f4ff' : '#9bb8d0'); }
    if (t > 3) heartPx(c, r.x + g.brx + 4, r.top - 2 - Math.round((t - 3) * 2)); }},
  {id: 'blumenwuchs', n: 'Lässt eine Blume wachsen', st: [3, 10], line: 'haufen', dur: 8, say: ['Aus mir wächst was Schönes – Dünger sei Dank! 🌸', 'Ich bin Bio. Sehr, sehr Bio.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: t > 5 ? 'happy' : 'idle', armsUp: t > 5.5});
    const h = Math.min(9, Math.max(0, Math.round((t - 1) * 2.4))), fx = r.x + 1, fy = r.top - 2; if (h > 0) R(c, fx, fy - h, 1, h, '#3f9a3a'); if (h > 3) { R(c, fx - 2, fy - 3, 2, 1, '#4ab83a'); R(c, fx + 1, fy - 4, 2, 1, '#8ae07a'); }
    if (t > 4.2) { const by = fy - 10; [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => P(c, fx + dx, by + dy, '#ff8fc7')); R(c, fx - 1, by - 1, 3, 3, '#ffe14f'); }
    if (t > 5.2) { sparkPx(c, fx - 8, fy - 12); sparkPx(c, fx + 8, fy - 8); } }}
);
SCENES.forEach(s0 => { if (!SCENE[s0.id]) SCENE[s0.id] = s0; });

STORY_LINES.dino = ['Krach! Aus dem gesprenkelten Ei stolpert {name} – türkis, wackelig und mit einer Eierschale als Hut. Das erste Wort: „Rawr“. Es klingt wie ein Niesen.',
  '{name} lernt laufen: drei Schritte, ein Plumps, ein stolzer Blick. Der Schwanz fegt dabei alles um, was im Weg steht.',
  'Auf dem Rücken sprießen kleine Zacken. {name} zählt sie jeden Morgen nach. Es sind immer drei. Es ist immer ein Wunder.',
  'Teenie-Dino! {name} steht jetzt aufrecht. Die Ärmchen sind winzig – und trotzdem felsenfest überzeugt, damit alles zu schaffen.',
  'Die Rückenplatten leuchten orange. {name} stellt sich vor jede spiegelnde Pfütze und flüstert: „Urzeit-Model.“',
  'Erwachsen. Stachelschwanz, Rückenplatten, Zahnreihe – {name} ist offiziell furchteinflößend. Nur das Kuscheln bleibt ein Notfallplan.',
  'Champion: Über den Augen und auf der Nase wachsen Hörner. {name} rennt gegen eine Tür, lacht und rennt gleich nochmal.',
  'Ultra-Form: Ein riesiger Nackenschild entfaltet sich wie ein Fächer. Bei Gegenwind wird {name} fast zum Segelschiff.',
  'Mega! Der Schild bekommt Zacken, der Schwanz eine Keule. Selbst der Urzeit-Vulkan nimmt Haltung an, wenn {name} vorbeikommt.',
  'LEGENDE. Gold auf Platten und Hörnern, eine Kette aus Zähnen, Glut in der Luft. Aus einem kleinen Ei wurde der Dino-König – deiner.'];
STORY_LINES.haufen = ['Plopp! Aus dem Ei kullert {name} – klein, braun und erstaunlich stolz. Das erste Wort: „Ich bin ein Haufen. Ein guter Haufen!“',
  '{name} bekommt Füßchen und flitzt im Kreis. Wo es langläuft, riecht es ein kleines bisschen nach Neuanfang.',
  'Ein zweites Stockwerk! {name} wächst in die Höhe, und ganz oben dreht sich eine Locke. Das nennt man Stil.',
  'Teenie-Haufen! Drei Etagen, zwei Ärmchen und eine Fliege, die einfach nicht mehr geht. {name} hat sie „Kevin“ getauft.',
  'Auf der Locke sprießt ein winziger Keimling. {name} gießt ihn mit Tränen der Rührung. Aus Mist wird Zukunft.',
  'Erwachsen. Der Keimling ist eine Blume! {name} duftet jetzt nach Wiese – meistens. Die Fliegen sind trotzdem geblieben.',
  'Champion: Ein Mistkäfer zieht ein und rollt {name} Kugeln als Geschenk. Und Kevin ist über Nacht ein Schmetterling geworden.',
  'Ultra-Form: Vier Etagen, eine goldene Sonnenblume und ein Glitzerschweif statt Duftwolke. {name} läuft vor jeder Kamera zur Höchstform auf.',
  'Mega! Ein ganzer Blumenkranz als Krone. Der Garten verneigt sich. Kevin auch.',
  'LEGENDE. Goldene Ränder, goldene Krone, Glitzer statt Gestank. Aus einem kleinen Häufchen wurde das Goldene Häufchen – dein größter Stolz.'];
