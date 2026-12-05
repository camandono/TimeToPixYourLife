/* ================= PFLEGE-AKTIONEN ================= */
function needAlive() { const p = S.pet; if (!p) return false; if (S.trip && !p.dead) { toast('Dein Pixelmonster ist gerade auf Ausflug.'); return false; } if (S.walk && !p.dead) { toast('🌀 Dein Pixelmonster ist draußen unterwegs – schließ den Magischen Port im Display, dann kommt es heim.'); return false; } if (p.dead) { toast('Dein Pixelmonster ist gestorben. Hol dir ein neues Ei.'); return false; } if (p.stage === 0) { toast('Erst muss das Ei schlüpfen – tipp drauf!'); return false; } return true; }
function asleepBlock() { const p = S.pet; if (p.lightOff) { toast('Psst … ' + esc(p.name || 'dein Pixelmonster') + ' schläft.'); sfx('no'); return true; } return false; }
function feed(id) { try {
  const p = S.pet, it = ITEM[id]; if (!needAlive() || asleepBlock()) return;
  if (!it.free && !(S.inv[id] > 0)) return toast('Nicht im Rucksack.');
  if (p.sick && it.kind !== 'drink') { if (typeof lifeNow === 'function') lifeNow('bad_item', 'no'); else anim = {type: 'no', t0: now()}; sfx('no'); return toast('Krank mag es nichts essen. Erst Medizin!'); }
  if (it.kind === 'meal' && p.st.hunger >= 98) { if (typeof lifeNow === 'function') lifeNow('failed_action', 'no'); else anim = {type: 'no', t0: now()}; sfx('no'); return toast('Pappsatt! Es schüttelt den Kopf.'); }
  if (typeof psnd === 'function') psnd(it.kind === 'drink' ? 'drink' : 'eat');
  if (!it.free) S.inv[id]--;
  const e = it.eff, m = has('napf') ? 1.2 : 1;
  p.st.hunger += (e.h || 0) * m; p.st.fun += (e.f || 0) * m; p.st.health += (e.he || 0) * m; p.st.energy += (e.e || 0) * m; p.weight += e.w || (it.kind === 'meal' ? 1 : 0);
  if (it.kind === 'snack') { p.snacks = (p.snackDay === dkey() ? (p.snacks || 0) : 0) + 1; p.snackDay = dkey(); if (p.snacks > 4 && Math.random() < 0.3) { p.sick = true; track('sick', {why: 'Süßes'}); toast('Zu viele Süßigkeiten … Bauchweh!'); } }
  for (const k in p.st) p.st[k] = clamp(p.st[k], 0, 100);
  S.stats.feeds++; careXP(1); track('feed', {item: id}); anim = {type: 'eat', t0: now(), item: id}; sfx('eat'); modalAfterUse(); save(); renderView();
} finally { /* v3.318: vorher Wrapper in 74-patches */ try { if (upgUse('napf') && ITEM[id] && ITEM[id].type === 'food') setTimeout(() => toast('Großer Napf: Essen wirkt 20 % stärker.', 1800), 900); } catch (e) { logErr('35:napf', e); } }
}
function useToy(id) { const _tp = S.pet, _cd0 = _tp && _tp.toyCd ? _tp.toyCd[id] : 0; try {
  if (typeof walkToyRedirect === 'function' && walkToyRedirect(id)) return; // v3.224: Pixelmonster draußen → Spielzeug zuwerfen
  const p = S.pet, it = ITEM[id]; if (!needAlive() || asleepBlock()) return;
  const cd = p.toyCd[id] || 0; if (cd > now()) return toast(it.name + ' wieder bereit in ' + Math.ceil((cd - now()) / 6e4) + ' Min.');
  if (p.st.energy < 8) return toast('Zu müde zum Spielen.');
  p.st.fun += it.eff.f || 0; p.st.discipline += it.eff.d || 0; p.st.energy += it.eff.e || -4; p.st.health += it.eff.he || 0; if (it.eff.b) addBond(it.eff.b); for (const k in p.st) p.st[k] = clamp(p.st[k], 0, 100);
  if (id === 'teddy' && p.st.fun < 50) p.st.fun += 15;
  p.toyCd[id] = now() + 2 * 36e5; careXP(2); track('toy', {item: id}); if (typeof lifeSoon === 'function') lifeSoon('toy_play', 4500); anim = {type: 'happy', t0: now()}; sfx('pet'); modalAfterUse(); save(); renderView(); toast(esc(it.name) + ': +' + (it.eff.f || 0) + ' Laune' + (it.eff.he ? ' · +' + it.eff.he + ' Gesundheit' : '') + (it.eff.e > 0 ? ' · +' + it.eff.e + ' Energie' : ''));
} finally { /* v3.318: vorher Wrapper in 74-patches */ if (_tp && _tp.toyCd && _tp.toyCd[id] !== _cd0) { toyShow(id); save(); try { toyBtnSync(); } catch (e) { logErr('35:toybtn', e); } } }
}
let _petTaps = []; // v3.159: Zeitstempel der letzten Streichler (Kitzeln = 4 in 2,5 s)
function doPet() { const p = S.pet; if (!needAlive() || asleepBlock()) return; p.st.fun = clamp(p.st.fun + 4, 0, 100); if (p.petDay !== dkey()) { p.petDay = dkey(); p.petN = 0; } if (p.petN++ < 5) { careXP(1); track('pet'); } _petTaps = _petTaps.filter(t => now() - t < 2500); _petTaps.push(now()); const tickled = _petTaps.length >= 4 && typeof lifeEvent === 'function' && lifeEvent('pet_tickle', 2, 'reaction'); if (tickled) { _petTaps = []; p.st.fun = clamp(p.st.fun + 3, 0, 100); } else { anim = {type: 'pet', t0: now()}; sfx('pet'); } if (S.hard[dkey()]) markMini('m4'); save(); renderView(); }
function medicine(id = 'basic') { const wasSick = S.pet && S.pet.sick; try {
  const p = S.pet; if (!needAlive()) return;
  if (id === 'basic') { if (!p.sick) { toast('Es ist nicht krank. Keine Medizin nötig!'); sfx('no'); return; } p.medDose = (p.medDose || 0) + 1; sfx('ok'); track('med', {item: 'spritze'}); if (p.medDose >= 2) { p.sick = false; p.medDose = 0; anim = {type: 'happy', t0: now()}; toast('Wieder gesund!'); careXP(2); } else toast('Noch eine Dosis nötig …'); }
  else { if (!(S.inv[id] > 0)) return; S.inv[id]--; if (id === 'medizin') { p.sick = false; p.st.health += 30; } if (id === 'vitamin') { p.st.health += 15; p.vitaminUntil = now() + 12 * 36e5; } if (id === 'elixier') { Object.keys(p.st).forEach(k => { if (k !== 'discipline') p.st[k] = 100; }); p.sick = false; } for (const k in p.st) p.st[k] = clamp(p.st[k], 0, 100); anim = {type: 'sparkle', t0: now()}; sfx('ok'); track('med', {item: id}); toast(esc(ITEM[id].name) + ' benutzt!'); }
  modalAfterUse(); save(); renderView();
} finally { /* v3.318: vorher Wrapper in 74-patches */ try { if (wasSick && S.pet && !S.pet.sick) worldFx('potion', ITEM.medizin ? ITEM.medizin.c : ['#ff5ca8', '#fff'], 5000, {kind: 'med'}); } catch (e) { logErr('35:medfx', e); } }
}
// Wecken: ab 70 % Energie klappt es, sonst grummelt es – beim 3. Versuch wacht es mürrisch auf
const WAKE_MIN = 70; let wakeTries = {n: 0, t: 0};
function tryWake() {
  const p = S.pet; if (!p || p.dead || p.stage === 0 || !(p.sleeping || p.lightOff)) return false; audio();
  const e = Math.round(p.st.energy); const nm = esc(p.name || 'Dein Pixelmonster');
  if (now() - wakeTries.t > 20000) wakeTries.n = 0; wakeTries.t = now();
  const wake = grumpy => { const bed = p.sleeping; p.sleeping = false; p.lightOff = false; if (bed) p.awakeUntil = now() + 30 * 60000; wakeTries.n = 0;
    if (grumpy) { p.st.fun = Math.max(0, p.st.fun - 12); anim = {type: 'no', t0: now(), idle: true}; sfx('no'); toast(`${nm} ist mürrisch aufgewacht … 😾 (−Laune)`); }
    else { anim = {type: 'stretch', t0: now(), idle: true}; sfx('ok'); if (typeof psnd === 'function') psnd('wake'); toast(`${nm} ist wach! ${bed ? 'In ca. 30 Min. wird es wieder müde.' : ''}`); }
    track('wake', {energy: e, grumpy: grumpy ? 1 : 0}); save(); renderView(); bgMusic(); };
  if (e >= WAKE_MIN) { wake(false); return true; }
  wakeTries.n++;
  if (wakeTries.n >= 3) { wake(true); return true; }
  anim = {type: 'grumble', t0: now(), idle: true}; sfx('no'); toast(`${nm} dreht sich grummelnd um … (Energie ${e} % – ab ${WAKE_MIN} % wacht es gern auf${wakeTries.n === 2 ? ', noch einmal stören weckt es mürrisch' : ''})`); return true;
}
function toggleLight() {
  const p = S.pet;
  if (needAlive()) { p.lightOff = !p.lightOff; sfx('switch'); track('light', {off: p.lightOff}); if (p.lightOff && !p.sleeping) toast('Licht aus. Dein Pixelmonster macht ein Nickerchen.'); if (!p.lightOff && p.sleeping) toast('Licht an – es blinzelt verschlafen.'); save(); renderView(); bgMusic(); }
  // v3.318 (vorher Wrapper in 73-patches): Besuch ist noch da → Licht an weckt das Pixelmonster; Display sofort neu zeichnen
  if (p && !p.lightOff && S.visitor && p.sleeping) { p.sleeping = false; p.wakeAt = now(); save(); toast(`${esc(S.visitor.name)} ist noch da und winkt!`); }
  try { render(); } catch (e) { logErr('35:light', e); }
}
function startClean() {
  if (!needAlive() || asleepBlock()) return; const p = S.pet; refreshDirt(p);
  const tool = (window._cleanTool && (window._cleanTool === 'schwamm' || has(window._cleanTool))) ? window._cleanTool : has('hochdruck') ? 'hochdruck' : has('schlauch') ? 'schlauch' : 'schwamm'; window._cleanTool = null;
  cleanState = {tool, scrub: 0, prog: 0}; mode = 'clean'; pointer = {x: 20, y: 40}; sfx('sel'); renderView();
}
function startPoop() { if (!needAlive()) return; if (!S.pet.poops.length) return toast('Keine Häufchen da.'); mode = 'poop'; pointer = null; sfx('sel'); renderView(); }
function flush() { if (!S.pet.poops.length) return; wave = now(); sfx('flush'); }
function discipline(kind) {
  const p = S.pet; if (!needAlive()) return;
  if (kind === 'scold') { if (p.fakeCall) { p.fakeCall = false; p.st.discipline = clamp(p.st.discipline + 25, 0, 100); toast('Es hat verstanden. Disziplin +25'); sfx('ok'); } else { p.st.fun = clamp(p.st.fun - 10, 0, 100); if (typeof lifeSoon === 'function' && lifeOn()) lifeSoon('scolded', 300); else anim = {type: 'no', t0: now()}; sfx('no'); toast('Es wollte wirklich etwas … Laune −10. Ermahnen nur, wenn es grundlos quengelt.'); } }
  else { if (p.fakeCall) { p.fakeCall = false; toast('Gelobt, obwohl es nur gequengelt hat. Naja …'); } else { p.st.fun = clamp(p.st.fun + 6, 0, 100); if (typeof lifeSoon === 'function' && lifeOn()) lifeSoon('praise', 300); else anim = {type: 'happy', t0: now()}; sfx('pet'); toast('Gelobt! Es strahlt.'); } }
  track('disc', {kind}); save(); renderView(); if ($('#trcv')) discModal(); else closeModal();
}
function train() {
  const p = S.pet; if (!needAlive() || asleepBlock()) return;
  if (p.st.energy < 15) return toast('Zu müde zum Trainieren.');
  p.st.energy -= 12; p.st.hunger = clamp(p.st.hunger - 5, 0, 100); p.weight = Math.max(baseWeight(p.stage) - 2, p.weight - 1); p.st.discipline = clamp(p.st.discipline + 3, 0, 100);
  if (p.trainDay !== dkey()) { p.trainDay = dkey(); p.trainN = 0; } if (p.trainN++ < 3) playXP(5); addBond(1);
  track('train'); anim = {type: 'train', t0: now()}; sfx('hit'); save(); renderView(); toast('Training! −Gewicht, +Disziplin');
}
const eggLeftTxt = s => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} Min.` : `${s} Sek.`;

