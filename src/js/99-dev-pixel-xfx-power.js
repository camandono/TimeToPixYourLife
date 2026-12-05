/* ================= DEV-ANIMATION: ENERGIEÜBERLADUNG (v3.156) =================
 * Die Konsole überlädt von selbst – ohne Auslöser, ohne Ankündigung: erst ein einzelnes Knistern, dann Funken an Fugen und
 * Knöpfen, Lichtbögen laufen über Rahmen, LED und Tasten, das Gehäuse beginnt zu zittern und zu qualmen, kurze Stille – KNALL:
 * der B-Knopf springt aus der Fassung (Feder federt nach), hüpft über den „Tisch“ und schnappt zum Schluss wieder ein.
 * Alles AUSSEN auf der Konsole, realistisch gerendert (Toolkit 99-dev-pixel-shellfx.js); das LCD bleibt frei – dort
 * reagiert nur das Pixelmon (Pose/Gesicht über das Pixel-FX-System): horcht, erschrickt, springt, hustet, atmet auf.
 *
 * Wiederverwendung: PFX_PWR_HOOKS.frame ist die komplette Logik; für andere Anlässe (Ladeanzeige, Defekt, Update, Blitzschlag …)
 * andere Zeiten/Teile verwenden – alle Bausteine stecken im Toolkit (shxSparks, shxArc, shxSmoke, shxPopLaunch …). */
const PFX_PWR = { dur: 13, start: 0.9, crit: 6.1, black: 6.5, bang: 6.64, back: 9.6, btn: 1 }; // btn: 2. sichtbarer Knopf = der mit der Beschriftung „B“ (Konsole: rechts · Ei: Mitte)
const PFX_PWR_SAY = [[2.7, 'Hm? Was knistert da …?'], [4.3, 'Die Konsole summt so komisch …'], [5.6, 'Das ist nicht gut … gar nicht gut!'], [7.3, 'Der Knopf!! Er ist abgehauen!'], [9.3, 'Komm zurück … bitte …'], [10.9, 'Klack! Puh … wieder heil.']];

function pfxPwrAcc(W, name, rate, dt) { W.acc[name] = (W.acc[name] || 0) + rate * dt; const n = Math.floor(W.acc[name]); W.acc[name] -= n; return n; }
function pfxPwrVib(p) { if (S.settings.vib && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { logErr('power:vib', e); } } }
function pfxPwrPick(r, arr) { return arr[Math.floor(r() * arr.length) % arr.length]; }

function pfxPwrFrame(st, g, t, dt) {
  const P = PFX_PWR, W = st.owner.pw || (st.owner.pw = { acc: {}, banged: false, back: false, snapT: -9 }), r = st.rnd;
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles); const shakeRed = red && (red.all || red.screenShake);
  const keys = Object.keys(g.hot);
  const k = Math.max(0, Math.min(1, (t - P.start) / (P.crit - P.start))), pre = t < P.black, lvl = pre ? k * k * (3 - 2 * k) : 0, since = t - P.bang;
  const idx = Math.min(P.btn, g.btnEls.length - 1), bkey = 'btn' + idx;
  // ---- Aufbau (vor dem Knall)
  if (pre) {
    const strobe = t > P.crit && !red ? .55 + .45 * (Math.floor(t * 6) % 2) : 1;
    st.glow = lvl * strobe;
    keys.forEach(key => { if (/^btn|^led/.test(key)) st.hotGlow[key] = lvl * (.45 + .55 * Math.abs(Math.sin(t * 8 + key.length * 1.7))); });
    for (let i = pfxPwrAcc(W, 'spark', (lvl > 0 ? .5 + lvl * 12 : 0) * (red ? .5 : 1), dt); i > 0; i--) {
      const kk = pfxPwrPick(r, keys), h = g.hot[kk]; if (h) shxSparks(st, h[0], h[1], 1 + Math.floor(r() * 3 * lvl), { ang: -Math.PI / 2, spread: Math.PI * 1.3, speed: [90, 160 + 260 * lvl], gravity: 1100, life: [.3, .85], size: [1, 2.1], jit: 6 });
    }
    const want = Math.round(lvl * 3.2);
    for (let i = pfxPwrAcc(W, 'arc', lvl * 3.4 * (red ? .4 : 1), dt); i > 0 && st.arcs.length < want; i--) {
      const rim = [['bzTL', 'bzT'], ['bzT', 'bzTR'], ['bzTR', 'bzR'], ['bzR', 'bzBR'], ['bzBR', 'bzB'], ['bzB', 'bzBL'], ['bzBL', 'bzL'], ['bzL', 'bzTL']];
      const parts = [['led', 'btn0'], ['btn0', 'btn1'], ['btn1', 'btn2'], ['btn1', 'dpadC'], ['dpadL', 'bzBL'], ['dpadU', 'bzL'], ['grill', 'btn1'], ['led', 'bzTR'], ['btn0', 'bzBR']];
      const pool = (r() < .5 ? rim : parts).filter(([a, b]) => g.hot[a] && g.hot[b]); if (!pool.length) continue;
      const [a, b] = pfxPwrPick(r, pool); shxArc(st, a, b, { w: 1.3 + lvl * .9 }); const e = g.hot[b]; shxSparks(st, e[0], e[1], 3, { speed: [80, 260], gravity: 1000, life: [.2, .5], size: [1, 1.8] });
    }
    const vent = g.hot.grill || g.hot.bzT; if (vent) for (let i = pfxPwrAcc(W, 'smoke', lvl > .4 ? (lvl - .4) * 5 : 0, dt); i > 0; i--) shxSmoke(st, vent[0] + (r() - .5) * 10 * g.sc, vent[1], { a: .32, r: 8 });
    shxShake(st, t < P.crit ? Math.max(0, lvl - .25) * 3.4 : 3.1);
  } else if (!W.banged && t < P.bang) { // Stille: einen Atemzug lang ist alles aus
    st.glow = 0; shxShake(st, 0); Object.keys(st.hotGlow).forEach(key => { st.hotGlow[key] = 0; });
  }
  // ---- KNALL
  if (!W.banged && t >= P.bang) {
    W.banged = true; const pop = shxPopLaunch(st, g, idx, {}), h = g.hot[bkey] || [g.r.left + g.r.width * .7, g.r.top + g.r.height * .85];
    W.hx = h[0]; W.hy = h[1]; W.rad = (pop ? pop.size * g.sc / 2 : 18 * g.sc) * 1.02;
    shxFlash(st, h[0], h[1], { r: 220, a: .8, dur: .24 }); shxRing(st, h[0], h[1], { r: 240, w: 4, dur: .55 }); shxRing(st, h[0], h[1], { r: 120, w: 2.5, dur: .32 });
    shxSparks(st, h[0], h[1], 80, { ang: -Math.PI / 2, spread: 1.9, speed: [260, 920], gravity: 1500, life: [.5, 1.3], size: [1.3, 3], jit: 8 });
    shxSparks(st, h[0], h[1], 36, { spread: Math.PI * 2, speed: [420, 1050], gravity: 600, drag: .25, life: [.14, .34], size: [.8, 1.5] });
    for (let i = 0; i < 8; i++) shxSmoke(st, h[0] + (r() - .5) * 18 * g.sc, h[1], { up: 60 + r() * 90, vx: (r() - .5) * 90, r: 16, grow: 34, a: .62, tone: 38 + Math.floor(r() * 30), life: 1.8 + r() * 1.2 });
    ['led', 'btn0', 'dpadC', 'grill', 'bzT', 'bzBL'].filter(a => g.hot[a] && a !== bkey).slice(0, 3).forEach(a => shxArc(st, bkey, a, { dur: .3 + r() * .25, w: 2.4 }));
    pfxPwrVib([60, 30, 110]);
  }
  if (W.banged) {
    st.glow = Math.max(0, .62 * Math.exp(-since / 1.0)) + (t - W.snapT < .4 ? .3 * (1 - (t - W.snapT) / .4) : 0);
    Object.keys(st.hotGlow).forEach(key => { st.hotGlow[key] *= Math.pow(.05, dt); });
    if (st.pop && st.pop.state !== 'back') { // offene Fassung: glimmt, qualmt, zündelt
      const h = g.hot[bkey] || [W.hx, W.hy], dec = Math.exp(-since / 1.9);
      for (let i = pfxPwrAcc(W, 'ssmoke', 5.5 * dec, dt); i > 0; i--) shxSmoke(st, h[0], h[1] - W.rad * .2, { a: .5, r: 11, tone: 44 + Math.floor(r() * 26) });
      for (let i = pfxPwrAcc(W, 'sspark', 15 * Math.exp(-since / 1.0) * (red ? .5 : 1), dt); i > 0; i--) shxSparks(st, h[0], h[1], 1 + Math.floor(r() * 2), { ang: -Math.PI / 2, spread: 1.5, speed: [110, 440], gravity: 1300, life: [.25, .7], size: [1, 2], jit: W.rad });
      for (let i = pfxPwrAcc(W, 'sarc', 3 * Math.exp(-since / 1.1) * (red ? .4 : 1), dt); i > 0; i--) { const to = pfxPwrPick(r, ['led', 'btn0', 'dpadC', 'bzBL', 'bzBR', 'grill'].filter(a => g.hot[a] && a !== bkey)); if (to) shxArc(st, bkey, to, { w: 1.8 }); }
    }
    shxShake(st, Math.max(7 * Math.exp(-since / .45), W.snapT > 0 ? 2.6 * Math.exp(-(t - W.snapT) / .18) : 0));
    if (!W.back && t >= P.back) { W.back = true; shxPopReturn(st, .75); }
  }
}
function pfxPwrUnder(ctx, g, t) { // offene Fassung: Glut, Sockel und die nachfedernde Feder (nur solange der Knopf fort ist)
  const st = _pfx && _pfx.shx, W = _pfx && _pfx.pw; if (!st || !W || !W.banged || !st.pop) return;
  const h = g.hot['btn' + st.pop.idx]; if (!h) return; const since = t - PFX_PWR.bang, rad = W.rad, ret = st.pop.state === 'back' ? Math.max(0, 1 - (t - st.pop.t0) / st.pop.dur) : 1;
  shxSocket(ctx, h[0], h[1], rad, 1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; shxGlow(ctx, h[0], h[1], rad * 2.3, [255, 140, 60], .42 * Math.exp(-since / 1.6) * ret); shxGlow(ctx, h[0], h[1], rad * 1.2, [170, 215, 255], .22 * Math.exp(-since / .6)); ctx.restore();
  const wob = 1 + .6 * Math.exp(-since / .55) * Math.cos(since * 34); // federt nach
  ctx.save(); ctx.beginPath(); ctx.arc(h[0], h[1], rad * .94, 0, Math.PI * 2); ctx.clip(); shxSpring(ctx, h[0], h[1] + rad * .55, rad * .85, rad * .95 * wob * ret, 5); ctx.restore();
}
const PFX_PWR_HOOKS = {
  frame: pfxPwrFrame, under: pfxPwrUnder,
  bounce(st, p, speed) { if (speed > 150) sfx('clink'); if (speed > 300) shxSparks(st, p.x, p.y + p.size * st.g.sc * .45, 7, { ang: -Math.PI / 2, spread: 1.7, speed: [80, 280], gravity: 1200, life: [.2, .45], size: [1, 1.7], hot: .15, floor: p.floor + p.size * st.g.sc * .45 }); },
  snap(st, h) {
    const W = st.owner.pw; W.snapT = st.t; sfx('ok'); pfxPwrVib([25, 20, 40]);
    shxFlash(st, h.x, h.y, { r: 100, a: .55, dur: .16 }); shxRing(st, h.x, h.y, { r: 70, w: 2, dur: .3 });
    shxSparks(st, h.x, h.y, 18, { spread: Math.PI * 2, speed: [100, 420], gravity: 900, life: [.2, .55], size: [1, 1.8], hot: .1 });
    for (let i = 0; i < 2; i++) shxSmoke(st, h.x, h.y, { a: .3, r: 8 });
  }
};

PFX_DEFS['power'] = {
  dur: PFX_PWR.dur, line: 'Puh … das war knapp! ⚡', endAnim: 'look',
  pose(t, k) {
    const P = PFX_PWR, tr = pfxTick(t, 9) % 2;
    if (t < 2.4) return {};
    if (t < 3.6) return { nod: -1 };                                                                                                   // horcht: knistert da was?
    if (t < P.black) return { mood: 'surprised', dx: t > 5 ? Math.round(Math.sin(t * 34)) : 0, armL: .4, armR: .4, legL: tr ? 1 : 0, legR: tr ? 0 : 1 }; // zappelt nervös
    if (t < P.bang) return { mood: 'surprised', squash: 1, armsUp: true };                                                             // Stille: duckt sich
    if (t < P.bang + .95) { const h = pfxArc(t, P.bang, .6, Math.max(2, Math.round(k.room * .6))); return { mood: 'surprised', dy: -h, armsUp: true, squash: t > P.bang + .6 && t < P.bang + .8 ? 1 : 0, legL: 1, legR: 1 }; } // Satz in die Luft
    if (t < PFX_PWR.back) return { mood: 'surprised', armL: .3, armR: .3, nod: 1, squash: t > 7.7 && t < 9.1 && pfxTick(t, 6) % 3 === 0 ? 1 : 0 }; // sieht dem Knopf nach, hustet vom Qualm
    return { mood: t < 11 ? 'surprised' : 'tired', nod: 1 };
  },
  face(t) {
    const P = PFX_PWR, pop = _pfx && _pfx.shx && _pfx.shx.pop, dir = pop ? pop.dir : 1;
    if (t < 2.4) return {};
    if (t < P.black) return { gazeY: 1, gazeX: 1, mouth: 'o', mouthOpen: 1 };
    if (t < P.bang) return { lid: 1, mouth: 'wide', mouthOpen: 2 };
    if (t < P.bang + .95) return { lid: 0, gazeY: -1, mouth: 'wide', mouthOpen: 3 };
    if (t < P.back) return { gazeY: 1, gazeX: dir, mouth: t > 7.7 && t < 9.1 ? 'o' : 'frown', mouthOpen: 1 };
    return { gazeY: 1, gazeX: t < 10.9 ? 1 : 0, mouth: t < 10.9 ? 'o' : 'flat' };
  },
  back(c, t, a) {
    const st = _pfx; if (st && !st.shx) st.shx = shxStart(st, PFX_PWR_HOOKS); // Gehäuse-Overlay läuft in eigener Schleife, gleiche Uhr
    pfxBackShadow(c, t, a);
  },
  front(c, t, a) {
    const st = _pfx; if (!st) return; const W = st.pw || (st.pw = { acc: {}, banged: false, back: false, snapT: -9 });
    W.said = W.said || 0; while (W.said < PFX_PWR_SAY.length && t >= PFX_PWR_SAY[W.said][0]) { petSay([PFX_PWR_SAY[W.said][1], null], true); W.said++; }
  },
  cleanup(st) { shxStop(st.shx); st.shx = null; }
};
