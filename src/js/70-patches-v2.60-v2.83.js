// ===== v2.60: Rettung, Comeback, Tageszeiten, Wochenrückblick =====
EV_NAMES.rescue = 'Pixelmonster gerettet'; EV_NAMES.joker = 'Serien-Joker'; EV_NAMES.week = 'Wochenrückblick';

// --- Rettung bei Schwäche ---
function rescuePet() {
  const p = S.pet; if (!needAlive() || !p.weak) return;
  const st = p.st; st.hunger = Math.max(st.hunger, 60); st.health = Math.max(st.health, 40); st.fun = Math.max(st.fun, 40); st.hygiene = Math.max(st.hygiene, 50); st.energy = Math.max(st.energy, 50);
  p.sick = false; p.medDose = 0; p.weak = false; p.lastTick = now();
  careXP(1); track('rescue', {pet: p.name}); anim = {type: 'sparkle', t0: now()};
  try { psnd('eat'); } catch (e) { logErr('70:10', e); } sfx('ok'); save(); renderView();
  toast(`❤ <b>${esc(p.name)}</b> ist gerettet! Satt, sauber und wieder bei Kräften.`, 4000);
}
function weakBanner(p) {
  if (!p || !p.weak || p.dead || p.stage === 0) return '';
  return `<div class="banner weakban"><span class="wbic">🥺</span><div class="grow"><b class="px">SCHWACH!</b><br>${esc(p.name || 'Dein Pixelmonster')} braucht dich jetzt. Ein Tipp – und es ist satt, sauber und gesund.</div><button class="btn sm pri" id="rescue">❤ RETTEN</button></div>`;
}

// --- Tageszeiten ---
const TOD = [['m', '☀️', 'Morgens'], ['d', '🌤', 'Tagsüber'], ['e', '🌙', 'Abends']];
function todOf(h) { if (h.tod) return h.tod; if (h.remind) { const hr = +h.remind.split(':')[0]; return hr < 11 ? 'm' : hr < 17 ? 'd' : 'e'; } return ''; }
function todNow() { const hr = new Date().getHours(); return hr < 11 ? 'm' : hr < 17 ? 'd' : 'e'; }
const todRank = h => ({m: 0, d: 1, e: 2})[todOf(h)] ?? 3;
function todTag(h) { const t = TOD.find(x => x[0] === todOf(h)); return t ? `<span class="tag tod" title="${t[2]}">${t[1]}</span>` : ''; }
function todField(h) { return `<div class="field"><label>Tageszeit (optional)</label><div class="seg">${[['', 'Egal']].concat(TOD.map(t => [t[0], t[1] + ' ' + t[2]])).map(([v, n]) => `<button data-tod="${v}" class="${(h.tod || '') === v ? 'on' : ''}" type="button">${n}</button>`).join('')}</div><div class="hint" style="margin:3px 0 0">Sortiert die Quest in deinen Tag ein. Filter „JETZT“ zeigt nur, was gerade dran ist.</div></div>`; }

// --- Serien zu einem Stichtag ---
function streakAt(h, k0) {
  if (h.type === 'once') return 0; let s = 0, k = k0; const created = fmtD(new Date(h.created));
  for (let i = 0; i < 500; i++) { if (k < created) break; if (isSched(h, k)) { if (doneOn(h, k)) s++; else if (i === 0 || S.hard[k] || isRest(k)) {} else break; } k = kAdd(k, -1); }
  return s;
}

// --- Comeback nach Pause ---
function comebackInfo(last, k) {
  const away = kDays(last, k); const missed = []; for (let d = kAdd(last, 1); d < k; d = kAdd(d, 1)) missed.push(d);
  const broken = S.habits.filter(h => !h.archived && h.type !== 'once').map(h => [h, streakAt(h, last)]).filter(([h, b]) => b >= 2 && streakOf(h) < b);
  return {away, missed, broken};
}
function jokerReady() { return now() - (S.jokerAt || 0) >= 7 * 864e5; }
function comebackModal(last, k, coins) {
  const I = comebackInfo(last, k); const p = S.pet; const pn = p && p.name ? esc(p.name) : 'Dein Pixelmonster';
  const petLine = !p ? '' : p.dead ? `<p>😢 ${pn} hat die Pause leider nicht überstanden. Du kannst ein neues Ei holen – oder es im Friedhof wiederbeleben.</p>` : p.weak ? `<p>🥺 ${pn} ist sehr schwach. Auf dem Pixel-Reiter kannst du es mit einem Tipp <b>retten</b>.</p>` : p.stage > 0 ? `<p>${pn} hat dich vermisst und freut sich riesig.</p>` : '';
  const canJoker = I.broken.length && I.missed.length && I.missed.length <= 2 && jokerReady();
  const html = `<div class="center">${p && p.stage > 0 && !p.dead ? icPet(p, 80) : ''}<p class="bigtxt">Schön, dass du da bist!</p><p class="muted">${I.away} Tage seit deinem letzten Besuch${I.missed.length ? ` · ${I.missed.length} Tag${I.missed.length > 1 ? 'e' : ''} verpasst` : ''}</p></div>
    ${petLine}${coins ? `<p>🪙 Als Willkommensgruß gibt es <b>${coins} Münzen</b>. Kein Druck – wir machen einfach weiter.</p>` : ''}
    ${I.broken.length ? `<details class="cbdet"><summary>🔥 <b>${I.broken.length} ${I.broken.length === 1 ? 'Serie' : 'Serien'} gerissen</b> <span class="muted">– antippen für Details</span></summary>${I.broken.map(([h, b]) => `<div class="item">${esc(h.name)} <span class="muted">· war ${b} Tage</span></div>`).join('')}</details>` : '<p>🔥 Alle deine Serien sind noch intakt.</p>'}
    ${canJoker ? `<div class="tipbox">🃏 <b>Serien-Joker</b> (1× pro Woche): Markiere ${I.missed.length === 1 ? 'den verpassten Tag' : 'die verpassten Tage'} nachträglich als „Schweren Tag“ – dann bleiben deine Serien erhalten.<button class="btn pri mt" id="cbjoker" style="width:100%">🃏 Joker einsetzen</button></div>` : I.broken.length && I.missed.length > 2 ? '<p class="hint">Der Serien-Joker gilt nur für bis zu 2 verpasste Tage. Neue Serien sind schnell aufgebaut!</p>' : I.broken.length && !jokerReady() ? '<p class="hint">Dein Serien-Joker ist diese Woche schon verbraucht.</p>' : ''}
    <button class="btn ${canJoker ? '' : 'pri'} mt" id="cbok" style="width:100%">Los geht's</button>`;
  const body = openModal('Willkommen zurück!', html); readable(body);
  const ok = $('#cbok', body); if (ok) ok.onclick = () => closeModal();
  const j = $('#cbjoker', body); if (j) j.onclick = () => { I.missed.forEach(d => S.hard[d] = true); S.jokerAt = now(); track('joker', {days: I.missed.length}); sfx('ok'); save(); closeModal(); renderView(); toast(`🃏 Joker eingesetzt – ${I.broken.length} ${I.broken.length === 1 ? 'Serie' : 'Serien'} gerettet!`, 4000); };
  return I;
}

// --- Wochenrückblick ---
function weekKeyOf(k) { const d = fromKey(k); const wd = (d.getDay() + 6) % 7; return kAdd(k, -wd); }
function weekStats(mon) {
  const days = []; for (let i = 0; i < 7; i++) days.push(kAdd(mon, i)); const today = dkey();
  let sched = 0, done = 0; const per = {};
  const rows = days.map(d => { let s = 0, n = 0; if (d <= today) S.habits.forEach(h => { if (h.type === 'once') { if (h.doneDate === d) { n++; s++; per[h.id] = (per[h.id] || 0) + 1; } return; } if (isSched(h, d)) { const dn = doneOn(h, d); if (d < today || dn) s++; if (dn) { n++; per[h.id] = (per[h.id] || 0) + 1; } } }); sched += s; done += n; return {d, s, n, xp: (S.xpDay || {})[d] != null ? S.xpDay[d] : S.events.filter(e => e.d === d).reduce((a, e) => a + (e.xp > 0 ? e.xp : 0), 0), hard: !!S.hard[d], future: d > today}; });
  const topId = Object.entries(per).sort((a, b) => b[1] - a[1])[0]; const top = topId ? S.habits.find(h => h.id === topId[0]) : null;
  const wins = S.wins.filter(w => days.includes(w.d)).length; const xp = rows.reduce((a, r) => a + r.xp, 0);
  const best = S.habits.filter(h => h.type !== 'once' && !h.archived).map(h => [h, streakOf(h)]).sort((a, b) => b[1] - a[1])[0];
  const full = rows.filter(r => !r.future && r.s && r.n >= r.s).length;
  return {days, rows, sched, done, pct: sched ? Math.round(done / sched * 100) : 0, top, topN: topId ? topId[1] : 0, wins, xp, best, full};
}
function weekReview(manual, off) {
  off = Math.min(0, off || 0); const k = dkey(); const mon = kAdd(weekKeyOf(k), off * 7); const cur = off === 0; const A = weekStats(mon); const B = weekStats(kAdd(mon, -7));
  const diff = A.pct - B.pct; const mx = Math.max(10, ...A.rows.map(r => r.xp)); const p = S.pet; const alive = p && p.stage > 0 && !p.dead;
  const pn = alive && p.name ? esc(p.name) : 'Dein Pixelmonster';
  const days = new Set(A.days); const ev = S.events.filter(e => days.has(e.d));
  const active = A.rows.filter(r => !r.future && r.n > 0).length, past = A.rows.filter(r => !r.future).length;
  const per = {}; questEvents().filter(e => days.has(e.d)).forEach(e => per[e.cat] = (per[e.cat] || 0) + 1); const topCat = Object.entries(per).sort((a, b) => b[1] - a[1])[0];
  const res = ev.filter(e => e.k === 'resist').length, ko = ev.filter(e => e.k === 'foe_win').length, sos = ev.filter(e => e.k === 'craving' && !e.start).length, mini = A.days.reduce((a, d) => a + ((S.mini || {})[d] || []).length, 0);
  const pr = projList(true).map(n => [n, projStats(n, A.days.filter(d => d <= k))]).filter(x => x[1].done).sort((a, b) => b[1].done - a[1].done)[0];
  const verdict = !A.sched ? 'Diese Woche starten wir durch! 🚀' : A.pct >= 90 ? 'Überragende Woche! 🏆' : A.pct >= 70 ? 'Starke Woche! 💪' : A.pct >= 40 ? 'Solide Woche – weiter so! 👍' : 'Jede Woche zählt. Die nächste wird deine! 🌱';
  const say = !A.done ? 'Diese Woche legen wir los – ich bin dabei!' : A.pct >= 80 ? 'Was für eine Woche! Ich bin so stolz auf dich.' : A.done > 10 ? `Wir haben ${A.done} Quests geschafft!` : 'Danke, dass du dich um uns kümmerst!';
  const hl = [];
  if (cur && A.best && A.best[1]) hl.push(`🔥 Beste laufende Serie: <b>${esc(A.best[0].name)}</b> · ${A.best[1]} Tage`);
  if (A.top) hl.push(`⭐ Fleißigste Quest: <b>${esc(A.top.name)}</b> · ${A.topN}× erledigt`);
  if (topCat && CAT[topCat[0]]) hl.push(`${catIc(CAT[topCat[0]], 18)} Top-Eigenschaft: <b>${esc(CAT[topCat[0]].trait)}</b> · ${topCat[1]} Quests in ${esc(CAT[topCat[0]].short)}`);
  if (pr) hl.push(`📁 Aktivstes Projekt: <b>${esc(pr[0])}</b> · ${pr[1].done} erledigt · ${pr[1].rate} %`);
  if (res || ko) hl.push(`⚔️ Arena: ${res ? res + '× widerstanden' : ''}${res && ko ? ' · ' : ''}${ko ? `<b>${ko} K.O.!</b>` : ''}`);
  if (sos) hl.push(`🆘 ${sos}× einem Drang widerstanden`);
  if (mini) hl.push(`🪶 ${mini} Mini-Quests`);
  const html = `<div class="wknav"><button class="btn sm" id="wkprev">◀</button><div class="wkhead"><small>${deDate(A.days[0])} – ${deDate(A.days[6])}${cur ? ' · Woche läuft noch' : off === -1 ? ' · letzte Woche' : ''}</small><b>${verdict}</b></div><button class="btn sm" id="wknext" ${cur ? 'disabled' : ''}>▶</button></div>
    <div class="wkpet">${alive ? icPet(p, 56) : icItem('bruter', 56)}<span class="wkbub">${alive ? `<b>${pn}:</b> ` : ''}„${say}“</span></div>
    <div class="wktiles"><div class="wkt" style="--tc:#58d26b"><b>${A.pct}%</b><small>Quote</small><i class="${diff >= 0 ? 'up' : 'dn'}">${B.sched ? (diff >= 0 ? '▲ +' : '▼ ') + diff + ' % zur Vorwoche' : '–'}</i></div><div class="wkt" style="--tc:#3fa9ff"><b>${A.done}</b><small>Quests erledigt</small><i>von ${A.sched} geplant</i></div><div class="wkt" style="--tc:#ffd23f"><b>${fmtN(A.xp)}</b><small>XP gesammelt</small><i>${B.xp ? (A.xp >= B.xp ? '▲' : '▼') + ' Vorwoche ' + fmtN(B.xp) : ''}</i></div><div class="wkt" style="--tc:#ff8fc7"><b>${active}/${past}</b><small>aktive Tage</small><i>${A.full} perfekt · ${A.wins} kleine Siege</i></div></div>
    <div class="panel" style="margin:10px 0"><h3>XP PRO TAG</h3><div class="wkbars">${A.rows.map(r => `<div class="wkb ${r.d === k ? 'today' : ''} ${r.future ? 'fut' : ''}" title="${r.xp} XP · ${r.n}/${r.s} Quests"><span class="wkv">${r.future ? '' : r.xp}</span><i style="height:${r.future ? 0 : Math.max(3, Math.round(r.xp / mx * 100))}%"></i><small>${WD[fromKey(r.d).getDay()]}${r.hard ? '🪫' : ''}</small></div>`).join('')}</div></div>
    ${hl.length ? `<div class="wkhl">${hl.map(x => `<div class="item"><span>${x}</span></div>`).join('')}</div>` : ''}`;
  const body = openModal('Wochenrückblick', html); readable(body);
  $('#wkprev', body).onclick = () => { sfx('sel'); weekReview(true, off - 1); };
  const nx = $('#wknext', body); if (nx && !cur) nx.onclick = () => { sfx('sel'); weekReview(true, off + 1); };
  if (cur) { S.weekSeen = mon; S.recapSeen = typeof weekKey === 'function' ? weekKey() : ''; } if (!manual) track('week', {pct: A.pct}); save();
}
function weekAuto() { const d = new Date(); const k = dkey(); if (d.getDay() !== 0 || d.getHours() < 18) return false; const mon = weekKeyOf(k); if (S.weekSeen === mon || !S.onboard || !S.habits.length) return false; weekReview(); return true; }

// ===== v2.70: XP-Modell mit exaktem Rückgängig (Belege), Rückentwicklung, Perfekter Tag =====
EV_NAMES.devolve = 'Entwicklung zurückgenommen'; EV_NAMES.resist_undo = 'Widerstanden zurückgenommen'; EV_NAMES.perfect = 'Perfekter Tag'; EV_NAMES.perfect_undo = 'Perfekter Tag zurückgenommen';


// --- Quests: jeder Abhaken-Vorgang erzeugt einen Beleg, Rückgängig zieht exakt diesen ab ---
/* Disziplin aus Quests (v3.137): +8 je Quest (Zähl-Runden anteilig), höchstens +30 pro Tag – vorher +40 je Quest (nach 2–3 Quests immer 100).
   Der Tageswert wird aus den heutigen Belohnungslisten berechnet, darum stimmt er auch nach Rückgängig/erneut Abhaken. */
/* v3.140: Nachmeldungen zu einer Quest (Treffer, Fundstück, Wunderbohne, Schatztruhe, Boss besiegt) erscheinen nacheinander
   statt sich mit der Quest-Meldung zu überlagern: erst alle Hinweise (je ~1,9 s Abstand), danach die Fenster – ein Fenster
   wartet, bis kein anderes mehr offen ist (höchstens 60 s, dann als Hinweis). */
const QUEST_FOLLOW_GAP = 1900, QUEST_FOLLOW_WAIT = 6e4;
let _qFollow = [], _qFollowT = 0, _qFollowNext = 0;
function questFollow(kind, fn, alt) { // kind: 'toast' | 'modal' · alt: Ersatz-Hinweis, falls das Fenster zu lange warten muss
  _qFollow.push({kind, fn, alt, at: now()});
  if (!_qFollowT) { _qFollowNext = Math.max(_qFollowNext, now() + QUEST_FOLLOW_GAP); _qFollowT = setTimeout(questFollowRun, Math.max(0, _qFollowNext - now())); }
}
function questFollowRun() {
  _qFollowT = 0; if (!_qFollow.length) return;
  const ti = _qFollow.findIndex(x => x.kind === 'toast'); let it = ti >= 0 ? _qFollow[ti] : _qFollow[0];
  if (it.kind === 'modal' && $('#modalRoot .sheet')) {
    if (now() - it.at < QUEST_FOLLOW_WAIT || !it.alt) { _qFollowT = setTimeout(questFollowRun, 800); return; }
    const alt = it.alt; it = {kind: 'toast', fn: () => toast(alt, 4000)}; _qFollow.shift(); _qFollow.unshift(it);
  }
  _qFollow.splice(_qFollow.indexOf(it), 1);
  try { it.fn(); } catch (e) { logErr('questFollow', e); }
  _qFollowNext = now() + QUEST_FOLLOW_GAP;
  if (_qFollow.length) _qFollowT = setTimeout(questFollowRun, QUEST_FOLLOW_GAP);
}
const QUEST_DISC = 8, QUEST_DISC_DAY = 30;
function questDiscToday(k = dkey()) { return (S.habits || []).reduce((n, h) => n + ((h.rew && h.rew[k] && h.rew[k].list) || []).reduce((m, e) => m + (e.disc || 0), 0), 0); }
function grantHabit(h, isPlus) {
  if (typeof lifeQuestNote === 'function') lifeQuestNote(h); // v3.159: Spruch passend zur Kategorie (sobald du beim Pixelmon bist)
  if (typeof walkCheer === 'function') walkCheer(); // v3.177: Pixelmonster draußen (Magisches Tor) jubelt mit
  const k = dkey(), p = S.pet; h.rew = h.rew || {}; h.undo = h.undo || {};
  const R = h.rew[k] = h.rew[k] || {xp: 0, coins: 0, n: 0, list: []}; R.list = R.list || [];
  const u = h.undo[k] && h.undo[k].length ? h.undo[k].pop() : null;
  if (u) { // Erneut abgehakt: nur das Abgezogene zurück, keine neuen Zufalls-Belohnungen
    S.coins += u.coins; let xp = 0;
    if (petLive(p) && p.id === u.pid) { xp = xpAdjust(p, u.xp); p.traits[h.cat] = (p.traits[h.cat] || 0) + u.tr; p.bond = (p.bond || 0) + u.bond; p.st.discipline = clamp(p.st.discipline + (u.disc || 0), 0, 100); }
    let dmg = 0; if (u.foe && u.dmg) { const f = S.foes.find(x => x.id === u.foe); if (f && !f.defeated) dmg = damageFoe(f, u.dmg, 'quest'); }
    R.list.push({xp: u.rx, coins: u.rc, tr: u.tr, bond: u.bond, disc: u.disc || 0, dmg, foe: u.foe, pid: u.pid}); R.n++; R.xp += u.rx; R.coins += u.rc; S.stats.totalDone++;
    track('quest', {hid: h.id, name: h.name, cat: h.cat, rank: h.rank, xp, coins: u.coins, redo: 1}); sfx('ok'); if (petLive(p)) anim = {type: 'quest', t0: now()};
    toast(`✓ <b>${esc(h.name)}</b> wieder abgehakt · +${xp} XP · +${u.coins} M<br><small>Belohnung zurückgebucht – ohne neue Extras.</small>`); return;
  }
  const r = RANKS[h.rank || 'C'], c = CAT[h.cat]; const low = lowEnergy(); const st = streakOf(h);
  const pm = isPlus ? (R.n === 0 ? 1 : R.n < 3 ? 0.5 : 0.25) : 1; // Zähl-Quests: jede weitere Runde bringt weniger
  const mult = (1 + streakBonusPct(st) / 100 + (low ? 0.5 : 0)) * pm;
  let coins = Math.round(r.c * mult * (has('klee') ? 1.15 : 1)); if (h.cat === 'money') coins = Math.round(coins * 1.3); const boost = S.coinBoost > 0; if (boost) { coins *= 2; S.coinBoost--; } // v3.141: Münz-Säckchen
  const xpGot = gainXP(Math.round(r.xp * mult)); coins = addCoins(coins); try { gardenOnQuest(h); } catch (e) { logErr('70:150', e); }
  const tr = Math.max(1, Math.round(r.xp * pm)); let bond = 0;
  let disc = 0; if (petLive(p)) { p.traits[h.cat] = (p.traits[h.cat] || 0) + tr; const b0 = p.bond || 0; addBond(1); bond = (p.bond || 0) - b0; const d0 = p.st.discipline, room = Math.max(0, QUEST_DISC_DAY - questDiscToday(k)); p.st.discipline = clamp(d0 + Math.min(Math.round(QUEST_DISC * pm), room), 0, 100); disc = p.st.discipline - d0; }
  let dmg = 0, foe = null; const f = S.foes.find(x => !x.addict && !x.defeated && x.cat === h.cat);
  if (f) { dmg = damageFoe(f, Math.round((r.dmg + traitLv(p ? p.traits[h.cat] : 0)) * pm), 'quest'); foe = f.id; if (dmg && !f.defeated) questFollow('toast', () => toast(`<b>TREFFER!</b> −${dmg} HP bei ${esc(f.name)}`)); }
  R.list.push({xp: xpGot, coins, tr, bond, disc, dmg: f && f.defeated ? 0 : dmg, foe, pid: p ? p.id : null}); R.n++; R.xp += xpGot; R.coins += coins; R.low = low;
  S.stats.totalDone++; if (low) S.stats.lowDone++;
  track('quest', {hid: h.id, name: h.name, cat: h.cat, proj: h.project || '', rank: h.rank, xp: xpGot, coins, low: low ? 1 : 0, plus: isPlus ? 1 : 0});
  S.stats.bestStreak = Math.max(S.stats.bestStreak, st); h.best = Math.max(h.best || 0, st);
  // Quest-Ketten: prüfen ob diese Quest Teil einer Kette ist und diese voranbringen
  chainCheckOnComplete(h);
  h.chests = h.chests || []; [7, 14, 30, 60, 100].forEach(m => { if (st >= m && !h.chests.includes(m)) { h.chests.push(m); if (typeof lifeSoon === 'function') lifeSoon('streak', 1500); const loot = randomLoot(m >= 30 ? 'legend' : 'rare'); questFollow('modal', () => { sfx('chest'); openModal('Schatztruhe!', `<div class="center">${icItem('wuerfel', 90)}<p class="bigtxt">${m} Tage Serie!</p><p>„${esc(h.name)}“ – du findest: <b>${esc(loot)}</b></p></div>`); }, `<b>SCHATZTRUHE!</b> ${m} Tage Serie bei „${esc(h.name)}“ – du findest: <b>${esc(loot)}</b>`); } });
  if (Math.random() < 0.08) { if (Math.random() < 0.5) { const fd = pick(ITEMS.filter(i => i.type === 'food' && !i.free && !i.ev && i.price <= 20)); S.inv[fd.id] = (S.inv[fd.id] || 0) + 1; questFollow('toast', () => toast(`Fundstück! ${esc(fd.name)}`)); } else { const g = rint(5, 15); addCoins(g); questFollow('toast', () => toast(`Fundstück! +${g} Münzen`)); } }
  if (petLive(p)) anim = {type: 'quest', t0: now()};
  setTimeout(() => { try { const k = dkey(); const all = S.habits.filter(x => isSched(x, k)); if (all.length && all.every(x => doneOn(x, k)) && S.pet && S.pet.saidAll !== k) { S.pet.saidAll = k; petSayFrom('allDone', true); if (typeof raAllDone === 'function') raAllDone(); } else if (Math.random() < .22) petSayFrom(sayQuestKey()); /* v3.248: erste/frühe/späte Quest */ } catch (e) { logErr('70:162', e); } }, 900);
  const bits = []; if (disc) bits.push(`Disziplin +${disc}`); if (st) bits.push(streakBonusTxt(st)); if (false) {} if (low) bits.push('Mut +50 %'); if (pm < 1) bits.push(`${R.n}. Runde heute: ${pm === 0.5 ? '½' : '¼'} Belohnung`);
  S.hintUndo = (S.hintUndo || 0) + 1; sfx('quest'); if (has('klee')) bits.push('Glücksklee +15 % M'); if (boost) bits.push(`Münz-Säckchen ×2${S.coinBoost ? ' (noch ' + S.coinBoost + ')' : ''}`); if (upgUse('xpkristall')) bits.push('XP-Kristall +10 % XP');
  try { const el = document.querySelector(`#view [data-hid="${CSS.escape(h.id)}"]`); if (el) microQuestBounce(el); } catch (e) { logErr('grantHabit:micro', e); }
  toast(`<b>QUEST!</b> ${esc(h.name)} · +${xpGot} XP · +${coins} M<br><small>${c.trait} +${tr}${bits.length ? ' · ' + bits.join(' · ') : ''}${S.hintUndo <= 3 ? '<br>Verklickt? Nochmal tippen nimmt es zurück.' : ''}</small>`);
}
function ungrantHabit(h, silent) {
  const k = dkey(); const R = (h.rew || {})[k]; if (!R) return;
  let rc = R.list && R.list.length ? R.list.pop() : (R.n > 0 ? {xp: Math.round(R.xp / R.n), coins: Math.round(R.coins / R.n), tr: RANKS[h.rank || 'C'].xp, bond: 0, pid: S.pet && S.pet.id} : null); if (!rc) return;
  const p = S.pet; const cd = takeCoins(rc.coins); let xd = 0, td = 0, bd = 0, dd = 0;
  if (petLive(p) && p.id === rc.pid) { xd = -xpAdjust(p, -rc.xp); const t0 = p.traits[h.cat] || 0; p.traits[h.cat] = Math.max(0, t0 - rc.tr); td = t0 - p.traits[h.cat]; const b0 = p.bond || 0; p.bond = Math.max(0, b0 - (rc.bond || 0)); bd = b0 - p.bond; const d0 = p.st.discipline; p.st.discipline = clamp(d0 - (rc.disc || 0), 0, 100); dd = d0 - p.st.discipline; }
  let dmg = 0; if (rc.foe && rc.dmg) { const f = S.foes.find(x => x.id === rc.foe); if (f && !f.defeated) { const h0 = f.hp; f.hp = Math.min(f.maxHp, f.hp + rc.dmg); dmg = f.hp - h0; } }
  h.undo = h.undo || {}; Object.keys(h.undo).forEach(d => { if (d !== k) delete h.undo[d]; });
  (h.undo[k] = h.undo[k] || []).push({xp: xd, coins: cd, tr: td, bond: bd, disc: dd, dmg, foe: rc.foe, pid: rc.pid, rx: rc.xp, rc: rc.coins});
  R.n--; R.xp -= rc.xp; R.coins -= rc.coins; if (R.n <= 0) delete h.rew[k];
  S.stats.totalDone = Math.max(0, S.stats.totalDone - 1); track('quest_undo', {hid: h.id, name: h.name, cat: h.cat, xp: -xd});
  if (!silent) toast(`↩ <b>${esc(h.name)}</b> zurückgenommen · −${xd} XP · −${cd} M${dmg ? ` · ${dmg} HP zurück beim Gegner` : ''}`);
}
// Gelöschte Quest: heutige Belohnungen werden zurückgenommen (kein Anlegen-Abhaken-Löschen-Trick)
function revokeHabitToday(h) { let g = 0; while (h.rew && h.rew[dkey()] && g++ < 20) ungrantHabit(h, true); }

// --- Mini-Quests mit Beleg ---
function markMini(id) {
  const k = dkey(); S.mini[k] = S.mini[k] || []; S.miniRew = S.miniRew || {}; Object.keys(S.miniRew).forEach(d => { if (d !== k) delete S.miniRew[d]; }); const MR = S.miniRew[k] = S.miniRew[k] || {}; const p = S.pet;
  if (S.mini[k].includes(id)) {
    S.mini[k] = S.mini[k].filter(x => x !== id); S.stats.miniDone = Math.max(0, S.stats.miniDone - 1);
    const rc = MR[id] || {xp: 5, coins: 4, pid: p && p.id}; takeCoins(rc.coins); if (petLive(p) && p.id === rc.pid) xpAdjust(p, -rc.xp); delete MR[id];
    track('mini_undo', {name: miniName(id), hard: S.hard[k] ? 1 : 0}); sfx('sel'); afterChange(); return;
  }
  S.mini[k].push(id); S.stats.miniDone++; const xp = gainXP(5), coins = addCoins(4); MR[id] = {xp, coins, pid: p && p.id}; if (petLive(p)) p.st.fun = clamp(p.st.fun + 5, 0, 100);
  track('mini', {name: miniName(id), hard: S.hard[k] ? 1 : 0}); sfx('ok'); toast(`Mini-Quest geschafft! +${xp} XP · +${coins} M`); try { const el = document.querySelector(`#view [data-mini="${CSS.escape(id)}"]`); if (el) microQuestBounce(el); } catch (e) { logErr('markMini:micro', e); } afterChange();
}

// resistFoe: die lebende Fassung (Combo & Finisher) steht weiter unten in dieser Datei – Tests: tests/foe.test.js

// --- Perfekter Tag: alle geplanten Quests erledigt → Bonus (wird bei Rückgängig wieder abgezogen) ---
function checkPerfect() {
  const k = dkey(), p = S.pet; S.perfect = S.perfect || {}; const sched = S.habits.filter(h => h.type !== 'once' && !h.archived && isSched(h, k));
  const all = sched.length >= 3 && sched.every(h => doneOn(h, k)); const P = S.perfect[k];
  if (all && !P) { const xp = gainXP(Math.min(40, 10 + sched.length * 3)), coins = addCoins(10); S.perfect[k] = {xp, coins, pid: p && p.id}; track('perfect', {xp}); setTimeout(() => { sfx('fanfare'); toast(`🌟 <b>PERFEKTER TAG!</b> Alle ${sched.length} Quests erledigt · +${xp} XP · +${coins} M`, 4000); }, 1100); }
  else if (!all && P && !P.undone) { takeCoins(P.coins); if (petLive(p) && p.id === P.pid) xpAdjust(p, -P.xp); delete S.perfect[k]; track('perfect_undo'); setTimeout(() => toast(`Perfekter-Tag-Bonus zurückgenommen (−${P.xp} XP)`), 600); }
}
function afterChange() { try { checkPerfect(); } catch (e) { console.warn(e); } checkAch(); save(); renderTop(); renderView(); scheduleNotifs(); }

// ===== v2.70: Schwerer Tag erklärt =====
function hardModal() {
  const k = dkey(), on = !!S.hard[k];
  const html = `<div class="center"><div class="hardic">${on ? '🌙' : '🪫'}</div><p class="bigtxt">${on ? 'Der Schonmodus ist an' : 'Schwerer Tag?'}</p><p class="muted">Für Tage, an denen einfach wenig geht – Krankheit, Stress, schlechte Nacht. Kein Grund für ein schlechtes Gewissen.</p></div>
    <div class="hardlist"><div><b>🔥</b><span><b>Serien bleiben heil.</b> Offene Quests reißen heute keine Serie.</span></div>
    <div><b>🪶</b><span><b>Mini-Quests rücken nach oben.</b> Jeder kleine Schritt bringt +5 XP.</span></div>
    <div><b>🐾</b><span><b>Halbe Pflege.</b> Die Bedürfnisse deines Pixelmonsters sinken heute nur halb so schnell.</span></div>
    <div><b>⭐</b><span><b>Alles, was du trotzdem schaffst, zählt</b> ganz normal – mit vollen XP.</span></div></div>
    <p class="hint">Gilt nur für heute und endet um Mitternacht. Du kannst ihn jederzeit wieder ausschalten.</p>
    <button class="btn ${on ? '' : 'pri'} mt" id="hardgo" style="width:100%">${on ? 'Schonmodus beenden' : '🌙 Schonmodus aktivieren'}</button><button class="btn mt" id="hardno" style="width:100%">Abbrechen</button>`;
  const body = openModal('Schwerer Tag', html); readable(body);
  $('#hardno', body).onclick = () => closeModal();
  $('#hardgo', body).onclick = () => { if (S.hard[k]) { delete S.hard[k]; toast('Schwerer Tag beendet – volle Kraft voraus!'); } else { S.hard[k] = true; track('hard'); toast('🌙 Schonmodus an. Heute machen wir es klein und sanft.'); } sfx('sel'); save(); closeModal(); renderView(); };
}

// ===== v2.70: Favoriten-Verwaltung: Hinzufügen, Bearbeiten, Kopieren, Löschen =====
const favInfo = f => [RANKS[f.rank] ? 'Rang ' + f.rank : '', f.type === 'once' ? '📌 einmalig' : f.type === 'count' ? `🔢 zählen${f.target ? ' · Ziel ' + f.target + (f.unit ? ' ' + f.unit : '') : ''}` : '🔁 ' + (f.days && f.days.length && f.days.length < 7 ? f.days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => WD[d]).join(' ') : 'täglich'), f.project ? '📁 ' + f.project : '', f.remind ? '🔔 ' + f.remind : ''].filter(Boolean).join(' · ');
const favNameTaken = (name, cat, skip) => favList().some(f => f !== skip && favKey(f) === favKey({name, cat}));
function favModal(fromNew) {
  const L = favList(); const byCat = {}; L.forEach(f => (byCat[f.cat] = byCat[f.cat] || []).push(f));
  favSel = new Set([...favSel].filter(id => L.some(f => f.fid === id && !habitByFav(f))));
  const body = openModal('Favoriten', L.length ? `${qIntro('star', ['#ffc83d'], 'Deine Quest-Vorlagen', 'Antippen zum Bearbeiten, Kopieren oder Löschen. Kästchen links = mehrere auf einmal hinzufügen.', '#ffc83d')}
    ${Object.keys(byCat).map(c => { const C = CAT[c] || {short: 'Sonstiges', col: '#a996cf', icon: 'star'}; return `<h4 class="favcat" style="--cc:${C.col}">${catIc(C, 18)} ${esc(C.short)}</h4>` + byCat[c].map(f => { const act = habitByFav(f); const back = !act && (S.habitTrash || []).some(h => favKey(h) === favKey(f));
      return `<div class="qfrow fv2 ${act ? 'qfon' : ''}" style="--cc:${C.col}">${act ? '<span class="favst" title="Schon aktiv">✓</span>' : `<button class="chk ${favSel.has(f.fid) ? 'on' : ''}" data-fsel="${f.fid}" aria-label="Markieren">${favSel.has(f.fid) ? '✓' : ''}</button>`}<button class="grow fvopen" data-fopen="${f.fid}"><b>${esc(f.name)}</b><small>${f.desc ? esc(f.desc) + ' · ' : ''}${esc(favInfo(f))}</small></button>
        ${act ? '<span class="favtag">aktiv</span>' : `<button class="btn sm ok" data-fadd="${f.fid}">${back ? '↺' : '+'}</button>`}<button class="fvmore" data-fopen="${f.fid}" aria-label="Optionen">⋯</button></div>`; }).join(''); }).join('')}
    ${favSel.size ? `<div class="row mt" style="gap:6px"><button class="btn pri grow" id="faddsel">+ ${favSel.size} markierte hinzufügen</button><button class="btn" id="fselclr">✕</button></div>` : ''}
    <p class="hint">„↺“ holt eine gelöschte Quest mit ihrer alten Statistik zurück. Neue Favoriten speicherst du im Quest-Fenster mit ☆.</p>`
    : `${qIntro('star', ['#ffc83d'], 'Noch keine Favoriten', 'Favoriten sind Vorlagen für Quests, die du immer wieder brauchst.', '#ffc83d')}<div class="qsteps"><div><i>1</i><span>Quest öffnen (oder neu anlegen)</span></div><div><i>2</i><span>Unten <b>☆ Als Favorit merken</b> antippen</span></div><div><i>3</i><span>Hier mit einem Tipp wieder hinzufügen – auch nach dem Löschen, mit alter Statistik</span></div></div>`);
  readable(body); body.classList.add('qform'); /* v3.212 */
  const added = (n, back) => { sfx('ok'); afterChange(); toast(back ? `↺ ${n} Quest${n > 1 ? 's' : ''} mit alter Statistik zurück.` : `⭐ ${n} Quest${n > 1 ? 's' : ''} hinzugefügt.`); favModal(fromNew); };
  body.querySelectorAll('[data-fadd]').forEach(b => b.onclick = () => { const f = L.find(x => x.fid === b.dataset.fadd); added(1, favAdd(f)); });
  body.querySelectorAll('[data-fsel]').forEach(b => b.onclick = () => { const id = b.dataset.fsel; favSel.has(id) ? favSel.delete(id) : favSel.add(id); sfx('sel'); favModal(fromNew); });
  body.querySelectorAll('[data-fopen]').forEach(b => b.onclick = () => { sfx('sel'); favDetail(b.dataset.fopen, fromNew); });
  const as = $('#faddsel', body); if (as) as.onclick = () => { let back = 0; const ids = [...favSel]; ids.forEach(id => { if (favAdd(L.find(x => x.fid === id))) back++; }); favSel.clear(); added(ids.length, back === ids.length); };
  const cl = $('#fselclr', body); if (cl) cl.onclick = () => { favSel.clear(); favModal(fromNew); };
}
function favDetail(fid, fromNew, mode) {
  const f = favList().find(x => x.fid === fid); if (!f) return favModal(fromNew); const C = CAT[f.cat] || {short: 'Sonstiges', col: '#a996cf', icon: 'star'}; const act = habitByFav(f);
  let html = `<button class="btn sm" id="fvback">‹ Alle Favoriten</button>
    <div class="fvhead" style="--cc:${C.col}">${catIc(C, 26)}<div class="grow"><b>${esc(f.name)}</b>${f.desc ? `<small class="fvdesc">${esc(f.desc)}</small>` : ''}<small>${esc(C.short)} · ${esc(favInfo(f))}</small>${f.mini ? `<small>🪶 Mini: ${esc(f.mini)}</small>` : ''}</div></div>
    ${act ? '<p class="hint">✓ Diese Vorlage ist gerade als Quest aktiv.</p>' : ''}`;
  if (mode === 'copy') html += `<div class="field"><label>Name der Kopie</label><input id="fvname" maxlength="40" value="${esc(f.name)} (Kopie)"></div><p class="hint" id="fverr"></p><div class="row" style="gap:6px"><button class="btn pri grow" id="fvcopyok">⧉ Kopie speichern</button><button class="btn" id="fvcancel">Abbrechen</button></div>`;
  else if (mode === 'del') html += `<div class="tipbox">🗑 <b>Vorlage „${esc(f.name)}“ löschen?</b><br>${act ? 'Die aktive Quest bleibt bestehen, sie ist danach nur kein Favorit mehr.' : 'Das betrifft nur die Vorlage.'}</div><div class="row mt" style="gap:6px"><button class="btn grow" id="fvcancel">Abbrechen</button><button class="btn danger grow" id="fvdelok">Ja, löschen</button></div>`;
  else html += `<div class="fvacts">${act ? '' : `<button class="btn ok" id="fvadd">＋ Als Quest hinzufügen</button>`}<button class="btn" id="fvedit">✎ Bearbeiten</button><button class="btn" id="fvcopy">⧉ Kopieren</button><button class="btn danger" id="fvdel">🗑 Löschen</button></div>`;
  const body = openModal('⭐ Favorit', html); readable(body);
  const on = (s, fn) => { const e = $(s, body); if (e) e.onclick = fn; };
  on('#fvback', () => favModal(fromNew)); on('#fvcancel', () => favDetail(fid, fromNew));
  on('#fvadd', () => { const back = favAdd(f); sfx('ok'); afterChange(); toast(back ? '↺ Quest mit alter Statistik zurück.' : `⭐ „${esc(f.name)}“ hinzugefügt.`); favDetail(fid, fromNew); });
  on('#fvedit', () => favEdit(fid, fromNew)); on('#fvcopy', () => favDetail(fid, fromNew, 'copy')); on('#fvdel', () => favDetail(fid, fromNew, 'del'));
  on('#fvdelok', () => { const tid = trashPut('fav', f.name, f, C.short); S.favs = favList().filter(x => x.fid !== fid); S.habits.forEach(h => { if (h.favId === fid) h.favId = ''; }); save(); sfx('sel'); toast('Vorlage im Papierkorb. ' + trashUndoLink(tid), 8000); favModal(fromNew); });
  on('#fvcopyok', () => { const n = $('#fvname', body).value.trim(); const err = $('#fverr', body); if (!n) { err.textContent = 'Bitte gib einen Namen ein.'; return; } if (favNameTaken(n, f.cat)) { err.textContent = 'Diesen Namen gibt es in der Kategorie schon – bitte wähle einen anderen.'; return; } const c = JSON.parse(JSON.stringify(f)); c.fid = uid(); c.saved = now(); c.name = n; favList().push(c); save(); sfx('ok'); toast(`⧉ Kopie „${esc(n)}“ gespeichert.`); favDetail(c.fid, fromNew); });
}
function favEdit(fid, fromNew) {
  const f = favList().find(x => x.fid === fid); if (!f) return favModal(fromNew); const D = JSON.parse(JSON.stringify(f)); const act = habitByFav(f);
  const draw = () => {
    const html = `<button class="btn sm" id="fvback">‹ Zurück</button>
      <div class="field"><label>Name</label><input id="fename" maxlength="40" value="${esc(D.name)}"></div>
      <div class="field"><label>Beschreibung (optional)</label><textarea id="fedesc" maxlength="160" rows="2">${esc(D.desc || '')}</textarea></div>
      <div class="field"><label>Kategorie</label><div class="seg wrap">${CATS.map(c => `<button data-fec="${c.id}" class="${D.cat === c.id ? 'on' : ''}" type="button">${esc(c.short)}</button>`).join('')}</div></div>
      <div class="field"><label>Art</label><div class="seg">${[['check', '🔁 Regelmäßig'], ['count', '🔢 Zählen'], ['once', '📌 Einmalig']].map(([v, n]) => `<button data-fet="${v}" class="${D.type === v ? 'on' : ''}" type="button">${n}</button>`).join('')}</div></div>
      <div class="field"><label>Rang</label><div class="seg">${Object.keys(RANKS).map(r => `<button data-fer="${r}" class="${D.rank === r ? 'on' : ''}" type="button">${r}</button>`).join('')}</div></div>
      ${D.type !== 'once' ? `<div class="field"><label>Tage (keine Auswahl = täglich)</label><div class="seg">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button data-fed="${d}" class="${(D.days || []).includes(d) ? 'on' : ''}" type="button">${WD[d]}</button>`).join('')}</div></div>` : ''}
      ${D.type === 'count' ? `<div class="row" style="gap:6px"><div class="field grow"><label>Ziel</label><input id="fetg" type="number" min="0" value="${D.target || ''}"></div><div class="field grow"><label>Einheit</label><input id="feun" maxlength="12" value="${esc(D.unit || '')}"></div></div>` : ''}
      <div class="field"><label>Projekt (optional)</label><input id="fepr" maxlength="30" list="projlist" value="${esc(D.project || '')}"><datalist id="projlist">${projList().map(p => `<option value="${esc(p)}">`).join('')}</datalist></div>
      <div class="row" style="gap:6px"><div class="field grow"><label>🔔 Erinnerung</label><input id="ferm" type="time" value="${esc(D.remind || '')}"></div><div class="field grow"><label>🪶 Mini-Version</label><input id="femi" maxlength="40" value="${esc(D.mini || '')}"></div></div>
      ${act ? `<label class="row" style="gap:8px;margin:6px 0"><input type="checkbox" id="feact" checked> Auch die aktive Quest „${esc(act.name)}“ anpassen</label>` : ''}
      <p class="hint" id="feerr"></p><button class="btn pri" id="fesave" style="width:100%">✓ Vorlage speichern</button>`;
    const body = openModal('✎ Favorit bearbeiten', html); readable(body); modalGuard({});
    const sync = () => { D.name = $('#fename', body).value; D.desc = ($('#fedesc', body).value || '').trim().slice(0, 160); const tg = $('#fetg', body); if (tg) D.target = Math.max(0, +tg.value || 0); const un = $('#feun', body); if (un) D.unit = un.value.trim(); D.remind = $('#ferm', body).value; D.mini = $('#femi', body).value.trim(); D.project = $('#fepr', body).value.trim(); };
    $('#fvback', body).onclick = () => favDetail(fid, fromNew);
    body.querySelectorAll('[data-fec]').forEach(b => b.onclick = () => { sync(); D.cat = b.dataset.fec; draw(); });
    body.querySelectorAll('[data-fet]').forEach(b => b.onclick = () => { sync(); D.type = b.dataset.fet; draw(); });
    body.querySelectorAll('[data-fer]').forEach(b => b.onclick = () => { sync(); D.rank = b.dataset.fer; draw(); });
    body.querySelectorAll('[data-fed]').forEach(b => b.onclick = () => { sync(); const d = +b.dataset.fed; D.days = (D.days || []).includes(d) ? D.days.filter(x => x !== d) : [...(D.days || []), d]; if (D.days.length === 7) D.days = []; draw(); });
    $('#fesave', body).onclick = () => { sync(); D.name = D.name.trim(); const err = $('#feerr', body); if (!D.name) { err.textContent = 'Bitte gib einen Namen ein.'; return; } if (favNameTaken(D.name, D.cat, f)) { err.textContent = 'Diesen Namen gibt es in der Kategorie schon als Favorit.'; return; }
      const alsoAct = act && $('#feact', body) && $('#feact', body).checked;
      if (alsoAct && S.habits.some(h => h !== act && favKey(h) === favKey(D))) { err.textContent = 'Eine andere aktive Quest heißt schon so.'; return; }
      FAV_KEYS.concat('project').forEach(k => { if (k in D) f[k] = D[k]; });
      if (alsoAct) { FAV_KEYS.concat('project').forEach(k => { if (k !== 'checklist' && k in D) act[k] = JSON.parse(JSON.stringify(D[k])); }); act.favId = f.fid; }
      save(); sfx('ok'); toast('✓ Vorlage gespeichert.'); if (alsoAct) afterChange(); favDetail(fid, fromNew); };
  };
  draw();
}

// ===== v2.70: Projekte (Unterkategorien quer zu den Kategorien) =====
function projStats(name, days) {
  const today = dkey(); const hs = S.habits.filter(h => (name === '' ? !h.project : h.project === name)); let sched = 0, done = 0, once = 0, onceDone = 0; const day = {};
  hs.forEach(h => { if (h.type === 'once') { once++; if (h.doneDate) onceDone++; if (h.doneDate && days.includes(h.doneDate)) { done++; sched++; day[h.doneDate] = (day[h.doneDate] || 0) + 1; } return; } const c = fmtD(new Date(h.created));
    days.forEach(d => { if (d < c || d > today || isRest(d) || !isSched(h, d)) return; sched++; if (doneOn(h, d)) { done++; day[d] = (day[d] || 0) + 1; } }); });
  const xp = questEvents().filter(e => days.includes(e.d) && hs.some(h => h.id === e.hid)).reduce((a, e) => a + (e.xp || 0), 0);
  return {hs, sched, done, rate: sched ? Math.round(done / sched * 100) : 0, once, onceDone, xp, day};
}
function projSection(A) {
  const names = projList(true); if (!names.length) return `<p class="muted">Noch keine Projekte. Öffne eine Quest und trage unter <b>📁 Projekt</b> einen Namen ein – z. B. „Umzug“ oder „Marathon“. Quests aus verschiedenen Kategorien können zum selben Projekt gehören.</p>`;
  const all = names.map(n => [n, projStats(n, A.days)]).concat(S.habits.some(h => !h.project) ? [['', projStats('', A.days)]] : []);
  return all.map(([n, P]) => { const cats = [...new Set(P.hs.map(h => h.cat))].map(c => CAT[c]).filter(Boolean);
    const strip = A.days.slice(-28).map(d => { const v = P.day[d] || 0; return `<i style="background:${v ? `color-mix(in srgb,#7a5cd0 ${Math.min(100, 30 + v * 25)}%,#fff)` : '#efeaf6'}" title="${deDate(d)}: ${v}"></i>`; }).join('');
    return `<div class="qrow pjrow" ${n ? `data-pjopen="${esc(n)}"` : ''}><div class="row"><b class="grow">${n ? '📁 ' + esc(n) : '<span class="muted">Ohne Projekt</span>'}</b><span class="pjcats">${cats.map(c => `<i style="background:${c.col}" title="${esc(c.short)}"></i>`).join('')}</span></div><div class="pjbar"><b style="width:${P.rate}%"></b></div><div class="strip">${strip}</div>
      <div class="qnums"><span><b>${P.rate} %</b>Quote</span><span><b>${P.done}/${P.sched}</b>erledigt</span><span><b>${P.hs.length}</b>Quests</span><span><b>${fmtN(P.xp)}</b>XP</span>${P.once ? `<span><b>${P.onceDone}/${P.once}</b>Aufgaben</span>` : ''}</div></div>`; }).join('');
}

// ===== v2.70: Themen-Fenster für Pflege-Aktionen =====
const NM_IC = {feed: '🍙', play: '🕹', med: '💊', pet: '💗', disc: '🎓', train: '🏋', look: '👕', trip: '✈️', garden: '🌱', cook: '🍳', photo: '📸', friends: '👫', hotel: '🏨'};
function themeSheet(k) { const sh = $('#modalRoot .sheet'); if (!sh) return; sh.dataset.nm = k; sh.dataset.nmt = modalTitle; const h2 = sh.querySelector('h2'); if (h2) delete h2.dataset.ic; }
[['feedModal', 'feed'], ['gamesModal', 'play'], ['medModal', 'med'], ['cuddleModal', 'pet'], ['discModal', 'disc'], ['trainModal', 'train'], ['lookModal', 'look'], ['tripModal', 'trip'], ['gardenModal', 'garden'], ['cookModal', 'cook'], ['photoChoice', 'photo'], ['albumModal', 'photo'], ['friendsModal', 'friends'], ['hotelModal', 'hotel']].forEach(([fn, k]) => { const o = window[fn]; if (typeof o !== 'function') return; window[fn] = function () { const r = o.apply(this, arguments); themeSheet(k); return r; }; });

// ===== v2.70: Geräusch-Vorschau zuverlässig hörbar =====
function psPreview(k, btn) {
  if (S.settings.mute) { toast('🔇 Der Ton ist aus – oben rechts auf das Ton-Symbol tippen, bis 🔊 erscheint.'); return; }
  if (!audio() || !AC) return toast('Audio ist auf diesem Gerät gerade nicht verfügbar.');
  const go = () => { applyVol(); if (master && master.gain.value < 0.15) master.gain.value = 0.5; window._psBoost = Math.max(1.7, 0.9 / Math.max(0.2, 0.9 * (S.settings.pvol ?? 0.7))); psnd(PS_DEMO[k] || k, k, true); clearTimeout(psPreview.t); psPreview.t = setTimeout(() => { window._psBoost = 1; pgain(); applyVol(); }, 2500); if (btn) { btn.classList.add('playing'); setTimeout(() => btn.classList.remove('playing'), 900); } };
  if (AC.state !== 'running') AC.resume().then(go).catch(go); else go();
}

// ===== v2.70: Widget-Diagnose =====
async function widgetDiag(out) {
  if (!out) return; const L = [];
  if (!isNativeApp()) { out.innerHTML = '<p class="hint">Die Prüfung funktioniert nur in der Handy-App (APK), nicht in der Vorschau.</p>'; return; }
  const PW = pwPlugin(); if (!PW) { out.innerHTML = '<p class="hint">❌ Die Widget-Brücke fehlt in dieser APK. Bitte die neue Version von GitHub installieren.</p>'; return; }
  out.innerHTML = '<p class="hint">Prüfe …</p>'; _wLast = ''; window._wErr = ''; widgetSync(true); await new Promise(r => setTimeout(r, 1500));
  let st = null; try { st = await PW.status(); } catch (e) { L.push('❌ Status nicht abrufbar – die APK ist älter als Version 2.70. Bitte neu bauen und installieren.'); }
  const t = ms => ms ? new Date(ms).toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit', second: '2-digit'}) : '–';
  if (st) {
    L.push(st.widgets > 0 ? `✅ ${st.widgets} Widget${st.widgets > 1 ? 's' : ''} auf dem Startbildschirm` : '⚠️ Kein Widget gefunden. Füge es über „📱 Widget hinzufügen“ oder lange auf den Startbildschirm drücken → Widgets → Pixel You hinzu.');
    L.push(st.dataLen > 10 ? `✅ Daten angekommen (zuletzt ${t(st.lastData)})` : '❌ Noch keine Daten beim Widget angekommen.');
    L.push(st.lastLevel === 0 ? `✅ Volle Grafik angezeigt (${t(st.lastPush)})` : st.lastLevel === 1 ? '🟡 Ohne Hintergrundbild angezeigt' : st.lastLevel === 2 ? '🟡 Nur Text angezeigt' + (st.simple ? ' (Einfaches Widget ist an)' : '') : st.lastLevel === 3 ? '🟠 Notfall-Ansicht angezeigt' : st.lastLevel === -1 ? '❌ Das Handy hat das Widget abgelehnt' : '– Noch keine Aktualisierung');
    if (st.lastErr) L.push(`<small class="muted">Details: ${esc(String(st.lastErr).slice(0, 300))}</small>`);
  }
  if (window._wErr) L.push(`⚠️ App-Seite: ${esc(window._wErr)}`);
  out.innerHTML = `<div class="wdiag">${L.map(x => `<div>${x}</div>`).join('')}</div><p class="hint">Bleibt das Widget leer: „Einfaches Widget“ einschalten, Widget einmal entfernen und neu hinzufügen. Bei Xiaomi zusätzlich: App-Info → Autostart erlauben.</p>`;
}

// ===== v2.72: Hinweis zum roten Punkt bei „Mehr“: neue Gegenstände =====
function newItemsHtml() { const L = ITEMS.filter(i => S.owned[i.id] && S.seen[i.id] === false); if (!L.length) return '';
  return `<div class="morenew"><b>✨ Neu für dich!</b><br><small class="muted">${L.length === 1 ? 'Ein neuer Gegenstand' : L.length + ' neue Gegenstände'}</small><div class="chips wrapchips">${L.map(i => `<button class="chip" data-newit="${i.id}">${esc(i.name)}</button>`).join('')}</div><button class="btn sm newall" id="newall">✓ Alle gesehen</button></div>`; }
function bindNewItems(root) { root.querySelectorAll('[data-newit]').forEach(b => b.onclick = () => { itemModal(b.dataset.newit); renderNav(); renderView(); }); const a = root.querySelector('#newall'); if (a) a.onclick = () => { ITEMS.forEach(i => { if (S.seen[i.id] === false) S.seen[i.id] = true; }); save(); sfx('sel'); renderNav(); renderView(); }; }

// ===== v2.83: Pixel-Symbole statt Emojis in der Arena =====
SPR.chainbreak = [
  '.kkkk.........',
  'k1111k........',
  'k1kk11k.......',
  'k1k.k21k......',
  'k11k.k2k......',
  '.k12kk2k..3...',
  '..kk22kk.3.3..',
  '....kk...3....',
  '..3.3...kk....',
  '.3.3...kk11k..',
  '...3...k1kk1k.',
  '......k1k.k1k.',
  '......k12kk2k.',
  '.......k2222k.',
  '........kkkk..']

// ===== v2.70: Arena-Ring – alle Gegner gegen dein Pixelmonster =====
let _ringF = 0;
function arenaRing() {
  const act = S.foes.filter(f => !f.defeated && !f.addict), ad = S.foes.filter(f => f.addict);
  const cap = act.length ? `${act.length} ${act.length === 1 ? 'Gegner' : 'Gegner'} im Ring · ${S.trophies.length} ${S.trophies.length === 1 ? 'Sieg' : 'Siege'}` : ad.length ? 'Kein Gewohnheits-Boss im Ring – deine Sucht-Monster schauen zu' : 'Der Ring ist leer – fordere einen Gegner heraus!';
  const cap2 = S.trip && S.pet ? `${esc(S.pet.name || 'Dein Pixelmonster')} ist auf Ausflug – der Ring wartet` : cap;
  return `<div class="ringwrap" data-foe="${act.length ? act[0].id : ''}"><canvas id="arenaring" width="160" height="84"></canvas><div class="ringcap"><span>${cap2}</span></div></div>`;
}
function drawRing() {
  const cv = document.getElementById('arenaring'); if (!cv) return; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; const f = ++_ringF; const old = LCD_MODE; LCD_MODE = false;
  const F = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const g = c.createLinearGradient(0, 0, 0, 84); g.addColorStop(0, '#120a24'); g.addColorStop(1, '#2a1650'); c.fillStyle = g; c.fillRect(0, 0, 160, 84);
  // Publikum
  const crowd = ['#ff7ab8', '#5ce1e6', '#ffd23f', '#9b5cff', '#58d26b', '#ff8a3d', '#c9c9d9'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 27; i++) { const x = i * 6 + (row % 2) * 3 - 2, bob = ((i * 7 + row * 3 + Math.floor(f / 2)) % 9 === 0) ? -2 : 0, y = 14 + row * 7 + bob; const col = crowd[(i * 3 + row * 5) % crowd.length]; F(x, y, 4, 4, row === 2 ? col : shade(col, -0.35 + row * 0.12)); F(x, y + 4, 4, 3, '#1a1030'); if (bob && row === 2) { F(x - 1, y - 2, 1, 2, col); F(x + 4, y - 2, 1, 2, col); } }
  if (f % 7 === 0) { const x = (f * 37) % 150 + 5; F(x, 16 + (f % 3) * 7, 2, 2, '#ffffff'); }
  // Spotlights
  c.globalAlpha = 0.13; c.fillStyle = '#fff6c8'; [[40, 0], [120, 0]].forEach(([sx]) => { c.beginPath(); c.moveTo(sx - 3, 0); c.lineTo(sx + 3, 0); c.lineTo(sx + 28 + Math.sin(f / 9) * 6, 70); c.lineTo(sx - 28 + Math.sin(f / 9) * 6, 70); c.fill(); }); c.globalAlpha = 1;
  // Ring
  F(8, 50, 144, 18, '#3d6fd8'); F(8, 50, 144, 2, '#6a94f0'); for (let x = 10; x < 150; x += 12) F(x, 54, 6, 1, '#4a7ce4');
  F(4, 68, 152, 14, '#d62d4f'); F(4, 68, 152, 2, '#ff5a76'); F(4, 80, 152, 2, '#8a1028');
  for (let i = 0; i < 9; i++) F(14 + i * 16, 73, 8, 3, i % 2 ? '#ffd23f' : '#ffffff');
  [[6, 30], [150, 30]].forEach(([x, y]) => { F(x, y, 4, 40, '#c9c9d9'); F(x, y, 4, 3, '#ffd23f'); });
  [['#ff3d3d', 36], ['#ffffff', 43], ['#3d8bff', 50]].forEach(([col, y]) => { F(10, y, 140, 1, col); F(10, y + 1, 140, 1, shade(col, -0.4)); });
  // Pixelmonster
  const p = S.pet, hit = foeHitUntil > now(), heal = foeHealUntil > now();
  if (S.trip) { F(24, 52, 22, 14, '#8a5a2a'); F(26, 54, 18, 10, '#c96a3a'); F(32, 49, 6, 3, '#5a3a1a'); F(24, 58, 22, 2, '#ffcf3f'); }
  else if (p && p.stage > 0 && !p.dead) { try { const m = buildMonster(p.line, Math.min(p.stage, 6), {mood: hit ? 'happy' : 'idle', shiny: p.shiny, frame: f, look: p.look}); const jump = hit ? -3 : (f % 8 < 4 ? 0 : -1); drawPet(c, m, 36 + (hit ? 6 : 0), 66 - m.geo.bottom + jump, p.equip, f); } catch (e) { logErr('70:420', e); } }
  else if (p && p.stage === 0) { try { drawEgg(c, 36, 56, p.line, 0, f % 8 < 4 ? 0 : 1); } catch (e) { logErr('70:421', e); } }
  // Gegner
  // alle Gegner, die je angelegt wurden: aktive vorne, Sucht-Monster und besiegte dahinter
  const list = [...S.foes.filter(x => !x.defeated && !x.addict), ...S.foes.filter(x => x.addict), ...S.foes.filter(x => x.defeated && !x.addict)];
  const n = list.length, two = n > 4, front = two ? Math.ceil(n / 2) : n;
  const order = list.map((fo, i) => i).sort((a, b) => (b >= front) - (a >= front));
  order.forEach(i => { const fo = list[i]; const row = two && i >= front ? 1 : 0, k = row ? i - front : i, cnt = row ? n - front : front;
    const sc = n <= 3 ? 1 : two ? (row ? 0.55 : 0.68) : 0.78; const span = 76, x = n <= 3 ? [[112], [98, 132], [88, 114, 140]][n - 1][k] : Math.round(80 + (k + 0.5) * span / cnt + (row ? span / cnt / 2 : 0)) - (row && k === cnt - 1 ? 4 : 0);
    const baseY = row ? 50 : 62, bob = (f + i * 3) % 8 < 4 ? 0 : 1, shake = hit && i === 0 ? (f % 2 ? 2 : -2) : 0; const dead = !!fo.defeated && !fo.addict;
    const off = document.createElement('canvas'); off.width = 44; off.height = 44; const oc = off.getContext('2d'); const {b, face} = buildFoe(fo.look, f + i, dead); b.draw(oc, 22, 22); face.draw(oc, 22, 22);
    c.save(); c.imageSmoothingEnabled = false; if (fo.addict && /^(smoke|weed)$/.test(fo.look)) c.globalAlpha = 0.6; if (dead) c.globalAlpha = 0.45; const sz = Math.round(44 * sc); c.drawImage(off, Math.round(x - sz / 2 + shake), Math.round(baseY - sz * 0.86 + bob), sz, sz); c.restore();
    if (!fo.addict && !fo.defeated && n <= 6) { const w = Math.round(18 * sc), yb = Math.round(baseY - sz * 0.86) - 2; F(x - w / 2, yb, w, 3, '#1a1030'); F(x - w / 2 + 1, yb + 1, Math.max(1, Math.round((w - 2) * fo.hp / fo.maxHp)), 1, fo.hp / fo.maxHp < 0.3 ? '#ff9f1a' : '#ff3d3d'); } });
  if (!list.length) { F(110, 34, 22, 14, '#1a1030'); F(111, 35, 20, 12, '#ffd23f'); F(119, 37, 4, 2, '#1a1030'); F(121, 39, 2, 3, '#1a1030'); F(120, 44, 2, 2, '#1a1030'); }
  if (hit) for (let i = 0; i < 10; i++) F(90 + rint(-10, 10), 40 + rint(-10, 10), 2, 2, i % 2 ? '#ffe14f' : '#ffffff');
  if (heal) for (let i = 0; i < 6; i++) F(92 + rint(-8, 8), 44 - ((f + i * 3) % 14), 1, 2, '#3fff7a');
  // VS-Schild
  F(68, 4, 24, 10, '#1a1030'); F(69, 5, 22, 8, '#ffd23f'); c.fillStyle = '#1a1030'; c.font = 'bold 7px monospace'; c.textBaseline = 'top'; c.fillText('VS', 74, 5.5);
  LCD_MODE = old;
}
setInterval(() => { try { if (S && S.ui && S.ui.tab === 'arena' && !document.hidden) drawRing(); } catch (e) { logErr('70:440', e); } }, 180);

// ===== Widerstand-Serie (Combo) & Finisher =====
function resistFoe(id) {
  const f = S.foes.find(x => x.id === id); if (!f || f.defeated || f.addict) return; const k = dkey(); const p = S.pet;
  if (f.lastHit === k) {
    const rc = f.resRc && f.resRc.d === k ? f.resRc : {d: k, dmg: 10, xp: 8, bond: 0, pid: null, prevHit: (f.rs || 1) > 1 ? kAdd(k, -1) : null, prevRs: Math.max(0, (f.rs || 1) - 1)}; // Fallback: auch ohne gespeicherten Beleg rückgängig machbar
    f.hp = Math.min(f.maxHp, f.hp + rc.dmg); if (petLive(p) && p.id === rc.pid) { xpAdjust(p, -rc.xp); p.bond = Math.max(0, (p.bond || 0) - rc.bond); }
    f.lastHit = rc.prevHit || null; f.rs = rc.prevRs || 0; f.resRc = null; S.stats.resists = Math.max(0, S.stats.resists - 1); track('resist_undo', {foe: f.name}); sfx('sel');
    toast(`↩ Widerstanden zurückgenommen · −${rc.xp} XP`); afterChange(); return;
  }
  const prevHit = f.lastHit || null, prevRs = f.rs || 0; f.rs = prevHit === kAdd(k, -1) ? prevRs + 1 : 1; f.lastHit = k;
  const combo = 1 + Math.min(f.rs - 1, 5) * 0.2; const fin = f.hp <= f.maxHp * 0.25 ? 2 : 1;
  const dmg = Math.round((10 + (petLive(p) ? p.stage * 2 + traitLv(p.traits[f.cat]) * 2 : 0)) * combo * fin); S.stats.resists++; track('resist', {foe: f.name, dmg});
  foeHitUntil = now() + 900; sfx('hit'); setTimeout(() => sfx('boss'), 300); const real = damageFoe(f, dmg, 'resist'); const xp = gainXP(8 + Math.min(f.rs - 1, 5) * 2); const b0 = p ? p.bond || 0 : 0; addBond(1);
  f.resRc = f.defeated ? null : {d: k, dmg: real, xp, bond: p ? (p.bond || 0) - b0 : 0, pid: p && p.id, prevHit, prevRs};
  const extra = [f.rs > 1 ? `🔥 ${f.rs}-Tage-Combo ×${combo.toFixed(1)}` : '', fin > 1 ? '💥 Letzter-Schlag-Bonus ×2' : ''].filter(Boolean).join(' · ');
  toast(`<b>WIDERSTANDEN!</b> −${real} HP · +${xp} XP${extra ? '<br><small>' + extra + '</small>' : ''}${f.defeated ? '' : '<br><small>Verklickt? Nochmal tippen nimmt es zurück.</small>'}`); afterChange();
}
function foeTactic(f) { if (f.defeated) return ''; const pct = f.hp / f.maxHp; const rs = f.lastHit === dkey() || f.lastHit === kAdd(dkey(), -1) ? (f.rs || 0) : 0;
  if (pct <= 0.25) return '<span class="ftac fin">Angeschlagen – Widerstand macht doppelten Schaden</span>';
  if (rs > 1) return `<span class="ftac cmb">${rs}-Tage-Combo · +${Math.min(rs - 1, 5) * 20} % Schaden</span>`;
  if (f.lastHit && f.lastHit < kAdd(dkey(), -2)) return '<span class="ftac idle">Wird übermütig – zeig ihm heute, wer der Boss ist</span>';
  return ''; }

// ===== SOS-Werkzeugkasten =====
const SOS_DISTRACT = ['Trink ein großes Glas Wasser – ganz langsam.', 'Mach 15 Kniebeugen. Jetzt!', 'Putz dir die Zähne.', 'Geh 5 Minuten um den Block.', 'Kalt Hände und Gesicht waschen.', 'Kau einen Kaugummi oder iss eine Karotte.', 'Leg dein Lieblingslied auf und sing mit.', 'Räum genau 10 Dinge weg.', 'Schreib einer Person: „Hast du kurz Zeit?“', 'Mach 20 Hampelmänner.', 'Dusch kurz – am Ende 10 Sekunden kalt.', 'Spiel eine Runde Monster-Snake.', 'Zeichne etwas auf einen Zettel.', 'Stell dich ans offene Fenster und zähl 10 Atemzüge.', 'Streichle dein Pixelmonster 10×.'];
let _sosFoe = null;
function sosStart(fid) {
  if (fid !== '__back') _sosFoe = typeof fid === 'string' && S.foes.some(x => x.id === fid) ? fid : null; const SF = _sosFoe && S.foes.find(x => x.id === _sosFoe);
  audio(); if (fid !== '__back') track('craving', {start: 1, foe: SF ? SF.name : ''}); const name = S.pet && S.pet.name ? esc(S.pet.name) : 'Dein Pixelmonster';
  const ads = S.foes.filter(f => f.addict && f.cost); const saved = ads.reduce((a, f) => a + f.cost * addictTotal(f), 0);
  const reasons = S.sosReasons || [];
  const T = (id, ic, t, d, col) => `<button class="sostool" data-sost="${id}" style="--tc:${col}"><span>${ic}</span><b>${t}</b><small>${d}</small></button>`;
  const html = `<div class="soshero">${S.pet && S.pet.stage > 0 && !S.pet.dead ? icPet(S.pet, 64) : ''}<div><b>Ein Drang ist wie eine Welle.</b><br>Er wird stärker, erreicht den Gipfel – und ebbt nach ein paar Minuten ab. ${name} hält mit dir durch.</div></div>
    ${SF ? `<div class="sosfoe">${icFoe(SF.look, 36)}<span>Drang gegen <b>${esc(SF.name)}</b> – wenn du ihn besiegst, zählt das für diesen Boss.</span></div>` : ''}${reasons.length ? `<div class="sosreasons"><small>DEINE GRÜNDE</small>${reasons.map(r => `<span>💜 ${esc(r)}</span>`).join('')}</div>` : ''}
    <div class="sosgrid">${T('breath', '🫁', 'Atemübung', '3 Minuten ganz ruhig atmen', '#5ce1e6').replace('class="sostool"', 'class="sostool wide"')}${T('fight', '💥', 'Monster-Kampf', 'Hau den Drang weg!', '#ff3d6e')}${T('ground', '🖐', '5-4-3-2-1', 'Zurück ins Hier', '#58d26b')}${T('dice', '🎲', 'Ablenk-Würfel', 'Eine Sache, sofort', '#ffd23f')}${T('why', '💜', 'Meine Gründe', reasons.length ? reasons.length + ' gespeichert' : 'Warum du das machst', '#b79bff')}</div>
    ${saved ? `<div class="sossave">💶 Du hast schon <b>${fmtEUR(saved)}</b> gespart. Nicht aufgeben!</div>` : ''}
    <p class="hint">Im Notfall oder wenn es dir richtig schlecht geht: Telefonseelsorge 0800 111 0 111 (kostenlos, rund um die Uhr).</p>`;
  const body = openModal('SOS – Du schaffst das!', html, () => { clearInterval(sosTimer); }); readable(body);
  body.querySelectorAll('[data-sost]').forEach(b => b.onclick = () => { sfx('sel'); ({breath: sosBreath, fight: sosFight, ground: sosGround, dice: sosDice, why: sosWhy})[b.dataset.sost](); });
}
const sosBack = () => `<button class="btn sm" id="sosback">‹ Werkzeugkasten</button>`;
function sosBindBack(body) { const b = $('#sosback', body); if (b) b.onclick = () => { clearInterval(sosTimer); bgMusic(); sosStart('__back'); }; }
/* v3.282 (Andi): „Atemübung“ als ruhige Vollbild-Ansicht (wie der Bildschirmschoner) statt Fenster; Drang-Surfen entfernt.
   Takt: 4 s ein, 6 s aus (≈ 6 Atemzüge pro Minute – langsames Atmen mit längerem Ausatmen beruhigt; vorher 4/4 = zu schnell).
   Weicher, langsam atmender Kreis, kaum Text, kein Blinken. Tippen auf „Fertig“ oder ✕ beendet; nach 3 Minuten automatisch geschafft. */
const BREATH_IN = 4, BREATH_OUT = 6, BREATH_LEN = 180;
function sosBreath() {
  clearInterval(sosTimer); closeModal(); const old = document.getElementById('breathfs'); if (old) old.remove();
  const name = S.pet && S.pet.name ? S.pet.name : 'Dein Pixelmonster';
  const fs = document.createElement('div'); fs.id = 'breathfs'; fs.setAttribute('role', 'dialog'); fs.setAttribute('aria-label', 'Atemübung');
  fs.innerHTML = `<button class="bfx" id="bfx" aria-label="Beenden">✕</button><div class="bfstars"></div><div class="bfwrap"><div class="bfring"></div><div class="bfcirc" id="bfc"></div><div class="bftxt" id="bft">Einatmen</div></div>
    <div class="bftip" id="bftip">${esc(SOS_TIPS[0].replace('{name}', name))}</div><div class="bftime" id="bftm">3:00</div><button class="bfdone" id="bfdone">Geschafft</button>`;
  document.body.appendChild(fs); document.body.classList.add('breathing'); playMusic('calm');
  const c = $('#bfc', fs), tx = $('#bft', fs); let left = BREATH_LEN, ti = 0, phT = 0;
  const setPh = inh => { c.style.transitionDuration = (inh ? BREATH_IN : BREATH_OUT) + 's'; c.classList.toggle('in', inh); tx.classList.remove('show'); setTimeout(() => { tx.textContent = inh ? 'Einatmen' : 'Ausatmen'; tx.classList.add('show'); }, 250); };
  const end = done => { clearInterval(sosTimer); clearTimeout(phT); fs.classList.add('out'); document.body.classList.remove('breathing'); setTimeout(() => fs.remove(), 600); if (done) sosDone(); else { bgMusic(); sosStart('__back'); } };
  const loop = inh => { setPh(inh); phT = setTimeout(() => { if (fs.isConnected) loop(!inh); }, (inh ? BREATH_IN : BREATH_OUT) * 1000); };
  requestAnimationFrame(() => loop(true));
  sosTimer = setInterval(() => { if (!fs.isConnected) return clearInterval(sosTimer); left--; $('#bftm', fs).textContent = Math.floor(Math.max(0, left) / 60) + ':' + pad(Math.max(0, left) % 60);
    if (left % 20 === 0) { ti = (ti + 1) % SOS_TIPS.length; const tp = $('#bftip', fs); tp.classList.remove('show'); setTimeout(() => { tp.textContent = SOS_TIPS[ti].replace('{name}', name); tp.classList.add('show'); }, 600); }
    if (left <= 0) end(true); }, 1000);
  $('#bfdone', fs).onclick = () => end(true); $('#bfx', fs).onclick = () => end(false);
  setTimeout(() => { const tp = $('#bftip', fs); if (tp) tp.classList.add('show'); }, 400);
}
/* v3.82: Der Kampf richtet sich nach deinen Gegnern. Aus einem Boss heraus gegen genau diesen, sonst gegen deine aktiven Gegner
   (bei mehreren mit kurzer Auswahl) und ohne Gegner gegen den inneren Schweinehund. */
let _sosDog = false;
const SOS_DOG = {id: '__hund', look: 'hund', name: 'Innerer Schweinehund', virtual: true};
function sosFightPick(pool) {
  const dog = !pool.some(f => f.fid === 'hund');
  const body = openModal('SOS – Gegen wen?', `${sosBack()}<p class="center muted">Gegen wen willst du kämpfen? Ein Sieg zählt für den gewählten Gegner.</p><div class="foepick">${pool.map(f => `<button data-fpk="${f.id}">${icFoe(f.look, 56)}<b>${esc(f.name)}</b><small>${f.addict ? 'Sucht-Monster' : 'Gewohnheits-Boss'}</small></button>`).join('')}${dog ? `<button data-fpk="__hund">${icFoe('hund', 56)}<b>Innerer Schweinehund</b><small>Gegen die Bequemlichkeit</small></button>` : ''}</div>`);
  readable(body); sosBindBack(body);
  body.querySelectorAll('[data-fpk]').forEach(b => b.onclick = () => { sfx('sel'); sosFight(b.dataset.fpk); });
}
function sosFight(pick) {
  if (typeof pick !== 'string') pick = '';
  const pool = S.foes.filter(f => !f.defeated);
  let fo = pick === '__hund' ? SOS_DOG : pool.find(f => f.id === pick);
  if (!fo) {
    const pre = _sosFoe && pool.find(f => f.id === _sosFoe);
    if (pre) fo = pre; else if (!pool.length) fo = SOS_DOG; else if (pool.length === 1) fo = pool[0]; else return sosFightPick(pool);
  }
  const again = fo.virtual ? '__hund' : fo.id;
  let hits = 0, left = 15, done = false; const need = 30;
  const body = openModal('SOS – Monster-Kampf', `${sosBack()}<p class="center muted">Tippe so schnell du kannst auf <b>${esc(fo.name)}</b>! ${need} Treffer in 15 Sekunden.</p><button class="fightbox" id="fightbtn"><canvas data-foe="${fo.look}|0" width="96" height="96"></canvas><span id="fhp"></span></button><div class="center bigtxt" id="ftm">15</div>`, () => clearInterval(sosTimer)); readable(body); sosBindBack(body);
  const upd = () => { $('#fhp', body).innerHTML = `<i style="width:${Math.max(0, 100 - hits / need * 100)}%"></i>`; }; upd();
  const end = win => { if (done) return; done = true; clearInterval(sosTimer); if (win) { sfx('fanfare'); if (fo.virtual) _sosDog = !S.foes.some(x => x.fid === 'hund'); else _sosFoe = fo.id; sosDone('💥 Drang k.o. geschlagen!'); } else { const b = $('#fightbtn', body); if (b) b.insertAdjacentHTML('afterend', '<p class="center">Knapp! Der Drang ist trotzdem schwächer geworden. <button class="btn sm" id="fagain">Nochmal</button></p>'); const a = $('#fagain', body); if (a) a.onclick = () => sosFight(again); } };
  $('#fightbtn', body).onclick = () => { if (done) return; hits++; sfx('hit'); const b = $('#fightbtn', body); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); upd(); if (hits >= need) end(true); };
  clearInterval(sosTimer); sosTimer = setInterval(() => { left--; const t = $('#ftm'); if (!t) return clearInterval(sosTimer); t.textContent = Math.max(0, left); if (left <= 0) end(false); }, 1000);
}
function sosGround() {
  const steps = [['👀', 5, 'Dinge, die du SIEHST'], ['✋', 4, 'Dinge, die du FÜHLST'], ['👂', 3, 'Dinge, die du HÖRST'], ['👃', 2, 'Dinge, die du RIECHST'], ['👅', 1, 'Ding, das du SCHMECKST']]; let i = 0, n = 0;
  const draw = () => { const [ic, c, t] = steps[i]; const body = openModal('SOS – 5-4-3-2-1', `${sosBack()}<div class="grnd"><span>${ic}</span><b>${c} ${t}</b><div class="grdots">${Array.from({length: c}, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div><p class="muted">Benenne sie still oder laut. Tippe für jedes eins.</p><button class="btn pri" id="grtap" style="width:100%">✓ Eins gefunden</button></div><div class="grprog">${steps.map((s, k) => `<i class="${k < i ? 'on' : k === i ? 'cur' : ''}"></i>`).join('')}</div>`); readable(body); sosBindBack(body);
    $('#grtap', body).onclick = () => { n++; sfx('sel'); if (n >= c) { i++; n = 0; if (i >= steps.length) return sosDone('🖐 Du bist wieder im Hier und Jetzt.'); } draw(); }; };
  draw();
}
function sosDice() {
  const roll = () => SOS_DISTRACT[rint(0, SOS_DISTRACT.length - 1)]; let cur = roll();
  const draw = (anim) => { const body = openModal('SOS – Ablenk-Würfel', `${sosBack()}<div class="dicebox ${anim ? 'roll' : ''}"><span>🎲</span><b>${esc(cur)}</b></div>${btnRow('<button class="btn grow" id="dre">🎲 Nochmal würfeln</button><button class="btn ok grow" id="sosdone">Erledigt!</button>')}`); readable(body); sosBindBack(body);
    $('#dre', body).onclick = () => { let next = roll(); while (next === cur) next = roll(); cur = next; sfx('sel'); draw(true); }; $('#sosdone', body).onclick = () => sosDone('🎲 Ablenkung geschafft – der Drang hat verloren.'); };
  draw(true);
}
function sosWhy() {
  S.sosReasons = S.sosReasons || [];
  const draw = () => { const body = openModal('SOS – Meine Gründe', `${sosBack()}<p class="muted">Warum willst du das schaffen? Deine Gründe erscheinen ab jetzt oben im SOS – genau dann, wenn du sie brauchst.</p>
    ${S.sosReasons.map((r, i) => `<div class="item"><span class="grow">💜 ${esc(r)}</span><button class="btn sm" data-rdel="${i}">✕</button></div>`).join('') || '<p class="hint">Noch keine Gründe. Beispiele: „Für meine Gesundheit“, „Ich will morgens fit sein“, „Für meine Familie“.</p>'}
    <div class="row mt" style="gap:6px"><input id="rin" maxlength="60" placeholder="Mein Grund …" class="grow"><button class="btn pri" id="radd">+</button></div>`); readable(body); sosBindBack(body);
    $('#radd', body).onclick = () => { const v = $('#rin', body).value.trim(); if (!v) return; S.sosReasons.push(v); save(); sfx('ok'); draw(); };
    body.querySelectorAll('[data-rdel]').forEach(b => b.onclick = () => { if (!b.dataset.sure) return sureBox(b, 'Diesen Grund löschen? Er landet im Papierkorb.', 'Ja, löschen'); const t = S.sosReasons.splice(+b.dataset.rdel, 1)[0]; if (t) trashPut('sos', t, {t}); save(); draw(); }); };
  draw();
}
function sosDone(title) {
  clearInterval(sosTimer); bgMusic(); S.stats.cravings++; const k = dkey(); if (S.sosDay !== k) { S.sosDay = k; S.sosN = 0; } let msg = title || 'Das Verlangen ist vorbei – und du hast gewonnen!'; let xp = 0;
  if ((S.sosN || 0) < 5) { S.sosN = (S.sosN || 0) + 1; xp = gainXP(15); if (S.pet && S.pet.traits) S.pet.traits.mind = (S.pet.traits.mind || 0) + 10; }
  const SF = _sosFoe && S.foes.find(x => x.id === _sosFoe); _sosFoe = null; if (SF) SF.sosWins = (SF.sosWins || 0) + 1; const dogOffer = _sosDog && !SF && !S.foes.some(x => x.fid === 'hund'); _sosDog = false;
  track('craving', {foe: SF ? SF.name : ''}); sfx('quest'); const hf = SF ? [] : S.foes.filter(f => !f.addict && !f.defeated && f.lastHit !== k);
  const autoRes = SF && !SF.addict && !SF.defeated && SF.lastHit !== k;
  const foeNote = SF ? `<p class="center">${SF.addict ? `Drang gegen <b>${esc(SF.name)}</b> besiegt – deine sauberen Tage laufen weiter.` : autoRes ? `Zählt als <b>Widerstanden</b> gegen ${esc(SF.name)}.` : `${esc(SF.name)}: heute schon widerstanden – der Sieg zählt trotzdem für deine Statistik.`}</p>` : '';
  const body = openModal('Verlangen besiegt!', `<div class="center">${S.pet && S.pet.stage > 0 ? icPet(S.pet, 96) : ''}<p class="bigtxt">${msg}</p>${xp ? `<p>+${xp} XP · Geist +10</p>` : '<p class="muted">Heute gab es schon genug SOS-XP – aber jeder Sieg zählt!</p>'}</div>
    ${foeNote}${hf.length ? `<p class="muted">Gehörte der Drang zu einem Gewohnheits-Boss? Dann tippe ihn an – er zählt als „Widerstanden“. Sonst einfach „Fertig“.</p><div class="row wrap" style="gap:6px">${hf.map(f => `<button class="btn sm ok" data-sres="${f.id}">⚔ ${esc(f.name)}</button>`).join('')}</div>` : ''}${dogOffer ? `<div class="panel" style="margin:10px 0 0;text-align:center">${icFoe('hund', 56)}<p style="margin:4px 0"><b>Der innere Schweinehund ist geschlagen!</b><br><small class="muted">Leg ihn als Boss an, dann zählen deine Siege künftig als Widerstand.</small></p><button class="btn ok" id="dogadd" style="width:100%">⚔ Als Boss anlegen (Sieg zählt als Widerstand)</button></div>` : ''}<button class="btn mt" id="sosend" style="width:100%">Fertig</button>`); readable(body);
  body.querySelectorAll('[data-sres]').forEach(b => b.onclick = () => { closeModal(); resistFoe(b.dataset.sres); }); $('#sosend', body).onclick = () => closeModal(); const da = $('#dogadd', body); if (da) da.onclick = () => { if (S.foes.some(x => x.fid === 'hund')) return; const H = FOE.hund, nf = {id: uid(), fid: 'hund', name: H.name, look: H.look, addict: false, d: H.d, created: now(), lvl: 1, cat: H.cat, maxHp: H.hp, hp: H.hp, defeated: false, lastHit: ''}; S.foes.push(nf); track('foe_add', {foe: nf.name}); sfx('boss'); save(); closeModal(); resistFoe(nf.id); }; if (autoRes) resistFoe(SF.id); else afterChange();
}

// ===== v2.70: Münzwurf & Würfel =====
EV_NAMES.coinflip = 'Münzwurf'; EV_NAMES.diceroll = 'Würfelwurf';
function _pxc(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
// Münzseiten als Pixel-Art (40×40)
/* v3.282: Pixelmonster als goldene Münzprägung – Helligkeit → 4 Goldtöne, auf max. 26 px eingepasst, mittig in der Münze */
function coinPetGold(x) {
  const p = S.pet; if (!p || p.stage === 0 || p.dead) return false;
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); const old = LCD_MODE; LCD_MODE = false;
    const m = buildMonster(p.line, p.stage, {mood: 'happy', shiny: false, frame: 0, look: p.look}); drawPet(c, m, 32, 58 - m.geo.bottom, {}, 0); LCD_MODE = old;
    const d = c.getImageData(0, 0, 64, 64).data; let x0 = 64, y0 = 64, x1 = -1, y1 = -1;
    for (let yy = 0; yy < 64; yy++) for (let xx = 0; xx < 64; xx++) if (d[(yy * 64 + xx) * 4 + 3] > 40) { x0 = Math.min(x0, xx); y0 = Math.min(y0, yy); x1 = Math.max(x1, xx); y1 = Math.max(y1, yy); }
    if (x1 < 0) return false; const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(1, 26 / Math.max(w, h)), W = Math.round(w * k), H = Math.round(h * k), ox = Math.round(20 - W / 2), oy = Math.round(20 - H / 2);
    const GOLD = ['#6a3e00', '#a86e00', '#e0a21a', '#ffe58a'];
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const sx = x0 + Math.floor(xx / k), sy = y0 + Math.floor(yy / k), i = (sy * 64 + sx) * 4; if (d[i + 3] <= 40) continue;
      const L = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; x.fillStyle = GOLD[L < .22 ? 0 : L < .45 ? 1 : L < .72 ? 2 : 3]; x.fillRect(ox + xx, oy + yy, 1, 1); }
    return true;
  } catch (e) { logErr('coin:pet', e); return false; }
}
function coinFace(side) {
  const [c, x] = _pxc(40, 40); const P = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  for (let yy = 0; yy < 40; yy++) for (let xx = 0; xx < 40; xx++) { const d = Math.hypot(xx - 19.5, yy - 19.5); if (d > 19.6) continue; let col = d > 18 ? '#8a5a00' : d > 16.4 ? '#ffd23f' : d > 15.2 ? '#c98a00' : '#ffc21a'; if (d <= 15.2 && (xx + yy) % 7 === 0 && d > 12) col = '#ffd84f'; if (d <= 15.2 && xx < 16 && yy < 14 && d > 6) col = '#ffe58a'; P(xx, yy, 1, 1, col); }
  for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; P(Math.round(19.5 + Math.cos(t) * 17.2), Math.round(19.5 + Math.sin(t) * 17.2), 1, 1, '#fff3a0'); }
  if (side === 'k' && coinPetGold(x)) { /* v3.282 (Andi): KOPF = dein aktuelles Pixelmonster, golden geprägt */ }
  else if (side === 'k') { // KOPF (ohne Pixelmonster): grinsendes Gesicht mit Sonnenbrille und Zunge
    P(10, 14, 9, 5, '#1a1030'); P(21, 14, 9, 5, '#1a1030'); P(19, 15, 2, 1, '#1a1030'); P(11, 15, 3, 1, '#5ce1e6'); P(22, 15, 3, 1, '#5ce1e6');
    P(8, 13, 2, 2, '#1a1030'); P(30, 13, 2, 2, '#1a1030');
    P(12, 24, 16, 2, '#7a4a00'); P(10, 22, 2, 2, '#7a4a00'); P(28, 22, 2, 2, '#7a4a00'); P(14, 26, 12, 2, '#7a4a00'); P(17, 26, 6, 4, '#ff5c7a'); P(19, 27, 2, 3, '#d63a5a');
    P(8, 21, 3, 2, '#ff9a5a'); P(29, 21, 3, 2, '#ff9a5a'); P(17, 6, 6, 2, '#c98a00'); P(19, 4, 2, 2, '#c98a00');
  } else { // ZAHL: große 1 mit Sternen und Lorbeer
    P(18, 8, 5, 22, '#8a5a00'); P(15, 10, 3, 3, '#8a5a00'); P(14, 28, 13, 3, '#8a5a00'); P(19, 9, 3, 20, '#ffe58a');
    [[8, 10], [30, 10], [7, 26], [31, 26]].forEach(([a, b]) => { P(a, b - 1, 1, 3, '#fff3a0'); P(a - 1, b, 3, 1, '#fff3a0'); });
    for (let i = 0; i < 5; i++) { P(9 + i, 31 - i * 2, 2, 1, '#3fa83a'); P(29 - i, 31 - i * 2, 2, 1, '#3fa83a'); }
  }
  return c;
}
function coinModal() {
  S.stats.coinK = S.stats.coinK || 0; S.stats.coinZ = S.stats.coinZ || 0; let busy = false, last = null;
  const body = openModal('Münzwurf', `<p class="muted">Kopf oder Zahl? Tippe auf die Münze oder den Knopf.</p><div class="coinstage"><canvas id="coincv" width="80" height="96"></canvas></div><div class="coinres" id="coinres">&nbsp;</div>
    <div class="row" style="gap:6px"><button class="btn sm grow ${'' }" data-guess="k">Ich sage KOPF</button><button class="btn sm grow" data-guess="z">Ich sage ZAHL</button></div><button class="btn pri mt" id="coingo" style="width:100%">🪙 Werfen!</button><p class="hint center" id="coinst">Bisher: ${S.stats.coinK}× Kopf · ${S.stats.coinZ}× Zahl</p>`);
  themeSheet('play'); const cv = $('#coincv', body), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; const FK = coinFace('k'), FZ = coinFace('z'); let guess = '';
  const draw = (ang, hy, face) => { x.clearRect(0, 0, 80, 96); const sh = Math.max(6, 18 - hy / 3); x.fillStyle = 'rgba(26,16,48,.35)'; x.fillRect(40 - sh, 88, sh * 2, 3);
    const sy = Math.cos(ang), cy = 66 - hy; const h = Math.max(2, Math.round(Math.abs(sy) * 40)); const img = sy >= 0 ? face[0] : face[1];
    x.drawImage(img, 20, Math.round(cy - h / 2), 40, h);
    if (Math.abs(sy) < 0.15) { x.fillStyle = '#c98a00'; x.fillRect(20, cy - 2, 40, 4); x.fillStyle = '#ffd23f'; x.fillRect(20, cy - 2, 40, 1); } };
  draw(0, 0, [FK, FZ]);
  const flip = () => { if (busy) return; busy = true; audio(); const res = Math.random() < 0.5 ? 'k' : 'z'; const turns = 6 + rint(0, 3); const endA = turns * Math.PI * 2 + (res === 'k' ? 0 : Math.PI); const t0 = performance.now(), D = 1500; $('#coinres', body).innerHTML = '&nbsp;'; sfx('jump');
    const step = t => { const k = Math.min(1, (t - t0) / D); const e = 1 - Math.pow(1 - k, 3); const hy = k < 1 ? Math.sin(k * Math.PI) * 58 : 0; draw(endA * e, hy, [FK, FZ]);
      if (k < 1 && document.body.contains(cv)) return requestAnimationFrame(step);
      let b = 0; const bounce = () => { b++; draw(endA, [6, 0, 2, 0][b - 1] || 0, [FK, FZ]); if (b < 4) setTimeout(bounce, 70); };
      bounce(); sfx('coin'); res === 'k' ? S.stats.coinK++ : S.stats.coinZ++; last = res; busy = false; track('coinflip', {res});
      const won = guess ? guess === res : null; $('#coinres', body).innerHTML = `<b>${res === 'k' ? '😎 KOPF!' : '⭐ ZAHL!'}</b>${won === null ? '' : won ? ' <span class="ok">Richtig geraten!</span>' : ' <span class="bad">Daneben!</span>'}`;
      if (won && S.pet && !S.pet.dead && S.pet.stage > 0) S.pet.st.fun = clamp(S.pet.st.fun + 3, 0, 100);
      $('#coinst', body).textContent = `Bisher: ${S.stats.coinK}× Kopf · ${S.stats.coinZ}× Zahl`; save(); };
    requestAnimationFrame(step); };
  $('#coingo', body).onclick = flip; cv.onclick = flip;
  body.querySelectorAll('[data-guess]').forEach(b => b.onclick = () => { guess = b.dataset.guess; body.querySelectorAll('[data-guess]').forEach(o => o.classList.toggle('pri', o === b)); sfx('sel'); flip(); });
}
// --- 3D-Pixelwürfel ---
const DIE_FACES = [[[0, 0, 1], 1], [[0, 0, -1], 6], [[1, 0, 0], 3], [[-1, 0, 0], 4], [[0, -1, 0], 2], [[0, 1, 0], 5]];
const PIPS = {1: [[0, 0]], 2: [[-.5, -.5], [.5, .5]], 3: [[-.5, -.5], [0, 0], [.5, .5]], 4: [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5]], 5: [[-.5, -.5], [.5, -.5], [0, 0], [-.5, .5], [.5, .5]], 6: [[-.5, -.55], [.5, -.55], [-.5, 0], [.5, 0], [-.5, .55], [.5, .55]]};
function rot(v, ax, ay, tx, ty) { let [x, y, z] = v; let c = Math.cos(ax), s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(ay); s = Math.sin(ay); [x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(tx); s = Math.sin(tx); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(ty); s = Math.sin(ty); [x, z] = [x * c + z * s, -x * s + z * c]; return [x, y, z]; }
const rz = (v, a) => { if (!a) return v; const c = Math.cos(a), s = Math.sin(a); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; };
// Grundlage: die gewürfelte Zahl liegt OBEN (zeigt nach oben), nicht zum Betrachter
const DIE_BASE = (() => { const m = {}; for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const az = k * Math.PI / 2, ax = i * Math.PI / 2, ay = j * Math.PI / 2; DIE_FACES.forEach(([n, v]) => { const r = rot(rz(n, az), ax, ay, 0, 0); if (r[1] < -0.9 && !m[v]) m[v] = [ax, ay, az]; }); } return m; })();
function drawDie(x, cx, cy, size, ax, ay, tx, ty, col, az = 0) {
  const faces = DIE_FACES.map(([n, v]) => { const nn = rot(rz(n, az), ax, ay, tx, ty); return {n, v, nn}; }).filter(f => f.nn[2] > 0.02).sort((a, b) => a.nn[2] - b.nn[2]);
  const P3 = p => { const r = rot(rz(p, az), ax, ay, tx, ty); return [cx + r[0] * size, cy + r[1] * size]; };
  faces.forEach(f => { const [nx, ny, nz] = f.n; const u = nx ? [0, 1, 0] : [1, 0, 0]; const w = nz ? [0, 1, 0] : (nx ? [0, 0, 1] : [0, 0, 1]); const vv = nz ? [0, 1, 0] : w;
    const uu = nz ? [1, 0, 0] : u; const corner = (a, b) => [nx + uu[0] * a + vv[0] * b, ny + uu[1] * a + vv[1] * b, nz + uu[2] * a + vv[2] * b];
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P3(corner(a * 0.92, b * 0.92)));
    const light = 0.55 + 0.45 * f.nn[2] - 0.15 * f.nn[1]; const base = col; x.fillStyle = shade(base, (light - 1) * 0.9);
    x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); x.strokeStyle = '#1a1030'; x.lineWidth = 1; x.stroke();
    PIPS[f.v].forEach(([a, b]) => { const [px, py] = P3(corner(a * 0.92, b * 0.92)); const r = Math.max(2, Math.round(size * 0.2 * Math.max(.55, f.nn[2]))); x.fillStyle = f.v === 1 ? '#e02020' : '#1a1030'; x.fillRect(Math.round(px - r / 2), Math.round(py - r / 2), r, r); }); });
}
function diceModal() {
  S.stats.diceN = S.stats.diceN || 0; let n = S.ui.diceN || 1, busy = false; const COLS = ['#ffffff', '#ff7ab8', '#5ce1e6', '#ffd23f'];
  const col = COLS[0]; /* v3.282 (Andi): Würfelfarbe-Auswahl entfernt – immer weiß */
  const body = openModal('Würfeln', `<div class="row" style="gap:6px;margin-bottom:6px"><div class="seg grow">${[1, 2].map(k => `<button data-dn="${k}" class="${n === k ? 'on' : ''}">${k} Würfel</button>`).join('')}</div></div>
    <div class="dicestage"><canvas id="dicecv" width="128" height="80"></canvas></div><div class="coinres" id="diceres">Tippe zum Würfeln!</div><button class="btn pri mt" id="dicego" style="width:100%">🎲 Würfeln!</button><p class="hint center" id="dicest">${S.stats.diceN} Würfe bisher</p>`);
  themeSheet('play'); const cv = $('#dicecv', body), x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
  const pos = () => n === 1 ? [64] : [42, 86]; let state = pos().map(() => ({ax: -0.5, ay: 0.6, v: rint(1, 6)}));
  const frame = (list, hy) => { x.clearRect(0, 0, 128, 80); x.fillStyle = '#2c1b52'; x.fillRect(0, 66, 128, 14); x.fillStyle = '#3a2a6a'; for (let i = 0; i < 128; i += 8) x.fillRect(i, 66, 4, 1);
    pos().forEach((px, i) => { const s = list[i]; const y = 42 - (hy[i] || 0); x.fillStyle = 'rgba(0,0,0,.35)'; const sw = Math.max(8, 16 - (hy[i] || 0) / 3); x.fillRect(px - sw, 68, sw * 2, 3); drawDie(x, px, y, n === 1 ? 17 : 14, s.ax, s.ay, -0.42, 0.55, col, s.az || 0); }); };
  const rest = list => list.map(s => { const [bx, by, bz] = DIE_BASE[s.v]; return {ax: bx, ay: by, az: bz}; });
  frame(rest(state), []);
  const roll = () => { if (busy) return; busy = true; audio(); const res = pos().map(() => rint(1, 6)); const D = 1300, t0 = performance.now(); const spin = res.map(() => [rint(3, 5) * Math.PI * 2 * (Math.random() < .5 ? 1 : -1), rint(3, 5) * Math.PI * 2 * (Math.random() < .5 ? 1 : -1)]); sfx('jump');
    const step = t => { const k = Math.min(1, (t - t0) / D); const e = 1 - Math.pow(1 - k, 3); const hy = res.map((_, i) => { const b = Math.abs(Math.sin(k * Math.PI * 3 + i)) * 30 * (1 - k); return b; });
      const cur = res.map((v, i) => { const [bx, by, bz] = DIE_BASE[v]; return {ax: bx + spin[i][0] * (1 - e), ay: by + spin[i][1] * (1 - e), az: bz}; }); frame(cur, hy);
      if (k > 0.2 && k < 0.9 && Math.random() < 0.18) sfx('sel');
      if (k < 1 && document.body.contains(cv)) return requestAnimationFrame(step);
      busy = false; state = res.map(v => ({v})); S.stats.diceN++; track('diceroll', {res: res.join('+')}); sfx('coin'); const sum = res.reduce((a, b) => a + b, 0);
      $('#diceres', body).innerHTML = `<b>${res.map(v => '⚀⚁⚂⚃⚄⚅'[v - 1]).join(' ')} ${n > 1 ? '= ' + sum : res[0]}</b>${n > 1 && res[0] === res[1] ? ' <span class="ok">PASCH!</span>' : res.every(v => v === 6) ? ' <span class="ok">SECHS!</span>' : ''}`;
      $('#dicest', body).textContent = `${S.stats.diceN} Würfe bisher`; save(); };
    requestAnimationFrame(step); };
  $('#dicego', body).onclick = roll; cv.onclick = roll;
  body.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => { S.ui.diceN = +b.dataset.dn; save(); diceModal(); });
}

