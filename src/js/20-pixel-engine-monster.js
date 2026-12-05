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
const _iconCache = new LRUCache(500);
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
  static MAX_PIXELS = 50000; // Prevent unbounded growth
  static _prune(map) { if (map.size > PixBuf.MAX_PIXELS) { const keys = map.keys(); let removed = 0; for (const k of keys) { map.delete(k); if (++removed >= map.size * 0.3) break; } } }
  set(x, y, c) { if (c) this.m.set(Math.round(x) + ',' + Math.round(y), c); if (this.m.size > PixBuf.MAX_PIXELS) PixBuf._prune(this.m); }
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
  merge(o) { for (const [k, c] of o.m) this.m.set(k, c); if (this.m.size > PixBuf.MAX_PIXELS) PixBuf._prune(this.m); return this; }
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

