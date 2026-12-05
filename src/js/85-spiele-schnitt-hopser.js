/* ================= MINISPIELE (Prototypen): PIXEL-SCHNITT + PIXEL-HOPSER =================
 * Beide laufen im Spiele-Fenster wie Pixel-Regen/Stick Bridge (setupGameCanvas, 80×100, gameResult für Belohnung; startGame zieht 10 Energie).
 *  - PIXEL-SCHNITT (Fruit-Slice): durch fliegendes Futter wischen, Bomben meiden, 3 Leben, Wisch-Combo ab 3 Treffern.
 *  - PIXEL-HOPSER (Doodle-Hüpfen): Pixelmonster hüpft automatisch von Plattform zu Plattform; gesteuert per Handy-Neigung
 *    (deviceorientation) – ohne Neigungssensor oder bei Fingerberührung folgt es dem Finger. Rekorde in S.stats.bestSlice / bestDoodle.
 */
const slMix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
function slLine(ctx, x0, y0, x1, y1, col) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); ctx.fillStyle = col; for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
const slSeg = (ax, ay, bx, by, cx, cy) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? clamp(((cx - ax) * dx + (cy - ay) * dy) / l2, 0, 1) : 0; return Math.hypot(ax + dx * t - cx, ay + dy * t - cy); };

/* ---------- PIXEL-SCHNITT ---------- */
function gameSlice() {
  const {ctx} = setupGameCanvas('Pixel-Schnitt', 'Mit dem Finger durch das Futter wischen. Bomben nicht berühren, Futter nicht fallen lassen!'); lcdPalette();
  const cv = $('#gcv'); cv.style.touchAction = 'none';
  const goods = ITEMS.filter(i => i.type === 'food' && !i.ev && SPR[i.spr]);
  let fr = [], halves = [], parts = [], pops = [], trail = [], sw = {n: 0, t: 0}, score = 0, lives = 3, t = 0, f = 0, over = false, spawn = 30, last = performance.now(), mood = 'idle', moodT = 0, down = false, prev = null, shake = 0, flash = 0;
  const sprW = o => o.bomb ? 10 : SPR[o.it.spr][0].length, sprH = o => o.bomb ? 10 : SPR[o.it.spr].length;
  const launch = () => {
    const bomb = t > 150 && Math.random() < Math.min(.26, .08 + t / 7000), xs = rnd(12, 68), it = pick(goods);
    fr.push({x: xs, y: 106, vx: (40 - xs) / 60 + rnd(-.25, .25), vy: -rnd(3.3, 4.1), bomb, it, gold: !bomb && Math.random() < .07, done: false});
  };
  const pop = (x, y, txt, col) => pops.push({x, y, txt, col, a: 0});
  const slice = o => {
    o.done = true; const cx = o.x + sprW(o) / 2, cy = o.y + sprH(o) / 2;
    if (o.bomb) { lives--; flash = 8; shake = 10; sfx('hit'); mood = 'sad'; moodT = 30; for (let i = 0; i < 18; i++) parts.push({x: cx, y: cy, vx: rnd(-2.5, 2.5), vy: rnd(-2.5, 1.5), life: rnd(14, 28), c: i % 2 ? '#ffd23f' : '#ff6a3d'}); pop(cx, cy - 4, 'BOOM', '#ff6a3d'); return; }
    const gain = o.gold ? 5 : 1, now2 = performance.now(); score += gain; sfx(o.gold ? 'coin' : 'eat'); mood = 'happy'; moodT = 14;
    halves.push({it: o.it, gold: o.gold, x: o.x, y: o.y, vx: o.vx - .7, vy: o.vy * .4, side: 0, w: sprW(o)}, {it: o.it, gold: o.gold, x: o.x, y: o.y, vx: o.vx + .7, vy: o.vy * .4, side: 1, w: sprW(o)});
    for (let i = 0; i < 8; i++) parts.push({x: cx, y: cy, vx: rnd(-1.8, 1.8), vy: rnd(-2, .5), life: rnd(12, 24), c: o.gold ? '#ffe14f' : (o.it.c[0] || '#ff5ca8')});
    pop(cx, cy - 6, '+' + gain, o.gold ? '#ffe14f' : '#fff');
    if (now2 - sw.t > 380) sw.n = 0; sw.n++; sw.t = now2;
    if (sw.n >= 3) { score += sw.n; pop(40, 40, 'COMBO x' + sw.n, '#3fff7a'); sfx('chest'); }
  };
  const cut = (a, b) => fr.forEach(o => { if (!o.done && slSeg(a.x, a.y, b.x, b.y, o.x + sprW(o) / 2, o.y + sprH(o) / 2) < (o.bomb ? 6 : 7)) slice(o); });
  const pt = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) / (r.width || 80) * 80, y: (e.clientY - r.top) / (r.height || 100) * 100}; };
  cv.addEventListener('pointerdown', e => { down = true; prev = pt(e); });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' ? !(e.buttons & 1) : !down) return; const p = pt(e); if (prev) cut(prev, p); trail.push({x: p.x, y: p.y, t: performance.now()}); prev = p; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => cv.addEventListener(n, () => { down = false; prev = null; }));
  const loop = ts => {
    if (!cv.isConnected) return;
    const dt = Math.min(50, ts - last) / 16.67; last = ts; t += dt; f++;
    spawn -= dt; if (spawn <= 0) { const n = t < 600 ? 1 : t < 1800 ? 1 + (Math.random() < .5) : 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) launch(); spawn = Math.max(34, 80 - t / 40) * rnd(.8, 1.2); }
    fr.forEach(o => { o.vy += .1 * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (!o.done && o.vy > 0 && o.y > 104) { o.done = true; if (!o.bomb) { lives--; sfx('no'); mood = 'sad'; moodT = 24; pop(clamp(o.x, 10, 70), 90, 'VERPASST', '#ff6a6a'); } } });
    fr = fr.filter(o => !o.done);
    halves.forEach(h => { h.vy += .1 * dt; h.x += h.vx * dt; h.y += h.vy * dt; }); halves = halves.filter(h => h.y < 110);
    parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .08 * dt; p.life -= dt; }); parts = parts.filter(p => p.life > 0);
    pops.forEach(p => { p.a += dt; p.y -= .35 * dt; }); pops = pops.filter(p => p.a < 40);
    trail = trail.filter(p => performance.now() - p.t < 170); if (--moodT < 0) mood = 'idle'; if (shake > 0) shake -= dt; if (flash > 0) flash -= dt;
    gameBG(ctx, S.settings.bg === 'bg_zimmer' ? 'bg_wiese' : S.settings.bg, f >> 2); ctx.fillStyle = 'rgba(20,10,40,.4)'; ctx.fillRect(0, 0, 80, 100);
    ctx.save(); if (shake > 0) ctx.translate(Math.round(rnd(-1, 1)), Math.round(rnd(-1, 1)));
    miniPet(ctx, 40, 99, mood === 'happy' ? 'happy' : mood, f);
    fr.forEach(o => { if (o.bomb) { const b = new PixBuf(); b.ell(0, 0, 5, 5, '#2a2a3a'); b.outline(OUT); b.set(-2, -2, '#8a8aa0'); b.draw(ctx, Math.round(o.x + 5), Math.round(o.y + 5)); R(ctx, o.x + 7, o.y - 2, 1, 3, '#c9c9d9'); P(ctx, o.x + 7, o.y - 3, f % 6 < 3 ? '#ffd23f' : '#ff3d3d'); } else drawSpr(ctx, o.it.spr, Math.round(o.x), Math.round(o.y), o.gold ? ['#ffcf3f', '#ffe14f', '#fff'] : o.it.c); });
    halves.forEach(h => { ctx.save(); ctx.beginPath(); ctx.rect(Math.round(h.x) + (h.side ? h.w / 2 : -2), Math.round(h.y) - 2, h.w / 2 + 2, 20); ctx.clip(); drawSpr(ctx, h.it.spr, Math.round(h.x), Math.round(h.y), h.gold ? ['#ffcf3f', '#ffe14f', '#fff'] : h.it.c); ctx.restore(); });
    parts.forEach(p => R(ctx, p.x, p.y, 2, 2, p.c));
    for (let i = 1; i < trail.length; i++) { const k = 1 - (performance.now() - trail[i].t) / 170; slLine(ctx, trail[i - 1].x, trail[i - 1].y, trail[i].x, trail[i].y, k > .5 ? '#ffffff' : '#9fdcff'); }
    ctx.textAlign = 'center'; ctx.font = '700 6px "Press Start 2P", monospace'; pops.forEach(p => { ctx.fillStyle = '#000'; ctx.fillText(p.txt, p.x + .6, p.y + .6); ctx.fillStyle = p.col; ctx.fillText(p.txt, p.x, p.y); });
    ctx.restore(); if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash / 12})`; ctx.fillRect(0, 0, 80, 100); }
    const h1 = $('#ghud1'), h2 = $('#ghud2'); if (h1) h1.textContent = 'PUNKTE ' + score; if (h2) h2.textContent = '♥'.repeat(Math.max(0, lives));
    if (lives <= 0 && !over) { over = true; const rec = score > (S.stats.bestSlice || 0); S.stats.bestSlice = Math.max(S.stats.bestSlice || 0, score); cancelAnimationFrame(gameRAF); setTimeout(() => { bgMusic(); gameResult('slice', 'Pixel-Schnitt', `${score} Punkte${rec && score > 0 ? ' – Rekord!' : ''}`, Math.min(80, score * 2), Math.min(30, 8 + score), Math.min(20, 3 + Math.floor(score / 2)), {hunger: Math.min(15, score), score}); }, 500); return; }
    gkNext(loop);
  };
  gkNext(loop);
}

/* ---------- PIXEL-HOPSER ---------- */
function gameDoodle() {
  const {ctx, st} = setupGameCanvas('Pixel-Hopser', 'Handy nach links und rechts neigen – oder den Finger ziehen. Immer höher hüpfen!'); lcdPalette();
  const cv = $('#gcv');
  let tilt = 0, tiltOn = false, touchT = -9999;
  const onTilt = e => { if (!cv.isConnected) { window.removeEventListener('deviceorientation', onTilt); return; } if (e.gamma == null) return; tiltOn = true; tilt = clamp(e.gamma / 22, -1, 1); };
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') window.addEventListener('deviceorientation', onTilt); }).catch(e => logErr('85:tiltperm', e));
    else window.addEventListener('deviceorientation', onTilt);
  } catch (e) { logErr('85:tilt', e); }
  ['touchstart', 'touchmove', 'mousemove'].forEach(n => cv.addEventListener(n, () => { touchT = performance.now(); }, {passive: true}));
  const plats = []; let px = 40, py = 90, vy = -3.9, climb = 0, topY = 92, f = 0, t = 0, over = false, last = performance.now(), mood = 'happy', best = S.stats.bestDoodle || 0, passed = false, recT = 0;
  const addPlat = y => { const h = climb / 8, r = Math.random(), k = h > 40 && r < .16 ? 'b' : h > 20 && r < .34 ? 'm' : r < .43 ? 's' : 'n'; plats.push({x: rnd(2, 60), y, w: 18, k, dir: Math.random() < .5 ? -1 : 1, gone: false, fall: 0}); };
  plats.push({x: 0, y: 92, w: 80, k: 'n', dir: 1, gone: false, fall: 0}); topY = 92; while (topY > -16) { topY -= rnd(13, 19); addPlat(topY); }
  const loop = ts => {
    if (!cv.isConnected) return;
    const dt = Math.min(50, ts - last) / 16.67; last = ts; t += dt; f++;
    // Steuerung: Neigung, sonst (oder bei Berührung) dem Finger folgen
    if (tiltOn && performance.now() - touchT > 500) px += tilt * 2.8 * dt; else px += (st.x - px) * .2 * dt;
    if (px < -5) px = 85; else if (px > 85) px = -5;
    const prevY = py; vy += .12 * dt; py += vy * dt;
    if (vy > 0) for (const pl of plats) if (!pl.gone && prevY <= pl.y + .5 && py >= pl.y && px > pl.x - 4 && px < pl.x + pl.w + 4) { py = pl.y; vy = pl.k === 's' ? -6.4 : -3.9; mood = 'happy'; sfx(pl.k === 's' ? 'coin' : 'sel'); if (pl.k === 'b') pl.gone = true; break; }
    if (vy > -1) mood = 'idle';
    if (py < 42) { const d = 42 - py; py = 42; climb += d; topY += d; plats.forEach(p => p.y += d); while (topY > -16) { topY -= rnd(13, 19 + Math.min(7, climb / 400)); addPlat(topY); } }
    plats.forEach(p => { if (p.k === 'm' && !p.gone) { p.x += p.dir * .45 * dt; if (p.x < 0 || p.x > 80 - p.w) p.dir *= -1; } if (p.gone) p.fall += dt; });
    for (let i = plats.length - 1; i >= 0; i--) if (plats[i].y > 110 || plats[i].fall > 40) plats.splice(i, 1);
    const score = Math.floor(climb / 8), k = clamp(climb / 1400, 0, 1);
    // Himmel: Tag → Dämmerung → Weltall, mit Sternen und Wolken in verschiedenen Tiefen
    const base = k < .5 ? slMix('#8fd8ff', '#5a3a9a', k * 2) : slMix('#5a3a9a', '#07030f', (k - .5) * 2);
    for (let i = 0; i < 10; i++) R(ctx, 0, i * 10, 80, 10, slMix(base, '#07030f', (9 - i) / 9 * .35));
    if (k > .25) for (let i = 0; i < 28; i++) { const sx = (i * 37) % 80, sy = ((i * 53 + climb * (.15 + (i % 3) * .08)) % 100); R(ctx, sx, sy, 1, 1, (i + Math.floor(t / 20)) % 7 ? '#ffffff' : '#ffd23f'); }
    if (k < .7) for (let i = 0; i < 4; i++) { const cx2 = ((i * 31 + t * .05 * (1 + i % 2)) % 100) - 12, cy2 = ((i * 41 + climb * .3) % 110) - 6; R(ctx, cx2, cy2, 14, 3, '#ffffff'); R(ctx, cx2 + 3, cy2 - 2, 8, 2, '#ffffff'); }
    plats.forEach(p => { const y = Math.round(p.y + (p.gone ? p.fall * p.fall * .05 : 0)); if (p.gone && p.fall % 4 < 2) return; const c = p.k === 'm' ? '#5ab8ff' : p.k === 'b' ? '#a9774a' : '#58d26b'; R(ctx, Math.round(p.x), y, p.w, 3, shade(c, -.35)); R(ctx, Math.round(p.x), y, p.w, 2, c); R(ctx, Math.round(p.x), y, p.w, 1, shade(c, .4)); if (p.k === 'b') { R(ctx, p.x + 6, y, 1, 3, '#5a3a1a'); R(ctx, p.x + 12, y, 1, 3, '#5a3a1a'); } if (p.k === 's') { R(ctx, Math.round(p.x + p.w / 2 - 2), y - 3, 4, 3, '#ff3d6e'); R(ctx, Math.round(p.x + p.w / 2 - 2), y - 4, 4, 1, '#ffffff'); } });
    // v3.316: Rekord-Linie – zeigt, wo der bisherige Rekord liegt; beim Überholen gibt es einmal „REKORD!“
    if (best > 0) { const ry = Math.round(42 - (best * 8 - climb)); if (ry > -2 && ry < 100) { for (let x = 0; x < 80; x += 4) R(ctx, x, ry, 2, 1, '#ff3d6e'); ctx.textAlign = 'left'; ctx.font = '700 5px "Press Start 2P", monospace'; ctx.fillStyle = '#000'; ctx.fillText('REKORD', 2.5, ry - 1.5); ctx.fillStyle = '#ffe14f'; ctx.fillText('REKORD', 2, ry - 2); } }
    if (best > 0 && !passed && Math.floor(climb / 8) > best) { passed = true; sfx('chest'); recT = 60; }
    if (recT > 0) { recT -= dt; ctx.textAlign = 'center'; ctx.font = '700 7px "Press Start 2P", monospace'; ctx.fillStyle = '#000'; ctx.fillText('REKORD!', 40.6, 20.6); ctx.fillStyle = f % 8 < 4 ? '#ffe14f' : '#ff3d6e'; ctx.fillText('REKORD!', 40, 20); }
    miniPet(ctx, px, py, mood, f);
    if (px < 8) miniPet(ctx, px + 90, py, mood, f); else if (px > 72) miniPet(ctx, px - 90, py, mood, f);
    const h1 = $('#ghud1'), h2 = $('#ghud2'); if (h1) h1.textContent = 'HÖHE ' + score + ' m'; if (h2) h2.textContent = 'REKORD ' + Math.max(best, score);
    if (py > 112 && !over) { over = true; const rec = score > best; S.stats.bestDoodle = Math.max(best, score); cancelAnimationFrame(gameRAF); sfx('no'); setTimeout(() => { bgMusic(); gameResult('doodle', 'Pixel-Hopser', `${score} m${rec && score > 0 ? ' – Rekord!' : ''}`, Math.min(80, Math.floor(score / 4)), Math.min(30, 8 + Math.floor(score / 10)), Math.min(20, 3 + Math.floor(score / 20)), {score}); }, 500); return; }
    gkNext(loop);
  };
  gkNext(loop);
}
