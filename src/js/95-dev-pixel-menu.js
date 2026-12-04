/* DEV-Testpult (v3.130): ein einheitliches Bedienfeld im Pixel-Reiter für alle Pixelmon-Inhalte.
   Reiter (Display-Effekte · Alltag · Reaktionen) → Kachel antippen = Start. Darunter Stopp / Nochmal / Zufall,
   Monster-Schnellwahl (Art, Stufe, ◀ ▶) und Clownsnase zum Testen der Nase. Startet ausschließlich über devPixelContentStart (DEV-Weg).
   v3.185: Kein fester Block mehr im Pixel-Reiter – kleiner DEV-Knopf (#devfab, auf allen Reitern, nur im Entwicklermodus) öffnet
   ein verschiebbares Fenster (#devwin, an der Kopfzeile ziehen, X schließt). Position bleibt in DEV_PULT.pos.
   v3.209: Reiter „🎬 Reiter“ (Reiter-Animationen) und „🧰 System“ (Update/Virus/Wurm, Polaroid, Test-Wetter, Pult-Einstellungen). Läuft etwas, wird
   das Fenster fast unsichtbar und durchlässig (.ghost, abschaltbar), der DEV-Knopf wird zu „■ STOPP“. „_“ klappt das Fenster ein.
   v3.272: Reiter „Draußen“ zeigt oben den Block „Battle Engine“ (Fernbedienung öffnen · Alles heil); alle Kampf-/Zerstörungsaktionen (zap, bazooka, cz_*, chaos) stehen darunter als Kacheln.
   v3.179: Reiter „Draußen“ – Beschäftigungen der Magischen Tür (65-welt-ausflug.js: walkDevList/walkDevGo), nicht im Katalog. */
let _devPixelMenuLaunching = false;
const DEV_PULT = { tab: 'display', last: null };
function devPultShort(title) { return String(title).replace(/^Alltag · /, '').replace(/ · .*$/, '').replace(/\s*\(alt.*\)$/, ''); }
function devPultEmoji(title) { const m = String(title).match(/^(\p{Extended_Pictographic}️?)\s*/u); return m ? m[1] : '•'; }
function devPixelAnimationMenuHtml() {
  const p = S.pet, out = typeof walkDevList === 'function', ra = typeof raDevList === 'function', tabs = Object.keys(DEV_PIXEL_GROUPS).concat(out ? ['draussen'] : [], ra ? ['reiter'] : [], ['system']);
  if (DEV_PULT.tab === 'reiter' && !ra) DEV_PULT.tab = 'display';
  if (DEV_PULT.tab === 'draussen' && !out) DEV_PULT.tab = 'display';
  const wl = DEV_PULT.tab === 'draussen' || out ? (out ? walkDevList() : []) : [];
  const rl = ra ? raDevList() : [], own = ['draussen', 'reiter', 'system'].includes(DEV_PULT.tab);
  const count = g => g === 'draussen' ? wl.length : g === 'reiter' ? rl.length : g === 'system' ? '' : DEV_PIXEL_CONTENT.filter(it => it.group === g).length;
  const tabName = { display: '🖥️ Display', alltag: '🏠 Alltag', reaktion: '💬 Reaktion', draussen: '🌀 Draußen', reiter: '🎬 Reiter', system: '🧰 System' };
  const items = DEV_PIXEL_CONTENT.filter(it => it.group === DEV_PULT.tab);
  const lines = Object.entries(LINES), clown = !!(p && p.equip && p.equip.face === 'clownnase');
  return `<section class="pxdevanim devpult" aria-label="DEV-Testpult für Pixelmon-Animationen und Reaktionen">
    <div class="pxdevanim-head"><span>🧪 DEV-TESTPULT</span><small>Kachel antippen = starten · Esc/■ = stoppen</small></div>
    <div class="dp-tabs" role="tablist">${tabs.map(g => `<button type="button" role="tab" class="dp-tab ${g === DEV_PULT.tab ? 'on' : ''}" data-dptab="${g}" aria-selected="${g === DEV_PULT.tab}">${tabName[g]} <b>${count(g)}</b></button>`).join('')}</div>
    ${DEV_PULT.tab === 'draussen' && typeof btOpen === 'function' ? `<div class="dp-sys"><b>⚔ Battle Controller · Steuerkreuz + Angriffe (Kampf, Magie, Aktion, Item)</b><div class="dp-ctrl"><button type="button" class="btn sm" data-dpdo="btopen">⚔ Battle Controller öffnen</button><button type="button" class="btn sm" data-dpdo="btheal">↺ Alles heil</button></div></div>` : ''}
    ${DEV_PULT.tab === 'draussen' ? `<div class="dp-grid">${wl.map(it => `<button type="button" class="dp-tile ${DEV_PULT.lastWalk === it.id ? 'last' : ''}" data-dpwalk="${esc(it.id)}" title="${esc(it.desc)}"><span class="dp-ico">${it.ico}</span><span class="dp-txt">${esc(it.name)}</span></button>`).join('')}</div>` : ''}
    ${DEV_PULT.tab === 'reiter' ? `<div class="dp-grid">${rl.map(it => `<button type="button" class="dp-tile" data-dpra="${esc(it.id)}" title="Reiter: ${esc(it.tab)}"><span class="dp-ico">${it.ico}</span><span class="dp-txt">${esc(it.name)}</span></button>`).join('')}</div>
    <div class="dp-sys"><b>🎨 Quest-Design</b><div class="dp-ctrl">
      <select id="qdcat" class="devsel">${CATS.map(c => `<option value="${c.id}">${c.short} ${c.trait}</option>`).join('')}</select>
      <select id="qdtype" class="devsel"><option value="daily">🔁 Täglich</option><option value="count">🔢 Zählen</option><option value="once">📌 Einmalig</option></select>
      <select id="qdrank" class="devsel"><option value="C">C</option><option value="B">B</option><option value="A">A</option><option value="S">S</option></select>
      <button type="button" class="btn sm" data-dpdo="qdadd">➕ Anlegen</button>
      <button type="button" class="btn sm" data-dpdo="qdtpl">📋 Aus Vorlage</button>
    </div></div>
    <p class="dp-hint">Springt zum passenden Reiter und startet dort.</p>` : ''}
    ${DEV_PULT.tab === 'system' ? devPultSystemHtml() : ''}
    <div class="dp-grid" ${own ? 'hidden' : ''}>${items.map(it => `<button type="button" class="dp-tile ${DEV_PULT.last === it.id ? 'last' : ''}" data-dpgo="${esc(it.id)}" title="${esc(it.description || it.title)}"><span class="dp-ico">${devPultEmoji(it.title)}</span><span class="dp-txt">${esc(devPultShort(it.title.replace(devPultEmoji(it.title), '').trim()))}</span>${it.runner === 'anim' ? '<i>Engine</i>' : it.runner === 'display' ? '<i>alt</i>' : ''}</button>`).join('')}</div>
    ${typeof vrWho === 'function' ? `<div class="dp-who" id="dpwho">Läuft gerade: <b>${esc(vrWho())}</b></div>` : ''}
    <div class="dp-ctrl">
      <button type="button" class="btn" data-dpdo="stop">■ Stopp</button>
      <button type="button" class="btn" data-dpdo="again" ${(DEV_PULT.tab === 'draussen' ? DEV_PULT.lastWalk : DEV_PULT.last) ? '' : 'disabled'}>↻ Nochmal</button>
      <button type="button" class="btn" data-dpdo="rand">🎲 Zufall</button>
    </div>
    ${p && p.stage > 0 && !p.dead ? `<div class="dp-mon">
      <button type="button" class="btn sm" data-dpdo="prev" aria-label="Vorige Art">◀</button>
      <select id="dpline" aria-label="Monster-Art">${lines.map(([id, L]) => `<option value="${id}" ${id === p.line ? 'selected' : ''}>${esc(L.name)}</option>`).join('')}</select>
      <select id="dpstage" aria-label="Stufe">${STAGE_NAMES.map((n, i) => i ? `<option value="${i}" ${p.stage === i ? 'selected' : ''}>St. ${i}</option>` : '').join('')}</select>
      <button type="button" class="btn sm" data-dpdo="next" aria-label="Nächste Art">▶</button>
      <button type="button" class="btn sm ${clown ? 'pri' : ''}" data-dpdo="clown" title="Clownsnase an/aus (zum Testen der Nase)">🤡</button>
    </div>` : ''}
    <p class="dp-hint" id="dphint">${DEV_PULT.last ? 'Zuletzt: ' + esc(devPultShort((devPixelContentById(DEV_PULT.last) || {}).title || '')) : 'Tipp: Monster unten wechseln und denselben Eintrag mit ↻ vergleichen.'}</p>
  </section>`;
}
/* v3.209: Reiter „System“ – Pixel-Update/Virus/Wurm, Polaroid, Test-Wetter, Pult-Einstellungen, Entwickler-Menü */
function devPultSystemHtml() {
  const g = (t, html) => `<div class="dp-sys"><b>${t}</b><div class="dp-ctrl">${html}</div></div>`, B = (a, t, c = 'sm') => `<button type="button" class="btn ${c}" data-dpdo="${a}">${t}</button>`;
  const F = typeof fwState === 'function' ? fwState() : null, wx = typeof WX !== 'undefined' ? WX : {};
  const skipOb = S.settings.devSkipOnboarding ? '✓ ' : '', skipPop = S.settings.devSkipPopups ? '✓ ' : '', skipUpd = S.settings.devSkipUpdates ? '✓ ' : '';
  return (F ? g(`Pixel-Update · Gerät v${F.ver}.0${F.due ? ' · Update ' + F.due + '.0 fällig' : ''}${F.virusSince ? ' · VIRUS' : ''}`, B('fw:due', '💾 Fällig') + B('fw:code', '+10 Code') + B('fw:virus', '🦠 Virus') + B('fw:glitch', '⚡ Störer') + B('fw:worm', '🪱 Wurm') + B('fw:off', 'Virus aus') + B('fw:burnfx', '▶ Brennen') + B('fw:insfx', '▶ Einstecken') + B('fw:reset', '↺ v0')) : '')
    + (typeof polSnap === 'function' ? g('Polaroid', B('polsnap', '📸 Foto') + B('politch', '🍑 Mich juckt\'s')) : '')
    + g('Test-Wetter', `<select id="dpwx" class="devsel">${['<option value="">Echtes Wetter</option>'].concat(Object.entries(wx).map(([k, v]) => `<option value="${k}" ${S.ui.wxForce === k ? 'selected' : ''}>${v.i} ${v.n}</option>`)).join('')}</select>` + B('wxset', 'Setzen'))
    + g('Pult', B('ghost', (DEV_PULT.ghost !== false ? '✓ ' : '') + 'Durchsichtig beim Abspielen') + B('devmenu', '⚙️ Entwickler-Menü') + B('stopall', '■ Alles stoppen'))
    + g('Test-Modus', B('skipob', skipOb + 'Onboarding überspringen') + B('skippop', skipPop + 'Info/Update-Popups aus') + B('skipupd', skipUpd + 'Update-Meldungen aus'))
    + g('Falt-Animationen (Test)', B('fold:f1', '▶ F1 Standard') + B('fold:f2', '▶ F2 Schnell') + B('fold:f3', '▶ F3 Bounce') + B('fold:all', '▶ Alle testen'))
    + g('PXY-Konsole', B('pxy', '🎮 PXY öffnen'))
    + '<p class="dp-hint">Ein-/Ausschalten des Entwicklermodus nur im Reiter Mehr.</p>';
}
/* Läuft gerade etwas, das man sehen will? Dann wird das Fenster durchsichtig und der DEV-Knopf zum Stopp-Knopf. */
function devPultBusy() {
  if (Date.now() - (DEV_PULT.runAt || 0) > 90000) return false; // nur nach einem Start aus dem Pult – automatisches Pixelmon-Leben blendet das Fenster nicht aus
  try {
    if (typeof _pfx !== 'undefined' && _pfx) return true; if (typeof _ra !== 'undefined' && _ra) return true;
    if (typeof _fwAnim !== 'undefined' && _fwAnim) return true; if ((typeof _pol !== 'undefined' && _pol) || document.getElementById('polov')) return true;
    if (typeof bsodOn !== 'undefined' && bsodOn) return true; if (typeof anim !== 'undefined' && anim && !anim.idle) return true;
    const o = typeof _wk !== 'undefined' && _wk && _wk.o; if (o && (o.st === 'golf' || o.st === 'rope' || (o.act && !['look', 'sit', 'yawn', 'scratch', 'whistle', 'gaze', 'count'].includes(o.act.n)))) return true;
    if (typeof _wk !== 'undefined' && _wk && ['door', 'shut', 'enter', 'back'].includes(_wk.phase)) return true;
  } catch (e) { logErr('95:busy', e); }
  return false;
}
function devPultStopAll() { DEV_PULT.runAt = 0; devPultStop(); try { if (typeof raEnd === 'function') raEnd('abort'); } catch (e) { logErr('95:stopall', e); } }
function devPultStop() {
  if (typeof walkDevStop === 'function') { try { walkDevStop(); } catch (e) { logErr('95:walkstop', e); } } // Draußen: laufende Beschäftigung/Golf beenden
  try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); } catch (e) { logErr('95:stop', e); }
  if (_pfx) pfxEnd('abort');
  if (anim && anim.idle) anim = null;
  // alte Display-Effekte (88–96) haben kein Escape: direkt beenden (ok = false → keine Abschluss-Reaktion)
  if (typeof bsodOn !== 'undefined' && bsodOn) bsodEnd();
  [[() => _devCrazy, 'devCrazyEnd']]
    .forEach(([on, fn]) => { try { if (on() && typeof window[fn] === 'function') window[fn](false); } catch (e) { logErr('95:stop:' + fn, e); } });
}
function devPultGo(id) {
  const it = devPixelContentById(id); if (!it) return;
  if (_pfx || anim) devPultStop();
  DEV_PULT.last = id; DEV_PULT.runAt = Date.now(); _devPixelMenuLaunching = true; // alte Display-Effekte: kein closeModal/Neuaufbau beim Start (sonst verlieren sie ihr Display)
  try { devPixelContentStart(id, it.kind); } finally { _devPixelMenuLaunching = false; }
  const h = $('#dphint'); if (h) h.textContent = 'Läuft: ' + devPultShort(it.title) + (it.description ? ' – ' + it.description : '');
  document.querySelectorAll('.dp-tile').forEach(b => b.classList.toggle('last', b.dataset.dpgo === id));
  const again = document.querySelector('[data-dpdo="again"]'); if (again) again.disabled = false;
  devPultShowLcd();
}
/* Nach dem Start zum Display springen, damit man den Effekt sieht (einmalig, sperrt das Scrollen nicht) */
function devPultShowLcd() {
  const el = $('#lcdslot') || document.querySelector('#view .device'); if (!el || !el.getBoundingClientRect) return;
  const r = el.getBoundingClientRect(); if (r.top >= 56 && r.bottom <= innerHeight) return; // schon ganz sichtbar
  try { el.scrollIntoView({ behavior: pfxReduced() ? 'auto' : 'smooth', block: 'center' }); } catch (e) { logErr('95:scroll', e); }
}
function devPultMonster(line, stage) {
  const p = S.pet; if (!p || p.dead || !p.stage) return;
  devPultStop(); if (line) p.line = line; if (stage) { p.stage = stage; p.xp = Math.max(p.xp || 0, STAGE_XP[stage] || 0); if (p.xp >= (STAGE_XP[stage + 1] || Infinity)) p.xp = STAGE_XP[stage]; }
  try { _petCache.clear(); _itemIconCache.clear(); _sgeo.clear(); } catch (e) { logErr('95:mon', e); }
  save(); renderView(); toast(`${esc(LINES[p.line].name)} · Stufe ${p.stage}`, 1200);
}
function devPixelMenuBind() {
  document.querySelectorAll('[data-dptab]').forEach(b => b.onclick = () => { DEV_PULT.tab = b.dataset.dptab; devPultRefresh(); });
  document.querySelectorAll('[data-dpra]').forEach(b => b.onclick = () => { DEV_PULT.lastRa = b.dataset.dpra; DEV_PULT.runAt = Date.now(); raDevGo(b.dataset.dpra); });
  document.querySelectorAll('[data-dpgo]').forEach(b => b.onclick = () => devPultGo(b.dataset.dpgo));
  document.querySelectorAll('[data-dpwalk]').forEach(b => b.onclick = () => devPultWalk(b.dataset.dpwalk));
  document.querySelectorAll('[data-dpdo]').forEach(b => b.onclick = () => {
    const a = b.dataset.dpdo, keys = Object.keys(LINES), p = S.pet;
    if (a === 'stop' || a === 'stopall') return devPultStopAll();
    if (a === 'ghost') { DEV_PULT.ghost = DEV_PULT.ghost === false; return devPultRefresh(); }
    if (a === 'btopen') { DEV_PULT.open = false; devPultRefresh(); return btOpen(); }   // v3.298: Battle Controller (65-welt-battle-pad.js)
    if (a === 'btheal') { if (typeof _cz !== 'undefined' && _cz && typeof czRestore === 'function') czRestore('user'); if (typeof walkDevStop === 'function') walkDevStop(); return; }
    if (a === 'devmenu') { DEV_PULT.open = false; devPultRefresh(); return devModal(); }
    if (a === 'wxset') { const v = ($('#dpwx') || {}).value || null; S.ui.wxForce = v; if (typeof _wxLastKind !== 'undefined') _wxLastKind = null; save(); if (typeof wxReact === 'function') wxReact(); renderView(); return toast(v ? 'Test-Wetter: ' + WX[v].n : 'Echtes Wetter aktiv.'); }
    if (a === 'pxy') { DEV_PULT.open = false; devPultRefresh(); return pxyOpen(); }   // v3.296: echte PXY-Konsole statt des alten DEV-Farbschemas
    if (a.startsWith('fw:') || a === 'polsnap' || a === 'politch') DEV_PULT.runAt = Date.now();
    if (a.startsWith('fw:')) return fwDev(a.slice(3));
    if (a.startsWith('ra:')) return raDevGo(a.slice(3));
    if (a === 'polsnap') return polSnap(true);
    if (a === 'politch') return polItchAsk(true);
    if (a === 'skipob') { S.settings.devSkipOnboarding = !S.settings.devSkipOnboarding; save(); devPultRefresh(); return toast(S.settings.devSkipOnboarding ? 'Onboarding wird übersprungen.' : 'Onboarding wieder aktiv.'); }
    if (a === 'skippop') { S.settings.devSkipPopups = !S.settings.devSkipPopups; save(); devPultRefresh(); return toast(S.settings.devSkipPopups ? 'Info/Update-Popups deaktiviert.' : 'Info/Update-Popups wieder aktiv.'); }
    if (a === 'skipupd') { S.settings.devSkipUpdates = !S.settings.devSkipUpdates; save(); devPultRefresh(); return toast(S.settings.devSkipUpdates ? 'Update-Meldungen deaktiviert.' : 'Update-Meldungen wieder aktiv.'); }
    if (a.startsWith('fold:')) {
      const sec = document.querySelector('.fsec, .catsec');
      if (!sec) return toast('Kein faltbarer Bereich gefunden. Öffne Look-Editor, Shop oder Quest-Kategorien.');
      const variant = a.slice(5);
      sec.classList.remove('f1', 'f2', 'f3');
      if (variant !== 'all') {
        sec.classList.add(variant);
        sec.classList.toggle('open');
        return toast(`Falt-Animation ${variant.toUpperCase()} getestet.`);
      }
      // Alle 3 nacheinander testen
      let i = 0; const variants = ['f1', 'f2', 'f3'];
      const testNext = () => {
        if (i >= variants.length) return toast('Alle 3 Falt-Varianten getestet.');
        sec.classList.remove('f1', 'f2', 'f3');
        sec.classList.add(variants[i]);
        sec.classList.toggle('open');
        i++;
        setTimeout(testNext, 600);
      };
      testNext();
      return;
    }
    if (a === 'qdadd') {
      const cat = ($('#qdcat') || {}).value, type = ($('#qdtype') || {}).value, rank = ($('#qdrank') || {}).value;
      const c = CAT[cat]; if (!c) return;
      const h = {id: 'q_' + uid(), name: `Test: ${c.short}`, cat, type, rank, desc: 'DEV-Test-Quest', created: dkey()};
      if (type === 'count') h.target = 10;
      if (type === 'once') h.due = dkey(3);
      S.habits = S.habits || []; S.habits.unshift(h); save(); renderView(); toast(`Quest „${h.name}“ (${type}, ${rank}) angelegt.`);
      return;
    }
    if (a === 'qdtpl') { const favs = (S.shopFav || []).filter(f => ITEM[f] && ITEM[f].type === 'habit'); if (!favs.length) return toast('Keine Quest-Vorlagen in Favoriten.'); favModal(); return; }
    if (DEV_PULT.tab === 'draussen') { if (a === 'again' && DEV_PULT.lastWalk) return devPultWalk(DEV_PULT.lastWalk); if (a === 'rand') return devPultWalk(pick(walkDevList().filter(x => x.id !== 'door')).id); }
    if (a === 'again' && DEV_PULT.last) return devPultGo(DEV_PULT.last);
    if (a === 'rand') { const l = DEV_PIXEL_CONTENT.filter(it => it.group === DEV_PULT.tab); return devPultGo(pick(l).id); }
    if (!p) return;
    if (a === 'prev' || a === 'next') return devPultMonster(keys[(keys.indexOf(p.line) + (a === 'next' ? 1 : keys.length - 1)) % keys.length]);
    if (a === 'clown') { p.equip = Object.assign({}, p.equip); if (p.equip.face === 'clownnase') p.equip.face = DEV_PULT.facePrev || null; else { DEV_PULT.facePrev = p.equip.face || null; p.equip.face = 'clownnase'; } _petCache.clear(); save(); renderView(); }
  });
  const ln = $('#dpline'), st = $('#dpstage');
  if (ln) ln.onchange = () => devPultMonster(ln.value);
  if (st) st.onchange = () => devPultMonster(null, +st.value);
}
function devPultWalk(id) { // Reiter „Draußen“
  DEV_PULT.lastWalk = id; DEV_PULT.runAt = Date.now(); walkDevGo(id); const it = walkDevList().find(x => x.id === id);
  const h = $('#dphint'); if (h) h.textContent = (id === 'door' ? '' : 'Draußen: ') + (it ? it.name : id);
  if (id === 'door') { renderView(); devPultRefresh(); } else document.querySelectorAll('[data-dpwalk]').forEach(b => b.classList.toggle('last', b.dataset.dpwalk === id));
}
/* ---------- v3.185: schwebender DEV-Knopf + verschiebbares Fenster ---------- */
function devPultSync() {
  const on = !!(typeof S !== 'undefined' && S && S.dev); let fab = document.getElementById('devfab');
  if (!on) { if (fab) fab.remove(); const w = document.getElementById('devwin'); if (w) w.remove(); return; }
  if (!fab) { fab = document.createElement('button'); fab.type = 'button'; fab.id = 'devfab'; fab.className = 'devfab'; fab.textContent = 'DEV'; fab.setAttribute('aria-label', 'DEV-Testpult öffnen');
    fab.onclick = () => { if (fab.classList.contains('busy')) return devPultStopAll(); DEV_PULT.open = !DEV_PULT.open; devPultRefresh(); }; document.body.appendChild(fab); }
  fab.classList.toggle('on', !!DEV_PULT.open);
  const busy = devPultBusy(), w = document.getElementById('devwin'); fab.classList.toggle('busy', busy); const lbl = busy ? '■ STOPP' : 'DEV'; if (fab.textContent !== lbl) fab.textContent = lbl;
  if (w) w.classList.toggle('ghost', busy && DEV_PULT.ghost !== false); // v3.209: beim Abspielen fast unsichtbar und durchlässig – stört die Animation nicht
}
function devPultRefresh() {
  try {
    devPultSync(); let w = document.getElementById('devwin');
    if (!S.dev || !DEV_PULT.open) { if (w) w.remove(); return; }
    if (!w) {
      w = document.createElement('div'); w.id = 'devwin'; w.className = 'devwin'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'DEV-Testpult');
      w.innerHTML = '<div class="devwin-hd" id="devwinhd"><span>DEV-TESTPULT</span><small>ziehen = verschieben</small><button type="button" class="devwin-x" id="devwinmin" aria-label="Einklappen">_</button><button type="button" class="devwin-x" id="devwinx" aria-label="Schließen">X</button></div><div class="devwin-bd" id="devwinbd"></div>';
      document.body.appendChild(w); devPultDrag(w); w.querySelector('#devwinx').onclick = () => { DEV_PULT.open = false; devPultRefresh(); }; w.querySelector('#devwinmin').onclick = () => { DEV_PULT.min = !DEV_PULT.min; w.classList.toggle('min', DEV_PULT.min); devPultPlace(w); };
    }
    const p = S.pet, bd = w.querySelector('#devwinbd'), top = bd.scrollTop;
    bd.innerHTML = p && p.stage > 0 && !p.dead ? devPixelAnimationMenuHtml() : '<p class="dp-hint">Dafür braucht es ein geschlüpftes, lebendes Pixelmonster.</p>';
    bd.scrollTop = top; devPixelMenuBind(); w.classList.toggle('min', !!DEV_PULT.min); devPultPlace(w);
  } catch (e) { logErr('95:refresh', e); }
}
function devPultPlace(w) {
  const r = w.getBoundingClientRect(), P = DEV_PULT.pos || { x: innerWidth - r.width - 8, y: 64 };
  w.style.left = clamp(P.x, 60 - r.width, innerWidth - 60) + 'px'; w.style.top = clamp(P.y, 4, innerHeight - 44) + 'px';
}
function devPultDrag(w) {
  const hd = w.querySelector('#devwinhd'); let s = null;
  hd.addEventListener('pointerdown', e => { if (e.target.closest('#devwinx, #devwinmin')) return; const r = w.getBoundingClientRect(); s = { dx: e.clientX - r.left, dy: e.clientY - r.top }; try { hd.setPointerCapture(e.pointerId); } catch (er) { logErr('95:drag', er); } });
  hd.addEventListener('pointermove', e => { if (!s) return; DEV_PULT.pos = { x: e.clientX - s.dx, y: e.clientY - s.dy }; devPultPlace(w); });
  const up = () => { s = null; }; hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
}
setInterval(devPultSync, 300); // Knopf erscheint/verschwindet mit dem Entwicklermodus (auf allen Reitern); v3.209: 300 ms für Durchsichtig/Stopp
function devPixelAnimationStart(id) { devPixelContentStart(id, 'animation'); }
function devPixelReactionStartFromMenu(id) { devPixelContentStart(id, 'reaction'); }
/* v3.207: „Läuft gerade“ (Vorrang-Regel) jede Sekunde aktualisieren, solange das DEV-Fenster offen ist */
setInterval(() => { try { const el = document.getElementById('dpwho'); if (el && typeof vrWho === 'function') { const t = vrWho() + (typeof _ra !== 'undefined' && _ra ? ' · Reiter-Animation ' + _ra.id : ''); const b = el.querySelector('b'); if (b && b.textContent !== t) b.textContent = t; } } catch (e) { logErr('95:who', e); } }, 1000);
