/* ================= GEGNER ================= */
function buildFoe(look, f = 0, dead = false) {
  const b = new PixBuf(), face = new PixBuf(); const fl = f % 4 < 2 ? 0 : 1; let eyes = [[-5, -4], [5, -4]], eyeCol = '#ff3d3d', lid = null;
  const S2 = (cx, cy, rx, ry, c) => b.ellS(cx, cy, rx, ry, c, shade(c, -0.3), shade(c, 0.45));
  switch (look) {
    case 'smoke': { // Rauch-Dämon: wabernde Rauchgestalt mit Glut-Augen, Hörnern, fiesem Grinsen und Zigarette
      const sw = Math.round(Math.sin(f * 0.8));
      S2(2 + sw, 15, 5, 3, '#6f6880'); S2(-2 - sw, 19, 4, 2, '#8c86a0'); S2(-6 - sw, 21, 2, 1, '#a9a3bb');
      S2(0, 6, 11, 8, '#4a4458'); S2(-9, 9, 4, 4, '#55506a'); S2(9, 10, 4, 4, '#55506a');
      S2(0, -5, 10, 9, '#3e3a4e');
      [[-8, -12, 3], [-3, -15, 3], [3, -14, 3], [8, -11, 3]].forEach(([x, y, r], k) => S2(x, y - ((f + k) % 2), r, r, k % 2 ? '#4a4458' : '#55506a'));
      b.tri(-9, -16, 2, 7, '#1e1a28', 'up'); b.tri(9, -16, 2, 7, '#1e1a28', 'up'); b.set(-10, -22, '#ff8a00'); b.set(10, -22, '#ff8a00');
      for (let k = 0; k < 6; k++) b.set(-4 + k, 7 + (k % 2), '#6a6480'); for (let k = 0; k < 4; k++) b.set(-2 + k, 10 + (k % 2), '#6a6480');
      b.line(-7, -9, -3, -7, '#1e1a28', 1); b.line(7, -9, 3, -7, '#1e1a28', 1);
      b.rect(-5, -1, 11, 3, '#1e1a28'); b.rect(-4, 2, 9, 1, '#1e1a28'); [-4, -1, 2, 4].forEach(x => b.set(x, -1, '#ffffff')); b.set(-3, 2, '#ffffff'); b.set(3, 2, '#ffffff'); b.rect(-2, 1, 5, 1, '#ff5c5c');
      S2(-12, 3, 3, 2, '#4a4458'); b.set(-15, 2, '#1e1a28'); b.set(-15, 4, '#1e1a28'); S2(12, 1, 3, 2, '#4a4458');
      b.rect(14, 0, 7, 2, '#f4f0e8'); b.rect(14, 0, 2, 2, '#d08a4a'); b.rect(21, 0, 2, 2, fl ? '#ff3d3d' : '#ffb000'); if (fl) b.set(23, 0, '#ffe14f');
      for (let k = 0; k < 5; k++) { const yy = -3 - k * 3 - (f % 3), xx = 22 + Math.round(Math.sin((f + k) * 1.3) * 1.5); b.set(xx, yy, '#d9d4e2'); b.set(xx + 1, yy - 1, '#bdb7c9'); }
      [[-12, -4], [12, -6], [-5, 15], [8, 14], [0, -20]].forEach(([x, y], k) => { if ((f + k) % 4 < 2) b.set(x, y, '#ff8a00'); });
      eyes = [[-4, -5], [4, -5]]; eyeCol = '#ffb000'; break; }
    case 'weed': { // Gras-Gremlin: Blattkrone, schläfrige rote Augen, Rauchkringel
      const sw = Math.round(Math.sin(f * 0.6));
      [[-1, 0], [-0.55, -0.85], [0.55, -0.85], [-0.95, -0.3], [0.95, -0.3]].forEach(([dx, dy], i) => { const L = i === 0 ? 13 : 10; for (let t = 2; t < L; t++) { const w = Math.max(0, Math.round(2.2 * Math.sin(Math.PI * t / L))); const ax = (i === 0 ? 0 : dx) * t, ay = (i === 0 ? -1 : dy) * t; for (let q = -w; q <= w; q++) b.set(ax + (i === 0 ? q : -dy * q * 0.8) + sw * (t > 6 ? 1 : 0), -6 + ay + (i === 0 ? 0 : dx * q * 0.5), t % 3 === 0 && q === 0 ? '#9fdc7a' : (q < 0 ? '#3c8a2e' : '#2f7024')); } });
      S2(0, 5, 10, 9, '#6aa84f'); S2(0, 8, 6, 5, '#9fcf7a'); S2(-11, 6, 2, 3, '#5a9a42'); S2(11, 5, 2, 3, '#5a9a42');
      b.rect(-7, 13, 4, 2, '#3c6a2a'); b.rect(4, 13, 4, 2, '#3c6a2a');
      b.line(-3, 6, 3, 7, '#2a4a1a'); b.set(4, 6, '#2a4a1a'); b.set(-4, 5, '#2a4a1a');
      [[13, -2], [15, -6], [12, -10], [15, -14]].forEach(([x, y], k) => { const yy = y - (f % 4); S2(x + ((f + k) % 2), yy, 1 + (k % 2), 1, '#d4d0dc'); });
      eyes = [[-4, 1], [4, 1]]; eyeCol = '#d62d3a'; lid = '#4a8a36'; break; }
    case 'bottle': { // Flaschen-Kobold: schwankend, Schluckauf-Blasen, Bernstein-Pegel, rote Nase
      const sw = Math.round(Math.sin(f * 0.7) * 1.5);
      b.rect(-3 + sw, -17, 7, 11, '#2f8a5a'); b.rect(-2 + sw, -17, 1, 11, '#7fe0a8');
      b.rect(-4 + sw, -21, 9, 4, '#b07a3a'); b.rect(-4 + sw, -21, 9, 1, '#d6a060'); b.set(4 + sw, -22, '#b07a3a');
      S2(sw, 5, 10, 11, '#2f8a5a'); b.rect(-9 + sw, 0, 19, 1, '#246c46');
      for (let x = -8; x <= 8; x++) for (let y = 6 + ((x + f) % 2 === 0 ? 0 : 1); y <= 14; y++) if (b.has(x + sw, y)) b.set(x + sw, y, y === 6 || y === 7 ? '#ffc04a' : '#d0801a');
      b.rect(-6 + sw, -3, 13, 7, '#fff3d6'); b.rect(-6 + sw, -3, 13, 1, '#d62d3a'); b.rect(-6 + sw, 3, 13, 1, '#d62d3a');
      [-4, 0, 4].forEach(x => { b.set(x - 1 + sw, -1, '#3a1a1a'); b.set(x + 1 + sw, -1, '#3a1a1a'); b.set(x + sw, 0, '#3a1a1a'); b.set(x - 1 + sw, 1, '#3a1a1a'); b.set(x + 1 + sw, 1, '#3a1a1a'); });
      b.rect(-7 + sw, -8, 1, 8, '#9ff0c0'); S2(-12 + sw, 4, 2, 3, '#2f8a5a'); S2(12 + sw, 3, 2, 3, '#2f8a5a');
      b.rect(-1 + sw, -7, 3, 2, '#ff5a6a'); b.set(-6 + sw, -7, '#ff9aa6'); b.set(7 + sw, -7, '#ff9aa6');
      [[-11, -10], [-13, -15], [-10, -19]].forEach(([x, y], k) => { if ((f + k) % 3 !== 0) { b.set(x, y - (f % 3), '#d8fff0'); b.set(x + 1, y - 1 - (f % 3), '#d8fff0'); } });
      eyes = [[-3 + sw, -11], [3 + sw, -11]]; eyeCol = '#3a1a1a'; lid = '#2f8a5a'; break; }
    case 'vape': { // Dampf-Dschinn: Vape-Körper mit LED, bunte Dampfwolke als Haare
      const led = f % 4 < 2 ? '#5ce1e6' : '#ff7ab8';
      [[-8, -15, 5, 4, '#ffd6ec'], [0, -18, 6, 4, '#d6f6ff'], [8, -15, 5, 4, '#e6dcff'], [-12, -9, 3, 3, '#ffe6f4'], [12, -9, 3, 3, '#e6f8ff']].forEach(([x, y, rx, ry, c], k) => S2(x + ((f + k) % 3 === 0 ? 1 : 0), y - ((f + k) % 2), rx, ry, c));
      b.rect(-6, -11, 13, 25, '#5a3a98'); b.rect(-6, -11, 2, 25, '#8a6ac8'); b.rect(5, -11, 2, 25, '#3a2470'); for (let y = -9; y < 13; y += 4) b.rect(-4, y, 9, 1, '#6e4cb4');
      b.rect(-3, -14, 7, 3, '#22222e'); b.rect(-2, -16, 5, 2, '#44445a'); b.rect(-2, 9, 5, 3, '#1a1a26'); b.rect(-1, 10, 3, 1, led);
      b.rect(-3, 2, 7, 3, '#1a1030'); b.set(-2, 2, '#ffffff'); b.set(2, 2, '#ffffff'); b.rect(-1, 4, 3, 1, '#ff7ab8');
      b.rect(-10, -1, 4, 2, '#5a3a98'); b.rect(7, -1, 4, 2, '#5a3a98'); b.rect(-11, -3, 2, 2, '#5a3a98'); b.rect(10, 1, 2, 2, '#5a3a98');
      b.rect(-5, 14, 3, 3, '#3a2470'); b.rect(3, 14, 3, 3, '#3a2470');
      eyes = [[-3, -5], [3, -5]]; eyeCol = '#ff3da8'; break; }
    case 'can': { // Energy-Bestie: zitternde Dose, Blitz-Logo, Funken, Zähne
      const j = f % 2 ? 1 : -1;
      b.rect(-8 + j, -13, 17, 27, '#2e2e3c'); b.rect(-8 + j, -13, 3, 27, '#4e4e62'); b.rect(6 + j, -13, 3, 27, '#1e1e2a');
      b.rect(-7 + j, -15, 15, 2, '#c9c9d9'); b.rect(-7 + j, 13, 15, 2, '#a9a9b9'); b.rect(-1 + j, -18, 5, 2, '#d9d9e9'); b.set(1 + j, -17, '#2e2e3c');
      b.rect(-8 + j, -1, 17, 9, '#c8ff3f'); b.line(1 + j, 0, -2 + j, 4, '#1a1a26'); b.line(-2 + j, 4, 2 + j, 4, '#1a1a26'); b.line(2 + j, 4, -1 + j, 7, '#1a1a26');
      b.rect(-5 + j, -6, 11, 3, '#ffffff'); for (let x = -4; x <= 4; x += 2) b.rect(x + j, -6, 1, 3, '#2e2e3c');
      b.line(-9 + j, -2, -14, -6 - (f % 2) * 2, '#2e2e3c', 2); b.line(9 + j, -2, 14, -6 - ((f + 1) % 2) * 2, '#2e2e3c', 2); b.rect(-5 + j, 15, 3, 3, '#2e2e3c'); b.rect(3 + j, 15, 3, 3, '#2e2e3c');
      [[-14, -14], [14, -12], [-15, 6], [15, 8], [0, -22]].forEach(([x, y], k) => { if ((f + k) % 3 === 0) { b.set(x, y, '#ffe14f'); b.set(x + 1, y + 1, '#c8ff3f'); b.set(x - 1, y + 1, '#ffe14f'); } });
      eyes = [[-4 + j, -10], [4 + j, -10]]; eyeCol = '#c8ff3f'; break; }
    case 'slot': { // Jackpot-Bandit: Lichterkrone, drehende Walzen, Münz-Maul, Hebel
      const sym = ['#e02020', '#ffcf3f', '#3fa9ff', '#58d26b'];
      b.rect(-12, -12, 25, 27, '#c4203f'); b.rect(-12, -12, 3, 27, '#e65a76'); b.rect(10, -12, 3, 27, '#8a1028');
      b.rect(-10, -17, 21, 5, '#ffcf3f'); b.rect(-10, -17, 21, 1, '#fff3a0'); for (let x = -9; x <= 9; x += 3) b.set(x, -15, (x + f) % 2 ? '#ffffff' : '#ff3d3d');
      b.rect(-9, -5, 19, 9, '#1a1030'); for (let i = 0; i < 3; i++) { b.rect(-8 + i * 6, -4, 5, 7, '#fff8e0'); const s = sym[(f + i * 3) % 4]; b.rect(-7 + i * 6, -2, 3, 3, s); b.set(-6 + i * 6, -3, s); }
      b.rect(-6, 7, 13, 4, '#1a1030'); b.rect(-5, 8, 11, 2, '#3a0a1a'); if (f % 4 < 2) { b.rect(-1, 10, 3, 2, '#ffcf3f'); b.set(0, 12, '#ffe98a'); }
      b.rect(13, -6 + (f % 4 < 2 ? 0 : 3), 2, 10, '#a9a9b9'); S2(14, -8 + (f % 4 < 2 ? 0 : 3), 2, 2, '#ff3d3d');
      b.rect(-10, 15, 5, 3, '#8a1028'); b.rect(6, 15, 5, 3, '#8a1028');
      [[-15, 8], [16, 10], [-14, -4]].forEach(([x, y], k) => { if ((f + k) % 3 === 1) { b.rect(x, y, 2, 2, '#ffcf3f'); b.set(x, y, '#fff3a0'); } });
      eyes = [[-5, -9], [5, -9]]; eyeCol = '#ffcf3f'; break; }
    case 'phone': { // Doomscroll-Dämon: Hörner, Feed läuft, Benachrichtigungs-Badge, Kabel-Tentakel
      b.tri(-6, -16, 4, 6, '#b01020', 'up'); b.tri(6, -16, 4, 6, '#b01020', 'up'); b.set(-6, -21, '#ff5a5a'); b.set(6, -21, '#ff5a5a');
      b.rect(-10, -16, 21, 32, '#14141f'); b.rect(-10, -16, 1, 32, '#3a3a4e'); b.rect(-8, -13, 17, 25, '#1d6fd0');
      for (let i = 0; i < 6; i++) { const y = -13 + ((i * 5 - f * 2) % 25 + 25) % 25; b.rect(-7, y, 15, 3, i % 2 ? '#7cc4ff' : '#bfe4ff'); b.rect(-6, y + 1, 3, 1, i % 3 ? '#ff7ab8' : '#ffd23f'); }
      b.rect(-5, 4, 11, 4, '#0b2a5a'); b.set(-4, 5, '#ffffff'); b.set(-2, 5, '#ffffff'); b.set(0, 5, '#ffffff'); b.set(2, 5, '#ffffff'); b.set(4, 5, '#ffffff'); b.rect(-3, 7, 7, 1, '#ff3d6e');
      b.rect(-2, 13, 5, 1, '#4a4a5e'); S2(10, -15, 3, 3, '#ff2d3d'); b.set(9, -15, '#ffffff'); b.set(11, -15, '#ffffff');
      for (let t = 0; t < 9; t++) { b.set(-11 - Math.round(Math.sin((t + f) / 1.6) * 1.5) - t * 0.4, 6 + t, '#2a2a3a'); b.set(11 + Math.round(Math.sin((t + f) / 1.6) * 1.5) + t * 0.4, 6 + t, '#2a2a3a'); }
      if (f % 6 < 3) { b.set(-13, -6, '#ff3d6e'); b.set(-14, -7, '#ff3d6e'); b.set(-12, -7, '#ff3d6e'); b.set(-13, -5, '#ff3d6e'); }
      eyes = [[-4, -6], [4, -6]]; eyeCol = '#ff2d3d'; break; }
    case 'golem': { // Aufschieb-Golem: Felsbrocken mit Moos, Rissen, Sanduhr, schweren Lidern, Zzz
      S2(0, -6, 10, 8, '#8a7d6e'); S2(0, 8, 13, 9, '#7a6d5e'); S2(-14, 4, 4, 6, '#6e6152'); S2(14, 4, 4, 6, '#6e6152');
      b.rect(-10, 15, 7, 4, '#5e5244'); b.rect(4, 15, 7, 4, '#5e5244');
      [[-8, -12, 6], [4, -13, 5], [-12, 0, 3], [9, 2, 4]].forEach(([x, y, w]) => { b.rect(x, y, w, 2, '#5fa84a'); b.set(x + 1, y + 2, '#4a8a36'); });
      b.line(-3, 2, 0, 7, '#5a4e40'); b.line(0, 7, -2, 11, '#5a4e40'); b.line(6, -4, 8, 0, '#5a4e40');
      b.rect(15, -2, 5, 1, '#c08a4a'); b.rect(15, 7, 5, 1, '#c08a4a'); b.tri(17, 2, 3, 3, '#ffe9a8', 'down'); b.tri(17, 6, 3, 3 , '#ffe9a8', 'up'); b.set(17, 3 + (f % 3), '#e0b050');
      b.rect(-4, 0, 9, 2, '#4a3e32'); 
      if (f % 6 < 4) { const z = f % 3; b.rect(9 + z, -18 - z, 3, 1, '#ffffff'); b.set(11 + z, -17 - z, '#ffffff'); b.set(10 + z, -16 - z, '#ffffff'); b.rect(9 + z, -15 - z, 3, 1, '#ffffff'); }
      eyes = [[-4, -6], [4, -6]]; eyeCol = '#ffcf3f'; lid = '#6e6152'; break; }
    case 'oni': { // Wut-Oni: wilde Mähne, Hörner, Hauer, Stachelkeule
      for (let i = -12; i <= 12; i += 3) b.tri(i, -9 + Math.abs(i) / 3, 2, 6 + (i % 2 ? 1 : 0), '#2a1414', 'up');
      S2(0, 0, 11, 11, '#d8352e'); S2(0, 13, 8, 5, '#c42c26'); b.rect(-8, 13, 17, 3, '#ffcf3f'); for (let x = -7; x <= 7; x += 3) b.rect(x, 13, 1, 3, '#2a1414');
      b.tri(-7, -9, 3, 9, '#fff3d6', 'up'); b.tri(7, -9, 3, 9, '#fff3d6', 'up'); b.set(-7, -16, '#e0c89a'); b.set(7, -16, '#e0c89a');
      b.line(-8, -7, -2, -4, '#2a1414', 2); b.line(8, -7, 2, -4, '#2a1414', 2);
      b.rect(-6, 4, 13, 4, '#3a0a0a'); b.tri(-4, 4, 1, 3, '#ffffff', 'down'); b.tri(4, 4, 1, 3, '#ffffff', 'down'); b.tri(-5, 8, 1, 4, '#fff3d6', 'up'); b.tri(5, 8, 1, 4, '#fff3d6', 'up');
      S2(-13, 5, 3, 4, '#c42c26'); S2(13, 3, 3, 4, '#c42c26');
      const cy = f % 4 < 2 ? 0 : -2; b.line(15, 6 + cy, 19, -12 + cy, '#6a4a2a', 2); for (let t = 0; t < 4; t++) { b.set(21, -10 + t * 4 + cy, '#c9c9d9'); b.set(16, -8 + t * 4 + cy, '#c9c9d9'); }
      eyes = [[-4, -3], [4, -3]]; eyeCol = '#ffe14f'; break; }
    case 'slime': { // Fast-Food-Schleim: Pommes-Krone, Ketchup-Tropfen, Käse-Blasen
      S2(0, 6, 13, 9, '#ffb02f'); S2(0, 9, 8, 5, '#ffcf5f'); for (let x = -11; x <= 11; x += 4) { const d = ((x / 4 + f) & 1) * 2; b.rect(x, 13, 2, 2 + d, '#ffb02f'); b.set(x, 15 + d, '#e08a10'); }
      b.rect(-7, -9, 15, 7, '#e02020'); b.rect(-7, -9, 15, 1, '#ff6a5a'); b.tri(0, -6, 2, 2, '#ffe14f', 'down'); b.set(-1, -7, '#ffe14f'); b.set(1, -7, '#ffe14f');
      [-6, -3, 0, 3, 6].forEach((x, i) => { const h = 5 + (i % 2) * 2; b.rect(x, -9 - h, 2, h, '#ffe14f'); b.set(x + 1, -9 - h, '#fff3a0'); });
      b.rect(-3, 8, 7, 2, '#5a1a1a'); b.set(-2, 10, '#ff5a5a'); b.set(2, 10, '#ff5a5a');
      [[9, -1], [-10, 2]].forEach(([x, y], k) => { const yy = y + ((f + k) % 4); b.set(x, yy, '#e02020'); b.set(x, yy + 1, '#b01010'); });
      [[-6, 4], [7, 6], [3, 2]].forEach(([x, y]) => b.set(x, y, '#fff3a0'));
      eyes = [[-5, 3], [5, 3]]; eyeCol = '#5a1a1a'; break; }
    case 'couch': { // Couch-Troll: lümmelt auf dem Sofa, Fernbedienung, Chips, TV-Flackern
      const tv = f % 4 < 2 ? '#7cc4ff' : '#bfe4ff';
      b.rect(-17, -2, 35, 10, '#a0522d'); b.rect(-17, -2, 35, 1, '#c0703f'); b.rect(-20, 2, 5, 12, '#8a4220'); b.rect(16, 2, 5, 12, '#8a4220'); b.rect(-15, 8, 31, 6, '#c06a3a'); b.rect(-15, 8, 15, 1, '#8a4220'); b.rect(-17, 14, 3, 3, '#3a2a1a'); b.rect(15, 14, 3, 3, '#3a2a1a');
      S2(0, -8, 8, 8, '#7a9a5a'); S2(0, 3, 9, 6, '#6a8a4a'); S2(0, 4, 5, 3, '#9aba7a');
      S2(-9, -12, 2, 3, '#7a9a5a'); S2(9, -12, 2, 3, '#7a9a5a'); for (let x = -5; x <= 5; x += 2) b.set(x, -16 - (x % 4 ? 1 : 0), '#4a3a2a');
      S2(0, -5, 2, 2, '#5a7a3a'); b.rect(-3, -1, 7, 1, '#3a2a1a'); b.set(3, -2, '#3a2a1a');
      b.rect(-13, 1, 4, 3, '#6a8a4a'); b.rect(-14, -1, 3, 4, '#2a2a3a'); b.set(-13, -1, '#ff3d3d');
      b.rect(9, 1, 6, 6, '#ffcf3f'); b.rect(9, 1, 6, 1, '#e02020'); b.set(10, 0, '#ffe9a8'); b.set(13, 0, '#ffe9a8');
      b.rect(-6, 10, 4, 3, '#6a8a4a'); b.rect(3, 10, 4, 3, '#6a8a4a');
      [[-5, -9], [5, -9]].forEach(([x, y]) => b.set(x, y - 2, tv));
      eyes = [[-3, -9], [3, -9]]; eyeCol = '#ffcf3f'; lid = '#7a9a5a'; break; }
    case 'hund': { // Innerer Schweinehund: schlapper Hund mit Schweinsnase und Schlappohren, räkelt sich auf dem Kissen, Chips, Zzz
      b.rect(-15, 11, 31, 4, '#8a6ad0'); b.rect(-15, 11, 31, 1, '#b79bff'); b.set(-15, 11, null); b.set(15, 11, null);
      S2(0, 3, 11, 8, '#e8a0a8'); S2(-5, 4, 4, 3, '#c97a8a'); S2(0, 6, 6, 4, '#f4c8cc');
      b.rect(-10, 9, 5, 4, '#e8a0a8'); b.rect(6, 9, 5, 4, '#e8a0a8'); b.rect(-10, 12, 5, 1, '#c97a8a'); b.rect(6, 12, 5, 1, '#c97a8a');
      b.set(12, 2, '#c97a8a'); b.set(13, 1, '#c97a8a'); b.set(13, 3, '#c97a8a'); b.set(14, 2, '#e8a0a8');
      S2(0, -7, 9, 8, '#f0b0b8');
      S2(-10, -6, 3, 6, '#c46a7a'); S2(10, -6, 3, 6, '#c46a7a'); b.rect(-11, -2, 2, 5 + (f % 4 < 2 ? 0 : 1), '#a8566a'); b.rect(10, -2, 2, 5 + (f % 4 < 2 ? 1 : 0), '#a8566a');
      S2(0, -3, 5, 3, '#ffc8cf'); b.set(-2, -3, '#8a3a4a'); b.set(2, -3, '#8a3a4a'); b.set(-2, -2, '#8a3a4a'); b.set(2, -2, '#8a3a4a');
      b.rect(-3, 1, 7, 1, '#7a2a3a'); b.set(-4, 0, '#7a2a3a'); b.set(4, 0, '#7a2a3a');
      b.rect(15, 3, 6, 6, '#ffcf3f'); b.rect(15, 3, 6, 1, '#e02020'); b.set(16, 2, '#ffe9a8'); b.set(19, 2, '#ffe9a8');
      if (f % 4 < 2) { b.set(8, -15, '#ffffff'); b.set(9, -15, '#ffffff'); b.set(8, -14, '#ffffff'); b.set(9, -13, '#ffffff'); b.set(8, -12, '#ffffff'); b.set(9, -12, '#ffffff'); } else { b.set(10, -17, '#d4d0dc'); b.set(11, -17, '#d4d0dc'); b.set(10, -16, '#d4d0dc'); b.set(11, -15, '#d4d0dc'); b.set(10, -14, '#d4d0dc'); b.set(11, -14, '#d4d0dc'); }
      eyes = [[-4, -9], [4, -9]]; eyeCol = '#5a2a3a'; lid = '#f0b0b8'; break; }
    case 'shadow': { // Grübel-Schatten: wabernder Geist, Kettenglieder, Gedanken-Wirbel
      S2(0, -2, 11, 11, '#3a2a5a'); S2(0, 6, 12, 8, '#30224c'); for (let x = -12; x <= 12; x += 3) { const d = Math.round(Math.sin((x + f * 2) / 2) * 2) + 3; b.rect(x, 12, 2, d, '#30224c'); b.set(x, 12 + d, '#241a3a'); }
      S2(-4, -7, 3, 2, '#4a3a72'); b.rect(-4, 4, 9, 3, '#120a22'); b.set(-3, 3, '#120a22'); b.set(3, 3, '#120a22');
      for (let i = 0; i < 5; i++) { const x = -12 + i * 6, y = 9 + (i % 2); b.rect(x, y, 3, 2, '#8a8a9a'); b.set(x + 1, y, '#3a2a5a'); }
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + f * 0.5; b.set(Math.round(Math.cos(a) * 15), Math.round(-14 + Math.sin(a) * 3), i % 2 ? '#9a8ad0' : '#6a5a9a'); }
      eyes = [[-4, -3], [4, -3]]; eyeCol = '#c8f0ff'; break; }
    case 'owl': { // Nachteulen-Spuk: Augenringe, Schlafmütze, Kaffeebecher, Mond & Sterne
      S2(-13, -14, 3, 3, '#ffe9a8'); b.set(-12, -15, '#fff8d6'); for (let y = -18; y <= -12; y++) for (let x = -13; x <= -8; x++) if ((x + 11) ** 2 + (y + 15) ** 2 <= 5) b.del(x, y);
      S2(0, 2, 11, 13, '#3a4a8a'); S2(0, 6, 7, 8, '#b8a8e0'); for (let y = 2; y <= 12; y += 3) for (let x = -4; x <= 4; x += 3) b.set(x, y, '#9a8ad0');
      b.tri(-14, 2, 5, 8, '#2a3a6a', 'left'); b.tri(14, 2, 5, 8, '#2a3a6a', 'right');
      b.tri(0, -10, 8, 7, '#3fa9ff', 'up'); b.rect(-8, -11, 17, 2, '#ffffff'); S2(5 + (f % 4 < 2 ? 0 : 1), -18, 2, 2, '#ffffff');
      S2(-5, -3, 4, 4, '#2a2050'); S2(5, -3, 4, 4, '#2a2050'); b.ell(-5, -3, 2, 2, '#ffe14f'); b.ell(5, -3, 2, 2, '#ffe14f'); b.tri(0, 1, 2, 3, '#ff8a00', 'down');
      b.rect(10, 4, 5, 6, '#ffffff'); b.rect(10, 4, 5, 1, '#6a3a1a'); b.rect(15, 5, 2, 3, '#ffffff'); if (f % 4 < 2) { b.set(11, 1, '#d4d0dc'); b.set(12, 0, '#d4d0dc'); } else { b.set(13, 1, '#d4d0dc'); b.set(12, 0, '#d4d0dc'); }
      b.rect(-5, 15, 3, 2, '#ff8a00'); b.rect(3, 15, 3, 2, '#ff8a00');
      [[12, -14], [15, -8], [-15, -6]].forEach(([x, y], k) => { if ((f + k) % 3) b.set(x, y, '#ffffff'); });
      eyes = [[-5, -3], [5, -3]]; eyeCol = '#1a1030'; lid = '#3a4a8a'; break; }
    case 'candy': { // Zucker-Zombie: Bonbon mit Wickelenden, Streuseln, Lolli-Zepter, Karies-Grinsen
      S2(0, 0, 11, 11, '#ff6fae'); for (let k = -10; k <= 10; k += 4) b.line(k, -10, k + 6, 10, '#ff9ccc');
      const tw = f % 2; b.tri(-12, 0, 7, 7 + tw, '#ff6fae', 'left'); b.tri(12, 0, 7, 7 + (1 - tw), '#ff6fae', 'right'); b.line(-12, -3, -12, 3, '#d64a8a'); b.line(12, -3, 12, 3, '#d64a8a');
      for (let i = 0; i < 9; i++) b.rect(-8 + (i * 5) % 16, -8 + (i * 7) % 15, 2, 1, ['#ffffff', '#ffe14f', '#5ce1e6', '#58d26b'][i % 4]);
      b.rect(-5, 4, 11, 4, '#5a1a3a'); [-4, -2, 2, 4].forEach(x => b.set(x, 4, '#ffffff')); b.set(0, 4, '#3a2a1a'); b.rect(-2, 7, 5, 1, '#ff3d6e');
      b.rect(-6, 11, 3, 5, '#ff6fae'); b.rect(4, 11, 3, 5, '#ff6fae');
      b.rect(15, -2, 1, 16, '#ffffff'); S2(15, -6, 4, 4, '#ffe14f'); b.line(13, -8, 17, -4, '#e02020'); b.line(12, -6, 15, -3, '#e02020');
      [[-15, -12], [14, -14], [-16, 10]].forEach(([x, y], k) => { if ((f + k) % 3 === 0) { b.set(x, y, '#ffffff'); b.set(x + 1, y, '#ffe9f4'); b.set(x, y - 1, '#ffe9f4'); } });
      eyes = [[-4, -3], [4, -3]]; eyeCol = '#5a1a3a'; break; }
    case 'kraken': { // Chaos-Krake: gefleckter Kopf, einrollende Tentakel mit Saugnäpfen
      for (let i = -3; i <= 3; i++) { const x0 = i * 4; for (let j = 0; j < 13; j++) { const x = x0 + Math.round(Math.sin((j + f + i * 2) / 2.2) * 2) + (j > 9 ? Math.sign(i || 1) * (j - 9) : 0); b.set(x, 4 + j, '#8a4aef'); b.set(x + 1, 4 + j, j % 3 === 1 ? '#e0c8ff' : '#7038d0'); } }
      S2(0, -5, 13, 11, '#9b5cff'); S2(0, -1, 9, 5, '#a96cff');
      [[-8, -11, 2], [7, -12, 2], [10, -4, 1], [-11, -3, 1], [2, -14, 1]].forEach(([x, y, r]) => S2(x, y, r, r, '#c8a0ff'));
      b.rect(-3, 3, 7, 2, '#3a1a6a'); b.set(-3, 2, '#3a1a6a'); b.set(3, 2, '#3a1a6a');
      eyes = [[-5, -4], [5, -4]]; eyeCol = '#ffe14f'; break; }
    case 'social': { // Follower-Fürst (Social-Media-Boss): Herz-Körper, Ringlicht, Like-Krone, Entenmund, Selfie-Stick, Follower-Zähler
      const pu = f % 4 < 2;
      for (let a = 0; a < 44; a++) { const an = a / 44 * Math.PI * 2; b.set(Math.round(Math.cos(an) * 17), Math.round(-3 + Math.sin(an) * 17), (a + f * 2) % 6 < 3 ? '#ffffff' : '#ffe9a8'); } // Ringlicht
      S2(-6, -4, 8, 8, '#ff3d8a'); S2(6, -4, 8, 8, '#ff3d8a');
      for (let y = 2; y <= 19; y++) { const half = Math.round(13 * (1 - (y - 2) / 18)); b.rect(-half, y, half * 2 + 1, 1, y < 9 ? '#ff3d8a' : y < 14 ? '#c43fc4' : '#8a3fe0'); b.set(half, y, y < 9 ? '#c4206a' : '#6a2ab0'); }
      b.rect(-9, -9, 3, 2, '#ff9fc4'); b.set(-10, -8, '#ff9fc4'); // Glanzlicht
      b.rect(-7, -17, 15, 3, '#ffcf3f'); b.tri(-6, -17, 3, 5, '#ffcf3f', 'up'); b.tri(0, -17, 3, 6, '#ffcf3f', 'up'); b.tri(6, -17, 3, 5, '#ffcf3f', 'up'); b.rect(-7, -17, 15, 1, '#fff3a0');
      b.set(-6, -19, '#ff3d3d'); b.set(0, -21, '#3fa9ff'); b.set(6, -19, '#ff3d3d'); if (pu) { b.set(0, -22, '#ffffff'); b.set(-1, -21, '#ffffff'); b.set(1, -21, '#ffffff'); }
      b.rect(-9, 0, 3, 2, '#ffb3d1'); b.rect(7, 0, 3, 2, '#ffb3d1'); // Bäckchen
      b.rect(-3, 3, 7, 3, '#ff9fc4'); b.rect(-2, 4, 5, 1, '#c4203f'); b.set(-3, 4, '#c4203f'); b.set(4, 4, '#c4203f'); // Entenmund
      if (pu) { b.set(7, 1, '#ff3d6e'); b.set(9, 1, '#ff3d6e'); b.rect(7, 2, 3, 1, '#ff3d6e'); b.set(8, 3, '#ff3d6e'); } // Kuss-Herz
      b.line(11, 6, 18, -8, '#c9c9d9'); b.ell(11, 6, 2, 2, '#ff3d8a'); // Selfie-Stick
      b.rect(16, -17, 7, 10, '#14141f'); b.rect(17, -16, 5, 7, '#7cc4ff'); b.set(19, -12, '#ff3d6e'); b.set(20, -13, '#ff3d6e'); b.set(18, -13, '#ff3d6e'); if (pu) { b.set(17, -16, '#ffffff'); b.set(18, -16, '#ffffff'); }
      b.rect(-19, 5, 5, 5, '#3fa9ff'); b.rect(-18, 1, 2, 4, '#3fa9ff'); b.set(-19, 5, '#bfe4ff'); b.set(-18, 1, '#bfe4ff'); b.rect(-19, 10, 5, 1, '#1d6fd0'); // Like-Daumen
      b.rect(-9, 13, 19, 6, '#1a1030'); b.set(-7, 15, '#ff3d6e'); b.set(-6, 15, '#ff3d6e'); b.set(-8, 14, '#ff3d6e'); b.set(-5, 14, '#ff3d6e'); b.set(-7, 16, '#ff3d6e'); b.set(-6, 14, '#ff3d6e'); // Follower-Zähler
      const cnt = 2 + (f % 5); b.rect(-3, 15, cnt * 2, 1, '#ffffff'); b.rect(-3, 17, 8, 1, '#5a4a8a');
      [[-18, -12], [16, 4], [-20, 14], [13, -20]].forEach(([x, y], k) => { if ((f + k) % 4 < 2) { b.set(x, y, '#ffe14f'); b.set(x - 1, y, '#fff6c8'); b.set(x + 1, y, '#fff6c8'); b.set(x, y - 1, '#fff6c8'); b.set(x, y + 1, '#fff6c8'); } });
      eyes = [[-5, -4], [5, -4]]; eyeCol = '#ff2d6e'; break; }
    case 'film': { // Schmuddelfilm-Schleicher: Trenchcoat-Spanner mit Hut, Rotlicht, aufgeklapptem Mantel voller Flimmer-Schirm, „18“ und VHS-Kassette (jugendfrei)
      const fl2 = f % 4 < 2;
      b.tri(-10, -12, 6, 6, '#4a3a2a', 'up'); b.tri(10, -12, 6, 6, '#4a3a2a', 'up'); // Hochgestellter Kragen
      S2(0, 7, 13, 13, '#7a6444'); b.rect(-13, 7, 27, 12, '#7a6444'); b.rect(-13, 7, 3, 12, '#5a4630'); b.rect(11, 7, 3, 12, '#5a4630');
      b.rect(-6, -1, 13, 19, '#0a0a14'); // Mantel offen: Flimmer-Schirm
      for (let k = 0; k < 26; k++) { const x = -5 + (k * 7 + f * 3) % 11, y = 0 + (k * 5 + f * 2) % 17; b.set(x, y, k % 3 ? '#4a4a6a' : '#cfcfe8'); }
      S2(0, 8, 5, 5, '#c4203f'); b.rect(-2, 5, 1, 6, '#ffffff'); b.rect(-3, 6, 1, 1, '#ffffff'); b.rect(0, 5, 3, 1, '#ffffff'); b.rect(0, 7, 3, 1, '#ffffff'); b.rect(0, 9, 3, 1, '#ffffff'); b.rect(0, 5, 1, 5, '#ffffff'); b.rect(2, 5, 1, 5, '#ffffff'); // „18“
      b.rect(-13, 17, 11, 3, '#2a2030'); b.rect(3, 17, 11, 3, '#2a2030'); // Schuhe
      b.rect(-13, -12, 27, 2, '#2a2030'); S2(0, -16, 8, 5, '#3a2c44'); b.rect(-8, -13, 17, 1, '#c4203f'); // Hut
      b.rect(-7, -10, 15, 5, '#1a1030'); // Gesichtsschatten
      b.rect(-3, -4, 7, 1, '#e0c8a0'); b.set(-3, -3, '#e0c8a0'); b.set(3, -3, '#e0c8a0'); b.rect(-2, -3, 5, 1, '#8a2a3a'); // schmieriges Grinsen
      b.set(0, -23, fl2 ? '#ff3d3d' : '#8a1028'); b.set(0, -22, fl2 ? '#ff3d3d' : '#8a1028'); b.set(-1, -22, fl2 ? '#ff8a8a' : '#8a1028'); // Rotlicht-Birne auf dem Hut
      b.rect(14, 5, 9, 6, '#2a2a3a'); b.rect(15, 6, 7, 3, '#e0d8c8'); b.rect(16, 7, 3, 1, '#c4203f'); b.ell(13, 8, 2, 2, '#e0c8a0'); // VHS-Kassette in der Hand
      b.rect(-17, 6, 3, 3, '#e0c8a0'); b.set(-16, 5, '#e0c8a0');
      if (fl2) [[-17, -9], [17, -3]].forEach(([x, y]) => { b.set(x, y, '#ff3d3d'); b.set(x + 1, y, '#ff8a8a'); });
      eyes = [[-4, -8 + 0], [4, -8]]; eyeCol = '#ff5ca8'; lid = '#1a1030'; break; }
    case 'dummy': { // v3.358 (Andi): Trainingspuppe der Arena – Holzpfahl, Strohkörper, Zielscheibe, aufgenähte Knopfaugen
      b.rect(-1, 8, 3, 9, '#8a5a2a'); b.rect(-6, 15, 13, 2, '#6a4020');
      S2(0, 0, 9, 9, '#d9b27a'); for (let y = -7; y <= 7; y += 3) b.set(-7 + (y & 3), y, '#b8904f');
      b.rect(-13, -3, 5, 3, '#c9a26a'); b.rect(9, -3, 5, 3, '#c9a26a');
      S2(0, -14, 6, 5, '#d9b27a'); b.rect(-6, -11, 13, 1, '#b8904f');
      S2(0, 1, 5, 5, '#ff3d6e'); S2(0, 1, 3, 3, '#ffffff'); b.rect(-1, 0, 2, 2, '#ff3d6e');
      b.line(-3, -9, 3, -9, '#8a5a2a', 1);
      eyes = [[-3, -15], [3, -15]]; eyeCol = '#1a1030'; lid = '#d9b27a'; break; }
    default: { // Stein-Brocken: Rüstung, Nieten, Hörner
      S2(0, 2, 13, 12, '#8a8a9a'); S2(0, 6, 9, 7, '#9a9aaa'); b.tri(-9, -8, 3, 7, '#5a5a6a', 'up'); b.tri(9, -8, 3, 7, '#5a5a6a', 'up');
      for (let y = -4; y < 12; y += 5) for (let x = -10 + ((y / 5) & 1) * 3; x < 11; x += 6) b.set(x, y, '#c9c9d9');
      b.rect(-5, 6, 11, 2, '#3a3a4a'); b.set(-4, 5, '#ffffff'); b.set(4, 5, '#ffffff');
      b.rect(-10, 14, 6, 3, '#5a5a6a'); b.rect(5, 14, 6, 3, '#5a5a6a');
      eyes = [[-5, -2], [5, -2]]; eyeCol = '#ff5ca8'; }
  }
  b.outline(OUT);
  if (dead) eyes.forEach(([x, y]) => { face.set(x - 1, y - 1, OUT); face.set(x + 1, y + 1, OUT); face.set(x, y, OUT); face.set(x + 1, y - 1, OUT); face.set(x - 1, y + 1, OUT); });
  else eyes.forEach(([x, y], i) => { face.rect(x - 1, y - 1, 3, 3, '#ffffff'); face.set(x, y, eyeCol); face.set(x + (i ? -1 : 1), y, eyeCol); const bx = i ? 1 : -1; face.set(x - 2 * bx, y - 3, OUT); face.set(x - bx, y - 2, OUT); face.set(x, y - 2, OUT); if (lid) face.rect(x - 1, y - 1, 3, 1, lid); });
  return {b, face};
}
function drawFoeScene(cv, foe, f = 3, opts = {}) {
  const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const off = document.createElement('canvas'); off.width = W; off.height = H; const c = off.getContext('2d');
  const old = LCD_MODE; lcdPalette(); drawBG(c, opts.bg || 'bg_ring', f, false);
  const dead = foe.defeated || opts.dead; const {b, face} = buildFoe(foe.look, f, dead); const shake = opts.hit ? (f % 2 ? 2 : -2) : 0; const fy = dead ? 34 : 30 + (f % 8 < 4 ? 0 : 1);
  b.draw(c, 56 + shake, fy); face.draw(c, 56 + shake, fy);
  const p = S.pet; if (opts.pet !== false && !S.trip && p && p.stage > 0 && !p.dead) { const m = buildMonster(p.line, Math.min(p.stage, 6), {mood: dead ? 'happy' : 'idle', shiny: p.shiny, frame: f, look: p.look}); drawPet(c, m, 18 + (opts.hit ? 8 : 0), GROUND - m.geo.bottom, p.equip, f); }
  if (opts.hit) for (let i = 0; i < 8; i++) P(c, 50 + rint(-8, 8), 26 + rint(-8, 8), i % 2 ? '#ffe14f' : '#ffffff');
  if (opts.heal) for (let i = 0; i < 5; i++) P(c, 56 + rint(-8, 8), 30 - ((f + i * 3) % 12), '#3fff7a');
  if (!foe.addict) { R(c, 4, 2, 72, 5, '#1a1030'); R(c, 5, 3, Math.round(70 * Math.max(0, foe.hp) / foe.maxHp), 3, '#ff3d3d'); }
  LCD_MODE = old; ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(off, 0, 0, cv.width, cv.height);
}
const _foeCache = new Map();
function foeThumb(look, size = 48, dead) { const key = look + size + (dead ? 'd' : ''); if (_foeCache.has(key)) return _foeCache.get(key); const r = _foeThumb(look, size, dead); _foeCache.set(key, r); return r; }
function _foeThumb(look, size, dead) { const cv = document.createElement('canvas'); cv.width = size; cv.height = size; const ctx = cv.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; const {b, face} = buildFoe(look, 3, dead); b.draw(ctx, size / 2, size / 2); face.draw(ctx, size / 2, size / 2); LCD_MODE = old; return cv; }
