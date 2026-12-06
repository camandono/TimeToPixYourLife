// ===== v3.13: Kampfring-Hintergrund für Gegner-Fenster =====
BG_DRAW.bg_ring = function (ctx, f) {
  for (let y = 0; y < H; y++) R(ctx, 0, y, W, 1, y < 24 ? '#140c28' : '#22143f');
  const crowd = ['#ff7ab8', '#5ce1e6', '#ffd23f', '#9b5cff', '#58d26b', '#ff8a3d', '#c9c9d9'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 15; i++) { const x = i * 6 + (row % 2) * 3 - 2, bob = ((i * 7 + row * 3 + Math.floor(f / 2)) % 9 === 0) ? -1 : 0, y = 6 + row * 5 + bob; const col = crowd[(i * 3 + row * 5) % crowd.length]; R(ctx, x, y, 3, 3, row === 2 ? col : shade(col, -0.35 - (2 - row) * 0.15)); R(ctx, x, y + 3, 3, 2, '#0e0820'); }
  if (f % 5 === 0) P(ctx, (f * 23) % 76 + 2, 7 + (f % 3) * 5, '#ffffff');
  ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff6c8'; [20, 60].forEach(sx => { ctx.beginPath(); ctx.moveTo(sx - 2, 0); ctx.lineTo(sx + 2, 0); ctx.lineTo(sx + 16 + Math.sin(f / 9) * 3, 52); ctx.lineTo(sx - 16 + Math.sin(f / 9) * 3, 52); ctx.fill(); }); ctx.globalAlpha = 1;
  R(ctx, 0, 44, W, 12, '#3d6fd8'); R(ctx, 0, 44, W, 1, '#6a94f0'); for (let x = 2; x < W; x += 10) R(ctx, x, 48, 5, 1, '#4a7ce4');
  R(ctx, 0, 56, W, 8, '#d62d4f'); R(ctx, 0, 56, W, 1, '#ff5a76'); R(ctx, 0, 63, W, 1, '#8a1028'); for (let i = 0; i < 6; i++) R(ctx, 4 + i * 13, 59, 6, 2, i % 2 ? '#ffd23f' : '#ffffff');
  [1, 76].forEach(x => { R(ctx, x, 24, 3, 32, '#c9c9d9'); R(ctx, x, 24, 3, 2, '#ffd23f'); });
  [['#ff3d3d', 28], ['#ffffff', 34], ['#3d8bff', 40]].forEach(([col, y]) => R(ctx, 4, y, 72, 1, col));
};

// ===== v3.13: Farbeimer wirkt auf alle färbbaren Sachen =====
function _tintCol(c, t) { if (!c || c === OUT || c.length < 7) return c; const [r, g, b] = hexRGB(c); const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255; if (lum > 0.93 || lum < 0.08) return c; return lum >= 0.5 ? shade(t, Math.min(0.7, (lum - 0.5) * 1.3)) : shade(t, -Math.min(0.7, (0.5 - lum) * 1.4)); }
drawAcc = (function (orig) { return function (id, g, f) { const b = orig(id, g, f); const t = (typeof S !== 'undefined' && S && S.tint && S.tint[id]); if (!t) return b; delete S.tint[id]; let plain; try { plain = orig(id, g, f); } finally { S.tint[id] = t; } if (plain.m.size !== b.m.size) return b; for (const [k, c] of b.m) if (plain.m.get(k) !== c) return b; for (const [k, c] of b.m) b.m.set(k, _tintCol(c, t)); return b; }; })(drawAcc);
_itemIcon = (function (orig) { return function (id) { const it = ITEM[id]; const t = S.tint && S.tint[id]; if (!t || !it || it.type !== 'toy') return orig(id); const tinted = orig(id); delete S.tint[id]; const plain = orig(id); S.tint[id] = t; if (!tinted.toDataURL || tinted.toDataURL() !== plain.toDataURL()) return tinted; const c = tinted.getContext('2d'); const im = c.getImageData(0, 0, tinted.width, tinted.height), d = im.data; const [tr, tg, tb] = hexRGB(t);
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255; if (lum > 0.93 || lum < 0.12) continue; const k = lum >= 0.5 ? Math.min(0.7, (lum - 0.5) * 1.3) : -Math.min(0.7, (0.5 - lum) * 1.4); const m = v => k >= 0 ? v + (255 - v) * k : v * (1 + k); d[i] = m(tr); d[i + 1] = m(tg); d[i + 2] = m(tb); }
  c.putImageData(im, 0, 0); return tinted; }; })(_itemIcon);

// ===== v3.13: Abhak-Animation – Quest bleibt kurz sichtbar, bevor ein Filter sie ausblendet =====
const _chkBusy = new Set();
toggleHabit = (function (orig) { return function (id) {
  const h = S.habits.find(x => x.id === id); const btn = document.querySelector(`.qchk[data-q="${id}"]`);
  if (_chkBusy.has(id)) return; // v3.256: Doppeltipp während der Abhak-Animation ignorieren (vorher: sofort abgehakt und 320 ms später wieder zurückgenommen)
  if (!h || !btn || doneOn(h, dkey()) || (h.type === 'once' && h.doneDate)) return orig(id);
  _chkBusy.add(id); const card = btn.closest('.qcard'); btn.classList.add('on', 'chkpop'); btn.textContent = '✓'; if (card) card.classList.add('qjust'); try { sfx('sel'); } catch (e) { logErr('72:26', e); }
  setTimeout(() => { _chkBusy.delete(id); orig(id); }, 320); /* v3.112: 650 → 320 ms, flüssiger */
}; })(toggleHabit);

// ===== v3.19: Quest erst abschließbar, wenn die Checkliste fertig ist =====
function ckOpen(h) { if (!h || !h.checklist || !h.checklist.length) return 0; return h.checklist.filter((c, i) => !ckDone(h, i)).length; }
function ckBlock(h) { const n = ckOpen(h); if (!n) return false; sfx('no'); toast(`☑ Erst die Checkliste abhaken – noch ${n} ${n === 1 ? 'Punkt' : 'Punkte'} offen.`); const el = document.querySelector(`[data-ck^="${h.id}|"]`); const box = el && el.closest('.cklist'); if (box) { box.classList.remove('ckwarn'); void box.offsetWidth; box.classList.add('ckwarn'); } return true; }
toggleHabit = (function (orig) { return function (id) { const h = S.habits.find(x => x.id === id); const k = dkey(); const marking = h && !(h.type === 'once' ? h.doneDate : doneOn(h, k)); if (marking && document.querySelector(`.qchk[data-q="${id}"]`) && ckBlock(h)) return; return orig(id); }; })(toggleHabit);
incHabit = (function (orig) { return function (id, d) { const h = S.habits.find(x => x.id === id); if (h && d > 0 && h.target) { const v = (h.log || {})[dkey()] || 0, step = h.step || 1; if (v < h.target && v + step >= h.target && ckBlock(h)) return; } return orig(id, d); }; })(incHabit);
// ===== v3.14: Ganzkörper-Kostüme =====
ACC_SLOTS.unshift('costume'); SLOT_NAMES.costume = 'Kostüm';
{ const g = SHOP_GROUPS.find(x => x.id === 'outfit'); if (g && g.sub && !g.sub.some(s => s[0] === 'costume')) g.sub.unshift(['costume', 'Kostüme']); }
[
  ['k_robo', 'Roboter-Kostüm', 600, 'Kantiger Mech mit Visier und Schulterplatten. Bereit für jede Mission.', '#e0322f', 'L'],
  ['k_teddy', 'Teddy-Kostüm', 450, 'Großer, weicher Teddybär mit roter Schleife.', '#a0622d', 'E'],
  ['k_clown', 'Clown-Kostüm', 400, 'Punkte, Halskrause und rote Nase – Manege frei!', '#ff5ca8', 'E'],
  ['k_pingu', 'Pinguin-Kostüm', 450, 'Frack, Schnabel und eine schicke rote Krawatte.', '#22263a', 'E'],
  ['k_trex', 'T-Rex-Kostüm', 550, 'Gefährlich aussehen, kuschelig sein. Mit Schwanz und Zähnen.', '#4fb84a', 'L'],
  ['k_pflanze', 'Topfpflanzen-Kostüm', 450, 'Ein kleines Pflänzchen im Topf – mit riesigen Kulleraugen.', '#58c24a', 'E'],
  ['k_kosmo', 'Kosmo-Chaos-Kostüm', 777, 'Galaxie-Anzug, Goldfischglas-Helm, Saturnring und drei Wackel-Antennen. Völlig abgespacet.', '#9b5cff', 'L'],
].forEach(([id, name, price, desc, col, rar]) => { const o = {id, name, price, type: 'costume', desc, col, rar, neu: 1}; I(o); ITEM[id] = o; });
ITEM.k_hausmeister = {id: 'k_hausmeister', name: 'Hausmeister-Outfit', price: 0, type: 'costume', desc: 'Nur für die Hausmeister-Animation draußen.', col: '#2f5fb0', rar: 'C', hidden: 1}; // v3.224: nicht in ITEMS → nicht im Shop

// Kostüm schließt Accessoires aus (und umgekehrt)
function equipExclusive(eq, type, id) { if (!id) return; if (type === 'costume') ACC_SLOTS.forEach(s => { if (s !== 'costume') eq[s] = null; }); else eq.costume = null; }

function drawCostume(ctx, m, ox, oy, id, f) {
  const g = m.geo, K = m.K || {}, blob = g.blob; const back = new PixBuf(), b = new PixBuf(), front = new PixBuf();
  const hy = blob ? 0 : g.hy, hrx = g.rx + 1, hry = g.ry + 1, brx = g.brx + 1, bry = g.bry + 1, legs = g.legs || 0;
  const skin = K.base || '#ffcf3f';
  // Grundform: Overall + Kapuze
  const suit = (col, dk, lt) => {
    if (blob) b.ellS(0, 0, hrx, hry, col, dk, lt);
    else { b.ellS(0, 0, brx, bry, col, dk, lt); b.ellS(0, hy, hrx, hry, col, dk, lt);
      const ay = g.armY; for (const sg of [-1, 1]) b.rect(sg > 0 ? brx - 1 : -brx - 2, ay, 3, 5, dk); }
    if (legs) for (const sg of [-1, 1]) b.rect(sg > 0 ? 1 : -4, bry - 1, 3, legs + 1, dk);
  };
  const hole = (col) => { const cy = g.eyeY + 1, rx = g.eyeX + 3, ry = Math.max(3, Math.round((blob ? g.ry : g.ry) * 0.5)); b.ell(0, cy, rx, ry, col || skin); return {cy, rx, ry}; };
  let face = true; const neckAt = H => blob ? Math.min(g.ry - 3, H.cy + H.ry + 1) : Math.max(g.neckY + 1, H.cy + H.ry + 1);
  switch (id) {
    case 'k_teddy': { const C = '#a0622d', D = '#6e3f1a', L = '#c98a4a';
      for (const sg of [-1, 1]) { b.ell(sg * (hrx - 2), hy - hry + 1, 2.6, 2.6, C); b.ell(sg * (hrx - 2), hy - hry + 1, 1.2, 1.2, '#e0b080'); }
      suit(C, D, L); if (!blob) b.ell(0, Math.round(bry * 0.25), Math.max(2, brx - 3), Math.max(2, bry - 3), '#e0b080'); const H = hole();
      const ny = neckAt(H) + 1; front.rect(-1, ny - 1, 3, 3, '#b81c24'); for (let i = 1; i <= 3; i++) { front.rect(-1 - i - 1, ny - i + 1 - 1, 1, 2 * i - 1 + 1, '#e8282f'); front.rect(1 + i + 1, ny - i + 1 - 1, 1, 2 * i - 1 + 1, '#e8282f'); }
      break; }
    case 'k_pingu': { const C = '#22263a', D = '#11131f', L = '#3a405a';
      suit(C, D, L); if (!blob) b.ell(0, Math.round(bry * 0.15), Math.max(2, brx - 2), Math.max(2, bry - 1), '#f4f4fa'); else b.ell(0, Math.round(g.ry * 0.35), g.rx - 2, Math.round(g.ry * 0.6), '#f4f4fa');
      const H = hole(); b.ell(0, H.cy, H.rx + 1, H.ry + 1, '#f4f4fa'); b.ell(0, H.cy, H.rx, H.ry, skin);
      const by = H.cy - H.ry - 2; b.rect(-2, by, 5, 2, '#ffb000'); b.rect(-1, by + 2, 3, 1, '#ff8a00');
      if (legs) for (const sg of [-1, 1]) b.rect(sg > 0 ? 0 : -5, bry + legs - 1, 5, 2, '#ffb000'); else for (const sg of [-1, 1]) b.rect(sg > 0 ? 1 : -5, g.ry, 4, 2, '#ffb000');
      const ny = neckAt(H); front.rect(-1, ny, 3, 2, '#b81c24'); front.rect(-1, ny + 2, 3, 4, '#e8282f'); front.rect(0, ny + 6, 1, 1, '#e8282f');
      break; }
    case 'k_trex': { const C = '#4fb84a', D = '#2f7a2c', L = '#7fd86a', SP = '#2a6a28';
      if (!blob) { for (let i = 0; i < 9; i++) back.rect(-brx - i - 1, bry - 3 - Math.round(i * 0.5) + Math.round(Math.sin((i + f / 3) / 2)), 2, 3, i % 3 ? C : D); back.rect(-brx - 10, bry - 9 + Math.round(Math.sin((9 + f / 3) / 2)), 2, 2, D); }
      suit(C, D, L); if (!blob) b.ell(0, Math.round(bry * 0.25), Math.max(2, brx - 3), Math.max(2, bry - 2), '#c8e88a');
      for (let i = -2; i <= 2; i++) { const x = i * 3, y = hy - hry - 1 + Math.abs(i); b.rect(x, y - 1, 2, 2, SP); b.set(x, y - 2, SP); }
      const H = hole(); for (let x = -H.rx + 1; x <= H.rx - 1; x += 2) front.set(x, H.cy - H.ry, '#ffffff');
      if (!blob) for (const sg of [-1, 1]) { b.rect(sg > 0 ? brx - 1 : -brx - 1, g.armY - 1, 2, 2, D); b.set(sg > 0 ? brx + 1 : -brx - 2, g.armY + 1, '#ffffff'); }
      break; }
    case 'k_clown': { const A = '#ff5ca8', B2 = '#3fa9ff';
      if (blob) b.ellS(0, 0, hrx, hry, A, shade(A, -.3), shade(A, .3)); else { b.ellS(0, 0, brx, bry, A, shade(A, -.3), shade(A, .3)); for (const [k, c] of b.m) { const x = +k.split(',')[0]; if (x > 0) b.m.set(k, c === A ? B2 : shade(B2, c === shade(A, -.3) ? -.3 : .3)); }
        for (const sg of [-1, 1]) b.rect(sg > 0 ? brx - 1 : -brx - 2, g.armY, 3, 5, sg > 0 ? B2 : A); if (legs) for (const sg of [-1, 1]) b.rect(sg > 0 ? 1 : -4, bry - 1, 3, legs + 1, sg > 0 ? B2 : A); }
      [[-.5, .1], [.4, .3], [-.2, .6], [.6, -.2], [-.6, -.3], [.1, -.1]].forEach(([a, c], i) => b.set(Math.round(a * (blob ? g.rx : brx)), Math.round(c * (blob ? g.ry : bry)) + (blob ? 2 : 0), i % 2 ? '#ffe14f' : '#ffffff'));
      if (!blob) b.ell(0, hy, hrx - 1, hry - 1, '#fff4ec'); else b.ell(0, g.eyeY, g.rx - 2, Math.round(g.ry * 0.55), '#fff4ec');
      const top = blob ? -g.ry : hy - hry + 1; for (const sg of [-1, 1]) { b.ell(sg * ((blob ? g.rx : hrx) - 1), top + 3, 2.2, 2, '#ff8a00'); }
      front.rect(-2, top - 4, 5, 3, '#1a1030'); front.rect(-3, top - 1, 7, 1, '#1a1030'); front.set(1, top - 3, '#e8282f');
      const ny = blob ? Math.min(g.ry - 1, g.eyeY + 1 + Math.round(g.ry * 0.55) + 1) : hy + hry - 1; const rw = blob ? g.rx - 1 : hrx - 1; for (let x = -rw; x <= rw; x++) { front.set(x, ny, '#ffffff'); if (x % 2 === 0) front.set(x, ny + 1, '#ffffff'); else front.set(x, ny - 1, '#e6e0ff'); }
      front.ell(0, g.eyeY + 3, 1.3, 1.1, '#e8282f'); front.set(-1, g.eyeY + 2, '#ff8a8a');
      break; }
    case 'k_pflanze': { face = false; const PT = '#c8643c', PD = '#8a3f22', PL = '#e0865a', G = '#58c24a', GD = '#2f8a2c', GL = '#8ae07a';
      const potTop = blob ? Math.round(g.ry * 0.15) : Math.round(-bry * 0.2), potBot = blob ? g.ry : bry + legs, pw = blob ? g.rx : brx + 1;
      for (let y = potTop; y <= potBot; y++) { const k = (y - potTop) / Math.max(1, potBot - potTop), ww = Math.round(pw - k * 2); for (let x = -ww; x <= ww; x++) b.set(x, y, x < -ww + 2 ? PL : x > ww - 2 ? PD : PT); }
      b.rect(-pw - 1, potTop - 1, pw * 2 + 3, 3, PD); b.rect(-pw, potTop - 1, pw * 2 + 1, 1, PL);
      const cy = blob ? Math.round(-g.ry * 0.35) : hy, rx = blob ? g.rx - 1 : hrx, ry = blob ? Math.round(g.ry * 0.7) : hry; b.rect(-1, cy + ry - 1, 3, Math.max(1, potTop - (cy + ry) + 1), GD);
      b.ellS(0, cy, rx, ry, G, GD, GL);
      const top = cy - ry; const sw = Math.sin(f / 5); [[-1, -1], [1, 1]].forEach(([sg], i) => { for (let j = 0; j < 5; j++) { const x = Math.round(sg * (1 + j * 0.9) + sw * (j / 4)), y = top - 1 - j + (j > 2 ? 1 : 0); b.set(x, y, j % 2 ? G : GL); b.set(x + sg, y, GD); } });
      front.ell(Math.round(sw), top - 5, 1.6, 1.6, '#ff8fc7'); front.set(Math.round(sw), top - 5, '#ffe14f');
      const er = Math.max(2, Math.round(rx * 0.42)), ex = Math.round(rx * 0.46), ey = cy - 1; const look = [[0, 0], [1, 0], [0, 0], [-1, 0], [0, 1], [0, 0]][Math.floor(f / 10) % 6];
      for (const sx of [-ex, ex]) { front.ell(sx, ey, er, er + 1, '#ffffff'); const pr = Math.max(1, Math.round(er * 0.55)); front.rect(sx - Math.floor(pr / 2) + look[0], ey - Math.floor(pr / 2) + look[1], pr, pr + 1, K.eye || '#1a1030'); if (pr >= 2) front.set(sx - Math.floor(pr / 2) + look[0], ey - Math.floor(pr / 2) + look[1], '#ffffff'); }
      if (f % 50 < 3) for (const sx of [-ex, ex]) { for (let y = ey - er - 1; y <= ey + er + 1; y++) for (let x = sx - er; x <= sx + er; x++) if (front.m.get(x + ',' + y)) front.set(x, y, G); front.rect(sx - er, ey, er * 2 + 1, 1, GD); }
      front.rect(-1, ey + er + 2, 3, 1, GD); front.set(-2, ey + er + 1, GD); front.set(2, ey + er + 1, GD);
      break; }
    case 'k_kosmo': { const GA = '#2a1060', GA2 = '#3d1a8a', GL = '#5a2fb0';
      const rnd = n => ((n * 9301 + 49297) % 233280) / 233280;
      if (blob) b.ellS(0, Math.round(g.ry * 0.25), g.rx, Math.round(g.ry * 0.8), GA, '#1a0840', GL); else { b.ellS(0, 0, brx, bry, GA, '#1a0840', GL); for (const sg of [-1, 1]) b.rect(sg > 0 ? brx - 1 : -brx - 2, g.armY, 3, 5, GA2); if (legs) for (const sg of [-1, 1]) b.rect(sg > 0 ? 1 : -4, bry - 1, 3, legs + 1, GA2); }
      const keys = [...b.m.keys()]; keys.forEach((k, i) => { const r = rnd(i * 7 + 3); if (r < 0.09) b.m.set(k, (f + i) % 9 < 5 ? ['#ffffff', '#ff8fc7', '#5ce1e6', '#ffe14f'][i % 4] : GA2); });
      const hcy = blob ? Math.round(-g.ry * 0.35) : hy, hr = blob ? g.rx - 1 : hrx; b.ell(0, hcy, hr - 1, (blob ? Math.round(g.ry * 0.6) : hry) - 1, skin);
      const R2 = hr + 2, Ry = (blob ? Math.round(g.ry * 0.6) : hry) + 2; for (let a = 0; a < Math.PI * 2; a += 0.05) { const x = Math.round(Math.cos(a) * R2), y = hcy + Math.round(Math.sin(a) * Ry); front.set(x, y, a > 3.6 && a < 4.4 ? '#ffffff' : '#bff7ff'); }
      const rr = (blob ? g.rx : brx) + 5, ryy = 2, ry0 = blob ? Math.round(g.ry * 0.45) : Math.round(bry * 0.2); const rc = ['#ff5c8a', '#ffb000', '#ffe14f', '#58d26b', '#5ce1e6', '#9b6bff'];
      for (let x = -rr; x <= rr; x++) { const y = Math.round(Math.sqrt(Math.max(0, 1 - (x / rr) ** 2)) * ryy); back.set(x, ry0 - y, rc[(Math.abs(x) + (f >> 1)) % 6]); front.set(x, ry0 + y, rc[(Math.abs(x) + (f >> 1)) % 6]); }
      const tp = hcy - Ry; [[-1, '#ff5ca8'], [0, '#58d26b'], [1, '#ffe14f']].forEach(([sg, col], i) => { const len = 4 + (i === 1 ? 2 : 0); let x = sg * 2, y = tp; for (let j = 0; j < len; j++) { x += Math.round(Math.sin((f + i * 9 + j * 3) / 4) * 0.7) + (j % 2 ? sg : 0) * 0.5; y -= 1; front.set(Math.round(x), y, '#c9c9d9'); } front.ell(Math.round(x), y - 1, 1.3, 1.3, col); if ((f + i * 4) % 12 < 4) front.set(Math.round(x), y - 1, '#ffffff'); });
      const by = blob ? g.ry + 1 : bry + legs; for (const sg of blob ? [0] : [-1, 1]) { const fx = blob ? 0 : (sg > 0 ? 2 : -3); for (let j = 0; j < 3 + (f % 3); j++) front.set(fx + (j % 2 ? (f % 2) : 0), by + 1 + j, ['#ffffff', '#ffe14f', '#ff8a3d', '#ff3d6e', '#9b6bff'][j % 5]); }
      break; }
    case 'k_robo': { const S1 = '#b8c0d0', S2 = '#7a8296', BL = '#2f5fd0', RD = '#e0322f'; face = false;
      if (blob) { b.rect(-g.rx, -g.ry, g.rx * 2 + 1, g.ry * 2 + 1, BL); b.rect(-g.rx, -g.ry, g.rx * 2 + 1, Math.round(g.ry * 0.9), S1); }
      else { b.rect(-brx, -bry, brx * 2 + 1, bry * 2, BL); b.rect(-brx + 2, -bry + 2, brx * 2 - 3, Math.round(bry * 0.9), RD); b.rect(-hrx + 1, hy - hry + 1, hrx * 2 - 1, hry * 2 - 1, S1); b.rect(-hrx + 1, hy + hry - 2, hrx * 2 - 1, 1, S2);
        for (const sg of [-1, 1]) { b.rect(sg > 0 ? brx - 1 : -brx - 3, -bry - 1, 4, 4, RD); b.rect(sg > 0 ? brx : -brx - 2, -bry + 3, 3, 6, S1); }
        if (legs) for (const sg of [-1, 1]) { b.rect(sg > 0 ? 1 : -5, bry - 1, 4, legs + 1, S2); b.rect(sg > 0 ? 1 : -5, bry + legs - 1, 4, 1, S1); }
        for (let i = 0; i < 3; i++) b.set(-2 + i * 2, Math.round(-bry * 0.2), (f + i) % 6 < 3 ? '#3fff7a' : '#ffe14f'); }
      const vy = g.eyeY, vx = Math.max(g.eyeX + 3, 4); b.rect(-vx, vy - 2, vx * 2 + 1, 4, '#13182a'); const sc = (f % 24) - 12; for (const ex of [-g.eyeX, g.eyeX]) { b.rect(ex - 1, vy - 1, 2, 2, '#5ce1e6'); }
      if (Math.abs(sc) < vx) b.set(sc, vy, '#bff7ff');
      const top = blob ? -g.ry : hy - hry + 1; b.rect(0, top - 4, 1, 4, S2); b.set(0, top - 5, (f % 8) < 4 ? RD : '#ff9a9a');
      break; }
    /* v3.224: Hausmeister (nur für die Hausmeister-Animation draußen, nicht im Shop): blaue Latzhose, orange Träger, Kappe mit Schirm, Werkzeugtasche */
    case 'k_hausmeister': { const C = '#2f5fb0', D = '#1e3f80', L = '#5a86d8', OR = '#ff8a1f', CAP = '#e0322f';
      suit(C, D, L); const H = hole();
      if (!blob) { for (const sg of [-1, 1]) b.rect(sg > 0 ? 2 : -4, -bry + 1, 2, Math.round(bry * 0.9), OR); b.rect(-3, Math.round(bry * 0.2), 7, 4, L); b.rect(-2, Math.round(bry * 0.2) + 1, 1, 1, '#ffe14f'); b.rect(2, Math.round(bry * 0.2) + 1, 1, 1, '#ffe14f'); }
      else { b.rect(-g.rx + 2, Math.round(g.ry * 0.25), g.rx * 2 - 3, 2, OR); }
      const ct = blob ? -g.ry - 1 : hy - hry; front.rect(-hrx + 1, ct - 1, hrx * 2 - 1, 3, CAP); front.rect(-hrx + 2, ct - 2, hrx * 2 - 3, 1, CAP); front.rect(1, ct + 1, hrx + 2, 1, '#a01c1c'); front.rect(-1, ct - 1, 2, 1, '#ffffff');
      const ty = blob ? Math.round(g.ry * 0.55) : Math.round(bry * 0.55); front.rect(-brx - 1, ty, 4, 3, '#8a5427'); front.rect(-brx - 1, ty - 2, 1, 2, '#c0c0d8'); front.rect(-brx + 1, ty - 3, 1, 3, '#ffe14f');
      void H; break; }
  }
  back.outline(OUT); b.outline(OUT); front.outline(OUT);
  back.draw(ctx, ox, oy); b.draw(ctx, ox, oy); if (face && m.face) m.face.draw(ctx, ox, oy); front.draw(ctx, ox, oy);
}
/* v3.141: Rücken-Accessoires (Flügel, Jetpack, Panzer …) verschwanden bei großen Monstern (Drache mit Flügeln, Geist mit Umhang,
   Kristall) fast ganz hinter dem Körper, weil sie an der Grund-Geometrie hängen. Ist weniger als ein Viertel sichtbar, werden beide
   Hälften schrittweise nach außen geschoben (höchstens 16 px), bis genug herausschaut. Pixel in der Mitte liegen ohnehin hinter dem Körper. */
function accBackFit(buf, m) {
  const sil = new Set([...m.back.m.keys(), ...m.body.m.keys(), ...m.face.m.keys(), ...m.front.m.keys()]);
  const pts = [...buf.m.entries()].map(([k, c]) => { const [x, y] = k.split(',').map(Number); return [x, y, c]; });
  if (!pts.length) return buf; const vis = d => pts.filter(([x, y]) => !sil.has((x + Math.sign(x) * d) + ',' + y)).length / pts.length;
  if (vis(0) >= 0.25) return buf; let d = 1; while (d < 16 && vis(d) < 0.4) d++;
  const out = new PixBuf(); pts.forEach(([x, y, c]) => { if (x) out.set(x + Math.sign(x) * d, y, c); }); return out;
}
/* v3.141: Gesichts-Accessoires kennen den echten Mund der Art (Qualle, Elefant, Baum … sitzen anders als die Grundform). */
function accFaceGeo(m) {
  if (m._accFace) return m._accFace; const g = m.geo; let my = null, mw = 0;
  for (const k of m.face.m.keys()) { const [x, y] = k.split(',').map(Number); if (Math.abs(x) <= 3 && y > g.eyeY + 1 && y <= g.eyeY + 9 && (my == null || y > my)) my = y; }
  if (my != null) for (const k of m.face.m.keys()) { const [x, y] = k.split(',').map(Number); if (y === my && Math.abs(x) <= 4) mw = Math.max(mw, Math.abs(x)); }
  return (m._accFace = Object.assign({}, g, {mouthY: my, mouthW: mw}));
}
// Pixelmonster zeichnen – mit Kostüm ersetzt es den Körper komplett, Accessoires entfallen
function drawPet(ctx, m, ox, oy, equip = {}, f = 0) {
  equip = equip || {};
  if (equip.costume && ITEM[equip.costume]) { try { drawCostume(ctx, m, ox, oy, equip.costume, f); return; } catch (e) { console.warn(e); } }
  const g = m.geo;
  if (equip.back) accBackFit(drawAcc(equip.back, g, f), m).draw(ctx, ox, oy);
  m.back.draw(ctx, ox, oy); m.body.draw(ctx, ox, oy); m.face.draw(ctx, ox, oy);
  ['neck', 'face', 'head', 'hold'].forEach(sl => { if (equip[sl]) drawAcc(equip[sl], sl === 'face' ? accFaceGeo(m) : g, f).draw(ctx, sl === 'face' ? ox + (m.faceDx || 0) : ox, oy); }); // Brille & Co. folgen der Kopfdrehung
  m.front.draw(ctx, ox, oy);
  if (equip.aura) drawAcc(equip.aura, g, f).draw(ctx, ox, oy);
}
// ===== v3.14 Entwurf: lebendiger Hintergrund in der Pixel-Ansicht (A Sternenhimmel, B Tageszeit) =====
const PSKY = {cv: null, t: 0, stars: null, w: 0, h: 0, shoot: null, iv: 0};
function pskyPhase() { const o = window._skyT; if (o) return o; const h = new Date().getHours(); return h >= 5 && h < 9 ? 'morgen' : h >= 9 && h < 17 ? 'tag' : h >= 17 && h < 21 ? 'abend' : 'nacht'; }
function pskyOn() { const m = S.settings && S.settings.petSky; return (['stars', 'sky', 'synth', 'ocean'].includes(m) || (typeof PSKY_EXTRA !== 'undefined' && !!PSKY_EXTRA[m])) && S.ui && S.ui.tab === 'pet' && !document.hidden; }
function pskyInit() {
  if (!PSKY.cv) { const c = document.createElement('canvas'); c.id = 'petsky'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c); PSKY.cv = c; window.addEventListener('resize', () => { PSKY.w = 0; }); }
  const P4 = 4, w = Math.ceil(innerWidth / P4), h = Math.ceil(innerHeight / P4);
  if (w !== PSKY.w || h !== PSKY.h) { PSKY.w = w; PSKY.h = h; PSKY.cv.width = w; PSKY.cv.height = h; Object.assign(PSKY, pskyGen(w, h)); }
}
function pskyBands(c, w, h, cols) { const n = cols.length - 1, steps = 14; for (let i = 0; i < steps; i++) { const t = i / (steps - 1) * n, k = Math.min(n - 1, Math.floor(t)), f = t - k; const a = hexRGB(cols[k]), b = hexRGB(cols[k + 1]); c.fillStyle = `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',')})`; c.fillRect(0, Math.floor(i * h / steps), w, Math.ceil(h / steps) + 1); } }
function pskyStars(c, w, h, t, dim) {
  for (const s of PSKY.stars) { const tw = Math.sin((t + s.p * 10) / (9 + s.p % 7)); if (tw < -0.55) continue; c.globalAlpha = (tw > 0.6 ? 0.95 : 0.45) * (dim || 1); c.fillStyle = s.c; c.fillRect(s.x, s.y, 1, 1); if (s.big && tw > 0.3) { c.globalAlpha *= 0.55; c.fillRect(s.x - 1, s.y, 1, 1); c.fillRect(s.x + 1, s.y, 1, 1); c.fillRect(s.x, s.y - 1, 1, 1); c.fillRect(s.x, s.y + 1, 1, 1); } }
  c.globalAlpha = 1;
  if (!PSKY.shoot && Math.random() < 0.004) PSKY.shoot = {x: Math.random() * w * 0.8 + w * 0.2, y: Math.random() * h * 0.3, k: 0};
  if (PSKY.shoot) { const S0 = PSKY.shoot; for (let i = 0; i < 7; i++) { c.globalAlpha = (1 - i / 7) * (dim || 1); c.fillStyle = i ? '#cfe8ff' : '#ffffff'; c.fillRect(Math.round(S0.x - S0.k * 2 + i * 2), Math.round(S0.y + S0.k - i), 1, 1); } c.globalAlpha = 1; if (++S0.k > 16) PSKY.shoot = null; }
}
function pskyMoon(c, x, y) { c.fillStyle = '#fff3c4'; [[1, 0, 3], [0, 1, 5], [0, 2, 5], [0, 3, 5], [1, 4, 3]].forEach(([dx, dy, ww]) => c.fillRect(x + dx, y + dy, ww, 1)); c.fillStyle = '#2a1650'; [[3, 0, 2], [3, 1, 3], [3, 2, 3], [3, 3, 3], [3, 4, 2]].forEach(([dx, dy, ww]) => c.fillRect(x + dx, y + dy, ww, 1)); }
function pskySun(c, x, y, r, col, glow) { c.fillStyle = glow; for (let yy = -r - 2; yy <= r + 2; yy++) for (let xx = -r - 2; xx <= r + 2; xx++) if (xx * xx + yy * yy <= (r + 2) * (r + 2)) c.fillRect(x + xx, y + yy, 1, 1); c.fillStyle = col; for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) c.fillRect(x + xx, y + yy, 1, 1); }
function pskyCloud(c, x, y, s, col, sh) { const blobs = [[0, 2, 10, 3], [2, 0, 6, 3], [6, 1, 6, 3], [-2, 3, 14, 2]]; blobs.forEach(([dx, dy, ww, hh]) => { c.fillStyle = col; c.fillRect(Math.round(x + dx * s), Math.round(y + dy * s), Math.round(ww * s), Math.round(hh * s)); }); c.fillStyle = sh; c.fillRect(Math.round(x - 2 * s), Math.round(y + 4.5 * s), Math.round(14 * s), Math.max(1, Math.round(s))); }
function pskyDraw() {
  if ((typeof screenCovered === 'function' && screenCovered())) return;   // v3.305: Vollbild-Fenster offen → Seiten-Hintergrund steht still
  try { pskyPreview(); } catch (e) { logErr('72:163', e); }
  if (!pskyOn()) { if (PSKY.cv) PSKY.cv.style.display = 'none'; return; }
  pskyInit(); const cv = PSKY.cv; cv.style.display = 'block'; const c = cv.getContext('2d'), w = PSKY.w, h = PSKY.h, t = ++PSKY.t;
  pskyPaint(c, w, h, t, S.settings.petSky);
}
function pskyPaint(c, w, h, t, mode) {
  if (typeof PSKY_EXTRA !== 'undefined' && PSKY_EXTRA[mode]) return PSKY_EXTRA[mode](c, w, h, t);
  if (mode === 'synth') return pskySynth(c, w, h, t); if (mode === 'ocean') return pskyOcean(c, w, h, t);
  const ph = mode === 'stars' ? 'nacht' : pskyPhase();
  let wk = null; if (mode === 'sky') { try { wk = wxKind(); } catch (e) { logErr('72:171', e); } } const dull = ['drizzle', 'rain', 'storm', 'thunder', 'snow', 'blizzard', 'cloudy', 'fog'].includes(wk); const sun0 = pskySun, moon0 = pskyMoon; if (dull) { pskySun = () => {}; pskyMoon = () => {}; }
  try {
  if (ph === 'nacht') { pskyBands(c, w, h, ['#0b0720', '#1a1040', '#2a1650']); pskyStars(c, w, h, t); pskyMoon(c, Math.round(w * 0.56), 3); }
  else if (ph === 'morgen') { pskyBands(c, w, h, ['#2e2160', '#7a3f86', '#e0708a', '#ffb36b']); pskyStars(c, w, h, t, 0.35); pskySun(c, Math.round(w * 0.2), Math.round(h * 0.62), 6, '#ffd36b', 'rgba(255,170,110,.35)'); PSKY.clouds.slice(0, 3).forEach(k => { k.x = (k.x + k.v) % (w + 30); pskyCloud(c, k.x - 20, k.y + 10, k.s, '#ffc2c8', '#e892a8'); }); }
  else if (ph === 'tag') { pskyBands(c, w, h, ['#2f68c0', '#4f8fd8', '#86bdea']); pskySun(c, Math.round(w * 0.6), 7, 4, '#ffe66b', 'rgba(255,240,170,.35)'); PSKY.clouds.forEach(k => { k.x = (k.x + k.v) % (w + 30); pskyCloud(c, k.x - 20, k.y, k.s, '#ffffff', '#cfe2f5'); }); }
  else { pskyBands(c, w, h, ['#24134a', '#6a2a78', '#c0407a', '#ff8a3d']); pskyStars(c, w, h, t, 0.5); pskySun(c, Math.round(w * 0.75), Math.round(h * 0.7), 8, '#ffb347', 'rgba(255,120,80,.35)'); PSKY.clouds.slice(0, 4).forEach(k => { k.x = (k.x + k.v) % (w + 30); pskyCloud(c, k.x - 20, k.y + 6, k.s, '#a5528f', '#7a3a78'); }); }
  if (mode === 'sky') pskyWeather(c, w, h, t, ph);
  } finally { pskySun = sun0; pskyMoon = moon0; }
}
setInterval(() => { try { pskyDraw(); } catch (e) { logErr('72:180', e); } }, 140);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-psky],[data-skyt]'); if (!b) return;
  if (b.dataset.psky !== undefined) { S.settings.petSky = b.dataset.psky; save(); document.querySelectorAll('[data-psky]').forEach(x => x.classList.toggle('on', x === b)); const r = document.getElementById('skytrow'); if (r) r.style.display = b.dataset.psky === 'sky' ? '' : 'none'; if (b.dataset.psky !== 'sky') window._skyT = null; }
  else { window._skyT = b.dataset.skyt || null; document.querySelectorAll('[data-skyt]').forEach(x => x.classList.toggle('on', x === b)); }
  sfx('sel'); pskyDraw();
});
function pskySettingsHtml() { const m = S.settings.petSky || 'none', T = window._skyT || ''; const B = (k, n) => `<button class="chip ${m === k ? 'on' : ''}" data-psky="${k}">${n}</button>`;
  return `<div class="field"><label>Hintergrund Pixel-Ansicht</label><div class="chipgrid pskygrid">${B('none', 'Standard')}${B('stars', 'Sterne')}${B('sky', 'Wetter')}${B('synth', 'Synthwave')}${B('ocean', 'Ozean')}${(typeof PSKY_EXTRA_NAMES !== 'undefined' ? PSKY_EXTRA_NAMES : []).map(x => B(x[0], x[1])).join('')}</div>
  <div class="seg" id="skytrow" style="margin-top:6px;${m === 'sky' ? '' : 'display:none'}"><button data-skyt="" class="${!T ? 'on' : ''}">Jetzt</button><button data-skyt="morgen" class="${T === 'morgen' ? 'on' : ''}">Morgen</button><button data-skyt="tag" class="${T === 'tag' ? 'on' : ''}">Tag</button><button data-skyt="abend" class="${T === 'abend' ? 'on' : ''}">Abend</button><button data-skyt="nacht" class="${T === 'nacht' ? 'on' : ''}">Nacht</button></div></div>`; }
// Wetter auf dem Tageszeit-Himmel
function pskyWeather(c, w, h, t, ph) {
  let k = null; try { k = wxKind(); } catch (e) { logErr('72:192', e); } if (!k) return;
  const wet = ['drizzle', 'rain', 'storm', 'thunder'].includes(k), snow = ['snow', 'blizzard'].includes(k), grey = wet || snow || ['cloudy', 'fog'].includes(k);
  if (grey) { c.fillStyle = ph === 'nacht' ? 'rgba(20,16,40,.35)' : 'rgba(90,96,120,.38)'; c.fillRect(0, 0, w, h); (PSKY.clouds || []).forEach((q, i) => pskyCloud(c, (q.x * 0.7 + i * 23) % (w + 30) - 20, q.y * 0.5 + 2, q.s * 1.2, ph === 'nacht' ? '#3a3654' : '#9a9cb0', ph === 'nacht' ? '#2a2640' : '#7a7c92')); }
  if (k === 'fog') { for (let y = 0; y < h; y += 6) { c.fillStyle = 'rgba(220,224,235,.10)'; c.fillRect(0, y + (t >> 3) % 6, w, 3); } }
  if (wet) { const n = k === 'drizzle' ? 40 : k === 'rain' ? 90 : 140; c.fillStyle = 'rgba(190,215,255,.55)'; for (let i = 0; i < n; i++) { const x = (i * 37 + t * (k === 'storm' ? 2 : 1)) % (w + 10) - 5, y = (i * 53 + t * 4) % (h + 10) - 5; c.fillRect(x, y, 1, k === 'drizzle' ? 2 : 3); } }
  if (snow) { const n = k === 'blizzard' ? 120 : 60; c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < n; i++) { const x = (i * 41 + Math.round(Math.sin((t + i * 7) / 12) * 3) + (k === 'blizzard' ? t : 0)) % (w + 6), y = (i * 29 + Math.floor(t * (0.6 + (i % 3) * 0.25))) % (h + 6); c.fillRect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); } }
  if (k === 'thunder' && t % 90 < 3) { c.fillStyle = 'rgba(255,255,230,.35)'; c.fillRect(0, 0, w, h); }
}
// C: Synthwave – Neon-Gitter, gestreifte Sonne, Berge
function pskySynth(c, w, h, t) {
  const hz = Math.round(Math.min(h * 0.3, 34)); pskyBands(c, w, hz + 1, ['#120828', '#3a1462', '#8a2a8a', '#ff5c8a']);
  if (!PSKY.stars) pskyInit(); for (const s0 of PSKY.stars) if (s0.y < hz - 6 && (Math.sin((t + s0.p * 10) / 11) > 0.2)) { c.fillStyle = '#ffd6f0'; c.globalAlpha = .6; c.fillRect(s0.x, s0.y, 1, 1); } c.globalAlpha = 1;
  const sx = Math.round(w * 0.6), r = 11; for (let yy = -r; yy <= 0; yy++) { if (yy > -6 && (yy + 20) % 3 === 0) continue; const ww = Math.round(Math.sqrt(r * r - yy * yy)); const f = (yy + r) / r; c.fillStyle = `rgb(255,${Math.round(220 - 140 * f)},${Math.round(90 + 60 * f)})`; c.fillRect(sx - ww, hz + yy, ww * 2 + 1, 1); }
  c.fillStyle = '#1a0a30'; for (let x = 0; x < w; x++) { const m = Math.max(0, Math.round(5 + 4 * Math.sin(x / 7) + 3 * Math.sin(x / 3.1) - (Math.abs(x - sx) < 14 ? 6 : 0))); if (m > 0) c.fillRect(x, hz - m, 1, m); }
  c.fillStyle = '#12052a'; c.fillRect(0, hz, w, h - hz);
  const vx = w / 2; c.fillStyle = 'rgba(255,92,200,.55)'; for (let i = -12; i <= 12; i++) { for (let y = hz; y < h; y += 1) { const x = Math.round(vx + i * (y - hz + 2) * 0.9); if (x >= 0 && x < w) c.fillRect(x, y, 1, 1); } }
  c.fillStyle = 'rgba(92,225,230,.6)'; const off = (t % 20) / 20; for (let k = 0; k < 14; k++) { const d = (k + off); const y = Math.round(hz + 1 + d * d * 1.1); if (y < h) c.fillRect(0, y, w, 1); }
  c.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < h; y += 2) c.fillRect(0, y, w, 1);
}
// D: Ozean – Lichtstrahlen, Blasen, Fische, Seetang
function pskyOcean(c, w, h, t) {
  pskyBands(c, w, h, ['#1a6cc2', '#0f4f96', '#083566', '#041a38']);
  c.fillStyle = 'rgba(190,235,255,.35)'; for (let x = 0; x < w; x++) c.fillRect(x, Math.round(1 + Math.sin((x + t / 2) / 5)), 1, 1);
  c.globalAlpha = 0.07; c.fillStyle = '#e6fbff'; for (let i = 0; i < 4; i++) { const x0 = w * (0.15 + i * 0.25) + Math.sin(t / 40 + i) * 6; c.beginPath(); c.moveTo(x0 - 3, 0); c.lineTo(x0 + 3, 0); c.lineTo(x0 + 16, h); c.lineTo(x0 + 4, h); c.fill(); } c.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { const x = (i * 47) % w + Math.round(Math.sin((t + i * 13) / 10)), y = h - ((t * (0.5 + (i % 4) * 0.2) + i * 37) % (h + 10)); c.fillStyle = 'rgba(210,245,255,.55)'; if (i % 5 === 0) { c.fillRect(x, y - 1, 1, 1); c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 1, y, 1, 1); c.fillRect(x, y + 1, 1, 1); } else c.fillRect(x, y, 1, 1); }
  const fish = [['#ffb000', 0.18, 0.35, 1], ['#ff5c8a', 0.12, 0.55, -1], ['#5ce1e6', 0.15, 0.22, -1], ['#ffd23f', 0.1, 0.75, 1]];
  fish.forEach(([col, v, yf, dir], i) => { const span = w + 20, p = (t * v + i * 61) % span, x = Math.round(dir > 0 ? p - 10 : w + 10 - p), y = Math.round(h * yf + Math.sin((t + i * 20) / 14) * 2); c.fillStyle = col; c.fillRect(x - 2, y - 1, 5, 3); c.fillRect(x - 1, y - 2, 3, 1); c.fillRect(x - 1, y + 2, 3, 1); const tx = dir > 0 ? x - 4 : x + 3; c.fillRect(tx, y - 1, 2, 1); c.fillRect(tx, y + 1, 2, 1); c.fillRect(dir > 0 ? tx + 1 : tx, y, 1, 1); c.fillStyle = '#1a1030'; c.fillRect(dir > 0 ? x + 1 : x - 1, y - 1, 1, 1); });
  [[2, '#2f9a5a'], [5, '#3fb950'], [w - 3, '#2f9a5a'], [w - 6, '#3fb950']].forEach(([x0, col], i) => { for (let j = 0; j < 22; j++) { c.fillStyle = col; c.fillRect(Math.round(x0 + Math.sin((j + t / 3 + i * 5) / 3) * 1.4), h - j, 1, 1); } });
}

function pskyGen(w, h) { let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; return {stars: Array.from({length: Math.round(w * h / 70)}, () => ({x: Math.floor(rnd() * w), y: Math.floor(rnd() * h * 0.85), p: rnd() * 60, big: rnd() < 0.07, c: ['#ffffff', '#cfe8ff', '#ffd6f0', '#fff3c4'][Math.floor(rnd() * 4)]})), clouds: Array.from({length: 6}, (_, i) => ({x: rnd() * w, y: 8 + rnd() * h * 0.45, s: 0.6 + rnd() * 0.9, v: 0.02 + rnd() * 0.03})), shoot: null}; }
// Live-Vorschau in den Einstellungen (Gerät & Display)
const PSKYPV = {st: null, w: 0, h: 0, t: 0};
function pskyPreview() {
  const box = document.getElementById('devprev'); if (!box || !box.isConnected) return; const mode = S.settings.petSky || 'none';
  let cv = box.querySelector('canvas.pskyprev');
  if (mode === 'none') { if (cv) cv.remove(); box.classList.remove('hassky'); return; }
  if (!cv) { cv = document.createElement('canvas'); cv.className = 'pskyprev'; box.prepend(cv); }
  box.classList.add('hassky'); const w = Math.max(20, Math.round(box.clientWidth / 3)), h = Math.max(20, Math.round(box.clientHeight / 3));
  if (w !== PSKYPV.w || h !== PSKYPV.h || !PSKYPV.st) { PSKYPV.w = w; PSKYPV.h = h; PSKYPV.st = pskyGen(w, h); } if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const keep = {stars: PSKY.stars, clouds: PSKY.clouds, shoot: PSKY.shoot}; Object.assign(PSKY, PSKYPV.st);
  const cyc = mode === 'sky' && !window._skyT; const PH = ['morgen', 'tag', 'abend', 'nacht'], PN = {morgen: 'Morgen', tag: 'Tag', abend: 'Abend', nacht: 'Nacht'}; const tt = ++PSKYPV.t; if (cyc) window._skyT = PH[Math.floor(tt / 22) % 4];
  let lb = box.querySelector('.pskylbl'); if (mode === 'sky') { if (!lb) { lb = document.createElement('span'); lb.className = 'pskylbl'; box.appendChild(lb); } lb.textContent = (cyc ? 'Vorschau: ' : '') + PN[window._skyT || pskyPhase()]; } else if (lb) lb.remove();
  try { pskyPaint(cv.getContext('2d'), w, h, tt, mode); } finally { if (cyc) window._skyT = null; PSKYPV.st.shoot = PSKY.shoot; Object.assign(PSKY, keep); }
}
// ===== v3.17: Trophäenhalle (Erfolge & Album) =====
const ACH_GROUPS = [
  ['quest', 'Quests & Serien', '#ff5ca8', ['q1', 'q10', 'q100', 'q500', 'streak7', 'streak30', 'brave', 'wins10']],
  ['pet', 'Pixelmonster', '#9b6bff', ['first_hatch', 'stage5', 'stage10', 'trait5', 'bond3', 'shiny', 'revive', 'gen3', 'bday']],
  ['care', 'Pflege & Spiel', '#3fa9ff', ['feed50', 'clean30', 'poop50', 'game10', 'catch30', 'cook1']],
  ['arena', 'Arena', '#ff3d6e', ['boss1', 'boss5', 'resist10', 'clean7', 'free30', 'sos5']],
  ['shop', 'Sammeln & Shop', '#ffb000', ['rich', 'shop10', 'fashion', 'deco3', 'reward1']],
  ['life', 'Leben & Abenteuer', '#3fb950', ['focus60', 'mood7', 'fin10', 'rest1', 'back', 'trip1', 'trip10', 'photo5', 'friend5']],
];
function achProg(id) {
  const s = S, st = s.stats || {}, n = v => Number(v) || 0; const addMax = () => Math.max(0, ...(s.foes || []).filter(f => f.addict).map(f => { try { return addictTotal(f); } catch (e) { return 0; } }));
  const M = {q1: [st.totalDone, 1], q10: [st.totalDone, 10], q100: [st.totalDone, 100], q500: [st.totalDone, 500], streak7: [st.bestStreak, 7], streak30: [st.bestStreak, 30], stage5: [st.maxStage, 5], stage10: [st.maxStage, 10],
    feed50: [st.feeds, 50], clean30: [st.cleans, 30], poop50: [st.poops, 50], game10: [st.games, 10], catch30: [st.bestCatch, 30], boss1: [st.bosses, 1], boss5: [st.bosses, 5], resist10: [st.resists, 10], sos5: [st.cravings, 5],
    rich: [st.coinsEarned, 1000], shop10: [st.bought, 10], fashion: [s.pet ? Object.values(s.pet.equip || {}).filter(Boolean).length : 0, 4], focus60: [st.focusMin, 60], mood7: [Object.keys(s.moods || {}).length, 7], wins10: [(s.wins || []).length, 10],
    fin10: [(s.money || []).length, 10], gen3: [s.gen, 3], trip1: [st.trips, 1], trip10: [st.trips, 10], photo5: [(s.photos || []).length, 5], friend5: [(s.friends || []).length, 5], deco3: [s.deco ? Object.values(s.deco).filter(Boolean).length : 0, 3],
    bond3: [s.pet ? Math.floor((s.pet.bond || 0) / 50) : 0, 3], trait5: [s.pet && s.pet.traits ? Math.max(0, ...Object.values(s.pet.traits).map(x => traitLv(x))) : 0, 5], clean7: [addMax(), 7], free30: [addMax(), 30]};
  const m = M[id]; if (!m) return null; return [Math.min(n(m[0]), m[1]), m[1]];
}
function achHall(tab) {
  tab = tab || S.ui.achTab || 'ach'; S.ui.achTab = tab; /* v3.257: Album-Klappzustand über foldSec/foldGet (nur heute); Standard: Kostüme offen, Rest zu */
  const A = Object.fromEntries(ACHIEVEMENTS.map(a => [a[0], a])); const tot = ACHIEVEMENTS.length, got = ACHIEVEMENTS.filter(a => S.ach[a[0]]).length;
  const album = ITEMS.filter(i => !CONSUMABLE(i.type) && !i.free && i.type !== 'upg'); const own = album.filter(i => S.owned[i.id]).length;
  const next = ACHIEVEMENTS.filter(a => !S.ach[a[0]]).map(a => [a, achProg(a[0])]).filter(([, p]) => p && p[1] > 1).sort((x, y) => y[1][0] / y[1][1] - x[1][0] / x[1][1])[0];
  const pct = Math.round(got / tot * 100), apct = Math.round(own / album.length * 100);
  let h = `<div class="achhero"><div class="achcup">${ic('trophy', ['#ffe14f', '#ffe14f', '#ffb000'], 58)}</div><div class="grow"><b>TROPHÄENHALLE</b>
    <div class="achbar"><i style="width:${pct}%"></i><span>${got} / ${tot} Erfolge</span></div><div class="achbar alb"><i style="width:${apct}%"></i><span>${own} / ${album.length} im Album</span></div></div></div>
    ${next ? `<div class="achnext"><span>Als Nächstes</span><b>${esc(next[0][1])}</b><small>${esc(next[0][2])} · ${next[1][0]}/${next[1][1]}</small></div>` : ''}
    <div class="seg achseg"><button data-acht="ach" class="${tab === 'ach' ? 'on' : ''}">Erfolge</button><button data-acht="alb" class="${tab === 'alb' ? 'on' : ''}">Album</button></div>`;
  if (tab === 'ach') {
    h += ACH_GROUPS.map(([k, name, col, ids]) => { const L = ids.filter(id => A[id]); const g2 = L.filter(id => S.ach[id]).length;
      return `<div class="achgrp" style="--ac:${col}"><div class="achgh"><b>${name}</b><span>${g2}/${L.length}</span></div>${L.map(id => { const [, nm, d] = A[id], ok = S.ach[id], p = ok ? null : achProg(id);
        return `<div class="achrow ${ok ? 'ok' : 'lock'}"><div class="achmed">${ic('trophy', ok ? ['#ffe14f', '#ffe14f', '#ffb000'] : ['#b9b0cc', '#b9b0cc', '#8d84a3'], 30)}</div><div class="grow"><b>${esc(nm)}</b><small>${esc(d)}</small>${p && p[1] > 1 ? `<div class="achpb"><i style="width:${Math.round(p[0] / p[1] * 100)}%"></i></div>` : ''}</div><div class="achr">${ok ? `<span class="achok">✓</span><small>${typeof ok === 'string' && ok.length === 10 ? deDate(ok).slice(0, 6) : ''}</small>` : p && p[1] > 1 ? `<small>${p[0]}/${p[1]}</small>` : '<small>🔒</small>'}</div></div>`; }).join('')}</div>`; }).join('');
    h += `<p class="achfoot">Jeder Erfolg bringt 25 Münzen.</p>`;
  } else {
    const G = [['costume', 'Kostüme', '#9b5cff', i => i.type === 'costume'], ['outfit', 'Accessoires', '#ff5ca8', i => ACC_SLOTS.includes(i.type) && i.type !== 'costume'], ['bg', 'Zuhause', '#58d26b', i => i.type === 'bg'], ['deco', 'Deko', '#e8c21a', i => i.type === 'deco'], ['toy', 'Spielzeug', '#3fa9ff', i => i.type === 'toy'], ['device', 'Gerät', '#9b6bff', i => ['shell', 'lcd'].includes(i.type)]];
    const used = new Set(); G.push(['misc', 'Sonstiges', '#18b8a8', i => !used.has(i.id)]);
    h += G.map(([k, name, col, f]) => { const L = album.filter(i => !used.has(i.id) && f(i)); L.forEach(i => used.add(i.id)); if (!L.length) return ''; const o = L.filter(i => S.owned[i.id]).length;
      return `<div class="albgrp" style="--ac:${col}">${foldSec('alb_' + k, name, L.length, `<div class="albpb"><i style="width:${Math.round(o / L.length * 100)}%"></i><span>${o}/${L.length} gesammelt</span></div><div class="grid4 albgrid">${(card => k === 'bg' ? bgGridHtml(L, card) : L.map(card).join(''))(i => S.owned[i.id] ? `<div class="albit" style="--rc:${i.rar ? RAR[i.rar].c : '#1a1030'}">${icItem(i.id, 40)}<span>${esc(i.name)}</span></div>` : `<div class="albit miss">${icItem(i.id, 40)}<span>???</span></div>`, '', k === 'costume')}</div>`)}</div>`; }).join('');
  }
  const body = openModal('Erfolge & Album', h); try { themeSheet('ach'); } catch (e) { logErr('72:276', e); }
  body.querySelectorAll('[data-acht]').forEach(b => b.onclick = () => { sfx('sel'); achHall(b.dataset.acht); });
  body.querySelectorAll('[data-fold]').forEach(b => b._re = () => achHall('alb'));
}
// ===== v3.18: Story als persönliches Pixel-Buch (Chronik, Episoden, Bücherregal) =====
const STORY_LINES = {
  glut: ['Knack! Aus dem warmen Ei schlüpft {name} – ein winziges Flämmchen auf vier Pfoten. Das Erste, was es sieht, bist du.',
    '{name} versucht, Feuer zu spucken. Heraus kommen ein Rauchwölkchen und ein Schluckauf. Ihr müsst beide lachen.',
    'Die Neugier brennt: {name} schnüffelt an allem, was du tust. Jede erledigte Quest lässt seine kleine Flamme heller lodern.',
    'Teenie-Drache! {name} ist frech, stur und verbrennt sich ständig die eigene Schwanzspitze. Disziplin hilft – euch beiden.',
    'Zum ersten Mal breitet {name} seine Flügel aus. Noch trägt der Wind nicht, aber der Mut ist schon riesig.',
    'Erwachsen. {name} spürt das Feuer in sich – ruhig und stark wie Glut im Kamin. Ihr seid ein eingespieltes Team.',
    'Champion! Wenn {name} brüllt, zittern die Pixel. Andere Drachen erzählen sich Geschichten über euch.',
    'Ultra-Form: Funken tanzen um {name}, wohin es auch geht. Deine Routinen sind seine Schuppen – hart wie Stahl.',
    'Mega! {name} fliegt über die Pixel-Welt, und unter ihm leuchten all eure Quests wie Lagerfeuer.',
    'LEGENDE. Eine Krone aus Flammen. Was als warmes Ei begann, ist eine Sage geworden – deine Sage.'],
  welle: ['Blubb! Aus dem schimmernden Ei schwebt {name} – eine winzige Qualle, die leise leuchtet, sobald du lächelst.',
    '{name} übt Schweben. Meistens dreht es sich im Kreis. Dein Daumen ist sein liebster Leuchtturm.',
    '{name} entdeckt die Strömung deiner Tage. Jede Quest ist eine Welle, die es ein Stück weiter trägt.',
    'Teenie-Qualle: {name} leuchtet in allen Farben, je nach Laune. Heute ist eindeutig ein Pink-Tag.',
    'Die Tentakel werden länger. {name} wagt sich in tiefere Wasser – dorthin, wo die Gegner lauern.',
    'Erwachsen. Ruhig und tief wie das Meer: {name} weiß jetzt, dass kleine Wellen große Küsten formen.',
    'Champion der Gezeiten! Wo {name} schwimmt, folgen Fischschwärme. Sie haben gehört, wie konsequent ihr seid.',
    'Ultra-Form: {name} leuchtet so hell, dass es nachts den Meeresgrund erhellt. Deine Routinen sind sein Licht.',
    'Mega! {name} tanzt mit den Strömungen, nicht mehr gegen sie. Das hat es von dir gelernt.',
    'LEGENDE. Eine Krone aus Meeresleuchten. Aus einem Tropfen wurde ein Ozean – dein Ozean.'],
  spross: ['Plopp! Aus dem gepunkteten Ei wächst {name} – ein Pilzchen, kaum größer als ein Moosbüschel. Es hat sofort Wurzeln bei dir geschlagen.',
    '{name} wackelt los und fällt um. Steht auf. Fällt um. Steht auf. Pilze geben nicht auf.',
    'Neugier keimt: {name} sammelt jede deiner Quests wie Regentropfen. Davon wächst sein Hut.',
    'Teenie-Pilz: {name} versteckt sich manchmal unter Blättern und schmollt. Aber nie lange.',
    'Das Myzel wird stärker. Unter der Erde verbindet {name} alles, was du tust, zu einem Netz aus Gewohnheiten.',
    'Erwachsen. {name} steht fest im Waldboden. Wind und Sturm können es biegen, aber nicht brechen.',
    'Champion des Waldes! Rund um {name} wachsen kleine Pilze – ein Pilzkreis nur für euch.',
    'Ultra-Form: Sporen glitzern im Licht. Wo {name} vorbeikommt, blüht der Wald auf.',
    'Mega! {name} ist alt wie ein Baum und weise wie eine Eule. Und es weiß: Alles beginnt mit kleinen Schritten.',
    'LEGENDE. Ein goldener Hut. Aus einem winzigen Pilz ist ein ganzer Wald geworden – dein Wald.'],
  funke: ['Bliep! Eine kleine Kapsel landet, und heraus klettert {name}. Erste Nachricht nach Hause: „Mensch gefunden. Sehr nett.“',
    '{name} lernt die Erde kennen. Socken? Faszinierend. Quests? Noch faszinierender.',
    'Die Antennen piepen: {name} empfängt jede deiner Gewohnheiten als Signal. Laut und deutlich.',
    'Teenie-Alien: {name} hat die Fernbedienung umprogrammiert und behauptet, das war schon immer so.',
    'Ein drittes Auge öffnet sich. {name} sieht jetzt die Gegner, die sich in deinem Alltag verstecken.',
    'Erwachsen. {name} funkt Berichte nach Hause: „Mission läuft. Mensch wird jeden Tag stärker.“',
    'Champion der Galaxie! Andere Raumschiffe machen einen Umweg, nur um {name} zu sehen.',
    'Ultra-Form: {name} schwebt in einem Ring aus Sternenstaub. Deine Routinen sind sein Antrieb.',
    'Mega! {name} könnte jederzeit heimfliegen. Will es aber nicht. Hier ist es zu Hause.',
    'LEGENDE. Eine Krone aus Sternen. Aus einem Funken im All wurde eine ganze Galaxie – deine Galaxie.'],
  schatten: ['Huuh! Aus dem nebligen Ei schwebt {name} – ein Gespenstchen, das sich vor sich selbst erschreckt.',
    '{name} übt Spuken. Ergebnis: Eine Socke ist verschwunden. Niemand weiß, wohin.',
    'Neugierig flackert {name} durch deinen Tag. Jede erledigte Quest macht es ein bisschen sichtbarer.',
    'Teenie-Geist: {name} schwebt durch Wände, nur um dich zu erschrecken. Es kichert dabei so laut, dass es nie klappt.',
    'Irrlichter folgen {name} jetzt. Sie zeigen den Weg durch die dunklen Ecken – dorthin, wo die Gegner warten.',
    'Erwachsen. {name} ist nicht mehr nur Nebel, sondern Wächter. Es passt auf dich auf, besonders nachts.',
    'Champion der Geisterwelt! Selbst alte Schlossgespenster ziehen den Hut vor {name}.',
    'Ultra-Form: {name} leuchtet von innen. Deine Routinen geben ihm eine Gestalt, die bleibt.',
    'Mega! {name} hat keine Angst mehr vor dem Dunkeln. Es hat gelernt, selbst zu leuchten – von dir.',
    'LEGENDE. Eine Krone aus Mondlicht. Aus einem Hauch wurde eine Erscheinung, die man nie vergisst – deine.'],
  kristall: ['Kling! Aus dem funkelnden Ei rollt {name} – ein kleiner Kiesel mit großen Augen und einem Glitzern darin.',
    '{name} rollt los und stößt überall an. Jeder Stoß poliert es ein bisschen.',
    'Neugier funkelt: {name} merkt, dass jede Quest eine neue Facette in ihm schleift.',
    'Teenie-Kristall: {name} ist hart nach außen, aber innen ganz weich. Sag es bloß niemandem.',
    'Risse? Nein – neue Kristalle wachsen! {name} wird stärker, je mehr Druck es aushält.',
    'Erwachsen. {name} ist ein Steingolem mit ruhigem Herzen. Was es einmal anfängt, bringt es zu Ende.',
    'Champion! Das Licht bricht sich in {name} zu einem Regenbogen. Alle bleiben stehen und staunen.',
    'Ultra-Form: Leuchtende Adern ziehen sich durch {name}. Deine Routinen sind sein Fundament.',
    'Mega! {name} ist unzerbrechlich geworden. Nicht weil nichts passiert – sondern weil ihr immer weitergemacht habt.',
    'LEGENDE. Eine Krone aus Edelsteinen. Aus einem Kiesel wurde ein Juwel – dein Juwel.'],
};
// persönlicher Satz je Kapitel (aus echten Daten beim Freischalten)
const STORY_PERS = ['',
  'Es ist der {date}. Ab heute seid ihr zu zweit.',
  '[quests:{quests} Quests hast du schon geschafft – jede davon hat {name} ein Stück größer gemacht.|Noch keine Quest erledigt – aber {name} wartet geduldig.]',
  '[trait:Am stärksten wächst gerade: {trait}.|Noch sind alle Eigenschaften gleich klein – alles ist möglich.]',
  '[streak:Deine beste Serie bisher: {streak} Tage[squest: bei „{squest}“|].|Die erste Serie wartet noch auf dich.]',
  '[foe:In der Arena wartet {foe}. {name} hat keine Angst.|Noch hat sich kein Gegner gezeigt – aber {name} hält Wache.]',
  '[cat:Euer Lieblingsgebiet: {cat}. Dort seid ihr kaum zu schlagen.|Ihr probiert noch aus, was euch liegt.]',
  '{days} Tage seid ihr nun zusammen.',
  '[trip:Seit dem Ausflug nach {trip} träumt {name} von neuen Abenteuern.|Ein großes Abenteuer steht noch aus – vielleicht ein Ausflug?]',
  '{quests} Quests. {days} Tage. Und kein bisschen müde.',
  '{days} Tage, {quests} Quests[streak:, beste Serie {streak} Tage|]. Das ist eure Legende.'];
const STORY_EPS = [
  ['e_firstq', 'Die erste Quest', 'star', s => s.stats.totalDone >= 1, '{name} hüpft vor Freude: Die allererste Quest ist erledigt! Ein kleiner Schritt – aber der wichtigste.'],
  ['e_streak7', 'Eine Woche am Stück', 'clock', s => s.stats.bestStreak >= 7, 'Sieben Tage ohne Pause[squest: bei „{squest}“|]. {name} hat dafür extra ein Fähnchen gebastelt.'],
  ['e_perfect', 'Der perfekte Tag', 'trophy', s => Object.values(s.perfect || {}).some(Boolean), 'Alle Quests eines Tages erledigt. {name} hat den Tag rot im Kalender markiert.'],
  ['e_q100', 'Hundert!', 'star', s => s.stats.totalDone >= 100, '100 Quests. {name} hat mitgezählt und sich dabei dreimal die Finger verknotet.'],
  ['e_boss1', 'Erster Sieg in der Arena', 'sword', s => s.stats.bosses >= 1, '[foe:{foe}|Der erste Gegner] liegt am Boden. {name} reckt die Faust in die Luft – das Publikum tobt!'],
  ['e_sos', 'Der Sturm zieht vorbei', 'heart', s => s.stats.cravings >= 1, 'Der Drang war stark, aber du warst stärker. {name} hat die ganze Zeit deine Hand gehalten.'],
  ['e_free7', 'Eine Woche frei', 'chainbreak', s => (s.foes || []).some(f => f.addict && addictTotal(f) >= 7), 'Sieben Tage ohne [addict:{addict}|die alte Gewohnheit]. {name} hat dir eine Medaille aus Pixeln gebastelt.'],
  ['e_free30', 'Ein Monat frei', 'chainbreak', s => (s.foes || []).some(f => f.addict && addictTotal(f) >= 30), '30 Tage frei! {name} sagt nichts. Es lehnt sich nur stolz an dich.'],
  ['e_trip', 'Die erste Reise', 'camera', s => (s.stats.trips || 0) >= 1, '[trip:Zurück aus {trip}!|Zurück vom ersten Ausflug!] {name} hat den Rucksack voller Geschichten – und Sand in den Schuhen.'],
  ['e_friend', 'Ein neuer Freund', 'people', s => (s.friends || []).length >= 1, '{name} hat einen Freund gefunden. Jetzt seid ihr zu dritt.'],
  ['e_comp', 'Ein kleiner Begleiter', 'heart', s => (s.stats.companions || 0) >= 1, 'Vom Ausflug ist jemand mitgekommen! [compn:{compn} tapst|Ein kleines Haustier tapst] jetzt neben {name} her. Die beiden verstehen sich ohne Worte.'],
  ['e_cos', 'Verkleidet!', 'tshirt', s => !!(s.pet && s.pet.equip && s.pet.equip.costume), '{name} hat sich verkleidet und erkennt sich im Spiegel kaum wieder. Ihr lacht beide.'],
  ['e_bday', 'Geburtstag!', 'heart', s => (s.stats.bdays || 0) >= 1, 'Kerzen, Konfetti, Kuchen: {name} feiert Geburtstag. Der größte Wunsch? Noch viele Jahre mit dir.'],
  ['e_streak30', 'Unaufhaltsam', 'clock', s => s.stats.bestStreak >= 30, '30 Tage in Folge! {name} schaut dich an, als wärst du ein Superheld. Vielleicht bist du einer.'],
  ['e_shiny', 'Glanzmoment', 'star', s => !!(s.pet && s.pet.shiny), 'Irgendwas ist anders: {name} schimmert! Ein seltenes Glanz-Monster – und es weiß es ganz genau.'],
];
const MOOD_IC = ['😄', '🙂', '😐', '🙁', '😢'];
function stState() { const T = S.story = S.story || {}; T.pages = T.pages || {}; T.eps = T.eps || []; T.seen = T.seen || {}; T.books = T.books || []; T.epDone = T.epDone || {}; return T; }
function storyFmt(tpl, x) {
  let s = tpl.replace(/\[(\w+):((?:[^\[\]|]|\[[^\]]*\])*)\|([^\]]*)\]/g, (m, k, a, b) => (x[k] ? a : b));
  s = s.replace(/\[(\w+):([^|\]]*)\|([^\]]*)\]/g, (m, k, a, b) => (x[k] ? a : b));
  return s.replace(/\{(\w+)\}/g, (m, k) => x[k] != null ? esc(String(x[k])) : '');
}
function storyCtx(p) {
  const tr = p && p.traits ? CATS.map(c => [c, p.traits[c.id] || 0]).sort((a, b) => b[1] - a[1])[0] : null;
  const best = S.habits.filter(h => !h.archived).map(h => [h, Math.max(h.best || 0, (() => { try { return streakOf(h); } catch (e) { return 0; } })())]).sort((a, b) => b[1] - a[1])[0];
  const foeA = (S.foes || []).find(f => !f.addict && !f.defeated), troph = (S.trophies || []).slice(-1)[0], add = (S.foes || []).find(f => f.addict);
  return {name: p ? (p.name || LINES[p.line].name) : '', quests: S.stats.totalDone || 0, days: p ? Math.max(1, Math.floor((now() - p.born) / 864e5) + 1) : 0,
    trait: tr && tr[1] > 0 ? tr[0].c ? tr[0].trait : tr[0].trait : '', cat: tr && tr[1] > 0 ? tr[0].name : '', streak: S.stats.bestStreak || 0, squest: best && best[1] >= 2 ? best[0].name : '',
    foe: foeA ? foeA.name : troph ? troph.name : '', addict: add ? add.name : '', trip: stState().tripName || '', compn: S.companion && COMPANIONS[S.companion.id] ? COMPANIONS[S.companion.id].n : '', date: deDate(dkey())};
}
function storySnap(p, s, at) {
  const t = at ? at.t : now(), d = at ? at.d : dkey();
  return {s, t, d, late: !at && s > 1 && !at, line: p.line, name: p.name, look: JSON.parse(JSON.stringify(p.look || {})), equip: Object.assign({}, p.equip || {}), shiny: !!p.shiny, bg: S.settings.bg, mood: S.moods[d] ? S.moods[d].m : null,
    days: Math.max(1, Math.floor((t - p.born) / 864e5) + 1), ctx: storyCtx(p)};
}
function storyCheck() {
  const T = stState(), p = S.pet; if (S.trip) { try { const tr = TRIPS.find(x => x.id === S.trip.dest); if (tr && !T.tripName) T.tripName = tr.name || tr.n; } catch (e) { logErr('72:393', e); } }
  if (!p) return false; let changed = false;
  if (T.pid && T.pid !== p.id) { if (Object.keys(T.pages).length) T.books.push({pid: T.pid, name: T.name, line: T.line, gen: T.gen, pages: T.pages, eps: T.eps, end: dkey()}); T.pages = {}; T.eps = []; changed = true; }
  if (T.pid !== p.id) { T.pid = p.id; T.gen = S.gen || 1; changed = true; }
  T.name = p.name || LINES[p.line].name; T.line = p.line;
  if (p.stage > 0 && !p.dead) {
    for (let s = 1; s <= Math.min(10, p.stage); s++) if (!T.pages[s]) {
      let at = null; if (s === 1) { const e = S.events.find(e => e.k === 'hatch' && e.t >= p.born - 864e5); at = e ? {t: e.t, d: e.d} : {t: p.born, d: dkey(new Date(p.born))}; }
      else { const e = S.events.filter(e => e.k === 'evolve' && e.stage === s && e.t >= p.born - 864e5).slice(-1)[0]; if (e) at = {t: e.t, d: e.d}; }
      const fresh = s === p.stage; T.pages[s] = storySnap(p, s, fresh ? null : at); if (!fresh && !at) T.pages[s].late = true; if (!fresh) T.seen[T.pid + ':c' + s] = true; changed = true; }
    for (const [id, , , cond] of STORY_EPS) { if (T.epDone[id]) continue; let ok = false; try { ok = cond(S); } catch (e) { logErr('72:403', e); } if (ok) { T.epDone[id] = dkey(); T.eps.push({id, t: now(), d: dkey(), line: p.line, name: p.name, look: JSON.parse(JSON.stringify(p.look || {})), equip: Object.assign({}, p.equip || {}), shiny: !!p.shiny, stage: p.stage, bg: S.settings.bg, ctx: storyCtx(p)}); changed = true; } }
  }
  if (changed) save(); return changed;
}
// beim ersten Mal: bereits erreichte Episoden still nachtragen (nicht als neu markieren)
function storyInitOnce() { const T = stState(); if (T.init) return; const first = !T.pid; storyCheck(); if (first) { T.eps.forEach(e => T.seen[T.pid + ':e' + e.id] = true); Object.keys(T.pages).forEach(s => T.seen[T.pid + ':c' + s] = true); } T.init = 1; save(); }
function storyNew() { try { const T = stState(); if (!T.pid) return false; return Object.keys(T.pages).some(s => !T.seen[T.pid + ':c' + s]) || T.eps.some(e => !T.seen[T.pid + ':e' + e.id]); } catch (e) { return false; } }
setInterval(() => { try { if (S && S.pet) { storyInitOnce(); if (storyCheck() && typeof renderNav === 'function') renderNav(); } } catch (e) { logErr('72:410', e); } }, 5000);

// --- Buch ---
function storyPages(B) {
  const P = [], pages = B.pages || {}; const items = [];
  Object.values(pages).forEach(pg => items.push({kind: 'c', key: 'c' + pg.s, t: pg.t, pg}));
  (B.eps || []).forEach(e => items.push({kind: 'e', key: 'e' + e.id, t: e.t, pg: e}));
  items.sort((a, b) => a.t - b.t || (a.kind === 'c' ? -1 : 1));
  // Kapitel bleiben in Reihenfolge, Episoden dazwischen nach Datum
  const chap = items.filter(i => i.kind === 'c').sort((a, b) => a.pg.s - b.pg.s), eps = items.filter(i => i.kind === 'e');
  chap.forEach((c, i) => { P.push(c); const nextT = chap[i + 1] ? chap[i + 1].t : Infinity; eps.filter(e => e.t >= c.t && e.t < nextT && !e.used).forEach(e => { e.used = 1; P.push(e); }); });
  eps.filter(e => !e.used).forEach(e => P.push(e));
  if (B.live) { const mx = Math.max(0, ...Object.keys(pages).map(Number)); for (let s = mx + 1; s <= 10; s++) P.push({kind: 'l', key: 'l' + s, s}); }
  return P;
}
let _stTyping = 0;
let _stF = 0, _stIv = 0;
function storyScene(cv, pg, stage) {
  const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; const off = document.createElement('canvas'); off.width = W; off.height = H; const o = off.getContext('2d'); const old = LCD_MODE; LCD_MODE = false;
  try { const sb = STORY_BG[pg.s || STORY_EP_BG[pg.id] || 1]; if (sb) sb(o, _stF); else drawBG(o, 'bg_zimmer', 3, false); const m = buildMonster(pg.line, Math.max(1, stage), {mood: 'happy', shiny: pg.shiny, frame: 3, look: pg.look}); drawPet(o, m, 40, GROUND - m.geo.bottom, pg.equip || {}, 3); } catch (e) { logErr('72:429', e); }
  LCD_MODE = old; c.drawImage(off, 0, 0, cv.width, cv.height);
}
function storyBook(bookIdx, pageIdx) {
  storyInitOnce(); storyCheck(); const T = stState(); const p = S.pet;
  const books = T.books.map((b, i) => Object.assign({}, b, {idx: i})); const live = {pid: T.pid, name: T.name, line: T.line, gen: T.gen, pages: T.pages, eps: T.eps, live: true, idx: books.length}; books.push(live);
  if (bookIdx == null || !books[bookIdx]) bookIdx = books.length - 1; const B = books[bookIdx];
  const P = storyPages(B); const seenKey = k => (B.pid || 'x') + ':' + k;
  if (pageIdx == null) { pageIdx = P.findIndex(x => x.kind !== 'l' && !T.seen[seenKey(x.key)]); if (pageIdx < 0) { pageIdx = 0; P.forEach((x, i) => { if (x.kind !== 'l') pageIdx = i; }); } }
  pageIdx = clamp(pageIdx, 0, Math.max(0, P.length - 1)); const X = P[pageIdx];
  const shelf = `<div class="stshelf">${books.map((b, i) => { const L = LINES[b.line] || LINES.glut; return `<button class="stspine ${i === bookIdx ? 'on' : ''}" data-stb="${i}" style="--sc:${L.base}"><b>${esc(b.name || L.name)}</b><small>Band ${i + 1}${b.live ? '' : ' · ' + deDate(b.end || dkey()).slice(0, 5)}</small></button>`; }).join('')}</div>`;
  let page = '';
  if (!X) page = `<div class="stpage empty"><p>Dein Buch beginnt, sobald dein Ei schlüpft.</p></div>`;
  else if (X.kind === 'l') { const need = p && STAGE_XP[X.s] != null ? Math.max(0, STAGE_XP[X.s] - (p.xp || 0)) : null; const pr = p && STAGE_XP[X.s] ? clamp((p.xp || 0) / STAGE_XP[X.s], 0, 1) : 0;
    page = `<div class="stpage locked"><div class="sthd"><span>Kapitel ${X.s}</span><b>${STAGE_NAMES[X.s]}</b></div><div class="stseal"><div class="wax">${ic('star', ['#ffe14f'], 30)}</div><p>Diese Seite ist noch versiegelt.</p>${need != null ? `<div class="stpb"><i style="width:${Math.round(pr * 100)}%"></i></div><small>Noch <b>${need.toLocaleString('de-DE')} XP</b> bis Kapitel ${X.s}</small>` : ''}</div></div>`; }
  else { const pg = X.pg; const L = STORY_LINES[pg.line]; const ctx = Object.assign({}, pg.ctx || {}, {name: (pg.ctx && pg.ctx.name) || pg.name || B.name});
    let title, txt, chips = '';
    if (X.kind === 'c') { title = `<span>Kapitel ${pg.s}</span><b>${STAGE_NAMES[pg.s]}</b>`; txt = storyFmt(L ? L[pg.s - 1] : (STORY[pg.s] || '').replace(/^Kapitel \d+ – /, ''), ctx) + ' ' + storyFmt(STORY_PERS[pg.s] || '', Object.assign({}, ctx, {date: deDate(pg.d)}));
      chips = pg.late ? '<span>📅 nachgetragen</span>' : `<span>📅 ${deDate(pg.d)}</span><span>Tag ${pg.days}</span><span>${ctx.quests || 0} Quests</span>${pg.mood != null ? `<span>${MOOD_IC[pg.mood] || ''}</span>` : ''}`; }
    else { const E = STORY_EPS.find(e => e[0] === pg.id) || ['', 'Episode', 'star', null, '']; title = `<span>Episode</span><b>${E[1]}</b>`; txt = storyFmt(E[4], ctx); chips = `<span>📅 ${deDate(pg.d)}</span>`; }
    const stg = X.kind === 'c' ? pg.s : pg.stage; const epIc = X.kind === 'e' ? `<div class="stepic">${ic((STORY_EPS.find(e => e[0] === pg.id) || [])[2] || 'star', ['#ffe14f', '#ff5ca8', '#ffd23f'], 34)}</div>` : '';
    page = `<div class="stpage ${X.kind === 'e' ? 'ep' : ''}"><div class="sthd">${title}</div><div class="stpic"><canvas id="stcv" width="240" height="192"></canvas>${epIc}</div><p class="sttxt" id="sttxt" data-full="${esc(txt).replace(/"/g, '&quot;')}">${txt}</p><div class="stchips">${chips}</div></div>`; }
  const dots = P.map((x, i) => `<i class="${x.kind}${i === pageIdx ? ' on' : ''}" data-stp="${i}"></i>`).join('');
  const html = `${shelf}<div class="stbook" style="--sc:${(LINES[B.line] || LINES.glut).base}">${page}<div class="stnav"><button class="btn sm" id="stprev" ${pageIdx <= 0 ? 'disabled' : ''}>◀</button><div class="stdots">${dots}</div><button class="btn sm" id="stnext" ${pageIdx >= P.length - 1 ? 'disabled' : ''}>▶</button></div></div>`;
  const body = openModal('Story', html); try { themeSheet('story'); } catch (e) { logErr('72:453', e); }
  if (X && X.kind !== 'l') { const pg = X.pg; const cv = $('#stcv', body); if (cv) { const st0 = X.kind === 'c' ? pg.s : pg.stage; storyScene(cv, pg, st0); clearInterval(_stIv); _stIv = setInterval(() => { if (!cv.isConnected) return clearInterval(_stIv); _stF++; storyScene(cv, pg, st0); }, 160); }
    const k = seenKey(X.key), first = !T.seen[k]; T.seen[k] = true; save(); try { renderNav(); } catch (e) { logErr('72:455', e); }
    const el = $('#sttxt', body); if (first && el) { const full = el.textContent; el.textContent = ''; let i = 0; clearInterval(_stTyping); el.classList.add('typing'); _stTyping = setInterval(() => { if (!el.isConnected) return clearInterval(_stTyping); i += 2; el.textContent = full.slice(0, i); if (i >= full.length) { clearInterval(_stTyping); el.classList.remove('typing'); } }, 22); el.onclick = () => { clearInterval(_stTyping); el.textContent = full; el.classList.remove('typing'); }; } }
  const go = i => { clearInterval(_stTyping); sfx('sel'); storyBook(bookIdx, i); const pgEl = document.querySelector('#modalRoot .stpage'); if (pgEl) pgEl.classList.add(i > pageIdx ? 'flipL' : 'flipR'); };
  const pv = $('#stprev', body), nx = $('#stnext', body); if (pv) pv.onclick = () => go(pageIdx - 1); if (nx) nx.onclick = () => go(pageIdx + 1);
  body.querySelectorAll('[data-stp]').forEach(d => d.onclick = () => go(+d.dataset.stp));
  body.querySelectorAll('[data-stb]').forEach(b => b.onclick = () => { clearInterval(_stTyping); sfx('sel'); storyBook(+b.dataset.stb); });
  const bk = $('.stbook', body); if (bk) { let sx = null; bk.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, {passive: true}); bk.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (dx < -50 && pageIdx < P.length - 1) go(pageIdx + 1); else if (dx > 50 && pageIdx > 0) go(pageIdx - 1); }, {passive: true}); }
}

// --- eigene Szenen nur fürs Buch (gibt es sonst nirgends) ---
function _sg(c, cols) { const n = cols.length; for (let y = 0; y < H; y++) R(c, 0, y, W, 1, cols[Math.min(n - 1, Math.floor(y / H * n))]); }
const STORY_BG = {
  // 1 Nest im Morgengrauen
  1(c, f) { _sg(c, ['#ffd6a8', '#ffc0a0', '#ffb0b0', '#f0a8c8', '#d8b0e8']); R(c, 50, 10, 10, 10, '#fff3c4'); R(c, 48, 12, 14, 6, '#fff3c4'); R(c, 0, 52, W, 12, '#8a6a3a');
    for (let x = 8; x < 72; x++) { const y = 50 + Math.round(Math.abs(x - 40) / 8); R(c, x, y, 1, 6, x % 3 ? '#b08850' : '#8a6030'); } for (let i = 0; i < 10; i++) R(c, 10 + i * 6, 49 + (i % 3), 5, 1, '#c9a060');
    [[18, 47], [60, 46], [26, 48]].forEach(([x, y], i) => { R(c, x, y, 4, 3, '#fff6e6'); P(c, x + 1, y - 1, '#fff6e6'); P(c, x + 3, y + 1, '#e8d8c0'); }); },
  // 2 Erster Weg durch die Wiese
  2(c, f) { _sg(c, ['#9fd8ff', '#b8e4ff', '#d0eeff']); R(c, 0, 44, W, 20, '#6fcf5a'); for (let y = 44; y < 64; y++) { const w = 6 + (y - 44) * 1.6; R(c, 40 - w / 2, y, w, 1, '#e8d0a0'); }
    [[8, 50, '#ff5c8a'], [16, 58, '#ffe14f'], [64, 52, '#ff8fd0'], [72, 60, '#ffffff'], [56, 46, '#ffe14f']].forEach(([x, y, col]) => { P(c, x, y, col); P(c, x - 1, y, col); P(c, x + 1, y, col); P(c, x, y - 1, col); P(c, x, y + 1, '#3f9a3a'); });
    const bx = (f * 2) % 100 - 10; R(c, bx, 18, 2, 2, '#ffd23f'); P(c, bx + 1, 17, '#ffffff'); R(c, 6, 14, 10, 3, '#fff'); R(c, 60, 8, 12, 3, '#fff'); },
  // 3 Glühwürmchen-Lichtung
  3(c, f) { _sg(c, ['#1a2a4a', '#24385a', '#2f4a6a']); for (let i = 0; i < 5; i++) { R(c, i * 18 - 4, 14, 10, 40, '#13202e'); R(c, i * 18 - 6, 10, 14, 10, '#1a3020'); } R(c, 0, 50, W, 14, '#1f3a24');
    for (let i = 0; i < 16; i++) { const x = (i * 29 + Math.round(Math.sin((f + i * 5) / 6) * 3)) % W, y = 12 + (i * 17) % 34 + Math.round(Math.cos((f + i) / 7) * 2); if ((f + i) % 8 < 6) { P(c, x, y, '#ffffa0'); P(c, x + 1, y, '#d8ff60'); } } },
  // 4 Baumhaus bei Sonnenuntergang
  4(c, f) { _sg(c, ['#5a3a8a', '#a04a8a', '#ff7a6a', '#ffb070']); R(c, 62, 0, 10, 64, '#5a3a1a'); R(c, 50, 0, 30, 14, '#2f7a2c'); R(c, 44, 4, 12, 10, '#3f9a3a'); R(c, 40, 22, 30, 4, '#8a5a2a'); R(c, 44, 12, 18, 10, '#a06a3a'); R(c, 50, 15, 5, 5, '#ffe14f');
    R(c, 0, 54, W, 10, '#3a2a4a'); for (let y = 26; y < 54; y += 4) R(c, 36, y, 6, 1, '#c9a060'); R(c, 36, 26, 1, 28, '#8a5a2a'); R(c, 41, 26, 1, 28, '#8a5a2a'); },
  // 5 Arena-Tor mit Fackeln
  5(c, f) { _sg(c, ['#2a1a3a', '#3a2050', '#4a2a5a']); R(c, 0, 10, W, 46, '#5a4a6a'); for (let x = 0; x < W; x += 8) for (let y = 10; y < 56; y += 6) R(c, x + (y % 12 ? 4 : 0), y, 7, 5, '#6a5a7a'); R(c, 26, 18, 28, 38, '#1a1028');
    for (let x = 28; x < 54; x += 4) R(c, x, 18, 1, 38, '#3a3048'); R(c, 24, 16, 32, 3, '#8a7a9a'); R(c, 0, 56, W, 8, '#3a2a2a');
    [12, 66].forEach(x => { R(c, x, 28, 2, 12, '#5a3a1a'); const fl = f % 4; R(c, x - 1, 24 - fl % 2, 4, 4, '#ff8a3d'); P(c, x, 22 - fl % 2, '#ffe14f'); P(c, x + 1, 23, '#ffe14f'); }); },
  // 6 Klippe in goldener Stunde
  6(c, f) { _sg(c, ['#ffcf7a', '#ffb860', '#ff9a50', '#e87a4a']); R(c, 8, 30, 72, 34, '#7a5a8a'); for (let x = 0; x < 40; x++) R(c, x + 40, 30 - Math.round(Math.sin(x / 6) * 3) - x / 4, 1, 30, '#6a4a7a'); R(c, 0, 50, W, 14, '#4a3a2a'); R(c, 0, 49, W, 1, '#7aaa4a');
    R(c, 14, 18, 8, 8, '#fff3c4'); for (let i = 0; i < 3; i++) { const x = (f + i * 30) % 90 - 5; P(c, x, 12 + i * 4, '#4a2a3a'); P(c, x + 1, 11 + i * 4, '#4a2a3a'); P(c, x + 2, 12 + i * 4, '#4a2a3a'); } },
  // 7 Siegerpodest mit Konfetti
  7(c, f) { _sg(c, ['#1a1040', '#2a1a5a', '#3a2470']); c.globalAlpha = .18; c.fillStyle = '#fff6c8'; c.beginPath(); c.moveTo(36, 0); c.lineTo(44, 0); c.lineTo(62, 56); c.lineTo(18, 56); c.fill(); c.globalAlpha = 1;
    R(c, 24, 50, 32, 14, '#ffd23f'); R(c, 24, 50, 32, 2, '#fff3a0'); R(c, 4, 54, 20, 10, '#c9c9d9'); R(c, 56, 56, 20, 8, '#e0a060'); R(c, 38, 54, 4, 6, '#b88a00'); R(c, 37, 55, 6, 1, '#b88a00');
    for (let i = 0; i < 22; i++) P(c, (i * 37 + f * (1 + i % 2)) % W, (i * 23 + f * 2) % 50, ['#ff5ca8', '#5ce1e6', '#ffe14f', '#58d26b'][i % 4]); },
  // 8 Gewitter-Energie
  8(c, f) { _sg(c, ['#1a1830', '#2a2848', '#3a3858']); for (let i = 0; i < 5; i++) { R(c, i * 18 - 6, 4 + (i % 2) * 3, 22, 8, '#4a4868'); R(c, i * 18 - 2, 2 + (i % 2) * 3, 12, 4, '#5a5878'); }
    if (f % 24 < 3) { c.fillStyle = 'rgba(200,220,255,.25)'; c.fillRect(0, 0, W, H); let x = 14 + (f % 48); for (let y = 12; y < 40; y += 3) { x += (y % 6 ? 2 : -2); R(c, x, y, 1, 3, '#fff6a0'); } } R(c, 0, 54, W, 10, '#2a2840'); for (let i = 0; i < 8; i++) P(c, (i * 13 + f) % W, 52 - (f + i * 3) % 20, '#9be0ff'); },
  // 9 Schwebende Inseln über den Wolken
  9(c, f) { _sg(c, ['#7ac0ff', '#a8d8ff', '#d8eeff']); for (let i = 0; i < 6; i++) { const x = (i * 17 + f / 3) % 96 - 10; R(c, x, 50 + (i % 2) * 3, 18, 6, '#ffffff'); R(c, x + 3, 47 + (i % 2) * 3, 10, 4, '#ffffff'); } R(c, 0, 56, W, 8, '#ffffff');
    [[10, 16, 14], [58, 24, 12]].forEach(([x, y, w], i) => { const yy = y + Math.round(Math.sin((f + i * 10) / 8)); R(c, x, yy, w, 3, '#6fcf5a'); R(c, x + 1, yy + 3, w - 2, 3, '#8a6a3a'); R(c, x + 3, yy + 6, w - 6, 2, '#6a4a2a'); P(c, x + 2, yy - 1, '#ff8fc7'); }); },
  // 10 Sternenthron mit goldenem Polarlicht
  10(c, f) { _sg(c, ['#0a0820', '#140c34', '#1e1248', '#2a1650']); for (let x = 0; x < W; x++) { const y = 14 + Math.round(Math.sin((x + f) / 9) * 4); c.globalAlpha = .45; R(c, x, y, 1, 6, x % 2 ? '#ffd23f' : '#ffe98a'); c.globalAlpha = .25; R(c, x, y + 6, 1, 4, '#ff8fc7'); } c.globalAlpha = 1;
    for (let i = 0; i < 24; i++) if ((f + i) % 9 < 6) P(c, (i * 31) % W, (i * 13) % 40, '#ffffff'); [[36, 6], [40, 4], [44, 6], [38, 8], [42, 8]].forEach(([x, y]) => P(c, x, y, '#ffe14f'));
    R(c, 20, 52, 40, 12, '#3a2a6a'); R(c, 20, 52, 40, 1, '#ffd23f'); R(c, 24, 54, 32, 2, '#5a3a9a'); },
  // Episoden
  party(c, f) { _sg(c, ['#ffb8d8', '#ffc8e0', '#ffd8e8']); for (let x = 0; x < W; x += 8) { R(c, x, 4 + (x % 16 ? 2 : 0), 6, 1, '#1a1030'); R(c, x + 1, 5 + (x % 16 ? 2 : 0), 4, 3, ['#ff5ca8', '#5ce1e6', '#ffe14f', '#58d26b'][(x / 8) % 4]); }
    R(c, 0, 54, W, 10, '#e8c8a8'); [[10, 20, '#ff5ca8'], [68, 16, '#5ce1e6'], [60, 30, '#ffe14f']].forEach(([x, y, col], i) => { const yy = y + Math.round(Math.sin((f + i * 7) / 6) * 2); R(c, x - 2, yy - 3, 5, 6, col); R(c, x, yy + 3, 1, 10, '#ffffff'); });
    for (let i = 0; i < 18; i++) P(c, (i * 41 + f) % W, (i * 19 + f * 2) % 54, ['#ff5ca8', '#5ce1e6', '#ffe14f'][i % 3]); },
  dawn(c, f) { _sg(c, ['#3a2a7a', '#7a4a9a', '#e07a8a', '#ffb070', '#ffd890']); const sy = 40 - Math.min(10, f / 8); for (let yy = -9; yy <= 9; yy++) { const w = Math.round(Math.sqrt(81 - yy * yy)); R(c, 40 - w, sy + yy, w * 2, 1, '#ffe98a'); }
    R(c, 0, 50, W, 14, '#4a3a6a'); for (let x = 0; x < W; x++) R(c, x, 48 + Math.round(Math.sin(x / 9) * 2), 1, 4, '#5a4a7a'); },
  trip(c, f) { _sg(c, ['#7ad3ff', '#9fe0ff']); R(c, 0, 36, W, 10, '#2e8bd9'); for (let x = 0; x < W; x += 5) P(c, (x + f) % W, 38, '#ffffff'); R(c, 0, 46, W, 18, '#ffe0a0'); R(c, 66, 6, 8, 8, '#ffe14f');
    R(c, 6, 50, 18, 12, '#fff8e6'); R(c, 6, 50, 18, 1, '#c9a86a'); R(c, 18, 52, 4, 5, '#ff5c8a'); R(c, 8, 54, 8, 1, '#c9a86a'); R(c, 8, 57, 6, 1, '#c9a86a'); },
  stage(c, f) { _sg(c, ['#2a0a1a', '#3a1024']); for (let x = 0; x < W; x += 6) { R(c, x, 0, 6, 50, x % 12 ? '#b81c3a' : '#9a1430'); } R(c, 0, 0, W, 6, '#ffd23f'); R(c, 0, 50, W, 14, '#6a3a1a'); R(c, 0, 50, W, 1, '#ffd23f');
    c.globalAlpha = .2; c.fillStyle = '#fff'; c.beginPath(); c.arc(40, 52, 22, Math.PI, 0); c.fill(); c.globalAlpha = 1; },
  sparkle(c, f) { _sg(c, ['#1a0a3a', '#2a1060', '#3a1a7a']); for (let i = 0; i < 30; i++) { const x = (i * 29) % W, y = (i * 17) % 56; if ((f + i) % 6 < 3) { P(c, x, y, '#ffffff'); P(c, x - 1, y, '#bff7ff'); P(c, x + 1, y, '#bff7ff'); } else P(c, x, y, '#ffe14f'); } R(c, 0, 56, W, 8, '#2a1a5a'); },
};
const STORY_EP_BG = {e_firstq: 'dawn', e_streak7: 'dawn', e_perfect: 'party', e_q100: 'party', e_boss1: 5, e_sos: 'dawn', e_free7: 'dawn', e_free30: 'dawn', e_trip: 'trip', e_friend: 'party', e_cos: 'stage', e_comp: 'trip', e_bday: 'party', e_streak30: 7, e_shiny: 'sparkle'};
// ===== v3.19: Ausflugs-Haustiere – 24 h Begleiter neben dem Pixelmonster =====
const COMPANIONS = {
  wiese: {d: 'L', n: 'Hoppel', k: 'Häschen', pal: {w: '#ffffff', p: '#ff9ac0', k: '#1a1030', n: '#ff8fc7'},
    f: [['.w.w....', '.p.p....', '.www....', 'wwkww...', 'nwwwwww.', 'wwwwwwww', '.wwwwww.', '.w...w..'], ['.w.w....', '.p.p....', '.www....', 'wwkww...', 'nwwwwww.', 'wwwwwwww', '.wwwwww.', '..w.w...']]},
  strand: {d: 'L', n: 'Kniff', k: 'Krabbe', pal: {r: '#e8323f', k: '#1a1030', w: '#ffffff', o: '#ff7a6a'},
    f: [['.k....k.', '.r....r.', 'rr.rr.rr', '.rrrrrr.', 'rrwrrwrr', '.r.r.r.r'], ['.k....k.', '.r....r.', 'rr.rr.rr', '.rrrrrr.', 'rrwrrwrr', 'r.r.r.r.']]},
  wald: {d: 'R', n: 'Pieks', k: 'Igel', pal: {s: '#6a4a2a', d: '#4a3018', f: '#e8c89a', k: '#1a1030'},
    f: [['..s.s.s...', '.sdsdsds..', 'sdsdsdsff.', 'sssssfkf..', '.sssssfffk', '..f...f...'], ['..s.s.s...', '.sdsdsds..', 'sdsdsdsff.', 'sssssfkf..', '.sssssfffk', '...f.f....']]},
  berge: {d: 'L', n: 'Murmel', k: 'Murmeltier', pal: {b: '#a0703a', c: '#e8c08a', k: '#1a1030'},
    f: [['..bb..', '.kbbb.', 'kbbbb.', '.bbbb.', 'bcccb.', 'bcccbb', '.b.b..'], ['..bb..', '.kbbb.', 'kbbbb.', '.bbbb.', 'bcccb.', 'bcccbb', '..b.b.']]},
  stadt: {d: 'L', n: 'Neo', k: 'Neon-Katze', pal: {m: '#2a2a4a', k: '#5ce1e6', c: '#ff4fd8'},
    f: [['m...m...', 'mm.mm...', 'mmmmm...', 'mkmkm...', 'mmmmm..m', '.ccc..m.', 'mmmmmmm.', 'm.m..m.m'], ['m...m...', 'mm.mm...', 'mmmmm...', 'mkmkm...', 'mmmmm...', '.ccc...m', 'mmmmmmm.', '.m.mm.m.']]},
  meer: {d: 'L', n: 'Schildi', k: 'Schildkröte', pal: {h: '#8ad66a', g: '#3f9a3a', G: '#2f7a2c', k: '#1a1030'},
    f: [['...ggg....', '..gGgGg...', '.gGgGgGg..', 'hhggggggg.', 'hkh.h..h..'], ['...ggg....', '..gGgGg...', '.gGgGgGg..', 'hhggggggg.', 'hk.h..h...']]},
  burg: {d: 'L', n: 'Sir Mops', k: 'Ritter-Mops', pal: {s: '#c9c9d9', r: '#e8323f', f: '#e0b080', n: '#5a3a2a', k: '#1a1030'},
    f: [['..r....', '.sss...', 'sssss..', 'fkffkf.', 'ffnfff.', '.fffff.', '.f..f..'], ['..r....', '.sss...', 'sssss..', 'fkffkf.', 'ffnfff.', '.fffff.', '..f..f.']]},
  polar: {d: 'L', n: 'Flocke', k: 'Pinguin-Küken', pal: {g: '#8a8aa0', w: '#ffffff', y: '#ffb000', k: '#1a1030'},
    f: [['.ggg..', 'gkgkg.', 'ggyyg.', 'gwwwg.', 'gwwwg.', '.y.y..'], ['.ggg..', 'gkgkg.', 'ggyyg.', 'gwwwg.', 'gwwwg.', 'y...y.']]},
  vulkan: {d: 'R', n: 'Glimmi', k: 'Lava-Salamander', pal: {o: '#ff7a2a', y: '#ffe14f', k: '#1a1030'},
    f: [['......oo.', '.oooooook', 'ooyooyooo', '.o.o..o.o'], ['......oo.', '.oooooook', 'ooyooyooo', 'o.o..o.o.']]},
  weltall: {d: 'L', n: 'Blub', k: 'Sternenschleim', pal: {a: '#ffe14f', p: '#9b6bff', s: '#ffffff', k: '#1a1030', q: '#7a4ad0'},
    f: [['...a....', '...p....', '.pppp...', 'pkppkp..', 'ppspppp.', 'pppppsp.', '.qqqqqq.'], ['...a....', '...p....', '.pppp...', 'pkppkp..', 'ppsppppp', 'pppppspp', 'qqqqqqqq']]},
};
const COMP_MS = 24 * 36e5;
const _compBuf = new Map();
function compSprite(id, fr, flip) { const key = id + fr + (flip ? 'f' : ''); if (_compBuf.has(key)) return _compBuf.get(key); const C = COMPANIONS[id]; const rows = C.f[fr % C.f.length]; const b = new PixBuf(); const w = Math.max(...rows.map(r => r.length));
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && C.pal[ch]) b.set(flip ? w - 1 - x : x, y, C.pal[ch]); })); b.outline(OUT); const o = {b, w, h: rows.length}; _compBuf.set(key, o); return o; }
function compActive() { const c = S.companion; if (!c || !COMPANIONS[c.id]) return null; if (now() > c.until) { const n = COMPANIONS[c.id].n; S.companion = null; save(); setTimeout(() => toast(`👋 ${n} ist wieder nach Hause gegangen.`), 50); return null; } return c; }
function compGrant(tripId) { if (!COMPANIONS[tripId]) return null; S.companion = {id: tripId, until: now() + COMP_MS, since: now()}; S.stats.companions = (S.stats.companions || 0) + 1; petBookAdd(tripId); _compSt = null; return COMPANIONS[tripId]; }
function compLeft() { const c = compActive(); return c ? Math.max(0, c.until - now()) : 0; }
const compHours = () => { const h = Math.ceil(compLeft() / 36e5); return h + ' h'; };
let _compSt = null; // {x, vx, side, pause, heart, hop}
function compW() { const c = compActive(); return c ? compSprite(c.id, 0).w : 0; }
function compPad(side) { const c = compActive(), p = S.pet; if (!c || !p || p.dead || p.stage === 0 || S.trip || !_compSt) return 0; return _compSt.side === side ? compW() + 2 : 0; }
function drawCompanion(ctx, p, g, ox, mode0, anim0, lean) {
  const c = compActive(); if (!c || !p || p.dead || p.stage === 0) return; const sp = compSprite(c.id, 0), w = sp.w, hw = w / 2;
  if (!_compSt) { const roomL = ox - g.brx, roomR = W - (ox + g.brx); const side = roomL >= roomR ? 'L' : 'R'; _compSt = {side, x: side === 'L' ? ox - g.brx - hw - 3 : ox + g.brx + hw + 3, vx: side === 'L' ? -1 : 1, pause: 30, heart: 0, hop: 0, vy: 0, y: 0, face: side === 'L' ? 1 : -1}; }
  const C = _compSt, sleep = p.sleeping || p.lightOff;
  // Grenzen: berührt das Pixelmonster, kommt aber nicht daran vorbei
  const lo = C.side === 'L' ? hw + 1 : ox + g.brx + hw + 1, hi = C.side === 'L' ? ox - g.brx - hw - 1 : W - hw - 2;
  if (lo > hi + 0.5) { C.side = C.side === 'L' ? 'R' : 'L'; C.x = C.side === 'L' ? ox - g.brx - hw - 1 : ox + g.brx + hw + 1; }
  // Physik: Neigen und Schütteln wirken genauso wie aufs Pixelmonster
  const tiltOn = typeof _tilt !== 'undefined' && Math.abs(_tilt.g) > 12 && now() - _tilt.t < 1500;
  const shaking = anim0 && anim0.type === 'shake';
  if (tiltOn && !sleep) { const dir = Math.sign(_tilt.g), spd = 0.35 + Math.min(1.6, (Math.abs(_tilt.g) - 12) / 18); C.x += dir * spd; C.face = dir; C.pause = 0; }
  else if (shaking) { C.x += (Math.random() - 0.5) * 3; if (C.y >= 0 && Math.random() < 0.35) C.vy = -1.2 - Math.random() * 1.2; }
  else if (!sleep && mode0 === 'normal' && !S.petPause) {
    if (C.pause > 0) C.pause--; else { C.x += C.vx * 0.22; C.face = C.vx; if (Math.random() < 0.012) C.pause = 25 + Math.floor(Math.random() * 60); if (Math.random() < 0.01) C.vx = -C.vx; }
    if (!C.heart && Math.random() < 0.0035) C.heart = 34;
    if (C.pause > 0 && C.y >= 0 && Math.random() < 0.004) C.vy = -1.4;
  }
  // Schwerkraft für Hüpfer
  if (C.vy || C.y < 0) { C.y += C.vy; C.vy += 0.25; if (C.y >= 0) { C.y = 0; C.vy = 0; } }
  const lo2 = C.side === 'L' ? hw + 1 : ox + g.brx + hw + 1, hi2 = C.side === 'L' ? ox - g.brx - hw - 1 : W - hw - 2;
  if (C.x < lo2) { C.x = lo2; if (!tiltOn) C.vx = 1; } if (C.x > hi2) { C.x = hi2; if (!tiltOn) C.vx = -1; }
  const moving = !sleep && !C.pause && !shaking; const fr = moving ? (Math.floor(FRAME / 3) % 2) : 0; const S2 = compSprite(c.id, fr, (C.face > 0) === (COMPANIONS[c.id].d === 'L'));
  const x0 = Math.round(C.x - hw), y0 = Math.round(GROUND - S2.h + C.y - (moving && FRAME % 6 < 3 ? 1 : 0));
  S2.b.draw(ctx, x0, y0);
  if (sleep && FRAME % 30 < 20) { P(ctx, x0 + w, y0 - 3, '#ffffff'); P(ctx, x0 + w + 1, y0 - 3, '#ffffff'); P(ctx, x0 + w + 1, y0 - 4, '#ffffff'); P(ctx, x0 + w, y0 - 5, '#ffffff'); P(ctx, x0 + w + 1, y0 - 5, '#ffffff'); }
  if (C.heart > 0) { C.heart--; const bx = x0 + Math.round(w / 2) - 4, by = y0 - 9; R(ctx, bx, by, 9, 7, '#ffffff'); R(ctx, bx, by, 9, 1, OUT); R(ctx, bx, by + 6, 9, 1, OUT); R(ctx, bx - 1, by + 1, 1, 5, OUT); R(ctx, bx + 9, by + 1, 1, 5, OUT); P(ctx, bx + 3, by + 7, OUT); P(ctx, bx + 3, by + 8, OUT);
    if (typeof drawMiniHeart === 'function') drawMiniHeart(ctx, bx + 2, by + 2); }
}
// Kleine Vorschau-Ikone für Listen
function compIcon(id, size = 28) { const cv = document.createElement('canvas'); cv.width = size; cv.height = size; const c = cv.getContext('2d'); const sp = compSprite(id, 0, COMPANIONS[id].d === 'L'); const sc = Math.max(1, Math.floor(size / (Math.max(sp.w, sp.h) + 2)));
  const off = document.createElement('canvas'); off.width = sp.w + 2; off.height = sp.h + 2; const o = off.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; sp.b.draw(o, 1, 1); LCD_MODE = old; c.imageSmoothingEnabled = false; c.drawImage(off, Math.round((size - off.width * sc) / 2), Math.round((size - off.height * sc) / 2), off.width * sc, off.height * sc); return cv.toDataURL(); }
const _compIc = {}; function compImg(id, size = 28) { const k = id + size; if (!_compIc[k]) _compIc[k] = compIcon(id, size); return `<img src="${_compIc[k]}" alt="" class="compic" style="width:${size}px;height:${size}px;image-rendering:pixelated">`; }

// ===== v3.23: Ausflugs-Szene im Display – Flugzeug über der Pixel-Welt =====
const _awayThumb = {};
function drawAway(ctx) {
  const T = TRIPS.find(t => t.id === S.trip.dest) || TRIPS[0], p = S.pet, f = FRAME; const hr = new Date().getHours(), night = hr < 6 || hr >= 21, dusk = !night && (hr >= 18 || hr < 8);
  // Himmel
  const sky = night ? ['#0b0f2e', '#141a44', '#1f2858', '#2a3466'] : dusk ? ['#4a3a8a', '#a04a8a', '#ff8a6a', '#ffc070'] : ['#3f8fe0', '#5aa8ee', '#7cc0f4', '#a6d8fa'];
  for (let y = 8; y < 64; y++) R(ctx, 0, y, W, 1, sky[Math.min(3, Math.floor((y - 8) / 11))]);
  if (night) { for (let i = 0; i < 26; i++) if ((f + i * 3) % 14 < 11) P(ctx, (i * 37) % W, 9 + (i * 13) % 26, i % 5 ? '#ffffff' : '#ffe14f'); [[1, 0, 4], [0, 1, 6], [0, 2, 6], [0, 3, 6], [0, 4, 6], [1, 5, 4]].forEach(([dx, dy, w]) => R(ctx, 63 + dx, 10 + dy, w, 1, '#fff3c4')); [[3, 0, 3], [4, 1, 3], [4, 2, 3], [4, 3, 3], [4, 4, 3], [3, 5, 3]].forEach(([dx, dy, w]) => R(ctx, 63 + dx, 10 + dy, w, 1, sky[0])); }
  else { R(ctx, 64, 11, 7, 7, dusk ? '#ffb347' : '#ffe14f'); R(ctx, 63, 13, 9, 3, dusk ? '#ffb347' : '#ffe14f'); R(ctx, 66, 10, 3, 9, dusk ? '#ffb347' : '#ffe14f'); if (f % 8 < 4) { P(ctx, 61, 14, '#fff3a0'); P(ctx, 74, 14, '#fff3a0'); P(ctx, 67, 8 + 1, '#fff3a0'); } }
  // ferne Wolken (langsam)
  const cl = (x, y, w, col) => { R(ctx, x, y + 1, w, 2, col); R(ctx, x + 2, y, w - 4, 1, col); R(ctx, x + 1, y + 3, w - 2, 1, col); };
  const cA = night ? '#3a4478' : dusk ? '#ffc8b0' : '#e8f4ff', cB = night ? '#4a5490' : '#ffffff';
  [[0, 15, 12], [40, 12, 10], [70, 18, 9]].forEach(([x, y, w], i) => cl(((x - f / 6 + 200) % 100) - 10, y, w, cA));
  // Berge, Hügel, Dorf, Fluss
  for (let x = 0; x < W; x++) { const m = Math.round(9 + 5 * Math.sin(x / 9) + 3 * Math.sin(x / 4.3)); R(ctx, x, 54 - m, 1, m, night ? '#2a2650' : '#7a6aa8'); if (m > 12) P(ctx, x, 54 - m, night ? '#8a8ab0' : '#ffffff'); }
  for (let x = 0; x < W; x++) { const hgt = Math.round(5 + 2 * Math.sin((x + 10) / 7)); R(ctx, x, 58 - hgt, 1, hgt + 6, night ? '#1f3a2a' : '#5ab84a'); }
  for (let x = 0; x < W; x++) { const y = 59 + Math.round(Math.sin(x / 6) * 1.2); R(ctx, x, y, 1, 2, night ? '#2a4a8a' : '#4a9ae8'); if ((x + f) % 9 === 0) P(ctx, x, y, '#bfe8ff'); }
  [[6, 51, '#e8323f'], [13, 52, '#ffb000'], [20, 50, '#9b6bff'], [58, 52, '#3fa9ff'], [66, 51, '#ff8fc7']].forEach(([x, y, roof]) => { R(ctx, x, y, 5, 4, '#fff3d6'); R(ctx, x - 1, y - 1, 7, 1, roof); R(ctx, x, y - 2, 5, 1, roof); R(ctx, x + 1, y - 3, 3, 1, roof); P(ctx, x + 1, y + 1, night && f % 20 < 17 ? '#ffe14f' : '#5aa8ee'); P(ctx, x + 3, y + 2, '#8a5a2a'); });
  [[28, 52], [33, 53], [48, 52], [74, 53]].forEach(([x, y]) => { R(ctx, x, y + 1, 1, 3, '#6a4a2a'); R(ctx, x - 1, y - 2, 3, 3, night ? '#1f5a2a' : '#2f8a2c'); });
  // Zug fährt durchs Tal
  { const tx = ((f * 0.8) % 120) - 30; for (let c = 0; c < 3; c++) { R(ctx, tx - c * 7, 54, 6, 3, c ? '#3fa9ff' : '#e8323f'); P(ctx, tx - c * 7 + 1, 55, '#ffe14f'); P(ctx, tx - c * 7 + 4, 55, '#ffe14f'); } if (f % 6 < 3) P(ctx, tx + 4, 52, '#e0e0e0'); }
  // Heißluftballon
  { const bx = 71 + Math.round(Math.sin(f / 30) * 2), by = 30 + Math.round(Math.sin(f / 17) * 2); R(ctx, bx - 3, by - 4, 7, 6, '#ff5c8a'); R(ctx, bx - 2, by - 5, 5, 1, '#ff5c8a'); R(ctx, bx - 1, by - 4, 3, 6, '#ffe14f'); R(ctx, bx - 2, by + 2, 5, 1, '#ff5c8a'); P(ctx, bx - 2, by + 3, '#6a4a2a'); P(ctx, bx + 2, by + 3, '#6a4a2a'); R(ctx, bx - 1, by + 4, 3, 2, '#a0703a'); }
  // Vogelschwarm
  for (let i = 0; i < 4; i++) { const bx = ((f * 0.6 + i * 5) % 110) - 15, by = 20 + (i % 2) * 2 + Math.round(Math.sin((f + i * 4) / 5)); const up = (f + i) % 6 < 3; P(ctx, bx, by, '#1a1030'); P(ctx, bx - 1, by + (up ? -1 : 1), '#1a1030'); P(ctx, bx + 1, by + (up ? -1 : 1), '#1a1030'); }
  // Großes Flugzeug mit Pixelmonster am Fenster
  const px = 40 + Math.round(Math.sin(f / 22) * 2), py = 29 + Math.round(Math.sin(f / 9) * 1.2);
  const base = p && LINES[p.line] ? ((p.look && p.look.col) || (p.shiny ? LINES[p.line].shiny : LINES[p.line].base)) : '#ffcf3f';
  // Kondensstreifen aus Triebwerk und Heck
  for (let i = 2; i < 40; i += 2) { const on = ((i + f) % 6) < 4; if (!on) continue; const wob = Math.round(Math.sin((i + f) / 5) * 0.6); P(ctx, px - 4 - i, py + 6 + wob, '#ffffff'); if (i > 6) P(ctx, px - 4 - i, py + 7 + wob, 'rgba(255,255,255,0.5)'); if (i > 3) P(ctx, px - 21 - i, py - 1 + wob, 'rgba(255,255,255,0.7)'); }
  const B = new PixBuf(), Fr = new PixBuf();
  // Höhenleitwerk hinten (hinter dem Rumpf)
  for (let x = -24; x <= -15; x++) { B.set(x, -1, '#d8e0ea'); B.set(x, 0, x < -21 ? '#c9d4e0' : '#e6ecf4'); }
  // Rumpf mit Schattierung
  for (let x = -20; x <= 19; x++) { let top, bot; if (x <= -16) { top = -4 + Math.max(0, -16 - x) * 0; bot = -1 + Math.round((x + 20) * 0.6); top = -4; } else if (x <= 13) { top = -4; bot = 3; } else { const n = x - 13; top = -4 + Math.ceil(n * 0.55); bot = 3 - Math.floor(n * 0.75); }
    for (let y = top; y <= bot; y++) { let col = y <= top ? '#ffffff' : y >= bot ? '#aeb9c8' : y === bot - 1 ? '#c9d4e0' : '#f2f6fb'; if (x <= 14 && y === 1) col = '#3fa9ff'; if (x <= 14 && y === 2 && bot >= 2) col = '#2f6fd0'; B.set(x, y, col); } }
  // Seitenleitwerk mit Herz-Logo
  for (let i = 0; i < 9; i++) { const y = -5 - i, x0 = -21 + Math.floor(i * 0.25), x1 = -15 - Math.floor(i * 0.45); for (let x = x0; x <= x1; x++) B.set(x, y, x === x1 ? '#b81c3a' : '#e8323f'); }
  [[-19, -10], [-17, -10], [-20, -9], [-19, -9], [-18, -9], [-17, -9], [-16, -9], [-19, -8], [-18, -8], [-17, -8], [-18, -7]].forEach(([x, y]) => B.set(x, y, '#ffffff'));
  // Fenster und Tür
  for (let k = 0; k < 7; k++) { const x = -11 + k * 3; B.set(x, -2, '#5ce1e6'); B.set(x + 1, -2, '#5ce1e6'); B.set(x, -1, '#3aa8c0'); B.set(x + 1, -1, '#3aa8c0'); }
  for (let y = -3; y <= 1; y++) { B.set(-15, y, '#9aa4b4'); B.set(-13, y, '#9aa4b4'); } B.set(-14, -3, '#9aa4b4'); B.set(-14, 0, '#9aa4b4');
  // Cockpit-Scheibe
  [[15, -3], [16, -3], [17, -2], [16, -2], [15, -2]].forEach(([x, y]) => B.set(x, y, '#9be0ff')); B.set(15, -3, '#e6fbff');
  B.outline(OUT); B.draw(ctx, px, py);
  // großes Rundfenster mit Pixelmonster
  const wx = px + 9, wy = py - 2; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const d = x * x + y * y; if (d <= 10) Fr.set(x, y, d >= 7 ? '#c9d4e0' : base); }
  Fr.set(-1, -1, f % 37 < 2 ? base : '#1a1030'); Fr.set(1, -1, f % 37 < 2 ? base : '#1a1030'); Fr.set(0, 1, '#1a1030'); Fr.set(-2, 0, '#ff8fc7'); Fr.set(2, 0, '#ff8fc7'); Fr.set(-2, -2, '#ffffff');
  Fr.outline(OUT); Fr.draw(ctx, wx, wy);
  // Flügel (gepfeilt) mit Triebwerk
  const Wg = new PixBuf(); for (let j = 0; j < 6; j++) { const y = 3 + j, x0 = -4 - j * 2, x1 = 6 - j * 2; for (let x = x0; x <= x1; x++) Wg.set(x, y, x === x1 ? '#ffffff' : j === 5 ? '#aeb9c8' : '#d8e0ea'); }
  for (let y = 4; y <= 7; y++) for (let x = -1; x <= 6; x++) { const e = ((x - 2.5) / 4) ** 2 + ((y - 5.5) / 2) ** 2; if (e <= 1) Wg.set(x, y, y <= 4 ? '#c9d4e0' : '#8a94a8'); }
  Wg.set(6, 5, '#3a4458'); Wg.set(6, 6, '#3a4458'); Wg.set(7, 5, f % 2 ? '#c9d4e0' : '#3a4458'); Wg.set(7, 6, f % 2 ? '#3a4458' : '#c9d4e0');
  Wg.outline(OUT); Wg.draw(ctx, px, py);
  // Positionslichter
  if (f % 10 < 5) { P(ctx, px - 15, py + 9, '#ff3d3d'); P(ctx, px - 23, py - 15, '#ff3d3d'); } if (f % 10 >= 5) P(ctx, px + 20, py, '#ffffff');
  if (f % 30 < 15) for (let i = 0; i < 2; i++) { const hx = wx - 1 + i * 3, hy = wy - 6 - ((f + i * 5) % 6); if (typeof drawMiniHeart === 'function' && i === 0) drawMiniHeart(ctx, hx - 2, hy - 2); }
  // Fortschritt bis zur Rückkehr
  const tot = S.trip.dur * 6e4, done = clamp((now() - S.trip.start) / tot, 0, 1); R(ctx, 4, 62, 72, 1, '#1a1030'); R(ctx, 4, 62, Math.round(72 * done), 1, '#ffe14f'); const mx = 4 + Math.round(72 * done); R(ctx, mx - 1, 61, 3, 1, '#ffffff'); P(ctx, mx, 60, '#ffffff');
}

// ===== v3.26: Haustiere im Freundebuch =====
function petBookAdd(id) { S.petBook = S.petBook || {}; const e = S.petBook[id] || (S.petBook[id] = {first: dkey(), n: 0}); e.n++; e.last = dkey(); }
function friendsModal() {
  S.petBook = S.petBook || {}; if (S.companion && COMPANIONS[S.companion.id] && !S.petBook[S.companion.id]) petBookAdd(S.companion.id);
  const pb = S.petBook, ids = Object.keys(COMPANIONS), got = ids.filter(id => pb[id]).length, cur = typeof compActive === 'function' ? compActive() : null;
  const fr = S.friends.length ? `<div class="grid3">${S.friends.map(f => `<div class="shopit">${icMon(f.line, Math.min(f.stage, 6), false, 56, 'happy', {col: f.col})}<b>${esc(f.name)}</b><span class="muted" style="font-size:13px">${f.visits}× zu Besuch<br>seit ${deDate(f.met)}</span>${typeof guestBtnHtml === 'function' ? guestBtnHtml(f) : ''}</div>`).join('')}</div>` : '<p class="muted">Noch keine Freunde. Manchmal kommt jemand zu Besuch, wenn du auf der Pixelmonster-Seite bist – tipp ihn dann auf dem Display an!</p>';
  const pets = `<div class="grid3">${ids.map(id => { const C = COMPANIONS[id], T = TRIPS.find(t => t.id === id), e = pb[id];
    return e ? `<div class="shopit petcard ${cur && cur.id === id ? 'here' : ''}">${compImg(id, 48)}<b>${esc(C.n)}</b><span class="muted" style="font-size:13px">${esc(C.k)} · ${esc(T ? T.name : '')}<br>${e.n}× dabei · seit ${deDate(e.first)}</span>${cur && cur.id === id ? `<span class="pethere">GERADE DA · ${compHours()}</span>` : ''}</div>`
      : `<div class="shopit petcard miss">${compImg(id, 48)}<b>???</b><span class="muted" style="font-size:13px">Ausflug: ${esc(T ? T.name : '?')}</span></div>`; }).join('')}</div>`;
  const bb = bossBookList(); const bosses = bb.length ? `<div class="grid3">${bb.map(e => `<div class="shopit bosscard">${icFoe(e.look, 48)}<b>${esc(e.name)}</b><span class="muted" style="font-size:13px">${e.addict ? `${e.best} Tage geschafft` : `Level ${e.lvl}${e.wins > 1 ? ` · ${e.wins}× besiegt` : ''}`}<br>zuletzt ${deDate(e.last)}</span></div>`).join('')}</div>` : '<p class="muted">Noch kein Boss besiegt. Besiegte Gewohnheits-Bosse und Sucht-Monster tauchen hier auf.</p>';
  const gb = openModal(`Freundebuch (${S.friends.length + got + bb.length})`, `<h4 class="sub">Freunde (${S.friends.length})</h4>${S.friends.length ? `<p class="muted" style="margin-top:0">Lade bis zu ${typeof GUEST_MAX !== 'undefined' ? GUEST_MAX : 2} Freunde ins Zimmer ein – sie bleiben bis zum Abend.</p>` : ''}${fr}<h4 class="sub">Besiegte Bosse (${bb.length})</h4>${bosses}<h4 class="sub">Haustiere vom Ausflug (${got}/${ids.length})</h4><p class="muted" style="margin-top:0">Nach jedem Ausflug kommt für 24 Stunden ein Haustier mit – jedes Ziel hat sein eigenes.</p>${pets}`);
  if (typeof guestBind === 'function') guestBind(gb, () => { const y = (gb.closest('.sheet') || gb).scrollTop; friendsModal(); const sh = $('#modalRoot .sheet'); if (sh) sh.scrollTop = y; });   // v3.363 (D1): Einladen / Nach Hause
}

// ===== v3.27: Auszeit-Impuls – während das Pixelmonster verreist, gönnst du dir auch eine kleine Pause =====
const TRIP_BREAK = {
  wiese: ['Setz dich kurz hin und schau 5 Minuten einfach aus dem Fenster.', 'Streck dich einmal richtig – Arme hoch, ganz lang machen.'],
  strand: ['Füße hoch und 5 Minuten die Augen zu.', 'Stell dir das Meeresrauschen vor und atme langsam aus.'],
  wald: ['Geh kurz raus an die frische Luft – ein paar Schritte reichen.', 'Mach ein Fenster auf und atme dreimal tief durch.'],
  berge: ['Einmal tief durchatmen und Schultern locker kreisen lassen.', 'Steh auf und dehn dich eine Minute lang.'],
  stadt: ['Hör dein Lieblingslied – nur zuhören, nichts nebenbei.', 'Tanz einen Song lang, keiner schaut zu.'],
  meer: ['Trink ein großes Glas Wasser, ganz in Ruhe.', 'Mach dir einen Tee und warte, bis er abkühlt.'],
  burg: ['Leg das Handy weg und mach ein kurzes Nickerchen.', 'Lies ein paar Seiten in einem Buch.'],
  polar: ['Kuschel dich in eine Decke und mach mal gar nichts.', 'Schließ die Augen und zähl zehn ruhige Atemzüge.'],
  vulkan: ['Schreib in einem Satz auf, was dich gerade stresst – und lass es dann liegen.', 'Mach eine Runde um den Block und lass Dampf ab.'],
  weltall: ['Handy weg, Licht runter und einfach mal nach oben schauen.', 'Leg dich hin und lass die Gedanken treiben.'],
};
function tripBreakOffer(dest, dur) {
  if (S.settings.tripBreak === false || !S.trip) return; if ($('#mod')) closeModal(); const L = TRIP_BREAK[dest] || TRIP_BREAK.wiese, idea = pick(L), p = S.pet;
  const body = openModal('Auszeit für dich?', `<div class="center">${typeof compImg === 'function' && COMPANIONS[dest] ? '' : ''}<p class="bigtxt">${esc(p ? p.name || 'Dein Pixelmonster' : 'Dein Pixelmonster')} macht Urlaub – gönn dir auch eine kleine Pause.</p>
    <div class="brkidea">${esc(idea)}</div><p class="muted">Ganz freiwillig. Wenn ${esc(p ? p.name || 'es' : 'es')} zurück ist (in ${dur} Min.), frage ich kurz nach.</p>
    <button class="btn ok bigbtn" id="brkgo">Mach ich mit</button><button class="btn mt" id="brkskip">Heute nicht</button><button class="linkbtn" id="brkoff">Nicht mehr anbieten</button></div>`);
  $('#brkgo', body).onclick = () => { if (S.trip) { S.trip.breakOn = true; S.trip.breakIdea = idea; } save(); closeModal(); sfx('ok'); toast('😌 Gute Pause! Bis gleich.'); };
  $('#brkskip', body).onclick = () => closeModal();
  $('#brkoff', body).onclick = () => { S.settings.tripBreak = false; save(); closeModal(); toast('Ausgeschaltet – unter Einstellungen → Pause & Schonung wieder einschaltbar.'); };
}
function tripBreakBind(body, t) {
  const box = $('#brkask', body); if (!box) return;
  $('#brkyes', body).onclick = () => { gainXP(10); addCoins(5); S.wins = S.wins || []; S.wins.push({d: dkey(), t: 'Auszeit genommen', ts: now()}); S.stats.breaks = (S.stats.breaks || 0) + 1; save(); sfx('ok'); box.innerHTML = '<b>Schön! 💛 +10 XP · +5 Münzen</b><small>Als kleiner Sieg eingetragen.</small>'; try { renderTop(); } catch (e) { logErr('72:680', e); } };
  $('#brkno', body).onclick = () => { box.innerHTML = '<b>Alles gut – nächstes Mal vielleicht.</b>'; };
}
// ===== v3.23: Entwicklermodus – neue Bereiche für alle neueren Funktionen =====
function devExtraSecs(B, sec) {
  const p = S.pet; const T = typeof stState === 'function' ? stState() : {}; const comp = typeof compActive === 'function' ? compActive() : null;
  const sel = (id, opts) => `<select id="${id}" class="devsel">${opts.map(([v, n]) => `<option value="${v}">${esc(n)}</option>`).join('')}</select>`;
  return {
    jump: sec('TAGE ÜBERSPRINGEN', `<p class="hint">Springt beliebig viele Tage vor (App startet neu, danach Protokoll). Optional laufen Serien weiter und das Pixelmonster bleibt versorgt.</p>`
      + `<div class="devrow"><label>Tage</label><input id="dvdays" type="number" min="1" max="60" value="7" class="devsel"></div>`
      + `<label class="devchk"><input type="checkbox" id="dvdone" checked> Quests an jedem Tag erledigt (Serien laufen weiter)</label>`
      + `<label class="devchk"><input type="checkbox" id="dvcare" checked> Pixelmonster versorgt (nichts sinkt)</label>`
      + B('jump', '⏭ Tage überspringen', 'pri') + B('jump7', '⏭ +7 Tage, nichts gemacht') + B('week', '📅 Wochenrückblick zeigen')),
    quest: sec('QUESTS', B('qperfect', 'Perfekter Tag: heute alles erledigen') + B('qundo', 'Heute alles zurücknehmen') + B('qck', 'Checkliste an 2 Quests hängen') + B('qproj', 'Demo-Projekt „Umzug“ anlegen') + B('qfav', 'Alle Quests als Favorit')),
    arena: sec('ARENA', B('fdmg', 'Gegner: 50 Schaden') + B('fwin', 'Alle Gegner besiegen') + B('fnew', '+1 Zufallsgegner') + B('fadd', 'Sucht-Monster: +7 Tage') + B('freset', 'Gegner wiederbeleben (volle HP)') + B('sos', 'SOS-Werkzeuge öffnen')),
    trip: sec('AUSFLUG & HAUSTIERE', `<p class="hint">${S.trip ? 'Gerade unterwegs.' : comp ? `Haustier: <b>${esc(COMPANIONS[comp.id].n)}</b> (noch ${compHours()})` : 'Kein Ausflug, kein Haustier.'}</p>`
      + sel('dvtrip', TRIPS.map(t => [t.id, t.name + ' → ' + (COMPANIONS[t.id] ? COMPANIONS[t.id].k : '')]))
      + B('trip1', '✈️ Kurztrip 1 Min.') + B('tripend', 'Ausflug sofort beenden') + B('comp', '🐾 Haustier sofort holen') + B('compend', 'Haustier geht in 20 Sek.') + B('compoff', 'Haustier entfernen') + B('compheart', 'Haustier: Herz zeigen')),
    story: sec('STORY & ERFOLGE', B('story', '📖 Story öffnen') + B('steps', 'Alle Episoden auslösen') + B('streset', 'Story zurücksetzen', 'bad') + B('achall', 'Alle Erfolge freischalten') + B('achreset', 'Erfolge zurücksetzen', 'bad') + B('achopen', '🏆 Trophäenhalle öffnen')),
    look: sec('SAMMELN & AUSSEHEN', B('costume', '🎭 Zufälliges Kostüm anziehen') + B('costoff', 'Kostüm ausziehen') + B('stkall', 'Alle Sticker freischalten') + B('stkclr', 'Alle Sticker abziehen') + B('sky', '🌌 Hintergrund durchschalten') + B('tintclr', 'Alle Färbungen zurücksetzen')),
    widget: sec('WIDGET & FREIGABEN', B('wsync', 'Widget aktualisieren') + B('wdiag', '🩺 Widget prüfen') + B('perm', 'Freigaben-Fenster zeigen') + B('permsync', 'Freigaben still abgleichen') + B('permreset', 'Freigaben-Status vergessen')),
  };
}
function devJump(days, done, care) {
  days = clamp(Math.round(days) || 1, 1, 60); const k0 = dkey(); const p = S.pet;
  if (done) { for (let d = 0; d < days; d++) { const k = kAdd(k0, d); S.habits.forEach(h => { if (h.archived || h.type === 'once' || !isSched(h, k)) return; h.log = h.log || {}; if (d === 0) { if (!doneOn(h, k)) { try { if (h.checklist && h.checklist.length) h.ckLog = {[k]: h.checklist.map((c, i) => i)}; if (h.target) { h.log[k] = h.target; grantHabit(h); } else toggleHabit(h.id); } catch (e) { logErr('72:705', e); } } } else h.log[k] = h.target || 1; }); } }
  if (care && p && !p.dead && p.stage > 0) { Object.assign(p.st, {hunger: 100, fun: 100, hygiene: 100, energy: 100, health: 100}); p.poops = []; p.sick = false; p.frozenUntil = now() + days * 864e5 + 6e4; }
  const target = now() + days * 864e5;
  try { sessionStorage.setItem('pixelyou_ttlog', JSON.stringify({kind: 'tt' + days, before: devSnap()})); localStorage.setItem('pixelyou_devoff', String(DEV_OFF + days * 864e5)); } catch (e) { return toast('Zeitreise geht hier nicht.'); }
  S.lastActive = now(); saveNow(); closeModal(); toast(`⏭ ${days} ${days === 1 ? 'Tag' : 'Tage'} vor … die App startet neu.`); setTimeout(() => location.reload(), 500);
}
function devExtra(a, b) {
  const p = S.pet; const live = p && !p.dead && p.stage > 0; let msg = null; const k = dkey();
  const sure = t => { if (b.dataset.sure) return true; b.dataset.sure = 1; b.textContent = t; return false; };
  switch (a) {
    case 'jump': devJump(+$('#dvdays').value, $('#dvdone').checked, $('#dvcare').checked); return true;
    case 'jump7': devJump(7, false, false); return true;
    case 'week': closeModal(); weekReview(true); return true;
    case 'qperfect': { const L = S.habits.filter(h => !h.archived && h.type !== 'once' && isSched(h, k) && !doneOn(h, k)); L.forEach(h => { if (h.checklist && h.checklist.length) h.ckLog = {[k]: h.checklist.map((c, i) => i)}; if (h.target) { h.log = h.log || {}; h.log[k] = h.target; grantHabit(h); } else { const tab = S.ui.tab; S.ui.tab = 'pet'; toggleHabit(h.id); S.ui.tab = tab; } }); afterChange(); msg = `${L.length} Quests erledigt.`; break; }
    case 'qundo': { let n = 0; S.habits.forEach(h => { if (h.type === 'once' ? h.doneDate === k : doneOn(h, k)) { n++; if (h.type === 'once') { h.doneDate = null; ungrantHabit(h); } else { while (h.rew && h.rew[k]) ungrantHabit(h); delete h.log[k]; } } if (h.ckLog) delete h.ckLog[k]; }); afterChange(); msg = `${n} Quests zurückgenommen.`; break; }
    case 'qck': { const L = S.habits.filter(h => !h.archived && h.type !== 'once' && !(h.checklist && h.checklist.length)).slice(0, 2); L.forEach(h => h.checklist = [{t: 'Vorbereiten', done: false}, {t: 'Durchziehen', done: false}, {t: 'Abhaken', done: false}]); msg = L.length ? `Checkliste an: ${L.map(h => h.name).join(', ')}` : 'Alle haben schon eine Checkliste.'; break; }
    case 'qproj': { const pr = 'Umzug'; S.projects = S.projects || {}; if (typeof projMeta === 'function') projMeta(pr); [['Kartons besorgen', 'home'], ['Strom ummelden', 'money'], ['Freunde fragen', 'social']].forEach(([n, c]) => S.habits.push({id: uid(), name: n, cat: CAT[c] ? c : 'home', type: 'once', rank: 'C', mini: '', target: 0, unit: '', step: 1, days: [], due: kAdd(k, 7), checklist: [{t: 'Schritt 1', done: false}, {t: 'Schritt 2', done: false}], created: now(), log: {}, project: pr})); msg = 'Projekt „Umzug“ mit 3 Quests angelegt.'; break; }
    case 'qfav': { let n = 0; S.habits.filter(h => !h.archived).forEach(h => { try { if (!favOf(h)) { const f = favFromHabit(h); S.favs = S.favs || []; S.favs.push(f); h.favId = f.fid; n++; } } catch (e) { logErr('72:722', e); } }); msg = `${n} Favoriten angelegt.`; break; }
    case 'fdmg': { const f = S.foes.find(x => !x.addict && !x.defeated); if (!f) return toast('Kein aktiver Gegner.'), true; damageFoe(f, 50, 'dev'); msg = `${f.name}: ${Math.max(0, f.hp)}/${f.maxHp} HP`; break; }
    case 'fwin': { let n = 0; S.foes.filter(x => !x.addict && !x.defeated).forEach(f => { damageFoe(f, f.hp, 'dev'); n++; }); msg = `${n} Gegner besiegt.`; break; }
    case 'fnew': { const L = FOES.filter(f => !f.addict && !S.foes.some(x => x.fid === f.id)); const F = L.length ? pick(L) : pick(FOES.filter(f => !f.addict)); S.foes.push({id: uid(), fid: F.id, name: F.name, look: F.look, addict: false, cat: F.cat || 'fit', maxHp: 120, hp: 120, lvl: 1, defeated: false, created: now(), d: F.d || ''}); msg = `${F.name} betritt den Ring.`; break; }
    case 'fadd': { const L = S.foes.filter(f => f.addict); if (!L.length) return toast('Kein Sucht-Monster angelegt.'), true; L.forEach(f => f.runStart = kAdd(f.runStart, -7)); try { creditAddicts(); } catch (e) { logErr('72:726', e); } msg = '+7 Tage frei.'; break; }
    case 'freset': S.foes.forEach(f => { if (!f.addict) { f.defeated = false; f.hp = f.maxHp; } }); msg = 'Alle Gegner wieder fit.'; break;
    case 'sos': closeModal(); sosStart(); return true;
    case 'trip1': { if (!live) return toast('Dafür braucht es ein geschlüpftes Pixelmonster.'), true; const dest = $('#dvtrip').value; S.trip = {dest, start: now(), dur: 1}; p.frozenUntil = now() + 6e4; S.tripLog = (S.tripLog || []).concat(k); devLiveEnsure(); msg = 'Kurztrip gestartet – in 1 Minute zurück.'; break; }
    case 'tripend': if (!S.trip) return toast('Gerade kein Ausflug.'), true; S.trip.start = now() - S.trip.dur * 6e4 - 1000; save(); closeModal(); checkTrip(); return true;
    case 'comp': { const id = $('#dvtrip').value; const C = compGrant(id); devLiveEnsure(); msg = C ? `${C.k} ${C.n} ist da.` : 'Für dieses Ziel gibt es kein Haustier.'; break; }
    case 'compend': if (!S.companion) return toast('Kein Haustier da.'), true; S.companion.until = now() + 20000; msg = 'Haustier geht in 20 Sekunden.'; break;
    case 'compoff': S.companion = null; _compSt = null; msg = 'Haustier entfernt.'; break;
    case 'compheart': if (!_compSt) return toast('Kein Haustier zu sehen.'), true; _compSt.heart = 40; devLiveEnsure(); return true;
    case 'story': closeModal(); storyBook(); return true;
    case 'steps': { const T = stState(); let n = 0; (STORY_EPS || []).forEach(([id]) => { if (!T.epDone[id] && p) { T.epDone[id] = k; T.eps.push({id, t: now() + n, d: k, line: p.line, name: p.name, look: JSON.parse(JSON.stringify(p.look || {})), equip: Object.assign({}, p.equip || {}), shiny: !!p.shiny, stage: p.stage, bg: S.settings.bg, ctx: storyCtx(p)}); n++; } }); msg = `${n} Episoden ausgelöst.`; break; }
    case 'streset': if (!sure('Story wirklich löschen? Nochmal tippen')) return true; S.story = null; try { storyInitOnce(); } catch (e) { logErr('72:737', e); } msg = 'Story neu angelegt.'; break;
    case 'achall': ACHIEVEMENTS.forEach(([id]) => { if (!S.ach[id]) S.ach[id] = k; }); msg = 'Alle Erfolge freigeschaltet (ohne Münzen).'; break;
    case 'achreset': if (!sure('Erfolge wirklich zurücksetzen? Nochmal tippen')) return true; S.ach = {}; msg = 'Erfolge zurückgesetzt – sie werden beim nächsten Check neu vergeben.'; break;
    case 'achopen': closeModal(); achHall(); return true;
    case 'costume': { if (!live) return toast('Dafür braucht es ein geschlüpftes Pixelmonster.'), true; const L = ITEMS.filter(i => i.type === 'costume'); const it = pick(L); S.owned[it.id] = true; p.equip.costume = it.id; equipExclusive(p.equip, 'costume', it.id); devLiveEnsure(); msg = `${it.name} angezogen.`; break; }
    case 'costoff': if (p && p.equip) p.equip.costume = null; msg = 'Kostüm aus.'; break;
    case 'stkall': { const T = stkState(); STICKERS.filter(s => !s.alt).forEach(s => T.own[s.id] = true); msg = `${STICKERS.filter(s => !s.alt).length} Sticker im Album.`; break; }
    case 'stkclr': { const T = stkState(); T.egg = []; T.console = []; msg = 'Ei und Konsole sind wieder blank.'; break; }
    case 'sky': { const L = PSKY_LIST.map(x => x[0]), N = Object.fromEntries(PSKY_LIST); const i = (L.indexOf(S.settings.petSky || 'none') + 1) % L.length; S.settings.petSky = L[i]; msg = 'Hintergrund: ' + N[L[i]] + ' (schließ das Menü zum Ansehen)'; break; }
    case 'tintclr': S.tint = {}; _itemIconCache.clear(); msg = 'Alle Färbungen zurückgesetzt.'; break;
    case 'wsync': _wLast = ''; widgetSync(true); widgetPending(); msg = pwPlugin() ? 'Widget aktualisiert.' : 'Widget gibt es nur in der Handy-App.'; break;
    case 'wdiag': { const body = openModal('Widget prüfen', '<div id="dvwdiag"></div>'); widgetDiag($('#dvwdiag', body)); return true; }
    case 'perm': closeModal(); permModal(false); return true;
    case 'permsync': permSilentSync(); msg = isNativeApp() ? 'Abgleich läuft …' : 'Nur in der Handy-App.'; break;
    case 'permreset': S.perm = {}; S.permAsked = false; S.permAskedV = 0; msg = 'Freigaben-Status vergessen – beim nächsten Start wird neu gefragt.'; break;
    default: return false;
  }
  save(); try { renderTop(); renderView(); } catch (e) { logErr('72:754', e); } if (msg) toast(msg); if ($('#modalRoot .devsec')) devModal(); return true;
}
