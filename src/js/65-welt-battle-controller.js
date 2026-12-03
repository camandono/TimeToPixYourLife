/* ================= BATTLE CONTROLLER (v3.291) – ersetzt die Battle Engine komplett =================
   Ein schwebendes Gamepad über der App (nur draußen, wenn das Magische Tor offen und das Pixelmonster unterwegs ist).
   Aufruf: Rucksack-Blase 1× tippen → „Battle Controller“ (walkBagMenu unten) · Spielwiese · DEV-Pult → Draußen.
   - Fenster wie bisher: an der Kopfzeile verschiebbar, Deckkraft per Regler (30–100 %), „_“ klappt ein, „✕“ schließt, Lage bleibt gemerkt.
   - Form: N64/Retro-Controller mit ZWEI Analogsticks. Alles läuft über EIN Eingabe-Modell: _bc.L / _bc.R (Stick-Achsen −1…1) und bcPress(taste).
     Touch, Maus und ein echtes Bluetooth-Gamepad (Gamepad-API, bcPoll) füttern dasselbe Modell – es gibt keine zweite Logik.
   - Belegung (steht auch als Hinweis-Leiste unter dem Pad, „?“ blendet sie aus; Tasten antippen zeigt den langen Hinweis):
       L-Stick  Pixelmonster laufen lassen · ruckartig hoch/runter oder am Rand weiterschieben = springen
       Steuerkreuz  gezielt von Fläche zu Fläche springen (Knopf → Knopf → Karte …)
       R-Stick  Fadenkreuz („Zielrohr“) frei über den ganzen Bildschirm
       A Feuer · B Alles heil · X Drücken (löst den Knopf aus, auf dem es steht) · Y Waffen-Klasse (leicht/mittel/schwer)
       LB/RB vorige/nächste Waffe · LT/RT Fadenkreuz springt auf das vorige/nächste Ziel · SELECT Hinweise · START Tor/Rucksack
   - Tiefer Fall oder tiefer Sprung = Fallschirm (immer, solange der Controller offen ist: o.pilot, 65-welt-ausflug.js).
   - Die Steuerung selbst (Laufen, Springen, Drücken, Zielen, Feuern) steht in 65-welt-battle-pilot.js, dieses Modul ist nur Oberfläche + Eingabe.
   - Berührungen des Pads zählen NICHT als „Nutzer arbeitet“ (39-vorrang.js, bcIsPad) und nie als Ausweichen/Hochnehmen (65-welt-ausflug.js).
   Doku: docs/12-welt-ausflug.md (Abschnitt Battle Controller) */
const BC = { dead: .16, aimSpeed: 640, hopCool: 380, queueMax: 3, msgMs: 3600, tipMs: 7000, gap: 14 };
const BC_CLASSES = [['LEICHT', 'small'], ['MITTEL', 'mid'], ['SCHWER', 'big']];
const BC_HELP = {
  L: 'L-STICK · Pixelmonster laufen lassen. Ruckartig hoch/runter oder am Rand weiterschieben = springen.',
  R: 'R-STICK · Fadenkreuz über den Bildschirm bewegen. Rot = Ziel erfasst.',
  UP: 'KREUZ · springt zur Fläche über dir.', DOWN: 'KREUZ · springt nach unten (tief = Fallschirm).', LEFT: 'KREUZ · springt zur Fläche links.', RIGHT: 'KREUZ · springt zur Fläche rechts.',
  A: 'A · FEUER – die gewählte Waffe aufs Fadenkreuz.', B: 'B · ALLES HEIL – bricht ab und macht den Bildschirm sofort wieder ganz.',
  X: 'X · DRÜCKEN – drückt den Knopf, auf dem dein Pixelmonster gerade steht.', Y: 'Y · KLASSE – Waffen-Klasse wechseln: leicht · mittel · schwer.',
  LB: 'LB · vorige Waffe', RB: 'RB · nächste Waffe', LT: 'LT · Fadenkreuz springt aufs vorige Ziel', RT: 'RT · Fadenkreuz springt aufs nächste Ziel',
  SEL: 'SELECT · Tasten-Hinweise ein/aus', START: 'START · Tor öffnen – oder (wenn offen) Rucksack mit Spielzeug'
};
const BC_LEGEND = [['A', 'Feuer', 'a'], ['B', 'Heil', 'b'], ['X', 'Drücken', 'x'], ['Y', 'Klasse', 'y'], ['LB', '◀ Waffe', 's'], ['RB', 'Waffe ▶', 's'], ['LT', '◀ Ziel', 's'], ['RT', 'Ziel ▶', 's'], ['L', 'Laufen', 't'], ['R', 'Zielen', 't'], ['✛', 'Springen', 'd']];
const BC_TIPS = ['Linker Stick: laufen – ruckartig nach oben = Sprung.', 'Steuerkreuz: von Knopf zu Knopf springen.', 'Rechter Stick: Fadenkreuz. Rot = Treffer möglich.', 'A feuert, LB/RB wechseln die Waffe.', 'X drückt den Knopf, auf dem du stehst.', 'Y wechselt leicht · mittel · schwer.', 'Tief gefallen? Der Fallschirm öffnet sich von allein.', 'B macht alles sofort wieder heil.'];
// Zeichenfläche des Pads: 340 × 200 – alle Elemente sitzen in diesen Einheiten (bcBox rechnet in Prozent um, das Pad skaliert frei)
const bcBox = (cx, cy, w, h) => `left:${((cx - w / 2) / 3.4).toFixed(2)}%;top:${((cy - h / 2) / 2).toFixed(2)}%;width:${(w / 3.4).toFixed(2)}%;height:${(h / 2).toFixed(2)}%`;
const _bc = {
  open: false, last: 0, msg: '', msgT: 0, tipI: 0, tipT: 0, sig: '', lineSig: '',
  L: { x: 0, y: 0, id: null }, R: { x: 0, y: 0, id: null },   // Stick-Achsen (−1…1); id = Finger, der den Stick hält
  aim: { x: 0, y: 0, el: null, name: '', t: 0, cv: null },    // Fadenkreuz (Pilot-Modul)
  hopAt: 0, hopQ: null, fireQ: null, flick: false, gp: null, gpB: {}
};
function bcIsOpen() { return _bc.open; }
function bcIsPad(e) { return !!(e && e.target && e.target.closest && e.target.closest('#bcpad')); }
function bcCfg() {
  const s = S.settings; if (!s.bc || typeof s.bc !== 'object') { const o = s.bePad && typeof s.bePad === 'object' ? s.bePad : {}; s.bc = { x: o.x == null ? null : o.x, y: o.y == null ? null : o.y, a: o.a || .92, mini: !!o.mini }; delete s.bePad; }   // alte Lage/Deckkraft der Battle Engine übernehmen
  const c = s.bc, D = { x: null, y: null, a: .92, mini: false, hints: true, cls: 0, wi: [0, 0, 0] };
  Object.keys(D).forEach(k => { if (!(k in c)) c[k] = D[k]; }); if (!Array.isArray(c.wi) || c.wi.length !== 3) c.wi = [0, 0, 0]; c.cls = clamp(c.cls | 0, 0, 2);
  return c;
}

/* ---------- Waffen: alle Zerstörungs-Aktionen (CZ_ACTS), nach Größe in drei Klassen (CZ_SIZE, 65-welt-zerstoerung.js) ---------- */
function bcWeapons(cls) { const k = BC_CLASSES[cls == null ? bcCfg().cls : cls][1]; return (typeof CZ_ACTS !== 'undefined' ? CZ_ACTS : []).filter(id => typeof CZ_DO !== 'undefined' && CZ_DO[id] && czActSize(id) === k); }
function bcWeapon() { const c = bcCfg(), L = bcWeapons(c.cls); return L.length ? L[((c.wi[c.cls] % L.length) + L.length) % L.length] : null; }
function bcShort(id) { const n = typeof CZ_NAMES !== 'undefined' ? CZ_NAMES[id] : null; return n ? String(n[1]).replace(/^Chaos · /, '').split(':')[0].replace(/\s*\(.*$/, '') : id; }
function bcCycle(d) { const c = bcCfg(), L = bcWeapons(c.cls); if (!L.length) return; c.wi[c.cls] = (c.wi[c.cls] + d + L.length * 4) % L.length; save(); sfx('sel'); bcLcd(); bcSay(BC_HELP[d < 0 ? 'LB' : 'RB'].split(' · ')[0] + ' · ' + bcShort(bcWeapon())); }
function bcClass(d) { const c = bcCfg(); c.cls = (c.cls + d + 3) % 3; save(); sfx('sel'); bcLcd(); bcSay('Klasse ' + BC_CLASSES[c.cls][0] + ' · ' + bcWeapons(c.cls).length + ' Waffen'); }
function bcList() { return bcWeapons(0).concat(bcWeapons(1), bcWeapons(2)).map(id => ({ id, ico: CZ_NAMES[id][0], name: bcShort(id) })); }   // für das DEV-Pult (Anzahl)

/* ---------- Hinweise ---------- */
function bcSay(t, ms) { _bc.msg = t; _bc.msgT = performance.now() + (ms || BC.msgMs); bcLine(); }
function bcLine() {
  const el = document.querySelector('#bcpad .bcline'); if (!el) return; const ts = performance.now();
  if (ts > _bc.msgT && ts > _bc.tipT) { _bc.tipI = (_bc.tipI + 1) % BC_TIPS.length; _bc.tipT = ts + BC.tipMs; }
  const t = ts < _bc.msgT ? _bc.msg : BC_TIPS[_bc.tipI]; if (t !== _bc.lineSig) { _bc.lineSig = t; el.textContent = t; el.classList.toggle('tip', ts >= _bc.msgT); }
}
function bcHaptic() { if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) { logErr('bc:vib', e); } } }

/* ---------- Oberfläche: N64/Retro-Controller-Form ---------- */
function bcPadHtml() {
  const c = bcCfg(), k = (key, x, y, w, h, cls, txt) => `<button type="button" class="bck ${cls}" data-k="${key}" aria-label="${esc(BC_HELP[key])}" style="${bcBox(x, y, w, h)}">${txt}</button>`;
  // N64-Controller-Silhouette: breiter Mittelteil, drei Griffe (links, Mitte, rechts), analogstick links, C-Stick rechts
  const shell = '<svg class="bcshell" viewBox="0 0 340 200" aria-hidden="true"><path class="bcbody" d="M22 34C52 22 108 22 128 34L212 34C232 22 288 22 318 34C334 60 337 120 329 160C323 190 300 197 276 195C250 193 232 176 214 158C198 144 184 142 170 142C156 142 142 144 126 158C108 176 90 193 64 195C40 197 17 190 11 160C3 120 6 60 22 34Z"/><path class="bcshine" d="M36 38C66 29 110 29 126 38L214 38C230 29 274 29 304 38"/><rect class="bcwell" x="122" y="48" width="96" height="54" rx="6"/></svg>';
  const sticks = [['L', 70, 100], ['R', 270, 140]].map(([w, x, y]) => `<div class="bcstick" data-s="${w}" role="slider" aria-label="${esc(BC_HELP[w])}" style="${bcBox(x, y, 66, 66)}"><i class="bcbase"></i><i class="bccap"><b>${w}</b></i></div>`).join('');
  const dpad = `<i class="bcdp" style="${bcBox(124, 138, 48, 48)}"></i>` + [['UP', 124, 122, '▲'], ['DOWN', 124, 154, '▼'], ['LEFT', 108, 138, '◀'], ['RIGHT', 140, 138, '▶']].map(([n, x, y, g]) => k(n, x, y, 18, 18, 'bcd', g)).join('');
  const face = [['A', 280, 90, 'a'], ['B', 305, 65, 'b'], ['X', 255, 65, 'x'], ['Y', 280, 40, 'y']].map(([n, x, y, cl]) => k(n, x, y, 29, 29, 'bcf ' + cl, n)).join('');
  const top = [['LT', 25, 11, 50], ['LB', 85, 11, 52], ['RB', 248, 11, 52], ['RT', 308, 11, 50]].map(([n, x, y, w]) => k(n, x, y, w, 17, 'bcs', n)).join('');
  const mid = k('SEL', 150, 42, 30, 10, 'bcm', 'SEL') + k('START', 190, 42, 30, 10, 'bcm', 'START');
  const lcd = `<div class="bclcd" style="${bcBox(170, 75, 92, 50)}"><span class="bcw"></span><span class="bcc"></span><span class="bct"></span></div>`;
  const legend = c.hints ? '<div class="bcleg" aria-label="Tasten-Übersicht">' + BC_LEGEND.map(([n, t, cl]) => `<span class="bcl"><b class="${cl}">${n}</b>${esc(t)}</span>`).join('') + '</div>' : '';
  return `<div class="bch" data-bcdrag="1"><b>🎮 BATTLE CONTROLLER</b><input type="range" class="bca" min="0.3" max="1" step="0.05" value="${c.a}" aria-label="Deckkraft"><button type="button" data-bc="hints" class="${c.hints ? 'on' : ''}" aria-label="Tasten-Hinweise ein/aus">?</button><button type="button" data-bc="min" aria-label="Einklappen">${c.mini ? '▢' : '_'}</button><button type="button" data-bc="x" aria-label="Schließen">✕</button></div>` +
    (c.mini ? '' : `<div class="bcbody2"><div class="bcgrid">${shell}${top}${mid}${lcd}${sticks}${dpad}${face}</div><div class="bcline" aria-live="polite"></div>${legend}</div>`);
}
function bcRender() {
  const el = document.getElementById('bcpad'); if (!el) return; const c = bcCfg();
  el.innerHTML = bcPadHtml(); el.style.opacity = c.a; el.classList.toggle('mini', !!c.mini); _bc.sig = ''; _bc.lineSig = '';
  const w = el.offsetWidth || 360, h = el.offsetHeight || 300;
  if (c.x == null) { c.x = Math.max(4, Math.round((innerWidth - w) / 2)); c.y = Math.max(60, innerHeight - h - 96); }
  c.x = clamp(c.x, 0, Math.max(0, innerWidth - w)); c.y = clamp(c.y, 0, Math.max(0, innerHeight - (c.mini ? 40 : h) - 6)); el.style.left = c.x + 'px'; el.style.top = c.y + 'px';
  bcLcd(); bcLine();
}
// Mitte des Pads: gewählte Waffe, Klasse, Ziel unter dem Fadenkreuz (nur bei Änderung neu schreiben)
function bcLcd() {
  const el = document.querySelector('#bcpad .bclcd'); if (!el) return; const c = bcCfg(), out = typeof walkOut === 'function' && walkOut(), id = bcWeapon(), L = bcWeapons(c.cls), A = _bc.aim;
  const w = out ? (id ? CZ_NAMES[id][0] + ' ' + bcShort(id) : '—') : '🌀 TOR ZU', cl = out ? BC_CLASSES[c.cls][0] + ' ' + ((c.wi[c.cls] % Math.max(1, L.length)) + 1) + '/' + L.length : 'START drücken', t = out ? (A.el ? '🎯 ' + A.name : 'kein Ziel') : '';
  const sig = w + '|' + cl + '|' + t + '|' + (A.el ? 1 : 0); if (sig === _bc.sig) return; _bc.sig = sig;
  el.querySelector('.bcw').textContent = w; el.querySelector('.bcc').textContent = cl; const te = el.querySelector('.bct'); te.textContent = t; te.classList.toggle('hit', !!A.el);
}
function bcCap(which) { const S0 = _bc[which], el = document.querySelector(`#bcpad .bcstick[data-s="${which}"]`), cap = el && el.querySelector('.bccap'); if (!cap) return; const r = el.offsetWidth * .3; cap.style.transform = `translate(${(S0.x * r).toFixed(1)}px,${(S0.y * r).toFixed(1)}px)`; }

/* ---------- Eingabe: Touch/Maus → Stick-Achsen und Tasten ---------- */
function bcStickDown(e, el) {
  const which = el.dataset.s, S0 = _bc[which]; if (S0.id != null) return; e.preventDefault();
  try { el.setPointerCapture(e.pointerId); } catch (er) { logErr('bc:capture', er); }
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width * .34; S0.id = e.pointerId;
  const mv = ev => { if (ev.pointerId !== S0.id) return; const dx = ev.clientX - cx, dy = ev.clientY - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / R); S0.x = dx / d * k; S0.y = dy / d * k; bcCap(which); };
  const up = ev => { if (ev.pointerId !== S0.id) return; el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); S0.id = null; S0.x = 0; S0.y = 0; bcCap(which); };
  el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); mv(e); bcSay(BC_HELP[which], 4200);
}
function bcKeyDown(key, btn) {
  btn.classList.add('on'); const off = () => { btn.classList.remove('on'); window.removeEventListener('pointerup', off); window.removeEventListener('pointercancel', off); };
  window.addEventListener('pointerup', off); window.addEventListener('pointercancel', off);
  bcSay(BC_HELP[key], 4200); bcPress(key);
}
function bcPress(key) {
  bcHaptic();
  switch (key) {
    case 'A': return bcFire();
    case 'B': return bcHeal();
    case 'X': return bcPush();
    case 'Y': return bcClass(1);
    case 'LB': return bcCycle(-1);
    case 'RB': return bcCycle(1);
    case 'LT': return bcAimStep(-1);
    case 'RT': return bcAimStep(1);
    case 'UP': case 'DOWN': case 'LEFT': case 'RIGHT': return bcHop(BC_DIRS[key][0], BC_DIRS[key][1]);
    case 'SEL': { const c = bcCfg(); c.hints = !c.hints; save(); return bcRender(); }
    case 'START': return bcStart();
  }
}
function bcDragStart(e) {
  const el = document.getElementById('bcpad'), c = bcCfg(), x0 = e.clientX, y0 = e.clientY, cx = c.x, cy = c.y; let moved = false;
  const mv = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!moved && Math.hypot(dx, dy) < 4) return; moved = true; c.x = clamp(cx + dx, 0, Math.max(0, innerWidth - el.offsetWidth)); c.y = clamp(cy + dy, 0, Math.max(0, innerHeight - (c.mini ? 40 : el.offsetHeight) - 6)); el.style.left = c.x + 'px'; el.style.top = c.y + 'px'; };
  const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (moved) save(); };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); e.preventDefault();
}
function bcPadDown(e) {
  const st = e.target.closest('[data-s]'); if (st) return bcStickDown(e, st);
  const b = e.target.closest('[data-k]'); if (b) { e.preventDefault(); return bcKeyDown(b.dataset.k, b); }
  if (e.target.closest('[data-bcdrag]') && !e.target.closest('button,input')) bcDragStart(e);
}
function bcPadClick(e) {   // Kopfzeilen-Knöpfe; Tasten per Tastatur (Enter/Leertaste → click ohne Zeiger)
  const b = e.target.closest('button'); if (!b) return; const c = bcCfg();
  if (b.dataset.k && e.detail === 0) return bcPress(b.dataset.k);
  const a = b.dataset.bc; if (!a) return;
  if (a === 'x') return bcClose();
  if (a === 'min') { c.mini = !c.mini; save(); return bcRender(); }
  if (a === 'hints') { c.hints = !c.hints; save(); return bcRender(); }
}

/* ---------- Echtes Gamepad (Bluetooth/USB): gleiche Achsen und Tasten ---------- */
const BC_GPMAP = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'SEL', 9: 'START', 12: 'UP', 13: 'DOWN', 14: 'LEFT', 15: 'RIGHT' };
function bcPoll() {
  const list = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : null, g = list && [...list].find(x => x && x.connected);
  if (!g) { if (_bc.gp) { _bc.gp = null; bcSay('Gamepad getrennt.'); } return; }
  if (_bc.gp !== g.id) { _bc.gp = g.id; bcSay('🎮 Gamepad verbunden – es steuert genauso.'); }
  const ax = i => Math.abs(g.axes[i] || 0) > BC.dead ? g.axes[i] : 0;
  if (_bc.L.id == null) { _bc.L.x = ax(0); _bc.L.y = ax(1); }   // Berührung hat Vorrang
  if (_bc.R.id == null) { _bc.R.x = ax(2); _bc.R.y = ax(3); }
  Object.keys(BC_GPMAP).forEach(i => { const on = !!(g.buttons[i] && g.buttons[i].pressed); if (on && !_bc.gpB[i]) bcPress(BC_GPMAP[i]); _bc.gpB[i] = on; });
}

/* ---------- Öffnen / Schließen / Takt ---------- */
function bcOpen() {
  if (typeof closeModal === 'function') closeModal();
  let el = document.getElementById('bcpad');
  if (!el) {
    el = document.createElement('div'); el.id = 'bcpad'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Battle Controller'); document.body.appendChild(el);
    el.addEventListener('pointerdown', bcPadDown); el.addEventListener('click', bcPadClick);
    el.addEventListener('input', e => { if (e.target.classList.contains('bca')) { const c = bcCfg(); c.a = +e.target.value; el.style.opacity = c.a; save(); } });
  }
  _bc.open = true; _bc.last = 0; _bc.aim.x = innerWidth / 2; _bc.aim.y = innerHeight * .42; bcAimCanvas(true); bcRender(); sfx('sel');
  taktAdd('bc', bcTick);
  if (!(typeof walkOut === 'function' && walkOut())) bcSay('Tor ist zu – START öffnet es, dann geht’s los.', 5200); else bcSay('Los geht’s! Linker Stick: laufen. Rechter Stick: zielen. A: Feuer.', 5200);
}
function bcClose() {
  if (!_bc.open && !document.getElementById('bcpad')) return; _bc.open = false; taktDel('bc');
  const el = document.getElementById('bcpad'); if (el) el.remove(); bcAimCanvas(false);
  _bc.L.x = _bc.L.y = _bc.R.x = _bc.R.y = 0; _bc.L.id = _bc.R.id = null; _bc.hopQ = _bc.fireQ = null;
  const o = typeof _wk !== 'undefined' && _wk && _wk.o; if (o) { o.pilot = false; o.pilotMag = 0; o.tx = null; o.wv = 0; }
  if (typeof _cz !== 'undefined' && _cz && _cz.live) czRestore('user');
}
function bcTick(ts) {
  if (!_bc.open) return taktDel('bc');
  const dt = Math.min(.05, (ts - (_bc.last || ts)) / 1000); _bc.last = ts;
  try { bcPoll(); } catch (e) { logErr('bc:poll', e); }
  const o = bcPet(); if (o) { if (!o.pilot) { o.pilot = true; o.act = null; o.after = null; o.afterAct = null; o.afterExtra = null; o.wantAct = null; if (['stand', 'walk'].includes(o.st)) { o.tx = null; o.wv = 0; } } bcDrive(o, ts); bcQueues(o, ts); }   // v3.291: beim Übernehmen laufende Geste/Wegziel verwerfen – ab jetzt bewegt nur noch der Controller
  bcAimMove(dt, ts); bcAimDraw(o, ts); bcLcd(); bcLine();
}
if (typeof window !== 'undefined') window.addEventListener('resize', () => { if (document.getElementById('bcpad')) bcRender(); });   // Drehen/Tastatur: Pad bleibt im Bild

/* Rucksack draußen: zwei Fächer (1× Tipp auf die Rucksack-Blase, 65-welt-extras.js) */
function walkBagMenu() {   /* v3.282 (Andi): Rucksack im Pixelstil – Lederklappe, Nähte, zwei Fächer als große Knöpfe, keine Emojis · v3.290: Fach „Battle Controller“ */
  const body = openModal('Rucksack', `<div class="bagwin"><div class="bagflap"><i></i><b>WAS NIMMST DU RAUS?</b><i></i></div>
    <div class="bagpockets"><button class="bagpk" id="bgtoy">${ic('ball', ['#fff', '#ff5a36'], 44)}<b>SPIELZEUG</b><small>Werfen &amp; spielen</small></button>
    <button class="bagpk be" id="bgbe">${ic('gamer', ['#9b6bff', '#5ce1e6'], 44)}<b>BATTLE CONTROLLER</b><small>Gamepad</small></button></div></div>`);
  { const sh = body.closest('.sheet'); if (sh) sh.classList.add('bagsheet'); }
  $('#bgtoy', body).onclick = () => walkToyPicker();
  $('#bgbe', body).onclick = () => bcOpen();
}
FAQ.push(['Was ist der Battle Controller?', 'Ein schwebendes Gamepad für draußen (Magisches Tor offen): Tippe die Rucksack-Blase an und wähle „Battle Controller“. Oben an der Leiste verschieben, mit dem Regler durchsichtiger machen, „_“ klappt ein, „?“ zeigt oder versteckt die Tasten-Übersicht. Linker Stick: dein Pixelmonster läuft durch die App – ruckartig nach oben oder unten (oder am Rand weiterschieben) springt es; das Steuerkreuz springt gezielt von Knopf zu Knopf; bei tiefem Fall öffnet sich der Fallschirm. X drückt den Knopf, auf dem es steht. Rechter Stick: Fadenkreuz über den ganzen Bildschirm (rot = Ziel erfasst), LT/RT springen von Ziel zu Ziel. LB/RB wechseln die Waffe, Y die Klasse (leicht · mittel · schwer), A feuert, B macht sofort alles wieder heil. Mehrere Treffer hintereinander bleiben stehen und heilen nach ein paar Sekunden von selbst. Ein echtes Bluetooth-Gamepad geht auch.']);