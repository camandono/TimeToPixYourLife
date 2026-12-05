/* ================= SIMULATION ================= */
// Schlafrhythmus in Minuten (z. B. 22:30 → 1350). Optional eigene Zeiten für Fr/Sa-Nacht.
function sleepCfg() { const s = S.settings; if (s.bedM == null) s.bedM = (s.bed ?? 22) * 60; if (s.wakeM == null) s.wakeM = (s.wake ?? 7) * 60; if (s.weBedM == null) s.weBedM = Math.min(1439, s.bedM + 60) % 1440; if (s.weWakeM == null) s.weWakeM = (s.wakeM + 90) % 1440; return s; }
function sleepWin(day) { const s = sleepCfg(); const we = s.weS && [5, 6].includes(day.getDay()); return we ? {b: s.weBedM, w: s.weWakeM} : {b: s.bedM, w: s.wakeM}; }
function inBedAt(d) {
  const t = d.getTime();
  for (const back of [0, 1]) { const X = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back); const {b, w} = sleepWin(X); const start = X.getTime() + (b < 720 ? 1440 + b : b) * 60000; const dur = ((w - b + 1440) % 1440 || 1440) * 60000; if (t >= start && t < start + dur) return true; }
  return false;
}
const sleepDur = (b, w) => (w - b + 1440) % 1440 || 1440;
const fmtHM = m => `${Math.floor(m / 60)} Std.${m % 60 ? ' ' + (m % 60) + ' Min.' : ''}`;
const toHM = m => pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60);
const fromHM = v => { const [h, m] = (v || '0:0').split(':').map(Number); return (h * 60 + m) % 1440; };
function baseWeight(st) { return 5 + st * 3; }
/* v3.255: Zeitablauf neu geregelt (vorher höchstens 3000 Schritte ≈ 50 Std. pro Aufruf – der Rest wurde in Raten bei den nächsten
   Ticks nachgeholt, dann aber schon mit „gerade aktiv“ gerechnet; ob ein Pixelmonster nach einer Pause starb, hing so vom Zufall der Raten ab).
   · Die ganze Pause wird in einem Zug in 10-Minuten-Schritten nachgerechnet, höchstens SIM_MAX_DAYS Tage (danach ist der Zustand ohnehin
     „ausgehungert“ – älteres wird übersprungen, statt Rechenzeit zu verbrennen).
   · Urlaubsschutz: Während die App zu ist, wird das Pixelmonster bis zu AWAY_SAFE_H Stunden nach dem letzten Besuch höchstens
     geschwächt (Gesundheit 5), aber nie getötet. Erst danach kann es an Vernachlässigung sterben. (Pause-Knopf: Zeit steht ganz still.)
   · Uhr zurückgestellt (lastTick liegt mehr als 1 Std. in der Zukunft): nicht bis dahin einfrieren, sondern ab jetzt weiterrechnen.
   · Zufall in stepSim über simRand() – Tests setzen SIM_RNG auf einen festen Startwert. */
const SIM_STEP = 6e5, SIM_MAX_DAYS = 30, AWAY_SAFE_H = 7 * 24;
let SIM_RNG = null; // Test-Haken: Funktion () => Zahl in [0,1); null = globaler PRNG
/* Test-Haken: PRNG state für reproduzierbare Simulationen.
   In Tests: setGlobalPRNGSeed(fixedValue) vor simulate() oder SIM_RNG = customFn.
   Im normalen Betrieb: nutzt globalen PRNG (seed = Date.now() beim Start). */
const simRand = () => SIM_RNG ? SIM_RNG() : _globalPRNG.next();
function simulate(toT = now()) {
  const p = S.pet; if (!p) return;
  if (p.dead || p.stage === 0 || S.petPause) { p.lastTick = toT; return; } // Pause: Zeit steht still
  let t = +p.lastTick; if (!Number.isFinite(t) || t <= 0) t = toT;
  if (t > toT + 36e5) { logErr('sim:uhr', 'Uhr zurückgestellt – Zeitablauf ab jetzt'); t = toT; }
  if (toT - t > SIM_MAX_DAYS * 864e5) t = toT - SIM_MAX_DAYS * 864e5;
  let n = 0;
  while (t + SIM_STEP <= toT && !p.dead) { t += SIM_STEP; n++; stepSim(p, t, 1 / 6); }
  p.lastTick = t; if (n) refreshDirt(p);
}
function stepSim(p, t, h) {
  if (p.frozenUntil > t) return;
  const d = new Date(t), dk = fmtD(d), st = p.st;
  const mult = (S.settings.gentle ? 0.5 : 1) * (S.hard[dk] ? 0.5 : 1) * (S.settings.rest ? 0.4 : 1);
  const asleep = inBedAt(d) && !(p.awakeUntil > t);
  const away = !!(S.trip && S.trip.start && t >= S.trip.start && t < S.trip.start + (S.trip.dur || 60) * 6e4); // auf Ausflug: wird unterwegs versorgt
  const study = !!(S.focus && t >= S.focus.start && t < S.focus.start + S.focus.dur * 6e4); // Fokus: lernt still mit, nichts sinkt
  const calm = !asleep && ((typeof morningAt === 'function' && morningAt(d)) || away || study); // Morgenruhe/Ausflug/Fokus: nichts sinkt, keine Häufchen
  const before = {hunger: st.hunger, fun: st.fun, sick: p.sick};
  if (asleep && !p.sleeping) { p.sleeping = true; if (has('nachtlicht')) p.lightOff = true; p.lightMiss = 0; }
  if (!asleep && p.sleeping) { p.sleeping = false; p.lightOff = false; if (t > now() - 60000 && typeof psnd === 'function') psnd('wake'); if (t > now() - 60000) anim = {type: 'stretch', t0: now(), idle: true}; }
  if (!asleep && p.lightOff) st.energy += (upgUse('traumfaenger') ? 12 : 6) * h; // Nickerchen (v3.249: Traumfänger verdoppelt)
  if (asleep) {
    st.energy += (has('sessel') ? 18 : 12) * h; st.hunger -= 2 * h * mult; st.fun -= 1 * h * mult; st.hygiene -= 1 * h * mult;
    if (!p.lightOff && !S.trip) { p.lightMiss++; st.fun -= 2 * h; if (p.lightMiss > 3 && p.nightMistake !== dk) { p.nightMistake = dk; mistake(p, 'Licht nachts an'); } }
  } else if (calm) { st.energy += 0;
  } else {
    st.hunger -= 6 * h * mult; st.fun -= 5 * h * mult; st.hygiene -= 3 * h * mult; st.energy -= 4 * h * mult;
    p.poopT += h * mult;
    const every = (has('klotraining') ? 5 : 3);
    if (p.poopT >= every && p.poops.length < 5) { p.poopT = simRand() * 0.8; addPoop(p); if (t > now() - 60000 && typeof psnd === 'function') psnd('poop'); }
    if (!p.fakeCall && st.discipline < 95 && simRand() < 0.012 * (1 - st.discipline / 120)) p.fakeCall = t;
  }
  if (!calm) st.hygiene -= p.poops.length * 1.5 * h * mult;
  if (!away && !study && !p.sick && t > p.vitaminUntil && (p.poops.length >= 2 || st.hygiene < 25 || p.weight > baseWeight(p.stage) + 15) && simRand() < 0.015 * (has('erstehilfe') ? 0.5 : 1)) { p.sick = true; track('sick', {pet: p.name}); }
  let dh = 0; if (st.hunger <= 0) dh -= 6; if (st.hygiene <= 5) dh -= 3; if (p.sick) dh -= 4; if (p.poops.length >= 3) dh -= 2; if (st.energy <= 0) dh -= 2;
  if (dh === 0 && p.weight <= baseWeight(p.stage) + 15) dh = 2;
  st.health += dh * h * (dh < 0 ? mult : 1);
  if (has('automat') && st.hunger < 20) { if (p.feederDay !== dk) { p.feederDay = dk; p.feederN = 0; } if (p.feederN < 3) { p.feederN++; st.hunger += 22; } }
  if (has('roboter') && p.poops.length && t - (p.lastRobot || 0) > 72e5) { window._robotRun = now(); S.stats.poops += p.poops.length; track('poop', {n: p.poops.length, tool: 'roboter_auto'}); p.poops = []; p.lastRobot = t; } // fährt nur los, wenn etwas daliegt – Ladung wird nur dann verbraucht
  if (p.fakeCall && t - p.fakeCall > 36e5) p.fakeCall = false;
  for (const k in st) st[k] = clamp(st[k], 0, 100);
  if (before.hunger > 0 && st.hunger <= 0) mistake(p, 'Hunger'); if (before.fun > 0 && st.fun <= 0) mistake(p, 'Langeweile');
  // Schonfrist (v3.255: 7 statt 2 Tage, „Urlaubsschutz“): Wer die App bis zu AWAY_SAFE_H Std. nicht öffnet, findet sein Pixelmonster geschwächt vor – aber nicht tot
  if (st.health <= 5 && t - (S.lastActive || t) < AWAY_SAFE_H * 36e5) { st.health = Math.max(st.health, 5); if (!p.weak) { p.weak = true; track('weak', {pet: p.name}); } }
  else if (st.health > 30) p.weak = false;
  if (st.health <= 0) die(p, st.hunger <= 0 ? 'Hunger' : p.sick ? 'Krankheit' : st.hygiene <= 5 ? 'Schmutz' : 'Vernachlässigung', t);
}
function mistake(p, why) { p.care++; p.careSinceEvo++; track('care_miss', {why}); }
function addPoop(p) { const slots = [[64, 54], [72, 54], [68, 47], [58, 50], [75, 46]]; const used = p.poops.map(x => x.x + ',' + x.y); const s = slots.find(([x, y]) => !used.includes(x + ',' + y)); if (s) p.poops.push({x: s[0], y: s[1]}); }
function refreshDirt(p) {
  const g = speciesGeo(p.stage, p.line); const want = p.st.hygiene < 75 ? Math.min(9, Math.floor((85 - p.st.hygiene) / 9)) : 0;
  while (p.dirt.length < want) { const onHead = !g.blob && Math.random() < 0.5; const a = Math.random() * Math.PI * 2, r = Math.random() * 0.7; p.dirt.push(onHead ? {dx: Math.round(Math.cos(a) * g.rx * r), dy: g.hy + Math.round(Math.sin(a) * g.ry * r)} : {dx: Math.round(Math.cos(a) * g.brx * r), dy: Math.round(Math.sin(a) * g.bry * r)}); }
  if (p.dirt.length > want && p.st.hygiene > 80) p.dirt = [];
}
function die(p, cause, t = now()) {
  if (p.dead) return; p.dead = true; p.cause = cause; p.died = t; S.stats.deaths++;
  anim = {type: 'death', t0: now()}; sfx('death'); stopMusic(); track('death', {pet: p.name, cause, stage: p.stage});
}

/* ================= XP / MÜNZEN / EIGENSCHAFTEN ================= */
const petLive = p => p && !p.dead && p.stage > 0;
function addCoins(n, why) { if (!Number.isFinite(+n)) { logErr('coins:nan', String(why || n)); return 0; } n = +n; /* v3.246: nie „NaN Münzen“ */ if (n > 0 && upgUse('muenzmagnet')) n *= 1.05; n = Math.round(n); S.coins += n; if (n > 0) { S.stats.coinsEarned += n; try { const btn = $('#coinsbtn'); if (btn) { const r = btn.getBoundingClientRect(); microCoinBurst(r.left + r.width / 2, r.top); } } catch (e) { logErr('addCoins:micro', e); } } return n; }
function takeCoins(n) { n = +n; if (!Number.isFinite(n)) { logErr('coins:take-nan', String(n)); return 0; } /* v3.255 */ const c0 = S.coins; S.coins = Math.max(0, S.coins - Math.max(0, n)); return c0 - S.coins; }
function gearBonus() { const p = S.pet; if (!p) return 0; return Math.min(0.3, Object.values(p.equip || {}).reduce((a, id) => a + (id && ITEM[id] && ITEM[id].rar ? RAR[ITEM[id].rar].b : 0), 0)); }
function petPower(p = S.pet) { if (!p || p.stage === 0) return 0; const tl = Object.values(p.traits || {}).reduce((a, x) => a + traitLv(x), 0); return Math.round(p.stage * 100 + tl * 40 + Object.values(p.equip || {}).filter(Boolean).length * 60); }
// Zentrale XP-Änderung: Hoch- UND Rückentwicklung, Tages-XP, nie unter 0
function xpAdjust(p, d) {
  if (!petLive(p) || !d) return 0;
  const x0 = p.xp; p.xp = Math.max(0, Math.round(p.xp + d)); const real = p.xp - x0;
  const dk = dkey(); S.xpDay = S.xpDay || {}; S.xpDay[dk] = Math.max(0, (S.xpDay[dk] || 0) + real);
  while (p.stage < 10 && p.xp >= STAGE_XP[p.stage + 1]) evolve(p);
  while (p.stage > 1 && p.xp < STAGE_XP[p.stage]) devolve(p);
  return real;
}
function xpMult(p) { let m = 1 + gearBonus(); if (has('xpkristall')) m += 0.1; if (p.st.discipline >= 75) m += 0.1; m = Math.min(XP_MULT_CAP, m); if (S.xpBoostUntil > now()) m *= 2; return m; }
function gainXP(n) { const p = S.pet; if (!petLive(p) || n <= 0) return 0; const gained = xpAdjust(p, Math.round(n * xpMult(p))); if (gained > 0) { try { const v = $('#view'); if (v) { const r = v.getBoundingClientRect(); microXpFloat(r.left + 50, r.top + 50, gained); } } catch (e) { logErr('gainXP:micro', e); } } return gained; }
/* Freundschaft: alle 50 Punkte eine Stufe. v3.256 (Ökonomie-Simulation): Geschenk 20 × Stufe, höchstens BOND_COIN_MAX – vorher unbegrenzt
   (quadratisch wachsend: nach einem Jahr eifrigem Spielen über 200.000 Münzen allein daraus). Jede Stufe zahlt nur EINMAL aus (p.bondPaid),
   auch wenn die Bindung durch Rückgängig kurz darunter fällt und wieder steigt. */
const BOND_COIN_MAX = 60;
function addBond(n) { const p = S.pet; if (!p || p.stage === 0 || p.dead) return; const l0 = Math.floor((p.bond || 0) / 50); if (!Number.isFinite(p.bondPaid)) p.bondPaid = l0; p.bond = (p.bond || 0) + n; const l1 = Math.floor(p.bond / 50); if (l1 > l0 && l1 > p.bondPaid) { p.bondPaid = l1; const g = Math.min(BOND_COIN_MAX, 20 * l1); addCoins(g); track('bond', {lvl: l1}); setTimeout(() => { sfx('chest'); toast(`<b>FREUNDSCHAFT STUFE ${l1}!</b> ${esc(p.name)} schenkt dir ${g} Münzen.`, 3500); }, 500); } }
let evoQueue = [];
// Entwicklung merkt sich ihr Ergebnis (Glanz) je Stufe – Rück- und Wiederentwicklung würfeln nie neu
function evolve(p) {
  p.stage++; S.stats.maxStage = Math.max(S.stats.maxStage, p.stage);
  p.evoMemo = p.evoMemo || {}; const m = p.evoMemo[p.stage];
  if (m) { if (m.sh && !p.shiny) { p.shiny = true; S.stats.shiny++; } p.weight = Math.max(p.weight, baseWeight(p.stage)); anim = {type: 'evolve', t0: now()}; setTimeout(() => toast(`✨ ${esc(p.name || 'Dein Pixelmonster')} ist wieder <b>${STAGE_NAMES[p.stage]}</b>!`, 3000), 300); return; }
  let shinyNow = false; if (p.stage >= 3 && !p.shiny && p.careSinceEvo === 0 && Math.random() < 0.35) { p.shiny = true; shinyNow = true; S.stats.shiny++; }
  p.evoMemo[p.stage] = {sh: shinyNow, d: dkey()};
  p.careSinceEvo = 0; p.weight = Math.max(p.weight, baseWeight(p.stage));
  evoQueue.push({stage: p.stage, shiny: shinyNow}); anim = {type: 'evolve', t0: now()}; track('evolve', {pet: p.name, stage: p.stage});
  if (typeof lifeSoon === 'function') lifeSoon('level_up', 12000); // v3.159: nach der Entwicklung ein Freudensprung
}
function devolve(p) {
  const m = (p.evoMemo || {})[p.stage]; if (m && m.sh && p.shiny) { p.shiny = false; S.stats.shiny = Math.max(0, S.stats.shiny - 1); }
  p.stage--; if (p.lookStage >= p.stage) p.lookStage = 0; /* v3.257 */ evoQueue = evoQueue.filter(e => e.stage <= p.stage); if (anim && anim.type === 'evolve') anim = null;
  track('devolve', {pet: p.name, stage: p.stage});
  setTimeout(() => toast(`↩ Entwicklung zurückgenommen – ${esc(p.name || 'Dein Pixelmonster')} ist wieder <b>${STAGE_NAMES[p.stage]}</b> (Stufe ${p.stage}).`, 4000), 350);
}

// Gemeinsamer Tages-Topf für Pflege, Training und Minispiele – Quests bleiben die Haupt-XP-Quelle
function playXP(n) { const p = S.pet; if (!p || p.dead || p.stage === 0) return 0; const dk = dkey(); if (p.careXpDay !== dk) { p.careXpDay = dk; p.careXp = 0; } const g = Math.max(0, Math.min(n, PLAY_XP_CAP - p.careXp)); if (!g) return 0; p.careXp += g; return gainXP(g); }
function careXP(n) { const p = S.pet; if (!p) return; addBond(1); playXP(n); }

