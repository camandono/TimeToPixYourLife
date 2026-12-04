/* ================= AUSSEHEN & OUTFIT ================= */
let lookDraft = null, lookSel = null, lookSelU = null; // lookSelU: gerade gewähltes Upgrade-Bild
/* v3.142: Ein Speicher-Modell für Monster UND Zimmer – jede Änderung gilt sofort (wie vorher schon Deko/Upgrades).
   lookSnap = Stand beim Öffnen des Fensters, „↺ Rückgängig“ stellt ihn komplett wieder her (auch Name, Upgrade-Plätze). */
let lookSnap = null;
const lookClone = o => JSON.parse(JSON.stringify(o || {}));
function lookLive(p) { return {pid: p.id, look: lookClone(p.look), equip: Object.assign({}, p.equip), deco: Object.assign({}, S.deco), decoPos: lookClone(S.decoPos), bg: S.settings.bg}; }
function lookCommit(p, D) { // Entwurf sofort übernehmen und speichern
  const sig = JSON.stringify([p.look, p.equip, S.settings.bg]), ds = decoSig(S.deco, S.decoPos);
  p.look = lookClone(D.look); p.equip = Object.assign({}, D.equip); S.settings.bg = D.bg; S.deco = Object.assign({}, D.deco); S.decoPos = lookClone(D.decoPos);
  if (sig !== JSON.stringify([p.look, p.equip, S.settings.bg]) || ds !== decoSig(S.deco, S.decoPos)) { try { _itemIconCache.clear(); } catch (e) { logErr('82:cache', e); } save(); }
}
const lookSig = (p, X) => JSON.stringify([X ? X.look : p.look, X ? X.equip : p.equip, X ? X.bg : S.settings.bg, X ? X.upgPos : S.upgPos || {}, X ? X.upgHide : S.upgHide || {}, X ? X.showUpg : upgShown(), X ? X.name : p.name]) + (X ? decoSig(X.deco, X.decoPos) : decoSig(S.deco, S.decoPos));
function lookChanged(p) { return !!lookSnap && lookSig(p) !== lookSig(p, lookSnap); }
let lookTab = 'monster'; // Reiter im Aussehen-Fenster: 'monster' | 'room' (wird beim Schließen zurückgesetzt)
// v3.96: Tooltip mit der Funktion eines Items (Desktop: Maus drüberfahren; auf dem Handy steht der Text direkt in der Karte)
const itemTip = id => ITEM[id] && ITEM[id].desc ? ` title="${esc(ITEM[id].desc)}"` : '';
// Upgrades im Zimmer: eine Zeile pro Upgrade mit Funktion, Sichtbarkeit (Auge) und – falls verschiebbar – Position
function upgSection() {
  const vis = UPG_VIS.filter(has), quiet = ITEMS.filter(i => i.type === 'upg' && !UPG_VIS.includes(i.id) && has(i.id));
  if (!vis.length && !quiet.length) return '';
  const all = upgShown(), pos = S.upgPos || {};
  const row = id => { const it = ITEM[id], mov = UPG_MOVABLE.includes(id), on = upgOn(id), shown = all && on;
    const note = id === 'roboter' ? 'Fährt selbst durchs Zimmer – nur ein-/ausblendbar.' : (mov ? (shown ? 'Tippe die Zeile und ziehe das Bild im Vorschaubild.' : '') : '');
    return `<div class=\"upgrow ${lookSelU === id ? 'sel' : ''} ${shown ? '' : 'off'}\" data-ur=\"${id}\"${itemTip(id)}>${icItem(id, 40)}<span class=\"ut\"><span class=\"nm\">${esc(it.name)}</span><small class=\"ud\">${esc(it.desc || '')}</small>${note ? `<small class=\"un\">${esc(note)}</small>` : ''}</span>`
      + `<span class=\"ua\"><button class=\"chip sm ${on ? 'on' : ''}\" data-ut=\"${id}\" aria-pressed=\"${on}\" title=\"${on ? 'Bild im Zimmer ausblenden' : 'Bild im Zimmer anzeigen'}\">${on ? '👁 sichtbar' : '🚫 versteckt'}</button>${pos[id] ? `<button class=\"chip sm\" data-u0=\"${id}\" title=\"Position zurücksetzen\">↺ Platz</button>` : ''}</span></div>`; };
  const inner = (vis.length ? `<p class=\"lookmini\">Upgrades wirken immer – hier bestimmst du nur, ob und wo man ihr Bild im Zimmer sieht.</p><div class=\"row wrap\" style=\"gap:6px\"><button class=\"chip ${all ? 'on' : ''}\" id=\"umaster\">${all ? 'Alle Upgrade-Bilder an' : 'Alle Upgrade-Bilder aus'}</button><button class=\"chip\" id=\"ureset\" ${Object.keys(pos).length ? '' : 'disabled'}>↺ Alle Plätze zurücksetzen</button></div>${all ? '' : '<p class=\"lookmini\">Die Bilder sind gerade komplett ausgeschaltet – die Wirkung bleibt trotzdem.</p>'}<div class=\"upglist\">${vis.map(row).join('')}</div>` : '')
    + (quiet.length ? `<h4 class=\"sub\">Wirken ohne Zimmer-Bild</h4><div class=\"upglist\">${quiet.map(i => `<div class=\"upgrow quiet\"${itemTip(i.id)}>${icItem(i.id, 40)}<span class=\"ut\"><span class=\"nm\">${esc(i.name)}</span><small class=\"ud\">${esc(i.desc || '')}</small>${typeof upgUsedToday === 'function' && upgUsedToday(i.id) ? `<small class=\"un\">Heute gewirkt: ${upgUsedToday(i.id)}×</small>` : ''}</span></div>`).join('')}</div>` : '');
  return foldSec('look_upg', 'Upgrades', vis.length + quiet.length, inner);
}
// v3.168: freier Farbwähler (Systemdialog des Handys) – gilt wie die Farbfelder sofort; „on“ = gerade ist eine eigene Farbe aktiv
const lookPicker = (id, val, on) => `<label class="swatch pick ${on ? 'on' : ''}" title="Eigene Farbe wählen"><input type="color" id="${id}" value="${/^#[0-9a-f]{6}$/i.test(val) ? val : '#888888'}" aria-label="Eigene Farbe wählen"><span>🎨</span></label>`;
/* v3.223: Filter & Sortierung im Einrichten-Fenster – Favoriten sind dieselben wie im Shop (S.shopFav, Stern) */
const LOOK_FILT = [['all', 'Alle'], ['fav', '★ Favoriten'], ['use', 'In Benutzung']], LOOK_SORT = [['shop', 'Wie im Shop'], ['az', 'A–Z'], ['rar', 'Seltenheit']];
function lookList(list, used) {
  const f = (S.ui && S.ui.lookFilt) || 'all', so = (S.ui && S.ui.lookSort) || 'shop', fav = id => typeof shopIsFav === 'function' && shopIsFav(id);
  let L = list.filter(i => f === 'fav' ? fav(i.id) : f === 'use' ? used(i.id) : true);
  const ord = new Map(list.map((i, n) => [i.id, n]));
  L = L.slice().sort((a, b) => (fav(b.id) - fav(a.id)) || (so === 'az' ? a.name.localeCompare(b.name, 'de') : so === 'rar' ? ((RAR_ORDER[b.rar] || 0) - (RAR_ORDER[a.rar] || 0)) || a.name.localeCompare(b.name, 'de') : ord.get(a.id) - ord.get(b.id)));
  return L;
}
const lookStar = id => `<span class="lfav ${typeof shopIsFav === 'function' && shopIsFav(id) ? 'on' : ''}" data-lfav="${id}" role="button" aria-label="Favorit">★</span>`;
const lookEmpty = () => `<p class="muted lfempty">${(S.ui && S.ui.lookFilt) === 'fav' ? 'Noch keine Favoriten hier – tippe den kleinen ★ an einem Teil an.' : 'Nichts in Benutzung.'}</p>`;
function lookFiltBar() { const f = (S.ui && S.ui.lookFilt) || 'all', so = (S.ui && S.ui.lookSort) || 'shop';
  return `<div class="lookfilt"><div class="lfchips">${LOOK_FILT.map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-lfilt="${k}">${n}</button>`).join('')}</div><label class="lfsort">Sortieren <select id="lfsort">${LOOK_SORT.map(([k, n]) => `<option value="${k}" ${so === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>`; }
document.addEventListener('click', e => { const st = e.target.closest && e.target.closest('[data-lfav]'); if (!st) return; e.stopPropagation(); e.preventDefault(); const on = shopFavToggle(st.dataset.lfav); sfx(on ? 'coin' : 'sel'); st.classList.toggle('on', on); if ((S.ui.lookFilt || 'all') === 'fav' && !on && typeof lookModal === 'function') lookModal(); }, true);
function lookModal(tab) {
  if (tab === 'room' || tab === 'monster') lookTab = tab; // Klick-Handler reichen Events durch: nur echte Reiter-Namen zählen
  if (S.trip && S.pet && !S.pet.dead) { sfx('no'); return toast(`✈️ ${esc(S.pet.name || 'Dein Pixelmonster')} ist gerade auf Ausflug – das geht wieder, wenn es zurück ist.`); }
  const p = S.pet; if (!p || p.stage === 0 || p.dead) return toast('Erst braucht es ein geschlüpftes Pixelmonster.');
  if (!lookSnap || lookSnap.pid !== p.id) lookSnap = Object.assign(lookLive(p), {upgPos: lookClone(S.upgPos), upgHide: lookClone(S.upgHide), showUpg: upgShown(), name: p.name});
  if (!lookDraft || lookDraft.pid !== p.id) lookDraft = lookLive(p);
  const D = lookDraft; D.decoPos = D.decoPos || {}; if (lookSel && !decoHas(D.deco, lookSel)) lookSel = null;
  lookCommit(p, D); // alles, was seit dem letzten Zeichnen geändert wurde (auch von außen, z. B. Foto-Hintergrund), ist damit gespeichert
  const isDirty = () => lookChanged(p);
  const dirty = isDirty();
  const worn = Object.values(D.equip).filter(Boolean).length;
  const body = openModal('Aussehen & Outfit', `<div class="lookstick"><div class="lookprev"><canvas id="lookcv" width="240" height="192"></canvas></div>
      <div class="looktabs" role="tablist"><button role="tab" class="${lookTab === 'monster' ? 'on' : ''}" data-ltab="monster">🐾 Monster</button><button role="tab" class="${lookTab === 'room' ? 'on' : ''}" data-ltab="room">🏠 Zimmer</button></div>
      <div class="lookauto">✓ Wird sofort gespeichert${dirty ? ' · ↺ holt den Stand vom Öffnen zurück' : ''}</div>
      <div class="lookbar"><button class="btn" id="lundo" ${dirty ? '' : 'disabled'}>↺ Rückgängig</button>${lookTab === 'monster' ? `<button class="btn" id="loff" ${worn ? '' : 'disabled'}>👕 Alles ablegen</button>` : ''}</div></div>
    ${lookTab === 'monster' ? `
    <h4 class="sub">Name</h4><input id="lname" class="lkname" value="${esc(p.name)}" maxlength="14" enterkeyhint="done">
    ${lookFoldSec('look_col', 'Körperfarbe', D.look.col || LINES[p.line].base, `<div class="row wrap">${lookPicker('lcc', D.look.col || LINES[p.line].base, D.look.col && !LOOK_COLORS.includes(D.look.col))}${LOOK_COLORS.map(c => `<button class="swatch ${D.look.col === c ? 'on' : ''}" data-lc="${c || ''}" style="background:${c || LINES[p.line].base}">${c ? '' : '★'}</button>`).join('')}</div>`)}
    ${lookFoldSec('look_eye', 'Augenfarbe', D.look.eye || '#1a1030', `<div class="row wrap">${lookPicker('lec', D.look.eye || '#1a1030', D.look.eye && !EYE_COLORS.includes(D.look.eye))}${EYE_COLORS.map(c => `<button class="swatch ${(D.look.eye || '#1a1030') === c ? 'on' : ''}" data-le="${c}" style="background:${c}"></button>`).join('')}</div>`)}
    <h4 class="sub">Muster</h4>${lookPatRow(D.look)}
    <h4 class="sub">Outfit-Teile</h4>${lookFiltBar()}
    ${ACC_SLOTS.map(sl => { const own0 = ITEMS.filter(i => i.type === sl && S.owned[i.id]); const own = lookList(own0, id => D.equip[sl] === id); if ((S.ui.lookFilt || 'all') !== 'all' && !own.length) return ''; return foldSec('look_' + sl, SLOT_NAMES[sl], own.length, own.length ? `<div class="grid4">${own.map(i => `<button class="shopit sm ${D.equip[sl] === i.id ? 'eq' : ''}" data-eq="${i.id}"${itemTip(i.id)} style="--rc:${RAR[i.rar].c}">${lookStar(i.id)}${icItem(i.id, 40)}<span class="nm">${esc(i.name)}</span></button>`).join('')}</div>` : '<p class="muted">Noch nichts – schau im Shop.</p>', D.equip[sl] ? ITEM[D.equip[sl]].name : '', (S.ui.lookFilt || 'all') !== 'all' || undefined); }).join('') || ((S.ui.lookFilt || 'all') !== 'all' ? lookEmpty() : '')}
    ` : ''}
    ${lookTab === 'room' ? `
    <div class="lookhint">${decoIds(D.deco).length || UPG_MOVABLE.some(upgVisible) ? '✋ Tippe Deko oder Upgrades im Bild an und ziehe sie, um sie zu verschieben.' : 'Hier stellst du Hintergrund, Deko und Upgrades für dein Zimmer ein.'}</div>${lookFiltBar()}
    ${(() => { /* Hintergründe immer offen starten – seit den Gratis-Pixel-Hintergründen sind es mehr als 8 */ const l0 = ITEMS.filter(i => i.type === 'bg' && S.owned[i.id]); const l = lookList(l0, id => D.bg === id); const card = i => `<button class="shopit sm ${D.bg === i.id ? 'eq' : ''}" data-bg="${i.id}"${itemTip(i.id)}>${lookStar(i.id)}${icItem(i.id, 40)}<span class="nm">${esc(i.name)}</span></button>`; const plain = (S.ui.lookFilt || 'all') === 'all' && (S.ui.lookSort || 'shop') === 'shop'; return foldSec('look_bg', 'Hintergrund', l.length, l.length ? `<div class="grid4">${plain ? bgGridHtml(l, card) : l.map(card).join('')}</div>` : lookEmpty(), ITEM[D.bg] ? ITEM[D.bg].name : '', true); })()}
    ${(() => { const l0 = ITEMS.filter(i => i.type === 'deco' && S.owned[i.id]); const l = lookList(l0, id => decoHas(D.deco, id)); return foldSec('look_deco', 'Deko', l.length, `${l.length ? `<div class="grid4">${l.map(i => `<button class="shopit sm ${decoHas(D.deco, i.id) ? 'eq' : ''}" data-dc="${i.id}"${itemTip(i.id)}>${lookStar(i.id)}${icItem(i.id, 40)}<span class="nm">${esc(i.name)}</span></button>`).join('')}</div>` : lookEmpty()}<div class="row" style="margin-top:8px"><button class="btn sm" id="dreset" ${Object.keys(D.decoPos).length ? '' : 'disabled'}>↺ Positionen zurücksetzen</button></div>`); })()}
    ${upgSection()}
    ` : ''}`,
    () => { const ch = lookChanged(p), eqCh = lookSnap && JSON.stringify(lookSnap.equip) !== JSON.stringify(p.equip); lookDraft = null; lookSnap = null; lookSel = null; lookSelU = null; lookTab = 'monster';
      if (ch) { if (eqCh) track('outfit', {n: Object.values(p.equip).filter(Boolean).length}); checkAch(); save(); anim = {type: 'happy', t0: now(), idle: true}; toast('✨ Aussehen gespeichert!'); } renderView(); });
  let fr = 0; const drawPrev = () => { const cv = $('#lookcv'); if (!cv) return; const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const off = document.createElement('canvas'); off.width = W; off.height = H; const c = off.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; drawBG(c, D.bg, fr, false); try { drawDeco(c, fr, false, D.deco, D.decoPos); } catch (e) { logErr('82:22', e); } const m = buildMonster(p.line, p.stage, {mood: 'happy', shiny: p.shiny, frame: fr, look: D.look, step: fr % 8 < 4}); drawPet(c, m, 40, GROUND - m.geo.bottom, D.equip, fr); try { UPG_MOVABLE.filter(upgVisible).forEach(id => upgDrawOne(c, id, fr, p)); } catch (e) { logErr('82:upg', e); } LCD_MODE = old; ctx.drawImage(off, 0, 0, 240, 192);
    if (lookSelU && upgVisible(lookSelU)) { const q = upgPlace(lookSelU), k = 240 / W, rx = (q.x - 1) * k, ry = (q.y - 1) * k, rw = 12 * k, rh = 12 * k; ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeRect(rx, ry, rw, rh); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -(fr % 9); ctx.strokeRect(rx, ry, rw, rh); ctx.restore(); }
    if (lookSel && decoHas(D.deco, lookSel)) { const id = lookSel, bd = decoBounds(id), o = decoOff(id, D.deco, D.decoPos), k = 240 / W; const rx = (bd.x0 + o.dx - 1) * k, ry = (bd.y0 + o.dy - 1) * k, rw = (bd.x1 - bd.x0 + 3) * k, rh = (bd.y1 - bd.y0 + 3) * k; ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeRect(rx, ry, rw, rh); ctx.lineWidth = 1.5; ctx.strokeStyle = '#fff'; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -(fr % 9); ctx.strokeRect(rx, ry, rw, rh); ctx.restore(); } };
  clearInterval(window._lookIv); window._lookIv = setInterval(() => { fr++; if (!$('#lookcv')) return clearInterval(window._lookIv); drawPrev(); }, 150); drawPrev();
  const re = () => { sfx('sel'); lookModal(); };
  // v3.67: Deko-Auswahl und -Position werden sofort gespeichert (nicht erst mit „Outfit speichern“)
  const persistDeco = () => { S.deco = Object.assign({}, D.deco); S.decoPos = JSON.parse(JSON.stringify(D.decoPos || {})); save(); };
  // Drag & Drop: Deko im Vorschaubild verschieben
  const syncBar = () => { const d = isDirty(), un = $('#lundo'); if (un) un.disabled = !d; const rs = $('#dreset'); if (rs) rs.disabled = !Object.keys(D.decoPos).length; const ru = $('#ureset'); if (ru) ru.disabled = !Object.keys(S.upgPos || {}).length; };
  const lcv = $('#lookcv', body);
  if (lcv) {
    lcv.style.touchAction = 'none'; lcv.style.cursor = 'grab'; let drag = null;
    const toPx = e => { const r = lcv.getBoundingClientRect(); return {x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H}; };
    const hitSlot = pt => { const order = decoIds(D.deco).reverse(), offs = decoOffs(D.deco, D.decoPos); // oberste Ebene zuerst
      if (lookSel && order.includes(lookSel)) { order.splice(order.indexOf(lookSel), 1); order.unshift(lookSel); } // v3.161: die gerade ausgewählte Deko gewinnt bei Überlappung – sonst erwischte man die andere und die bewegte sich
      for (const id of order) { const o = offs[id], b = drawDecoItem(null, id, fr, false); // 1) echter Pixel-Treffer (mit 2 px Toleranz)
        for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) if (b.has(Math.round(pt.x) - o.dx + dx, Math.round(pt.y) - o.dy + dy)) return id; }
      for (const id of order) { const bd = decoBounds(id), o = offs[id]; // 2) sonst Umriss-Rechteck
        if (pt.x >= bd.x0 + o.dx - 2 && pt.x <= bd.x1 + o.dx + 2 && pt.y >= bd.y0 + o.dy - 2 && pt.y <= bd.y1 + o.dy + 2) return id; }
      return null; };
    const hitUpg = pt => { for (const id of UPG_MOVABLE.filter(upgVisible).reverse()) { const q = upgPlace(id); if (pt.x >= q.x - 2 && pt.x <= q.x + 12 && pt.y >= q.y - 2 && pt.y <= q.y + 12) return id; } return null; }; // oberstes Upgrade zuerst
    lcv.addEventListener('pointerdown', e => { const pt = toPx(e), uid0 = hitUpg(pt);
      if (uid0) { e.preventDefault(); lookSelU = uid0; lookSel = null; const q = upgPlace(uid0); drag = {up: true, id: uid0, sx: pt.x, sy: pt.y, o: {x: q.x, y: q.y}, moved: false};
        try { lcv.setPointerCapture(e.pointerId); } catch (er) { logErr('82:upg43', er); } lcv.style.cursor = 'grabbing'; sfx('sel'); syncUpg(); drawPrev(); return; }
      const hid = hitSlot(pt); if (!hid) { if (lookSel || lookSelU) { lookSel = null; lookSelU = null; drawPrev(); } return; } lookSelU = null;
      e.preventDefault(); const id = hid; lookSel = id; drag = {sl: id, id, sx: pt.x, sy: pt.y, o: decoOff(id, D.deco, D.decoPos), moved: false};
      try { lcv.setPointerCapture(e.pointerId); } catch (er) { logErr('82:43', er); } lcv.style.cursor = 'grabbing'; sfx('sel'); drawPrev(); });
    lcv.addEventListener('pointermove', e => { if (!drag) return; e.preventDefault();
      if (drag.up) { const pt = toPx(e), c = upgClamp(drag.o.x + (pt.x - drag.sx), drag.o.y + (pt.y - drag.sy)); if (c.x !== drag.o.x || c.y !== drag.o.y) drag.moved = true; if (drag.moved) { S.upgPos = S.upgPos || {}; S.upgPos[drag.id] = c; } drawPrev(); return; }
      const pt = toPx(e), c = decoClamp(drag.id, drag.o.dx + (pt.x - drag.sx), drag.o.dy + (pt.y - drag.sy));
      if (!drag.moved && (c.dx !== drag.o.dx || c.dy !== drag.o.dy)) { drag.moved = true; decoFreeze(D.deco, D.decoPos, drag.id); } D.decoPos[drag.sl] = c; drawPrev(); });
    const end = () => { if (!drag) return; const d = drag; drag = null; lcv.style.cursor = 'grab'; if (d.moved) { if (d.up) save(); else persistDeco(); sfx('ok'); } drawPrev(); syncBar(); };
    lcv.addEventListener('pointerup', end); lcv.addEventListener('pointercancel', end);
  }
  function syncUpg() { body.querySelectorAll('.upgrow[data-ur]').forEach(x => x.classList.toggle('sel', x.dataset.ur === lookSelU)); }
  body.querySelectorAll('[data-ut]').forEach(b => b.onclick = e => { e.stopPropagation(); const id = b.dataset.ut; S.upgHide = S.upgHide || {}; if (S.upgHide[id]) delete S.upgHide[id]; else S.upgHide[id] = true; if (lookSelU === id) lookSelU = null; save(); re(); });
  body.querySelectorAll('[data-u0]').forEach(b => b.onclick = e => { e.stopPropagation(); if (S.upgPos) delete S.upgPos[b.dataset.u0]; save(); sfx('sel'); re(); });
  body.querySelectorAll('.upgrow[data-ur]').forEach(r => r.onclick = () => { const id = r.dataset.ur; if (!UPG_MOVABLE.includes(id) || !upgVisible(id)) return; lookSelU = lookSelU === id ? null : id; lookSel = null; sfx('sel'); syncUpg(); drawPrev(); });
  const um = $('#umaster', body); if (um) um.onclick = () => { S.settings.showUpg = !upgShown(); lookSelU = null; save(); re(); };
  const ures = $('#ureset', body); if (ures) ures.onclick = () => { S.upgPos = {}; lookSelU = null; save(); sfx('sel'); lookModal(); };
  const dres = $('#dreset', body); if (dres) dres.onclick = () => { D.decoPos = {}; persistDeco(); sfx('sel'); lookModal(); };
  const lcc = $('#lcc', body); if (lcc) lcc.onchange = () => { D.look.col = lcc.value; re(); };
  const lec = $('#lec', body); if (lec) lec.onchange = () => { D.look.eye = lec.value; re(); };
  body.querySelectorAll('[data-lc]').forEach(b => b.onclick = () => { D.look.col = b.dataset.lc || null; re(); });
  body.querySelectorAll('[data-le]').forEach(b => b.onclick = () => { D.look.eye = b.dataset.le; re(); });
  body.querySelectorAll('[data-lp]').forEach(b => b.onclick = () => { D.look.pat = b.dataset.lp; re(); });
  const lbl = $('#lblush', body); if (lbl) lbl.onclick = () => { D.look.blush = D.look.blush === false; re(); };
  const lnm = $('#lname', body); if (lnm) { const saveName = () => { const v = lnm.value.trim(); if (!v || v === p.name) { lnm.value = p.name; return; } p.name = v; save(); renderTop(); syncBar(); toast('Name gespeichert.'); }; lnm.onchange = saveName; lnm.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); lnm.blur(); } }; }
  body.querySelectorAll('[data-lfilt]').forEach(b => b.onclick = () => { S.ui.lookFilt = b.dataset.lfilt; save(); re(); });
  { const ls = $('#lfsort', body); if (ls) ls.onchange = () => { S.ui.lookSort = ls.value; save(); re(); }; }
  body.querySelectorAll('[data-ltab]').forEach(b => b.onclick = () => { if (lookTab === b.dataset.ltab) return; lookTab = b.dataset.ltab; lookSel = null; lookSelU = null; sfx('sel'); lookModal(); });
  body.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { const it = ITEM[b.dataset.eq]; D.equip[it.type] = D.equip[it.type] === it.id ? null : it.id; if (D.equip[it.type]) equipExclusive(D.equip, it.type, it.id); re(); });
  body.querySelectorAll('[data-bg]').forEach(b => b.onclick = () => { D.bg = b.dataset.bg; re(); });
  body.querySelectorAll('[data-dc]').forEach(b => b.onclick = () => { const it = ITEM[b.dataset.dc], on = decoToggle(D.deco, D.decoPos, it.id); lookSel = on ? it.id : (lookSel === it.id ? null : lookSel); persistDeco(); re(); });
  const lo = $('#loff', body); if (lo) lo.onclick = () => { Object.keys(D.equip).forEach(k => D.equip[k] = null); re(); };
  $('#lundo', body).onclick = () => { const X = lookSnap; if (!X) return; p.look = lookClone(X.look); p.equip = Object.assign({}, X.equip); p.name = X.name; S.settings.bg = X.bg; S.deco = Object.assign({}, X.deco); S.decoPos = lookClone(X.decoPos);
    S.upgPos = lookClone(X.upgPos); S.upgHide = lookClone(X.upgHide); S.settings.showUpg = X.showUpg; lookDraft = null; lookSel = null; lookSelU = null; try { _itemIconCache.clear(); } catch (e) { logErr('82:undo', e); } save(); renderTop(); sfx('ok'); toast('↺ Alles wie beim Öffnen.'); lookModal(); };
}
// Einklappbarer Abschnitt (Zustand wird gemerkt)
// defOpen: Standard, solange der Nutzer nicht selbst auf-/zugeklappt hat (ohne Angabe: offen bis FOLD_MANY_SHOP Einträge). v3.257: Zustand nur für heute (40-klappen.js)
/* v3.282 (Andi): Farbauswahl einklappbar – Kopf zeigt die aktuelle Farbe; gleiche Optik wie die Outfit-Bereiche (.fsec) */
function lookFoldSec(key, title, cur, inner) {
  const open = foldGet(key, false);
  return `<div class="fsec lkfold ${open ? 'open' : ''}"><button class="fhead" data-fold="${key}"><b>${title}</b><i class="lkdot" style="background:${esc(cur || '#1a1030')}"></i><em>${open ? '▾' : '▸'}</em></button><div class="fbody">${inner}</div></div>`;
}
/* v3.282: Muster + Wangen in EINER Reihe (Schlüpfen und Aussehen gleich beschriftet) */
function lookPatRow(look) {
  return `<div class="lkpat">${Object.entries(PATTERNS).map(([k, n]) => `<button class="chip ${(look.pat || 'none') === k ? 'on' : ''}" data-lp="${k}">${n}</button>`).join('')}<button class="chip ${look.blush !== false ? 'on' : ''}" id="lblush">Wangen</button></div>`;
}
function foldSec(key, title, count, inner, sub = '', defOpen = count <= FOLD_MANY_SHOP) {
  const open = foldGet(key, defOpen);
  return `<div class="fsec ${open ? 'open' : ''}"><button class="fhead" data-fold="${key}"><b>${title}</b><span class="fcnt">${count}</span>${sub ? `<small>${esc(sub)}</small>` : ''}<em>${open ? '▾' : '▸'}</em></button><div class="fbody">${inner}</div></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fold]'); if (!b) return; // Quest-Kategorien haben data-folded und eigenen Handler in bindQuests() – überspringen
  if (b.hasAttribute('data-folded')) return; const k = b.dataset.fold; const sec = b.closest('.fsec') || b.closest('.catsec'); if (!sec) return; const isFsec = sec.classList.contains('fsec'); const isCatsec = sec.classList.contains('catsec'); const now0 = isFsec ? sec.classList.contains('open') : sec.getAttribute('data-folded') === '0'; const next = !now0; const foldKey = isCatsec ? 'q_' + k : k; foldSet(foldKey, next); if (isFsec) sec.classList.toggle('open', next); if (isCatsec) { sec.setAttribute('data-folded', next ? '0' : '1'); sec.querySelector('.cathead em').textContent = next ? '▾' : '▸'; let body = sec.querySelector('.catbody'); if (next && !body) { body = document.createElement('div'); body.className = 'catbody'; sec.appendChild(body); } } sfx('sel');
  // Auto-Trigger: ersten Bereich mit vielen Einträgen automatisch öffnen (nur einmal pro Sitzung)
  if (next && !sec.dataset.autoTriggered) { const content = sec.querySelector(isFsec ? '.fbody' : '.catbody'); if (content && content.children.length > 8) { sec.dataset.autoTriggered = '1'; sec.classList.add('auto-open'); setTimeout(() => sec.classList.remove('auto-open'), 400); } }
  // Nur noch Callback ausführen, kein vollständiger Neuaufbau
  if (typeof b._re === 'function') b._re(); });

