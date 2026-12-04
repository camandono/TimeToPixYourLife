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

