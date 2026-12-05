'use strict';
/* v3.341 (Abschluss-Audit, docs/27-abschluss-audit.md): Level-Kurve gegen die Update-Stufen 2/4/6/8/9 durchrechnen.
   Alle Zahlen kommen aus dem Code (RANKS, STAGE_XP, PLAY_XP_CAP, STREAK_BONUS_*, FW_CODE, FW_NEED, FW_PRICE, GAME_COIN_DAY …);
   die Spieler-Annahmen stehen unten in TYPES und im Bericht. Der Test prüft die harten Regeln aus docs/26 §8:
   Code für jedes Update kommt allein aus Quests bis zum Ende der Schonfrist (3 Tage) zusammen, Datenträger ≤ 4 Tage Münzen, Holzpferd < 3 % der Münzen,
   Minispiele ≤ ~25 % der XP. Die Tage je Stufe werden ausgegeben (Bericht), aber nicht hart geprüft (Balance = Vorschlag). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { bootApp, sleep } = require('./helpers/app');

const cleanup = [];
test.after(() => cleanup.forEach(a => { try { a.close(); } catch (e) { /* schon zu */ } }));
const J = (a, code) => JSON.parse(a.ev(`JSON.stringify(${code})`));

/* Feste Quest-Liste eines typischen Spielers (5 tägliche Quests) und zwei Spielertypen (docs/26 §8) */
const QUESTS = ['D', 'C', 'C', 'B', 'E'];
const TYPES = {
  aktiv:        { quest: .7, care: 30, mini: 1, checkin: 1, steps: .5, diary: .5, wins: 1, games: 30, daily: .5, disc: true },
  gelegentlich: { quest: .4, care: 12, mini: .3, checkin: .5, steps: .2, diary: .1, wins: .3, games: 10, daily: .1, disc: false }
};
const GRACE_D = 3;   // FW_GRACE_MS = 3 Tage (66-pixel-update.js)
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function simulate(C, T, days = 260) {
  const r = rng(7), streak = QUESTS.map(() => 0); let xp = 0, coins = 0, code = 0, gameXp = 0;
  const out = { stageDay: {}, codeAt: {}, coinsPerDay: 0, gameShare: 0 };
  const targets = [2, 4, 6, 8, 9];
  for (let d = 1; d <= days; d++) {
    let dx = 0, dc = 0; const mult = T.disc ? Math.min(C.XP_MULT_CAP, 1.1) : 1;
    let all = true;
    QUESTS.forEach((rk, i) => {
      if (r() < T.quest) { const R = C.RANKS[rk], b = 1 + Math.min(streak[i], C.STREAK_BONUS_DAYS) * C.STREAK_BONUS_STEP / 100;
        dx += Math.round(Math.round(R.xp * b) * mult); dc += Math.round(R.c * b); code += C.FW_CODE[rk]; streak[i]++; }
      else { streak[i] = 0; all = false; }
    });
    if (all) { dx += Math.round(Math.min(40, 10 + QUESTS.length * 3) * mult); dc += 10; }   // perfekter Tag
    const care = Math.round(T.care * mult); dx += care; gameXp += Math.round(care * .4);   // Minispiele ≈ 40 % des Spiel-&-Pflege-Topfs
    dx += Math.round(5 * T.mini * mult); dc += 4 * T.mini;
    dx += Math.round(3 * T.checkin * mult); dc += 3 * T.checkin;
    dx += Math.round(15 * T.steps * mult); dc += 10 * T.steps;
    dx += Math.round(3 * T.diary * mult); dc += 5 * T.diary;
    dx += Math.round(4 * T.wins * mult); dc += 2 * T.wins;
    dc += Math.min(C.GAME_COIN_DAY, T.games) + C.GK_DAILY_BONUS * T.daily;
    xp += dx; coins += dc;
    for (const s of targets) if (out.stageDay[s] == null && xp >= C.STAGE_XP[s]) out.stageDay[s] = d;
    for (const s of targets) if (out.stageDay[s] != null && d === out.stageDay[s] + GRACE_D) out.codeAt[s] = code;   // Code bis zum Ende der Schonfrist
    if (d === 60) { out.coinsPerDay = coins / 60; out.gameShare = gameXp / xp; }
  }
  // Code wird pro Update verbraucht: zum Zeitpunkt von Stufe X muss die Summe der bisherigen Bedarfe gedeckt sein
  out.codeOk = targets.every((s, i) => out.codeAt[s] == null || out.codeAt[s] >= C.FW_NEED.slice(0, i + 1).reduce((a, b) => a + b, 0));
  return out;
}

test('Level-Kurve und Belohnungs-Regeln aus den Code-Werten (Bericht docs/27)', async () => {
  const a = bootApp(); cleanup.push(a); await a.ready(); await sleep(20);
  const C = J(a, `({ RANKS, STAGE_XP, PLAY_XP_CAP, STREAK_BONUS_DAYS, STREAK_BONUS_STEP, XP_MULT_CAP, FW_CODE, FW_NEED, FW_PRICE, GAME_COIN_DAY, GK_DAILY_BONUS, HORSE_REW_MAX, FW_STAGES, MIN_DAY: STORY_STEPS.map(s => s.minDay) })`);
  assert.deepEqual(C.FW_STAGES, [2, 4, 6, 8, 9], 'Update-Stufen');
  assert.equal(C.PLAY_XP_CAP, 30); assert.equal(C.GAME_COIN_DAY, 40);
  const res = {};
  for (const [k, T] of Object.entries(TYPES)) res[k] = simulate(C, T);
  console.log('# Audit-Kurve (Tag, an dem die Stufe erreicht ist):');
  for (const [k, o] of Object.entries(res)) console.log(`#   ${k}: ` + [2, 4, 6, 8, 9].map(s => `St.${s}=Tag ${o.stageDay[s] ?? '>260'} (Code ${o.codeAt[s]})`).join(' · ') + ` · Münzen/Tag ${o.coinsPerDay.toFixed(1)} · Spiele-Anteil XP ${(o.gameShare * 100).toFixed(1)} %`);
  for (const [k, o] of Object.entries(res)) {
    assert.ok(o.codeOk, `${k}: Programmcode kommt allein aus Quests bis zum Ende der Schonfrist zusammen`);
    console.log(`#   ${k}: Datenträger in Tagen Münzen: ` + C.FW_PRICE.map(x => (x / o.coinsPerDay).toFixed(1)).join(' / '));
    assert.ok(o.gameShare <= .25, `${k}: Minispiele ≤ 25 % der XP`);
  }
  assert.ok(Math.max(...C.FW_PRICE) <= 4 * res.aktiv.coinsPerDay, 'aktiv: teuerster Datenträger ≤ 4 Tage Münzen (gelegentlich: siehe Bericht, Vorschlag)');
  // v3.342: Update n kommt am Tag max(Stufe erreicht, minDay) – Zielbild docs/26 §8 (aktiv) als untere Grenze
  const upd = o => [2, 4, 6, 8, 9].map((s, i) => Math.max(o.stageDay[s] ?? Infinity, C.MIN_DAY[i]));
  console.log('#   Update-Tage aktiv: ' + upd(res.aktiv).join(' / ') + ' · gelegentlich: ' + upd(res.gelegentlich).join(' / '));
  assert.deepEqual(C.MIN_DAY, [3, 12, 35, 70, 90], 'Mindest-Tage (Andi, 05.12.2026)');
  upd(res.aktiv).forEach((d, i) => assert.ok(d >= [3, 12, 35, 70, 90][i], 'aktiv: Update ' + (i + 1) + ' nicht vor dem Zielbild'));
  const horseDay = 5 / 2.5;   // ab Tag 4 ein Pferd alle 2–3 Tage, je 5 Münzen (höchstens HORSE_REW_MAX am Tag)
  console.log(`#   Holzpferd ≈ ${horseDay} Münzen/Tag = ${(horseDay / res.aktiv.coinsPerDay * 100).toFixed(1)} % (aktiv)`);
  assert.ok(horseDay < .03 * res.aktiv.coinsPerDay, 'Holzpferd < 3 % der Tagesmünzen (aktiv)');
  assert.ok(res.aktiv.stageDay[9] < res.gelegentlich.stageDay[9] || res.gelegentlich.stageDay[9] == null, 'aktive Spieler sind schneller');
});
