/* ================= DER TROJANER (v3.326, Story-Etappe S4 · Kapitel 2) =================
   Das Pixel-Holzpferd „HOLZPFERD.EXE“ springt beim fehlgeschlagenen Update 2 aus der Diskette (Szene im Updater, 69-retro-pc-updater.js)
   und wohnt seitdem im System. Frech und neugierig, kein Gegner (docs/26-story-konzept.md, §3 Kapitel 2, §2 „Virus vs. Trojaner“).
   - Trojaner-Flackern (nur Optik, bewusst ANDERS als das Virus-Flackern): Ab und zu galoppiert das Holzpferd quer durchs Display,
     hinter ihm flackern orange Port-Funken in senkrechten Streifen. Das Virus macht dagegen waagerechte Scanlinien und rot/türkise Störer.
     Häufigkeit: erste 3 Tage nach Kapitel 2 alle 2–5 Stunden, danach alle 1–2 Tage (S.saga.flags.trjNext). Dauer 2,6 s.
   - Vorrang: nur im Pixel-Reiter, wenn ein Display-Effekt starten dürfte (vrMay('effect')), nicht bei Snake, Fokus, Schlaf, Port-Ausflug,
     Pause, verdecktem Bildschirm (Retro-PC/PXY/3DPX) und nicht im Quest-Reiter. Bewegung reduzieren: Pferd steht kurz am Rand, kein Galopp.
   - Nach jedem Besuch: Logbuch-Eintrag (sagaLog('trojan')) und manchmal eine Sprechblase.
   - Konsole am Retro-PC: eigene Zeilen (TROJAN_CON) und Befehle PFERD / TROJANER / PORT. */
const TROJAN_ART = [
  '.........kkk..', '........kbbbk.', '........kbwbbk', '..k.....kbbbbk', '.kmk...kbbbk..', '..kkkkkbbbbk..',
  '.kbbbbbbbbbk..', '.kbbdbbdbbbk..', '.kbbbbbbbbbk..', '..kbk...kbk...', '.kkkkkkkkkkkk.', '..kok....kok..'];
const TROJAN_COL = { k: '#2a160a', b: '#c0843f', d: '#7a4a1e', w: '#fff6e0', m: '#f2c95c', o: '#a8a8bc' };
const TROJAN_MS = 2600;
const TROJAN_CON = ['HOLZPFERD.EXE: Hallo {name}! Ich wohn jetzt hier.', 'PORT 2 ... OFFEN (lässt sich nicht schließen)', 'HOLZPFERD.EXE wiehert leise im Speicher',
  'TIPP: Der Trojaner ist kein Virus. Nur frech.', 'SCAN ... 1 Holzpferd gefunden. Darf bleiben.', 'HOLZPFERD.EXE: Ich hab nichts angefasst. Fast nichts.'];
let _trj = null;   // laufender Besuch im Display: { t0, dir }
const _trjIcons = {};
function trojanIcon(k = 4, flip) {   // Pixel-Bild des Holzpferds als data-URL (Retro-PC-Szene, später Logbuch/Holzpferd-Suche)
  const key = k + (flip ? 'f' : ''); if (_trjIcons[key]) return _trjIcons[key];
  const cv = document.createElement('canvas'), w = TROJAN_ART[0].length; cv.width = w * k; cv.height = TROJAN_ART.length * k; const c = cv.getContext('2d');
  TROJAN_ART.forEach((row, j) => [...row].forEach((ch, i) => { const col = TROJAN_COL[ch]; if (col) { c.fillStyle = col; c.fillRect((flip ? w - 1 - i : i) * k, j * k, k, k); } }));
  return (_trjIcons[key] = cv.toDataURL());
}
function trojanHere() { return !!(S && S.saga && S.saga.trojan); }
function trojanMayRun() {
  const p = S.pet;
  return !!(p && !p.dead && p.stage > 0 && S.ui && S.ui.tab === 'pet' && !(p.sleeping || p.lightOff) && !S.petPause && !S.walk && !S.trip && !S.focus
    && !(typeof snkActive === 'function' && snkActive()) && !(typeof screenCovered === 'function' && screenCovered())
    && !(typeof _pfx !== 'undefined' && _pfx) && (typeof vrMay !== 'function' || vrMay('effect')));
}
function trojanPlan(G, t) {   // nächster Besuch: erste 3 Tage öfter, dann selten
  const fresh = t - (G.flags.trojanAt || t) < 3 * 86400000, H = 3600000;
  G.flags.trjNext = t + (fresh ? rint(2 * H, 5 * H) : rint(24 * H, 48 * H));
}
/* Aufruf aus fwTick (alle 30 s) */
function trojanTick() {
  try {
    if (!trojanHere() || _trj) return; const G = sagaState(), t = now();
    if (!G.flags.trojanAt) G.flags.trojanAt = t;   // ältere Stände (Migration v8): ab jetzt zählen die 3 „frischen“ Tage
    if (!G.flags.trjNext) { G.flags.trjNext = G.flags.trojanAt + 10 * 60000; save(); return; }   // erster Besuch 10 min nach Kapitel 2
    if (t < G.flags.trjNext || !trojanMayRun()) return;
    trojanPlan(G, t); trojanRun(); save();
  } catch (e) { logErr('66t:tick', e); }
}
function trojanRun() {
  _trj = { t0: performance.now(), dir: Math.random() < .5 ? 1 : -1 }; track('trojan_visit');
  if (typeof sfx === 'function') sfx('swoosh');
  setTimeout(() => {
    _trj = null; sagaLog('trojan');
    if (Math.random() < .4 && S.pet && !S.pet.dead) petSay([pick(['Da! Das Holzpferd!', 'Hihi, der Trojaner war wieder da.', 'Huch – Hufgetrappel im Display?', 'Der Trojaner hat mir zugewunken!']), 'happy']);
  }, TROJAN_MS);
}
/* Zeichnen im LCD (aus fwLcdDraw): Holzpferd galoppiert, dahinter senkrechte orange Funken-Streifen */
function trojanLcdDraw(ctx) {
  const T = _trj; if (!T) return; const e = (performance.now() - T.t0) / TROJAN_MS; if (e >= 1) return;
  const red = typeof pfxReduced === 'function' && pfxReduced(), w = TROJAN_ART[0].length, h = TROJAN_ART.length;
  let x, y = GROUND - h;
  if (red) { x = T.dir > 0 ? 2 : W - w - 2; }   // ruhig: steht am Rand
  else { const s = Math.floor(e * 40) / 40; x = Math.round(T.dir > 0 ? -w + s * (W + w) : W - s * (W + w)); y -= Math.floor(e * 40) % 2 ? 0 : 2; }   // Galopp in Stufen, hüpfend
  if (!red) for (let k = 0; k < 5; k++) {   // Port-Funken in senkrechten Streifen hinter dem Pferd
    const sx = x + (T.dir > 0 ? -3 - k * 4 : w + 2 + k * 4), len = 3 + ((Math.floor(e * 20) + k) % 4) * 2;
    if (sx < 0 || sx >= W) continue; for (let j = 0; j < len; j++) if ((j + k + Math.floor(e * 30)) % 2) P(ctx, sx, GROUND - 1 - j * 2, PORTAL_COLS[(k + j) % PORTAL_COLS.length]);
  }
  TROJAN_ART.forEach((row, j) => [...row].forEach((ch, i) => { const col = TROJAN_COL[ch]; if (col) P(ctx, x + (T.dir > 0 ? i : w - 1 - i), y + j, typeof LCD_MODE !== 'undefined' && LCD_MODE ? LCD_PAL[ch === 'k' ? 0 : ch === 'd' ? 1 : 2] : col); }));
}
/* Retro-PC-Konsole: Zeilen und Befehle */
function trojanConLines() { return trojanHere() ? TROJAN_CON : []; }
function trojanConCmd(c) {
  if (!trojanHere() || !['PFERD', 'TROJANER', 'HOLZPFERD', 'PORT'].includes(c)) return null;
  if (c === 'PORT') return 'MAGISCHER PORT: OFFEN · ZIEL: DRAUSSEN · SCHLIESSEN: NICHT MÖGLICH';
  return pick(['HOLZPFERD.EXE: Wer ruft? Ach, du! Hallo!', 'HOLZPFERD.EXE: Ich bin gerade beschäftigt. Mit Herumgaloppieren.', 'HOLZPFERD.EXE: Psst. Ich hab einen Port gefunden. Den lassen wir offen, ja?']);
}
