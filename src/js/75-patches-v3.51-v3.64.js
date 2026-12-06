/* ===== v3.51: Reiter-Leiste als echte Spielkassetten mit Pixel-Cover ===== */
const CART_COL = {pet: ['#8a5cf0', '#5a34b8', '#b99bff'], quests: ['#e8a800', '#a87400', '#ffd36a'], arena: ['#e0413c', '#9c1f22', '#ff8a82'], shop: ['#e0559a', '#9e2c66', '#ff9cc8'], more: ['#21b5b5', '#137a7a', '#7ef0ee']};
const CW = 40, CH = 30;
function cartArt(cv, tab) {
  const c = cv.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; c.clearRect(0, 0, CW, CH); const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }; const px = (x, y, col) => r(x, y, 1, 1, col);
  const sky = (cols) => cols.forEach((col, i) => r(0, Math.round(i * CH / cols.length), CW, Math.ceil(CH / cols.length) + 1, col));
  try {
    if (tab === 'pet') {
      sky(['#2a1a5e', '#3e2580', '#5c3aa8', '#8a5cd0', '#c98ae8']); [[4, 3], [12, 6], [30, 2], [35, 8], [22, 4], [8, 10]].forEach(([x, y]) => px(x, y, '#fff6c8')); r(29, 3, 4, 4, '#fff1a8'); r(30, 3, 2, 1, '#ffffff');
      r(0, 24, CW, 6, '#3fa34d'); r(0, 24, CW, 1, '#7ed957'); for (let x = 1; x < CW; x += 4) px(x, 25, '#2e7d32');
      const p = S && S.pet; if (p && p.stage > 0 && !p.dead) { const off = document.createElement('canvas'); off.width = 64; off.height = 64; const oc = off.getContext('2d'); const m = buildMonster(p.line, p.stage, {mood: 'happy', shiny: p.shiny, frame: 3, look: p.look}); drawPet(oc, m, 32, 62 - m.geo.bottom, p.equip || {}, 3); c.imageSmoothingEnabled = false; const top = Math.max(0, 62 - m.geo.bottom + m.geo.top - 2), hh = 64 - top, ww = Math.min(64, Math.round(hh * 0.95)); const dh = 25, dw = Math.round(dh * ww / hh); c.drawImage(off, 32 - ww / 2, top, ww, hh, Math.round(20 - dw / 2), 25 - dh, dw, dh); }
      else { r(16, 11, 8, 12, '#fff3d6'); r(15, 13, 10, 8, '#fff3d6'); r(17, 14, 2, 2, '#ff8fc7'); r(21, 18, 2, 2, '#7ad4ff'); r(16, 22, 8, 1, '#c9b48a'); }
    } else if (tab === 'quests') {
      sky(['#5ec8ff', '#7fd6ff', '#a6e4ff']); r(31, 2, 6, 6, '#ffd23f'); r(32, 1, 4, 8, '#ffd23f'); r(33, 3, 2, 2, '#fff6c8'); r(0, 25, CW, 5, '#58b84a'); r(0, 25, CW, 1, '#8be06a');
      r(6, 6, 24, 20, '#f6e3b4'); r(6, 6, 24, 2, '#d9b87a'); r(6, 24, 24, 2, '#d9b87a'); r(4, 5, 3, 22, '#c99a5a'); r(29, 5, 3, 22, '#c99a5a'); r(4, 5, 3, 1, '#8a5a2a'); r(29, 26, 3, 1, '#8a5a2a');
      [10, 15, 20].forEach((y, i) => { r(9, y, 4, 4, '#ffffff'); r(9, y, 4, 1, '#5a4a3a'); r(9, y + 3, 4, 1, '#5a4a3a'); r(9, y, 1, 4, '#5a4a3a'); r(12, y, 1, 4, '#5a4a3a'); if (i < 2) { px(10, y + 2, '#2e9e3a'); px(11, y + 1, '#2e9e3a'); px(12, y, '#2e9e3a'); } r(15, y + 1, i === 2 ? 8 : 11, 1, '#7a6040'); r(15, y + 3, 6, 1, '#b8a07a'); });
      r(22, 19, 5, 5, '#d63a3a'); px(24, 21, '#ff8a82');
    } else if (tab === 'arena') {
      sky(['#2a0a14', '#4a1020', '#7a1a2a', '#b8302c']); r(5, 4, 5, 5, '#ffe9b0'); r(6, 4, 4, 1, '#fff'); for (let x = 0; x < CW; x++) { const h = 4 + Math.round(Math.abs(Math.sin(x / 4)) * 5); r(x, 24 - h, 1, h, '#2a0f18'); } r(0, 24, CW, 6, '#3a1a1a'); r(0, 24, CW, 1, '#6a2a22');
      for (let i = 0; i < 14; i++) { px(12 + i, 6 + i, '#e8ecff'); px(13 + i, 6 + i, '#9aa3c8'); px(27 - i, 6 + i, '#e8ecff'); px(26 - i, 6 + i, '#9aa3c8'); }
      r(10, 19, 6, 2, '#ffcf3f'); r(24, 19, 6, 2, '#ffcf3f'); r(12, 21, 2, 3, '#8a5a2a'); r(26, 21, 2, 3, '#8a5a2a'); [[19, 4], [20, 3], [21, 4], [20, 2]].forEach(([x, y]) => px(x, y, '#ffd23f'));
      [[6, 22], [33, 21], [3, 20], [36, 23]].forEach(([x, y]) => { px(x, y, '#ff8a3d'); px(x, y - 1, '#ffd23f'); });
    } else if (tab === 'shop') {
      sky(['#ffd6ea', '#ffe6f2']); r(0, 25, CW, 5, '#a97a5a'); r(0, 25, CW, 1, '#d4a37a');
      r(5, 9, 30, 16, '#fff3e0'); r(5, 9, 30, 1, '#5a3a2a'); r(4, 5, 32, 5, '#ff5ca8'); for (let x = 4; x < 36; x += 4) r(x, 5, 2, 5, '#ffffff'); for (let x = 4; x < 36; x += 4) { px(x, 10, '#ff5ca8'); px(x + 1, 10, '#ff5ca8'); }
      r(8, 13, 10, 8, '#7ad4ff'); r(8, 13, 10, 1, '#5a3a2a'); px(9, 14, '#ffffff'); px(10, 15, '#ffffff'); r(22, 13, 9, 12, '#b8743a'); r(22, 13, 9, 1, '#5a3a2a'); px(29, 19, '#ffd23f');
      r(14, 2, 12, 4, '#5a3a2a'); r(15, 3, 10, 2, '#ffd23f'); [[10, 23], [13, 23], [11, 22]].forEach(([x, y]) => { r(x, y, 3, 2, '#ffcf3f'); px(x + 1, y, '#fff6c8'); });
    } else {
      sky(['#0e3a3a', '#145252', '#1c6e6e', '#2a9090']); [[3, 4], [9, 2], [33, 3], [37, 9], [26, 1], [2, 14]].forEach(([x, y]) => px(x, y, '#c8fff8'));
      const g = (cx, cy, R, col, hole) => { for (let y = -R - 2; y <= R + 2; y++) for (let x = -R - 2; x <= R + 2; x++) { const d = Math.hypot(x, y), a = Math.atan2(y, x); const tooth = d <= R + 2 && d > R && (Math.round(a / (Math.PI / 4)) % 2 === 0 ? true : false) && Math.abs(Math.sin(a * 4)) < 0.5; if ((d <= R && d > hole) || tooth) px(cx + x, cy + y, col); } };
      g(15, 15, 7, '#ffd23f', 2.5); g(28, 21, 4, '#ff8fc7', 1.5); r(0, 26, CW, 4, '#0b2a2a'); r(14, 14, 3, 3, '#0e3a3a'); [[30, 7], [31, 6], [32, 7], [31, 8]].forEach(([x, y]) => px(x, y, '#ffffff'));
    }
  } catch (e) { logErr('75:33', e); }
  LCD_MODE = old;
}
let _cartTab = null;
let _cartAnimT = 0;
{ const _rn = window.renderNav; window.renderNav = function (...a) { const nav0 = document.getElementById('nav'); const changed = _cartTab !== null && _cartTab !== S.ui.tab; if (changed) _cartAnimT = now() + 450; if (nav0) nav0.classList.toggle('still', now() > _cartAnimT); _cartTab = S.ui.tab; clearTimeout(window._cartStillT); window._cartStillT = setTimeout(() => { const n = document.getElementById('nav'); if (n) n.classList.add('still'); }, 480);
  const r = _rn.apply(this, a); try {
  document.querySelectorAll('#nav > button[data-tab]').forEach(b => { const id = b.dataset.tab; const col = CART_COL[id] || CART_COL.more; const name = (TABS.find(t => t[0] === id) || [])[1] || id;
    const extras = [...b.querySelectorAll('.dot, .navlk')].map(x => x.outerHTML).join('');
    b.classList.add('cartb'); b.style.setProperty('--cc', col[0]); b.style.setProperty('--cd', col[1]); b.style.setProperty('--cl', col[2]);
    b.innerHTML = `<span class="cshell"><span class="cgrip"></span><span class="clabel">${id === 'quests' && typeof qcOn === 'function' && qcOn() ? qcIcon('quests', 30, 'qc-nav') : `<canvas width="${CW}" height="${CH}"></canvas>`}</span><span class="cname">${esc(name)}</span></span>${extras}`;
    const cv = b.querySelector('canvas'); if (cv) cartArt(cv, id); }); // v3.329: Clean-Quests zeigen ein Linien-Symbol statt Pixel-Etikett
  document.getElementById('nav').classList.add('cartnav'); } catch (e) { logErr('75:45', e); } return r; }; }
// Klack beim Einstecken
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#nav.cartnav > button'); if (b && !b.classList.contains('on')) { try { tone(140, .04, 'square', 0, sfxGain, .18); setTimeout(() => tone(90, .05, 'square', 0, sfxGain, .2), 50); } catch (er) { logErr('75:47', er); } if (S && S.settings.vib && navigator.vibrate) try { navigator.vibrate(12); } catch (er) { logErr('75:47', er); } } }, true);
// Pixel-Cover zeigt das echte Pixelmonster → bei Entwicklung neu zeichnen
setInterval(() => { try { const c = document.querySelector('#nav [data-tab="pet"] canvas'); if (c && S.pet) { const k = S.pet.line + S.pet.stage + JSON.stringify(S.pet.equip || {}); if (c.dataset.k !== k) { c.dataset.k = k; cartArt(c, 'pet'); } } } catch (e) { logErr('75:49', e); } }, 5000);

/* ===== v3.57: Mechanisches Tasten-Klacken (synthetisch, lizenzfrei) für die Pflege-Tasten ===== */
let _noiseBuf = null;
function keyClick(up) {
  try { if (!S.settings.sound || S.settings.mute || S.settings.keyClick === false || !audio()) return; const t = AC.currentTime;
    if (!_noiseBuf) { _noiseBuf = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.06), AC.sampleRate); const d = _noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const burst = (dur, f, q, type, vol, delay = 0) => { const s = AC.createBufferSource(); s.buffer = _noiseBuf; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = AC.createGain(); const st = t + delay;
      g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(vol, st + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, st + dur); s.connect(fl); fl.connect(g); g.connect(sfxGain); s.start(st); s.stop(st + dur + 0.01); };
    const v = 0.9 + Math.random() * 0.2;
    if (!up) { burst(0.012, 3800 * v, 1.2, 'bandpass', 0.55); burst(0.045, 420 * v, 0.9, 'lowpass', 0.6, 0.004); burst(0.02, 1800 * v, 2, 'bandpass', 0.18, 0.006); } // Anschlag + „Thock“ des Gehäuses
    else burst(0.01, 2600 * v, 1.5, 'bandpass', 0.22); // leiser Rückfedern-Klick
  } catch (e) { logErr('75:61', e); }
}
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('.act.arc')) keyClick(false); }, true);
document.addEventListener('pointerup', e => { if (e.target.closest && e.target.closest('.act.arc')) keyClick(true); }, true);
hooks.before('boot', () => { if (S.settings.keyClick === undefined) S.settings.keyClick = true; });

/* ===== v3.58: Kuscheln mit Tageslaune, Streichel-Tempo und 5 Kuschel-Stufen ===== */
const CUD_MOODS = [{id: 'schmus', t: 'ist heute total verschmust – am liebsten sanft am Kopf.', zone: 'kopf', speed: 'sanft'}, {id: 'kitzel', t: 'ist heute kitzelig drauf – Bauch, und ruhig etwas schneller!', zone: 'bauch', speed: 'schnell'},
  {id: 'muede', t: 'ist etwas müde – ganz langsam und sanft mag es das jetzt.', zone: '', speed: 'sanft'}, {id: 'wild', t: 'ist voller Energie – wild durchwuscheln!', zone: '', speed: 'schnell'}, {id: 'seite', t: 'kuschelt sich heute gern an – die Seiten streicheln.', zone: 'seite', speed: 'mittel'}];
function cudPref(p) { const m = CUD_MOODS[Math.floor(Math.random() * CUD_MOODS.length)]; setTimeout(() => { const h = document.querySelector('#mbody .hint'); if (h) h.innerHTML = `<b>${esc(p.name)}</b> ${m.t} Irgendwo versteckt sich außerdem eine Kitzelstelle.`; }, 0); return m; }
function cudFeel(C, z, d) { C.moves++; const sp = d < 1.3 ? 'sanft' : d > 3 ? 'schnell' : 'mittel'; const P = C.pref || {}; let f = 1, ok = 0;
  if (P.speed === sp || (P.speed === 'mittel' && sp !== 'schnell')) { f += 0.35; ok++; } else if ((P.speed === 'sanft' && sp === 'schnell') || (P.speed === 'schnell' && sp === 'sanft')) f -= 0.4;
  if (P.zone && z === P.zone) { f += 0.35; ok++; } if (ok) C.good++;
  if (C.moves % 25 === 0) { const m = document.getElementById('cudmsg'); if (m) m.innerHTML = f > 1.2 ? pick(['Jaaa, genau so!', 'Mhhh, perfekt …', 'Mehr davon!', 'Prrrrr …']) : f < 0.8 ? pick(P.speed === 'sanft' ? ['Nicht so wild!', 'Sanfter bitte …'] : ['Schneller! Mehr!', 'Das kitzelt kaum …']) : pick(['Schön …', 'Okay, okay …', 'Ganz nett!']); }
  return f; }
function cudLevel(C) { const ratio = C.moves ? C.good / C.moves : 0; const secs = (now() - C.t0) / 1000; let lv = 1 + (ratio > .25) + (ratio > .5) + (ratio > .7 || C.found) + (ratio > .6 && C.found && secs > 6 ? 1 : 0); if (Math.random() < .08) lv = Math.min(5, lv + 1); lv = clamp(lv, 1, 5);
  return [null, {n: 'Kurzes Streicheln', fun: 6, bond: 1, say: 'Ganz nett – aber das geht noch besser.'}, {n: 'Gemütlich', fun: 10, bond: 2, say: 'Es entspannt sich langsam.'}, {n: 'Innig', fun: 14, bond: 3, say: 'Es schmiegt sich ganz an dich.'}, {n: 'Super-Kuscheln', fun: 18, bond: 4, say: 'Ihr zwei seid ein Herz und eine Seele!'}, {n: 'LEGENDÄRES KUSCHELN', fun: 24, bond: 6, say: 'Das war der beste Moment des Tages!'}][lv] && Object.assign({lv}, [null, {n: 'Kurzes Streicheln', fun: 6, bond: 1, say: 'Ganz nett – aber das geht noch besser.'}, {n: 'Gemütlich', fun: 10, bond: 2, say: 'Es entspannt sich langsam.'}, {n: 'Innig', fun: 14, bond: 3, say: 'Es schmiegt sich ganz an dich.'}, {n: 'Super-Kuscheln', fun: 18, bond: 4, say: 'Ihr zwei seid ein Herz und eine Seele!'}, {n: 'LEGENDÄRES KUSCHELN', fun: 24, bond: 6, say: 'Das war der beste Moment des Tages!'}][lv]); }
ACHIEVEMENTS.push(['cuddle5', 'Legendär verschmust', 'Einmal legendäres Kuscheln erreicht', s => (s.stats.cuddleLegend || 0) >= 1]);
FAQ.push(['Warum fühlt sich Kuscheln jedes Mal anders an?', 'Dein Pixelmonster hat beim Kuscheln jedes Mal eine andere Laune: mal verschmust (sanft am Kopf), mal kitzelig (Bauch, schneller), mal müde (ganz langsam) oder wild. Oben steht ein Tipp. Triffst du Tempo und Stelle, gibt es eine höhere Kuschel-Stufe – von „Kurzes Streicheln“ bis „Legendäres Kuscheln“ – mit mehr Laune und Bindung.']);

/* ===== v3.59: 5 eigene Sticker – Foto/Bild hochladen, freistellen, Sticker-Rand ===== */
const OWNSTK_MAX = 6;
function ownStkRegister() {
  S.ownStk = (S.ownStk || []).filter(x => x && x.img).slice(0, OWNSTK_MAX); const T = stkState();
  S.ownStk.forEach(o => { let s = STK[o.id]; if (!s) { s = {id: o.id, name: o.name, cat: 'Eigene', price: 0, rar: 'Holo', own: true}; Object.defineProperty(s, 'img', {get() { return (S.ownStk.find(x => x.id === o.id) || {}).img || ''; }, enumerable: true}); STICKERS.push(s); STK[o.id] = s; } s.name = o.name; T.own[o.id] = true; });
}
/* v3.73: Sticker-Formen – schneidet das Foto in eine Form (Stern, Herz, Kreis, Raute, Blume, Wolke) */
const OWNSTK_SHAPES = [['orig', 'Original', '▢'], ['circle', 'Kreis', '●'], ['star', 'Stern', '★'], ['heart', 'Herz', '♥'], ['diamond', 'Raute', '◆'], ['flower', 'Blume', '✿'], ['cloud', 'Wolke', '☁']];
function ownStkMask(x, N, shape) {
  const m = document.createElement('canvas'); m.width = m.height = N; const c = m.getContext('2d'); const cx = N / 2, cy = N / 2, R = N / 2 - 4; c.fillStyle = '#000'; c.beginPath();
  if (shape === 'circle') c.arc(cx, cy, R, 0, Math.PI * 2);
  else if (shape === 'star') { for (let i = 0; i < 10; i++) { const r = i % 2 ? R * 0.46 : R * 1.04, an = -Math.PI / 2 + i * Math.PI / 5; const px = cx + Math.cos(an) * r, py = cy + 1 + Math.sin(an) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); }
  else if (shape === 'heart') { const t = cy - R * 0.62, bt = cy + R * 0.98; c.moveTo(cx, bt); c.bezierCurveTo(cx - R * 1.25, cy + R * 0.2, cx - R * 1.05, t - R * 0.45, cx, t + R * 0.32); c.bezierCurveTo(cx + R * 1.05, t - R * 0.45, cx + R * 1.25, cy + R * 0.2, cx, bt); c.closePath(); }
  else if (shape === 'diamond') { c.moveTo(cx, cy - R * 1.05); c.lineTo(cx + R * 0.85, cy); c.lineTo(cx, cy + R * 1.05); c.lineTo(cx - R * 0.85, cy); c.closePath(); }
  else if (shape === 'flower') { for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; c.moveTo(cx + Math.cos(an) * R * 0.58 + R * 0.42, cy + Math.sin(an) * R * 0.58); c.arc(cx + Math.cos(an) * R * 0.58, cy + Math.sin(an) * R * 0.58, R * 0.42, 0, Math.PI * 2); } c.moveTo(cx + R * 0.6, cy); c.arc(cx, cy, R * 0.6, 0, Math.PI * 2); }
  else if (shape === 'cloud') { [[-0.5, 0.2, 0.4], [-0.05, -0.2, 0.5], [0.5, 0.1, 0.42], [0.05, 0.3, 0.45]].forEach(([dx, dy, r]) => { c.moveTo(cx + dx * R + r * R, cy + dy * R); c.arc(cx + dx * R, cy + dy * R, r * R, 0, Math.PI * 2); }); c.rect(cx - R * 0.5, cy + R * 0.2, R * 1.0, R * 0.55); }
  c.fill(); x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0); x.globalCompositeOperation = 'source-over';
}
/* v3.348 (Andi, F7): glatter weißer Rand wie bei echten Stickern. Der Rand entsteht aus der glatten Form (nicht aus den
   Pixel-Kanten), in 128er-Auflösung und mit weicher Kante; „Pixel-Look“ verpixelt nur noch das Motiv. o.dx/o.dy verschieben das Bild. */
const OWNSTK_N = 128;
function ownStkProcess(img, o) {
  const N = OWNSTK_N, pad = o.rim ? 10 : 4, inner = N - pad * 2; const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const art = mk(), x = art.getContext('2d'); const sq = Math.min(img.width, img.height) / (o.zoom || 1);
  { const lx = (img.width - sq) / (2 * sq), ly = (img.height - sq) / (2 * sq); o.dx = clamp(o.dx || 0, -lx, lx); o.dy = clamp(o.dy || 0, -ly, ly); } /* nur so weit, wie das Bild reicht */
  const sx = (img.width - sq) / 2 - (o.dx || 0) * sq, sy = (img.height - sq) / 2 - (o.dy || 0) * sq;
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(img, sx, sy, sq, sq, pad, pad, inner, inner);
  const shape = mk(), sc = shape.getContext('2d'); /* glatte Silhouette: Form oder Rechteck mit runden Ecken */
  if (o.shape && o.shape !== 'orig') { sc.fillStyle = '#000'; sc.fillRect(0, 0, N, N); ownStkMask(sc, N, o.shape); }
  else { sc.fillStyle = '#000'; sc.beginPath(); const r = 10, a = pad, b = N - pad; sc.moveTo(a + r, a); sc.arcTo(b, a, b, b, r); sc.arcTo(b, b, a, b, r); sc.arcTo(a, b, a, a, r); sc.arcTo(a, a, b, a, r); sc.closePath(); sc.fill(); }
  if (o.pixel) { const s2 = document.createElement('canvas'); s2.width = s2.height = 32; const y = s2.getContext('2d'); y.imageSmoothingEnabled = true; y.drawImage(art, 0, 0, 32, 32); x.clearRect(0, 0, N, N); x.imageSmoothingEnabled = false; x.drawImage(s2, 0, 0, N, N); }
  x.globalCompositeOperation = 'destination-in'; x.drawImage(shape, 0, 0); x.globalCompositeOperation = 'source-over';
  if (!o.rim) return art;
  const out = mk(), oc = out.getContext('2d'); const sil = mk(), slc = sil.getContext('2d'); slc.drawImage(shape, 0, 0); slc.globalCompositeOperation = 'source-in'; slc.fillStyle = '#fff'; slc.fillRect(0, 0, N, N);
  const R = 6; for (let k = 0; k < 24; k++) { const an = k / 24 * Math.PI * 2; oc.drawImage(sil, Math.cos(an) * R, Math.sin(an) * R); } oc.drawImage(sil, 0, 0);
  oc.save(); oc.globalCompositeOperation = 'destination-over'; oc.shadowColor = 'rgba(0,0,0,.28)'; oc.shadowBlur = 3; oc.shadowOffsetY = 1; oc.drawImage(out, 0, 0); oc.restore();
  oc.drawImage(art, 0, 0); return out;
}
function ownStkEditor() {
  if ((S.ownStk || []).length >= OWNSTK_MAX) return toast(`Maximal ${OWNSTK_MAX} eigene Sticker – lösche erst einen.`); let img = null; const o = {zoom: 1, dx: 0, dy: 0, shape: 'orig', pixel: false, rim: true}; /* v3.348: Pixel-Look Standard aus (glatter Sticker), Bild verschiebbar */
  const body = openModal('Eigener Sticker', `<p style="margin-top:0">Foto machen oder Bild wählen – daraus wird ein Sticker für Ei, Konsole und PXY (${(S.ownStk || []).length}/${OWNSTK_MAX} belegt).</p>
    <div class="row" style="gap:8px"><label class="btn ok grow pbgpick">Foto machen<input type="file" accept="image/*" capture="environment" id="osc" hidden></label><label class="btn grow pbgpick">Aus Galerie<input type="file" accept="image/*" id="osg" hidden></label></div>
    <div class="ospv"><canvas id="oscv" width="128" height="128"></canvas><span id="oshint">Noch kein Bild</span></div>
    <div id="osopt" style="display:none"><p class="hint center" style="margin:2px 0 6px">Mit dem Finger verschieben · Zoom mit dem Regler</p><div class="field"><label>Zoom</label><input type="range" min="1" max="3" step="0.05" value="1" id="osz" style="border:none;padding:0"></div>
    <div class="field"><label>Form</label><div class="shapegrid">${OWNSTK_SHAPES.map(([id, n, ic]) => `<button class="shapeb ${id === 'orig' ? 'on' : ''}" data-osshape="${id}" aria-label="${n}"><span>${ic}</span><small>${n}</small></button>`).join('')}</div></div>
    <div class="chips" style="flex-wrap:wrap;gap:6px"><button class="chip" data-oso="pixel">Pixel-Look</button><button class="chip on" data-oso="rim">Weißer Sticker-Rand</button></div>
    <div class="field mt"><label>Name</label><input id="osn" maxlength="18" value="Mein Sticker ${(S.ownStk || []).length + 1}"></div>
    <div class="row" style="gap:8px"><button class="btn" id="osno">Abbrechen</button><button class="btn ok grow" id="osok">Als Sticker speichern</button></div></div>`);
  const cv = $('#oscv', body), cx = cv.getContext('2d'); const draw = () => { if (!img) return; cx.clearRect(0, 0, 128, 128); cx.drawImage(ownStkProcess(img, o), 0, 0); };
  const back = () => { if (window._osFromDesign) { window._osFromDesign = false; designSheet('stk'); } else closeModal(); };
  cv.onpointerdown = e => { if (!img) return; e.preventDefault(); const R0 = cv.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, ox = o.dx, oy = o.dy; let t = 0;
    const mv = ev => { o.dx = ox + (ev.clientX - x0) / R0.width; o.dy = oy + (ev.clientY - y0) / R0.height; if (!t) t = requestAnimationFrame(() => { t = 0; draw(); }); };
    const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); };
  const load = f => { if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { img = im; o.dx = o.dy = 0; $('#osopt', body).style.display = ''; $('#oshint', body).style.display = 'none'; draw(); }; im.src = r.result; }; r.readAsDataURL(f); };
  $('#osc', body).onchange = e => load(e.target.files[0]); $('#osg', body).onchange = e => load(e.target.files[0]); $('#osz', body).oninput = e => { o.zoom = +e.target.value; draw(); };
  body.querySelectorAll('[data-oso]').forEach(b => b.onclick = () => { o[b.dataset.oso] = !o[b.dataset.oso]; b.classList.toggle('on', o[b.dataset.oso]); sfx('sel'); draw(); });
  body.querySelectorAll('[data-osshape]').forEach(b => b.onclick = () => { o.shape = b.dataset.osshape; body.querySelectorAll('[data-osshape]').forEach(x => x.classList.toggle('on', x === b)); sfx('sel'); draw(); });
  $('#osno', body).onclick = back;
  $('#osok', body).onclick = () => { if (!img) return toast('Erst ein Bild wählen.'); const id = 'cstk_' + Date.now().toString(36); S.ownStk = S.ownStk || []; S.ownStk.push({id, name: ($('#osn', body).value || 'Mein Sticker').trim().slice(0, 18), img: ownStkProcess(img, o).toDataURL('image/png')});
    ownStkRegister(); S.stats.ownStk = (S.stats.ownStk || 0) + 1; track('own_sticker', {}); save(); sfx('fanfare'); toast('Sticker gespeichert – tippe auf „Bekleben“, um ihn aufzukleben.'); try { window._osFromDesign = false; designSheet('stk'); } catch (e) { logErr('75:125', e); } };
}
function ownStkDelete(id) { { const g = (S.ownStk || []).find(x => x.id === id); if (g && typeof trashPut === 'function') trashPut('ownstk', g.name || 'Eigener Sticker', g); } S.ownStk = (S.ownStk || []).filter(x => x.id !== id); const T = stkState(); STK_FRAMES.forEach(f => { T[f] = T[f].filter(x => x.id !== id); }); delete T.own[id]; const i = STICKERS.findIndex(s => s.id === id); if (i >= 0) STICKERS.splice(i, 1); delete STK[id]; save(); renderView(); toast('Eigener Sticker gelöscht.'); }
{ const _sh = window.stkShopHtml; window.stkShopHtml = function (...a) { const L = S.ownStk || []; return `<div class="panel ownstk"><div class="row" style="align-items:center;gap:8px"><span class="grow"><b>Eigene Sticker</b> <small class="muted">${L.length}/${OWNSTK_MAX} · aus deinen Fotos</small></span>${L.length < OWNSTK_MAX ? '<button class="btn sm ok" data-osadd="1">+ Hochladen</button>' : ''}</div>
  <div class="osgrid">${L.map(x => `<div class="osit"><img src="${x.img}" alt=""><small>${esc(x.name)}</small><button class="pbgx" data-osdel="${x.id}" aria-label="Löschen">×</button></div>`).join('')}${Array.from({length: OWNSTK_MAX - L.length}, () => '<div class="osit empty" data-osadd="1"><b>+</b></div>').join('')}</div></div>` + _sh.apply(this, a); }; }
document.addEventListener('click', e => { const t = e.target.closest && e.target; if (!t) return; if (t.closest('[data-osadd]')) { ownStkEditor(); return; } const d = t.closest('[data-osdel]'); if (d) { if (!d.dataset.sure) return sureBox(d, 'Diesen eigenen Sticker löschen? Er verschwindet auch von deinen Geräten.', 'Ja, löschen'); ownStkDelete(d.dataset.osdel); } });
hooks.before('boot', () => ownStkRegister());
try { EV_NAMES.own_sticker = 'Eigener Sticker'; } catch (e) { logErr('75:132', e); }
FAQ.push(['Kann ich eigene Sticker machen?', 'Ja, bis zu 6: Gerät & Design → Sticker → „+ Hochladen“. Foto machen oder Bild wählen, dann eine Form wählen (Original, Kreis, Stern, Herz, Raute, Blume oder Wolke). Das Bild lässt sich mit dem Finger verschieben und zoomen. Pixel-Look und weißer Sticker-Rand (glatt wie ein echter Sticker) sind zuschaltbar. Danach findest du ihn beim Bekleben unter „Eigene“. Löschen über das × am Sticker.']);
/* v3.60: Android-Leiste wie bei normalen Apps standardmäßig sichtbar (einmalige Umstellung) */
hooks.before('boot', () => { S.settings = S.settings || {}; if (S.settings.navMig !== 2) { S.settings.showNav = true; S.settings.navMig = 2; save(); } });
/* v3.60: Geräte-Vorschau zeigt nur Gehäuse, Display & Hintergrund – ohne Pixelmonster */
{ const _dp = window.devicePreview; window.devicePreview = function (box) { const sp = S.pet; S.pet = null; try { return _dp.call(this, box); } finally { S.pet = sp; } }; }
/* v3.64: Status der Android-Leiste unter dem Schalter – zeigt, ob der Android-Teil der App aktuell ist */
setInterval(() => { const t = document.querySelector('[data-tog="showNav"]'); if (!t) return; const row = t.closest('.item'); if (!row || row.nextElementSibling && row.nextElementSibling.classList.contains('navst')) return;
  const el = document.createElement('p'); el.className = 'hint navst'; row.after(el);
  if (!isNativeApp()) { el.textContent = 'Nur in der Android-App wirksam.'; return; }
  const P = capP('PixelUi'); if (!P || !P.getNavBar) { el.innerHTML = '<b style="color:#d23a4e">Android-Teil veraltet:</b> Die App-Datei (APK) kennt diese Funktion noch nicht – APK mit den neuen Java-Dateien neu bauen.'; return; }
  P.getNavBar().then(r => { el.innerHTML = r && r.ver >= 2 ? `Handy meldet: Leiste <b>${r.show ? 'an' : 'aus'}</b> ✓` : '<b style="color:#d23a4e">Android-Teil veraltet:</b> bitte APK mit den neuen Java-Dateien neu bauen.'; }).catch(() => { el.textContent = 'Status nicht abrufbar.'; }); }, 800);
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-tog="showNav"]')) setTimeout(() => document.querySelectorAll('.navst').forEach(x => x.remove()), 600); });

