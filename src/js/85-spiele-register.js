/* ================= SPIELE-REGISTER (v3.327, Etappe G1 – Grundlage fürs Gameboard) =================
   Ein Register für ALLE Spiele, ohne ein zweites Verzeichnis zu pflegen (docs/26-story-konzept.md §6.2, §7.1, offener Punkt O3):
   - App-Minispiele kommen aus GAME_META (85-spiele-kern.js), PXY-Spiele aus PXY_GAME_LIST (67-pxy-spiele.js), entfernte Spiele
     aus GAME_RETIRED (hier). gameRegistry() setzt daraus Einträge {id, name, group, scoreKind, unit, retired, scoreVer, best} zusammen.
     Neues Spiel = ein Eintrag in GAME_META bzw. PXY_GAME_LIST – es erscheint automatisch (Test in tests/spiele-register.test.js).
   - group: 'app' | 'pxy'. scoreKind: 'high' (mehr ist besser) | 'low' (weniger ist besser, z. B. Platz) | 'time'. scoreVer: Skala;
     ändert sich die Wertung eines Spiels, scoreVer erhöhen – Rekord und Verlauf zählen dann nur Ergebnisse der aktuellen Skala.
   - Einheitliches Ereignis: track('game', {id, name, score, coins, ver}) aus gameResult (85-view-games.js) und pxyReward (67-pxy-spiele.js).
   - Altdaten: Ältere Ereignisse haben nur einen Namen (App-Spiele den Titel, PXY-Spiele schon die ID). gameIdOf() ordnet sie über
     GAME_ALIAS rückwirkend zu – beim Lesen, der Spielstand wird nicht umgeschrieben. Unbekannte Namen landen als 'alt:<name>' im Archiv.
   - Auswertung ist rein lesend und deterministisch: gameBest(id), gameHistory(id, n), gamePlays(id), gameBoardData(). */
const GAME_RETIRED = {
  pong: { name: 'Pixel-Pong', unit: 'Punkte', best: 'bestPong', scoreKind: 'high', until: '3.309' }   // ersetzt durch Stick Bridge
};
/* Namen aus älteren Ereignissen → stabile ID (klein geschrieben, „Pixel-“/„Pixel “ vorne egal). Geprüft gegen die Titel im Code
   und in der Git-Geschichte (gameResult(…, 'Pixel-Regen'|'Pixel-Schnitt'|'Pixel-Hopser'|'Pixel-Snake'|'Pixel-Pong'|'Stick Bridge')). */
const GAME_ALIAS = { regen: 'catch', 'futter fangen': 'catch', fangen: 'catch', schnitt: 'slice', hopser: 'doodle', snake: 'snake', pong: 'pong', 'stick bridge': 'bridge', bridge: 'bridge', racing: 'pixel-racing', runner: 'pixel-hopper', hopper: 'pixel-hopper' };
const GAME_HIST_N = 10;   // Länge des Verlaufs je Spiel (letzte Ergebnisse)

function gameRegistry() {
  const L = [];
  Object.entries(GAME_META).forEach(([id, m]) => L.push({ id, name: m.name, group: 'app', scoreKind: m.scoreKind || 'high', unit: m.unit, retired: false, scoreVer: m.scoreVer || 1, best: m.best }));
  (typeof PXY_GAME_LIST !== 'undefined' ? PXY_GAME_LIST : []).forEach(g => L.push({ id: g.id, name: gameNiceName(g.name), group: 'pxy', scoreKind: g.scoreKind || 'high', unit: g.unit || 'Punkte', retired: false, scoreVer: g.scoreVer || 1, best: null }));
  Object.entries(GAME_RETIRED).forEach(([id, m]) => { if (!L.some(x => x.id === id)) L.push({ id, name: m.name, group: m.group || 'app', scoreKind: m.scoreKind || 'high', unit: m.unit, retired: true, scoreVer: m.scoreVer || 1, best: m.best || null }); });
  return L;
}
const gameNiceName = n => String(n || '').toLowerCase().replace(/(^|[\s-])\S/g, c => c.toUpperCase());   // „PIXEL RUNNER“ → „Pixel Runner“
function gameReg(id) { return gameRegistry().find(g => g.id === id) || null; }
const gameNorm = s => String(s == null ? '' : s).trim().toLowerCase().replace(/^pixel[\s-]+/, '');
/* Ereignis → stabile ID. Neue Ereignisse tragen id; ältere nur name (Titel oder schon die ID). */
function gameIdOf(ev) {
  if (!ev) return null; if (ev.id) return String(ev.id);
  const nm = String(ev.name == null ? '' : ev.name); if (!nm) return null;
  const reg = gameRegistry(); if (reg.some(g => g.id === nm)) return nm;
  const byName = reg.find(g => g.name.toLowerCase() === nm.toLowerCase()); if (byName) return byName.id;
  const a = GAME_ALIAS[gameNorm(nm)]; if (a) return a;
  return 'alt:' + nm.slice(0, 40);
}
/* alle Spiel-Ergebnisse, nach Zeit (älteste zuerst): {id, score, t, ver} */
let _gbCache = { n: -1, ref: null, list: [] };
function gameEvents() {
  const E = (S && Array.isArray(S.events)) ? S.events : [];
  if (_gbCache.n === E.length && _gbCache.ref === E) return _gbCache.list;
  const out = []; for (const e of E) { if (!e || e.k !== 'game') continue; const id = gameIdOf(e); if (!id) continue; const sc = Number(e.score); out.push({ id, score: Number.isFinite(sc) ? sc : null, t: +e.t || 0, ver: +e.ver || 1 }); }
  _gbCache = { n: E.length, ref: E, list: out }; return out;
}
const gameBetter = (kind, a, b) => kind === 'low' || kind === 'time' ? a < b : a > b;
/* Rekord der aktuellen Skala (null = noch keiner). Fallback: alte Felder S.stats.bestX bzw. S.gameStats (nur Skala 1). */
function gameBest(id) {
  const g = gameReg(id); const kind = g ? g.scoreKind : 'high', ver = g ? g.scoreVer : 1; let best = null;
  for (const e of gameEvents()) if (e.id === id && e.ver === ver && e.score != null && (kind === 'high' ? e.score >= 0 : e.score > 0) && (best == null || gameBetter(kind, e.score, best))) best = e.score;
  if (ver === 1 && kind === 'high') {
    const old = Math.max(g && g.best ? +S.stats[g.best] || 0 : 0, (S.gameStats && S.gameStats[id] && +S.gameStats[id].best) || 0);
    if (old > 0 && (best == null || old > best)) best = old;
  }
  return best;
}
function gameHistory(id, n = GAME_HIST_N) { const g = gameReg(id), ver = g ? g.scoreVer : 1; return gameEvents().filter(e => e.id === id).slice(-n).reverse().map(e => ({ score: e.score, t: e.t, old: e.ver !== ver })); }
function gamePlays(id) { const ev = gameEvents().filter(e => e.id === id).length, gs = (S.gameStats && S.gameStats[id] && +S.gameStats[id].plays) || 0; return Math.max(ev, gs); }
/* Daten fürs Gameboard (G2): aktive Spiele nach Gruppe, Archiv (entfernt oder unbekannt, nur mit Ergebnissen), Gesamtzahl */
function gameBoardData() {
  const reg = gameRegistry(), row = g => ({ ...g, best: gameBest(g.id), plays: gamePlays(g.id), hist: gameHistory(g.id) });
  const active = reg.filter(g => !g.retired).map(row);
  const known = new Set(reg.map(g => g.id)), extra = [...new Set(gameEvents().map(e => e.id).filter(id => !known.has(id)))]
    .map(id => ({ id, name: id.replace(/^alt:/, ''), group: 'app', scoreKind: 'high', unit: '', retired: true, scoreVer: 1, best: null }));
  const archive = reg.filter(g => g.retired).concat(extra).map(row).filter(g => g.plays > 0 || g.best != null);
  return { active, archive, total: active.concat(archive).reduce((n, g) => n + g.plays, 0) };
}

/* ================= GAMEBOARD (v3.328, Etappe G2) – Abschnitt „Spiele“ im Statistik-Fenster =================
   Rekord je Spiel, Verlauf der letzten Ergebnisse (kleine Säulen, älteste links), Anzahl Runden, Gesamtzahl. Alles lokal.
   Archiv (entfernte oder unbekannte Spiele) als eingeklapptes <details>. Medaillen nur bei Minispielen (gibt es nur dort).
   Unabhängig vom gewählten Zeitraum: Rekorde gelten für immer. gameBoardHtml() ist ein Baustein – später auch im Spiele-Menü,
   am Retro-PC oder in der PXY nutzbar. */
const GB_GROUPS = [['app', 'Minispiele'], ['pxy', 'PXY-Konsole']];
function gameScoreTxt(g, v) {
  if (v == null) return '–'; if (g.unit === 'Platz') return `Platz ${v}`; if (g.unit === 'm') return `${v} m`; if (g.unit === 's') return `${v} s`;
  return `${v}${g.unit ? ' ' + esc(g.unit) : ''}`;
}
function gameSpark(g) {
  const H = g.hist.slice().reverse().filter(h => h.score != null); if (!H.length) return '<span class="gbnone">noch kein Ergebnis</span>';
  const vals = H.map(h => h.score), lo = Math.min(...vals), hi = Math.max(...vals), low = g.scoreKind === 'low' || g.scoreKind === 'time';
  const pct = v => hi === lo ? 70 : Math.round(18 + (low ? (hi - v) / (hi - lo) : (v - lo) / (hi - lo)) * 82);   // weniger ist besser → höhere Säule
  return `<span class="gbspark" aria-label="Letzte ${H.length} Ergebnisse">${H.map(h => `<i class="${h.old ? 'old' : ''}${h.score === g.best && !h.old ? ' top' : ''}" style="height:${pct(h.score)}%" title="${esc(gameScoreTxt(g, h.score))}"></i>`).join('')}</span>`;
}
function gameRowHtml(g) {
  const med = g.group === 'app' && GAME_META[g.id] && typeof gkMedalRow === 'function' ? `<span class="gbmed">${gkMedalRow(g.id)}</span>` : '';
  const last = g.hist[0] && g.hist[0].score != null ? `zuletzt ${gameScoreTxt(g, g.hist[0].score)}` : '';
  return `<div class="gbrow${g.plays ? '' : ' none'}"><div class="gbtop"><b class="gbname">${esc(g.name)}</b>${med}</div>
    <div class="gbmid"><div class="gbrec"><small>REKORD</small><b>${gameScoreTxt(g, g.best)}</b></div>${gameSpark(g)}</div>
    <small class="gbsub">${g.plays ? `${g.plays}× gespielt` : 'noch nicht gespielt'}${last ? ' · ' + last : ''}</small></div>`;
}
function gameBoardHtml() {
  const B = gameBoardData();
  const sum = `<div class="gbsum"><div><b>${B.total}</b><small>Spiele gespielt</small></div>${GB_GROUPS.map(([k, n]) => `<div><b>${B.active.filter(g => g.group === k).reduce((a, g) => a + g.plays, 0)}</b><small>${n}</small></div>`).join('')}</div>`;
  let h = `<div class="stcard gboard"><div class="sthead"><div><b>Gameboard</b><small>Rekord, letzte Ergebnisse und Runden je Spiel · gilt für alle Zeiten</small></div></div>${sum}</div>`;
  GB_GROUPS.forEach(([k, n]) => { const L = B.active.filter(g => g.group === k); if (L.length) h += `<div class="stcard gboard"><div class="sthead"><div><b>${n}</b></div></div>${L.map(gameRowHtml).join('')}</div>`; });
  if (B.archive.length) h += `<details class="stcard gboard gbarch"><summary><b>Archiv</b><small>Ergebnisse von Spielen, die es nicht mehr gibt (${B.archive.length})</small></summary>${B.archive.map(gameRowHtml).join('')}</details>`;
  return h;
}
