// Erzeugt die Pixelgitter aller Wesen direkt aus dem App-Code (Aufruf: node extract-gitter.js, Ergebnis: pixelmon-gitter.json).
// Der App-Code ist hier eingebettet (Stand v3.300); bei Aenderungen an Wesen neu erzeugen.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)); const OUT="#1a1030";
/* ================= MONSTER-LINIEN & AUSSEHEN ================= */
const LINES = {
  glut:     {name:'Drache',        elem:'Feuer',    base:'#e8503a', belly:'#ffd9a0', acc:'#ffcf3f', shiny:'#3fc4a0', egg:['#fff1e0','#e8503a'], desc:'Vom Knubbel-Drachen mit Flammenschwänzchen zum geflügelten Feuerdrachen mit Krone aus Flammen.'},
  welle:    {name:'Qualle',        elem:'Meer',     base:'#ff8fd0', belly:'#ffe6f5', acc:'#7ae0ff', shiny:'#9b8cff', egg:['#fdeaff','#ff8fd0'], desc:'Eine schwebende Leuchtqualle – mit jeder Stufe mehr Tentakel, Leuchtpunkte und eine zweite Glocke.'},
  spross:   {name:'Pilzwesen',     elem:'Wald',     base:'#e8d8b8', belly:'#fff6e6', acc:'#e83a3a', shiny:'#7a5cff', egg:['#fff6e6','#e83a3a'], desc:'Ein Fliegenpilz-Wesen: Hut, Lamellen, Moos und Sporen – später leuchten die Punkte.'},
  funke:    {name:'Alien',         elem:'Weltall',  base:'#6fe0a0', belly:'#e6fff2', acc:'#ff4fd8', shiny:'#ffb84f', egg:['#e6fff2','#6fe0a0'], desc:'Ein kleines Alien mit Antennen – bekommt ein drittes Auge, Glashelm, vier Arme und ein eigenes UFO.'},
  schatten: {name:'Geist',         elem:'Geister',  base:'#eef0ff', belly:'#ffffff', acc:'#7ae0ff', shiny:'#ffd6f2', egg:['#f4f2ff','#9a8cff'], desc:'Ein verspieltes Gespenst mit Irrlichtern – wird mit jeder Stufe größer, durchsichtiger und geheimnisvoller.'},
  kristall: {name:'Kristallwesen', elem:'Kristall', base:'#a98cff', belly:'#e6dcff', acc:'#5ce1e6', shiny:'#ff7ab8', egg:['#efe8ff','#a98cff'], desc:'Ein Edelstein-Kiesel, der zum Steingolem mit leuchtendem Kern, Kristallkrone und Splitterflügeln wird.'},
};
/* v3.168: deutlich mehr Auswahl (Körper 48, Augen 28) + freier Farbwähler im Aussehen-Fenster (look.col / look.eye = beliebiges #rrggbb).
   Augenfarben sind bewusst kräftig und weit auseinander – die Augen sind nur wenige Pixel groß, dunkle Töne sahen alle gleich aus. */
/* ================= PIXEL ENGINE ================= */
let _devPetPose = null;
let LCD_MODE = false, LCD_PAL = null;
const lumCache = {};
function hexRGB(h) { h = h.replace('#',''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function C(hex) {
  if (!LCD_MODE || !hex) return hex;
  const key = hex + LCD_PAL.join();
  if (lumCache[key]) return lumCache[key];
  const [r, g, b] = hexRGB(hex); const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const i = l < 0.22 ? 0 : l < 0.48 ? 1 : l < 0.78 ? 2 : 3;
  return lumCache[key] = LCD_PAL[i];
}
function shade(hex, f) { const [r, g, b] = hexRGB(hex); const m = v => clamp(Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f), 0, 255); return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
const P = (ctx, x, y, c) => { ctx.fillStyle = C(c); ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
const R = (ctx, x, y, w, h, c) => { ctx.fillStyle = C(c); ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function drawSpr(ctx, name, x, y, cols = [], scale = 1, flip = false) {
  const s = SPR[name]; if (!s) return;
  const map = {k: OUT, w: '#ffffff', '1': cols[0] || '#ff5ca8', '2': cols[1] || cols[0] || '#ffcf3f', '3': cols[2] || '#ffcf3f', '4': cols[3] || '#3fb950'};
  for (let j = 0; j < s.length; j++) for (let i = 0; i < s[j].length; i++) {
    const ch = s[j][i]; if (ch === '.') continue;
    const xx = flip ? (s[j].length - 1 - i) : i;
    ctx.fillStyle = C(map[ch]); ctx.fillRect(x + xx * scale, y + j * scale, scale, scale);
  }
}
const _iconCache = new Map();
function iconCanvas(name, cols, size = 10, scale = 3) {
  if (SPR[name]) size = Math.max(size, SPR[name].length, ...SPR[name].map(r => r.length));
  const key = name + '|' + (cols || []).join(',') + '|' + size + '|' + scale; const hit = _iconCache.get(key); if (hit) return hit;
  const cv0 = _iconCanvas(name, cols, size, scale); _iconCache.set(key, cv0); return cv0;
}
function _iconCanvas(name, cols, size, scale) {
  const cv = document.createElement('canvas'); cv.width = size * scale; cv.height = size * scale;
  const ctx = cv.getContext('2d'); const old = LCD_MODE; LCD_MODE = false;
  drawSpr(ctx, name, 0, 0, cols, scale); LCD_MODE = old; return cv;
}
class PixBuf {
  constructor() { this.m = new Map(); }
  set(x, y, c) { if (c) this.m.set(Math.round(x) + ',' + Math.round(y), c); }
  has(x, y) { return this.m.has(Math.round(x) + ',' + Math.round(y)); }
  del(x, y) { this.m.delete(Math.round(x) + ',' + Math.round(y)); }
  ell(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x - cx) / (rx + .35), dy = (y - cy) / (ry + .35); if (dx * dx + dy * dy <= 1) this.set(x, y, c); } }
  // ellipse with soft pixel shading: highlight top-left, shadow bottom-right
  ellS(cx, cy, rx, ry, base, dark, light) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / (rx + .35), dy = (y - cy) / (ry + .35); const d = dx * dx + dy * dy; if (d > 1) continue;
      let c = base;
      if (dy > 0.5 || (dx > 0.55 && dy > 0.05) || (d > 0.78 && dy > 0.2)) c = dark;
      if (light && dx < -0.22 && dx > -0.62 && dy < -0.38 && dy > -0.78) c = light;
      this.set(x, y, c);
    }
  }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  tri(x, y, w, h, c, dir = 'up') {
    for (let j = 0; j < h; j++) { const half = Math.max(0, Math.round((w / 2) * (1 - j / h))); for (let i = -half; i <= half; i++) { if (dir === 'up') this.set(x + i, y - j, c); else if (dir === 'down') this.set(x + i, y + j, c); else if (dir === 'left') this.set(x - j, y + i, c); else this.set(x + j, y + i, c); } }
  }
  line(x0, y0, x1, y1, c, w = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; this.set(x, y, c); if (w > 1) { this.set(x + 1, y, c); this.set(x, y + 1, c); } } }
  outline(c) { const add = []; for (const k of this.m.keys()) { const [x, y] = k.split(',').map(Number); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (!this.m.has((x + dx) + ',' + (y + dy))) add.push([x + dx, y + dy]); } add.forEach(([x, y]) => this.set(x, y, c)); return this; }
  draw(ctx, ox, oy) { for (const [k, c] of this.m) { const i = k.indexOf(','); ctx.fillStyle = C(c); ctx.fillRect(ox + +k.slice(0, i), oy + +k.slice(i + 1), 1, 1); } }
  merge(o) { for (const [k, c] of o.m) this.m.set(k, c); return this; }
}

/* ================= MONSTER ================= */
function monsterGeo(stage) {
  const s = Math.max(1, stage);
  if (s <= 3) {
    const r = [0, 7, 9, 10][s], ry = Math.round(r * 0.86), legs = s >= 2 ? 2 : 0;
    return {blob: true, s, rx: r, ry, hy: 0, brx: r, bry: ry, by: 0, legs, top: -ry, bottom: ry + legs, eyeX: Math.round(r * 0.42), eyeY: -Math.round(ry * 0.12), neckY: Math.round(ry * 0.5), armY: Math.round(ry * 0.25)};
  }
  const tall = s >= 6;
  const brx = Math.round(5 + s * 0.8), bry = Math.round(brx * (tall ? 0.92 : 0.78)), hrx = Math.round(6 + s * 0.66), hry = Math.round(hrx * 0.82);
  const hy = -Math.round(bry * 0.6 + hry * 0.7), legs = tall ? 3 + Math.floor((s - 6) / 2) : 2;
  return {blob: false, s, rx: hrx, ry: hry, hy, brx, bry, by: 0, legs, top: hy - hry, bottom: bry + legs, eyeX: Math.round(hrx * 0.42), eyeY: hy + Math.round(hry * 0.08), neckY: hy + hry - 1, armY: -Math.round(bry * 0.15)};
}
// v3.168: Augenfarbe, die fast so aussieht wie der Körper, wäre unsichtbar → dann etwas heller/dunkler zeichnen (Auswahl bleibt gespeichert)
function eyeVisible(eye, base) {
  const [r1, g1, b1] = hexRGB(eye), [r2, g2, b2] = hexRGB(base);
  if (Math.hypot(r1 - r2, g1 - g2, b1 - b2) >= 80) return eye;
  const lum = (0.299 * r2 + 0.587 * g2 + 0.114 * b2) / 255;
  return shade(eye, lum > 0.5 ? -0.6 : 0.6);
}
// Farbentwicklung je Stufe: Baby pastellig -> Erwachsen kräftig -> Legende mit Gold
function petColors(line, o, s) {
  const L = LINES[line] || LINES.glut; const look = o.look || {};
  let base = look.col || (o.shiny ? L.shiny : L.base);
  if (s <= 3) base = shade(base, 0.28); else if (s >= 7 && s <= 9) base = shade(base, -0.1);
  const okHex = h => typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h);
  if (look.col && !okHex(look.col)) base = (o.shiny ? L.shiny : L.base); // kaputter Wert aus einem alten Backup → Standardfarbe
  const belly = (look.col === '#ffffff') ? '#f0e8ff' : (s <= 3 ? shade(L.belly, 0.3) : L.belly);
  return {L, base, dark: shade(base, -0.26), deep: shade(base, -0.5), light: shade(base, 0.5), belly, bellyD: shade(belly, -0.12), acc: L.acc, gold: '#ffd23f', eye: okHex(look.eye) ? eyeVisible(look.eye, base) : '#1a1030', pat: look.pat || 'none', blush: look.blush !== false};
}
const EMBLEM = {
  glut: ['..#..', '.##..', '.###.', '#####', '.###.'], welle: ['..#..', '.###.', '#####', '#####', '.###.'],
  spross: ['...##', '..###', '.###.', '###..', '#....'], funke: ['..##.', '.##..', '####.', '..##.', '.##..'], schatten: ['.###.', '##...', '#....', '##...', '.###.'],
};
/* v3.257 Aussehen-Stufe (Wunsch von Andi): Das aktuelle Pixelmonster kann sich in einer schon erreichten Stufe zeigen
   (p.lookStage, 0 = Live-Form). Greift zentral beim Bauen/Zeichnen: Wird das AKTUELLE Pixelmonster in seiner Live-Stufe gezeichnet,
   kommt die gewählte Stufe heraus. Ausnahmen: Entwicklungs-Animation und -Fenster (_lookLive) zeigen immer die neue Form. */
let _lookLive = 0;
function lookStageFor(line, stage) {
  const p = typeof S !== 'undefined' && S ? S.pet : null;
  if (!p || _lookLive || !(p.lookStage > 0) || p.lookStage >= p.stage || line !== p.line || stage !== p.stage || p.dead) return stage;
  if (typeof anim !== 'undefined' && anim && anim.type === 'evolve') return stage;
  return p.lookStage;
}
function buildMonster(line, stage, o = {}) {
  stage = lookStageFor(line, stage);
  if (typeof SPECIES !== 'undefined' && SPECIES[line]) return buildSpecies(line, stage, o);
  const s = stage, g = monsterGeo(s), K = petColors(line, o, s); const f = o.frame || 0;
  const back = new PixBuf(), body = new PixBuf(), face = new PixBuf(), front = new PixBuf();
  const {rx, ry, hy, brx, bry} = g; const sq = o.squash || 0;
  const tailX = brx - 1, tailY = Math.round(bry * 0.35);
  /* ===== Hinterer Layer: Schwanz, Flügel, Mähne ===== */
  if (line === 'glut' && s >= 3) {
    const len = 2 + Math.floor(s * 0.9); const pts = []; for (let i = 0; i <= len; i++) pts.push([tailX + i, tailY - Math.round(Math.pow(i / len, 1.6) * (2 + s * 0.6))]);
    pts.forEach(([x, y], i) => { const th = i < len * 0.5 ? (s >= 6 ? 3 : 2) : (s >= 6 ? 2 : 1); for (let t = 0; t < th; t++) back.set(x, y + t, K.base); if (s >= 6 && i % 3 === 1) back.set(x, y - 1, K.acc); });
    const [fx, fy] = pts[pts.length - 1]; const fl = (f % 4 < 2) ? 0 : 1; const fs = s >= 10 ? 5 : s >= 6 ? 4 : 3;
    back.tri(fx + 1, fy, fs, fs + fl + 1, s >= 10 ? '#ff2ea8' : '#ff3d3d', 'up'); back.set(fx + 1, fy - 1, K.acc); back.set(fx + 1, fy - 2 - fl, '#ffe14f');
  }
  if (line === 'glut' && s >= 5) for (const sg of [-1, 1]) { const ww = 3 + Math.floor(s * 0.75), wy = -bry - (s >= 9 ? 3 : 1); for (let i = 0; i < ww; i++) { const hgt = Math.max(1, Math.round((ww - i) * (s >= 9 ? 1.15 : 0.9))); back.rect(sg * (brx - 2 + i), wy - hgt + 3 + (i % 3 === 2 ? 1 : 0), 1, hgt, i % 3 === 0 ? K.deep : shade(K.base, -0.12)); } if (s >= 9) { back.rect(sg * (brx + ww - 3), wy - 4, 1, 4, K.gold); } }
  if (line === 'welle' && s >= 3) { const ln = 2 + Math.floor(s / 1.6); back.tri(tailX, tailY, 4 + Math.floor(s / 2), ln, K.light, 'right'); back.line(tailX, tailY, tailX + ln - 1, tailY, K.base); if (s >= 7) back.line(tailX + 1, tailY - 2, tailX + ln - 2, tailY - 3, K.acc); }
  if (line === 'welle' && s >= 5) for (const sg of [-1, 1]) { const fw = 2 + Math.floor(s / 3); back.tri(sg * (brx - 1), -Math.round(bry * 0.2), 4 + Math.floor(s / 3), fw, s >= 8 ? K.acc : K.light, sg < 0 ? 'left' : 'right'); }
  if (line === 'spross' && s >= 2) { back.ell(-brx + 1, tailY, 1 + Math.floor(s / 3), 1 + Math.floor(s / 3), '#ffffff'); }
  if (line === 'spross' && s >= 6) for (let i = 0; i < 7; i++) { const an = Math.PI * (0.95 + i * 0.18); back.ell(Math.round(Math.cos(an) * (brx + 1)), Math.round(Math.sin(an) * (bry + 1)) - 1, 2, 1.5, i % 2 ? '#3fa83a' : '#2e8a2a'); }
  if (line === 'funke' && s >= 2) { const ln = 3 + Math.floor(s * 0.8); let x = tailX, y = tailY; for (let i = 0; i < ln; i++) { x++; if (i % 3 === 1) y--; back.set(x, y, '#3a3a4a'); if (s >= 6) back.set(x, y + 1, '#3a3a4a'); } back.rect(x + 1, y - 1, s >= 6 ? 4 : 3, 3, s >= 10 ? K.gold : '#c9c9d9'); back.set(x + (s >= 6 ? 5 : 4), y - 1, K.acc); back.set(x + (s >= 6 ? 5 : 4), y + 1, K.acc); }
  if (line === 'funke' && s >= 6) for (let i = -3; i <= 3; i++) back.tri(i * 3, -bry + 1, 3, 3 + (Math.abs(i) < 2 ? 2 : 0), K.acc, 'up');
  if (line === 'schatten') {
    if (s >= 2) { const pts = []; const ln = 3 + s; for (let i = 0; i <= ln; i++) pts.push([-brx + 1 - Math.round(i * 0.5), tailY - i]); pts.forEach(([x, y]) => { back.set(x, y, K.dark); if (s >= 6) back.set(x - 1, y, K.dark); }); const [ex, ey] = pts[pts.length - 1]; back.ell(ex, ey, s >= 6 ? 2 : 1, s >= 6 ? 2 : 1, K.acc); }
    if (s >= 5) for (const sg of [-1, 1]) { const ww = 4 + Math.floor(s * 0.8); for (let i = 0; i < ww; i++) { const hgt = Math.max(2, Math.round(3 + (ww - i) * (s >= 9 ? 0.85 : 0.6))); back.rect(sg * (brx - 1 + i), -bry - 1 - (s >= 9 ? 2 : 0) + (i % 3 === 2 ? 2 : 0), 1, hgt, i % 3 === 0 ? '#2a1a4a' : '#4a3270'); } }
    if (s >= 6) for (let i = -brx + 2; i < brx - 1; i += 2) back.tri(i, -bry + 1, 2, 3, K.belly, 'up');
  }
  /* ===== Beine ===== */
  if (g.legs) { const lx = Math.round(brx * 0.45), lw = s >= 6 ? 4 : 3;
    for (const sg of [-1, 1]) { const up = g.blob ? 0 : limbLeg(o, sg); const x0 = sg * lx - Math.floor(lw / 2);
      body.rect(x0, bry - 2 - up, lw, g.legs + 1, K.dark); body.rect(x0 - (sg < 0 ? 1 : 0), bry + g.legs - 2 - up, lw + 1, 1, K.deep);
      if (s >= 4) body.set(x0 + (sg < 0 ? 0 : lw - 1), bry + g.legs - 2 - up, K.light);
      if (s >= 6) { body.set(x0 - (sg < 0 ? 1 : 0), bry + g.legs - 1 - up, '#ffffff'); body.set(x0 + lw - (sg < 0 ? 1 : 0), bry + g.legs - 1 - up, '#ffffff'); } } }
  /* ===== Körper ===== */
  body.ellS(0, sq, brx + (sq ? 1 : 0), bry - sq, K.base, K.dark, g.blob ? K.light : null);
  if (s >= 2) { const bx = Math.round(brx * (g.blob ? 0.5 : 0.62)), byy = Math.round(bry * (g.blob ? 0.42 : 0.66)), bcy = Math.round(bry * (g.blob ? 0.38 : 0.18)) + sq;
    body.ellS(0, bcy, bx, byy, K.belly, K.bellyD, null);
    if (line === 'glut' && s >= 3) for (let y = bcy - byy + 2; y < bcy + byy; y += 2) for (let x = -bx + 1; x < bx; x++) if (body.m.get(Math.round(x) + ',' + Math.round(y)) === K.belly) body.set(x, y, K.bellyD);
    if (s >= 7) { const em = EMBLEM[line]; const ey0 = bcy - byy + 2; em.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') body.set(i - 2, ey0 + j, s >= 10 ? K.gold : K.acc); })); }
  }
  if (s >= 7) for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) { const x = sg * (brx - 2 - k), y = -Math.round(bry * 0.4) + k * 3; body.set(x, y, K.deep); body.set(x, y + 1, K.deep); }
  // Arme
  if (s >= 3) { const ar = s >= 6 ? 3 : s >= 4 ? 2 : 1;
    for (const sg of [-1, 1]) { const ay = g.armY + (limbArm(o, sg) >= 1 ? -Math.round(bry * 0.7) : Math.round(-Math.round(bry * 0.7) * limbArm(o, sg))); body.ell(sg * brx, ay, ar, ar + 1, K.base); body.set(sg * (brx + ar - 1), ay + ar, K.dark); if (s >= 6) { body.set(sg * (brx + ar), ay + ar + 1, '#ffffff'); body.set(sg * (brx + ar - 2), ay + ar + 1, '#ffffff'); } if (s >= 9) body.rect(sg * brx - 1, ay - ar - 1, 3, 2, K.gold); } }
  /* ===== Kopf ===== */
  if (!g.blob) body.ellS(0, hy + sq, rx, ry, K.base, K.dark, K.light);
  const hcy = hy + sq, top = hcy - ry;
  const patPts = [[-0.55, -0.45], [0.45, -0.6], [0.1, -0.75], [-0.25, -0.15], [0.62, -0.1]];
  if (K.pat === 'spots') patPts.forEach(([a, b], i) => { const x = Math.round(a * rx), y = hcy + Math.round(b * ry); body.set(x, y, K.light); if (i % 2) body.set(x + 1, y, K.light); });
  if (K.pat === 'stripes') for (let i = -1; i <= 1; i++) for (let j = 0; j < 3; j++) body.set(i * 3, top + 1 + j, K.deep);
  if (K.pat === 'stars') [[-0.5, -0.5], [0.5, -0.55]].forEach(([a, b]) => { const x = Math.round(a * rx), y = hcy + Math.round(b * ry); body.set(x, y, '#ffe14f'); body.set(x - 1, y, '#fff6c8'); body.set(x + 1, y, '#fff6c8'); body.set(x, y - 1, '#fff6c8'); body.set(x, y + 1, '#fff6c8'); });
  if (K.pat === 'hearts') [[-0.55, -0.45], [0.5, -0.5]].forEach(([a, b]) => { const x = Math.round(a * rx), y = hcy + Math.round(b * ry); [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]].forEach(([u, v]) => body.set(x - 1 + u, y - 1 + v, '#ff5c8a')); });
  /* ===== Element-Merkmale am Kopf (wachsen mit jeder Stufe) ===== */
  if (line === 'glut') {
    if (s === 2) body.tri(0, top + 1, 2, 3, K.acc, 'up');
    if (s >= 3) { const hs = 1 + Math.floor(s / 2.2); for (const sg of [-1, 1]) { const hx = sg * Math.round(rx * 0.5); body.tri(hx, top + 2, hs, hs + 1, s >= 10 ? K.gold : '#fff3d6', 'up'); if (s >= 6) body.set(hx + sg * Math.ceil(hs / 2), top + 1 - hs, s >= 10 ? K.gold : '#fff3d6'); body.set(hx, top + 2, '#e8c99a'); } }
    if (s >= 9) for (const sg of [-1, 1]) body.tri(sg * Math.round(rx * 0.85), top + 4, 2, 4, '#fff3d6', 'up');
    if (s >= 4) { body.set(-1, hcy + Math.round(ry * 0.45), K.deep); body.set(1, hcy + Math.round(ry * 0.45), K.deep); }
    if (s >= 10) [-4, 0, 4].forEach((x, i) => { const hh = 3 + (i === 1 ? 3 : 0) + ((f + i) % 2); for (let j = 1; j <= hh; j++) front.set(x + (j > hh - 2 ? ((f + i) % 2 ? 1 : 0) : 0), top - j, j > hh - 2 ? '#ffe14f' : j > 1 ? K.acc : '#ff3d3d'); });
  }
  if (line === 'welle') {
    const n = s >= 6 ? 3 : s >= 2 ? 2 : 1, ln = 1 + Math.floor(s / 2.5);
    for (const sg of [-1, 1]) for (let k = 0; k < n; k++) { const y0 = hcy - 2 + k * 2 - (n === 3 ? 1 : 0), x0 = sg * rx; for (let i = 1; i <= ln; i++) body.set(x0 + sg * i, y0 - Math.round(i * (k - 1) * 0.5), i === ln ? (s >= 10 ? K.gold : K.acc) : shade(K.acc, -0.15)); }
    if (s >= 3) [[-0.3, -0.6], [0.35, -0.7], [0.6, -0.35]].forEach(([a, b]) => body.set(Math.round(a * rx), hcy + Math.round(b * ry), K.light));
    if (s >= 6) body.tri(0, top + 1, 4, 2 + Math.floor(s / 3), K.light, 'up');
    if (s >= 9) { for (let i = -3; i <= 3; i += 3) body.tri(i, top, 2, 3, K.acc, 'up'); }
    if (s >= 8) [[-brx - 4, -2], [brx + 4, -6], [-brx - 2, top + 2], [brx + 2, top]].forEach(([x, y], i) => { const yy = y - ((f + i * 3) % 7); front.set(x, yy, '#bfe8ff'); front.set(x + 1, yy, '#ffffff'); });
  }
  if (line === 'spross') {
    if (s < 4) { body.rect(0, top - (s - 1), 1, s + 1, '#2a8a2a'); body.ell(-2, top - s, 1 + (s > 1 ? 0.5 : 0), 1, '#6fd06a'); body.ell(2, top - s, 1 + (s > 1 ? 0.5 : 0), 1, '#6fd06a'); if (s === 3) body.ell(0, top - s - 2, 1.5, 1, '#8ae07a'); }
    else { const eh = 3 + Math.floor(s / 1.8); for (const sg of [-1, 1]) { const ex = sg * Math.round(rx * 0.45); for (let j = 0; j < eh; j++) { const w = j < 1 || j > eh - 2 ? 1 : 2; const xx = ex + sg * Math.round(j * 0.25); for (let i = -w + 1; i < w; i++) body.set(xx + i, top + 1 - j, i === 0 && j > 0 && j < eh - 1 ? '#a8e8a0' : (j % 2 ? '#3fa83a' : '#2e8a2a')); } } }
    if (s >= 5) { const fx = -Math.round(rx * 0.45) - 2, fy = top - 1; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => body.set(fx + a, fy + b, K.acc)); body.set(fx, fy, '#ffe14f'); }
    if (s >= 8) for (let i = -3; i <= 3; i++) if (i) { body.set(i * 2, top, i % 2 ? '#ff8fc7' : '#ffffff'); }
    if (s >= 10) { for (let a = 0; a < 12; a++) { const an = a / 12 * Math.PI * 2 + f / 20; front.set(Math.round(Math.cos(an) * (brx + 5)), Math.round(Math.sin(an) * (bry + 4)) - 3, a % 3 === 0 ? K.gold : a % 2 ? '#3fa83a' : '#ff8fc7'); } }
  }
  if (line === 'funke') {
    const na = s >= 9 ? 2 : 1, ah = 2 + Math.floor(s * 0.6);
    for (const sg of [-1, 1]) { if (s === 1 && sg > 0) continue; for (let a = 0; a < na; a++) { const ax = sg * Math.round(rx * (a ? 0.15 : 0.4)); let x = ax, y = top + 1; const hgt = ah - a * 2; for (let j = 0; j < hgt; j++) { y--; if (j % 2) x += sg; body.set(x, y, K.deep); } const glow = (f + (sg > 0 ? 1 : 0)) % 4 < 2; body.ell(x + sg, y - 1, s >= 6 ? 1.5 : 1, s >= 6 ? 1.5 : 1, s >= 10 ? K.gold : glow ? K.acc : '#d8fbff'); } }
    if (s >= 4) { body.rect(-Math.round(rx * 0.7), hcy - ry + 3, 2, 1, K.light); body.rect(Math.round(rx * 0.7) - 1, hcy - ry + 3, 2, 1, K.light); }
    if (s >= 8 && f % 3) { const zz = [[-brx - 4, -3], [-brx - 3, -1], [-brx - 5, 1], [brx + 4, -6], [brx + 5, -4], [brx + 3, -2]]; zz.forEach(([x, y]) => front.set(x, y, K.acc)); }
  }
  if (line === 'schatten') {
    if (s >= 2) { const eh = 1 + Math.floor(s / 1.6); for (const sg of [-1, 1]) { const ex = sg * Math.round(rx * 0.55); body.tri(ex, top + 2, s >= 4 ? 5 : 3, eh + 1, K.base, 'up'); if (s >= 3) body.tri(ex, top + 2, 2, eh - 1, '#ffb3d6', 'up'); if (s >= 9) body.set(ex, top + 1 - eh, K.gold); } }
    if (s >= 7) { const cy = top + 3; body.set(-1, cy, '#ffe14f'); body.set(0, cy - 1, '#ffe14f'); body.set(1, cy - 1, '#ffe14f'); body.set(-1, cy + 1, '#ffe14f'); body.set(0, cy + 2, '#ffe14f'); }
    if (s >= 8) [[-brx - 4, -bry - 2], [brx + 4, -4], [brx + 2, top - 1], [-brx - 2, top + 3]].forEach(([x, y], i) => { if ((f + i) % 3) { front.set(x, y, '#ffe14f'); front.set(x - 1, y, '#fff'); front.set(x + 1, y, '#fff'); front.set(x, y - 1, '#fff'); front.set(x, y + 1, '#fff'); } });
  }
  // Baby: Eierschale auf dem Kopf
  if (s === 1) { const L = K.L; for (let x = -4; x <= 4; x++) { const yy = top - 1 + ((x + 10) % 2); body.set(x, yy, L.egg[0]); body.set(x, yy - 1, L.egg[0]); if (Math.abs(x) < 4) body.set(x, yy - 2, L.egg[0]); } body.set(-2, top - 2, L.egg[1]); body.set(2, top - 3, L.egg[1]); }
  // Teen-Haarschopf
  if (s === 4 || s === 5) { body.set(0, top, K.deep); body.set(1, top - 1, K.deep); body.set(2, top - 2, K.deep); body.set(1, top - 2, K.deep); body.set(-1, top - 1, K.deep); }
  // Legende: goldener Heiligenschein-Ring
  if (s >= 10) for (let i = -5; i <= 5; i++) front.set(i, top - 9 + (Math.abs(i) > 4 ? 1 : 0), (f + i) % 6 ? K.gold : '#ffffff');
  if (o.shiny) [[-brx - 3, top + 3], [rx + 3, top + 1], [brx + 2, bry - 2]].forEach(([x, y], i) => { if ((f + i) % 4 < 2) { front.set(x, y, '#ffffff'); front.set(x - 1, y, '#ffe14f'); front.set(x + 1, y, '#ffe14f'); front.set(x, y - 1, '#ffe14f'); front.set(x, y + 1, '#ffe14f'); } });
  back.outline(OUT); body.outline(OUT);
  if (s >= 10) { for (const [k, c] of body.m) if (c === OUT) { const [x, y] = k.split(',').map(Number); if (y < hcy - ry * 0.3 && (x + y) % 5 === 0) body.m.set(k, '#b88a00'); } }
  /* ===== Gesicht ===== */
  const ex = g.eyeX, ey = g.eyeY + sq, big = s >= 4, mood = o.mood || 'idle', E = K.eye;
  const iris = s >= 8 ? K.acc : shade(K.eye === '#1a1030' ? '#3a3a8a' : K.eye, 0.25);
  const eyeOpen = x => { if (big) { face.rect(x - 1, ey - 1, 3, 3, E); face.set(x - 1, ey - 1, '#ffffff'); face.set(x, ey - 1, '#ffffff'); face.rect(x - 1, ey + 2, 3, 1, iris); face.set(x + 1, ey + 1, iris); if (s >= 6) { face.set(x - 2, ey - 2, E); face.set(x + 2, ey - 2, E); } } else if (s >= 2) { face.rect(x, ey, 2, 3, E); face.set(x, ey, '#ffffff'); } else { face.rect(x, ey, 2, 3, E); face.set(x, ey, '#ffffff'); face.set(x + 1, ey + 2, '#5a5aa8'); } };
  for (const sg of [-1, 1]) { const x = sg * ex - (big ? 0 : (sg < 0 ? 1 : 0));
    if (mood === 'dead') { face.set(x - 1, ey - 1, E); face.set(x + 1, ey + 1, E); face.set(x, ey, E); face.set(x + 1, ey - 1, E); face.set(x - 1, ey + 1, E); }
    else if (o.blink || mood === 'sleep') face.rect(x - (big ? 1 : 0), ey + 1, big ? 3 : 2, 1, E);
    else if (mood === 'happy') { face.set(x - 1, ey + 1, E); face.set(x, ey, E); face.set(x + 1, ey + 1, E); }
    else if (mood === 'sick') { face.set(x - 1, ey, E); face.set(x, ey + 1, E); face.set(x + 1, ey, E); face.set(x, ey - 1, '#7ae07a'); }
    else if (mood === 'tired') { face.rect(x - (big ? 1 : 0), ey + 1, big ? 3 : 2, 1, E); face.set(x, ey + 2, E); }
    else if (mood === 'sad') { eyeOpen(x); face.set(x + (sg < 0 ? 1 : -1), ey - 2, E); face.set(x, ey - 2, E); face.set(x + sg * -1, ey + 3, '#7ac8ff'); }
    else eyeOpen(x);
  }
  const my = ey + (big ? 5 : 3), MC = '#5a1a2a';
  if (mood === 'happy' || mood === 'eat') { face.rect(-1, my, 3, 1, MC); face.rect(-1, my + 1, 3, 1, big ? '#ff6a8a' : MC); }
  else if (mood === 'chomp' || mood === 'yawn') { face.rect(-2, my, 5, mood === 'yawn' ? 3 : 2, MC); if (mood === 'chomp') { face.set(-1, my, '#ffffff'); face.set(1, my, '#ffffff'); } else face.set(0, my + 2, '#ff6a8a'); }
  else if (mood === 'sad' || mood === 'sick') { face.set(-1, my + 1, MC); face.set(0, my, MC); face.set(1, my + 1, MC); }
  else if (mood === 'hungry') { face.ell(0, my + 1, 1, 1, MC); face.set(0, my + 2, '#7ac8ff'); }
  else if (mood !== 'dead') { if (big) { face.set(-2, my, MC); face.set(-1, my + 1, MC); face.set(0, my, MC); face.set(1, my + 1, MC); face.set(2, my, MC); if (line === 'glut' || line === 'schatten') face.set(1, my + 2, '#ffffff'); } else { face.set(-1, my, MC); face.set(0, my + 1, MC); face.set(1, my, MC); } }
  if (line === 'schatten' && s >= 4 && mood !== 'dead') for (const sg of [-1, 1]) { face.set(sg * (ex + 3), my - 1, shade(K.base, 0.6)); face.set(sg * (ex + 4), my - 2, shade(K.base, 0.6)); face.set(sg * (ex + 4), my, shade(K.base, 0.6)); }
  if (s >= 5 && mood !== 'dead') for (const sg of [-1, 1]) { const cx = sg * (ex + 1); if (line === 'glut') { face.set(cx, ey + 3, K.acc); face.set(cx + sg, ey + 3, K.acc); } if (line === 'welle') face.set(cx + sg, ey + 3, '#ffffff'); }
  if (line === 'funke' && s >= 2 && mood !== 'dead') for (const sg of [-1, 1]) { face.set(sg * (ex + 2), my - 2, K.acc); face.set(sg * (ex + 3), my - 1, K.acc); }
  if (K.blush && mood !== 'dead' && mood !== 'sick' && line !== 'funke') for (const sg of [-1, 1]) { face.set(sg * (ex + 2), my - 1, '#ff8fa3'); if (big) face.set(sg * (ex + 3), my - 1, '#ff8fa3'); }
  return {back, body, face, front, geo: g, K};
}

/* ================= ACCESSOIRES ================= */
function accCol(id) { return (typeof S !== 'undefined' && S && S.tint && S.tint[id]) || (ITEM[id] && ITEM[id].col) || '#ff5ca8'; }
function drawAcc(id, g, f = 0) {
  const b = new PixBuf(); const c = accCol(id); const d = shade(c, -0.35), l = shade(c, 0.45);
  const top = g.top, ex = g.eyeX, ey = g.eyeY, rx = g.rx, ry = g.ry, ny = g.neckY, brx = g.brx, bry = g.bry;
  const hx = brx + 2, hyy = g.armY; // Hand
  let noOutline = false;
  if (typeof ACC_DRAW !== 'undefined' && ACC_DRAW[id]) { if (ACC_DRAW[id](b, g, c, d, l, f) !== true) b.outline(OUT); return b; }
  if (typeof AURA_NEW !== 'undefined' && AURA_NEW[id]) { drawAuraNew(b, id, g, c, f); return b; }
  switch (id) {
    case 'partyhut': b.tri(0, top, 7, 8, c, 'up'); b.set(-1, top - 2, '#ffe14f'); b.set(1, top - 4, '#ffffff'); b.set(-1, top - 5, '#3fa9ff'); b.set(0, top - 8, '#ffe14f'); b.set(-1, top - 8, '#ffe14f'); b.set(1, top - 8, '#ffe14f'); break;
    case 'partykrone': case 'krone': b.rect(-4, top - 2, 9, 3, c); [-4, 0, 4].forEach(x => b.tri(x, top - 3, 2, 3, c, 'up')); b.rect(-4, top, 9, 1, d); b.set(0, top - 1, '#ff3d6d'); b.set(-3, top - 1, '#3fa9ff'); b.set(3, top - 1, '#3fb950'); b.set(-2, top - 2, l); break;
    case 'sternenkrone': b.rect(-5, top - 2, 11, 3, c); [-4, 0, 4].forEach((x, i) => { b.tri(x, top - 3, 2, 4 + (i === 1 ? 2 : 0), c, 'up'); }); b.set(0, top - 1, '#ff2e88'); b.set(-3, top - 1, '#7df9ff'); b.set(3, top - 1, '#7df9ff'); if (f % 4 < 2) { b.set(0, top - 9, '#ffffff'); b.set(-1, top - 8, '#fff6c8'); b.set(1, top - 8, '#fff6c8'); } break;
    case 'zauberhut': b.rect(-7, top, 15, 2, d); b.tri(1, top - 1, 9, 10, c, 'up'); b.set(1, top - 4, '#ffe14f'); b.set(-1, top - 2, '#ffe14f'); b.set(3, top - 7, '#ffe14f'); b.set(3, top - 10, c); b.set(4, top - 10, c); break;
    case 'piratenhut': b.rect(-7, top - 1, 15, 2, c); b.ell(0, top - 3, 5, 3, c); b.set(0, top - 3, '#fff'); b.set(-1, top - 4, '#fff'); b.set(1, top - 4, '#fff'); b.set(-1, top - 2, '#fff'); b.set(1, top - 2, '#fff'); b.rect(-7, top, 15, 1, '#ffcf3f'); break;
    case 'wikinger': b.ell(0, top + 1, rx - 1, 3, c); b.rect(-rx + 1, top + 2, 2 * rx - 1, 2, d); b.set(-2, top, l); for (const sg of [-1, 1]) { b.line(sg * (rx - 1), top + 1, sg * (rx + 2), top - 3, '#fff3d6', 2); b.set(sg * (rx + 2), top - 5, '#fff3d6'); } break;
    case 'cap': b.ell(0, top + 1, rx - 1, 3, c); b.rect(-rx + 1, top + 2, 2 * rx - 1, 1, d); b.rect(2, top + 2, rx + 2, 2, d); b.set(0, top - 2, '#fff'); b.set(-2, top, l); break;
    case 'schleife': b.tri(-3, top + 1, 4, 4, c, 'left'); b.tri(3, top + 1, 4, 4, c, 'right'); b.rect(-1, top, 3, 3, d); b.set(-4, top, l); b.set(4, top, l); break;
    case 'blume': { const x = rx - 3, y = top + 2; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, bb]) => b.ell(x + a * 2, y + bb * 2, 1, 1, c)); b.set(x, y, '#ffe14f'); break; }
    case 'heiligenschein': for (let i = -5; i <= 5; i++) { b.set(i, top - 5, c); b.set(i, top - 3, c); } b.set(-6, top - 4, c); b.set(6, top - 4, c); noOutline = true; break;
    case 'kopfhoerer': for (let i = -rx; i <= rx; i++) b.set(i, top - 1 - Math.round(2 * (1 - Math.abs(i) / rx)), c); b.rect(-rx - 2, ey - 1, 3, 5, d); b.rect(rx, ey - 1, 3, 5, d); b.set(-rx - 1, ey, '#ff5ca8'); b.set(rx + 1, ey, '#ff5ca8'); break;
    case 'kochmuetze': b.rect(-5, top - 1, 11, 2, c); b.ell(-3, top - 4, 3, 3, c); b.ell(3, top - 4, 3, 3, c); b.ell(0, top - 6, 3, 3, c); b.set(-4, top - 5, '#e8e8f0'); break;
    case 'zylinder': b.rect(-7, top, 15, 2, c); b.rect(-5, top - 9, 11, 10, c); b.rect(-5, top - 2, 11, 1, '#e02020'); b.set(-4, top - 8, '#444'); break;
    case 'teufel': for (const sg of [-1, 1]) { const x = sg * Math.round(rx * 0.5); b.tri(x, top + 1, 3, 6, c, 'up'); b.set(x + sg, top - 4, c); } break;
    case 'katzenohren': for (const sg of [-1, 1]) { b.tri(sg * Math.round(rx * 0.55), top + 2, 6, 7, c, 'up'); b.tri(sg * Math.round(rx * 0.55), top + 1, 2, 4, '#ffb3c6', 'up'); } break;
    case 'propeller': b.ell(0, top, 5, 2, c); b.rect(-4, top + 1, 9, 1, '#ff3d3d'); b.rect(0, top - 4, 1, 3, '#2a2a2a'); { const fl = (f % 2); b.rect(fl ? -5 : -1, top - 5, fl ? 11 : 3, 1, '#ffcf3f'); } break;
    case 'wintermuetze': b.ell(0, top + 1, rx - 1, 3, c); b.rect(-rx + 1, top + 2, 2 * rx - 1, 2, '#ffffff'); b.ell(0, top - 3, 2, 2, '#ffffff'); b.set(-3, top, l); break;
    case 'geweih': for (const sg of [-1, 1]) { const x = sg * Math.round(rx * 0.45); b.line(x, top + 1, x + sg * 2, top - 5, c); b.line(x + sg, top - 2, x + sg * 4, top - 3, c); b.line(x + sg * 2, top - 5, x + sg * 4, top - 6, c); } break;
    case 'hasenohren': for (const sg of [-1, 1]) { const x = sg * Math.round(rx * 0.35); b.ell(x, top - 4, 1.5, 5, c); b.rect(x, top - 7, 1, 6, '#ffb3c6'); } break;
    case 'strohhut': b.rect(-rx - 3, top + 1, 2 * rx + 7, 2, c); b.ell(0, top - 1, 5, 3, c); b.rect(-5, top, 11, 1, '#e02020'); b.set(-3, top - 2, l); break;
    case 'kuerbishut': b.ell(0, top - 1, 6, 4, c); b.rect(0, top - 6, 1, 2, '#3fb950'); b.set(-2, top - 2, '#1a1030'); b.set(2, top - 2, '#1a1030'); b.rect(-1, top, 3, 1, '#1a1030'); b.set(-4, top - 2, l); break;
    // Gesicht
    case 'brille': for (const sg of [-1, 1]) { const x = sg * ex; b.rect(x - 2, ey - 2, 5, 1, c); b.rect(x - 2, ey + 3, 5, 1, c); b.rect(x - 2, ey - 2, 1, 6, c); b.rect(x + 2, ey - 2, 1, 6, c); } b.rect(-ex + 3, ey, 2 * ex - 5, 1, c); noOutline = true; break;
    case 'sonnenbrille': for (const sg of [-1, 1]) b.rect(sg * ex - 2, ey - 2, 5, 4, c); b.rect(-ex + 2, ey - 2, 2 * ex - 3, 1, c); b.set(-ex - 1, ey - 1, '#ffffff'); b.set(ex - 1, ey - 1, '#ffffff'); break;
    case 'monokel': { const x = ex; b.rect(x - 2, ey - 2, 5, 1, c); b.rect(x - 2, ey + 3, 5, 1, c); b.rect(x - 2, ey - 2, 1, 6, c); b.rect(x + 2, ey - 2, 1, 6, c); b.line(x + 2, ey + 3, x + 3, ey + 8, c); noOutline = true; break; }
    case 'augenklappe': b.rect(-ex - 2, ey - 2, 5, 5, c); b.line(-ex + 2, ey - 2, rx - 1, top + 3, c); b.line(-ex - 2, ey - 1, -rx, ey - 3, c); noOutline = true; break;
    case 'schnurrbart': { const my = ey + (g.s >= 4 ? 4 : 3); b.rect(-3, my, 7, 1, c); b.set(-4, my - 1, c); b.set(4, my - 1, c); b.set(-5, my - 1, c); b.set(5, my - 1, c); break; }
    case 'coolebrille': b.rect(-ex - 3, ey - 1, 2 * ex + 7, 1, c); for (const sg of [-1, 1]) { b.rect(sg * ex - 2, ey - 1, 5, 3, c); b.set(sg * ex - 1, ey, '#ffffff'); b.set(sg * ex, ey + 1, '#ffffff'); } break;
    case 'herzbrille': case 'herzbrille2': for (const sg of [-1, 1]) { const x = sg * ex; b.set(x - 1, ey - 1, c); b.set(x + 1, ey - 1, c); b.rect(x - 2, ey, 5, 1, c); b.rect(x - 1, ey + 1, 3, 1, c); b.set(x, ey + 2, c); b.set(x - 1, ey, l); } b.rect(-ex + 3, ey, 2 * ex - 5, 1, d); break;
    // Hals
    case 'schal': case 'winterschal': case 'regenbogenschal': { const y = ny; const rb = ['#ff3d3d', '#ff8a00', '#ffe14f', '#3fb950', '#3fa9ff', '#9b6bff']; for (let i = -brx + 1; i < brx; i++) { b.set(i, y, id === 'regenbogenschal' ? rb[(i + 20) % 6] : id === 'winterschal' && (i % 2 === 0) ? '#ffffff' : c); b.set(i, y + 1, id === 'regenbogenschal' ? rb[(i + 21) % 6] : d); } for (let j = 2; j < 6; j++) { b.set(brx - 4, y + j, id === 'regenbogenschal' ? rb[j % 6] : id === 'winterschal' && j % 2 ? '#ffffff' : c); b.set(brx - 3, y + j, id === 'regenbogenschal' ? rb[(j + 1) % 6] : d); } break; }
    case 'fliege': b.tri(-1, ny + 1, 3, 3, c, 'left'); b.tri(1, ny + 1, 3, 3, c, 'right'); b.set(0, ny + 1, d); break;
    case 'kette': case 'goldkette': for (let i = -brx + 2; i <= brx - 2; i += 2) b.set(i, ny + 1 + Math.round(2 * (1 - Math.abs(i) / brx)), c); if (id === 'goldkette') { b.rect(-1, ny + 3, 3, 3, c); b.set(0, ny + 4, d); } noOutline = id === 'kette'; break;
    case 'bandana': b.rect(-brx + 1, ny, 2 * brx - 1, 2, c); b.tri(0, ny + 2, 6, 4, c, 'down'); b.set(-2, ny + 1, '#fff'); b.set(2, ny + 1, '#fff'); break;
    case 'laetzchen': b.ell(0, ny + 3, 4, 3, c); b.set(-1, ny + 3, '#ff8fc7'); b.set(1, ny + 4, '#ff8fc7'); break;
    case 'medaille': b.line(-3, ny, 0, ny + 3, '#3fa9ff'); b.line(3, ny, 0, ny + 3, '#3fa9ff'); b.ell(0, ny + 5, 2, 2, c); b.set(0, ny + 5, d); break;
    // Rücken
    case 'umhang': case 'koenigsmantel': case 'galaxieumhang': for (let j = 0; j < bry * 2 + 2; j++) { const hw = Math.round(brx - 2 + j * 0.35); for (let i = -hw; i <= hw; i++) { let cc = j % 6 === 5 ? d : c; if (id === 'galaxieumhang' && ((i * 7 + j * 3) % 11 === 0)) cc = '#ffffff'; if (id === 'galaxieumhang' && ((i * 5 + j * 2) % 13 === 0)) cc = '#7df9ff'; if (id === 'koenigsmantel' && Math.abs(i) === hw) cc = '#ffffff'; b.set(i, ny - 1 + j, cc); } } break;
    case 'engel': case 'fledermaus': for (const sg of [-1, 1]) { for (let i = 0; i < 8; i++) { const h = 8 - Math.abs(i - 2); b.rect(sg * (brx - 1 + i), -bry - 2 + (id === 'engel' ? 0 : i % 2), 1, h, i % 3 === 2 ? d : c); } } break;
    case 'jetpack': b.rect(-brx - 3, -bry + 1, 3, bry + 2, c); b.rect(brx + 1, -bry + 1, 3, bry + 2, c); b.set(-brx - 2, -bry + 2, l); b.set(brx + 2, -bry + 2, l); if (f % 2) { b.rect(-brx - 2, 4, 1, 2, '#ff8a00'); b.rect(brx + 2, 4, 1, 2, '#ff8a00'); b.set(-brx - 2, 6, '#ffe14f'); b.set(brx + 2, 6, '#ffe14f'); } break;
    case 'rucksack': b.rect(-brx - 3, -bry + 2, 4, bry + 2, c); b.rect(-brx - 3, -bry + 3, 4, 1, d); b.set(-brx - 2, -bry + 5, '#ffcf3f'); break;
    // Hand
    case 'holzschwert': case 'kristallklinge': { const bl = id === 'kristallklinge' ? '#7df9ff' : '#c08a4a'; b.rect(hx, hyy - 1, 3, 1, '#7a3b12'); b.rect(hx + 1, hyy, 1, 2, '#7a3b12'); for (let i = 1; i <= 8; i++) b.set(hx + 1, hyy - 1 - i, i === 8 ? shade(bl, 0.5) : bl); if (id === 'kristallklinge') { b.set(hx + 2, hyy - 4, '#ffffff'); if (f % 3 === 0) b.set(hx + 2, hyy - 9, '#ffffff'); } break; }
    case 'zauberstab': b.line(hx, hyy + 1, hx + 3, hyy - 5, '#7a3b12'); [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, bb]) => b.set(hx + 3 + a, hyy - 7 + bb, c)); if (f % 3 === 0) { b.set(hx + 5, hyy - 9, '#ffffff'); } break;
    case 'hantel': b.rect(hx - 1, hyy, 5, 1, '#9a9aaa'); b.rect(hx - 2, hyy - 1, 2, 3, c); b.rect(hx + 3, hyy - 1, 2, 3, c); break;
    case 'schild': b.rect(hx, hyy - 4, 5, 6, c); b.tri(hx + 2, hyy + 2, 4, 3, c, 'down'); b.rect(hx + 2, hyy - 3, 1, 5, '#ffcf3f'); b.rect(hx + 1, hyy - 1, 3, 1, '#ffcf3f'); break;
    case 'gitarre': b.ell(hx + 1, hyy + 1, 2, 2, c); b.ell(hx + 3, hyy - 1, 1.5, 1.5, c); b.line(hx + 3, hyy - 2, hx + 6, hyy - 6, '#7a3b12'); b.set(hx + 1, hyy + 1, OUT); break;
    case 'buch': b.rect(hx, hyy - 2, 5, 5, c); b.rect(hx + 2, hyy - 2, 1, 5, d); b.set(hx + 1, hyy - 1, '#ffe14f'); b.set(hx + 3, hyy, '#ffffff'); break;
    case 'pinsel': b.line(hx, hyy + 1, hx + 4, hyy - 4, '#c08a4a'); b.set(hx + 5, hyy - 5, c); b.set(hx + 5, hyy - 6, c); b.set(hx + 4, hyy - 5, '#c9c9d9'); break;
    // Auren (ohne Umriss)
    case 'aura_schnee': case 'aura_sterne': case 'aura_blueten': case 'aura_funken': case 'aura_herzen': case 'aura_galaxie': {
      noOutline = true; const n = 8; const W2 = brx + 8, H2 = bry - top + 4;
      for (let i = 0; i < n; i++) {
        let x, y; const ph = (f * (id === 'aura_funken' ? 2 : 1) + i * 11) % H2;
        if (id === 'aura_galaxie') { const an = i / n * 6.28 + f / 6; x = Math.round(Math.cos(an) * (brx + 6)); y = Math.round(Math.sin(an) * 6) + Math.round((top + bry) / 2); }
        else { x = Math.round(((i * 37) % (W2 * 2)) - W2); y = id === 'aura_funken' || id === 'aura_herzen' ? bry - ph : top - 4 + ph; }
        if (id === 'aura_herzen') { [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]].forEach(([a, bb]) => b.set(x + a, y + bb, c)); }
        else if (id === 'aura_sterne' || id === 'aura_galaxie') { if ((f + i) % 3) { b.set(x, y, id === 'aura_galaxie' && i % 2 ? '#7df9ff' : c); b.set(x - 1, y, '#ffffff'); b.set(x + 1, y, '#ffffff'); } else b.set(x, y, '#ffffff'); }
        else if (id === 'aura_blueten') { b.set(x, y, c); b.set(x + 1, y, shade(c, 0.4)); }
        else b.set(x, y, c);
      }
      break; }
  }
  if (!noOutline) b.outline(OUT);
  return b;
}


/* ================= 8 WESEN – jeweils 10 sichtbar verschiedene Entwicklungsstufen ================= */

// Basis-Wesen: glut = Drache · welle = Qualle · spross = Pilzwesen · funke = Alien · schatten = Geist · kristall = Kristallwesen
// Weitere Wesen: Mondfuchs · Mega-Roboter (definiert in 78-wesen-fuchs-robo.js)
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

// ---- Extraktion: Teile-Markierung (Arme/Beine) ueber Umhuellen der App-Funktionen
let TAG=null;
const _set=PixBuf.prototype.set;
PixBuf.prototype.set=function(x,y,c){ if(c){ _set.call(this,x,y,c); if(TAG){ (this.tags||(this.tags=new Map())).set(Math.round(x)+','+Math.round(y),TAG+(Math.round(x)<0?'L':'R')); } } };
const _arms=speciesArms, _legs=speciesLegs;
speciesArms=function(...a){ TAG='arm'; try{ return _arms(...a);} finally{TAG=null;} };
speciesLegs=function(...a){ TAG='leg'; try{ return _legs(...a);} finally{TAG=null;} };



const SRC=[['base','#8a8a8a','#c4622d'],['belly','#ff00ff','#00c8ff'],['acc','#00ff00','#ff2a00']];
const BASE2='#2fbf6f';
function runSet(line,st,o){
  const L=LINES[line], oB=L.belly, oA=L.acc; const res=[];
  const cfg=[[SRC[0][1],SRC[1][1],SRC[2][1]],[SRC[0][2],SRC[1][1],SRC[2][1]],[SRC[0][1],SRC[1][2],SRC[2][1]],[SRC[0][1],SRC[1][1],SRC[2][2]],[BASE2,SRC[1][1],SRC[2][1]]];
  for(const [b,v,a] of cfg){ L.belly=v; L.acc=a; try{ const oo=Object.assign({mood:'idle',frame:0},o||{}); oo.look=Object.assign({},(o&&o.look)||{},{col:b}); res.push(buildSpecies(line,st,oo)); } finally{ L.belly=oB; L.acc=oA; } }
  return res;
}
function hx(c){ c=c.replace('#',''); return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16)); }
function mixHex(a,b,t){ const A=hx(a),B=hx(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join(''); }
const NAMES=['base','dark','deep','light','belly','bellyD','acc'];
const KNOWN={'base:':'B','base:-0.26':'D','base:-0.5':'E','base:0.5':'L','belly:':'V','belly:-0.12':'W','acc:':'A'};
function makeClassifier(){
  const extra=new Map(); const legend={B:{from:'base',shades:[]},D:{from:'base',shades:[-0.26]},E:{from:'base',shades:[-0.5]},L:{from:'base',shades:[0.5]},V:{from:'belly',shades:[]},W:{from:'belly',shades:[-0.12]},A:{from:'acc',shades:[]},K:{slot:'ink',hex:'#1a1030'},G:{slot:'fixed',hex:'#ffd23f'}};
  let nl=0; const unresolved=[];
  const reg=(id,entry)=>{ if(!extra.has(id)){ const l=String.fromCharCode(97+nl++); extra.set(id,l); legend[l]=entry; } return extra.get(id); };
  const classify=(set,layer,key)=>{
    const cs=set.map(S=>S[layer].m.get(key)); const c0=cs[0]; if(!c0) return null;
    if(c0==='#1a1030') return 'K'; if(c0==='#ffd23f') return 'G';
    if(cs.every(c=>c===c0)) return reg('fix:'+c0,{slot:'fixed',hex:c0});
    const all=(fn)=>set.every((S,i)=>fn(S.K)===cs[i]);
    const dep=[1,2,3].map(i=>cs[i]!==c0);
    const cand=dep.filter(Boolean).length===1?[SRC[dep.indexOf(true)][0]]:[];
    // 1) einfacher Aufhell-/Abdunkelwert
    for(const nm of cand){ let best=null; for(let i=-100;i<=100;i++){ const f=i/100; if(all(K=>shade(K[nm],f))){ if(best===null||Math.abs(f)<Math.abs(best)) best=f; } }
      if(best!==null){ const kn=nm+':'+(best||''); return KNOWN[kn]||reg(kn,{from:nm,shades:best?[best]:[]}); } }
    // 2) zwei Stufen nacheinander
    for(const nm of cand){ let best=null; for(let i=-100;i<=100;i++){ for(let j=-100;j<=100;j++){ if(all(K=>shade(shade(K[nm],i/100),j/100))){ const cost=Math.abs(i)+Math.abs(j); if(!best||cost<best.cost) best={cost,i:i/100,j:j/100}; } } }
      if(best) return reg(nm+':'+best.i+','+best.j,{from:nm,shades:[best.i,best.j]}); }
    // 3) Mischung zweier App-Farben
    { let best=null; for(const p of NAMES) for(const q of NAMES){ if(p===q) continue; for(let i=1;i<100;i++){ const t=i/100; if(all(K=>mixHex(K[p],K[q],t))){ const cost=Math.abs(t-0.5); if(!best||cost<best.cost) best={cost,p,q,t}; } } }
      if(best) return reg('mix:'+best.p+best.q+best.t,{mix:[best.p,best.q],t:best.t}); }
    unresolved.push(c0); return reg('unr:'+c0,{slot:'fixed',hex:c0,warn:'abgeleitete Farbe nicht eindeutig'});
  };
  return {classify,legend,unresolved};
}
const out={}; const lines=Object.keys(SPECIES);
const PATS=['spots','stripes','stars','hearts'];
const MOODS=['idle','happy','surprised','angry','sleep','sad'];
let totalUnres=0;
for(const line of lines){ out[line]={name:LINES[line].name, appColors:{base:LINES[line].base,belly:LINES[line].belly,acc:LINES[line].acc,shiny:LINES[line].shiny}, stages:{}};
 for(let st=1; st<=10; st++){
  const set=runSet(line,st); const R=set[0]; const C=makeClassifier();
  const all=[]; for(const n of ['back','body','face','front']) for(const k of R[n].m.keys()){ const [x,y]=k.split(',').map(Number); all.push([x,y]); }
  const xs=all.map(p=>p[0]), ys=all.map(p=>p[1]); const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
  const grid=(S,layer)=>{ const rows=[]; for(let y=y0;y<=y1;y++){ let s=''; for(let x=x0;x<=x1;x++){ s+= C.classify(S,layer,x+','+y)||'.'; } rows.push(s);} return rows; };
  const layers={}; for(const n of ['back','body','face','front']) layers[n]=grid(set,n);
  const tags=R.body.tags||new Map(); const code={armL:'1',armR:'2',legL:'3',legR:'4'};
  const partAt=(x,y)=>{ const t=tags.get(x+','+y); return t?code[t]:null; };
  const parts=[]; for(let y=y0;y<=y1;y++){ let s=''; for(let x=x0;x<=x1;x++){ const v=R.body.m.get(x+','+y); if(!v){s+='.';continue;} let p=partAt(x,y);
     if(!p && v==='#1a1030'){ const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[R.body.m.get((x+dx)+','+(y+dy)),partAt(x+dx,y+dy)]).filter(([c])=>c&&c!=='#1a1030'); if(nb.length && nb.every(([c,pp])=>pp)) p=nb[0][1]; }
     s+= p||'0'; } parts.push(s); }
  const pat={}; if(st>=2) for(const pn of PATS){ const PS=runSet(line,st,{look:{pat:pn}}); const rows=[]; let any=false; for(let y=y0;y<=y1;y++){ let s=''; for(let x=x0;x<=x1;x++){ const k=x+','+y; const a=R.body.m.get(k), b=PS[0].body.m.get(k); if(b&&b!==a){ s+=C.classify(PS,'body',k); any=true;} else s+='.'; } rows.push(s);} if(any) pat[pn]=rows; }
  const faces={}; for(const m of MOODS){ const FS=runSet(line,st,{mood:m}); faces[m]=grid(FS,'face'); }
  totalUnres+=C.unresolved.length;
  const g=R.geo; const geo={}; for(const k of ['rx','ry','hy','brx','bry','legs','top','bottom','eyeX','eyeY','neckY','armY','blob']) if(g[k]!=null) geo[k]=g[k];
  out[line].stages[st]={origin:{x0,y0,w:x1-x0+1,h:y1-y0+1}, geo, legend:C.legend, layers, parts, patterns:pat, faces};
 }}
require('fs').writeFileSync('./pixelmon-gitter.json',JSON.stringify(out));
console.log('ok unresolved', totalUnres);
