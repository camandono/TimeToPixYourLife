/* ================= BATTLE CONTROLLER (v3.298, komplett neu – Wunsch von Andi: „so einfach wie möglich, wie ein Spiel“) =================
   Ersetzt Battle Engine (Combo-Pad), Battle Controller (zwei Sticks, Fadenkreuz) und Battle Pilot. Nur draußen sinnvoll (Magischer Port offen).
   Aufruf: Rucksack-Blase 1× tippen → „Battle Controller“ (walkBagMenu unten) · Spielwiese „🎮 Pad“ · DEV-Pult → Draußen.
   - FENSTER wie bisher: an der Kopfzeile verschiebbar, Deckkraft-Regler (30–100 %), „_“ klappt ein, „✕“/Zurück schließt.
     Lage/Deckkraft bleiben in S.settings.bc (Objekt gab es schon, neue Felder über Standardwerte – kein Schema-Sprung).
   - STEUERKREUZ (bewegt das Pixelmonster über die Elemente der App – jede Fläche ist ein Knopf, eine Karte, ein Panel …):
       ▲ Springen – auf die nächste Fläche darüber, sonst ein Hüpfer auf der Stelle. ▲ nochmal in der Luft = DOPPELSPRUNG.
       ◀ ▶ gedrückt halten = laufen; am Rand springt es zur nächsten Fläche in dieser Richtung.
       ▼ in die Knie (die Taste darunter gibt nach) und eine Ebene tiefer fallen (tief = Fallschirm, wie gewohnt).
   - ANGRIFF wie im RPG: Kategorien KAMPF · MAGIE · AKTION · ITEM, darin die Einträge; der große A-Knopf führt den gewählten aus.
       KAMPF/MAGIE = vorhandene Zerstörung (CZ_DO; kleine Fassung, heilt sich selbst) gegen das nächste Element in Blickrichtung,
       dazu Laser-Alarm und Bazooka (Außen-Extras). AKTION = friedliche Beschäftigungen (walkDevGo). ITEM = Wurf (Wurf-Physik
       „fling“ wie beim Hochnehmen und Werfen) und Spielzeug zuwerfen.
       Die Schalter der Arten gelten (65-welt-arten.js): S.settings.chaos aus → KAMPF/MAGIE gesperrt, walkPeace aus → AKTION gesperrt.
   - Solange das Fenster offen ist, läuft das Pixelmonster nicht von selbst herum (o.pilot, 65-welt-ausflug.js). Tasten des Pads zählen
     nicht als „Nutzer arbeitet“ (39-vorrang.js) und lösen weder Ausweichen noch Hochnehmen aus.
   Doku: docs/12-welt-ausflug.md (Abschnitt Battle Controller). */
const BT = { sayMs: 3400, sideCool: 380, near: 70, flingVx: 360, flingVy: -540, band: 150, lineMs: 250, dblH: 44 };
const BT_CATS = [
  { id: 'kampf', name: 'KAMPF', kind: 'zerstoerung' },
  { id: 'magie', name: 'MAGIE', kind: 'zerstoerung' },
  { id: 'aktion', name: 'AKTION', kind: 'friedlich' },
  { id: 'item', name: 'ITEM', kind: 'basis' }
];
const BT_KAMPF = ['messer', 'laser', 'energie', 'bombe', 'blitz', 'feuer', 'bomber', 'wut', 'zap', 'bazooka'];   // Reihenfolge im Menü
const BT_ITEMS = [{ id: 'wurf', name: 'Wurf', run: 'item' }, { id: 'toy', name: 'Spielzeug', run: 'item' }];
const BT_KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ' ': 'atk', Enter: 'atk' };
const BT_NAMES = [['#nav button', 'Reiter'], ['.qcard', 'Quest'], ['.shopit', 'Shop'], ['.stcard', 'Karte'], ['.gamecard', 'Spiel'], ['.chip', 'Chip'], ['.pill', 'Pille'], ['.tool', 'Werkzeug'], ['.bigbtn', 'Knopf'], ['.btn', 'Knopf'], ['.act', 'Knopf'], ['.item', 'Eintrag'], ['.panel', 'Panel'], ['.device', 'Gerät']];
const _bt = { open: false, hold: 0, sideAt: 0, dbl: false, msg: '', msgT: 0, lineT: 0, line: '', touchT: 0 };

/* ---------- Einstellungen ---------- */
function btCfg() {
  const s = S.settings; if (!s.bc || typeof s.bc !== 'object') s.bc = {};
  const c = s.bc, D = { x: null, y: null, a: .92, mini: false, cat: 0, sel: {} };
  Object.keys(D).forEach(k => { if (!(k in c)) c[k] = D[k]; });
  if (!c.sel || typeof c.sel !== 'object') c.sel = {}; c.cat = Math.max(0, Math.min(BT_CATS.length - 1, c.cat | 0));
  return c;
}
function btPadTouched() { return performance.now() - _bt.touchT < 450; }

/* ---------- Menü-Einträge (aus vorhandenen Listen, nichts doppelt) ---------- */
function btShort(s) { return String(s || '').replace(/^Chaos · /, '').split(':')[0].replace(/\s*\(.*$/, '').trim(); }
function btEntries(catId) {
  const isCz = id => typeof CZ_DO !== 'undefined' && CZ_DO[id] && typeof CZ_NAMES !== 'undefined' && CZ_NAMES[id];
  const isWk = id => typeof WALK_DEV_NAMES !== 'undefined' && WALK_DEV_NAMES[id];
  const cz = id => ({ id, name: btShort(CZ_NAMES[id][1]), run: 'cz' }), wk = id => ({ id, name: btShort(WALK_DEV_NAMES[id][1]), run: 'walk' });
  const learnt = id => typeof atkOutOk !== 'function' || atkOutOk(id);   // v3.355: Lern-Attacken erst nach der Kampfschule
  if (catId === 'kampf') return BT_KAMPF.filter(id => (isCz(id) || isWk(id)) && learnt(id)).map(id => (isCz(id) ? cz(id) : wk(id)));
  if (catId === 'magie') return (typeof CZ_ACTS !== 'undefined' ? CZ_ACTS : []).filter(id => !BT_KAMPF.includes(id) && isCz(id) && learnt(id)).map(cz);
  if (catId === 'aktion') return (typeof WALK_KIND !== 'undefined' ? WALK_KIND.friedlich : []).filter(id => id !== 'scene' && isWk(id)).map(wk);
  if (catId === 'item') return BT_ITEMS.slice();
  return [];
}
function btCatOn(cat) { return !cat || cat.kind === 'basis' || typeof walkKindOn !== 'function' || walkKindOn(cat.kind); }
function btCur() {
  const c = btCfg(), cat = BT_CATS[c.cat], L = btEntries(cat.id); if (!L.length) return null;
  const i = ((c.sel[cat.id] | 0) % L.length + L.length) % L.length; return Object.assign({ cat }, L[i]);
}

/* ---------- Flächen wählen (reine Geometrie – getestet) ---------- */
const btHDist = (x, q) => x < q.x1 ? q.x1 - x : x > q.x2 ? x - q.x2 : 0;
const btFree = (o, q, x) => typeof walkSpot !== 'function' || walkSpot(o, q, Math.max(0, Math.min(q.w, x - q.x1))) != null;
/* nächste Fläche ÜBER (x, y): höchstens WALK_CFG.jumpUp höher, waagerecht höchstens BT.near daneben */
function btAbove(o, x = o.x, y = o.y) {
  const up = (typeof WALK_CFG !== 'undefined' && WALK_CFG.jumpUp) || 120;
  return o.plats.filter(q => q !== o.plat && q.y < y - 8 && y - q.y <= up && btHDist(x, q) <= BT.near && btFree(o, q, x))
    .sort((a, b) => (y - a.y + btHDist(x, a) * .5) - (y - b.y + btHDist(x, b) * .5))[0] || null;
}
/* nächste Fläche UNTER den Füßen (die eigene nicht) */
function btBelow(o) {
  const pl = o.plat;
  return o.plats.filter(q => q !== pl && (!pl || q.key !== pl.key) && q.y > o.y + 6 && btHDist(o.x, q) <= 24 && btFree(o, q, o.x)).sort((a, b) => a.y - b.y)[0] || null;
}
/* nächste Fläche in Laufrichtung (dir −1/1): erreichbar mit einem Sprung (höher bis jumpUp, Lücke bis springGap) */
function btSide(o, dir) {
  const pl = o.plat; if (!pl) return null; const up = (typeof WALK_CFG !== 'undefined' && WALK_CFG.jumpUp) || 120, far = (typeof WALK_CFG !== 'undefined' && WALK_CFG.springGap) || 230;
  return o.plats.filter(q => {
    if (q === pl || q.key === pl.key) return false; const gap = dir > 0 ? q.x1 - pl.x2 : pl.x1 - q.x2, cx = (q.x1 + q.x2) / 2;
    return (cx - o.x) * dir > 0 && gap >= -20 && gap <= far && pl.y - q.y <= up && q.y - pl.y <= 320 && btFree(o, q, dir > 0 ? q.x1 + 10 : q.x2 - 10);
  }).sort((a, b) => { const s = q => Math.max(0, dir > 0 ? q.x1 - pl.x2 : pl.x1 - q.x2) + Math.abs(q.y - pl.y) * .6; return s(a) - s(b); })[0] || null;
}
/* Angriffsziel: nächstes Element in Blickrichtung (Höhe ± BT.band), sonst das nächste überhaupt */
function btPickTarget(L, x, y, dir, rectOf) {
  let best = null, bd = 1e9, any = null, ad = 1e9;
  L.forEach(el => { const r = rectOf(el), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = Math.hypot(cx - x, cy - y);
    if (d < ad) { ad = d; any = el; } if ((cx - x) * dir > 0 && Math.abs(cy - y) <= BT.band && d < bd) { bd = d; best = el; } });
  return best || any;
}

/* ---------- Pixelmonster steuern ---------- */
function btPet() { return typeof walkOut === 'function' && walkOut() ? _wk.o : null; }
function btCan(o) { return !!(o && !o.hidden && o.plat && ['stand', 'walk'].includes(o.st) && !(typeof _cz !== 'undefined' && _cz) && !(o.modal && !o.plat.mod)); }
function btNoPet() { sfx('no'); btSay(S.walk ? 'Gleich … das Pixelmonster kommt gerade raus.' : 'Der Magische Port ist zu – öffne ihn zuerst.'); }
function btUp() {
  const o = btPet(); if (!o) return btNoPet(); const ts = performance.now();
  if (btCan(o)) {
    const q = btAbove(o); o.noChute = ts; _bt.dbl = false;
    if (q) walkJump(o, q, ts); else walkJump(o, o.plat, ts, .42, 34);   // nichts darüber: Hüpfer auf der Stelle
    S.stats.btJumps = (S.stats.btJumps || 0) + 1; return true;
  }
  if (o.st === 'jump' && o.j && !o.j.door && !_bt.dbl) {   // in der Luft: Doppelsprung (einmal pro Sprung)
    const q = btAbove(o) || walkPlat(o, o.j.key); if (!q) return false; _bt.dbl = true; o.noChute = ts;
    walkJump(o, q, ts, .5, BT.dblH); if (o.j) { o.j.t0 = ts; o.j.cr = 0; }   // keine Hocke in der Luft
    walkPuff(o, o.x, o.y, 6, ['#ffffff', '#ffe14f']); walkSnd('boing', true); S.stats.btDouble = (S.stats.btDouble || 0) + 1; return true;
  }
  return false;
}
function btDown() {
  const o = btPet(); if (!o) return btNoPet(); if (!btCan(o)) return false; const ts = performance.now(), q = btBelow(o);
  if (!q) { sfx('no'); walkAct(o, 'look', ts, 'q'); btSay('Unter dir ist keine Fläche.'); return false; }
  if (typeof walkPress === 'function' && o.plat.el) walkPress(o, o.plat.el);   // die Taste unter den Füßen gibt nach
  walkJump(o, q, ts, Math.max(.35, Math.min(.8, .35 + (q.y - o.y) / 900)), 8); S.stats.btDrops = (S.stats.btDrops || 0) + 1; return true;
}
function btWalk(o, dir, ts) {   // aus dem Takt, solange ◀/▶ gehalten wird
  if (!btCan(o)) return; const pl = o.plat, lo = Math.min(o.m * .6, pl.w / 2), hi = Math.max(pl.w - o.m * .6, pl.w / 2), next = o.off0 + dir * 28;
  o.act = null; o.after = null; o.afterAct = null;
  if (next >= lo && next <= hi && (typeof walkPathOk !== 'function' || walkPathOk(o, pl, o.off0, next))) { o.tx = next; return; }
  o.tx = null; o.wv = 0; if (ts < _bt.sideAt) return; _bt.sideAt = ts + BT.sideCool;
  const q = btSide(o, dir); if (q) { o.noChute = ts; walkJump(o, q, ts); o.dir = dir; return; }
  if (ts - (_bt.edgeSaid || 0) > 2500) { _bt.edgeSaid = ts; o.dir = dir; walkAct(o, 'look', ts, 'q'); btSay('Hier geht’s nicht weiter – ▼ fällt eine Ebene tiefer.'); }
}

/* ---------- Angreifen ---------- */
function btName(el) {
  if (!el) return ''; const hit = BT_NAMES.find(([s]) => { try { return el.matches(s); } catch (e) { return false; } });
  let t = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim(); if (t.length > 16) t = t.slice(0, 15) + '…';
  const kind = hit ? hit[1] : 'Element'; return t ? kind + ' · ' + t : kind;
}
function btAttack() {
  const o = btPet(), e = btCur(); if (!e) return; if (!o) return btNoPet(); const ts = performance.now();
  if (!btCatOn(e.cat)) { sfx('no'); return btSay(e.cat.kind === 'zerstoerung' ? 'Zerstörung ist ausgeschaltet (Einstellungen → Draußen).' : 'Friedliche Animationen sind ausgeschaltet (Einstellungen).'); }
  if (e.run === 'cz') {
    if (typeof pfxReduced === 'function' && pfxReduced()) { sfx('no'); return btSay('Bei „Animationen entfernen“ gibt es keine Angriffe.'); }
    if (typeof _cz !== 'undefined' && _cz) { if (!_cz.mini || _cz.restore) { czRestore('user'); return btSay('Erst wird alles wieder heil …'); } sfx('no'); return btSay('Noch dran – gleich wieder.'); }
    if (!btCan(o)) { sfx('no'); return btSay('Erst landen – dann angreifen.'); }
    let tg = null; try { const L = czTargets({ free: false }); tg = btPickTarget(L, o.x, o.y - o.hh / 2, o.dir || 1, taktRect); } catch (er) { logErr('bt:target', er); }
    if (!czStart(o, ts, { mini: true, only: e.id, onDone: () => btSay('✔ Wieder heil.') })) { sfx('no'); return btSay('Das geht gerade nicht – gleich nochmal.'); }
    if (tg && _cz) _cz.nextTarget = tg; S.stats.btShots = (S.stats.btShots || 0) + 1; sfx('sel');
    return btSay(e.name + '!' + (tg ? ' → ' + btName(tg) : ''));
  }
  if (e.run === 'walk') { if (typeof walkDevGo === 'function') walkDevGo(e.id); sfx('sel'); return btSay(e.name + '!'); }
  if (e.id === 'toy') { if (typeof walkToyPicker === 'function') walkToyPicker(); return; }
  if (e.id === 'wurf') {
    if (!btCan(o)) { sfx('no'); return btSay('Erst landen – dann werfen.'); }
    const d = o.dir || 1; o.plat = null; walkSet(o, 'fling', { vx: d * BT.flingVx, vy: BT.flingVy, land: 0, fallChk: 1, bn: 0, tb: 0, slide: 0 }); o.plat = null;
    walkSnd('swoosh', true); S.stats.throws = (S.stats.throws || 0) + 1; return btSay('Wurf!');
  }
}

/* ---------- Anzeige ---------- */
function btSay(t, ms) { _bt.msg = t; _bt.msgT = performance.now() + (ms || BT.sayMs); _bt.lineT = 0; btLine(); }
function btLine() {
  const el = document.querySelector('#btlpad .btline'); if (!el) return; const ts = performance.now(); if (ts < _bt.lineT) return; _bt.lineT = ts + BT.lineMs;
  const o = btPet(); let t = _bt.msg;
  if (ts > _bt.msgT) t = !o ? (S.walk ? 'Das Pixelmonster kommt …' : 'Port zu – öffne den Magischen Port.') : o.plat && o.plat.el ? 'Steht auf: ' + btName(o.plat.el) : o.st === 'jump' ? 'Sprung! ▲ = Doppelsprung' : 'In der Luft …';
  if (t !== _bt.line) { _bt.line = t; el.textContent = t; }
}
function btPadHtml() {
  const c = btCfg(), cur = btCur(), cat = BT_CATS[c.cat], L = btEntries(cat.id), si = cur ? L.findIndex(x => x.id === cur.id) : -1, on = btCatOn(cat);
  const D = (k, g, lab) => `<button type="button" class="btd ${k}" data-k="${k}" aria-label="${esc(lab)}">${g}</button>`;
  const head = `<div class="bth" data-btdrag="1"><b>⚔ BATTLE</b><input type="range" class="bta" min="0.3" max="1" step="0.05" value="${c.a}" aria-label="Deckkraft"><button type="button" data-bt="min" aria-label="${c.mini ? 'Aufklappen' : 'Einklappen'}">${c.mini ? '▢' : '_'}</button><button type="button" data-bt="x" aria-label="Schließen">✕</button></div>`;
  if (c.mini) return head;
  return head + `<div class="btbody">
    <div class="btdpad" role="group" aria-label="Steuerkreuz">${D('up', '▲', 'Hoch: springen, in der Luft Doppelsprung')}${D('left', '◀', 'Links laufen')}${D('right', '▶', 'Rechts laufen')}${D('down', '▼', 'Runter: eine Ebene tiefer fallen')}<i class="btdc"></i></div>
    <div class="btmenu${on ? '' : ' off'}">
      <div class="bttabs" role="tablist">${BT_CATS.map((k, i) => `<button type="button" role="tab" class="bttab${i === c.cat ? ' on' : ''}${btCatOn(k) ? '' : ' lock'}" data-cat="${i}" aria-selected="${i === c.cat}">${k.name}</button>`).join('')}</div>
      <div class="btlist" role="listbox" aria-label="${esc(cat.name)}">${L.map((x, i) => `<button type="button" role="option" class="btit${i === si ? ' on' : ''}" data-it="${i}" aria-selected="${i === si}">${esc(x.name)}</button>`).join('') || '<i class="btnone">leer</i>'}</div>
      ${on ? '' : `<div class="btlock">${cat.kind === 'zerstoerung' ? 'Zerstörung ist aus' : 'Friedliche Animationen sind aus'}</div>`}
    </div>
    <button type="button" class="btatk" data-k="atk" aria-label="Ausführen: ${esc(cur ? cur.name : '')}"><b>A</b><small>${esc(cur ? cur.name : '–')}</small></button>
  </div><div class="btline" aria-live="polite"></div>`;
}
function btRender() {
  const el = document.getElementById('btlpad'); if (!el) return; const c = btCfg(), sc = el.querySelector('.btlist'), top = sc ? sc.scrollTop : 0;
  el.innerHTML = btPadHtml(); el.style.opacity = c.a; el.classList.toggle('mini', !!c.mini); _bt.line = ''; _bt.lineT = 0;
  const w = el.offsetWidth || 360, h = el.offsetHeight || 220;
  if (c.x == null) { c.x = Math.max(4, Math.round((innerWidth - w) / 2)); c.y = Math.max(60, innerHeight - h - 96); }
  c.x = Math.max(0, Math.min(c.x, Math.max(0, innerWidth - w))); c.y = Math.max(0, Math.min(c.y, Math.max(0, innerHeight - (c.mini ? 40 : h) - 6)));
  el.style.left = c.x + 'px'; el.style.top = c.y + 'px';
  const ns = el.querySelector('.btlist'); if (ns) { ns.scrollTop = top; const s = ns.querySelector('.btit.on'); if (s && (s.offsetTop < ns.scrollTop || s.offsetTop + s.offsetHeight > ns.scrollTop + ns.clientHeight)) ns.scrollTop = s.offsetTop - 4; }
  btLine();
}

/* ---------- Eingabe ---------- */
function btKey(k, down) {
  if (k === 'left' || k === 'right') {
    const d = k === 'left' ? -1 : 1;
    if (down) { _bt.hold = d; _bt.sideAt = 0; const o = btPet(); if (!o) return btNoPet(); btWalk(o, d, performance.now()); }
    else if (_bt.hold === d) { _bt.hold = 0; const o = btPet(); if (o && o.st === 'walk' && o.plat) { o.tx = Math.max(0, Math.min(o.plat.w, o.off0 + d * 4)); } }
    return;
  }
  if (!down) return;
  if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) { logErr('bt:vib', e); } }
  if (k === 'up') return btUp(); if (k === 'down') return btDown(); if (k === 'atk') return btAttack();
}
function btDragStart(e) {
  const el = document.getElementById('btlpad'), c = btCfg(), x0 = e.clientX, y0 = e.clientY, cx = c.x, cy = c.y; let moved = false;
  const mv = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!moved && Math.hypot(dx, dy) < 4) return; moved = true;
    c.x = Math.max(0, Math.min(cx + dx, innerWidth - el.offsetWidth)); c.y = Math.max(0, Math.min(cy + dy, innerHeight - (c.mini ? 40 : el.offsetHeight) - 6)); el.style.left = c.x + 'px'; el.style.top = c.y + 'px'; };
  const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (moved) save(); };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); e.preventDefault();
}
function btPadDown(e) {
  _bt.touchT = performance.now();
  const b = e.target.closest('[data-k]');
  if (b) { e.preventDefault(); const k = b.dataset.k; b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (er) { logErr('bt:cap', er); }
    const off = ev => { if (ev.pointerId !== e.pointerId) return; b.classList.remove('dn'); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.removeEventListener(n, off)); btKey(k, false); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, off)); return btKey(k, true); }
  if (e.target.closest('[data-btdrag]') && !e.target.closest('button,input')) btDragStart(e);
}
function btPadClick(e) {
  _bt.touchT = performance.now(); const b = e.target.closest('button'); if (!b) return; const c = btCfg();
  if (b.dataset.k) { if (e.detail === 0) { btKey(b.dataset.k, true); btKey(b.dataset.k, false); } return; }   // Tastatur/Screenreader: Enter auf einer Taste
  if (b.dataset.cat != null) { c.cat = +b.dataset.cat; save(); sfx('sel'); return btRender(); }
  if (b.dataset.it != null) { const cat = BT_CATS[c.cat]; c.sel[cat.id] = +b.dataset.it; save(); sfx('sel'); btRender(); const x = btCur(); return x && btSay('Gewählt: ' + x.name + ' – A drücken.'); }
  const a = b.dataset.bt; if (a === 'x') return btClose(); if (a === 'min') { c.mini = !c.mini; save(); return btRender(); }
}
function btKeyDown(e) {
  if (!_bt.open || e.ctrlKey || e.metaKey || e.altKey || document.getElementById('mod')) return; const t = e.target;
  if (t && t.matches && t.matches('input, textarea, select, [contenteditable="true"]')) return; const k = BT_KEYS[e.key]; if (!k) return;
  e.preventDefault(); if (!e.repeat) btKey(k, true);
}
function btKeyUp(e) { const k = BT_KEYS[e.key]; if (k && _bt.open) btKey(k, false); }

/* ---------- Öffnen / Schließen / Takt ---------- */
function btOpen() {
  if (typeof closeModal === 'function' && document.getElementById('mod')) closeModal();
  let el = document.getElementById('btlpad');
  if (!el) {
    el = document.createElement('div'); el.id = 'btlpad'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Battle Controller'); document.body.appendChild(el);
    el.addEventListener('pointerdown', btPadDown); el.addEventListener('click', btPadClick);
    el.addEventListener('input', e => { if (e.target.classList.contains('bta')) { const c = btCfg(); c.a = +e.target.value; el.style.opacity = c.a; save(); } });
    document.addEventListener('keydown', btKeyDown); document.addEventListener('keyup', btKeyUp);
  }
  _bt.open = true; _bt.hold = 0; _bt.dbl = false; btRender(); sfx('sel'); taktAdd('bt', btTick);
  btSay(btPet() ? '▲ springen · ◀ ▶ laufen · ▼ runter · A angreifen' : 'Der Magische Port ist zu – öffne ihn zuerst.', 5000);
}
function btClose() {
  if (!_bt.open && !document.getElementById('btlpad')) return; _bt.open = false; _bt.hold = 0; taktDel('bt');
  const el = document.getElementById('btlpad'); if (el) el.remove(); document.removeEventListener('keydown', btKeyDown); document.removeEventListener('keyup', btKeyUp);
  const o = typeof _wk !== 'undefined' && _wk && _wk.o; if (o) { o.pilot = false; if (o.st === 'walk') o.tx = null; }
}
function btTick(ts) {
  if (!_bt.open) return taktDel('bt');
  const o = btPet();
  if (o) {
    o.pilot = !(typeof _wkDev !== 'undefined' && _wkDev);   // eigene Bewegung aus – außer eine gewählte AKTION läuft gerade an
    if (o.plat && ['stand', 'walk'].includes(o.st)) _bt.dbl = false;
    if (_bt.hold) btWalk(o, _bt.hold, ts);
  }
  btLine();
}
if (typeof window !== 'undefined') window.addEventListener('resize', () => { if (document.getElementById('btlpad')) btRender(); });

/* Rucksack draußen: zwei Fächer (1× Tipp auf die Rucksack-Blase, 65-welt-extras.js) */
function walkBagMenu() {   /* v3.282 Rucksack im Pixelstil · v3.298: Fach „Battle Controller“ öffnet das neue Pad */
  const body = openModal('Rucksack', `<div class="bagwin"><div class="bagflap"><i></i><b>WAS NIMMST DU RAUS?</b><i></i></div>
    <div class="bagpockets"><button class="bagpk" id="bgtoy">${ic('ball', ['#fff', '#ff5a36'], 44)}<b>SPIELZEUG</b><small>Werfen &amp; spielen</small></button>
    <button class="bagpk be" id="bgbe">${ic('gamer', ['#9b6bff', '#5ce1e6'], 44)}<b>BATTLE CONTROLLER</b><small>Springen &amp; angreifen</small></button></div></div>`);
  { const sh = body.closest('.sheet'); if (sh) sh.classList.add('bagsheet'); }
  $('#bgtoy', body).onclick = () => walkToyPicker();
  $('#bgbe', body).onclick = () => btOpen();
}
if (typeof FAQ !== 'undefined') FAQ.push(['Was ist der Battle Controller?', 'Ein kleines Spiel-Pad für draußen (Magischer Port offen): Rucksack-Blase antippen → „Battle Controller“. Mit dem Steuerkreuz bewegst du dein Pixelmonster über die App: ▲ springt (nochmal ▲ in der Luft = Doppelsprung), ◀ ▶ laufen, ▼ fällt eine Ebene tiefer. Rechts wählst du wie im Rollenspiel eine Kategorie (Kampf, Magie, Aktion, Item) und einen Eintrag – der große A-Knopf führt ihn aus. Angriffe treffen das nächste Element in Blickrichtung und heilen sich danach von selbst. Oben verschieben, Regler = Deckkraft, „_“ klappt ein.']);
