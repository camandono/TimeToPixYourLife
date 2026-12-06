/* ================= ARENA-RUNDENKAMPF (Update 5) =================
 * Macht aus dem Vollbild-Kampf (45-arena-kampf.js) einen rundenbasierten Kampf mit Menü:
 *   ANGRIFF (Schadens-Fähigkeiten) · FÄHIGKEIT (Heilung/Unterstützung) · ITEM (echte Items aus dem Rucksack).
 * Daten (Fähigkeiten, Status, Boss-Sets, Item-Regeln): 45-arena-moves.js.
 * Eingehängt in 45-arena-kampf.js: akFight → rkStart · akStep → rkStep · akDraw → rkDraw · akAtk (default) → rkFx.
 * Regeln:
 *  - Die HP-Werte des Kampfes sind eigene Kampf-Werte. Die Gewohnheits-HP (f.hp/f.defeated) und Clean-Tage bleiben UNVERÄNDERT.
 *  - Dein Pixelmonster fällt nie unter 1 HP. Bei 1 HP kommen drei Freunde (S.friends, sonst zufällig) und besiegen den Gegner per Kamehameha.
 *  - Items: nur aus dem vorhandenen Inventar (S.inv für Verbrauchsgüter, S.owned für Spielzeug). Verbrauchsgüter werden abgezogen,
 *    gratis Essen (free) und Spielzeug werden nie verbraucht (Spielzeug: 1× pro Kampf). Spielzeug-Pausen (p.toyCd) bleiben unberührt.
 *  - Belohnung: 1× pro Tag und Gegner Münzen (f.rkWinDay), sonst keine Änderung am Spielstand. */
const RK_FXCFG = {schlag: {dur: 950, imp: .4}, heil: {dur: 1300, imp: .5}, aura: {dur: 1300, imp: .5}, gift: {dur: 1400, imp: .45}, wirr: {dur: 1300, imp: .45}, schwach: {dur: 1200, imp: .45}};
const rkPN = () => String((S.pet && S.pet.name) || 'Pixelmon');
const rkFoeName = A => String(A.foe.name);
const rkIsBoss = f => !f.dummy && !!(f.addict || (f.maxHp || 0) >= 200 || (f.lvl || 1) > 1);
const rkName = (A, who) => who === 'pet' ? rkPN() : rkFoeName(A);

/* ---------- Werte aus den vorhandenen Eigenschaften (CATS: fit=STR, health=VIT, food=AUS, mind=WEI, crea=FAN, learn=INT, social=EMP, home=ORD) ---------- */
function rkPetStats(p) {
  const st = clamp(p.stage || 1, 1, 10), T = k => traitLv((p.traits || {})[k]);
  return {max: Math.round(70 + st * 14 + T('health') * 8 + T('food') * 4), atk: 6 + st * 1.5 + T('fit') * 1.2 + T('crea') * .8,
    def: 4 + st * 1.2 + T('health') * 1.2 + T('home') * .8, heal: 1 + T('social') * .04, luck: T('learn') * 2, crit: .06 + T('mind') * .01};
}
function rkFoeStats(f) {
  const lvl = f.lvl || 1, boss = rkIsBoss(f);
  return {max: f.addict ? 200 + (f.tier || 0) * 25 : clamp(Math.round(f.maxHp || 150), 60, 600), atk: 7 + (lvl - 1) * 3 + (boss ? 5 : 0), def: 6 + (lvl - 1) * 2 + (boss ? 4 : 0)};
}
/* v3.355 (Sammelauftrag A5/A6): Attacken-Set mit 4 Plätzen. Wählbar sind die Rassen-Attacken bis zur aktuellen Stufe und die in der
   Kampfschule gelernten (atkArenaMoves, 61-kampfschule.js). Der Pixel-Rempler ist immer zusätzlich dabei. Gespeichert in p.rkSet (IDs). */
const RK_SET_N = 4;
function rkAvailMoves(p) { if (!p) return []; return (RK_MOVES[p.line] || []).filter(m => m.stage <= (p.stage || 1)).concat(typeof atkArenaMoves === 'function' ? atkArenaMoves(p) : []); }
function rkDefaultSet(p) { const L = rkAvailMoves(p), dmg = L.filter(m => m.type === 'dmg').sort((a, b) => b.pow - a.pow), other = L.filter(m => m.type !== 'dmg').sort((a, b) => b.stage - a.stage);
  return dmg.slice(0, other.length ? 3 : 4).concat(other.slice(0, 1)).concat(dmg.slice(3)).slice(0, RK_SET_N).map(m => m.id); }
function rkSetIds(p) { const ok = new Set(rkAvailMoves(p).map(m => m.id)); const L = Array.isArray(p.rkSet) ? p.rkSet.filter(id => id && ok.has(id)) : null; return L && L.length ? L.slice(0, RK_SET_N) : rkDefaultSet(p); }
function rkSetMoves(p) { const A = rkAvailMoves(p); return rkSetIds(p).map(id => A.find(m => m.id === id)).filter(Boolean); }
function rkSetPut(p, slot, id) { const ids = rkSetIds(p); while (ids.length < RK_SET_N) ids.push(null); const j = ids.indexOf(id); if (j >= 0) ids[j] = ids[slot]; ids[slot] = id; p.rkSet = ids.filter(Boolean); save(); }
function rkPetMoves(p) { return RK_MOVES._all.concat(rkSetMoves(p)); }
function rkBossMove(m, i) { const t = m[1] === 'heil' ? 'heal' : (m[2] > 0 ? 'dmg' : 'sup'); return {id: 'b' + i, name: m[0], anim: m[1], type: t, pow: m[2], cd: t === 'heal' ? 5 : t === 'sup' ? 3 : m[2] >= 20 ? 2 : 0, fx: m[3] || []}; }

/* ---------- Start ---------- */
function rkStart(A) {
  const p = S.pet, f = A.foe, ps = rkPetStats(p), fs = rkFoeStats(f), boss = rkIsBoss(f);
  A.btl = {ph: 'intro', max: {pet: ps.max, boss: fs.max}, hp: {pet: ps.max, boss: fs.max}, ps, fs, st: {pet: [], boss: []}, cd: {pet: {}, boss: {}}, used: {}, queue: [], round: 1, bphase: 1,
    log: [], boss, menu: null, t0: 0, gap: 0, finaleDone: false, nodaze: {pet: -9, boss: -9}};
  A.hp = {pet: 100, boss: 100}; A.over = null; A.turn = null; A.fx = [];
  A.ov.insertAdjacentHTML('beforeend', '<div class="rkm" id="rkm"><div class="rkmsg" id="rkmsg"></div><div class="rkbtns" id="rkbtns"></div></div>');
  rkSay(A, f.dummy ? `Trainingspuppe: Probiere deine Attacken aus. Sie wehrt sich nicht.` : `${rkFoeName(A)}${boss ? ' (BOSS)' : ''} fordert ${rkPN()} heraus!`); rkRender(A);
}
function rkSay(A, txt) { const B = A.btl; B.log.push(txt); if (B.log.length > 3) B.log.shift(); const m = document.getElementById('rkmsg'); if (m) m.textContent = B.log.slice(-2).join('\n'); }

/* ---------- Status ---------- */
const rkHas = (B, who, id) => B.st[who].some(s => s.id === id);
function rkMul(B, who, key) { let m = 1; B.st[who].forEach(s => { const v = RK_STATUS[s.id][key]; if (v) m *= v; }); return m; }
function rkAddSt(A, who, id, dur) {
  const B = A.btl, list = B.st[who], d = RK_STATUS[id]; if (!d) return false;
  if (id === 'daze') { if (B.round - B.nodaze[who] < 3) return false; B.nodaze[who] = B.round; }
  if (id === 'buff') B.st[who] = list.filter(s => s.id !== 'debuff'); if (id === 'debuff') B.st[who] = list.filter(s => s.id !== 'buff');
  const e = B.st[who].find(s => s.id === id); if (e) e.t = Math.max(e.t, dur); else B.st[who].push({id, t: dur});
  rkSay(A, `${rkName(A, who)}: ${d.n}!`); return true;
}
function rkCleanse(A, who, only) {
  const B = A.btl, bad = only ? [only] : RK_BAD, n = B.st[who].length; B.st[who] = B.st[who].filter(s => !bad.includes(s.id));
  if (B.st[who].length < n) rkSay(A, `${rkName(A, who)} fühlt sich besser.`);
}
function rkFloat(A, who, txt, col, ts) { const P = akPos(A, who); A.fx.push({x: P.x, y: P.y - AK_ATK_SCALE * 16, t0: ts, txt, col}); }
function rkHeal(A, who, amt, ts) { const B = A.btl; amt = Math.max(1, Math.round(amt)); const before = B.hp[who]; B.hp[who] = Math.min(B.max[who], B.hp[who] + amt); const real = B.hp[who] - before; if (real > 0) { rkFloat(A, who, '+' + real, '#6dff95', ts); } return real; }
function rkHurt(A, who, dmg, ts) { const B = A.btl; B.hp[who] = Math.max(who === 'pet' ? 1 : 0, B.hp[who] - dmg); A.hurt = {who, t0: ts}; rkFloat(A, who, '-' + dmg, who === 'boss' ? '#ffe14f' : '#ff6a6a', ts); }

/* Effekt-Zeichenfolgen: 'f:poison:70:3' (Gegner) · 's:regen:100:3' (selbst) · 's:cleanse[:status]' · 'h:30' (Heilung in % Max-HP) · 'd:25' (fester Schaden) */
function rkFxRun(A, user, str, ts) {
  const B = A.btl, opp = user === 'pet' ? 'boss' : 'pet', q = str.split(':'), k = q[0];
  if (k === 'h') return rkHeal(A, user, B.max[user] * (+q[1] || 0) / 100 * (user === 'pet' ? B.ps.heal : 1), ts);
  if (k === 'd') { const d = Math.round(+q[1] || 0); rkHurt(A, opp, d, ts); A.shake = ts + 420; sfx('hit'); return; }
  const who = k === 'f' ? opp : user; if (q[1] === 'cleanse') return rkCleanse(A, who, q[2]);
  const chance = (+q[2] || 100) + (user === 'pet' && k === 'f' ? B.ps.luck : 0);
  if (Math.random() * 100 < chance) rkAddSt(A, who, q[1], +q[3] || 3);
}
function rkDamage(A, user, pow, ts) {
  const B = A.btl, tgt = user === 'pet' ? 'boss' : 'pet', a = user === 'pet' ? B.ps.atk : B.fs.atk, d = tgt === 'pet' ? B.ps.def : B.fs.def;
  const dd = RK_STATUS.dodge.dodge; if (rkHas(B, tgt, 'dodge') && Math.random() < dd) { rkSay(A, `${rkName(A, tgt)} weicht aus!`); rkFloat(A, tgt, 'MISS', '#7ae0ff', ts); return 0; }
  let dmg = pow * (a / (a + d * .7 + 4)) * 3 * rkMul(B, user, 'out') * rkMul(B, tgt, 'inn') * (.9 + Math.random() * .2);
  if (Math.random() < (user === 'pet' ? B.ps.crit : .06)) { dmg *= 1.5; rkSay(A, 'Volltreffer!'); }
  dmg = Math.max(1, Math.round(dmg)); rkHurt(A, tgt, dmg, ts); A.shake = ts + (pow >= 24 ? 480 : 260); sfx('hit'); return dmg;
}
function rkApplyMove(A, who, mv, ts) {
  const B = A.btl; B.cd[who][mv.id] = mv.cd || 0;
  if (mv.type === 'dmg') rkDamage(A, who, mv.pow, ts);
  else if (mv.type === 'heal') { rkHeal(A, who, B.max[who] * mv.pow / 100 * (who === 'pet' ? B.ps.heal : 1), ts); sfx('ok'); }
  else sfx('sel');
  (mv.fx || []).forEach(fx => rkFxRun(A, who, fx, ts));
}

/* ---------- Items: nur echte Items aus dem vorhandenen Inventar ---------- */
function rkFoodFx(it) {
  const e = it.eff || {}, fx = [], h = clamp(Math.round((e.h || 0) * .45 + (e.he || 0) * 1.6 + (e.f || 0) * .15), 0, 40);
  if (h > 0) fx.push('h:' + h); if (e.e >= 10) fx.push('s:regen:100:' + (e.e >= 25 ? 3 : 2));
  if (e.f >= 15 && it.kind === 'snack') fx.push('s:buff:100:2'); if (e.he > 0 && it.kind !== 'snack') fx.push('s:cleanse:poison');
  if (it.kind === 'drink' && e.e > 0) fx.push('s:cleanse:slow'); return fx;
}
function rkToyFx(it) {
  let fx = RK_TOY_FX[it.id] ? RK_TOY_FX[it.id].slice() : null; const e = it.eff || {};
  if (!fx) { fx = [e.f >= 28 ? 'f:daze:45:1' : 'f:confuse:45:2']; if (e.d > 0) fx.push('s:buff:100:3'); if (e.e <= -5) fx.push('s:dodge:100:2'); if (e.he > 0) fx.push('h:' + e.he); if (e.b > 0) fx.push('s:regen:100:3'); }
  if (S.pet && RK_TOY_RACE[it.id] === S.pet.line) fx = fx.map(x => { const q = x.split(':'); if (q[0] === 'f' || q[0] === 's') { if (q[2] && q[2] !== 'cleanse') q[2] = '100'; if (q[3]) q[3] = String(+q[3] + 1); } return q.join(':'); }).concat(['h:10']);
  return fx;
}
function rkItemList() {
  const out = [];
  ITEMS.forEach(it => {
    let fx = null, count = '';
    if (it.type === 'food') { if (!(it.free || S.inv[it.id] > 0)) return; fx = rkFoodFx(it); count = it.free ? '∞' : '×' + S.inv[it.id]; }
    else if (it.type === 'toy') { if (!S.owned[it.id]) return; fx = rkToyFx(it); count = 'Spielzeug'; }
    else if (it.type === 'special') { if (!(S.inv[it.id] > 0) || !RK_SPECIAL_FX[it.id]) return; fx = RK_SPECIAL_FX[it.id].slice(); count = '×' + S.inv[it.id]; }
    if (fx && fx.length) out.push({it, fx, count, race: it.type === 'toy' && S.pet && RK_TOY_RACE[it.id] === S.pet.line});
  });
  return out;
}
function rkFxText(fx) {
  return fx.map(x => { const q = x.split(':'), k = q[0]; if (k === 'h') return 'Heilt ' + q[1] + ' %'; if (k === 'd') return q[1] + ' Schaden';
    if (q[1] === 'cleanse') return 'Reinigt'; const d = RK_STATUS[q[1]]; if (!d) return ''; return (k === 'f' ? 'Gegner ' : '') + d.ab + (+q[2] < 100 ? ' ' + q[2] + '%' : ''); }).filter(Boolean).join(' · ');
}

/* ---------- Boss-KI mit Kampfphasen ---------- */
function rkBossPick(A, ts) {
  const B = A.btl, set = RK_BOSS[A.foe.look] || RK_BOSS._default, pct = B.hp.boss / B.max.boss;
  const n = B.boss ? (pct <= .33 ? 4 : pct <= .66 ? 3 : 2) : (pct <= .5 ? 3 : 2);
  if (n > B.bphase) { B.bphase = n; rkSay(A, B.boss ? `${rkFoeName(A)} geht in Phase ${n - 1}!` : `${rkFoeName(A)} wird wütend!`); A.shake = ts + 500; if (B.boss) rkAddSt(A, 'boss', 'buff', 2); }
  const pool = set.slice(0, n).map(rkBossMove).filter(m => !(B.cd.boss[m.id] > 0) && !(m.type === 'heal' && pct > .6));
  if (!pool.length) return rkBossMove(set[0], 0);
  const w = []; pool.forEach((m, i) => { for (let k = 0; k <= (i === pool.length - 1 ? 1 : 0); k++) w.push(m); }); return w[Math.floor(Math.random() * w.length)];
}

/* ---------- Ablauf ---------- */
function rkChoose(A, act) { const B = A.btl; if (B.ph !== 'menu') return; B.menu = null; B.ph = 'act'; B.queue = A.foe.dummy ? [act, {tick: 1}] : [act, {who: 'boss'}, {tick: 1}]; rkRender(A); }   // v3.358: Puppe greift nie an
function rkExec(A, a, ts) {
  const B = A.btl; if (a.tick) { rkTick(A, ts); B.gap = ts + 650; return; }
  const who = a.who, nm = rkName(A, who);
  if (rkHas(B, who, 'daze')) { rkSay(A, `${nm} ist abgelenkt und setzt aus!`); B.st[who] = B.st[who].filter(s => s.id !== 'daze'); B.gap = ts + 1000; return; }
  if (rkHas(B, who, 'slow') && Math.random() < RK_STATUS.slow.fail) { rkSay(A, `${nm} ist zu langsam!`); B.gap = ts + 1000; return; }
  if (rkHas(B, who, 'confuse') && Math.random() < RK_STATUS.confuse.self) { const d = Math.max(1, Math.round(B.max[who] * .07)); rkSay(A, `${nm} ist verwirrt und trifft sich selbst!`); rkHurt(A, who, d, ts); sfx('hit'); B.gap = ts + 1000; return; }
  let mv = a.mv, kind, fn;
  if (a.item) {
    const it = a.item.it; if (it.type !== 'toy' && !it.free) { if (!(S.inv[it.id] > 0)) { rkSay(A, 'Nicht mehr im Rucksack.'); B.gap = ts + 700; return; } S.inv[it.id]--; }
    if (it.type === 'toy') B.used[it.id] = true; try { save(); } catch (e) { logErr('45:rk-save', e); }
    kind = a.item.fx.some(x => x.startsWith('d:')) ? 'bombe' : a.item.fx.some(x => x.startsWith('h:')) ? 'heil' : a.item.fx.some(x => x.startsWith('f:')) ? 'wirr' : 'aura';
    rkSay(A, `${nm} setzt ${it.name} ein!`); fn = t => a.item.fx.forEach(x => rkFxRun(A, 'pet', x, t));
  } else {
    if (who === 'boss') mv = rkBossPick(A, ts); kind = mv.anim; rkSay(A, `${nm}: ${mv.name}!`); fn = t => rkApplyMove(A, who, mv, t);
  }
  A.turn = Object.assign({who, kind, t0: ts, hit: false, apch: 0, fn}, AK_CFG[kind] || RK_FXCFG[kind] || {dur: 1300, imp: .5});
}
function rkTick(A, ts) {
  const B = A.btl;
  ['pet', 'boss'].forEach(who => {
    B.st[who].forEach(s => { const d = RK_STATUS[s.id];
      if (d.dot) { const dmg = Math.max(1, Math.round(B.max[who] * d.dot)); rkHurt(A, who, dmg, ts); rkSay(A, `${rkName(A, who)} leidet unter ${d.n} (-${dmg}).`); }
      if (d.heal) { const h = rkHeal(A, who, B.max[who] * d.heal, ts); if (h > 0) rkSay(A, `${rkName(A, who)} regeneriert (+${h}).`); }
      s.t--; });
    const gone = B.st[who].filter(s => s.t <= 0); B.st[who] = B.st[who].filter(s => s.t > 0); gone.forEach(s => rkSay(A, `${RK_STATUS[s.id].n} bei ${rkName(A, who)} endet.`));
    Object.keys(B.cd[who]).forEach(k => { if (B.cd[who][k] > 0) B.cd[who][k]--; });
  });
}
function rkWin(A, ts) {
  const B = A.btl, f = A.foe; B.ph = 'over'; B.endAt = ts + 1900; A.over = {t0: ts, win: 'pet'}; sfx('fanfare');
  let txt = `${rkPN()} gewinnt!`;
  if (!f.rnd && f.rkWinDay !== dkey()) { const c = 8 + (f.lvl || 1) * 4 + (B.boss ? 6 : 0); f.rkWinDay = dkey(); try { addCoins(c, 'arena-kampf'); save(); } catch (e) { logErr('45:rk-win', e); } txt += ` +${c} Münzen`; }
  track('rk_win', {foe: f.name}); rkSay(A, txt); rkRender(A);
}
function rkAdvance(A, ts) {
  const B = A.btl, T = A.turn;
  if (T) {
    const p = (ts - T.t0) / T.dur; T.apch = p < .3 ? Math.sin(p / .3 * Math.PI / 2) * 18 : p < .45 ? Math.sin((.45 - p) / .15 * Math.PI / 2) * 18 : 0;
    if (!T.hit && p >= T.imp) { T.hit = true; try { T.fn(ts); } catch (e) { logErr('45:rk-fn', e); } }
    if (p >= 1) { A.turn = null; B.gap = ts + 380; } return;
  }
  if (ts < B.gap) return;
  if (A.foe.dummy && B.hp.boss <= B.max.boss * .2) { B.hp.boss = B.max.boss; B.st.boss = []; rkSay(A, 'Die Trainingspuppe wird neu gestopft.'); }   // v3.358: Puppe fällt nie
  if (B.hp.boss <= 0) return rkWin(A, ts);
  if (B.hp.pet <= 1 && !B.finaleDone) return rkFinaleStart(A, ts);
  const a = B.queue.shift(); if (a) return rkExec(A, a, ts);
  B.round++; B.ph = 'menu'; B.menu = 'main'; rkSay(A, `Runde ${B.round} – was tut ${rkPN()}?`); rkRender(A);
}
function rkStep(A, ts) {
  const B = A.btl; if (!B.t0) B.t0 = ts;
  A.hp.pet = Math.max(1, Math.round(B.hp.pet / B.max.pet * 100)); A.hp.boss = Math.max(B.hp.boss > 0 ? 1 : 0, Math.round(B.hp.boss / B.max.boss * 100));
  if (B.ph === 'intro') { if (ts - B.t0 > 1300) { B.ph = 'menu'; B.menu = 'main'; rkRender(A); } return; }
  if (B.ph === 'finale') return rkFinaleStep(A, ts);
  if (B.ph === 'over') { if (!B.endShown && ts > B.endAt) { B.endShown = true; rkRender(A); } return; }
  // Das Finale muss auch aus dem Menü heraus starten können. Die bisherige Prüfung
  // lag nur in rkAdvance() und wurde deshalb übersprungen, wenn gerade kein Zug lief.
  if (B.hp.boss <= 0) return rkWin(A, ts);
  if (B.hp.pet <= 1 && !B.finaleDone) return rkFinaleStart(A, ts);
  if (B.ph === 'act') return rkAdvance(A, ts);
}

/* ---------- Finale: Freunde + Kamehameha ---------- */
function rkFriends() {
  const fr = (S.friends || []).slice().sort(() => Math.random() - .5).slice(0, 3), names = ['Pixi', 'Momo', 'Nico', 'Lumi', 'Bobo', 'Zazu', 'Fips', 'Tilda'], keys = Object.keys(LINES);
  while (fr.length < 3) fr.push({name: names[Math.floor(Math.random() * names.length)], line: keys[Math.floor(Math.random() * keys.length)], stage: rint(2, 6), col: null});
  return fr.map(f => ({name: String(f.name), line: LINES[f.line] ? f.line : keys[0], stage: clamp(f.stage || 3, 1, 6), col: f.col}));
}
function rkFinaleStart(A, ts) {
  const B = A.btl; B.finaleDone = true; B.ph = 'finale'; B.queue = []; B.menu = null; A.turn = null; B.fin = {t0: ts, fr: rkFriends(), m: []}; rkRender(A);
  rkSay(A, `${rkPN()} kann nicht mehr … nur noch 1 HP!`); sfx('no');
}
function rkFinaleStep(A, ts) {
  const B = A.btl, F = B.fin, t = ts - F.t0;
  if (!F.s1 && t > 1500) { F.s1 = 1; rkSay(A, `${F.fr[0].name}, ${F.fr[1].name} und ${F.fr[2].name} eilen herbei!`); sfx('ok'); }
  if (!F.s2 && t > 3400) { F.s2 = 1; rkSay(A, 'Gemeinsam sammeln sie ihre Kraft …'); }
  if (!F.s3 && t > 5600) { F.s3 = 1; rkSay(A, 'KA – ME – HA – ME – HAAA!'); sfx('boss'); A.shake = ts + 1800; }
  if (!F.s4 && t > 6400) { F.s4 = 1; B.hp.boss = 0; A.hurt = {who: 'boss', t0: ts}; }
  if (t > 8000) { B.hp.boss = 0; rkWin(A, ts); }
}
function rkDrawFinale(A, g, ts) {
  const B = A.btl, F = B.fin; if (!F || B.ph !== 'finale') return; const t = ts - F.t0, s = AK_ATK_SCALE, fl = A.floorY, IW = A.IW, fi = Math.floor(ts / 170), ease = x => x * x * (3 - 2 * x);
  const P = akPos(A, 'pet'), pk = P.x + s * 10;
  F.fr.forEach((f, i) => { const key = fi + 'h'; if (!F.m[i] || F.m[i].k !== key) { try { F.m[i] = {k: key, m: buildMonster(f.line, f.stage, {mood: 'happy', frame: fi, look: {col: f.col}})}; } catch (e) { logErr('45:rk-fr', e); return; } }
    const k = ease(akCl((t - 1300 - i * 350) / 1100)); if (k <= 0) return; const tx = A.px - 22 * (i + 1), x = Math.round(-30 + (tx + 30) * k);
    drawPet(g, F.m[i].m, x, Math.round(fl - F.m[i].m.geo.bottom - Math.abs(Math.sin(ts / 200 + i)) * 2), {}, fi); });
  g.save();
  if (t > 3400 && t < 6400) { const k = akCl((t - 3400) / 2200); czOrb(g, pk, P.y - s * 4, s * (1 + k * 5), ts / 1000);
    F.fr.forEach((f, i) => czOrb(g, A.px - 22 * (i + 1) + s * 4, P.y - s * 4, s * (.6 + k * 2.4), ts / 1000 + i)); }
  if (t > 5600 && t < 7600) { const k = akCl((t - 5600) / 300) * akCl((7600 - t) / 400); czBeam(g, {x: pk, y: P.y - s * 4, dir: 1, w: s * 7 * k + 1}, ts);
    g.fillStyle = `rgba(255,255,255,${.35 * k})`; g.fillRect(0, 0, IW, A.IH); }
  g.restore();
}

/* ---------- Zeichnen: Status-Chips, HP-Zahlen, neue Effekte ---------- */
function rkDraw(A, g, ts) {
  const IW = A.IW, B = A.btl; g.save(); akHud(A);   /* v3.355 (A7): HP-Zahlen und Zustände stehen jetzt in der großen Anzeige (akHud) */
  g.restore(); rkDrawFinale(A, g, ts);
  if (B.ph === 'finale' && ts - B.fin.t0 > 5600) { const t = ts - B.fin.t0; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `14px 'Press Start 2P', monospace`; g.fillStyle = '#000'; g.fillText('KAMEHAMEHA!', IW / 2 + 1, A.IH * .3 + 1); g.fillStyle = '#7ae0ff'; g.fillText('KAMEHAMEHA!', IW / 2, A.IH * .3 + (Math.floor(t / 60) % 2)); g.restore(); }
}
/* Neue kleine Kampf-Effekte (zusätzlich zu den vorhandenen Zerstörungs-Animationen) – aufgerufen aus akAtk (default) */
function rkFx(A, g, T, ts) {
  const p = (ts - T.t0) / T.dur, s = AK_ATK_SCALE, F = akPos(A, T.who), D = akPos(A, T.who === 'pet' ? 'boss' : 'pet'), dir = T.who === 'pet' ? 1 : -1;
  const plus = (x, y, c) => { g.fillStyle = c; g.fillRect(x - 1, y - 4, 3, 9); g.fillRect(x - 4, y - 1, 9, 3); };
  g.save();
  switch (T.kind) {
    case 'schlag': if (p > .3 && p < .8) { const k = (p - .3) / .5, cy = D.y - s * 6; g.strokeStyle = '#fff3b0'; g.lineWidth = 3;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + k, r1 = s * (3 + k * 3), r2 = s * (6 + k * 7); g.beginPath(); g.moveTo(D.x + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.lineTo(D.x + Math.cos(a) * r2, cy + Math.sin(a) * r2); g.stroke(); }
      g.fillStyle = `rgba(255,255,255,${.5 * (1 - k)})`; g.beginPath(); g.arc(D.x, cy, s * (4 + k * 5), 0, 7); g.fill(); } break;
    case 'heil': for (let i = 0; i < 10; i++) { const ph = (p * 1.2 + i * .1) % 1; g.globalAlpha = Math.sin(ph * Math.PI) * akCl((1 - p) * 4); plus(F.x + Math.sin(i * 2.3) * s * 7, F.y - s * 4 - ph * s * 22, '#7dff9a'); } break;
    case 'aura': { const r = s * (6 + p * 10); g.globalAlpha = akCl(1 - p); g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.ellipse(F.x, F.y - s * 5, r, r * .8, 0, 0, 7); g.stroke();
      g.fillStyle = '#ffe98a'; for (let i = 0; i < 3; i++) { const ph = (p * 1.3 + i * .25) % 1, x = F.x + (i - 1) * s * 5, yy = F.y - ph * s * 20; g.beginPath(); g.moveTo(x, yy - 6); g.lineTo(x + 5, yy); g.lineTo(x - 5, yy); g.fill(); } break; }
    case 'gift': if (p > .2) for (let i = 0; i < 12; i++) { const ph = (ts / 700 + i * .17) % 1; g.globalAlpha = (1 - ph) * .85; g.fillStyle = i % 2 ? '#9b5cff' : '#6fe06a'; g.beginPath(); g.arc(D.x + Math.sin(i * 5) * s * 6, D.y - ph * s * 20, 3 + i % 3, 0, 7); g.fill(); } break;
    case 'wirr': if (p > .3) for (let i = 0; i < 4; i++) { const a = ts / 180 + i * Math.PI / 2; plus(D.x + Math.cos(a) * s * 6, D.y - s * 18 + Math.sin(a) * s * 2, '#ffe14f'); } break;
    case 'schwach': if (p > .3) { g.fillStyle = '#ff6a6a'; for (let i = 0; i < 3; i++) { const yy = D.y - s * 18 + ((p * 2 + i * .3) % 1) * s * 14, x = D.x + (i - 1) * s * 5; g.beginPath(); g.moveTo(x - 5, yy - 5); g.lineTo(x + 5, yy - 5); g.lineTo(x, yy + 4); g.fill(); } } break;
  }
  g.restore();
}

/* ---------- Menü (DOM über dem Canvas) ---------- */
function rkRender(A) {
  const B = A.btl, box = document.getElementById('rkbtns'); if (!box) return; box.innerHTML = '';
  const btn = (html, fn, dis, cls) => { const b = document.createElement('button'); b.className = 'rkb ' + (cls || ''); b.innerHTML = html; if (dis) b.disabled = true; else b.onclick = () => { sfx('sel'); fn(); }; box.appendChild(b); return b; };
  const back = () => btn('◀ ZURÜCK', () => { B.menu = 'main'; rkRender(A); }, false, 'rkback');
  if (B.ph === 'over') { if (!B.endShown) return; btn('NOCHMAL', () => akFight(A.foe)); btn('ZURÜCK', () => akPick()); return; }
  if (B.ph !== 'menu') return;
  if (B.menu === 'main') {
    btn('⚔ ANGRIFF', () => { B.menu = 'dmg'; rkRender(A); }); btn('✦ FÄHIGKEIT', () => { B.menu = 'sup'; rkRender(A); });
    btn('◆ ITEM', () => { B.menu = 'item'; rkRender(A); }); btn('☰ INFO', () => { rkSay(A, `${rkPN()} Stufe ${S.pet.stage} · ATK ${Math.round(B.ps.atk)} DEF ${Math.round(B.ps.def)}`); }, false, 'rkinfo'); if (A.foe.dummy) btn('◀ ZURÜCK ZUR AUSWAHL', () => akPick(), false, 'rkback rkwide'); return;
  }
  if (B.menu === 'dmg' || B.menu === 'sup') {
    const all = rkPetMoves(S.pet).filter(m => B.menu === 'dmg' ? m.type === 'dmg' : m.type !== 'dmg');
    all.forEach(m => { const cd = B.cd.pet[m.id] || 0, locked = m.stage > (S.pet.stage || 1);
      const meta = locked ? 'ab Stufe ' + m.stage : cd > 0 ? 'Pause ' + cd : [m.type === 'dmg' ? 'Stärke ' + m.pow : m.type === 'heal' ? 'Heilt ' + m.pow + ' %' : '', rkFxText(m.fx)].filter(Boolean).join(' · ');
      btn(`<b>${locked ? '???' : esc(m.name)}</b><small>${esc(meta)}</small>`, () => rkChoose(A, {who: 'pet', mv: m}), locked || cd > 0, locked ? 'rklock' : ''); });
    back(); return;
  }
  if (B.menu === 'item') {
    const list = rkItemList(); if (!list.length) rkSay(A, 'Keine Items mit Kampfwirkung im Rucksack.');
    list.forEach(x => { const used = B.used[x.it.id];
      btn(`<b>${esc(x.it.name)} <i>${esc(x.count)}</i></b><small>${used ? 'schon benutzt' : esc((x.race ? '★ ' : '') + rkFxText(x.fx))}</small>`, () => rkChoose(A, {who: 'pet', item: x}), !!used); });
    back();
  }
}
