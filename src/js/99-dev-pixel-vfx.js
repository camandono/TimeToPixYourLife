/* Display-Effekte im Pixel-FX-System (v3.132+; Dateiname „vfx“, damit sie NACH 99-dev-pixel-fx.js lädt). Anleitung: ANLEITUNG-DISPLAY-EFFEKTE.md
   Gehäuse-Effekte dürfen zusätzlich ein Overlay IM Gerät (Canvas als Kind von .device) und eine CSS-Maske nutzen –
   alles andere läuft im 80×64-LCD-Raster über PFX_DEFS (pose/face/back/front) und wird von pfxEnd → def.cleanup aufgeräumt. */

/* ===================== 🍽️ Monster knabbert das Gehäuse an (fx-knabbern) =====================
   Ablauf je Biss-Stelle: zur Wand laufen → (bei höheren Stellen) hochspringen und festhalten → Kopf zur Wand, mehrere Bisse.
   Jeder Biss nimmt eine runde Portion mit gezackter Zahnkante heraus. Die Bisse beginnen an der Display-Kante genau auf Mundhöhe
   und fressen sich Biss für Biss durch Rahmen und Gehäuse nach außen. Solange nicht durch: dunkles Geräteinneres
   (mit Platinen-Pixeln) und Schnittkanten im Material. Beim Durchbruch: Loch (Hintergrund sichtbar), Krümel fallen raus.
   Brösel im Display fallen auf den Boden und bleiben liegen. Zum Schluss wächst alles wieder zu. Spielstand bleibt unverändert. */
const PFX_BITE_T = { walk: 0.85, jump: 0.3, chomp: 0.32, peek: 0.75, drop: 0.3, heal: 1.6, tail: 0.7 };
const PFX_BITE_IN = '#120a1e', PFX_BITE_PCB = ['#2f7a4a', '#d8a23a', '#1e4f33'];

function pfxShellInside(D, x, y) { // Punkt (Geräte-Koordinaten) im Gehäuse? Ei: runde Ecken, Konsole: 14/14/56/14 px
  const w = D.w, h = D.h; if (x < 0 || y < 0 || x > w || y > h) return false;
  const R = D.cons ? [[14, 14], [14, 14], [56, 56], [14, 14]] : [[.5 * w, .58 * h], [.5 * w, .58 * h], [.46 * w, .42 * h], [.46 * w, .42 * h]];
  const e = (cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  if (x < R[0][0] && y < R[0][1]) return e(R[0][0], R[0][1], R[0][0], R[0][1]);
  if (x > w - R[1][0] && y < R[1][1]) return e(w - R[1][0], R[1][1], R[1][0], R[1][1]);
  if (x > w - R[2][0] && y > h - R[2][1]) return e(w - R[2][0], h - R[2][1], R[2][0], R[2][1]);
  if (x < R[3][0] && y > h - R[3][1]) return e(R[3][0], h - R[3][1], R[3][0], R[3][1]);
  return true;
}
/* Geometrie des Geräts in Geräte-Pixeln + LCD-Raster (1 Zelle = 1 LCD-Pixel) */
function pfxBiteDom() {
  const dv = document.querySelector('#view .device'); if (!dv || typeof lcd === 'undefined' || !lcd || !lcd.isConnected) return null;
  const r = dv.getBoundingClientRect(), w = dv.offsetWidth, h = dv.offsetHeight, sc = (r.width / (w || 1)) || 1, l = lcd.getBoundingClientRect();
  const bzEl = dv.querySelector('.bezel'), bz = bzEl ? bzEl.getBoundingClientRect() : null, cs = getComputedStyle(dv);
  const cols = ['--shell', '--shell2', '--shellHi'].map(k => cs.getPropertyValue(k).trim());
  return { dv, w, h, sc, bw: parseFloat(cs.borderLeftWidth) || 0, cons: dv.classList.contains('console'),
    lx: (l.left - r.left) / sc, ly: (l.top - r.top) / sc, cell: l.width / sc / 80,
    bz: bz ? { l: (bz.left - r.left) / sc, t: (bz.top - r.top) / sc, r: (bz.right - r.left) / sc, b: (bz.bottom - r.top) / sc } : null,
    shell: cols[0] || '#b48cff', shellDk: cols[1] || '#8a5fe0', shellHi: cols[2] || '#e0c8ff' };
}
const pfxBiteDev = (D, i, j) => [D.lx + (i + 0.5) * D.cell, D.ly + (j + 0.5) * D.cell]; // Zellmitte in Geräte-Koordinaten

/* Plan: Stellen, Höhen und Zeiten – einmal beim Start aus der Monster-Geometrie */
function pfxBitePlan(k) {
  const st = _pfx; if (!st) return null; if (st.bite) return st.bite;
  const g = k.g, p = k.pet, half = Math.max(g.brx, g.rx), big = p.stage >= 4 || g.s >= 4, D = pfxBiteDom();
  const R = clamp(Math.round(g.rx * 0.45), 2, 5) + 0.5;                       // Bissradius ~ Maulgröße (LCD-Pixel)
  const first = p.x < 40 ? -1 : 1, lifts = [0, Math.round(k.room * 0.55), k.room];
  const B = { D, R, sites: [], cells: new Map(), order: [], ev: [], crumbs: [], pile: [], out: [], x0: p.x, next: 0, mx: 0 };
  let t = 0, x = p.x;
  lifts.forEach((lift, n) => {
    const sg = n % 2 ? -first : first, tx = sg < 0 ? half + 1 : 79 - half - 1;
    const oy = GROUND - g.bottom - lift, y = oy + g.eyeY + (big ? 5 : 3);      // Mundhöhe beim Knabbern (LCD)
    const edge = sg < 0 ? 0 : 80; let dist = 18;
    if (D) { dist = 0; while (dist < 60) { const [dx, dy] = pfxBiteDev(D, sg < 0 ? -1 - dist : 80 + dist, y); if (!pfxShellInside(D, dx, dy)) break; dist++; } }
    const nB = clamp(Math.ceil((dist + R) / (1.55 * R)) + 1, 3, 9), step = (dist + R * 0.9) / (nB - 1);
    const s = { sg, tx, lift, y, edge, R, nB, step, through: false, t0: t, xFrom: x };
    s.tWalk = t; t += PFX_BITE_T.walk; s.tJump = t; if (lift) t += PFX_BITE_T.jump;
    s.tChomp = t; t += nB * PFX_BITE_T.chomp; s.tPeek = t; t += PFX_BITE_T.peek; s.tDrop = t; if (lift) t += PFX_BITE_T.drop; s.t1 = t; x = tx;
    for (let c = 0; c < nB; c++) B.ev.push({ t: s.tChomp + c * PFX_BITE_T.chomp + 0.12, fn: () => pfxBiteChomp(B, s, c) });
    B.sites.push(s);
  });
  B.tHeal = t; t += PFX_BITE_T.heal; B.total = t + PFX_BITE_T.tail;
  for (let i = 0; i < 8; i++) B.ev.push({ t: B.tHeal + i * PFX_BITE_T.heal / 8, fn: () => pfxBiteHeal(B, i, 8) });
  B.ev.sort((a, b) => a.t - b.t);
  st.bite = B; st.dur = B.total * 1000;                                       // Dauer passt sich dem Monster an
  if (D) pfxBiteMount(B);
  return B;
}

/* Ein Biss: runde Portion + 3 Zahn-Bögen an der Vorderkante, Mittelpunkt wandert pro Biss nach außen */
function pfxBiteChomp(B, s, c) {
  const rnd = pfxRng(s.y * 31 + c * 7 + (s.sg > 0 ? 3 : 0)), R = s.R * (0.85 + rnd() * 0.3);
  const cx = s.edge + s.sg * (-s.R * 0.35 + c * s.step), cy = s.y + (c % 2 ? 1 : -1) * s.R * (0.2 + rnd() * 0.25); // Kopf wackelt → Bisse leicht versetzt
  // Biss = Kern + Zahnabdrücke rundherum nach vorn/oben/unten (wellige Keks-Bisskante statt glatter Rundung)
  const circ = [[cx, cy, R * 0.82]];
  for (let a = -1.9; a <= 1.91; a += 0.42) { const rr = R * (0.3 + rnd() * 0.12); circ.push([cx + s.sg * Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8, rr]); }
  const add = [];
  for (const [x0, y0, r] of circ) for (let j = Math.floor(y0 - r); j <= Math.ceil(y0 + r); j++) for (let i = Math.floor(x0 - r); i <= Math.ceil(x0 + r); i++) {
    const dx = i + 0.5 - x0, dy = j + 0.5 - y0; if (dx * dx + dy * dy > r * r || j < PFX_TOP && i >= 0 && i < 80) continue; // Menüleiste bleibt heil
    const key = i + ',' + j; if (!B.cells.has(key)) { B.cells.set(key, { i, j, site: s, n: B.order.length }); B.order.push(key); add.push([i, j]); }
  }
  const D = B.D; let broke = false;
  if (D && !s.through) for (const [i, j] of add) { const [x, y] = pfxBiteDev(D, i, j); if (!pfxShellInside(D, x, y)) { s.through = true; broke = true; s.exit = [x, y]; break; } }
  // Brösel: im Display fallen sie auf den Boden, beim Durchbruch fliegen sie draußen weg
  const bx = clamp(s.edge + s.sg * -1, 1, 78);
  for (let n = 0; n < 3 + (c % 2); n++) B.crumbs.push({ x: bx + s.sg * -rnd() * 2, y: s.y + (rnd() - 0.5) * 2, vx: -s.sg * (0.3 + rnd() * 0.9), vy: -0.6 - rnd() * 0.8, col: rnd() < 0.5 ? 's' : rnd() < 0.5 ? 'd' : 'b' });
  if (D) {
    if (broke) for (let n = 0; n < 14; n++) B.out.push({ x: s.exit[0], y: s.exit[1], vx: s.sg * (1 + Math.random() * 2.5), vy: -1.5 - Math.random() * 2, c: [D.shell, D.shellDk, D.shellHi, '#000'][n % 4], s: 2 + (n % 3) });
    pfxBiteRedraw(B); D.dv.style.translate = (s.sg * (broke ? 3 : 1)) + 'px ' + (c % 2 ? 1 : -1) + 'px'; B.shakeT = performance.now();
  }
  if (broke) sfx('hit'); else sfx('crunch');
}
function pfxBiteHeal(B, i, n) {
  const keep = Math.round(B.order.length * (1 - (i + 1) / n));
  while (B.order.length > keep) B.cells.delete(B.order.pop());
  if (!B.order.length) { B.sites.forEach(s => { s.through = false; }); B.pile = []; }
  else B.pile = B.pile.slice(0, Math.round(B.pile.length * (1 - 1 / (n - i))));
  if (B.D) pfxBiteRedraw(B);
  sfx(i === n - 1 ? 'chest' : 'sel');
}

/* ---------- Gehäuse: Overlay (Inneres, Platine, Schnittkanten) + Maske (Durchbrüche) ---------- */
function pfxBiteMount(B) {
  const D = B.D; D.dv.querySelectorAll('.fxbiteov').forEach(e => e.remove());
  const o = document.createElement('canvas'); o.className = 'fxbiteov'; o.width = D.w; o.height = D.h;
  o.style.cssText = `position:absolute;left:${-D.bw}px;top:${-D.bw}px;width:${D.w}px;height:${D.h}px;pointer-events:none;z-index:6;image-rendering:pixelated`;
  D.dv.appendChild(o); B.ov = o; B.mk = document.createElement('canvas');
  const cv = document.createElement('canvas'); cv.className = 'fxbitecrumbs'; cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95'; cv.width = innerWidth; cv.height = innerHeight;
  document.body.appendChild(cv); B.cv = cv;
}
function pfxBiteMat(D, x, y) { // Material an diesem Punkt: Rahmen (Bezel) oder Gehäuse
  const z = D.bz; return z && x >= z.l && x <= z.r && y >= z.t && y <= z.b ? { b: '#2b2240', dk: '#120a20', hi: '#5a4a80' } : { b: D.shell, dk: D.shellDk, hi: D.shellHi };
}
function pfxBiteRedraw(B) {
  const D = B.D; if (!B.ov) return; const x = B.ov.getContext('2d'); x.clearRect(0, 0, B.ov.width, B.ov.height);
  const q = D.cell, box = (i, j, col) => { const x0 = Math.round(D.lx + i * q), y0 = Math.round(D.ly + j * q); x.fillStyle = col; x.fillRect(x0, y0, Math.round(D.lx + (i + 1) * q) - x0, Math.round(D.ly + (j + 1) * q) - y0); };
  const outside = (i, j) => i < 0 || i >= 80 || j < 0 || j >= 64, rim = new Map();
  for (const c of B.cells.values()) {
    if (!outside(c.i, c.j)) continue; const [px, py] = pfxBiteDev(D, c.i, c.j); if (!pfxShellInside(D, px, py)) continue;
    if (!c.site.through) { const h = (c.i * 73 + c.j * 151) % 41, deep = Math.abs(c.i < 0 ? c.i : c.i - 79) > 3; box(c.i, c.j, deep && h === 0 ? PFX_BITE_PCB[1] : deep && (h === 9 || h === 10) ? PFX_BITE_PCB[0] : deep && h === 25 ? PFX_BITE_PCB[2] : PFX_BITE_IN); } // dunkles Inneres, vereinzelt Platine
    for (const [di, dj] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const k = (c.i + di) + ',' + (c.j + dj); if (!B.cells.has(k) && outside(c.i + di, c.j + dj)) rim.set(k, [c.i + di, c.j + dj, di, dj]); }
  }
  for (const [i, j, di, dj] of rim.values()) { // Schnittkante im Material: Licht von oben links
    const [px, py] = pfxBiteDev(D, i, j); if (!pfxShellInside(D, px, py)) continue; const m = pfxBiteMat(D, px, py);
    box(i, j, dj > 0 || di > 0 ? m.hi : m.dk);
  }
  // Maske: Durchbrüche werden echte Löcher im Gerät
  const M = 60, mk = B.mk; mk.width = D.w + 2 * M; mk.height = D.h + 2 * M; const m = mk.getContext('2d');
  m.fillStyle = '#000'; m.fillRect(0, 0, mk.width, mk.height); m.globalCompositeOperation = 'destination-out'; let any = false;
  for (const c of B.cells.values()) if (c.site.through && outside(c.i, c.j)) { any = true; const x0 = Math.round(D.lx + c.i * q) + M, y0 = Math.round(D.ly + c.j * q) + M; m.fillRect(x0, y0, Math.ceil(q) + 1, Math.ceil(q) + 1); }
  const s = D.dv.style, keys = ['mask-image', '-webkit-mask-image', 'mask-size', '-webkit-mask-size', 'mask-position', '-webkit-mask-position', 'mask-repeat', '-webkit-mask-repeat'];
  if (!any) { keys.forEach(k => s.removeProperty(k)); return; }
  const u = `url("${mk.toDataURL('image/png')}")`;
  for (const pre of ['-webkit-', '']) { s.setProperty(pre + 'mask-image', u); s.setProperty(pre + 'mask-size', mk.width + 'px ' + mk.height + 'px'); s.setProperty(pre + 'mask-position', (-M - D.bw) + 'px ' + (-M - D.bw) + 'px'); s.setProperty(pre + 'mask-repeat', 'no-repeat'); }
}

/* Die Ansicht kann jederzeit neu aufgebaut werden (renderView) → neues .device: Geometrie, Overlay und Maske nachziehen */
function pfxBiteSync(B) {
  const dv = document.querySelector('#view .device'); if (!dv) return;
  if (B.D && dv === B.D.dv && dv.offsetWidth === B.D.w && dv.offsetHeight === B.D.h && B.ov && B.ov.isConnected) return;
  const D = pfxBiteDom(); if (!D) return;
  if (B.D && B.D.dv !== dv) { B.D.dv.style.translate = ''; ['mask-image', '-webkit-mask-image'].forEach(k => B.D.dv.style.removeProperty(k)); }
  B.D = D; if (B.cv) B.cv.remove(); pfxBiteMount(B); pfxBiteRedraw(B);
}
/* ---------- Pose: laufen, hochspringen/festhalten, knabbern, durchschauen, runter ---------- */
function pfxBitePose(t, k) {
  const B = pfxBitePlan(k); if (!B) return {};
  const p = k.pet, s = B.sites.find(z => t < z.t1) || B.sites[B.sites.length - 1], sg = s.sg;
  const X = v => ({ dx: v - p.x });
  if (t >= B.tHeal) { const h = (t - B.tHeal) / PFX_BITE_T.heal; return Object.assign(X(s.tx), { turn: -sg * (h < 0.5 ? 1 : 0), mood: h > 0.9 ? 'happy' : null, armL: 0, armR: 0 }); }
  if (t < s.tJump) { const w = clamp((t - s.tWalk) / PFX_BITE_T.walk, 0, 1), e = w * w * (3 - 2 * w); return Object.assign(X(s.xFrom + (s.tx - s.xFrom) * e), { step: pfxTick(t, 8) % 2 === 0, legL: pfxTick(t, 8) % 2, legR: 1 - pfxTick(t, 8) % 2, turn: sg }); }
  if (t < s.tChomp) { const j = (t - s.tJump) / PFX_BITE_T.jump; return Object.assign(X(s.tx), { dy: -Math.round(s.lift * Math.min(1, j * 1.3)), squash: j < 0.2 ? 1 : 0, armL: 1, armR: 1, legL: 2, legR: 2, turn: sg }); }
  const hang = s.lift > 0, base = Object.assign(X(s.tx), { dy: -s.lift, turn: sg, armL: hang ? 1 : sg < 0 ? 0.6 : 0, armR: hang ? 1 : sg > 0 ? 0.6 : 0, legL: hang ? 2 - pfxTick(t, 5) % 2 : 0, legR: hang ? 1 + pfxTick(t, 5) % 2 : 0 });
  if (t < s.tPeek) { const c = ((t - s.tChomp) % PFX_BITE_T.chomp) / PFX_BITE_T.chomp; return Object.assign(base, { dx: base.dx + (c > 0.35 && c < 0.6 ? sg : 0), squash: c > 0.35 && c < 0.55 ? 1 : 0 }); }
  if (t < s.tDrop) return base;
  const d = (t - s.tDrop) / PFX_BITE_T.drop; return Object.assign(X(s.tx), { dy: -Math.round(s.lift * Math.max(0, 1 - d * 1.6)), squash: d > 0.6 ? 1 : 0, armL: 0.5, armR: 0.5, turn: 0 });
}
function pfxBiteFace(t, pose) {
  const B = _pfx && _pfx.bite; if (!B) return {};
  if (t >= B.tHeal) { const h = (t - B.tHeal) / PFX_BITE_T.heal; return h < 0.7 ? { mouth: 'frown', gazeX: B.sites[B.sites.length - 1].sg } : { mouth: 'tongue', cheek: 1 }; }
  const s = B.sites.find(z => t < z.t1) || B.sites[B.sites.length - 1];
  if (t >= s.tChomp && t < s.tPeek) { const c = ((t - s.tChomp) % PFX_BITE_T.chomp) / PFX_BITE_T.chomp; return { mouth: c < 0.35 ? 'wide' : 'grin', mouthOpen: 3, lid: c > 0.35 && c < 0.6 ? 0.5 : 0, gazeX: s.sg, nose: 'scrunch' }; }
  if (t >= s.tPeek && t < s.tDrop) return s.through ? { mouth: (t - s.tPeek) < 0.4 ? 'o' : 'smile', mouthOpen: 2, gazeX: s.sg, gazeY: -1, cheek: 1 } : { mouth: 'flat', gazeX: s.sg };
  return { gazeX: s.sg, mouth: t < s.tJump ? 'smile' : 'o', mouthOpen: 1 };
}

PFX_DEFS['fx-bite'] = {
  dur: 20, reach: true, line: '*rülps* … Gehäuse ist wieder heil. Lecker war\'s! 😋', endAnim: 'look',
  pose: pfxBitePose, face: pfxBiteFace,
  back(c, t, a) { // Bissstellen im Display (hinter dem Monster): dunkles Loch + Schnittkante
    const B = _pfx && _pfx.bite; if (!B) return;
    pfxBiteSync(B);
    for (; B.next < B.ev.length && B.ev[B.next].t <= t; B.next++) B.ev[B.next].fn();
    if (B.shakeT && performance.now() - B.shakeT > 90 && B.D) { B.D.dv.style.translate = ''; B.shakeT = 0; }
    for (const z of B.cells.values()) if (z.i >= 0 && z.i < 80 && z.j >= 0 && z.j < 64) pfxPx(c, z.i, z.j, PFX_BITE_IN);
    for (const z of B.cells.values()) for (const [di, dj] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const i = z.i + di, j = z.j + dj; if (i >= 0 && i < 80 && j >= PFX_TOP && j < 64 && !B.cells.has(i + ',' + j)) pfxPx(c, i, j, dj < 0 || di < 0 ? '#3a2e55' : '#7a6a9a'); }
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) { // Brösel im Display: fliegen, fallen auf den Boden, bleiben liegen
    const B = _pfx && _pfx.bite; if (!B) return; const D = B.D, cs = { s: D ? D.shell : '#b48cff', d: D ? D.shellDk : '#8a5fe0', b: '#2b2240' };
    B.crumbs = B.crumbs.filter(q => { q.vy += 0.35; q.x += q.vx; q.y += q.vy; if (q.y >= GROUND - 1) { B.pile.push([Math.round(q.x), GROUND - 1 - (B.pile.filter(z => z[0] === Math.round(q.x)).length > 1 ? 1 : 0), q.col]); return false; } pfxPx(c, Math.round(q.x), Math.round(q.y), cs[q.col]); return true; });
    for (const [x, y, col] of B.pile) pfxPx(c, x, y, cs[col]);
    if (t >= B.tHeal) { const k = pfxTick(t, 10); B.sites.forEach((s, n) => { if ((k + n) % 3 === 0) pfxSpr(c, PFX_SPRITES.sparkleS, clamp(s.edge + s.sg * -2, 1, 76), clamp(s.y - 2, PFX_TOP, 58)); }); }
    if (D && B.cv) { // Krümel draußen (Bildschirm-Koordinaten, im Takt des Displays)
      if (B.cv.width !== innerWidth || B.cv.height !== innerHeight) { B.cv.width = innerWidth; B.cv.height = innerHeight; }
      const r = D.dv.getBoundingClientRect(), x = B.cv.getContext('2d'); x.clearRect(0, 0, B.cv.width, B.cv.height);
      B.out = B.out.filter(o => { o.vy += 0.9; o.x += o.vx * 3; o.y += o.vy * 3; const sx = r.left + o.x * D.sc, sy = r.top + o.y * D.sc; if (sy > innerHeight + 10) return false;
        x.fillStyle = '#000'; x.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, o.s + 2, o.s + 2); x.fillStyle = o.c; x.fillRect(Math.round(sx), Math.round(sy), o.s, o.s); return true; });
    }
  },
  cleanup(st) { // immer: Ende, Abbruch, Fehler
    const B = st.bite; document.querySelectorAll('.fxbiteov, .fxbitecrumbs').forEach(e => e.remove());
    for (const dv of new Set([B && B.D && B.D.dv, document.querySelector('#view .device')])) { if (!dv) continue; dv.style.translate = '';
      ['mask-image', '-webkit-mask-image', 'mask-size', '-webkit-mask-size', 'mask-position', '-webkit-mask-position', 'mask-repeat', '-webkit-mask-repeat'].forEach(k => dv.style.removeProperty(k)); }
  }
};

/* ===================== 🔨 Bildschirm-Glasbruch (fx-glasbruch) =====================
   Die Glasscheibe liegt VOR dem Display (Pixel-FX-Vordergrund, über dem Monster). Das Monster holt mit einem Pixel-Hammer aus
   und schlägt von innen gegen die Scheibe: Der Einschlag liegt genau am Hammerkopf. Schlag 1 = kleiner Stern, Schlag 2 = längere
   Risse + erste Ringe, Schlag 3 (im Sprung, höher) = Spinnennetz bis zum Rand. Schlag 4 = Scheibe zerspringt in Scherben
   (Voronoi-Pixelstücke, nahe am Einschlag kleiner), die nach unten herausfallen. Danach schiebt sich eine neue Scheibe mit Glanz ein. */
const PFX_GLASS_HITS = [1.3, 2.45, 3.6], PFX_GLASS_T = { smash: 4.9, empty: 6.7, heal: 7.5, end: 9.2 };
function pfxGlassState() {
  const st = _pfx; if (!st) return null;
  if (!st.glass) st.glass = { cracks: [], hits: [], shards: null, next: 0, side: S.pet && S.pet.x > 40 ? -1 : 1, x0: S.pet ? S.pet.x : 40 };
  return st.glass;
}
function pfxGlassPath(G, rnd, x, y, ang, len, born, k) { // Riss als Pixelpfad mit Zickzack, wächst ab „born“
  const pts = [[x, y]];
  for (let d = 0; d < len; d += 2) {
    ang += (rnd() - 0.5) * 0.5; x += Math.cos(ang) * 2; y += Math.sin(ang) * 2; pts.push([x, y]);
    if (x < -1 || x > 80 || y < -1 || y > 64) break;
    if (k >= 1 && d > len * 0.4 && rnd() < 0.05) pfxGlassPath(G, rnd, x, y, ang + (rnd() < 0.5 ? -0.7 : 0.7), len * 0.35, born + 0.05, -1); // Seitenriss (dünner)
  }
  G.cracks.push({ pts, born, main: k >= 0 });
  return pts;
}
function pfxGlassHit(G, k, hx, hy, t) {
  const rnd = pfxRng(1000 + k * 77 + Math.round(hx * 3)), n = 5 + k * 2, len = [10, 20, 70][k], rays = [];
  G.hits.push({ x: hx, y: hy, t, k });
  for (let i = 0; i < n; i++) rays.push(pfxGlassPath(G, rnd, hx, hy, (i / n) * Math.PI * 2 + rnd() * 0.5, len * (0.7 + rnd() * 0.5), t, k));
  if (k >= 1) [4, 7, ...(k >= 2 ? [11, 16, 23] : [])].forEach(r => { // Ringe des Spinnennetzes zwischen benachbarten Strahlen
    for (let i = 0; i < rays.length; i++) { if (rnd() < 0.3) continue; const a = rays[i], b = rays[(i + 1) % rays.length], ia = Math.min(a.length - 1, Math.round(r / 2)), ib = Math.min(b.length - 1, Math.round(r / 2));
      if (a.length > ia && b.length > ib) G.cracks.push({ pts: [a[ia], [(a[ia][0] + b[ib][0]) / 2 + (rnd() - 0.5) * 2, (a[ia][1] + b[ib][1]) / 2 + (rnd() - 0.5) * 2], b[ib]], born: t + 0.08, main: false }); }
  });
  if (S.settings.vib && navigator.vibrate) try { navigator.vibrate(k === 2 ? 60 : 30); } catch (e) { logErr('fx-glass:vib', e); }
  sfx('clink'); if (k >= 1) setTimeout(() => { if (_pfx && _pfx.glass === G) sfx('crack'); }, 90);
  const dv = document.querySelector('#view .device'); if (dv) { dv.style.translate = (k % 2 ? 2 : -2) + 'px 1px'; setTimeout(() => { dv.style.translate = ''; }, 90 + k * 30); }
}
function pfxGlassShatter(G, hx, hy, t) { // Scherben: jedes LCD-Pixel gehört zum nächsten Keim; Keime dicht am Einschlag
  const rnd = pfxRng(4242), seeds = [];
  for (let i = 0; i < 26; i++) { const r = 3 + Math.pow(rnd(), 1.6) * 60, a = rnd() * Math.PI * 2; seeds.push([clamp(hx + Math.cos(a) * r, 0, 79), clamp(hy + Math.sin(a) * r * 0.8, 0, 63)]); }
  const id = new Int16Array(80 * 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 80; x++) { let b = 0, bd = 1e9; seeds.forEach(([sx, sy], i) => { const d = (x - sx) ** 2 + (y - sy) ** 2; if (d < bd) { bd = d; b = i; } }); id[y * 80 + x] = b; }
  G.shards = seeds.map(([sx, sy], i) => ({ px: [], edge: [], x: 0, y: 0, vx: (sx - hx) * 0.05 + (rnd() - 0.5) * 0.6, vy: -0.4 - rnd() * 0.8, delay: Math.hypot(sx - hx, sy - hy) / 90 + rnd() * 0.15, glint: rnd() < 0.35 }));
  for (let y = 0; y < 64; y++) for (let x = 0; x < 80; x++) { const i = id[y * 80 + x], s = G.shards[i]; const e = (x > 0 && id[y * 80 + x - 1] !== i) || (y > 0 && id[(y - 1) * 80 + x] !== i) || x === 79 || y === 63;
    if (e) s.edge.push([x, y]); else if (((x * 7 + y * 13 + i * 5) % 11) === 0 || (s.glint && (x - y + i * 3) % 9 === 0)) s.px.push([x, y]); } // Glas: wenig Tönung, schräge Glanzlinien
  G.t0 = t; G.cracks = []; G.hits.push({ x: hx, y: hy, t, k: 3 });
  sfx('shatter'); if (S.settings.vib && navigator.vibrate) try { navigator.vibrate([40, 30, 120]); } catch (e) { logErr('fx-glass:vib', e); }
  const dv = document.querySelector('#view .device'); if (dv) { dv.style.translate = '3px -2px'; setTimeout(() => { dv.style.translate = '-2px 2px'; }, 70); setTimeout(() => { dv.style.translate = ''; }, 200); }
}
function pfxGlassHammerAt(a, pose, t) { // Hand + Hammerkopf (LCD), je nach Armhebung
  const G = _pfx && _pfx.glass, side = G ? G.side : 1, r = side > 0 ? (pose.armR || 0) : (pose.armL || 0), h = pfxHand(a, side, r);
  return { side, hx: h.x, hy: h.y, r };
}
PFX_DEFS['fx-glass'] = {
  dur: PFX_GLASS_T.end, line: 'Hoppla … das Glas ist wieder ganz. 😅', endAnim: 'look',
  pose(t, k) {
    const G = pfxGlassState(); if (!G) return {}; const sd = G.side, arm = sd > 0 ? 'armR' : 'armL', other = sd > 0 ? 'armL' : 'armR';
    const tx = clamp(G.x0 + (40 - G.x0) * 0.6, 20, 60), walk = clamp(t / 0.8, 0, 1), dx = G.x0 + (tx - G.x0) * walk * walk * (3 - 2 * walk) - k.pet.x;
    const o = { dx, turn: 0 }; if (t < 0.8) return Object.assign(o, { step: pfxTick(t, 8) % 2 === 0, legL: pfxTick(t, 8) % 2, legR: 1 - pfxTick(t, 8) % 2 });
    const hitAt = [...PFX_GLASS_HITS, PFX_GLASS_T.smash].find(h => t < h + 0.25);
    if (hitAt != null && t < PFX_GLASS_T.smash + 0.25) {
      const u = t - hitAt, big = hitAt === PFX_GLASS_T.smash, jump = hitAt === PFX_GLASS_HITS[2] || big;
      if (u < -0.45) return Object.assign(o, { [arm]: 0.4, [other]: 0 });                                   // Pause zwischen Schlägen
      if (u < 0) { const w = (u + 0.45) / 0.45; return Object.assign(o, { [arm]: 0.5 + w * 0.5, [other]: big ? 0.5 + w * 0.5 : 0, squash: jump && w > 0.7 ? 1 : 0, nod: -1 }); } // ausholen
      const lift = jump ? Math.round(k.room * (big ? 0.55 : 0.35) * Math.max(0, 1 - u / 0.25)) : 0;
      return Object.assign(o, { [arm]: 0.35, [other]: big ? 0.35 : 0, dy: -lift, squash: u < 0.06 ? 1 : 0, nod: 1, legL: jump ? 2 : 0, legR: jump ? 2 : 0 }); // zuschlagen
    }
    if (t < PFX_GLASS_T.empty) return Object.assign(o, { armL: 0.6, armR: 0.6, dy: t < PFX_GLASS_T.smash + 0.6 ? -1 : 0 });
    if (t < PFX_GLASS_T.heal) return Object.assign(o, { [arm]: 0.8, mood: 'happy', dy: -(pfxTick(t, 6) % 2) });
    return Object.assign(o, { [arm]: 0.2, nod: -1 });
  },
  face(t) {
    if (t < 0.8) return { mouth: 'grin', cheek: 1 };
    if (t < PFX_GLASS_T.smash + 0.25) { const h = [...PFX_GLASS_HITS, PFX_GLASS_T.smash].find(x => t < x + 0.25), u = t - h;
      return u < 0 ? { mouth: 'grin', cheek: 2, cheekCol: 'hot', lid: 0.4, nose: 'scrunch' } : { mouth: 'wide', mouthOpen: 3, lid: u < 0.1 ? 1 : 0 }; }
    if (t < PFX_GLASS_T.smash + 0.9) return { mouth: 'o', mouthOpen: 3, gazeY: 1 };
    if (t < PFX_GLASS_T.heal) return { mouth: 'grin', cheek: 1, gazeY: 1 };
    return t < PFX_GLASS_T.heal + 0.8 ? { mouth: 'frown', gazeY: -1 } : { mouth: 'smile', lid: 0.4 };
  },
  back: pfxBackShadow,
  front(c, t, a) {
    const G = pfxGlassState(); if (!G) return; const pose = (this && this._last) || PFX_DEFS['fx-glass']._last || {};
    const H = pfxGlassHammerAt(a, pose, t), sd = H.side;
    // Hammer (hinter dem Glas, vor dem Monster): Stiel von der Hand, Kopf oben beim Ausholen, groß beim Einschlag (kommt auf uns zu)
    if (t >= 0.8 && t < PFX_GLASS_T.smash + 0.6) {
      const near = H.r < 0.45, big = a.tier !== 's', top = H.hy - (near ? 2 : big ? 8 : 6), hx = H.hx + sd * (near ? 1 : 0);
      pfxLine(c, H.hx, H.hy + 1, hx, top, '#8a5a2a'); pfxLine(c, H.hx + 1, H.hy + 1, hx + 1, top + 1, '#5a3a1a'); // Holzstiel
      if (near) { pfxRect(c, hx - 3, top - 4, 7, 6, '#1a1030'); pfxRect(c, hx - 2, top - 3, 5, 4, '#6a6a84'); pfxRect(c, hx - 2, top - 3, 3, 1, '#d0d0e8'); pfxPx(c, hx, top - 1, '#9a9ab0'); } // Hammerkopf von vorn (kommt auf uns zu)
      else { pfxRect(c, hx - 4, top - 3, 9, 5, '#1a1030'); pfxRect(c, hx - 3, top - 2, 7, 3, '#6a6a84'); pfxRect(c, hx - 3, top - 2, 7, 1, '#d0d0e8'); pfxRect(c, hx + 2, top - 2, 1, 3, '#4a4a60'); } // Hammerkopf seitlich
    }
    // Ereignisse: Einschlag genau am Hammerkopf
    const events = [...PFX_GLASS_HITS, PFX_GLASS_T.smash];
    while (G.next < events.length && t >= events[G.next]) { const ix = clamp(Math.round(H.hx + sd), 3, 76), iy = clamp(Math.round(H.hy - 3), 12, 60);
      if (G.next < 3) pfxGlassHit(G, G.next, ix, iy, events[G.next]); else pfxGlassShatter(G, G.hits.length ? G.hits[G.hits.length - 1].x : ix, G.hits.length ? G.hits[G.hits.length - 1].y : iy, events[G.next]); G.next++; }
    if (!G.shards) { // Risse + Milchglas am Einschlag
      for (const h of G.hits) { const r = 1 + h.k; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r && (x + y + h.k) % 2 === 0) pfxPx(c, h.x + x, h.y + y, '#e8f6ff'); }
      for (const cr of G.cracks) { const grow = clamp((t - cr.born) / 0.18, 0, 1), m = Math.max(1, Math.round((cr.pts.length - 1) * grow));
        for (let i = 0; i < m; i++) { const [x0, y0] = cr.pts[i], [x1, y1] = cr.pts[i + 1] || cr.pts[i];
          if (cr.main) pfxLine(c, Math.round(x0) + 1, Math.round(y0) + 1, Math.round(x1) + 1, Math.round(y1) + 1, '#4a5a78'); // Schatten der Bruchkante
          pfxLine(c, Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), cr.main ? '#ffffff' : '#cfe9ff'); } }
      for (const h of G.hits) if (t - h.t < 0.12) pfxSpr(c, PFX_SPRITES.sparkleL, h.x - 2, h.y - 2);  // Aufblitzen
    } else if (t < PFX_GLASS_T.heal) { // Scherben fallen (dicht am Einschlag zuerst), Glanz auf einzelnen Stücken
      const u = t - G.t0;
      for (const s of G.shards) { const v = Math.max(0, u - s.delay); s.x = Math.round(s.vx * v * 12); s.y = Math.round(s.vy * v * 12 + 0.5 * 55 * v * v);
        if (s.y > 70) continue; const ox = s.x, oy = s.y;
        for (const [x, y] of s.edge) pfxPx(c, x + ox, y + oy, v > 0 ? '#ffffff' : '#e8f6ff');
        for (const [x, y] of s.px) pfxPx(c, x + ox, y + oy, s.glint ? '#ffffff' : '#bfe8ff'); }
      if (u > 1.0) for (let i = 0; i < 9; i++) pfxPx(c, (i * 17 + 5) % 78 + 1, GROUND - (i % 2), i % 3 ? '#cfe9ff' : '#ffffff'); // Glasstaub am Boden
    } else { // neue Scheibe schiebt sich von oben ein: Glanzkante + Glitzer
      const h = clamp((t - PFX_GLASS_T.heal) / 1.2, 0, 1), y = Math.round(h * 66) - 2;
      for (let x = 0; x < 80; x++) { pfxPx(c, x, y, '#ffffff'); if ((x + y) % 2 === 0) pfxPx(c, x, y - 1, '#cfe9ff'); }
      for (let x = 0; x < 80; x += 9) for (let i = 0; i < 6; i++) { const yy = y - 3 - x % 5 - i, xx = x + i; if (yy > 0) pfxPx(c, xx, yy, '#e8f6ff'); } // schräge Spiegelung
      if (pfxTick(t, 8) % 2) pfxSpr(c, PFX_SPRITES.sparkleS, 8 + (pfxTick(t, 3) * 23) % 64, clamp(y - 4, 10, 58));
      if (h < 1) for (let i = 0; i < 9; i++) if ((i * 17 + 5) % 78 + 1 > 0 && y < GROUND - 1) pfxPx(c, (i * 17 + 5) % 78 + 1, GROUND - (i % 2), i % 3 ? '#cfe9ff' : '#ffffff');
    }
  },
  cleanup() { const dv = document.querySelector('#view .device'); if (dv) dv.style.translate = ''; }
};

/* ===================== 🪞 Der Zauberspiegel (fx-spiegel) – nutzt die Frontkamera =====================
   Das Monster holt einen rollbaren Spiegel mit rotem Samtvorhang ins Bild, fragt, ob man das Wertvollste und Schönste der Welt
   sehen will, Trommelwirbel – der Vorhang fällt, im Spiegel sieht man sich selbst (Frontkamera, gespiegelt, verpixelt im LCD-Raster).
   Ohne Kamera/Berechtigung: Spiegel zeigt „ERROR 404“ + Laufschrift „HIER KÖNNTE DEINE WERBUNG STEHEN“.
   Datenschutz: Das Kamerabild wird nur live gezeichnet, nie gespeichert, und die Kamera wird beim Ende/Abbruch sofort ausgeschaltet.
   Startet nie automatisch (Auslöser 'user_request' wird nirgends gefeuert). */
Object.assign(PFX_GLYPH, {
  W: PFX_GLYPH.W || ['#.#', '#.#', '#.#', '###', '#.#'], 'Ö': ['#.#', '.#.', '#.#', '#.#', '.#.'], V: PFX_GLYPH.V || ['#.#', '#.#', '#.#', '#.#', '.#.'],
  X: PFX_GLYPH.X || ['#.#', '#.#', '.#.', '#.#', '#.#'], J: PFX_GLYPH.J || ['..#', '..#', '..#', '#.#', '.#.']
});
const PFX_MIR = { out: 0.9, pull: 3.0, ask: 3.1, drum: 4.3, drop: 5.6, dropLen: 0.6, tada: 6.4, cover: 11.8, coverLen: 0.5, push: 12.3, end: 14.2, x: 56, fw: 15, top: 13 }; // fw = halbe Rahmenbreite
const PFX_MIR_CURT = { base: '#c8202a', dk: '#7a0c16', hi: '#ff5a5a', gold: '#ffd23f', goldDk: '#a8781a' };
function pfxMirState() {
  const st = _pfx; if (!st) return null; if (st.mir) return st.mir;
  const M = st.mir = { cam: null, ok: false, failed: false, off: document.createElement('canvas'), said: {} };
  pfxMirCamera(M); return M;
}
async function pfxMirCamera(M) {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('keine Kamera-API');
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 240 }, height: { ideal: 320 } }, audio: false });
    if (!_pfx || _pfx.mir !== M) { stream.getTracks().forEach(t => t.stop()); return; }            // Effekt schon vorbei
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.srcObject = stream;
    v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; document.body.appendChild(v);
    await v.play(); M.cam = { stream, v }; M.ok = true;
  } catch (e) { M.failed = true; logErr('fx-spiegel:kamera', e); }
}
function pfxMirX(t) { // Spiegel-Mitte (LCD-x) über die Zeit: rollt von rechts herein und am Ende wieder hinaus
  const T = PFX_MIR, e = u => u * u * (3 - 2 * u);
  if (t < T.out) return 80 + T.fw + 2;
  if (t < T.pull) return 80 + T.fw + 2 + (T.x - 80 - T.fw - 2) * e((t - T.out) / (T.pull - T.out));
  if (t < T.push) return T.x;
  return T.x + (80 + T.fw + 4 - T.x) * e(clamp((t - T.push) / (T.end - T.push - 0.2), 0, 1));
}
function pfxMirCurtain(t) { // 1 = Vorhang ganz oben (zu) … 0 = unten (offen)
  const T = PFX_MIR; if (t < T.drop) return 1; if (t < T.drop + T.dropLen) { const u = (t - T.drop) / T.dropLen; return 1 - u * u; }
  if (t < T.cover) return 0; if (t < T.cover + T.coverLen) return (t - T.cover) / T.coverLen; return 1;
}
function pfxMirDraw(c, t, M) {
  const T = PFX_MIR, mx = Math.round(pfxMirX(t)), L = mx - T.fw, R = mx + T.fw, top = T.top, bot = GROUND - 5, gx0 = L + 3, gy0 = top + 4, gw = R - L - 5, gh = bot - top - 7;
  if (L > 80) return;
  const C = PFX_MIR_CURT;
  // Ständer + Rollen
  pfxRect(c, mx - 1, bot, 3, GROUND - 2 - bot, C.goldDk); pfxRect(c, mx - 7, GROUND - 3, 15, 1, C.goldDk);
  [mx - 7, mx + 6].forEach((x, i) => { const sp = pfxTick(t, 10) % 2 && (t < T.pull || t > T.push); pfxRect(c, x - 1, GROUND - 2, 3, 2, '#1a1030'); pfxPx(c, x + (sp ? (i ? -1 : 1) : 0), GROUND - 2, '#8a8aa0'); });
  // Rahmen (Gold, oben gewölbt)
  for (let y = top; y <= bot; y++) { const arch = y < top + 3 ? [2, 1, 0][y - top] : 0; for (let x = L + arch; x <= R - arch; x++) pfxPx(c, x, y, (x + y) % 5 === 0 ? C.gold : C.goldDk); }
  for (let y = top + 1; y < bot; y++) { pfxPx(c, L + 1, y, C.gold); pfxPx(c, R - 1, y, '#7a5a10'); }
  pfxRect(c, mx - 1, top - 2, 3, 2, C.gold); pfxPx(c, mx, top - 3, '#ffffff');                            // Krönchen
  // Glas: Kamera, 404 oder dunkel (solange zu)
  const open = pfxMirCurtain(t) < 1;
  if (open && M.ok && M.cam && M.cam.v.readyState >= 2) pfxMirCam(c, M, gx0, gy0, gw, gh);
  else if (open) pfxMir404(c, t, gx0, gy0, gw, gh);
  else pfxRect(c, gx0, gy0, gw, gh, '#5a6a88');
  for (let i = 0; i < gh; i++) { const x = gx0 + gw - 4 - i; if (x >= gx0 && (i + pfxTick(t, 4)) % 2 === 0) pfxPx(c, x, gy0 + i, '#ffffff'); } // Glanzstreifen
}
function pfxMirCam(c, M, x, y, w, h) { // Live-Bild: zuschneiden, spiegeln, auf Retro-Palette reduzieren
  const v = M.cam.v, o = M.off; if (o.width !== w || o.height !== h) { o.width = w; o.height = h; }
  const g = o.getContext('2d', { willReadFrequently: true }), vw = v.videoWidth || 4, vh = v.videoHeight || 4, k = Math.max(w / vw, h / vh), sw = w / k, sh = h / k;
  g.save(); g.translate(w, 0); g.scale(-1, 1); g.imageSmoothingEnabled = true; g.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h); g.restore();
  const d = g.getImageData(0, 0, w, h), p = d.data, pal = LCD_MODE && LCD_PAL ? LCD_PAL.map(hexRGB) : null;
  for (let i = 0; i < p.length; i += 4) {
    if (pal) { const l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255, q = pal[clamp(Math.round((1 - l) * (pal.length - 1)), 0, pal.length - 1)]; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; }
    else for (let j = 0; j < 3; j++) p[i + j] = Math.round(p[i + j] / 51) * 51;                          // 6 Stufen je Farbe = Pixel-Look
  }
  g.putImageData(d, 0, 0); c.drawImage(o, x, y);
}
function pfxMir404(c, t, x, y, w, h) { // keine Kamera: Rauschen, ERROR 404, Laufschrift
  const rnd = pfxRng(pfxTick(t, 8));
  pfxRect(c, x, y, w, h, '#1a1030');
  for (let i = 0; i < w * h / 6; i++) pfxPx(c, x + Math.floor(rnd() * w), y + Math.floor(rnd() * h), rnd() < 0.5 ? '#3a2e55' : '#5a4a80');
  const cx = x + Math.floor(w / 2), blink = pfxTick(t, 3) % 3 !== 0;
  if (blink) pfxText(c, 'ERROR', cx - 9, y + 3, 'r', '#1a1030');
  pfxText(c, '404', cx - 5, y + 10, 'w', '#1a1030');
  const msg = 'HIER KÖNNTE DEINE WERBUNG STEHEN   ', full = msg.length * 4, off = Math.floor((t * 14) % full);
  // Laufschrift: Zeichen außerhalb des Glases nicht zeichnen
  const ty = y + h - 8; [...msg].forEach((ch, i) => { const px = x + w - off + i * 4; for (const sx of [px, px + full]) if (sx >= x && sx <= x + w - 3) pfxText(c, ch, sx, ty, 'y', null); });
  pfxRect(c, x, ty - 2, w, 1, '#ff5ca8'); pfxRect(c, x, ty + 6, w, 1, '#ff5ca8');
}
function pfxMirCurtainDraw(c, t) {
  const T = PFX_MIR, k = pfxMirCurtain(t), mx = Math.round(pfxMirX(t)), L = mx - T.fw - 1, R = mx + T.fw + 1, C = PFX_MIR_CURT, floor = GROUND - 3;
  if (L > 80) return;
  const yTop = Math.round(T.top - 2 + (floor - 6 - (T.top - 2)) * (1 - k)), pile = Math.round(4 * (1 - k)); // fällt herunter, unten bildet sich ein Haufen
  for (let y = yTop; y <= floor; y++) {
    const inPile = y > floor - 3 - pile, bulge = inPile ? Math.round(2 * (1 - k)) : 0;
    for (let x = L - bulge; x <= R + bulge; x++) { const f = ((x - L) + (inPile ? y : 0)) % (inPile ? 3 : 4); pfxPx(c, x, y, f === 0 ? C.dk : f === 1 ? C.hi : C.base); }
  }
  if (k > 0.98) { for (let x = L; x <= R; x += 2) pfxPx(c, x, yTop, C.gold); pfxRect(c, mx - 1, yTop + 1, 3, 3, C.gold); pfxPx(c, mx, yTop + 4, C.goldDk); } // Goldborte + Quaste
}
PFX_DEFS['fx-mirror'] = {
  dur: PFX_MIR.end, reach: true, endAnim: 'happy',
  line: 'So, genug bewundert! 💖',
  pose(t, k) {
    const M = pfxMirState(), T = PFX_MIR, g = k.g, half = Math.max(g.brx, g.rx), mxs = pfxMirX(t), beside = mxs - T.fw - half - 2, X = v => v - k.pet.x;
    if (!M) return {};
    if (t < T.out) { const u = t / T.out; return { dx: X(k.pet.x + (79 - half - 1 - k.pet.x) * u), turn: 1, step: pfxTick(t, 8) % 2 === 0, legL: pfxTick(t, 8) % 2, legR: 1 - pfxTick(t, 8) % 2 }; }
    if (t < T.pull) return { dx: X(beside), turn: -1, armR: 0.5, step: pfxTick(t, 6) % 2 === 0, legL: pfxTick(t, 6) % 2, legR: 1 - pfxTick(t, 6) % 2 }; // zieht den Spiegel rückwärts herein
    if (t < T.drop) return { dx: X(beside), turn: t < T.drum ? 0 : 1, armR: t < T.drum ? 0.8 : 0.6, armL: t < T.drum ? 0 : 0.6, dy: t > T.drum ? -(pfxTick(t, 14) % 2) : 0 };
    if (t < T.cover) { const clap = pfxTick(t, 5) % 2, hop = t > T.tada && t < T.tada + 1.5 ? -Math.round(pfxArc(t, T.tada, 0.5, 3) + pfxArc(t, T.tada + 0.6, 0.5, 3)) : 0;
      return { dx: X(beside), dy: hop, turn: t < T.tada ? 1 : 0, mood: 'happy', armL: clap ? 1 : 0.4, armR: clap ? 0.4 : 1 }; }
    return { dx: X(Math.max(beside, k.pet.x - 40)), turn: 1, armR: 0.6, step: pfxTick(t, 6) % 2 === 0, legL: pfxTick(t, 6) % 2, legR: 1 - pfxTick(t, 6) % 2 };
  },
  face(t) {
    const T = PFX_MIR, M = _pfx && _pfx.mir;
    if (t < T.ask) return { mouth: 'grin', gazeX: 1 };
    if (t < T.drum) return { mouth: 'smile', wink: t > 3.8 ? 1 : 0, cheek: 1 };
    if (t < T.drop) return { mouth: 'grin', lid: 0.4, gazeX: 1, cheek: 1 };
    if (M && !M.ok && t < T.cover) return t < T.tada ? { mouth: 'o', mouthOpen: 3, gazeX: 1 } : { mouth: 'frown', gazeX: 1, lid: 0.4, nose: 'scrunch' };
    if (t < T.cover) return { mouth: 'wide', mouthOpen: 2, cheek: 2, gazeX: t < T.tada ? 1 : 0 };
    return { mouth: 'smile', cheek: 1 };
  },
  back(c, t, a) { const M = pfxMirState(); if (!M) return; pfxBackShadow(c, t, a); pfxMirDraw(c, t, M); },
  front(c, t, a) {
    const M = pfxMirState(), T = PFX_MIR; if (!M) return;
    pfxMirCurtainDraw(c, t);
    if (t >= T.ask && !M.said.ask) { M.said.ask = 1; petSay(['Willst du das Wertvollste und Schönste der Welt sehen? ✨', null], true); }
    if (t >= T.tada && !M.said.tada) { M.said.tada = 1; petSay([M.ok ? 'Tadaaa! DU! 💖 Das Schönste der Welt!' : 'Hä?! … da läuft ja nur Werbung. 🙄', null], true); }
    if (t > T.drop + T.dropLen && t < T.cover && M.ok) { const mx = Math.round(pfxMirX(t)), k = pfxTick(t, 6); // Herzen + Glitzer um den Spiegel
      for (let i = 0; i < 4; i++) { const u = ((t - T.drop) * 0.5 + i / 4) % 1, hx = i % 2 ? mx + T.fw + 2 : mx - T.fw - 7; if (hx > -5 && hx < 78) pfxSpr(c, PFX_SPRITES.heartS, hx + (pfxTick(t, 4) % 2), Math.round(T.top + 34 - u * 26)); } // Herzen steigen NEBEN dem Rahmen auf
      if (k % 2) pfxSpr(c, PFX_SPRITES.sparkleS, mx + (k % 4 ? 15 : -18), T.top + 2 + (k % 3) * 9); }
  },
  cleanup(st) {
    const M = st.mir; if (!M) return;
    if (M.cam) { M.cam.stream.getTracks().forEach(tr => tr.stop()); M.cam.v.srcObject = null; M.cam.v.remove(); M.cam = null; } // Kamera sofort aus
  }
};

/* ===================== 🌊 Bildschirm-Flut (fx-flut) =====================
   Regen setzt ein, das Display läuft voll Wasser (vor dem Monster, gedithert = durchsichtig), das Monster sitzt „unda the woter“,
   paddelt, und spricht nacheinander – jede Zeile mit einem Schwall Luftblasen aus dem Mund. Ständig steigen Blasen auf, ein Fisch
   schwimmt vorbei. Neigen kippt die Wasseroberfläche (Monster bleibt stehen). Am Ende Strudel, Wasser läuft ab, Monster schüttelt sich. */
const PFX_FLOOD = { rain: 0.2, rise: [1.2, 5.6], low: 15.0, drain: [15.0, 16.6], end: 17.6, level: 17 };
const PFX_FLOOD_SAY = [[6.2, 'Hello..'], [7.7, 'I am unda the woter.'], [9.6, 'Plz help me.'], [11.4, 'There is too much raining!'], [13.4, 'Weeeeh!']];
function pfxFloodLevel(t) { // Wasserhöhe (LCD-y der Oberfläche); 64 = kein Wasser
  const F = PFX_FLOOD, e = u => u * u * (3 - 2 * u);
  if (t < F.rise[0]) return 64; if (t < F.rise[1]) return 64 - (64 - F.level) * e((t - F.rise[0]) / (F.rise[1] - F.rise[0]));
  if (t < F.drain[0]) return F.level; if (t < F.drain[1]) return F.level + (64 - F.level) * e((t - F.drain[0]) / (F.drain[1] - F.drain[0])); return 64;
}
function pfxFloodTalk(t) { const s = PFX_FLOOD_SAY.find(([a], i) => t >= a && t < (PFX_FLOOD_SAY[i + 1] ? PFX_FLOOD_SAY[i + 1][0] : a + 1.6)); return s ? t - s[0] : -1; } // Sekunden seit Zeilenbeginn
function pfxFloodState() {
  const st = _pfx; if (!st) return null;
  if (!st.flood) st.flood = { bub: [], said: 0, rnd: pfxRng(77), lastT: 0, drops: [] };
  return st.flood;
}
PFX_DEFS['fx-flood'] = {
  dur: PFX_FLOOD.end, line: 'Puh … gerettet! Danke! 😮‍💨', endAnim: 'happy',
  pose(t, k) {
    const F = PFX_FLOOD, lv = pfxFloodLevel(t), under = lv < GROUND - k.g.bottom + k.g.top + 6, talk = pfxFloodTalk(t);
    if (t < F.rise[0]) return { gazeY: -1, turn: pfxTick(t, 2) % 2 ? 1 : -1, armL: 0.3 };
    if (t > F.drain[1]) { const u = t - F.drain[1]; return { squash: pfxTick(u, 10) % 2, turn: pfxTick(u, 14) % 2 ? 1 : -1, dx: pfxTick(u, 14) % 2 ? 1 : -1 }; } // trockenschütteln
    const paddle = pfxTick(t, 4) % 2, bob = under ? -Math.round(1 + Math.sin(t * 2.2)) : 0;
    return { dy: bob, armL: under ? (paddle ? 1 : 0.3) : 0.6, armR: under ? (paddle ? 0.3 : 1) : 0.6, legL: under ? 1 + paddle : 0, legR: under ? 2 - paddle : 0,
      mood: t > 13.4 && t < F.drain[0] ? 'cry' : null, nod: talk >= 0 && talk < 0.3 ? -1 : 0 };
  },
  face(t) {
    const F = PFX_FLOOD, talk = pfxFloodTalk(t);
    if (t < F.rise[0]) return { gazeY: -1, mouth: 'o', mouthOpen: 1 };
    if (t > F.drain[0]) return t > F.drain[1] ? { lid: 1, mouth: 'grin' } : { gazeY: 1, mouth: 'o', mouthOpen: 2 };
    if (t > 13.4) return { mouth: 'wide', mouthOpen: 3, cheek: 1 };                       // Weeeeh!
    if (talk >= 0) return { mouth: pfxTick(talk, 8) % 2 ? 'o' : 'wide', mouthOpen: 2, cheek: 1, gazeX: 0 }; // spricht (Mund bewegt sich)
    return t < F.rise[1] ? { gazeY: 1, mouth: 'frown', nose: 'scrunch' } : { mouth: 'o', mouthOpen: 1, cheek: 1, gazeX: pfxTick(t, 1) % 2 ? 1 : -1 }; // Backen voll Luft, schaut sich um
  },
  back: pfxBackShadow,
  front(c, t, a) {
    const F = PFX_FLOOD, B = pfxFloodState(); if (!B) return; const rnd = B.rnd, lv = pfxFloodLevel(t), dt = Math.max(0, t - B.lastT); B.lastT = t;
    const tilt = (typeof _tilt !== 'undefined' && now() - _tilt.t < 1500) ? clamp(_tilt.g / 45, -1, 1) : 0, slope = -tilt * 0.22; // Handy neigen = Wasser schwappt
    // Sprechen: Zeilen nacheinander, jede passend lang
    while (B.said < PFX_FLOOD_SAY.length && t >= PFX_FLOOD_SAY[B.said][0]) { const [t0, txt] = PFX_FLOOD_SAY[B.said], nx = PFX_FLOOD_SAY[B.said + 1];
      petSay([txt, null], true); if (typeof _say !== 'undefined') { _say.text = petVoice(txt); _say.until = now() + Math.round(((nx ? nx[0] : t0 + 1.6) - t0) * 1000) - 150; showBubble(); } // genau dieser Satz – v3.161: in der Stimme der Stufe (Babysprache/Kindersatz über petVoice)
      for (let i = 0; i < 9; i++) B.bub.push({ x: a.ox + (rnd() - 0.5) * 3, y: a.mouth - 1, r: rnd() < 0.3 ? 2 : 1, vy: 0.5 + rnd() * 0.5, ph: rnd() * 6, d: i * 0.05 }); // Schwall
      sfx('blub'); B.said++; }
    // Regen
    if (t > F.rain && t < F.low - 1.5) for (let i = 0; i < 26; i++) { const x = (i * 37 + Math.floor(t * 9) * 11) % 80, y = Math.floor((t * 60 + i * 23) % 70) - 4; if (y > 9 && y < lv) { pfxPx(c, x, y, '#cfe9ff'); pfxPx(c, x, y - 1, '#7ad3ff'); } else if (y >= lv && y < lv + 2) pfxPx(c, x - 1, Math.round(lv) - 1, '#ffffff'); }
    if (lv >= 64) return;
    // Wasser: gedithert (Monster bleibt sichtbar), Lichtstreifen, Oberfläche mit Wellen und Schaum
    for (let x = 0; x < 80; x++) {
      const sy = Math.round(lv + Math.sin(t * 3 + x * 0.35) * 1.2 + slope * (x - 40)); if (sy > 63) continue;
      for (let y = Math.max(9, sy); y < 64; y++) { const deep = y - sy, ray = (x + Math.floor(y / 2) + pfxTick(t, 3)) % 13 === 0;
        const k = (x + 2 * y + pfxTick(t, 2)) % 4; // klares Wasser: oben nur ein Viertel getönt, tiefer etwas mehr – das Monster bleibt gut sichtbar
        if (k === 0) pfxPx(c, x, y, ray ? '#9fdcff' : deep > 18 ? '#2f76c8' : '#4f9be6'); else if (deep > 26 && k === 2 && (x + y) % 2 === 0) pfxPx(c, x, y, '#3a80d0'); }
      if (sy >= 9) { pfxPx(c, x, sy, (x + pfxTick(t, 6)) % 7 === 0 ? '#ffffff' : '#cfe9ff'); if ((x + pfxTick(t, 5)) % 9 === 0) pfxPx(c, x, sy - 1, '#ffffff'); }
    }
    // Luftblasen: ständig vom Boden, mehr wenn das Monster spricht oder Luft holt
    const talking = pfxFloodTalk(t) >= 0, rate = talking ? 0.55 : 0.22;
    if (t < F.drain[0] && rnd() < rate) B.bub.push({ x: talking ? a.ox + (rnd() - 0.5) * 2 : rnd() * 80, y: talking ? a.mouth - 1 : 63, r: rnd() < 0.2 ? 2 : rnd() < 0.6 ? 1 : 0, vy: 0.35 + rnd() * 0.5, ph: rnd() * 6, d: 0 });
    if (t < F.drain[0] && pfxTick(t, 1) % 3 === 0 && rnd() < 0.08) B.bub.push({ x: a.ox + 2, y: a.mouth - 1, r: 1, vy: 0.5, ph: 0, d: 0 }); // ab und zu eine einzelne Atemblase
    B.bub = B.bub.filter(b => { if (b.d > 0) { b.d -= dt; return true; } b.y -= b.vy * dt * 20; const x = Math.round(b.x + Math.sin(b.ph + b.y * 0.4)), y = Math.round(b.y);
      const sy = lv + slope * (x - 40); if (y <= sy + 1) { pfxPx(c, x, Math.round(sy) - 1, '#ffffff'); return false; } // platzt an der Oberfläche
      if (b.r === 0) pfxPx(c, x, y, '#ffffff'); else if (b.r === 1) { pfxPx(c, x - 1, y, '#cfe9ff'); pfxPx(c, x + 1, y, '#cfe9ff'); pfxPx(c, x, y - 1, '#cfe9ff'); pfxPx(c, x, y + 1, '#cfe9ff'); pfxPx(c, x - 1, y - 1, '#ffffff'); }
      else { for (const [i, j] of [[-1, -2], [0, -2], [1, -2], [-2, -1], [2, -1], [-2, 0], [2, 0], [-2, 1], [2, 1], [-1, 2], [0, 2], [1, 2]]) pfxPx(c, x + i, y + j, '#cfe9ff'); pfxPx(c, x - 1, y - 1, '#ffffff'); }
      return true; });
    // Fisch schwimmt einmal durch
    if (t > 7 && t < 13) { const fx = Math.round(84 - (t - 7) * 16), fy = Math.round(lv + 8 + Math.sin(t * 4) * 2); if (fy < 60) { pfxRect(c, fx, fy, 4, 3, '#ff9a3c'); pfxPx(c, fx + 4, fy, '#ff9a3c'); pfxPx(c, fx + 4, fy + 2, '#ff9a3c'); pfxPx(c, fx + 5, fy + 1, '#ff9a3c'); pfxPx(c, fx + 1, fy + 1, '#1a1030'); if (pfxTick(t, 3) % 2) pfxPx(c, fx - 2, fy - 1, '#cfe9ff'); } }
    // Strudel beim Ablaufen
    if (t > F.drain[0] && t < F.drain[1]) for (let i = 0; i < 14; i++) { const ang = t * 9 + i * 0.9, r = 2 + i * 0.6; pfxPx(c, Math.round(40 + Math.cos(ang) * r * 1.6), Math.round(61 - Math.abs(Math.sin(ang)) * r * 0.5), '#ffffff'); }
  }
};

/* ===================== 🐈 Katzen-Zoomies (fx-zoomies) =====================
   Eine eigene kleine Pixel-Katze (orange getigert, Galopp in 2 Bildern) dreht völlig durch: rast durchs Zimmer, rutscht mit Staub
   an der Wand, springt dem Pixelmon auf den Kopf (Trampolin!), hüpft im Zickzack, lauert mit wackelndem Po, stürzt sich, setzt sich,
   putzt die Pfote, sagt MIAU – und ist weg. Das Pixelmon bleibt stehen, schaut der Katze hinterher, wird plattgedrückt, ist am Ende
   schwindelig und lacht. Die Katze wird im Vordergrund gezeichnet; nichts wird gespeichert. */
const PFX_CAT = { o: '#ff9a3c', d: '#c8641a', n: '#8a4a1a', y: '#fff0d8', k: '#1a1030', p: '#ff8fa3' };
function pfxCatDraw(c, x, y, f, pose, tick) { // x,y = Pfoten-Mitte am Boden, f = Blickrichtung (1 rechts / −1 links). ~17×10 rennend, 11×15 sitzend
  const C = PFX_CAT, P = (dx, dy, col) => pfxPx(c, Math.round(x + dx * f), Math.round(y + dy), col);
  const box = (x0, y0, x1, y1, fill, round) => { for (let j = y0; j <= y1; j++) for (let i = Math.min(x0, x1); i <= Math.max(x0, x1); i++) { const corner = round && (i === x0 || i === x1) && (j === y0 || j === y1); if (corner) continue; const edge = i === x0 || i === x1 || j === y0 || j === y1 || (round && ((i === x0 + 1 || i === x1 - 1) && (j === y0 || j === y1))); P(i, j, edge ? C.k : fill); } };
  const head = (hx, hy, blink, mouth) => { // hx = linke Kopfkante, hy = Oberkante Kopf (ohne Ohren)
    box(hx, hy, hx + 6, hy + 5, C.o, true);
    P(hx + 1, hy - 1, C.k); P(hx + 2, hy - 2, C.k); P(hx + 3, hy - 1, C.k); P(hx + 2, hy - 1, C.p);          // Ohr hinten
    P(hx + 4, hy - 1, C.k); P(hx + 5, hy - 2, C.k); P(hx + 6, hy - 1, C.k); P(hx + 5, hy - 1, C.p);          // Ohr vorn
    P(hx + 2, hy + 1, C.n); P(hx + 3, hy + 1, C.n);                                                             // Stirnstreifen
    if (blink) { P(hx + 2, hy + 3, C.k); P(hx + 5, hy + 3, C.k); } else { P(hx + 2, hy + 2, C.k); P(hx + 2, hy + 3, C.k); P(hx + 5, hy + 2, C.k); P(hx + 5, hy + 3, C.k); P(hx + 5, hy + 2, '#3a8a3a'); }
    P(hx + 3, hy + 4, C.y); P(hx + 4, hy + 4, C.y); P(hx + 4, hy + 3, C.p);                                     // Schnauze, Nase
    if (mouth === 'open') { P(hx + 3, hy + 5, C.k); P(hx + 4, hy + 5, C.p); }
    if (mouth === 'tongue') P(hx + 4, hy + 5, C.p);
    P(hx + 7, hy + 3, C.w); P(hx + 7, hy + 4, C.w);                                                             // Schnurrhaare
  };
  if (pose === 'sit' || pose === 'lick' || pose === 'meow') { // sitzt frontal-seitlich, Schwanz um die Pfoten
    box(-3, -8, 3, 0, C.o, true); for (let j = -6; j <= -1; j++) P(0, j, C.y); P(-1, -2, C.y); P(1, -2, C.y);
    P(-2, -6, C.n); P(2, -5, C.n); P(-2, -3, C.n);
    P(-1, 0, C.k); P(1, 0, C.k); P(-2, -1, C.d); P(2, -1, C.d);                                                  // Pfoten
    head(-3, -14, pose === 'lick' && tick % 2 === 0, pose === 'meow' ? 'open' : pose === 'lick' ? 'tongue' : null);
    if (pose === 'lick') { P(3, -10 + (tick % 2), C.o); P(4, -10 + (tick % 2), C.k); P(3, -11 + (tick % 2), C.k); } // Pfote zum Mund
    [[4, -1], [5, -1], [6, -2], [7, -3], [7, -4], [6, -5]].forEach(([i, j], n) => { P(i, j, n > 3 ? C.n : C.o); P(i, j + 1, C.k); }); // Schwanz
    return;
  }
  const low = pose === 'crouch' || pose === 'skid' ? 1 : 0, stretch = (pose === 'run' || pose === 'jump') && tick % 2 === 0 ? 1 : 0;
  const bx0 = -7 - stretch, bx1 = 3 + stretch, by0 = -7 + low, by1 = -3 + low;                                   // Körper
  box(bx0, by0, bx1, by1, C.o, true); for (let i = bx0 + 2; i <= bx1 - 1; i++) P(i, by1 - 1, C.y);
  for (let i = bx0 + 2; i <= bx1 - 2; i += 2) { P(i, by0 + 1, C.n); P(i, by0 + 2, C.n); }                      // Tigerstreifen
  head(bx1 - 1, by0 - 4 + (pose === 'crouch' ? 2 : 0), false, pose === 'skid' ? 'open' : null);
  const wag = pose === 'crouch' ? (tick % 2 ? 1 : -1) : 0, up = pose === 'skid' ? 0 : 1;                       // Schwanz
  [[bx0 - 1, by0 + 1], [bx0 - 2, by0], [bx0 - 3, by0 - up], [bx0 - 3 + wag, by0 - 1 - up], [bx0 - 3 + wag, by0 - 2 - up]].forEach(([i, j], n) => { P(i, j, n > 2 ? C.n : C.o); P(i - 1, j, C.k); });
  const g = pose === 'run' || pose === 'jump' ? tick % 2 : 2, ly = by1 + 1;                                     // Beine (2 px), Galopp in 2 Bildern
  const legs = g === 0 ? [[bx0 - 1, 0], [bx0 + 1, 0], [bx1, 0], [bx1 + 2, 0]] : g === 1 ? [[bx0 + 3, 0], [bx0 + 4, 0], [bx1 - 3, 0], [bx1 - 2, 0]] : [[bx0 + 1, 0], [bx0 + 3, 0], [bx1 - 2, 0], [bx1, 0]];
  for (const [i] of legs) { P(i, ly, C.o); P(i, ly + 1, pose === 'jump' ? C.o : C.d); P(i + 1, ly, C.k); if (pose !== 'jump') P(i, ly + 2 - low, C.k); }
}
function pfxCatPlan(a) { // Wegpunkte je nach Position des Pixelmons
  const ox = a.ox, far = ox < 40 ? 64 : 16, near = ox < 40 ? ox + 22 : ox - 22, head = a.top - 1, F = GROUND;
  return [
    { t: 0.0, d: 0.9, k: 'run', x0: -10, x1: 72 },
    { t: 0.9, d: 0.35, k: 'skid', x0: 72, x1: 75 },
    { t: 1.25, d: 0.75, k: 'run', x0: 75, x1: 12 },
    { t: 2.0, d: 0.3, k: 'skid', x0: 12, x1: 9 },
    { t: 2.3, d: 0.45, k: 'run', x0: 9, x1: clamp(ox - 20, 6, 74) },
    { t: 2.75, d: 0.45, k: 'jump', x0: clamp(ox - 20, 6, 74), x1: ox, y1: head, h: 7 },        // auf den Kopf …
    { t: 3.2, d: 0.55, k: 'jump', x0: ox, y0: head, x1: clamp(ox + 26, 6, 74), h: 9, boing: 1 }, // … und abspringen
    { t: 3.75, d: 0.45, k: 'jump', x0: clamp(ox + 26, 6, 74), x1: 30, h: 6 },
    { t: 4.2, d: 0.45, k: 'jump', x0: 30, x1: 58, h: 7 },
    { t: 4.65, d: 0.5, k: 'jump', x0: 58, x1: far, h: 5 },
    { t: 5.15, d: 0.85, k: 'crouch', x0: far, x1: far },
    { t: 6.0, d: 0.4, k: 'jump', x0: far, x1: (far + near) / 2, h: 4 },
    { t: 6.4, d: 0.55, k: 'sit', x0: (far + near) / 2, x1: (far + near) / 2 },
    { t: 6.95, d: 0.6, k: 'lick', x0: (far + near) / 2, x1: (far + near) / 2 },
    { t: 7.55, d: 0.45, k: 'meow', x0: (far + near) / 2, x1: (far + near) / 2 },
    { t: 8.0, d: 0.8, k: 'run', x0: (far + near) / 2, x1: ox < 40 ? 92 : -14 }
  ].map(s => Object.assign({ y0: F, y1: F }, s));
}
function pfxCatAt(t, P) {
  const s = P.find(z => t < z.t + z.d) || P[P.length - 1], u = clamp((t - s.t) / s.d, 0, 1);
  const x = s.x0 + (s.x1 - s.x0) * (s.k === 'skid' ? 1 - (1 - u) * (1 - u) : u), y = s.y0 + (s.y1 - s.y0) * u - (s.k === 'jump' ? 4 * s.h * u * (1 - u) : 0);
  return { x, y, s, u, f: s.x1 > s.x0 ? 1 : s.x1 < s.x0 ? -1 : (s.x0 < 40 ? 1 : -1) };
}
PFX_DEFS['fx-zoomies'] = {
  dur: 9.6, line: 'Was … war … DAS?! 😵‍💫', endAnim: 'laugh',
  pose(t, k) {
    const st = _pfx, Z = st && st.cat; if (!Z) return {};
    const cx = Z.x != null ? Z.x : 40, dx = cx - k.pet.x, look = Math.abs(dx) > 18 ? Math.sign(dx) : 0;
    if (t > 8.8) return { turn: pfxTick(t, 6) % 2 ? 1 : -1, squash: pfxTick(t, 3) % 2 };       // schwindelig
    if (t >= 3.15 && t < 3.45) return { squash: 1, dy: 1, armL: 1, armR: 1, mood: 'surprised' }; // Katze springt vom Kopf ab
    if (t >= 2.75 && t < 3.15) return { turn: look, nod: -1 };
    return { turn: look, armL: t > 6.4 && t < 8 ? 0.4 : 0, armR: t > 6.4 && t < 8 ? 0.4 : 0 };
  },
  face(t) {
    const Z = _pfx && _pfx.cat; const cx = Z && Z.x != null ? Z.x : 40, cy = Z && Z.y != null ? Z.y : GROUND, p = S.pet;
    const gx = p ? Math.sign(Math.round((cx - p.x) / 6)) : 0, gy = cy < 30 ? -1 : 0;
    if (t > 8.8) return { lid: 0.5, mouth: 'wide', mouthOpen: 2, gazeX: pfxTick(t, 5) % 2 ? 1 : -1 };
    if (t >= 3.15 && t < 3.6) return { mouth: 'o', mouthOpen: 3, lid: t < 3.3 ? 1 : 0 };
    if (t > 6.4 && t < 8) return { gazeX: gx, mouth: 'smile', cheek: 2 };                           // wie süß!
    return { gazeX: gx, gazeY: gy, mouth: t < 1.2 ? 'o' : 'grin', mouthOpen: 2 };
  },
  back: pfxBackShadow,
  front(c, t, a) {
    const st = _pfx; if (!st) return; const Z = st.cat || (st.cat = { plan: pfxCatPlan(a), said: 0, dust: [], last: '' });
    const C = pfxCatAt(t, Z.plan), tick = pfxTick(t, C.s.k === 'run' ? 14 : 8); Z.x = C.x; Z.y = C.y;
    const kind = C.s.k === 'jump' && C.u > 0.92 ? 'run' : C.s.k;
    if (Z.last !== C.s.t + kind) { Z.last = C.s.t + kind;                                         // Geräusche je Abschnitt
      if (C.s.k === 'skid') sfx('swoosh'); else if (C.s.k === 'jump') sfx(C.s.boing ? 'boing' : 'pong'); else if (C.s.k === 'meow') sfx('meow'); }
    if (C.s.k === 'run' && tick % 3 === 0) Z.dust.push({ x: C.x - C.f * 6, y: GROUND - 1, a: 0 });
    if (C.s.k === 'skid') for (let i = 0; i < 2; i++) Z.dust.push({ x: C.x + C.f * (2 + i), y: GROUND - 1 - i, a: 0 });
    Z.dust = Z.dust.filter(d => { d.a += 1; if (d.a > 6) return false; pfxPx(c, Math.round(d.x), Math.round(d.y - d.a / 3), d.a < 3 ? '#e8dcc8' : '#c9b8a0'); return true; });
    if (C.s.k === 'run' && C.u > 0 && C.u < 1) for (let i = 1; i <= 3; i++) pfxPx(c, Math.round(C.x - C.f * (8 + i * 3)), Math.round(C.y - 4 - (i % 2)), '#ffffff'); // Speedlines
    pfxCatDraw(c, C.x, C.y, C.f, kind === 'jump' && C.u < 0.1 ? 'crouch' : kind, tick);
    if (C.s.k === 'meow') { const sp = { x: clamp(Math.round(C.x) - 8, 1, 62), y: clamp(Math.round(C.y) - 19, 10, 50) }; pfxText(c, 'MIAU', sp.x, sp.y, 'o'); }
    if (t >= 3.15 && t < 3.4) PFX_SIDES.forEach(s => pfxPx(c, a.ox + s * (a.g.rx + 1), a.top + 2, '#ffffff'));  // „Platt“-Striche am Kopf
    if (t > 8.8) for (let i = 0; i < 3; i++) { const ang = t * 7 + i * 2.1; pfxSpr(c, PFX_SPRITES.sparkleS, Math.round(a.ox + Math.cos(ang) * (a.g.rx + 3)) - 2, Math.round(a.top - 3 + Math.sin(ang) * 2)); } // Sternchen
  }
};

/* ===================== 🌸 Pixelblüte (garden) – v3.146 neu gebaut =====================
   Ein Samen fällt, im Display wächst eine RIESIGE Regenbogen-Blume (ca. 22 px Blütenkopf, zwei Blütenkränze) neben dem Monster.
   Dazu: lachende Sonne, grüne Wiese, bunte Gänseblümchen, Schmetterlinge, fallende Blütenblätter, Funkeln, Herzchen.
   Die Blume steht immer auf der freien Seite (gegenüber vom Monster); Sonne auf der anderen. Alles ohne Alpha, nichts über der Zeichenfläche (y < PFX_TOP = 9). */
const PFX_GARDEN_DUR = 10.5;
const PFX_GARDEN_MEADOW = [[7, 10, 'r', 3], [19, 13, 'Y', 2], [30, 9, 'p', 3], [41, 12, 'c', 2], [52, 9, 'o', 3], [62, 13, 'u', 2], [73, 10, 'P', 3]]; // x, Stielhöhe, Farbe, Größe
const PFX_GARDEN_SAY = [[4.6, 'Oooh … sie blüht!']];
function pfxGardenState() {
  const st = _pfx; if (!st) return null;
  if (!st.garden) st.garden = { said: 0, rnd: pfxRng(211) };
  return st.garden;
}
function pfxGardenLay(a) { // Blume auf der freien Seite, Boden = Füße des Monsters
  const dir = a.ox < 40 ? 1 : -1, fx = clamp(Math.round(a.ox + dir * (a.g.brx + 19)), 15, 65), by = Math.min(a.feet, 60);
  return { dir, fx, by, H: Math.max(20, Math.min(30, by - 31)) };
}
function pfxGardenDisc(c, cx, cy, r, col) { for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r + 0.5 - dy * dy)); pfxRect(c, cx - w, cy + dy, w * 2 + 1, 1, col); } }
function pfxGardenPop(p) { const q = Math.min(1, Math.max(0, p)) - 1; return q >= 0 ? 1 : 1 + 2.70158 * q * q * q + 1.70158 * q * q; } // „Aufpoppen“ mit leichtem Überschwingen
function pfxGardenSway(t, fr) { return Math.round(Math.sin(t * 1.6 + fr * 1.5) * 1.6 * fr); }
PFX_DEFS['garden'] = {
  dur: PFX_GARDEN_DUR,
  line: 'Wow … ein ganzer Blumengarten! 🌸',
  endAnim: 'happy',
  pose(t, k) {
    const dir = k.pet.x < 40 ? 1 : -1;
    if (t < 1.0) return { armL: 0.2, armR: 0.2 };                                                 // schaut dem Samen nach
    if (t < 4.4) return { turn: dir, armL: 0.3, armR: 0.3 };                                      // sieht zu, wie es wächst
    if (t < 5.6) return { turn: dir, dy: -Math.round(pfxArc(t, 4.5, 0.55, 4)), armL: 1, armR: 1 }; // Jubelsprung beim Aufblühen
    return { turn: dir, armL: 0.5, armR: 0.5, dy: -Math.round(pfxArc(t, 7.2, 0.4, 2)) };
  },
  face(t, out) {
    const dir = out.turn || 0;
    if (t < 1.0) return { gazeY: -1, mouth: 'o', mouthOpen: 1 };
    if (t < 4.4) return { gazeX: dir, mouth: 'smile' };
    if (t < 5.4) return { mouth: 'wide', mouthOpen: 2, cheek: 2 };
    return { gazeX: dir, mouth: 'smile', cheek: 2 };
  },
  back(c, t, a) {
    const L = pfxGardenLay(a), by = L.by, tk = pfxTick(t, 3);
    // Sonne mit Gesicht (auf der Seite ohne Blume)
    if (t > 0.3) {
      const sx = L.dir > 0 ? 12 : 68, sy = 19;
      if (t > 0.8) for (let k = 0; k < 8; k++) { const ang = k * Math.PI / 4 + (tk % 2 ? Math.PI / 8 : 0); pfxPx(c, Math.round(sx + Math.cos(ang) * 7), Math.round(sy + Math.sin(ang) * 7), k % 2 ? 'o' : 'Y'); }
      pfxGardenDisc(c, sx, sy, 4, 'o'); pfxGardenDisc(c, sx, sy, 3, 'Y'); pfxPx(c, sx - 2, sy - 2, 'w');
      pfxPx(c, sx - 1, sy - 1, 'k'); pfxPx(c, sx + 1, sy - 1, 'k'); pfxPx(c, sx - 1, sy + 1, 'r'); pfxPx(c, sx, sy + 2, 'r'); pfxPx(c, sx + 1, sy + 1, 'r');
    }
    // Wiese wächst von unten herein
    if (t > 0.2) {
      const p = Math.min(1, (t - 0.2) / 1.0);
      for (let x = 0; x < 80; x++) { const h = Math.round((1 + ((x * 7) % 3 === 0 ? 1 : 0) + ((x * 13) % 5 === 0 ? 1 : 0)) * p); pfxRect(c, x, by - h, 1, h + 2, x % 2 ? 'g' : 'G'); }
    }
    // bunte Gänseblümchen auf der Wiese (poppen nacheinander auf)
    PFX_GARDEN_MEADOW.forEach(([x, hh, col, s], i) => {
      const t0 = 5.0 + 0.3 * i, p = Math.min(1, Math.max(0, (t - t0) / 0.6)); if (p <= 0 || Math.abs(x - L.fx) < 10) return;
      const h = Math.max(2, Math.round(hh * pfxGardenPop(p))), cy = by - h;
      pfxRect(c, x, cy + s, 1, h - s + 1, 'g'); pfxPx(c, x + 1, cy + Math.round(h / 2), 'G'); pfxPx(c, x + 2, cy + Math.round(h / 2) - 1, 'G');
      if (s === 3) { pfxRect(c, x - 1, cy - 3, 3, 2, col); pfxRect(c, x - 1, cy + 2, 3, 2, col); pfxRect(c, x - 3, cy - 1, 2, 3, col); pfxRect(c, x + 2, cy - 1, 2, 3, col); pfxRect(c, x - 1, cy - 1, 3, 3, 'Y'); pfxPx(c, x, cy, 'w'); }
      else { pfxPx(c, x, cy - 2, col); pfxPx(c, x, cy + 2, col); pfxPx(c, x - 2, cy, col); pfxPx(c, x + 2, cy, col); pfxRect(c, x - 1, cy - 1, 3, 3, col); pfxPx(c, x, cy, 'Y'); }
    });
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const G = pfxGardenState(); if (!G) return; const L = pfxGardenLay(a), fx = L.fx, by = L.by, H = L.H, tk = pfxTick(t, 14);
    while (G.said < PFX_GARDEN_SAY.length && t >= PFX_GARDEN_SAY[G.said][0]) { petSay([PFX_GARDEN_SAY[G.said][1], null], true); G.said++; }
    // Samen fällt, landet, Erde spritzt
    if (t < 0.9) { const p = t / 0.9, sy = Math.round(12 + (by - 16) * p * p); pfxRect(c, fx - 1, sy, 3, 4, 'n'); pfxPx(c, fx - 1, sy, 'o'); pfxPx(c, fx, sy - 2, 'Y'); pfxPx(c, fx, sy - 4, 'y'); }
    if (t >= 0.9) { pfxRect(c, fx - 4, by - 1, 9, 2, 'n'); pfxRect(c, fx - 2, by - 2, 5, 1, 'n'); pfxPx(c, fx - 3, by - 2, 'o'); }
    if (t >= 0.9 && t < 1.4) { const u = (t - 0.9) / 0.5; for (let i = 0; i < 6; i++) pfxPx(c, fx + Math.round((i - 2.5) * 3 * u), by - 2 - Math.round(Math.sin(u * 3.1) * (5 - (i % 3))), i % 2 ? 'n' : 's'); }
    // Stängel (leicht im Wind) und zwei große Blätter
    const sp = Math.min(1, Math.max(0, (t - 1.0) / 2.2)), h = Math.round(H * (1 - Math.pow(1 - sp, 3)));
    let top = { x: fx, y: by - 2 };
    for (let i = 0; i < h; i++) { const y = by - 2 - i, xo = pfxGardenSway(t, i / H); pfxPx(c, fx + xo - 1, y, 'g'); pfxPx(c, fx + xo, y, 'G'); pfxPx(c, fx + xo + 1, y, 'g'); if (i === h - 1) top = { x: fx + xo, y }; }
    const leaf = (i0, dir, t0) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1.2)); if (p <= 0 || h <= i0) return;
      const Lm = Math.round(10 * p), x0 = fx + pfxGardenSway(t, i0 / H) + dir * 2, y0 = by - 2 - i0;
      for (let k = 0; k < Lm; k++) { const th = Math.max(1, Math.round(2.4 * Math.sin(Math.PI * (k + 1) / (Lm + 1)) + 0.6)), x = x0 + dir * k, y = y0 - Math.round(k * 0.5 + Math.sin(t * 2 + k * 0.3) * 0.4 * p); pfxRect(c, x, y - th + 1, 1, th, 'G'); pfxPx(c, x, y, 'g'); }
    };
    leaf(Math.round(H * 0.35), -1, 2.0); leaf(Math.round(H * 0.6), 1, 2.5);
    const cx = top.x, cy = top.y;
    // Knospe (pulsiert)
    if (t >= 3.3 && t < 4.4) { const r = 1 + Math.round(3 * (t - 3.3) / 1.1) + (tk % 2 && t > 4.0 ? 1 : 0); pfxGardenDisc(c, cx, cy - 1, r, 'P'); pfxPx(c, cx - 1, cy - 2, 'w'); pfxRect(c, cx - r, cy + r - 2, r * 2 + 1, 2, 'g'); }
    // Regenbogen-Blüte: äußerer Kranz 10 Blätter (Regenbogenfarben), innerer Kranz 8 helle Blätter, Mitte mit Kernen
    if (t >= 4.4) {
      const e = pfxGardenPop((t - 4.4) / 0.9), R1 = Math.round(8 * e), r1 = Math.max(1, Math.round(3.4 * e)), R2 = Math.round(4.5 * e), r2 = Math.max(1, Math.round(2.4 * e)), rot = t * 0.5;
      const c1 = ['r', 'o', 'y', 'g', 'c', 'b', 'u', 'p', 'P', 'r'], c2 = ['w', 'Y', 'P', 'c', 'w', 'Y', 'P', 'c'];
      for (let i = 0; i < 10; i++) { const ang = rot + i * Math.PI / 5, px = cx + Math.round(Math.cos(ang) * R1), py = cy + Math.round(Math.sin(ang) * R1); pfxGardenDisc(c, px, py, r1, c1[i]); pfxPx(c, px - 1, py - 1, 'w'); }
      for (let i = 0; i < 8; i++) { const ang = -rot * 1.3 + i * Math.PI / 4 + 0.4; pfxGardenDisc(c, cx + Math.round(Math.cos(ang) * R2), cy + Math.round(Math.sin(ang) * R2), r2, c2[i]); }
      pfxGardenDisc(c, cx, cy, Math.max(1, Math.round(3 * e)), 'y'); pfxGardenDisc(c, cx, cy, Math.max(0, Math.round(1.4 * e)), 'o'); pfxPx(c, cx - 1, cy - 2, 'w'); pfxPx(c, cx + 1, cy + 1, 'n');
      // Funkenring beim Aufpoppen
      if (t < 5.3) { const u = (t - 4.4) / 0.9; for (let i = 0; i < 12; i++) { const ang = i * Math.PI / 6, d = 13 + u * 10, px = Math.round(cx + Math.cos(ang) * d), py = Math.round(cy + Math.sin(ang) * d); if (py >= 11 && px >= 0 && px < 80) pfxPx(c, px, py, i % 2 ? 'Y' : 'w'); } }
      // Funkeln um den Blütenkopf
      if (t > 5.2) { const rnd = pfxRng(tk * 17 + 3); for (let i = 0; i < 3; i++) { const ang = rnd() * 6.28, d = 12 + rnd() * 4, px = Math.round(cx + Math.cos(ang) * d), py = Math.round(cy + Math.sin(ang) * d); if (py >= 11 && px >= 1 && px < 79) pfxSpr(c, PFX_SPRITES.sparkleS, px - 1, py - 1); } }
    }
    // Blütenblätter-Konfetti
    if (t > 5.6) for (let i = 0; i < 16; i++) {
      const px = Math.round(fx + Math.sin(t * 1.2 + i * 2.3) * 16 + (i - 8) * 1.5), py = 14 + Math.floor(((t - 5.6) * 6 + i * 5) % (by - 16)), col = ['r', 'o', 'y', 'p', 'P', 'c', 'u', 'Y'][i % 8];
      if (px < 0 || px > 78) continue; if ((tk + i) % 2) pfxRect(c, px, py, 1, 2, col); else pfxRect(c, px, py, 2, 1, col);
    }
    // zwei Schmetterlinge
    if (t > 5.8) for (let i = 0; i < 2; i++) {
      const bx = Math.round(((t - 5.8) * (i ? 7 : 9) + i * 34) % 80), yy = Math.round(24 + i * 10 + Math.sin(t * 3.2 + i * 2) * 5), cols = i ? ['o', 'Y'] : ['p', 'P'];
      if (bx < 4 || bx > 76) continue; pfxRect(c, bx, yy - 1, 1, 3, 'k');
      if ((pfxTick(t, 8) + i) % 2) { pfxRect(c, bx - 3, yy - 2, 3, 2, cols[0]); pfxRect(c, bx + 1, yy - 2, 3, 2, cols[0]); pfxRect(c, bx - 2, yy, 2, 2, cols[1]); pfxRect(c, bx + 1, yy, 2, 2, cols[1]); }
      else { pfxRect(c, bx - 1, yy - 2, 1, 3, cols[0]); pfxRect(c, bx + 1, yy - 2, 1, 3, cols[0]); }
    }
    // Herzchen über dem Monster
    if (t > 7.6 && t < 10.0) for (let i = 0; i < 2; i++) { const u = ((t - 7.6) * 0.9 + i * 0.5) % 1, hy = Math.round(a.top - 3 - u * 9); if (hy >= PFX_TOP) pfxSpr(c, PFX_SPRITES.heartS, Math.round(a.ox - 2 + (i ? 6 : -6) + Math.sin(u * 6) * 2), hy); }
  },
  cleanup() { /* kein DOM-Overlay, nichts zu räumen */ }
};

/* ===================== 🌌 Aurora-Portal (aurora) =====================
   Display-Effekt INNERHALB des LCD (Pixel-FX, kein Overlay mehr). Idee wie vorher: ein Lichtportal öffnet sich im Display.
   Ablauf: Abend dunkelt ein (Dither statt Alpha, oben dunkler als unten) → Sterne funkeln auf → zwei Polarlicht-Vorhänge
   (Strahlen mit Dither, hinten blau/violett, vorn grün/türkis) wehen von links ins Display → das Pixelmon schaut staunend hoch,
   Sternschnuppe zieht vorbei → drei Glitzerringe (das „Portal“) kreisen um das Pixelmon → Vorhänge ziehen sich zurück, Freudenhüpfer.
   Hintergrund (Nacht, Sterne, Vorhänge) liegt in `back` HINTER dem Pixelmon, Sternschnuppe und Ringe in `front`. */
const PFX_AUR = { rise: [1.4, 3.6], fall: [8.8, 10.6], ring: [7.0, 9.2], shoot: [5.0, 5.9], hop: 8.9, end: 11.4, top: 10 };
const PFX_AUR_SAY = [[2.4, 'Oooh …', 1.9], [4.3, 'Wie schön!', 1.1], [5.4, 'Eine Sternschnuppe!', 1.5], [7.1, 'Wünsch dir was! ✨', 1.7]];
const PFX_AUR_RING = ['#8affdc', '#7ad3ff', '#f2a8ff'];
const pfxAurEase = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
function pfxAurEnv(t) { // night = Dunkelheit 0…1, amp = Größe der Vorhänge 0…1
  const A = PFX_AUR;
  return {
    night: pfxAurEase(t / 1.4) * (1 - pfxAurEase((t - A.fall[0] - 0.6) / (A.end - A.fall[0] - 0.6))),
    amp: pfxAurEase((t - A.rise[0]) / (A.rise[1] - A.rise[0])) * (1 - pfxAurEase((t - A.fall[0]) / (A.fall[1] - A.fall[0])))
  };
}
function pfxAurState() {
  const st = _pfx; if (!st) return null;
  if (!st.aur) { const rnd = pfxRng(11); st.aur = { said: 0, stars: Array.from({ length: 34 }, (_, i) => ({ x: Math.floor(rnd() * W), y: PFX_AUR.top + 1 + Math.floor(rnd() * 36), c: ['w', 'Y', 'C'][i % 3], big: i % 9 === 0, at: 0.3 + rnd() * 1.7 })) }; }
  return st.aur;
}
function pfxAurCurtain(c, t, env, front) { // ein Vorhang aus senkrechten Strahlen; Unterkante hell, nach oben dünner und violett
  const ph = front ? 0 : 2.3, sp = front ? 1 : 0.7, tk = pfxTick(t, 6);
  const col = front ? ['#d9fff4', '#8affdc', '#3fe0a0', '#2fb07a', '#9b6cff'] : ['#bfe0ff', '#7ad3ff', '#4f9be6', '#6b5cff', '#9b6cff'];
  for (let x = 0; x < W; x++) {
    const u = clamp(env.amp * 1.6 - (x / W) * 0.6, 0, 1); if (u <= 0) continue; // fährt von links ein, zieht sich von rechts zurück
    const base = (front ? 31 : 25) + Math.sin(x * 0.08 + t * 0.8 * sp + ph) * 6 + Math.sin(x * 0.21 - t * 1.3 + ph) * 2.4 + Math.sin(x * 0.035 + t * 0.3) * 4;
    const hgt = (front ? 20 : 16) * u * (0.75 + 0.25 * Math.sin(x * 0.5 + t * 2 + ph)), bot = Math.round(base), top = Math.round(base - hgt);
    for (let y = Math.max(PFX_AUR.top, top); y <= bot; y++) {
      const f = (bot - y) / Math.max(1, bot - top);                              // 0 unten … 1 oben
      const strand = (x + (front ? 0 : 1)) % 3 !== 0;                            // Strahlen: ganze Spalten, dazwischen nur kurze Stummel
      const on = f < 0.22 || (strand && (f < 0.6 || (y + tk) % 2 === 0)) || (!strand && f < 0.4 && (x + y) % 2 === 0);
      if (on) pfxPx(c, x, y, f < 0.08 ? col[0] : f < 0.3 ? col[1] : f < 0.6 ? col[2] : f < 0.85 ? col[3] : col[4]);
    }
  }
}
PFX_DEFS['aurora'] = {
  dur: PFX_AUR.end, line: 'Das war magisch! ✨', endAnim: 'happy',
  pose(t) {
    const A = PFX_AUR;
    if (t >= A.hop && t < A.hop + 0.8) { const h = pfxHops(t, A.hop, 2, 0.4, 3); return { dy: -Math.round(h.air), armL: 1, armR: 1, mood: 'happy', squash: h.air === 0 ? 1 : 0 }; }
    if (t < 1.0 || t >= A.hop) return {};
    const sway = pfxTick(t, 3) % 2 ? 0.55 : 0.4;
    return { nod: -1, turn: t > 3.6 && t < 7 ? [0, 1, 0, -1][pfxTick(t, 0.8) % 4] : 0, armL: t > 2.4 ? sway : 0, armR: t > 2.4 ? 0.95 - sway : 0 };
  },
  face(t) {
    const A = PFX_AUR;
    if (t < 1.0) return {};
    if (t < 2.4) return { gazeY: -1, mouth: 'o', mouthOpen: 1 };
    if (t < A.shoot[0]) return { gazeY: -1, mouth: 'o', mouthOpen: 2, cheek: 1 };
    if (t < A.shoot[1]) return { gazeX: t < 5.4 ? 1 : -1, gazeY: -1, mouth: 'wide', mouthOpen: 2, cheek: 1 }; // Blick folgt der Sternschnuppe
    if (t < A.ring[0]) return { gazeY: -1, mouth: 'smile', cheek: 2 };
    if (t < A.hop) return { gazeX: pfxTick(t, 2) % 2 ? 1 : -1, mouth: 'grin', cheek: 2 };                       // folgt den kreisenden Ringen
    if (t < A.hop + 0.8) return { mouth: 'grin', cheek: 2 };
    return { mouth: 'smile', cheek: 1 };
  },
  back(c, t, a) {
    const B = pfxAurState(); if (!B) return;
    const E = pfxAurEnv(t), L = Math.round(E.night * 3), tk = pfxTick(t, 8);
    for (const [y0, y1, m] of [[9, 24, L], [24, 40, L - 1], [40, GROUND, L - 2]]) if (m > 0) pfxDither(c, 0, y0, W, y1 - y0, '#070a22', Math.min(3, m), 0); // oben dunkler als unten
    if (L >= 2) B.stars.forEach((s, i) => { if (t < s.at || (tk + i) % 9 === 0) return; if (s.big && tk % 2) pfxSpr(c, PFX_SPRITES.sparkleS.map(r => r.replace(/y/g, s.c)), s.x - 1, s.y - 1); else pfxPx(c, s.x, s.y, s.c); });
    if (E.amp > 0) { pfxAurCurtain(c, t, E, false); pfxAurCurtain(c, t, E, true); }
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const A = PFX_AUR, B = pfxAurState(); if (!B) return;
    while (B.said < PFX_AUR_SAY.length && t >= PFX_AUR_SAY[B.said][0]) { // Sätze nacheinander, nie Babysprache
      const [, txt, len] = PFX_AUR_SAY[B.said]; petSay([txt, null], true);
      if (typeof _say !== 'undefined') { _say.text = petVoice(txt); _say.until = now() + Math.round(len * 1000); showBubble(); } B.said++;
    }
    if (t >= A.shoot[0] && t < A.shoot[1] + 0.3) { // Sternschnuppe von rechts oben nach links unten, Schweif aus Weiß → Gelb → Hellblau
      const u = (t - A.shoot[0]) / (A.shoot[1] - A.shoot[0]);
      if (u <= 1) for (let i = 0; i < 13; i++) { const x = Math.round(80 - u * 56 + i * 2), y = Math.round(11 + u * 26 - i), cc = i < 3 ? 'w' : i < 7 ? 'Y' : 'C'; // zweizeilig, damit sie im Polarlicht nicht untergeht
        if (y >= A.top) { pfxRect(c, x, y, i < 7 ? 2 : 1, i < 7 ? 2 : 1, cc); if (i === 0) pfxPx(c, x - 2, y + 1, 'w'); } }
    }
    const s = pfxAurEase((t - A.ring[0]) / 0.6) * (1 - pfxAurEase((t - A.ring[1] + 0.6) / 0.6)); // Portal: drei Glitzerringe um das Pixelmon
    if (s > 0) {
      const cy = Math.round((a.top + a.feet) / 2);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) {
        const ang = t * (j % 2 ? -1.6 : 1.3) + j * 2.1 + i * (Math.PI / 5), x = Math.round(a.ox + Math.cos(ang) * (a.g.rx + 4 + j * 3) * s), y = Math.round(cy + Math.sin(ang) * (a.h * 0.35 + 3 + j * 2) * s);
        if (y < A.top || y >= H || x < 0 || x >= W) continue;
        if (i === 0) pfxRect(c, x, y, 2, 2, 'w'); else { pfxPx(c, x, y, PFX_AUR_RING[j]); if (i % 3 === 0) { pfxPx(c, x - 1, y, PFX_AUR_RING[j]); pfxPx(c, x + 1, y, PFX_AUR_RING[j]); pfxPx(c, x, y - 1, PFX_AUR_RING[j]); pfxPx(c, x, y + 1, PFX_AUR_RING[j]); } }
      }
    }
  }
};

/* ===================== ⛈️ Pixel-Gewitter (fx-gewitter) =====================
   Der Himmel wird dunkel, Pixelwolken ziehen auf, Regen setzt ein. Vier Blitze mit wachsender Nähe (fern → mittel → nah → Einschlag neben
   dem Monster); Blitz und Donner liegen zeitlich auseinander (je näher, desto kürzer). Das Monster zuckt beim Donner zusammen, beim
   Einschlag wird es angekokelt („Ruß“, Funken, Rauch). Danach zieht das Gewitter ab, der Regen wäscht den Ruß ab, ein Regenbogen erscheint.
   Alles ohne Alpha (Dither), nichts unter der Menüleiste (y < PFX_TOP = 9). Bei „Bewegung reduzieren“ gibt es keine hellen Vollblitze. */
const PFX_STORM = { rain: [1.4, 10.2], rainFull: 2.6, rainEnd: 9.4, clear: [10.0, 10.8], bow: [10.3, 11.6], hit: 8.6, end: 12.6 };
const PFX_STORM_STRIKES = [ // t = Blitz, kind = far | mid | near | hit, x = Einschlag-x (null = neben dem Monster), delay = Donner nach dem Blitz in s
  { t: 3.0, kind: 'far', x: 68, delay: 0.9 }, { t: 5.2, kind: 'mid', x: 11, delay: 0.55 },
  { t: 7.0, kind: 'near', x: 66, delay: 0.25 }, { t: 8.6, kind: 'hit', x: null, delay: 0.08 }
];
const PFX_STORM_FLASH = { far: [1, 0, 1, 0], mid: [2, 0, 2, 1, 0], near: [3, 0, 3, 2, 1, 0], hit: [3, 3, 0, 3, 2, 2, 1, 0] }; // Helligkeit 0…3 je 1/14 s
const PFX_STORM_SAY = [[1.0, 'Huch … so dunkel?'], [6.1, 'Das war laut!'], [9.3, 'Autsch … ich rieche nach Toast. 🍞']];
const PFX_STORM_CLOUDS = [[-4, 12, 34], [20, 14, 40], [48, 12, 36], [66, 15, 30]]; // x, y, Breite
function pfxStormState() { const st = _pfx; if (!st) return null; if (!st.storm) st.storm = { said: 0, fired: [], bolts: [] }; return st.storm; }
function pfxStormFlash(t) { // aktuelle Blitzhelligkeit 0…3 (bei reduzierter Bewegung höchstens 1)
  let lv = 0, cur = -1, idx = -1;
  PFX_STORM_STRIKES.forEach((s, i) => { const k = Math.floor((t - s.t) * 14), pat = PFX_STORM_FLASH[s.kind]; if (k >= 0 && k < pat.length) { lv = Math.max(lv, pat[k]); cur = i; idx = k; } });
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  return { lv: part ? Math.min(lv, 1) : lv, i: cur, idx };
}
function pfxStormReact(t) { // läuft gerade eine Donner-Reaktion? → { kind, u } (Sekunden seit Donner)
  for (const s of PFX_STORM_STRIKES) { const u = t - s.t - s.delay, len = { far: 0.5, mid: 0.6, near: 0.9, hit: 0 }[s.kind]; if (u >= 0 && u < len) return { kind: s.kind, u }; }
  return null;
}
function pfxStormStrikeX(s, a) { // Einschlagstelle: nie direkt auf dem Monster
  if (s.x == null) return clamp(Math.round(a.ox + (a.ox < 40 ? 1 : -1) * (a.g.brx + 7)), 4, 75);
  return Math.abs(s.x - a.ox) < a.g.brx + 8 ? 79 - s.x : s.x;
}
function pfxStormBolt(s, x) { // Zickzack von der Wolke bis zum Einschlag (deterministisch je Blitz) + ein Seitenast
  const rnd = pfxRng(Math.round(s.t * 100) + 7), bottom = s.kind === 'far' ? 32 : GROUND - 1, y0 = s.kind === 'far' ? 13 : 11, pts = [], br = [];
  let bx = x + (rnd() < 0.5 ? -7 : 7), from = -1;
  for (let y = y0; y <= bottom; y++) {
    pts.push([Math.round(bx), y]); const want = x - bx, r = rnd();
    bx += (Math.abs(want) > 0.5 && r < 0.5 + 0.45 * (y - y0) / (bottom - y0) ? Math.sign(want) : 0) + (r > 0.82 ? (rnd() < 0.5 ? -1 : 1) : 0);
    if (from < 0 && y > y0 + (bottom - y0) * 0.4 && rnd() < 0.2) from = pts.length - 1;
  }
  pts[pts.length - 1][0] = x; if (from < 0) from = Math.floor(pts.length * 0.45);
  if (s.kind !== 'far') { const dir = rnd() < 0.5 ? -1 : 1, [px, py] = pts[from]; for (let k = 1; k <= 9 && py + k < bottom; k++) br.push([px + dir * Math.round(k * 0.8), py + k]); }
  return { pts, br, end: [x, bottom] };
}
function pfxStormDrawBolt(c, b, lv, far) {
  const core = lv >= 3 ? 'w' : 'Y';
  b.pts.forEach(([x, y], i) => {
    const px = i ? b.pts[i - 1][0] : x, lo = Math.min(x, px), hi = Math.max(x, px);
    if (lv >= 2 && !far) { pfxRect(c, lo - 1, y, hi - lo + 3, 1, lv >= 3 || y % 2 ? 'y' : 'o'); }
    pfxRect(c, lo, y, hi - lo + 1, 1, far ? 'c' : core);
  });
  b.br.forEach(([x, y]) => pfxPx(c, x, y, lv >= 2 ? 'Y' : 'y'));
}
function pfxStormCloud(c, x, y, w, col) { // Pixelwolke: Wulst oben, flacher Bauch, Schattenkante unten (nie über y < PFX_TOP)
  const r = (a, b, ww, hh, k) => { const y0 = Math.max(PFX_TOP, b); if (b + hh > y0) pfxRect(c, a, y0, ww, b + hh - y0, k); };
  r(x + Math.round(w * 0.2), y, Math.round(w * 0.25), 1, col.lite); r(x + Math.round(w * 0.55), y, Math.round(w * 0.2), 1, col.lite);
  r(x + 2, y + 1, w - 4, 1, col.base); r(x + 3, y + 1, Math.round(w * 0.3), 1, col.lite); r(x, y + 2, w, 3, col.base);
  r(x + 2, y + 5, w - 4, 1, col.dark); r(x + 4, y + 6, w - 8, 1, col.dark);
}
function pfxStormClouds(c, t, lit) {
  const S_ = PFX_STORM, col = lit > 0 ? { base: '#9aa0d0', dark: '#6a70a8', lite: '#d8e0ff' } : { base: '#3d3f66', dark: '#2b2c4d', lite: '#5a5d8f' };
  const out = Math.min(1, Math.max(0, (t - S_.clear[0]) / 0.9));
  PFX_STORM_CLOUDS.forEach(([x, y, w], i) => {
    const p = Math.min(1, Math.max(0, (t - 0.2 - i * 0.15) / 1.2)), e = p * p * (3 - 2 * p);
    if (p <= 0 || out >= 1) return;
    pfxStormCloud(c, x + Math.round(Math.sin(t * 0.6 + i * 1.7) * 2 + out * 6), y - Math.round((1 - e) * 16) - Math.round(out * 16), w, col);
  });
}
function pfxStormRainbow(c, t) {
  const S_ = PFX_STORM; if (t < S_.bow[0]) return;
  const p = Math.min(1, (t - S_.bow[0]) / 0.9), cols = ['r', 'o', 'y', 'g', 'b', 'u'], fade = t > S_.end - 0.6 ? (t > S_.end - 0.3 ? 2 : 1) : 0;
  for (let x = 4; x <= 4 + Math.round(p * 72); x++) for (let y = PFX_TOP; y <= GROUND; y++) {
    const i = Math.floor((36 - Math.hypot(x - 40, y - 57)) / 2); if (i < 0 || i > 5) continue;
    if (fade === 1 && (x + y) % 2) continue; if (fade === 2 && (x % 2 || y % 2)) continue;
    pfxPx(c, x, y, cols[i]);
  }
  if (p >= 1) for (const [x, y, w] of [[1, GROUND - 4, 10], [69, GROUND - 4, 10]]) { pfxRect(c, x + 1, y, w - 2, 2, 'w'); pfxRect(c, x, y + 1, w, 3, 'w'); pfxRect(c, x + 2, y + 3, w - 4, 1, 'c'); }
}
PFX_DEFS['fx-gewitter'] = {
  dur: PFX_STORM.end, line: 'Wow … ein Regenbogen! 🌈', endAnim: 'happy',
  pose(t, k) {
    const S_ = PFX_STORM, tr = pfxTick(t, 10) % 2;
    if (t >= S_.clear[0] + 0.7) { const j = Math.round(pfxArc(t, 11.0, 0.5, 3)); return { dy: -j, armL: j > 0 ? 1 : 0.5, armR: j > 0 ? 1 : 0.5 }; } // freut sich über den Regenbogen
    if (t >= S_.clear[0]) { const u = t - S_.clear[0]; return { turn: pfxTick(u, 14) % 2 ? 1 : -1, squash: pfxTick(u, 10) % 2 }; }  // schüttelt den Ruß ab
    if (t >= S_.hit) return t < S_.hit + 0.8 ? { dx: pfxTick(t, 14) % 2 ? 1 : -1, squash: 1, armL: 1, armR: 1, mood: 'surprised' } : { armL: 0.3, armR: 0.3 };
    const R = pfxStormReact(t);
    if (R) { if (R.kind === 'near') return { dy: -Math.round(pfxArc(R.u, 0, 0.5, 3)), squash: R.u < 0.12 ? 1 : 0, armL: 1, armR: 1, legL: 1, legR: 1 };
      return R.kind === 'mid' ? { squash: R.u < 0.2 ? 1 : 0, armL: 0.8, armR: 0.8 } : { armL: 0.5, armR: 0.5 }; }
    if (t < 1.6) return { armL: 0.2 };
    return { armL: 0.4, armR: 0.4, legL: t > 5.4 && tr ? 1 : 0, legR: t > 5.4 && !tr ? 1 : 0 }; // zittert nach dem zweiten Blitz
  },
  face(t) {
    const S_ = PFX_STORM, fl = pfxStormFlash(t), R = pfxStormReact(t);
    if (t >= S_.clear[0] + 0.7) return { gazeY: -1, mouth: 'smile', mouthOpen: 1, cheek: 2 };
    if (t >= S_.clear[0]) return { lid: 1, mouth: 'grin' };
    if (t >= S_.hit) return t < S_.hit + 0.8 ? { lid: 1, mouth: 'wide', mouthOpen: 3 } : { lid: 0.5, mouth: 'frown', gazeY: 1 };
    if (R) return R.kind === 'far' ? { mouth: 'o', mouthOpen: 1 } : { lid: R.u < 0.25 ? 1 : 0, mouth: 'wide', mouthOpen: 3, nose: 'scrunch' };
    if (fl.lv >= 2) return { lid: 1, mouth: 'o', mouthOpen: 2 };                                   // geblendet
    if (t < 1.0) return { gazeY: -1, mouth: 'flat' };
    if (t < 1.8) return { gazeY: -1, mouth: 'o', mouthOpen: 1 };
    return { gazeX: pfxTick(t, 1) % 2 ? 1 : -1, mouth: 'frown', nose: t > 5.4 ? null : 'scrunch' }; // schaut ängstlich umher
  },
  back(c, t, a) {
    const S_ = PFX_STORM, fl = pfxStormFlash(t), dk = t < 0.4 ? 0 : t < 1.6 ? 1 : t < S_.clear[0] ? 2 : t < S_.clear[1] ? 1 : 0;
    if (fl.lv > 0) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, '#cfe9ff', fl.lv >= 3 ? 2 : 1, 0); else if (dk) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, '#14143a', dk, 0); // Himmel dunkel / vom Blitz erhellt
    pfxStormRainbow(c, t); pfxStormClouds(c, t, fl.lv);
    const B = pfxStormState(), hb = B && B.bolts[3];
    if (hb && t > S_.hit + 0.2 && t < S_.clear[0] + 0.3) pfxDither(c, hb.end[0] - 4, GROUND - 1, 9, 2, '#1a1030', 2, 0); // Brandfleck am Einschlag
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const S_ = PFX_STORM, B = pfxStormState(); if (!B) return; const tk = pfxTick(t, 14), fl = pfxStormFlash(t);
    // Sprechen, Blitz-Geometrie (einmal je Blitz festlegen), Vibration beim Donner
    while (B.said < PFX_STORM_SAY.length && t >= PFX_STORM_SAY[B.said][0]) { petSay([PFX_STORM_SAY[B.said][1], null], true); B.said++; }
    PFX_STORM_STRIKES.forEach((s, i) => {
      if (!B.bolts[i] && t >= s.t - 0.05) B.bolts[i] = pfxStormBolt(s, pfxStormStrikeX(s, a));
      if (!B.fired[i] && t >= s.t + s.delay) { B.fired[i] = true;
        if ((s.kind === 'near' || s.kind === 'hit') && S.settings.vib && navigator.vibrate) { try { navigator.vibrate(s.kind === 'hit' ? [40, 30, 120] : 50); } catch (e) { logErr('fx-gewitter:vib', e); } } }
    });
    // Regen: schräg, nimmt zu und ab, Spritzer am Boden
    const n = t < S_.rain[0] ? 0 : t < S_.rainEnd ? Math.round(48 * Math.min(1, (t - S_.rain[0]) / 1.2)) : Math.round(48 * Math.max(0, (S_.rain[1] - t) / (S_.rain[1] - S_.rainEnd)));
    for (let i = 0; i < n; i++) {
      const base = (i * 37 + (i * 13) % 7 * 11) % 80, yy = 11 + Math.floor((t * 66 + i * 17) % 46), xx = ((base - Math.floor(yy * 0.28)) % 80 + 80) % 80;
      if (yy < GROUND - 1) { pfxPx(c, xx, yy, 'w'); pfxPx(c, xx + 1, yy - 1, 'c'); pfxPx(c, xx + 2, yy - 2, 'C'); } else { pfxPx(c, xx - 1, GROUND - 1, 'c'); pfxPx(c, xx + 1, GROUND - 1, 'c'); pfxPx(c, xx, GROUND - 2, 'w'); }
    }
    if (n > 8) for (let k = 0; k < 4; k++) { const rx = (k * 23 + pfxTick(t, 3) * 7) % 72 + 4, ry = GROUND + 2 + k % 3; if ((pfxTick(t, 3) + k) % 3) pfxRect(c, rx - 2, ry, 5, 1, 'c'); } // Pfützenringe
    // Blitzlicht (Dither statt Alpha) und Blitz
    if (fl.lv > 0) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, 'w', fl.lv, 0);
    if (fl.i >= 0) { const s = PFX_STORM_STRIKES[fl.i], b = B.bolts[fl.i];
      if (b && (fl.lv > 0 || fl.idx === 1)) { pfxStormDrawBolt(c, b, fl.lv || 1, s.kind === 'far');
        if (s.kind !== 'far' && fl.idx <= 3) { const [ex, ey] = b.end; for (let i = -3; i <= 3; i++) pfxPx(c, ex + i, ey, (i + tk) % 2 ? 'Y' : 'w'); pfxPx(c, ex - 2, ey - 2, 'Y'); pfxPx(c, ex + 2, ey - 3, 'w'); } } }
    // Einschlag neben dem Monster: Funken, Ruß, Rauch
    if (t >= S_.hit && t < S_.hit + 0.9) { const rnd = pfxRng(tk * 31 + 5); for (let i = 0; i < 9; i++) pfxPx(c, Math.round(a.ox + (rnd() - 0.5) * (a.g.rx * 2 + 8)), Math.round(a.top + rnd() * (a.feet - a.top)), i % 2 ? 'Y' : 'w'); }
    if (t >= S_.hit + 0.12 && t < S_.clear[0]) { pfxDither(c, a.left - 1, a.top, a.right - a.left + 3, a.feet - a.top, '#1a1030', 1, 0);
      for (let i = 0; i < 3; i++) { const sy = Math.round(a.top - 1 - ((t * 6 + i * 3) % 8)); if (sy >= PFX_TOP) pfxPx(c, Math.round(a.ox + (i - 1) * 2 + Math.sin(t * 3 + i) * 1.5), sy, i % 2 ? 's' : 'S'); } }
    if (t > S_.bow[0] + 0.9 && t < S_.end - 0.6) for (const [x, y] of [[14, 30], [62, 28], [38, 19]]) if ((pfxTick(t, 4) + x) % 3 === 0) pfxSpr(c, PFX_SPRITES.sparkleS, x, y); // Glitzern
  }
};

/* ===================== ☄️ Sternschnuppen-Regen (starfall) =====================
   Pixel-FX im LCD-Raster (ersetzt den alten Overlay-Effekt aus 90-dev-stardust.js). Sterne funkeln auf dem unveränderten Raum (kein Dither),
   neun Sternschnuppen fallen schräg und zerplatzen am Boden in Funken; zuletzt fällt ein großer Wunschstern neben das Pixelmon
   (Freudenhüpfer). Sterne in `back`, Sternschnuppen/Funken in `front`; Menüleiste (y < PFX_TOP = 9) bleibt frei. */
const PFX_SF = { dur: 9.2, first: 1.0, gap: 0.55, fall: 0.75, n: 9, wish: 6.0, land: [12, 66, 26, 72, 8, 60, 20, 70, 34], top: 10 };
const PFX_SF_SAY = [[0.8, 'Ooh, Sternschnuppen!', 1.9], [3.6, 'So viele!', 1.2], [5.6, 'Wünsch dir was! ✨', 2.0], [7.6, 'Ich hab mir was gewünscht!', 1.4]];
function pfxSfState() {
  const st = _pfx; if (!st) return null;
  if (!st.sf) { const rnd = pfxRng(31); st.sf = { said: 0, stars: Array.from({ length: 28 }, (_, i) => ({ x: Math.floor(rnd() * W), y: PFX_SF.top + 1 + Math.floor(rnd() * 38), c: ['w', 'Y', 'C'][i % 3], at: rnd() * 1.2 })) }; }
  return st.sf;
}
function pfxSfNight(t) { return pfxAurEase(t / 1.2) * (1 - pfxAurEase((t - PFX_SF.dur + 1.4) / 1.4)); }
function pfxSfShots(a) { // Fallbahnen: t0, Landung (x,y), Start (x,y); nie direkt auf dem Pixelmon
  const P = PFX_SF, safe = x => Math.abs(x - a.ox) < a.g.rx + 3 ? clamp(a.ox + (x < a.ox ? -1 : 1) * (a.g.rx + 4), 2, W - 3) : x;
  const list = P.land.slice(0, P.n).map((x, i) => ({ t0: P.first + i * P.gap, x: safe(x), big: false }));
  list.push({ t0: P.wish, x: clamp(a.ox + (a.ox > 40 ? -1 : 1) * (a.g.rx + 7), 3, W - 4), big: true });
  return list.map(s => ({ ...s, y: GROUND + 2, sx: s.x + 38, sy: P.top + 1, dur: s.big ? 0.95 : P.fall }));
}
function pfxSfBurst(c, x, y, u, big) { // Funkenring: 8 Richtungen, fallen mit Schwerkraft, Blinken
  const col = ['w', 'Y', 'C', 'Y'], n = big ? 12 : 8, r = (big ? 3 : 1) + u * (big ? 11 : 7);
  for (let i = 0; i < n; i++) {
    const ang = i * Math.PI * 2 / n, px = Math.round(x + Math.cos(ang) * r), py = Math.round(y + Math.sin(ang) * r * 0.7 + u * u * 5);
    if (py >= PFX_SF.top && py < H && px >= 0 && px < W && (i + pfxTick(u * 6, 12)) % 4) pfxRect(c, px, py, u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1, col[i % 4]);
  }
}
PFX_DEFS['starfall'] = {
  dur: PFX_SF.dur, line: 'So viele Wünsche! ✨', endAnim: 'happy',
  pose(t) {
    const P = PFX_SF; if (t >= P.wish + 0.8 && t < P.wish + 1.6) { const h = pfxHops(t, P.wish + 0.8, 2, 0.4, 3); return { dy: -Math.round(h.air), armL: 1, armR: 1, mood: 'happy', squash: h.air === 0 ? 1 : 0 }; }
    return t < 0.6 || t >= P.wish + 1.6 ? {} : { nod: -1, armL: 0.3, armR: 0.3 };
  },
  face(t) {
    const P = PFX_SF; if (t < 0.6) return {};
    if (t >= P.wish + 0.8) return { mouth: 'grin', cheek: 2 };
    const k = Math.floor((t - P.first) / P.gap), x = k >= P.n ? 40 : P.land[clamp(k, 0, P.n - 1)];
    return { gazeY: -1, gazeX: x < 36 ? -1 : x > 44 ? 1 : 0, mouth: t < P.first ? 'o' : 'wide', mouthOpen: 1, cheek: 1 };
  },
  back(c, t, a) {
    const B = pfxSfState(); if (!B) return;                                       // kein Nacht-Dither: Raum bleibt unverändert
    const vis = pfxSfNight(t) > 0.5;
    if (vis) B.stars.forEach((s, i) => { if (t >= s.at && (pfxTick(t, 8) + i) % 9) pfxPx(c, s.x, s.y, s.c === 'w' ? '#ffcf3f' : s.c === 'Y' ? '#ff8ad8' : '#4f9be6'); });
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const P = PFX_SF, B = pfxSfState(); if (!B) return;
    while (B.said < PFX_SF_SAY.length && t >= PFX_SF_SAY[B.said][0]) { // Sätze nacheinander, nie Babysprache
      const [, txt, len] = PFX_SF_SAY[B.said]; petSay([txt, null], true);
      if (typeof _say !== 'undefined') { _say.text = petVoice(txt); _say.until = now() + Math.round(len * 1000); showBubble(); } B.said++;
    }
    for (const s of pfxSfShots(a)) {
      const u = (t - s.t0) / s.dur;
      if (u >= 0 && u < 1) { // Fall: Schweif zuerst (dünn, läuft in Gold → Orange → Pink → Blau aus), dann der Stern als Funkelkreuz
        const hx = s.sx + (s.x - s.sx) * u, hy = s.sy + (s.y - s.sy) * u, len = Math.hypot(s.x - s.sx, s.y - s.sy), dx = (s.x - s.sx) / len, dy = (s.y - s.sy) / len, n = s.big ? 30 : 22;
        for (let i = n - 1; i >= 1; i--) {
          const x = Math.round(hx - dx * i * 1.1), y = Math.round(hy - dy * i * 1.1); if (y < P.top || y >= H || x < 0 || x >= W || (i > 9 && i % 2)) continue;
          const cc = i < 6 ? '#ffcf3f' : i < 12 ? '#ff9a3c' : i < 18 ? '#ff6fc8' : '#7ad3ff'; pfxPx(c, x, y, cc); if (i < 6 || (s.big && i < 10)) pfxPx(c, x + 1, y, cc);
        }
        const X = Math.round(hx), Y = Math.round(hy), k = s.big ? 3 : 2; // Kreuz mit weißem Kern
        for (let d = -k; d <= k; d++) { const col = Math.abs(d) <= 1 ? 'w' : '#ffcf3f'; if (Y >= P.top) pfxPx(c, X + d, Y, col); if (Y + d >= P.top && Y + d < H) pfxPx(c, X, Y + d, col); }
        if (Y - 1 >= P.top) { pfxPx(c, X - 1, Y - 1, '#ffcf3f'); pfxPx(c, X + 1, Y - 1, '#ffcf3f'); pfxPx(c, X - 1, Y + 1, '#ffcf3f'); pfxPx(c, X + 1, Y + 1, '#ffcf3f'); }
      } else if (u >= 1 && u < 1 + (s.big ? 1.1 : 0.75)) pfxSfBurst(c, Math.round(s.x), s.y, (u - 1) / (s.big ? 1.1 : 0.75), s.big);
    }
  }
};

/* ===================== 🪨 Meteoriten-Chaos (meteors) =====================
   Pixel-FX im LCD-Raster (ersetzt den alten Overlay-Zweig in 94-dev-crazy-events.js). Bewusst anders als der ruhige Sternschnuppen-Regen:
   schwere dunkle Felsbrocken (fast senkrecht, Feuer- und Rauchschweif), vorher blinkt eine rote Warnmarke am Boden, beim Einschlag
   Blitz, Staubwolke, Trümmer und ein Krater, der bleibt und qualmt. Zwei Brocken zielen aufs Pixelmon – es weicht zur Seite aus. */
const PFX_MET = { dur: 10.6, warn: 0.9, fall: 0.5, rocks: [ // imp = Einschlagzeit, x = Wunsch-x (aim = genau aufs Pixelmon), r = Radius
  { imp: 2.0, x: 14, r: 2 }, { imp: 2.9, x: 68, r: 2 }, { imp: 3.9, aim: true, r: 3 }, { imp: 4.9, x: 24, r: 2 }, { imp: 5.5, x: 62, r: 3 },
  { imp: 6.5, aim: true, r: 3 }, { imp: 7.3, x: 10, r: 2 }, { imp: 7.8, x: 72, r: 2 }, { imp: 8.9, aim: true, r: 4, big: true }] };
const PFX_MET_SAY = [[0.5, 'Huch … was ist das?', 1.6], [2.9, 'Felsen! Überall Felsen!', 1.6], [3.2, 'Achtung!', 0.9], [6.0, 'Schon wieder!', 1.3], [9.5, 'Puh, das war knapp! ☄️', 1.1]];
const pfxMetEase = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
function pfxMetState() { const st = _pfx; if (!st) return null; if (!st.met) st.met = { said: 0, px: 40, rx: 6, dir: 1, amt: 14 }; return st.met; }
function pfxMetDodge(t) { // 0…1: wie weit das Pixelmon gerade ausgewichen ist (nur bei zielenden Brocken)
  let d = 0; for (const r of PFX_MET.rocks) if (r.aim) { const a = r.imp - PFX_MET.warn + 0.15; d = Math.max(d, pfxMetEase((t - a) / 0.3) * (1 - pfxMetEase((t - r.imp - 0.9) / 0.4))); } return d;
}
function pfxMetTargets() { // Einschlag-x je Brocken, nie auf dem Pixelmon (außer „aim“ – dort ist es dann zur Seite ausgewichen)
  const S = pfxMetState(), spots = [S.px, clamp(S.px + S.dir * S.amt, 3, 76)];
  return PFX_MET.rocks.map(r => {
    if (r.aim) return { ...r, x: S.px };
    let x = r.x; for (const p of spots) if (Math.abs(x - p) < S.rx + 5) x = p + (x >= p ? 1 : -1) * (S.rx + 6);
    return { ...r, x: clamp(Math.round(x), 3, 76) };
  });
}
function pfxMetRock(c, x, y, r, lit) { // Felsbrocken: dunkle Scheibe, helle Ecke oben links, glühende Oberkante
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const d = dx * dx + dy * dy; if (d > r * r + 1) continue; const px = x + dx, py = y + dy; if (py < PFX_TOP || py >= H || px < 0 || px >= W) continue;
    pfxPx(c, px, py, d > (r - 1) * (r - 1) + 1 ? (dy < 0 && lit ? '#ff9a3c' : '#3b2a22') : dx + dy < -r * 0.6 ? '#b08968' : (dx * 7 + dy * 3) % 5 === 0 ? '#5e4636' : '#7a5a46');
  }
}
function pfxMetImpact(c, x, y, u, big) { // u = 0…1 über 1,3 s: Blitz → Stoßring → Staub → Trümmer
  const R = big ? 1.5 : 1, tk = pfxTick(u * 1.3, 14), put = (px, py, col, s = 1) => { if (py >= PFX_TOP && py < H && px >= 0 && px < W) pfxRect(c, px, py, s, s, col); };
  if (u < 0.1) { pfxRect(c, x - 3 * R, y - 1, 6 * R + 1, 3, 'w'); pfxRect(c, x - 1, y - 4 * R, 3, 4 * R, 'Y'); }               // Blitz
  if (u < 0.4) { const w = Math.round(u * 34 * R); put(x - w, y, '#fff0a0'); put(x + w, y, '#fff0a0'); put(x - w, y + 1, '#c9a27a'); put(x + w, y + 1, '#c9a27a'); } // Stoßring am Boden
  for (let i = 0; i < 12; i++) { // Staubwolke: steigt auf, wird kleiner
    const ang = -0.25 - (i / 11) * (Math.PI - 0.5), r = (2 + u * 11) * R * (0.6 + (i % 3) * 0.25), px = Math.round(x + Math.cos(ang) * r * 1.3), py = Math.round(y - 1 + Math.sin(ang) * r * 0.8);
    if (u < 0.9 && (i + tk) % 4) put(px, py, i % 2 ? '#b9a58a' : '#8a7a68', u < 0.5 ? 2 : 1);
  }
  for (let i = 0; i < 9; i++) { // Trümmer fliegen im Bogen
    const vx = (i - 4) * 5.5 * R, vy = -(16 + (i % 4) * 6) * R, tt = u * 1.3, px = Math.round(x + vx * tt * 0.6), py = Math.round(y + vy * tt + 46 * tt * tt);
    if (py < y + 3) put(px, py, i % 3 ? '#4a3328' : '#ff9a3c');
  }
}
function pfxMetCrater(c, x, t, age, big) { // bleibt bis zum Ende: Mulde mit hellem Rand, danach Qualm
  const w = big ? 7 : 5, y = GROUND + 3;
  pfxRect(c, x - w, y - 1, w * 2 + 1, 1, '#c9a27a'); pfxRect(c, x - w + 1, y, w * 2 - 1, 2, '#3b2a22'); pfxRect(c, x - w + 2, y, w * 2 - 3, 1, '#5e4636');
  if (age > 0.4 && age < 3.2) for (let i = 0; i < 3; i++) { const k = ((t * 0.9 + i / 3 + x * 0.13) % 1), py = Math.round(y - 2 - k * 11), px = Math.round(x + Math.sin(k * 6 + i * 2 + x) * 2); if (py >= 10 && (pfxTick(t, 6) + i) % 3) pfxRect(c, px, py, k < 0.5 ? 2 : 1, k < 0.5 ? 2 : 1, k < 0.3 ? '#8a8aa0' : '#c9c9d9'); }
}
PFX_DEFS['meteors'] = {
  dur: PFX_MET.dur, line: 'Puh, das war knapp! ☄️', endAnim: 'happy',
  pose(t, k) {
    const S = pfxMetState(), P = PFX_MET; if (S && k && k.pet) { S.px = Math.round(k.pet.x); S.rx = k.g.brx; S.dir = S.px > 40 ? -1 : 1; S.amt = k.g.brx + 8; }
    const dodge = pfxMetDodge(t); let dy = 0, up = false;
    for (const r of P.rocks) { const u = t - r.imp; if (u >= 0 && u < 0.12) dy = -1; if (t > r.imp - P.warn && t < r.imp + 0.2) up = up || !!r.aim; } // Boden wackelt beim Einschlag
    if (t >= 9.9) return { dy: 0, mood: 'happy' };
    return { dx: S ? S.dir * S.amt * dodge : 0, dy: dodge > 0.05 && dodge < 0.95 ? -1 : dy, armsUp: up, step: dodge > 0.05 && dodge < 0.95, nod: t > 0.4 ? -1 : 0 };
  },
  face(t) {
    if (t < 0.4) return {};
    if (t >= 9.9) return { mouth: 'smile', cheek: 1 };
    const d = pfxMetDodge(t); if (d > 0.02) return { mouth: 'wide', mouthOpen: 2, gazeY: -1 };
    return { mouth: 'o', mouthOpen: 1, gazeY: -1 };
  },
  back(c, t, a) {
    const P = PFX_MET, B = pfxMetState(); if (!B) return;
    for (const r of pfxMetTargets()) { // Warnmarke: blinkende rote Ellipse am Boden, wird kleiner bis zum Einschlag
      const u = (t - (r.imp - P.warn)) / P.warn; if (u < 0 || u >= 1) continue;
      if (pfxTick(t, 8) % 2) { const w = Math.round(7 - u * 3) + (r.big ? 3 : 0); pfxRect(c, r.x - w, GROUND + 3, w * 2 + 1, 1, '#ff3d3d'); pfxRect(c, r.x - w + 1, GROUND + 2, w * 2 - 1, 1, '#ff8a6a'); pfxPx(c, r.x, GROUND + 3, 'w'); }
    }
    for (const r of pfxMetTargets()) if (t >= r.imp && t < P.dur - 0.5) pfxMetCrater(c, r.x, t, t - r.imp, !!r.big);
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const P = PFX_MET, B = pfxMetState(); if (!B) return;
    while (B.said < PFX_MET_SAY.length && t >= PFX_MET_SAY[B.said][0]) { // Sätze nacheinander
      const [, txt, len] = PFX_MET_SAY[B.said]; petSay([txt, null], true);
      if (typeof _say !== 'undefined') { _say.text = petVoice(txt); _say.until = now() + Math.round(len * 1000); showBubble(); } B.said++;
    }
    for (const r of pfxMetTargets()) {
      const u = (t - (r.imp - P.fall)) / P.fall, yI = GROUND + 3;
      if (u >= 0 && u < 1) { // Fall: fast senkrecht, leicht schräg, Feuer- und Rauchschweif
        const hx = r.x + 9 * (1 - u), hy = 11 + (yI - 11) * u * u;
        for (let i = 14; i >= 1; i--) { const x = Math.round(hx + i * 0.55), y = Math.round(hy - i * 1.5), s = i < 5 ? 3 : i < 9 ? 2 : 1; if (y < PFX_TOP || y >= H || x < 0 || x >= W) continue; pfxRect(c, x - (s > 1 ? 1 : 0), y, s, 2, i < 4 ? '#fff0a0' : i < 7 ? '#ffb36b' : i < 10 ? '#ff6a2a' : (i + pfxTick(t, 10)) % 2 ? '#8a8aa0' : '#6a6a80'); }
        pfxMetRock(c, Math.round(hx), Math.round(hy), r.r, true);
      } else if (u >= 1 && u < 1 + 1.3 / P.fall) pfxMetImpact(c, r.x, yI, (u - 1) * P.fall / 1.3, !!r.big);
    }
  }
};

/* ===================== 🛸 UFO-Überflug (ufo) =====================
   Pixel-FX im LCD-Raster (ersetzt den alten Overlay-Effekt aus 93-dev-arcade-chaos.js). Ein UFO mit grünem Alien in der Kuppel
   fliegt ein, schwebt über dem Pixelmon und hebt es mit einem Traktorstrahl (Dither statt Alpha) sanft an, wirft ein Geschenk-Sternchen
   ab und düst mit Speedlines davon. Strahl + Schatten in `back`, UFO/Geschenk/Funken in `front`. Menüleiste (y < PFX_TOP = 9) bleibt frei. */
const PFX_UFO = { dur: 9.6, inT: [0.8, 2.6], beam: [3.4, 6.6], gift: [6.7, 7.4], out: [7.8, 9.2], hop: 7.4 };
const PFX_UFO_SAY = [[0.5, 'Was ist das …?', 1.8], [2.8, 'Ein UFO!', 1.0], [4.0, 'Hihi, das kitzelt!', 1.8], [6.9, 'Ein Geschenk?', 1.3], [8.3, 'Tschüss, Aliens!', 1.2]];
function pfxUfoPos(t, a) { // Mittelpunkt des UFOs: fliegt ein, schwebt über dem Pixelmon, düst nach rechts davon
  const P = PFX_UFO, hy = Math.max(15, Math.min(22, a.top - 14)), e = pfxAurEase((t - P.inT[0]) / (P.inT[1] - P.inT[0])), o = pfxAurEase((t - P.out[0]) / (P.out[1] - P.out[0]));
  const x = t < P.out[0] ? -12 + (a.ox + 12) * e + Math.sin(t * 2) * 2 * e : a.ox + (W + 16 - a.ox) * o * o;
  return { x: Math.round(x), y: Math.round(hy - (1 - e) * 3 + Math.sin(t * 7) * 0.7 - o * 4), on: t >= P.inT[0] - 0.4 && t < P.out[1] };
}
function pfxUfoDraw(c, x, y, t) { // Kuppel mit Alien, Teller, blinkende Lichter
  const k = pfxTick(t, 6), cy = '#8defff';
  pfxRect(c, x - 2, y - 4, 5, 1, cy); pfxRect(c, x - 3, y - 3, 7, 1, cy); pfxRect(c, x - 4, y - 2, 9, 2, cy); pfxPx(c, x - 2, y - 3, '#d8fbff'); pfxPx(c, x - 1, y - 4, '#d8fbff');
  pfxRect(c, x - 1, y - 3, 3, 2, '#a8f58a'); pfxPx(c, x - 1, y - 2, '#1a1030'); pfxPx(c, x + 1, y - 2, '#1a1030');
  pfxRect(c, x - 9, y, 19, 2, '#7184d8'); pfxRect(c, x - 9, y, 19, 1, '#a9b6ff'); pfxRect(c, x - 6, y + 2, 13, 1, '#4a5aa8'); pfxRect(c, x - 3, y + 3, 7, 1, '#c9faff');
  for (let i = 0; i < 6; i++) pfxPx(c, x - 7 + i * 3, y + 1, ['#fff18b', '#ff8ed1', '#7ad3ff'][(k + i) % 3]);
}
PFX_DEFS['ufo'] = {
  dur: PFX_UFO.dur, line: 'Die Aliens wollten nur Hallo sagen! 👽', endAnim: 'happy',
  pose(t) {
    const P = PFX_UFO; if (t >= P.hop && t < P.hop + 0.8) { const h = pfxHops(t, P.hop, 2, 0.4, 3); return { dy: -Math.round(h.air), armL: 1, armR: 1, mood: 'happy', squash: h.air === 0 ? 1 : 0 }; }
    const lift = pfxAurEase((t - P.beam[0]) / 0.7) * (1 - pfxAurEase((t - P.beam[1] + 0.6) / 0.6)), wave = pfxTick(t, 3) % 2 ? 1 : 0.5;
    if (t >= P.hop + 0.8) return t < P.out[1] ? { armR: wave, armL: 0.2 } : {};
    return { dy: -Math.round(lift * (3 + Math.sin(t * 3))), nod: t > 0.3 && t < P.out[0] ? -1 : 0, armL: t > P.inT[1] && t < P.gift[0] ? wave : 0, armR: t > P.inT[1] && t < P.gift[0] ? 1.5 - wave : 0 };
  },
  face(t) {
    const P = PFX_UFO; if (t < 0.5) return {};
    if (t < P.inT[1]) return { gazeY: -1, mouth: 'o', mouthOpen: 1 };
    if (t < P.beam[0]) return { gazeY: -1, mouth: 'wide', mouthOpen: 2, cheek: 1 };
    if (t < P.gift[0]) return { gazeY: -1, mouth: 'smile', cheek: 2 };
    if (t < P.hop) return { gazeY: -1, mouth: 'o', mouthOpen: 1, cheek: 1 };
    if (t < P.hop + 0.8) return { mouth: 'grin', cheek: 2 };
    return { gazeX: 1, gazeY: -1, mouth: 'smile', cheek: 1 };
  },
  back(c, t, a) {
    const P = PFX_UFO, u = pfxUfoPos(t, a); if (!u.on) { pfxBackShadow(c, t, a); return; }
    const sx = clamp(u.x, 0, W - 1); pfxDither(c, clamp(sx - 7, 0, W - 14), GROUND + 3, 14, 3, '#1a1030', 1, 0);   // Schatten des UFOs auf dem Boden
    const k = pfxAurEase((t - P.beam[0]) / 0.3) * (1 - pfxAurEase((t - P.beam[1]) / 0.3));
    if (k > 0.05) { // Traktorstrahl: Kegel aus Dither-Zeilen, flackert, Rand heller
      const tk = pfxTick(t, 10) % 2, y0 = u.y + 4;
      for (let y = y0; y < GROUND + 4; y++) { const half = Math.round((3 + (y - y0) * 0.3) * k), x0 = u.x - half; pfxDither(c, x0, y, half * 2 + 1, 1, '#8cf7ff', tk ? 2 : 1, 0); if (tk) { pfxPx(c, x0, y, '#d8fbff'); pfxPx(c, u.x + half, y, '#d8fbff'); } }
      for (let i = 0; i < 6; i++) { const yy = GROUND + 2 - Math.floor((t * 9 + i * 7) % 34); if (yy > y0 + 1) pfxPx(c, Math.round(u.x + Math.sin(t * 3 + i * 2) * (2 + (yy - y0) * 0.2)), yy, ['w', 'Y', 'C'][i % 3]); } // Funken schweben im Strahl nach oben
    }
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const P = PFX_UFO, st = _pfx; if (!st) return;
    if (st.ufoSaid == null) st.ufoSaid = 0;
    while (st.ufoSaid < PFX_UFO_SAY.length && t >= PFX_UFO_SAY[st.ufoSaid][0]) { // Sätze nacheinander
      const [, txt, len] = PFX_UFO_SAY[st.ufoSaid]; petSay([txt, null], true);
      if (typeof _say !== 'undefined') { _say.text = petVoice(txt); _say.until = now() + Math.round(len * 1000); showBubble(); } st.ufoSaid++;
    }
    const u = pfxUfoPos(t, a); if (!u.on) return;
    if (t >= P.out[0]) for (let i = 0; i < 3; i++) if ((pfxTick(t, 14) + i) % 3) pfxRect(c, u.x - 12 - i * 5 - (pfxTick(t, 14) % 4) * 2, u.y - 1 + i * 2, 10, 1, i % 2 ? '#d8fbff' : '#8defff'); // Speedlines
    pfxUfoDraw(c, u.x, u.y, t);
    if (t >= P.gift[0] && t < P.hop) { // Geschenk-Sternchen fällt vom UFO zum Pixelmon
      const g = (t - P.gift[0]) / (P.hop - P.gift[0]), gx = Math.round(a.ox), gy = Math.round(u.y + 5 + (a.top - 2 - (u.y + 5)) * g);
      pfxRect(c, gx - 1, gy, 3, 1, 'Y'); pfxRect(c, gx, gy - 1, 1, 3, 'Y'); pfxPx(c, gx, gy, 'w'); if (gy >= PFX_TOP) pfxPx(c, gx, gy - 2, '#ffcf3f');
    }
    if (t >= P.hop && t < P.hop + 0.7) pfxSfBurst(c, Math.round(a.ox), Math.max(12, Math.round(a.top - 2)), (t - P.hop) / 0.7, false);
  }
};

/* ===================== 🌀 Realitätsfehler (glitch) =====================
   Pixel-FX im LCD-Raster (ersetzt den alten Overlay-Effekt aus 94-dev-crazy-events.js). Echter Glitch: In `front` wird der fertig
   gezeichnete Frame (Hintergrund + Pixelmon) in Streifen zerlegt und seitlich verschoben (Snapshot → drawImage, mit Wrap-around).
   Dazu Geisterkanten in Cyan/Pink am Pixelmon, Rausch-Pixel, Dither-Blöcke hinter dem Pixelmon, ein Mini-Absturzfenster
   („ERROR 404 / REBOOT“) und ein Neustart-Balken, der von oben nach unten das Bild wieder heil macht. Alles hart gepixelt, kein Alpha,
   Menüleiste (y < PFX_TOP = 9) bleibt frei. Zufall nur über pfxRng je Tick → reproduzierbar. Bei „Bewegung reduzieren“: keine Streifen-Verschiebung. */
const PFX_GLT = { dur: 8.6, grow: 1.0, peak: 3.2, freeze: 5.4, reboot: 6.3, clean: 7.6 };
const PFX_GLT_SAY = [[0.5, 'Hm? Hat das gerade geflackert?', 1.8], [2.3, 'Das Bild ist kaputt!', 1.4], [4.0, 'Ich bin doppelt?! 😵', 1.4], [5.6, 'Alles steht still …', 1.4], [7.0, 'Puh, neu gestartet!', 1.4]];
function pfxGltAmt(t) { // Stärke des Fehlers 0…1
  const P = PFX_GLT;
  if (t < P.grow) return pfxTick(t, 8) % 6 === 4 ? 0.3 : 0;                 // vereinzeltes Flackern
  if (t < P.peak) return 0.25 + 0.6 * (t - P.grow) / (P.peak - P.grow);     // wird schlimmer
  if (t < P.freeze) return 1;                                               // Höhepunkt
  if (t < P.reboot) return 0;                                               // Bild hängt (Absturzfenster)
  if (t < P.clean) return 0.5 * (1 - (t - P.reboot) / (P.clean - P.reboot)); // Neustart: klingt ab
  return 0;
}
function pfxGltSweepY(t) { const P = PFX_GLT; return t < P.reboot ? PFX_TOP : t >= P.clean ? H : PFX_TOP + Math.round((H - PFX_TOP) * (t - P.reboot) / (P.clean - P.reboot)); } // Neustart-Balken
function pfxGltSlices(c, t, amt, y0) { // Streifen des fertigen Frames seitlich verschieben (nur unterhalb von y0, nie in der Menüleiste)
  const st = _pfx; const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  if (!st || amt <= 0 || part || !c || !c.canvas) return;
  if (!st.gltSnap) { st.gltSnap = document.createElement('canvas'); st.gltSnap.width = W; st.gltSnap.height = H; }
  const snap = st.gltSnap, sc = snap.getContext('2d'), top = Math.max(PFX_TOP, y0); if (!sc || top >= H - 1) return;
  sc.clearRect(0, 0, W, H); sc.drawImage(c.canvas, 0, 0);
  const rnd = pfxRng(pfxTick(t, 10) * 131 + 7), n = Math.round(1 + amt * 7);
  for (let i = 0; i < n; i++) {
    const h = 1 + Math.floor(rnd() * (2 + amt * 5)), room = H - top - h; if (room <= 0) continue;
    const y = top + Math.floor(rnd() * room), dx = (rnd() < 0.5 ? -1 : 1) * (1 + Math.floor(rnd() * (2 + amt * 14)));
    c.clearRect(0, y, W, h); c.drawImage(snap, 0, y, W, h, dx, y, W, h); c.drawImage(snap, 0, y, W, h, dx + (dx > 0 ? -W : W), y, W, h); // Wrap-around
  }
}
function pfxGltNoise(c, t, amt, y0) { // Rausch-Pixel und kurze farbige Zeilenreste
  if (amt <= 0.2) return;
  const rnd = pfxRng(pfxTick(t, 12) * 53 + 11), cols = ['C', 'p', 'y', 'w', 'G', 'u'], top = Math.max(PFX_TOP, y0), n = Math.round(amt * 34);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rnd() * W), y = top + Math.floor(rnd() * (H - top)), w = 1 + Math.floor(rnd() * (1 + amt * 3));
    pfxRect(c, x, y, Math.min(w, W - x), 1, cols[Math.floor(rnd() * cols.length)]);
  }
}
function pfxGltGhost(c, t, amt, a) { // Geisterkanten: Cyan links, Pink rechts – falsche Farbkanäle am Pixelmon
  if (amt < 0.45 || !a) return;
  const rnd = pfxRng(pfxTick(t, 12) * 29 + 3), off = 1 + Math.floor(amt * 2);
  for (let y = Math.max(PFX_TOP, Math.round(a.top)); y <= Math.round(a.feet); y += 2) {
    if (rnd() < 0.35) continue;
    const l = clamp(Math.round(a.left) - off - Math.floor(rnd() * 2), 0, W - 1), r = clamp(Math.round(a.right) + off + Math.floor(rnd() * 2), 0, W - 1);
    pfxPx(c, l, y, 'C'); pfxPx(c, r, y, 'p'); if (rnd() < 0.4) pfxPx(c, clamp(l - 1, 0, W - 1), y, 'C');
  }
}
function pfxGltCrash(c, t) { // Absturzfenster, solange das Bild hängt
  pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, 'k', 1, 0);
  const x = 19, y = 12; pfxRect(c, x, y, 42, 14, 'w'); pfxRect(c, x + 1, y + 1, 40, 12, 'b');
  pfxText(c, 'ERROR 404', x + 3, y + 2, 'w', null);
  const dots = '.'.repeat(1 + pfxTick(t, 3) % 3);
  pfxText(c, 'REBOOT' + dots, x + 3, y + 8, 'Y', null);
}
PFX_DEFS['glitch'] = {
  dur: PFX_GLT.dur, line: 'Was war DAS denn?! 🤯', endAnim: 'happy',
  pose(t) {
    const P = PFX_GLT, amt = pfxGltAmt(t);
    if (t >= P.freeze && t < P.reboot) return {};                                  // eingefroren
    if (t >= P.clean) { const h = pfxHops(t, P.clean + 0.1, 2, 0.4, 2); return { dy: -Math.round(h.air), mood: 'happy', armsUp: h.air > 0 }; }
    const r = pfxRng(pfxTick(t, 12) * 17 + 5);
    return { dx: amt > 0.4 ? Math.round((r() - 0.5) * 2 * amt * 2) : 0, dy: amt > 0.7 && r() < 0.2 ? -1 : 0, squash: amt > 0.6 && r() < 0.15 ? 1 : 0 };
  },
  face(t) {
    const P = PFX_GLT, amt = pfxGltAmt(t), r = pfxRng(pfxTick(t, 12) * 23 + 9);
    if (t < 0.4) return {};
    if (t < P.grow) return { gazeX: pfxTick(t, 4) % 2 ? 1 : -1, mouth: 'o', mouthOpen: 1 };
    if (t < P.peak) return { mouth: 'o', mouthOpen: amt > 0.6 ? 2 : 1, gazeX: Math.round(r() * 2 - 1), wink: r() < 0.2 ? 1 : 0 };
    if (t < P.freeze) return { mouth: 'wide', mouthOpen: 2, lid: r() < 0.25 ? 0.5 : 0, gazeX: r() < 0.5 ? -1 : 1 };
    if (t < P.reboot) return { mouth: 'o', mouthOpen: 1, gazeY: 0, lid: 0 };
    if (t < P.clean) return { lid: t < P.reboot + 0.6 ? 0.9 : 0, mouth: 'smile' };
    return { mouth: 'grin', cheek: 2 };
  },
  back(c, t, a) {
    const amt = pfxGltAmt(t);
    if (amt > 0.3) { // Dither-Blöcke hinter dem Pixelmon
      const rnd = pfxRng(pfxTick(t, 8) * 41 + 13), cols = ['C', 'p', 'y', 'u', 'G'], tk = pfxTick(t, 8) % 2;
      for (let i = 0, n = Math.round(amt * 4); i < n; i++) { const w = 4 + Math.floor(rnd() * 12), x = Math.floor(rnd() * (W - w)), y = PFX_TOP + Math.floor(rnd() * (H - 16)); pfxDither(c, x, y, w, 1 + Math.floor(rnd() * 3), cols[Math.floor(rnd() * cols.length)], 2, tk); }
    }
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const P = PFX_GLT, st = _pfx; if (!st) return;
    if (st.gltSaid == null) st.gltSaid = 0;
    while (st.gltSaid < PFX_GLT_SAY.length && t >= PFX_GLT_SAY[st.gltSaid][0]) { // Sätze nacheinander
      const [, txt, len] = PFX_GLT_SAY[st.gltSaid]; petSay([txt, null], true);
      if (typeof _say !== 'undefined') { _say.text = petVoice(txt); _say.until = now() + Math.round(len * 1000); showBubble(); } st.gltSaid++;
    }
    const amt = pfxGltAmt(t), sweep = pfxGltSweepY(t);
    if (t >= P.freeze && t < P.reboot) { pfxGltSlices(c, P.freeze - 0.01, 0.6, PFX_TOP); pfxGltCrash(c, t); return; } // Standbild: fest verschobene Streifen + Absturzfenster
    pfxGltSlices(c, t, amt, sweep);
    pfxGltGhost(c, t, amt, a);
    pfxGltNoise(c, t, amt, sweep);
    if (t >= P.grow && t < P.freeze) { // Fehlertexte flackern
      const k = pfxTick(t, 6), rnd = pfxRng(k * 7 + 1);
      if (k % 3) pfxText(c, 'FEHLER', 3, 12, 'r', 'k');
      if (t >= P.peak && k % 2) pfxText(c, 'REALITY', 4 + Math.floor(rnd() * 5), H - 8, 'w', 'k');
    }
    if (t >= P.reboot && t < P.clean) { // Neustart-Balken läuft von oben nach unten
      pfxRect(c, 0, clamp(sweep, 10, H - 1), W, 1, 'w'); pfxDither(c, 0, clamp(sweep - 2, 10, H - 1), W, 2, 'C', 2, pfxTick(t, 12) % 2);
      pfxText(c, 'REBOOT' + '.'.repeat(1 + pfxTick(t, 4) % 3), 3, 12, 'g', 'k');
    }
    if (t >= P.clean + 0.1 && t < P.clean + 0.8) pfxSfBurst(c, Math.round(a.ox), Math.max(12, Math.round(a.top - 2)), (t - P.clean - 0.1) / 0.7, false);
  }
};

/* ===================== 📺 Fernsehabend (fx-tv) =====================
   Ausnahme von „kein DOM“ (wie Zauberspiegel/Knabbern): Das Video soll möglichst ORIGINAL laufen, also nicht gepixelt. Deshalb liegt ein Overlay
   mit <video> im #lcdslot (wie der BSOD). Ablauf: Pixel-Fernbedienung drückt „An“ (IR-Pünktchen) → Bildröhren-Einschalten → Fernseher mit Holzrahmen
   füllt das ganze Display, Video läuft komplett (Rahmen passt sich dem Videoformat an: Fenster = größtmögliches Rechteck im Seitenverhältnis des Videos,
   mittig) → Bildpunkt-Ausschalten → Pixelmon ist wieder da. Das Video hat keinen Ton: leises Rauschen/Knistern entsteht live (Web Audio, hängt an der
   Ton-Einstellung). Antippen schaltet früher aus. Fehlt die Datei: „KEIN SIGNAL“.
   MEHRERE VIDEOS („Sender“): Jede .mp4 in `src/media/tv/` bettet build.js als <script class="mediaTv" data-tv="NAME"> in die index.html ein
   (NAME = Dateiname ohne .mp4). Bei jedem Einschalten läuft ein anderes Video als beim letzten Mal. Titel und Sätze des Pixelmons je Video stehen
   in PFX_TV_SHOWS[NAME]; fehlt dort ein Eintrag, gelten die Standard-Sätze (PFX_TV_DEFAULT). Neues Video: Datei ablegen (+ optional Eintrag), fertig.
   Gezielt testen (Konsole, DEV): pfxTvPlay('NAME').
   Das Overlay (+ Rauschen) räumt `cleanup` weg (Esc, ■, Tab-Wechsel, Ende). */
const PFX_TV = { dir: 'media/tv/', press: 1.6, on: 2.6, delay: 0.5, fallback: 4.5, offAnim: 1.3, area: { x: 3, y: 7, w: 66, h: 50 }, dur: 50 };
const PFX_TV_REMOTE = ['..kkk..', '.kkrkk.', '.kkkkk.', '.kwkwk.', '.kkkkk.', '.kgkbk.', '.kkkkk.', '.kskwk.', '.kkkkk.', '.ksksk.', '.kkkkk.', '..kkk..'];
function pfxTvHole(ar) { // Bildfenster im 80×64-Raster passend zum Videoformat (ar = Breite/Höhe): größtmöglich in der Röhrenfläche, gerade Maße, mittig. 4:3 → 66×50
  const A = PFX_TV.area; ar = ar > 0.5 && ar < 3 ? ar : 4 / 3;
  let w = A.w, h = Math.round(w / ar); if (h > A.h) { h = A.h; w = Math.round(h * ar); }
  w -= w % 2; h -= h % 2; return { x: A.x + Math.round((A.w - w) / 2), y: A.y + Math.round((A.h - h) / 2), w, h };
}
function pfxTvBox(el, hz) { // Video-Box 1 Zelle größer als das Fenster: sie liegt UNTER dem Rahmen, so kann zwischen Rahmen und Bild nie eine Lücke entstehen
  el.style.left = ((hz.x - 1) / W * 100) + '%'; el.style.top = ((hz.y - 1) / H * 100) + '%'; el.style.width = ((hz.w + 2) / W * 100) + '%'; el.style.height = ((hz.h + 2) / H * 100) + '%';
}
function pfxTvFrame(cv, hz) { // Röhrenfernseher füllt das GANZE Display (80×64): dunkler Kunststoff-Rahmen, Bildfenster links, rechts Bedienleiste (Drehknöpfe, Tasten, Lautsprecher, LED)
  const x = cv.getContext('2d'); if (!x) return; x.clearRect(0, 0, W, H);
  const A = PFX_TV.area, body = '#34343f', hi = '#5a5a6a', lo = '#1c1c24', glass = '#0b0b10';
  pfxRect(x, 0, 0, W, H, body);
  const rnd = pfxRng(5); for (let i = 0; i < 80; i++) pfxPx(x, 1 + Math.floor(rnd() * 78), 1 + Math.floor(rnd() * 62), i % 2 ? '#3d3d49' : '#2c2c36'); // Kunststoff-Körnung
  pfxRect(x, 0, 0, W, 1, hi); pfxRect(x, 0, 0, 1, H, hi); pfxRect(x, 0, H - 1, W, 1, lo); pfxRect(x, W - 1, 0, 1, H, lo); // Lichtkante oben/links, Schatten unten/rechts
  pfxRect(x, A.x, A.y, A.w, A.h, glass);                                                              // Röhrenfläche (nur bei anderem Videoformat bleibt ein dunkler Rest)
  pfxRect(x, A.x - 1, A.y - 1, A.w + 2, 1, lo); pfxRect(x, A.x - 1, A.y - 1, 1, A.h + 2, lo); pfxRect(x, A.x - 1, A.y + A.h, A.w + 2, 1, hi); pfxRect(x, A.x + A.w, A.y - 1, 1, A.h + 2, hi); // eingelassene Kante
  x.clearRect(hz.x, hz.y, hz.w, hz.h);                                                                // Fenster ausstanzen: eckig wie der Rahmen, keine Lücken an den Ecken
  pfxRect(x, 70, 3, 1, 58, lo); pfxRect(x, 71, 3, 1, 58, hi);                                         // Rille vor der Bedienleiste
  for (const cy of [11, 22]) { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const d = dx * dx + dy * dy; if (d <= 10) pfxPx(x, 75 + dx, cy + dy, d >= 7 ? hi : '#9a9aa8'); } pfxPx(x, 75, cy - 1, lo); pfxPx(x, 76, cy - 2, lo); } // zwei Drehknöpfe
  for (const by of [31, 34, 37]) { pfxRect(x, 73, by, 5, 2, '#22222c'); pfxRect(x, 73, by, 5, 1, '#4a4a5a'); }  // Tasten
  for (let by = 43; by <= 53; by += 2) pfxRect(x, 73, by, 5, 1, lo);                                  // Lautsprecher
  pfxPx(x, 75, 58, 'r');                                                                               // Betriebs-LED
}
// Senderliste: Schlüssel = Dateiname in src/media/tv/ ohne .mp4. hi = Satz beim Einschalten, after = Satz nach dem Ausschalten, line = Schlusssatz.
const PFX_TV_SHOWS = {
  spazieren: { title: 'Spazieren mit Hund', hi: 'Fernsehzeit! 📺', after: 'Spazieren mit Hund – wie schön! 🐕', line: 'Das war ein schöner Spaziergang! 🐕' }
};
const PFX_TV_DEFAULT = { title: '', hi: 'Fernsehzeit! 📺', after: 'Das war spannend! 📺', line: 'Schönes Fernsehprogramm heute! 📺' };
let _pfxTvLast = null, _pfxTvWant = null;
function pfxTvChannels() { return [...document.querySelectorAll('script.mediaTv[data-tv]')].map(e => e.dataset.tv); } // eingebettete Videos
function pfxTvPick() { // gewünschter Sender (pfxTvPlay) oder zufällig – aber nie zweimal hintereinander derselbe
  const all = pfxTvChannels(), want = _pfxTvWant; _pfxTvWant = null; if (!all.length) return null;
  if (want && all.includes(want)) return (_pfxTvLast = want);
  const pool = all.length > 1 ? all.filter(id => id !== _pfxTvLast) : all;
  return (_pfxTvLast = pool[Math.floor(Math.random() * pool.length)]);
}
function pfxTvShow(id) { return Object.assign({}, PFX_TV_DEFAULT, (id && PFX_TV_SHOWS[id]) || null); }
function pfxTvPlay(id) { _pfxTvWant = id || null; return pfxStart('fx-tv'); } // DEV/Konsole: bestimmtes Video zeigen
function pfxTvState() { const st = _pfx; if (!st) return null; if (!st.tv) { const ch = pfxTvPick(); st.line = pfxTvShow(ch).line; st.tv = { ch, show: pfxTvShow(ch), ov: null, scr: null, v: null, fr: null, hole: null, said: {}, started: false, vt0: 0, offAt: null, offDone: null, off: false, done: null, fail: false, tap: false, resume: false, crk: -1, snd1: 0, snd2: 0 }; } return st.tv; }
// v3.160: Solange der Fernseher läuft (Bild an bis Bildpunkt aus), gehört das Display dem Video: keine Sprechblasen darüber.
// Vorher legten sich Meldungen aus dem Hintergrund (Bedürfnisse, Wetter, Quest-Sprüche …) als Blase mitten ins Video.
function pfxTvBusy() { const st = typeof _pfx !== 'undefined' && _pfx, T = st && st.id === 'fx-tv' && st.tv; return !!(T && T.ov && T.done == null); }
function pfxTvClearBubble() { if (typeof _say !== 'undefined') _say.until = 0; const b = document.querySelector('#lcdslot .petbub'); if (b) b.remove(); }
function pfxTvSay(txt, len) { petSay([txt, null], true); if (typeof _say !== 'undefined') { _say.text = petVoice(txt); _say.until = now() + Math.round(len * 1000); showBubble(); } }
function pfxTvSnd(kind) { // Geräusche live erzeugt (Web Audio), nur bei eingeschaltetem Ton
  if (!S.settings.sound || S.settings.mute || !audio()) return;
  if (kind === 'click') { tone(1800, 0.02, 'square', 0, sfxGain, 0.12); noise(0.02, 0, 0.1); }
  else if (kind === 'on') { noise(0.14, 0, 0.22); tone(2200, 0.3, 'sine', 0.04, sfxGain, 0.05, -1700); tone(90, 0.25, 'sine', 0, sfxGain, 0.2); }
  else if (kind === 'off') { tone(1100, 0.32, 'sine', 0, sfxGain, 0.1, -1000); noise(0.06, 0.3, 0.18); }
  else if (kind === 'crackle') noise(0.012, 0, 0.06);
}
function pfxTvHum(st, on) { // leises, gleichmäßiges Fernseh-Rauschen (gefilterte Rauschschleife), weich ein-/ausgeblendet
  if (on) {
    if (st.tvHum || !S.settings.sound || S.settings.mute || !audio()) return;
    const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = AC.createBufferSource(), hp = AC.createBiquadFilter(), lp = AC.createBiquadFilter(), g = AC.createGain(), n = AC.currentTime;
    src.buffer = buf; src.loop = true; hp.type = 'highpass'; hp.frequency.value = 1200; lp.type = 'lowpass'; lp.frequency.value = 6000;
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(0.04, n + 0.6);
    src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(sfxGain); src.start(); st.tvHum = { src, g };
  } else if (st.tvHum) {
    const h = st.tvHum; st.tvHum = null;
    try { const n = AC.currentTime; h.g.gain.cancelScheduledValues(n); h.g.gain.setValueAtTime(h.g.gain.value, n); h.g.gain.linearRampToValueAtTime(0, n + 0.25); h.src.stop(n + 0.3); } catch (e) { logErr('pfx:tv:hum', e); }
  }
}
function pfxTvNoSignal(T) { // Datei fehlt/nicht abspielbar: flackerndes, leicht sandiges Rauschen + blinkendes „KEIN SIGNAL“
  if (!T.scr || T.snow) return;
  const d = document.createElement('div'), cv = document.createElement('canvas'), tx = document.createElement('span'); d.className = 'tvnosig'; cv.width = 96; cv.height = 72; tx.textContent = 'KEIN SIGNAL';
  d.appendChild(cv); d.appendChild(tx); T.scr.appendChild(d);
  const cx = cv.getContext('2d'); T.snow = { cx, id: cx ? cx.createImageData(96, 72) : null, k: -1 };
}
function pfxTvSnow(T, t) { // alle 1/14 s neue Körnung, warm-sandig getönt, Helligkeit schwankt leicht
  const sn = T.snow; if (!sn || !sn.id) return; const red = typeof pfxReduced === 'function' && pfxReduced(); const tv = red && (red.all || red.tv); const k = tv ? 0 : pfxTick(t, 14); if (k === sn.k) return; sn.k = k;
  const d = sn.id.data, fl = 0.85 + Math.random() * 0.3;
  for (let i = 0; i < d.length; i += 4) { const v = (35 + Math.random() * 170) * fl; d[i] = Math.min(255, v); d[i + 1] = Math.min(255, v * 0.94); d[i + 2] = Math.min(255, v * 0.78); d[i + 3] = 255; }
  sn.cx.putImageData(sn.id, 0, 0);
}
function pfxTvPrep(T) { // Video steckt als Base64 in der index.html (<script class="mediaTv" data-tv="NAME">) → Blob-URL; fehlt es, wird media/tv/NAME.mp4 versucht
  if (T.prep) return; T.prep = 1;
  const el = T.ch ? document.querySelector('script.mediaTv[data-tv="' + T.ch + '"]') : null, txt = el ? (el.textContent || '').trim() : '';
  if (!txt || typeof fetch !== 'function') { T.prepDone = true; return; }
  fetch('data:video/mp4;base64,' + txt).then(r => r.blob()).then(b => { T.url = URL.createObjectURL(b); }).catch(e => logErr('pfx:tv:blob', e)).then(() => { T.prepDone = true; });
}
function pfxTvMount(st, T) {
  const box = document.querySelector('#lcdslot'); if (!box) return false;
  if (!T.ov) {
    const ov = document.createElement('div'), scr = document.createElement('div'), v = document.createElement('video'), sc = document.createElement('div'), fr = document.createElement('canvas'), hz = pfxTvHole(4 / 3);
    ov.className = 'fxtv'; const red = typeof pfxReduced === 'function' && pfxReduced(); const tv = red && (red.all || red.tv); scr.className = 'tvscr' + (tv ? '' : ' on'); sc.className = 'tvscan'; fr.className = 'tvframe'; fr.width = W; fr.height = H;
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.loop = false; v.disablePictureInPicture = true;
    v.addEventListener('loadedmetadata', () => { if (T.v !== v || !(v.videoWidth > 0 && v.videoHeight > 0)) return; T.hole = pfxTvHole(v.videoWidth / v.videoHeight); pfxTvBox(scr, T.hole); pfxTvFrame(fr, T.hole); }); // Rahmen an das Videoformat anpassen
    v.addEventListener('error', () => { if (T.v !== v) return; T.fail = true; pfxTvNoSignal(T); });
    v.src = T.url || PFX_TV.dir + (T.ch || 'kein-video') + '.mp4'; // ohne Video → Ladefehler → „KEIN SIGNAL“
    scr.appendChild(v); scr.appendChild(sc); ov.appendChild(scr); ov.appendChild(fr);
    ov.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); T.tap = true; }); // Antippen = früher ausschalten (und nicht das Pixelmon streicheln)
    pfxTvBox(scr, hz); pfxTvFrame(fr, hz); Object.assign(T, { ov, scr, v, fr, hole: hz });
  } else if (T.ov.parentNode !== box) T.resume = true; // Ansicht wurde neu gebaut: Video nach dem Umhängen weiterspielen
  if (T.ov.parentNode !== box) { box.appendChild(T.ov); pfxTvClearBubble(); } // v3.160: eine gerade offene Blase verschwindet, wenn das Bild angeht
  return true;
}
function pfxTvUnmount(T) {
  const v = T.v, ov = T.ov; T.v = null; T.ov = null; T.scr = null; T.snow = null;
  if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { logErr('pfx:tv:video', e); } }
  if (ov) ov.remove();
  if (T.url) { try { URL.revokeObjectURL(T.url); } catch (e) { logErr('pfx:tv:url', e); } T.url = ''; }
}
function pfxTvRemote(c, t) { // Fernbedienung gleitet herein, „An“-Taste blinkt, IR-Pünktchen fliegen zum Display
  const P = PFX_TV, a = _pfx && _pfx.anchor; if (!a) return;
  const slide = Math.max(0, 1 - t / 0.8), x = clamp(Math.round(a.right + 2 + slide * 14), 0, W - 8), y = clamp(Math.round(a.hand - 9 + slide * 12), 10, H - 13), press = t >= P.press;
  pfxSpr(c, PFX_TV_REMOTE, x, y);
  if (press) {
    pfxPx(c, x + 3, y + 1, pfxTick(t, 8) % 2 ? 'w' : 'r');
    for (let i = 0; i < 6; i++) { const u = ((t - P.press) * 1.8 + i / 6) % 1, ex = x + 3, ey = y - 1; pfxPx(c, Math.round(ex + (40 - ex) * u), Math.round(ey + (11 - ey) * u), i % 2 ? 'Y' : 'y'); }
  }
}
function pfxTvRun(st, T, t) { // ab „An“: Overlay, Video, Rauschen, Ausschalten
  const P = PFX_TV; if (T.done != null) return;
  if (!T.prepDone && t < P.on + 2) return; // Video wird noch aus der Seite entpackt (meist längst fertig)
  if (!pfxTvMount(st, T)) T.fail = true;
  if (!T.snd2) { T.snd2 = 1; pfxTvSnd('on'); }
  if (T.fail && T.offAt == null) T.offAt = t + P.fallback;
  if (T.ov && !T.started && t >= P.on + P.delay) { T.started = true; T.vt0 = t; pfxTvHum(st, true); const pr = T.v.play(); if (pr && pr.catch) pr.catch(() => { T.fail = true; pfxTvNoSignal(T); }); }
  if (T.started && T.resume && !T.off && T.v) { T.resume = false; if (T.v.paused && !T.v.ended) { const pr = T.v.play(); if (pr && pr.catch) pr.catch(() => {}); } }
  if (T.started && T.offAt == null && T.v) {
    const v = T.v;
    if (v.ended || (v.duration > 0 && v.currentTime >= v.duration - 0.05)) T.offAt = t + 0.15;                 // Video zu Ende
    else if (t - T.vt0 > 6 && v.readyState < 2) { T.fail = true; pfxTvNoSignal(T); }                            // lädt nicht
    else if (t - T.vt0 > (v.duration || 60) + 4) T.offAt = t;                                                    // Sicherheitsnetz
  }
  if (T.snow) pfxTvSnow(T, t);
  if (T.tap && (T.offAt == null || T.offAt > t)) T.offAt = t; // Antippen schaltet sofort aus (auch bei „KEIN SIGNAL“)
  if (T.scr && T.scr.classList.contains('on') && t > P.on + 1.6) T.scr.classList.remove('on'); // Einschalt-Animation fertig (kein Neustart beim Umhängen)
  if (T.started && !T.off) { const k = pfxTick(t, 2); if (k !== T.crk) { T.crk = k; if (Math.random() < 0.35) pfxTvSnd('crackle'); } } // seltenes Knistern
  if (T.offAt != null && t >= T.offAt && !T.off) {
    T.off = true; T.offDone = t + P.offAnim; pfxTvHum(st, false); pfxTvSnd('off');
    if (T.v) T.v.pause();
    if (T.scr) { T.scr.classList.remove('on'); T.scr.classList.add('off'); }
    if (T.ov) { const dot = document.createElement('div'), hz = T.hole || pfxTvHole(4 / 3); dot.className = 'tvdot'; dot.style.left = ((hz.x + hz.w / 2) / W * 100) + '%'; dot.style.top = ((hz.y + hz.h / 2) / H * 100) + '%'; T.ov.insertBefore(dot, T.fr); }
  }
  if (T.off && t >= T.offDone) { pfxTvUnmount(T); T.done = t; st.dur = (t + 1.6) * 1000; } // Pixelmon ist zurück, kurz danach Ende
}
PFX_DEFS['fx-tv'] = {
  dur: PFX_TV.dur, line: PFX_TV_DEFAULT.line, endAnim: 'happy', // Schlusssatz je Video: st.line (pfxTvState)
  pose(t) {
    const T = _pfx && _pfx.tv, P = PFX_TV;
    if (T && T.done != null && t >= T.done) { const h = pfxHops(t, T.done + 0.15, 2, 0.4, 2); return { dy: -Math.round(h.air), mood: 'happy', armsUp: h.air > 0 }; }
    return { armR: t >= P.press && t < P.on ? 1.2 + (pfxTick(t, 8) % 2) * 0.1 : 1, nod: -1 };
  },
  face(t) {
    const T = _pfx && _pfx.tv, P = PFX_TV;
    if (T && T.done != null && t >= T.done) return { mouth: 'grin', cheek: 2 };
    if (t < P.press) return { mouth: 'smile', gazeX: -1, gazeY: -1 };
    if (t < P.on) return { mouth: 'o', mouthOpen: 1, gazeY: -1 };
    return { mouth: 'smile', cheek: 1 };
  },
  back(c, t, a) { pfxBackShadow(c, t, a); },
  front(c, t, a) {
    const st = _pfx, T = pfxTvState(), P = PFX_TV; if (!st || !T) return;
    st.anchor = a; pfxTvPrep(T);
    if (t >= 0.5 && !T.said.a) { T.said.a = 1; pfxTvSay(T.show.hi, 1.6); }
    if (t >= P.press && !T.snd1) { T.snd1 = 1; pfxTvSnd('click'); }
    if (t < P.on) pfxTvRemote(c, t);
    else pfxTvRun(st, T, t);
    if (T.done != null && t >= T.done + 0.1 && !T.said.b) { T.said.b = 1; pfxTvSay(T.show.after, 1.8); }
  },
  cleanup(st) { const T = st.tv; pfxTvHum(st, false); if (T) pfxTvUnmount(T); }
};
