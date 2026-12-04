/* ==========================================================================
   Pixelmon-Leben · Display-Effekte im echten Spiel (v3.158, Konzept docs/11 Paket A2 + A3)
   Bisher liefen 19 von 20 Display-Effekten nur über das DEV-Pult. Jetzt kommen sie selten und PASSEND von selbst:
     ⛈️ Gewitter bei echtem Gewitter/Starkregen · 🌌 Aurora / ☄️ Sternschnuppen am Abend nach einem Perfekten Tag ·
     📺 Fernsehabend abends an Ruhetag/Schonmodus · 🌸 Pixelblüte tagsüber im Frühling / nach einem Perfekten Tag ·
     🍽️ Knabbern bei großem Hunger · 🌊 Flut bei schlechter Hygiene · ⚡ Energieüberladung an einem Power-Tag (≥ 5 Quests) ·
     🔨 Glasbruch bei großer Langeweile · 🐈 Zoomies / 🛸 UFO als seltener Besuch ·
     Chaos (Schleim, Meteoriten, Atomic, Monster, Glitch, Wurm) NUR bei Lebendigkeit „Wild“ und höchstens 1× pro Woche.
   Regler S.settings.lifeFx: 'ruhig' (keine Display-Effekte) · 'normal' (Standard) · 'wild'.
   Budget S.lifeFxLog = {day, n, chaos}: 1 Effekt pro Tag (wild: 2). Zauberspiegel (Kamera) und Bluescreen (eigenes Easter Egg) nie automatisch.
   Nur wenn: Eigenleben an, Pixel-Reiter, Pixelmon wach/gesund (pfxCanRun), kein Dialog, keine DEV-Animation, ≥ 30 Min. nach dem Schlüpfen,
   ≥ 3 Min. nach App-Start und ≥ 15 s ohne Antippen (nichts unterbricht den Nutzer). Start über pfxStart(id, {source: 'game'}).
   ========================================================================== */
const LIFEFX_CHECK_MS = 45000, LIFEFX_CHANCE = 0.25, LIFEFX_CHAOS = ['slime', 'meteors', 'atomic', 'monster', 'glitch', 'wurm', 'chickens'];
const _lifeFx = { t0: Date.now(), lastInput: 0, timer: 0 };
function lifeFxLevel() { const v = S && S.settings && S.settings.lifeFx; return v === 'ruhig' || v === 'wild' ? v : 'normal'; }
function lifeFxLog() { S.lifeFxLog = S.lifeFxLog || { day: '', n: 0, chaos: 0 }; if (S.lifeFxLog.day !== dkey()) { S.lifeFxLog.day = dkey(); S.lifeFxLog.n = 0; } return S.lifeFxLog; }
/* passende Effekte für den Moment: [[id, Gewicht], …] – ohne Budget/Zufall (testbar) */
function lifeFxCandidates(at) {
  const p = S.pet; if (!p || !p.st) return [];
  const d = at || new Date(), h = d.getHours(), mon = d.getMonth() + 1, k = dkey(), st = p.st;
  const evening = h >= 18 && h < 23, night = h >= 21 || h < 1, day = h >= 8 && h < 18;
  const perfect = !!(S.perfect && S.perfect[k]), rest = (typeof isRest === 'function' && isRest(k)) || !!(S.hard && S.hard[k]);
  const wx = typeof wxKind === 'function' ? wxKind() : null, doneToday = (S.habits || []).filter(x => !x.archived && doneOn(x, k)).length;
  const L = [];
  if (wx === 'thunder' || wx === 'storm') L.push(['fx-gewitter', 5]);
  if (evening && perfect) L.push(['aurora', 4]);
  if (night && perfect) L.push(['starfall', 4]);
  if (evening && rest) L.push(['fx-tv', 4]);
  if (day && (perfect || (mon >= 3 && mon <= 5))) L.push(['garden', 1.5]);
  if (st.hunger < 25) L.push(['fx-knabbern', 3]);
  if (st.hygiene < 25) L.push(['fx-flut', 3]);
  if (doneToday >= 5) L.push(['power', 2]);
  if (st.fun < 15) L.push(['fx-glasbruch', 1]);
  if (h >= 14 && h < 21) L.push(['fx-zoomies', 0.5]);
  if (night) L.push(['ufo', 0.4]);
  /* v3.226: passende Anlässe auch für die bisherigen „nur Wild“-Effekte (selten, ohne Chaos-Wochenbudget) */
  const wd = d.getDay();
  if (h >= 23 || h < 2) L.push(['illuminati', 0.5]);                              // spät nachts: Verschwörungs-Stunde
  if (wd === 1 && h >= 7 && h < 11) L.push(['glitch', 0.6]);                      // Montagmorgen: Realitätsfehler
  if ((wd === 0 || wd === 6) && h >= 7 && h < 11) L.push(['chickens', 0.5]);      // Wochenend-Morgen: Hühner
  if (st.hygiene >= 25 && st.hygiene < 45) L.push(['slime', 0.8]);              // etwas ungepflegt: Schleim
  if (night && (wx === 'clear' || wx === 'sun')) L.push(['meteors', 0.4]);       // klare Nacht: Meteoriten
  if (day && st.fun < 35) L.push(['monster', 0.6]);                             // will Aufmerksamkeit: Gesicht an die Scheibe
  if (doneToday >= 8) L.push(['atomic', 0.6]);                                  // Produktivitäts-Explosion
  if (lifeFxLevel() === 'wild' && Date.now() - (lifeFxLog().chaos || 0) > 7 * 864e5) LIFEFX_CHAOS.forEach(id => L.push([id, 0.5]));
  return L.filter(([id]) => typeof PFX_DEFS !== 'undefined' && PFX_DEFS[lifeFxHandler(id)]);
}
function lifeFxHandler(id) { const it = typeof devPixelContentById === 'function' && devPixelContentById(id); return (it && it.runner === 'pfx' && it.handler) || id; } // Katalog-ID → Pixel-FX-Handler (z. B. fx-knabbern → fx-bite)
function lifeFxReady() {
  const p = S && S.pet; if (!p || !lifeOn() || pixelWorldPaused() || lifeFxLevel() === 'ruhig') return false;
  if (!pfxCanRun() || (typeof _pfx !== 'undefined' && _pfx) || document.querySelector('#mod') || document.hidden) return false;
  if (typeof devAnyAnimationActive === 'function' && devAnyAnimationActive()) return false;
  if (typeof bsodOn !== 'undefined' && bsodOn) return false;
  if (typeof vrMay === 'function' && !vrMay('effect')) return false; // v3.189 Vorrang-Regel: wartende Fenster, Morgenruhe, Update, Polaroid …
  if (now() - (p.born || 0) < 30 * 60000 || Date.now() - _lifeFx.t0 < 3 * 60000 || Date.now() - _lifeFx.lastInput < 15000) return false;
  return lifeFxLog().n < (lifeFxLevel() === 'wild' ? 2 : 1);
}
function lifeFxCheck(force) {
  try {
    if (!force && (!lifeFxReady() || Math.random() > LIFEFX_CHANCE)) return false;
    const L = lifeFxCandidates(); if (!L.length) return false;
    let r = Math.random() * L.reduce((s, x) => s + x[1], 0), id = L[0][0]; for (const [i, w] of L) { r -= w; if (r <= 0) { id = i; break; } }
    if (!pfxStart(lifeFxHandler(id), { source: 'game' })) return false;
    if (typeof _life !== 'undefined' && _life) _life.lane = 3; if (_pfx) _pfx.lane = 3; // v3.189: Spur 3 – ein Antippen bricht den Effekt nicht mehr ab
    const log = lifeFxLog(); log.n++; if (LIFEFX_CHAOS.includes(id)) log.chaos = Date.now(); save();
    try { track('life_fx', { id }); } catch (e) { logErr('lifefx:track', e); }
    return id;
  } catch (e) { logErr('lifefx:check', e); return false; }
}
['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { _lifeFx.lastInput = Date.now(); }, { passive: true, capture: true }));
_lifeFx.timer = setInterval(() => lifeFxCheck(false), LIFEFX_CHECK_MS); // eigener Takt (kein Boot-Hook: tests/runtime zählt die Hooks)
try { EV_NAMES.life_fx = 'Display-Effekt im Spiel'; } catch (e) { logErr('lifefx:ev', e); }
