/* ================= LOOP & BOOT ================= */
let lastNeeds = '', lastNeedToast = {}, _tickN = 0;
let APP_READY = false; // true, sobald load() + boot() gelaufen sind (bei IndexedDB-Spielständen startet die App erst nach dem asynchronen Laden)
function slowTick() {
  if (!APP_READY || !S) return;
  simulate(); if (!document.hidden) S.lastActive = now(); checkFocus(); creditAddicts(); checkTrip(); checkBirthday(); maybeVisitor(); checkBsod(); stepTick();
  const p = S.pet;
  if (p && p.stage > 0 && !p.dead) {
    const nd = S.petPause ? [] : needs(p); const key = nd.join(',');
    if (key !== lastNeeds) {
      const msg = {feed: 'hat Hunger', play: 'langweilt sich', poop: 'hat ein Häufchen gemacht', clean: 'ist schmutzig', med: 'ist krank', light: 'ist müde – mach das Licht aus', disc: 'ruft nach dir'};
      nd.filter(x => !lastNeeds.split(',').includes(x)).forEach(x => { if (now() - (lastNeedToast[x] || 0) > 30 * 6e4) { lastNeedToast[x] = now(); if (S.settings.notif.petInApp && !document.hidden) { toast(`${esc(p.name || 'Dein Pixelmonster')} ${msg[x]}.`); sfx('call'); } if (S.settings.notif.on && S.settings.notif.pet) notifyNow(p.name || 'Dein Pixelmonster', msg[x] + '.'); } });
      const czh = typeof czHold === 'function' && czHold();   // v3.242: Zerstörung draußen – Ansicht nicht neu bauen, bis aufgeräumt ist
      lastNeeds = key; if (S.ui.tab === 'pet' && mode === 'normal' && !$('#mod') && !czh) renderView(); else renderNav();
    } else if (S.ui.tab === 'pet' && mode === 'normal' && !$('#mod') && FRAME % 4 === 0 && !(typeof czHold === 'function' && czHold())) renderView();
  }
  if (p && p.stage === 0 && !p.dead && now() >= p.hatchAt) { anim = null; hatch(); }
  if (p && p.stage === 0) { const el = $('#eggleft'); if (el) el.textContent = eggLeftTxt(Math.max(0, Math.ceil((p.hatchAt - now()) / 1000))); }
  if (p && p.dead && !$('#mod') && S.ui.tab === 'pet' && !$('#newegg')) renderView();
  if (++_tickN % 4 === 0) save();
}
function boot() { hooks.runBefore('boot'); bootCore(); hooks.runAfter('boot'); }
function bootCore() {
  try { installFrameLooks(); } catch (e) { logErr('90:22', e); }
  try { registerCustomCats(); } catch (e) { logErr('90:23', e); }
  setTimeout(() => { try { stepTick(); } catch (e) { logErr('90:24', e); } }, 1500);
  S.ui.tab = 'pet'; resetTransientUI('pet'); if (S.ui.questCat === 'archive') S.ui.questCat = 'all'; if (!SHOP_GROUPS.some(g => g.id === S.ui.shopGrp)) S.ui.shopGrp = SHOP_GROUPS[0].id; delete S.ui.shopNew; S.ui.miniEdit = false; /* v3.211: Filter und Shop-Bereich bleiben über Neustarts erhalten */
  ITEMS.forEach(i => { if (i.free && i.type === 'deco') S.owned[i.id] = true; });
  if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) document.body.classList.add('native');
  document.getElementById('app').innerHTML = `<div class="top" id="topbar"></div><div id="view"></div>`;
  const k = dkey();
  let _cb = false; if (S.lastOpen && S.onboard && kDays(S.lastOpen, k) >= 2) { const last = S.lastOpen, far = kDays(last, k) >= 3; if (far) { S.stats.comebacks++; addCoins(30); } _cb = true; popupLater('comeback', () => comebackModal(last, k, far ? 30 : 0), 1); }
  if (S.lastOpen && S.lastOpen !== k && S.pet && S.pet.stage > 0) setTimeout(() => { try { petSayFrom('back', true); } catch (e) { logErr('90:31', e); } }, 3500);
  S.lastOpen = k;
  if (has('kuehlschrank') && S.fridgeDay !== k) { S.fridgeDay = k; upgUse('kuehlschrank'); const sn = pick(ITEMS.filter(i => i.type === 'food' && !i.free && !i.cooked && !i.ev && i.price <= 26)); S.inv[sn.id] = (S.inv[sn.id] || 0) + 1; setTimeout(() => toast(`🧊 Im Kühlschrank lag heute: <b>${esc(sn.name)}</b>`), 2500); }
  if (S.settings.rest) { S.restDays = S.restDays || []; if (!S.restDays.includes(k)) { S.restDays.push(k); S.stats.restDays++; } }
  if (S.pet && S.pet.stage === 0 && now() >= S.pet.hatchAt) { anim = null; setTimeout(hatch, 400); }
  simulate(); S.lastActive = now(); creditAddicts(); checkTrip(); checkBirthday(); renderTop(); renderView();
  if (!_cb) popupLater('week', () => weekAuto(), 6);
  if (!_cb && S.pet && S.pet.weak && !S.pet.dead) setTimeout(() => toast(`🥺 <b>${esc(S.pet.name)}</b> ist ganz schwach, weil du länger weg warst. Füttern und kümmern – dann erholt es sich!`, 6000), 2500);
  if (!S.pet && !S.onboard) welcome(); else if (!S.pet) eggModal();
  try { fixedApply(); } catch (e) { logErr('90:40', e); } scheduleNotifs(); checkAch(); save();
}

// Onboarding & Accessibility hooks
hooks.after('boot', () => { try { onboardingInit(); } catch (e) { logErr('90:onboard', e); } });
hooks.after('boot', () => { try { a11yInit(); } catch (e) { logErr('90:a11y', e); } });

const lcdCanvas = document.createElement('canvas'); lcdCanvas.width = W; lcdCanvas.height = H;
function startApp() { load(); setupLCD(lcdCanvas); boot(); APP_READY = true; }
/* Liegen Ereignisse/Fotos in IndexedDB (async), erst laden, dann starten. Sonst wie früher sofort und synchron. */
if (extraInIdb() && idbAvailable()) preloadExtras().catch(e => { logErr('90:boot', e); XMODE = 'hold'; }).then(startApp);
else { if (extraInIdb()) { XMODE = 'hold'; logErr('idb:preload', 'IndexedDB markiert, aber nicht verfügbar'); } startApp(); }
function renderLoop() { /* v3.237: selbst planender Takt statt setInterval – im Unruhig-Modus kürzer (renderMs, 99-pixel-life.js) */
  if (document.hidden || (typeof screenCovered === 'function' && screenCovered())) { setTimeout(renderLoop, 400); return; } // v3.256/257: verborgen oder vom Retro-PC verdeckt – Display steht still (keine Animationen, keine Töne dahinter)
  try { if (APP_READY && S) { FRAME++; if (S.ui.tab === 'pet' && document.body.contains(lcd)) render(); } } catch (e) { logErr('90:render', e); }
  setTimeout(renderLoop, typeof renderMs === 'function' ? renderMs() : 120);
}
setTimeout(renderLoop, 0); // erst nach dem Laden ALLER Skripte starten: spätere Dateien (99-*) deklarieren let-Variablen wie _pfx, die render() braucht
setInterval(slowTick, 15000);
document.addEventListener('visibilitychange', () => { if (!APP_READY) return; if (!document.hidden) { slowTick(); bgMusic(); } else { stopMusic(); if (S) S.lastActive = now(); saveNow(); try { scheduleNotifs(); } catch (e) { logErr('90:47', e); } } });
window.addEventListener('pagehide', saveNow);

/* Central cleanup on unload/hide to prevent memory leaks from RAF, intervals, and event listeners */
let _cleanupDone = false;
function _cleanupApp() {
  if (_cleanupDone) return; _cleanupDone = true;
  // Clear all tracked intervals/timeouts (if any module registers them via _registerTimer)
  if (window._pyTimers) window._pyTimers.forEach(t => clearTimeout(t));
  if (window._pyIntervals) window._pyIntervals.forEach(t => clearInterval(t));
  // Cancel any pending RAF (modules should use lifeStart/pfxStart which handle their own cleanup)
  if (window._pyRAF) window._pyRAF.forEach(id => cancelAnimationFrame(id));
  // Clear icon caches to free canvas memory
  if (typeof _iconCache !== 'undefined' && _iconCache.clear) _iconCache.clear();
  if (typeof _itemIconCache !== 'undefined' && _itemIconCache.clear) _itemIconCache.clear();
  // Clear error log save timer
  if (typeof _errSaveT !== 'undefined') clearTimeout(_errSaveT);
  // Clear resize timer
  if (typeof _resizeTimer !== 'undefined') clearTimeout(_resizeTimer);
  // Clear kbComfort timers
  if (typeof revT !== 'undefined') clearTimeout(revT);
}
window.addEventListener('pagehide', _cleanupApp);
window.addEventListener('beforeunload', _cleanupApp);
// Also clean up when tab is hidden for extended period
document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(_cleanupApp, 5 * 60 * 1000); });

try { const CA = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if (CA) { CA.addListener('pause', () => { try { saveNow(); } catch (e) { logErr('90:49', e); } }); CA.addListener('resume', () => { try { simulate(); renderTop(); renderView(); } catch (e) { logErr('90:49', e); } }); } } catch (e) { logErr('90:49', e); }
const firstTouch = () => { if (!APP_READY) return; audio(); bgMusic(); window.removeEventListener('pointerdown', firstTouch); }; window.addEventListener('pointerdown', firstTouch);
try { if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) window.Capacitor.Plugins.App.addListener('backButton', () => appBack()); } catch (e) { logErr('90:51', e); }

// Wirkungen der neuen Spezial-Items (false = nicht anwendbar, nichts verbraucht)
const SPECIAL_FX = {
  sattmacher: p => { if (!needAlive()) return false; p.st.hunger = 100; toast('Pappsatt! 🍽️'); anim = {type: 'eat', t0: now()}; },
  launebombe: p => { if (!needAlive()) return false; p.st.fun = 100; anim = {type: 'bday', t0: now()}; sfx('fanfare'); toast('💥 Konfetti-Explosion! Laune voll.'); },
  schaumbad: p => { if (!needAlive()) return false; p.st.hygiene = 100; S.stats.poops += p.poops.length; p.poops = []; refreshDirt(p); anim = {type: 'sparkle', t0: now()}; toast('🛁 Blitzsauber!'); },
  energiestern: p => { if (!needAlive()) return false; p.st.energy = 100; anim = {type: 'spinjump', t0: now()}; toast('⭐ Volle Energie!'); },
  leichttee: p => { if (!needAlive()) return false; p.weight = baseWeight(p.stage); toast('🍵 Wieder im Idealgewicht.'); },
  benimmbuch: p => { if (!needAlive()) return false; p.st.discipline = clamp(p.st.discipline + 40, 0, 100); toast('📖 Disziplin +40'); },
  freundschaftsband: p => { if (!needAlive()) return false; addBond(60); anim = {type: 'happy', t0: now()}; toast('🎀 Bindung +60 – beste Freunde!'); },
  wunderduenger: () => { const G = gardenState(); const n = G.beds.filter(Boolean).length; if (!n) { toast('Im Garten wächst gerade nichts.'); return false; } G.beds.forEach(b => { if (b) { b.water = PLANTS[b.seed].water; b.planted = now() - PLANTS[b.seed].days * 864e5 - 1000; b.last = now(); } }); toast(`🌱 ${n} ${n === 1 ? 'Pflanze ist' : 'Pflanzen sind'} sofort erntereif!`); },
  samenpaket: () => { const G = gardenState(); const ids = Object.keys(PLANTS).filter(id => PLANTS[id].price); const got = []; for (let i = 0; i < 3; i++) { const id = pick(ids); G.seeds[id] = (G.seeds[id] || 0) + 1; got.push(PLANTS[id].n); } toast('🌰 Samen: ' + got.join(', ')); },
  teleportstein: () => { if (!S.trip) { toast('Dein Pixelmonster ist gerade nicht unterwegs.'); return false; } S.trip.start = now() - S.trip.dur * 6e4 - 1000; setTimeout(checkTrip, 300); toast('✨ Teleport! Gleich ist es zurück.'); },
  tricktrank: p => { if (!needAlive()) return false; const T = trickState(p); let n = 0; TRICKS.forEach((t, i) => { if (trickOpen(p, i) && T[t.id] < 100) { T[t.id] = Math.min(100, T[t.id] + 25); n++; } }); if (!n) { toast('Alle offenen Tricks sitzen schon.'); return false; } toast(`🎩 ${n} ${n === 1 ? 'Trick' : 'Tricks'} +25 % Übung`); },
  xpbonbon: p => { if (!needAlive()) return false; gainXP(150); toast('+150 XP!'); },
  farbtrank: p => { if (!needAlive()) return false; p.look = Object.assign({}, p.look, {col: pick(LOOK_COLORS.filter(c => c && c !== (p.look || {}).col))}); _itemIconCache.clear(); anim = {type: 'sparkle', t0: now()}; toast('🌈 Neue Farbe! (Zurück geht es in der Garderobe.)'); },
  grossheiltrank: p => { if (!needAlive()) return false; p.sick = false; p.st.health = 100; anim = {type: 'happy', t0: now()}; toast('❤️ Kerngesund!'); },
  partykanone: p => { if (!needAlive()) return false; p.st.fun = clamp(p.st.fun + 25, 0, 100); anim = {type: 'dance', t0: now()}; sfx('fanfare'); toast('🎉 Party! Laune +25'); },
  // v3.141
  gegnerbombe: () => { const L = (S.foes || []).filter(f => !f.addict && !f.defeated); if (!L.length) { toast('Kein aktiver Gegner in der Arena.'); return false; } const f = L.sort((a, b) => b.hp - a.hp)[0]; const d = damageFoe(f, 25, 'item'); sfx('hit'); track('foe_bomb', {foe: f.name, dmg: d}); toast(f.defeated ? `<b>BUMM!</b> ${esc(f.name)} ist besiegt!` : `<b>BUMM!</b> −${d} HP bei ${esc(f.name)} (noch ${f.hp}/${f.maxHp})`); },
  muenzsaeckchen: () => { S.coinBoost = (S.coinBoost || 0) + 3; toast(`💰 Die nächsten ${S.coinBoost} Quests geben doppelte Münzen.`); },
  regenwolke: () => { const G = gardenState(); const L = G.beds.filter(b => b && b.water < PLANTS[b.seed].water); if (!L.length) { toast(G.beds.some(Boolean) ? 'Alle Beete sind schon voll gegossen.' : 'Im Garten wächst gerade nichts.'); return false; } L.forEach(b => { b.water = PLANTS[b.seed].water; b.last = now(); }); toast(`🌧️ ${L.length} ${L.length === 1 ? 'Beet' : 'Beete'} voll gegossen!`); },
  putzfee: p => { if (!needAlive()) return false; const n = (p.poops || []).length, t = typeof toysOut === 'function' ? toysOut().length : 0; if (!n && !t && p.st.hygiene >= 95 && !(p.dirt || []).length) { toast('Hier ist schon alles blitzblank.'); return false; } S.stats.poops += n; p.poops = []; p.dirt = []; if (typeof refreshDirt === 'function') refreshDirt(p); if (t) { S.toysOut = []; try { toyBtnSync(); } catch (e) { logErr('putzfee', e); } } p.st.hygiene = clamp(p.st.hygiene + 20, 0, 100); anim = {type: 'sparkle', t0: now()}; toast(`✨ Putzfee war da!${n ? ' ' + n + ' Häufchen weg.' : ''}${t ? ' Spielzeug aufgeräumt.' : ''}`); },
  traumkissen: p => { if (!needAlive()) return false; p.st.energy = clamp(p.st.energy + 50, 0, 100); anim = {type: 'yawn', t0: now()}; toast('😴 Power-Nickerchen: Energie +50'); },
};


// v3.65 – Tastatur-Komfort: Enter/„Fertig“ schließt die Tastatur, Tippen daneben ebenso,
// das aktive Feld wird sichtbar gehalten, die untere Leiste weicht der Tastatur.
(function kbComfort() {
  try {
    const EDIT = 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]):not([type=file]):not([type=color]),textarea,[contenteditable="true"]';
    const isEdit = el => !!(el && el.matches && el.matches(EDIT));
    const root = document.documentElement;
    let baseH = window.innerHeight, baseW = window.innerWidth;   // v3.289: Drehen/Fenstergröße (Split-Screen, Kleinfenster) erkennt man an der Fensterbreite – screen.* beschreibt das ganze Gerät, die Tastatur ändert nur die Höhe
    const setVars = () => {
      if (Math.abs(window.innerWidth - baseW) > 40) { baseW = window.innerWidth; baseH = window.innerHeight; }
      const h = window.innerHeight; if (h > baseH) baseH = h;
      root.style.setProperty('--vvh', h + 'px');
      document.body.classList.toggle('kb', baseH - h > 120 && isEdit(document.activeElement));
    };
    const reveal = () => {
      const el = document.activeElement; if (!isEdit(el)) return;
      try { el.scrollIntoView({block: 'center', behavior: 'smooth'}); } catch (e) { logErr('90:90', e); }
    };
    let revT = 0;
    const revealSoon = d => { clearTimeout(revT); revT = setTimeout(reveal, d); };
    window.addEventListener('resize', () => { setVars(); if (isEdit(document.activeElement)) revealSoon(120); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { setVars(); if (isEdit(document.activeElement)) revealSoon(120); });
    document.addEventListener('focusin', e => {
      const el = e.target; if (!isEdit(el)) return;
      if (el.tagName === 'INPUT') { try { el.enterKeyHint = 'done'; } catch (x) { logErr('90:98', x); } }
      setVars(); revealSoon(350); // Tastatur braucht einen Moment zum Einfahren
    });
    document.addEventListener('focusout', () => setTimeout(setVars, 150));
    // Enter in einzeiligen Feldern = fertig (Textfelder mit mehreren Zeilen behalten den Zeilenumbruch)
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
      const el = e.target; if (!el || el.tagName !== 'INPUT' || !isEdit(el)) return;
      setTimeout(() => { if (document.activeElement === el) el.blur(); }, 0);
    });
    // Tippen auf eine freie Fläche schließt die Tastatur (Buttons funktionieren ganz normal weiter)
    let pdActive = null;
    document.addEventListener('pointerdown', () => { pdActive = document.activeElement; }, true);
    document.addEventListener('click', e => {
      const a = document.activeElement;
      if (!isEdit(a) || a !== pdActive) return;
      if (e.target.closest && e.target.closest(EDIT + ',label,select,option')) return;
      a.blur();
    });
    setVars();
  } catch (e) { logErr('90:118', e); }
})();
