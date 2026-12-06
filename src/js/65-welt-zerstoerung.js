/* ================= ZERSTÖRUNG DRAUSSEN „PIXEL-CHAOS“ (v3.242, Wunsch von Andi 30.11.2026) =================
   Idee wie bei den Strichmännchen-Videos (Figur gegen den Bildschirm): Ist der Magische Port an und das Pixelmonster draußen, und
   du lässt die App eine Weile in Ruhe (CZ_CFG.idleMs ohne Berührung), fängt es an, den GANZEN Bildschirm auseinanderzunehmen –
   Schritt für Schritt immer wilder: mit dem Messer Knöpfe durchschneiden, Schrauben lösen, Bomben zünden, eine Energiewelle
   abfeuern, Feuer legen, mit Wasser löschen, Farben klauen, Ranken wachsen lassen, Blitze, Schwerelosigkeit, Graffiti.
   Kommst du zurück und tippst irgendwo hin, spult sich alles mit einer Animation zurück und ist wieder ganz normal; dann kannst
   du wieder scrollen und bedienen. (Während der Zerstörung ist eine durchsichtige Schicht drüber – der erste Tipp löst nichts
   in der App aus, er räumt nur auf.)
   - Echte Elemente werden NUR optisch verändert (inline transform/filter/clip-path, vorher gemerkt, danach genau zurückgesetzt).
     Nie verschachtelt (kein Element, das ein schon verändertes enthält oder darin liegt) → Zurücksetzen ist immer sauber.
   - Abgeschnittene Teile sind Kopien mit eingefrorenen Stilen (czDeepClone) in einer eigenen Ebene (#czlayer) – sie fallen mit
     Schwerkraft auf Flächen/den Boden. Wird die Seite neu gezeichnet, verschwinden Veränderungen einfach mit (nichts bleibt hängen).
   - FARBEN als Info (czColorKind): rot/orange = heiß → Feuer, blau = Wasser, grün = Ranken, gelb = Blitz, lila/pink = Magie.
     Beim Farbklau saugt das Pixelmonster die Farbe aus einem Element und macht damit das Passende woanders.
   - Kleine Fassung für den Alltag (`chaosmini`, Gewicht in WALK_ACTS): EINE Aktion mitten im Ausflug, die das Pixelmonster danach
     selbst wieder heil macht – ohne Sperr-Schicht; scrollst/tippst du, heilt es sofort.
   - Nicht bei „Bewegung reduzieren“, nicht bei offenem Fenster, nicht im Sticker-Modus. Einstellung: S.settings.chaos (Standard an).
   - Ton leise und gedrosselt über walkSnd (Ruhezone = stumm). Bildschirm aus = sowieso still (31-bildschirm-aus.js).
   Einhängepunkte: 65-welt-ausflug (Zustand 'chaos' in walkUpdate/walkPose/walkDraw, czTick in walkFrame, czAbort in walkClose/
   walkFinish, kein Hochnehmen), 90-loop-boot (kein renderView während czHold), 84-view-settings (Schalter). Doku: docs/12-welt-ausflug.md
   v3.274 MODULAR (ein gemeinsamer Scope, Ladereihenfolge = Dateiname): Diese Datei ist der Ablauf (Start/Ende, Takt, nächste Aktion,
   Welt-Schritt mit Feuer/Wasser/Partikeln, Zurückspulen, Anmeldung). Bausteine: -config (Zahlen, Listen, Material-Reaktionen CZ_MAT),
   -geometry (Polygone), -dom (Elemente verändern/zurücksetzen), -targets (Zielwahl, semantische Ebenen, Stehflächen),
   -parts (Teile, Schnitt, Zertrümmern), -physik (Starrkörper), -actions (die 19 Aktionen CZ_DO), -draw (Zeichnen, Beben). */
let _cz = null, _czIn = (typeof performance !== 'undefined' ? performance.now() : 0);
if (typeof document !== 'undefined') {
  if (typeof vrOnInput === 'function') vrOnInput((t, kind) => { if (kind === 'scroll' && _cz && !_cz.mini) return; _czIn = performance.now(); if (_cz && _cz.mini && !_cz.restore) czRestore('user'); });   // v3.275: Tippen aufs Combo-Pad heilt nicht   // v3.243: eine Eingabe-Quelle (39-vorrang.js)
  document.addEventListener('visibilitychange', () => {   // v3.281 (Andi): App minimiert → Zerstörung beenden; beim Zurückkommen keine alten Bruchstücke mehr
    if (document.hidden) { if (_cz) czAbort(); return; }
    if (!_cz) { const l = document.getElementById('czlayer'); if (l) l.innerHTML = ''; document.querySelectorAll('#czwipe, #czblock, #czglass, #czburn, #czdarkcss').forEach(e => e.remove()); document.body.classList.remove('czon'); document.querySelectorAll('.czdark').forEach(e => e.classList.remove('czdark')); }
  });
}
const czHold = () => !!(_cz && !_cz.mini);   // 90-loop-boot: solange zerstört ist, die Ansicht nicht neu zeichnen

/* ---------- Start / Ende ---------- */
function czCanStart(o, w) {
  if (!S || !S.settings || S.settings.chaos === false || S.settings.magicDoor === false) return false;
  if (!w || w.phase !== 'out' || !o || o.hidden || o.modal || !o.plat || !['stand', 'walk'].includes(o.st) || o.act || w.gr || w.pr) return false;
  if (document.hidden || document.querySelector('#mod .sheet') || document.body.classList.contains('stkedit') || (typeof _pol !== 'undefined' && _pol) || (typeof _wkDev !== 'undefined' && _wkDev)) return false;
  if (typeof pfxReduced === 'function' && pfxReduced()) return false;
  return true;
}
function czStart(o, ts, opt = {}) {
  if (_cz) return false; const w = _wk; if (!w || !o) return false;
  // v3.283: Battle Engine Combo-Integration – wenn C.combo existiert (aus Battle Engine), als seq verwenden
  const seqFromCombo = (typeof C !== 'undefined' && C && Array.isArray(C.combo) && C.combo.length) ? C.combo.slice() : null;
  const finalSeq = Array.isArray(opt.seq) ? opt.seq.slice() : seqFromCombo;
  _cz = { o, t0: ts, mini: !!opt.mini, only: opt.only || null, seq: finalSeq, seqMode: Array.isArray(finalSeq), onAct: opt.onAct || null, onDone: opt.onDone || null, recs: new Map(), pieces: [], fires: [], parts: [], drops: [], puddles: [], scorch: [], vines: [], bolts: [], paint: [], tags: [], bombs: [], cracks: [], crack: null, burns: [], stars: [], whirl: null, petCol: null, beam: null, n: 0, next: ts + (opt.mini ? 150 : 900), cur: null, restore: null, sy: window.scrollY, light: 0, shake: 0, hintT: ts + 4000, last: ts, hist: [] };
  // v3.283: Combo verbrauchen (einmalig)
  if (seqFromCombo && typeof C !== 'undefined' && C) { C.combo = null; }
  if (typeof walkSet === 'function') walkSet(o, 'chaos', { cz: { mv: null, pose: {} } }); else { o.act = null; o.plat = null; o.st = 'chaos'; o.cz = { mv: null, pose: {} }; }   // v3.243: ein Übergang
  if (!_cz.mini) { const b = document.createElement('div'); b.id = 'czblock'; b.setAttribute('aria-label', 'Tippen: alles wieder heil machen'); document.body.appendChild(b); _cz.block = b; document.body.classList.add('czon');
    const tap = e => { e.preventDefault(); e.stopPropagation(); if (_cz && !_cz.restore) czRestore('user'); }; b.addEventListener('pointerdown', tap); b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); });
    if (!walkQuiet()) toast(walkSay('ruft: „' + sayPick('cz', CZ_SAY) + '“'), 3200); S.stats.chaos = (S.stats.chaos || 0) + 1; if (typeof checkAch === 'function') checkAch(); }
  if (typeof track === 'function') track('walk_chaos', { mini: _cz.mini ? 1 : 0, act: opt.only || '' });
  return true;
}
function czRestore(why) {
  const C = _cz; if (!C || C.restore) return; const ts = performance.now();
  if (ts - C.t0 > CZ_CFG.rewindMaxMs || C.recs.size + C.pieces.length > CZ_CFG.rewindMaxN) return czWipe(C, why);   // v3.278 (Andi): nach langer/großer Zerstörung kein Zurückspulen (fehleranfällig), sondern einfacher Pixel-Vorhang
  C.restore = { t0: ts, why }; C.cur = null; C.beam = null; C.bombs = [];
  C.recs.forEach(r => { r.r0 = { tx: r.tx, ty: r.ty, rot: r.rot, burn: r.burn, wet: r.wet, gray: r.gray, hueA: r.hueA || 0 }; });
  C.pieces.forEach(p => { p.r0 = { x: p.x, y: p.y, rot: p.rot }; });
  walkSnd('rewind', true); if (!C.mini && why === 'user' && C.n > 0) { S.stats.chaosFix = (S.stats.chaosFix || 0) + 1; if (typeof checkAch === 'function') checkAch(); }
}
function czWipe(C, why) {   // Ausweich-Animation: Bildrauschen-Vorhang zieht zu → alles heil → Vorhang geht auf (immer zuverlässig, czCleanup)
  C.restore = { t0: performance.now(), why, wipe: true }; C.cur = null; C.beam = null; C.bombs = []; walkSnd('rewind', true);
  if (!C.mini && why === 'user' && C.n > 0) { S.stats.chaosFix = (S.stats.chaosFix || 0) + 1; if (typeof checkAch === 'function') checkAch(); }
  const d = document.createElement('div'); d.id = 'czwipe'; d.setAttribute('aria-hidden', 'true'); document.body.appendChild(d);
  setTimeout(() => { if (_cz === C) czCleanup(); }, 380); setTimeout(() => d.remove(), 800);
}
function czAbort() { if (_cz) czCleanup(); }
function czCleanup() {
  const C = _cz; if (!C) return; _cz = null; (C.texts || []).forEach(x => { try { if (x.node) x.node.textContent = x.orig; if (x.el) x.el.style.color = x.color; } catch (e) { logErr('cz:text', e); } }); C.recs.forEach(czRecReset); C.pieces.forEach(p => { if (p.cl) p.cl.remove(); if (p.src) p.src.style.clipPath = p.srcClip0 || ''; });   // v3.276 Buchstabensalat zurück; v3.278: Kommentar hatte das Zurücksetzen verschluckt
  document.querySelectorAll('.czdark').forEach(e => e.classList.remove('czdark')); { const sy = document.getElementById('czdarkcss'); if (sy) sy.remove(); }
  // v3.283: czdark-Flag in Records zurücksetzen
  C.recs.forEach(r => { r.czdark = false; });
  // v3.265: Explizit alle Geräte-Hüllen (device) von evtl. verbliebenen Brenn-Filtern befreien
  document.querySelectorAll('.device').forEach(el => { el.style.filter = ''; el.style.clipPath = ''; });
  czQuake(null, ''); ['czglass', 'czburn'].forEach(id => { const g2 = document.getElementById(id); if (g2) g2.remove(); });   // v3.258
  const l = document.getElementById('czlayer'); if (l) l.remove(); if (C.block) C.block.remove(); document.body.classList.remove('czon');
  const o = C.o; _czIn = performance.now(); if (o && o.cv) o.cv.style.translate = ''; if (o && o.st === 'chaos') { o.cz = null; o.st = 'fall'; o.vy = 0; o.fallChk = 0; }
  if (o && _wk && _wk.o === o && !C.mini) setTimeout(() => { try { if (_wk && _wk.o === o && o.plat && ['stand', 'walk'].includes(o.st)) { walkAct(o, 'wave', performance.now()); walkSnd('happy', true); } } catch (e) { logErr('cz:wave', e); } }, 900);
}

/* ---------- Takt (aus walkFrame) ---------- */
function czTick(o, w, ts, dt) {
  try {
    if (!_cz) { if (!S.settings || S.settings.chaos === false) return; if (ts - _czIn > (czWild() ? CZ_WILD.idleMs : CZ_CFG.idleMs) && czCanStart(o, w)) czStart(o, ts); return; }
    const C = _cz; if (C.o !== o || w.phase !== 'out') return czAbort();
    if (document.querySelector('#mod .sheet')) return czAbort();   // ein Fenster ging auf (z. B. automatisch) → sofort heil
    if (C.mini && Math.abs(window.scrollY - C.sy) > 2) czRestore('user');
    czWorld(C, dt, ts);
    if (C.restore && C.restore.wipe) return;   // v3.278: Pixel-Vorhang läuft
    if (C.restore) { const e = (ts - C.restore.t0) / CZ_CFG.restoreMs; if (e >= 1) return czCleanup(); czRestoreStep(C, czE(Math.min(1, e))); return; }
    if (!C.cur && ts >= C.next && !(C.o.cz && C.o.cz.mv)) czNextAct(C, ts);
  } catch (e) { logErr('cz:tick', e); czAbort(); }
}
/* ===== v3.282 (Andi): Kampf-Ablauf überarbeitet =====
   - Gewichtete Wahl: was in den letzten 6 Angriffen schon dran war, kommt seltener (keine Wiederholungs-Schleifen);
     Angriffe, die zur Lage passen, öfter (viele Ziele → Fläche; wenige → präzise; brennt etwas → Wasser).
   - Kleine Geschichten: nach manchen Angriffen folgt mit 35 % ein passender (CZ_FOLLOW).
   - Tempo nach Größe: kurze Pausen nach kleinen, eine Verschnaufpause (mit Jubel-Pose) nach großen Angriffen. */
const CZ_SIZE = { small: ['messer', 'schraube', 'bombe', 'kritzel', 'magie', 'ranke', 'bilder', 'buchstaben', 'kratzer', 'funken', 'pixelstaub', 'mini_bombe', 'sanft', 'dornen', 'shopwurf', 'spielzeugkick'], mid: ['energie', 'feuer', 'wasser', 'blitz', 'laser', 'farbe', 'wirbel', 'wohlfuehl', 'heilregen', 'flammenwand', 'aura'], big: ['plasma', 'freeze', 'blackhole', 'bomber', 'splitter', 'wut'] };
const czActSize = id => CZ_SIZE.big.includes(id) ? 'big' : CZ_SIZE.mid.includes(id) ? 'mid' : 'small';
const CZ_FOLLOW = { feuer: ['wasser'], blitz: ['energie', 'feuer'], ranke: ['feuer'], farbe: ['kritzel'], schraube: ['messer'], freeze: ['bombe', 'splitter'], wasser: ['blitz'], wohlfuehl: ['pixelstaub'], funken: ['kratzer'], mini_bombe: ['bombe'] };
function czPickAct(C, pool, targets) {
  const hist = C.hist || [], many = (targets || []).length > 12, few = (targets || []).length < 5;
  const W = pool.map(id => { let w = 1 / (1 + 2 * hist.filter(h => h === id).length); if (hist[hist.length - 1] === id) w *= .15;
    const sz = czActSize(id); if (many && sz === 'mid') w *= 1.4; if (few && sz === 'small') w *= 1.4; if (id === 'wasser') w *= C.fires.length ? 2.2 : .6; if (id === 'shopwurf') w *= S.ui && S.ui.tab === 'shop' ? 3 : .2; if (id === 'spielzeugkick') w *= typeof czToyTargets === 'function' && czToyTargets().length ? 2 : .2; return Math.max(.01, w); });
  let x = Math.random() * W.reduce((a, b) => a + b, 0); for (let i = 0; i < pool.length; i++) { x -= W[i]; if (x <= 0) return pool[i]; } return pool[pool.length - 1];
}
function czNextAct(C, ts) {
  if (C.mini && C.n >= 1 && !(C.seq && C.seq.length)) { C.next = ts + 9e9; if (typeof C.onDone === 'function') { try { C.onDone(C); } catch (e) { logErr('cz:seqdone', e); } } return czRestore('auto'); }   // v3.275: Combo (C.seq) läuft erst ganz durch
  // Prüfe ob noch Ziele da sind – wenn nicht, aufräumen
  const targets = czTargets({ free: false, noDevice: !czWild() });
  const restingPieces = C.pieces.filter(p => p.rest && p.cl.isConnected);
  const remainingCount = targets.length + restingPieces.length;
  if (!C.mini && remainingCount === 0 && C.fires.length === 0) {
    if (czBgMark(C, ts)) { C.next = ts + czR(900, 1600); C.o.cz.pose = { mood: 'happy', armsUp: true, squash: 1 }; return; }   // v3.276: hinterste Ebene – nur Ruß und Risse
    C.next = ts + 4000; C.o.cz.pose = { mood: 'happy', bub: 'heart', squash: 2 }; return;
  }
  // Kein Zeitlimit mehr – Pixelmon macht weiter bis Bildschirm leer
  /* v3.267: Neue Eskalations-Logik. Früher zählte der Fortschritt mit „+5 Polster“ und „<5 Ziele = Finale“ – bei wenig Inhalt auf dem Bildschirm
     (oder schon im ersten Schritt) kamen sofort Wut/Schwarzes Loch/Plasma und alles war nach einem Angriff Schrott. Jetzt:
       · Startwert = Anzahl der Ziele beim ersten Angriff (ohne Polster); Fortschritt = max(Zerstörungsgrad, Anzahl der Angriffe)
       · Die ersten 5 Angriffe sind IMMER klein (viele kleine Schäden), danach kleine + ein paar mittlere,
         mittlere ab ~Hälfte, GROSSE erst ab dem 11. Angriff UND bei Fortschritt ≥ 70 %
       · Finale (wenige Ziele übrig) erst ab dem 7. Angriff */
  if (C._initialTotal == null) C._initialTotal = Math.max(1, remainingCount);
  const n = C.n;
  const progress = clamp(Math.max(1 - remainingCount / C._initialTotal, (n - 5) / 24), 0, 1);
  const fewLeft = remainingCount < 5 && n >= 7;
  const small = CZ_SIZE.small, mid = CZ_SIZE.mid, big = CZ_SIZE.big;   // v3.355: eine Liste (CZ_SIZE) statt Kopie
  const sweep = ['wut', 'blackhole', 'plasma', 'freeze', 'splitter', 'laser', 'bomber', 'wirbel', 'bombe', 'mini_bombe'];     // Finale: letzte Stücke
  let pool;
  if (n < 5) pool = small;
  else if (fewLeft) {
    pool = sweep;
    const lastTargets = [...targets, ...restingPieces.map(p => p.cl)];
    if (lastTargets.length) C.nextTarget = pick(lastTargets);   // wird in Actions ausgewertet
  }
  else if (progress < .35) pool = small.concat(small, mid.slice(0, 3));
  else if (progress < .7 || n < 11) pool = small.concat(mid);
  else pool = mid.concat(big);
  // Wild-Modus: öfter große Aktionen – aber auch dort nicht gleich zu Beginn
  if (czWild() && n >= 5) pool = pool.concat(big, ['wut']);
  /* v3.355 (Sammelauftrag A3): Lern-Attacken erst nach der Kampfschule (atkOutOk, 61-kampfschule.js); sonst bleiben die freien. */
  if (typeof atkOutOk === 'function') { const ok = pool.filter(atkOutOk); pool = ok.length ? ok : CZ_SIZE.small.filter(atkOutOk); if (!pool.length) pool = ['kratzer']; }
  let id = C.seq && C.seq.length ? C.seq.shift() : C.only || (C.nextId || czPickAct(C, pool, targets));   // v3.275: Combo-Pad gibt die Reihenfolge vor · v3.282: gewichtete Wahl statt reinem Zufall
  C.nextId = null;
  if (id === C.lastId && !C.only && !C.seqMode && pool.length > 1 && Math.random() < .8) id = pick(pool.filter(a => a !== id));   // v3.267: Wiederholung nur aus dem Pool (vorher aus ALLEN Aktionen → große Angriffe sprangen früh dazwischen)
  if (id === 'wasser' && !C.fires.length && !C.seqMode && Math.random() < .5) id = 'feuer';
  let A = CZ_DO[id]; C.actId = id; let st = null; try { st = A.start(C, ts); } catch (e) { logErr('cz:start:' + id, e); }
  if (!st && !C.seqMode && !C.only) {   // v3.279 (Andi: „manchmal ruhig, findet keine Punkte“): sofort andere Aktionen probieren statt 300 ms Pause pro Fehlversuch
    const tried = new Set([id]); for (const alt of CZ_ACTS.filter(x => typeof atkOutOk !== 'function' || atkOutOk(x)).sort(() => Math.random() - .5)) { if (tried.size > 6) break; if (tried.has(alt)) continue; tried.add(alt);
      try { st = CZ_DO[alt].start(C, ts); } catch (e) { logErr('cz:start:' + alt, e); } if (st) { id = alt; C.actId = alt; break; } } }
  if (!st && !C.mini) { czBgMark(C, ts); const o = C.o; czHop(o, czR(o.m + 10, innerWidth - o.m - 10), o.y + czR(-40, 40), performance.now()); o.cz.pose = { mood: 'surprised', turn: Math.random() < .5 ? 1 : -1, squash: 1 }; }   // nichts passt: herumhüpfen und Ruß/Risse statt Stillstand
  if (!st) { C.next = ts + 300; C.fail = (C.fail || 0) + 1; if (C.fail > 12) { C.fail = 0; C.next = ts + 2000; } if (C.mini && !(C.seq && C.seq.length)) { if (typeof C.onDone === 'function') { try { C.onDone(C); } catch (e) { logErr('cz:seqdone', e); } } return czRestore('auto'); } return; }
  A = CZ_DO[id]; C.fail = 0; C.cur = Object.assign({ id, t0: ts, dur: A.dur }, st); const prevId = C.lastId; C.lastId = id; C.n++; (C.hist || (C.hist = [])).push(id); if (C.hist.length > 6) C.hist.shift();
  if (!C.seqMode && !C.only && !C.nextId && CZ_FOLLOW[id] && Math.random() < .35) C.nextId = pick(CZ_FOLLOW[id]);   // v3.282: kleine Geschichten – Feuer → Wasser, Blitz → Energie …
  if (typeof C.onAct === 'function') { try { C.onAct(id, prevId, C, ts); } catch (e) { logErr('cz:onact', e); } }   // v3.275: Combo-Pad (Bonus, Anzeige)
}
/* Figur hüpft im Bogen zu (x, y) – danach beginnt die Aktion (cur.t0 wird beim Landen gesetzt) */
function czHop(o, x, y, ts, T) { const top = (o.top || 54) + o.hh; x = clamp(x, o.m + 4, innerWidth - o.m - 4); y = clamp(y, top, otBotY() - 2); const d = Math.hypot(x - o.x, y - o.y); o.cz.mv = { x0: o.x, y0: o.y, x1: x, y1: y, t0: ts, T: T || clamp(.24 + d / 900, .28, .7), h: 24 + Math.max(0, o.y - y) * .4 }; o.dir = Math.sign(x - o.x) || o.dir || 1; if (d > 30) walkSnd('boing'); }
const otBotY = () => { const n = document.getElementById('nav'), r = n && n.getBoundingClientRect(); return r && r.height > 0 ? r.top : innerHeight; };   // v3.278: Leiste versteckt (Spielwiese) → Boden = Bildschirmunterkante
function czUpdate(o, dt, ts) {
  const Z = o.cz || (o.cz = { pose: {} }), C = _cz; if (!C) return;
  if (Z.mv) { const m = Z.mv, e = Math.min(1, (ts - m.t0) / 1000 / m.T); o.x = m.x0 + (m.x1 - m.x0) * e; o.y = m.y0 + (m.y1 - m.y0) * e - 4 * m.h * e * (1 - e); if (e >= 1) { Z.mv = null; o.land = ts; if (C.cur && !C.cur.started) C.cur.t0 = ts; walkPuff(o, o.x, o.y - 2, 4, ['#ffffff', '#c9b8e8']); } return; }
  const A = C.cur; Z.pose = {};
  if (C.restore) { const e = (ts - C.restore.t0) / CZ_CFG.restoreMs; Z.pose = { mood: e < .6 ? 'surprised' : 'happy', bub: e < .5 ? 'q' : null, squash: e < .3 ? 1 : 0, turn: Math.sin(ts / 200) > 0 ? 1 : -1 }; return; }
  if (!A) { const b = Math.abs(Math.sin(ts / 170)); Z.pose = { mood: 'happy', dy: -Math.round(b * 3 * o.k), turn: Math.sin(ts / 900) > 0 ? 1 : -1 }; return; }
  A.started = 1; const t = (ts - A.t0) / 1000; let done = false;
  try { done = CZ_DO[A.id].step(C, A, o, t, dt, ts) === true || t > A.dur + 6; } catch (e) { logErr('cz:step:' + A.id, e); done = true; }
  if (done) { const sz = czActSize(C.cur && C.cur.id); C.cur = null; C.next = ts + (C.mini ? 700 : czWild() ? czR(...CZ_WILD.pause) : sz === 'big' ? czR(1300, 2000) : sz === 'mid' ? czR(650, 1150) : czR(380, 800));   /* v3.282: Tempo nach Größe – nach Großem eine kurze Verschnaufpause, Kleines geht flott */
    if (!C.mini && sz === 'big' && C.o && C.o.cz) C.o.cz.pose = { mood: 'happy', armsUp: true, squash: 1 }; if (czWild() && !C.mini && Math.random() < CZ_WILD.double) czExtraBoom(C, ts); }   // v3.257: schnelleres Tempo (vorher 0,9–2,2 s Pause)
}
function czPose(o, ts, ps) { const Z = o.cz; if (!Z) return {}; if (Z.mv) return { armsUp: true, mood: 'happy', bub: null, turn: o.dir || 0 }; return Object.assign({ bub: null }, Z.pose || {}); }

/* ---------- Welt: Teile, Federn, Feuer, Wasser, Partikel (läuft jedes Bild, auch beim Zurückspulen) ---------- */
function czWorld(C, dt, ts) {
  if (C.restore) return czFx(C, dt, ts);

  // v3.288: Performance-Budget – wenn Frame zu lange dauert, teure Updates skippen
  const budget = CZ_CFG.tickBudgetMs || 12; const t0 = performance.now(); const overBudget = () => performance.now() - t0 > budget;

  // Device-LCD aus: nur alle 3 Frames prüfen (spart querySelectorAll)
  if (!C._devTick) C._devTick = 0; C._devTick = (C._devTick + 1) % 3;
  if (C._devTick === 0) {
    document.querySelectorAll('.device').forEach(el => { if (el.classList.contains('czdark')) return; const r = C.recs.get(el);
      if ((r && (r.burn > .2 || (r.poly && r.poly.some(q => q.e)))) || C.pieces.some(p => p.src === el) || C.fires.some(F => F.rec.el === el)) {
        if (!document.getElementById('czdarkcss')) { const st = document.createElement('style'); st.id = 'czdarkcss'; st.textContent = '.device.czdark .bezel{background:#05030a repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px)!important;animation:czdead .18s steps(2) infinite}.device.czdark .bezel>*:not(.glass):not(.cstripe):not(.ledrow){visibility:hidden!important}@keyframes czdead{50%{background-position:0 1px}}.czdark .lcdbox>*,.czdark.lcdbox>*,.czdark.bezel>*:not(.glass):not(.cstripe):not(.ledrow){visibility:hidden!important}.czdark.bezel,.czdark.lcdbox,.device.czdark .lcdbox{background:#05030a!important}'; document.head.appendChild(st); }
        el.classList.add('czdark'); C.dark = true; if (r) r.czdark = true; } });
  }
  if (C.dark && C._devTick === 0) document.querySelectorAll('.device:not(.czdark)').forEach(el => { el.classList.add('czdark'); const r = C.recs.get(el); if (r) r.czdark = true; });
  if (C.dark && C._devTick === 0) C.pieces.forEach(p => { const n = p.inner; if (!n || !n.classList || n.classList.contains('czdark')) return; if (n.classList.contains('device') || (p.src && p.src.classList && (p.src.classList.contains('device') || (p.src.closest && p.src.closest('.device'))))) { n.classList.add('czdark'); if (p.src) { const r = C.recs.get(p.src); if (r) r.czdark = true; } } });

  // Cached viewport bounds for off-screen culling
  const vpTop = (((document.getElementById('topbar') || {}).offsetHeight) || 48) + 4, vpBot = innerHeight - 4, vpLeft = -100, vpRight = innerWidth + 100;

  C.recs.forEach(r => {
    if (overBudget()) return;   // v3.288: Zeitbudget überschritten → restliche Records skippen
    // Off-screen culling: Records weit außerhalb des Viewports nur minimal updaten
    const b = r.base; if (b.right < vpLeft || b.left > vpRight || (b.bottom < vpTop && !r.inTop) || b.top > vpBot) {   // v3.291: Kopfleisten-Records liegen über vpTop und wurden sonst nie bewegt (nur czRecApply)
      r.shake = Math.max(0, r.shake - dt * 2); r.lit = Math.max(0, r.lit - dt * 3);
      if (r.hueT != null) r.hueA = Math.min(1, (r.hueA || 0) + dt * 1.5);
      czRecApply(r, ts); return;
    }

    let wasHinge = false, wasDrop = false;
    if (r.mode === 'spring') { const k = 42, d = 7.5; r.vx += (-(r.tx - r.rest.tx) * k - r.vx * d) * dt; r.vy += (-(r.ty - r.rest.ty) * k - r.vy * d) * dt; r.vr += (-(r.rot - r.rest.rot) * k - r.vr * d) * dt; }
    else if (r.mode === 'hinge') { r.vr += (-Math.sin(r.rot - r.hingeRest) * 9 - r.vr * .9) * dt; if (ts > r.dropAt) { r.mode = 'drop'; r.vy = 0; walkSnd('clink'); wasHinge = true; } }
    else if (r.mode === 'drop') { r.vy += 1500 * dt; r.vr += (r.hingeRest - r.rot) * 2 * dt; const fl = (r.el.id === 'nav' ? innerHeight + 400 : otBotY()) - (r.base.bottom + r.ty); if (fl <= 0 && r.vy > 0) {   /* v3.293: die Tab-Leiste fällt selbst bis unter den Bildschirm (ihr eigener Oberrand wäre sonst „Boden“) */ r.ty += fl; r.vy = -r.vy * .25; r.vr *= .5; if (Math.abs(r.vy) < 60) { r.vy = 0; r.mode = 'rest'; } walkSnd('crunch'); wasDrop = true; } }
    else if (r.mode === 'float') { r.vy += ((r.rest.ty + Math.sin(ts / 700 + r.base.left) * 6) - r.ty) * 3 * dt - r.vy * 1.5 * dt; r.vr += ((r.rest.rot + Math.sin(ts / 900 + r.base.top) * .08) - r.rot) * 3 * dt - r.vr * 1.5 * dt; }
    r.tx += r.vx * dt; r.ty += r.vy * dt; r.rot += r.vr * dt; r.shake = Math.max(0, r.shake - dt * 2); r.lit = Math.max(0, r.lit - dt * 3); if (r.hueT != null) r.hueA = Math.min(1, (r.hueA || 0) + dt * 1.5);
    czRecApply(r, ts);
    if ((wasHinge || wasDrop) && typeof czWakeRestingOn === 'function') czWakeRestingOn(C, r.el);
    if (r.burn > .85 && !r._burnWoke && typeof czWakeRestingOn === 'function') { czWakeRestingOn(C, r.el); r._burnWoke = true; }
  });

  // Sammle ruhende Stücke als Stapel-Flächen für Wasser & andere Stücke
  const restingPieces = C.pieces.filter(p => p.rest && p.cl.isConnected);
  const pieceStacks = restingPieces.map(p => { if (!p._sr || _takt.n - p._srN > 6) { const b = p.cl.getBoundingClientRect(); p._sr = { x1: b.left + 4, x2: b.right - 4, y: b.top + 3 }; p._srN = _takt.n; } return { x1: p._sr.x1, x2: p._sr.x2, y: p._sr.y, piece: p }; });   // v3.267: ruhende Stücke bewegen sich nicht – nicht jedes Bild messen

  // Viewport für Piece-Culling
  const pcTop = vpTop - 200, pcBot = vpBot + 200, pcLeft = vpLeft - 100, pcRight = vpRight + 100;

  C.pieces.forEach(p => {
    if (overBudget()) return;   // v3.288: Zeitbudget
    // Off-screen culling: Pieces weit weg nur minimal updaten
    const b = p.cl.getBoundingClientRect(); if (b.right < pcLeft || b.left > pcRight || b.bottom < pcTop || b.top > pcBot) {
      if (!p.rest) { p.vy += 1500 * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt; p.cl.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.rot.toFixed(3)}rad)`; }
      if (p.y > innerHeight + 300) { p.gone = 1; p.cl.remove(); }   // weit unten raus → weg
      return;
    }

    czPieceShadow(p); if (!p.rest) p.restT0 = 0;
    if (p.dissolve && !p.rest) { const dd = Math.min(1, (ts - p.dissolveT0) / 600); p.cl.style.opacity = 1 - dd; if (dd >= 1) { p.gone = 1; p.cl.remove(); return; } }
    if (p.rest) {
      const area = p.poly ? Math.abs(czPolyArea(p.poly)) : p.w * p.h;
      if (!p.restT0) p.restT0 = ts;
      if (!p.dissolve && (area < CZ_DMG.dissolveArea || (area < CZ_DMG.fadeArea && ts - p.restT0 > CZ_DMG.fadeAfter))) { p.dissolve = 1; p.dissolveT0 = ts; }
      if (p.dissolve) {
        const d = Math.min(1, (ts - p.dissolveT0) / 600);
        p.cl.style.opacity = 1 - d;
        if (Math.random() < d * .15) { const bb = taktRect(p.cl); czDust(C, bb.left + bb.width / 2, bb.top + bb.height / 2, 2); }
        if (d >= 1) { p.gone = 1; p.cl.remove(); }
        return;
      }
      if (!czRestCheck(C, p, dt, ts, restingPieces)) return;
    }
    czPiecePhys(C, p, dt, ts, restingPieces);
  });
  // Entferne aufgegebene Stücke
  C.pieces = C.pieces.filter(p => !p.gone && p.cl.isConnected);
  { /* v3.282: Obergrenze – zu viele Teile: die ältesten ruhenden, kleinsten lösen sich zuerst auf (Rechenaufwand bleibt begrenzt) */
    const over = C.pieces.length - Math.round(CZ_DMG.pieceMax * .75); if (over > 0) C.pieces.filter(p => p.rest && !p.dissolve).sort((a, b) => (a.w * a.h) - (b.w * b.h)).slice(0, over).forEach(p => { p.dissolve = 1; p.dissolveT0 = ts; }); }
  if (C.parts.length > CZ_DMG.partsMax) C.parts.splice(0, C.parts.length - CZ_DMG.partsMax);

  C.fires.forEach(F => { const r = F.rec; if (!r.el.isConnected || F.out) return; F.age += dt; r.burn = Math.min(.9, r.burn + dt * .09); r.shake = Math.max(r.shake, .12);
    if (!F.spread && F.age > 5 && C.fires.length < (czWild() ? CZ_WILD.fireMax : CZ_CFG.fireMax) && !C.mini) { F.spread = 1; const R = r.el.getBoundingClientRect(), L = czPickNear(czTargets({ small: false }), R.left + R.width / 2, R.top).filter(el => { const q = el.getBoundingClientRect(); return Math.hypot(q.left - R.left, q.top - R.top) < 220; }); if (L[0]) czIgnite(C, L[0]); } });
  C.fires = C.fires.filter(F => !F.out || F.steam > 0);
  czFx(C, dt, ts, pieceStacks);
}
function czFx(C, dt, ts, pieceStacks = []) {
  // v3.288: Ice/Vine nur alle 2 Frames (spart Rechenzeit bei vielen Parts)
  if (!C._fxTick) C._fxTick = 0; C._fxTick = (C._fxTick + 1) % 2;
  if (C._fxTick === 0) { czIceStep(C, dt); czVineStep(C, dt, ts); }

  // Partikel-Update mit Viewport-Culling
  const W = innerWidth, B = otBotY(), ptLeft = -50, ptRight = W + 50, ptTop = -50, ptBot = B + 100;
  C.parts = C.parts.filter(q => { q.life -= dt; if (q.life <= 0) return false;
    // Off-screen culling: Partikel weit draußen sofort entfernen
    if (q.x < ptLeft || q.x > ptRight || q.y < ptTop || q.y > ptBot) return false;
    return true; });
  C.parts.forEach(q => { q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.g && q.k !== 'smoke') { if (q.x < 2 && q.vx < 0) { q.x = 2; q.vx = -q.vx * .45; } else if (q.x > W - 2 && q.vx > 0) { q.x = W - 2; q.vx = -q.vx * .45; } if (q.y > B && q.vy > 0) { q.y = B; q.vy = -q.vy * .3; q.vx *= .7; } }
    if (q.dr) { q.vx *= Math.pow(q.dr, dt); q.vy *= Math.pow(q.dr, dt); } });
  { const pm = czWild() ? CZ_WILD.partMax : CZ_CFG.partMax; if (C.parts.length > pm) C.parts.splice(0, C.parts.length - pm); }

  const plats = (C._pT || 0) < ts ? (C._pl = czPlatsFor(null), C._pT = ts + 300, C._pl) : C._pl;
  // Kombiniere UI-Flächen mit liegenden Bruchstücken für Wasser-Kollision
  const allSurfaces = (plats || []).concat(pieceStacks.map(s => ({ x1: s.x1, x2: s.x2, y: s.y, el: s.piece.cl, arc: null })));
  C.drops = C.drops.filter(d => { d.vy += 1300 * dt; const y0 = d.y; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y > innerHeight + 20) return false;
    if (d.vy <= 0) return true; let hit = null, hs = null;
    for (const q of allSurfaces) { if (q.el === d.from || d.x < q.x1 - 30 || d.x > q.x2 + 30) continue;
      let sf; if (q.el && C.recs.has(q.el)) { const ty = czTopAt(C, q.el, d.x); sf = ty == null ? null : { y: ty, x1: q.x1, x2: q.x2 }; }
      else sf = q.arc ? czSurf(q, d.x) : (d.x >= q.x1 && d.x <= q.x2 ? { y: q.y, x1: q.x1, x2: q.x2 } : null);
      if (sf && sf.y >= y0 - 1 && sf.y <= d.y + 1 && (!hs || sf.y < hs.y)) { hit = q; hs = sf; } }
    if (!hit) return true;
    czSplash(C, d.x, hs.y, 3);
    // Schaum/Blasen beim Aufprall (reduziert auf 2 statt 3)
    for (let i = 0; i < 2; i++) C.parts.push({ k: 'foam', x: d.x + czR(-8, 8), y: hs.y - 2, vx: czR(-30, 30), vy: czR(-60, -10), g: 200, life: czR(.5, 1.2), r: czR(2, 5), c: 'rgba(200,230,255,' });
    // Pfütze auf UI-Element ODER auf Bruchstück
    if (hit.el instanceof HTMLElement && hit.el.closest && !hit.el.closest('#czlayer')) {
      const sp = czTopSpan(C, hit.el), sw = sp ? Math.max(1, sp.x2 - sp.x1) : 1, u = sp ? clamp((d.x - sp.x1) / sw, 0, 1) : .5;
      const p = sp && C.puddles.find(z => z.el === hit.el && Math.abs((z.u - u) * sw) < z.w / 2 + 12);
      if (p) { p.w = Math.min(sw, p.w + 2); p.u += (u - p.u) * .06; p.vol = Math.min(1, p.vol + .05); }
      else if (sp && C.puddles.length < 24) C.puddles.push({ el: hit.el, u, w: 8, vol: .3, vx: 0, drain: 0, t0: ts });
    } else {
      C.parts.push({ k: 'puddle', x: d.x, y: hs.y, life: czR(2, 4), r: czR(8, 16), c: 'rgba(159,220,255,.6)', vx: 0, vy: 0, g: 0 });
    }
    C.fires.forEach(F => { if (F.out) return; const R = taktRect(F.rec.el); if (d.x > R.left - 6 && d.x < R.right + 6 && d.y > R.top - 30 && d.y < R.bottom + 4) { F.hp = (F.hp || 8) - 1; if (F.hp <= 0) { F.out = 1; F.steam = 1.4; F.rec.wet = 1; walkSnd('sizzle', true); } } });
    return false; });
  czPuddleStep(C, dt);
  // Feuer-Dampf nur alle 2 Frames
  if (C._fxTick === 0) C.fires.forEach(F => { if (F.steam > 0) { F.steam -= dt; const R = taktRect(F.rec.el), Fm = czForm(F.rec.el); for (let i = 0; i < 2; i++) { const sx2 = czR(R.left, R.right); C.parts.push({ k: 'smoke', x: sx2, y: Fm ? Fm.topY(sx2) : R.top, vx: czR(-10, 10), vy: czR(-70, -40), life: 1.2, r: czR(6, 12), c: 'rgba(235,240,255,' }); } } });
}
/* v3.276 Wasser auf Flächen (Andi: „sollte leer laufen und verschwinden, mit dem kaputten Element die Schräge wechseln“):
   Jede Pfütze liegt auf der ECHTEN Oberkante (czTopAt: gedreht, angeschnitten, Ei-Rundung) und fließt bergab – Gefälle beschleunigt,
   Reibung bremst. Erreicht sie die Kante, läuft sie dort als Rinnsal ab (Tropfen fallen auf die nächste Fläche). Volle Pfütze ist nach
   ~5 s weg (verdunsten), auf einer Schräge schneller (sie fließt ab). Nasse Elemente trocknen danach in ~6 s. Lage: u = Anteil der Breite. */
const CZ_WATER = { dry: 5, flow: 900, fric: 2.4, drainK: 1.6, slopeK: 4, wetDry: 6 };
function czPuddleStep(C, dt) {
  C.recs.forEach(r => { if (r.wet > 0 && !C.fires.some(F => F.rec === r && F.steam > 0)) r.wet = Math.max(0, r.wet - dt / CZ_WATER.wetDry); });
  C.puddles = C.puddles.filter(p => {
    if (!p.el.isConnected) return false; const sp = czTopSpan(C, p.el); if (!sp) return false; const sw = Math.max(1, sp.x2 - sp.x1);
    p.w += (Math.min(sw, 10 + p.vol * 60) - p.w) * Math.min(1, dt * 3);
    const half = Math.min(p.w / 2, sw / 2); let cx = sp.x1 + p.u * sw;
    const y1 = czTopAt(C, p.el, cx - 5), y2 = czTopAt(C, p.el, cx + 5); if (y1 == null && y2 == null) return false;   // Untergrund weg (Loch) → Wasser fällt
    const slope = y1 != null && y2 != null ? (y2 - y1) / 10 : 0;
    p.vx += slope * CZ_WATER.flow * dt; p.vx *= Math.exp(-CZ_WATER.fric * dt); cx += p.vx * dt;
    let edge = 0; if (cx - half <= sp.x1 + 1) { cx = sp.x1 + half; edge = -1; } else if (cx + half >= sp.x2 - 1) { cx = sp.x2 - half; edge = 1; }
    if (edge && Math.sign(p.vx) !== edge && Math.abs(slope) < .02) edge = 0;   // liegt nur am Rand, läuft aber nicht dorthin
    p.u = (cx - sp.x1) / sw; p.drain = edge;
    p.vol -= dt / CZ_WATER.dry * (1 + Math.abs(slope) * CZ_WATER.slopeK) + (edge ? dt * CZ_WATER.drainK * (.3 + Math.min(1, Math.abs(slope) * 6)) : 0);
    if (edge && Math.random() < 10 * dt * (.3 + p.vol)) { const ex = edge < 0 ? sp.x1 : sp.x2, ey = czTopAt(C, p.el, ex - edge * 2); if (ey != null) C.drops.push({ x: ex + edge * 2, y: ey + 1, vx: edge * czR(10, 40) + p.vx * .3, vy: czR(10, 40), from: p.el }); }
    return p.vol > .02;
  });
}
/* v3.276 Hinterste Ebene (Seiten-Hintergrund, z. B. die Shop-Wand): wird NICHT geschnitten oder verschoben – sonst wanderte die ganze Seite mit –,
   bekommt aber Ruß-Flecken und Risse. Lage relativ zu #view (scrollt mit). Höchstens CZ_BG.max Stück, gezeichnet in czDraw ('under'). */
const CZ_BG = { max: 14 };
function czBgMark(C, ts) {
  const v = document.getElementById('view'); if (!v) return false; C.bg = C.bg || []; if (C.bg.length >= CZ_BG.max) return false;
  const R = v.getBoundingClientRect(), top = Math.max(R.top, 60), bot = Math.min(R.bottom, otBotY() - 10); if (bot - top < 40) return false;
  const x = czR(R.left + 20, R.right - 20), y = czR(top + 10, bot - 10), kind = Math.random() < .55 ? 'soot' : 'crack';
  C.bg.push({ kind, u: (x - R.left) / R.width, dy: y - R.top, r: kind === 'soot' ? czR(18, 46) : czR(22, 60), seed: Math.random() * 1000, t0: ts, n: 4 + Math.floor(Math.random() * 4) });
  if (kind === 'crack') { walkSnd('crack', true); czQuakeInit(.4, 0, 0, .15); } else { walkSnd('sizzle', true); czDust(C, x, y, 6); }
  for (let i = 0; i < 6; i++) C.parts.push({ k: 'smoke', x, y, vx: czR(-30, 30), vy: czR(-60, -20), life: czR(.8, 1.4), r: czR(6, 12), c: 'rgba(40,30,40,' });
  return true;
}
function czDust(C, x, y, n) { for (let i = 0; i < n; i++) C.parts.push({ k: 'dust', x, y, vx: czR(-90, 90), vy: czR(-80, -20), g: 160, life: czR(.4, .8), r: czR(2, 4), c: Math.random() < .5 ? '#d8d0c4' : '#ffffff' }); }
function czSplash(C, x, y, n) { for (let i = 0; i < n; i++) C.parts.push({ k: 'drop', x, y: y - 1, vx: czR(-70, 70), vy: czR(-140, -50), g: 900, life: .4, r: 1.6, c: '#9fdcff' }); }
function czIgnite(C, el, x) { const r = czRec(el); if (!r || C.fires.some(F => F.rec === r)) return false; const sp = czTopSpan(C, el), u0 = sp && x != null ? clamp((x - sp.x1) / Math.max(1, sp.x2 - sp.x1), .05, .95) : czR(.25, .75);   // v3.276: Zündpunkt (u0) – von dort breitet sich das Feuer aus
  C.fires.push({ rec: r, age: 0, hp: czMatCfg(el, C.actId).fireHp, t0: performance.now(), u0, L: u0 - .04, R: u0 + .04, hs: Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => ({ u: clamp(u0 + czR(-.45, .45), 0, 1), ph: Math.random() * 6.28, fr: czR(.6, 1.6), amp: czR(.5, 1) })) });   /* v3.274: Pappe brennt zäh, Metall glüht nur kurz */ walkSnd('sizzle', true); return true; }
function czImpulse(C, x, y, R, pow, dirX) {
  const hit = czTargets({ free: true }).concat([...C.recs.keys()]).filter((el, i, a) => a.indexOf(el) === i); let n = 0;
  hit.forEach(el => { const q = el.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2, d = Math.hypot(cx - x, cy - y); if (d > R) return; const r = czRec(el); if (!r) return; n++;
    const f = (1 - d / R) * pow, ux = dirX != null ? dirX : (cx - x) / (d || 1), uy = dirX != null ? czR(-.3, .1) : (cy - y) / (d || 1);
    const m = r.mass || 1; r.vx += ux * f * m; r.vy += (uy * f - f * .3) * m; r.vr += czR(-1, 1) * f / 140 * m; r.shake = 1; r.lit = .6;
    if (r.mode === 'spring') czNudge(r, ux * f * .05 * czR(.5, 1.2), uy * f * .03, czR(-.12, .12) * (f / pow)); });
  C.pieces.forEach(p => { const b = p.cl.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, d = Math.hypot(cx - x, cy - y); if (d > R) return; const f = (1 - d / R) * pow / (p.m || 1), ux = dirX != null ? dirX : (cx - x) / (d || 1); p.vx += ux * f; p.vy -= f * .6; p.vr += czR(-2, 2) * f / 400; p.rest = 0; });   // v3.259
  if (typeof otImpulse === 'function') otImpulse(x, y, R, pow * .9); return n;
}

/* ---------- Zurückspulen: alles gleitet an seinen Platz, Feuer/Wasser/Ruß verblassen ---------- */
function czRestoreStep(C, e) {
  C.recs.forEach(r => { const a = r.r0 || r; r.tx = a.tx * (1 - e); r.ty = a.ty * (1 - e); r.rot = a.rot * (1 - e); r.burn = (a.burn || 0) * (1 - e); r.wet = (a.wet || 0) * (1 - e); r.gray = (a.gray || 0) * (1 - e); r.hueA = (a.hueA || 0) * (1 - e); r.lit = e < .9 ? .25 * Math.sin(e * Math.PI) : 0; r.shake = 0; czRecApply(r, performance.now()); });
  C.pieces.forEach(p => { const a = p.r0 || p; p.x = a.x * (1 - e); p.y = a.y * (1 - e); p.rot = a.rot * (1 - e); p.cl.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.rot.toFixed(3)}rad)`; });
  C.fade = 1 - e; C.light = 0;
}


/* ---------- Anmeldung: normale Außen-Animation (klein, heilt sich selbst), DEV-Pult, Erfolge, Hilfe ---------- */
if (typeof WALK_EXTRA !== 'undefined') {
  WALK_EXTRA.chaosmini = { w: 7, dur: .1, gap: CZ_CFG.miniGap,   // v3.257 (Andi: „öfter“): etwa alle 3–5 Minuten draußen
    start(o, ts) { if (_cz || o.modal || walkQuiet() || (typeof pfxReduced === 'function' && pfxReduced()) || S.settings.chaos === false) return false; const only = pick(['energie', 'magie', 'blitz', 'farbe', 'messer', 'feuer', 'schraube', 'laser', 'wirbel']); o.exAt = o.exAt || {}; o.exAt.chaosmini = ts; return czStart(o, ts, { mini: true, only }) ? 'moving' : false; },
    pose() { return {}; }, draw() {} };
  WALK_EXTRA.chaos = { w: 0, dur: .1, gap: 0, start(o, ts) { return czStart(o, ts, {}) ? 'moving' : false; }, pose() { return {}; }, draw() {} };
  CZ_ACTS.forEach(id => { WALK_EXTRA['cz_' + id] = { w: 0, dur: .1, gap: 0, start(o, ts) { return czStart(o, ts, { mini: true, only: id }) ? 'moving' : false; }, pose() { return {}; }, draw() {} }; WALK_ACTS['cz_' + id] = { w: 0, dur: .1 }; });
  WALK_ACTS.chaosmini = { w: WALK_EXTRA.chaosmini.w, dur: .1 }; WALK_ACTS.chaos = { w: 0, dur: .1 };
  Object.assign(WALK_DEV_NAMES, { chaos: ['💥', 'ZERSTÖRUNG (ganzer Bildschirm, Tippen = heil)'], chaosmini: ['🎲', 'Mini-Chaos (heilt sich selbst)'] });
  CZ_ACTS.forEach(id => { WALK_DEV_NAMES['cz_' + id] = [CZ_NAMES[id][0], 'Chaos · ' + CZ_NAMES[id][1]]; });
}
ACHIEVEMENTS.push(['chaos1', 'Totales Chaos', 'Du warst kurz weg – und dein Pixelmonster hat den Bildschirm zerlegt', s => (s.stats.chaos || 0) >= 1],
  ['chaos5', 'Aufräum-Profi', '5× das Chaos mit einem Tipp wieder heil gemacht', s => (s.stats.chaosFix || 0) >= 5]);
FAQ.push(['Mein Pixelmonster macht draußen alles kaputt!', 'Keine Sorge, das ist nur Spaß und nur Optik: Ist der Magische Port offen und du lässt die App eine Weile liegen, wird deinem Pixelmonster langweilig. Dann schneidet es Knöpfe durch, zündet kleine Bomben, feuert eine Energiewelle ab, schlitzt mit dem Laserschwert einen glühenden Riss in den Bildschirm, ruft Meteoriten, dreht sich zum Wirbelsturm, legt Feuer und löscht mit Wasser, klaut Farben … Tipp einfach irgendwo hin – alles spult sich zurück und ist wieder ganz normal, nichts ist wirklich kaputt. Abschalten: Einstellungen → „Chaos draußen“.']);
