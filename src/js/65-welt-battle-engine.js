/* ================= BATTLE ENGINE (v3.272) – Fernbedienung im Rucksack draußen =================
   Draußen (Magisches Tor offen, Pixelmonster unterwegs) hat der Rucksack zwei Funktionen: SPIELZEUG (wie bisher: werfen)
   und BATTLE ENGINE – eine Art Fernbedienung, mit der man einzelne Kampf- und Zerstörungsanimationen auslöst.
   - 1× auf die Rucksack-Blase tippen → Rucksack-Menü (walkBagMenu) → „Spielzeug“ (walkToyPicker) oder „Battle Engine“ (beOpen).
   - Jede Kachel startet GENAU EINE Animation über den vorhandenen DEV-Weg (walkDevGo → WALK_ACTS/WALK_EXTRA), nichts Neues in der Logik:
     Kampf: Laser-Alarm (zap), Bazooka gegen Boss, Messer, Bombe, Energiewelle, Feuerball, Blitz-Kette, Laserschwert, Flieger, Wut-Aura.
     Zerstörung: alle übrigen cz_*-Aktionen (CZ_ACTS aus 65-welt-zerstoerung.js) plus „Totales Chaos“ (ganzer Bildschirm, Tippen = heil).
   - „Alles heil“ stoppt und stellt den Bildschirm sofort wieder her (czRestore bzw. czAbort, walkDevStop).
   - Die cz_*-Aktionen sind die kleine Fassung (mini): sie heilen sich selbst. Das Fenster schließt sich vor dem Start (offene Fenster brechen die Zerstörung ab).
   - beList() liefert die Einträge auch dem DEV-Pult (95-dev-pixel-menu.js, Reiter „Draußen“ → Kopf „Battle Engine“ und Reiter „System“). */
const BE_FIGHT = ['zap', 'bazooka', 'cz_messer', 'cz_bombe', 'cz_energie', 'cz_feuer', 'cz_blitz', 'cz_laser', 'cz_bomber', 'cz_wut'];
function beShort(id, nm) { const m = typeof CZ_NAMES !== 'undefined' && id.startsWith('cz_') ? CZ_NAMES[id.slice(3)] : null; return String(m ? m[1] : nm).replace(/^Chaos · /, '').split(':')[0].replace(/\s*\(.*$/, ''); }
function beList() {
  const N = typeof WALK_DEV_NAMES !== 'undefined' ? WALK_DEV_NAMES : {}, has = id => !!N[id], L = [];
  BE_FIGHT.filter(has).forEach(id => L.push({ id, group: 'kampf', ico: N[id][0], name: beShort(id, N[id][1]) }));
  (typeof CZ_ACTS !== 'undefined' ? CZ_ACTS : []).map(a => 'cz_' + a).filter(id => has(id) && !BE_FIGHT.includes(id)).forEach(id => L.push({ id, group: 'zerstoerung', ico: N[id][0], name: beShort(id, N[id][1]) }));
  if (has('chaos')) L.push({ id: 'chaos', group: 'zerstoerung', ico: N.chaos[0], name: 'Totales Chaos' });
  return L;
}
function beTile(it) { return `<button type="button" class="shopit" data-be="${esc(it.id)}"><span class="px" style="font-size:26px;line-height:1.1">${it.ico}</span><span class="nm">${esc(it.name)}</span><span class="pr">START</span></button>`; }
function beGo(id) { // eine Animation starten (DEV-Weg der Magischen Tür); Fenster vorher zu
  if (typeof closeModal === 'function') closeModal();
  if (typeof walkOut === 'function' && !walkOut()) return toast('Die Battle Engine geht nur, wenn dein Pixelmonster draußen ist.', 2400);
  if (typeof _cz !== 'undefined' && _cz) { if (typeof czAbort === 'function') czAbort(); }
  if (typeof walkDevGo === 'function') walkDevGo(id);
  S.stats.battleEngine = (S.stats.battleEngine || 0) + 1; save();
}
function beHeal() { try { if (typeof _cz !== 'undefined' && _cz && typeof czRestore === 'function') czRestore('user'); if (typeof walkDevStop === 'function') walkDevStop(); } catch (e) { logErr('be:heal', e); } }
function beOpen() { if (typeof closeModal === 'function') closeModal(); bePadOpen(); }   // v3.275: Fernbedienung = schwebendes Combo-Pad (siehe unten)

/* ================= COMBO-PAD (v3.275, Wunsch von Andi: „verschiebbares Overlay wie die Blase, transparent, Fernbedienung/Tastatur,
   Abfolge von Angriffen – denk dir ein cooles Konzept aus“) =================
   - Schwebendes Pad (#bepad) über der App, an der Kopfzeile verschiebbar, Deckkraft per Regler (30–100 %), „_“ klappt es ein, „✕“ schließt.
     Lage, Deckkraft und Modus bleiben gemerkt (S.settings.bePad). Es bewegt sich nicht von selbst (anders als die Rucksack-Blase).
   - Modus ⚡ SOFORT: jede Taste startet genau diese Animation (beGo, wie bisher).
   - Modus 🔗 COMBO: Zerstörungs-Tasten füllen eine Leiste mit bis zu 6 Feldern; ▶ FIGHT spielt sie in EINER Zerstörung nacheinander ab
     (czStart mit opt.seq – der Schaden bleibt bis zum Ende stehen, dann heilt alles). Passende Übergänge geben einen BONUS
     (BE_COMBOS, z. B. Wasser → Blitz = Kurzschluss: zusätzlicher Knall), am Ende gibt es eine Wertung (Nice! … PIXEL-APOKALYPSE!).
     ⌫ löscht das letzte Feld, 🎲 würfelt eine Combo (gern mit Bonus-Übergängen), 1–3 laden gespeicherte Combos, 💾 + Nummer speichert.
   - Tippen aufs Pad heilt eine laufende Mini-Zerstörung NICHT (bePadTouched, geprüft in 65-welt-zerstoerung.js). */
const BE_COMBOS = { 'wasser>blitz': 'Kurzschluss', 'freeze>bombe': 'Splitterregen', 'feuer>wasser': 'Dampfwolke', 'ranke>feuer': 'Flächenbrand', 'magie>bomber': 'Luftangriff',
  'messer>laser': 'Doppelschnitt', 'energie>plasma': 'Überladung', 'wirbel>blackhole': 'Singularität', 'farbe>kritzel': 'Kunstwerk', 'schraube>wut': 'Abrissbirne',
  'splitter>wirbel': 'Scherbensturm', 'blitz>plasma': 'Gewitterfront', 'freeze>wut': 'Eisbrecher', 'bombe>feuer': 'Feuersbrunst' };
const BE_MAX = 6;
const _be = { mode: 'now', seq: [], saveMode: false, run: null, touchT: 0 };
const bePadTouched = () => performance.now() - _be.touchT < 450;
function beCfg() { const s = S.settings, D = { x: null, y: null, a: .92, mini: false, mode: 'now', slots: [null, null, null] }; if (!s.bePad || typeof s.bePad !== 'object') s.bePad = {}; Object.keys(D).forEach(k => { if (!(k in s.bePad)) s.bePad[k] = D[k]; }); if (!Array.isArray(s.bePad.slots) || s.bePad.slots.length !== 3) s.bePad.slots = [null, null, null]; return s.bePad; }
function beComboBonus(prev, id) { return prev && id ? BE_COMBOS[prev + '>' + id] || null : null; }
function beRating(n, bonus) { return n >= BE_MAX && bonus >= 2 ? 'PIXEL-APOKALYPSE!' : n >= 4 || bonus >= 2 ? 'Brutal!' : n >= 2 ? 'Nice!' : 'Solo'; }
function beRandomCombo(n) {
  const A = (typeof CZ_ACTS !== 'undefined' ? CZ_ACTS : []).slice(); if (!A.length) return []; n = clamp(n || 3 + Math.floor(Math.random() * 4), 2, BE_MAX);
  const out = [pick(A)];
  while (out.length < n) { const last = out[out.length - 1], f = Object.keys(BE_COMBOS).filter(k => k.startsWith(last + '>')).map(k => k.split('>')[1]);
    out.push(f.length && Math.random() < .6 ? pick(f) : pick(A.filter(x => x !== last))); }
  return out;
}
function bePadHtml() {
  const c = beCfg(), L = beList(), combo = _be.mode === 'combo';
  const key = it => { const cz = it.id.startsWith('cz_'), off = combo && !cz; return `<button type="button" class="bpkey ${it.group}" data-bk="${esc(it.id)}" ${off ? 'disabled' : ''} title="${esc(it.name)}"><span>${it.ico}</span><small>${esc(it.name)}</small></button>`; };
  const slots = Array.from({ length: BE_MAX }, (_, i) => { const id = _be.seq[i], n = id && CZ_NAMES[id], b = i > 0 && beComboBonus(_be.seq[i - 1], id); return `<span class="bpslot ${id ? 'on' : ''} ${b ? 'bonus' : ''}" title="${b ? esc(b) : ''}">${n ? n[0] : '·'}</span>`; }).join('');
  const bonus = _be.seq.reduce((s, id, i) => s + (i && beComboBonus(_be.seq[i - 1], id) ? 1 : 0), 0);
  return `<div class="bph" data-bpdrag="1"><b>🎮 BATTLE ENGINE</b><input type="range" class="bpa" min="0.3" max="1" step="0.05" value="${c.a}" aria-label="Deckkraft"><button type="button" data-bp="min" aria-label="Einklappen">${c.mini ? '▢' : '_'}</button><button type="button" data-bp="x" aria-label="Schließen">✕</button></div>
  ${c.mini ? '' : `<div class="bpbody">
    <div class="bpmode"><button type="button" data-bpm="now" class="${combo ? '' : 'on'}">⚡ SOFORT</button><button type="button" data-bpm="combo" class="${combo ? 'on' : ''}">🔗 COMBO</button></div>
    ${combo ? `<div class="bpslots">${slots}</div><div class="bpinfo">${_be.seq.length ? `${_be.seq.length}/${BE_MAX} · ${bonus ? `<b>${bonus}× Bonus</b>` : 'kein Bonus'} · ${beRating(_be.seq.length, bonus)}` : 'Tippe Angriffe der Reihe nach – passende Übergänge geben Bonus!'}</div>
    <div class="bprow"><button type="button" class="bpgo" data-bp="fight" ${_be.seq.length ? '' : 'disabled'}>▶ FIGHT</button><button type="button" data-bp="del" aria-label="Letztes löschen">⌫</button><button type="button" data-bp="rnd" aria-label="Zufalls-Combo">🎲</button></div>
    <div class="bprow bpsave">${c.slots.map((s, i) => `<button type="button" data-bpslot="${i}" class="${s ? 'has' : ''} ${_be.saveMode ? 'save' : ''}">${_be.saveMode ? '💾' : ''}${i + 1}${s ? ' · ' + s.length : ''}</button>`).join('')}<button type="button" data-bp="save" class="${_be.saveMode ? 'on' : ''}" aria-label="Speichern">💾</button></div>` : ''}
    <div class="bpkeys">${L.map(key).join('')}</div>
    <div class="bpmsg" aria-live="polite">${esc(_be.msg || '')}</div>
    <div class="bprow"><button type="button" data-bp="heal">↺ Alles heil</button><button type="button" data-bp="bag">‹ Rucksack</button></div></div>`}`;
}
function bePadRender() {
  const el = document.getElementById('bepad'); if (!el) return; const c = beCfg();
  el.innerHTML = bePadHtml(); el.style.opacity = c.a; el.classList.toggle('mini', !!c.mini);
  const w = el.offsetWidth || 300, h = el.offsetHeight || 300;
  if (c.x == null) { c.x = Math.max(6, innerWidth - w - 10); c.y = Math.max(60, innerHeight - h - 140); }
  c.x = clamp(c.x, 0, Math.max(0, innerWidth - w)); c.y = clamp(c.y, 0, Math.max(0, innerHeight - h - 6));   // v3.275: immer ganz sichtbar (auch nach dem Umschalten auf COMBO, das Pad wird dabei höher)
  el.style.left = c.x + 'px'; el.style.top = c.y + 'px';
}
function bePadOpen() {
  let el = document.getElementById('bepad');
  if (!el) {
    el = document.createElement('div'); el.id = 'bepad'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Battle Engine – Combo-Pad'); document.body.appendChild(el);
    el.addEventListener('pointerdown', bePadDown); el.addEventListener('click', bePadClick); el.addEventListener('input', e => { if (e.target.classList.contains('bpa')) { const c = beCfg(); c.a = +e.target.value; el.style.opacity = c.a; save(); } });
  }
  _be.mode = beCfg().mode === 'combo' ? 'combo' : 'now'; bePadRender(); sfx('sel');
  if (typeof walkOut === 'function' && !walkOut()) bePadMsg('Tipp: Die Angriffe gehen nur, wenn dein Pixelmonster draußen ist (Magisches Tor).');
}
function bePadClose() { const el = document.getElementById('bepad'); if (el) el.remove(); _be.run = null; }
function bePadMsg(t) { _be.msg = t; const m = document.querySelector('#bepad .bpmsg'); if (m) m.textContent = t; }
function bePadDown(e) {
  _be.touchT = performance.now();
  const h = e.target.closest('[data-bpdrag]'); if (!h || e.target.closest('button,input')) return;
  const el = document.getElementById('bepad'), c = beCfg(), x0 = e.clientX, y0 = e.clientY, cx = c.x, cy = c.y; let moved = false;
  const mv = ev => { _be.touchT = performance.now(); const dx = ev.clientX - x0, dy = ev.clientY - y0; if (!moved && Math.hypot(dx, dy) < 4) return; moved = true;
    c.x = clamp(cx + dx, 0, innerWidth - el.offsetWidth); c.y = clamp(cy + dy, 0, Math.max(0, innerHeight - (c.mini ? 44 : el.offsetHeight) - 6)); el.style.left = c.x + 'px'; el.style.top = c.y + 'px'; };
  const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (moved) save(); };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  try { e.preventDefault(); } catch (er) { logErr('be:drag', er); }
}
function bePadClick(e) {
  _be.touchT = performance.now();
  const c = beCfg(), b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.bpm) { _be.mode = c.mode = b.dataset.bpm; _be.saveMode = false; save(); sfx('sel'); return bePadRender(); }
  if (b.dataset.bk) {
    const id = b.dataset.bk;
    if (_be.mode === 'combo') { if (!id.startsWith('cz_')) return; if (_be.seq.length >= BE_MAX) { sfx('no'); return bePadMsg('Die Leiste ist voll – ▶ FIGHT oder ⌫.'); }
      const a = id.slice(3), bonus = beComboBonus(_be.seq[_be.seq.length - 1], a); _be.seq.push(a); sfx(bonus ? 'ok' : 'sel'); _be.msg = bonus ? `Bonus: ${bonus}!` : ''; return bePadRender(); }
    _be.msg = ''; return beGoPad(id);
  }
  if (b.dataset.bpslot != null) { const i = +b.dataset.bpslot;
    if (_be.saveMode) { if (!_be.seq.length) { sfx('no'); return bePadMsg('Erst eine Combo zusammenstellen.'); } c.slots[i] = _be.seq.slice(); _be.saveMode = false; save(); sfx('ok'); _be.msg = `Combo auf Platz ${i + 1} gespeichert.`; return bePadRender(); }
    if (!c.slots[i]) { sfx('no'); return bePadMsg(`Platz ${i + 1} ist leer – 💾 und dann ${i + 1} tippen speichert die aktuelle Combo.`); }
    _be.seq = c.slots[i].filter(a => typeof CZ_DO !== 'undefined' && CZ_DO[a]).slice(0, BE_MAX); sfx('sel'); _be.msg = `Combo ${i + 1} geladen.`; return bePadRender(); }
  const a = b.dataset.bp; if (!a) return;
  if (a === 'x') return bePadClose();
  if (a === 'min') { c.mini = !c.mini; save(); return bePadRender(); }
  if (a === 'del') { _be.seq.pop(); _be.msg = ''; return bePadRender(); }
  if (a === 'rnd') { _be.seq = beRandomCombo(); sfx('sel'); _be.msg = '🎲 Zufalls-Combo!'; return bePadRender(); }
  if (a === 'save') { _be.saveMode = !_be.saveMode; return bePadRender(); }
  if (a === 'fight') return beFight();
  if (a === 'heal') { _be.run = null; beHeal(); return bePadMsg('Alles wieder heil.'); }
  if (a === 'bag') { if (typeof walkBagMenu === 'function') walkBagMenu(); return; }
}
/* Einzelne Taste im Pad: wie beGo, aber ohne Fenster zu schließen/öffnen (das Pad bleibt stehen) */
function beGoPad(id) {
  if (typeof walkOut === 'function' && !walkOut()) { sfx('no'); return bePadMsg('Geht nur draußen – erst das Magische Tor öffnen.'); }
  if (typeof _cz !== 'undefined' && _cz && typeof czAbort === 'function') czAbort();
  if (typeof walkDevGo === 'function') walkDevGo(id);
  S.stats.battleEngine = (S.stats.battleEngine || 0) + 1; save(); bePadMsg('▶ ' + ((beList().find(x => x.id === id) || {}).name || id));
}
/* ▶ FIGHT: wartet, bis das Pixelmonster frei steht, dann EINE Zerstörung mit fester Reihenfolge (opt.seq) */
function beFight() {
  if (!_be.seq.length) return; if (typeof walkOut === 'function' && !walkOut()) { sfx('no'); return bePadMsg('Geht nur draußen – erst das Magische Tor öffnen.'); }
  if (typeof _cz !== 'undefined' && _cz && typeof czAbort === 'function') czAbort();
  const seq = _be.seq.slice(), run = _be.run = { seq, n: 0, bonus: 0, t0: performance.now() }; bePadMsg('Bereit machen …');
  // v3.283: C.combo für auto-destruction Integration setzen (wird in czStart verbraucht)
  if (typeof C !== 'undefined' && C) { C.combo = seq.slice(); }
  const tryStart = () => {
    if (_be.run !== run) return; const o = typeof _wk !== 'undefined' && _wk && _wk.o;
    if (!o || _wk.phase !== 'out') { if (performance.now() - run.t0 > 8000) bePadMsg('Dein Pixelmonster ist gerade nicht draußen.'); else setTimeout(tryStart, 250); return; }
    if (!(o.plat && ['stand', 'walk'].includes(o.st) && !o.act)) { if (performance.now() - run.t0 > 8000) return bePadMsg('Dein Pixelmonster ist beschäftigt – gleich nochmal versuchen.'); o.idleUntil = 0; o.tx = null; o.after = null; o.afterAct = null; setTimeout(tryStart, 250); return; }
    const ok = czStart(o, performance.now(), { mini: true, onAct: (id, prev, C, ts) => beOnAct(run, id, prev, C, ts), onDone: () => beOnDone(run) });
    if (!ok) return bePadMsg('Konnte nicht starten – gleich nochmal.');
    S.stats.battleEngine = (S.stats.battleEngine || 0) + 1; save(); walkSnd('swoosh', true);
  };
  tryStart();
}
function beOnAct(run, id, prev, C, ts) {
  if (_be.run !== run) return; run.n++; const bonus = run.n > 1 ? beComboBonus(prev, id) : null, nm = (CZ_NAMES[id] || ['', id])[0];
  if (bonus) { run.bonus++; try { if (typeof czExtraBoom === 'function') czExtraBoom(C, ts); } catch (e) { logErr('be:bonus', e); } walkSnd('kaboom', true); }
  bePadMsg(`${nm} ${run.n}/${run.seq.length}${bonus ? ` · BONUS: ${bonus}!` : ''}`);
  const sl = document.querySelectorAll('#bepad .bpslot'); sl.forEach((s, i) => s.classList.toggle('now', i === run.n - 1));
}
function beOnDone(run) {
  if (_be.run !== run) return; _be.run = null; const r = beRating(run.n, run.bonus);
  S.stats.beCombos = (S.stats.beCombos || 0) + 1; if (run.n >= 2) S.stats.beBest = Math.max(S.stats.beBest || 0, run.n * 10 + run.bonus * 15); save();
  bePadMsg(`${r} ${run.n} Angriffe${run.bonus ? ` · ${run.bonus}× Bonus` : ''}${run.seq.length > run.n ? ` · ${run.seq.length - run.n} ohne Ziel` : ''}`); if (run.n >= 4 && typeof toast === 'function') toast(`🎮 ${r}`, 1800);
  document.querySelectorAll('#bepad .bpslot').forEach(s => s.classList.remove('now'));
}
// Tippen aufs Pad merken (vor dem Eingabe-Vorrang, der eine Mini-Zerstörung sonst heilt)
if (typeof window !== 'undefined') window.addEventListener('resize', () => { if (document.getElementById('bepad')) bePadRender(); });   // Drehen/Tastatur: Pad bleibt im Bild
if (typeof window !== 'undefined') window.addEventListener('pointerdown', e => { if (e.target && e.target.closest && e.target.closest('#bepad')) _be.touchT = performance.now(); }, true);

/* Rucksack draußen: zwei Funktionen nebeneinander (Aufruf: 1× Tipp auf die Rucksack-Blase, 65-welt-extras.js) */
function walkBagMenu() {   /* v3.282 (Andi): Rucksack im Pixelstil – Lederklappe, Nähte, zwei Fächer als große Knöpfe, keine Emojis */
  const body = openModal('Rucksack', `<div class="bagwin"><div class="bagflap"><i></i><b>WAS NIMMST DU RAUS?</b><i></i></div>
    <div class="bagpockets"><button class="bagpk" id="bgtoy">${ic('ball', ['#fff', '#ff5a36'], 44)}<b>SPIELZEUG</b><small>Werfen &amp; spielen</small></button>
    <button class="bagpk be" id="bgbe">${ic('gamer', ['#9b6bff', '#5ce1e6'], 44)}<b>BATTLE ENGINE</b><small>Fernbedienung</small></button></div></div>`);
  { const sh = body.closest('.sheet'); if (sh) sh.classList.add('bagsheet'); }
  $('#bgtoy', body).onclick = () => walkToyPicker();
  $('#bgbe', body).onclick = () => beOpen();
}
FAQ.push(['Was ist die Battle Engine?', 'Eine Fernbedienung im Rucksack – nur draußen, wenn dein Pixelmonster unterwegs ist. Tippe die Rucksack-Blase an und wähle „Battle Engine“: Dann schwebt ein Pad über der App. Oben an der Leiste verschieben, mit dem Regler durchsichtiger machen, mit „_“ einklappen. ⚡ SOFORT: jede Taste startet genau einen Angriff. 🔗 COMBO: Tippe bis zu 6 Zerstörungs-Angriffe der Reihe nach, dann ▶ FIGHT – sie laufen nacheinander, der Schaden bleibt bis zum Ende stehen. Passende Übergänge geben einen Bonus (z. B. Wasser → Blitz = Kurzschluss, Frost → Bombe = Splitterregen), am Ende gibt es eine Wertung bis „PIXEL-APOKALYPSE!“. 🎲 würfelt eine Combo, 💾 und dann 1–3 speichert sie, 1–3 lädt sie wieder. „Alles heil“ macht sofort alles wieder ganz.']);
