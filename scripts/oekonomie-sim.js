#!/usr/bin/env node
/*
 * Ökonomie-Simulation (v3.256): spielt mit der ECHTEN App (www/index.html, vorher `node scripts/build.js`) mehrere Spielertypen
 * über 30/100/365 Tage durch und zählt Münzen und XP je Quelle. Werkzeug für die Balance, kein Test (läuft nicht im CI).
 *
 *   npm i --no-save playwright && npx playwright install chromium     (oder ein vorhandenes Playwright mit Chromium)
 *   node scripts/oekonomie-sim.js [tage=365] [ausgabe.json]
 *
 * Uhr: eigene Date-Klasse (vor dem App-Start), Zufall: fester Startwert. Pro Tag: Check-in, Quests nach Quote, Mini-Quests,
 * Minispiele (nach Spielertyp), Glückstruhe, Tagebuch, Pflege mit Gratis-Futter, Schlaf. Gekauft wird nichts – es geht um Einnahmen.
 */
'use strict';
const path = require('path');
let chromium; for (const m of ['playwright', '/opt/node22/lib/node_modules/playwright']) { try { ({ chromium } = require(m)); break; } catch (e) { /* nächster Ort */ } }
if (!chromium) { console.error('Playwright fehlt: npm i --no-save playwright && npx playwright install chromium'); process.exit(1); }
const DAYS = +(process.argv[2] || 365), OUT = process.argv[3];
const TYPES = {
  wenig:  { quests: 3, rate: 0.5, mini: 0, games: 0, chest: 0.3, diary: 0.1, focus: 0 },
  mittel: { quests: 6, rate: 0.75, mini: 1, games: 2, chest: 0.8, diary: 0.4, focus: 0.3 },
  viel:   { quests: 10, rate: 0.95, mini: 3, games: 6, chest: 1, diary: 0.9, focus: 1 },
  spieler:{ quests: 2, rate: 0.6, mini: 0, games: 12, chest: 1, diary: 0, focus: 0 },  // spielt lieber Minispiele als Quests
};
(async () => {
  const b = await chromium.launch(); const res = {};
  for (const [type, T] of Object.entries(TYPES)) {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    await p.addInitScript(() => {
      const RD = Date; let OFF = 0; window.__setNow = t => { OFF = t - RD.now(); };
      class D extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + OFF); } static now() { return RD.now() + OFF; } }
      window.Date = D; let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x80000000; };
    });
    await p.goto('file://' + path.resolve(__dirname, '..', 'www', 'index.html'));
    await p.waitForFunction(() => typeof APP_READY !== 'undefined' && APP_READY, null, { timeout: 30000 });
    const r = await p.evaluate(async ({ T, DAYS }) => {
      const D0 = new Date(2027, 0, 4, 8, 0, 0).getTime(), DAY = 864e5;
      const src = {}; let cur = 'sonstiges';
      const _add = addCoins; addCoins = function (n, why) { const g = _add(n, why); src[cur] = (src[cur] || 0) + g; return g; }; // eslint-disable-line no-global-assign
      const xpSrc = {}; const _gx = gainXP; gainXP = function (n) { const g = _gx(n); xpSrc[cur] = (xpSrc[cur] || 0) + g; return g; }; // eslint-disable-line no-global-assign
      const as = (k, f) => { const c0 = cur; cur = k; try { f(); } catch (e) { (window.__simErr = window.__simErr || []).push(k + ': ' + e.message); } cur = c0; };
      toast = () => {}; sfx = () => {}; openModal = (t, h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return d; }; closeModal = () => {}; renderView = () => {}; renderTop = () => {}; renderNav = () => {}; save = () => {}; saveNow = () => {}; popupLater = () => {}; scheduleNotifs = () => {}; // eslint-disable-line no-global-assign
      __setNow(D0 - DAY); S = defaultState(); S.onboard = true; S.settings.life = false;
      const L = Object.keys(LINES)[0]; S.pet = newPet(L); S.pet.name = 'Sim'; S.pet.stage = 1; S.pet.hatchAt = 0; S.pet.lastTick = now(); S.lastActive = now();
      const ranks = ['D', 'C', 'C', 'B', 'C', 'D', 'B', 'C', 'A', 'C', 'D', 'C'], cats = CATS.map(c => c.id);
      for (let i = 0; i < T.quests; i++) S.habits.push({ id: 'q' + i, name: 'Quest ' + i, cat: cats[i % cats.length], type: 'check', rank: ranks[i], created: now(), log: {} });
      const freeFood = ITEMS.filter(i => i.type === 'food' && i.free && i.kind === 'meal')[0];
      const marks = {}; const snap = d => { marks[d] = { coins: S.coins, earned: S.stats.coinsEarned, stage: S.pet ? S.pet.stage : 0, xp: S.pet ? S.pet.xp : 0, dead: !!(S.pet && S.pet.dead), done: S.stats.totalDone }; };
      for (let d = 0; d < DAYS; d++) {
        const t8 = D0 + d * DAY; __setNow(t8); simulate(); S.lastActive = now();
        const p = S.pet;
        if (p && p.dead) { as('wiederbeleben', () => { S.pet.dead = false; S.pet.st.health = 60; S.pet.st.hunger = 60; S.pet.lastTick = now(); }); }
        as('checkin', () => { const k = dkey(); if (!S.checkin[k]) { S.checkin[k] = { energy: 'ok' }; gainXP(3); addCoins(3); } });
        // Pflege morgens und abends: satt, sauber, kein Häufchen
        const care = () => { const q = S.pet; if (!q || q.dead || q.stage === 0) return; q.sleeping = false; q.lightOff = false;
          as('pflege', () => { let n = 0; while (q.st.hunger < 70 && n++ < 4) feed(freeFood.id); q.poops = []; q.st.hygiene = 100; q.sick = false; q.st.fun = Math.max(q.st.fun, 60); }); };
        care();
        S.habits.forEach(h => { if (Math.random() < T.rate) as('quests', () => toggleHabit(h.id)); });
        as('perfekt', () => checkPerfect());
        const minis = allMini().slice(0, T.mini); minis.forEach(m => as('mini', () => markMini(m.id)));
        if (Math.random() < T.chest) as('truhe', () => openChest(false));
        if (Math.random() < T.diary) as('tagebuch', () => { if (!S.diaryCoinDay || S.diaryCoinDay !== dkey()) { S.diaryCoinDay = dkey(); addCoins(5); gainXP(3); } });
        for (let g = 0; g < T.games; g++) { const q = S.pet; if (!q || q.st.energy < 10) break; q.st.energy -= 10;
          const wins = [1, 2, 3, 3, 4, 5][Math.floor(Math.random() * 6)]; as('minispiele', () => gameResult('guess', 'Links oder Rechts?', '', wins * 6, wins >= 3 ? 20 : 8, wins * 2, { score: wins })); }
        if (T.focus && Math.random() < T.focus) as('fokus', () => { S.focus = { start: now() - 25 * 6e4, dur: 25 }; checkFocus(); });
        __setNow(t8 + 12 * 36e5); simulate(); care(); __setNow(t8 + 14.5 * 36e5); simulate(); S.lastActive = now();
        as('erfolge', () => checkAch());
        if ([29, 99, 364].includes(d)) snap(d + 1);
      }
      return { src, xpSrc, marks, err: (window.__simErr || []).slice(0, 5), stage: S.pet && S.pet.stage, ach: Object.keys(S.ach).length };
    }, { T, DAYS });
    res[type] = r; await ctx.close();
    const tot = Object.values(r.src).reduce((a, x) => a + x, 0);
    console.log(`\n== ${type} (${JSON.stringify(TYPES[type])})`);
    Object.entries(r.marks).forEach(([d, m]) => console.log(`  Tag ${d}: Münzen verdient ${m.earned}, Ø ${(m.earned / d).toFixed(1)}/Tag · Stufe ${m.stage} · Quests ${m.done}${m.dead ? ' · TOT' : ''}`));
    console.log('  Münzen je Quelle:', Object.entries(r.src).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v} (${Math.round(v / tot * 100)} %)`).join(' · '));
    console.log('  XP je Quelle:', Object.entries(r.xpSrc).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '), '· Erfolge', r.ach);
    if (r.err.length) console.log('  Fehler:', r.err.join(' | '));
  }
  await b.close();
  if (OUT) require('fs').writeFileSync(OUT, JSON.stringify(res, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
