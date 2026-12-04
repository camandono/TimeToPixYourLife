// ===== v3.162: Zwei neue Wesen – Mondfuchs (Element Mond) und Roboter (Element Technik) =====
// Liegt hinter 72/73, weil STORY_LINES (72) und SCENES/SAY_LINE (62) schon existieren müssen. Aufbau wie Elefant/Baumwesen (73):
// LINES (Daten) → EMBLEM → SPECIES (Zeichnen) → SAY_LINE/SCENES (Sprüche, Alltag) → STORY_LINES (10 Kapitel, Index = Stufe − 1).
LINES.fuchs = {name: 'Mondfuchs', elem: 'Mond', base: '#ff9a4a', belly: '#fff3e0', acc: '#7ae0ff', shiny: '#c9d4ff', egg: ['#fff3e0', '#ff9a4a'], desc: 'Ein Fellknäuel mit zu großen Ohren, das zum Mondfuchs wird – mit Mondsichel auf der Stirn, mehr und mehr Schwänzen und nachts leuchtend.'};
LINES.robo = {name: 'Mega-Roboter', elem: 'Technik', base: '#e8403a', belly: '#f4f6fa', acc: '#ffd23f', shiny: '#4f9bff', egg: ['#f4f6fa', '#e8403a'], desc: 'Ein kleiner Helden-Roboter mit Helm und V-Kamm, der zum goldenen Mega-Roboter mit Brustschild, Umhang und Flügeln heranwächst.'};
EMBLEM.fuchs = ['.##..', '##...', '##...', '##...', '.##..']; EMBLEM.robo = ['..##.', '.##..', '####.', '..##.', '.##..'];

const fuchsNacht = () => { const h = new Date().getHours(); return h >= 20 || h < 6; }; // Mondsichel leuchtet nachts stärker (wie treeSeason beim Baumwesen: echte Uhr)

SPECIES.fuchs = {
  face: 'round',
  geo(g) { return g; },
  build(L, g, K, s, o, f, sq) {
    const {back, body, front} = L; const {rx, ry, hy, brx, bry} = g;
    const FUR = K.base, FD = K.dark, FL = K.light, CR = K.belly, INK = shade(K.base, -.62), TIP = '#fff8ec';
    const night = fuchsNacht(), hcy = hy + sq, top = hcy - ry, er = (g.blob ? g.eyeY : hy - Math.round(ry * .15)) + sq; // er = Augenzeile
    if (!g.blob) g.eyeY = hy - Math.round(ry * .15);
    // Schwänze: 1 (bis Stufe 5) · 2 (6–7) · 3 (8–9) · 5 (10) – buschig mit heller Spitze; jeder Schwanz bekommt eine eigene dunkle Kontur,
    // damit man sie auseinanderhalten kann. Ab Stufe 8 funkelt die Spitze (nur 2 Pixel, kein Klecks).
    const nT = s <= 5 ? 1 : s <= 7 ? 2 : s <= 9 ? 3 : 5, mid = (nT - 1) / 2;
    const tl = g.blob ? 3 + s * 2 : 7 + Math.round(s * 1.1), tw = (g.blob ? 1.3 + s * .3 : 1.8 + s * .22) * (nT >= 5 ? .55 : nT >= 3 ? .68 : nT === 2 ? .85 : 1);
    const ox = g.blob ? rx - 1 : brx, oy = (g.blob ? Math.round(ry * .35) : Math.round(bry * .45)) + sq;
    const fan = {1: [-.55], 2: [-.95, -.3], 3: [-1.15, -.65, -.15], 5: [-1.4, -1.05, -.7, -.35, 0]}[nT], wag = Math.sin(f / 9) * .1;
    fan.forEach((a0, ti) => {
      const TB = new PixBuf(), len = Math.round(tl * (1 - .1 * Math.abs(ti - mid))), col = ti % 2 ? FD : FUR; let px = ox, py = oy, a = a0;
      for (let i = 0; i <= len; i++) {
        const t = i / len; a = a0 - t * .55 + wag * (1 + ti * .25); const r = tw * (.5 + .75 * Math.sin(Math.PI * Math.pow(t, .8)));
        TB.ell(px, py, Math.max(.6, r), Math.max(.6, r * .9), t > .8 ? TIP : col); px += Math.cos(a); py += Math.sin(a);
      }
      TB.outline(shade(FD, -.45)); back.merge(TB);
      if (s >= 8 && (f + ti * 4) % 12 < 6) { back.set(px, py - 1, K.acc); back.set(px + 1, py, K.acc); }
    });
    if (g.legs) speciesLegs(body, g, K, s, o, {col: INK, foot: shade(INK, -.2), w: g.blob ? 3 : (s >= 6 ? 4 : 3), spread: .5});
    // Mondscheibe hinter dem Kopf (nur Legende)
    if (s >= 10) { back.ellS(0, hy - 2 + sq, rx + 4, ry + 4, '#fff1a8', '#e6c85a', '#fffbe0'); [[-5, -3], [4, -6], [6, 1]].forEach(([x, y]) => back.set(x, hy - 2 + sq + y, '#e6c85a')); }
    // Körper
    if (g.blob) body.ellS(0, sq + 1, rx, ry, FUR, FD, FL);
    else { body.ellS(0, sq, brx, bry, FUR, FD, FL); body.ell(0, Math.round(bry * .28) + sq, Math.round(brx * .55), Math.round(bry * .62), CR); }
    speciesArms(body, g, K, s, o, {from: 4, col: FUR});
    // Kopf
    if (!g.blob) { body.ellS(0, hcy, rx, ry, FUR, FD, FL);
      for (const sg of [-1, 1]) body.tri(sg * (rx - 2), hcy + Math.round(ry * .45), 3, 2 + Math.floor(s / 4), CR, sg < 0 ? 'left' : 'right'); } // Backenbart
    // helle Schnauze (nur dort, wo Fell ist) + Nase
    const big = s >= 4, mcy = er + (big ? 6 : 3), mrx = Math.round(rx * (big ? .6 : .55)), mry = big ? 3 : 2;
    for (let y = mcy - mry - 1; y <= mcy + mry + 1; y++) for (let x = -mrx; x <= mrx; x++) { const dx = x / (mrx + .35), dy = (y - mcy) / (mry + .35); if (dx * dx + dy * dy <= 1 && body.has(x, y)) body.set(x, y, CR); }
    if (big) { body.set(-1, er + 3, INK); body.set(0, er + 3, INK); body.set(1, er + 3, INK); } else if (s >= 2) body.set(0, er + 2, INK);
    // Ohren mit dunkler Spitze und heller Innenseite (linkes Ohr zuckt ab und zu)
    const earH = g.blob ? 3 + s : 3 + Math.floor(s * .65), earW = g.blob ? 3 : (s >= 7 ? 5 : 4), ex = Math.round(rx * .55);
    for (const sg of [-1, 1]) {
      const h = earH - (sg < 0 && f % 90 < 4 ? 1 : 0), by = top + 2;
      body.tri(sg * ex, by, earW, h, FUR, 'up'); if (h >= 5) body.tri(sg * ex, top - 1, Math.max(1, earW - 2), h - 4, CR, 'up');
      for (let y = by - h; y <= by - h + 2; y++) for (let x = sg * ex - 3; x <= sg * ex + 3; x++) if (body.m.get(x + ',' + y) === FUR) body.set(x, y, INK);
    }
    // Mondsichel auf der Stirn (ab Stufe 5; nachts heller)
    if (s >= 5 && !g.blob) { const r = s >= 8 ? 3 : 2, cy = top + 3 + (s >= 8 ? 1 : 0), mc = night ? '#bff4ff' : K.acc;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + .5 && (dx - r * .7) * (dx - r * .7) + dy * dy > (r * .85) * (r * .85)) body.set(dx - 1, cy + dy, mc); }
    if (night && s >= 8) for (let i = 0; i < 3; i++) if ((f + i * 5) % 12 < 6) front.set([-rx - 3, rx + 3, rx + 1][i], hcy - ry + 1 + i * 3, '#ffffff');
    if (s >= 10) for (let i = -5; i <= 5; i++) if ((f + i) % 8 === 0) front.set(i * 2, top - 6, '#ffffff');
    return {hcx: 0, hcy, top, rx, ry};
  },
};

// Helden-Roboter: Helm mit V-Kamm und Visier (LED-Augen), V-förmiger Oberkörper mit Brustschild und Gürtel, Schulterpanzer, Stiefel;
// ab Stufe 8 Umhang, in Stufe 10 goldene Flügel. Stufe 1–3: Chibi-Helm auf Stiefelchen.
SPECIES.robo = {
  face: 'glow', // LED-Augen (cyan, ab Stufe 10 gold) auf dem dunklen Visier
  geo(g, s) { // Heldenproportionen: Helm kleiner, Oberkörper höher – sonst verschwindet der V-Oberkörper hinter dem Kopf
    const n = Object.assign({}, g); if (g.blob) return n;
    const hrx = Math.max(5, Math.round(g.rx * .86)), hry = Math.round(hrx * .84), bry = g.bry + (s >= 6 ? 2 : 1), legs = g.legs + (s >= 6 ? 1 : 0);
    n.rx = hrx; n.ry = hry; n.bry = bry; n.hy = -(bry + hry - 3); n.top = n.hy - hry; n.eyeX = Math.round(hrx * .42); n.eyeY = n.hy + Math.round(hry * .08);
    n.legs = legs; n.neckY = n.hy + hry - 1; n.bottom = bry + legs; n.armY = -Math.round(bry * .15); return n;
  },
  build(L, g, K, s, o, f, sq) {
    const {back, body, front} = L; const {rx, ry, hy, brx, bry} = g;
    const ST = K.base, SD = K.dark, SL = K.light, PN = K.belly, PD = K.bellyD, AC = K.acc, VIS = '#14182a', CAPE = shade(K.base, -.4);
    const hcy = hy + sq, top = hcy - ry, er = g.eyeY + sq, glow = (f % 24) < 14 ? '#fff6a0' : AC;
    const visor = (hw, y0, n) => { for (let j = 0; j < n; j++) { const w = Math.max(2, hw - Math.round(j * .5)); for (let x = -w; x <= w; x++) body.set(x, y0 + j, j === 0 ? '#2a3050' : VIS); } };
    const crest = (ty, len) => { for (const sg of [-1, 1]) body.line(sg * 2, ty, sg * (2 + len), ty - len, AC, 2); body.set(0, ty, '#ffffff'); body.set(0, ty + 1, AC); if (s >= 7) body.tri(0, ty - 1, 2, 3 + Math.floor(s / 3), AC, 'up'); };
    if (g.blob) { // Chibi-Helm (Stufe 1–3)
      if (g.legs) speciesLegs(body, g, K, s, o, {col: PN, foot: ST, w: 3, spread: .5});
      body.ellS(0, sq + 1, rx, ry, ST, SD, SL); visor(rx - 2, er - 2, 6);
      for (let y = er + 4; y <= ry + sq; y++) for (let x = -rx + 1; x <= rx - 1; x++) if (body.has(x, y)) body.set(x, y, PN);
      body.set(-1, er + 5, SD); body.set(1, er + 5, SD); crest(-ry + 1 + sq, 2 + Math.floor(s / 2));
      return {hcx: 0, hcy: 0, top: -ry, rx, ry};
    }
    const wAt = y => { const t = (y + bry) / (2 * bry); return Math.round(t < .55 ? (brx + 2) - 5 * t / .55 : (brx - 3) + 1.5 * (t - .55) / .45); }; // V-Form: breite Schultern, schmale Taille
    // Rücken: Umhang (ab 8), Flügel (10)
    if (s >= 8) for (let y = -bry + 3; y <= bry + g.legs - 1; y++) { const t = (y + bry - 3) / (2 * bry + g.legs), half = Math.round(brx - 1 + t * 3), wv = Math.round(Math.sin(f / 8 + y / 3) * (1 + t * 1.5));
      for (let x = -half + wv; x <= half + wv; x++) back.set(x, y + sq, y >= bry + g.legs - 2 ? shade(CAPE, .3) : (x + y) % 7 === 0 ? shade(CAPE, .18) : CAPE); }
    if (s >= 10) for (const sg of [-1, 1]) { polyFill(back, [[sg * (brx - 1), -bry + 3], [sg * (brx + 8), -bry - 10], [sg * (brx + 6), -bry + 1]], AC); polyFill(back, [[sg * (brx - 1), -bry + 5], [sg * (brx + 11), -bry - 4], [sg * (brx + 7), -bry + 4]], shade(AC, -.22)); }
    if (g.legs) speciesLegs(body, g, K, s, o, {col: PN, foot: ST, w: s >= 6 ? 5 : 4, spread: .5});
    // Oberkörper (V-Form) mit Licht links, Schatten rechts
    for (let y = -bry; y <= bry; y++) { const w = wAt(y); for (let x = -w; x <= w; x++) body.set(x, y + sq, x === -w ? SL : x >= w - 1 || y >= bry - 1 ? SD : ST); }
    // Brustschild mit Blitz-Emblem, Gürtel mit Schnalle
    const cy = -Math.round(bry * .3) + sq; body.ellS(0, cy, Math.round(brx * .55), Math.round(bry * .45), PN, PD, null);
    if (s >= 6) [[1, -2], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [0, 1], [-1, 2]].forEach(([x, y]) => body.set(x, cy + y, glow)); else body.set(0, cy, glow);
    const by = Math.round(bry * .5) + sq, bw = wAt(by - sq) - 1; body.rect(-bw, by, bw * 2 + 1, 2, AC); body.rect(-1, by, 3, 2, PN); body.set(0, by, '#ffffff');
    // Schulterpanzer (ab 5) – hinter dem Helm, deshalb sieht man die äußeren Rundungen
    if (s >= 5) { const pr = 2 + Math.floor(s / 4); for (const sg of [-1, 1]) { body.ellS(sg * (brx + 1), -bry + 4 + sq, pr, pr - .5, PN, PD, null); body.set(sg * (brx + 1), -bry + 4 + sq - pr + 1, AC); if (s >= 9) body.tri(sg * (brx + pr), -bry + 4 + sq, 2, 3, AC, sg < 0 ? 'left' : 'right'); } }
    speciesArms(body, g, K, s, o, {from: 4, stick: true, col: SD, hand: AC});
    // Helm: Visier (trapezförmig), helle Kinnplatte mit Gitter, Ohrenteile, V-Kamm
    body.ellS(0, hcy, rx, ry, ST, SD, SL); visor(rx - 2, er - 2, 7);
    for (let y = er + 5; y < hcy + ry; y++) for (let x = -rx + 1; x <= rx - 1; x++) if (body.has(x, y)) body.set(x, y, PD);
    for (let x = -2; x <= 2; x += 2) for (let y = er + 6; y < hcy + ry - 1; y++) body.set(x, y, shade(PD, -.4));
    for (const sg of [-1, 1]) { body.ell(sg * rx, hcy + 1, 1.6 + s / 10, 2.4, PN); if (s >= 5) body.set(sg * rx, hcy + 1, AC); }
    crest(top + 1, 2 + Math.floor(s / 2));
    if (o.mood === 'angry') for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) front.set(sg * (rx + 2) + ((f + i) % 3) - 1, hcy - 3 - ((f * 2 + i * 3) % 8), '#cfd6e0');
    if (s >= 10) for (let i = 0; i < 4; i++) if ((f + i * 3) % 10 < 3) front.set([-rx - 2, rx + 2, -3, 4][i], top - 3 - (i % 2) * 3, '#ffffff');
    return {hcx: 0, hcy, top, rx, ry};
  },
};

// Sprüche & Alltagsszenen
SAY_LINE.fuchs = [['Ich hab dich beim Quest-Abhaken beobachtet. Sehr elegant. 🦊', 'look'], ['Heute Nacht heule ich nur für dich 🌙', 'laugh'], ['Mein Schwanz weiß schon, was du als Nächstes tust 🦊', 'wave']];
SAY_LINE.robo = [['Quest erkannt. Quest erledigt. Heldenpunkte werden geladen … 🤖', 'wave'], ['Im Namen der Quests – Powerpose! ⚡', 'spinjump'], ['Beep. Boop. Das war Liebe. Oder ein Kurzschluss. ⚡', 'laugh']];
SCENES.push(
  {id: 'mondheulen', n: 'Heult den Mond an', st: [4, 10], line: 'fuchs', dur: 7, say: ['Auuuuu! 🌙', 'Der Mond hat gar nicht zurückgeheult. Unhöflich.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', dy: hop(t, 3, 1)}); const mx = Math.min(70, r.x + 12), my = Math.max(14, r.top - 6); for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) if (dx * dx + dy * dy <= 17) P(c, mx + dx, my + dy, (dx + 1) * (dx + 1) + dy * dy <= 12 && dx > -2 ? '#fffbe0' : '#fff1a8'); for (let i = 0; i < 3; i++) { const a = ((FRAME + i * 6) % 18) / 18; P(c, r.x + 2 + Math.round(a * 6), r.top - 3 - Math.round(a * 4), a < .7 ? '#ffffff' : '#7ae0ff'); } if (FRAME % 8 < 4) sparkPx(c, Math.max(4, mx - 14), Math.max(12, my - 2), '#7ae0ff'); }},
  {id: 'schneesprung', n: 'Springt in den Schnee', st: [3, 10], line: 'fuchs', dur: 7, say: ['Pfff! Mein Schwanz ist komplett weiß! ❄️', 'Mäuse-Sprung – diesmal ohne Maus.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', dy: hop(t, 5, 4)}); for (let i = 0; i < 14; i++) P(c, (i * 11 + FRAME) % 78, 10 + ((FRAME * 2 + i * 7) % 48), i % 3 ? '#ffffff' : '#cfe8ff'); R(c, r.x - 12, GROUND - 1, 24, 2, '#ffffff'); }},
  {id: 'aufladen', n: 'Lädt sich auf', st: [3, 10], line: 'robo', dur: 8, say: ['Akku: 100 %. Laune: auch. 🔋', 'Dreimal „Bzzzt“ – dann bin ich wieder da!'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy'}); const bx = Math.min(66, r.x + 8), by = Math.max(12, r.top - 8), fill = Math.min(4, Math.floor(t / 1.6)); R(c, bx, by, 10, 5, '#14182a'); R(c, bx + 10, by + 1, 1, 3, '#14182a'); for (let i = 0; i < 4; i++) R(c, bx + 1 + i * 2, by + 1, 1, 3, i < fill ? (i === 3 ? '#7ae0a0' : '#ffd23f') : '#2a3050'); if (FRAME % 6 < 3) { P(c, r.x - 6, r.top + 6, '#ffe14f'); P(c, r.x - 7, r.top + 7, '#ffe14f'); P(c, r.x - 6, r.top + 8, '#ffe14f'); } }},
  {id: 'heldenpose', n: 'Wirft sich in Heldenpose', st: [4, 10], line: 'robo', dur: 7, say: ['Im Namen der Quests! ⚡', 'Heldenpose sitzt. Fotografier mich bitte!'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', armsUp: true, dy: hop(t, 4, 1)}); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + t * .6; for (let d = 15; d < 15 + ((FRAME + k) % 4) * 2 + 2; d++) { const x = Math.round(r.x + Math.cos(a) * d), y = Math.round(r.cy + Math.sin(a) * d * .8); if (x >= 0 && x < 80 && y >= 10 && y < 60) P(c, x, y, k % 2 ? '#ffe14f' : '#ffffff'); } } if (FRAME % 10 < 5) sparkPx(c, Math.min(74, r.x + 12), Math.max(12, r.top + 2), '#ffe14f'); }}
);
SCENES.forEach(s0 => { if (!SCENE[s0.id]) SCENE[s0.id] = s0; });

STORY_LINES.fuchs = ['Hui! Aus dem schimmernden Ei kullert {name} – ein orangefarbenes Fellknäuel mit viel zu großen Ohren. Es blinzelt dich an und erklärt dich sofort zu seinem Rudel.',
  '{name} jagt seinem eigenen Schwanz hinterher – und verliert jedes Mal. Aufgeben? Niemals.',
  'Schlau wie ein Fuchs: {name} merkt sich, welche Quests du gern aufschiebst – und stupst dich genau dort an.',
  'Teenie-Fuchs! {name} schleicht nachts durch den Garten und kommt morgens mit Blättern im Fell zurück. Erklärungen? Keine.',
  'Eine kleine Mondsichel erscheint auf {name}s Stirn – genau in der Woche, in der du deine Serie nicht abreißen ließest.',
  'Erwachsen. Ein zweiter Schwanz! {name} ist verlegen, aber heimlich sehr stolz darauf.',
  'Champion: Die Mondsichel leuchtet nachts wie eine kleine Laterne. {name} geht jetzt voran, wenn es dunkel wird.',
  'Ultra-Form: Drei Schwänze, und die Spitzen glimmen. {name} sieht aus wie ein Lagerfeuer aus Mondlicht.',
  'Mega! {name} braucht keine Karte mehr: Wo du hinwillst, weiß es schon vor dir.',
  'LEGENDE. Fünf Schwänze und ein Mond im Rücken. Aus einem Fellknäuel wurde ein Mondfuchs – deiner.'];
STORY_LINES.robo = ['Bzzzt – Klick! Aus dem Ei rollt {name} – ein kleiner Helm auf Stiefelchen, mit einem Visier, das viel zu ernst guckt. Das Erste, was es scannt, bist du.',
  '{name} bekommt einen V-Kamm auf den Helm und posiert den ganzen Tag vor jeder spiegelnden Fläche.',
  '{name} übt die Heldenlandung. Ergebnis: eine Beule. Aber die Pose war perfekt.',
  'Jetzt mit Armen und Beinen! {name} hat einen Gürtel bekommen und trägt ihn, als wäre es ein Meisterschaftsgürtel.',
  'Schulterpanzer! {name} muss sich seitlich durch jede Tür drehen – so breit sind die Schultern jetzt.',
  'Erwachsen. Auf der Brust blitzt ein Blitz-Emblem. Immer wenn du eine Quest abhakst, leuchtet es kurz auf.',
  'Champion: Der Kamm bekommt eine dritte Spitze. {name} hört Heldenmusik, die sonst niemand hört.',
  'Ultra-Form: Ein Umhang! Er weht auch ohne Wind. {name} fragt nicht, wieso.',
  'Mega! Goldene Stacheln an den Schultern. {name} ist bereit für jeden Endgegner – und für Montag.',
  'LEGENDE. Goldene Flügel, goldene Augen. Aus einem kleinen Helm wurde ein Mega-Roboter – dein Held.'];
