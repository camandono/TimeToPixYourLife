/* ===== v3.33: Eigene Foto-Hintergründe „Bei dir“ – max. 3, von Anfang an frei ===== */
const PBG_MAX = 3; const _pbgCache = {};
const PBG_STYLES = [['farbe', 'Pixel-Farbe'], ['gb', 'Game-Boy-Grün'], ['sepia', 'Sepia'], ['abend', 'Abendlicht']];
function pbgList() { S.photoBgs = (S.photoBgs || []).filter(x => x && x.img).slice(0, PBG_MAX); return S.photoBgs; }
function pbgRegister() {
  pbgList().forEach((b, i) => { b.name = b.name || `Bei dir ${i + 1}`;
    ITEM[b.id] = ITEM[b.id] || {id: b.id, name: b.name, type: 'bg', price: 0, desc: 'Dein eigenes Foto im Pixel-Look'}; ITEM[b.id].name = b.name; S.owned[b.id] = true;
    if (!_pbgCache[b.id] || _pbgCache[b.id].src !== b.img) { const im = new Image(); const c = {src: b.img, im, px: null}; im.onload = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.drawImage(im, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data; c.px = []; for (let k = 0; k < d.length; k += 4) c.px.push('#' + [d[k], d[k + 1], d[k + 2]].map(v => v.toString(16).padStart(2, '0')).join('')); }; im.src = b.img; _pbgCache[b.id] = c; }
    BG_DRAW[b.id] = ctx => { const c = _pbgCache[b.id]; if (!c || !c.im.complete) { R(ctx, 0, 0, W, H, '#3a2a6a'); return; } if (LCD_MODE && c.px) { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) R(ctx, x, y, 1, 1, c.px[y * W + x]); } else ctx.drawImage(c.im, 0, 0, W, H); };
  });
}
// Foto → Pixel-Look (Display-Auflösung, Palette, optional Raster), leicht abgedunkelt
function pbgRender(img, o) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.imageSmoothingEnabled = true;
  const k = Math.max(W / img.width, H / img.height) * o.zoom, w = img.width * k, h = img.height * k; x.drawImage(img, (W - w) / 2 + o.dx, (H - h) / 2 + o.dy, w, h);
  const id = x.getImageData(0, 0, W, H), d = id.data; const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const GB = [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]], SP = [[40, 26, 16], [96, 64, 38], [160, 116, 72], [214, 176, 120], [245, 226, 186]], AB = [[26, 16, 50], [86, 40, 96], [190, 70, 90], [250, 140, 80], [255, 214, 140]];
  for (let p = 0; p < d.length; p += 4) { const i = p / 4, px = i % W, py = Math.floor(i / W); const th = o.dither ? (B[(py % 4) * 4 + (px % 4)] / 16 - 0.5) : 0; let r = d[p] * .86, g = d[p + 1] * .86, b = d[p + 2] * .86; const L = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    if (o.style === 'farbe') { const q = v => Math.max(0, Math.min(3, Math.round(v / 85 + th))) * 85; r = q(r); g = q(g); b = q(b); }
    else { const pal = o.style === 'gb' ? GB : o.style === 'sepia' ? SP : AB; const c = pal[Math.max(0, Math.min(pal.length - 1, Math.round(L * (pal.length - 1) + th)))]; [r, g, b] = c; }
    d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = 255; }
  x.putImageData(id, 0, 0);
  if (o.floor && o.floor !== 'none') { const F = {holz: ['#a0662e', '#7a4a1e', '#c58a4a'], fliesen: ['#d8dce8', '#9aa3b8', '#f2f4fa'], wiese: ['#4caf50', '#2e7d32', '#8bd16a'], teppich: ['#b04a7a', '#7a2a52', '#e07aa8']}[o.floor];
    const top = GROUND - 2; for (let yy = top; yy < H; yy++) for (let xx = 0; xx < W; xx++) { let c = F[0];
      if (o.floor === 'holz') c = (yy - top) % 4 === 0 ? F[1] : ((xx + (Math.floor((yy - top) / 4) % 2) * 9) % 18 === 0 ? F[1] : F[0]);
      else if (o.floor === 'fliesen') c = ((yy - top) % 5 === 0 || xx % 10 === 0) ? F[1] : F[0];
      else if (o.floor === 'wiese') c = ((xx * 7 + yy * 3) % 11 === 0) ? F[2] : (yy === top ? F[2] : ((xx + yy) % 5 === 0 ? F[1] : F[0]));
      else c = ((xx + yy) % 6 < 2) ? F[1] : F[0];
      if (yy === top) c = o.floor === 'wiese' ? F[2] : F[2]; x.fillStyle = c; x.fillRect(xx, yy, 1, 1); } }
  return cv;
}
// v3.157: Der Foto-Editor wird auch aus dem Shop („Zuhause“) geöffnet – danach dorthin zurück, nicht ins Aussehen-Fenster
let _pbgFrom = 'look';
function pbgBack() { if (_pbgFrom === 'shop') { closeModal(); renderView(); } else lookModal('room'); }
function pbgEditor(slot, from) {
  _pbgFrom = from === 'shop' ? 'shop' : 'look';
  const list = pbgList(); if (slot == null && list.length >= PBG_MAX) return toast(`Maximal ${PBG_MAX} eigene Hintergründe – lösche erst einen.`);
  let img = null; const o = {zoom: 1, dx: 0, dy: 0, style: 'farbe', dither: true, floor: 'none'};
  const body = openModal('Eigener Hintergrund', `<p style="margin-top:0">Mach ein Foto oder wähle eins aus – es wird in echten Pixel-Look umgewandelt. Gespeichert wird nur die kleine Pixel-Version.</p>
    <div class="row" style="gap:8px"><label class="btn ok grow pbgpick">Foto machen<input type="file" accept="image/*" capture="environment" id="pbgcam" hidden></label><label class="btn grow pbgpick">Aus Galerie<input type="file" accept="image/*" id="pbggal" hidden></label></div>
    <div class="pbgprev" id="pbgprev"><canvas id="pbgcv" width="${W}" height="${H}"></canvas><span id="pbghint">Noch kein Foto</span></div>
    <div id="pbgopts" style="display:none"><p class="hint center" style="margin:4px 0 8px">Mit dem Finger verschieben</p>
    <div class="field"><label>Zoom</label><input type="range" min="1" max="3" step="0.05" value="1" id="pbgz" style="border:none;padding:0"></div>
    <div class="field"><label>Look</label><div class="seg">${PBG_STYLES.map(([k, n]) => `<button data-pbs="${k}" class="${k === o.style ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    <div class="row" style="gap:8px;align-items:center"><button class="chip on" id="pbgd">Raster an</button><span class="grow"></span></div>
    <div class="field"><label>Boden (damit nichts schwebt)</label><div class="seg">${[['none', 'Kein'], ['holz', 'Holz'], ['fliesen', 'Fliesen'], ['wiese', 'Wiese'], ['teppich', 'Teppich']].map(([k, n]) => `<button data-pbf="${k}" class="${k === 'none' ? 'on' : ''}">${n}</button>`).join('')}</div></div>
    <div class="field"><label>Name</label><input id="pbgn" maxlength="14" value="${esc(slot != null && list[slot] ? list[slot].name : 'Bei dir ' + (list.length + 1))}"></div>
    <div class="row" style="gap:8px"><button class="btn" id="pbgno">Abbrechen</button><button class="btn ok grow" id="pbgok">Speichern &amp; anlegen</button></div></div>`);
  const cv = $('#pbgcv', body), cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
  const draw = () => { if (!img) return; cx.drawImage(pbgRender(img, o), 0, 0); };
  const load = f => { if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { img = im; o.zoom = 1; o.dx = o.dy = 0; $('#pbgz', body).value = 1; $('#pbgopts', body).style.display = ''; $('#pbghint', body).style.display = 'none'; draw(); sfx('ok'); }; im.onerror = () => toast('Das Bild konnte nicht gelesen werden.'); im.src = r.result; }; r.readAsDataURL(f); };
  $('#pbgcam', body).onchange = e => load(e.target.files[0]); $('#pbggal', body).onchange = e => load(e.target.files[0]);
  $('#pbgz', body).oninput = e => { o.zoom = +e.target.value; draw(); };
  body.querySelectorAll('[data-pbs]').forEach(b => b.onclick = () => { o.style = b.dataset.pbs; body.querySelectorAll('[data-pbs]').forEach(x => x.classList.toggle('on', x === b)); sfx('sel'); draw(); });
  body.querySelectorAll('[data-pbf]').forEach(b => b.onclick = () => { o.floor = b.dataset.pbf; body.querySelectorAll('[data-pbf]').forEach(x => x.classList.toggle('on', x === b)); sfx('sel'); draw(); });
  $('#pbgd', body).onclick = e => { o.dither = !o.dither; e.target.classList.toggle('on', o.dither); e.target.textContent = o.dither ? 'Raster an' : 'Raster aus'; draw(); };
  cv.onpointerdown = e => { if (!img) return; e.preventDefault(); const R0 = cv.getBoundingClientRect(), s = W / R0.width, x0 = e.clientX, y0 = e.clientY, ox = o.dx, oy = o.dy; let t = 0;
    const mv = ev => { o.dx = ox + (ev.clientX - x0) * s; o.dy = oy + (ev.clientY - y0) * s; if (!t) t = requestAnimationFrame(() => { t = 0; draw(); }); };
    const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); };
  $('#pbgno', body).onclick = () => pbgBack();
  $('#pbgok', body).onclick = () => { if (!img) return toast('Erst ein Foto wählen.'); const url = pbgRender(img, o).toDataURL('image/png'); const name = ($('#pbgn', body).value || '').trim().slice(0, 14) || 'Bei dir';
    let b; if (slot != null && list[slot]) { b = list[slot]; b.img = url; b.name = name; } else { b = {id: 'bgf_' + Date.now().toString(36), img: url, name, t: now()}; list.push(b); S.stats.photoBgs = (S.stats.photoBgs || 0) + 1; }
    pbgRegister(); try { _itemIconCache.clear(); } catch (e) { logErr('74:60', e); } if (lookDraft) lookDraft.bg = b.id; S.settings.bg = b.id; track('photo_bg', {n: list.length}); save(); sfx('fanfare');
    setTimeout(() => { if (S.pet && S.pet.stage > 0) petSay('Wo sind wir denn hier? Gefällt mir!', true); }, 600); toast(`<b>${esc(name)}</b> ist jetzt dein Hintergrund.`); pbgBack(); };
}
function pbgDelete(id, from) { _pbgFrom = from === 'shop' ? 'shop' : 'look'; const list = pbgList(); const i = list.findIndex(x => x.id === id); if (i < 0) return; { const g = list[i]; if (typeof trashPut === 'function') trashPut('pbg', g.name || 'Foto-Hintergrund', g); } list.splice(i, 1); delete BG_DRAW[id]; delete ITEM[id]; delete S.owned[id]; if (S.settings.bg === id) S.settings.bg = 'bg_zimmer'; if (lookDraft && lookDraft.bg === id) lookDraft.bg = S.settings.bg; track('photo_bg_del', {}); save(); toast('Foto-Hintergrund im Papierkorb (Mehr → Papierkorb).'); pbgBack(); }
/* v3.157: Eigene Foto-Hintergründe auch im Shop → „Zuhause“ – gleich aufgebaut wie „Eigene Sticker“ im Sticker-Shop:
   Kopfzeile mit Zähler und „+ Foto“, Kacheln (antippen = als Hintergrund nutzen, × = löschen mit Rückfrage), leere „+“-Plätze. */
function pbgShopHtml() {
  const L = pbgList(), cur = S.settings.bg;
  return `<div class="panel ownstk pbgshop"><div class="row" style="align-items:center;gap:8px"><span class="grow"><b>Eigene Hintergründe</b> <small class="muted">${L.length}/${PBG_MAX} · aus deinen Fotos</small></span>${L.length < PBG_MAX ? '<button class="btn sm ok" data-pbgshopadd="1">+ Foto</button>' : ''}</div>
  <div class="osgrid">${L.map(b => `<div class="osit ${cur === b.id ? 'on' : ''}" data-pbgshopuse="${b.id}" role="button" tabindex="0" aria-label="${esc(b.name)} als Hintergrund nutzen"><img src="${b.img}" alt=""><small>${esc(b.name)}</small>${cur === b.id ? '<span class="pbgon">✓</span>' : ''}<button class="pbgx" data-pbgshopdel="${b.id}" aria-label="Löschen">×</button></div>`).join('')}${Array.from({length: PBG_MAX - L.length}, () => '<div class="osit empty" data-pbgshopadd="1"><b>+</b></div>').join('')}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  const d = t.closest('[data-pbgshopdel]'); if (d) { e.stopPropagation(); if (!d.dataset.sure) return sureBox(d, 'Diesen Foto-Hintergrund löschen?', 'Ja, löschen'); return pbgDelete(d.dataset.pbgshopdel, 'shop'); }
  if (t.closest('[data-pbgshopadd]')) return pbgEditor(null, 'shop');
  const u = t.closest('[data-pbgshopuse]'); if (u) { const id = u.dataset.pbgshopuse; if (S.settings.bg === id) return; S.settings.bg = id; sfx('ok'); save(); renderView(); toast(`<b>${esc((ITEM[id] || {}).name || 'Foto')}</b> ist jetzt dein Hintergrund.`); }
});
// In der Garderobe: eigene Fotos + „Foto hinzufügen“ direkt im Abschnitt Hintergrund
{ const _lm = window.lookModal; window.lookModal = function (...a) { const r = _lm.apply(this, a); try { pbgInject(); } catch (e) { console.warn(e); } return r; }; }
function pbgInject() {
  const mb = $('#mbody'); if (!mb) return; const any = mb.querySelector('[data-bg]'); if (!any) return; const grid = any.parentElement; if (grid.querySelector('.pbgsec')) return;
  const list = pbgList(); const cur = lookDraft ? lookDraft.bg : S.settings.bg;
  const sec = document.createElement('div'); sec.className = 'pbgsec';
  sec.innerHTML = `<div class="pbghead"><b>Eigene Fotos</b><small>${list.length} von ${PBG_MAX}</small></div><div class="grid4">${list.map(b => `<div class="pbgit"><button class="shopit sm ${cur === b.id ? 'eq' : ''}" data-pbgsel="${b.id}"><img src="${b.img}" alt=""><span class="nm">${esc(b.name)}</span></button><button class="pbgx" data-pbgdel="${b.id}" aria-label="Löschen">×</button></div>`).join('')}${list.length < PBG_MAX ? '<button class="shopit sm pbgadd" id="pbgadd"><b>+</b><span class="nm">Foto</span></button>' : ''}</div>`;
  grid.after(sec);
  sec.querySelectorAll('[data-pbgsel]').forEach(b => b.onclick = () => { if (lookDraft) lookDraft.bg = b.dataset.pbgsel; sfx('sel'); lookModal('room'); });
  sec.querySelectorAll('[data-pbgdel]').forEach(b => b.onclick = () => { if (b.dataset.sure) return pbgDelete(b.dataset.pbgdel); b.dataset.sure = 1; b.textContent = '?'; b.classList.add('sure'); toast('Nochmal tippen zum Löschen.'); });
  const ad = $('#pbgadd', sec); if (ad) ad.onclick = () => pbgEditor(null);
}
hooks.before('boot', () => pbgRegister());
FAQ.push(['Wie nutze ich ein eigenes Foto als Hintergrund?', 'Shop → Zuhause → „Eigene Hintergründe“ → „+ Foto“, oder Aussehen → Zimmer → Hintergrund → „+ Foto“ (oder Gehäuse lange drücken). Foto machen oder aus der Galerie wählen, zuschneiden, Look wählen (Pixel-Farbe, Game-Boy-Grün, Sepia, Abendlicht) – fertig. Bis zu 3 eigene Hintergründe, von Anfang an frei. Gespeichert wird nur die kleine Pixel-Version, nie das Originalfoto.']);
ACHIEVEMENTS.push(['photobg', 'Bei mir zuhause', 'Einen eigenen Foto-Hintergrund angelegt', s => (s.photoBgs || []).length > 0]);
try { EV_NAMES.photo_bg = 'Foto-Hintergrund angelegt'; EV_NAMES.photo_bg_del = 'Foto-Hintergrund gelöscht'; } catch (e) { logErr('74:79', e); }

/* ===== v3.34: Spielzeug & Upgrades leben in der Pixelwelt ===== */
const TOY_MAX = 5; const _toyP = {}; // v3.230: 5 statt 3 (Wunsch Andi)
function toysOut() { S.toysOut = (S.toysOut || []).filter(t => ITEM[t.id] && now() - t.t < 24 * 36e5); return S.toysOut; } // nach 24 Std. räumt das Pixelmonster selbst auf
function toyShow(id) { const L = toysOut().filter(t => t.id !== id); L.push({id, t: now()}); while (L.length > TOY_MAX) L.shift(); S.toysOut = L; delete _toyP[id]; }
function toyPhys(id, i) {
  if (_toyP[id]) return _toyP[id]; const px = S.pet ? Math.round(S.pet.x) : 40; const slots = [px - 24, px + 22, px - 34, px + 32, px - 44]; const x = clamp(slots[i % 5], 6, W - 14);
  return _toyP[id] = {x, y: GROUND - 10, vx: id === 'skate' ? 0.6 : id === 'ball' ? 1.2 : 0, vy: id === 'ball' ? -2.2 : 0, ph: Math.random() * 6, hop: 0};
}
function toyStep(t, q, f) {
  const id = t.id, gy = GROUND - 10;
  if (id === 'ball') { q.vy += 0.18; q.x += q.vx; q.y += q.vy; if (q.y > gy) { q.y = gy; q.vy = Math.abs(q.vy) > 0.6 ? -Math.abs(q.vy) * 0.62 : 0; q.vx *= 0.94; } if (q.x < 1 || q.x > W - 11) { q.vx = -q.vx * 0.8; q.x = clamp(q.x, 1, W - 11); }
    const pp = S.pet && petPos(); if (pp && !S.pet.sleeping && Math.abs(q.vx) < 0.2 && q.vy === 0 && Math.abs(q.x + 5 - pp.x) < 14 && Math.random() < 0.01) { q.vx = (q.x + 5 < pp.x ? -1 : 1) * (1 + Math.random()); q.vy = -2; } }
  else if (id === 'skate') { q.x += q.vx; if (q.x < 2 || q.x > W - 12) q.vx = -q.vx; q.y = gy; }
  else if (id === 'kreisel') { q.x += Math.sin(f / 20 + q.ph) * 0.3; q.x = clamp(q.x, 2, W - 12); q.y = gy; }
  else if (id === 'drachen') { q.x = 40 + Math.sin(f / 30 + q.ph) * 26 - 5; q.y = 8 + Math.sin(f / 13) * 3; }
  else if (id === 'jojo') { q.y = gy - 12 + Math.round((Math.sin(f / 6) + 1) * 6); }
  else { q.y = gy - (q.hop > 0 ? Math.round(Math.sin(q.hop / 8 * Math.PI) * 6) : 0); if (q.hop > 0) q.hop--; else if (Math.random() < 0.004) q.hop = 8; }
}
function toyWorld(L) {
  const tilt = (typeof _tilt !== 'undefined' && now() - _tilt.t < 1500 && Math.abs(_tilt.g) > 8) ? clamp(_tilt.g / 45, -1, 1) : 0;
  const pp = S.pet && petPos(); const half = pp ? Math.max(8, (pp.g && pp.g.w ? pp.g.w / 2 : 12)) : 0; const {lo, hi} = upgEdge();
  const ground = L.filter(t => t.id !== 'drachen' && t.id !== 'jojo').map(t => _toyP[t.id]).filter(Boolean);
  ground.forEach(q => { if (tilt) { q.vx = (q.vx || 0) + tilt * 0.12; if (Math.abs(tilt) > 0.6 && q.vy === 0 && Math.random() < 0.02) q.vy = -1; }
    if (pp && q.x + 10 > pp.x - half && q.x < pp.x + half && q.y > GROUND - 20) { const left = q.x + 5 < pp.x; q.x = left ? pp.x - half - 10 : pp.x + half; q.vx = (left ? -1 : 1) * Math.abs(q.vx || 0.3); }
    if (S.visitor && q.x < 22) { q.x = 22; q.vx = Math.abs(q.vx || 0); }
    q.x = clamp(q.x, lo, hi); q.vx = clamp(q.vx || 0, -3, 3); if (!['ball', 'skate'].includes(q.id)) q.vx *= 0.9; });
  for (let i = 0; i < ground.length; i++) for (let j = i + 1; j < ground.length; j++) { const a = ground[i], b = ground[j]; const d = (b.x - a.x); if (Math.abs(d) < 11) { const push = (11 - Math.abs(d)) / 2 * (d >= 0 ? 1 : -1); a.x -= push; b.x += push; const v = a.vx; a.vx = b.vx; b.vx = v; } }
}
function drawToys(ctx) {
  const p = S.pet; if (!p || p.dead || p.stage === 0 || S.trip || S.focus || p.lightOff || mode !== 'normal') return; const L = toysOut(); if (!L.length) return; const f = FRAME;
  L.forEach((t, i) => { const q = toyPhys(t.id, i); q.id = t.id; }); toyWorld(L);
  L.forEach((t, i) => { const it = ITEM[t.id]; const q = toyPhys(t.id, i); toyStep(t, q, f); if (!['ball', 'skate', 'drachen', 'jojo'].includes(t.id)) q.x += q.vx || 0; const cols = (t.id && S.tint && S.tint[t.id]) ? [S.tint[t.id], ...it.c.slice(1)] : it.c; const tp = toyTapPose(q); const x = Math.round(q.x) + tp.dx, y = Math.round(q.y) + tp.dy; // v3.165: Antipp-Animation verschiebt nur die Zeichnung, nicht die Physik
    if (t.id === 'drachen') { const pp = petPos(); for (let k = 0; k < 10; k++) P(ctx, Math.round(x + 5 + (pp.x - x - 5) * k / 10), Math.round(y + 9 + (pp.y - y - 9) * k / 10), '#ffffff'); }
    if (t.id === 'jojo') { for (let yy = GROUND - 22; yy < y; yy++) P(ctx, x + 5, yy, '#ffffff'); }
    drawSpr(ctx, it.spr, x, y, cols, 1, tp.flip != null ? tp.flip : t.id === 'kreisel' ? Math.floor(f / 3) % 2 === 1 : (q.vx || 0) < 0);
    if (t.id === 'blasen') for (let k = 0; k < 4; k++) { const by = (GROUND - 12) - ((f * 0.6 + k * 11 + q.ph * 9) % 40); const bx = x + 5 + Math.round(Math.sin(f / 9 + k) * 5); if (by > 2) { P(ctx, bx, by, '#bff4ff'); P(ctx, bx + 1, by, '#bff4ff'); P(ctx, bx, by - 1, '#ffffff'); } }
    if (t.id === 'piano' && f % 24 < 12) { P(ctx, x + 10, y - 3 - (f % 12 >> 2), '#ffe14f'); P(ctx, x + 11, y - 3 - (f % 12 >> 2), '#ffe14f'); P(ctx, x + 11, y - 5 - (f % 12 >> 2), '#ffe14f'); }
    if (t.id === 'konsole' && f % 10 < 5) P(ctx, x + 4, y + 3, '#9bbc0f');
    toyTapFx(ctx, tp, x, y);
  });
}
// Upgrades sichtbar: Futterautomat steht im Zimmer, Putz-Roboter fährt ab und zu durch, Nachtlicht glimmt im Dunkeln.
// v3.94: Jedes Upgrade-Bild lässt sich einzeln ausblenden (S.upgHide) und im Aussehen-Editor verschieben (S.upgPos = {id: {x, y}}).
const upgShown = () => !(S.settings && S.settings.showUpg === false);
const UPG_VIS = ['nachtlicht', 'automat', 'sessel', 'napf', 'erstehilfe', 'klee', 'xpkristall', 'pinnwand', 'weckglocke', 'muenzmagnet', 'zeitkristall', 'roboter']; /* v3.252: Pinnwand, Glöckchen, Magnet, Zeit-Kristall an der Wand */ // Reihenfolge = Zeichenreihenfolge
const UPG_MOVABLE = UPG_VIS.filter(id => id !== 'roboter'); // der Roboter fährt selbst durchs Zimmer: nur ein-/ausblendbar
function upgSlots() { // Standardplätze (hängen davon ab, was du besitzt, damit nichts übereinander liegt)
  const a = has('automat'), n = has('nachtlicht'), e = has('erstehilfe');
  return {nachtlicht: {x: 1, y: GROUND - 10, spr: 'lamp'}, automat: {x: W - 11, y: GROUND - 10, spr: 'feeder'}, sessel: {x: W - (a ? 22 : 11), y: GROUND - 10, spr: 'chair'},
    napf: {x: n ? 12 : 1, y: GROUND - 10, spr: 'bigbowl'}, erstehilfe: {x: W - 11, y: 11, spr: 'aid'}, klee: {x: W - (e ? 22 : 11), y: 11, spr: 'clover'}, xpkristall: {x: 1, y: 11, spr: 'crystal'}, pinnwand: {x: 35, y: 10, spr: 'pinnwand'}, weckglocke: {x: 12, y: 11, spr: 'glocke'}, muenzmagnet: {x: 23, y: 11, spr: 'magnet'}, zeitkristall: {x: W - 33, y: 11, spr: 'hourglass'}};
}
const upgClamp = (x, y) => ({x: clamp(Math.round(x), 0, W - 10), y: clamp(Math.round(y), 0, H - 10)});
function upgPlace(id) { const d = upgSlots()[id]; if (!d) return null; const o = S.upgPos && S.upgPos[id]; return o ? Object.assign({}, d, upgClamp(o.x, o.y)) : d; }
const upgOn = id => has(id) && !(S.upgHide && S.upgHide[id]); // besitzt du es und hast du es nicht ausgeblendet?
const upgVisible = id => upgShown() && upgOn(id);
function upgEdge() { // wie weit Bälle & Spielzeug am Boden rollen dürfen (weichen nur sichtbaren Upgrades aus)
  const at = (id, left) => { if (!upgVisible(id)) return false; const q = upgPlace(id); return q.y >= GROUND - 14 && (left ? q.x < 12 : q.x > W - 22); };
  return {lo: (at('nachtlicht', true) || at('napf', true)) ? 12 : 1, hi: (at('automat', false) || at('sessel', false)) ? W - 22 : W - 11};
}
function upgDrawOne(ctx, id, f, p) {
  const q = upgPlace(id), it = ITEM[id]; if (!q || !it) return;
  if (id === 'roboter') { const rr = window._robotRun && now() - window._robotRun < 3000 ? (now() - window._robotRun) / 3000 * 8 : null; const cyc = rr != null ? rr : (now() / 1000) % 40; if (cyc < 8) { const rx = Math.round(-10 + cyc / 8 * (W + 10)); drawSpr(ctx, 'robot', rx, GROUND - 10, it.c); if (f % 6 < 3) P(ctx, rx + 5, GROUND - 11, '#ff3d3d'); } return; }
  if (id === 'pinnwand' && typeof upgDrawPinnwand === 'function') return upgDrawPinnwand(ctx, q.x, q.y);
  const bob = id === 'xpkristall' ? Math.floor(f / 12) % 2 : 0; drawSpr(ctx, q.spr, q.x, q.y + bob, it.c);
  if (id === 'nachtlicht' && p.lightOff && f % 20 < 14) { P(ctx, q.x + 4, q.y - 1, '#ffe14f'); P(ctx, q.x + 5, q.y - 2, '#ffe14f'); }
  if (id === 'xpkristall' && f % 30 < 4) P(ctx, q.x + 3, q.y + 1, '#ffffff');
}
function drawUpgrades(ctx) {
  const p = S.pet; if (!p || p.dead || p.stage === 0 || S.trip || mode !== 'normal') return; const f = FRAME;
  if (upgVisible('nachtlicht')) upgDrawOne(ctx, 'nachtlicht', f, p); // glimmt auch im Dunkeln
  if (!p.lightOff) UPG_VIS.filter(id => id !== 'nachtlicht' && upgVisible(id)).forEach(id => upgDrawOne(ctx, id, f, p));
  if (!p.lightOff) drawWorldFx(ctx);
}
{ const _r = window.render; window.render = function (...a) { const r = _r.apply(this, a); try { if (lctx && S && S.pet) { drawUpgrades(lctx); drawToys(lctx); } } catch (e) { logErr('74:129', e); } if (typeof pfxTopLayer === 'function') pfxTopLayer(lctx); return r; }; }
// Spielzeug antippen: Ball schießen, andere hüpfen
function toyTapHit(pt) {
  try { const p = S.pet; if (p && p.stage > 0 && !p.dead && mode === 'normal' && !p.lightOff && !S.focus) { const L = toysOut(); for (let i = L.length - 1; i >= 0; i--) { const q = _toyP[L[i].id]; if (!q) continue; if (Math.abs(pt.x - (q.x + 5)) < 7 && Math.abs(pt.y - (q.y + 5)) < 7) {
      if (L[i].id === 'ball') { q.vx = (pt.x < q.x + 5 ? 1 : -1) * (1.6 + Math.random()); q.vy = -2.8; if (!toyTapPlay('ball', q)) sfx('jump'); } else if (!toyTapPlay(L[i].id, q)) { q.hop = 8; sfx('sel'); } // v3.165: eigene Mini-Animation (79-toy-tap.js), alter Hüpfer nur als Rückfall
      if (p.toyTapDay !== dkey()) { p.toyTapDay = dkey(); p.toyTapN = 0; } if (p.toyTapN++ < 10) p.st.fun = clamp(p.st.fun + 1, 0, 100); S.stats.toyTaps = (S.stats.toyTaps || 0) + 1; return true; } } } } catch (e) { logErr('74:134', e); }
  return false;
}
{ const _ut = window.useToy; window.useToy = function (id, ...a) { const p = S.pet; const cd0 = p && p.toyCd ? p.toyCd[id] : 0; const r = _ut.call(this, id, ...a); if (p && p.toyCd && p.toyCd[id] !== cd0) { toyShow(id); save(); try { toyBtnSync(); } catch (e) { logErr('74:136', e); } } return r; }; }
function toyTidy() { const L = toysOut(), nOut = typeof outToysClear === 'function' ? outToysClear() : 0; if (!L.length && !nOut) return; /* v3.229: räumt auch Spielzeug draußen auf */ L.forEach(t => { const q = _toyP[t.id]; if (q) fx.push({k: 'puff', x: q.x + 5, y: q.y + 5, t: 8}); delete _toyP[t.id]; }); S.toysOut = []; S.stats.tidy = (S.stats.tidy || 0) + 1; track('tidy', {n: L.length + nOut}); sfx('scrub'); save(); toyBtnSync(); toast('Aufgeräumt! Alles zurück in die Kiste.'); }
function toyBtnSync() {
  let b = document.getElementById('toytidy'); const dv = document.querySelector('#view .device'); const want = dv && S.ui.tab === 'pet' && (toysOut().length || (typeof outToysN === 'function' && outToysN())) && !S.focus;
  if (!want) { if (b) b.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'toytidy'; b.className = 'toytidy'; b.innerHTML = '<i></i>AUFRÄUMEN'; b.onclick = () => toyTidy(); } if (b.parentNode !== dv) dv.appendChild(b);
}
try { EV_NAMES.tidy = 'Spielzeug aufgeräumt'; } catch (e) { logErr('74:143', e); }
FAQ.push(['Wo ist das Spielzeug nach dem Spielen?', 'Es bleibt im Zimmer deines Pixelmonsters (bis zu 5 Stück): Der Ball hüpft und lässt sich antippen und schießen, der Drachen fliegt, Seifenblasen steigen auf … Mit „AUFRÄUMEN“ am Display kommt alles zurück in die Kiste – sonst räumt dein Pixelmonster nach einem Tag selbst auf. Gekaufte Upgrades wie Futterautomat, Putz-Roboter und Nachtlicht siehst du ebenfalls im Zimmer.']);
ACHIEVEMENTS.push(['tidy10', 'Ordnung muss sein', '10× Spielzeug aufgeräumt', s => (s.stats.tidy || 0) >= 10]);

/* ===== v3.35: Upgrades selbst auswählen – Baden & Klo ===== */
function toolPick(title, opts, go) {
  const body = openModal(title, `<p class="hint" style="margin-top:0">Womit möchtest du? Deine Wahl wird fürs nächste Mal gemerkt.</p><div class="baglist">${opts.map(o => `<button class="bagit ${o.last ? 'bagfx' : ''}" data-tp="${o.id}">${o.ic}<span class="grow"><b>${o.n}</b><small>${o.d}</small></span><i>›</i></button>`).join('')}</div>`);
  body.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { closeModal(); go(b.dataset.tp); });
}
{ const _sc = window.startClean; window.startClean = function (...a) {
  if (window._cleanTool !== undefined && window._cleanTool !== null) return _sc.apply(this, a);
  const tools = [['schwamm', 'Schwamm', 'Handarbeit: gründlich rubbeln, dauert eine Weile.', 'sponge', ['#ffcf3f', '#7ae0ff']], ['schlauch', 'Gartenschlauch', 'Gut doppelt so schnell, breiter Wasserstrahl.', 'hose', ITEM.schlauch.c], ['hochdruck', 'Hochdruckreiniger', 'Der Turbo: riesiger Strahl, in Sekunden sauber.', 'washer', ITEM.hochdruck.c]].filter(t => t[0] === 'schwamm' || has(t[0]));
  if (tools.length < 2 || !needAlive()) return _sc.apply(this, a);
  toolPick('Womit baden?', tools.map(([id, n, d, spr, c]) => ({id, n: n + (id !== 'schwamm' && has('seife') ? ' + Seifenschaum' : ''), d, ic: ic(spr, c, 34), last: S.ui.lastClean === id})), id => { S.ui.lastClean = id; window._cleanTool = id; _sc.apply(this, a); window._cleanTool = null; });
}; }
{ const _sp = window.startPoop; window.startPoop = function (...a) {
  const p = S.pet; if (!p || !p.poops || !p.poops.length || (!has('schaufel') && !has('spuelung') && !has('roboter'))) { window._noShovel = false; return _sp.apply(this, a); }
  const opts = [{id: 'hand', n: 'Mit der Hand', d: 'Jedes Häufchen einzeln antippen.', ic: ic('poop', ['#8a5a2a'], 34)}];
  if (has('schaufel')) opts.push({id: 'schaufel', n: 'Gold-Schaufel', d: 'Ein Tipp räumt alles in der Nähe weg.', ic: ic('shovel', ITEM.schaufel.c, 34)});
  if (has('spuelung')) opts.push({id: 'spuelung', n: 'Turbo-Spülung', d: 'Eine Welle – alle Häufchen auf einmal weg.', ic: ic('toilet', ITEM.spuelung.c, 34)});
  if (has('roboter')) { const left = (p.lastRobot || 0) + 72e5 - now(); opts.push({id: 'roboter', n: 'Putz-Roboter schicken', d: left > 0 ? `Lädt noch ${Math.ceil(left / 6e4)} Min. – fährt sonst alle 2 Std. von selbst.` : 'Fährt durchs Zimmer und räumt alles auf. Danach 2 Std. Ladezeit.', ic: ic('robot', ITEM.roboter.c, 34)}); }
  opts.forEach(o => o.last = S.ui.lastPoop === o.id);
  toolPick('Aufräumen – womit?', opts, id => { S.ui.lastPoop = id; window._noShovel = id === 'hand';
    if (id === 'roboter') { const left = (p.lastRobot || 0) + 72e5 - now(); if (left > 0) { sfx('no'); return toast(`Der Roboter lädt noch ${Math.ceil(left / 6e4)} Min.`); } const n = p.poops.length; window._robotRun = now(); p.lastRobot = now(); sfx('scrub'); S.ui.tab = 'pet'; renderView();
      setTimeout(() => { S.stats.poops = (S.stats.poops || 0) + n; p.poops = []; careXP(1); track('poop', {n, tool: 'roboter'}); anim = {type: 'happy', t0: now()}; save(); renderView(); toast(`Putz-Roboter: ${n} Häufchen weg!`); }, 1500); return; }
    if (id === 'spuelung') { const n = p.poops.length; S.ui.tab = 'pet'; renderView(); flush(); setTimeout(() => { careXP(1); track('poop', {n, tool: 'spuelung'}); anim = {type: 'happy', t0: now()}; save(); renderView(); toast(`Turbo-Spülung: ${n} Häufchen weggespült!`); }, 1300); return; } // die Welle selbst spült die Häufchen weg
    _sp.apply(this, a); });
}; }
// Roboter reagiert zeitnah (nicht erst beim nächsten 10-Minuten-Schritt der Simulation)
setInterval(() => { try { const p = S && S.pet; if (!p || p.dead || p.stage === 0 || S.petPause || !has('roboter') || !p.poops.length || now() - (p.lastRobot || 0) <= 72e5 || document.hidden) return;
  const n = p.poops.length; window._robotRun = now(); p.lastRobot = now(); setTimeout(() => { S.stats.poops += n; p.poops = []; track('poop', {n, tool: 'roboter_auto'}); save(); if (S.ui.tab === 'pet' && !$('#mod')) renderView(); toast(`Putz-Roboter hat ${n} Häufchen weggeräumt.`); }, 1500); } catch (e) { logErr('74:173', e); } }, 15000);
// Schütteln: alles im Zimmer hüpft durcheinander
{ const _ts = window.triggerShake; if (typeof _ts === 'function') window.triggerShake = function (...a) { try { toysOut().forEach(t => { const q = _toyP[t.id]; if (q) { q.vy = -2 - Math.random() * 2; q.vx = (Math.random() - .5) * 4; q.hop = 8; } }); if (S.visitor) S.visitor.shook = now(); } catch (e) { logErr('74:175', e); } return _ts.apply(this, a); }; }

/* ===== v3.38: Gehäuse lange drücken → Gerät & Design, Änderungen erst mit „Speichern“ ===== */
function designSheet() {
  const st = S.settings; const orig = {frame: st.frame || 'egg', shellBy: Object.assign({}, st.shellBy), lcdBy: Object.assign({}, st.lcdBy), bg: st.bg, sky: st.petSky, shellPrintBy: Object.assign({}, st.shellPrintBy), shellPrintStrongBy: Object.assign({}, st.shellPrintStrongBy)}; let saved = false;
  const own = t => ITEMS.filter(i => i.type === t && (S.owned[i.id] || i.price === 0));
  const apply = () => { try { renderView(); } catch (e) { logErr('74:181', e); } };
  const draw = () => {
    const shells = own('shell'), lcds = own('lcd'), bgs = [...own('bg'), ...pbgList().map(b => ITEM[b.id]).filter(Boolean)];
    const grid = (arr, cur, key) => `<div class="dsgrid">${arr.map(i => `<button class="dsit ${cur === i.id ? 'on' : ''}" data-ds="${key}" data-id="${i.id}">${key === 'bg' && i.id.startsWith('bgf_') ? `<img src="${(pbgList().find(b => b.id === i.id) || {}).img}" alt="">` : icItem(i.id, 30)}<span>${esc(i.name)}</span></button>`).join('')}</div>`;
    const sh0 = document.querySelector('#modalRoot .sheet'), sy = sh0 && sh0.querySelector('.dsprev') ? sh0.scrollTop : 0; const old = document.querySelector('#view #devprev, #modalRoot #devprev'); if (old) old.id = 'devprev0';
    const body = openModal('Gerät & Design', `<div class="devprev dsprev" id="devprev"></div><p class="hint" style="margin-top:0">Übernommen wird erst mit <b>Speichern</b>.</p>
      <div class="field"><label>Gerät</label><div class="seg dsframe"><button data-dsf="egg" class="${st.frame !== 'console' ? 'on' : ''}">Ei</button><button data-dsf="console" class="${st.frame === 'console' ? 'on' : ''}">Konsole</button></div></div>
      <h4 class="sub">Gehäuse <small class="muted">(nur ${st.frame === 'console' ? 'Konsole' : 'Ei'})</small></h4>${grid(shells, st.shell, 'shell')}
      <h4 class="sub">Display <small class="muted">(nur ${st.frame === 'console' ? 'Konsole' : 'Ei'})</small></h4>${grid(lcds, st.lcd, 'lcd')}
      <h4 class="sub">Display-Hintergrund <small class="muted">(für beide)</small></h4>${grid(bgs, st.bg, 'bg')}
      <h4 class="sub">Gehäusemuster <small class="muted">(nur ${st.frame === 'console' ? 'Konsole' : 'Ei'})</small></h4>${(() => { /* v3.257: Vorschau-Kacheln statt Wortknöpfe, Stärke nur sichtbar, wenn ein Muster gewählt ist */
        const cur = st.shellPrint === 'auto' ? shellPrintAuto('auto', st.shell) : (st.shellPrint || 'none');   /* v3.262 (Andi): Kachel „Passend: …“ entfernt – sie zeigte nur ein Muster doppelt; altes „auto“ wird als das passende Thema markiert */
        const tile = (k, n, th) => `<button class="dspt ${cur === k ? 'on' : ''}" data-dsp="${k}" aria-label="Gehäusemuster ${esc(n)}${cur === k ? ' (gewählt)' : ''}"><i style="${th ? `background-image:${shellPrintTheme(th).replace(/"/g, "'")}` : ''}">${th ? '' : '⊘'}</i><span>${esc(n)}</span></button>`;
        return `<div class="dsptgrid">${tile('none', 'Ohne', '')}${Object.entries(SHELL_THEMES).map(([k, v]) => tile(k, v.n, k)).join('')}</div>
        ${cur !== 'none' ? `<div class="field mt dspk"><label>Wie kräftig?</label><div class="seg">${[['', 'Zart'], ['1', 'Deutlich']].map(([k, n]) => `<button class="${(st.shellPrintStrong ? '1' : '') === k ? 'on' : ''}" data-dspk="${k}">${n}</button>`).join('')}</div></div>` : ''}`; })()}
      <h4 class="sub">Außen-Hintergrund <small class="muted">(rund ums Gerät)</small></h4><div class="dssky">${pskySettingsHtml().replace('<label>Hintergrund Pixel-Ansicht</label>', '')}</div>
      <div class="dslinks"><button id="dsstk"><b>Sticker bekleben</b><small>Speichert dein Design</small></button><button id="dsshop"><b>Mehr im Shop</b><small>Gehäuse, Displays, Hintergründe</small></button></div>
      <div class="row dsfoot" style="gap:8px"><button class="btn" id="dsno">Abbrechen</button><button class="btn ok grow" id="dsok">Speichern</button></div>`, () => { if (!saved) { st.frame = orig.frame; st.shellBy = orig.shellBy; st.lcdBy = orig.lcdBy; st.bg = orig.bg; st.petSky = orig.sky; st.shellPrintBy = orig.shellPrintBy; st.shellPrintStrongBy = orig.shellPrintStrongBy; try { installFrameLooks(); } catch (e) { logErr('74:193', e); } apply(); } const o2 = document.getElementById('devprev0'); if (o2) o2.id = 'devprev'; });
    { const dp = $('#devprev', body); if (dp) devicePreview(dp); const sh1 = body.closest('.sheet'); if (sh1 && sy) sh1.scrollTop = sy; }
    body.querySelectorAll('[data-dsf]').forEach(b => b.onclick = () => { st.frame = b.dataset.dsf; sfx('sel'); apply(); draw(); });
    body.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { st[b.dataset.ds] = b.dataset.id; sfx('sel'); apply(); draw(); });
    body.querySelectorAll('[data-dsp]').forEach(b => b.onclick = () => { st.shellPrint = b.dataset.dsp; sfx('sel'); apply(); draw(); });
    body.querySelectorAll('[data-dspk]').forEach(b => b.onclick = () => { st.shellPrintStrong = !!b.dataset.dspk; sfx('sel'); apply(); draw(); }); /* v3.251: Muster zart/deutlich */
    $('#dsno', body).onclick = () => closeModal();
    $('#dsok', body).onclick = () => { saved = true; track('design', {frame: st.frame}); save(); closeModal(); toast('Design gespeichert.'); };
    $('#dsstk', body).onclick = () => { saved = true; track('design', {frame: st.frame}); save(); closeModal(); toast('Design gespeichert.'); setTimeout(() => stkEditStart(), 80); }; /* v3.263: Design wird vor dem Bekleben übernommen – vorher setzte closeModal() alles zurück (saved war false) */
    $('#dsshop', body).onclick = () => { closeModal(); S.ui.tab = 'shop'; renderNav(); renderView(); };
  };
  // st.shellBy/lcdBy sind Objekte – für die Vorschau Kopien bearbeiten, damit Abbrechen sauber zurücksetzt
  st.shellBy = Object.assign({}, st.shellBy); st.lcdBy = Object.assign({}, st.lcdBy); st.shellPrintBy = Object.assign({}, st.shellPrintBy); st.shellPrintStrongBy = Object.assign({}, st.shellPrintStrongBy); try { installFrameLooks(); } catch (e) { logErr('74:203', e); } draw();
}
{ let lpT = 0, lpXY = null;
  document.addEventListener('pointerdown', e => { const dv = e.target.closest && e.target.closest('#view .device'); if (!dv || e.target.closest('canvas, button, .stk, #toytidy, #discooff') || document.body.classList.contains('stkedit') || (S && S.focus)) return;
    if (!S || !S.ui || S.ui.tab !== 'pet' || document.getElementById('mod') || (typeof screenCovered === 'function' && screenCovered()) || /\b(pxyopen|rpcopen|dpxopen)\b/.test(document.body.className)) return;   // v3.299: nur im Pixel-Reiter, nie hinter PXY/Retro-PC/Fenstern
    lpXY = [e.clientX, e.clientY]; clearTimeout(lpT); lpT = setTimeout(() => { lpXY = null; if ((typeof screenCovered === 'function' && screenCovered()) || document.getElementById('mod') || S.ui.tab !== 'pet') return; if (S.settings.vib && navigator.vibrate) try { navigator.vibrate(25); } catch (er) { logErr('74:207', er); } designSheet(); }, 600); });
  const cancel = e => { if (!lpXY) return; if (e.type === 'pointermove' && Math.hypot(e.clientX - lpXY[0], e.clientY - lpXY[1]) < 10) return; clearTimeout(lpT); lpXY = null; };
  ['pointermove', 'pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, cancel, {passive: true})); }
FAQ.push(['Wie ändere ich schnell das Aussehen von Ei oder Konsole?', 'Halte das Gehäuse (nicht das Display) kurz gedrückt. Im Fenster „Gerät & Design“ wählst du Gerät, Gehäuse, Display, Muster und Hintergrund – mit Vorschau. Übernommen wird erst mit „Speichern“, „Abbrechen“ stellt alles zurück.']);

/* ===== v3.38: Finanzen – Beträge gut lesbar (Datenfenster), Titel bleiben Pixel ===== */
{ const _mm = window.moneyModal; window.moneyModal = function (...a) { const r = _mm.apply(this, a); const mb = $('#mbody'); if (mb) mb.classList.add('moneyw'); return r; }; }
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#sdesign')) { closeModal(); setTimeout(designSheet, 60); } });

/* ===== v3.41: Tagebuch – normales Foto ohne Pixel-Filter, gute Qualität ===== */
function diaryRawPhoto(file, done) {
  const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => {
    const MAX = hiResPhotos() ? 1920 : 1280, k = Math.min(1, MAX / Math.max(im.width, im.height)); const cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, cv.width, cv.height);
    const fx = pixFxId(), fxc = fx === 'aus' ? null : pixFxFull(cv, fx, hiResPhotos() ? 1280 : 960); /* v3.110: optional Pixel-Stil */
    const img = fxc ? fxc.toDataURL('image/png') : cv.toDataURL('image/jpeg', hiResPhotos() ? 0.86 : 0.82); const ph = {d: dkey(), t: now(), img, cap: 'Tagebuch-Foto', raw: true}; if (fxc) ph.fx = fx;
    S.photos.push(ph); S.stats.rawPhotos = (S.stats.rawPhotos || 0) + 1; track('photo_raw', {}); saveNow(); const ok = String(_savedPh).split(':')[1] === String(ph.t);
    if (!ok) { S.photos.pop(); _savedPh = ''; toast('Der App-Speicher für Fotos ist voll – lösche alte Fotos im Album oder nimm ein Foto mit Pixelmonster (viel kleiner).', 5000); return; }
    const kb = Math.round(img.length * 0.75 / 1024); toast(fxc ? `Foto gespeichert (${kb} KB, Pixel-Stil: ${(PIXFX.find(x => x[0] === fx) || [])[1]}).` : `Foto gespeichert (${kb} KB, ohne Filter).`); done(ph); };
    im.onerror = () => toast('Das Bild konnte nicht gelesen werden.'); im.src = r.result; }; r.readAsDataURL(file);
}
try { EV_NAMES.photo_raw = 'Tagebuch-Foto (ohne Filter)'; } catch (e) { logErr('74:227', e); }

/* ===== v3.42: Doppeltipp neben das Gerät (Pixel-Reiter) → nächster Seiten-Hintergrund ===== */
const PSKY_LIST = [['none', 'Standard'], ['stars', 'Sterne'], ['sky', 'Wetter'], ['synth', 'Synthwave'], ['ocean', 'Ozean'], ...PSKY_EXTRA_NAMES];
function pskyCycle() { const i = PSKY_LIST.findIndex(x => x[0] === (S.settings.petSky || 'none')); const n = PSKY_LIST[(i + 1) % PSKY_LIST.length]; S.settings.petSky = n[0]; window._skyT = null; sfx('sel'); save();
  toast(`Seiten-Hintergrund: <b>${n[1]}</b> (${(i + 1) % PSKY_LIST.length + 1}/${PSKY_LIST.length}) · Doppeltipp neben das Gerät für den nächsten`, 2200); }
{ let _pt = {t: 0, x: 0, y: 0};
  document.addEventListener('pointerdown', e => { if (!S || S.ui.tab !== 'pet' || $('#mod') || document.body.classList.contains('stkedit')) return;
    // v3.305: NUR im Pixel-Reiter – Vollbild-Fenster (Retro-PC, PXY, 3DPX, Schoner), Polaroid, Kampf u. Ä. zählen nie
    if ((typeof screenCovered === 'function' && screenCovered()) || document.getElementById('polov') || document.querySelector('#rpc, #pxy, #dpx, #czblock, .playv')) { _pt.t = 0; return; }
    const vw = document.getElementById('view'); if (!vw || vw.dataset.tab !== 'pet') { _pt.t = 0; return; }
    const t = e.target; if (!t.closest || !(t === vw || t.closest('#view') || t === document.body || t === document.documentElement || t.id === 'app' || t.closest('#app')) || t.closest('.device, button, a, input, textarea, select, label, .panel, .banner, .card, .needs, .catsec, .charpanel, .erlpanel, .devtop, #nav, #top, header, .toast')) { _pt.t = 0; return; }
    const n = now(); if (n - _pt.t < 380 && Math.hypot(e.clientX - _pt.x, e.clientY - _pt.y) < 30) { _pt.t = 0; pskyCycle(); return; } _pt = {t: n, x: e.clientX, y: e.clientY}; }); }
FAQ.push(['Wie wechsle ich schnell den Seiten-Hintergrund?', 'Tippe im Pixel-Reiter zweimal schnell neben das Ei bzw. die Konsole. Jeder Doppeltipp zeigt den nächsten Seiten-Hintergrund: Standard, Sterne, Wetter, Synthwave, Ozean, Pixelwald, Retro-Stadt, Kirschblüten. Fest einstellen geht unter Einstellungen → Gerät & Display.']);

/* ===== v3.44: Passive Upgrades sichtbar – im Zimmer, in Meldungen, im Rucksack ===== */
{ const _fd = window.feed; window.feed = function (id, ...a) { const r = _fd.call(this, id, ...a); try { if (upgUse('napf') && ITEM[id] && ITEM[id].type === 'food') setTimeout(() => toast('Großer Napf: Essen wirkt 20 % stärker.', 1800), 900); } catch (e) { logErr('74:240', e); } return r; }; }
let _sesselMsgDay = '';
setInterval(() => { try { const p = S && S.pet; if (!p || !has('sessel')) return; if (p._wasSleep && !p.sleeping && _sesselMsgDay !== dkey()) { _sesselMsgDay = dkey(); toast('Massage-Sessel: Energie hat sich nachts 50 % schneller aufgeladen.', 2500); } p._wasSleep = !!p.sleeping; } catch (e) { logErr('74:242', e); } }, 5000);
// Rucksack: Upgrades mit „wirkt gerade“
{ const _iv = window.invModal; window.invModal = function (...a) { const r = _iv.apply(this, a); try { const mb = $('#mbody'); const MAP = {napf: 'Beim Füttern', sessel: 'Im Schlaf', erstehilfe: 'Immer', klee: 'Bei jeder Quest', xpkristall: 'Bei jeder Quest', klotraining: 'Immer', roboter: 'Automatisch & im Klo-Menü', automat: 'Bei großem Hunger', nachtlicht: 'Zur Schlafenszeit', schlauch: 'Im Bade-Menü wählbar', hochdruck: 'Im Bade-Menü wählbar', seife: 'Beim Baden', schaufel: 'Im Klo-Menü wählbar', spuelung: 'Im Klo-Menü wählbar'};
  mb.querySelectorAll('[data-ii]').forEach(b => { const id = b.dataset.ii; if (!MAP[id] || ITEM[id].type !== 'upg') return; const sm = b.querySelector('small'); if (sm && !sm.dataset.w) { sm.dataset.w = 1; sm.insertAdjacentHTML('beforeend', `<br><span class="upgon">● wirkt: ${MAP[id]}</span>`); } }); } catch (e) { logErr('74:252', e); } return r; }; }
// Erinnerungen neu planen, sobald ein Ausflug startet oder ein Boss abgehakt wird
{ let _sig = ''; setInterval(() => { try { const sg = (S.trip ? S.trip.start : 0) + '|' + (S.foes || []).map(f => f.lastHit || '').join(','); if (sg !== _sig) { if (_sig) scheduleNotifs(); _sig = sg; } } catch (e) { logErr('74:254', e); } }, 10000); }
FAQ.push(['Welche Erinnerungen gibt es?', 'Unter Einstellungen → Erinnerungen: Quests (Tagesplan, Abend, Serien, Wochenrückblick …), Pixelmonster (Pflege, Morgen, Nacht, Ausflug, Rettung) und Alltag (Wasser, Schritte, Tagebuch, Geld, Arena, Glückstruhe, Geburtstag, zurück vom Ausflug, Fokus-Erinnerung, Arena am Abend). Jede einzeln schaltbar, jede Gruppe mit „alle aus“.']);

/* ===== v3.45: SELECT = kurze Tänze · v3.257: SELECT = zufällige Alltagsszene (DANCES bleibt nur noch als Datensatz für danceStop/_dance) ===== */
const DANCES = [['Pixel-Shuffle', [['dance', 1300], ['hop', 600], ['dance', 1300], ['spinjump', 900], ['hop', 600]]], ['Roboter', [['wave', 900], ['look', 700], ['wave', 900], ['look', 700], ['spinjump', 900], ['hop', 500]]],
  ['Twist', [['dance', 1000], ['spinjump', 900], ['dance', 1000], ['spinjump', 900], ['laugh', 900]]], ['Jubel-Sprung', [['hop', 500], ['hop', 500], ['hop', 500], ['spinjump', 900], ['laugh', 1000], ['wave', 900]]]];
let _dance = null;
function danceStop(msg) { if (!_dance) return; _dance.timers.forEach(clearTimeout); _dance = null; if (msg) toast(msg, 1500); }
/* v3.257 (Andi): Die alten SELECT-Tänze waren nie richtig eingebaut. SELECT spielt jetzt eine zufällige Alltagsszene aus dem
   Katalog (DEV_PIXEL_CONTENT, group 'alltag') – nie zweimal dieselbe hintereinander. Ausgenommen: Gute Nacht / Aufwachen
   (würden Schlafen vortäuschen). Läuft über lifeStart (Vorrang-Regel, Töne, Stopp per Tippen wie bei allen Szenen);
   ist das automatische Pixelmon-Leben ausgeschaltet, startet SELECT die Szene trotzdem direkt (pfxStart). */
const SELECT_SKIP = ['ax-gute-nacht', 'ax-aufwachen'];
function selectScenes() { return (typeof DEV_PIXEL_CONTENT !== 'undefined' ? DEV_PIXEL_CONTENT : []).filter(x => x.group === 'alltag' && x.runner === 'pfx' && typeof PFX_DEFS !== 'undefined' && PFX_DEFS[x.handler] && !SELECT_SKIP.includes(x.id)); }
function dancePlay() {
  const p = S.pet; if (!p || p.dead || p.stage === 0 || p.sleeping || p.lightOff || S.trip || S.focus || S.petPause || p.sick) { sfx('no'); return toast(p && p.sleeping ? 'Pssst – es schläft.' : p && p.sick ? 'Es fühlt sich krank – erst Medizin, dann Action.' : 'Gerade hat es keine Zeit.'); }
  danceStop(); const all = selectScenes(); let list = all.filter(x => x.id !== S.ui.selLast); if (!list.length) list = all;
  if (!list.length) { sfx('no'); return toast('Gerade fällt ihm nichts ein.'); }
  const it = pick(list); let ok = false;
  try {
    if (typeof lifeOn === 'function' && lifeOn()) ok = lifeStart(it, 2);
    else if (pfxCanRun() && !lifeBusy() && !(typeof _pfx !== 'undefined' && _pfx)) { ok = pfxStart(it.handler, {source: 'game'}); if (ok && _pfx) _pfx.lifeId = it.id; }
  } catch (e) { logErr('74:select', e); }
  if (!ok) { sfx('no'); return toast('Gerade ist schon etwas los – gleich nochmal SELECT.'); }
  S.ui.selLast = it.id; S.stats.dances = (S.stats.dances || 0) + 1; track('dance', {name: it.id});
  toast(`${esc(String(it.title || '').replace(/^\S+\s/, ''))} · SELECT für die nächste Szene`, 1800);
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ss="select"]'); if (!b || (S && S.focus)) return; e.stopImmediatePropagation(); e.preventDefault(); try { audio(); } catch (er) { logErr('74:271', er); } dancePlay(); }, true);
function danceTapStop(pt) { try { if (_dance && S.pet && onPet(pt, petPos())) { danceStop('Tanz beendet.'); anim = null; return true; } } catch (e) { logErr('74:272', e); } return false; }
try { EV_NAMES.dance = 'Tanz'; } catch (e) { logErr('74:273', e); }
ACHIEVEMENTS.push(['dance10', 'Tanzfläche', '10 Alltagsszenen per SELECT angeschaut', s => (s.stats.dances || 0) >= 10]);
FAQ.push(['Was machen START und SELECT?', 'START schaltet die Disco mit Liedern ein und aus. SELECT spielt eine zufällige Alltagsszene (Frühstück, Zähneputzen, Kaffeepause, Lesestunde, Fitness, Tanzpause, Kochen …) – jedes Drücken eine andere. Tippen aufs Pixelmonster beendet sie früher.']);

/* ===== v3.45: Besuch reagiert aufs Neigen und Schütteln ===== */
{ const _r2 = window.render; window.render = function (...a) { const r = _r2.apply(this, a); try { const v = S.visitor; if (v && lctx && S.pet && !S.pet.lightOff && mode === 'normal') { const sh = v.shook && now() - v.shook < 1500; const tilt = (typeof _tilt !== 'undefined' && now() - _tilt.t < 1500 && Math.abs(_tilt.g) > 12);
  if (sh && FRAME % 6 < 3) { P(lctx, 10, 30, '#ffe14f'); P(lctx, 14, 28, '#ffe14f'); P(lctx, 18, 31, '#ffe14f'); }
  if (sh && !v._said) { v._said = 1; setTimeout(() => { if (S.visitor) toast(`${esc(S.visitor.name)}: „Huiii – ist das ein Erdbeben?!“`, 1800); }, 200); setTimeout(() => { if (S.visitor) S.visitor._said = 0; }, 4000); }
  if (tilt && FRAME % 40 === 0 && !v._tsaid) { v._tsaid = 1; toast(`${esc(v.name)} hält sich fest – du neigst das Gerät!`, 1500); setTimeout(() => { if (S.visitor) S.visitor._tsaid = 0; }, 8000); } } } catch (e) { logErr('74:281', e); } if (typeof pfxTopLayer === 'function') pfxTopLayer(lctx); return r; }; }

/* ===== v3.47: Benutzte Items kurz in der Pixelwelt – Futter auf dem Teller, Medizin, Seifenschaum ===== */
const _wfx = [];
function worldFx(spr, cols, ms, opt = {}) { const pp = S.pet && petPos(); _wfx.push({spr, cols, until: now() + ms, x: opt.x != null ? opt.x : (pp ? clamp(pp.x + 14, 2, W - 12) : 50), y: opt.y != null ? opt.y : GROUND - 10, plate: !!opt.plate, kind: opt.kind || ''}); while (_wfx.length > 4) _wfx.shift(); }
function drawWorldFx(ctx) { const t = now(), f = FRAME; for (let i = _wfx.length - 1; i >= 0; i--) { const w = _wfx[i]; if (t > w.until) { _wfx.splice(i, 1); continue; } const fade = w.until - t < 800 && f % 4 < 2;
  if (fade) continue; if (w.plate) { R(ctx, w.x - 1, GROUND - 2, 12, 2, '#ffffff'); R(ctx, w.x, GROUND - 1, 10, 1, '#c9c9d9'); }
  if (w.kind === 'foam') { for (let k = 0; k < 6; k++) { const bx = w.x + ((k * 7 + f) % 20) - 10, by = GROUND - 4 - ((f + k * 5) % 16); P(ctx, bx, by, '#ffffff'); P(ctx, bx + 1, by, '#dff6ff'); } continue; }
  drawSpr(ctx, w.spr, w.x, w.y - (w.plate ? 2 : 0), w.cols); if (w.kind === 'med' && f % 10 < 5) P(ctx, w.x + 5, w.y - 2, '#ffffff'); } }
{ const _md = window.medicine; if (typeof _md === 'function') window.medicine = function (...a) { const wasSick = S.pet && S.pet.sick; const r = _md.apply(this, a); try { if (wasSick && S.pet && !S.pet.sick) worldFx('potion', ITEM.medizin ? ITEM.medizin.c : ['#ff5ca8', '#fff'], 5000, {kind: 'med'}); } catch (e) { logErr('74:291', e); } return r; }; }
// Nach dem Baden: Schaumblasen steigen noch kurz auf
setInterval(() => { try { const p = S && S.pet; if (!p) return; if (p._lastHyg != null && p.st.hygiene - p._lastHyg > 25 && mode === 'normal' && !pixelWorldPaused()) worldFx('', [], 4000, {kind: 'foam', x: petPos().x}); p._lastHyg = p.st.hygiene; } catch (e) { logErr('74:293', e); } }, 1500);

/* ===== v3.47: Neue Spielzeuge – Sprungfeder & Leuchtstab ===== */
SPR.spring = ["...kkkk...", "..k1111k..", "...kkkk...", "..k2222k..", "...kkkk...", "..k2222k..", "...kkkk...", "..k2222k..", ".kk3333kk.", "kkkkkkkkkk"];
SPR.glowstick = [".......kkk", ".w....k221", "......k12k", "w....k1wk.", "....k1wk..", "...k1wk...", "..k1wk...w", ".k21k.....", ".k22k.....", "..kk......"];
[{id: 'feder', name: 'Sprungfeder', price: 70, type: 'toy', spr: 'spring', c: ['#ff5ca8', '#c9c9d9', '#3fa9ff'], eff: {f: 24, e: -6}, desc: 'Boing! Hüpft wild durchs Zimmer.'},
 {id: 'leuchtstab', name: 'Leuchtstab', price: 60, type: 'toy', spr: 'glowstick', c: ['#7dff5c', '#2a2a3a'], eff: {f: 20}, desc: 'Leuchtet bunt – perfekt für die Disco.'}].forEach(o => { if (!ITEM[o.id]) { ITEMS.push(o); ITEM[o.id] = o; } });
{ const _ts2 = window.toyStep; window.toyStep = function (t, q, f) {
  if (t.id === 'feder') { q.vy = (q.vy || 0) + 0.2; q.y += q.vy; q.x += q.vx || 0; const gy = GROUND - 10; if (q.y >= gy) { q.y = gy; q.vy = -2.6 - Math.random() * 0.8; q.vx = (Math.random() - .5) * 1.6; } if (q.x < 2 || q.x > W - 12) q.vx = -(q.vx || 0); return; }
  if (t.id === 'leuchtstab') { q.y = GROUND - 10; return; }
  return _ts2(t, q, f); }; }
{ const _dt2 = window.drawToys; window.drawToys = function (ctx) { const L = (S.toysOut || []); L.forEach(t => { if (t.id === 'leuchtstab') { const it = ITEM.leuchtstab; it.c = [['#7dff5c', '#ff5ca8', '#5ce1e6', '#ffe14f'][Math.floor(FRAME / 8) % 4], '#2a2a3a']; } }); _dt2(ctx);
  try { const t = L.find(x => x.id === 'leuchtstab'); const q = t && _toyP.leuchtstab; if (q && FRAME % 8 < 4) { P(ctx, q.x + 7, q.y - 1, '#ffffff'); P(ctx, q.x + 9, q.y + 1, ITEM.leuchtstab.c[0]); } } catch (e) { logErr('74:305', e); } }; }

/* ===== v3.49: Ereignisse sauber miteinander verzahnt ===== */
// Disco nur, wenn das Pixelmonster wach, da und geschlüpft ist
{ const _dn = window.discoNext; window.discoNext = function (...a) { const p = S.pet; if (!discoOn && (!p || p.dead || p.stage === 0 || p.sleeping || p.lightOff || S.trip || S.focus || S.petPause || p.sick)) { sfx('no'); return toast(!p || p.stage === 0 ? 'Erst schlüpfen lassen!' : S.trip ? 'Es ist gerade auf Ausflug.' : p.sleeping || p.lightOff ? 'Pssst – es schläft.' : 'Gerade keine Disco möglich.'); } return _dn.apply(this, a); }; }
// Laufende Dinge passend beenden, wenn sich der Zustand ändert
setInterval(() => { try { const p = S && S.pet; if (!p) return; const gone = p.dead || S.trip || p.sleeping || p.lightOff || S.petPause;
  if (gone && discoOn) discoStop(p.sleeping || p.lightOff ? 'Disco aus – es ist eingeschlafen.' : 'Disco aus.');
  if (gone && _dance) danceStop();
  if (S.visitor && (p.dead || S.trip || S.petPause || ((p.sleeping || p.lightOff) && !S.visitor._night))) { S.visitor._night = 1; const n = S.visitor.name; setTimeout(() => { if (S.visitor && S.visitor.name === n && (S.trip || p.sleeping || p.lightOff || p.dead || S.petPause)) { S.visitor = null; save(); toast(`${esc(n)} ist leise nach Hause gegangen.`, 2000); } }, 20000); }
  if (S.focus && p.fakeCall) p.fakeCall = false; // keine Fake-Rufe im Fokus
} catch (e) { logErr('74:316', e); } }, 4000);
FAQ.push(['Was passiert mit den Bedürfnissen auf Ausflug oder im Fokus?', 'Auf Ausflug wird dein Pixelmonster unterwegs versorgt, im Fokus lernt es still mit: In beiden Fällen sinkt nichts, es gibt keine Häufchen und es wird nicht krank. Disco, Tänze und Besuch enden passend, wenn es einschläft, verreist oder du pausierst.']);

/* ===== v3.50: Android-Tasten (Zurück/Home) dauerhaft anzeigen – Einstellung ===== */
function navBarApply() { try { if (!isNativeApp()) return; const P = capP('PixelUi') || (window.Capacitor && window.Capacitor.registerPlugin ? window.Capacitor.registerPlugin('PixelUi') : null); if (P && P.setNavBar) P.setNavBar({show: !!S.settings.showNav}).catch(() => {}); } catch (e) { logErr('74:320', e); } }
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-tog="showNav"]')) setTimeout(() => { navBarApply(); toast(S.settings.showNav ? 'Android-Tasten werden angezeigt.' : 'Vollbild – Tasten per Wischen vom Rand.'); }, 50); });
hooks.after('boot', () => setTimeout(() => { try { navBarApply(); } catch (e) { logErr('navBarApply', e); } }, 500));
FAQ.push(['Kann ich die Android-Tasten (Zurück, Home) sehen?', 'Ja: Einstellungen → Gerät & Display → „Android-Tasten unten anzeigen“. Die App rückt dann darüber. Die Zurück-Taste schließt zuerst ein offenes Fenster, dann geht es zum Pixel-Reiter, erst dann wird die App verlassen.']);

/* ===== v3.50: Zurück-Taste wie in guten Apps – Schritt für Schritt zurück, Beenden erst nach zweitem Druck ===== */
let _backT = 0;
/* v3.275 (Wunsch von Andi): Die Android-Zurück-Taste geht in einem Fenster nur EINEN Schritt zurück, wenn es dort einen Weg zurück gibt –
   z. B. Einstellungen-Unterseite → Übersicht, Battle Engine → Rucksack, Teil → Rucksack, Projekt → alle Projekte. Erkannt wird:
   1. eine gemerkte Rückkehr (modalBackSet, z. B. Rucksack-Teil → Rucksack), 2. ein sichtbarer Knopf mit data-back,
   3. ein sichtbarer Zurück-Knopf im Fenster („‹ …“ oder „Zurück …“ – nicht „Zurückholen“/„Zurücksetzen“, nicht der Monats-Pfeil „‹“).
   Gibt es keinen, schließt Zurück das Fenster wie bisher. */
const BACK_RE = /^(‹\s*\p{L}|Zurück(?!holen|setzen|gesetzt)\b)/u;
function modalStepBackBtn() {
  const mb = document.getElementById('mbody'); if (!mb) return null;
  const shown = el => { for (let e = el; e && e !== mb; e = e.parentElement) if (e.hidden || (e.style && e.style.display === 'none')) return false; return true; };
  const L = [...mb.querySelectorAll('button')].filter(b => !b.disabled && shown(b));
  return L.find(b => b.hasAttribute('data-back')) || L.find(b => BACK_RE.test((b.textContent || '').trim())) || null;
}
function modalStepBack() {
  try {
    if (typeof modalBackActive === 'function' && modalBackActive()) { _modBack.fn(); return true; }
    const b = modalStepBackBtn(); if (b) { b.click(); return true; }
  } catch (e) { logErr('back:step', e); }
  return false;
}
function appBack() {
  if (typeof snkBack === 'function' && snkBack()) return;   // v3.313: Snake auf dem Gerät – Zurück beendet es
  if (typeof _cz !== 'undefined' && _cz && !_cz.restore && typeof czRestore === 'function') { czRestore('user'); return; } // v3.256: Zerstörung draußen – Zurück räumt auf (wie Antippen)
  if (typeof saverActive === 'function' && saverActive()) { saverStop(); return; }   // v3.265: Bildschirmschoner läuft – Zurück beendet ihn
  const pop = document.getElementById('pjpop'); if (pop) { pop.remove(); return; }                       // 1. Aufklapp-Menü zu
  const sb = document.querySelector('#mbody .surebox'); if (sb) { sb.remove(); return; }                     // 2. Bestätigung abbrechen
  if (typeof stkEditing !== 'undefined' && stkEditing && !$('#mod')) { stkCancel(); return; }               // 3. Sticker-Bearbeitung abbrechen
  if ($('#mod') && modalStepBack()) return;                                                                 // 4a. v3.275: im Fenster einen Schritt zurück (Unterseite → Übersicht)
  if ($('#mod')) { if (typeof modalDismiss === 'function') modalDismiss(); else closeModal(); return; }                                                                   // 4. Fenster schließen
  if (document.getElementById('btlpad') && typeof btClose === 'function') { btClose(); return; }                                       // 4c. v3.275: Battle-Engine-Pad schließen
  if (document.getElementById('pxy') && typeof pxyClose === 'function') { pxyClose(); return; }                                                           // 4d. v3.296: PXY-Konsole (Vollbild) schließen
  if (document.getElementById('rpc') && typeof rpcExit === 'function') { rpcExit(); return; }                                                                // 4b. Retro-PC (Vollbild) beenden
  if (_dance) { danceStop(); return; }
  if (mode !== 'normal') { mode = 'normal'; cleanState = null; renderView(); return; }                       // 5. Baden/Klo beenden
  if (S.ui.tab === 'quests' && S.ui.questProj) { S.ui.questProj = ''; renderView(); return; }               // 5b. v3.275: Projekt-Ansicht → alle Quests (ein Schritt)
  if (S.ui.tab !== 'pet') { resetTransientUI('pet'); S.ui.tab = 'pet'; _tabMem._restore = null; renderNav(); renderView(); window.scrollTo(0, 0); return; } // 6. zur Startseite
  if (window.scrollY > 80) { window.scrollTo({top: 0, behavior: 'smooth'}); return; }                        // 7. nach oben
  if (now() - _backT < 2000) { try { window.Capacitor.Plugins.App.minimizeApp(); } catch (e) { logErr('74:336', e); } _backT = 0; return; } // 8. zweimal = verlassen
  _backT = now(); toast('Zum Verlassen nochmal „Zurück“ drücken.', 1800);
}

