/* ================= QUESTS: LOGIK ================= */
const isSched = (h, k = dkey()) => schedRule(h, k); // v3.91: Regeln in 77-repeat-skip.js
function doneOn(h, k) { if (h.type === 'once') return h.doneDate === k; const v = (h.log || {})[k] || 0; return h.type === 'count' ? (h.target ? v >= h.target : v >= 1) : v >= 1; }
const isRest = k => (S.restDays || []).includes(k);
function streakOf(h) {
  if (h.type === 'once') return 0;
  let s = 0, k = dkey(); const created = fmtD(new Date(h.created));
  for (let i = 0; i < 500; i++) { if (k < created) break; if (isSched(h, k)) { if (doneOn(h, k)) s++; else if (i === 0 || S.hard[k] || isRest(k) || (S.shieldDays && S.shieldDays[k])) {} /* v3.252: Serien-Schild */ else break; } k = kAdd(k, -1); }
  return s;
}
// v3.159: Serienbonus (+2 % je Serientag, höchstens +20 % ab 10 Tagen) – eine Stelle für Berechnung, Quest-Karte und Abhak-Hinweis
const STREAK_BONUS_STEP = 2, STREAK_BONUS_DAYS = 10;
function streakBonusPct(st) { return Math.min(Math.max(0, st | 0), STREAK_BONUS_DAYS) * STREAK_BONUS_STEP; }
function streakBonusTxt(st) { return st > 0 ? `🔥 ${st} ${st === 1 ? 'Tag' : 'Tage'} · +${streakBonusPct(st)} % XP` : ''; }
const lowEnergy = () => (S.checkin[dkey()] || {}).energy === 'low';
/* v3.256 Transparenz: Was bringt das Abhaken JETZT? Gleiche Rechnung wie grantHabit (70-…), nur ohne Zufall (Fundstück) und ohne
   Nebenwirkungen (has statt upgUse). Für die Vorschau auf der Quest-Karte und im Vorlese-Text des Abhak-Knopfs. Test: tests/rules.test.js */
function questRewardPreview(h) {
  const r = RANKS[h.rank || 'C'] || RANKS.C, k = dkey(), R = (h.rew || {})[k], p = S.pet;
  const plus = h.type === 'count' && !h.target, n = R ? R.n : 0, pm = plus ? (n === 0 ? 1 : n < 3 ? 0.5 : 0.25) : 1;
  const st = streakOf(h) + (isSched(h, k) && !doneOn(h, k) ? 1 : 0);
  const mult = (1 + streakBonusPct(st) / 100 + (lowEnergy() ? 0.5 : 0)) * pm;
  let coins = Math.round(r.c * mult * (has('klee') ? 1.15 : 1)); if (h.cat === 'money') coins = Math.round(coins * 1.3); if (S.coinBoost > 0) coins *= 2; if (has('muenzmagnet')) coins = Math.round(coins * 1.05);
  const xp = petLive(p) ? Math.round(Math.round(r.xp * mult) * xpMult(p)) : 0;
  return {xp, coins, streak: st, pct: streakBonusPct(st)};
}
// grantHabit / ungrantHabit: die lebende Fassung (Belege, exaktes Rückgängig) steht in 70-patches-v2.60-v2.83.js – Tests: tests/habits.test.js
function toggleHabit(id) { const h = S.habits.find(x => x.id === id); if (!h) return; const k = dkey(); h.log = h.log || {};
  if (h.type === 'once') { if (h.doneDate === k) { h.doneDate = null; ungrantHabit(h); } else if (!h.doneDate) { h.doneDate = k; grantHabit(h); } }
  else if (doneOn(h, k)) { delete h.log[k]; ungrantHabit(h); sfx('sel'); } else { h.log[k] = 1; grantHabit(h); }
  afterChange(); }
function incHabit(id, d) { const h = S.habits.find(x => x.id === id); if (!h) return; const k = dkey(); h.log = h.log || {}; const step = h.step || 1; const was = h.log[k] || 0;
  if (h.target) { const wasDone = was >= h.target; h.log[k] = clamp(was + d * step, 0, h.target * 5); const is = h.log[k] >= h.target; if (!wasDone && is) grantHabit(h); else if (wasDone && !is) ungrantHabit(h); else { sfx('sel'); track('count', {hid: h.id, name: h.name, v: h.log[k]}); } }
  else { if (d > 0) { if (was >= 10) { toast('Für heute reicht es – super!'); return; } h.log[k] = was + 1; grantHabit(h, true); } else if (was > 0) { h.log[k] = was - 1; ungrantHabit(h); if (!h.log[k]) delete h.log[k]; } }
  afterChange(); }
function ckDone(h, i) { if (h.type === 'once') return !!(h.checklist[i] && h.checklist[i].done); const L = h.ckLog && h.ckLog[dkey()]; return !!(L && L.includes(i)); }
function toggleCheckItem(id, i) { const h = S.habits.find(x => x.id === id); if (!h || !h.checklist) return; if (h.type === 'once') h.checklist[i].done = !h.checklist[i].done; else { const k = dkey(); h.ckLog = {[k]: (h.ckLog && h.ckLog[k]) || []}; const L = h.ckLog[k]; const j = L.indexOf(i); if (j >= 0) L.splice(j, 1); else L.push(i); } sfx('sel'); save(); renderView(); }
// afterChange: die lebende Fassung (mit „Perfekter Tag“-Check) steht in 70-patches-v2.60-v2.83.js – Tests: tests/afterchange.test.js
const allMini = () => MINI_QUESTS.filter(m => !(S.miniHidden || []).includes(m.id)).concat(S.customMini || []);
const miniName = id => ((MINI_QUESTS.concat(S.customMini || [])).find(m => m.id === id) || {}).name || id;
// markMini: die lebende Fassung (mit Beleg S.miniRew) steht in 70-patches-v2.60-v2.83.js – Tests: tests/mini.test.js

/* ================= QUEST-KETTEN (v3.314+) =================
 * Quest-Ketten sind mehrstufige Quests: eine Haupt-Quest mit mehreren Teilschritten.
 * Jeder Schritt ist eine eigene Quest (type: 'check' oder 'count'), die nacheinander freigeschaltet wird.
 * Abschluss der Kette gibt Bonus-XP und -Münzen.
 * Datenstruktur: h.chain = {steps: [{name, cat, rank, type, target?, unit?, step?}, ...], current: 0, bonusXP, bonusCoins}
 */
function chainStart(h) {
  if (!h.chain || !h.chain.steps || !h.chain.steps.length) return;
  const step = h.chain.steps[h.chain.current || 0];
  if (!step) return;
  const newHabit = {
    id: uid(), name: step.name, cat: step.cat || h.cat, rank: step.rank || h.rank,
    type: step.type || 'check', target: step.target, unit: step.unit, step: step.step,
    days: step.days, rep: step.rep, mini: step.mini, project: h.project,
    created: dkey(), log: {}, chainParent: h.id, chainIndex: h.chain.current
  };
  S.habits.unshift(newHabit);
  track('chain_start', {parent: h.id, step: h.chain.current, name: step.name});
  sfx('ok');
  toast(`🔗 Quest-Kette: <b>${esc(step.name)}</b> freigeschaltet!`);
  afterChange();
}
function chainAdvance(parentId) {
  const parent = S.habits.find(x => x.id === parentId);
  if (!parent || !parent.chain) return;
  const next = (parent.chain.current || 0) + 1;
  if (next >= parent.chain.steps.length) {
    // Kette abgeschlossen
    const bxp = parent.chain.bonusXP || 50, bcoins = parent.chain.bonusCoins || 100;
    gainXP(bxp); addCoins(bcoins);
    track('chain_complete', {parent: parentId, xp: bxp, coins: bcoins});
    sfx('chest');
    toast(`🏁 Quest-Kette <b>${esc(parent.name)}</b> abgeschlossen! +${bxp} XP · +${bcoins} Münzen`);
    parent.chainDone = dkey();
    parent.chain = null; // Kette verbraucht
  } else {
    parent.chain.current = next;
    chainStart(parent);
  }
  afterChange();
}
function chainCheckOnComplete(h) {
  if (h.chainParent) {
    const parent = S.habits.find(x => x.id === h.chainParent);
    if (parent && parent.chain && parent.chain.current === h.chainIndex) {
      chainAdvance(h.chainParent);
    }
  }
}

/* ================= MINIGAME MASTERY (v3.314+) =================
 * Mastery levels per minigame: Bronze (100), Silver (500), Gold (2000), Platinum (5000)
 * Each level unlocks cosmetic rewards: trails, particle effects, LCD borders
 * Based on high scores tracked in S.stats
 */
const MG_MASTERY = {
  catch:   {name: 'Pixel-Regen',   stat: 'bestCatch',   thresholds: [100, 500, 2000, 5000]},
  bridge:  {name: 'Stick Bridge',  stat: 'bestBridge',  thresholds: [50,  200,  800,  2000]},
  snake:   {name: 'Pixel-Snake',   stat: 'bestSnake',   thresholds: [20,  80,   300,  800]},
  slice:   {name: 'Pixel-Schnitt', stat: 'bestSlice',   thresholds: [150, 600,  2000, 5000]},
  doodle:  {name: 'Pixel-Hopser',  stat: 'bestDoodle',  thresholds: [500, 2000, 5000, 10000]},
};
const MG_MASTERY_NAMES = ['Bronze', 'Silber', 'Gold', 'Platin'];
const MG_MASTERY_ICONS = ['🥉', '🥈', '🥇', '💎'];
const MG_MASTERY_COLORS = ['#cd7f32', '#c0c0c0', '#ffd700', '#e5e4e2'];
const MG_REWARDS = {
  catch:   {0: 'trail:drop', 1: 'trail:bubble', 2: 'effect:splash', 3: 'border:water'},
  bridge:  {0: 'trail:wood', 1: 'trail:leaf', 2: 'effect:bridge', 3: 'border:wood'},
  snake:   {0: 'trail:scale', 1: 'trail:apple', 2: 'effect:venom', 3: 'border:jungle'},
  slice:   {0: 'trail:slice', 1: 'trail:juice', 2: 'effect:combo', 3: 'border:kitchen'},
  doodle:  {0: 'trail:cloud', 1: 'trail:star', 2: 'effect:orbit', 3: 'border:space'},
};

function mgMasteryLevel(gameId) {
  const mg = MG_MASTERY[gameId]; if (!mg) return -1;
  const score = S.stats[mg.stat] || 0;
  for (let i = mg.thresholds.length - 1; i >= 0; i--) if (score >= mg.thresholds[i]) return i;
  return -1;
}
function mgMasteryProgress(gameId) {
  const mg = MG_MASTERY[gameId]; if (!mg) return {level: -1, next: 0, pct: 0};
  const score = S.stats[mg.stat] || 0;
  const level = mgMasteryLevel(gameId);
  if (level >= 3) return {level: 3, next: mg.thresholds[3], pct: 100};
  const next = mg.thresholds[level + 1];
  const prev = level >= 0 ? mg.thresholds[level] : 0;
  const pct = next > prev ? Math.round((score - prev) / (next - prev) * 100) : 100;
  return {level, next, pct: clamp(pct, 0, 100)};
}
function mgCheckMastery(gameId, newScore) {
  const mg = MG_MASTERY[gameId]; if (!mg) return;
  const oldLevel = mgMasteryLevel(gameId);
  S.stats[mg.stat] = Math.max(S.stats[mg.stat] || 0, newScore);
  const newLevel = mgMasteryLevel(gameId);
  if (newLevel > oldLevel) {
    // Meisteraufstieg!
    for (let l = oldLevel + 1; l <= newLevel; l++) {
      const reward = MG_REWARDS[gameId]?.[l];
      if (reward) {
        S.owned['mg_' + gameId + '_' + reward.split(':')[1]] = true;
        S.seen['mg_' + gameId + '_' + reward.split(':')[1]] = false;
      }
      track('mg_mastery', {game: gameId, level: l, name: MG_MASTERY_NAMES[l]});
    }
    sfx('fanfare');
    const name = MG_MASTERY[gameId].name;
    const lvlName = MG_MASTERY_NAMES[newLevel];
    const icon = MG_MASTERY_ICONS[newLevel];
    toast(`${icon} <b>${name}</b>: ${lvlName} erreicht!`, 4000);
    if (typeof lifeSoon === 'function') lifeSoon('mastery', 800);
  }
}
function mgMasteryHtml(gameId) {
  const mg = MG_MASTERY[gameId]; if (!mg) return '';
  const prog = mgMasteryProgress(gameId);
  if (prog.level < 0) return `<div class="mgm"><span class="muted">Noch nicht gespielt</span></div>`;
  const lvl = prog.level; const name = MG_MASTERY_NAMES[lvl]; const icon = MG_MASTERY_ICONS[lvl];
  const color = MG_MASTERY_COLORS[lvl];
  const nextTxt = lvl >= 3 ? 'MAXIMAL' : `Nächste: ${MG_MASTERY_NAMES[lvl + 1]} (${prog.next} ${mg.stat === 'bestDoodle' ? 'm' : 'Punkte'})`;
  return `<div class="mgm" style="--mgc:${color}"><div class="mgmhead"><span class="mgmic">${icon}</span><span class="mgmname">${name}</span></div>
    <div class="mgmbar"><i style="width:${prog.pct}%"></i></div>
    <div class="mgmtxt"><small>${prog.pct}% · ${nextTxt}</small></div></div>`;
}

/* ================= SMART QUEST SUGGESTIONS (v3.314+) =================
 * Analysiert erledigte Quests, Tageszeit, Pixelmon-Bedürfnisse → schlägt 3 kontextuelle Quests vor
 * Wird angezeigt wenn Quest-Brett leer ist oder über "Vorschläge"-Button
 */
const SQ_TEMPLATES = {
  morning: [
    {cat: 'health', name: 'Ein Glas Wasser trinken', type: 'check', rank: 'E'},
    {cat: 'health', name: 'Kurzes Dehnen', type: 'check', rank: 'E'},
    {cat: 'mind', name: '3 tiefe Atemzüge', type: 'check', rank: 'E'},
    {cat: 'fit', name: '5 Minuten spazieren', type: 'check', rank: 'D'},
    {cat: 'food', name: 'Gesundes Frühstück', type: 'check', rank: 'D'},
  ],
  day: [
    {cat: 'learn', name: '15 Minuten lernen/lesen', type: 'check', rank: 'C'},
    {cat: 'crea', name: 'Etwas Kreatives machen', type: 'check', rank: 'C'},
    {cat: 'social', name: 'Jemandem schreiben', type: 'check', rank: 'D'},
    {cat: 'home', name: 'Eine Sache wegräumen', type: 'check', rank: 'D'},
    {cat: 'fit', name: 'Kurzes Workout', type: 'count', target: 10, unit: 'Min', rank: 'C'},
  ],
  evening: [
    {cat: 'mind', name: 'Tagebuch schreiben', type: 'check', rank: 'D'},
    {cat: 'health', name: 'Zähne putzen & Pflege', type: 'check', rank: 'E'},
    {cat: 'social', name: 'Danke sagen / Kontakt pflegen', type: 'check', rank: 'D'},
    {cat: 'crea', name: 'Entspannung: Musik/Zeichnen', type: 'check', rank: 'D'},
    {cat: 'home', name: 'Morgen vorbereiten', type: 'check', rank: 'D'},
  ],
  lowEnergy: [
    {cat: 'health', name: 'Ein Glas Wasser', type: 'check', rank: 'E'},
    {cat: 'mind', name: '3 Atemzüge', type: 'check', rank: 'E'},
    {cat: 'crea', name: 'Ein Lied hören', type: 'check', rank: 'E'},
  ],
  petHungry: [
    {cat: 'food', name: 'Pixelmonster füttern', type: 'check', rank: 'D'},
    {cat: 'food', name: 'Kochen für das Pixelmonster', type: 'check', rank: 'C'},
  ],
  petTired: [
    {cat: 'health', name: 'Pixelmonster schlafen legen', type: 'check', rank: 'D'},
    {cat: 'mind', name: 'Gute-Nacht-Geschichte', type: 'check', rank: 'E'},
  ],
  petDirty: [
    {cat: 'home', name: 'Pixelmonster baden', type: 'check', rank: 'D'},
    {cat: 'home', name: 'Häufchen wegmachen', type: 'check', rank: 'E'},
  ],
  petBored: [
    {cat: 'crea', name: 'Mit Pixelmonster spielen', type: 'check', rank: 'D'},
    {cat: 'fit', name: 'Spaziergang mit Pixelmonster', type: 'check', rank: 'C'},
  ],
  streak: [
    {cat: 'fit', name: 'Serie fortsetzen: Bewegung', type: 'check', rank: 'C'},
    {cat: 'learn', name: 'Serie fortsetzen: Lernen', type: 'check', rank: 'C'},
  ],
};

function sqGetTimeBucket() {
  const h = new Date().getHours();
  if (h < 11) return 'morning';
  if (h < 17) return 'day';
  return 'evening';
}
function sqAnalyze() {
  const p = S.pet;
  const k = dkey();
  const doneToday = S.habits.filter(h => doneOn(h, k)).map(h => h.cat);
  const doneCats = new Set(doneToday);
  const petNeeds = [];
  if (p && p.stage > 0 && !p.dead) {
    if ((p.st?.hunger || 100) < 40) petNeeds.push('petHungry');
    if ((p.st?.energy || 100) < 30) petNeeds.push('petTired');
    if ((p.st?.hygiene || 100) < 40) petNeeds.push('petDirty');
    if ((p.st?.fun || 100) < 40) petNeeds.push('petBored');
  }
  const lowEn = lowEnergy();
  const timeBucket = sqGetTimeBucket();
  const recentCats = {};
  const weekAgo = kAdd(k, -7);
  S.habits.forEach(h => {
    Object.keys(h.log || {}).forEach(d => {
      if (d >= weekAgo && d <= k && h.log[d]) recentCats[h.cat] = (recentCats[h.cat] || 0) + 1;
    });
  });
  const topCat = Object.entries(recentCats).sort((a, b) => b[1] - a[1])[0]?.[0];
  const hasStreak = S.habits.some(h => streakOf(h) >= 3);
  return {doneCats, petNeeds, lowEn, timeBucket, topCat, hasStreak};
}
function sqScoreTemplate(tpl, ctx) {
  let score = 0;
  if (ctx.doneCats.has(tpl.cat)) score -= 50; // schon gemacht
  if (tpl.cat === ctx.topCat) score += 20; // Lieblingskategorie
  if (ctx.lowEn && tpl.rank === 'E') score += 30; // einfache Quests bei wenig Energie
  if (ctx.petNeeds.includes('petHungry') && tpl.cat === 'food') score += 40;
  if (ctx.petNeeds.includes('petTired') && tpl.cat === 'health') score += 30;
  if (ctx.petNeeds.includes('petDirty') && tpl.cat === 'home') score += 30;
  if (ctx.petNeeds.includes('petBored') && (tpl.cat === 'crea' || tpl.cat === 'fit')) score += 35;
  if (ctx.hasStreak && (tpl.cat === 'fit' || tpl.cat === 'learn')) score += 15;
  // Zeit-Bonus
  const timeTemplates = SQ_TEMPLATES[ctx.timeBucket] || [];
  if (timeTemplates.some(t => t.cat === tpl.cat && t.name === tpl.name)) score += 25;
  // Anti-Duplikat zu heutigen Quests
  const todayNames = S.habits.filter(h => isSched(h, k)).map(h => h.name.toLowerCase());
  if (todayNames.includes(tpl.name.toLowerCase())) score -= 100;
  return score;
}
function sqGetSuggestions(count = 3) {
  const ctx = sqAnalyze();
  const pool = [
    ...SQ_TEMPLATES[ctx.timeBucket],
    ...(ctx.lowEn ? SQ_TEMPLATES.lowEnergy : []),
    ...ctx.petNeeds.flatMap(n => SQ_TEMPLATES[n] || []),
  ].filter((tpl, i, arr) => arr.findIndex(t => t.name === tpl.name && t.cat === tpl.cat) === i); // deduplicate
  return pool.map(tpl => ({...tpl, score: sqScoreTemplate(tpl, ctx)}))
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}
function sqCreateFromTemplate(tpl) {
  const h = {
    id: uid(), name: tpl.name, cat: tpl.cat, rank: tpl.rank,
    type: tpl.type || 'check', target: tpl.target, unit: tpl.unit, step: tpl.step,
    days: tpl.days, rep: tpl.rep, mini: tpl.mini, project: '',
    created: dkey(), log: {}, smartSuggested: true,
  };
  S.habits.unshift(h);
  track('smart_quest_add', {name: tpl.name, cat: tpl.cat, rank: tpl.rank});
  sfx('ok');
  toast(`💡 Vorschlag: <b>${esc(tpl.name)}</b> hinzugefügt!`);
  afterChange();
}
function sqShowModal() {
  const sug = sqGetSuggestions(3);
  if (!sug.length) return toast('Keine passenden Vorschläge gefunden.');
  const body = openModal('💡 Quest-Vorschläge', `<p class="muted">Basierend auf Tageszeit, deinem Pixelmonster & deinen Gewohnheiten:</p>
    <div class="grid2">${sug.map((s, i) => `<button class="shopit" data-sq="${i}">${catIc(CAT[s.cat], 28)}<div class="grow"><b class="px">${esc(s.name)}</b><br><small>${CAT[s.cat]?.short || s.cat} · ${RANKS[s.rank]?.name || s.rank}</small></div></button>`).join('')}</div>
    <p class="hint center mt">Tippe eine Karte, um sie als Quest anzulegen.</p>`);
  body.querySelectorAll('[data-sq]').forEach((b, i) => { b.onclick = () => { closeModal(); sqCreateFromTemplate(sug[i]); }; });
}

/* ================= GEGNER: LOGIK ================= */
const addictTotal = f => (f.cleanPast || 0) + Math.max(0, kDays(f.runStart, dkey()));
const addictTarget = f => ADDICT_TIERS[Math.min(f.tier || 0, ADDICT_TIERS.length - 1)] * ((f.tier || 0) >= ADDICT_TIERS.length ? Math.pow(2, f.tier - ADDICT_TIERS.length + 1) : 1);
function creditAddicts() {
  const t = dkey();
  S.foes.filter(f => f.addict).forEach(f => {
    if (f.credited !== t) { const n = Math.min(7, Math.max(0, kDays(f.credited || f.runStart, t))); if (n > 0) { gainXP(n * 8); if (S.pet && S.pet.traits) S.pet.traits.health += n * 4; track('foe_hit', {foe: f.name, clean: n}); setTimeout(() => toast(`+${n} Clean-Tag${n > 1 ? 'e' : ''} gegen ${esc(f.name)} · +${n * 8} XP`), 1500); } f.credited = t; }
    f.bestRun = Math.max(f.bestRun || 0, kDays(f.runStart, t));
    while (addictTotal(f) >= addictTarget(f)) { const tg = addictTarget(f); f.tier = (f.tier || 0) + 1; bossBookAdd(f, tg); const loot = randomLoot('legend'); S.trophies.push({name: `${f.name} (${tg} Tage)`, d: t}); S.stats.bosses++; gainXP(tg * 3); track('foe_win', {foe: f.name, days: tg}); setTimeout(() => { sfx('chest'); openModal('Stufe besiegt!', `<div class="center">${icFoe(f.look, 96, true)}<p class="bigtxt">${tg} Tage ohne ${esc(f.unit)}!</p><p>${esc(f.name)} weicht zurück. +${tg * 3} XP<br>Beute: <b>${esc(loot)}</b></p></div>`); }, 800); }
  });
}
function damageFoe(f, d, src) {
  if (f.addict || f.defeated) return 0; const real = Math.min(f.hp, d); f.hp -= real; track('foe_hit', {foe: f.name, dmg: real, src});
  if (f.hp <= 0) { f.defeated = true; if (typeof lifeSoon === 'function') lifeSoon('big_win', 800); /* v3.191: Pixelmon feiert den Sieg */ setTimeout(() => sfx('fanfare'), 300); f.wonAt = dkey(); bossBookAdd(f); const xp = Math.round(f.maxHp / 2), g = Math.round(f.maxHp / 3); addCoins(g); gainXP(xp); const loot = randomLoot(Math.random() < 0.3 ? 'legend' : 'rare'); S.trophies.push({name: f.name + (f.lvl > 1 ? ' Lv.' + f.lvl : ''), d: dkey()}); S.stats.bosses++; track('foe_win', {foe: f.name}); const win = () => { sfx('chest'); stopMusic(); openModal('Boss besiegt!', `<div class="center">${icFoe(f.look, 96, true)}<p class="bigtxt">${esc(f.name)} ist gefallen!</p><p>+${xp} XP · +${g} Münzen<br>Beute: <b>${esc(loot)}</b></p></div>`, bgMusic); }; if (src === 'quest') questFollow('modal', win, `<b>BOSS BESIEGT!</b> ${esc(f.name)} · +${xp} XP · +${g} Münzen · Beute: <b>${esc(loot)}</b>`); else setTimeout(win, 600); }
  return real;
}
// resistFoe: die lebende Fassung (Combo & Finisher) steht in 70-patches-v2.60-v2.83.js – Tests: tests/foe.test.js
function relapseFoe(id) {
  const f = S.foes.find(x => x.id === id); if (!f) return;
  if (f.addict) return slipModal(f);
  f.hp = Math.min(f.maxHp, f.hp + 10); S.stats.relapses++; track('relapse', {foe: f.name}); foeHealUntil = now() + 900; sfx('heal'); toast('Passiert. Morgen geht es weiter!'); afterChange();
}
let foeHitUntil = 0, foeHealUntil = 0;

/* ================= LOOT / TRUHE ================= */
function randomLoot(kind) {
  if (kind === 'legend' && Math.random() < 0.45) { const pool = ITEMS.filter(i => i.loot && !S.owned[i.id]); if (pool.length) { const it = pick(pool); S.owned[it.id] = true; S.seen[it.id] = false; return it.name + ' (legendär!)'; } }
  const rare = kind === 'rare' || kind === 'legend';
  const pool = ITEMS.filter(i => !i.ev && !i.loot && i.price > 0 && (rare ? (ACC_SLOTS.includes(i.type) || ['bg', 'toy'].includes(i.type)) && !S.owned[i.id] && i.price <= 300 : ['food', 'special'].includes(i.type) && i.price <= 60));
  if (!pool.length) { addCoins(60); return '60 Münzen'; }
  const it = pick(pool); if (['food', 'special'].includes(it.type)) { S.inv[it.id] = (S.inv[it.id] || 0) + (it.type === 'food' ? 2 : 1); return it.name + (it.type === 'food' ? ' ×2' : ''); }
  S.owned[it.id] = true; S.seen[it.id] = false; return it.name;
}
/* v3.215 Glückstruhe: Schatzkammer mit Strahlen und Münzregen, Karten für Münzen und Beute, nächste Truhe */
function chestHtml(coins, loot) {
  const it = loot ? ITEMS.find(i => String(loot).startsWith(i.name)) : null, d = new Date(), mid = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), ms = mid - d, hh = Math.floor(ms / 36e5), mm = Math.floor(ms / 6e4) % 60;
  const rain = Array.from({ length: 9 }, (_, i) => `<i class="chcoin" style="--x:${8 + i * 10.5}%;--d:${(i * 0.17) % 1.1}s"></i>`).join('');
  return `<div class="chestwin" style="cursor:pointer"><div class="chstage"><i class="chrays"></i>${rain}<span class="chbox">${icItem('wuerfel', 96)}</span></div>
    <div class="chcards"><div class="chcard chgold"><b>+${coins}</b><small>Münzen${has('gluecksmuenze') ? ' · Glücksmünze ×1,5' : ''}</small></div>
    <div class="chcard ${loot ? 'chloot' : 'chnone'}">${it ? `<span class="chic">${icItem(it.id, 44)}</span>` : ''}<span><small>${loot ? 'Beute' : 'Beute'}</small><b>${loot ? esc(loot) : 'Diesmal nur Münzen'}</b></span></div></div>
    <p class="chnext">Nächste Truhe in <b>${hh} Std. ${mm} Min.</b></p><p class="hint center">Kein Echtgeld – nur Spaß. · Tippen zum Schließen</p></div>`;
}
function openChest(paid) {
  if (!paid) { if (S.chestDay === dkey()) return toast('Die Truhe ist heute schon offen. Morgen wieder!'); S.chestDay = dkey(); }
  const coins = Math.round(rint(15, 55) * (has('gluecksmuenze') ? 1.5 : 1)); addCoins(coins); const loot = Math.random() < 0.4 ? randomLoot(Math.random() < 0.25 ? 'rare' : 'common') : null;
  track('chest', {coins, loot: loot || ''}); sfx('chest'); if (typeof lifeSoon === 'function' && Math.random() < .5) lifeSoon('surprise', 900); /* v3.205 */ saveNow(); renderTop();
  const cb = openModal('Glückstruhe', chestHtml(coins, loot)); // v3.215: Schatzkammer statt leerer Fläche
  if (cb) cb.addEventListener('click', () => closeModal()); // v3.69: Tippen irgendwo im Truhen-Fenster schließt es
  checkAch(); renderView();
}


/* ================= MICRO-ANIMATIONS (v3.314+) ================= */
/* Button press scale animation */
function microBtnPress(el) {
  if (!el || (typeof pfxReduced === 'function' && pfxReduced().uiTrans)) return;
  el.classList.add('btn-press');
  el.addEventListener('animationend', () => el.classList.remove('btn-press'), { once: true });
}

/* Quest check bounce animation */
function microQuestBounce(el) {
  if (!el || (typeof pfxReduced === 'function' && pfxReduced().particles)) return;
  el.classList.add('quest-bounce');
  el.addEventListener('animationend', () => el.classList.remove('quest-bounce'), { once: true });
}

/* Coin burst particle effect */
function microCoinBurst(x, y, count = 5) {
  if (typeof pfxReduced === 'function' && pfxReduced().particles) return;
  const container = document.getElementById('view') || document.body;
  for (let i = 0; i < count; i++) {
    const coin = document.createElement('i');
    coin.className = 'coin-burst';
    coin.textContent = '💰';
    coin.style.cssText = `position:fixed;left:${x}px;top:${y}px;font-size:18px;pointer-events:none;z-index:100;--tx:${(Math.random()-0.5)*120}px;--ty:${-30-Math.random()*40}px;`;
    container.appendChild(coin);
    coin.addEventListener('animationend', () => coin.remove(), { once: true });
  }
}

/* XP number float animation */
function microXpFloat(x, y, amount) {
  if (typeof pfxReduced === 'function' && pfxReduced().particles) return;
  const container = document.getElementById('view') || document.body;
  const el = document.createElement('span');
  el.className = 'xp-float';
  el.textContent = `+${amount} XP`;
  el.style.cssText = `position:fixed;left:${x}px;top:${y}px;font-family:var(--pf);font-size:16px;color:#5ce1e6;pointer-events:none;z-index:100;text-shadow:1px 1px 0 #000,-1px 0 0 #000;`;
  container.appendChild(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });
}

/* Attach micro-animations to common buttons */
function microAttachAll() {
  document.querySelectorAll('button:not(.no-micro), .opt, .chip, .qhbtn, .favrow .tgl, .ngbtn, .qmorebtn').forEach(btn => {
    btn.addEventListener('mousedown', () => microBtnPress(btn), { passive: true });
    btn.addEventListener('touchstart', () => microBtnPress(btn), { passive: true });
  });
  document.querySelectorAll('.habit .chk, .mini .chk').forEach(chk => {
    chk.addEventListener('change', () => microQuestBounce(chk.closest('.habit, .mini')), { passive: true });
  });
}

/* ================= ONBOARDING TUTORIAL (v3.314+) ================= */
const ONBOARDING_STEPS = [
  { id: 'pet', selector: '#nav [data-tab=pet]', title: 'Dein Pixelmonster', text: 'Hier siehst du dein Pixelmonster. Tippe es an, füttere es und spiele mit ihm!', position: 'top' },
  { id: 'quests', selector: '#nav [data-tab=quests]', title: 'Quests', text: 'Erledige tägliche Quests für XP und Münzen. Streaks geben Bonus!', position: 'top' },
  { id: 'draussen', selector: '#nav [data-tab=draussen]', title: 'Draußen', text: 'Schicke dein Monster auf Ausflüge. Es bringt Fotos und Fundstücke mit!', position: 'top' },
  { id: 'arena', selector: '#nav [data-tab=arena]', title: 'Arena', text: 'Kämpfe gegen Bosse. Nutze Elementar-Schwächen für mehr Schaden!', position: 'top' },
  { id: 'shop', selector: '#nav [data-tab=shop]', title: 'Shop', text: 'Kaufe Futter, Spielzeug und Upgrades. Sammle alle Items!', position: 'top' },
  { id: 'settings', selector: '#nav [data-tab=settings]', title: 'Einstellungen', text: 'Passe Animationen, Benachrichtigungen und mehr an.', position: 'top' },
];

function onboardingInit() {
  if (S.onboardingDone) return;
  /* Das ursprüngliche Willkommen (welcome → eggModal) hat Vorrang: Das Tutorial legt ein Vollbild-Overlay über ALLES und
     würde dessen Knöpfe sonst blockieren (v3.314-Fehler: „App startet nicht, Popups nicht drückbar“). */
  if (!S.onboard || !S.pet) { if (S.onboardingDone === undefined) S.onboardingDone = false; return; } // Neuer Spieler: Tutorial erst beim nächsten Start nach dem Ei
  if (S.onboardingDone === undefined) { S.onboardingDone = true; return; }                           // Bestandsspieler kennt die App schon – kein Zwangs-Tutorial
  if ($('#mod') || $('#newegg') || (typeof inDevProfile === 'function' && inDevProfile())) return;   // offener Dialog oder Testprofil: nicht dazwischenfunken
  if (!S.onboardingStep) S.onboardingStep = 0;
  onboardingShowStep();
}

function onboardingShowStep() {
  const step = ONBOARDING_STEPS[S.onboardingStep];
  if (!step) return onboardingComplete();

  const target = document.querySelector(step.selector);
  if (!target) return onboardingNext();

  // Remove existing
  document.querySelectorAll('.onboarding-overlay, .onboarding-spotlight').forEach(el => el.remove());

  // Create overlay
  const overlay = document.createElement('div');
  overlay.className = 'onboarding-overlay active';

  // Create spotlight
  const spotlight = document.createElement('div');
  spotlight.className = 'onboarding-spotlight';
  const rect = target.getBoundingClientRect();
  spotlight.style.cssText = `left:${rect.left-4}px;top:${rect.top-4}px;width:${rect.width+8}px;height:${rect.height+8}px;`;
  document.body.appendChild(spotlight);

  // Create step tooltip
  const tooltip = document.createElement('div');
  tooltip.className = `onboarding-step ${step.position}`;
  tooltip.innerHTML = `
    <h3>${step.title}</h3>
    <p>${step.text}</p>
    <button data-onb-next>Weiter ${S.onboardingStep === ONBOARDING_STEPS.length - 1 ? '✓' : '→'}</button>
    <button data-onb-skip style="background:transparent;border-color:transparent;text-decoration:underline;margin-left:6px">Überspringen</button>
  `;
  overlay.appendChild(tooltip);
  document.body.appendChild(overlay);

  // Position tooltip – immer vollständig im sichtbaren Bereich (sonst ist „Weiter“ nicht erreichbar und die App wirkt eingefroren)
  const tipRect = tooltip.getBoundingClientRect();
  const vw = window.innerWidth, vh = window.innerHeight;
  let left = rect.left + rect.width / 2 - tipRect.width / 2;
  let top = step.position === 'top' ? rect.top - tipRect.height - 14 : rect.bottom + 14;
  left = Math.max(8, Math.min(left, vw - tipRect.width - 8));
  top = Math.max(8, Math.min(top, vh - tipRect.height - 8));
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;

  tooltip.querySelector('[data-onb-next]').addEventListener('click', () => {
    onboardingNext();
  });
  tooltip.querySelector('[data-onb-skip]').addEventListener('click', () => {
    onboardingComplete();
  });
}

function onboardingNext() {
  S.onboardingStep++;
  if (S.onboardingStep >= ONBOARDING_STEPS.length) {
    onboardingComplete();
  } else {
    onboardingShowStep();
  }
}

function onboardingComplete() {
  document.querySelectorAll('.onboarding-overlay, .onboarding-spotlight').forEach(el => el.remove());
  S.onboardingDone = true;
  S.onboardingStep = 0;
  save();
  toast('Willkommen bei Pixel You! 🎮');
}

/* ================= ACCESSIBILITY HELPERS (v3.314+) ================= */
/* High contrast mode toggle */
function a11yHighContrast(enabled) {
  document.body.classList.toggle('high-contrast', enabled);
  S.settings.highContrast = enabled;
  save();
}

/* Text size scaling */
function a11yTextSize(size) {
  document.documentElement.classList.remove('text-sm', 'text-lg', 'text-xl');
  if (size !== 'normal') document.documentElement.classList.add(`text-${size}`);
  S.settings.textSize = size;
  save();
}

/* Reduced data mode */
function a11yReducedData(enabled) {
  S.settings.reducedData = enabled;
  const indicator = document.getElementById('reduced-data-indicator') || (() => {
    const el = document.createElement('div');
    el.id = 'reduced-data-indicator';
    el.className = 'reduced-data-indicator';
    el.textContent = '📶 Datensparmodus aktiv';
    document.body.appendChild(el);
    return el;
  })();
  indicator.classList.toggle('visible', enabled);
  save();
}

/* Screen reader announcements */
function a11yAnnounce(message, polite = true) {
  let region = document.getElementById('a11y-live');
  if (!region) {
    region = document.createElement('div');
    region.id = 'a11y-live';
    region.setAttribute('role', polite ? 'status' : 'alert');
    region.setAttribute('aria-live', polite ? 'polite' : 'assertive');
    region.setAttribute('aria-atomic', 'true');
    region.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;';
    document.body.appendChild(region);
  }
  region.textContent = '';
  setTimeout(() => { region.textContent = message; }, 50);
}

/* Initialize accessibility settings on boot */
function a11yInit() {
  if (S.settings.highContrast) a11yHighContrast(true);
  if (S.settings.textSize && S.settings.textSize !== 'normal') a11yTextSize(S.settings.textSize);
  if (S.settings.reducedData) a11yReducedData(true);
}

