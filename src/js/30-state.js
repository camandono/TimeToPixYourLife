/* ================= STATE ================= */
const MAINKEY = 'pixelyou_v1', DEVKEY = 'pixelyou_dev', OLDKEY = 'pixelsaga_v1';
let KEY = (() => { try { return !IS_RELEASE && localStorage.getItem('pixelyou_prof') === 'dev' ? DEVKEY : MAINKEY; } catch (e) { return MAINKEY; } })(); // v3.255: Release-Bau kennt kein Testprofil
const inDevProfile = () => KEY === DEVKEY;
let S = null, FRAME = 0;
const emptyTraits = () => Object.fromEntries(CATS.map(c => [c.id, 0]));
function newPet(line) {
  return {id: uid(), name: '', line, stage: 0, xp: 0, shiny: false, born: now(), laid: now(), hatchAt: now() + (typeof has === 'function' && S && S.owned && S.owned.zeitkristall ? HATCH_MS / 2 : HATCH_MS), eggTaps: 0,
    st: {hunger: 80, fun: 80, hygiene: 100, energy: 90, health: 100, discipline: 20}, weight: 5, sick: false, sleeping: false, lightOff: false,
    poops: [], dirt: [], lookStage: 0, care: 0, careSinceEvo: 0, fakeCall: false, dead: false, cause: '', gen: S ? S.gen : 1, traits: (S && S.traits) ? S.traits : emptyTraits(), bond: 0,
    look: {col: null, eye: null, pat: 'none', blush: true}, atk: {}, atkDay: {day: '', n: {}}, rkSet: null,
    equip: {head: null, face: null, neck: null, back: null, hold: null, aura: null}, lastTick: now(), poopT: 0, frozenUntil: 0, vitaminUntil: 0,
    lightMiss: 0, nightMistake: '', feederDay: '', feederN: 0, lastRobot: now(), toyCd: {}, careXpDay: '', careXp: 0, x: 40};
}
function defaultState() {
  return {v: 2, schema: SCHEMA_V, xpV2: true, coins: 150, gen: 1, created: now(), pet: null, hotel: [], graves: [], inv: {}, owned: Object.assign({bg_zimmer: true, bg_wiese: true, bg_wald: true, bg_strand: true, sh_lila: true, sh_mint: true, sh_rosa: true, sh_gelb: true, lcd_farbe: true, lcd_klassik: true, d_pflanze: true}, bgPxFreeOwned()), deco: {}, decoPos: {}, upgPos: {}, upgHide: {}, photos: [], friends: [], trip: null, visitor: null, tint: {},
    habits: [], foes: [], trophies: [], rewards: [{id: uid(), title: 'Eine Folge meiner Serie schauen', cost: 40}, {id: uid(), title: 'Lieblingssnack', cost: 60}, {id: uid(), title: 'Freier Gaming-Abend', cost: 150}],
    hard: {}, mini: {}, checkin: {}, wins: [], chestDay: '', ach: {}, moods: {}, money: [], fixed: [], fixedApplied: {}, budgets: {}, goals: [], seen: {}, tut: {},
    events: [], xpBoostUntil: 0, coinBoost: 0, focus: null, walk: null, pol: {day: '', n: 0, lastItch: ''}, fw: null, firewall: {on: true, log: []}, recapSeen: '', onboard: false, lastOpen: dkey(), dev: false,
    stats: {totalDone: 0, coinsEarned: 0, games: 0, hatched: 0, feeds: 0, cleans: 0, poops: 0, bestCatch: 0, bestBridge: 0, bestSlice: 0, bestDoodle: 0, focusMin: 0, bosses: 0, deaths: 0, revives: 0, bought: 0, maxStage: 0, bestStreak: 0, shiny: 0, miniDone: 0, resists: 0, relapses: 0, cravings: 0, rewards: 0, lowDone: 0, comebacks: 0, restDays: 0},
    settings: {life: true, restless: false, questDesign: 'pixel', saverText: 'Send Pix', saverAnim: 'spin', saverSpeed: 'normal', lifeFx: 'normal', frame: 'egg', pxyShell: 'graphit', pxyBg: 'none', shell: 'sh_lila', lcd: 'lcd_farbe', bg: 'bg_zimmer', bed: 22, wake: 7, gentle: false, rest: false, dayStart: 0, sound: true, music: false, vol: 0.5, vib: true, photoFx: 'aus', keyset: 'klack', keysetGlobal: false, orient: 'auto',
      notif: {asked: false, on: false, daily: true, dailyTime: '19:00', evening: false, boss: false, pet: false, petInApp: true}},
    gameStats: {}, gameDaily: null, stamina: {v: 0, day: '', done: [], last: ''}, guests: [], guestFun: {d: '', n: 0}, visitLast: '', saga: sagaDefault(), stk: {own: {}, egg: [], console: [], pxy: []}, ui: {tab: 'pet', shopGrp: 'food', shopLast: {}, shopSort: 'price', shopFav: false, questCat: 'all', fold: {}}};
}
/* ----- Laden: sicher, mit Sicherheitskopie und Migrationen (v3.85) -----
   Reihenfolge: aktueller Stand → letzte Sicherheitskopie (_prev) → neu starten.
   Ein unlesbarer Stand wird NIE einfach überschrieben: er wird vorher unter KEY+'_corrupt' gerettet. */
const SCHEMA_V = 13; // erhöhen, sobald unten eine neue Migration in MIGRATIONS dazukommt
/* Einmalige Umbauten für alte Spielstände. Jeder Eintrag läuft genau einmal pro Spielstand (schema < v).
   Beispiel:  {v: 2, name: 'Quest-Feld umbenannt', run: s => s.habits.forEach(h => { h.xx = h.yy; })} */
const MIGRATIONS = [
  {v: 2, name: 'Pixel-Update: Gerät startet passend zur Stufe (Updates geschenkt, kein Sofort-Virus)', run: st => { // v3.184
    const stage = st.pet && !st.pet.dead ? st.pet.stage || 0 : 0;
    st.fw = {ver: [2, 4, 6, 8, 9].filter(x => stage >= x).length, due: 0, dueAt: 0, code: 0, blank: false, ready: 0, virusSince: 0, said: {}};
  }},
  {v: 3, name: 'Gegner umbenannt: Gras-Nebelgeist → Weed-Nebelgeist (nur unveränderte Namen)', run: st => { // v3.203
    (st.foes || []).forEach(f => { if (f && f.name === 'Gras-Nebelgeist') f.name = 'Weed-Nebelgeist'; });
    (st.trophies || []).forEach(t => { if (t && t.name === 'Gras-Nebelgeist') t.name = 'Weed-Nebelgeist'; });
  }},
  {v: 4, name: 'Retro-PC: Tastenklang-Einstellungen anlegen', run: st => { // v3.232
    st.settings = st.settings || {}; if (!st.settings.keyset) st.settings.keyset = 'klack'; if (typeof st.settings.keysetGlobal !== 'boolean') st.settings.keysetGlobal = false;
  }},
  {v: 5, name: 'Aussehen-Stufe: Pixelmonster zeigen sich in der Live-Form (lookStage 0)', run: st => { // v3.257
    [st.pet, ...(st.hotel || [])].forEach(p => { if (p && typeof p === 'object' && typeof p.lookStage !== 'number') p.lookStage = 0; });
  }},
  {v: 6, name: 'Spielzeug nicht mehr färbbar: alte Spielzeug-Farben entfernen (Originalfarbe, passt zur Grafik draußen)', run: st => { // v3.258
    if (!st.tint || typeof st.tint !== 'object' || typeof ITEM === 'undefined') return; Object.keys(st.tint).forEach(id => { if (ITEM[id] && ITEM[id].type === 'toy') delete st.tint[id]; });
  }},
  {v: 7, name: 'Orientierung-Einstellung: auto/portrait für Querformat-Sperre', run: st => { // v3.294
    st.settings = st.settings || {}; if (!st.settings.orient) st.settings.orient = 'auto'; // 'auto' | 'portrait'
  }},
  {v: 8, name: 'Retro-PC-Story (S.saga): Kapitel nach Pixel-Update, Port/PXY/3DPX behalten, Intro überspringen', run: st => { // v3.323
    /* Neue Zuordnung (docs/26-story-konzept.md): Update 1 Schoner · 2 Port · 3 PXY · 4 3DPX · 5 Finale. Wer etwas schon hatte, verliert es nicht:
       – Port: vorher ab Update 1 oder nach einem Ausflug → bleibt offen. – PXY und 3DPX waren immer da: wer sie geöffnet/gespielt hat, behält sie.
       – Schoner: vorher ab Update 2, jetzt ab Update 1 → niemand verliert ihn. Bestehende Spielstände sehen das Intro (Kapitel 0) nicht. */
    const G = st.saga = Object.assign(sagaDefault(), st.saga && typeof st.saga === 'object' ? st.saga : {});
    G.flags = G.flags && typeof G.flags === 'object' ? G.flags : {};
    const ver = Math.max(0, Math.min(5, (st.fw && +st.fw.ver) || 0)), ev = Array.isArray(st.events) ? st.events : [];
    G.chapter = Math.max(+G.chapter || 0, ver);
    if (ver >= 2) G.trojan = true;
    if (ver >= 1 || ((st.stats && +st.stats.walks) || 0) > 0) G.port = true;
    if (ev.some(e => e && e.k === 'pxy_open') || (st.pxy && typeof st.pxy === 'object')) G.flags.keep_pxy = 1;
    if (ev.some(e => e && e.k === 'dpx_open')) G.flags.keep_dpx = 1;
    if (st.onboard || st.pet || (Array.isArray(st.habits) && st.habits.length)) G.introDone = true;
    G.flags.migrated = 8;
  }},
  {v: 9, name: 'Quest-Design-Schalter (pixel | clean) anlegen', run: st => { // v3.329
    st.settings = st.settings || {}; if (!['pixel', 'clean'].includes(st.settings.questDesign)) st.settings.questDesign = 'pixel';
  }},
  {v: 10, name: 'PXY-Design (Gehäuse und Hintergrund im PXY-Modus) anlegen', run: st => { // v3.344
    st.settings = st.settings || {}; if (typeof st.settings.pxyShell !== 'string') st.settings.pxyShell = 'graphit'; if (typeof st.settings.pxyBg !== 'string') st.settings.pxyBg = 'none';
  }},
  {v: 11, name: 'Sticker je Gerät auch für die PXY; Shop-Bereich „Sticker“ zog nach Gerät & Design', run: st => { // v3.348
    st.stk = st.stk && typeof st.stk === 'object' ? st.stk : {}; ['egg', 'console', 'pxy'].forEach(k => { if (!Array.isArray(st.stk[k])) st.stk[k] = []; }); if (!st.stk.own || typeof st.stk.own !== 'object') st.stk.own = {};
    if (st.ui && st.ui.shopGrp === 'sticker') st.ui.shopGrp = 'device';
  }},
  {v: 12, name: 'Kampfschule: gelernte Attacken, Arena-Set, Ausdauer (Sammelauftrag Welle 5)', run: st => { // v3.355
    const p = st.pet; if (p && typeof p === 'object') { if (!p.atk || typeof p.atk !== 'object') p.atk = {}; if (!p.atkDay || typeof p.atkDay !== 'object') p.atkDay = {day: '', n: {}}; if (!Array.isArray(p.rkSet)) p.rkSet = null; }
    if (!st.stamina || typeof st.stamina !== 'object') st.stamina = {v: 0, day: '', done: [], last: ''};
  }},
  {v: 13, name: 'Freunde einladen (Sammelauftrag D1/D2)', run: st => { // v3.363
    if (!Array.isArray(st.guests)) st.guests = []; if (!st.guestFun || typeof st.guestFun !== 'object') st.guestFun = {d: '', n: 0}; if (typeof st.visitLast !== 'string') st.visitLast = '';   // v3.365: Tag des letzten Zufallsbesuchs
  }}
];
/* v3.323: Spielstand der Retro-PC-Story (docs/26-story-konzept.md). NICHT S.story – das gehört zum Story-Buch (stState). */
function sagaDefault() { return {chapter: 0, trojan: false, port: false, pxyMode: false, introDone: false, log: [], horses: [], flags: {}}; }
function runMigrations(state, from, list = MIGRATIONS) {
  const done = [];
  list.filter(m => m.v > from).sort((x, y) => x.v - y.v).forEach(m => {
    try { m.run(state); done.push(m.v); } catch (e) { logErr('migration v' + m.v + ' ' + (m.name || ''), e); }
  });
  return done;
}
let LOAD_NOTE = ''; // '' = alles gut · 'prev' = Sicherheitskopie geladen · 'lost' = Stand unlesbar, Original gerettet
/* v3.255: JSON ohne „__proto__“-Schlüssel lesen. JSON.parse legt ihn als eigene Eigenschaft an, Object.assign (applySaved,
   restoreBackup) würde damit aber den Prototyp verbiegen (Prototype Pollution über präparierte Backups). */
const safeParse = t => JSON.parse(t, (k, v) => k === '__proto__' ? undefined : v);
function parseSaveText(raw) {
  const d = safeParse(raw);
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('Spielstand hat ein falsches Format');
  return d;
}
function readExtra(suffix) { // Ereignisse / Fotos liegen in eigenen Schlüsseln (localStorage oder, ab v3.107, IndexedDB → XMEM) – kaputte Daten werden gerettet, nicht überschrieben
  if (XMODE !== 'ls') return XMEM[suffix] === undefined ? null : XMEM[suffix];
  try { const r = localStorage.getItem(KEY + suffix); if (!r) return null; try { return JSON.parse(r); } catch (e) { logErr('load' + suffix, e); try { localStorage.setItem(KEY + suffix + '_corrupt', r); } catch (x) { logErr('30:46', x); } return null; } }
  catch (e) { return null; }
}
function applySaved(d) {
  const ev = readExtra('_ev'); if (Array.isArray(ev)) d.events = ev;
  const ph = readExtra('_ph'); if (Array.isArray(ph)) d.photos = ph;
  d.events = Array.isArray(d.events) ? d.events : []; d.photos = Array.isArray(d.photos) ? d.photos : [];
  const def = defaultState(); S = Object.assign(def, d); S.settings = Object.assign(def.settings, d.settings || {}); S.settings.notif = Object.assign(defaultState().settings.notif, (d.settings || {}).notif || {}); S.stats = Object.assign(defaultState().stats, d.stats || {}); S.ui = Object.assign(defaultState().ui, d.ui || {}); S.owned = Object.assign(defaultState().owned, d.owned || {}); S.deco = Object.assign({wand: null, boden: null, decke: null}, d.deco || {}); S.decoPos = (d.decoPos && typeof d.decoPos === 'object') ? d.decoPos : {};
  // Migration alter Spielstände
      [S.pet, ...S.hotel, ...S.graves].filter(Boolean).forEach(p => { p.traits = Object.assign(emptyTraits(), p.traits || {}); p.look = p.look || {col: null, eye: null, pat: 'none', blush: true}; p.bond = p.bond || 0; p.equip = Object.assign({head: null, face: null, neck: null, back: null, hold: null, aura: null}, p.equip || {}); });
      ITEMS.forEach(i => { if (i.free && (i.type === 'deco' || i.type === 'bg')) S.owned[i.id] = true; });
      if (!S.neuSeen) { ITEMS.forEach(i => { if (i.neu && S.seen[i.id] === undefined) S.seen[i.id] = false; }); S.neuSeen = true; }
      if (!d.xpV2) { // neue XP-Skala: Fortschritt innerhalb der Stufe bleibt erhalten
        const OLD = [0, 0, 40, 120, 260, 450, 700, 1000, 1400, 1900, 2600];
        [S.pet, ...(S.hotel || []), ...(S.graves || [])].filter(p => p && p.stage > 0).forEach(p => { const s = Math.min(10, p.stage); if (s >= 10) { p.xp = Math.max(STAGE_XP[10], Math.round(STAGE_XP[10] + (p.xp - OLD[10]) * 4)); return; } const f = Math.max(0, Math.min(1, (p.xp - OLD[s]) / (OLD[s + 1] - OLD[s]))); p.xp = Math.round(STAGE_XP[s] + f * (STAGE_XP[s + 1] - STAGE_XP[s])); });
        S.xpV2 = true;
      }
      { const seen = new Set(); S.foes = (S.foes || []).filter(f => { if (!f.fid || f.fid === 'custom') return true; if (seen.has(f.fid)) return false; seen.add(f.fid); return true; }); }
      linkTraits(true); S.dev = inDevProfile(); if (!S.onboard && (S.habits.length || (S.stats && S.stats.hatched) || S.pet || (S.graves || []).length)) S.onboard = true;
      S.habits.forEach(h => { if (!h.rank) h.rank = ['D', 'C', 'B'][(h.diff || 1) - 1]; if (h.type === 'bad') h.type = 'check'; if (h.cat === 'free') h.cat = 'health'; });
  const from = +d.schema || 0;
  if (from > SCHEMA_V) logErr('load', 'Spielstand stammt von einer neueren App-Version (Schema ' + from + ')');
  runMigrations(S, from); S.schema = Math.max(from, SCHEMA_V);
  const fixed = sanitizeState(S); if (fixed) logErr('load:zahlen', fixed + ' ungültige Zahl(en) repariert');
}
/* v3.255 Zahlen-Hygiene beim Laden: NaN/Infinity/negative Werte (alte Fehler, kaputte oder präparierte Backups) würden sonst
   dauerhaft „NaN Münzen“, nie fallende Bedürfnisse oder Endlosschleifen in xpAdjust erzeugen. Gibt die Zahl der Reparaturen zurück. */
function sanitizeState(st) {
  let n = 0; const fin = (o, k, def, lo = -Infinity, hi = Infinity, int = false) => { if (!o) return; let v = +o[k]; const bad = o[k] !== undefined && (typeof o[k] !== 'number' || !Number.isFinite(v)); if (bad) v = def; else if (o[k] === undefined) return; const c = Math.min(hi, Math.max(lo, int ? Math.round(v) : v)); if (bad || c !== o[k]) { o[k] = c; n++; } };
  fin(st, 'coins', 0, 0, 1e9, true); if (st.coins === undefined) { st.coins = 0; n++; }
  [st.pet, ...(Array.isArray(st.hotel) ? st.hotel : []), ...(Array.isArray(st.graves) ? st.graves : [])].forEach(p => {
    if (!p || typeof p !== 'object') return;
    fin(p, 'stage', 0, 0, 10, true); if (p.lookStage !== undefined) fin(p, 'lookStage', 0, 0, 10, true); fin(p, 'xp', 0, 0, 1e9, true); fin(p, 'weight', 5, 1, 999); fin(p, 'bond', 0, 0, 1e7); fin(p, 'care', 0, 0, 1e6, true); fin(p, 'careSinceEvo', 0, 0, 1e6, true); fin(p, 'poopT', 0, 0, 10);
    if (p.lastTick !== undefined) fin(p, 'lastTick', Date.now(), 0);
    if (p.st && typeof p.st === 'object') Object.keys(p.st).forEach(k => fin(p.st, k, 50, 0, 100));
    if (!Array.isArray(p.poops)) { p.poops = []; n++; } if (!Array.isArray(p.dirt)) { p.dirt = []; n++; }
  });
  if (st.stats && typeof st.stats === 'object') Object.keys(st.stats).forEach(k => { if (typeof st.stats[k] === 'number' || st.stats[k] === null) fin(st.stats, k, 0, 0); });
  if (Array.isArray(st.events) && st.events.length > 40000) { st.events.splice(0, st.events.length - 40000); n++; }
  return n;
}
function tryApplySave(raw, label) {
  try { applySaved(parseSaveText(raw)); return true; } catch (e) { logErr('load:' + label, e); return false; }
}
function load() {
  let raw = null, prev = null; LOAD_NOTE = '';
  try { raw = localStorage.getItem(KEY) || (KEY === MAINKEY ? localStorage.getItem(OLDKEY) : null); prev = localStorage.getItem(KEY + '_prev'); } catch (e) { logErr('load:read', e); }
  if (!raw) { S = defaultState(); return; }
  if (tryApplySave(raw, 'main')) return;
  try { localStorage.setItem(KEY + '_corrupt', raw); } catch (e) { logErr('30:78', e); }
  if (prev && tryApplySave(prev, 'prev')) { LOAD_NOTE = 'prev'; return; }
  S = defaultState(); LOAD_NOTE = 'lost';
}
function loadNoteToast() {
  if (LOAD_NOTE === 'prev') toast('⚠️ Dein Spielstand war beschädigt. Die automatische Sicherung von vorhin wurde geladen – es kann sein, dass die letzten Minuten fehlen.', 9000);
  else if (LOAD_NOTE === 'lost') toast('⚠️ Dein Spielstand ließ sich nicht lesen. Das Original wurde gesichert (Einstellungen → Backup). Du kannst ein Backup einspielen.', 12000);
  LOAD_NOTE = '';
}
hooks.after('boot', () => setTimeout(loadNoteToast, 1200));
/* v3.28: Eigenschaften gehören dem Nutzer, nicht dem einzelnen Pixelmonster – bleiben bei neuem Ei, Tod, Hotel erhalten */
function linkTraits(all) {
  if (!S) return; const T = S.traits = Object.assign(emptyTraits(), S.traits || {});
  const src = all ? [S.pet, ...(S.hotel || []), ...(S.graves || [])] : [S.pet];
  src.filter(p => p && p.traits && p.traits !== T).forEach(p => { Object.keys(p.traits).forEach(k => { T[k] = Math.max(T[k] || 0, p.traits[k] || 0); }); });
  if (S.pet) S.pet.traits = T;
}
let saveT = 0, _savedEv = -1, _savedPh = '', _evDirty = false, _saveWarnAt = 0, SAVE_LOCK = false; // SAVE_LOCK: während eines Profilwechsels darf nichts geschrieben werden
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 250); }
/* Sicherheitskopie des letzten gültigen Standes (mind. alle 30 Min.). Nur wenn der gespeicherte Stand lesbar ist –
   sonst würde ein defekter Stand die gute Kopie überschreiben. */
function rotatePrev() {
  try {
    const t0 = +localStorage.getItem(KEY + '_prevat') || 0; if (now() - t0 < 30 * 6e4) return;
    const cur = localStorage.getItem(KEY); if (!cur) return;
    JSON.parse(cur); localStorage.setItem(KEY + '_prev', cur); localStorage.setItem(KEY + '_prevat', String(now()));
  } catch (e) { /* defekt oder Speicher voll: Kopie bleibt wie sie ist */ }
}
/* Fingerabdruck der Ereignisliste. Reine Längenprüfung reichte nicht: ab 40.000 Einträgen bleibt die Länge
   gleich (älteste fliegen raus), neue Ereignisse wurden deshalb nie mehr gespeichert. */
const evSig = ev => ev.length + ':' + (ev.length ? ev[0].t + ':' + ev[ev.length - 1].t : '0');
const photoSig = ph => ph.length + ':' + (ph.length ? ph[ph.length - 1].t : 0) + ':' + (ph[0] ? ph[0].t : 0);
function saveNow() {
  clearTimeout(saveT); if (!S || SAVE_LOCK) return; let step = 'core';
  try {
    const {events, photos, ...core} = S; rotatePrev(); localStorage.setItem(KEY, JSON.stringify(core));
    step = 'events'; const es = evSig(events), evChanged = _evDirty || es !== _savedEv;
    step = 'photos'; const ph = photoSig(photos), phChanged = ph !== _savedPh;
    if (XMODE !== 'ls') XMEM._ev = events, XMEM._ph = photos; // Stand im Speicher halten (load() nach Backup-Einspielen liest hier)
    if (XMODE === 'idb') { // ab v3.107: Ereignisse/Fotos in IndexedDB (asynchron, in Reihenfolge)
      if (evChanged) { _savedEv = es; _evDirty = false; writeExtraIdb('_ev', events); }
      if (phChanged) { _savedPh = ph; writeExtraIdb('_ph', photos); }
      rotateExtraPrev();
    } else if (XMODE === 'ls') { // IndexedDB nicht vorhanden oder noch nicht migriert: wie früher
      if (evChanged) { localStorage.setItem(KEY + '_ev', JSON.stringify(events)); _savedEv = es; _evDirty = false; }
      if (phChanged) { localStorage.setItem(KEY + '_ph', JSON.stringify(photos)); _savedPh = ph; }
    } // 'hold': IndexedDB war markiert, ließ sich aber nicht lesen – nichts überschreiben
  } catch (e) {
    logErr('saveNow:' + step, e);
    if (now() - _saveWarnAt > 6e4) { _saveWarnAt = now(); toast('Speicher voll – bitte Backup machen oder Fotos löschen.'); }
  }
}
const has = id => !!S.owned[id];
/* ===== Ereignis-Protokoll: jeder Eintrag wird geloggt ===== */
function track(k, data = {}) { _evDirty = true; S.events.push(Object.assign({t: now(), d: dkey(), k}, data)); if (typeof fwOnEvent === 'function') fwOnEvent(k, data); /* v3.184: Programmcode fürs Pixel-Update */ if (S.events.length > 40000) S.events.splice(0, S.events.length - 40000); }
let _qeCache = {n: -1, list: []};
function questEvents() {
  if (_qeCache.n === S.events.length && _qeCache.ref === S.events) return _qeCache.list;
  const out = []; const open = {};
  for (const e of S.events) {
    if (e.k === 'quest') { out.push(e); const key = e.hid + '|' + e.d; (open[key] = open[key] || []).push(out.length - 1); }
    else if (e.k === 'quest_undo') { const st = open[e.hid + '|' + e.d]; if (st && st.length) out[st.pop()] = null; }
  }
  _qeCache = {n: S.events.length, ref: S.events, list: out.filter(Boolean)}; return _qeCache.list;
}
const EV_NAMES = {foe_bomb: 'Gewitter-Bombe', fav_add: 'Quest aus Favoriten', weak: 'Pixelmonster geschwächt', disco: 'Disco-Modus', trip_back: 'Ausflug abgebrochen', morning: 'Morgenruhe gezeigt', rage: 'Ausraster',mini_undo: 'Mini-Quest rückgängig', mini_new: 'Mini-Quest angelegt', mini_del: 'Mini-Quest entfernt', harvest: 'Ernte', garden: 'Garten',pause: 'Pixelmonster-Pause',steps: 'Schritte eingetragen', steps_goal: 'Schrittziel erreicht',diary: 'Tagebuch-Eintrag', diary_edit: 'Tagebuch bearbeitet', diary_del: 'Tagebuch-Eintrag gelöscht', wake: 'Geweckt', easter: 'Easter Egg',quest: 'Quest erledigt', quest_undo: 'Quest zurückgenommen', count: 'Zähler', mini: 'Mini-Quest', win: 'Kleiner Sieg', feed: 'Gefüttert', toy: 'Gespielt (Spielzeug)', pet: 'Gestreichelt', clean: 'Gebadet', poop: 'Häufchen entsorgt', med: 'Medizin', light: 'Licht', disc: 'Erziehung', train: 'Training', game: 'Minispiel', buy: 'Gekauft', reward: 'Belohnung eingelöst', chest: 'Glückstruhe', hatch: 'Geschlüpft', evolve: 'Entwicklung', death: 'Gestorben', revive: 'Wiederbelebt', mood: 'Stimmung', checkin: 'Check-in', trip: 'Ausflug', trip_back: 'Zurück vom Ausflug', cook: 'Gekocht', photo: 'Foto', visit: 'Besuch', bday: 'Geburtstag', money: 'Geld-Eintrag', money_export: 'Finanzen exportiert', widget: 'Widget-Quests', goal: 'Sparziel', focus: 'Fokus', resist: 'Widerstanden', relapse: 'Rückfall', slip: 'Ausrutscher', craving: 'Verlangen besiegt', foe_hit: 'Gegner-Treffer', foe_win: 'Gegner besiegt', foe_add: 'Gegner hinzugefügt', ach: 'Erfolg', hard: 'Schwerer Tag', rest: 'Ruhemodus', bond: 'Freundschaft', egg: 'Neues Ei', sick: 'Krank geworden', care_miss: 'Pflegefehler'};
const EV_GROUP = k => ({foe_bomb: 'Arena', disco: 'Pixelmonster', rage: 'Pixelmonster',mini_undo: 'Quests', mini_new: 'Quests', mini_del: 'Quests', harvest: 'Pixelmonster', garden: 'Pixelmonster',pause: 'Pixelmonster',steps: 'Quests', steps_goal: 'Quests',diary: 'Tagebuch', diary_edit: 'Tagebuch', diary_del: 'Tagebuch', wake: 'Pflege', easter: 'Pixelmonster',quest: 'Quests', quest_undo: 'Quests', count: 'Quests', mini: 'Quests', win: 'Quests', focus: 'Quests', feed: 'Pflege', toy: 'Pflege', pet: 'Pflege', clean: 'Pflege', poop: 'Pflege', med: 'Pflege', light: 'Pflege', disc: 'Pflege', train: 'Pflege', sick: 'Pflege', care_miss: 'Pflege', game: 'Spiele', chest: 'Spiele', trip: 'Erleben', trip_back: 'Erleben', cook: 'Erleben', photo: 'Erleben', visit: 'Erleben', bday: 'Erleben', buy: 'Shop', reward: 'Shop', resist: 'Arena', relapse: 'Arena', slip: 'Arena', craving: 'Arena', foe_hit: 'Arena', foe_win: 'Arena', foe_add: 'Arena', mood: 'Tagebuch', checkin: 'Tagebuch', money: 'Geld', goal: 'Geld'})[k] || 'Pixelmonster';

