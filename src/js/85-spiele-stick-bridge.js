/* ================= STICK BRIDGE (v3.309, Wunsch von Andi) – ersetzt Pixel-Pong =================
 * Finger gedrückt halten: Ein Stock wächst. Loslassen: er kippt um und wird zur Brücke zur nächsten Insel.
 * Dein aktuelles Pixelmonster ist der Läufer und trägt einen auffälligen Camping-Rucksack (orange, rote Klappe,
 * blaue Schlafrolle, gelbe Tasche, baumelnder Anhänger). Zu kurz oder zu lang = es fällt in den Abgrund.
 * Der rote Punkt in der Mitte jeder Insel gibt „PERFEKT“ (+2 statt +1).
 * Läuft im Spiele-Fenster (setupGameCanvas, 80×100, Pixel-Stil wie Regen/Hopser: Welt-Hintergrund, LCD-Palette,
 * Umriss OUT). Belohnung über gameResult(‘bridge’), Rekord in S.stats.bestBridge. */
const SB = {PY: 76, ANCHOR: 34, MAXL: 74, GROW: 1.25, WALK: 1.9};

/* Rucksack: front=false → hinter dem Körper (Korpus, Deckel, Schlafrolle, Tasche, Anhänger), front=true → Träger über dem Körper.
   Maße kommen aus der echten Pixelmon-Geometrie (g), damit er bei jeder Art und Stufe am Rücken (links) sitzt. */
function sbPack(ctx, g, ox, oy, f, jig, front) {
  const brx = g.brx || g.rx || 8, top = g.blob ? -(g.ry || 8) : -(g.bry || 8), bot = (g.bottom || 10) - (g.legs || 0);
  const pw = 8, ph = clamp(Math.round((bot - top) * 0.62), 10, 16), x0 = -brx - pw + 3, y0 = Math.round((top + bot) / 2 - ph / 2) + 1 + jig;
  const b = new PixBuf();
  if (front) {   // Träger über der Schulter
    b.rect(-brx + 2, y0 + 1, 2, ph - 3, '#c4500a'); b.rect(-brx + 2, y0 + 1, 1, ph - 3, '#ff9a3a'); b.set(-brx + 3, y0 + ph - 3, '#ffe14f');
    b.draw(ctx, ox, oy); return;
  }
  b.rect(x0, y0, pw, ph, '#ff7a1a'); b.rect(x0, y0, 2, ph, '#c4500a'); b.rect(x0 + 3, y0 + 4, 2, 1, '#ffb04a');          // Korpus, Schatten, Glanz
  b.rect(x0, y0, pw, 3, '#e8352e'); b.rect(x0 + 2, y0, pw - 2, 1, '#ff6a5a'); b.set(x0 + pw - 3, y0 + 3, '#ffe14f');       // Deckel + Schnalle
  b.rect(x0 + 1, y0 + ph - 5, pw - 2, 4, '#ffcf3f'); b.rect(x0 + 1, y0 + ph - 5, pw - 2, 1, '#c99700');                    // Tasche
  b.rect(x0 - 1, y0 - 3, pw + 2, 3, '#3a8cff'); b.rect(x0 - 1, y0 - 1, pw + 2, 1, '#1f5fb0'); b.rect(x0 + 2, y0 - 3, 1, 3, '#ffe14f');   // Schlafrolle mit Gurt
  const sw = (f >> 3) % 2; b.set(x0 + 1 - sw, y0 + ph, '#ffe14f'); b.set(x0 + 1 - sw, y0 + ph + 1, '#ffe14f'); b.set(x0 - sw, y0 + ph + 1, '#ff3d6e');   // Anhänger pendelt
  b.outline(OUT); b.draw(ctx, ox, oy);
}
function sbRunner(ctx, x, y, mood, f, step, jig) {
  const p = S.pet, m = buildMonster(p.line, Math.min(p.stage, 3), {mood, shiny: p.shiny, frame: f, step, look: p.look});
  const ox = Math.round(x), oy = Math.round(y - m.geo.bottom);
  sbPack(ctx, m.geo, ox, oy, f, jig, false);
  drawPet(ctx, m, ox, oy, {head: p.equip.head, face: p.equip.face}, f);
  sbPack(ctx, m.geo, ox, oy, f, jig, true);
}
/* Stock als Bambus: Drehpunkt (x0, y0), Länge L, Winkel a (0 = senkrecht, π/2 = waagerecht), 2 Pixel dick, Knoten alle 7 Pixel, goldene Spitze */
function sbStick(ctx, x0, y0, L, a) {
  const s = Math.sin(a), c = Math.cos(a), n = Math.max(1, Math.round(L));
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * s, y = y0 - i * c, node = i % 7 === 0, tip = i > n - 2;
    P(ctx, x, y, tip ? '#ffd23f' : node ? '#6a3a1a' : '#e0a85a');
    if (s < 0.7) P(ctx, x - 1, y, tip ? '#c99700' : node ? '#4a2a10' : '#a9774a'); else P(ctx, x, y + 1, tip ? '#c99700' : node ? '#4a2a10' : '#a9774a');
  }
}
/* Insel: Umriss, Erde mit Ziegelmuster, Grasdecke mit Glanz und Fransen; zone = roter „Perfekt“-Punkt (nur auf der nächsten Insel) */
function sbIsland(ctx, x, w, seed, zl, zw) {
  const PY = SB.PY, h = 100 - PY;
  R(ctx, x - 1, PY - 1, w + 2, h + 1, OUT); R(ctx, x, PY, w, h, '#8a5a2a');
  for (let y = PY + 8; y < 100; y += 6) { R(ctx, x, y, w, 1, '#6a3a1a'); const off = (((y - PY) / 6) | 0) % 2 ? 4 : 0; for (let bx = x + off + 3; bx < x + w - 1; bx += 8) R(ctx, bx, y - 5, 1, 5, '#6a3a1a'); }
  for (let i = 0; i < 4; i++) P(ctx, x + 2 + ((seed * 7 + i * 11) % Math.max(1, w - 4)), PY + 5 + ((seed + i * 5) % 12), '#a9774a');
  R(ctx, x, PY, w, 3, '#3fb950'); R(ctx, x, PY, w, 1, '#9af59a'); R(ctx, x, PY + 3, w, 1, '#2e8a3a');
  for (let gx = x + 1; gx < x + w - 1; gx += 3) { P(ctx, gx, PY + 4, '#2e8a3a'); if ((gx + seed) % 2) P(ctx, gx, PY + 5, '#2e8a3a'); }
  if (zw) { R(ctx, zl, PY, zw, 2, '#ff3d6e'); P(ctx, zl + (zw >> 1), PY, '#ffffff'); P(ctx, zl + (zw >> 1), PY - 1, '#ff3d6e'); }
}

/* v3.316: Perfekt-Serie – mehrere „PERFEKT“ hintereinander geben je +1 extra (höchstens +3), ein normaler Treffer beendet die Serie. */
function sbRunBonus(run) { return clamp(run - 1, 0, 3); }
function gameStickBridge() {
  const {ctx} = setupGameCanvas('Stick Bridge', 'Finger gedrückt halten: Der Stock wächst. Loslassen – er kippt um. Triff die nächste Insel, am besten den roten Punkt!'); lcdPalette();
  const cv = $('#gcv'), p = S.pet, PY = SB.PY, FEET = PY - 1;
  const m0 = buildMonster(p.line, Math.min(p.stage, 3), {mood: 'idle', look: p.look}), BRX = Math.max(5, m0.geo.brx || 8);
  const bgId = S.settings.bg === 'bg_zimmer' ? 'bg_wiese' : S.settings.bg, best = S.stats.bestBridge || 0, wMin = BRX * 2 + 8;
  let score = 0, perfects = 0, pRun = 0, f = 0, t = 0, over = false, last = performance.now(), msg = '', msgT = 0;
  let phase = 'idle', L = 0, ang = 0, av = 0, stkI = 0, cur = 0, petDY = 0, vy = 0, walkTo = 0, ok = false, perfect = false, mood = 'idle', camX = 0, camT = 0, fx = [];
  const plats = [{x: 0, w: wMin + 14, zc: 0, zw: 0}];
  const addPlat = () => {
    const q = plats[plats.length - 1], k = Math.min(1, score / 30), gap = Math.round(rnd(9, 22 + k * 20)), w = Math.round(rnd(wMin, wMin + 18 - k * 12)), x = q.x + q.w + gap;
    plats.push({x, w, zc: x + (w >> 1), zw: score < 10 ? 4 : 3});
  };
  addPlat(); addPlat(); addPlat();
  camX = camT = plats[0].x + plats[0].w - SB.ANCHOR;
  let petX = plats[0].x + plats[0].w - BRX - 3;
  const burst = (x, y, n, cols, sp = 1.2) => { for (let i = 0; i < n; i++) fx.push({x, y, vx: rnd(-sp, sp), vy: rnd(-sp * 1.6, -0.2), l: rnd(18, 34), c: pick(cols)}); };
  const say = s => { msg = s; msgT = 70; };

  // ---- Eingabe: gedrückt halten (Finger, Maus, Leertaste) ----
  const press = e => { if (e && e.cancelable) e.preventDefault(); if (phase !== 'idle' || over) return; phase = 'grow'; L = 2; ang = 0; stkI = cur; sfx('sel'); };
  const release = () => { if (phase !== 'grow') return; phase = 'fall'; av = 0; sfx('swoosh'); };
  const onWin = (type, fn) => { const h = e => { if (!cv.isConnected) { window.removeEventListener(type, h); return; } fn(e); }; window.addEventListener(type, h); };
  cv.addEventListener('touchstart', press, {passive: false}); cv.addEventListener('touchend', release, {passive: false}); cv.addEventListener('touchcancel', release, {passive: false});
  cv.addEventListener('mousedown', press); onWin('mouseup', release);
  const isKey = e => e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowDown';
  onWin('keydown', e => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) press(); } }); onWin('keyup', e => { if (isKey(e)) release(); });

  // ---- Spielablauf ----
  const land = () => {   // Stock liegt: trifft er die nächste Insel? Perfekt = roter Punkt
    const a = plats[stkI], nx = plats[cur + 1], tip = a.x + a.w + L, zl = nx.zc - (nx.zw >> 1);
    ok = tip >= nx.x && tip <= nx.x + nx.w - 1; perfect = ok && tip >= zl && tip < zl + nx.zw;
    walkTo = ok ? nx.x + nx.w - BRX - 3 : tip; phase = 'walk'; mood = ok ? 'happy' : 'idle';
    burst(a.x + a.w + L * 0.5, PY, 5, ['#e0a85a', '#a9774a', '#ffffff'], 0.8);
    if (perfect) { pRun++; burst(nx.zc, PY - 2, 18 + pRun * 4, ['#ffd23f', '#ffffff', '#ff3d6e'], 1.6); say(pRun > 1 ? `PERFEKT x${pRun}! +${2 + sbRunBonus(pRun)}` : 'PERFEKT! +2'); sfx('chest'); } else { pRun = 0; sfx('pong'); }
  };
  const arrive = () => {   // Läufer am Ziel: Punkt, Kamera zur neuen Insel – oder Absturz
    if (ok) {
      score += perfect ? 2 + sbRunBonus(pRun) : 1; if (perfect) perfects++; sfx('coin'); burst(petX, FEET - 6, 8, ['#ffd23f', '#ffffff'], 1.2);
      cur++; while (plats.length < cur + 3) addPlat(); camT = plats[cur].x + plats[cur].w - SB.ANCHOR; phase = 'scroll';
    } else { phase = 'drop'; vy = 0.3; petDY = 0; mood = 'sad'; sfx('no'); say(L < 6 ? 'ZU KURZ!' : 'DANEBEN!'); }
  };
  const finish = () => {
    over = true; cancelAnimationFrame(gameRAF); const rec = score > best; S.stats.bestBridge = Math.max(best, score);
    setTimeout(() => { bgMusic(); gameResult('bridge', 'Stick Bridge', `${score} Punkte${rec && score > 0 ? ' – Rekord!' : ''}${perfects ? ` · ${perfects}× perfekt` : ''}`, Math.min(70, score * 2 + perfects), Math.min(30, 6 + score), Math.min(20, 3 + Math.floor(score / 2)), {score}); }, 400);
  };

  const loop = ts => {
    if (!cv.isConnected || over) return;
    const dt = Math.min(50, ts - last) / 16.67; last = ts; f++; t += dt;
    if (phase === 'grow') { L = Math.min(SB.MAXL, L + SB.GROW * dt); if (L >= SB.MAXL) release(); }
    else if (phase === 'fall') { av += 0.02 * dt; ang += av * dt; if (ang >= Math.PI / 2) { ang = Math.PI / 2; land(); } }
    else if (phase === 'walk') { petX += Math.min(SB.WALK * dt, walkTo - petX); if (walkTo - petX < 0.01) arrive(); }
    else if (phase === 'scroll') { camX += (camT - camX) * Math.min(1, 0.14 * dt); if (Math.abs(camT - camX) < 0.5) { camX = camT; L = 0; ang = 0; phase = 'idle'; mood = 'idle'; } }
    else if (phase === 'drop') { vy += 0.2 * dt; petDY += vy * dt; if (petDY > 120) { finish(); return; } }
    fx.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 0.08 * dt; q.l -= dt; }); fx = fx.filter(q => q.l > 0); if (msgT > 0) msgT -= dt;

    // ---- Zeichnen: Welt-Hintergrund, Wolken, Abgrund, Inseln, Stock, Läufer mit Rucksack, Funken ----
    const sx = wx => Math.round(wx - camX);
    gameBG(ctx, bgId, f >> 2);
    ctx.globalAlpha = 0.55; for (let i = 0; i < 3; i++) { const cx = Math.round(((i * 53 - camX * 0.2 + t * 0.04) % 110 + 110) % 110) - 16, cy = 6 + (i * 17) % 28; R(ctx, cx, cy, 13, 3, '#ffffff'); R(ctx, cx + 3, cy - 2, 7, 2, '#ffffff'); }
    ctx.globalAlpha = 0.3; R(ctx, 0, PY + 2, 80, 100 - PY, OUT); ctx.globalAlpha = 1;
    const walking = phase === 'walk', up = walking && f % 8 < 4;
    if (phase === 'drop') sbRunner(ctx, petX - camX, FEET + petDY, mood, f, f % 6 < 3, 0);   // fällt hinter den Inseln in den Abgrund
    plats.forEach((q, i) => { const x = sx(q.x); if (x > 82 || x + q.w < -2) return; const nx = i === cur + 1 && phase !== 'scroll'; const zl = q.zc - (q.zw >> 1); sbIsland(ctx, x, q.w, i * 3 + 1, nx ? sx(zl) : 0, nx ? q.zw : 0); });
    if (phase === 'grow' || phase === 'fall' || phase === 'walk' || phase === 'drop' || phase === 'scroll') { const a = plats[stkI]; if (L > 0) sbStick(ctx, sx(a.x + a.w), PY, L, phase === 'grow' ? 0 : ang); }
    if (phase !== 'drop') sbRunner(ctx, petX - camX, FEET - (up ? 1 : 0), mood, f, walking && f % 8 < 4, walking ? (up ? 1 : 0) : 0);
    fx.forEach(q => { R(ctx, sx(q.x), q.y, q.l > 12 ? 2 : 1, q.l > 12 ? 2 : 1, q.c); });
    const h1 = $('#ghud1'), h2 = $('#ghud2'); if (h1) h1.textContent = 'PUNKTE ' + score; if (h2) h2.textContent = msgT > 0 ? msg : 'REKORD ' + Math.max(best, score);
    gkNext(loop);
  };
  gkNext(loop);
}
