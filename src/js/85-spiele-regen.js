/* ================= PIXEL-REGEN (gameCatch) – seit v3.316 eigene Datei (vorher in 85-view-games.js) =================
 * Essen fällt vom Himmel, das Pixelmonster fängt es (Finger ziehen). Häufchen und Steine kosten ein Leben, nach 3 ist Schluss.
 * v3.315: Fangen entlang des ganzen Fallwegs eines Bildes (catchHit) – vorher flog Essen bei schnellem Regen oder ruckelndem Bild
 *         durch das Monster hindurch; Tempo-Deckel CATCH_VMAX.
 * v3.316 Spielgefühl:
 *  - SERIE: Jedes gefangene Essen ohne Treffer zählt die Serie hoch. Ab 8 zählt jedes Essen doppelt, ab 20 dreifach (catchMult).
 *    Ein Treffer setzt die Serie zurück – so lohnt sich Ausweichen, nicht nur Fangen.
 *  - HERZ: Fehlt ein Leben, fällt selten ein Herz (CATCH_HEART). Gefangen = +1 Leben (höchstens 3).
 *  - Punkte steigen als kleine Zahl auf, ein Treffer lässt das Bild kurz wackeln. */
const CATCH_VMAX = 3.2, CATCH_HEART = 0.035, CATCH_LIVES = 3;
function catchHit(y0, y1, x, px) { return y0 < 92 && y1 > 78 && Math.abs(x + 5 - px) < 11; }
function catchMult(streak) { return streak >= 20 ? 3 : streak >= 8 ? 2 : 1; }
/* Punkte für ein gefangenes Essen bei Serie `streak` (VOR diesem Fang) */
function catchGain(gold, streak) { return (gold ? 5 : 1) * catchMult(streak + 1); }
const CATCH_HEART_PIX = ['.RR.RR.', 'RWRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'];

function gameCatch() {
  const {ctx, st} = setupGameCanvas('Pixel-Regen', 'Finger nach links und rechts ziehen. Fang Essen, weich Häufchen und Steinen aus – ohne Treffer wächst die Serie!'); lcdPalette();
  const goods = ITEMS.filter(i => i.type === 'food' && !i.ev);
  let items = [], pops = [], score = 0, lives = CATCH_LIVES, streak = 0, bestStreak = 0, t = 0, f = 0, px = 40, over = false, spawn = 0, last = performance.now(), mood = 'idle', moodT = 0, shake = 0;
  const bgId = S.settings.bg === 'bg_zimmer' ? 'bg_wiese' : S.settings.bg;
  const pop = (x, txt, col) => pops.push({x: clamp(x, 8, 72), y: 76, txt, col, a: 0});
  const spawnOne = speed => {
    const r = Math.random(), heart = lives < CATCH_LIVES && Math.random() < CATCH_HEART;
    items.push({x: rnd(6, 66), y: -10, k: heart ? 'heart' : r < 0.72 ? 'good' : r < 0.86 ? 'poop' : 'rock', it: pick(goods), vy: speed * rnd(0.9, 1.3), gold: Math.random() < 0.06});
  };
  const caught = o => {
    if (o.k === 'good') {
      const g = catchGain(o.gold, streak), m0 = catchMult(streak); streak++; bestStreak = Math.max(bestStreak, streak); score += g;
      sfx(o.gold ? 'coin' : 'eat'); mood = 'happy'; moodT = 20; pop(o.x + 5, '+' + g, o.gold ? '#ffe14f' : '#ffffff');
      if (catchMult(streak) > m0) { pop(40, 'SERIE x' + catchMult(streak), '#3fff7a'); sfx('ok'); }
    } else if (o.k === 'heart') { lives = Math.min(CATCH_LIVES, lives + 1); sfx('ok'); mood = 'happy'; moodT = 20; pop(o.x + 5, '+1 HERZ', '#ff5ca8'); }
    else { lives--; streak = 0; sfx('hit'); mood = 'sad'; moodT = 30; shake = 8; pop(o.x + 5, 'AUA', '#ff6a6a'); }
  };
  const loop = ts => {
    const dt = Math.min(50, ts - last) / 16.67; last = ts; t += dt; f++;
    px += (st.x - px) * 0.35 * dt; px = clamp(px, 8, 72);
    spawn -= dt; const speed = Math.min(CATCH_VMAX, 0.55 + t / 900); if (spawn <= 0) { spawn = Math.max(16, 48 - t / 30); spawnOne(speed); }
    items.forEach(o => { const y0 = o.y; o.y += o.vy * dt; if (!o.done && catchHit(y0, o.y, o.x, px)) { o.done = true; caught(o); } });
    items = items.filter(o => !o.done && o.y < 104); if ((moodT -= dt) < 0) mood = 'idle'; if (shake > 0) shake -= dt;
    pops.forEach(q => { q.a += dt; q.y -= 0.4 * dt; }); pops = pops.filter(q => q.a < 36);

    ctx.save(); if (shake > 0) ctx.translate(Math.round(rnd(-1, 1)), Math.round(rnd(-1, 1)));
    gameBG(ctx, bgId, f >> 2); R(ctx, 0, 94, 80, 6, '#7ad97a');
    items.forEach(o => {
      const x = Math.round(o.x), y = Math.round(o.y);
      if (o.k === 'good') drawSpr(ctx, o.it.spr, x, y, o.gold ? ['#ffcf3f', '#ffe14f', '#fff'] : o.it.c);
      else if (o.k === 'poop') drawSpr(ctx, 'poop', x, y, ['#8a5a2a']);
      else if (o.k === 'heart') { const b = f % 20 < 10 ? 0 : 1; CATCH_HEART_PIX.forEach((row, j) => [...row].forEach((c, i) => { if (c !== '.') R(ctx, x + 1 + i, y + 2 + j + b, 1, 1, c === 'W' ? '#ffffff' : '#ff3d6e'); })); }
      else { const b = new PixBuf(); b.ell(0, 0, 4, 3, '#8a8a9a'); b.outline(OUT); b.set(-1, -1, '#c9c9d9'); b.draw(ctx, x + 5, y + 5); }
    });
    miniPet(ctx, px, 95, mood === 'happy' ? 'chomp' : mood, f);
    ctx.textAlign = 'center'; ctx.font = '700 6px "Press Start 2P", monospace';
    pops.forEach(q => { ctx.fillStyle = '#000'; ctx.fillText(q.txt, q.x + 0.6, q.y + 0.6); ctx.fillStyle = q.col; ctx.fillText(q.txt, q.x, q.y); });
    ctx.restore();
    const h1 = $('#ghud1'), h2 = $('#ghud2'), m = catchMult(streak);
    if (h1) h1.textContent = 'PUNKTE ' + score + (m > 1 ? ' ×' + m : ''); if (h2) h2.textContent = '♥'.repeat(Math.max(0, lives));
    if (lives <= 0 && !over) {
      over = true; const rec = score > S.stats.bestCatch; S.stats.bestCatch = Math.max(S.stats.bestCatch, score); cancelAnimationFrame(gameRAF);
      setTimeout(() => { bgMusic(); gameResult('catch', 'Pixel-Regen', `${score} Punkte${rec && score > 0 ? ' – Rekord!' : ''}${bestStreak >= 8 ? ` · beste Serie ${bestStreak}` : ''}`, Math.min(80, score * 2), Math.min(30, 8 + score), Math.min(20, 3 + Math.floor(score / 2)), {hunger: Math.min(15, score), score}); }, 500);
      return;
    }
    gkNext(loop);
  };
  gkNext(loop);
}
