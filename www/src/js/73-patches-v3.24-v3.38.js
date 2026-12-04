// ===== v3.24: Zwei neue Pixelmonster – Elefant (Steppe) und Baumwesen (Jahreszeiten) =====
LINES.elefant = {name: 'Elefant', elem: 'Steppe', base: '#8a9ab8', belly: '#c9d4e6', acc: '#ff9ac0', shiny: '#ff9ad0', egg: ['#eef2fa', '#8a9ab8'], desc: 'Vom tapsigen Baby mit Schlappohren zum weisen Steppenkönig mit Schmuckdecke, Stoßzähnen und einem kleinen Vogel als Freund.'};
LINES.baum = {name: 'Baumwesen', elem: 'Jahreszeiten', base: '#5ac84a', belly: '#e8c89a', acc: '#ff8fc7', shiny: '#ffd23f', egg: ['#f3ead6', '#5ac84a'], desc: 'Ein Samenkorn, das zum uralten Baum wird – seine Krone färbt sich mit den echten Jahreszeiten: Blüten, Äpfel, Herbstlaub und Schnee.'};
EMBLEM.elefant = ['.#.#.', '#####', '#####', '.###.', '.#.#.']; EMBLEM.baum = ['..#..', '.###.', '#####', '..#..', '..#..'];

function treeSeason() { const m = new Date().getMonth(); return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter'; }

SPECIES.elefant = {
  face: 'round',
  geo(g, s) { const n = Object.assign({}, g); if (!g.blob) { n.brx = g.brx + 2; n.bry = g.bry + 1; n.rx = g.rx + 1; } return n; },
  build(L, g, K, s, o, f, sq) {
    const {back, body, front} = L; const {rx, ry, hy, brx, bry} = g; const B0 = K.base, BD = shade(B0, -.22), BL = shade(B0, .25), PINK = K.acc, IV = '#fff8e6';
    const happy = o.mood === 'happy' || o.armsUp; const flap = (f % 18) < 2 ? 1 : 0;
    const hcy = (g.blob ? -1 : hy) + sq, hr = g.blob ? g.rx : rx, hry = g.blob ? g.ry : ry;
    // Schwänzchen mit Quaste
    if (!g.blob) { const tx = -brx, ty = -Math.round(bry * .1); for (let i = 0; i < 3 + Math.floor(s / 3); i++) back.set(tx - i, ty + Math.round(i * .6), BD); const ex = tx - 3 - Math.floor(s / 3); back.ell(ex, ty + 3, 1.2, 1.4, '#5a4a6a'); }
    // große Schlappohren (flattern)
    const er = g.blob ? 3 + s * .7 : 4 + s * .55, ery = g.blob ? 3 + s * .6 : hry + 1;
    for (const sg of [-1, 1]) { const ev = sg < 0 ? o.armL : o.armR, el = ev == null ? 0 : Math.max(0, Math.min(1, ev)); /* v3.124: Ohren sind die „Arme“ – armL/armR heben und spreizen sie */ const ex = sg * (hr + Math.round(er * .55) + flap + Math.round(el * 2)), ey0 = hcy + 1 - Math.round(el * 3); back.ellS(ex, ey0, er, ery, B0, BD, BL); back.ell(ex + sg * -0.5, ey0, er * .62, ery * .66, PINK); if (s >= 7) for (let y = -2; y <= 2; y++) back.set(ex + sg * Math.round(er * .7), ey0 + y * 2, s >= 10 ? K.gold : '#ffe14f'); }
    // Beine (dick, mit Zehennägeln)
    speciesLegs(body, g, K, s, o, {col: BD, foot: shade(BD, -.15), w: g.blob ? 3 : (s >= 6 ? 6 : 5), spread: .5});
    if (g.legs) for (const sg of [-1, 1]) { const lx = Math.round((g.brx) * .5) * sg; for (let i = -1; i <= 1; i++) body.set(lx + i * 2 - (sg < 0 ? 1 : 0), bry + g.legs - 1, IV); }
    // Körper
    if (g.blob) body.ellS(0, sq + 1, g.rx, g.ry, B0, BD, BL);
    else { body.ellS(0, sq, brx, bry, B0, BD, BL); body.ell(0, Math.round(bry * .3) + sq, brx - 3, bry - 3, K.belly);
      // Schmuckdecke ab 7
      if (s >= 7) { for (let x = -brx + 2; x <= brx - 2; x++) for (let y = -bry + 1; y <= -bry + 4 + Math.floor(s / 4); y++) if (body.has(x, y)) body.set(x, y, (x + y) % 4 === 0 ? '#ffe14f' : s >= 10 ? '#9b2a6a' : '#c23a5a'); for (let x = -brx + 2; x <= brx - 2; x += 2) body.set(x, -bry + 5 + Math.floor(s / 4), s >= 10 ? K.gold : '#ffe14f'); }
      // Rüsselfalten-Schatten am Hals
      for (let x = -2; x <= 2; x++) body.set(x, hcy + hry, BD); }
    // Kopf
    if (!g.blob) body.ellS(0, hcy, hr, hry, B0, BD, BL);
    if (s >= 9) { [[-3, 0], [0, 1], [3, 0]].forEach(([x, dy]) => body.set(x, hcy - hry + 2 + dy, BL)); }
    // Stoßzähne ab 6
    if (s >= 6) for (const sg of [-1, 1]) { const tx = sg * 2, ty = hcy + Math.round(hry * .55); front.set(tx + sg, ty, IV); front.set(tx + sg * 2, ty + 1, IV); front.set(tx + sg * 2, ty + 2, IV); front.set(tx + sg * 1, ty + 3, s >= 10 ? K.gold : IV); }
    // Rüssel (fröhlich = hochgereckt + Wasserfontäne)
    const tl = g.blob ? 2 + s : 4 + Math.floor(s * .7), tw = s >= 6 ? 3 : 2, ty0 = hcy + Math.round(hry * .25);
    const pts = []; for (let i = 0; i <= tl; i++) { const t = i / tl; let x, y; if (happy) { x = Math.round(Math.sin(t * 2.2) * (2 + s * .3)); y = ty0 + Math.round(Math.sin(t * 1.6) * 2) - Math.round(t * t * (tl * .9)); } else { x = Math.round(Math.sin(t * 2.6 + f / 14) * .8 * t * 2); y = ty0 + i; } pts.push([x, y]); }
    const TR = new PixBuf(); pts.forEach(([x, y], i) => { const w = i < tl * .6 ? tw : Math.max(1, tw - 1); for (let k = 0; k < w; k++) TR.set(x - Math.floor(w / 2) + k, y, k === w - 1 ? BD : B0); if (i % 2 === 0 && i > 1) TR.set(x, y, BD); });
    const trT = pts[0][1]; for (const [k2, c2] of TR.m) { const [x, y] = k2.split(',').map(Number); front.set(x, y, c2); }
    for (const [k2] of TR.m) { const [x, y] = k2.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const kk = (x + dx) + ',' + (y + dy); if (!TR.m.has(kk) && y + dy > trT) front.set(x + dx, y + dy, OUT); } }
    const [tx, tyE] = pts[pts.length - 1]; front.set(tx, tyE + (happy ? -1 : 1), BD);
    if (happy || f % 90 < 8) for (let i = 0; i < 5; i++) { const sx = tx + Math.round(Math.sin(i * 1.7 + f / 2) * 3), sy = tyE - 2 - ((f * 2 + i * 3) % 9); front.set(sx, sy, i % 2 ? '#9be0ff' : '#e6fbff'); }
    // Vögelchen auf dem Kopf ab 8
    const top0 = hcy - hry - 1;
    if (s >= 8) { const bx = 2 + (f % 40 < 20 ? 0 : 1), by = top0 - 2 - (f % 12 < 2 ? 1 : 0); front.rect(bx - 1, by, 3, 2, '#ffe14f'); front.set(bx + 2, by, '#ff8a3d'); front.set(bx, by - 1, '#ffe14f'); front.set(bx + 1, by - 1, '#1a1030'); front.set(bx - 2, by + 1, '#e0b000'); }
    // Kopfschmuck ab 7, Krone 10
    if (s >= 7 && s < 10) { front.rect(-2, top0 + 1, 5, 1, '#ffe14f'); front.set(0, top0, '#ff5c8a'); }
    if (s >= 10) { for (let i = -3; i <= 3; i++) front.set(i, top0 - 1 - (Math.abs(i) % 2), K.gold); front.set(0, top0 - 3, '#ff5c8a'); for (let i = -5; i <= 5; i++) if ((f + i) % 7 === 0) front.set(i, top0 - 6, '#ffffff'); }
    g.eyeY = hcy - Math.round(hry * .15); g.eyeX = Math.max(2, Math.round(hr * .42)); g.top = top0 - (s >= 8 ? 4 : s >= 7 ? 1 : 0);
    if (g.blob) g.eyeY = hcy - 1;
    return {hcx: 0, hcy, top: top0, rx: hr, ry: hry};
  },
};

SPECIES.baum = {
  face: 'round',
  geo(g, s) { const n = Object.assign({}, g); if (!g.blob) { n.brx = Math.max(4, g.brx - 1); n.bry = Math.max(4, Math.round(g.bry * .72)); const d = g.bry - n.bry; n.hy = g.hy + d; n.eyeY = g.eyeY + d; n.neckY = g.neckY + d; n.top = g.top + d; n.legs = Math.max(2, g.legs - 1); n.bottom = n.bry + n.legs; n.armY = Math.round(g.armY * .7); } return n; },
  build(L, g, K, s, o, f, sq) {
    const {back, body, front} = L; const {rx, ry, hy, brx, bry} = g; const BARK = s >= 10 ? '#8a5a2a' : '#7a4a22', BARKD = shade(BARK, -.3), BARKL = shade(BARK, .3), WOOD = K.belly;
    const season = treeSeason(), custom = o.look && o.look.col;
    const LEAF = custom ? K.base : season === 'autumn' ? '#e8862a' : season === 'winter' ? '#3f7a4a' : season === 'spring' ? '#7ad86a' : '#4ab83a';
    const LEAFD = shade(LEAF, -.28), LEAFL = shade(LEAF, .3); const hcy = (g.blob ? 0 : hy) + sq;
    if (g.blob) { // Samenkorn mit Keimling
      body.ellS(0, sq + 1, g.rx, g.ry, '#a0703a', '#7a5028', '#c9955a'); body.ell(0, sq + 2, g.rx - 2, g.ry - 2, '#c9955a');
      const sy = -g.ry + sq; body.rect(0, sy - 1 - s, 1, 2 + s, '#3f9a3a'); const lc = custom ? K.base : '#6fd06a';
      for (let i = 0; i < Math.min(3, s); i++) { const sg = i % 2 ? 1 : -1, ly = sy - 1 - i * 2; body.ell(sg * 2, ly, 1.8, 1, lc); body.set(sg * 3, ly, shade(lc, -.25)); }
      g.top = sy - 2 - s; g.eyeY = sq; return {hcx: 0, hcy: sq + 1, top: g.top};
    }
    // Wurzeln als Beine
    if (g.legs) for (const sg of [-1, 1]) { const lx = sg * Math.round(brx * .5), st = o.step ? (sg < 0 ? 1 : 0) : 0; body.rect(lx - 1, bry - 2 - st, 3, g.legs + 1, BARKD); for (let i = 0; i < 3; i++) body.set(lx + sg * (2 + i), bry + g.legs - 1 - st - (i === 2 ? 1 : 0), BARKD); body.set(lx - sg * 2, bry + g.legs - 1 - st, BARKD); }
    // Stamm-Körper mit Rinde
    for (let y = -bry; y <= bry; y++) { const w = brx + (y > bry - 3 ? 1 : 0); for (let x = -w; x <= w; x++) body.set(x, y + sq, x < -w + 2 ? BARKL : x > w - 2 ? BARKD : BARK); }
    for (let i = 0; i < 4; i++) { const x = -brx + 2 + i * Math.max(2, Math.round(brx / 2)); for (let y = -bry + 1 + (i % 2); y < bry - 1; y += 3) body.set(x, y + sq, BARKD); }
    if (s >= 5) { body.ell(-1, Math.round(bry * .1) + sq, 1.5, 2, '#3a2410'); body.set(-1, Math.round(bry * .1) - 1 + sq, '#2a1808'); } // Astloch
    if (s >= 7 && f % 50 < 30) { body.set(-1, Math.round(bry * .1) + sq, '#ffe14f'); body.set(0, Math.round(bry * .1) + sq, '#ffe14f'); } // Glühwürmchen-Augen im Astloch
    // Ast-Arme mit Blättchen
    speciesArms(body, g, K, s, o, {from: 4, stick: true, col: BARK, hand: LEAF});
    // Kopf: helles Holz-Gesicht
    body.ellS(0, hcy, rx, ry, BARK, BARKD, BARKL); body.ell(0, hcy + 1, rx - 2, ry - 2, WOOD); for (let a = 0; a < 6.28; a += .5) body.set(Math.round(Math.cos(a) * (rx - 3)), hcy + 1 + Math.round(Math.sin(a) * (ry - 3)), shade(WOOD, -.12));
    // Krone: üppige Laubwolke aus vielen Kugeln, die den Kopf umrahmt
    const cw = rx + 3 + Math.floor((s - 4) * .9), ch = Math.min(6, 3 + Math.floor(s * .55)), cy = hcy - ry + 1 - Math.round(ch * .3);
    const blobs = [[0, -Math.round(ch * .35), ch + 1], [-Math.round(cw * .55), 0, Math.round(ch * .85)], [Math.round(cw * .55), 0, Math.round(ch * .85)], [-Math.round(cw * .85), Math.round(ch * .7), Math.round(ch * .6)], [Math.round(cw * .85), Math.round(ch * .7), Math.round(ch * .6)], [-Math.round(cw * .3), -Math.round(ch * .9), Math.round(ch * .7)], [Math.round(cw * .3), -Math.round(ch * .9), Math.round(ch * .7)]];
    if (s >= 8) blobs.push([0, -Math.round(ch * 1.2), Math.round(ch * .55)]);
    const hsh = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;
    const aut = ['#e8862a', '#e8862a', '#d8502a', '#ffb000', '#e8862a'];
    blobs.forEach(([bx, by, r]) => back.ellS(bx, cy + by, r * (cw / ch) * .62 + 1, r, LEAF, LEAFD, LEAFL));
    for (const [k2, c2] of back.m) { const [x, y] = k2.split(',').map(Number); const h = hsh(x, y) % 100; if (season === 'autumn' && !custom) back.m.set(k2, h < 70 ? (c2 === LEAFD ? shade(aut[h % 5], -.25) : c2 === LEAFL ? shade(aut[h % 5], .25) : aut[h % 5]) : c2); if (h % 9 === 0) back.m.set(k2, shade(back.m.get(k2), -.18)); else if (h % 13 === 0) back.m.set(k2, shade(back.m.get(k2), .2)); }
    const top = cy - Math.round(ch * 1.35) - 1 - (s >= 8 ? Math.round(ch * .45) : 0);
    // Jahreszeit-Schmuck
    const dots = [[-.5, -.2], [.4, -.4], [.1, .2], [-.2, -.6], [.65, .1], [-.7, .25]];
    if (season === 'spring' && !custom) dots.forEach(([a, b2], i) => { const x = Math.round(a * cw), y = cy + Math.round(b2 * ch); front.set(x, y, '#ffffff'); front.set(x + 1, y, K.acc); front.set(x - 1, y, K.acc); front.set(x, y - 1, K.acc); front.set(x, y + 1, K.acc); });
    if (season === 'summer' && s >= 6) dots.slice(0, 4).forEach(([a, b2]) => { const x = Math.round(a * cw), y = cy + Math.round(b2 * ch); front.rect(x, y, 2, 2, '#e8323f'); front.set(x, y, '#ff8a8a'); front.set(x + 1, y - 1, '#3f7a2a'); });
    if (season === 'autumn') { for (let i = 0; i < 3; i++) { const x = Math.round(Math.sin(i * 2.7 + f / 9) * (cw + 3)), y = cy + ((f * 1 + i * 11) % (bry * 2 + ch + 10)); front.set(x, y, ['#ffb000', '#e8323f', '#e8862a'][i]); } }
    if (season === 'winter') { for (let x = -cw + 1; x <= cw - 1; x++) { const yTop = (() => { for (let y = top - 2; y < cy + ch; y++) if (back.has(x, y)) return y; return null; })(); if (yTop != null) { back.set(x, yTop, '#ffffff'); if (Math.abs(x) % 3 === 0) back.set(x, yTop + 1, '#e8f4ff'); } } for (let i = 0; i < 3; i++) front.set(Math.round(Math.sin(i * 2.1) * (cw + 4)), top + ((f + i * 9) % 30), '#ffffff'); }
    // Vogelhäuschen ab 7, Glühwürmchen ab 8, goldene Blätter ab 10
    if (s >= 7) { const vx = -Math.round(cw * .6), vy = cy + Math.round(ch * .2); front.rect(vx - 1, vy, 4, 3, '#c96a3a'); front.set(vx, vy - 1, '#e8323f'); front.set(vx + 1, vy - 1, '#e8323f'); front.set(vx + 1, vy - 2, '#e8323f'); front.set(vx + 1, vy + 1, '#3a2410'); }
    if (s >= 8) for (let i = 0; i < 4; i++) { const a = f / 12 + i * 1.6; if ((f + i * 3) % 8 < 5) front.set(Math.round(Math.cos(a) * (cw + 5)), cy + Math.round(Math.sin(a) * (ch + 3)), '#fff6a0'); }
    if (s >= 10) { for (let i = 0; i < 8; i++) { const x = Math.round(Math.cos(i * .8) * cw * .8), y = cy + Math.round(Math.sin(i * 1.3) * ch * .7); front.set(x, y, (f + i) % 6 ? K.gold : '#ffffff'); } }
    g.top = top;
    return {hcx: 0, hcy, top: g.top, rx, ry};
  },
};

// Sprüche & Alltagsszenen
SAY_LINE.elefant = [['Ich vergesse nie eine Quest. Elefantengedächtnis! 🐘', 'wave'], ['*TÖRÖÖÖ* … oh, war das zu laut? 🎺', 'laugh'], ['Mit meinen Ohren hör ich sogar, wie du Quests abhakst 👂', 'look']];
SAY_LINE.baum = [['Ich wurzel mich hier jetzt ein. Gemütlich! 🌳', 'stretch'], ['Psst … in meiner Krone wohnt jemand 🐦', 'look'], [`Draußen ist ${({spring: 'Frühling – ich blühe! 🌸', summer: 'Sommer – Äpfel für alle! 🍎', autumn: 'Herbst – ich verliere Blätter 🍂', winter: 'Winter – mir ist kalt an den Ästen ❄️'})[treeSeason()]}`, 'hop']];
SCENES.push(
  {id: 'dusche', n: 'Duscht sich mit dem Rüssel', st: [3, 10], line: 'elefant', dur: 7, say: ['Ahhh, erfrischend! 💦', 'Elefanten-Dusche – kostenlos!'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', armsUp: true}); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI, rr = 6 + ((FRAME + i) % 6); P(c, r.x + Math.round(Math.cos(a) * rr), r.top + 2 - Math.round(Math.sin(a) * rr * .8) + ((FRAME + i) % 3), i % 2 ? '#9be0ff' : '#e6fbff'); } }},
  {id: 'troete', n: 'Trötet eine Fanfare', st: [4, 10], line: 'elefant', dur: 6, say: ['TÖRÖÖÖÖ! 🎺', 'Das war für dich – Applaus bitte!'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', armsUp: true, dy: hop(t, 5, 2)}); for (let i = 0; i < 3; i++) { const nx = r.x + 6 + i * 5 + Math.round(t * 6) % 6, ny = r.top - 2 - i * 3 - ((FRAME + i * 2) % 4); P(c, nx, ny, '#1a1030'); P(c, nx, ny + 1, '#1a1030'); P(c, nx - 1, ny + 2, '#1a1030'); P(c, nx + 1, ny, '#1a1030'); } }},
  {id: 'vogelnest', n: 'Bekommt Besuch von einem Vogel', st: [4, 10], line: 'baum', dur: 8, say: ['Willkommen in meiner Krone! 🐦', 'Pieps zurück!'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy'}); const fly = Math.min(1, t / 3), bx = Math.round(78 - (78 - r.x) * fly), by = Math.round(10 + (r.top + 2 - 10) * fly) - (fly < 1 ? Math.round(Math.sin(t * 9) * 2) : 0); P(c, bx, by, '#ffe14f'); P(c, bx + 1, by, '#ffe14f'); P(c, bx - 1, by, '#ffe14f'); P(c, bx - 2, by, '#ff8a3d'); P(c, bx, by - 1, (FRAME % 4 < 2 && fly < 1) ? '#ffe14f' : '#1a1030'); if (fly >= 1 && FRAME % 10 < 5) sparkPx(c, r.x + 3, r.top - 4, '#ff8fc7'); }},
  {id: 'blaetter', n: 'Schüttelt seine Blätter', st: [4, 10], line: 'baum', dur: 7, say: ['Schüttel, schüttel! 🍃', 'Frisur sitzt wieder.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', rot: Math.sin(t * 12) * .08}); const cols = {spring: ['#ff8fc7', '#ffffff'], summer: ['#4ab83a', '#7ad86a'], autumn: ['#e8862a', '#ffb000'], winter: ['#ffffff', '#e8f4ff']}[treeSeason()]; for (let i = 0; i < 10; i++) { const x = r.x - 10 + ((i * 7 + FRAME) % 22), y = r.top + ((FRAME * 2 + i * 5) % (GROUND - r.top)); P(c, x, y, cols[i % 2]); } }}
);
SCENES.forEach(s0 => { if (!SCENE[s0.id]) SCENE[s0.id] = s0; });

// Story für beide
STORY_LINES.elefant = ['Plopp! Aus dem großen grauen Ei purzelt {name} – mit Ohren, die fast größer sind als der Rest. Es tapst sofort auf dich zu.',
  '{name} entdeckt seinen Rüssel. Erst kitzelt es dich damit, dann sich selbst. Ihr lacht beide.',
  'Neugierig schnuppert {name} an allem, was du tust. Jede erledigte Quest merkt es sich – Elefanten vergessen nie.',
  'Teenie-Elefant! {name} trötet morgens laut zum Aufstehen. Disziplin hilft – euch beiden.',
  'Die Ohren werden riesig. Wenn {name} sie ausbreitet, wirkt es doppelt so groß – praktisch gegen Gegner.',
  'Erwachsen. Stoßzähne glänzen in der Sonne. {name} ist ruhig, stark und weiß genau, wo es hingehört: an deine Seite.',
  'Champion der Steppe! {name} trägt jetzt eine bunte Schmuckdecke. Alle Tiere machen ihm Platz.',
  'Ultra-Form: Ein kleiner gelber Vogel wohnt jetzt auf {name}s Kopf. Die beiden sind unzertrennlich.',
  'Mega! Wenn {name} durch die Steppe zieht, bebt der Boden – und trotzdem tritt es nie auf eine Blume.',
  'LEGENDE. Eine goldene Krone, goldene Stoßzähne. Aus einem tapsigen Baby wurde der König der Steppe – dein König.'];
STORY_LINES.baum = ['Knack! Aus dem Ei rollt ein Samenkorn – {name}. Oben guckt ein winziges grünes Blatt heraus. Es hat sofort Wurzeln bei dir geschlagen.',
  '{name} streckt sich zur Sonne. Ein zweites Blatt! Es ist so stolz, dass es fast umkippt.',
  'Drei Blätter, viel Neugier: {name} spürt jede deiner Quests wie einen warmen Sonnenstrahl.',
  'Teenie-Baum! {name} hat jetzt Äste und benutzt sie zum Winken – meistens in die falsche Richtung.',
  'Die Krone wird dichter. Im Stamm öffnet sich ein kleines Astloch – ein perfektes Versteck für Geheimnisse.',
  'Erwachsen. {name} steht fest verwurzelt. Stürme biegen seine Äste, aber nichts bringt es zu Fall.',
  'Champion des Waldes! Ein Vogelhäuschen hängt jetzt in {name}s Krone – die erste Mieterin ist schon eingezogen.',
  'Ultra-Form: Glühwürmchen tanzen nachts um {name}. Deine Routinen sind seine Jahresringe.',
  'Mega! {name} ist so alt und weise, dass andere Bäume ihn um Rat fragen. Seine Antwort: „Jeden Tag ein bisschen.“',
  'LEGENDE. Goldene Blätter, eine Krone aus Licht. Aus einem Samenkorn wurde ein uralter Baum – dein Baum.'];

// Entwicklermodus: zwischen allen Pixelmonstern wechseln
function devMonSec(B, sec) {
  const p = S.pet; const cur = p ? p.line : '';
  return sec('PIXELMONSTER WECHSELN', `<select id="dvline" class="devsel">${Object.entries(LINES).map(([id, L]) => `<option value="${id}" ${id === cur ? 'selected' : ''}>${esc(L.name)} (${esc(L.elem)})</option>`).join('')}</select>`
    + `<select id="dvstage" class="devsel">${STAGE_NAMES.map((n, i) => i ? `<option value="${i}" ${p && p.stage === i ? 'selected' : ''}>Stufe ${i}: ${n}</option>` : '').join('')}</select>`
    + B('mswitch', '🔄 Wechseln (Art + Stufe)', 'pri') + B('mnext', '⏭ Nächste Art') + B('mshiny', p && p.shiny ? 'Glanz aus' : '✨ Glanz an') + B('mcol', 'Körperfarbe zurücksetzen'));
}
function devMonAction(a) {
  const p = S.pet; if (!['mswitch', 'mnext', 'mshiny', 'mcol'].includes(a)) return false;
  if (!p || p.dead) { toast('Erst ein Pixelmonster haben.'); return true; }
  const keys = Object.keys(LINES);
  if (a === 'mswitch') { p.line = $('#dvline').value; const st = +$('#dvstage').value; p.stage = st; p.xp = Math.max(p.xp, STAGE_XP[st] || 0); if (p.xp >= (STAGE_XP[st + 1] || Infinity)) p.xp = STAGE_XP[st]; }
  if (a === 'mnext') { p.line = keys[(keys.indexOf(p.line) + 1) % keys.length]; if (!p.stage) p.stage = 1; }
  if (a === 'mshiny') p.shiny = !p.shiny;
  if (a === 'mcol') p.look = Object.assign({}, p.look, {col: null});
  if (p.stage > 0 && !p.name) p.name = LINES[p.line].name;
  try { _petCache.clear(); _itemIconCache.clear(); _sgeo.clear(); } catch (e) { logErr('73:153', e); } try { _compSt = null; } catch (e) { logErr('73:153', e); }
  save(); try { renderTop(); renderView(); } catch (e) { logErr('73:154', e); } devLiveEnsure(); toast(`${LINES[p.line].name} · Stufe ${p.stage}${p.shiny ? ' · Glanz' : ''}`); devModal(); return true;
}

// Pixel-Würfel für die Spiele-Kachel (20×20, schräg von oben, eigene Kontur)
function drawPixelDie(c) {
  const M = new Map(), set = (x, y, col) => M.set(x + ',' + y, col);
  for (let y = 7; y <= 18; y++) for (let x = 2; x <= 13; x++) set(x, y, y === 18 ? '#e6e0f2' : '#ffffff'); // Vorderseite
  for (let y = 3; y <= 6; y++) for (let x = 9 - y; x <= 20 - y; x++) set(x, y, '#f3efff'); // Oberseite
  for (let x = 14; x <= 17; x++) for (let y = 20 - x; y <= 32 - x; y++) set(x, y, x === 14 ? '#cfc6e6' : '#bdb2dc'); // rechte Seite
  [[4, 9], [10, 9], [7, 12], [4, 15], [10, 15]].forEach(([x, y]) => { set(x, y, '#e8323f'); set(x + 1, y, '#e8323f'); set(x, y + 1, '#b81c2a'); set(x + 1, y + 1, '#b81c2a'); });
  set(10, 4, '#1a1030'); set(11, 4, '#1a1030'); set(15, 9, '#1a1030'); set(15, 10, '#1a1030'); set(16, 13, '#1a1030'); set(16, 14, '#1a1030');
  set(3, 8, '#ffffff'); for (let x = 3; x <= 12; x++) set(x, 7, '#f0ecfa');
  c.clearRect(0, 0, 20, 20);
  for (const k of M.keys()) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!M.has((x + dx) + ',' + (y + dy))) { c.fillStyle = '#1a1030'; c.fillRect(x + dx, y + dy, 1, 1); } }
  for (const [k, col] of M) { const [x, y] = k.split(',').map(Number); c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  c.fillStyle = '#1a1030'; for (let x = 2; x <= 13; x++) c.fillRect(x, 6, 1, 1); for (let y = 7; y <= 18; y++) c.fillRect(14, y - 1 + (y > 17 ? 0 : 0), 0, 0);
  for (let i = 0; i < 4; i++) c.fillRect(14 + i, 6 - i, 1, 1); for (let y = 7; y <= 18; y++) c.fillRect(13 + 1, y, 0, 0);
}

/* ===== v3.28: Getrenntes Testprofil (Entwicklermodus) & sicheres Zurücksetzen ===== */
async function devStoreCopy(from, to) { // Kern in localStorage, Ereignisse/Fotos je nach Speicherort (v3.107: auch IndexedDB)
  const v = localStorage.getItem(from); if (v === null) localStorage.removeItem(to); else localStorage.setItem(to, v);
  await copyExtras(from, to);
}
async function devProfileSwitch(on) {
  if (on && IS_RELEASE) return; // v3.255: im Release-Bau nicht erreichbar
  try { saveNow(); await _xQueue; } catch (e) { logErr('73:176', e); }
  SAVE_LOCK = true; // solange KEY und S nicht zusammenpassen, darf nichts gespeichert werden
  try {
    try {
      if (on) { if (!localStorage.getItem(DEVKEY)) await devStoreCopy(MAINKEY, DEVKEY); localStorage.setItem('pixelyou_prof', 'dev'); KEY = DEVKEY; }
      else { localStorage.removeItem('pixelyou_prof'); KEY = MAINKEY; if (DEV_OFF) { DEV_OFF = 0; window.Date = _RealDate; } } // v3.255: Zeitreise bleibt im Testprofil
    } catch (e) { logErr('73:profile', e); return toast('Profilwechsel nicht möglich – Speicher voll?'); }
    _savedEv = -1; _savedPh = ''; await preloadExtras(); S = null; load(); S.dev = on; try { stopMusic(); } catch (e) { logErr('73:181', e); } closeModal(); boot();
  } finally { SAVE_LOCK = false; }
  toast(on ? '<b>Testprofil aktiv.</b> Alles hier ist getrennt von deinem echten Profil.' : '<b>Zurück in deinem Profil.</b> Unverändert wie vorher.', 4000);
}
async function devCopyMain() {
  if (!inDevProfile()) return; SAVE_LOCK = true;
  try {
    try { await devStoreCopy(MAINKEY, DEVKEY); } catch (e) { logErr('73:copy', e); return toast('Kopieren fehlgeschlagen.'); }
    _savedEv = -1; _savedPh = ''; await preloadExtras(); load(); S.dev = true; closeModal(); boot();
  } finally { SAVE_LOCK = false; }
  toast('Testprofil ist jetzt eine Kopie deines echten Profils.');
}
function hardResetModal() {
  const dev = inDevProfile();
  const body = openModal(dev ? 'Testprofil zurücksetzen' : 'Alles zurücksetzen', `<p>${dev ? '<b>Testprofil:</b> Nur dieses Profil wird zurückgesetzt. Dein echtes Profil bleibt unberührt.' : '<b>Achtung:</b> Dieser Knopf löscht <b>alles</b> endgültig — Quests, Statistik, Erfolge, Bosse, Tagebuch, Fotos und dein Pixelmonster. Ein neues Ei oder der Tod deines Pixelmonsters setzt <b>nichts</b> davon zurück – nur dieser Knopf.'}</p>
    <p class="muted">Tipp: Mach vorher ein Backup (Einstellungen → Backup). Es gibt <b>keinen Undo</b>.</p>
    <div class="field"><strong>Was gelöscht wird:</strong>
      <ul style="margin:4px 0 8px 18px;text-align:left">
        <li>Spielstand (Quests, Arena, Statistik, Erfolge, Eigenschaften)</li>
        <li>Dein Pixelmonster und alle Hotel-Gäste</li>
        <li>Tagebucheinträge und Fotos</li>
        <li>Geräte-Einstellungen und Backup-Einstellungen</li>
      </ul>
    </div>
    <div class="field"><label>Zum Bestätigen <b>LÖSCHEN</b> eintippen</label><input id="hrin" autocomplete="off" autocapitalize="characters" placeholder="LÖSCHEN"></div>
    <div class="field" style="margin-top:6px"><label><input type="checkbox" id="hrchk"> Ich habe ein Backup gemacht und bin sicher.</label></div>
    <div class="row" style="gap:8px"><button class="btn" id="hrno">Abbrechen</button><button class="btn bad grow" id="hrgo" disabled>Endgültig löschen</button></div>`);
  const inp = $('#hrin', body), chk = $('#hrchk', body), go = $('#hrgo', body);
  const check = () => { go.disabled = inp.value.trim().toUpperCase() !== 'LÖSCHEN' || !chk.checked; };
  inp.oninput = check; chk.onchange = check;
  $('#hrno', body).onclick = () => closeModal();
  go.onclick = () => { if (go.disabled) return; clearExtras(KEY); _savedEv = -1; _savedPh = ''; S = defaultState(); S.dev = dev; save(); closeModal(); boot(); };
}

/* ===== v3.28: Kleines Eis-Symbol statt "KRYO"-Schriftzug im Display ===== */
function drawIceIcon(ctx, x, y) {
  const c1 = LCD_MODE ? LCD_PAL[0] : '#1a6cc2', c2 = LCD_MODE ? LCD_PAL[2] : '#bfefff';
  ['...#...', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '...#...'].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') { ctx.fillStyle = (i === 3 || j === 3) ? c1 : c2; ctx.fillRect(x + i, y + j, 1, 1); ctx.fillStyle = c1; } }));
}

/* ===== v3.28: Gehäuse & Display je Gerät (Ei / Konsole) – Hintergrund bleibt gemeinsam ===== */
function installFrameLooks() {
  const st = S.settings; if (!st) return;
  [['shell', 'sh_lila'], ['lcd', 'lcd_farbe'], ['shellPrint', 'none'], ['shellPrintStrong', false]].forEach(([k, def]) => { // v3.257: Gehäusemuster wieder je Gerät (Andi)
    const d = Object.getOwnPropertyDescriptor(st, k); if (d && d.get) return; const by = k + 'By'; const cur = (d && d.value) || def;
    st[by] = Object.assign({egg: cur, console: cur}, st[by] || {}); delete st[k];
    Object.defineProperty(st, k, {enumerable: true, configurable: true, get() { return st[by][st.frame === 'console' ? 'console' : 'egg'] || def; }, set(v) { st[by][st.frame === 'console' ? 'console' : 'egg'] = v; }});
  });
}

/* ===== v3.28: Ruhezustände – Fokus, Pause, Eis, Ausflug: keine Meldungen, kein Blinken ===== */
function focusBlocked(quiet) { if (!S || !S.focus) return false; if (!quiet) { sfx('no'); toast('Fokus läuft – das geht nach dem Fokus. Quests kannst du ganz normal bearbeiten.'); } return true; }
const FOCUS_LOCKED = ['feedModal', 'gamesModal', 'medModal', 'cuddleModal', 'discModal', 'trainModal', 'lookModal', 'tripModal', 'gardenModal', 'cookModal', 'startClean', 'startPoop', 'toggleLight', 'discoNext', 'photoChoice', 'stkEditStart', 'hotelModal', 'graveyardModal', 'itemModal', 'openChest', 'tryWake', 'friendsModal', 'albumModal'];
FOCUS_LOCKED.forEach(n => { const f = window[n]; if (typeof f !== 'function') return; window[n] = function (...a) { if (focusBlocked(n === 'tryWake')) return; return f.apply(this, a); }; });
{ const _mv = window.maybeVisitor; if (typeof _mv === 'function') window.maybeVisitor = function (...a) { if (S && (S.focus || S.petPause || (S.pet && S.pet.lightOff))) return; return _mv.apply(this, a); }; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#nav [data-tab="shop"], [data-ss]'); if (b && S && S.focus) { e.stopImmediatePropagation(); e.preventDefault(); focusBlocked(); } }, true);
{ const _cf = window.checkFocus; window.checkFocus = function () { const f = S.focus; const fin = f && now() >= f.start + f.dur * 6e4; _cf(); if (fin && !S.focus) { S.stats.focusBest = Math.max(S.stats.focusBest || 0, f.dur); track('focus_done', {min: f.dur}); document.body.classList.remove('focuslock'); renderView(); } }; }

/* ===== v3.28: Fokus-Zeit frei ziehen – mit Einrast-Meilensteinen ===== */
const FOCUS_MS = [15, 30, 45, 60, 90, 120];
function focusSetupModal() {
  let val = S.ui.focusDur || 25; const MIN = 5, MAX = 180;
  const KV = [5, 15, 30, 45, 60, 90, 120, 180]; // Meilensteine gleichmäßig verteilt – kurze Zeiten fein einstellbar
  const pos = v => { for (let i = 1; i < KV.length; i++) if (v <= KV[i]) return (i - 1 + (v - KV[i - 1]) / (KV[i] - KV[i - 1])) / (KV.length - 1) * 100; return 100; };
  const valAt = r => { const u = clamp(r, 0, 1) * (KV.length - 1), i = Math.min(KV.length - 2, Math.floor(u)); return KV[i] + (u - i) * (KV[i + 1] - KV[i]); };
  const body = openModal('Fokus-Timer', `<p style="margin-top:0">Leg das Handy weg und konzentrier dich. Dein Pixelmonster setzt sich an den Schreibtisch und lernt mit: ½ XP pro Minute (max. 60 am Tag), Intellekt wächst mit.</p>
    <div class="fdval"><b id="fdv">${val}</b><span>MIN</span></div><div class="fdial" id="fdial"><div class="fdtrack"><i class="fdfill" id="fdfill"></i>${FOCUS_MS.map(m => `<em style="left:${pos(m)}%" data-fdm="${m}"><s></s><small>${m}</small></em>`).join('')}<b class="fdknob" id="fdknob"></b></div></div>
    <p class="hint center" style="margin:4px 0 10px">Ziehen zum Einstellen · rastet bei 15, 30, 45, 60, 90 und 120 Min. ein</p>
    <p class="hint">Während des Fokus sind Pixel-Pflege, Spiele, Erleben und Shop gesperrt. Quests, Arena und Statistik gehen weiter.</p>
    <button class="btn ok bigbtn" id="fdgo">Fokus starten</button>`);
  const tr = body.querySelector('.fdtrack'), kn = $('#fdknob', body), fill = $('#fdfill', body), out = $('#fdv', body); let lastMs = null;
  const show = () => { kn.style.left = pos(val) + '%'; fill.style.width = pos(val) + '%'; out.textContent = val; body.querySelectorAll('[data-fdm]').forEach(e => e.classList.toggle('on', +e.dataset.fdm <= val)); };
  const setFrom = x => { const R = tr.getBoundingClientRect(); let v = Math.round(valAt((x - R.left) / R.width)); const near = FOCUS_MS.find(m => Math.abs(pos(m) - pos(v)) <= 2.2); if (near) v = near; else v = Math.max(MIN, Math.round(v / 5) * 5);
    if (v !== val) { val = v; if (near && near !== lastMs) { sfx('sel'); if (S.settings.vib && navigator.vibrate) try { navigator.vibrate(18); } catch (e) { logErr('73:244', e); } } lastMs = near || null; show(); } };
  const dial = $('#fdial', body); dial.onpointerdown = e => { e.preventDefault(); try { dial.setPointerCapture(e.pointerId); } catch (er) { logErr('73:245', er); } setFrom(e.clientX); const mv = ev => setFrom(ev.clientX); const up = () => { dial.removeEventListener('pointermove', mv); dial.removeEventListener('pointerup', up); dial.removeEventListener('pointercancel', up); }; dial.addEventListener('pointermove', mv); dial.addEventListener('pointerup', up); dial.addEventListener('pointercancel', up); };
  show();
  $('#fdgo', body).onclick = () => { S.ui.focusDur = val; S.focus = {start: now(), dur: val}; track('focus_start', {min: val}); save(); closeModal(); sfx('ok'); S.ui.tab = 'pet'; renderNav(); renderView(); window.scrollTo(0, 0); toast(`Fokus gestartet: ${val} Min.`); };
}

/* ===== v3.28: Navigation – Zustand für eine Weile merken statt ständig auf Anfang zu springen ===== */
const UI_KEEP_MS = 10 * 6e4; let _tabMem = {};
function resetTransientUI(to) {
  const from = S.ui.tab; if (from && from !== to) _tabMem[from] = {t: now(), y: window.scrollY};
  if (from === 'pet' && to !== 'pet' && typeof qsStop === 'function') qsStop(); // v3.163: Quest-Schild + Sprechblase enden beim Verlassen des Pixel-Reiters
  if (discoOn && to !== 'pet') discoStop(); // Disco endet sauber samt Musik
  menuSel = -1; if (mode !== 'normal') { mode = 'normal'; cleanState = null; } stEdit = false;
  const fresh = !_tabMem[to] || now() - _tabMem[to].t > UI_KEEP_MS;
  // v3.211 Bedien-Test: Filter, Ansicht und Klappzustände bleiben erhalten (vorher: nach 10 Min. alles zugeklappt, Filter auf „Alle“).
  // Nur die Archiv-Ansicht ist ein Abstecher und geht zurück auf „Alle“ (der Shop-Favoritenfilter bleibt, v3.220).
  if (to === 'quests' && fresh && S.ui.questCat === 'archive') S.ui.questCat = 'all';
  _tabMem._restore = !fresh && _tabMem[to] ? {tab: to, y: _tabMem[to].y} : null;
}
const _hsKey = el => el.tagName + '.' + el.className + '#' + (el.id || '');
function hsGrab(root) { const m = []; if (!root) return m; root.querySelectorAll('.chips,.seg,.catgrid,.qfilter,.stkcats,.shopnav,.subtabs,.tabs,.grptabs,[data-hs]').forEach(el => { if (el.scrollLeft > 0) m.push([_hsKey(el), el.scrollLeft]); }); root.querySelectorAll('*').forEach(el => { if (el.scrollLeft > 0 && !m.some(x => x[0] === _hsKey(el))) m.push([_hsKey(el), el.scrollLeft]); }); return m; }
function hsPut(root, m) { if (!root || !m.length) return; const seen = {}; m.forEach(([k, x]) => { const list = [...root.querySelectorAll('*')].filter(el => _hsKey(el) === k); const i = seen[k] = (seen[k] || 0); const el = list[i]; seen[k]++; if (el) el.scrollLeft = x; }); }
{ const _om = window.openModal; window.openModal = function (title, html, onClose) {
  const mb = $('#mbody'); const hs = mb ? hsGrab(mb) : []; const res = _om(title, html, onClose); if (hs.length && res) hsPut(res, hs); try { pixelWorldClean(res); } catch (e) { logErr('73:272', e); } return res;
}; }
// Nach einem Tab-Wechsel nicht nach oben springen, wenn wir die alte Position wiederherstellen
{ const _st = window.scrollTo.bind(window); window.scrollTo = function (x, y) { if (_tabMem._restore && (y === 0 || (x && x.top === 0))) return; return _st(x, y); }; }

/* ===== v3.28: Fokus – gesperrte Bereiche sichtbar markieren ===== */
function focusLockMarks() {
  if (!S.focus || S.ui.tab !== 'pet') return; document.querySelectorAll('#view .actions, #view .erlpanel').forEach(el => { if (el.querySelector('.flockcap')) return; const c = document.createElement('div'); c.className = 'flockcap'; c.innerHTML = '<b>FOKUS</b><span>gesperrt bis der Timer endet</span>'; el.style.position = 'relative'; el.appendChild(c); });
}

/* ===== v3.28: Disco – sichtbarer Ausschalter direkt am Display ===== */
function discoBtnSync() {
  let b = document.getElementById('discooff'); const want = discoOn && S.ui.tab === 'pet' && document.querySelector('#view .device');
  if (!want) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'discooff'; b.className = 'discooff'; b.innerHTML = '<i></i>DISCO AUS'; b.onclick = () => { discoStop('Disco aus.'); sfx('sel'); discoBtnSync(); }; }
  const dv = document.querySelector('#view .device'); if (b.parentNode !== dv) dv.appendChild(b);
}
['discoNext', 'discoStop'].forEach(n => { const f = window[n]; if (typeof f === 'function') window[n] = function (...a) { const r = f.apply(this, a); try { discoBtnSync(); } catch (e) { logErr('73:289', e); } return r; }; });
// Pixelmonster antippen beendet Disco ebenfalls → Knopf mit aufräumen
setInterval(() => { try { if (!discoOn && document.getElementById('discooff')) discoBtnSync(); } catch (e) { logErr('73:291', e); } }, 800);

/* ===== v3.28: Erklärungen zu Power, Freundschaft, XP-Bonus (antippen) ===== */
document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('[data-ct]'); if (s && s.title) { sfx('sel'); toast(s.title, 4500); } });

/* ===== v3.28: Sticker-Editor – Seite nicht mehr aus dem Bild scrollen ===== */
window.addEventListener('scroll', () => {
  if (!document.body.classList.contains('stkedit')) return; const dv = document.querySelector('#view .device'), tb = document.getElementById('stktb'); if (!dv) return;
  const R = dv.getBoundingClientRect(), th = tb ? tb.offsetHeight : 0, y = window.scrollY;
  const minY = y + R.top - 70, maxY = y + R.bottom - (window.innerHeight - th) + 12;
  const lo = Math.min(minY, maxY), hi = Math.max(minY, maxY); if (y < lo - 1) window.scrollTo(0, lo); else if (y > hi + 1) window.scrollTo(0, hi);
}, {passive: true});

/* ===== v3.28: Keine Emojis in der Pixelwelt (Spiele, Display, Erleben) ===== */
const EMO_SET = new Set([...'✨⭐⚡❤✈⏱⏳⌛⏰☀☁⛅✅❌❗❓⚽☕⚠✔✖➕➖⛔⛄⚔⚒⛏⚙⚗⚖⛳⛺⛵⚓☂☔⌚⌨✉✏✂✍⚾⛸☘⚜❄☃']);
const EMO_ANY = /\p{Extended_Pictographic}/u;
const emoStrip = t => t.replace(/[\u{1F1E6}-\u{1F1FF}]/gu, '').replace(/\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic}️?)*|️|‍/gu, m => { const c = m.codePointAt(0); return (c >= 0x1F000 || m.length > 1 && /️|‍/.test(m) || EMO_SET.has(m[0]) || m === '️' || m === '‍') ? '' : m; }).replace(/ {2,}/g, ' ');
const EMO_RX = {test: t => EMO_ANY.test(t) || /️/.test(t), lastIndex: 0};
const GAME_CV = /^(gcv|trcv|trcv2|surfcv|dicecv|cudcv|coincv|dpcv|dpov|stcv|trycv|hatchcv)$/;
function deEmoji(root) { if (!root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(n => { if (EMO_RX.test(n.nodeValue)) { const v = emoStrip(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } }); }
function isPixelWorld(root) { return !!(root && ([...root.querySelectorAll('canvas[id]')].some(c => GAME_CV.test(c.id)) || root.querySelector('.gamecard,.gamewrap,.exgrid,.trstage'))); }
function pixelWorldClean(root) { if (isPixelWorld(root)) deEmoji(root); }
new MutationObserver(ms => { const mb = document.getElementById('mbody'); if (mb && isPixelWorld(mb)) { for (const m of ms) { if (m.type === 'characterData') { if (EMO_RX.test(m.target.nodeValue)) deEmoji(m.target.parentNode); EMO_RX.lastIndex = 0; } else m.addedNodes.forEach(n => { if (n.nodeType === 3) { if (EMO_RX.test(n.nodeValue)) deEmoji(n.parentNode); EMO_RX.lastIndex = 0; } else if (n.nodeType === 1) deEmoji(n); }); } } document.querySelectorAll('#view .erlpanel small, #view .devtop .chip').forEach(el => { if (EMO_RX.test(el.textContent)) deEmoji(el); EMO_RX.lastIndex = 0; }); })
  .observe(document.body, {childList: true, subtree: true, characterData: true});

/* ===== v3.28: Besiegte Bosse fürs Freundebuch ===== */
function bossBookAdd(f, days) {
  S.bossBook = S.bossBook || {}; const e = S.bossBook[f.id] || (S.bossBook[f.id] = {name: f.name, look: f.look, addict: !!f.addict, first: dkey(), wins: 0, lvl: 1, best: 0});
  e.name = f.name; e.look = f.look; e.wins++; e.last = dkey(); e.lvl = Math.max(e.lvl || 1, f.lvl || 1); if (days) e.best = Math.max(e.best || 0, days);
}
function bossBookList() {
  S.bossBook = S.bossBook || {};
  (S.foes || []).forEach(f => { if (S.bossBook[f.id]) { S.bossBook[f.id].lvl = Math.max(S.bossBook[f.id].lvl, f.defeated ? (f.lvl || 1) : (f.lvl || 1) - 1 || 1); return; }
    if (!f.addict && (f.defeated || f.wonAt || (f.lvl || 1) > 1)) S.bossBook[f.id] = {name: f.name, look: f.look, addict: false, first: f.wonAt || dkey(), last: f.wonAt || dkey(), wins: Math.max(1, (f.lvl || 1) - (f.defeated ? 0 : 1)), lvl: f.defeated ? (f.lvl || 1) : Math.max(1, (f.lvl || 1) - 1), best: 0};
    if (f.addict && (f.tier || 0) > 0) S.bossBook[f.id] = {name: f.name, look: f.look, addict: true, first: dkey(), last: dkey(), wins: f.tier, lvl: f.tier, best: ADDICT_TIERS[Math.min(f.tier, ADDICT_TIERS.length) - 1]}; });
  return Object.values(S.bossBook).sort((a, b) => (b.last || '').localeCompare(a.last || ''));
}

/* ===== v3.28: Kategorien – 6 feste Grundkategorien, der Rest ist löschbar ===== */
const CAT_FIXED = ['fit', 'health', 'learn', 'crea', 'social', 'home'];
const catDeletable = id => !CAT_FIXED.includes(id) && !!CAT[id];
function catColRow(id) {
  const c = CAT[id]; if (!c) return ''; const isDef = !c.custom && c.col === CAT_DEF_COL[id]; const used = S.habits.filter(x => x.cat === id).length; const others = CATS.filter(x => x.id !== id);
  const hidden = (S.hiddenCats || []).filter(h => CAT[h] && !CATS.includes(CAT[h]));
  return `<details class="catfold" ${window._ccOpen ? 'open' : ''} ontoggle="window._ccOpen=this.open"><summary>Farbe &amp; Kategorie verwalten</summary><div class="catcol"><small>Farbe für <b>${esc(c.name)}</b></small><div class="row wrap">${NEWCAT_COLS.concat(CAT_DEF_COL[id] && !NEWCAT_COLS.includes(CAT_DEF_COL[id]) ? [CAT_DEF_COL[id]] : []).map(col => `<button class="swatch sm ${c.col === col ? 'on' : ''}" data-ccol="${col}" style="background:${col}" aria-label="Farbe ${col}${c.col === col ? ' (gewählt)' : ''}"></button>`).join('')}${!c.custom && !isDef ? '<button class="chip" data-ccol="reset">↺ Standard</button>' : ''}</div>
    ${catDeletable(id) ? `<div class="catdel">${used ? `<label>${used} ${used === 1 ? 'Quest' : 'Quests'} verschieben nach</label><select id="ccmove">${others.map(o => `<option value="${o.id}">${esc(o.short)}</option>`).join('')}</select>` : ''}<button class="chip bad" id="ccdel">Kategorie löschen</button></div>` : `<div class="hint" style="margin:4px 0 0">Grundkategorie – kann nicht gelöscht werden.</div>`}
    ${hidden.length ? `<div class="catrest"><small>Gelöscht:</small>${hidden.map(h => `<button class="chip" data-ccrest="${h}">↺ ${esc(CAT[h].short)}</button>`).join('')}</div>` : ''}</div></details>`;
}
function deleteCustomCat(id) {
  if (!catDeletable(id)) return toast('Grundkategorien bleiben erhalten.'); const to = ($('#ccmove') || {}).value || CAT_FIXED[0];
  S.habits.forEach(x => { if (x.cat === id) x.cat = to; }); S.foes.forEach(f => { if (f.cat === id) f.cat = to; });
  const c = CAT[id]; if (c.custom) { S.customCats = (S.customCats || []).filter(x => x.id !== id); S.catArchive = S.catArchive || []; if (!S.catArchive.some(x => x.id === id)) S.catArchive.push(c); }
  S.hiddenCats = [...new Set([...(S.hiddenCats || []), id])]; const i = CATS.findIndex(x => x.id === id); if (i >= 0) CATS.splice(i, 1); track('category_del', {name: c.name}); save(); // bleibt in CAT: alte Einträge & Statistik bleiben lesbar
}
function catRestore(id) {
  const c = CAT[id]; if (!c) return; S.hiddenCats = (S.hiddenCats || []).filter(x => x !== id); if (c.custom) { S.catArchive = (S.catArchive || []).filter(x => x.id !== id); S.customCats = S.customCats || []; if (!S.customCats.some(x => x.id === id)) S.customCats.push(c); }
  if (!CATS.includes(c)) { const ord = Object.keys(CAT_DEF_COL); const k = ord.indexOf(id); let at = CATS.length; if (k >= 0) { at = CATS.findIndex(x => ord.indexOf(x.id) > k || ord.indexOf(x.id) < 0); if (at < 0) at = CATS.length; } CATS.splice(at, 0, c); }
  save(); toast(`Kategorie ${esc(c.short)} ist wieder da.`);
}
/* v3.255: Eigene Kategorien landen an vielen Stellen ungeschützt im HTML (Name, Kürzel, Farbe im style). Damit weder ein
   Tippfehler noch ein präpariertes Backup Code einschleusen kann, werden die Felder hier einmal zentral bereinigt. */
function catClean(c) {
  if (!c || typeof c !== 'object') return c; const t = (v, n) => String(v == null ? '' : v).replace(/[<>"'`&\\]/g, '').slice(0, n);
  c.name = t(c.name, 40) || 'Kategorie'; c.short = t(c.short, 14) || c.name.slice(0, 10); c.trait = t(c.trait, 30) || 'Eigenes'; c.tk = t(c.tk, 4) || c.trait.slice(0, 3).toUpperCase(); c.desc = t(c.desc, 80); c.icon = t(c.icon, 16);
  if (!/^#[0-9a-f]{3,8}$/i.test(String(c.col || ''))) c.col = '#9b6bff';
  c.id = String(c.id || '').replace(/[^a-zA-Z0-9_-]/g, '') || 'cc_' + uid().slice(0, 6); return c;
}
function registerCustomCats() {
  (S.customCats || []).forEach(catClean); (S.catArchive || []).forEach(catClean);
  (S.customCats || []).forEach(c => { if (!CATS.includes(CAT[c.id] || c)) CATS.push(c); CAT[c.id] = CAT[c.id] || c; }); (S.catArchive || []).forEach(c => { if (!CAT[c.id]) CAT[c.id] = c; });
  (S.hiddenCats || []).forEach(id => { const i = CATS.findIndex(x => x.id === id); if (i >= 0) CATS.splice(i, 1); }); applyCatCols();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ccrest]'); if (!b) return; catRestore(b.dataset.ccrest); const cur = document.querySelector('#mbody [data-hc].on'); if (cur) cur.click(); });

/* ===== v3.28: Profil – Name & Geburtstag des Nutzers ===== */
function profileModal(first, next) { // next (v3.244): geht danach weiter (Erststart: zum Ei) – egal ob gespeichert oder „Später“
  const P = S.profile || {}; const p = S.pet; const SL = sleepCfg();
  const body = openModal(first ? 'Wer bist du?' : 'Mein Profil', `<div class="center">${p && p.stage > 0 ? icPet(p, 72, 'happy') : first ? `<div class="row" style="justify-content:center">${icMon('glut', 6, false, 56)}${icMon('welle', 6, false, 56)}${icMon('spross', 6, false, 56)}</div>` : ic('smile', ['#ffd23f', '#ff8fc7'], 64)}</div>
    ${first && !p ? '<div class="center"><div class="slogan">TIME TO PIX YOUR LIFE</div></div><p>Willkommen bei Pixel You! Dein Pixel-Ich wächst mit deinen Gewohnheiten.</p>' : ''}
    <p>${first ? 'Damit dein Pixelmonster dich kennenlernt: Wie heißt du, und wann hast du Geburtstag? Danach suchst du dir dein Ei aus.' : 'Dein Name und Geburtstag.'}</p>
    <div class="field"><label>Dein Name</label><input id="pfn" maxlength="20" value="${esc(P.name || '')}" placeholder="z. B. Andi"></div>
    <div class="field"><label>Geburtstag (optional)</label><input id="pfb" type="date" value="${esc(P.bday || '')}"></div>
    <div class="field"><label>Deine Stadt fürs Wetter (optional)</label><div class="row" style="gap:6px"><input id="pfcity" maxlength="40" placeholder="z. B. Köln" value="${esc((S.weather && S.weather.place) || '')}" style="flex:1;min-width:0"><button type="button" class="btn" id="pfcitys">Suchen</button></div><div id="pfcityres"></div><small class="hint">Dann spielt dein Display das echte Wetter nach. Ausschalten: Einstellungen → Wetter.</small></div>
    <p class="hint">Ab Stufe 4 (Teen) sagt dein Pixelmonster deinen Namen. An deinem Geburtstag gibt es eine Überraschung und eine Erinnerung.</p>
    <h4 class="sub">😴 Dein Schlafrhythmus</h4>
    <div class="row" style="gap:8px"><div class="field grow"><label>Ins Bett</label><input type="time" step="900" id="pfbed" value="${toHM(SL.bedM)}"></div><div class="field grow"><label>Aufstehen</label><input type="time" step="900" id="pfwake" value="${toHM(SL.wakeM)}"></div></div>
    <div class="sleepdur" id="pfdur"></div>
    <p class="hint">Dein Pixelmonster schläft, wenn du schläfst. Eigene Zeiten fürs Wochenende findest du unter Einstellungen → Schlaf &amp; Tag.</p>
    <div class="row" style="gap:8px">${first ? '<button class="btn" id="pflater">Später</button>' : ''}<button class="btn ok grow" id="pfok">Speichern</button></div>`, next ? () => next() : null);   // v3.244: Schließen (auch per X) führt weiter – v3.275: sofort (die Einführung wartet selbst), sonst öffnet der Takt in der Pause dasselbe Fenster noch einmal
  const pfDur = () => { const d = sleepDur(fromHM($('#pfbed', body).value), fromHM($('#pfwake', body).value)); const e = $('#pfdur', body); if (e) e.textContent = `≈ ${fmtHM(d)} Schlaf${d < 420 ? ' · etwas knapp 😪' : d > 600 ? ' · ganz schön lang 😴' : ' · gut so 👍'}`; };
  $('#pfbed', body).oninput = pfDur; $('#pfwake', body).oninput = pfDur; pfDur(); if (typeof wxCityBind === 'function') wxCityBind(body, 'pfcity'); /* v3.206 Stadt fürs Wetter */
  $('#pfok', body).onclick = () => { const name = $('#pfn').value.trim().slice(0, 20); if (!name) return toast('Gib deinen Namen ein.'); const isNew = !S.profile;
    if ($('#pfbed').value && $('#pfwake').value) { const nb = fromHM($('#pfbed').value), nw = fromHM($('#pfwake').value); if (nb !== SL.bedM || nw !== SL.wakeM) { SL.bedM = nb; SL.wakeM = nw; try { simulate(); } catch (e) { logErr('73:372', e); } } } // v3.70: Schlafrhythmus direkt im Profil
    S.profile = Object.assign({}, P, {name, bday: $('#pfb').value || '', since: P.since || dkey()}); track('profile', {}); save(); closeModal(); scheduleNotifs(); checkAch();
    if (isNew) { anim = {type: 'happy', t0: now()}; sfx('fanfare'); setTimeout(() => { if (!S.pet || !petSay(`${name}! Schön, dich kennenzulernen!`, true)) toast(`Hallo ${esc(name)}!`); }, 400); } else toast('Profil gespeichert.'); userBdayCheck(); renderView(); };
  const l = $('#pflater', body); if (l) l.onclick = () => { S.profileAsked = dkey(); save(); closeModal(); toast('Kein Problem – unter Mehr → Mein Profil jederzeit möglich.'); };
}
function profileAsk() { if (S.profile || !S.onboard || !S.pet || $('#mod') || (S.profileAsked && kDays(S.profileAsked, dkey()) < 14) || inDevProfile()) return; profileModal(true); }
function userBdayCheck(force) {
  const P = S.profile; if (!P || !P.bday) return; const d = new Date(); const [, m, dd] = P.bday.split('-').map(Number); const y = d.getFullYear();
  if (!force && (d.getMonth() + 1 !== m || d.getDate() !== dd || P.bdayY === y)) return; if (!force && popupBusy()) { popupLater('ubday', () => userBdayCheck(), 1); return; } // v3.167: nicht über ein offenes Fenster
  P.bdayY = y; S.stats.userBdays = (S.stats.userBdays || 0) + 1; addCoins(100); track('user_bday', {}); save();
  const p = S.pet; if (p && p.stage > 0 && !p.dead && !S.trip) anim = {type: 'bday', t0: now()}; sfx('evolve');
  const age = +P.bday.slice(0, 4) ? y - +P.bday.slice(0, 4) : 0;
  const body = openModal('Alles Gute zum Geburtstag!', `<div class="center"><canvas id="ubdcv" width="80" height="56" style="width:240px;max-width:100%;image-rendering:pixelated"></canvas><p class="bigtxt">${esc(P.name)}${age > 0 && age < 120 ? ` · ${age}` : ''}</p><p>${p && p.stage > 0 ? `${esc(p.name)} hat dir einen Kuchen gebacken.` : 'Dein Pixelmonster feiert mit dir.'}<br>Geschenk: <b>+100 Münzen</b></p><button class="btn ok bigbtn" id="ubdok">Danke!</button></div>`);
  const cv = $('#ubdcv', body), cx = cv.getContext('2d'); let f = 0; const draw = () => { if (!cv.isConnected) return; f++; const old = LCD_MODE; LCD_MODE = false; R(cx, 0, 0, 80, 56, '#2a1850'); for (let i = 0; i < 22; i++) R(cx, (i * 37 + f * (1 + i % 3)) % 80, (i * 13 + f * 2) % 56, 1, 1, ['#ffd23f', '#ff5ca8', '#58d26b', '#5ce1e6'][i % 4]);
    R(cx, 24, 34, 32, 14, '#ffe0ef'); R(cx, 24, 34, 32, 3, '#ff8fc7'); R(cx, 22, 48, 36, 2, '#fff'); R(cx, 28, 40, 24, 1, '#ff5ca8'); for (let i = 0; i < 5; i++) { R(cx, 28 + i * 6, 28, 1, 6, '#5ce1e6'); R(cx, 28 + i * 6, 25 + (f + i) % 2, 1, 2, (f + i) % 3 ? '#ffd23f' : '#ff8a00'); }
    LCD_MODE = old; requestAnimationFrame(() => setTimeout(draw, 90)); }; draw();
  $('#ubdok', body).onclick = () => { closeModal(); if (p && p.stage >= 4) petSay(`Alles Gute, ${P.name}!`, true); };
}
{ const _ps = window.petSay; window.petSay = function (entry, force) { const P = S && S.profile, p = S && S.pet;
  if (P && P.name && p && p.stage >= 4 && S.settings.talkName !== false && Math.random() < 0.18) { const [t, an] = Array.isArray(entry) ? entry : [entry, null]; /* v3.248: Ansprache abschaltbar, seltener (es gibt jetzt eigene Namens-Sprüche), nie doppelt */ if (typeof t === 'string' && !t.includes(P.name) && !t.includes('{name}') && t.length < 70) entry = [`${P.name}! ${t}`, an]; }
  return _ps.call(this, entry, force); }; }
{ const _cb = window.checkBirthday; window.checkBirthday = function (...a) { const r = _cb.apply(this, a); try { userBdayCheck(); } catch (e) { logErr('73:393', e); } return r; }; }
hooks.after('boot', () => popupLater('profile', profileAsk, 4)); // v3.167: Warteschlange statt eigener Zeitschalter
{ const _fo = window.finishOnboarding; window.finishOnboarding = function (...a) { const r = _fo.apply(this, a); popupLater('profile', profileAsk, 4); return r; }; }

/* ===== v3.28: Neuerungen überall – Hilfe, Erfolge, Entwicklermodus ===== */
FAQ.push(['Was passiert bei einem neuen Ei?', 'Nur das Pixelmonster ist neu. Quests, Eigenschaften (Charakter), Statistik, Erfolge, Bosse, Tagebuch und Profil bleiben vollständig erhalten. Gelöscht wird nur über Einstellungen → Zurücksetzen, mit Eintippen von LÖSCHEN.'],
  ['Was ist im Fokus-Modus gesperrt?', 'Pflege, Spiele, Erleben, Shop, Freundebuch und Album – alles, was ablenkt. Quests, Arena, Kalender und Statistik gehen ganz normal. Die Zeit stellst du frei per Ziehen ein (5–180 Min.).'],
  ['Welche Kategorien kann ich löschen?', 'Fitness, Gesundheit, Lernen, Kreativität, Soziales und Haushalt sind Grundkategorien. Ernährung, Geist, Finanzen und eigene Kategorien kannst du im Quest-Fenster löschen – ihre Quests ziehen in eine andere Kategorie um. Gelöschte lassen sich dort wiederherstellen.'],
  ['Gehäuse und Display für Ei und Konsole?', 'Jedes Gerät merkt sich sein eigenes Gehäuse und Display. Schalte oben zwischen Ei und Konsole um und lege im Shop an, was dir gefällt. Der Hintergrund gilt für beide.'],
  ['Was ist der Rucksack?', 'Dort liegen Verbrauchsteile wie Futter, Tränke, Kryo-Kapsel und Phönix-Feder, dazu Spielzeug und Upgrades. Oben siehst du, was gerade wirkt – zum Beispiel wie lange die Kryo-Kapsel noch einfriert.'],
  ['Wofür ist der Entwicklermodus?', 'Ein verstecktes, getrenntes Testprofil. Alles, was du dort ausprobierst, berührt dein echtes Profil nicht. Beim Ausschalten bist du sofort wieder in deinem Profil.']);
ACHIEVEMENTS.push(['profile', 'Das bin ich', 'Profil mit deinem Namen angelegt', s => !!(s.profile && s.profile.name)],
  ['focus60', 'Tiefenfokus', '60 Min. am Stück fokussiert', s => (s.stats.focusBest || 0) >= 60],
  ['bossbook5', 'Boss-Sammler', '5 verschiedene Bosse im Freundebuch', s => Object.keys(s.bossBook || {}).length >= 5]);
{ const _dx = window.devExtraSecs, _de = window.devExtra;
  window.devExtraSecs = function (B, sec) { const X = _dx(B, sec); X.quest = (X.quest || '') + sec('PROFIL, FOKUS & BOSSE (v3.28)', B('ubday', 'Mein Geburtstag jetzt feiern') + B('uprof', 'Profil-Abfrage zeigen') + B('bbadd', 'Ersten Boss ins Freundebuch') + B('fdial', 'Fokus-Zeitwähler öffnen') + B('cats', 'Gelöschte Kategorien zurückholen')); return X; };
  window.devExtra = function (a, b) {
    if (a === 'ubday') { if (!S.profile || !S.profile.bday) { S.profile = Object.assign({name: 'Test', since: dkey()}, S.profile || {}, {bday: '1990-' + dkey().slice(5)}); } closeModal(); userBdayCheck(true); return true; }
    if (a === 'uprof') { closeModal(); profileModal(true); return true; }
    if (a === 'bbadd') { const f = S.foes[0]; if (!f) { toast('Erst einen Boss anlegen.'); return true; } bossBookAdd(f); save(); toast(`${esc(f.name)} steht jetzt im Freundebuch.`); return true; }
    if (a === 'fdial') { closeModal(); focusSetupModal(); return true; }
    if (a === 'cats') { [...(S.hiddenCats || [])].forEach(catRestore); toast('Alle Kategorien sind wieder da.'); return true; }
    return _de ? _de(a, b) : false; }; }

/* ===== v3.29: Sofort aktuell – nach Fenster schließen neu zeichnen, Licht & Besuch ===== */
{ const _cm = window.closeModal; let _cmT = 0; window.closeModal = function (...a) { const r = _cm.apply(this, a); const tc = performance.now(); clearTimeout(_cmT); _cmT = setTimeout(() => { if (!$('#mod') && S && !((window._lastRV || 0) > tc)) { try { renderTop(); renderView(); } catch (e) { logErr('73:418', e); } } }, 30); return r; }; }
{ const _tl = window.toggleLight; window.toggleLight = function (...a) { const r = _tl.apply(this, a); const p = S.pet; if (p && !p.lightOff && S.visitor && p.sleeping) { p.sleeping = false; p.wakeAt = now(); save(); toast(`${esc(S.visitor.name)} ist noch da und winkt!`); } try { render(); } catch (e) { logErr('73:419', e); } return r; }; }

/* ===== v3.29: Fenster durch Runterziehen schließen (am Kopf / Griff) ===== */
document.addEventListener('pointerdown', e => {
  const sh = e.target.closest && e.target.closest('#modalRoot .sheet'); if (!sh) return; const h2 = sh.querySelector('h2'); if (!h2) return;
  const R = h2.getBoundingClientRect(); if (e.clientY > R.bottom + 4 || e.target.closest('#mx')) return; // nur Griff/Titelzeile
  const mx = $('#mx'); if (!mx || getComputedStyle(mx).display === 'none') return; // Pflichtfenster ohne X bleiben offen
  const y0 = e.clientY; let dy = 0; sh.style.transition = 'none';
  const mv = ev => { dy = Math.max(0, ev.clientY - y0); sh.style.transform = dy ? `translateY(${dy}px)` : ''; };
  const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); sh.style.transition = 'transform .15s';
    if (dy > 90) { sh.style.transform = 'translateY(100%)'; setTimeout(() => closeModal(), 120); } else sh.style.transform = ''; };
  document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
});

/* ===== v3.29: Rückkehr in die App – nach Pause immer zum Pixel-Reiter, ganz oben ===== */
let _hidAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { _hidAt = now(); return; } if (!_hidAt || now() - _hidAt < 3 * 6e4 || !S || !S.pet && !S.onboard) return; _hidAt = 0;
  setTimeout(() => {
    const mb = $('#mbody'); const typing = mb && [...mb.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=date]), textarea')].some(i => i.value && i.value.trim());
    if (document.body.classList.contains('stkedit') || typing) return; // angefangene Eingaben nie verwerfen
    if (typeof czHold === 'function' && czHold()) return; // v3.242: Zerstörung draußen soll beim Zurückkommen zu sehen sein (Tippen räumt auf)
    if ($('#mod')) closeModal(); if (S.ui.tab !== 'pet') { resetTransientUI('pet'); S.ui.tab = 'pet'; _tabMem._restore = null; renderNav(); }
    renderTop(); renderView(); window.scrollTo(0, 0);
  }, 250);
});

/* ===== v3.30: Tageswechsel & Rückkehr – Anzeige immer frisch (wie bei gängigen Habit-Apps) ===== */
let _curDay = dkey();
function freshUI(force) {
  if (!S || document.hidden) return; const dayNew = dkey() !== _curDay; if (dayNew) { _curDay = dkey(); try { scheduleNotifs(); } catch (e) { logErr('73:448', e); } }
  if (!(force || dayNew)) return; if ($('#mod') || document.body.classList.contains('stkedit') || mode !== 'normal') { if (dayNew) try { renderNav(); renderTop(); } catch (e) { logErr('73:449', e); } return; }
  try { renderTop(); renderView(); } catch (e) { logErr('73:450', e); }
}
setInterval(() => freshUI(false), 20000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => freshUI(true), 400); });

/* ===== v3.32: Pause & Schonung – ein klarer Modus statt drei Schalter, Magische Bohne ===== */
const CARE_MODES = [['normal', 'Normal', 'Alles läuft wie gewohnt.'], ['gentle', 'Schonmodus', 'Für stressige Tage: Bedürfnisse sinken nur halb so schnell. Sonst ist alles normal.'],
  ['rest', 'Ruhemodus', 'Krank oder Urlaub: Bedürfnisse sinken kaum, deine Quest-Serien reißen nicht ab. Gedacht für ein paar Tage.'], ['pause', 'Pause', 'Notfall: Pixelmonster komplett eingefroren – nichts sinkt, nichts stirbt. Du machst nur noch Quests.']];
const careMode = () => S.petPause ? 'pause' : S.settings.rest ? 'rest' : S.settings.gentle ? 'gentle' : 'normal';
function careModeHtml() {
  const m = careMode(); const cur = CARE_MODES.find(x => x[0] === m); const p = S.pet; const k = dkey(); const used = S.beanDay === k;
  return `<div class="field"><label>Pflege-Modus</label><div class="optrow">${CARE_MODES.map(([id, n]) => `<button data-tog="cm_${id}" class="opt ${m === id ? 'on' : ''}">${n}</button>`).join('')}</div><p class="hint" style="margin:6px 0 0">${cur[2]}${m === 'pause' && S.petPause ? ` Seit ${new Date(S.petPause.since).toLocaleDateString('de-DE')}.` : ''}</p></div>
    <div class="beanbox"><div class="grow"><b>Magische Bohne</b><small>Füllt alle Bedürfnisse auf, heilt und räumt auf – einmal pro Tag. Bisher ${S.stats.beans || 0}× benutzt.</small></div><button class="btn sm ${used ? '' : 'ok'}" id="beanbtn" ${used || !p || p.dead || p.stage === 0 ? 'disabled' : ''}>${used ? 'Morgen wieder' : 'Einsetzen'}</button></div>`;
}
function setCareMode(m) {
  const was = careMode(); if (was === m) return;
  if (m !== 'pause' && S.petPause) togglePetPause();
  S.settings.gentle = m === 'gentle'; S.settings.rest = m === 'rest';
  if (m === 'pause' && !S.petPause) togglePetPause();
  track('care_mode', {mode: m}); save(); renderTop(); renderView(); toast(`Pflege-Modus: <b>${CARE_MODES.find(x => x[0] === m)[1]}</b>`);
}
function useBean() {
  const p = S.pet; const k = dkey(); if (!p || p.dead || p.stage === 0) return toast('Erst schlüpfen lassen!'); if (S.beanDay === k) return toast('Die Bohne wächst nach – morgen wieder.');
  Object.keys(p.st).forEach(x => p.st[x] = 100); p.sick = false; p.poops = []; S.beanDay = k; S.stats.beans = (S.stats.beans || 0) + 1;
  track('bean', {n: S.stats.beans}); anim = {type: 'sparkle', t0: now()}; sfx('evolve'); save(); renderView(); toast('<b>Magische Bohne!</b> Alles aufgefüllt.');
}
const ngrpBtn = keys => { const n = S.settings.notif; const any = keys.split(',').some(x => n[x]); return `<button class="ngbtn ${any ? '' : 'off'}" data-ngrp="${keys}">${any ? 'alle aus' : 'alle an'}</button>`; };
try { EV_NAMES.bean = 'Magische Bohne'; EV_NAMES.care_mode = 'Pflege-Modus gewechselt'; EV_NAMES.profile = 'Profil gespeichert'; EV_NAMES.user_bday = 'Dein Geburtstag'; EV_NAMES.focus_start = 'Fokus gestartet'; EV_NAMES.focus_done = 'Fokus geschafft'; EV_NAMES.focus_stop = 'Fokus beendet'; EV_NAMES.category_del = 'Kategorie gelöscht'; } catch (e) { logErr('73:477', e); }
ACHIEVEMENTS.push(['bean10', 'Bohnenzauber', '10× die Magische Bohne eingesetzt', s => (s.stats.beans || 0) >= 10]);
FAQ.push(['Schonmodus, Ruhemodus oder Pause?', 'Einstellungen → Pause & Schonung. Es ist immer genau ein Modus aktiv: Normal, Schonmodus (halb so schnell), Ruhemodus (kaum Pflege, Serien geschützt) oder Pause (komplett eingefroren). Die Magische Bohne füllt einmal pro Tag alles auf und wird gezählt.'],
  ['Kann ich ganze Gruppen von Erinnerungen abschalten?', 'Ja: Einstellungen → Erinnerungen. Neben jeder Gruppe (Quests, Pixelmonster, Alltag) steht „alle aus“. Einzelne Erinnerungen schaltest du darunter.']);
hooks.before('boot', () => { const n = S.settings.notif; if (n && n.bday === undefined) n.bday = true; if (S.settings.gentle && S.settings.rest) S.settings.gentle = false; });

/* ===== v3.32: Kategorien optional – nur genutzte erscheinen in Charakter, Radar & Statistik ===== */
function usedCats() { const u = CATS.filter(c => S.habits.some(h => h.cat === c.id)); return u.length >= 3 ? u : u.length ? CATS.filter(c => u.includes(c) || CAT_FIXED.includes(c.id)).slice(0, Math.max(u.length, 3)) : CATS.slice(); }
FAQ.push(['Warum fehlt eine Kategorie im Charakter?', 'Charakter, Netzdiagramm und Statistik zeigen nur Kategorien, in denen du Quests hast. Legst du dort eine Quest an, erscheint sie wieder – mit allen bisherigen Punkten.']);

/* ===== v3.32: Keine Emojis in Bannern der Pixel-Seite – eigene Pixel-Icons ===== */
const BANNER_IC = {'🙂': ['smile', ['#ffd23f', '#1a1030']], '🥺': ['heart', ['#ff5ca8', '#1a1030']], '📢': ['star', ['#ffd23f', '#ff8a00']]};
function pixelBanners() {
  if (S.ui.tab !== 'pet') return; document.querySelectorAll('#view .banner > span:first-child').forEach(sp => { const t = sp.textContent.trim(); if (!t || sp.dataset.px) return; const m = BANNER_IC[t] || (EMO_RX.test(t) ? ['star', ['#ffd23f', '#1a1030']] : null); if (!m) return; sp.dataset.px = 1; sp.innerHTML = ic(m[0], m[1], 30); try { hydrate(sp); } catch (e) { logErr('73:490', e); } });
}

/* ===== v3.38: Sichere Bestätigung für wichtige Löschaktionen ===== */
function sureBox(btn, text, okLabel) {
  const host = btn.closest('.item, .pjman, .row, .catdel, .field') || btn; const old = host.parentNode && host.parentNode.querySelector('.surebox'); if (old) old.remove();
  const box = document.createElement('div'); box.className = 'surebox'; box.innerHTML = `<p>${text}</p><div class="row" style="gap:8px"><button class="btn sm" type="button">Abbrechen</button><button class="btn sm bad grow" type="button">${okLabel}</button></div>`;
  host.after(box); sfx('sel'); try { box.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } catch (e) { logErr('73:498', e); }
  const [no, ok] = box.querySelectorAll('button'); no.onclick = () => box.remove(); ok.onclick = () => { box.remove(); btn.dataset.sure = 1; btn.click(); };
}

/* ===== v3.38: Projekt-Filter als Aufklapp-Liste in der Filterleiste ===== */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#pjfilt'); const old = document.getElementById('pjpop');
  if (!b) { if (old && !e.target.closest('#pjpop')) old.remove(); return; }
  e.stopPropagation(); if (S.ui.questProj) { S.ui.questProj = ''; sfx('sel'); renderView(); return; } if (old) { old.remove(); return; }
  const L = projList(true); const pop = document.createElement('div'); pop.id = 'pjpop'; pop.className = 'pjpop';
  pop.innerHTML = `<small>Nach Projekt filtern</small>${L.map(n => `<button data-pjpick="${esc(n)}" style="--pc:${projCol(n)}"><i></i>${esc(n)}</button>`).join('')}<button class="pjpopman" data-pjman="1">Projekte verwalten …</button>`;
  document.body.appendChild(pop); const R = b.getBoundingClientRect(); pop.style.left = Math.max(8, Math.min(R.left, innerWidth - pop.offsetWidth - 8)) + 'px'; pop.style.top = (R.bottom + 6) + 'px';
  pop.querySelectorAll('[data-pjpick]').forEach(x => x.onclick = () => { S.ui.questProj = x.dataset.pjpick; pop.remove(); sfx('sel'); save(); renderView(); });
  pop.querySelector('[data-pjman]').onclick = () => { pop.remove(); projModal(); };
}, true);
window.addEventListener('scroll', () => { const p = document.getElementById('pjpop'); if (p) p.remove(); }, {passive: true});

