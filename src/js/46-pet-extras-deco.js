/* ================= DEKO ================= */
function drawDecoItem(ctx, id, f, night) {
  const b = new PixBuf();
  if (typeof DECO_DRAW !== 'undefined' && DECO_DRAW[id]) { DECO_DRAW[id](b, f, night); return b; }
  switch (id) {
    case 'd_poster': b.rect(4, 12, 12, 15, '#ff8fc7'); b.rect(5, 13, 10, 13, '#3a1a6a'); b.ell(10, 19, 3, 3, '#ffcf3f'); b.set(9, 18, OUT); b.set(11, 18, OUT); b.rect(6, 24, 8, 1, '#5ce1e6'); break;
    case 'd_uhr': { b.ell(11, 18, 5, 5, '#ffffff'); b.ell(11, 18, 5.4, 5.4, '#c98a4a'); b.ell(11, 18, 4.3, 4.3, '#ffffff'); const a = f / 8; b.line(11, 18, 11 + Math.round(Math.cos(a) * 3), 18 + Math.round(Math.sin(a) * 3), OUT); b.line(11, 18, 11, 15, OUT); break; }
    case 'd_bild': b.rect(3, 12, 16, 12, '#ffcf3f'); b.rect(4, 13, 14, 10, '#7ad3ff'); b.rect(4, 19, 14, 4, '#3fb950'); b.ell(14, 15, 1.5, 1.5, '#fff3b0'); b.tri(8, 19, 6, 4, '#8a8aa0', 'up'); break;
    case 'd_wimpel': for (let i = 0; i < 6; i++) { b.set(2 + i * 4, 11 + (i % 2), '#8a5a2a'); b.tri(3 + i * 4, 12 + (i % 2), 3, 4, ['#ff3d3d', '#ffcf3f', '#3fa9ff', '#3fb950', '#ff5ca8', '#9b6bff'][i], 'down'); } break;
    case 'd_regal': b.rect(2, 22, 18, 2, '#8a5a2a'); b.rect(4, 17, 4, 5, '#c96a3a'); b.ell(6, 15, 3, 2, '#3fb950'); b.rect(12, 18, 3, 4, '#ffcf3f'); b.rect(11, 17, 5, 1, '#ffcf3f'); b.rect(16, 18, 2, 4, '#3fa9ff'); break;
    case 'd_pflanze': b.rect(4, 49, 7, 7, '#c96a3a'); b.rect(3, 48, 9, 2, '#a8542a'); b.ell(7, 43, 4, 4, '#3fb950'); b.ell(4, 40, 2, 3, '#2e8a2a'); b.ell(10, 41, 2, 3, '#2e8a2a'); break;
    case 'd_kaktus': b.rect(5, 50, 6, 6, '#c96a3a'); b.rect(7, 39, 3, 11, '#3fb950'); b.rect(4, 43, 3, 2, '#3fb950'); b.rect(4, 41, 1, 3, '#3fb950'); b.rect(10, 44, 3, 2, '#3fb950'); b.rect(12, 42, 1, 3, '#3fb950'); if (f % 20 < 10) b.set(8, 38, '#ff5ca8'); break;
    case 'd_lampe': b.rect(7, 30, 1, 25, '#3a3a4a'); b.rect(5, 55, 5, 1, '#3a3a4a'); b.tri(7, 27, 9, 5, '#ffcf3f', 'down'); if (night) for (let i = 0; i < 10; i++) b.set(3 + (i % 5) * 2, 33 + Math.floor(i / 5) * 2, '#fff3b0'); break;
    case 'd_sitzsack': b.ellS(8, 51, 7, 5, '#ff5ca8', '#c92f78', '#ff9ccc'); break;
    case 'd_aquarium': b.rect(1, 42, 15, 12, '#7ad3ff'); b.rect(1, 54, 15, 2, '#3a3a4a'); b.rect(1, 52, 15, 2, '#e8c78a'); b.rect(3, 47, 1, 5, '#3fb950'); { const fx = 4 + Math.round((Math.sin(f / 6) + 1) * 4); b.rect(fx, 46, 3, 2, '#ff8a00'); b.set(fx - 1, 46, '#ff8a00'); } if (f % 8 < 4) b.set(12, 44 - (f % 4), '#ffffff'); break;
    case 'd_katzenbaum': b.rect(6, 30, 3, 26, '#e8c78a'); b.rect(2, 44, 11, 2, '#c98a4a'); b.rect(3, 30, 9, 2, '#c98a4a'); b.rect(2, 54, 12, 2, '#c98a4a'); { const cx = 7, cy = 27, t = f % 30 < 3; b.ell(cx, cy, 2.5, 2, '#ff9a3d'); b.tri(cx - 2, cy - 1, 1, 2, '#ff9a3d', 'up'); b.tri(cx + 2, cy - 1, 1, 2, '#ff9a3d', 'up'); b.set(cx - 1, cy, t ? '#ff9a3d' : OUT); b.set(cx + 1, cy, t ? '#ff9a3d' : OUT); } break;
    case 'd_arcade': b.rect(2, 36, 12, 20, '#3a1a6a'); b.rect(3, 38, 10, 7, ['#2efff0', '#ff2ea8', '#ffe14f'][Math.floor(f / 4) % 3]); b.rect(4, 48, 2, 2, '#ff3d3d'); b.rect(9, 48, 2, 2, '#3fa9ff'); b.rect(2, 35, 12, 1, '#ff5ca8'); break;
    case 'd_lichterkette': for (let x = 0; x < W; x += 2) { const y = 10 + Math.round(Math.sin(x / W * Math.PI) * 3); b.set(x, y, '#3a3a4a'); if (x % 6 === 0) b.set(x, y + 1, (x / 6 + Math.floor(f / 3)) % 3 === 0 ? '#ffffff' : ['#ff3d3d', '#ffe14f', '#3fa9ff', '#3fb950'][(x / 6) % 4]); } break;
    case 'd_mobile': b.rect(58, 9, 14, 1, '#8a5a2a'); [[58, 4], [64, 7], [71, 5]].forEach(([x, l], i) => { const sw = Math.round(Math.sin(f / 5 + i)); b.rect(x, 10, 1, l, '#c9c9d9'); b.set(x + sw, 10 + l, '#ffe14f'); b.set(x - 1 + sw, 10 + l, '#ffe14f'); b.set(x + 1 + sw, 10 + l, '#ffe14f'); b.set(x + sw, 9 + l, '#fff6c8'); b.set(x + sw, 11 + l, '#fff6c8'); }); break;
    case 'd_haenge': b.rect(70, 9, 1, 3, '#8a5a2a'); b.rect(67, 12, 7, 4, '#c96a3a'); for (let i = 0; i < 4; i++) for (let j = 0; j < 5 + i * 2; j++) b.set(66 + i * 3 + (j % 2), 16 + j, j % 3 ? '#3fb950' : '#2e8a2a'); break;
    case 'd_kalender': b.rect(4, 12, 11, 13, '#ffffff'); b.rect(4, 12, 11, 3, '#ff3d3d'); b.set(6, 11, OUT); b.set(12, 11, OUT); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) b.set(5 + j * 3, 17 + i * 3, '#8a80a0'); b.rect(13, 22, 2, 2, '#ff3d3d'); b.outline(OUT); break;
    case 'd_kissen': b.ellS(8, 53, 6, 2.5, '#9b6bff', '#6b3fd0', '#c9a8ff'); b.set(2, 52, '#ffcf3f'); b.set(14, 52, '#ffcf3f'); b.set(8, 52, '#6b3fd0'); break;
    case 'd_buecher': b.rect(2, 52, 12, 4, '#3fa9ff'); b.rect(2, 52, 1, 4, '#1f6fbf'); b.rect(3, 48, 11, 4, '#ff5ca8'); b.rect(3, 48, 1, 4, '#c92f78'); b.rect(2, 44, 10, 4, '#3fb950'); b.rect(2, 44, 1, 4, '#2e8a2a'); b.rect(5, 45, 5, 1, '#fff3b0'); b.rect(5, 49, 6, 1, '#fff3b0'); b.rect(4, 53, 7, 1, '#fff3b0'); break;
    case 'd_deckenlampe': b.rect(40, 9, 1, 4, '#3a3a4a'); b.rect(38, 12, 5, 1, '#ffcf3f'); b.rect(37, 13, 7, 3, '#ffcf3f'); b.rect(37, 15, 7, 1, '#d9a300'); b.set(40, 16, '#fff3b0'); if (night) [[36, 18], [40, 19], [44, 18], [38, 21], [42, 21]].forEach(([x, y]) => b.set(x, y, '#fff3b0')); break;
    case 'd_neon': { const c = f % 10 < 6 ? '#ff3fa4' : '#ff8fd0'; b.rect(3, 12, 14, 13, '#2a1a4a'); b.ell(7, 16, 2.4, 2.4, c); b.ell(12, 16, 2.4, 2.4, c); for (let r = 0; r < 5; r++) b.rect(5 + r, 18 + r, 10 - 2 * r, 1, c); if (f % 10 < 6) { b.set(2, 18, c); b.set(17, 18, c); } break; }
    case 'd_gitarre': b.rect(7, 10, 4, 2, '#3a2a1a'); b.rect(8, 12, 2, 7, '#5a3a1a'); b.ellS(9, 19, 3, 2.5, '#c96a3a', '#8a4a2a', '#e8a24a'); b.ellS(9, 24, 4, 3.5, '#c96a3a', '#8a4a2a', '#e8a24a'); b.ell(9, 22, 1, 1, OUT); b.rect(8, 26, 3, 1, '#3a2a1a'); break;
    case 'd_pinnwand': b.rect(3, 12, 15, 11, '#c98a4a'); b.rect(4, 13, 13, 9, '#e8c78a'); b.rect(5, 14, 4, 3, '#fff3b0'); b.rect(11, 15, 4, 4, '#ff8fc7'); b.rect(6, 18, 4, 3, '#7ad3ff'); b.set(7, 14, '#ff3d3d'); b.set(13, 15, '#3fa9ff'); b.set(8, 18, '#3fb950'); break;
    case 'd_tv': { b.line(5, 46, 3, 41, '#3a3a4a'); b.line(9, 46, 11, 41, '#3a3a4a'); b.rect(1, 46, 15, 10, '#8a5a2a'); b.rect(2, 47, 10, 7, ['#5c7cfa', '#748ffc', '#4c6ef5'][Math.floor(f / 3) % 3]); for (let i = 0; i < 5; i++) b.set(3 + ((i * 7 + f) % 8), 48 + ((i * 5 + f * 3) % 5), '#ffffff'); b.set(13, 48, '#ffcf3f'); b.set(13, 51, '#ffcf3f'); b.outline(OUT); break; }
    case 'd_bonsai': b.rect(2, 51, 12, 1, '#2a4a7a'); b.rect(3, 52, 10, 4, '#3a5a8a'); b.rect(7, 46, 2, 5, '#6a4a2a'); b.set(6, 47, '#6a4a2a'); b.set(9, 45, '#6a4a2a'); b.ellS(5, 44, 3, 2, '#3fb950', '#2e8a2a', '#7ad36a'); b.ellS(11, 43, 3.5, 2.2, '#3fb950', '#2e8a2a', '#7ad36a'); b.ellS(8, 41, 3, 2, '#3fb950', '#2e8a2a', '#7ad36a'); break;
    case 'd_globus': { b.rect(5, 55, 7, 1, '#8a5a2a'); b.rect(8, 50, 1, 5, '#8a5a2a'); b.ellS(8, 45, 5, 5, '#3fa9ff', '#1f6fbf', '#7ad3ff'); const o = Math.floor(f / 3) % 12; [[0, -2], [1, -2], [1, -1], [4, 1], [5, 1], [5, 2], [8, 0]].forEach(([dx, dy]) => { const xx = ((dx + o) % 12) - 5; if (Math.abs(xx) <= 4 - Math.abs(dy) / 2) b.set(8 + xx, 45 + dy, '#3fb950'); }); b.set(13, 44, '#c9a84a'); b.set(3, 44, '#c9a84a'); break; }
    case 'd_ventilator': b.rect(40, 9, 1, 3, '#3a3a4a'); b.rect(39, 12, 3, 2, '#8a8aa0'); if (f % 2) { b.rect(32, 12, 7, 1, '#c9c9d9'); b.rect(42, 13, 7, 1, '#c9c9d9'); } else { b.rect(34, 14, 5, 1, '#c9c9d9'); b.rect(42, 11, 5, 1, '#c9c9d9'); b.rect(33, 13, 2, 1, '#c9c9d9'); b.rect(47, 12, 2, 1, '#c9c9d9'); } break;
    case 'd_wolke': b.rect(62, 9, 1, 3, '#c9c9d9'); b.ellS(62, 14, 5, 3, '#ffffff', '#d9d9ee', '#ffffff'); b.ell(57, 15, 3, 2, '#ffffff'); b.ell(67, 15, 3, 2, '#ffffff'); b.outline('#b9b9d0'); if (night) [[58, 19], [62, 20], [66, 19]].forEach(([x, y]) => b.set(x, y, '#fff3b0')); else if (f % 20 < 10) [[59, 19 + (f % 4)], [64, 20 + ((f + 2) % 4)]].forEach(([x, y]) => b.set(x, y, '#7ad3ff')); break;
    case 'd_disco': b.rect(40, 9, 1, 3, '#9a9aaa'); b.ell(40, 15, 3.5, 3.5, '#c9c9d9'); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + f / 4; b.set(40 + Math.round(Math.cos(a) * 3), 15 + Math.round(Math.sin(a) * 3), '#ffffff'); } if (f % 4 < 2) for (let i = 0; i < 8; i++) b.set((i * 23 + f * 3) % W, 20 + (i * 11) % 30, ['#ff2ea8', '#2efff0', '#ffe14f'][i % 3]); break;
  }
  return b;
}
/* v3.66: Deko frei platzieren (Drag & Drop) – pro Slot wird nur der Versatz (dx, dy) gegenüber der Standardposition gespeichert */
const DECO_SLOTS = ['wand', 'decke', 'boden'];
const _decoBoundsCache = {};
function decoBounds(id) { // Umriss der Deko über mehrere Animations-Frames (damit die Grenzen nicht zappeln)
  if (_decoBoundsCache[id]) return _decoBoundsCache[id];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let f = 0; f < 40; f += 4) for (const nt of [false, true]) { let b; try { b = drawDecoItem(null, id, f, nt); } catch (e) { continue; }
    for (const k of b.m.keys()) { const i = k.indexOf(','), x = +k.slice(0, i), y = +k.slice(i + 1); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  if (x0 > x1) { x0 = y0 = x1 = y1 = 0; }
  return (_decoBoundsCache[id] = {x0, y0, x1, y1});
}
function decoClamp(id, dx, dy) { // Deko bleibt komplett im Bild (Standardposition ist immer erlaubt)
  const bd = decoBounds(id);
  return {dx: clamp(Math.round(dx), Math.min(0, -bd.x0), Math.max(0, W - 1 - bd.x1)), dy: clamp(Math.round(dy), Math.min(0, -bd.y0), Math.max(0, H - 1 - bd.y1))};
}
/* v3.78: Beliebig viele Deko-Items gleichzeitig. S.deco = {itemId: itemId}, S.decoPos = {itemId: {dx, dy}}.
   Items ohne eigene Position werden je Ebene (Wand/Decke/Boden) automatisch nebeneinander verteilt. */
const decoSlotOf = id => (ITEM[id] || {}).slot;
function decoIds(deco) { // alle aufgestellten Items, hinten (Wand) → vorne (Boden)
  const ids = []; Object.keys(deco || {}).forEach(k => { const id = deco[k]; if (id && ITEM[id] && !ids.includes(id)) ids.push(id); });
  return DECO_SLOTS.reduce((a, sl) => a.concat(ids.filter(id => decoSlotOf(id) === sl)), []);
}
const decoHas = (deco, id) => decoIds(deco).includes(id);
function decoPosOf(deco, pos, id) { if (!pos) return null; if (pos[id]) return pos[id]; const sl = decoSlotOf(id); return deco && deco[sl] === id && pos[sl] ? pos[sl] : null; } // alte Spielstände: Position je Platz
function decoOffs(deco, pos) { // Versatz jedes aufgestellten Items (eigene Position oder automatische Verteilung)
  const out = {};
  DECO_SLOTS.forEach(sl => { const ids = decoIds(deco).filter(id => decoSlotOf(id) === sl), auto = [];
    ids.forEach(id => { const o = decoPosOf(deco, pos, id); if (o) { const c = decoClamp(id, o.dx || 0, o.dy || 0); out[id] = {dx: c.dx, dy: c.dy, auto: false}; } else auto.push(id); });
    auto.forEach((id, i) => { if (auto.length < 2) { out[id] = {dx: 0, dy: 0, auto: true}; return; } const bd = decoBounds(id), cx = (i + 0.5) * W / auto.length, c = decoClamp(id, cx - (bd.x0 + bd.x1) / 2, 0); out[id] = {dx: c.dx, dy: 0, auto: true}; }); });
  return out;
}
const decoOff = (id, deco, pos) => decoOffs(deco, pos)[id] || {dx: 0, dy: 0};
function decoFreeze(deco, pos, id) { // vor dem Verschieben: alle anderen Items der Ebene behalten ihren aktuellen Platz
  const o = decoOffs(deco, pos); decoIds(deco).filter(x => x !== id && decoSlotOf(x) === decoSlotOf(id) && !decoPosOf(deco, pos, x)).forEach(x => { pos[x] = {dx: o[x].dx, dy: o[x].dy}; });
}
/* v3.161: Freier Platz für eine neue Deko in ihrer Ebene – möglichst wenig Überlappung mit den anderen, bei Gleichstand nah an der Standardposition. */
function decoFreePos(deco, pos, id) {
  const sl = decoSlotOf(id), offs = decoOffs(deco, pos), bd = decoBounds(id), others = decoIds(deco).filter(x => x !== id && decoSlotOf(x) === sl);
  if (!others.length) return null;
  const R = others.map(x => { const b = decoBounds(x), o = offs[x]; return [b.x0 + o.dx, b.x1 + o.dx, b.y0 + o.dy, b.y1 + o.dy]; });
  let best = null;
  for (let dx = -bd.x0; dx <= W - 1 - bd.x1; dx++) {
    const x0 = bd.x0 + dx, x1 = bd.x1 + dx; let ov = 0;
    R.forEach(([a0, a1, b0, b1]) => { const w = Math.min(x1, a1) - Math.max(x0, a0) + 1, h = Math.min(bd.y1, b1) - Math.max(bd.y0, b0) + 1; if (w > 0 && h > 0) ov += w * h; });
    const sc = ov * 1000 + Math.abs(dx);
    if (!best || sc < best.sc) best = {sc, dx};
  }
  return best ? decoClamp(id, best.dx, 0) : null;
}
function decoToggle(deco, pos, id) { // an/aus; gibt true zurück, wenn jetzt aufgestellt
  // v3.161: Vorher wurden beim Aufstellen/Wegnehmen alle automatisch platzierten Items der Ebene neu verteilt → andere Deko „sprang“.
  // Jetzt behalten alle anderen ihren aktuellen Platz (decoFreeze), und eine neue Deko bekommt einen freien Platz statt genau auf einer anderen zu landen.
  const on = decoHas(deco, id); decoFreeze(deco, pos, id); Object.keys(deco).forEach(k => { if (deco[k] === id) delete deco[k]; });
  if (on) { delete pos[id]; const sl = decoSlotOf(id); if (pos[sl]) delete pos[sl]; return false; }
  deco[id] = id; delete pos[id]; const fp = decoFreePos(deco, pos, id); if (fp) pos[id] = {dx: fp.dx, dy: fp.dy}; return true;
}
function decoMigrate() { // alte Spielstände (ein Item pro Platz) auf die neue Form umstellen
  const d = S.deco || {}, old = S.decoPos || {}, nd = {}, np = {}; decoIds(d).forEach(id => { nd[id] = id; const o = decoPosOf(d, old, id); if (o) np[id] = {dx: o.dx | 0, dy: o.dy | 0}; });
  if (JSON.stringify(nd) !== JSON.stringify(d) || JSON.stringify(np) !== JSON.stringify(old)) { S.deco = nd; S.decoPos = np; try { save(); } catch (e) { logErr('46:78', e); } }
}
hooks.before('boot', () => decoMigrate());
function decoSig(deco, pos) { const o = decoOffs(deco, pos); return decoIds(deco).map(id => id + '@' + o[id].dx + ',' + o[id].dy + (o[id].auto ? 'a' : '')).join('|'); }
function drawDeco(ctx, f, night, deco, pos) { const d = deco || S.deco || {}, ps = pos || S.decoPos || {}, offs = decoOffs(d, ps); decoIds(d).forEach(id => { const o = offs[id]; drawDecoItem(ctx, id, f, night).draw(ctx, o.dx, o.dy); }); }
function decoThumbRect(id) { // quadratischer Ausschnitt um den Umriss (+2 px Rand), bleibt im Bild
  const bd = decoBounds(id); let w = bd.x1 - bd.x0 + 5, h = bd.y1 - bd.y0 + 5; const sz = Math.min(Math.max(w, h, 16), W); w = h = sz; if (bd.x1 - bd.x0 > 40) { w = Math.min(W, bd.x1 - bd.x0 + 5); h = Math.max(12, Math.min(H, bd.y1 - bd.y0 + 5)); }
  const x = clamp(Math.round((bd.x0 + bd.x1) / 2 - w / 2), 0, W - w), y = clamp(Math.round((bd.y0 + bd.y1) / 2 - h / 2), 0, H - h); return [x, y, w, h];
}
function decoThumb(id) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; ctx.fillStyle = '#fff0f8'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#e0b896'; ctx.fillRect(0, 44, W, 20); drawDecoItem(ctx, id, 3, false).draw(ctx, 0, 0); LCD_MODE = old; const it = ITEM[id]; const crop = document.createElement('canvas'); const r = decoThumbRect(id); /* v3.210: Ausschnitt aus dem echten Umriss statt fester Bereiche (neue Deko sitzt überall) */ crop.width = r[2]; crop.height = r[3]; crop.getContext('2d').drawImage(cv, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return crop; }

/* ================= EASTER EGG: BLUESCREEN-STREICH ================= */
let bsodOn = false;
function bsodHTML() { return `<div class="bsod" id="bsod"><p>Ein Problem wurde festgestellt. Pixel OS wurde heruntergefahren, um Schäden an Ihrem Pixelmonster zu verhindern.</p><p>MONSTER_IRQL_NOT_LESS_OR_EQUAL</p><p>Wenn Sie diesen Fehlerbildschirm zum ersten Mal sehen, starten Sie Ihr Pixelmonster neu. Wenn er erneut angezeigt wird, füttern Sie es und geben Sie ihm eine Umarmung.</p><p>Technische Information:</p><p>*** STOP: 0x000000PX (0xC0FFEE42, 0x0000BEEF, 0xF00D, 0x00000000)</p><p class="blink">Tippen, um neu zu starten_</p></div>`; }
function mountBsod() { const box = $('#lcdslot'); if (!box || !bsodOn || $('#bsod')) return; box.insertAdjacentHTML('beforeend', bsodHTML()); $('#bsod').onclick = e => { e.stopPropagation(); bsodPrank(); }; }
function triggerBsod(force) {
  const p = S.pet; if (!p || p.stage === 0 || p.dead) return toast('Dafür braucht es ein geschlüpftes Pixelmonster.');
  const fromPult = typeof _devPixelMenuLaunching !== 'undefined' && _devPixelMenuLaunching; // aus dem DEV-Testpult: Pult offen lassen
  if (!force) p.bsodDone = true; save(); if (!fromPult) { closeModal(); if (S.ui.tab !== 'pet') { S.ui.tab = 'pet'; renderNav(); renderView(); } }
  bsodOn = true; anim = null; mountBsod(); petIntoView(); sfx('bsod'); if (S.settings.vib && navigator.vibrate) try { navigator.vibrate([200, 80, 200]); } catch (e) { logErr('46:92', e); }
}
function bsodEnd() { bsodOn = false; const b = $('#bsod'); if (b) b.remove(); } // DEV-Stopp: ohne Lach-Reaktion und ohne Easter-Egg-Belohnung
function bsodPrank() {
  const el = $('#bsod'); if (!el) return; el.innerHTML = '<p class="center" style="margin-top:40%">Neustart …</p>'; sfx('sel');
  setTimeout(() => { bsodOn = false; const b = $('#bsod'); if (b) b.remove(); const p = S.pet; let neu = false; try { neu = typeof pfxCanRun === 'function' && pfxCanRun() && pfxStart('react-laughfloor', {source: 'game'}); } catch (e) { logErr('46:96', e); } // neue Pixel-FX-Reaktion, sonst alte Engine-Animation
    if (!neu) { anim = {type: 'laugh', t0: now(), idle: true}; sfx('laugh'); }
    const box = $('#lcdslot'); if (box) { box.insertAdjacentHTML('beforeend', `<div class="lcdbubble" id="lbub">HAHA! Reingelegt!<br><small>${esc(p.name || 'Dein Pixelmonster')} hat sich nur einen Scherz erlaubt.</small></div>`); setTimeout(() => { const x = $('#lbub'); if (x) x.remove(); }, 4200); }
    if (!S.stats.easter) { S.stats.easter = 1; addCoins(25); setTimeout(() => toast('🥚 Easter Egg gefunden! +25 Münzen'), 4300); } track('easter', {name: 'Bluescreen'}); save(); renderTop(); }, 700);
}
function checkBsod() {
  const p = S.pet; if (!p || p.stage === 0 || p.dead || p.bsodDone || bsodOn || S.trip || S.walk) return;
  if (!p.bsodAt) { if (now() - p.born < 30 * 60000) p.bsodAt = now() + Math.random() * Math.max(60000, p.born + 29 * 60000 - now()); else { p.bsodDone = true; return; } }
  if (now() > p.born + 30 * 60000) { p.bsodDone = true; return; } // verpasst – bleibt einmalig
  if (now() >= p.bsodAt && S.ui.tab === 'pet' && !$('#mod') && !p.sleeping && !p.lightOff && !anim && document.visibilityState !== 'hidden') triggerBsod();
}

/* ================= BEDÜRFNIS-ANZEIGEN (Denkblasen, Fliegen, Regenwolke …) ================= */
const NEED_ICON = {feed: ['onigiri', ['#fff', '#1f5f2a']], play: ['fussball', ['#1a1030']], clean: ['sponge', ['#ffcf3f', '#3fb950']], med: ['syringe', ['#c9c9d9', '#c9c9d9', '#ff5ca8']], light: ['moon', ['#ffe14f']], disc: ['gi', ['#f6f4ee', '#2a2238', '#ffd23f', '#cfc8d8']], tired: ['moon', ['#9b6bff']], poop: ['toilet', ['#cfd8ff']]};
function drawNeedFx(ctx, p, nd, ox, oy, g, headTop) {
  const list = nd.slice(); if (p.st.energy < 20 && !p.sleeping && !list.includes('tired')) list.push('tired');
  if (list.length) { const k = list[Math.floor(FRAME / 18) % list.length]; const left = ox > 44; const bx = left ? Math.max(1, ox - g.rx - 17) : Math.min(W - 16, ox + g.rx + 3), by = Math.max(9, headTop - 12);
    const bb = new PixBuf(); bb.ell(7, 6, 7.5, 6, '#ffffff'); bb.outline(OUT); bb.draw(ctx, bx, by);
    const tx = left ? bx + 15 : bx - 1, ty = by + 13; R(ctx, tx, ty, 2, 2, '#ffffff'); P(ctx, tx + (left ? 2 : -1), ty + 2, '#ffffff');
    const ic = NEED_ICON[k]; if (ic) { ctx.save(); drawSpr(ctx, ic[0], bx + 2, by + 1, ic[1]); ctx.restore(); }
    if (FRAME % 8 < 4 && (k === 'feed' || k === 'med' || k === 'disc')) drawSpr(ctx, 'excl', left ? bx - 6 : bx + 15, by - 1, ['#ff3d3d']);
  }
  // Fliegen bei Häufchen oder Schmutz
  const flyAround = [];
  p.poops.forEach(q => flyAround.push([q.x + 3, q.y - 10]));
  if (p.st.hygiene < 35) flyAround.push([ox, headTop - 2]);
  flyAround.slice(0, 3).forEach(([x, y], i) => { const a = FRAME / 3 + i * 2; const fx = x + Math.round(Math.cos(a) * 4), fy = y + Math.round(Math.sin(a * 1.7) * 2); P(ctx, fx, fy, '#1a1030'); if (FRAME % 2) { P(ctx, fx - 1, fy - 1, '#c9e4ff'); P(ctx, fx + 1, fy - 1, '#c9e4ff'); } });
  // Regenwolke bei schlechter Laune
  if (p.st.fun < 20 && !p.sick) { const cx = ox - 5, cy = Math.max(9, headTop - 8); const cb = new PixBuf(); cb.ell(3, 2, 3, 2, '#9a9ab0'); cb.ell(7, 2, 3, 2.5, '#9a9ab0'); cb.outline('#5a5a70'); cb.draw(ctx, cx, cy); for (let i = 0; i < 3; i++) P(ctx, cx + 2 + i * 3, cy + 6 + ((FRAME + i * 2) % 4), '#3fa9ff'); }
  // Schweißtropfen bei Krankheit
  if (p.sick && FRAME % 6 < 4) { P(ctx, ox - g.rx - 1, headTop + 4 + (FRAME % 3), '#7ac8ff'); P(ctx, ox - g.rx - 1, headTop + 3 + (FRAME % 3), '#bfe8ff'); }
  // Bauchgrummeln
  if (p.st.hunger < 25 && FRAME % 30 < 4) { P(ctx, ox + g.brx + 2, oy + 2, '#9a9ab0'); P(ctx, ox + g.brx + 3, oy + 1, '#9a9ab0'); P(ctx, ox + g.brx + 4, oy + 2, '#9a9ab0'); }
}

/* ================= BESUCH & FREUNDEBUCH ================= */
const VISITOR_NAMES = ['Pipo', 'Mochi', 'Kiki', 'Bolt', 'Nori', 'Fizz', 'Lumi', 'Toto', 'Rexi', 'Mimi', 'Zuzu', 'Pixi', 'Bobo', 'Neko', 'Yumi', 'Kobi', 'Tako', 'Puffi', 'Momo', 'Sprotti'];
function maybeVisitor() {
  if (S && (S.focus || S.petPause || (S.pet && S.pet.lightOff))) return;   // v3.318 (vorher Wrapper in 73-patches): kein Besuch im Fokus, in der Pause oder bei Licht aus
  const p = S.pet; if (pixelWorldPaused() || !p || p.dead || p.stage === 0 || S.trip || S.visitor || (S.guests && S.guests.length) || p.sleeping || mode !== 'normal' || document.hidden || S.ui.tab !== 'pet') return;
  const k = dkey(); if (S.visitDay !== k) { S.visitDay = k; S.visitN = 0; } if (typeof visitAllowed === 'function' ? (!visitAllowed() || Math.random() > VISIT_CHANCE) : (S.visitN >= 2 || Math.random() > 0.04)) return;   // v3.365 (Andi): seltener – höchstens einer alle 2–3 Tage
  S.visitN++; S.visitLast = k; if (Math.random() < .2 && typeof lifeSoon === 'function' && lifeOn()) { lifeSoon('visitor_cat', 400); track('visit_cat', {}); return toast('Eine Pixel-Katze huscht durchs Zimmer!', 3000); } /* v3.205 Katzenbesuch (Zoomies) */
  const name = pick(VISITOR_NAMES); const fr = S.friends.find(x => x.name === name);
  S.visitor = fr ? Object.assign({}, fr, {until: now() + 4 * 6e4, t0: now()}) : {name, line: pick(Object.keys(LINES)), stage: rint(2, 7), col: pick(LOOK_COLORS.filter(Boolean)), until: now() + 4 * 6e4, t0: now()};   // v3.365: t0 = hereinlaufen, 4 Min.
  sfx('call'); if (typeof lifeSoon === 'function') lifeSoon('visitor', 600); toast(`<b>BESUCH!</b> ${esc(name)} schaut vorbei – tipp ihn auf dem Display an!`, 4000);
}
function drawVisitor(ctx, ox, headTop) {
  if (typeof visitorDraw === 'function') return visitorDraw(ctx, ox == null ? 40 : ox, headTop == null ? 30 : headTop);   // v3.365: lebendiger Besuch (46-freunde-besuch.js)
  const v = S.visitor; if (!v) return; if (now() > v.until) { S.visitor = null; return; }
  const m = buildMonster(v.line, Math.min(v.stage, 3), {mood: 'happy', frame: FRAME, look: {col: v.col}, step: FRAME % 8 < 4});
  const oy = GROUND - m.geo.bottom - (FRAME % 10 < 5 ? 1 : 0); drawPet(ctx, m, 13, oy, {}, FRAME);
  if (FRAME % 10 < 6) drawMiniHeart(ctx, 10, oy + m.geo.top - 6);
}
function greetVisitor() {
  const v = S.visitor; if (!v) return; S.visitor = null; const p = S.pet;
  let fr = S.friends.find(x => x.name === v.name); const isNew = !fr;
  if (isNew) { fr = {id: uid(), name: v.name, line: v.line, stage: v.stage, col: v.col, met: dkey(), visits: 0}; S.friends.push(fr); }
  fr.visits++; p.st.fun = clamp(p.st.fun + 15, 0, 100); addBond(3);
  let gift; if (Math.random() < 0.5) { const c = rint(10, 30); addCoins(c); gift = c + ' Münzen'; } else { const fd = pick(ITEMS.filter(i => i.type === 'food' && !i.free && !i.ev && !i.cooked && i.price <= 25)); S.inv[fd.id] = (S.inv[fd.id] || 0) + 1; gift = fd.name; }
  track('visit', {name: v.name, item: ''}); anim = {type: 'happy', t0: now()}; sfx('chest'); checkAch(); save();
  openModal('Besuch!', `<div class="center">${icMon(v.line, Math.min(v.stage, 6), false, 90, 'happy', {col: v.col})}<p class="bigtxt">${esc(v.name)}${isNew ? ' ist jetzt euer Freund!' : ' war wieder da!'}</p><p>Geschenk: <b>${esc(gift)}</b> · Laune +15</p><p class="muted">${isNew ? 'Neu im Freundebuch.' : fr.visits + '. Besuch'}</p></div>`);
}

/* ================= AUSFLÜGE ================= */
const TRIPS = [
  {id: 'wiese', name: 'Blumenwiese', bg: 'bg_wiese', min: 1}, {id: 'strand', name: 'Strand', bg: 'bg_strand', min: 1}, {id: 'wald', name: 'Zauberwald', bg: 'bg_wald', min: 2},
  {id: 'berge', name: 'Berge', bg: 'bg_berge', min: 3}, {id: 'stadt', name: 'Neon-Stadt', bg: 'bg_stadt', min: 4}, {id: 'meer', name: 'Unterwasser', bg: 'bg_unterwasser', min: 5},
  {id: 'burg', name: 'Burg', bg: 'bg_burg', min: 6}, {id: 'polar', name: 'Polarlicht', bg: 'bg_polar', min: 7}, {id: 'vulkan', name: 'Vulkan', bg: 'bg_vulkan', min: 8}, {id: 'weltall', name: 'Weltall', bg: 'bg_weltall', min: 9},
];
const tripsMax = () => has('reisekoffer') ? 2 : 1;
const tripsToday = () => (S.tripLog || []).filter(d => d === dkey()).length;
const tripsLeft = () => Math.max(0, tripsMax() - tripsToday());
function tripRecall() {
  const T = TRIPS.find(t => t.id === S.trip.dest); const p = S.pet;
  const body = openModal('Zurückholen?', `<div class="center">${icItem('suitcase', 64)}<p class="bigtxt">${esc(p.name)} vorzeitig aus ${esc(T.name)} zurückholen?</p><p class="muted">Es kommt ohne Souvenirs, Postkarte und Münzen nach Hause. ${tripsLeft() ? 'Du hast heute danach noch einen Ausflug frei.' : 'Der Ausflug für heute ist damit verbraucht.'}</p></div><button class="btn pri" id="trno">Weiter reisen lassen</button><button class="btn mt" id="tryes">↩ Ja, zurückholen</button>`);
  $('#trno', body).onclick = () => tripModal();
  $('#tryes', body).onclick = () => { S.trip = null; p.frozenUntil = 0; p.lastTick = now(); p.st.fun = clamp(p.st.fun - 5, 0, 100); track('trip_back', {name: T.name}); sfx('sel'); closeModal(); save(); renderView(); anim = {type: 'happy', t0: now()}; toast(`🏠 ${esc(p.name)} ist wieder zu Hause.`); };
}
function tripModal() {
  if (S.walk) return walkModal(); // v3.172: Tür ist offen → Zeit / Schließen
  if (S.trip) { const left = S.trip.start + S.trip.dur * 6e4 - now(); const T = TRIPS.find(t => t.id === S.trip.dest); return openModal('Unterwegs', `<div class="center">${icItem(T.bg, 120)}<p class="bigtxt">${esc(S.pet.name)} ist in: ${esc(T.name)}</p><p>Zurück in <b id="tripleft">${fmtLeft(left)}</b></p><p class="muted">Während des Ausflugs braucht dein Pixelmonster keine Pflege.</p></div><button class="btn mt" id="trback">↩ Zurückholen</button>`) && ($('#trback').onclick = tripRecall); }
  const p0 = S.pet && S.pet.stage > 0 && !S.pet.dead; if (!tripsLeft()) return walkBind(openModal('Ausflug', `<div class="center">${icItem('suitcase', 64)}<p class="bigtxt">Heute war schon Ausflugstag!</p><p class="muted">${esc(S.pet ? S.pet.name : 'Dein Pixelmonster')} ruht sich aus und erzählt noch von der Reise. Morgen geht's wieder los.${has('reisekoffer') ? '' : '<br><br>Tipp: Mit dem Upgrade <b>Reisekoffer</b> sind zwei Ausflüge am Tag möglich.'}</p></div>${p0 ? walkDoorCard() : ''}`));
  if (!needAlive() || asleepBlock()) return; const p = S.pet; let dest = null, dur = 30;
  const draw = () => {
    const body = openModal('Ausflug', `${walkDoorCard()}<p>Oder: Wohin soll ${esc(p.name)} reisen? Es bringt Souvenirs, eine Postkarte und für 24 Stunden ein kleines Haustier mit. Neue Ziele schalten sich mit höheren Stufen frei.</p>
      <div class="grid3">${TRIPS.map(t => `<button class="shopit sm ${dest === t.id ? 'eq' : ''}" data-dest="${t.id}" ${p.stage < t.min ? 'disabled style="opacity:.35"' : ''}>${icItem(t.bg, 48)}<span>${esc(t.name)}</span>${p.stage < t.min ? `<span class="pr">AB STUFE ${t.min}</span>` : COMPANIONS[t.id] ? `<span class="tripcomp">${compImg(t.id, 18)}${esc(COMPANIONS[t.id].k)}</span>` : ''}</button>`).join('')}</div>
      <h4 class="sub">Dauer</h4><div class="seg">${[[30, '30 Min'], [60, '1 Std'], [120, '2 Std'], [240, '4 Std']].map(([m, n]) => `<button data-dur="${m}" class="${dur === m ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="hint">Kostet 15 Energie. Längere Reisen = bessere Souvenirs. Ausflüge heute noch frei: <b>${tripsLeft()}</b> von ${tripsMax()}.</p><button class="btn pri" id="tripgo" ${dest ? '' : 'disabled'}>Gute Reise!</button>`);
    walkBind(body); body.querySelectorAll('[data-dest]').forEach(b => b.onclick = () => { dest = b.dataset.dest; sfx('sel'); draw(); });
    body.querySelectorAll('[data-dur]').forEach(b => b.onclick = () => { dur = +b.dataset.dur; sfx('sel'); draw(); });
    $('#tripgo', body).onclick = () => { if (p.st.energy < 15) return toast('Zu müde für einen Ausflug.'); p.st.energy -= 15; if (upgUse('sternkarte')) dur = Math.max(5, Math.round(dur * 0.75)); S.trip = {dest, start: now(), dur}; setTimeout(() => { try { tripBreakOffer(dest, dur); } catch (e) { logErr('46:184', e); } }, 900); S.tripLog = (S.tripLog || []).filter(d => d >= kAdd(dkey(), -7)).concat(dkey()); p.frozenUntil = now() + dur * 6e4; track('trip', {name: TRIPS.find(t => t.id === dest).name, min: dur}); sfx('ok'); closeModal(); save(); renderView(); toast(`${esc(p.name)} ist losgezogen!`); };
  };
  draw();
}
function checkTrip() {
  if (!S.trip) return; const tl = $('#tripleft'); if (tl) tl.textContent = fmtLeft(S.trip.start + S.trip.dur * 6e4 - now());
  if (now() < S.trip.start + S.trip.dur * 6e4) return;
  const t = S.trip, T = TRIPS.find(x => x.id === t.dest), p = S.pet; S.trip = null; if (!p || p.dead) return save();
  p.lastTick = now(); p.frozenUntil = 0; const coins = Math.round((10 + Math.round(t.dur / 3)) * (upgUse('reisekoffer') ? 1.5 : 1)); addCoins(coins); p.st.fun = clamp(p.st.fun + 20, 0, 100); addBond(5); gainXP(Math.round(t.dur / 6)); S.stats.trips = (S.stats.trips || 0) + 1;
  const loot = Math.random() < (t.dur >= 120 ? 0.8 : 0.45) ? randomLoot(t.dur >= 240 && Math.random() < 0.3 ? 'rare' : 'common') : null;
  const card = postcard(T.bg); S.photos.push({d: dkey(), t: now(), img: card, cap: 'Postkarte aus: ' + T.name}); if (S.photos.length > 40) S.photos.shift();
  const CP = typeof compGrant === 'function' ? compGrant(t.dest) : null; track('trip_back', {name: T.name, coins}); sfx('chest'); checkAch(); save();
  const _tb = openModal('Zurück vom Ausflug!', `<div class="center"><img src="${card}" class="photo"><p class="bigtxt">Grüße aus: ${esc(T.name)}</p><p>+${coins} Münzen · Laune +20${loot ? `<br>Souvenir: <b>${esc(loot)}</b>` : ''}</p>${CP ? `<div class="compback">${compImg(t.dest, 40)}<div><b>${esc(CP.n)}</b> ist mitgekommen!<br><small>${esc(CP.k)} ${esc(CP.n)} begleitet ${esc(p.name)} jetzt 24 Stunden.</small></div></div>` : ''}${t.breakOn ? '<div class="brkask" id="brkask"><b>Und du? Hast du dir die Auszeit gegönnt?</b><small>' + esc(t.breakIdea || '') + '</small><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm ok" id="brkyes">Ja, hab ich 😌</button><button class="btn sm" id="brkno">Diesmal nicht</button></div></div>' : ''}<p class="muted">Die Postkarte liegt jetzt im Fotoalbum.</p></div>`); if (t.breakOn) tripBreakBind(_tb, t);
  renderView();
}
function postcard(bg) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; const p = S.pet;
  drawBG(ctx, bg, 5, false); const m = buildMonster(p.line, p.stage, {mood: 'happy', shiny: p.shiny, frame: 5, look: p.look, armsUp: true}); drawPet(ctx, m, 40, GROUND - m.geo.bottom, p.equip, 5); LCD_MODE = old;
  const big = document.createElement('canvas'); big.width = 160; big.height = 128; const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(cv, 0, 0, 160, 128); return big.toDataURL('image/png');
}

/* ================= KOCHEN ================= */
function cookModal() {
  if (!needAlive() || asleepBlock()) return; const sel = [];
  const foods = ITEMS.filter(i => i.type === 'food' && !i.cooked && (i.free || S.inv[i.id] > 0));
  const draw = () => {
    const body = openModal('Kochen', `<p>Wähle zwei Zutaten – daraus kocht ${esc(S.pet.name)} ein neues Gericht, das stärker ist als beide zusammen. Gratis-Zutaten werden nicht verbraucht.</p>
      <div class="cookpot">${sel[0] ? icItem(sel[0], 44) : '<span class="slot">?</span>'}<span class="px">+</span>${sel[1] ? icItem(sel[1], 44) : '<span class="slot">?</span>'}<span class="px">=</span>${sel.length === 2 ? icItem(recipeFor(sel), 44) : '<span class="slot">?</span>'}</div>
      ${sel.length === 2 ? `<p class="center"><b>${esc(ITEM[recipeFor(sel)].name)}</b></p>` : ''}
      <div class="grid4">${foods.map(i => `<button class="shopit sm ${sel.includes(i.id) ? 'eq' : ''}" data-ing="${i.id}">${icItem(i.id, 36)}<span>${esc(i.name)}</span><span class="pr">${i.free ? '∞' : '×' + S.inv[i.id]}</span></button>`).join('')}</div>
      ${btnRow(`<button class="btn pri" id="cookgo" ${sel.length === 2 ? '' : 'disabled'}>Kochen!</button><button class="btn" id="cookreset">Leeren</button>`)}`);
    body.querySelectorAll('[data-ing]').forEach(b => b.onclick = () => { const id = b.dataset.ing; const it = ITEM[id]; const cnt = it.free ? 99 : S.inv[id]; const used = sel.filter(x => x === id).length; if (sel.length >= 2) sel.shift(); if (used < cnt) sel.push(id); sfx('sel'); draw(); });
    $('#cookreset', body).onclick = () => { sel.length = 0; draw(); };
    $('#cookgo', body).onclick = () => { const res = recipeFor(sel); sel.forEach(id => { if (!ITEM[id].free) S.inv[id]--; }); S.inv[res] = (S.inv[res] || 0) + 1; S.stats.cooked = (S.stats.cooked || 0) + 1; careXP(2); track('cook', {name: ITEM[res].name}); sfx('eat'); setTimeout(() => sfx('chest'), 300); checkAch(); save();
      openModal('Gekocht!', `<div class="center">${icItem('pot', 70)} ${icItem(res, 70)}<p class="bigtxt">${esc(ITEM[res].name)}</p><p class="muted">${esc(ITEM[res].desc)}</p>${btnRow(`<button class="btn ok" id="eatnow">Gleich füttern</button><button class="btn" id="later">Später</button>`)}</div>`); $('#eatnow').onclick = () => feed(res); $('#later').onclick = () => closeModal(); };
  };
  draw();
}
function recipeFor(sel) { const k = sel.map(id => ITEM[id].kind).sort().join('+'); if (k.includes('drink')) return 'k_smoothie'; if (k === 'meal+meal') return 'k_eintopf'; if (k === 'snack+snack') return 'k_dessert'; return 'k_pfanne'; }

/* ================= FOTOS ================= */
function takePhoto() {
  const p = S.pet; if (!p || p.stage === 0) return toast('Erst schlüpfen lassen!');
  render(); const big = document.createElement('canvas'); big.width = 160; big.height = 128; const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(lcd, 0, 0, 160, 128);
  S.photos.push({d: dkey(), t: now(), img: big.toDataURL('image/png'), cap: (p.name || 'Pixelmonster') + ' · ' + STAGE_NAMES[p.stage]}); if (S.photos.length > 40) S.photos.shift();
  track('photo'); sfx('ok'); const fl = $('.lcdbox'); if (fl) { fl.classList.add('flash'); setTimeout(() => fl.classList.remove('flash'), 300); } toast('Klick! Foto im Album gespeichert.'); checkAch(); save(); renderView();
}
function albumModal() {
  if (!photoOk(() => albumModal())) return;
  const body = openModal(`Fotoalbum (${S.photos.length})`, S.photos.length ? `<div class="album">${S.photos.slice().reverse().map((ph, ri) => `<button data-ph="${S.photos.length - 1 - ri}"><img src="${ph.img}"><small>${esc(ph.cap || '')}<br>${deDate(ph.d)}</small></button>`).join('')}</div>` : '<div class="albempty"><i></i><i></i><i></i></div><p class="muted" style="text-align:center">Noch keine Fotos. Auf der Pixelmonster-Seite unter „Erleben“ → Foto. Postkarten von Ausflügen landen auch hier.</p>');
  body.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { const i = +b.dataset.ph, ph = S.photos[i]; const bb = openModal('Foto', `<div class="center"><img src="${ph.img}" class="photo big"><p>${esc(ph.cap || '')}<br><span class="muted">${deDate(ph.d)}</span></p>${btnRow('<button class="btn" id="phback">Zurück</button><button class="btn bad" id="phdel">Löschen</button>')}</div>`); $('#phback', bb).onclick = albumModal; $('#phdel', bb).onclick = e => { const tb = e.currentTarget; if (!tb.dataset.sure) return sureBox(tb, 'Dieses Foto aus dem Album löschen? Es landet 30 Tage im Papierkorb.', 'Ja, löschen'); const gone = S.photos.splice(i, 1)[0]; if (gone) trashPut('photo', gone.cap || ('Foto vom ' + deDate(gone.d)), gone, deDate(gone.d)); save(); albumModal(); }; });
}

/* ================= GEBURTSTAG ================= */
const petAge = p => Math.max(0, daysBetween(new Date(p.born), fromKey(dkey())));
const petYears = p => { const b = new Date(p.born), n = new Date(); let y = n.getFullYear() - b.getFullYear(); if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) y--; return Math.max(0, y); };
const ageTxt = p => { const d = petAge(p); return d + (d === 1 ? ' Tag' : ' Tage'); };
function checkBirthday() { try {
  const p = S.pet; if (!p || p.dead || p.stage === 0 || S.trip) return; const age = petAge(p);
  if (p.bdayY === undefined) { p.bdayY = petYears(p); return; }
  const yrs = petYears(p);
  if (yrs > p.bdayY) { p.bdayY = yrs; const c = Math.min(200, 50 * yrs); addCoins(c); p.st.fun = Math.min(100, p.st.fun + 30); S.stats.bdays = (S.stats.bdays || 0) + 1; track('bday', {name: p.name, stage: yrs}); anim = {type: 'bday', t0: now()}; sfx('evolve'); checkAch(); save(); setTimeout(() => toast(`<b>ALLES GUTE!</b> ${esc(p.name)} wird heute ${yrs} ${yrs === 1 ? 'Jahr' : 'Jahre'} alt – ${petAge(p)} Tage zusammen! +${c} M`, 5000), 800); }
} finally { try { userBdayCheck(); } catch (e) { logErr('46:userbday', e); } /* v3.318: Nutzer-Geburtstag (vorher Wrapper in 73-patches) – läuft auch ohne Pixelmonster */ }
}

/* ================= ERLEBEN-PANEL ================= */
function erlebenPanel(p) {
  const tripTxt = S.walk ? `Port offen · ${fmtLeft(walkRem())}` : S.trip ? `Unterwegs: ${fmtLeft(S.trip.start + S.trip.dur * 6e4 - now())}` : (typeof compActive === 'function' && compActive()) ? `${esc(COMPANIONS[S.companion.id].n)} ist da · ${compHours()}` : tripsLeft() ? 'Reisen & Souvenirs' : 'Morgen wieder ✈';
  const pxL = typeof pxLook === 'function' && pxLook(), I = (n, c, spr, cols) => pxL ? `<span class="pxib" style="--pi:${c}">${pxIcon(n, 26)}</span>` : ic(spr, cols, 30);   // v3.345: PXY-Modus moderne Symbole
  return `<div class="panel erlpanel">${secHead('ERLEBEN', '')}<div class="xpgrid">
    <button class="xpbtn" data-xp="trip" style="--tc:#7ad3ff">${I('suitcase', '#7ad3ff', 'suitcase', ['#c96a3a', '#ffcf3f'])}<b>AUSFLUG</b><small id="triptxt">${tripTxt}</small></button>
    <button class="xpbtn" data-xp="garden" style="--tc:#a8e06a">${pxL ? I('sprout', '#a8e06a') : '<canvas width="32" height="32" class="gardic" style="width:30px;height:30px;image-rendering:pixelated"></canvas>'}<b>GARTEN</b><small>${(() => { const n = gardenReady(); const G = gardenState(); const g = G.beds.filter((b, i) => b && i < G.open).length; return n ? `✨ ${n} erntereif!` : g ? `${g} ${g === 1 ? 'Pflanze wächst' : 'Pflanzen wachsen'}` : 'Jede Quest gießt 💧'; })()}</small></button>
    <button class="xpbtn" data-xp="photo" style="--tc:#ffc66e">${I('camera', '#ffc66e', 'camera', ['#3a3a4a', '#5ce1e6'])}<b>FOTO</b><small>${S.photos.length} im Album</small></button>
    <button class="xpbtn" data-xp="friends" style="--tc:#c9a8ff">${I('people', '#c9a8ff', 'people', ['#ff8fc7', '#5ce1e6'])}<b>FREUNDE</b><small>${S.friends.length} ${S.friends.length === 1 ? 'Freund' : 'Freunde'} im Buch</small></button></div></div>`;
}
function photoChoice() {
  if (S.trip && S.pet && !S.pet.dead) { sfx('no'); return toast(`✈️ ${esc(S.pet.name || 'Dein Pixelmonster')} ist gerade auf Ausflug – das geht wieder, wenn es zurück ist.`); }
  const p = S.pet; if (!p || p.stage === 0) return toast('Erst schlüpfen lassen!');
  const body = openModal('Foto machen', `<button class="tool" style="--tc:#ffc66e;margin-bottom:10px;width:100%" id="phsnap">${ic('camera', ['#3a3a4a', '#5ce1e6'], 34)}<span><b>SCHNAPPSCHUSS</b><small>Bild vom Display – so wie ${esc(p.name || 'dein Pixelmonster')} gerade ist</small></span></button>
    <button class="tool" style="--tc:#ff8fc7;width:100%" id="phcam"><span style="font-size:30px">🤳</span><span><b>SELFIE MIT KAMERA</b><small>Echtes Foto mit deiner Handykamera – ${esc(p.name || 'dein Pixelmonster')} springt mit aufs Bild</small></span></button>`);
  $('#phsnap', body).onclick = () => { closeModal(); S.ui.tab = 'pet'; setTimeout(takePhoto, 80); };
  $('#phcam', body).onclick = () => diaryPhotoModal(null, true);
}
function erlebenAction(k) { if (k === 'trip') return tripModal(); if (k === 'garden') return gardenModal(); if (k === 'cook') return cookModal(); if (k === 'photo') return photoChoice(); if (k === 'friends') return friendsModal(); }

/* ================= NAME & AUSSEHEN BEIM SCHLÜPFEN ================= */
function nameModal() {
  const p = S.pet; if (!p || p.stage === 0) return; const L = LINES[p.line]; let fr = 0;
  const draw = () => {
    const shells = ITEMS.filter(i => i.type === 'shell' && S.owned[i.id]), bgs = ITEMS.filter(i => i.type === 'bg' && S.owned[i.id] && !bgIsHd(i)); /* v3.282: ohne HD-Bilder → je 4 Kacheln, keine Lücke */
    const body = openModal('Es ist geschlüpft!', `<p class="center">Dein Pixelmonster ist da: <b>${esc(L.name)}</b> (${esc(L.elem)})! Gestalte dein Pixel-Ich – alles lässt sich später unter „Outfit“ ändern.</p>
      <div class="lookprev"><canvas id="hatchcv" width="240" height="192"></canvas></div>
      <h4 class="sub">Name</h4><input id="pname" class="lkname" value="${esc(p.name || L.name)}" maxlength="14" enterkeyhint="done">
      ${lookFoldSec('hatch_col', 'Körperfarbe', p.look.col || L.base, `<div class="row wrap">${LOOK_COLORS.map(c => `<button class="swatch ${p.look.col === c ? 'on' : ''}" data-lc="${c || ''}" style="background:${c || L.base}">${c ? '' : '★'}</button>`).join('')}</div>`)}
      ${lookFoldSec('hatch_eye', 'Augenfarbe', p.look.eye || '#1a1030', `<div class="row wrap">${EYE_COLORS.map(c => `<button class="swatch ${(p.look.eye || '#1a1030') === c ? 'on' : ''}" data-le="${c}" style="background:${c}"></button>`).join('')}</div>`)}
      <h4 class="sub">Muster</h4>${lookPatRow(p.look)}
      <h4 class="sub">Zimmer</h4><div class="grid4">${bgGridHtml(bgs, i => `<button class="shopit sm ${S.settings.bg === i.id ? 'eq' : ''}" data-bg="${i.id}">${icItem(i.id, 40)}<span>${esc(i.name)}</span></button>`)}</div>
      <h4 class="sub">Gehäuse</h4><div class="grid4">${shells.map(i => `<button class="shopit sm ${S.settings.shell === i.id ? 'eq' : ''}" data-sh="${i.id}">${icItem(i.id, 40)}<span>${esc(i.name)}</span></button>`).join('')}</div>
      <button class="btn pri bigbtn mt" id="pnok">Los geht's!</button>`);
    const keep = () => { p.name = ($('#pname').value || L.name).trim(); };
    body.querySelectorAll('[data-lc]').forEach(b => b.onclick = () => { keep(); p.look.col = b.dataset.lc || null; sfx('sel'); draw(); });
    body.querySelectorAll('[data-le]').forEach(b => b.onclick = () => { keep(); p.look.eye = b.dataset.le; sfx('sel'); draw(); });
    body.querySelectorAll('[data-lp]').forEach(b => b.onclick = () => { keep(); p.look.pat = b.dataset.lp; sfx('sel'); draw(); });
    $('#lblush', body).onclick = () => { keep(); p.look.blush = p.look.blush === false; draw(); };
    body.querySelectorAll('[data-bg]').forEach(b => b.onclick = () => { keep(); S.settings.bg = b.dataset.bg; sfx('sel'); draw(); });
    body.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { keep(); S.settings.shell = b.dataset.sh; sfx('sel'); draw(); renderView(); });
    body.querySelectorAll('[data-fold]').forEach(b => b._re = () => { keep(); draw(); });
    $('#pnok', body).onclick = () => { keep(); p.bdayY = petYears(p); save(); closeModal(); renderTop(); renderView(); checkAch(); if (!S.settings.notif.asked) setTimeout(askReminders, 500); };
    const paint = () => { const cv = $('#hatchcv'); if (!cv) return; const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const off = document.createElement('canvas'); off.width = W; off.height = H; const c = off.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; drawBG(c, S.settings.bg, fr, false); const m = buildMonster(p.line, 1, {mood: 'happy', frame: fr, look: p.look}); drawPet(c, m, 40, GROUND - m.geo.bottom, {}, fr); LCD_MODE = old; ctx.drawImage(off, 0, 0, 240, 192); };
    paint(); clearInterval(window._hatchIv); window._hatchIv = setInterval(() => { fr++; if (!$('#hatchcv')) return clearInterval(window._hatchIv); paint(); }, 160);
  };
  draw();
}

/* ================= EIGENSCHAFTEN: DETAIL ================= */
function traitModal(cat) {
  const c = CAT[cat], p = S.pet; const x = p ? p.traits[cat] || 0 : 0, lv = traitLv(x), {cur, nx} = traitNext(x);
  const qs = S.habits.filter(h => h.cat === cat); const k = dkey();
  const ev = questEvents().filter(e => e.cat === cat); const last30 = ev.filter(e => e.d > kAdd(k, -30)); const petEv = p ? ev.filter(e => e.t >= p.born) : [];
  const fromQuests = petEv.reduce((a, e) => a + RANKS[e.rank || 'C'].xp, 0);
  const extra = cat === 'learn' ? 'Fokus-Minuten zählen zusätzlich (1 Punkt pro Minute).' : cat === 'mind' ? 'Besiegtes Verlangen (SOS) zählt zusätzlich (+10).' : cat === 'health' ? 'Suchtfrei-Tage zählen zusätzlich (+4 pro Tag).' : '';
  openModal(`${c.trait} (${c.tk})`, `<div class="row">${catIc(c, 40)}<div class="grow"><b class="px" style="font-size:10px">${c.trait} · Lv ${lv}</b><br><span class="muted">${c.name}</span><div class="tb" style="margin-top:4px"><b style="width:${Math.round((x - cur) / (nx - cur) * 100)}%;background:${c.col}"></b></div><small class="muted">${x} Punkte · nächstes Level bei ${nx}</small></div></div>
    <div class="kpis mt"><div><b>${petEv.length}</b><small>Quests (dieses Pixelmonster)</small></div><div><b>${last30.length}</b><small>letzte 30 Tage</small></div><div><b>${ev.length}</b><small>gesamt</small></div><div><b>${fromQuests}</b><small>Punkte aus Quests</small></div></div>
    <p class="hint">So wächst ${c.trait}: Jede ${c.short}-Quest gibt so viele Punkte wie ihr Rang (E 5 · D 10 · C 15 · B 25 · A 40 · S 60). ${extra}</p>
    <h4 class="sub">Deine ${c.short}-Quests</h4>${qs.length ? qs.map(h => `<div class="item">${rankBadge(h.rank || 'C')}<span class="grow">${esc(h.name)}</span><span class="muted">+${RANKS[h.rank || 'C'].xp}</span></div>`).join('') : '<p class="muted">Noch keine – leg eine an, um diese Eigenschaft zu trainieren.</p>'}
    ${S.foes.filter(f => !f.addict && f.cat === cat).map(f => `<p class="hint">Gewohnheits-Boss in der Arena: <b>${esc(f.name)}</b> – ${c.short}-Quests machen Extraschaden (Rang-Schaden + ${c.trait}-Level).</p>`).join('')}`);
}

