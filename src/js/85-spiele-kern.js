/* ================= SPIEL-KERN (v3.315) – gemeinsamer Rahmen für alle Minispiele =================
 * Vorher hatte jedes Minispiel seinen eigenen Ablauf: sofortiger Start ohne „Bereit?“, keine Pause, nur ein Bestwert je Spiel.
 * Dieser Kern gibt allen Spielen dasselbe Gerüst, ohne ihre Regeln anzufassen:
 *  - SITZUNG: startGame() öffnet eine Sitzung (GK.tok). Jede Spielschleife plant ihr nächstes Bild über gkNext(loop) statt
 *    requestAnimationFrame – eine Schleife aus einer alten Sitzung (Fenster zu, neues Spiel) läuft nie weiter. Doppelte Starts
 *    innerhalb von GK_LOCK_MS werden ignoriert (keine doppelte Energie, keine zwei Schleifen).
 *  - BEREIT / PAUSE: Fenster-Spiele (setupGameCanvas) zeigen erst „Tippen zum Starten“ mit Rekord und Medaillen-Zielen. Pause per
 *    Knopf in der Kopfzeile, per Leertaste/P/Esc und automatisch, wenn die App in den Hintergrund geht. Während Bereit/Pause ruht die
 *    Schleife; die Spielzeit läuft mit einem Zeitversatz (GK.off) weiter, damit nach dem Fortsetzen nichts springt.
 *  - STATISTIK + MEDAILLEN: S.gameStats[id] = {plays, best, last, total, medal, at}. Bronze/Silber/Gold je Spiel (GAME_META.medals),
 *    jede Medaille gibt EINMALIG einen kleinen Münz-Bonus außerhalb des Spiele-Tagesdeckels. Die alten Bestwerte S.stats.bestX bleiben
 *    (Erfolge wie „Fangkünstler“ hängen daran).
 *  - v3.327: GAME_META ist zugleich der App-Teil des Spiele-Registers (85-spiele-register.js). Optionale Felder: scoreKind
 *    ('high' Standard), scoreVer (1 Standard). Entfernte Spiele gehören NICHT hierher (sonst zählen sie bei Medaillen und
 *    Spiel des Tages), sondern in GAME_RETIRED.
 * Snake läuft auf dem Gerätedisplay und hat eigene Bereit-/Pause-Phasen (85-spiele-snake-lcd.js), nutzt aber Sitzung und Statistik. */
const GAME_META = {
  catch: {name: 'Pixel-Regen', unit: 'Punkte', best: 'bestCatch', medals: [12, 35, 70]},
  bridge: {name: 'Stick Bridge', unit: 'Punkte', best: 'bestBridge', medals: [6, 15, 30]},
  snake: {name: 'Pixel-Snake', unit: 'Snacks', best: 'bestSnake', medals: [8, 20, 40]},
  slice: {name: 'Pixel-Schnitt', unit: 'Punkte', best: 'bestSlice', medals: [15, 40, 80]},
  doodle: {name: 'Pixel-Hopser', unit: 'm', best: 'bestDoodle', medals: [40, 120, 250]}
};
const MEDALS = [null, {name: 'Bronze', col: '#c9783a', hi: '#f0a868', bonus: 5}, {name: 'Silber', col: '#a9b4c4', hi: '#ffffff', bonus: 10}, {name: 'Gold', col: '#ffc21a', hi: '#fff3a8', bonus: 20}];
const GK_LOCK_MS = 450;
const GK = {tok: 0, id: null, hold: null, waiting: null, off: 0, holdAt: 0, at: 0, prevBest: 0, canvas: false, drawn: false};

/* ---------- Sitzung ---------- */
function gkBegin(id, canvas) {
  GK.tok++; GK.id = id; GK.waiting = null; GK.off = 0; GK.drawn = false; GK.at = Date.now(); GK.canvas = !!canvas;
  const meta = GAME_META[id]; GK.prevBest = Math.max(gkStat(id).best, meta ? +S.stats[meta.best] || 0 : 0);
  GK.hold = canvas ? 'ready' : null; GK.holdAt = performance.now();
  return GK.tok;
}
function gkEnd() { if (!GK.id) return; GK.tok++; GK.id = null; GK.hold = null; GK.waiting = null; gkOverlay(null); }
function gkLocked() { return Date.now() - GK.at < GK_LOCK_MS; }
/* Nächstes Bild planen. Die Schleife bekommt eine Zeit ohne Pausen (ts - GK.off). */
function gkNext(loop) {
  const tok = GK.tok;
  gameRAF = requestAnimationFrame(ts => {
    if (tok !== GK.tok) return;               // Sitzung vorbei (Fenster zu oder neues Spiel)
    if (GK.hold && GK.drawn) { GK.waiting = loop; return; } // Bereit/Pause: ruhen, bis gkResume() – das erste Bild wird noch gezeichnet
    GK.drawn = true; loop(ts - GK.off);
  });
}
function gkPause() {
  if (!GK.id || !GK.canvas || GK.hold || !document.getElementById('gcv')) return false;
  GK.hold = 'pause'; GK.holdAt = performance.now(); gkOverlay('pause'); sfx('sel'); return true;
}
function gkResume() {
  if (!GK.hold) return false; GK.off += performance.now() - GK.holdAt; const first = GK.hold === 'ready'; GK.hold = null; gkOverlay(null);
  if (first) sfx('ok'); const l = GK.waiting; GK.waiting = null; if (l) gkNext(l); return true;
}

/* ---------- Statistik und Medaillen ---------- */
function gkStat(id) {
  if (!S.gameStats || typeof S.gameStats !== 'object') S.gameStats = {};
  const o = S.gameStats[id] || (S.gameStats[id] = {plays: 0, best: 0, last: 0, total: 0, medal: 0, at: 0});
  const meta = GAME_META[id]; if (meta && (+S.stats[meta.best] || 0) > o.best) o.best = +S.stats[meta.best] || 0; // ältere Rekorde übernehmen
  return o;
}
function gkMedalFor(id, score) { const m = GAME_META[id]; if (!m) return 0; let r = 0; m.medals.forEach((v, i) => { if (score >= v) r = i + 1; }); return r; }
/* Ergebnis eintragen. Rückgabe für das Ergebnis-Fenster. */
function gkRecord(id, score) {
  score = Math.max(0, Math.round(+score || 0)); if (!GAME_META[id]) return {score, prev: 0, rec: false, medal: 0, newMedal: 0, bonus: 0, best: score, plays: 0, daily: 0};   // unbekanntes Spiel (z. B. Ökonomie-Simulation): nichts speichern
  const prev = GK.id === id ? GK.prevBest : gkStat(id).best, o = gkStat(id);   // Rekord VOR dieser Runde (die Spiele schreiben bestX schon vorher)
  o.plays++; o.last = score; o.total += score; o.at = now(); o.best = Math.max(o.best, score);
  const meta = GAME_META[id]; if (meta) S.stats[meta.best] = Math.max(+S.stats[meta.best] || 0, score);
  const med = gkMedalFor(id, score), was = o.medal || 0; let bonus = 0;
  if (med > was) { for (let k = was + 1; k <= med; k++) bonus += MEDALS[k].bonus; o.medal = med; if (bonus) addCoins(bonus); }
  const daily = gkDailyCheck(id, score);   // v3.320
  return {score, prev, rec: score > prev && score > 0, medal: med, newMedal: med > was ? med : 0, bonus, best: o.best, plays: o.plays, daily};
}
function gkNextGoal(id) { const m = GAME_META[id], o = gkStat(id); if (!m) return null; const i = m.medals.findIndex(v => o.best < v); return i < 0 ? null : {medal: i + 1, at: m.medals[i]}; }
function gkMedalHtml(n, size = 14) { const M = MEDALS[n]; return `<span class="gmed${M ? '' : ' off'}" style="--mc:${M ? M.col : '#55506a'};--mh:${M ? M.hi : '#7a7590'};width:${size}px;height:${size}px" title="${M ? M.name : 'noch keine Medaille'}"></span>`; }
function gkMedalRow(id) { const o = gkStat(id); return [1, 2, 3].map(k => gkMedalHtml(o.medal >= k ? k : 0)).join(''); }
/* v3.316: Medaillen über alle Spiele (für die Kopfzeile im „Spielen“-Fenster) */
function gkMedalTotal() { const ids = Object.keys(GAME_META); return {have: ids.reduce((n, k) => n + (gkStat(k).medal || 0), 0), max: ids.length * 3}; }
/* Zeile für die Spielkarte im „Spielen“-Fenster */
function gkCardInfo(id) {
  const m = GAME_META[id]; if (!m) return ''; const o = gkStat(id), g = gkNextGoal(id), u = m.unit === 'm' ? ' m' : '';
  return `<br><span class="gstat">${gkMedalRow(id)}<span class="muted">Rekord ${o.best}${u}${o.plays ? ' · ' + o.plays + '× gespielt' : ''}</span></span>${g ? `<br><span class="muted">Nächstes Ziel: ${MEDALS[g.medal].name} ab ${g.at}${u}</span>` : '<br><span class="muted">Alle Medaillen geholt!</span>'}`;
}
/* Block im Ergebnis-Fenster */
function gkResultHtml(id, r) {
  const m = GAME_META[id]; if (!m || !r) return ''; const u = m.unit === 'm' ? ' m' : '', g = gkNextGoal(id);
  const head = r.rec ? `<p class="grec">NEUER REKORD!${r.prev ? ` <span class="muted">(vorher ${r.prev}${u})</span>` : ''}</p>` : `<p class="muted">Rekord: ${r.best}${u}${r.prev && r.score < r.prev ? ` · noch ${r.prev - r.score + 1}${u} bis zum neuen Rekord` : ''}</p>`;
  const daily = r.daily ? `<p class="gnewmed">Spiel des Tages geschafft! <b>+${r.daily} Bonus-Münzen</b></p>` : '';
  const med = r.newMedal ? `<p class="gnewmed">${gkMedalHtml(r.newMedal, 22)} ${MEDALS[r.newMedal].name}-Medaille! <b>+${r.bonus} Bonus-Münzen</b></p>` : '';
  return `${head}${med}${daily}<p class="gstat">${gkMedalRow(id)}${g ? `<span class="muted">Nächstes Ziel: ${MEDALS[g.medal].name} ab ${g.at}${u}</span>` : '<span class="muted">Alle Medaillen geholt!</span>'}</p>`;
}

/* ---------- Tages-Herausforderung (v3.320) ----------
   Jeden Tag ist ein anderes Minispiel „Spiel des Tages“ mit einem Tagesziel. Wer es schafft, bekommt einmal am Tag GK_DAILY_BONUS Münzen
   (außerhalb des Spiele-Tagesdeckels, wie die Medaillen). Das Ziel richtet sich nach dem eigenen Können: 70 % des Rekords, aber nie
   unter Bronze und nie über Gold – Anfänger haben ein erreichbares Ziel, Könner kein geschenktes. Das Spiel wechselt reihum nach Datum.
   Gespeichert: S.gameDaily = {d, id, target, done}. */
const GK_DAILY_BONUS = 10;
function gkDailyPick(day) { const ids = Object.keys(GAME_META); let h = 0; for (const ch of String(day)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return ids[h % ids.length]; }
function gkDailyTarget(id) { const m = GAME_META[id], best = gkStat(id).best; return clamp(Math.round(best * 0.7), m.medals[0], m.medals[2]); }
function gkDaily() {
  const d = dkey(); let o = S.gameDaily;
  if (!o || typeof o !== 'object' || o.d !== d || !GAME_META[o.id]) { const id = gkDailyPick(d); o = S.gameDaily = {d, id, target: gkDailyTarget(id), done: false}; }
  return o;
}
/* nach einer Runde: geschafft? → einmal Bonus. Rückgabe: Münzen (0, wenn nicht geschafft oder schon erledigt) */
function gkDailyCheck(id, score) { const o = gkDaily(); if (o.done || o.id !== id || score < o.target) return 0; o.done = true; addCoins(GK_DAILY_BONUS); S.stats.dailyGames = (S.stats.dailyGames || 0) + 1; return GK_DAILY_BONUS; }
function gkDailyHtml() {
  const o = gkDaily(), m = GAME_META[o.id], u = m.unit === 'm' ? ' m' : ' ' + m.unit;
  return `<div class="gdaily${o.done ? ' done' : ''}"><b class="px">SPIEL DES TAGES</b><span>${esc(m.name)}: erreiche <b>${o.target}${u}</b> · ${o.done ? '✓ geschafft – morgen gibt es ein neues Ziel' : '+' + GK_DAILY_BONUS + ' Bonus-Münzen'}</span></div>`;
}

/* ---------- Bereit-/Pause-Schicht über der Spielfläche ---------- */
function gkOverlay(kind) {
  const ov = document.getElementById('gov'), pb = document.getElementById('gpause'); if (pb) pb.disabled = !!kind;
  if (!ov) return; if (!kind) { ov.hidden = true; ov.innerHTML = ''; return; }
  const id = GK.id, m = GAME_META[id] || {}, o = id ? gkStat(id) : {best: 0}, u = m.unit === 'm' ? ' m' : '';
  ov.hidden = false;
  ov.innerHTML = kind === 'pause'
    ? `<b class="px">PAUSE</b><span>Tippen zum Weiterspielen</span>`
    : `<b class="px">BEREIT?</b><span class="gstat">${gkMedalRow(id)}</span><span>Rekord ${o.best}${u}</span><span class="px gtap">TIPPEN ZUM STARTEN</span>`;
}
function gkWire() {
  const ov = document.getElementById('gov'), pb = document.getElementById('gpause');
  if (ov) ov.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); gkResume(); });
  if (pb) pb.addEventListener('click', e => { e.stopPropagation(); gkPause(); });
  gkOverlay(GK.hold);
}
/* Tastatur: Leertaste/Enter startet bzw. setzt fort, P/Esc pausiert. Der Kern lauscht in der Fangphase (capture), damit
   die Leertaste im Bereit-Bildschirm nicht schon den Stock von Stick Bridge wachsen lässt. */
window.addEventListener('keydown', e => {
  if (!GK.id || !GK.canvas || !document.getElementById('gcv')) return;
  if (GK.hold && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) gkResume(); }
  else if (!GK.hold && (e.code === 'KeyP' || e.code === 'Escape')) { e.preventDefault(); e.stopImmediatePropagation(); gkPause(); }
}, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) gkPause(); });

/* ---------- Erfolge ---------- */
ACHIEVEMENTS.push(['medal1', 'Auf dem Treppchen', 'Erste Medaille in einem Minispiel', s => Object.values(s.gameStats || {}).some(o => (o.medal || 0) >= 1)],
  ['gold1', 'Goldene Pfote', 'Eine Gold-Medaille in einem Minispiel', s => Object.values(s.gameStats || {}).some(o => (o.medal || 0) >= 3)],
  ['medal5', 'Allrounder', 'In allen fünf Minispielen eine Medaille', s => Object.keys(GAME_META).every(k => ((s.gameStats || {})[k] || {}).medal >= 1)],
  ['daily7', 'Tagesform', '7× das Spiel des Tages geschafft', s => (s.stats.dailyGames || 0) >= 7]);
{ const g = typeof ACH_GROUPS !== 'undefined' && ACH_GROUPS.find(x => x[0] === 'care'); if (g) g[3].push('medal1', 'gold1', 'medal5', 'daily7'); }
