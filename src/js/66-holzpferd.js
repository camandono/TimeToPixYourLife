/* ================= VERSTECKTES HOLZPFERD (v3.335, Ideen-Runde 1 · D2.1) =================
   docs/26-story-konzept.md §6.3. Ab Kapitel 2 (S.saga.trojan) versteckt sich das Holzpferd höchstens 1× pro Tag an einem von
   12 festen Orten: in den ersten 3 Tagen nach dem Trojaner täglich, danach alle 2–3 Tage. Es zeigt sich erst, wenn der Spieler
   gerade an einem dieser Orte ist, bleibt ~8 s (sanftes Wippen, bei „Bewegung reduzieren“ still) und hüpft dann weg.
   Antippen: +5 Münzen (erstes Pferd +10), höchstens 2 Belohnungen pro Tag, kein XP. Fundorte in S.saga.horses ({id, t}),
   Zähler x/12 im Logbuch, Meta-Erfolg bei 12/12. NIE im Quest-Reiter, in Spielen, Fokus, Snake, Intro, PXY oder anderen Fenstern.
   Stand: S.saga.flags.horseDay (Tag der letzten Erscheinung), horseNext (frühester nächster Tag), horseRew {d, n}. */
const HORSE_MS = 8000, HORSE_HOP_MS = 700, HORSE_TICK_MS = 3000, HORSE_REW_MAX = 2;
const HORSE_PLACES = {
  pet: {n: 'Pixel-Reiter', ort: 'am Rand des Pixel-Reiters'}, shop: {n: 'Shop', ort: 'im Shop'}, more: {n: 'Mehr', ort: 'im Reiter Mehr'},
  stats: {n: 'Statistik', ort: 'in der Statistik'}, games: {n: 'Gameboard', ort: 'im Gameboard'}, diary: {n: 'Tagebuch', ort: 'im Tagebuch'},
  ach: {n: 'Erfolge', ort: 'bei den Erfolgen'}, settings: {n: 'Einstellungen', ort: 'in den Einstellungen'}, hotel: {n: 'Hotel', ort: 'im Pixelmonster-Hotel'},
  album: {n: 'Fotoalbum', ort: 'im Fotoalbum'}, rpcdesk: {n: 'Retro-PC', ort: 'auf dem Retro-PC-Desktop'}, rpcupd: {n: 'Updater', ort: 'im Update-Fenster'}
};
let _hrs = null;   // {place, el, t0, timer}
function horseFound() { return new Set((sagaState().horses || []).map(h => h && h.id).filter(id => HORSE_PLACES[id])); }
function horseQuiet() {
  return document.hidden || (typeof snkActive === 'function' && snkActive()) || !!S.focus || (typeof introActive === 'function' && introActive())
    || (typeof playOn === 'function' && playOn()) || (typeof pxyActive === 'function' && pxyActive()) || S.ui.tab === 'quests' || !!S.walk;
}
/* Wo ist der Spieler gerade? → Ort-ID und Element, an dem das Pferd erscheinen darf (oder null) */
function horsePlace() {
  if (typeof rpcOn === 'function' && rpcOn()) {
    if (typeof _rpc === 'undefined' || !_rpc.power || _rpc.booting || _rpc.disk) return null;
    const host = document.getElementById('rpcscr'); if (!host) return null;
    if (!_rpc.app) return {id: 'rpcdesk', host};
    if (_rpc.app === 'upd' && !(typeof updBusy === 'function' && updBusy())) return {id: 'rpcupd', host};
    return null;
  }
  const mod = document.getElementById('mod');
  if (mod) { const t = typeof modalTitle === 'string' ? modalTitle : '', host = mod.querySelector('.sheet'); if (!host) return null;
    if (t === 'Statistik') return {id: mod.querySelector('.gbsum') ? 'games' : 'stats', host};
    const id = t === 'Tagebuch' ? 'diary' : t === 'Erfolge & Album' ? 'ach' : t === 'Einstellungen' ? 'settings' : t === 'Pixelmonster-Hotel' ? 'hotel' : /^Fotoalbum/.test(t) ? 'album' : '';
    return id ? {id, host} : null; }
  if (document.querySelector('#modalRoot .modal')) return null;
  const host = document.getElementById('view'); if (!host) return null;
  return ['pet', 'shop', 'more'].includes(S.ui.tab) ? {id: S.ui.tab, host} : null;
}
function horseDue(k = dkey()) { const G = sagaState(), F = G.flags || {}; return !!G.trojan && F.horseDay !== k && (!F.horseNext || k >= F.horseNext); }
function horsePlan(k = dkey(), rnd = Math.random) {
  const G = sagaState(), t0 = G.flags.trojanAt || now(), fresh = now() - t0 < 3 * 86400000;
  G.flags.horseDay = k; G.flags.horseNext = kAdd(k, fresh ? 1 : 2 + (rnd() < .5 ? 0 : 1));
}
function horseTick(rnd = Math.random) {
  try {
    if (_hrs) { const P0 = horseQuiet() ? null : horsePlace(); if (!P0 || P0.id !== _hrs.place) horseGone(true); return null; }   // Ort verlassen/Fenster drüber → leise weg
    if (!S || !S.saga || !horseDue() || horseQuiet()) return null;
    const P = horsePlace(); if (!P) return null;
    const found = horseFound(), open = Object.keys(HORSE_PLACES).filter(id => !found.has(id)).length;
    if (rnd() > (found.has(P.id) && open ? .08 : .3)) return null;   // neue Orte bevorzugt
    return horseShow(P);
  } catch (e) { logErr('horse:tick', e); return null; }
}
function horseShow(P, dev) {
  if (_hrs) horseGone(true);
  const r = P.host.getBoundingClientRect(), right = Math.random() < .5, el = document.createElement('button');
  el.type = 'button'; el.className = 'hrs' + (right ? '' : ' hl'); el.setAttribute('aria-label', 'Verstecktes Holzpferd – antippen');
  el.innerHTML = `<img src="${trojanIcon(3, !right)}" alt="">`;
  const vw = window.innerWidth || 390, vh = window.innerHeight || 844, nav = document.querySelector('nav'), nb = nav && P.host.id === 'view' ? nav.getBoundingClientRect().top : vh;
  const lo = Math.max(r.top, 0) + 40, hi = Math.min(r.bottom, nb, vh) - 56, top = hi > lo ? lo + (hi - lo) * (.25 + Math.random() * .5) : Math.max(8, Math.min(vh - 56, lo));   // nur im sichtbaren Teil, nie über der Reiter-Leiste
  el.style.top = Math.round(top) + 'px'; el.style[right ? 'right' : 'left'] = Math.round(right ? Math.max(2, vw - r.right + 2) : Math.max(2, r.left + 2)) + 'px';
  el.onclick = e => { e.stopPropagation(); horseTap(); };
  document.body.appendChild(el);
  _hrs = {place: P.id, el, t0: now(), timer: setTimeout(() => horseGone(), HORSE_MS)};
  if (!dev) horsePlan(); track('horse_show', {place: P.id}); save();
  return P.id;
}
function horseGone(now_) {
  const H = _hrs; if (!H) return; _hrs = null; clearTimeout(H.timer);
  const reduce = typeof pfxReduced === 'function' && pfxReduced();
  if (now_ || reduce) { H.el.remove(); return; }
  H.el.classList.add('hop'); H.el.disabled = true; setTimeout(() => H.el.remove(), HORSE_HOP_MS);   // verschmitzt weg
}
function horseTap() {
  const H = _hrs; if (!H) return null; const G = sagaState(), k = dkey(), before = horseFound(), isNew = !before.has(H.place);
  const R = G.flags.horseRew && G.flags.horseRew.d === k ? G.flags.horseRew : (G.flags.horseRew = {d: k, n: 0});
  const first = !(G.horses || []).length; let coins = 0;
  if (R.n < HORSE_REW_MAX) { coins = addCoins(first ? 10 : 5, 'horse'); R.n++; }
  G.horses = Array.isArray(G.horses) ? G.horses : []; G.horses.push({id: H.place, t: now()}); if (G.horses.length > 60) G.horses.splice(0, G.horses.length - 60);
  const n = horseFound().size;
  if (isNew) sagaLog('horse', {n, ort: HORSE_PLACES[H.place].ort});
  if (isNew && n >= 12) { sagaLog('horse_all'); if (typeof checkAch === 'function') checkAch(); }
  track('horse_found', {place: H.place, coins, n}); sfx('ok');
  toast(coins ? `Holzpferd gefunden! +${coins} Münzen · ${n}/12` : `Holzpferd gefunden! ${n}/12 · für heute keine Münzen mehr`);
  H.el.classList.add('got'); _hrs = null; clearTimeout(H.timer); setTimeout(() => H.el.remove(), 400);
  save(); return {coins, n, isNew};
}
/* DEV: Pferd sofort am aktuellen Ort zeigen (zählt nicht als Tageserscheinung) */
function horseDev() { const P = horsePlace(); if (!P) { toast('Hier versteckt sich kein Holzpferd (anderen Ort öffnen).'); return null; } return horseShow(P, true); }
if (typeof window !== 'undefined') setInterval(() => horseTick(), HORSE_TICK_MS);
/* v3.367 (Welle 8, K1): Fenster auf/zu → Pferd sofort prüfen, nicht erst beim nächsten 3-s-Takt.
   Gemessen: ein Pferd vom Pixel-Reiter schwebte bis zu 3 s über einem frisch geöffneten Fenster (z. B. Gerät & Design). */
function horseRecheck() { try { if (_hrs) { const P0 = horseQuiet() ? null : horsePlace(); if (!P0 || P0.id !== _hrs.place) horseGone(true); } } catch (e) { logErr('horse:recheck', e); } }
if (typeof window !== 'undefined' && typeof MutationObserver !== 'undefined') { try { const mr = document.getElementById('modalRoot'); if (mr) new MutationObserver(() => { if (_hrs) horseRecheck(); }).observe(mr, {childList: true, subtree: true}); } catch (e) { logErr('horse:mo', e); } }
ACHIEVEMENTS.push(['horses12', 'Pferdeflüsterer', 'Alle 12 versteckten Holzpferde gefunden', s => new Set(((s.saga || {}).horses || []).map(h => h && h.id).filter(id => HORSE_PLACES[id])).size >= 12]);
