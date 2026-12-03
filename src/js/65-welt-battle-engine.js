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
/* v3.288: Controller-State für Gamepad-Overlay */
const _be = {
  mode: 'now',          // 'now' | 'combo' | 'target'
  seq: [],              // Combo-Sequenz
  saveMode: false,      // Speichern-Modus für Combos
  run: null,            // Laufender Fight
  touchT: 0,            // Touch-Timestamp für bePadTouched
  targetMode: null,     // Ausgewählter Angriff im Target-Modus
  pendingAct: null,     // Pending attack for target mode
  // Controller-spezifisch:
  leftStick: { active: false, id: null, x: 0, y: 0, cx: 0, cy: 0, r: 0 },   // Bewegung
  rightStick: { active: false, id: null, x: 0, y: 0, cx: 0, cy: 0, r: 0 },  // Zielen
  attackIndex: 0,       // Gewählter Angriff (0-3 für Face-Buttons)
  attackPage: 0,        // Seite der Angriffe (D-pad up/down)
  lastMoveTs: 0,        // Throttle für Bewegung
  moveInterval: null    // Intervall für kontinuierliche Bewegung
};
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

/* ---------- Angriffs-Seiten für Face-Buttons (4 pro Seite) ---------- */
function beAttackPages() {
  const L = beList().filter(it => it.id.startsWith('cz_'));
  const pages = [], pageSize = 4;
  for (let i = 0; i < L.length; i += pageSize) pages.push(L.slice(i, i + pageSize));
  return pages.length ? pages : [[]];
}
function beCurrentAttacks() { return beAttackPages()[_be.attackPage] || []; }
function beSelectedAttack() { const a = beCurrentAttacks(); return a[_be.attackIndex] || null; }

function bePadHtml() {
  const c = beCfg(), combo = _be.mode === 'combo', target = _be.mode === 'target';
  const pages = beAttackPages(), totalPages = pages.length;
  const curAttacks = beCurrentAttacks();
  const sel = _be.attackIndex;
  const selAttack = beSelectedAttack();
  const targetInfo = _be.targetMode ? '<div class="bpinfo" style="color:#c8357f">🎯 ' + (CZ_NAMES[_be.targetMode] ? CZ_NAMES[_be.targetMode][1] : _be.targetMode) + ' – rechter Stick zum Zielen, A=Feuer</div>' : '';

  const faceLabels = ['A', 'B', 'X', 'Y'];
  const faceKeys = ['face0', 'face1', 'face2', 'face3'];

  // Pre-compute combo info to avoid nested template literals
  let comboHtml = '';
  if (combo) {
    const seqHtml = _be.seq.map((id, i) => { const n = CZ_NAMES[id], b = i > 0 && beComboBonus(_be.seq[i - 1], id); return '<span class="bpslot ' + (b ? 'bonus' : '') + '" title="' + (b ? esc(b) : '') + '">' + (n ? n[0] : '·') + '</span>'; }).join('');
    const bonusCount = _be.seq.reduce((s, id, i) => s + (i && beComboBonus(_be.seq[i - 1], id) ? 1 : 0), 0);
    const bonusHtml = bonusCount ? '<b>' + bonusCount + '× Bonus</b>' : 'kein Bonus';
    const rating = beRating(_be.seq.length, bonusCount);
    const infoHtml = _be.seq.length ? (_be.seq.length + '/' + BE_MAX + ' · ' + bonusHtml + ' · ' + rating) : 'D-pad ←/→: Attacke wählen, A: Hinzufügen, ▶ FIGHT';
    const slotsHtml = c.slots.map((s, i) => '<button type="button" data-bpslot="' + i + '" class="' + (s ? 'has' : '') + ' ' + (_be.saveMode ? 'save' : '') + '">' + (_be.saveMode ? '💾' : '') + (i + 1) + (s ? ' · ' + s.length : '') + '</button>').join('');
    comboHtml = '<div class="bpslots">' + (seqHtml || '<span class="bpslot">·</span><span class="bpslot">·</span><span class="bpslot">·</span><span class="bpslot">·</span><span class="bpslot">·</span><span class="bpslot">·</span>') + '</div>' +
      '<div class="bpinfo">' + infoHtml + '</div>' +
      '<div class="bprow"><button type="button" class="bpgo" data-bp="fight" ' + (_be.seq.length ? '' : 'disabled') + '>▶ FIGHT</button><button type="button" data-bp="del" aria-label="Letztes löschen">⌫</button><button type="button" data-bp="rnd" aria-label="Zufalls-Combo">🎲</button></div>' +
      '<div class="bprow bpsave">' + slotsHtml + '<button type="button" data-bp="save" class="' + (_be.saveMode ? 'on' : '') + '" aria-label="Speichern">💾</button></div>';
  } else if (target) {
    comboHtml = targetInfo + '<div class="bprow"><button type="button" data-bp="target-cancel" style="background:#ffe0e0">✕ Abbrechen</button></div>';
  } else {
    comboHtml = '<div class="bpinfo">Seite ' + (_be.attackPage + 1) + '/' + totalPages + ' – D-pad ↑/↓: Seite, ←/→: Attacke, Face-Buttons: Ausführen</div>';
  }

  const faceBtnsHtml = curAttacks.map((atk, i) => '<button type="button" class="be-face-btn ' + (i === sel ? 'sel' : '') + '" data-face="' + faceKeys[i] + '" title="' + esc(atk.name) + '">' + faceLabels[i] + '<br><small>' + esc(atk.ico) + '</small></button>').join('');
  const emptyBtnsHtml = curAttacks.length < 4 ? Array.from({ length: 4 - curAttacks.length }, (_, i) => '<button type="button" class="be-face-btn disabled" disabled>' + faceLabels[curAttacks.length + i] + '<br><small>—</small></button>').join('') : '';

  return '<div class="bph" data-bpdrag="1"><b>🎮 BATTLE ENGINE</b>' +
    '<input type="range" class="bpa" min="0.3" max="1" step="0.05" value="' + c.a + '" aria-label="Deckkraft">' +
    '<button type="button" data-bp="min" aria-label="Einklappen">' + (c.mini ? '▢' : '_') + '</button>' +
    '<button type="button" data-bp="x" aria-label="Schließen">✕</button></div>' +
    (c.mini ? '' :
      '<div class="bpbody">' +
        '<div class="bpmode">' +
          '<button type="button" data-bpm="now" class="' + ((!combo && !target) ? 'on' : '') + '" title="Sofort-Modus">⚡</button>' +
          '<button type="button" data-bpm="combo" class="' + (combo ? 'on' : '') + '" title="Combo-Modus">🔗</button>' +
          '<button type="button" data-bpm="target" class="' + (target ? 'on' : '') + '" title="Ziel-Modus">🎯</button>' +
        '</div>' +
        comboHtml +
        '<!-- CONTROLLER LAYOUT -->' +
        '<div class="be-controller">' +
          '<!-- LEFT STICK (Movement) -->' +
          '<div class="be-stick be-left" data-stick="left" role="button" aria-label="Bewegung (Linker Stick)">' +
            '<div class="be-stick-base"></div>' +
            '<div class="be-stick-cap" id="be-stick-left-cap"></div>' +
            '<div class="be-stick-label">L</div>' +
          '</div>' +
          '<!-- D-PAD (Attack Selection) -->' +
          '<div class="be-dpad" role="group" aria-label="Angriffs-Auswahl">' +
            '<button type="button" class="be-dpad-btn be-dpad-up" data-dpad="up" title="Seite hoch">▲</button>' +
            '<button type="button" class="be-dpad-btn be-dpad-down" data-dpad="down" title="Seite runter">▼</button>' +
            '<button type="button" class="be-dpad-btn be-dpad-left" data-dpad="left" title="Vorherige Attacke">◀</button>' +
            '<button type="button" class="be-dpad-btn be-dpad-right" data-dpad="right" title="Nächste Attacke">▶</button>' +
            '<div class="be-dpad-center"></div>' +
          '</div>' +
          '<!-- RIGHT STICK (Aiming/Targeting) -->' +
          '<div class="be-stick be-right" data-stick="right" role="button" aria-label="Zielen (Rechter Stick)">' +
            '<div class="be-stick-base"></div>' +
            '<div class="be-stick-cap" id="be-stick-right-cap"></div>' +
            '<div class="be-stick-label">R</div>' +
          '</div>' +
          '<!-- FACE BUTTONS (Attacks) -->' +
          '<div class="be-face" role="group" aria-label="Angriffe">' +
            faceBtnsHtml + emptyBtnsHtml +
          '</div>' +
          '<!-- SHOULDER BUTTONS -->' +
          '<div class="be-shoulders">' +
            '<button type="button" class="be-shoulder be-lb" data-shoulder="lb" title="Kategorie ←">LB</button>' +
            '<button type="button" class="be-shoulder be-rb" data-shoulder="rb" title="Kategorie →">RB</button>' +
            '<button type="button" class="be-trigger be-lt" data-trigger="lt" title="Modifier">LT</button>' +
            '<button type="button" class="be-trigger be-rt" data-trigger="rt" title="Sofort feuern">RT</button>' +
          '</div>' +
          '<!-- MENU BUTTONS -->' +
          '<div class="be-menu">' +
            '<button type="button" class="be-menu-btn be-view" data-menu="view" title="Combo anzeigen/verstecken">≡</button>' +
            '<button type="button" class="be-menu-btn be-home" data-menu="home" title="Alles heil">⌂</button>' +
            '<button type="button" class="be-menu-btn be-start" data-menu="start" title="Fight starten (im Combo-Modus)">▶</button>' +
          '</div>' +
        '</div>' +
        '<div class="bpmsg" aria-live="polite">' + esc(_be.msg || '') + '</div>' +
        '<div class="bprow">' +
          '<button type="button" data-bp="heal">↺ Alles heil</button>' +
          '<button type="button" data-bp="bag">‹ Rucksack</button>' +
        '</div>' +
      '</div>'
    ) +
  '</div>';
}
function bePadRender() {
  const el = document.getElementById('bepad'); if (!el) return; const c = beCfg();
  el.innerHTML = bePadHtml(); el.style.opacity = c.a; el.classList.toggle('mini', !!c.mini);
  const w = el.offsetWidth || 360, h = el.offsetHeight || 420;
  if (c.x == null) { c.x = Math.max(6, innerWidth - w - 10); c.y = Math.max(60, innerHeight - h - 140); }
  c.x = clamp(c.x, 0, Math.max(0, innerWidth - w)); c.y = clamp(c.y, 0, Math.max(0, innerHeight - h - 6));
  el.style.left = c.x + 'px'; el.style.top = c.y + 'px';
  // Stick-Caps positionieren (Zentrum)
  beUpdateStickCap('left', 0, 0);
  beUpdateStickCap('right', 0, 0);
}
function bePadOpen() {
  let el = document.getElementById('bepad');
  if (!el) {
    el = document.createElement('div'); el.id = 'bepad'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Battle Engine – Controller'); document.body.appendChild(el);
    el.addEventListener('pointerdown', bePadDown); el.addEventListener('click', bePadClick); el.addEventListener('input', e => { if (e.target.classList.contains('bpa')) { const c = beCfg(); c.a = +e.target.value; el.style.opacity = c.a; save(); } });
    // Stick-Events (pointerdown auf den Stick-Basen)
    el.addEventListener('pointerdown', e => { const stick = e.target.closest('[data-stick]'); if (stick) beStickDown(e, stick.dataset.stick); }, { passive: false });
    // Global move/up für Sticks (damit es auch funktioniert wenn Finger außerhalb des Sticks wandert)
    window.addEventListener('pointermove', e => { if (_be.leftStick.active && _be.leftStick.id === e.pointerId) beStickMove(e, 'left'); else if (_be.rightStick.active && _be.rightStick.id === e.pointerId) beStickMove(e, 'right'); }, { passive: false });
    window.addEventListener('pointerup', e => { if (_be.leftStick.active && _be.leftStick.id === e.pointerId) beStickUp(e, 'left'); else if (_be.rightStick.active && _be.rightStick.id === e.pointerId) beStickUp(e, 'right'); });
    window.addEventListener('pointercancel', e => { if (_be.leftStick.active && _be.leftStick.id === e.pointerId) beStickUp(e, 'left'); else if (_be.rightStick.active && _be.rightStick.id === e.pointerId) beStickUp(e, 'right'); });
  }
  _be.mode = beCfg().mode === 'combo' ? 'combo' : 'now'; bePadRender(); sfx('sel');
  if (typeof walkOut === 'function' && !walkOut()) bePadMsg('Tipp: Die Angriffe gehen nur, wenn dein Pixelmonster draußen ist (Magisches Tor).');
}
function bePadClose() { const el = document.getElementById('bepad'); if (el) el.remove(); _be.run = null; beStopMoveInterval(); }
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
  if (b.dataset.bpm) { _be.mode = c.mode = b.dataset.bpm; _be.saveMode = false; _be.targetMode = null; _be.pendingAct = null; _be.attackIndex = 0; save(); sfx('sel'); return bePadRender(); }
  if (b.dataset.dpad) { beDpadPress(b.dataset.dpad); return; }
  if (b.dataset.face) { beFacePress(b.dataset.face); return; }
  if (b.dataset.shoulder) { beShoulderPress(b.dataset.shoulder); return; }
  if (b.dataset.trigger) { beTriggerPress(b.dataset.trigger); return; }
  if (b.dataset.menu) { beMenuPress(b.dataset.menu); return; }
  if (b.dataset.bpslot != null) { const i = +b.dataset.bpslot;
    if (_be.saveMode) { if (!_be.seq.length) { sfx('no'); return bePadMsg('Erst eine Combo zusammenstellen.'); } c.slots[i] = _be.seq.slice(); _be.saveMode = false; save(); sfx('ok'); _be.msg = `Combo auf Platz ${i + 1} gespeichert.`; return bePadRender(); }
    if (!c.slots[i]) { sfx('no'); return bePadMsg(`Platz ${i + 1} ist leer – 💾 und dann ${i + 1} tippen speichert die aktuelle Combo.`); }
    _be.seq = c.slots[i].filter(a => typeof CZ_DO !== 'undefined' && CZ_DO[a]).slice(0, BE_MAX); sfx('sel'); _be.msg = `Combo ${i + 1} geladen.`; return bePadRender(); }
  const a = b.dataset.bp; if (!a) return;
  if (a === 'x') return bePadClose();
  if (a === 'target-cancel') { _be.targetMode = null; _be.pendingAct = null; bePadMsg('Ziel-Modus abgebrochen.'); beStopTargetPicker(); return bePadRender(); }
  if (a === 'min') { c.mini = !c.mini; save(); return bePadRender(); }
  if (a === 'del') { _be.seq.pop(); _be.msg = ''; return bePadRender(); }
  if (a === 'rnd') { _be.seq = beRandomCombo(); sfx('sel'); _be.msg = '🎲 Zufalls-Combo!'; return bePadRender(); }
  if (a === 'save') { _be.saveMode = !_be.saveMode; return bePadRender(); }
  if (a === 'fight') return beFight();
  if (a === 'heal') { _be.run = null; beHeal(); return bePadMsg('Alles wieder heil.'); }
  if (a === 'bag') { if (typeof walkBagMenu === 'function') walkBagMenu(); return; }
}

/* ================= CONTROLLER HANDLERS ================= */
/* ---------- STICK HANDLING ---------- */
function beStickDown(e, which) {
  const stick = _be[which + 'Stick'];
  if (!stick) return;
  const base = e.currentTarget.querySelector('.be-stick-base') || e.currentTarget;
  const rect = base.getBoundingClientRect();
  stick.active = true;
  stick.id = e.pointerId;
  stick.cx = rect.left + rect.width / 2;
  stick.cy = rect.top + rect.height / 2;
  stick.r = Math.min(rect.width, rect.height) / 2 * 0.8; // max radius
  beStickMove(e, which);
  e.preventDefault();
}
function beStickMove(e, which) {
  const stick = _be[which + 'Stick'];
  if (!stick.active || stick.id !== e.pointerId) return;
  const dx = e.clientX - stick.cx;
  const dy = e.clientY - stick.cy;
  const dist = Math.hypot(dx, dy);
  if (dist > stick.r) {
    stick.x = (dx / dist) * stick.r;
    stick.y = (dy / dist) * stick.r;
  } else {
    stick.x = dx;
    stick.y = dy;
  }
  beUpdateStickCap(which, stick.x, stick.y);
  if (which === 'left') beHandleLeftStick(stick.x, stick.y);
  else beHandleRightStick(stick.x, stick.y);
  e.preventDefault();
}
function beStickUp(e, which) {
  const stick = _be[which + 'Stick'];
  if (!stick.active || stick.id !== e.pointerId) return;
  stick.active = false;
  stick.id = null;
  stick.x = 0;
  stick.y = 0;
  beUpdateStickCap(which, 0, 0);
  if (which === 'left') beStopMoveInterval();
}
function beUpdateStickCap(which, x, y) {
  const cap = document.getElementById('be-stick-' + which + '-cap');
  if (cap) cap.style.transform = `translate(${x}px, ${y}px)`;
}

/* ---------- LEFT STICK → MOVEMENT ---------- */
function beHandleLeftStick(x, y) {
  const o = typeof _wk !== 'undefined' && _wk && _wk.o;
  if (!o || typeof walkOut !== 'function' || !walkOut()) return;
  const deadzone = 0.15;
  const nx = x / (_be.leftStick.r || 1), ny = y / (_be.leftStick.r || 1);
  if (Math.abs(nx) < deadzone && Math.abs(ny) < deadzone) { beStopMoveInterval(); return; }
  const now = performance.now();
  if (!_be.moveInterval) {
    _be.moveInterval = setInterval(() => {
      if (!_be.leftStick.active) { beStopMoveInterval(); return; }
      const o2 = typeof _wk !== 'undefined' && _wk && _wk.o;
      if (!o2) { beStopMoveInterval(); return; }
      const nx2 = _be.leftStick.x / (_be.leftStick.r || 1), ny2 = _be.leftStick.y / (_be.leftStick.r || 1);
      const speed = 40; // px per tick
      o2.tx = (o2.tx || o2.x) + nx2 * speed;
      o2.ty = (o2.ty || o2.y) + ny2 * speed;
      if (typeof walkDevGo === 'function' && !o2.act) walkDevGo('walk');
    }, 50);
  }
}
function beStopMoveInterval() {
  if (_be.moveInterval) { clearInterval(_be.moveInterval); _be.moveInterval = null; }
}

/* ---------- RIGHT STICK → TARGETING ---------- */
function beHandleRightStick(x, y) {
  // Rechter Stick bewegt Targeting-Cursor (falls im Target-Modus)
  if (_be.mode !== 'target') return;
  // Cursor-Logik könnte hier erweitert werden (z.B. Element unter Cursor highlighten)
}

/* ---------- D-PAD ---------- */
function beDpadPress(dir) {
  sfx('sel');
  if (dir === 'up') { _be.attackPage = (_be.attackPage - 1 + beAttackPages().length) % beAttackPages().length; _be.attackIndex = 0; }
  else if (dir === 'down') { _be.attackPage = (_be.attackPage + 1) % beAttackPages().length; _be.attackIndex = 0; }
  else if (dir === 'left') { _be.attackIndex = (_be.attackIndex - 1 + 4 + 4) % 4; }
  else if (dir === 'right') { _be.attackIndex = (_be.attackIndex + 1) % 4; }
  bePadRender();
}

/* ---------- FACE BUTTONS ---------- */
function beFacePress(faceKey) {
  const idx = { face0: 0, face1: 1, face2: 2, face3: 3 }[faceKey];
  if (idx === undefined) return;
  const atk = beCurrentAttacks()[idx];
  if (!atk) { sfx('no'); return; }
  sfx('ok');
  const id = atk.id;
  if (_be.mode === 'combo') {
    if (!id.startsWith('cz_')) return;
    if (_be.seq.length >= BE_MAX) { sfx('no'); return bePadMsg('Die Leiste ist voll – ▶ FIGHT oder ⌫.'); }
    const a = id.slice(3), bonus = beComboBonus(_be.seq[_be.seq.length - 1], a);
    _be.seq.push(a); sfx(bonus ? 'ok' : 'sel'); _be.msg = bonus ? `Bonus: ${bonus}!` : '';
    bePadRender();
    return;
  }
  if (_be.mode === 'target') {
    if (!id.startsWith('cz_')) return;
    _be.targetMode = id.slice(3); _be.pendingAct = id;
    bePadMsg(`🎯 ${CZ_NAMES[_be.targetMode] ? CZ_NAMES[_be.targetMode][1] : _be.targetMode} gewählt – rechter Stick zum Zielen, A=Feuer`);
    beStartTargetPicker();
    bePadRender();
    return;
  }
  // SOFORT-Modus: direkt ausführen
  beGoPad(id);
}

/* ---------- SHOULDER BUTTONS ---------- */
function beShoulderPress(which) {
  sfx('sel');
  if (which === 'lb') { _be.attackPage = (_be.attackPage - 1 + beAttackPages().length) % beAttackPages().length; _be.attackIndex = 0; }
  else if (which === 'rb') { _be.attackPage = (_be.attackPage + 1) % beAttackPages().length; _be.attackIndex = 0; }
  bePadRender();
}

/* ---------- TRIGGERS ---------- */
function beTriggerPress(which) {
  if (which === 'lt') {
    // LT: Modifier - könnte Combo-Modus togglen oder ähnliches
    sfx('sel');
    const c = beCfg();
    _be.mode = c.mode = _be.mode === 'combo' ? 'now' : 'combo';
    _be.saveMode = false; _be.targetMode = null; _be.pendingAct = null; _be.attackIndex = 0;
    save(); bePadRender();
  } else if (which === 'rt') {
    // RT: Sofort feuern - ausgewählten Angriff ausführen
    const atk = beSelectedAttack();
    if (atk) beFacePress('face' + _be.attackIndex);
  }
}

/* ---------- MENU BUTTONS ---------- */
function beMenuPress(which) {
  if (which === 'view') {
    sfx('sel');
    const c = beCfg();
    _be.mode = c.mode = _be.mode === 'combo' ? 'now' : 'combo';
    _be.saveMode = false; _be.targetMode = null; _be.pendingAct = null;
    save(); bePadRender();
  } else if (which === 'home') {
    sfx('ok');
    _be.run = null; beHeal(); bePadMsg('Alles wieder heil.');
  } else if (which === 'start') {
    if (_be.mode === 'combo') beFight();
  }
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

/* ================= ZIEL-PICKER (v3.288) – manuelle Zielauswahl für einzelne Angriffe =================
   Wenn Modus 🎯 ZIEL aktiv und eine Attacke gewählt wurde, legt sich ein transparentes Overlay über die App.
   Der Nutzer tippt auf ein Element → das Pixelmonster führt genau diesen Angriff auf dieses Ziel aus.
   Danach bleibt der ZIEL-Modus aktiv für den nächsten Angriff (Ketten möglich). */
let _beTargetOverlay = null;
function beStartTargetPicker() {
  if (typeof walkOut === 'function' && !walkOut()) { sfx('no'); _be.targetMode = null; _be.pendingAct = null; bePadMsg('Geht nur draußen – erst das Magische Tor öffnen.'); return bePadRender(); }
  if (_beTargetOverlay) return;
  const ov = document.createElement('div');
  ov.id = 'be-target-overlay';
  ov.style.cssText = 'position:fixed;inset:0;z-index:9998;background:rgba(10,6,20,.02);pointer-events:none;';
  ov.innerHTML = '<style>#be-target-overlay *{pointer-events:auto!important} #be-target-overlay:hover{[cursor:crosshair]} .be-target-hint{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1a1030;color:#ffd23f;padding:8px 16px;border:2px solid #000;border-radius:8px;font-family:var(--pf);font-size:11px;z-index:9999;pointer-events:none;text-align:center}</style><div class="be-target-hint">Tippe auf ein Ziel für den Angriff – oder ✕ Abbrechen im Pad</div>';
  document.body.appendChild(ov);
  _beTargetOverlay = ov;
  ov.addEventListener('click', beTargetPick, true); // capture phase to catch before other handlers
}
function beStopTargetPicker() {
  if (_beTargetOverlay) { _beTargetOverlay.removeEventListener('click', beTargetPick, true); _beTargetOverlay.remove(); _beTargetOverlay = null; }
}
function beTargetPick(e) {
  if (!_be.targetMode || !_be.pendingAct) return;
  const el = e.target.closest && e.target.closest(CZ_SEL.join(','));
  if (!el || el.closest('#mod') || el.closest('#czlayer') || el.closest('#bepad') || el.closest('#be-target-overlay') || el.matches(CZ_SKIP)) return;
  // Prüfen ob Element sichtbar und groß genug
  const r = el.getBoundingClientRect();
  if (r.width < 30 || r.height < 16 || r.top < 54 || r.bottom > innerHeight - 4) return;
  e.stopPropagation(); e.preventDefault();
  // Ziel gefunden → Angriff ausführen
  beStopTargetPicker();
  const actId = _be.targetMode;
  _be.targetMode = null; // zurücksetzen, aber Modus bleibt "target" für nächsten Angriff
  beExecuteTargetedAttack(actId, el);
}
function beExecuteTargetedAttack(actId, targetEl) {
  if (typeof walkOut === 'function' && !walkOut()) { sfx('no'); return bePadMsg('Geht nur draußen – erst das Magische Tor öffnen.'); }
  if (typeof _cz !== 'undefined' && _cz && typeof czAbort === 'function') czAbort();
  // C.nextTarget setzen damit czPickTarget dieses Element wählt
  if (typeof C !== 'undefined' && C) { C.nextTarget = targetEl; C.combo = [actId]; }
  // Monster zum Ziel hüpfen lassen und dann Aktion starten
  const o = typeof _wk !== 'undefined' && _wk && _wk.o;
  if (o && o.plat && ['stand', 'walk'].includes(o.st) && !o.act) {
    const T = typeof czTop === 'function' ? czTop(targetEl) : targetEl.getBoundingClientRect();
    const tx = T.x || T.left + T.width / 2, ty = T.y || T.top;
    if (typeof czHop === 'function') czHop(o, tx, ty, performance.now());
  }
  // Aktion über DEV-Weg starten
  if (typeof walkDevGo === 'function') walkDevGo('cz_' + actId);
  S.stats.battleEngine = (S.stats.battleEngine || 0) + 1; save();
  bePadMsg(`▶ ${CZ_NAMES[actId] ? CZ_NAMES[actId][1] : actId} auf ${targetEl.tagName.toLowerCase()}.${targetEl.className.split(' ')[0] || 'Element'}`);
  // Ziel-Modus bleibt aktiv für nächsten Angriff
}

/* Rucksack draußen: zwei Funktionen nebeneinander (Aufruf: 1× Tipp auf die Rucksack-Blase, 65-welt-extras.js)
   DEPRECATED: walkBagMenu ist jetzt in 65-welt-battle-controller.js (neuer Battle Controller mit N64-Design) */
/* function walkBagMenu() {   // v3.282 (Andi): Rucksack im Pixelstil – Lederklappe, Nähte, zwei Fächer als große Knöpfe, keine Emojis
  const body = openModal('Rucksack', `<div class="bagwin"><div class="bagflap"><i></i><b>WAS NIMMST DU RAUS?</b><i></i></div>
    <div class="bagpockets"><button class="bagpk" id="bgtoy">${ic('ball', ['#fff', '#ff5a36'], 44)}<b>SPIELZEUG</b><small>Werfen &amp; spielen</small></button>
    <button class="bagpk be" id="bgbe">${ic('gamer', ['#9b6bff', '#5ce1e6'], 44)}<b>BATTLE ENGINE</b><small>Fernbedienung</small></button></div></div>`);
  { const sh = body.closest('.sheet'); if (sh) sh.classList.add('bagsheet'); }
  $('#bgtoy', body).onclick = () => walkToyPicker();
  $('#bgbe', body).onclick = () => beOpen();
} */
/* FAQ.push(['Was ist die Battle Engine?', 'Eine Fernbedienung im Rucksack – nur draußen, wenn dein Pixelmonster unterwegs ist. Tippe die Rucksack-Blase an und wähle „Battle Engine“: Dann schwebt ein Pad über der App. Oben an der Leiste verschieben, mit dem Regler durchsichtiger machen, mit „_“ einklappen. ⚡ SOFORT: jede Taste startet genau einen Angriff. 🔗 COMBO: Tippe bis zu 6 Zerstörungs-Angriffe der Reihe nach, dann ▶ FIGHT – sie laufen nacheinander, der Schaden bleibt bis zum Ende stehen. Passende Übergänge geben einen Bonus (z. B. Wasser → Blitz = Kurzschluss, Frost → Bombe = Splitterregen), am Ende gibt es eine Wertung bis „PIXEL-APOKALYPSE!“. 🎲 würfelt eine Combo, 💾 und dann 1–3 speichert sie, 1–3 lädt sie wieder. „Alles heil“ macht sofort alles wieder ganz. 🎯 ZIEL: Wähle einen Angriff, dann tippe direkt auf ein Element in der App – das Pixelmonster greift genau dieses an. Danach kannst du den nächsten Angriff wählen und wieder zielen (Ketten möglich).']); */
