/* ================= ZERSTÖRUNG: NEUE LERN-ATTACKEN (v3.355, Sammelauftrag Welle 5 A3) =================
   Vier Attacken, damit jede Kategorie der Kampfschule (61-kampfschule.js) mindestens zwei hat:
     heilregen   (Heilen) grüne Tropfen regnen über einer Fläche und flicken Brand, Nässe und Grauschleier
     aura        (Heilen) Lichtring um das Pixelmon, heilt alles in der Nähe
     flammenwand (Feuer)  bis zu drei Ziele in einer Reihe fangen nacheinander Feuer
     dornen      (Natur)  Dornen schießen unter dem Ziel hervor und schneiden es an
   Draußen laufen sie wie alle Lern-Attacken erst nach der Kampfschule (atkOutOk). Bauart wie CZ_DO in -actions.js. */
function czHealAround(C, x, y, rad, k) {
  let n = 0;
  czParts(C).forEach(T => { if (T.kind !== 'src' || !T.ref || !T.el || !T.el.isConnected) return; const R = T.el.getBoundingClientRect(), d = Math.hypot(R.left + R.width / 2 - x, R.top + R.height / 2 - y); if (d > rad) return;
    const r = T.ref; r.burn = Math.max(0, r.burn - .25 * k); r.wet = Math.max(0, r.wet - .15 * k); r.gray = Math.max(0, r.gray - .3 * k); r.lit = .35; n++;
    C.parts.push({ k: 'glow', x: R.left + R.width / 2, y: R.top + R.height / 2, vx: czR(-20, 20), vy: czR(-50, -15), g: 0, life: 1, r: czR(3, 6), c: '#8fffa0' }); });
  C.fires.forEach(F => { const R = F.rec && F.rec.el && F.rec.el.getBoundingClientRect(); if (R && Math.hypot(R.left + R.width / 2 - x, R.top - y) < rad) F.hp = Math.max(0, (F.hp || 0) - 4 * k); });
  return n;
}
CZ_DO.heilregen = { dur: 3.2,
  start(C) { const o = C.o, L = czTargets({ noDevice: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), T = czTop(el);
    czHop(o, T.x + czR(-30, 30), T.y, performance.now()); return { x: T.x, y: T.y + 30, w: 240 }; },
  step(C, A, o, t) { o.cz.pose = { mood: t < 1 ? 'surprised' : 'happy', armsUp: t < 2.2, squash: t < .3 ? 1 : 0, bub: t > 2.2 ? 'heart' : null };
    if (t > .6 && t < 2.6 && Math.random() < .9) C.parts.push({ k: 'glow', x: A.x + czR(-A.w / 2, A.w / 2), y: A.y - 160 - czR(0, 40), vx: czR(-8, 8), vy: czR(180, 260), g: 120, life: czR(.7, 1), r: czR(2, 3.5), c: pick(['#6fd06a', '#a8e890', '#c8f8b0', '#5ce1e6']) });
    if (t > 1.4 && !A.healed) { A.healed = 1; czHealAround(C, A.x, A.y, A.w * .75, 1); walkSnd('bling', true); }
    C.light = t > .6 && t < 2.6 ? .12 : 0; return t > A.dur; },
  draw(c, C, A, o, t) { if (t < .4 || t > 2.8) return; const a = Math.min(1, (t - .4) * 2) * Math.min(1, (2.8 - t) * 2);
    c.save(); c.globalAlpha = .55 * a; c.fillStyle = '#4a8a5a'; const y = A.y - 190; c.beginPath(); c.ellipse(A.x, y, A.w / 2, 22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#6fb07a'; c.beginPath(); c.ellipse(A.x - A.w * .2, y - 8, A.w * .25, 16, 0, 0, Math.PI * 2); c.ellipse(A.x + A.w * .18, y - 6, A.w * .22, 14, 0, 0, Math.PI * 2); c.fill(); c.restore(); } };
CZ_DO.aura = { dur: 3.2,
  start(C) { const o = C.o; return { r: 0 }; void o; },
  step(C, A, o, t) { o.cz.pose = { mood: 'happy', armsUp: t > .4 && t < 2.4, squash: t < .3 ? 1 : 0, bub: t > 2.4 ? 'heart' : null };
    A.r = t < .6 ? 0 : Math.min(260, (t - .6) * 220);
    if (t > .6) for (let q = 0; q < 2; q++) { const an = Math.random() * 6.28; C.parts.push({ k: 'glow', x: o.x + Math.cos(an) * A.r, y: o.y - o.hh * .5 + Math.sin(an) * A.r, vx: 0, vy: -30, g: 0, life: .7, r: czR(2, 4), c: pick(['#fff6b0', '#8fffa0', '#ffffff']) }); }
    if (t > 1.6 && !A.healed) { A.healed = 1; czHealAround(C, o.x, o.y - o.hh * .5, 260, 1.2); walkSnd('bling', true); }
    C.light = .1; return t > A.dur; },
  draw(c, C, A, o, t, x, y) { if (A.r <= 0) return; const a = Math.max(0, 1 - A.r / 280);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(160,255,170,${.7 * a})`; c.lineWidth = 4; c.beginPath(); c.arc(x, y - o.hh * .5, A.r, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = `rgba(255,246,176,${.5 * a})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y - o.hh * .5, A.r * .8, 0, Math.PI * 2); c.stroke(); c.restore(); } };
CZ_DO.flammenwand = { dur: 3.4,
  start(C) { const o = C.o, L = czPickNear(czTargets({}), o.x, o.y).slice(0, 14); if (!L.length) return null; const first = czPickTarget(C, L, o) || L[0], y0 = czTop(first).y;
    const row = [first].concat(L.filter(el => el !== first && Math.abs(czTop(el).y - y0) < 50)).slice(0, 3).sort((a, b) => czTop(a).x - czTop(b).x);
    const T = czTop(row[0]); czHop(o, T.x - 30, T.y, performance.now()); return { row, lit: 0 }; },
  step(C, A, o, t) { o.cz.pose = { turn: 1, mood: t < 1 ? 'surprised' : 'happy', armsUp: t > .5 && t < 2.2, squash: t < .3 ? 1 : 0 };
    const i = Math.floor((t - 1) / .35);
    if (t > 1 && i < A.row.length && A.lit <= i) { A.lit = i + 1; const el = A.row[i]; if (el && el.isConnected) { const T = czTop(el); czIgnite(C, el, T.x); walkSnd('kaboom', true); C.light = .35;
      for (let k = 0; k < 10; k++) C.parts.push({ k: 'fire', x: T.x + czR(-T.r.width / 3, T.r.width / 3), y: T.r.bottom, vx: czR(-30, 30), vy: czR(-260, -140), g: 120, life: czR(.4, .8), r: czR(4, 9), c: '' }); } }
    return t > A.dur; } };
CZ_DO.dornen = { dur: 2.8,
  start(C) { const o = C.o, L = czTargets({ noDevice: true }); if (!L.length) return null; const el = czPickTarget(C, L.slice(0, 10), o) || pick(L.slice(0, 10)); if (!el) return null; const T = czTop(el);
    czHop(o, T.r.left - 20, T.y, performance.now()); return { el, R: T.r, n: 4 + Math.floor(Math.random() * 3) }; },
  step(C, A, o, t) { o.cz.pose = { turn: 1, mood: t < 1 ? 'surprised' : 'happy', squash: t > .9 && t < 1.1 ? 2 : 0, armsUp: t > 1 && t < 1.6 };
    if (t > 1.1 && !A.hit) { A.hit = 1; if (!A.el.isConnected) return true; const r = czRec(A.el); if (r) { r.vy -= 160; r.vr += czR(-.5, .5); r.shake = 1.2; } czCut(C, A.el, czR(.3, .5), czR(.5, .7)); walkSnd('pluck', true); }
    return t > A.dur; },
  draw(c, C, A, o, t) { if (t < .9) return; const k = Math.min(1, (t - .9) * 6) * Math.max(0, Math.min(1, (A.dur - t) * 2)), R = A.R, base = R.bottom + 6;
    c.save(); for (let i = 0; i < A.n; i++) { const x = R.left + (i + .5) * R.width / A.n, h = (26 + (i % 2) * 14) * k;
      c.fillStyle = '#2f7a3a'; c.beginPath(); c.moveTo(x - 7, base); c.lineTo(x, base - h); c.lineTo(x + 7, base); c.closePath(); c.fill();
      c.fillStyle = '#7ad97a'; c.beginPath(); c.moveTo(x - 2, base); c.lineTo(x, base - h + 4); c.lineTo(x + 1, base); c.closePath(); c.fill(); } c.restore(); } };
['heilregen', 'aura', 'flammenwand', 'dornen'].forEach(id => { if (!CZ_ACTS.includes(id)) CZ_ACTS.push(id); });
Object.assign(CZ_NAMES, { heilregen: ['+', 'Heilregen: grüne Tropfen flicken Schäden'], aura: ['+', 'Schutz-Aura: Lichtring heilt alles in der Nähe'],
  flammenwand: ['*', 'Flammenwand: eine Reihe fängt Feuer'], dornen: ['^', 'Dornenfalle: Dornen schießen unter dem Ziel hervor'] });
