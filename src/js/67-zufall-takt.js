/* ================= ZUFALLS-TAKT & STOPP-KNOPF (v3.226) =================
   Wunsch von Andi: Alle Animationen (außer Bluescreen und Virus-Wurm) dürfen auch einfach so ab und zu laufen – etwa alle
   15–30 Minuten eine. Was läuft, hängt davon ab, wo das Pixelmonster gerade ist:
     draußen (Magischer Port)  → eine Außen-Animation (WALK_EXTRA, 65-welt-extras.js)
     Pixel-Reiter (drinnen)  → ein Display-Effekt oder eine Alltagsszene (Katalog DEV_PIXEL_CONTENT, Gruppen display/alltag)
     anderer Reiter          → die Reiter-Animation dieses Reiters (RA_DEFS, 67-reiter-anim.js)
   Nie, solange ein Fenster offen ist, du gerade tippst (15 s), das Pixelmonster schläft oder die Vorrang-Regel es verbietet.
   Aus: Einstellungen → Pixelmonster → „Zufällige Animationen“ (S.settings.rndAnim) oder Lebendigkeit „Ruhig“.
   Stopp-Knopf: Läuft eine längere automatische Animation (> 4 s), erscheint unten rechts ein halbdurchsichtiger „■ Stopp“-Knopf.
   Merker: S.ui.rndNext (nächster Termin), S.ui.rndLast (zuletzt). Test: tests/zufall-takt.test.js */
const RND_CFG = { minMs: 15 * 60000, maxMs: 30 * 60000, checkMs: 30000, quietMs: 15000, stopMin: 4 };
const RND_SKIP = ['bsod', 'wurm', 'fx-spiegel'];   // Bluescreen + Wurm haben eigene Anlässe, der Zauberspiegel braucht die Kamera
let _rndInput = 0;
if (typeof vrOnInput === 'function') vrOnInput(t => { _rndInput = t; });   // v3.243: Eingaben kommen aus der einen Quelle (39-vorrang.js)
function rndOn() { return !!(S && S.settings && S.settings.rndAnim !== false && (typeof lifeOn !== 'function' || lifeOn()) && (typeof lifeFxLevel !== 'function' || lifeFxLevel() !== 'ruhig')); }
function rndNextSet() { if (wildOn()) { S.ui.rndNext = now() + 6000 + Math.floor(Math.random() * 9000); return; }   // v3.258 WILD: kein Stillstand – alle 6–15 s etwas
  S.ui.rndNext = now() + (RND_CFG.minMs + Math.floor(Math.random() * (RND_CFG.maxMs - RND_CFG.minMs))) / (typeof restlessK === 'function' ? restlessK() : 1); }
function rndPoolInside() {
  if (typeof DEV_PIXEL_CONTENT === 'undefined' || typeof PFX_DEFS === 'undefined') return [];
  return DEV_PIXEL_CONTENT.filter(x => (x.group === 'display' || x.group === 'alltag') && x.runner === 'pfx' && !RND_SKIP.includes(x.id) && PFX_DEFS[x.handler || x.id]).map(x => x.handler || x.id);
}
const rndShuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function rndTick(force) {
  if (!S || !S.ui) return false;
  if (!force && (!rndOn() || document.hidden || (typeof screenCovered === 'function' && screenCovered()) || document.querySelector('#mod .sheet') || Date.now() - _rndInput < (wildOn() ? 3000 : RND_CFG.quietMs))) return false;
  if (!S.ui.rndNext) { rndNextSet(); save(); return false; }
  if (!force && now() < S.ui.rndNext) return false;
  const p = S.pet; if (!p || p.dead || !p.stage || p.sleeping || p.lightOff || S.trip || S.focus) return false;
  let what = '';
  if (S.walk) {
    const o = typeof _wk !== 'undefined' && _wk && _wk.phase === 'out' ? _wk.o : null; if (!o || o.modal || !o.plat || !['stand', 'walk'].includes(o.st) || (o.act && o.act.dur > 2.5)) return false;
    for (const n of rndShuffle(Object.keys(WALK_EXTRA).filter(n => WALK_EXTRA[n].w > 0 && walkActAllowed(n) && 'walk:' + n !== S.ui.rndLast))) { o.act = null; o.tx = null; o.after = null; o.afterAct = null; if (walkExtraStart(o, n, performance.now(), true)) { what = 'walk:' + n; break; } }
  } else if (S.ui.tab === 'pet') {
    if (!(typeof pfxCanRun === 'function' && pfxCanRun()) || (typeof _pfx !== 'undefined' && _pfx) || (typeof devAnyAnimationActive === 'function' && devAnyAnimationActive())) return false;
    if (typeof vrMay === 'function' && !vrMay('effect')) return false;
    const L = rndPoolInside().filter(h => h !== S.ui.rndLast), h = L.length ? pick(L) : null;
    if (h && pfxStart(h, { source: 'game' })) { if (_pfx) _pfx.lane = 3; if (typeof _life !== 'undefined' && _life) _life.lane = 3; what = h; }
  } else {
    for (const id of rndShuffle(Object.keys(RA_DEFS).filter(id => RA_DEFS[id].tab === S.ui.tab && id !== 'flag'))) if (raStart(id)) { what = 'ra:' + id; break; }
  }
  if (!what) return false;
  S.ui.rndLast = what; rndNextSet(); if (typeof track === 'function') track('rnd_anim', { id: what }); save(); return what;
}
setInterval(() => { try { rndTick(false); } catch (e) { logErr('rnd:tick', e); } }, RND_CFG.checkMs);
/* v3.258 WILD-Modus (Einstellungen → Pixelmonster → Lebendigkeit „Wild“): Test „kein Stillstand“ – man ist nur kurz in der App,
   also läuft dauernd etwas. Öfter prüfen (alle 3 s), und ist der Magische Port frei, geht das Pixelmonster nach kurzer Ruhe von selbst
   hinaus (dort zerstört es nach wenigen Sekunden, siehe CZ_WILD in 65-welt-zerstoerung.js). */
function wildOn() { return !!(S && S.settings && S.settings.lifeFx === 'wild' && rndOn()); }
setInterval(() => { try {
  if (!wildOn() || document.hidden || (typeof screenCovered === 'function' && screenCovered())) return; rndTick(false);
  const p = S.pet; if (S.walk || !p || p.dead || !p.stage || p.sleeping || p.lightOff || S.trip || S.focus || S.petPause || S.ui.tab !== 'pet') return;
  if (document.querySelector('#mod .sheet') || Date.now() - _rndInput < 8000 || (typeof _pfx !== 'undefined' && _pfx)) return;
  if (typeof portalOn === 'function' && portalOn() && typeof walkStart === 'function') walkStart();
} catch (e) { logErr('wild:tick', e); } }, 3000);

/* ---------- Stopp-Knopf für längere automatische Animationen ---------- */
function animStopState() {
  if (typeof _pfx !== 'undefined' && _pfx && _pfx.source === 'game' && _pfx.dur > RND_CFG.stopMin * 1000) return () => pfxEnd('user');
  if (typeof _ra !== 'undefined' && _ra && _ra.def.dur > RND_CFG.stopMin) return () => raEnd('abort');
  const o = typeof _wk !== 'undefined' && _wk && _wk.o;
  if (o && o.act && typeof WALK_EXTRA !== 'undefined' && WALK_EXTRA[o.act.n] && o.act.n !== 'spielzeug' && (o.act.dur || 0) > RND_CFG.stopMin) return () => { o.act = null; o.idleUntil = performance.now() + 800; };
  if (o && o.st === 'golf' && typeof walkGolfEnd === 'function') return () => walkGolfEnd(o, true);
  if (o && o.act && o.act.n === 'scene' && (o.act.dur || 0) > RND_CFG.stopMin) return () => { o.act = null; };
  return null;
}
let _animStopEl = null;
function animStopSync() {
  const fn = animStopState(), open = !!document.querySelector('#mod .sheet');
  if (fn && !open) {
    if (!_animStopEl) { const b = document.createElement('button'); b.id = 'animstop'; b.type = 'button'; b.setAttribute('aria-label', 'Animation beenden'); b.innerHTML = '<i></i>Stopp'; document.body.appendChild(b); _animStopEl = b; }
    _animStopEl.onclick = e => { e.stopPropagation(); const f = animStopState(); if (f) { try { f(); } catch (er) { logErr('animstop', er); } } sfx('sel'); animStopSync(); };
  } else if (_animStopEl) { _animStopEl.remove(); _animStopEl = null; }
}
setInterval(() => { try { animStopSync(); } catch (e) { logErr('animstop:sync', e); } }, 300);
