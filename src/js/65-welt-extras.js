/* ================= AUSSEN-ANIMATIONEN (v3.224) =================
   Das Pixelmonster ist DRAUSSEN (Magischer Port, 65-welt-ausflug.js) und macht dort besondere Dinge – Wunsch von Andi (29.11.2026):
     putzen      – seilt sich am Gerät ab und schrubbt Ei/Konsole mit einem echten Schwamm, danach glänzt das Gehäuse
     bazooka     – irgendein Boss (alle aus FOES + eigene) taucht irgendwo auf → Bazooka, Rakete, KAWUMM
     zettel      – der Zettel-Assistent erscheint irgendwo und will helfen → „Ich bin schon sein Partner!“ + Flip-Flop
     muenzen     – wirft Münzen in die Luft (mal drei, mal ein ganzer Regen)
     muenzwurf   – wirft eine Münze nach vorne gegen die Scheibe (zu dir) – PLING, kleiner Sprung im Glas, rutscht runter
     hausmeister – Staubwolke, Hausmeister-Outfit (Kostüm k_hausmeister), kehrt mit dem Besen oder schraubt an einem Knopf
     questpin    – klebt einen Zettel mit der nächsten offenen Quest von innen an die Scheibe und tippt drauf
     klopfen     – kommt ganz nah an die Scheibe und klopft (tok tok)
   Begriffe Innen-/Außenwelt/Scheibe: docs/16-register.md §6.
   Aufbau: Eintrag in WALK_EXTRA {w, dur, gap, start(o, ts) → Zustand | 'moving' | false, pose(o, t, a, ts, ps), draw(c, o, t, ts, b, x, y, ps), under?}
     start: false = geht gerade nicht · 'moving' = Figur springt erst zum passenden Platz (o.afterExtra) · Objekt = Zustand (a.S)
     pose:  Teil-Pose (wie walkPose), dazu ps.costume, ps.sc (Größe, näher an der Scheibe), ps.under (zeichnet vor der Figur), ps.hidePet
   Fixpunkte: walkAnc(o, p, x, y, ps) → Kopf, Augen, Nase, Hände, Füße in Bildschirm-Pixeln (wie pfxAnchor im Display).
   Abbruch (Fenster, Fallen, Heimweg, Ausweichen ist gesperrt) beendet die Animation – Requisiten verschwinden, Kostüm mit Staubwolke.
   Auswahl: walkThink (Gewicht w, Mindestabstand gap) · DEV-Pult „Draußen“ (WALK_DEV_NAMES) · Zufalls-Auslöser 67-reiter-anim. */

/* Fixpunkte der Figur draußen (Bildschirm-px). x/y = Füße wie in walkDraw; turn 1 = schaut nach rechts → vordere Hand rechts */
function walkAnc(o, p, x, y, ps = {}) {
  const g = speciesGeo(p.stage, p.line), k = o.k * (ps.sc || 1), Y = v => y + (v - g.bottom) * k, big = g.s >= 4 || p.stage >= 4, fr = (ps.turn || 0) >= 0 ? 1 : -1;
  const hand = Y(g.armY != null ? g.armY : Math.round((g.top + g.bottom) / 2)), hx = (g.brx + 1) * k;
  return { top: Y(g.top), eye: Y(g.eyeY), nose: Y(typeof faceNoseY === 'function' ? faceNoseY(g.eyeY, big) : g.eyeY + 2), mouth: Y(g.eyeY + (big ? 5 : 3)), feet: y,
    handL: { x: x - hx, y: hand }, handR: { x: x + hx, y: hand }, front: { x: x + fr * hx, y: hand }, back: { x: x - fr * hx, y: hand }, fr, k };
}
const walkExBot = () => { const nav = document.getElementById('nav'); return nav ? nav.getBoundingClientRect().top - 20 : innerHeight - 90; };
function walkExSpot(o, minD = 150) { const at = walkZapSpot(innerWidth, innerHeight, o.top + 70, Math.min(o.bot || innerHeight, walkExBot()), o.x, o.y - o.hh / 2, Math.random, o.tabu); return at && Math.hypot(at.x - o.x, at.y - o.y) >= minD ? at : at; }
const walkU = o => Math.max(2, Math.round(o.hh / 15));
function walkBz(c, hx, hy, dir, aim, u, rec) { // Bazooka auf der Schulter, zeigt in Blickrichtung (Pixel-Blöcke à u)
  aim = Math.max(-1.35, Math.min(1.35, aim)); c.save(); c.translate(Math.round(hx - dir * Math.cos(aim) * rec), Math.round(hy - Math.sin(aim) * rec)); c.scale(dir, 1); c.rotate(aim);   // v3.242: zielt voll auf den Gegner (auch steil nach oben/unten)
  const R = raR(c, 0, 0, u, 1), O = (x, y, w, h) => R(x - 1, y - 1, w + 2, h + 2, '#1a1030');
  O(-8, -3, 22, 6); O(14, -4, 3, 8); O(-11, -4, 3, 8); O(-2, 3, 3, 4);
  R(-8, -3, 22, 6, '#58d26b'); R(-8, -3, 22, 1, '#a8f0a0'); R(-8, 2, 22, 1, '#2f8a3c'); R(14, -4, 3, 8, '#3a3a4a'); R(-11, -4, 3, 8, '#ff5ab0'); R(-2, 3, 3, 4, '#6d3fd9');
  [[-4, -1], [4, -1]].forEach(([sx, sy]) => { R(sx, sy - 1, 1, 3, '#ffe14f'); R(sx - 1, sy, 3, 1, '#ffe14f'); }); c.restore();
  return { x: hx + dir * Math.cos(aim) * 17 * u, y: hy + Math.sin(aim) * 17 * u, aim };
}
function walkSponge(c, x, y, u, t) { // Schwamm: gelb mit grüner Scheuerseite, Poren – gut als Schwamm erkennbar
  const R = raR(c, Math.round(x), Math.round(y), u, 1); R(-4, -3, 9, 7, '#1a1030'); R(-3, -2, 7, 5, '#ffd23f'); R(-3, -2, 7, 2, '#3fb950'); R(-3, -2, 7, 1, '#7fe07a');
  [[-2, 1], [1, 2], [3, 1], [0, 1]].forEach(([px, py]) => R(px, py, 1, 1, '#c79a1a')); if (Math.floor(t * 8) % 2) R(4, -3, 1, 1, '#ffffff');
}
function walkCoin(c, x, y, u, spin) { const w = Math.max(1, Math.round(Math.abs(Math.cos(spin)) * 3)); const R = raR(c, Math.round(x), Math.round(y), u, 1);
  R(-w - 1, -4, 2 * w + 3, 9, '#1a1030'); R(-w, -3, 2 * w + 1, 7, '#ffcf3f'); R(-w, -3, 2 * w + 1, 1, '#fff2a0'); R(-w, 3, 2 * w + 1, 1, '#c77a1a'); if (w > 1) R(0, -1, 1, 3, '#c77a1a'); }
const WALK_BZ_SAY = ['Bazooka-Zeit!', 'Ohren zuhalten!', 'Das ist MEIN Revier!', 'Einmal Konfetti, bitte!', 'Na warte!', 'Überraschung!', 'Zielen, atmen, Konfetti!', 'Das gibt ein Pixel-Feuerwerk!', 'Achtung, Rückstoß!', 'Ich hab da was Großes dabei.', 'Volle Deckung!', 'Bumm macht glücklich.'];

const WALK_EXTRA = {
  putzen: { w: 3, dur: 7.6, gap: 6 * 60000,
    start(o, ts) { const dev = document.querySelector('.device'); if (!dev) return false; const r = dev.getBoundingClientRect(); if (r.top < o.top || r.bottom < o.top + 60) return false;
      const q = o.plats.find(x => x.el === dev); if (!q) return false;
      if (!o.plat || o.plat.key !== q.key) { walkJump(o, q, ts); o.afterExtra = 'putzen'; return 'moving'; }
      const side = o.off0 < q.w / 2 ? -1 : 1, want = side < 0 ? q.w * .2 : q.w * .8;   // seitlich am Gehäuse, nicht vor dem Display
      if (Math.abs(o.off0 - want) > 14) { o.tx = clamp(want, o.m, q.w - o.m); o.afterExtra = 'putzen'; return 'moving'; }
      const drop = clamp(Math.round(r.height * .56), 50, 240), sx = side < 0 ? [.06, .3] : [.7, .94], sm = Array.from({ length: 7 }, (_, i) => ({ x: sx[0] + Math.random() * (sx[1] - sx[0]), y: .42 + Math.random() * .42, r: 3 + Math.floor(Math.random() * 3), at: 1.4 + i * .62 }));
      walkSnd('scrub', true); return { drop, sm, dev, side }; },
    pose(o, t, a) { const S2 = a.S, d = t < 1 ? t : t < 6.1 ? 1 : Math.max(0, 1 - (t - 6.1) / .9), e = d < .5 ? 2 * d * d : 1 - Math.pow(-2 * d + 2, 2) / 2, scrub = t > 1.1 && t < 6.1;
      return { dy: Math.round(S2.drop * e), turn: -S2.side, mood: t > 6.1 ? 'happy' : scrub ? 'happy' : 'surprised', armsUp: scrub ? Math.floor(t * 6) % 2 === 0 : t < 1, under: true, bub: t > 6.4 ? 'heart' : null }; },
    under(c, o, t, ts, b, x, y) { const n = Math.max(1, Math.ceil((y - o.hh * .9 - o.y) / b)); c.fillStyle = '#c8a060'; for (let i = 0; i <= n; i++) c.fillRect(Math.round(x + Math.sin(i * .5 + t * 3) * .6), Math.round(o.y + i * b), b, b); c.fillStyle = '#1a1030'; c.fillRect(Math.round(x) - 2 * b, Math.round(o.y) - b, 5 * b, b); },
    draw(c, o, t, ts, b, x, y, ps) { const S2 = o.act.S, r = S2.dev.isConnected ? S2.dev.getBoundingClientRect() : null; if (!r) return;
      const u = walkU(o), A = walkAnc(o, S.pet, x, y, ps), Fm = typeof czForm === 'function' ? czForm(S2.dev) : null;
      S2.sm.forEach(m => { const al = t < m.at ? 1 : Math.max(0, 1 - (t - m.at) / .45); if (al <= 0) return; c.globalAlpha = al * .85; let mx = r.left + m.x * r.width, my = r.top + m.y * r.height; if (Fm) [mx, my] = Fm.project(mx, my, 10);   /* v3.257: Flecken liegen AUF dem Ei, nicht in der leeren Ecke */ c.fillStyle = (m.r % 2) ? '#6a5a40' : '#8a7a5a';
        for (let j = -m.r; j <= m.r; j++) for (let i = -m.r; i <= m.r; i++) if (i * i + j * j <= m.r * m.r + 1 && (i + j + m.r) % 3) c.fillRect(Math.round(mx + i * u), Math.round(my + j * u), u, u); c.globalAlpha = 1; });
      if (t > 1.1 && t < 6.1) { const a = t * 7, sx = x + S2.side * (o.m + 6 * u) + Math.cos(a) * 5 * u, sy = A.front.y + Math.sin(a) * 4 * u + 2 * u; walkSponge(c, sx, sy, u, t);
        if (Math.random() < .35) o.fx.push({ x: sx + (Math.random() - .5) * 10 * u, y: sy - u * 2, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 30, g: -25, life: .7 + Math.random() * .5, c: Math.random() < .6 ? '#ffffff' : '#cdefff' }); }
      if (t > 6.1 && !S2.shine) { S2.shine = 1; S.ui.shineAt = now(); if (typeof raShine === 'function') raShine(); walkPuff(o, r.left + r.width / 2, r.top + r.height / 2, 18, ['#ffffff', '#fff6b0', '#cdefff']); walkSnd('bling', true); S.stats.cleanOut = (S.stats.cleanOut || 0) + 1; save(); }
      if (t > 6.1) { const s = Math.floor(t * 8) % 2; [[.2, .3], [.75, .5], [.45, .8]].forEach(([fx, fy], i) => { const sx = Math.round(r.left + fx * r.width), sy = Math.round(r.top + fy * r.height); if ((s + i) % 2) { c.fillStyle = '#ffffff'; c.fillRect(sx - 3 * u, sy, 7 * u, u); c.fillRect(sx, sy - 3 * u, u, 7 * u); } }); }
    } },
  bazooka: { w: 2, dur: 4.4, gap: 4 * 60000,
    start(o) { if (typeof FOES === 'undefined' || typeof foeThumb !== 'function') return false; const at = walkExSpot(o); if (!at) return false;
      const looks = [...new Set(FOES.map(f => f.look).concat((S.foes || []).map(f => f.look)).filter(Boolean))], look = pick(looks.filter(l => l !== o.bzLook)) || looks[0]; o.bzLook = look;
      walkPuff(o, at.x, at.y, 8, ['#ffffff', '#b9a8e8']); walkSnd('gasp', true); return { look, x: at.x, y: at.y, dir: at.x < o.x ? -1 : 1, say: sayPick('bz', WALK_BZ_SAY) }; },
    pose(o, t, a) { const Z = a.S, hit = t > 2.5; return { turn: Z.dir, mood: t < .9 ? 'surprised' : hit ? 'happy' : 'idle', bub: t > .35 && t < .9 ? 'excl' : t > 3.2 ? 'heart' : null, dx: t > 1.8 && t < 2 ? -Z.dir * 2 : 0,
      dy: hit && t > 2.8 ? -Math.round(Math.abs(Math.sin((t - 2.8) * Math.PI * 2.4)) * 5 * o.k) : 0, armsUp: hit && t > 2.8 && Math.floor(t * 5) % 2 === 0 }; },
    draw(c, o, t, ts, b, x, y, ps) { const Z = o.act.S, k = o.k, u = walkU(o), img = foeThumb(Z.look, 48), S0 = Math.round(48 * k * .8);
      if (t < 2.5) { const s = Math.round(S0 * Math.min(1, t / .35)), near = t > 1.9 ? (Math.floor(t * 30) % 2 ? 2 : -2) * k : Math.round(Math.sin(t * 9) * k * .6); if (s > 0) c.drawImage(img, Math.round(Z.x - s / 2 + near), Math.round(Z.y - s / 2), s, s); }
      const A = walkAnc(o, S.pet, x, y, ps), hx = x + Z.dir * o.m * .2, hy = A.top + o.hh * .25, want = Math.atan2(Z.y - hy, Math.max(8, (Z.x - hx) * Z.dir)); Z.aimS = Z.aimS == null ? want * .3 : Z.aimS + (want - Z.aimS) * .18; const aim = Z.aimS;   // v3.242: schwenkt sanft auf das Ziel
      if (t > .9 && t < 2.9) { const mz = walkBz(c, hx, hy, Z.dir, aim, u, t > 1.8 && t < 2.05 ? (2.05 - t) * 10 : 0); if (t < 1.8) { c.fillStyle = Math.floor(t * 10) % 2 ? '#ffe14f' : '#ff8a00'; c.fillRect(Math.round(mz.x) - u, Math.round(mz.y) - u, 2 * u, 2 * u); } if (!Z.from && t >= 1.8) { Z.from = mz; walkSnd('hit', true); walkPuff(o, mz.x, mz.y, 10, ['#ffffff', '#c9c9d9']); } }
      if (t > .9 && t < 1.9) raBubble(c, x + Z.dir * 10, A.top - 6 * k, Z.say, k, Z.dir > 0 ? 1 : -1);
      if (Z.from && t >= 1.8 && t < 2.5) { const e = (t - 1.8) / .7, rx = Z.from.x + (Z.x - Z.from.x) * e, ry = Z.from.y + (Z.y - Z.from.y) * e - Math.sin(e * Math.PI) * 8, ang = Math.atan2(Z.y - Z.from.y, Z.x - Z.from.x);   // v3.242: Rakete fliegt fast gerade aus dem Rohr ins Ziel
        if (Math.random() < .8) o.fx.push({ x: rx, y: ry, vx: (Math.random() - .5) * 20, vy: -10, g: -20, life: .6, c: Math.random() < .5 ? '#d9d9e6' : '#ffffff' });
        c.save(); c.translate(Math.round(rx), Math.round(ry)); c.rotate(ang); const R = raR(c, 0, 0, u, 1); R(-5, -2, 9, 4, '#1a1030'); R(-4, -1, 7, 2, '#ffffff'); R(3, -1, 2, 2, '#ff3d6d'); R(-6, -3, 2, 1, '#ff3d6d'); R(-6, 2, 2, 1, '#ff3d6d'); R(-8 - Math.floor(t * 20) % 2, -1, 2, 2, '#ffe14f'); c.restore(); }
      if (t >= 2.5 && !Z.boom) { Z.boom = 1; raBoom(o, Z.x, Z.y, S0, img); if (typeof otImpulse === 'function') otImpulse(Z.x, Z.y, S0 * 2, 700);   /* v3.244: Spielzeug fliegt mit */ S.stats.bazooka = (S.stats.bazooka || 0) + 1; if (typeof checkAch === 'function') checkAch(); }
    } },
  zettel: { w: 2, dur: 7.2, gap: 6 * 60000,
    start(o) { const at = walkExSpot(o, 120); if (!at) return false; return { zx: at.x, zy: at.y, from: at.x > innerWidth / 2 ? innerWidth + 60 : -60 }; },
    pose(o, t, a) { const Z = a.S, d = Z.zx < o.x ? -1 : 1; return { turn: d, mood: t < 2.4 ? 'surprised' : t < 3.95 ? 'idle' : 'happy', squash: t > 2.4 && t < 3.5 ? 1 : 0, armsUp: (t > 3.5 && t < 3.8) || (t > 4.6 && t < 6.6 && Math.floor(t * 5) % 2 === 0) }; },
    draw(c, o, t, ts, b, x, y, ps) { const Z = o.act.S, k = o.k, u = Math.round(k * 1.4), A = walkAnc(o, S.pet, x, y, ps);
      let zx = Z.zx, zy = Z.zy, rot = Math.sin(t * 3) * .08, sq = 1; const hitT = 3.6 + Math.min(.8, Math.hypot(Z.zx - x, Z.zy - A.front.y) / 600);
      if (t < .9) { const e = t / .9; zx = Z.from + (Z.zx - Z.from) * (1 - Math.pow(1 - e, 2)); zy = Z.zy - Math.sin(e * Math.PI) * 30; rot = Math.sin(t * 14) * .25; }
      else if (t < hitT) { zy = Z.zy + Math.round(Math.sin(t * 4) * 3 * k); }
      else { const e = t - hitT; sq = e < .25 ? 1 - e * 1.6 : .6; zx = Z.zx + Math.sign(Z.zx - x || 1) * e * 110 + Math.sin(e * 6) * 20; zy = Z.zy + e * e * 160; rot = .6 + e * 2.2; }
      if (zy < innerHeight + 80) raNote(c, zx, zy, rot, sq, u, t, t > hitT);
      if (t > 1.1 && t < 3.3) raBubble(c, Z.zx - 10, Z.zy - 12 * k, 'Hallo! Soll ich dir bei deinen Quests helfen? Ich bin ein super Assistent!', k, 1);
      if (t > 2.5 && t < 3.6) raBubble(c, x + 10, A.top - 8 * k, 'Ich bin schon sein Partner!', k, Z.zx < x ? 1 : -1);
      if (t > 3.6 && t < hitT) { const e = (t - 3.6) / (hitT - 3.6), fx = A.front.x + (Z.zx - A.front.x) * e, fy = A.front.y + (Z.zy - A.front.y) * e - Math.sin(e * Math.PI) * 60; raFlip(c, fx, fy, k, t * 14); }
      if (t >= hitT && t < hitT + 1.3) { const e = t - hitT; raFlip(c, Z.zx - Math.sign(Z.zx - x || 1) * e * 60, Z.zy + e * 140 + e * e * 200 - 40 * Math.sin(e * 4), k, 2 + e * 9);
        if (!Z.bonk) { Z.bonk = 1; walkPuff(o, Z.zx, Z.zy - 6 * k, 14, ['#ffe14f', '#ffffff', '#ff8fc7']); walkSnd('hit', true); S.stats.zettel = (S.stats.zettel || 0) + 1; if (typeof checkAch === 'function') checkAch(); } }
    } },
  muenzen: { w: 4, dur: 4.4, gap: 2 * 60000,
    start() { const many = Math.random() < .4; return { n: many ? rint(14, 26) : rint(2, 5), coins: null }; },
    pose(o, t) { return { mood: 'happy', armsUp: t < .9 ? Math.floor(t * 8) % 2 === 0 : t > 2.6 && Math.floor(t * 4) % 2 === 0, bub: t > 1.4 && t < 2.6 ? 'coin' : null, turn: 0 }; },
    draw(c, o, t, ts, b, x, y, ps) { const Z = o.act.S, u = walkU(o), A = walkAnc(o, S.pet, x, y, ps), dt = Math.min(.05, (ts - (Z.last || ts)) / 1000); Z.last = ts;
      if (!Z.coins && t > .25) { Z.coins = Array.from({ length: Z.n }, (_, i) => ({ x: A.handR.x - (i % 2) * (A.handR.x - A.handL.x), y: A.handR.y, vx: (Math.random() - .5) * (Z.n > 8 ? 300 : 160), vy: -260 - Math.random() * (Z.n > 8 ? 260 : 160), sp: Math.random() * 6, land: 0, d: i * (Z.n > 8 ? .03 : .12) })); walkSnd(Z.n > 8 ? 'chest' : 'coin', true); }
      if (!Z.coins) return; const floor = o.y;
      Z.coins.forEach(q => { if (t < .25 + q.d) return; if (!q.land) { q.vy += 620 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.sp += dt * 14; if (q.y >= floor - 3 * u && q.vy > 0) { if ((q.bn || 0) >= 2) { q.land = t; q.y = floor - 3 * u; } else { q.bn = (q.bn || 0) + 1; q.vy *= -.45; q.vx *= .6; q.y = floor - 3 * u; walkSnd('coin'); } } }
        const al = q.land ? Math.max(0, 1 - Math.max(0, t - q.land - .6) / .9) : 1; if (al <= 0) return; c.globalAlpha = al; walkCoin(c, q.x, q.y, u, q.land ? 0 : q.sp); c.globalAlpha = 1; });
      if (Z.n > 8 && t > .3 && t < 1.4 && Math.random() < .5) o.fx.push({ x: x + (Math.random() - .5) * 40, y: A.top - Math.random() * 40, vx: 0, vy: -10, g: 0, life: .4, c: '#fff6b0' });
    } },
  muenzwurf: { w: 2, dur: 3.4, gap: 4 * 60000,
    start(o) { const tx = clamp(o.x + (Math.random() - .5) * 120, 60, innerWidth - 60), ty = clamp(o.y - o.hh - 60 - Math.random() * 80, o.top + 60, innerHeight * .6); return { tx, ty }; },
    pose(o, t) { return { turn: 0, mood: t < .5 ? 'happy' : t < 1.2 ? 'surprised' : 'happy', armsUp: t > .3 && t < .55, squash: t > .3 && t < .5 ? 1 : 0, dy: t > 1.4 && t < 2.6 ? -Math.round(Math.abs(Math.sin((t - 1.4) * Math.PI * 2)) * 4 * o.k) : 0, bub: t > 1.5 && t < 2.8 ? 'note' : null }; },
    draw(c, o, t, ts, b, x, y, ps) { const Z = o.act.S, u = Math.max(2, Math.round(walkU(o) * .8)), A = walkAnc(o, S.pet, x, y, ps);
      if (t > .45 && t < 1.2) { const e = (t - .45) / .75, ee = e * e, cx = A.front.x + (Z.tx - A.front.x) * e, cy = A.front.y + (Z.ty - A.front.y) * e - Math.sin(e * Math.PI) * 50, U = Math.round(u + (7 - u) * ee); walkCoin(c, cx, cy, Math.max(2, U), t * 18); }
      if (t >= 1.2) { if (!Z.hit) { Z.hit = 1; walkSnd('clink', true); walkPuff(o, Z.tx, Z.ty, 16, ['#ffffff', '#fff6b0', '#cdefff']); }
        const e = t - 1.2, al = Math.max(0, 1 - Math.max(0, e - 1.2) / .9), s = 7 / u, slide = e > .45 ? (e - .45) * (e - .45) * 260 : 0;
        c.save(); c.globalAlpha = al; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = Math.max(1, u * .5);       // kleiner Sprung im Glas
        [[-1, -.6, 26], [.9, -.8, 22], [1, .4, 30], [-.7, .9, 20], [.1, 1, 16], [-1, .2, 24]].forEach(([dx, dy, L]) => { c.beginPath(); c.moveTo(Z.tx, Z.ty); c.lineTo(Z.tx + dx * L * .5 + dy * 3, Z.ty + dy * L * .5); c.lineTo(Z.tx + dx * L, Z.ty + dy * L); c.stroke(); });
        if (e < .35) { const r = 10 + e * 90; c.globalAlpha = al * (1 - e / .35); c.beginPath(); c.arc(Z.tx, Z.ty, r, 0, Math.PI * 2); c.stroke(); }
        c.globalAlpha = al; walkCoin(c, Z.tx, Z.ty + slide, Math.round(u * s), 0);
        if (e < .9) { c.font = '900 ' + Math.round(14 + u * 2) + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#1a1030'; c.strokeText('PLING!', Z.tx, Z.ty - u * s * 6); c.fillStyle = '#ffe14f'; c.fillText('PLING!', Z.tx, Z.ty - u * s * 6); }
        c.restore(); }
    } },
  hausmeister: { w: 3, dur: 7.2, gap: 5 * 60000,
    start(o, ts) { const isBtn = q => q && q.el && q.el.matches && q.el.matches('button,.btn,.act,.xpbtn'), pl = o.plat;
      if (isBtn(pl)) return { mode: 'schraube', el: pl.el };
      if (pl && pl.w >= 90 && Math.random() < .6) return { mode: 'besen' };
      const btn = o.plats.filter(q => q.key !== (pl && pl.key) && isBtn(q) && walkSpot(o, q, q.w / 2) != null && Math.hypot(q.x1 + q.w / 2 - o.x, q.y - o.y) < 360)[0];
      if (btn) { walkJump(o, btn, ts); o.afterExtra = 'hausmeister'; return 'moving'; }
      return pl && pl.w >= 60 ? { mode: 'besen' } : false; },
    pose(o, t, a) { const Z = a.S, on = t > .35 && t < 6.5, work = t > .8 && t < 6.2, pl = o.plat; let dx = 0, turn = 0;
      if (Z.mode === 'besen' && work && pl) { const amp = Math.min(22 * o.k, Math.max(0, Math.min(o.off0 - o.m, pl.w - o.off0 - o.m))); dx = Math.round(Math.sin((t - .8) * 1.4) * amp); turn = Math.cos((t - .8) * 1.4) >= 0 ? 1 : -1; }
      return { costume: on ? 'k_hausmeister' : null, dx, turn, step: Z.mode === 'besen' && work && Math.floor(t * 6) % 2 === 0, squash: Z.mode === 'schraube' && work ? 2 : 0, mood: 'happy', armsUp: Z.mode === 'schraube' && work ? Math.floor(t * 5) % 2 === 0 : false }; },
    draw(c, o, t, ts, b, x, y, ps) { const Z = o.act.S, u = walkU(o), A = walkAnc(o, S.pet, x, y, ps);
      if (t < .5 && !Z.p0) { Z.p0 = 1; walkPuff(o, o.x, o.y - o.hh / 2, 18, ['#ffffff', '#d8d0c4', '#c9b8e8']); walkSnd('boing', true); }
      if (t < .5) { c.save(); c.globalAlpha = 1 - t / .5; c.fillStyle = '#f4f0ea'; for (let i = 0; i < 9; i++) { const a = i * .7 + t * 4, r = (10 + i * 3) * o.k * .5; c.beginPath(); c.arc(x + Math.cos(a) * r, y - o.hh / 2 + Math.sin(a) * r * .7, (6 + (i % 3) * 3) * o.k * .5, 0, Math.PI * 2); c.fill(); } c.restore(); }
      if (!(t > .8 && t < 6.2)) return;
      if (t > 1 && t < 2.8) raBubble(c, x + 10, A.top - 6 * o.k, Z.mode === 'besen' ? 'Ordnung muss sein!' : 'Hier wackelt was … gleich fest!', o.k, 1);
      if (Z.mode === 'besen') { const fr = ps.turn || 1, hx = A.front.x, hy = A.front.y, bx = x + fr * o.m * 1.6, by = y - u; c.fillStyle = '#8a5427'; const n = Math.ceil(Math.hypot(bx - hx, by - hy) / u); for (let i = 0; i <= n; i++) c.fillRect(Math.round(hx + (bx - hx) * i / n), Math.round(hy + (by - hy) * i / n), u, u);
        const sw = Math.floor(t * 10) % 2; c.fillStyle = '#1a1030'; c.fillRect(Math.round(bx - 4 * u), Math.round(by - u), 8 * u, 2 * u + u); c.fillStyle = '#ffcf3f'; for (let i = -3; i <= 3; i++) c.fillRect(Math.round(bx + i * u + (sw ? fr * u * .5 : 0)), Math.round(by), u, 2 * u);
        if (Math.random() < .5) o.fx.push({ x: bx + fr * 4 * u, y: by + u, vx: fr * (30 + Math.random() * 40), vy: -10 - Math.random() * 20, g: 40, life: .6, c: Math.random() < .5 ? '#b9b0a0' : '#d8d0c4' }); }
      else { const el = Z.el; if (el && el.isConnected) { el.classList.add('walkfix'); clearTimeout(el._wf); el._wf = setTimeout(() => el.classList.remove('walkfix'), 260); }
        const sx = A.front.x, sy = A.front.y + 2 * u, tip = y + u, rot = Math.floor(t * 12) % 2;
        c.fillStyle = '#1a1030'; c.fillRect(Math.round(sx - 2 * u), Math.round(sy - 3 * u), 5 * u, 5 * u); c.fillStyle = rot ? '#e0322f' : '#ff5a5a'; c.fillRect(Math.round(sx - u), Math.round(sy - 2 * u), 3 * u, 3 * u);
        c.fillStyle = '#c0c0d8'; for (let yy = sy + u; yy < tip; yy += u) c.fillRect(Math.round(sx), Math.round(yy), u, u);
        if (Math.random() < .25) o.fx.push({ x: sx, y: tip, vx: (Math.random() - .5) * 80, vy: -40 - Math.random() * 50, g: 160, life: .35, c: Math.random() < .5 ? '#ffe14f' : '#ffffff' }); }
    } },
  questpin: { w: 3, dur: 5.6, gap: 5 * 60000,
    start() { const L = typeof qsOpenList === 'function' ? qsOpenList() : []; const h = L[0]; return { name: h ? h.name : '', n: L.length, rot: (Math.random() - .5) * .12 }; },
    pose(o, t) { return { turn: 0, mood: 'happy', armsUp: (t < .5) || (t > 1.4 && t < 3.6 && Math.floor(t * 4) % 2 === 0), bub: t > 3.8 && t < 4.8 ? 'heart' : null }; },
    draw(c, o, t, ts, b, x, y, ps) { const Z = o.act.S, A = walkAnc(o, S.pet, x, y, ps), W2 = Math.min(200, innerWidth * .52), H2 = Math.round(W2 * .62);
      const e = clamp((t - .2) / .5, 0, 1), out = t > 4.8 ? (t - 4.8) / .8 : 0, s = (.15 + .85 * e) * (1 - out * .3), cx = A.front.x + (clamp(x, W2 / 2 + 8, innerWidth - W2 / 2 - 8) - A.front.x) * e, cy0 = A.top - 10 * o.k - H2 / 2, cyT = cy0 - H2 / 2 < o.top + 8 ? y + H2 / 2 + 14 : cy0, cy = A.front.y + (clamp(cyT, o.top + H2 / 2 + 8, innerHeight - H2 / 2 - 96) - A.front.y) * e - out * 60;
      if (s <= 0) return; c.save(); c.globalAlpha = 1 - out; c.translate(Math.round(cx), Math.round(cy)); c.rotate(Z.rot + out * .6); c.scale(s, s);
      c.fillStyle = 'rgba(26,16,48,.35)'; c.fillRect(-W2 / 2 + 4, -H2 / 2 + 4, W2, H2); c.fillStyle = '#1a1030'; c.fillRect(-W2 / 2 - 2, -H2 / 2 - 2, W2 + 4, H2 + 4); c.fillStyle = '#fff6a8'; c.fillRect(-W2 / 2, -H2 / 2, W2, H2);
      c.fillStyle = 'rgba(200,220,255,.75)'; c.fillRect(-W2 / 2 - 8, -H2 / 2 - 6, 30, 12); c.fillRect(W2 / 2 - 22, -H2 / 2 - 6, 30, 12);   // Klebestreifen an der Scheibe
      c.textAlign = 'center'; c.fillStyle = '#7a5cd0'; c.font = '800 10px system-ui, sans-serif'; c.fillText(Z.name ? 'ALS NÄCHSTES' : 'HEUTE', 0, -H2 / 2 + 20);
      c.fillStyle = '#1a1030'; c.font = '700 15px "Segoe Print", "Bradley Hand", casual, cursive'; const txt = Z.name || 'Alles erledigt! ★', words = txt.split(' '), lines = ['']; words.forEach(w => { const tl = (lines[lines.length - 1] + ' ' + w).trim(); if (c.measureText(tl).width > W2 - 20 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tl; });
      lines.slice(0, 3).forEach((l, i) => c.fillText(l, 0, -4 + i * 18 - (Math.min(3, lines.length) - 1) * 9)); if (Z.n > 1) { c.fillStyle = '#7a6a90'; c.font = '600 10px system-ui, sans-serif'; c.fillText(`+ ${Z.n - 1} weitere offen`, 0, H2 / 2 - 10); }
      c.restore();
      if (t > 1.4 && t < 3.6 && Math.floor(t * 4) % 2 === 0) { c.fillStyle = 'rgba(255,255,255,.85)'; const r = 6 + ((t * 8) % 2) * 4; c.fillRect(Math.round(cx - r), Math.round(cy + H2 / 2 - 6), 2 * r, 2); }
      if (!Z.snd && t > .5) { Z.snd = 1; walkSnd('bling'); }
    } },
  klopfen: { w: 6, dur: 2.8, gap: 40000,
    start() { return {}; },
    pose(o, t) { const e = t < .5 ? t / .5 : t > 2.3 ? Math.max(0, 1 - (t - 2.3) / .5) : 1; const knock = [.8, 1.1, 1.45].some(k2 => t > k2 && t < k2 + .12);
      return { sc: 1 + .45 * e, dy: Math.round(4 * o.k * e), turn: 0, mood: t > 1.7 ? 'happy' : 'idle', armsUp: knock, bub: t > 1.75 && t < 2.3 ? 'q' : null }; },
    draw(c, o, t, ts, b, x, y, ps) { const A = walkAnc(o, S.pet, x, y, ps), u = walkU(o);
      [.8, 1.1, 1.45].forEach((k2, i) => { const e = t - k2; if (e < 0 || e > .55) return; if (!o.act.S['k' + i]) { o.act.S['k' + i] = 1; walkSnd('clink', true); }
        const px = A.front.x - A.fr * u * 2, py = A.top + o.hh * .3, r = 4 + e * 70; c.save(); c.globalAlpha = 1 - e / .55; c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1, u * .6); c.beginPath(); c.ellipse(px, py, r, r * .8, 0, 0, Math.PI * 2); c.stroke();
        c.font = '900 ' + Math.round(11 + u) + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#1a1030'; c.strokeText('tok', px + (i - 1) * 18, py - 14 - e * 20); c.fillStyle = '#ffffff'; c.fillText('tok', px + (i - 1) * 18, py - 14 - e * 20); c.restore(); });
    } },
};
Object.entries(WALK_EXTRA).forEach(([n, E]) => { WALK_ACTS[n] = { w: E.w, dur: E.dur }; });
Object.assign(WALK_DEV_NAMES, { putzen: ['🧽', 'Gehäuse putzen (Schwamm)'], bazooka: ['💥', 'Bazooka gegen Boss'], zettel: ['🩴', 'Zettel-Assistent + Flip-Flop'], muenzen: ['🪙', 'Münzregen'], muenzwurf: ['🫵', 'Münze gegen die Scheibe'],
  hausmeister: ['🧹', 'Hausmeister (Besen/Schraube)'], questpin: ['📌', 'Quest-Zettel an die Scheibe'], klopfen: ['✊', 'An die Scheibe klopfen'] });
function walkExtraStart(o, n, ts, force) {
  const E = WALK_EXTRA[n]; if (!E || o.modal || !o.plat) return false; o.exAt = o.exAt || {};
  if (!force && !walkActAllowed(n)) return false; /* v3.269: Art ausgeschaltet */ if (!force && E.gap && ts - (o.exAt[n] ?? -9e9) < E.gap) return false;
  let r; try { r = E.start(o, ts); } catch (e) { logErr('65x:start:' + n, e); r = false; }
  if (r === 'moving') return true; if (!r) return false;
  walkAct(o, n, ts); o.act.dur = E.dur; o.act.bub = null; o.act.S = r; o.exAt[n] = ts; if (typeof track === 'function') track('walk_extra', { id: n }); return true;
}
ACHIEVEMENTS.push(['bazooka1', 'Kawumm!', 'Dein Pixelmonster hat draußen einen Boss mit der Bazooka erwischt', s => (s.stats.bazooka || 0) >= 1],
  ['cleanout1', 'Fensterputzer', 'Dein Pixelmonster hat das Gehäuse von außen geschrubbt', s => (s.stats.cleanOut || 0) >= 1]);

/* ---------- v3.224: Spielzeug zuwerfen (wie bei Pokémon GO), wenn das Pixelmonster draußen ist ----------
   Pixel-Reiter → Spielen → Spielzeug: Ist das Pixelmonster draußen, landet das Spielzeug NICHT im Zimmer, sondern erscheint unten
   auf dem Bildschirm (#walktoy). Nach oben wischen (oder antippen) wirft es zum Pixelmonster: fängt es, jongliert, freut sich.
   Reiterwechsel, Tür zu oder 25 s nichts → das Spielzeug verschwindet wieder (nichts wird im Zimmer gespeichert). Wirkung wie
   „Spielzeug benutzen“ (Laune …), aber nur, wenn das Spielzeug nicht gerade Pause hat. */
let _wToy = null;
const walkOut = () => !!(S.walk && _wk && _wk.o && _wk.phase === 'out');
function walkToyEffect(id) { const p = S.pet, it = ITEM[id]; if (!p || !it || !it.eff || p.dead) return false; p.toyCd = p.toyCd || {}; if ((p.toyCd[id] || 0) > now()) return false;
  p.st.fun += it.eff.f || 0; p.st.discipline += it.eff.d || 0; p.st.energy += it.eff.e || -4; p.st.health += it.eff.he || 0; if (it.eff.b) addBond(it.eff.b); for (const k in p.st) p.st[k] = clamp(p.st[k], 0, 100);
  p.toyCd[id] = now() + 2 * 36e5; careXP(2); track('toy', { item: id, out: 1 }); S.stats.toyThrow = (S.stats.toyThrow || 0) + 1; save(); return true; }
function walkToyGone() { if (!_wToy) return; clearInterval(_wToy.iv); if (_wToy.el) _wToy.el.remove(); _wToy = null; }
function walkToyOffer(id) {
  walkToyGone(); if (!walkOut() || !ITEM[id]) return false;
  const el = document.createElement('div'); el.id = 'walktoy'; el.innerHTML = `<div class="wtball">${icItem(id, 64)}</div><small>Nach oben wischen zum Zuwerfen</small>`; document.body.appendChild(el); hydrate(el);
  const tab = S.ui.tab, t0 = now(); _wToy = { id, el, tab };
  _wToy.iv = setInterval(() => { if (!_wToy || !walkOut() || S.ui.tab !== tab || now() - t0 > 25000 || document.querySelector('#mod .sheet')) walkToyGone(); }, 300);
  const ball = el.querySelector('.wtball'); let st = null;
  ball.addEventListener('pointerdown', e => { st = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, ly: e.clientY, lt: performance.now() }; ball.setPointerCapture(e.pointerId); ball.classList.add('hold'); });
  ball.addEventListener('pointermove', e => { if (!st) return; st.vx = (e.clientX - st.lx) / Math.max(1, performance.now() - st.lt); st.vy = (e.clientY - st.ly) / Math.max(1, performance.now() - st.lt); st.lx = e.clientX; st.ly = e.clientY; st.lt = performance.now(); ball.style.transform = `translate(${e.clientX - st.x}px, ${e.clientY - st.y}px)`; });
  const up = e => { if (!st) return; const dy = e.clientY - st.y, dx = e.clientX - st.x, tap = Math.hypot(dx, dy) < 10 && performance.now() - st.t < 400, flick = dy < -40 || (st.vy || 0) < -.6; ball.classList.remove('hold');
    const r = ball.getBoundingClientRect(), sx = r.left + r.width / 2, sy = r.top + r.height / 2; st = null;
    if (tap || flick) { walkToyThrow(id, sx, sy, dx / Math.max(1, -dy)); } else { ball.style.transition = 'transform .2s'; ball.style.transform = ''; setTimeout(() => { ball.style.transition = ''; }, 220); } };
  ball.addEventListener('pointerup', up); ball.addEventListener('pointercancel', () => { st = null; ball.style.transform = ''; ball.classList.remove('hold'); });
  sfx('sel'); return true;
}
function walkToyThrow(id, sx, sy, aim) {
  if (!_wToy) return; const el = _wToy.el; clearInterval(_wToy.iv); _wToy = null; if (el) el.remove();
  const o = _wk && _wk.o; if (!o) return; const ts = performance.now(); o.toyThrow = { id, sx, sy, aim: clamp(aim || 0, -1, 1) };
  const go = (n = 0) => { const oo = _wk && _wk.o; if (!oo) return; if (oo.plat && ['stand', 'walk'].includes(oo.st) && !oo.modal) { oo.tx = null; oo.after = null; oo.afterAct = null; oo.act = null; walkExtraStart(oo, 'spielzeug', performance.now(), true); } else if (n < 20) setTimeout(() => go(n + 1), 150); };
  go(); walkSnd('swoosh', true); void ts;
}
WALK_EXTRA.spielzeug = { w: 0, dur: 3.8, gap: 0,
  start(o) { const T = o.toyThrow; o.toyThrow = null; if (!T) return false; return Object.assign({ img: itemIcon(T.id) }, T); },
  pose(o, t) { return { turn: 0, mood: t < .55 ? 'surprised' : 'happy', armsUp: (t > .5 && t < .9) || (t > .9 && t < 3.1 && Math.floor(t * 4) % 2 === 0), dy: t > .9 && t < 3.1 ? -Math.round(Math.abs(Math.sin((t - .9) * Math.PI * 2)) * 4 * o.k) : 0, bub: t > 1 && t < 3.2 ? 'heart' : null }; },
  draw(c, o, t, ts, b, x, y, ps) { const Z = o.act.S, A = walkAnc(o, S.pet, x, y, ps), img = Z.img; if (!img) return; const end = { x: x, y: A.top - 4 * o.k };
    if (t < .7) { const e = t / .7, s = Math.round(64 - e * 36), cx = Z.sx + (end.x - Z.sx) * e + Z.aim * 40 * Math.sin(e * Math.PI), cy = Z.sy + (end.y - Z.sy) * e - Math.sin(e * Math.PI) * 120; c.save(); c.translate(Math.round(cx), Math.round(cy)); c.rotate(Math.round(t * 16) * Math.PI / 8); c.drawImage(img, -s / 2, -s / 2, s, s); c.restore(); return; }
    if (!Z.caught) { Z.caught = 1; walkPuff(o, end.x, end.y, 14, ['#ff8fc7', '#ffe14f', '#ffffff']); walkSnd('happy', true); Z.fx = walkToyEffect(Z.id); if (Z.fx) toast(`${esc(ITEM[Z.id].name)}: gefangen! +${(ITEM[Z.id].eff || {}).f || 0} Laune`, 2200); }
    if (t < 3.1 && !Z.gone) { const e = t - .7, h = Math.abs(Math.sin(e * Math.PI * 1.6)), s = 28, cx = x + Math.sin(e * 3) * o.m * .6, cy = A.top - 6 * o.k - h * 26 * o.k * .5, mat = Math.min(1, e / .35);   // v3.242: gefangen → wird „echt“
      c.save(); c.translate(Math.round(cx), Math.round(cy)); if (mat < 1) { c.save(); c.globalAlpha = 1 - mat; c.rotate(Math.round(e * 6) * Math.PI / 8); c.drawImage(img, -s / 2, -s / 2, s, s); c.restore(); }
      if (typeof otRealDraw === 'function') { c.globalAlpha = mat; otRealDraw(c, Z.id, 0, 0, s * .42, e * 5, ts); c.globalAlpha = 1; } else c.drawImage(img, -s / 2, -s / 2, s, s);
      if (mat < 1) { c.strokeStyle = `rgba(255,255,255,${1 - mat})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, s * (.4 + mat * .5), 0, Math.PI * 2); c.stroke(); }
      c.restore(); }
    else if (!Z.gone) { Z.gone = 1; if (typeof outToyAdd === 'function') outToyAdd(Z.id, x + (Math.random() - .5) * 20, A.top - 8 * o.k, (Math.random() < .5 ? -1 : 1) * (60 + Math.random() * 80), -240); else walkPuff(o, x, A.top - 10 * o.k, 12, ['#ffffff', '#ff8fc7', '#5ce1e6']); } /* v3.229: bleibt draußen liegen */
  } };
WALK_ACTS.spielzeug = { w: 0, dur: 3.8 };
/* Aufruf am Anfang von useToy (35-care-actions.js): true = draußen übernommen */
function walkToyRedirect(id) { if (!walkOut()) return false; if (typeof closeModal === 'function') closeModal(); if (!walkToyOffer(id)) return false; toast('Wisch das Spielzeug nach oben – dein Pixelmonster fängt es draußen!', 2600); return true; }

/* ---------- v3.228: Spiel-Blase – solange das Pixelmonster draußen ist ----------
   Eine Luftblase mit Spiel-Knopf schwebt frei über den Bildschirm (prallt sanft an den Rändern ab). Ziehen = verschieben,
   1× tippen = Spielzeug zuwerfen (Auswahl), 2× tippen = Blase platzt und bleibt weg, bis die App neu geöffnet oder aus dem
   Hintergrund zurückgeholt wird (nur im Speicher, nicht im Spielstand). Spielen im Display geht draußen nicht – dafür ist die Blase da. */
const _bub = { el: null, x: 0, y: 0, vx: 22, vy: -16, raf: 0, last: 0, popped: false, drag: null, tapT: 0, tapTimer: 0 };
document.addEventListener('visibilitychange', () => { if (!document.hidden) _bub.popped = false; });
function bubBounds() { const top = ((document.getElementById('topbar') || {}).offsetHeight || 48) + 8, nav = document.getElementById('nav'), bot = (nav ? nav.getBoundingClientRect().top : innerHeight - 90) - 8; return { x1: 6, x2: innerWidth - 6, y1: top, y2: bot }; }
function bubShow() {
  if (_bub.el) return; const b = document.createElement('div'); b.id = 'playbub'; b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Rucksack – 1× tippen; 2× tippen lässt die Blase platzen');
  b.innerHTML = `<span class="pbin">${ic('rucksack', ['#ff7ab8', '#c94f94', '#ffe14f'], 26, 1)}</span>`; document.body.appendChild(b); hydrate(b); _bub.el = b;
  const B = bubBounds(); _bub.x = B.x2 - 70; _bub.y = B.y1 + (B.y2 - B.y1) * .55; _bub.vx = (Math.random() < .5 ? -1 : 1) * (14 + Math.random() * 10); _bub.vy = -(10 + Math.random() * 10);
  b.addEventListener('pointerdown', e => { e.stopPropagation(); b.setPointerCapture(e.pointerId); _bub.drag = { sx: e.clientX, sy: e.clientY, ox: _bub.x, oy: _bub.y, t: performance.now(), moved: false }; b.classList.add('hold'); });
  b.addEventListener('pointermove', e => { const d = _bub.drag; if (!d) return; const dx = e.clientX - d.sx, dy = e.clientY - d.sy; if (Math.hypot(dx, dy) > 8) d.moved = true; if (d.moved) { _bub.x = d.ox + dx; _bub.y = d.oy + dy; bubPlace(); } });
  b.addEventListener('pointerup', e => { const d = _bub.drag; _bub.drag = null; b.classList.remove('hold'); if (!d) return; e.stopPropagation();
    if (d.moved) { _bub.vx = clamp(_bub.vx, -24, 24); _bub.vy = clamp(_bub.vy, -24, 24); return; }
    const t = performance.now(); if (walkBubbleOn()) { if (t - _bub.tapT < 320) { clearTimeout(_bub.tapTimer); _bub.tapT = 0; return walkBubbleRelease('tap'); } _bub.tapT = t; _bub.tapTimer = setTimeout(() => { _bub.tapT = 0; walkBubbleTap(); }, 320); return; }   // v3.264: Pixelmonster drin → 1× = es freut sich, 2× = Blase platzt, es ist frei
    if (t - _bub.tapT < 320) { clearTimeout(_bub.tapTimer); _bub.tapT = 0; return bubPop(); }
    _bub.tapT = t; _bub.tapTimer = setTimeout(() => { _bub.tapT = 0; sfx('sel'); if (typeof walkBagMenu === 'function') walkBagMenu(); else walkToyPicker(); }, 320); });   /* v3.272: Rucksack hat zwei Funktionen: Spielzeug + Battle Engine */
  b.addEventListener('pointercancel', () => { _bub.drag = null; b.classList.remove('hold'); });
  _bub.last = performance.now(); taktAdd('bub', bubFrame);   // v3.243: zentraler Takt
}
const BUB_SIZE = 46;   // v3.263 (Andi): kleinere Rucksack-Blase ohne Schriftzug, stört weniger
function bubPlace() { const B = bubBounds(), s = bubSize(); _bub.x = clamp(_bub.x, B.x1, B.x2 - s); _bub.y = clamp(_bub.y, B.y1, B.y2 - s); if (_bub.el) _bub.el.style.transform = `translate(${Math.round(_bub.x)}px, ${Math.round(_bub.y)}px)`; }
function bubFrame(ts) {
  if (!_bub.el) return taktDel('bub'); const dt = Math.min(.05, (ts - _bub.last) / 1000); _bub.last = ts; if (_bub.drag) return;
  const B = bubBounds(), s = bubSize(); _bub.x += _bub.vx * dt + Math.sin(ts / 900) * 6 * dt; _bub.y += _bub.vy * dt + Math.cos(ts / 1300) * 4 * dt;
  if (_bub.x < B.x1 || _bub.x > B.x2 - s) _bub.vx *= -1; if (_bub.y < B.y1 || _bub.y > B.y2 - s) _bub.vy *= -1; bubPlace();
}
function bubHide() { if (!_bub.el) return; taktDel('bub'); _bub.el.remove(); _bub.el = null; _bub.sz = 0; }
function bubPop() { const el = _bub.el; if (!el) return; _bub.popped = true; taktDel('bub'); el.classList.add('pop'); walkSnd('blub', true); setTimeout(() => { if (_bub.el === el) { el.remove(); _bub.el = null; } }, 320); toast('Blase geplatzt – sie kommt wieder, wenn du die App neu öffnest.', 2600); }
setInterval(() => { try { if ((typeof screenCovered === 'function' && screenCovered())) return; if (walkOut() && !_bub.popped && !document.querySelector('#mod .sheet') && !document.getElementById('walktoy') && !(typeof czHold === 'function' && czHold())) bubShow();   /* v3.242: während der Zerstörung keine Blase (Tipp = aufräumen) */ else if (_bub.el && !_bub.el.classList.contains('pop') && !walkBubbleOn()) bubHide(); if (_bub.el && walkBubbleOn()) _bub.el.style.pointerEvents = document.querySelector('#mod .sheet') ? 'none' : '';   /* v3.264: über einem offenen Fenster schwebt die Blase mit, lässt aber Tipps durch */ } catch (e) { logErr('bub', e); } }, 500);
/* ---------- v3.264: Pixelmonster in der Rucksack-Blase ----------
   Draußen kann man das Pixelmonster hochnehmen (Finger halten) und über die Rucksack-Blase ziehen: sie leuchtet gelb auf.
   Loslassen = es wird in die Blase gesteckt (Zustand 'bubble', Blase wächst um die Figur) und schwebt mit ihr durch den
   Raum (gleiche Drift/Ränder wie bisher, Ziehen verschiebt sie). Solange es drin ist, gibt es KEINE Beschäftigungen
   (WALK_ACTS), keine Szenen, keinen Golf, keine Außen-Animationen – nur kleine Mimik und Gestik (walkBubblePose:
   umschauen, winken, gähnen, staunen, lächeln, träumen, pfeifen). 1× tippen = es freut sich, 2× tippen = Blase platzt,
   das Pixelmonster fällt heraus. Ende des Ausflugs / Zurückrufen / App-Wechsel befreien es ebenfalls (walkBubbleStep). */
const BUB_PAD = 26, BUB_CATCH = 26, BUB_GROW_MS = 380, BUB_SEG = 3.6;
const BUB_GESTS = ['look', 'wave', 'yawn', 'wonder', 'smile', 'dream', 'whistle'];
const BUB_MOODS = ['happy', 'surprised', 'yawn', 'sleep', 'tired'];
function bubSize() { return _bub.sz || BUB_SIZE; }
function bubCenter() { const s = bubSize(); return { x: _bub.x + s / 2, y: _bub.y + s / 2 }; }
function bubSetSize(n) { const c = bubCenter(); _bub.sz = n > BUB_SIZE ? Math.round(n) : 0; const s = bubSize(); _bub.x = c.x - s / 2; _bub.y = c.y - s / 2; if (_bub.el) { _bub.el.style.width = s + 'px'; _bub.el.style.height = s + 'px'; } bubPlace(); }
function walkBubbleOn() { const o = typeof _wk !== 'undefined' && _wk && _wk.o; return !!(o && o.st === 'bubble' && _bub.el); }
/* Liegt der Finger (oder die Mitte des Pixelmonsters) über der freien Rucksack-Blase? */
function walkBubbleOver(o, G) {
  const el = _bub.el; if (!el || _bub.sz || el.classList.contains('pop') || !G) return false; const c = bubCenter(), r = BUB_SIZE / 2 + BUB_CATCH;
  return Math.hypot(G.x - c.x, G.y - c.y) <= r || (o && Math.hypot(o.x - c.x, o.y - o.hh / 2 - c.y) <= r);
}
function walkBubbleHint(o, G) { const el = _bub.el; if (!el) return; const on = !!G && walkBubbleOver(o, G); if (el.classList.contains('catch') !== on) el.classList.toggle('catch', on); }
/* Aufruf aus walkGrabEnd: true = Pixelmonster steckt jetzt in der Blase (Loslassen wird hier ganz übernommen) */
function walkBubbleDrop(w, o, G, cancel) {
  if (!G || !o || o.st !== 'held' || !_bub.el) return false; const over = !cancel && walkBubbleOver(o, G); walkBubbleHint(null, null); if (!over) return false;
  const ts = performance.now(), S0 = clamp(Math.round(Math.max(o.m * 2, o.hh) + BUB_PAD), 80, Math.max(80, Math.min(170, Math.round(innerWidth * .5))));
  walkSet(o, 'bubble', { vx: 0, vy: 0, bb: { t0: ts, x0: o.x, y0: o.y, S: S0, seed: Math.floor(ts) % 7, react: 0 } });
  const el = _bub.el; el.classList.add('petin'); el.setAttribute('aria-label', 'Pixelmonster in der Blase – 2× tippen befreit es');
  walkPuff(o, o.x, o.y - o.hh / 2, 8, ['#ffffff', '#bfe9ff', '#ffb8f0']); walkSnd('blub', true); S.stats.bubbled = (S.stats.bubbled || 0) + 1;
  toast('In der Blase! 2× tippen lässt sie platzen.', 2600); return true;
}
/* Ein Rechenschritt (aus walkUpdate): Blase wächst, Pixelmonster gleitet in die Mitte und bleibt dort */
function walkBubbleStep(o, w, ts) {
  const B = o.bb; if (!B || !_bub.el) return walkBubbleRelease('gone');
  if (w.phase !== 'out') return walkBubbleRelease('back');   // Ausflug zu Ende / zurückgerufen → erst befreien, dann geht es normal heim
  const u = clamp((ts - B.t0) / BUB_GROW_MS, 0, 1), e = u * u * (3 - 2 * u), want = Math.round(BUB_SIZE + (B.S - BUB_SIZE) * e);
  if (want !== bubSize()) bubSetSize(want);
  const c = bubCenter(), tx = c.x, ty = c.y + o.hh / 2; o.x = B.x0 + (tx - B.x0) * e; o.y = B.y0 + (ty - B.y0) * e; o.vx = o.vy = 0;
}
/* Blase platzt / Ausflug endet: Pixelmonster fällt heraus, die Rucksack-Blase wird wieder klein */
function walkBubbleRelease(why) {
  const w = typeof _wk !== 'undefined' ? _wk : null, o = w && w.o; if (!o || o.st !== 'bubble') return;
  const c = _bub.el ? bubCenter() : { x: o.x, y: o.y - o.hh / 2 };
  walkSet(o, 'fall', { vx: 0, vy: -50, fallChk: 0, bb: null, land: 0 });
  if (_bub.el) { _bub.el.classList.remove('petin', 'catch'); _bub.el.style.pointerEvents = ''; _bub.el.setAttribute('aria-label', 'Rucksack – 1× tippen; 2× tippen lässt die Blase platzen'); bubSetSize(0); }
  walkPuff(o, c.x, c.y, 14, ['#ffffff', '#bfe9ff', '#ffb8f0']); walkSnd('blub', true);
}
function walkBubbleTap() { const o = typeof _wk !== 'undefined' && _wk && _wk.o; if (!o || o.st !== 'bubble' || !o.bb) return; o.bb.react = performance.now(); walkSnd('happy', true); }
/* Mimik und Gestik in der Blase – rein aus der Zeit berechnet (kein Zustand), nur kleine Posen:
   Gesicht, Blick, Arme, Sprechblasen-Symbol, leichtes Schweben. Nichts Großes, keine Requisiten. */
function walkBubblePose(o, ts) {
  const B = o.bb || { t0: ts, seed: 0, react: 0 }, k = o.k || 2, t = Math.max(0, (ts - B.t0) / 1000), seg = Math.floor(t / BUB_SEG), u = t - seg * BUB_SEG, r = ts - (B.react || -9e9);
  const ps = { dy: -Math.round(Math.sin(t * 2.1) * k * .5), dx: 0, turn: 0, armsUp: false, step: false, bub: null };
  if (t < .5) { ps.mood = 'surprised'; ps.armsUp = Math.floor(t * 8) % 2 === 0; return ps; }   // gerade eingestiegen
  if (r >= 0 && r < 1600) { ps.mood = 'happy'; ps.armsUp = Math.floor(r / 180) % 2 === 0; ps.bub = 'heart'; return ps; }   // angetippt
  const g = BUB_GESTS[(seg * 5 + (B.seed || 0)) % BUB_GESTS.length], side = seg % 2 ? 1 : -1;
  if (g === 'look') ps.turn = u < .6 ? 0 : u < 1.5 ? -1 : u < 2.4 ? 1 : 0;
  else if (g === 'wave') { ps.mood = 'happy'; ps.armsUp = u < 2.4 && Math.floor(u * 5) % 2 === 0; }
  else if (g === 'yawn') { if (u > .4 && u < 2) ps.mood = 'yawn'; ps.armsUp = u > 1 && u < 2; }
  else if (g === 'wonder') { ps.mood = 'surprised'; ps.turn = Math.floor(u * 1.2) % 2 ? 1 : -1; if (u > 1) ps.bub = 'q'; }
  else if (g === 'smile') { ps.mood = 'happy'; if (u > .5 && u < 2.2) ps.bub = 'heart'; }
  else if (g === 'dream') { ps.turn = side; ps.bub = u > .4 && u < 2.4 ? 'dots' : null; if (u > 1.4 && u < 3) { ps.mood = 'sleep'; ps.bub = 'z'; } }
  else if (g === 'whistle') { ps.mood = 'happy'; ps.dx = Math.round(Math.sin(u * 3) * k * .5); if (u > .4 && u < 2.6) ps.bub = 'note'; }
  return ps;
}
FAQ.push(['Kann ich das Pixelmonster in die Blase stecken?', 'Ja, solange es draußen ist: Halte es kurz gedrückt, bis es am Finger hängt, ziehe es über die Rucksack-Blase (sie leuchtet gelb auf) und lass los. Dann schwebt es in der Blase mit durch den Raum und macht nur kleine Gesten. 1× tippen = es freut sich, 2× tippen = die Blase platzt und es ist wieder frei.']);
function walkToyPicker() {
  const toys = ITEMS.filter(i => i.type === 'toy' && S.owned[i.id]), p = S.pet;
  const body = openModal('Rucksack', toys.length ? `<p class="muted bagtip" style="margin-top:0">${esc((p && p.name) || 'Dein Pixelmonster')} ist draußen. Such ein Spielzeug aus und wirf es ihm zu – nach oben wischen.</p><div class="grid3">${toys.map(i => { const cd = p && p.toyCd && (p.toyCd[i.id] || 0) > now(); return `<button class="shopit" data-wtoy="${i.id}">${icItem(i.id)}<span class="nm">${esc(i.name)}</span><span class="pr">${cd ? 'nur Spaß' : 'WERFEN'}</span></button>`; }).join('')}</div><p class="hint">„nur Spaß“: Das Spielzeug hat gerade Pause – Werfen geht trotzdem, nur ohne Laune-Bonus.</p>`
    : `<p>Du hast noch kein Spielzeug. Im Shop unter <b>Spielzeug</b> gibt es Bälle, Jojos und mehr.</p><button class="btn pri" id="wtshop">Zum Shop</button>`);
  { const sh = body.closest('.sheet'); if (sh) sh.classList.add('bagsheet'); }   /* v3.282: gleiche Rucksack-Optik */
  body.querySelectorAll('[data-wtoy]').forEach(b => b.onclick = () => { const id = b.dataset.wtoy; closeModal(); if (walkToyOffer(id)) toast('Wisch das Spielzeug nach oben!', 2000); });
  const sh = $('#wtshop', body); if (sh) sh.onclick = () => { closeModal(); S.ui.tab = 'shop'; S.ui.shopGrp = 'toy'; renderNav(); renderView(); };
}
