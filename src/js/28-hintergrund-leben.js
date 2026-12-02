/* ================= HINTERGRÜNDE: PREISE, TAGESZEIT, BEWEGUNG, NEUE SZENEN (v3.249+) ================= */

/* v3.249: Preise nach Aufwand und Schönheit statt nach Reihenfolge der Entstehung.
 * Einfache Code-Hintergründe günstiger, die großen Pixel-Szenen etwas teurer. Wer schon gekauft hat, behält alles. */
const BG_PRICE = {
  bg_dojo: 120, bg_cafe: 140, bg_berge: 150, bg_spielplatz: 130, bg_bibliothek: 160, bg_wueste: 120, bg_stadt: 200, bg_unterwasser: 140,
  bg_wolken: 140, bg_weltall: 180, bg_burg: 160, bg_vulkan: 200, bg_polar: 220, bg_arcade: 240, bg_schnee: 140, bg_kirsch: 140, bg_insel: 140,
  bg_kuerbis: 180, bg_pilzwald: 220, bg_korallen: 200, bg_mondbasis: 240, bg_kristallhoehle: 260, bg_spukschloss: 240, bg_drachenhort: 300,
  bg_raumschiff: 280, bg_regenbogeninsel: 240, bg_kirschblueten: 160, bg_winterdorf: 220, bg_herbstpark: 180, bg_jahrmarkt: 260, bg_kueche: 140,
  bg_tiefsee: 260, bg_schwarzesloch: 320, bg_sonnenuntergang: 200,
  bg_px_sonnige_wiese: 160, bg_px_waldlichtung: 180, bg_px_goldener_herbst: 200, bg_px_felsige_huegel: 200, bg_px_tropischer_strand: 220,
  bg_px_kirschblueten_garten: 240, bg_px_wuestenlandschaft: 220, bg_px_schneelandschaft: 240, bg_px_unterwasserwelt: 260, bg_px_weltraum: 280, bg_px_geisterstunde: 300,
};
ITEMS.forEach(it => { if (it.type === 'bg' && BG_PRICE[it.id] != null && !it.free) it.price = BG_PRICE[it.id]; });

/* ================= v3.250: TAGESZEIT-LICHT ================= *
 * Jeder Hintergrund wird nach dem Zeichnen „belichtet“: morgens rosa, abends orange, nachts dunkelblau mit Sternen.
 * Erkennung pro Pixel: Himmel = hell-bläulich oberhalb der Bodenkante, Wolken = fast weiß, Sonne = gelb im Himmel.
 * Warme helle Pixel (Fenster, Lampen) bleiben nachts hell und wirken dadurch beleuchtet.
 * Art des Hintergrunds: 'out' draußen · 'in' drinnen (nur Fenster werden Nacht) · 'water' unter Wasser · 'dark' schon Nacht/Höhle (bleibt). */
const BG_KIND = {
  dark: ['bg_stadt', 'bg_weltall', 'bg_polar', 'bg_kuerbis', 'bg_mondbasis', 'bg_kristallhoehle', 'bg_spukschloss', 'bg_schwarzesloch', 'bg_winterdorf', 'bg_jahrmarkt', 'bg_drachenhort', 'bg_vulkan', 'bg_pilzwald', 'bg_px_mondnacht', 'bg_px_weltraum', 'bg_px_geisterstunde', 'bg_bahnhof'],
  water: ['bg_unterwasser', 'bg_korallen', 'bg_tiefsee', 'bg_px_unterwasserwelt'],
  in: ['bg_zimmer', 'bg_dojo', 'bg_cafe', 'bg_bibliothek', 'bg_kueche', 'bg_arcade', 'bg_raumschiff', 'bg_advent', 'bg_werkstatt', 'bg_retrozimmer'],
};
function bgKind(id) { for (const k of ['dark', 'water', 'in']) if (BG_KIND[k].includes(id)) return k; return 'out'; }
function bgGroundY(id) { const b = typeof BG_PX_SET !== 'undefined' && BG_PX_SET.find(x => x.id === id); return b && b.ground ? b.ground : 44; }
// Sonnenauf- und -untergang grob für Mitteleuropa (Juni ~5:00–21:40, Dezember ~8:20–16:20)
function bgSunTimes(d) { const doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); const c = Math.cos(2 * Math.PI * (doy - 172) / 365), dl = 12.35 + 4.35 * c, noon = 13.1 + .4 * c; return {rise: noon - dl / 2, set: noon + dl / 2}; } /* Mittag im Winter früher (Normalzeit), im Sommer später (Sommerzeit) */
function bgPhase(d) {
  d = d || new Date(); const dev = S && S.ui && S.ui.bgPhaseDev; if (dev) return {ph: dev, k: 1};
  const h = d.getHours() + d.getMinutes() / 60, {rise, set} = bgSunTimes(d);
  if (h >= rise + .6 && h < set - .8) return {ph: 'tag', k: 0};
  if (h >= set - .8 && h < set + .7) return {ph: 'abend', k: (h - (set - .8)) / 1.5};
  if (h >= rise - .6 && h < rise + .6) return {ph: 'morgen', k: 1 - (h - (rise - .6)) / 1.2};
  return {ph: 'nacht', k: 1};
}
const bgMix = (a, b, m) => a + (b - a) * m;
const bgHash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function bgShade(ctx, id, ph, t) {
  const kind = bgKind(id); if (ph.ph === 'tag' || kind === 'dark') return;
  const img = ctx.getImageData(0, 0, W, H), d = img.data, gy = bgGroundY(id), night = ph.ph === 'nacht';
  const m = ph.ph === 'abend' ? .35 + .4 * ph.k : ph.ph === 'morgen' ? .5 * ph.k : 1;
  const skyMask = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; let r = d[i], g = d[i + 1], b = d[i + 2]; const q = y / Math.max(1, gy);
    const white = r > 215 && g > 215 && b > 215, sky = (kind !== 'water') && y < gy && b > 180 && b >= r + 25 && g >= r + 10 && r >= 70 && !white; /* hell, cyan-blau: graue Berge, lila Felsen und tiefes Meer zählen nicht */
    const cloud = kind === 'out' && white && y < gy - 3, sun = kind === 'out' && y < gy - 6 && r > 225 && g > 180 && b < 150, glow = r > 200 && g > 150 && b < 130;
    if (sky) skyMask[y * W + x] = 1;
    if (night) {
      if (sky) { r = bgMix(12, 44, q); g = bgMix(10, 40, q); b = bgMix(42, 98, q); }
      else if (cloud) { r = 74; g = 78; b = 122; }
      else if (sun) { r = 244; g = 240; b = 208; }
      else if (glow && kind !== 'water') { r *= .92; g *= .9; b *= .8; }
      else if (kind === 'in') { r *= .78; g *= .74; b *= .86; }
      else { r *= .42; g *= .45; b *= .7; }
    } else if (ph.ph === 'abend') {
      if (sky) { r = bgMix(r, bgMix(255, 255, q), m); g = bgMix(g, bgMix(122, 196, q), m); b = bgMix(b, bgMix(110, 128, q), m); }
      else if (sun) { r = 255; g = 122; b = 58; }
      else if (cloud) { r = bgMix(r, 255, m * .8); g = bgMix(g, 176, m * .8); b = bgMix(b, 160, m * .8); }
      else if (kind === 'in') { g *= 1 - .06 * m; b *= 1 - .12 * m; }
      else { g *= 1 - .14 * m; b *= 1 - .26 * m; }
    } else {
      if (sky) { r = bgMix(r, 255, m); g = bgMix(g, bgMix(180, 226, q), m); b = bgMix(b, bgMix(206, 190, q), m); }
      else if (kind !== 'in') { g *= 1 - .05 * m; b *= 1 - .08 * m; }
    }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  ctx.putImageData(img, 0, 0);
  if (night && kind !== 'water') { // Sterne nur dort, wo vorher Himmel war
    for (let s = 0; s < 18; s++) { const x = Math.floor(bgHash(s) * W), y = Math.floor(bgHash(s + 50) * Math.min(gy - 2, 34)); if (!skyMask[y * W + x]) continue; const tw = Math.sin(t * (1 + bgHash(s + 9) * 2) + s) > -.3; if (tw) { ctx.fillStyle = s % 5 ? '#e8e6ff' : '#fff3b0'; ctx.fillRect(x, y, 1, 1); } }
  }
}

/* ================= v3.250: BEWEGTE EBENEN ================= *
 * Kleine Bewegungen über dem Bild: Wolken, Vögel, Schmetterlinge (nachts Glühwürmchen), Schnee, Blüten, Blätter, Blasen, Sterne, Fledermaus, Nebel.
 * Abschaltbar (Einstellungen → Bewegte Hintergründe); bei „Display-Effekte: ruhig“ halb so viele Teilchen. */
const BG_LIFE = {
  bg_px_sonnige_wiese: ['cloud', 'fly', 'bird'], bg_px_windmuehlenhuegel: ['cloud', 'bird', 'fly'], bg_px_bauernhof: ['cloud', 'bird'], bg_px_blumenzaun: ['fly', 'cloud'],
  bg_px_regenbogenhimmel: ['spark', 'cloud'], bg_px_waldlichtung: ['fly', 'bird'], bg_px_goldener_herbst: ['leaf'], bg_px_felsige_huegel: ['cloud', 'bird'],
  bg_px_tropischer_strand: ['glint', 'cloud', 'bird'], bg_px_kirschblueten_garten: ['petal'], bg_px_wuestenlandschaft: ['dust'], bg_px_schneelandschaft: ['snow'],
  bg_px_unterwasserwelt: ['bubble'], bg_px_weltraum: ['twinkle', 'shoot'], bg_px_mondnacht: ['twinkle', 'shoot'], bg_px_geisterstunde: ['bat', 'fog'],
  bg_wiese: ['fly', 'cloud'], bg_kirsch: ['petal'], bg_kirschblueten: ['petal'], bg_schnee: ['snow'], bg_winterdorf: ['snow'], bg_herbstpark: ['leaf'],
  bg_insel: ['glint', 'bird'], bg_wolken: ['spark'], bg_berge: ['bird', 'cloud'], bg_korallen: ['bubble'], bg_tiefsee: ['bubble'], bg_pilzwald: ['firefly'],
  bg_spukschloss: ['bat'], bg_leuchtturm: ['bird'], bg_gewaechshaus: ['fly'],
};
const bgPx = (ctx, x, y, c, a) => { ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); ctx.globalAlpha = 1; };
const BG_FX = {
  cloud(ctx, t, n, o) { if (o.night) return; for (let i = 0; i < Math.max(1, n / 6); i++) { const x = ((t * (1.6 + i * .7) + i * 47) % 112) - 16, y = 4 + i * 7 + Math.round(Math.sin(t / 7 + i)); ctx.globalAlpha = .8; ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x), y, 9, 2); ctx.fillRect(Math.round(x) + 2, y - 1, 5, 1); ctx.globalAlpha = 1; } },
  bird(ctx, t, n, o) { if (o.night) return; const per = 22, k = (t % per) / per; if (k > .55) return; const x = -4 + k / .55 * 90, y = 9 + Math.sin(t) * 2, up = Math.floor(t * 5) % 2; [[0, 0], [-1, up ? -1 : 0], [1, up ? -1 : 0]].forEach(([dx, dy]) => bgPx(ctx, x + dx, y + dy, '#2a2140')); },
  fly(ctx, t, n, o) { const gy = o.gy; for (let i = 0; i < Math.max(1, n / 5); i++) { const x = 40 + Math.sin(t * .7 + i * 2.1) * 30 + Math.sin(t * 1.9 + i) * 5, y = gy - 4 + Math.sin(t * 1.3 + i * 3) * 5;
    if (o.night) { if (Math.sin(t * 3 + i * 5) > 0) bgPx(ctx, x, y - 6, '#e6ff7a'); continue; } const c = i % 2 ? '#ffd23f' : '#ff8fd0', flap = Math.floor(t * 8 + i) % 2; bgPx(ctx, x, y, '#2a2140'); bgPx(ctx, x - 1, y - flap, c); bgPx(ctx, x + 1, y - flap, c); } },
  firefly(ctx, t, n) { for (let i = 0; i < n / 2; i++) { const x = (bgHash(i) * 80 + Math.sin(t * .6 + i) * 6 + 80) % 80, y = 20 + bgHash(i + 7) * 34 + Math.sin(t * .9 + i * 2) * 3; if (Math.sin(t * 2.5 + i * 4) > .1) bgPx(ctx, x, y, '#e6ff7a', .9); } },
  snow(ctx, t, n) { for (let i = 0; i < n; i++) { const sp = 5 + (i % 4) * 2.5, y = (bgHash(i) * 64 + t * sp) % 66 - 1, x = (bgHash(i + 3) * 80 + Math.sin(t * .8 + i) * 2.5 + t * 1.2) % 80; bgPx(ctx, x, y, '#ffffff', .9); } },
  petal(ctx, t, n) { for (let i = 0; i < n * .7; i++) { const y = (bgHash(i) * 64 + t * (4 + i % 3 * 1.5)) % 66 - 1, x = (bgHash(i + 5) * 90 + t * 4 + Math.sin(t * 1.4 + i) * 4) % 84 - 2; bgPx(ctx, x, y, i % 3 ? '#ffb3d6' : '#ff8fc7'); if (i % 2) bgPx(ctx, x + 1, y, '#ffd6ea'); } },
  leaf(ctx, t, n) { const C3 = ['#ff9a2a', '#e8503a', '#ffcf3f']; for (let i = 0; i < n * .5; i++) { const y = (bgHash(i) * 64 + t * (3 + i % 3)) % 66 - 1, x = (bgHash(i + 9) * 80 + Math.sin(t * 1.1 + i * 2) * 5 + t * 2) % 82 - 1, c = C3[i % 3]; bgPx(ctx, x, y, c); bgPx(ctx, x + (Math.floor(t * 3 + i) % 2 ? 1 : -1), y, c); } },
  bubble(ctx, t, n) { for (let i = 0; i < n * .6; i++) { const y = 64 - ((bgHash(i) * 64 + t * (5 + i % 3 * 2)) % 70), x = bgHash(i + 2) * 80 + Math.sin(t * 2 + i) * 1.5; bgPx(ctx, x, y, '#d4f6ff', .85); if (i % 3 === 0) bgPx(ctx, x + 1, y - 1, '#ffffff', .6); } },
  twinkle(ctx, t, n) { for (let i = 0; i < n; i++) { const x = Math.floor(bgHash(i + 20) * 80), y = Math.floor(bgHash(i + 40) * 36), s = Math.sin(t * (1.5 + bgHash(i) * 2) + i); if (s > .6) { bgPx(ctx, x, y, '#fff7d0'); if (s > .93) { bgPx(ctx, x - 1, y, '#fff7d0', .5); bgPx(ctx, x + 1, y, '#fff7d0', .5); bgPx(ctx, x, y - 1, '#fff7d0', .5); bgPx(ctx, x, y + 1, '#fff7d0', .5); } } } },
  shoot(ctx, t) { const per = 17, k = (t % per) / per; if (k > .07) return; const p = k / .07, x0 = 70 - Math.floor(t / per) % 3 * 14, y0 = 4; for (let j = 0; j < 6; j++) bgPx(ctx, x0 - p * 40 + j, y0 + p * 18 - j * .45, '#ffffff', 1 - j / 6); },
  spark(ctx, t, n) { for (let i = 0; i < n * .6; i++) { const x = Math.floor(bgHash(i + 60) * 80), y = Math.floor(bgHash(i + 80) * 48), s = Math.sin(t * 2.2 + i * 1.7); if (s > .7) { bgPx(ctx, x, y, '#fff7d0'); bgPx(ctx, x, y - 1, '#ffd6f0', .6); bgPx(ctx, x, y + 1, '#ffd6f0', .6); } } },
  glint(ctx, t, n, o) { const d = o.data; if (!d) return; for (let i = 0; i < n; i++) { const x = Math.floor(bgHash(i + Math.floor(t * 2)) * 80), y = 26 + Math.floor(bgHash(i * 3 + Math.floor(t * 2)) * 20), j = (y * W + x) * 4; if (d[j + 2] > 150 && d[j + 2] > d[j] + 40) bgPx(ctx, x, y, '#ffffff', .85); } },
  dust(ctx, t, n, o) { for (let i = 0; i < n * .5; i++) { const x = (bgHash(i) * 80 + t * (6 + i % 3 * 3)) % 84 - 2, y = o.gy - 2 + bgHash(i + 4) * 14 + Math.sin(t + i) * 1; bgPx(ctx, x, y, '#f3d7a0', .7); } },
  bat(ctx, t) { const per = 13, k = (t % per) / per; if (k > .45) return; const x = 84 - k / .45 * 90, y = 10 + Math.sin(t * 3) * 3, up = Math.floor(t * 7) % 2; bgPx(ctx, x, y, '#1a1030'); bgPx(ctx, x - 1, y - up, '#1a1030'); bgPx(ctx, x + 1, y - up, '#1a1030'); bgPx(ctx, x - 2, y, '#1a1030'); bgPx(ctx, x + 2, y, '#1a1030'); },
  fog(ctx, t, n, o) { ctx.globalAlpha = .18; ctx.fillStyle = '#d9d0ff'; for (let i = 0; i < 3; i++) { const x = ((t * (2 + i)) + i * 30) % 120 - 30; ctx.fillRect(Math.round(x), o.gy - 2 + i * 3, 34, 2); } ctx.globalAlpha = 1; },
};
function bgMoveOn() { return !(S && S.settings && S.settings.bgMove === false); }
function bgParticleN() { const fx = S && S.settings && S.settings.lifeFx; return fx === 'ruhig' ? 7 : fx === 'wild' ? 20 : 14; }

/* Wird vom Display nach drawBG aufgerufen (34-lcd.js) – nur im Farb-Modus, nie im LCD-Modus. */
function bgLife(ctx, id, f) {
  try {
    if (LCD_MODE || !ctx || !id) return; const t = now() / 1000;
    const ph = S.settings.bgTod === false ? {ph: 'tag', k: 0} : bgPhase();
    if (typeof bgSeasonGround === 'function') bgSeasonGround(ctx, id);
    bgShade(ctx, id, ph, t);
    const night = ph.ph === 'nacht', gy = bgGroundY(id), n = bgParticleN();
    if (bgMoveOn()) { const L = BG_LIFE[id] || []; let data = null; if (L.includes('glint')) data = ctx.getImageData(0, 0, W, H).data; L.forEach(k => BG_FX[k] && BG_FX[k](ctx, t, n, {night, gy, data})); }
    if (typeof bgSeason === 'function') bgSeason(ctx, id, t, n);
  } catch (e) { logErr('bg:life', e); }
}

/* ================= v3.250: SECHS HINTERGRÜNDE NEU GEZEICHNET ================= *
 * Blumenwiese, Wolkenland, Schnee, Kirsch, Insel, Kinderzimmer: mehr Ebenen, Licht und Details. Gleiche ids – Besitz bleibt. */
function bgBands(ctx, y0, y1, cols) { const n = cols.length, h = (y1 - y0) / n; cols.forEach((c, i) => R(ctx, 0, Math.round(y0 + i * h), W, Math.ceil(h) + 1, c)); }
function bgHill(ctx, base, amp, per, ph, col, y1) { for (let x = 0; x < W; x++) { const y = Math.round(base + Math.sin(x / per + ph) * amp + Math.sin(x / (per * .37) + ph * 2) * amp * .3); R(ctx, x, y, 1, (y1 || H) - y, col); } }
function bgCloud(ctx, x, y, w, c, sh) { R(ctx, x + 2, y, w - 4, 1, c); R(ctx, x, y + 1, w, 2, c); R(ctx, x + 1, y + 3, w - 2, 1, sh || c); R(ctx, x + Math.round(w * .25), y - 1, Math.round(w * .35), 1, c); }
function bgSun(ctx, x, y) { R(ctx, x + 1, y, 6, 8, '#ffe14f'); R(ctx, x, y + 1, 8, 6, '#ffe14f'); R(ctx, x + 2, y + 1, 3, 2, '#fff7b0'); [[-2, 3], [9, 3], [3, -2], [3, 9], [-1, -1], [8, -1], [-1, 8], [8, 8]].forEach(([dx, dy]) => P(ctx, x + dx, y + dy, '#ffd23f')); }
function bgPine(ctx, x, y, h, c, c2, snow) { R(ctx, x, y + h - 2, 1, 3, '#5a3a2a'); for (let j = 0; j < h; j++) { const w = 1 + Math.floor(j / 2) * 2 - (j % 3 === 2 ? 2 : 0); R(ctx, x - Math.floor(w / 2), y + j, Math.max(1, w), 1, j % 3 === 1 ? c2 : c); if (snow && j % 3 === 0) R(ctx, x - Math.floor(w / 2), y + j, Math.max(1, w), 1, '#ffffff'); } }

BG_DRAW.bg_wiese = (ctx, f) => {
  bgBands(ctx, 0, 44, ['#8fd0ff', '#a3d9ff', '#b6e2ff', '#c9ebff', '#dbf3ff']); bgSun(ctx, 64, 5);
  bgCloud(ctx, 8, 9, 12, '#ffffff', '#e6f2ff'); bgCloud(ctx, 38, 4, 9, '#ffffff', '#e6f2ff');
  bgHill(ctx, 37, 2, 9, 1, '#9ad98f'); bgHill(ctx, 41, 2, 6, 3, '#7fcd78'); R(ctx, 0, 45, W, 19, '#6cc865');
  for (let i = 0; i < 70; i++) { const x = Math.floor(bgHash(i) * W), y = 45 + Math.floor(bgHash(i + 1) * 19); P(ctx, x, y, i % 3 ? '#5ab454' : '#86d97e'); if (i % 4 === 0) P(ctx, x, y - 1, '#5ab454'); }
  const FL = ['#ff8fc7', '#ffffff', '#ffd23f', '#b98cff', '#ff6b6b'];
  for (let i = 0; i < 26; i++) { const x = Math.floor(bgHash(i + 30) * W), y = 47 + Math.floor(bgHash(i + 31) * 16), c = FL[i % FL.length]; P(ctx, x, y + 1, '#3f9a3a'); P(ctx, x, y, c); if (i % 3 === 0) { P(ctx, x - 1, y, c); P(ctx, x + 1, y, c); P(ctx, x, y - 1, c); P(ctx, x, y, '#ffe14f'); } }
};
BG_DRAW.bg_wolken = (ctx, f) => {
  bgBands(ctx, 0, 64, ['#b9d9ff', '#c8e0ff', '#d6e8ff', '#e2eeff', '#ecf3ff', '#f4f8ff']);
  for (let i = 0; i < 7; i++) { const x = Math.floor(bgHash(i + 3) * 70), y = 4 + i * 5; bgCloud(ctx, x, y, 8 + (i % 3) * 4, '#ffffff', '#e4ecff'); }
  for (let k = 0; k < 7; k++) { const cx = 30 + Math.cos(k) * 0, r = 18 - k * 2; for (let a = 0; a <= 40; a++) { const ang = Math.PI * a / 40, x = 58 + Math.cos(ang) * r, y = 30 - Math.sin(ang) * r * .8; P(ctx, x, y, ['#ff6b6b', '#ff9a2a', '#ffd23f', '#58d26b', '#3fa9ff', '#7a5af0', '#c08cff'][k]); } }
  R(ctx, 50, 26, 16, 5, '#ffffff'); R(ctx, 48, 28, 20, 3, '#ffffff');
  bgHill(ctx, 46, 2, 5, 0, '#ffffff'); bgHill(ctx, 50, 1.5, 4, 2, '#eef3ff'); for (let x = 0; x < W; x += 3) P(ctx, x + (Math.floor(x / 7) % 2), 52 + (x % 5), '#dfe8ff');
  R(ctx, 8, 38, 12, 2, '#c08a5a'); R(ctx, 10, 40, 8, 2, '#8a5a3a'); R(ctx, 11, 31, 1, 7, '#6a4a2a'); R(ctx, 8, 30, 7, 2, '#58d26b'); R(ctx, 10, 29, 3, 1, '#7ae07a');
};
BG_DRAW.bg_schnee = (ctx, f) => {
  bgBands(ctx, 0, 44, ['#9cc8f0', '#b0d4f4', '#c4e0f8', '#d8ecfc']);
  for (let x = 0; x < W; x++) { const y = Math.round(26 + Math.abs(((x + 10) % 34) - 17) * .9); R(ctx, x, y, 1, 44 - y, '#9fb4d8'); if (y < 34) R(ctx, x, y, 1, 3, '#ffffff'); }
  bgHill(ctx, 40, 2, 8, 1, '#e8f2ff'); R(ctx, 0, 46, W, 18, '#ffffff');
  for (let i = 0; i < 40; i++) P(ctx, Math.floor(bgHash(i) * W), 46 + Math.floor(bgHash(i + 2) * 18), '#dbe8fb');
  bgPine(ctx, 6, 30, 16, '#2f7a4a', '#25643c', true); bgPine(ctx, 15, 35, 11, '#2f7a4a', '#25643c', true); bgPine(ctx, 74, 32, 14, '#2f7a4a', '#25643c', true);
  R(ctx, 60, 44, 8, 7, '#ffffff'); R(ctx, 61, 38, 6, 6, '#ffffff'); R(ctx, 62, 34, 4, 4, '#ffffff'); P(ctx, 63, 35, '#1a1030'); P(ctx, 65, 35, '#1a1030'); P(ctx, 64, 36, '#ff9a2a'); R(ctx, 61, 38, 6, 1, '#e83a3a'); P(ctx, 66, 39, '#e83a3a'); P(ctx, 64, 40, '#1a1030'); P(ctx, 64, 42, '#1a1030'); R(ctx, 61, 32, 6, 2, '#2a2140'); R(ctx, 60, 34, 8, 1, '#2a2140'); P(ctx, 59, 40, '#8a5a3a'); P(ctx, 58, 39, '#8a5a3a'); P(ctx, 69, 40, '#8a5a3a'); P(ctx, 70, 39, '#8a5a3a');
};
BG_DRAW.bg_kirsch = (ctx, f) => {
  bgBands(ctx, 0, 46, ['#ffe0ee', '#ffe8f2', '#fff0f6', '#fff6fa']); bgHill(ctx, 40, 1.5, 7, 2, '#f2d6e6');
  R(ctx, 0, 46, W, 18, '#b9e3a0'); for (let i = 0; i < 40; i++) P(ctx, Math.floor(bgHash(i) * W), 46 + Math.floor(bgHash(i + 1) * 18), i % 2 ? '#a3d68a' : '#ffc6e0');
  for (let y = 46; y < H; y++) R(ctx, 34 - (y - 46), y, 12 + (y - 46) * 2, 1, '#f2e2c6');
  const tree = (x, s) => { R(ctx, x, 22 * s + 14, 3, 46 - (22 * s + 14), '#6a4232'); R(ctx, x - 3, 26, 3, 1, '#6a4232'); R(ctx, x + 3, 24, 4, 1, '#6a4232');
    for (let i = 0; i < 46; i++) { const a = bgHash(i + x) * Math.PI * 2, r = bgHash(i + x + 1) * 12 * s, px = x + 1 + Math.cos(a) * r * 1.3, py = 18 + Math.sin(a) * r * .8; R(ctx, px, py, 2, 2, ['#ff9ac8', '#ffb8d8', '#ffd6ea', '#ff7ab8'][i % 4]); } };
  tree(14, 1); tree(66, .8);
  R(ctx, 30, 50, 20, 1, '#8a5a3a'); R(ctx, 31, 51, 1, 3, '#6a4232'); R(ctx, 48, 51, 1, 3, '#6a4232'); R(ctx, 30, 48, 20, 1, '#a0623a');
};
BG_DRAW.bg_insel = (ctx, f) => {
  bgBands(ctx, 0, 34, ['#4fb8ff', '#66c4ff', '#7ccfff', '#94daff', '#ade4ff']); bgSun(ctx, 62, 6); bgCloud(ctx, 10, 8, 12, '#ffffff', '#e6f2ff');
  R(ctx, 0, 34, W, 30, '#1f9fd6'); for (let y = 36; y < H; y += 3) for (let x = (y * 7 + Math.floor(f / 2)) % 9; x < W; x += 9) R(ctx, x, y, 3, 1, '#58c4ec');
  R(ctx, 0, 34, W, 1, '#c9f0ff');
  for (let x = 14; x < 66; x++) { const h = Math.round(9 - Math.pow((x - 40) / 26, 2) * 9); R(ctx, x, 46 - h, 1, h + 4, '#ffe0a0'); P(ctx, x, 46 - h, '#fff0c8'); }
  R(ctx, 12, 49, 56, 2, '#7ad4f0'); R(ctx, 18, 43, 4, 2, '#9a8a7a'); R(ctx, 58, 44, 3, 2, '#8a7a6a');
  for (let j = 0; j < 18; j++) R(ctx, 44 + Math.round(Math.sin(j / 6) * 3), 20 + j, 2, 1, j % 3 ? '#a8743a' : '#8a5a2a');
  const fr = [[-9, 2], [-7, 0], [-4, -1], [0, -2], [4, -1], [7, 0], [9, 2]]; fr.forEach(([dx, dy], i) => { for (let k = 0; k <= Math.abs(dx); k++) P(ctx, 45 + Math.sign(dx) * k, 19 + dy + Math.round(k * k / 14), i % 2 ? '#2f9a3a' : '#3fbf4a'); });
  P(ctx, 44, 21, '#6a4a2a'); P(ctx, 46, 21, '#6a4a2a'); P(ctx, 45, 22, '#6a4a2a');
};
BG_DRAW.bg_zimmer = (ctx, f) => {
  R(ctx, 0, 0, W, 44, '#ffe8f3'); for (let x = 0; x < W; x += 8) R(ctx, x, 0, 4, 44, '#ffd9ec'); for (let y = 5; y < 42; y += 10) for (let x = 6; x < W; x += 16) { P(ctx, x, y, '#ffb3d6'); P(ctx, x + 1, y, '#ffb3d6'); P(ctx, x, y + 1, '#ffb3d6'); P(ctx, x + 1, y + 1, '#ffb3d6'); P(ctx, x - 1, y, '#ffb3d6'); P(ctx, x + 2, y, '#ffb3d6'); P(ctx, x, y + 2, '#ffb3d6'); P(ctx, x + 1, y + 2, '#ffb3d6'); }
  R(ctx, 0, 42, W, 2, '#fff4fa'); R(ctx, 0, 44, W, 20, '#e0b896'); for (let x = 0; x < W; x += 10) R(ctx, x, 44, 1, 20, '#c99a76'); for (let y = 48; y < H; y += 5) for (let x = (y * 3) % 10; x < W; x += 20) R(ctx, x, y, 6, 1, '#d2a882'); R(ctx, 0, 44, W, 1, '#a87a56');
  R(ctx, 6, 9, 15, 14, '#ffffff'); R(ctx, 7, 10, 13, 12, '#8fd6ff'); R(ctx, 7, 18, 13, 4, '#a6e0ff'); R(ctx, 13, 10, 1, 12, '#ffffff'); R(ctx, 7, 15, 13, 1, '#ffffff'); P(ctx, 9, 12, '#ffffff'); P(ctx, 10, 12, '#ffffff'); P(ctx, 16, 13, '#ffffff');
  R(ctx, 3, 7, 21, 2, '#c08a5a'); R(ctx, 3, 9, 3, 16, '#ff8fc7'); R(ctx, 21, 9, 3, 16, '#ff8fc7'); R(ctx, 4, 9, 1, 16, '#ffb3d6'); R(ctx, 22, 9, 1, 16, '#ffb3d6');
  R(ctx, 62, 18, 12, 2, '#a87a56'); R(ctx, 64, 12, 3, 6, '#ff5ca8'); R(ctx, 68, 14, 3, 4, '#3fa9ff'); R(ctx, 71, 15, 2, 3, '#58d26b'); P(ctx, 72, 14, '#3fbf4a');
  R(ctx, 64, 28, 10, 16, '#c99a76'); R(ctx, 65, 33, 8, 1, '#a87a56'); R(ctx, 65, 38, 8, 1, '#a87a56'); P(ctx, 72, 36, '#ffd23f');
  R(ctx, 28, 48, 24, 9, '#ff8fc7'); R(ctx, 30, 49, 20, 7, '#ffb3d6'); for (let x = 31; x < 49; x += 3) { P(ctx, x, 52, '#ffffff'); P(ctx, x + 1, 52, '#ff8fc7'); } R(ctx, 28, 57, 24, 1, '#e070a8');
};

/* ================= JAHRESZEIT (Schalter „Hintergrund passt sich der Jahreszeit an“, Standard aus) ================= *
 * Winter (Dez–Feb): Schneekappen auf allem, was in den Himmel ragt, dazu leichter Schneefall. Herbst: fallende Blätter. Frühling: Blüten. */
const bgSeasonOf = d => { if (S && S.ui && S.ui.bgSeasonDev) return S.ui.bgSeasonDev; const m = (d || new Date()).getMonth() + 1; return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; };
function bgSeasonGround(ctx, id) {
  if (!S.settings.bgSeason || bgKind(id) !== 'out' || bgSeasonOf() !== 'winter') return;
  const img = ctx.getImageData(0, 0, W, H), d = img.data, gy = bgGroundY(id);
  const sky = (x, y) => { const i = (y * W + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2]; return b > 180 && b >= r + 25 && g >= r + 10 && r >= 70 || (r > 215 && g > 215 && b > 215 && y < gy - 3); };
  const caps = [];
  for (let x = 0; x < W; x++) for (let y = 4; y < Math.min(H - 1, gy + 6); y++) if (!sky(x, y) && sky(x, y - 1)) caps.push([x, y]);
  caps.forEach(([x, y]) => { const i = (y * W + x) * 4; d[i] = 255; d[i + 1] = 255; d[i + 2] = 255; const j = ((y + 1) * W + x) * 4; d[j] = (d[j] + 232) / 2; d[j + 1] = (d[j + 1] + 242) / 2; d[j + 2] = (d[j + 2] + 255) / 2; });
  ctx.putImageData(img, 0, 0);
}
function bgSeason(ctx, id, t, n) {
  if (!S.settings.bgSeason || bgKind(id) !== 'out' || !bgMoveOn()) return; const L = BG_LIFE[id] || [], se = bgSeasonOf();
  if (se === 'winter' && !L.includes('snow')) BG_FX.snow(ctx, t, Math.ceil(n * .6));
  else if (se === 'autumn' && !L.includes('leaf')) BG_FX.leaf(ctx, t, Math.ceil(n * .5));
  else if (se === 'spring' && !L.includes('petal')) BG_FX.petal(ctx, t, Math.ceil(n * .5));
}

/* ================= v3.254: SECHS NEUE HINTERGRÜNDE ================= *
 * Advent-Stube (Kerzen nach Adventssonntagen), Werkstatt (mit Dartscheibe), Bahnhof bei Nacht (Uhr zeigt die echte Zeit, ab und zu fährt ein Zug),
 * Gewächshaus, Leuchtturm (drehender Lichtstrahl), Retro-Kinderzimmer (Röhrenfernseher, Lavalampe). */
[
  ['bg_advent', 'Advent-Stube', 220, 'Kerzen am Kranz, Lichterkette und Schnee vor dem Fenster.'],
  ['bg_werkstatt', 'Werkstatt', 260, 'Werkbank, Werkzeugwand und eine Dartscheibe.'],
  ['bg_bahnhof', 'Bahnhof bei Nacht', 300, 'Laternen, Bahnhofsuhr und ab und zu ein Zug.'],
  ['bg_gewaechshaus', 'Gewächshaus', 240, 'Glasdach, Töpfe und hängende Pflanzen.'],
  ['bg_leuchtturm', 'Leuchtturm', 280, 'Klippe, Meer und ein drehender Lichtstrahl.'],
  ['bg_retrozimmer', 'Retro-Kinderzimmer', 260, 'Röhrenfernseher, Kassetten und eine Lavalampe.'],
].forEach(([id, name, price, desc]) => I({id, name, price, type: 'bg', desc, neu: 1}));
ITEMS.forEach(i => { if (!ITEM[i.id]) ITEM[i.id] = i; });
function adventLit(d) { // brennende Kerzen: ab 1. Advent eine, … ab 4. Advent alle vier; bis 6. Januar bleiben alle an
  d = d || new Date(); const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate(); if (m === 1 && day <= 6) return 4; if (m < 11) return 0;
  const a4 = new Date(y, 11, 24); a4.setDate(24 - a4.getDay()); const t = new Date(y, m - 1, day); let n = 0;
  for (let k = 3; k >= 0; k--) { const s = new Date(a4); s.setDate(a4.getDate() - k * 7); if (t >= s) n++; } return m === 12 && day >= 24 ? 4 : n; }
BG_DRAW.bg_advent = (ctx, f) => {
  R(ctx, 0, 0, W, 44, '#f3d6b8'); for (let y = 3; y < 44; y += 8) for (let x = (y % 16 ? 4 : 0); x < W; x += 8) { P(ctx, x, y, '#e8c29c'); P(ctx, x + 1, y + 1, '#e8c29c'); }
  R(ctx, 0, 44, W, 20, '#a8744a'); for (let x = 0; x < W; x += 12) R(ctx, x, 44, 1, 20, '#8a5a3a'); R(ctx, 0, 44, W, 1, '#6a4228');
  R(ctx, 6, 8, 20, 18, '#ffffff'); R(ctx, 7, 9, 18, 16, '#8fc8f0'); R(ctx, 7, 9, 18, 5, '#7ab8e8'); R(ctx, 16, 9, 1, 16, '#ffffff'); R(ctx, 7, 17, 18, 1, '#ffffff'); R(ctx, 6, 25, 20, 2, '#ffffff'); R(ctx, 5, 27, 22, 1, '#c9a07a');
  for (let i = 0; i < 6; i++) P(ctx, 8 + ((i * 7 + Math.floor(f / 3)) % 16), 10 + ((i * 5 + Math.floor(f / 2)) % 14), '#ffffff');
  R(ctx, 15, 11, 3, 3, '#ffd23f'); P(ctx, 16, 10, '#ffd23f'); P(ctx, 14, 12, '#ffd23f'); P(ctx, 18, 12, '#ffd23f'); P(ctx, 16, 14, '#ffd23f');
  const LC = ['#ff5c5c', '#ffd23f', '#58d26b', '#5cc8ff', '#ff8fd0']; for (let x = 0; x < W; x += 2) { const y = 3 + Math.round(Math.sin(x / 6) * 2); P(ctx, x, y, '#2f6a3a'); if (x % 6 === 0) P(ctx, x, y + 1, (Math.floor(f / 4) + x / 6) % 3 ? LC[(x / 6) % LC.length] : '#6a5a4a'); }
  R(ctx, 54, 40, 24, 2, '#8a5a3a'); R(ctx, 56, 42, 2, 2, '#6a4228'); R(ctx, 74, 42, 2, 2, '#6a4228');
  for (let a = 0; a < 26; a++) { const ang = a / 26 * Math.PI * 2; P(ctx, 66 + Math.cos(ang) * 8, 37 + Math.sin(ang) * 2.4, a % 4 ? '#2f7a3a' : '#e83a3a'); P(ctx, 66 + Math.cos(ang) * 7, 38 + Math.sin(ang) * 2, '#25643c'); }
  const lit = adventLit(); [[59, 0], [63, 1], [69, 2], [73, 3]].forEach(([x, i]) => { R(ctx, x, 30 + (i % 2), 2, 7 - (i % 2), '#e8303a'); R(ctx, x, 30 + (i % 2), 1, 7 - (i % 2), '#ff6b6b'); if (i < lit) { P(ctx, x, 28 + (i % 2), f % 6 < 3 ? '#ffd23f' : '#ff9a2a'); P(ctx, x + (f % 8 < 4 ? 1 : 0), 27 + (i % 2), '#fff3a0'); } });
};
BG_DRAW.bg_werkstatt = (ctx, f) => {
  for (let x = 0; x < W; x += 8) { R(ctx, x, 0, 8, 46, x % 16 ? '#8a6444' : '#7f5c3e'); R(ctx, x, 0, 1, 46, '#6a4a30'); }
  R(ctx, 0, 46, W, 18, '#8e8e96'); for (let i = 0; i < 30; i++) P(ctx, Math.floor(bgHash(i) * W), 46 + Math.floor(bgHash(i + 1) * 18), '#7a7a84'); R(ctx, 0, 46, W, 1, '#5a5a64');
  R(ctx, 3, 8, 24, 20, '#c8a070'); for (let y = 10; y < 27; y += 3) for (let x = 5; x < 26; x += 3) P(ctx, x, y, '#8a6a44');
  R(ctx, 6, 11, 1, 9, '#6a4a30'); R(ctx, 4, 10, 5, 3, '#9aa3b8'); R(ctx, 11, 11, 2, 10, '#9aa3b8'); R(ctx, 10, 11, 4, 2, '#9aa3b8'); P(ctx, 11, 11, '#8e8e96');
  R(ctx, 17, 11, 1, 6, '#e8303a'); R(ctx, 17, 17, 1, 5, '#c9c9d9'); R(ctx, 21, 12, 4, 8, '#c9c9d9'); for (let y = 13; y < 20; y++) P(ctx, 25, y, y % 2 ? '#9aa3b8' : '#c9c9d9'); R(ctx, 21, 10, 3, 2, '#8a5a3a');
  const cx = 66, cy = 14; for (let r = 7; r >= 0; r--) { const col = r === 7 ? '#1a1030' : r === 0 ? '#e8303a' : r === 1 ? '#3fb950' : r % 2 ? '#f3e6cf' : '#1a1030'; for (let a = 0; a < 48; a++) { const ang = a / 48 * Math.PI * 2; P(ctx, cx + Math.round(Math.cos(ang) * r), cy + Math.round(Math.sin(ang) * r), col); } }
  [[3, -2], [-2, 1], [1, 3]].forEach(([dx, dy]) => { P(ctx, cx + dx, cy + dy, '#c9c9d9'); P(ctx, cx + dx + 1, cy + dy - 1, '#ff5ca8'); P(ctx, cx + dx + 2, cy + dy - 2, '#ff5ca8'); });
  R(ctx, 48, 36, 32, 3, '#a0623a'); R(ctx, 48, 39, 32, 1, '#6a4228'); R(ctx, 50, 40, 2, 6, '#6a4228'); R(ctx, 76, 40, 2, 6, '#6a4228'); R(ctx, 70, 31, 6, 5, '#5a626e'); R(ctx, 72, 29, 2, 2, '#9aa2ae'); R(ctx, 52, 33, 8, 3, '#e8c078'); R(ctx, 61, 34, 4, 2, '#3fa9ff');
  R(ctx, 39, 0, 1, 6, '#2a2140'); R(ctx, 36, 6, 7, 2, '#3a3a44'); P(ctx, 38, 8, '#ffe14f'); P(ctx, 39, 8, '#ffe14f'); P(ctx, 40, 8, '#ffe14f');
};
BG_DRAW.bg_bahnhof = (ctx, f) => {
  bgBands(ctx, 0, 40, ['#0b0a2a', '#12123a', '#1a1a4a', '#24245a']); for (let i = 0; i < 16; i++) if ((f + i * 3) % 23) P(ctx, Math.floor(bgHash(i) * W), Math.floor(bgHash(i + 3) * 14) + 10, '#e8e6ff');
  for (let x = 0; x < W; x += 2) P(ctx, x, 30 + Math.round(Math.sin(x / 5) * 1) + (x % 9 ? 0 : -3), '#1a1838'); R(ctx, 0, 32, W, 8, '#1a1838'); for (let i = 0; i < 12; i++) P(ctx, 3 + i * 7, 34 + (i % 3), (f + i) % 17 ? '#ffd27a' : '#1a1838');
  R(ctx, 0, 0, W, 4, '#3a3a50'); R(ctx, 0, 4, W, 1, '#22222e'); for (let x = 4; x < W; x += 18) { R(ctx, x, 4, 2, 42, '#4a4a60'); R(ctx, x - 2, 5, 6, 1, '#4a4a60'); }
  R(ctx, 0, 46, W, 5, '#6a6a78'); R(ctx, 0, 46, W, 1, '#8a8a98'); for (let x = 0; x < W; x += 4) P(ctx, x, 49, '#ffd23f'); R(ctx, 0, 51, W, 13, '#2a2a34');
  for (let x = 0; x < W; x += 5) R(ctx, x, 56, 3, 1, '#5a4a3a'); R(ctx, 0, 54, W, 1, '#9aa3b8'); R(ctx, 0, 59, W, 1, '#9aa3b8');
  [[13, 9], [67, 9]].forEach(([x, y]) => { R(ctx, x, y, 1, 37, '#2a2a34'); R(ctx, x - 2, y, 5, 3, '#3a3a44'); ctx.globalAlpha = .25; ctx.fillStyle = '#ffd27a'; ctx.fillRect(x - 5, y + 3, 11, 6); ctx.globalAlpha = 1; R(ctx, x - 1, y + 3, 3, 2, '#ffe9a0'); });
  const cx = 40, cy = 11; R(ctx, cx, 4, 1, 3, '#2a2a34'); for (let a = 0; a < 40; a++) { const ang = a / 40 * Math.PI * 2; P(ctx, cx + Math.round(Math.cos(ang) * 5), cy + Math.round(Math.sin(ang) * 5), '#1a1030'); }
  for (let r = 0; r < 5; r++) for (let a = 0; a < 40; a++) { const ang = a / 40 * Math.PI * 2; P(ctx, cx + Math.round(Math.cos(ang) * r), cy + Math.round(Math.sin(ang) * r), '#f4f0e0'); }
  const d = new Date(), hA = ((d.getHours() % 12) + d.getMinutes() / 60) / 12 * Math.PI * 2 - Math.PI / 2, mA = d.getMinutes() / 60 * Math.PI * 2 - Math.PI / 2;
  for (let r = 0; r <= 2; r++) P(ctx, cx + Math.round(Math.cos(hA) * r), cy + Math.round(Math.sin(hA) * r), '#1a1030'); for (let r = 0; r <= 4; r++) P(ctx, cx + Math.round(Math.cos(mA) * r), cy + Math.round(Math.sin(mA) * r), '#e8303a');
  const t = now() / 1000, per = 26, k = (t % per) / per; if (k < .3) { const x = Math.round(84 - k / .3 * 220); R(ctx, x, 52, 120, 6, '#2f5ab0'); R(ctx, x, 51, 120, 1, '#5c8ae8'); for (let w = 4; w < 116; w += 9) R(ctx, x + w, 53, 5, 2, '#ffe14f'); R(ctx, x, 58, 120, 1, '#1a1030'); R(ctx, x - 2, 53, 2, 4, '#e83a3a'); }
};
BG_DRAW.bg_gewaechshaus = (ctx, f) => {
  bgBands(ctx, 0, 46, ['#9fd8ff', '#b2e0ff', '#c6eaff', '#d8f2ff']);
  for (let x = 0; x < W; x += 13) R(ctx, x, 0, 1, 46, '#e8f4ee'); for (let y = 0; y < 46; y += 11) R(ctx, 0, y, W, 1, '#e8f4ee'); for (let x = 0; x < W; x++) P(ctx, x, Math.abs((x % 26) - 13) / 2 | 0, '#e8f4ee');
  for (let i = 0; i < 6; i++) { const x = 6 + i * 13; ctx.globalAlpha = .18; ctx.fillStyle = '#ffffff'; ctx.fillRect(x, 2, 3, 40); ctx.globalAlpha = 1; }
  R(ctx, 0, 46, W, 18, '#8aa68a'); for (let y = 46; y < H; y += 4) for (let x = (y % 8 ? 2 : 0); x < W; x += 8) R(ctx, x, y, 7, 3, '#9ab89a');
  [[8, 2, 7], [70, 3, 9]].forEach(([x, y, len]) => { R(ctx, x, 0, 1, y, '#6a5a4a'); R(ctx, x - 3, y, 7, 3, '#c8743a'); for (let j = 0; j < len; j++) { P(ctx, x - 3 + (j % 3), y + 3 + j, '#3fb950'); P(ctx, x + 2 - (j % 2), y + 3 + j, '#2f9a3a'); } });
  R(ctx, 0, 38, 22, 2, '#a0623a'); R(ctx, 2, 40, 2, 6, '#6a4228'); R(ctx, 18, 40, 2, 6, '#6a4228'); R(ctx, 58, 38, 22, 2, '#a0623a'); R(ctx, 60, 40, 2, 6, '#6a4228'); R(ctx, 76, 40, 2, 6, '#6a4228');
  const pot = (x, c, kind) => { R(ctx, x, 34, 5, 4, '#c8743a'); R(ctx, x - 1, 34, 7, 1, '#a85a2a'); if (kind === 0) { R(ctx, x + 2, 27, 1, 7, '#2f9a3a'); P(ctx, x + 1, 29, '#3fb950'); P(ctx, x + 3, 31, '#3fb950'); R(ctx, x + 1, 25, 3, 2, c); } else if (kind === 1) { R(ctx, x + 1, 28, 3, 6, '#3fbf4a'); P(ctx, x, 30, '#3fbf4a'); P(ctx, x + 4, 29, '#3fbf4a'); P(ctx, x + 2, 27, c); } else { for (let j = 0; j < 5; j++) P(ctx, x + (j % 2 ? 0 : 4), 29 + j, '#2f9a3a'); R(ctx, x + 1, 28, 3, 6, '#58d26b'); } };
  pot(2, '#ff8fd0', 0); pot(9, '#ffd23f', 1); pot(15, '#b98cff', 2); pot(60, '#ff6b6b', 1); pot(67, '#ffd23f', 0); pot(73, '#5cc8ff', 2);
  R(ctx, 30, 52, 6, 4, '#3fa9ff'); R(ctx, 36, 50, 4, 1, '#3fa9ff'); P(ctx, 40, 49, '#3fa9ff'); R(ctx, 31, 51, 3, 1, '#2a7ad0');
};
BG_DRAW.bg_leuchtturm = (ctx, f) => {
  bgBands(ctx, 0, 40, ['#7cc4f4', '#92d0f8', '#a8dcfc', '#bee6ff']); bgCloud(ctx, 46, 7, 11, '#ffffff', '#e6f2ff');
  R(ctx, 0, 38, W, 26, '#2a8ac8'); for (let y = 40; y < H; y += 3) for (let x = (y * 5 + Math.floor(f / 2)) % 11; x < W; x += 11) R(ctx, x, y, 3, 1, '#5cb0e0');
  for (let x = 0; x < 34; x++) { const h = Math.round(22 - Math.pow(x / 34, 2) * 18 + Math.sin(x / 3) * 1.2); R(ctx, x, 64 - h - 8, 1, h + 8, x % 5 ? '#7a7068' : '#6a6058'); P(ctx, x, 64 - h - 8, '#58a050'); P(ctx, x, 64 - h - 7, '#4a8a44'); }
  const lx = 12, top = 12; for (let y = top; y < 42; y++) { const w = 6 + Math.floor((y - top) / 8); R(ctx, lx - Math.floor(w / 2), y, w, 1, Math.floor((y - top) / 5) % 2 ? '#e8303a' : '#ffffff'); }
  R(ctx, lx - 4, top - 1, 8, 1, '#2a2140'); R(ctx, lx - 3, top - 6, 6, 5, '#ffe14f'); R(ctx, lx - 3, top - 6, 1, 5, '#2a2140'); R(ctx, lx + 2, top - 6, 1, 5, '#2a2140'); R(ctx, lx - 4, top - 8, 8, 2, '#e8303a'); P(ctx, lx, top - 9, '#2a2140'); R(ctx, lx - 1, 34, 2, 4, '#5a3a2a');
  const ang = (now() / 1000) * 1.1, dx = Math.cos(ang); if (Math.abs(dx) > .15) { ctx.globalAlpha = .35 * Math.abs(dx); ctx.fillStyle = '#ffe14f'; for (let i = 1; i < 70; i++) { const x = lx + Math.sign(dx) * i, w = 1 + Math.floor(i / 9); ctx.fillRect(Math.round(x), top - 4 - Math.floor(w / 2), 1, w); } ctx.globalAlpha = 1; }
};
BG_DRAW.bg_retrozimmer = (ctx, f) => {
  R(ctx, 0, 0, W, 44, '#4ab8b0'); for (let y = 2; y < 44; y += 9) for (let x = (y % 18 ? 0 : 6); x < W; x += 12) { P(ctx, x, y, '#ff8fd0'); P(ctx, x + 1, y + 1, '#ffd23f'); P(ctx, x + 2, y, '#ff8fd0'); P(ctx, x + 6, y + 4, '#ffffff'); }
  R(ctx, 0, 44, W, 20, '#7a5ad0'); for (let y = 46; y < H; y += 4) for (let x = (y % 8 ? 0 : 4); x < W; x += 8) R(ctx, x, y, 3, 2, '#8e70e0'); R(ctx, 0, 44, W, 1, '#4a3a8a');
  R(ctx, 3, 36, 22, 10, '#8a5a3a'); R(ctx, 3, 36, 22, 1, '#a0723a'); R(ctx, 5, 39, 8, 1, '#6a4228'); R(ctx, 15, 39, 8, 1, '#6a4228');
  R(ctx, 4, 20, 20, 16, '#3a3a44'); R(ctx, 5, 21, 14, 12, '#1a1a22'); R(ctx, 20, 22, 3, 2, '#9aa2ae'); P(ctx, 21, 26, '#e8303a'); P(ctx, 21, 28, '#58d26b');
  if (Math.floor(f / 40) % 2) { for (let y = 22; y < 32; y++) for (let x = 6; x < 18; x++) if (bgHash(x * 31 + y * 7 + f) > .55) P(ctx, x, y, '#c9c9d9'); }
  else { R(ctx, 6, 22, 12, 10, '#3a7ae0'); R(ctx, 6, 29, 12, 3, '#3fb950'); R(ctx, 8 + (f % 8), 26, 2, 3, '#e8303a'); R(ctx, 13, 25, 3, 1, '#ffd23f'); }
  R(ctx, 10, 17, 1, 3, '#1a1a22'); R(ctx, 16, 15, 1, 5, '#1a1a22');
  R(ctx, 32, 6, 14, 18, '#ffffff'); R(ctx, 33, 7, 12, 16, '#2a2140'); for (let i = 0; i < 5; i++) R(ctx, 35 + i * 2, 18 - i * 2, 2, 2 + i * 2, ['#ff5c5c', '#ffd23f', '#58d26b', '#5cc8ff', '#b98cff'][i]); R(ctx, 34, 8, 10, 2, '#ffd23f');
  R(ctx, 56, 14, 20, 2, '#8a5a3a'); for (let i = 0; i < 6; i++) { R(ctx, 57 + i * 3, 9, 2, 5, ['#ff5c5c', '#2a2140', '#5cc8ff', '#ffd23f', '#ff8fd0', '#58d26b'][i]); P(ctx, 57 + i * 3, 11, '#ffffff'); }
  R(ctx, 58, 46, 16, 8, '#ff5ca8'); R(ctx, 56, 48, 20, 6, '#ff5ca8'); R(ctx, 59, 47, 6, 2, '#ff8fc7');
  R(ctx, 70, 30, 4, 12, '#5cc8ff'); R(ctx, 69, 42, 6, 3, '#9aa2ae'); R(ctx, 70, 28, 4, 2, '#9aa2ae'); const b1 = 31 + Math.round((Math.sin(f / 9) + 1) * 4), b2 = 31 + Math.round((Math.cos(f / 7) + 1) * 4); R(ctx, 71, b1, 2, 2, '#ff5ca8'); R(ctx, 70, b2, 3, 2, '#ff8fd0');
};
BG_LIFE.bg_gewaechshaus = ['fly']; BG_LIFE.bg_leuchtturm = ['bird', 'glint'];
