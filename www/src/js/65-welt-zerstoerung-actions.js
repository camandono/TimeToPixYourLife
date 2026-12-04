/* ================= ZERSTÖRUNG: DIE 19 AKTIONEN (CZ_DO) (v3.274 modular) =================
   Jede Aktion: { dur, start(C, ts) → Zustand | null, step(C, A, o, t, dt, ts) → true = fertig, draw?(c, A, o, ts, x, y, layer) }.
   Dazu Zauber-Strahl (czCast), WILD-Extraknall (czExtraBoom) und Explosion (czBoom). Neue Aktion = Eintrag in CZ_DO + CZ_ACTS/CZ_NAMES (config). */
const czTop = el => { const r = el.getBoundingClientRect(); return { r, x: r.left + r.width / 2, y: r.top }; };
const CZ_DO = {
  messer: { dur: 2.6,
    start(C) { const o = C.o, L = czPickNear(czTargets({ small: true, noDevice: true }), o.x, o.y).slice(0, 5), pc = C.pieces.filter(p => p.rest && p.cl.isConnected); const el = pc.length && Math.random() < .45 ? pick(pc).cl : pick(L); if (!el) return null;   /* v3.259: zerschneidet auch liegende Bruchstücke weiter */ const T = czTop(el);
      czHop(o, T.r.left + T.r.width * .18, T.y, performance.now()); return { el, a: czR(.25, .55), b: czR(.45, .8) }; },
    step(C, A, o, t) { const el = A.el; o.cz.pose = { turn: 1, mood: t < 1 ? 'surprised' : 'happy', armsUp: t > .5 && t < .95, squash: t > .95 && t < 1.15 ? 1 : 0 };
      if (t > 1 && !A.cut) { A.cut = 1; if (!el.isConnected) return true; czCut(C, el, A.a, A.b); walkSnd('swoosh', true); setTimeout(() => walkSnd('crack', true), 90); const r = czRec(el); if (r) { r.vr += (A.b - A.a) * 1.5; czNudge(r, 0, 0, (A.b - A.a) * .25); r.shake = .8; } }
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) { const R = A.el.isConnected ? A.el.getBoundingClientRect() : null; const hx = x + o.m * .7, hy = y - o.hh * .55, ang = t < .5 ? -2.2 + t * 1.2 : t < 1 ? -1.6 - (t - .5) * 2 : t < 1.2 ? .8 : .8 - (t - 1.2) * .4;
      if (t < 2.2) czKnife(c, hx, hy, ang, Math.max(34, o.k * 12));
      if (R && t > .95 && t < 1.5) { const e = (t - .95) / .55; c.save(); c.globalAlpha = 1 - e; c.strokeStyle = '#ffffff'; c.lineWidth = 4 * (1 - e) + 1; c.shadowColor = '#bfe8ff'; c.shadowBlur = 12; c.beginPath(); c.moveTo(R.left - 10, R.top + R.height * A.a - 4); c.lineTo(R.right + 10, R.top + R.height * A.b + 4); c.stroke(); c.restore(); } } },
  schraube: { dur: 2.2,
    start(C) { const o = C.o, el = pick(czPickNear(czTargets({ noDevice: true }), o.x, o.y).slice(0, 6)); if (!el) return null; const T = czTop(el), side = Math.random() < .5 ? -1 : 1;
      czHop(o, side < 0 ? T.r.left + 10 : T.r.right - 10, T.y, performance.now()); return { el, side }; },
    step(C, A, o, t, dt, ts) { o.cz.pose = { turn: A.side, squash: 2, armsUp: Math.floor(t * 6) % 2 === 0, mood: t > 1.6 ? 'happy' : 'idle' };
      if (Math.random() < .3 && t < 1.6) C.parts.push({ k: 'spark', x: o.x + A.side * o.m, y: o.y - 2, vx: czR(-80, 80), vy: czR(-120, -40), g: 300, life: .3, r: 1.5, c: '#ffe14f' });
      if (t > 1.6 && !A.go) { A.go = 1; const r = czRec(A.el); if (!r) return true; const R = r.base; r.el.style.transformOrigin = A.side < 0 ? 'right top' : 'left top';   // Schraube auf der Seite der Figur ist raus → hängt an der anderen Ecke
        r.mode = 'hinge'; r.hingeRest = A.side < 0 ? -.5 : .5; r.vr = A.side < 0 ? -2.2 : 2.2; r.dropAt = ts + czR(5000, 12000); walkSnd('clink', true); C.parts.push({ k: 'screw', x: A.side < 0 ? R.left + 6 : R.right - 6, y: R.top + 6, vx: czR(-40, 40), vy: -160, g: 900, life: 1.4, r: 3, c: '#c0c0d8' }); }
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) { if (t > 1.7) return; const hx = x + A.side * o.m * .8, hy = y - o.hh * .3; c.save(); c.translate(hx, hy); c.rotate(A.side * .4 + Math.sin(t * 20) * .2); c.fillStyle = '#d33'; c.fillRect(-3, -14, 6, 10); c.fillStyle = '#c0c0d8'; c.fillRect(-1, -4, 2, 12); c.restore(); } },
  bombe: { dur: 3.6,
    start(C) { const o = C.o, L = czTargets({ noDevice: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(czPickNear(L, innerWidth / 2, innerHeight / 2).slice(0, 6)), T = czTop(el), bx = clamp(T.x + czR(-T.r.width * .3, T.r.width * .3), 30, innerWidth - 30);
      czHop(o, bx - 14, T.y, performance.now()); return { bx, by: T.y, el, ph: 0 }; },
    step(C, A, o, t, dt, ts) {
      if (t < .5) { o.cz.pose = { squash: 1, mood: 'happy', turn: 1 }; return false; }
      if (!A.placed) { A.placed = 1; A.T = ts; walkSnd('fuse', true); const away = A.bx < innerWidth / 2 ? 1 : -1; const tx = clamp(A.bx + away * czR(140, 220), 30, innerWidth - 30); czHop(o, tx, clamp(A.by + czR(-80, 80), 120, otBotY() - 10), ts, .7); A.away = away; return false; }
      o.cz.pose = { armsUp: true, mood: 'surprised', turn: -A.away, squash: 1 };   // Ohren zuhalten
      if (Math.random() < .6) C.parts.push({ k: 'spark', x: A.bx + 6, y: A.by - 22, vx: czR(-50, 50), vy: czR(-90, -30), g: 200, life: .35, r: 1.4, c: Math.random() < .5 ? '#ffe14f' : '#ff8a00' });
      if (t > 2.3 && !A.boom) { A.boom = ts; czBoom(C, A.bx, A.by - 8, 170); }
      if (A.boom) o.cz.pose = { mood: 'happy', armsUp: Math.floor(t * 5) % 2 === 0, dy: -Math.round(Math.abs(Math.sin(t * 7)) * 4 * o.k), bub: 'heart', turn: -A.away };
      return t > A.dur; },
    draw(c, C, A, o, t) { if (A.boom || t < .5) return; const x = A.bx, y = A.by, r = 9; c.save(); const g = c.createRadialGradient(x - 3, y - r - 3, 1, x, y - r, r); g.addColorStop(0, '#6a6a7a'); g.addColorStop(1, '#0d0d14'); c.fillStyle = g; c.beginPath(); c.arc(x, y - r, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2a2a34'; c.fillRect(x + 3, y - 2 * r - 3, 5, 5); c.strokeStyle = '#c8a060'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 6, y - 2 * r - 3); c.quadraticCurveTo(x + 12, y - 2 * r - 10, x + 6, y - 2 * r - 14); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - 3, y - r - 4, 2.5, 0, Math.PI * 2); c.fill(); c.restore(); } },
  energie: { dur: 4.4,
    start(C) { const o = C.o, L = czTargets({}); if (!L.length) return null; const el = czPickTarget(C, L, o, false) || pick(L); const left = L.filter(e => e.getBoundingClientRect().left + 20 < o.x).length, dir = left > L.length / 2 ? -1 : 1;
      const x = dir > 0 ? czR(40, innerWidth * .3) : czR(innerWidth * .7, innerWidth - 40), y = clamp(o.y + czR(-100, 100), 160, otBotY() - 30); czHop(o, x, y, performance.now()); return { dir }; },
    step(C, A, o, t, dt, ts) { const hy = o.y - o.hh * .45, hx = o.x + A.dir * (o.m + 4);
      o.cz.pose = t < 1.9 ? { turn: -A.dir, squash: 2, mood: 'surprised', armsUp: false } : t < 3.3 ? { turn: A.dir, armsUp: true, mood: 'happy', squash: 1, dx: -A.dir * 2 } : { turn: A.dir, mood: 'happy', bub: 'heart' };
      if (t < 1.9) { if (!A.ch) { A.ch = 1; walkSnd('charge', true); } C.light = Math.min(.55, t / 1.9 * .55); if (Math.random() < .7) { const a = Math.random() * 6.28, d = czR(30, 70); C.parts.push({ k: 'glow', x: hx + Math.cos(a) * d, y: hy + Math.sin(a) * d, vx: -Math.cos(a) * d * 2, vy: -Math.sin(a) * d * 2, life: .45, r: czR(1.5, 3), c: '#bff6ff' }); } }
      else if (t < 3.3) { if (!A.fire) { A.fire = 1; walkSnd('zap', true); setTimeout(() => walkSnd('thunder', true), 120);
          czQuakeInit(0.5, A.dir * 0.3, 0, 0.2); // Beam start quake: directional along beam
        }
        C.beam = { x: hx, y: hy, dir: A.dir, w: (14 + Math.sin(ts / 40) * 3) * (t < 2.1 ? (t - 1.9) / .2 : t > 3.1 ? (3.3 - t) / .2 : 1), t };
        if (!A.push || ts - A.push > 120) { A.push = ts; const band = 28; czTargets({ free: true }).concat([...C.recs.keys()]).forEach(el => { const q = el.getBoundingClientRect(); if (q.bottom < hy - band || q.top > hy + band) return; if (A.dir > 0 ? q.right < hx : q.left > hx) return; const r = czRec(el); if (!r) return; const m = r.mass || 1; r.vx += A.dir * 170 * m; r.vy += czR(-50, 15) * m; r.vr += A.dir * czR(.15, .6) * m; r.lit = 1; r.shake = 1; if (r.mode === 'spring') czNudge(r, A.dir * czR(2, 6), 0, A.dir * czR(.01, .03)); r.burn = Math.min(.5, r.burn + .04); });
          if (typeof otImpulse === 'function') otImpulse(hx + A.dir * 200, hy, 220, 500); }
        C.light = .45; }
      else { C.beam = null; C.light = Math.max(0, C.light - dt);
        if (!A.boom) { A.boom = 1; const ex = A.dir > 0 ? innerWidth - 24 : 24; czBoom(C, ex, hy, 220); setTimeout(() => { if (_cz === C && !C.restore) czBoom(C, ex - A.dir * czR(50, 90), hy + czR(-50, 40), 130); }, 260);   /* v3.257: dicke Explosion am Ende der Welle */
          for (let i = 0; i < 26; i++) { const k = Math.random(); C.parts.push({ k: 'smoke', x: hx + (ex - hx) * k, y: hy + czR(-14, 14), vx: czR(-20, 20), vy: czR(-60, -15), life: czR(1.2, 2.4), r: czR(8, 18), c: 'rgba(80,74,96,' }); } } }
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) { if (t >= 1.9) return; const hy = y - o.hh * .45, hx = x + A.dir * (o.m + 4), r = 4 + t * 9 + Math.sin(t * 30) * 1.5; czOrb(c, hx, hy, r, t); } },
  feuer: { dur: 3.2,
    start(C, ts, el0) { const o = C.o, all = czTargets({}), hot = all.filter(el => czColorKind(el) === 'feuer'), el = el0 || czPickTarget(C, (hot.length && Math.random() < .6 ? hot : all).slice(0, 12), o) || pick((hot.length && Math.random() < .6 ? hot : all).slice(0, 12)); if (!el) return null; const T = czTop(el);
      czHop(o, clamp(T.x + czR(-20, 20), T.r.left + 10, T.r.right - 10), T.y, performance.now());
      // Feuerball wird geworfen: Start beim Pixelmon, Ziel beim Element
      return { el, fx: o.x, fy: o.y - o.hh * .3, tx: T.x, ty: T.y, thrown: false, hit: false }; },
    step(C, A, o, t, dt, ts) {
      // Phase 1: Zielen und Werfen (0-1.2s)
      if (t < 1.2) {
        const prog = t / 1.2;
        o.cz.pose = { turn: 1, mood: 'surprised', armsUp: true, squash: 1 + Math.sin(t * 20) * .3 };
        if (!A.thrown && prog > .6) { A.thrown = true; walkSnd('swoosh', true); }
        // Feuerball fliegt
        A.fx = o.x + (A.tx - o.x) * Math.min(1, prog * 1.5);
        A.fy = o.y - o.hh * .3 + (A.ty - (o.y - o.hh * .3)) * Math.min(1, prog * 1.5) - Math.sin(prog * Math.PI) * 60;
        // Funken während des Flugs
        if (Math.random() < .4) { const a = Math.random() * 6.28; C.parts.push({ k: 'spark', x: A.fx, y: A.fy, vx: Math.cos(a) * czR(30, 80), vy: Math.sin(a) * czR(30, 80) - 50, g: 100, life: czR(.2, .4), r: czR(2, 4), c: pick(['#ff8a00', '#ffcf3f', '#ffe14f', '#ff4400']) }); }
        return false;
      }
      // Phase 2: Einschlag und Entzünden (1.2-2.0s)
      if (t < 2.0) {
        if (!A.hit) { A.hit = true; czIgnite(C, A.el, A.tx); walkSnd('kaboom', true);
          czQuakeInit(0.8, 0, 0, 0.3); czQuakeFlash(A.tx, A.ty, 0.8, 60);
          C.light = .6;
          // Explosion am Einschlagsort
          for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, v = czR(80, 200); C.parts.push({ k: 'fire', x: A.tx, y: A.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 100, g: 200, life: czR(.4, .8), r: czR(4, 10), c: '' }); }
        }
        o.cz.pose = { turn: 1, mood: 'happy', armsUp: false, squash: .5 };
        return false;
      }
      // Phase 3: Freuen über das Feuer
      o.cz.pose = { turn: 1, mood: 'happy', armsUp: Math.floor(t * 4) % 2 === 0, bub: 'heart' };
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) {
      // Feuerball während des Flugs zeichnen
      if (A.thrown && !A.hit && t < 2.0) {
        c.save(); c.globalCompositeOperation = 'lighter';
        // Feuerball-Kern
        const g = c.createRadialGradient(A.fx, A.fy, 0, A.fx, A.fy, 18); g.addColorStop(0, '#fff8e0'); g.addColorStop(.3, '#ffcc00'); g.addColorStop(.6, '#ff6600'); g.addColorStop(1, 'rgba(255,30,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(A.fx, A.fy, 18, 0, Math.PI * 2); c.fill();
        // Flammenschweif
        c.strokeStyle = 'rgba(255,120,20,.8)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(A.fx, A.fy); for (let i = 1; i <= 5; i++) { const e = i / 5; c.lineTo(A.fx - Math.cos((t * 20 + i) * .1) * 15 * e, A.fy + 10 * e + Math.sin(t * 30 + i) * 5); } c.stroke(); c.restore();
      }
      // Wurf-Haltung zeichnen (Arm nach vorne gestreckt)
      if (t < 1.2 && t > .4) {
        const hx = x + o.m * .9, hy = y - o.hh * .4;
        c.save(); c.strokeStyle = '#e8c78a'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 12, hy - 10); c.stroke(); c.restore();
      }
    } },
  wasser: { dur: 3.2,
    start(C) { const o = C.o, burning = C.fires.filter(F => !F.out && F.rec.el.isConnected).map(F => F.rec.el), L = czTargets({ free: false }).slice(0, 10), el = burning[0] || czPickTarget(C, L, o) || pick(L); if (!el) return null; const T = czTop(el), side = T.x > innerWidth / 2 ? -1 : 1;
      czHop(o, clamp(T.x + side * czR(90, 150), 30, innerWidth - 30), clamp(T.y - czR(20, 90), 140, otBotY() - 10), performance.now()); return { el, side: -side }; },
    step(C, A, o, t) { o.cz.pose = { turn: A.side, mood: 'happy', armsUp: t > .8 && t < 2.2, squash: t < .8 ? 1 : 0 };
      if (t > .9 && t < 2.2) { if (!A.snd) { A.snd = 1; walkSnd('water', true); } const R = A.el.isConnected ? A.el.getBoundingClientRect() : { left: o.x + A.side * 100, right: o.x + A.side * 140, top: o.y }; const Fm = A.el.isConnected ? czForm(A.el) : null, sx = o.x + A.side * o.m, sy = o.y - o.hh * .8, T = .5;
        // Breiterer Wasserstrahl: mehrere Zielpunkte über die Breite
        for (let i = 0; i < 6; i++) {
          const tx = czR(R.left + 10, R.right - 10), ty = (Fm ? Fm.topY(tx) : R.top) - 10;
          C.drops.push({ x: sx, y: sy, vx: (tx - sx) / T + czR(-40, 40), vy: (ty - sy) / T - 700 * T + czR(-50, 50) });
        }
        const r = czRec(A.el); if (r) r.wet = Math.min(1, r.wet + .03); }
      // Zusätzliche Tropfen, die seitlich wegfließen (Simuliert Wasser, das an Kanten abläuft)
      if (t > 1.2 && t < 2.2 && Math.random() < .3) {
        const R = A.el.isConnected ? A.el.getBoundingClientRect() : null;
        if (R) { const edgeX = Math.random() < .5 ? R.left : R.right; C.drops.push({ x: edgeX, y: R.top + czR(0, R.height), vx: (edgeX === R.left ? -1 : 1) * czR(60, 120), vy: czR(-20, 80), g: 900 }); }
      }
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) { if (t > 2.4) return; const hx = x + A.side * o.m * .9, hy = y - o.hh * .7, tilt = t > .9 && t < 2.2 ? A.side * .9 : 0; czBucket(c, hx, hy, tilt, o.k * 4); } },
  farbe: { dur: 3.4,
    start(C) { const o = C.o, L = czTargets({ noDevice: true }).filter(el => czColorOf(el).s > .2); const el = czPickTarget(C, L.length ? L : czTargets({ noDevice: true }), o) || pick(czPickNear(L.length ? L : czTargets({ noDevice: true }), o.x, o.y).slice(0, 6)); if (!el) return null; const T = czTop(el), col = czColorOf(el);
      czHop(o, T.x, T.y, performance.now()); return { el, col, kind: czKindOfHsl(col) }; },
    step(C, A, o, t, dt, ts) { const r = czRec(A.el); if (!r) return true; o.cz.pose = { turn: 0, mood: t < 2 ? 'happy' : 'surprised', squash: t < 2 ? 1 : 0, armsUp: t > 2.2 };
      if (t < 2) { C.petCol = { h: A.col.h, s: A.col.s, a: Math.min(1, t / 1.8) }; o.cz.pose.squash = Math.floor(t * 6) % 2 ? 1 : -1; r.gray = Math.min(1, t / 1.6); if (!A.snd) { A.snd = 1; walkSnd('blub', true); } if (Math.random() < .8) { const R = A.el.getBoundingClientRect(), Fm = czForm(A.el), [gx, gy] = Fm ? Fm.project(czR(R.left, R.right), czR(R.top, R.bottom), 4) : [czR(R.left, R.right), czR(R.top, R.bottom)]; C.parts.push({ k: 'glow', x: gx, y: gy, vx: 0, vy: 0, tx: o.x, ty: o.y - o.hh / 2, life: .6, r: czR(2, 4), c: A.col.css, home: 1 }); } }
      if (t > 2.2 && !A.next) { A.next = 1; C.tint = { col: A.col.css, t0: ts }; C.nextId = { feuer: 'feuer', wasser: 'wasser', ranke: 'ranke', blitz: 'blitz', magie: 'magie' }[A.kind] || 'kritzel'; C.paintCol = A.col; walkSnd('burp', true); setTimeout(() => walkSnd('yes', true), 380); }
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) { if (t > 2.1) return; c.save(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 2, y - o.hh * .4); c.lineTo(x + 2, y + 2); c.stroke(); c.strokeStyle = A.col.css; c.lineWidth = 1.5; c.stroke(); c.restore(); } },
  ranke: { dur: 2.8,
    start(C) { const o = C.o, L = czTargets({}), gr = L.filter(el => czColorKind(el) === 'ranke'), el = czPickTarget(C, (gr.length ? gr : L).slice(0, 10), o) || pick((gr.length ? gr : L).slice(0, 10)); if (!el) return null; const T = czTop(el); czHop(o, T.x, T.y, performance.now()); return { el }; },
    step(C, A, o, t, dt, ts) { o.cz.pose = { squash: t < 1 ? 2 : 0, mood: 'happy', armsUp: t > 1 && t < 1.6, bub: t > 1.6 ? 'note' : null };
      if (t > 1 && !A.go) { A.go = 1; const r = czRec(A.el); if (!r) return true; C.vines.push({ rec: r, t0: ts, seed: Math.random() * 99, n: 3 + Math.floor(Math.random() * 3) }); r.rest.rot += czR(-.05, .05); walkSnd('pluck', true); }
      return t > A.dur; } },
  blitz: { dur: 2.4,
    start(C) { const o = C.o, L = czTargets({}), y = L.filter(el => czColorKind(el) === 'blitz'), pool = czPickNear(y.length ? y.concat(L) : L, o.x, o.y).slice(0, 8); if (pool.length < 2) return null; const chain = []; while (chain.length < Math.min(4, pool.length)) { const el = czPickTarget(C, pool, o, false) || pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; chain.push(el); } return { chain }; },
    step(C, A, o, t, dt, ts) { o.cz.pose = { armsUp: true, mood: 'surprised', squash: Math.floor(t * 10) % 2 }; const i = Math.floor((t - .4) / .28);
      if (t > .4 && i < A.chain.length && A.hit !== i) { A.hit = i; const r = czRec(A.chain[i]); if (r) { r.lit = 1; r.shake = 1.2; r.vy -= 120; r.vr += czR(-.6, .6); r.burn = Math.min(.6, r.burn + .15); } walkSnd('zap', true); C.light = .3; }
      C.bolts = t > .4 && t < .4 + A.chain.length * .28 + .25 ? A.chain.slice(0, Math.min(A.chain.length, i + 1)) : []; return t > A.dur; } },
  magie: { dur: 2.6,
    start(C) { const o = C.o, L = czPickNear(czTargets({ noDevice: true }), o.x, o.y).slice(0, 8); if (!L.length) return null; return { els: L.filter(() => Math.random() < .6).slice(0, 4).concat(L.slice(0, 1)).map(el => czPickTarget(C, [el], o) || el) }; },
    step(C, A, o, t) { o.cz.pose = { armsUp: Math.floor(t * 4) % 2 === 0, mood: 'happy', bub: t > .3 && t < 1.5 ? 'note' : null };
      if (Math.random() < .5) C.parts.push({ k: 'glow', x: o.x + czR(-20, 20), y: o.y - o.hh - czR(0, 20), vx: czR(-30, 30), vy: czR(-60, -20), life: .8, r: czR(1.5, 3), c: pick(['#ffe14f', '#ff8fc7', '#b9a8ff', '#ffffff']) });
      if (t > 1 && !A.go) { A.go = 1; A.els.forEach(el => { const r = czRec(el); if (!r) return; r.mode = 'float'; r.rest.ty -= czR(16, 60); r.rest.rot = czR(-.15, .15); }); walkSnd('bling', true); }
      return t > A.dur; } },
  kritzel: { dur: 3.4,
    start(C) { const o = C.o, L = czTargets({ noDevice: true }).filter(el => { const r = el.getBoundingClientRect(); return r.width > 110 && r.height > 46; }); const el = czPickTarget(C, L.slice(0, 8), o) || pick(L.slice(0, 8)); if (!el) return null; const T = czTop(el);
      czHop(o, T.r.left + 20, T.y, performance.now()); const txt = pick(['PIX!', 'WAR HIER', '★ :) ★', 'CHAOS', 'HALLO!']); return { el, txt, col: (C.paintCol && C.paintCol.css) || pick(['#ff3d9a', '#3fe0ff', '#7dff5c', '#ffe14f']) }; },
    step(C, A, o, t, dt, ts) { o.cz.pose = { turn: 1, armsUp: Math.floor(t * 8) % 2 === 0, mood: 'happy' }; if (t > .4 && !A.tag) { A.tag = { el: A.el, txt: A.txt, col: A.col, t0: ts, rot: czR(-.2, .2) }; C.tags.push(A.tag); walkSnd('spray', true); }
      if (t > .4 && t < 2.6 && Math.random() < .6) { const R = A.el.getBoundingClientRect(); C.parts.push({ k: 'dust', x: o.x + o.m, y: o.y - o.hh * .6, vx: czR(20, 90), vy: czR(-20, 20), life: .4, r: 1.5, c: A.col }); void R; }
      return t > A.dur; } },
  /* v3.257 Laserschwert, v3.258 kreuz und quer (Andi): springt hoch, zündet die Klinge und schlägt 3–4 Hiebe in alle Richtungen
     (runter, quer, schräg) – jeder Hieb schneidet einen glühenden Riss durch Bildschirm und App, getroffene Teile werden zerteilt. */
  laser: { dur: 6,
    start(C) { const o = C.o, top = (o.top || 54) + o.hh + 20, bot = otBotY() - 4, x0 = clamp(o.x + czR(-90, 90), 46, innerWidth - 46), y0 = top + czR(0, 40);
      const P = [[x0, y0]], n = 3 + (Math.random() < .5 ? 1 : 0);
      for (let k = 0; k < n; k++) { const [px, py] = P[P.length - 1]; let nx, ny;
        if (k === 0) { nx = px + czR(-30, 30); ny = bot; }                                                   // erster Hieb: runter
        else { const kind = pick(['quer', 'schräg', 'schräg', 'hoch']); const dx = px < innerWidth / 2 ? 1 : -1;
          if (kind === 'quer') { nx = dx > 0 ? innerWidth - 40 : 40; ny = py + czR(-30, 30); }
          else if (kind === 'hoch') { nx = px + dx * czR(60, 140); ny = top + czR(0, 120); }
          else { nx = px + dx * czR(140, innerWidth * .7); ny = py < (top + bot) / 2 ? bot - czR(0, 80) : top + czR(0, 120); } }
        P.push([clamp(nx, 40, innerWidth - 40), clamp(ny, top, bot)]); }
      czHop(o, x0, y0, performance.now(), .45); return { P, i: -1, cuts: new Set(), seed: Math.random() * 99, seg: null, target: czPickTarget(C, czTargets({}), o) }; },
    step(C, A, o, t, dt, ts) {
      if (t < .6) { o.x = A.P[0][0]; o.y = A.P[0][1]; o.cz.pose = { armsUp: true, mood: 'happy', turn: 1, dy: -Math.round(Math.sin(t * 9) * 2) }; if (!A.on) { A.on = 1; walkSnd('charge', true); } return false; }
      const SEG = .34, REST = .22, k = Math.floor((t - .6) / (SEG + REST)), u = ((t - .6) - k * (SEG + REST)) / SEG;
      if (k >= A.P.length - 1) { o.cz.pose = { turn: 1, mood: 'happy', armsUp: t % 1 < .5, bub: 'heart' }; A.seg = null; return t > .6 + (A.P.length - 1) * (SEG + REST) + 1.2; }
      const [x0, y0] = A.P[k], [x1, y1] = A.P[k + 1], ang = Math.atan2(y1 - y0, x1 - x0), dir = Math.sign(x1 - x0) || 1;
      if (u <= 1) { const e = u * u * (3 - 2 * u); o.x = x0 + (x1 - x0) * e; o.y = y0 + (y1 - y0) * e; A.seg = { ang, dir };
        const lx0 = x0, ly0 = y0 - o.hh * .5, lx1 = x1, ly1 = y1 - o.hh * .5;   // Schnittlinie = Bahn der Klinge
        if (A.i !== k) { A.i = k; A.cuts = new Set(); walkSnd('swoosh', true); A.burn = { x0: lx0, y0: ly0, x1: lx0, y1: ly0, t0: ts, seed: A.seed + k * 7 }; C.burns.push(A.burn); }
        const bx = o.x + Math.cos(ang) * o.m, by = o.y - o.hh * .5 + Math.sin(ang) * o.m; A.burn.x1 = bx; A.burn.y1 = by; A.burn.t0 = ts;
        o.cz.pose = { armsUp: false, mood: 'surprised', turn: dir, squash: 0 };
        czParts(C).forEach(T => { const key = T.kind === 'src' ? T.el : T.ref; if (A.cuts.has(key)) return; const F = czPartFrame(T); if (!czPointIn(T.poly, czToLocal(T, F, bx, by))) return; A.cuts.add(key);   // v3.259: genau entlang der Bahn, auch Bruchstücke
          const pc = czSlice(C, T, lx0, ly0, lx1, ly1, true, .7); if (!pc) return; A.cuts.add(pc); if (T.ref && T.kind === 'src') { T.ref.shake = 1; T.ref.lit = .8; } walkSnd('sizzle', true); });
        for (let i = 0; i < 2; i++) C.parts.push({ k: 'spark', x: bx, y: by, vx: czR(-160, 160), vy: czR(-200, -30), g: 700, life: czR(.2, .45), r: 1.4, c: pick(['#fff6c8', '#ffcf3f', '#ff8a00']) });
      } else if (A.burn && !A.burn.done) { A.burn.done = 1; czQuakeInit(0.7, 0, 0, 0.3); czQuakeFlash(o.x, o.y, 0.6, 50); walkSnd('crack', true); czDust(C, o.x, o.y, 8); o.cz.pose = { turn: dir, mood: 'happy', squash: 1 };
        if (k === 0) C.stars.push({ x: o.x + o.m * .6, y: o.y - 4, t0: ts, seed: Math.random() * 6, n: 9, r: 70 }); }   // v3.259: harte Landung → Sprung im Displayglas
      return false; },
    draw(c, C, A, o, t, x, y) { const hx = x + o.m * .6, hy = y - o.hh * .5, L = Math.max(30, o.hh * 1.15), end = .6 + (A.P.length - 1) * .56;
      if (t > end + 1) return; const on = t < .6 ? Math.min(1, t / .3) : t > end ? Math.max(0, 1 - (t - end)) : 1;
      const ang = A.seg ? A.seg.ang : -Math.PI / 2 + Math.sin(t * 6) * .15, bx0 = A.seg ? x : hx;
      A.trail = (A.trail || []).concat([[bx0, hy, ang]]).slice(-7);   // v3.259: Bewegungsschweif + Licht der Klinge
      if (A.seg) A.trail.forEach(([tx, ty, ta], i) => { c.save(); c.globalAlpha = (i + 1) / A.trail.length * .22; czBlade(c, tx, ty, ta, L * on, t); c.restore(); });
      if (on > .1) { c.save(); c.globalCompositeOperation = 'lighter'; const lx = bx0 + Math.cos(ang) * L * .6, ly = hy + Math.sin(ang) * L * .6, g = c.createRadialGradient(lx, ly, 4, lx, ly, 110); g.addColorStop(0, `rgba(92,240,255,${(.28 * on).toFixed(2)})`); g.addColorStop(1, 'rgba(92,240,255,0)'); c.fillStyle = g; c.fillRect(lx - 110, ly - 110, 220, 220); c.restore(); }
      czBlade(c, bx0, hy, ang, L * on, t); } },
  /* v3.266 Bomber: Flieger kommt angeflogen, Pixelmonster springt auf, wirft Bomben gezielt auf Elemente und springt wieder ab */
  bomber: { dur: 5.6,
    start(C) { const o = C.o, L = czTargets({ free: false }); if (!L.length) return null; const wild = czWild();
      const dir = o.x > innerWidth / 2 ? -1 : 1, Wd = innerWidth, x0p = dir > 0 ? -50 : Wd + 50, v = (Wd + 100) / 5.4, planeY = (o.top || 54) + o.hh + 70, g = 1500;
      const B = czPickNear(L, Wd / 2, innerHeight / 2).slice(0, 14).map(el => { const T = czTop(el), dy = Math.max(60, T.y - (planeY + 14)), tf = Math.sqrt(2 * dy / g), td = (T.x - dir * v * tf - x0p) / (dir * v); return { el, tx: T.x, ty: T.y, td }; })
        .filter(b => b.td > 1.5 && b.td < 4.0).sort((a, b) => a.td - b.td).filter((b, i, a) => !i || b.td - a[i - 1].td > .3).slice(0, wild ? 7 : 5);
      if (!B.length) return null;
      czHop(o, x0p + dir * v * 1.1, planeY + o.hh + 90, performance.now(), .45);
      return { dir, x0p, v, planeY, B, px: x0p }; },
    step(C, A, o, t, dt, ts) {
      const wild = czWild(); A.px = A.x0p + A.dir * A.v * t;
      if (t < 1.0) { o.cz.pose = { mood: 'surprised', armsUp: t > .6, turn: A.dir, squash: t > .8 ? 1 : 0, bub: t < .6 ? 'q' : null }; return false; }
      if (t < 1.45) { if (!A.j) { A.j = 1; A.hx = o.x; A.hy = o.y; walkSnd('swoosh', true); } const e = (t - 1.0) / .45;
        o.x = A.hx + (A.px - A.hx) * e; o.y = A.hy + (A.planeY - A.hy) * e - 60 * Math.sin(e * Math.PI); o.cz.pose = { mood: 'happy', armsUp: true, turn: A.dir, squash: 0 }; return false; }
      if (t < 4.3) { o.x = A.px; o.y = A.planeY + Math.sin(t * 6) * 1.5; o.cz.pose = { mood: 'happy', armsUp: Math.floor(t * 5) % 2 === 0, turn: A.dir, squash: 0 };
        if (Math.random() < .5) C.parts.push({ k: 'smoke', x: A.px - A.dir * 50, y: A.planeY + 10, vx: czR(-10, 10), vy: czR(-15, 5), life: czR(.5, .9), r: czR(3, 6), c: 'rgba(200,200,215,' });
        A.B.forEach(b => {
          if (!b.fired && t >= b.td) { b.fired = 1; b.x = A.px; b.y = A.planeY + 14; b.vy = 0; walkSnd('swoosh', true); }
          if (!b.fired || b.done) return;
          b.vy += 1500 * dt; b.x += A.dir * A.v * dt; b.y += b.vy * dt;
          if (Math.random() < .4) C.parts.push({ k: 'smoke', x: b.x, y: b.y - 6, vx: czR(-10, 10), vy: czR(-20, -5), life: czR(.4, .8), r: czR(3, 6), c: 'rgba(60,55,70,' });
          if (b.y >= b.ty) { b.done = 1; czBoom(C, b.x, b.ty, wild ? 190 : 140); walkSnd('kaboom', true);
            const r = b.el.isConnected ? czRec(b.el) : null; if (r) { r.shake = 2; r.burn = Math.min(.8, r.burn + .35); r.vy -= 250 * (r.mass || 1); }
            if (b.el.isConnected && Math.random() < .45 && C.fires.length < (wild ? CZ_WILD.fireMax : CZ_CFG.fireMax)) czIgnite(C, b.el); } });
        return false; }
      if (t < 5.0) { const e = (t - 4.3) / .7, gx = clamp(A.px, 40, innerWidth - 40), gy = Math.min(otBotY() - 6, A.planeY + o.hh + 160);
        if (!A.k) { A.k = 1; A.kx = o.x; A.ky = o.y; } o.x = A.kx + (gx - A.kx) * e; o.y = A.ky + (gy - A.ky) * e * e - 30 * Math.sin(e * Math.PI);
        o.cz.pose = { mood: 'surprised', armsUp: true, turn: A.dir, squash: e > .9 ? 1 : 0 }; return false; }
      o.cz.pose = { mood: 'happy', armsUp: false, turn: A.dir, bub: 'heart' }; return t > A.dur; },
    draw(c, C, A, o, t, x, y) {
      if (A.px == null || t > 5.5) return;
      c.save(); c.translate(A.px, A.planeY); c.scale(A.dir, 1);
      /* v3.282 (Andi): süßer, pixeliger, kitschiger Flieger – rosa Pixel-Flieger mit Gesicht, Herz, Sternchen-Spur und gelbem Propeller */
      const Z = 3, R = (rx, ry, w, h, col) => { c.fillStyle = col; c.fillRect(rx * Z, ry * Z, w * Z, h * Z); }, K = '#1a1030', HT = '#ff3d6e';
      for (let i = 0; i < 5; i++) { const sx = -20 - i * 6, sy = 2 + Math.round(Math.sin(t * 5 + i) * 1.5); c.globalAlpha = Math.max(0, .9 - i * .18); const col = i % 2 ? '#ffd23f' : '#ffc2e2';
        if (i % 2) { R(sx, sy, 1, 1, col); R(sx - 1, sy + 1, 3, 1, col); R(sx, sy + 2, 1, 1, col); } else { R(sx - 1, sy, 1, 1, col); R(sx + 1, sy, 1, 1, col); R(sx - 1, sy + 1, 3, 1, col); R(sx, sy + 2, 1, 1, col); } }
      c.globalAlpha = 1;
      R(-17, -7, 6, 8, K); R(-16, -6, 4, 6, '#ff8fc7'); R(-15, -4, 1, 1, HT); R(-13, -4, 1, 1, HT); R(-15, -3, 3, 1, HT); R(-14, -2, 1, 1, HT);   // Heck mit Herz
      R(-16, 0, 31, 7, K); R(-15, -1, 28, 9, K); R(15, 1, 1, 5, K);                                                                         // Umriss
      R(-15, 0, 29, 6, '#ff8fc7'); R(-14, 0, 27, 7, '#ff8fc7'); R(14, 1, 1, 4, '#ff8fc7'); R(-13, 1, 22, 1, '#ffc2e2'); R(-14, 5, 27, 1, '#e86aa8');
      R(-9, 2, 2, 1, HT); R(-6, 2, 2, 1, HT); R(-9, 3, 5, 1, HT); R(-8, 4, 3, 1, HT);                                                       // Herz
      R(9, 2, 1, 1, K); R(12, 2, 1, 1, K); R(8, 3, 1, 1, '#ff5a8a'); R(13, 3, 1, 1, '#ff5a8a'); R(10, 4, 2, 1, K);                          // Gesicht
      R(-6, 6, 11, 4, K); R(-5, 6, 9, 3, '#ffd23f'); R(-4, 6, 7, 1, '#fff3a8');                                                               // Flügel
      R(15, 2, 2, 2, K); if (Math.floor(t * 24) % 2) R(17, -2, 1, 10, '#ffd23f'); else { R(17, 0, 1, 6, '#fff8d6'); R(17, 2, 1, 2, '#ffd23f'); }   // Propeller
      c.restore();
      A.B.forEach(b => { if (!b.fired || b.done) return; c.save(); c.translate(Math.round(b.x), Math.round(b.y)); const P = (rx, ry, w, h, col) => { c.fillStyle = col; c.fillRect(rx * 2, ry * 2, w * 2, h * 2); };   /* v3.282: Pixel-Bömbchen mit Funken */
        P(-2, -3, 4, 6, '#1a1030'); P(-3, -2, 6, 4, '#1a1030'); P(-1, -2, 1, 1, '#6a5d86'); P(0, -5, 1, 2, '#c99700'); P(0, -6, 1, 1, Math.floor(t * 20) % 2 ? '#ffd23f' : '#ff5a36'); c.restore(); });
    } },
  /* v3.257 Wirbelsturm: dreht sich wie ein Kreisel, ein Tornado hebt Knöpfe und Karten in der Nähe hoch */
  wirbel: { dur: 3.4,
    start(C) { const o = C.o, x = clamp(o.x + czR(-60, 60), 70, innerWidth - 70); czHop(o, x, o.y, performance.now(), .3); return { x, target: czPickTarget(C, czTargets({ free: false }), o) }; },
    step(C, A, o, t, dt, ts) { o.cz.pose = { turn: Math.floor(t * 14) % 2 ? 1 : -1, armsUp: true, mood: 'happy', squash: Math.floor(t * 7) % 2 };
      if (!A.snd) { A.snd = 1; walkSnd('swoosh', true); setTimeout(() => walkSnd('swoosh', true), 500); setTimeout(() => walkSnd('swoosh', true), 1000); }
      C.whirl = t < 3 ? { x: o.x, y: o.y, s: Math.min(1, t / .6) * (t > 2.6 ? (3 - t) / .4 : 1), ts } : null;
      if (t > .4 && t < 2.6 && (!A.pull || ts - A.pull > 160)) { A.pull = ts; czTargets({ free: false }).concat([...C.recs.keys()]).forEach(el => { const q = el.getBoundingClientRect(), cx = q.left + q.width / 2; if (Math.abs(cx - o.x) > 170 || q.bottom < o.y - 260 || q.top > o.y + 40) return; const r = czRec(el); if (!r) return; const m = r.mass || 1, sd = Math.sign(o.x - cx) || 1; r.vx += sd * 60 * m; r.vy -= 90 * m; r.vr += czR(.4, 1.2) * m * (Math.random() < .5 ? -1 : 1); r.shake = .6; if (r.mode === 'spring') czNudge(r, sd * czR(2, 6), -czR(4, 10), czR(-.04, .04)); }); }
      if (Math.random() < .9) { const a = ts / 90 + Math.random() * 6.28, rr = czR(10, 40); C.parts.push({ k: 'dust', x: o.x + Math.cos(a) * rr, y: o.y - czR(0, 90), vx: -Math.sin(a) * 160, vy: czR(-90, -20), g: 0, life: .5, r: czR(1.2, 2.6), c: pick(['#d8d0c4', '#ffffff', '#c9b8e8']) }); }
      return t > A.dur; } },
  /* v3.266 Wut (Super-Saiyajin, Dragon-Ball-Stil): erst zackige Flammen-Aura um den Körper, die sich aufbäumt – dann EINE Energiekuppel */
  wut: { dur: 7,
    start(C) { const o = C.o, wild = czWild(); C.wut = { phase: 'charge', s: .25, radius: 0, maxR: wild ? 360 : 260, hits: new Set() }; o.cz.pose = { mood: 'surprised', armsUp: true, squash: 2, turn: 1 }; walkSnd('charge', true); return { x: o.x, y: o.y }; },
    step(C, A, o, t, dt, ts) {
      const W = C.wut, wild = czWild(), cx = o.x, cy = o.y - o.hh * .5;
      if (t < 2.6) { W.phase = 'charge'; const prog = t / 2.6; W.s = .25 + prog * .75;
        o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1 + Math.sin(t * 40) * .35 * prog, turn: Math.sin(t * 14) > 0 ? 1 : -1, dy: -Math.round(3 * prog + Math.sin(t * 25) * 2), bub: prog > .75 ? 'excl' : null };
        // Progressive shake build-up
        if (prog > 0.3 && !A._shakeCharge) { A._shakeCharge = true; czQuakeInit(0.15 + prog * 0.35, 0, 0, 0.1); }
        C.light = .15 + prog * .3;
        if (Math.random() < .5 * prog + .1) C.parts.push({ k: 'dust', x: o.x + czR(-o.m * 2.2, o.m * 2.2), y: o.y - 2, vx: czR(-15, 15), vy: czR(-140, -50), g: -60, life: czR(.5, .9), r: czR(1.5, 3), c: pick(['#d8d0c4', '#ffe14f', '#ffffff']) });
        if (Math.random() < .35) C.parts.push({ k: 'spark', x: cx + czR(-o.m, o.m) * 1.8, y: cy + czR(-o.hh, o.hh) * .6, vx: czR(-30, 30), vy: czR(-160, -60), g: 0, life: czR(.3, .6), r: czR(1.5, 3), c: pick(['#fff6c8', '#ffe14f', '#ffffff']) });
        if (!A.s1 && t > .4) { A.s1 = 1; walkSnd('sizzle', true); C.scorch.push({ x: o.x, y: o.y, r: 22, seed: Math.random() * 99 }); }
        if (!A.scream && t > 2) { A.scream = 1; walkSnd('kaboom', true); if (navigator.vibrate && S.settings.vib) navigator.vibrate([60, 40, 60]); }
        return false; }
      if (t < 3.5) { W.phase = 'peak'; const prog = (t - 2.6) / .9; W.s = 1 + prog * .45;
        o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1.2 + Math.sin(t * 50) * .4, turn: 0, dy: -5, bub: 'excl' };
        C.light = .5 + prog * .4; if (!A.peak) { A.peak = 1; walkSnd('zap', true); czQuakeInit(0.8, 0, 0, 0.5); czQuakeFlash(cx, cy, 0.7, 50); }
        if (Math.random() < .6) { const a = Math.random() * 6.28; C.parts.push({ k: 'spark', x: cx + Math.cos(a) * o.m * 1.6, y: cy + Math.sin(a) * o.hh * .7, vx: Math.cos(a) * czR(80, 220), vy: Math.sin(a) * czR(80, 220) - 40, g: 0, life: czR(.2, .4), r: czR(2, 4), c: '#fffbd0' }); }
        return false; }
      if (t < 4.6) { W.phase = 'burst'; const prog = (t - 3.5) / 1.1; W.radius = W.maxR * (1 - Math.pow(1 - prog, 2)); W.s = 1.45 - prog * .35;
        o.cz.pose = { mood: 'happy', armsUp: true, squash: .8, turn: 0, dy: -4 };
        // Shake decay handled by czQuakeUpdate
        C.light = .9 * (1 - prog * .5);
        if (!A.burst) { A.burst = 1; walkSnd('thunder', true); walkSnd('kaboom', true); czQuakeInit(1.1, 0, 0, 0.6); czQuakeFlash(cx, cy, 1.0, 100); C.flash = { x: cx, y: cy, t0: ts, R: W.maxR * .8 }; if (navigator.vibrate && S.settings.vib) navigator.vibrate([150, 60, 150]);
          for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, v = czR(220, 420); C.parts.push({ k: 'spark', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, life: czR(.4, .7), r: czR(2, 4), c: pick(['#fff6c8', '#ffe14f', '#ffffff']) }); } }
        czParts(C, { noDevice: false }).forEach(T => { try { const key = T.kind === 'src' ? T.el : T.ref.src; if (W.hits.has(key)) return;
          const F = czPartFrame(T), d = Math.hypot(F.cx - cx, F.cy - cy); if (d > W.radius) return; W.hits.add(key);
          const ang = Math.atan2(F.cy - cy, F.cx - cx) + czR(-.25, .25), k = 1 - d / (W.maxR + 1);
          if (T.kind === 'src') { const r = T.ref; if (r) { const m = r.mass || 1; r.shake = 2; r.lit = 1; r.burn = Math.min(.7, r.burn + .25); r.vx += Math.cos(ang) * (500 + 900 * k) * m; r.vy += Math.sin(ang) * (500 + 900 * k) * m - 200 * m; r.vr += czR(-3, 3) * m; if (r.mode === 'spring') czNudge(r, Math.cos(ang) * 14, Math.sin(ang) * 14, czR(-.4, .4)); } }
          else { const p = T.ref; if (p) { p.rest = 0; const m = p.m || 1; p.vx += Math.cos(ang) * (700 + 1200 * k) / m; p.vy += Math.sin(ang) * (700 + 1200 * k) / m - 300 / m; p.vr += czR(-5, 5) / m; } }
          for (let ci = 0; ci < (wild ? 2 : 1); ci++) { const a2 = Math.random() * 6.28; czSlice(C, T, F.cx - Math.cos(a2) * 90, F.cy - Math.sin(a2) * 90, F.cx + Math.cos(a2) * 90, F.cy + Math.sin(a2) * 90, true, 1.2); }
        } catch (e) { logErr('cz:wut', e); } });
        return false; }
      if (t < 6.0) { W.phase = 'after'; const prog = (t - 4.6) / 1.4; W.s = 1.1 - prog * .5; W.radius = W.maxR;
        o.cz.pose = { mood: 'happy', armsUp: t % 1.2 < .6, squash: .5 + Math.sin(t * 12) * .3, turn: Math.sin(t * 8) > 0 ? 1 : -1, bub: t > 5.4 ? 'heart' : null };
        // Shake decay handled by czQuakeUpdate
        C.light = .5 * (1 - prog);
        if (Math.random() < .3) C.parts.push({ k: 'spark', x: cx + czR(-o.m, o.m) * 2, y: cy + czR(-o.hh, o.hh) * .7, vx: czR(-30, 30), vy: czR(-120, -40), g: 0, life: czR(.3, .6), r: czR(1.5, 3), c: '#ffe14f' });
        return false; }
      W.phase = 'fade'; W.s = .6 * (1 - Math.min(1, t - 6)); o.cz.pose = { mood: 'happy', armsUp: false, squash: .3, turn: 0 };
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) {
      const W = C.wut; if (!W) return;
      const cx = x, cy = y - o.hh * .5, rx0 = o.m * 1.5 + 8, ry0 = o.hh * .72 + 8, pulse = .85 + Math.sin(t * 28) * .15;
      if (W.s > .02) [[1, 'rgba(255,170,20,1)', .38], [.78, 'rgba(255,225,70,1)', .5], [.52, 'rgba(255,255,220,1)', .6]].forEach(([k, col, al], L) => {
        const N = 16, pts = [];
        for (let i = 0; i < N * 2; i++) { const a = i / (N * 2) * 6.283, tip = i % 2 === 0, fl = .5 + .5 * Math.sin(t * (16 + L * 4) + i * 2.3 + L), up = Math.max(0, -Math.sin(a)), R = (tip ? 1.05 + fl * .55 + up * .75 : .72) * k * W.s;
          pts.push([cx + Math.cos(a) * rx0 * R, cy + Math.sin(a) * ry0 * R - (tip ? up * 10 * W.s : 0)]); }
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, al * pulse * 1.4); c.fillStyle = col; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); c.restore(); });
      if (W.phase === 'peak' || W.phase === 'burst') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(255,252,200,.9)'; c.lineWidth = 1.8; c.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const a = t * 9 + i * 1.047, r0 = rx0 * .9; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * ry0 * .9);
          for (let k2 = 1; k2 <= 3; k2++) { const e = k2 / 3, j = Math.sin(k2 * 3.7 + t * 30 + i) * 6; c.lineTo(cx + Math.cos(a) * (r0 + 26 * e * W.s) + j, cy + Math.sin(a) * (ry0 * .9 + 26 * e * W.s) + j); } c.stroke(); } c.restore(); }
      if (W.phase === 'burst' || W.phase === 'after') { const fade = W.phase === 'burst' ? 1 : Math.max(0, 1 - (t - 4.6) / .8);
        if (fade > 0 && W.radius > 1) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(cx, cy, W.radius * .55, cx, cy, W.radius); g.addColorStop(0, 'rgba(255,240,150,0)'); g.addColorStop(.8, `rgba(255,230,100,${(.28 * fade).toFixed(2)})`); g.addColorStop(1, `rgba(255,255,255,${(.7 * fade).toFixed(2)})`);
          c.fillStyle = g; c.beginPath(); c.arc(cx, cy, W.radius, 0, 6.283); c.fill(); c.strokeStyle = `rgba(255,250,200,${(.8 * fade).toFixed(2)})`; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, W.radius, 0, 6.283); c.stroke(); c.restore(); } }
    } },
  /* v3.261 Plasma-Korruption: Kettenblitze springen von Element zu Element, "infizieren" und zersetzen alles */
  plasma: { dur: 4.5,
    start(C) { const o = C.o, L = czTargets({ free: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), q = el.getBoundingClientRect(); C.plasma = { center: { x: q.left + q.width / 2, y: q.top + q.height / 2 }, chain: [{ x: q.left + q.width / 2, y: q.top + q.height / 2, t: 0, r: 0, hits: new Set() }], arcs: [], victims: new Set(), phase: 'seed' }; o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1.2, turn: 1, bub: 'excl' }; walkSnd('zap', true); return { x: o.x, y: o.y }; },
    step(C, A, o, t, dt, ts) {
      const P = C.plasma;
      if (t < 1.0) { P.phase = 'seed'; o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1 + Math.sin(t * 30) * .4, turn: Math.sin(t * 15) > 0 ? 1 : -1, dy: -Math.round(Math.sin(t * 20) * 4), bub: 'excl' };
        if (t < .1) { czQuakeInit(0.2, 0, 0, 0.1); czQuakeFlash(P.center.x, P.center.y, 0.3, 40); }
        C.light = .3 + t * .4;
        if (!A.seed && t > .5) { A.seed = 1; walkSnd('sizzle', true); }
        // Initialer Funkenregen am Zentrum
        if (Math.random() < .6) { const a = Math.random() * 6.28, r = czR(10, 60); C.parts.push({ k: 'spark', x: P.center.x + Math.cos(a) * r, y: P.center.y + Math.sin(a) * r, vx: czR(-40, 40), vy: czR(-40, 40), g: 0, life: czR(.3, .6), r: czR(2, 5), c: pick(['#00ffff', '#88ffff', '#ffffff', '#0088ff']) }); }
        return false;
      }
      if (t < 3.0) {   // Phase 2: Kettenblitze springen
        P.phase = 'chain';
        const prog = (t - 1.0) / 2.0;
        o.cz.pose = { mood: 'happy', armsUp: true, squash: 1 + Math.sin(t * 20) * .3, turn: Math.sin(t * 12) > 0 ? 1 : -1, bub: 'excl' };
        if (t < 1.1) { czQuakeInit(0.4, 0, 0, 0.2); czQuakeFlash(P.center.x, P.center.y, 0.5, 50); }
        C.light = .7 + Math.sin(t * 8) * .2;
        // Neue Ketten alle ~200ms
        if (!A.lastChain || ts - A.lastChain > 200) { A.lastChain = ts;
          const targets = czTargets({ free: false }).filter(el => !P.victims.has(el));
          if (targets.length) {
            const el = pick(targets), q = el.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
            // Finde nächsten infizierten Punkt
            let best = P.center, bestD = Math.hypot(cx - P.center.x, cy - P.center.y);
            P.chain.forEach(c => { const d = Math.hypot(cx - c.x, cy - c.y); if (d < bestD) { bestD = d; best = c; } });
            // Bogen vom "best" zum Ziel
            P.arcs.push({ x1: best.x, y1: best.y, x2: cx, y2: cy, t0: ts, dur: .5, col: pick(['#00ffff', '#88ffff', '#ffffff', '#0088ff', '#ff00ff']) });
            P.chain.push({ x: cx, y: cy, t: ts, r: 0, hits: new Set() });
            P.victims.add(el);
            // Element trifft: zersplittern, verbrennen, einfrieren
            const r = czRec(el); if (r) { r.shake = 2; r.lit = 1; r.burn = Math.min(.8, r.burn + .4); r.gray = Math.min(.4, r.gray + .2); r.vy -= 100; r.vr += czR(-2, 2); czShatter(C, czPartFor(C, el), cx, cy, 1, 1.5); }
            walkSnd('zap', true);
          }
        }
        // Kettenbögen animieren und Partikel erzeugen
        P.arcs.forEach(arc => { const age = (ts - arc.t0) / arc.dur; if (age > 1) return; const cx = arc.x1 + (arc.x2 - arc.x1) * age, cy = arc.y1 + (arc.y2 - arc.y1) * age;
          if (Math.random() < .4) C.parts.push({ k: 'spark', x: cx + czR(-10, 10), y: cy + czR(-10, 10), vx: czR(-80, 80), vy: czR(-80, 80), g: 0, life: .2, r: czR(1, 3), c: arc.col });
        });
        // Bestehende Kettenzentren pulsieren
        P.chain.forEach(c => { c.r = Math.max(c.r, Math.sin((ts - c.t) / 80) * 15 + 20); });
        return false;
      }
      // Phase 3: Finaler Ausbruch - alle Ketten explodieren
      P.phase = 'burst';
      o.cz.pose = { mood: 'happy', armsUp: true, squash: .8 + Math.sin(t * 15) * .3, turn: Math.sin(t * 8) > 0 ? 1 : -1 };
      if (t < 3.1) { czQuakeInit(1.0, 0, 0, 0.5); czQuakeFlash(P.center.x, P.center.y, 1.0, 80); }
      C.light = 1;
      if (!A.burst) { A.burst = 1; walkSnd('kaboom', true); }
      if (A.pb) return t > A.dur; A.pb = 1;
      // Alle infizierten Punkte explodieren
      P.chain.forEach(c => { czBoom(C, c.x, c.y, 120); for (let i = 0; i < 12; i++) C.parts.push({ k: 'spark', x: c.x, y: c.y, vx: czR(-300, 300), vy: czR(-300, 300), g: 0, life: .6, r: czR(3, 7), c: pick(['#00ffff', '#88ffff', '#ffffff', '#ff00ff']) }); });
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) {
      const P = C.plasma; if (!P) return; if (t < 1.3) czCast(c, o, x, y, P.center.x, P.center.y, '#7fe8ff', t);
      // Kettenbögen zeichnen
      P.arcs.forEach(arc => { const age = Math.min(1, (performance.now() - arc.t0) / arc.dur); if (age <= 0) return;
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = arc.col; c.lineWidth = 3 * (1 - age * .5); c.lineCap = 'round'; c.globalAlpha = 1 - age * .3;
        const segs = 8; c.beginPath(); c.moveTo(arc.x1, arc.y1);
        for (let i = 1; i <= segs; i++) { const e = i / segs, jx = Math.sin(e * 4 + arc.t0 / 50) * 15 * (1 - e), jy = Math.cos(e * 3 + arc.t0 / 40) * 10 * (1 - e); c.lineTo(arc.x1 + (arc.x2 - arc.x1) * e + jx, arc.y1 + (arc.y2 - arc.y1) * e + jy); }
        c.stroke(); c.restore(); });
      // Kettenzentren (pulsierende Ringe)
      P.chain.forEach(ch => { if (ch.r > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(0,200,255,${Math.min(1, ch.r / 30) * .6})`; c.lineWidth = 2; c.beginPath(); c.arc(ch.x, ch.y, ch.r, 0, Math.PI * 2); c.stroke(); c.restore(); } });
      // Zentrums-Glow
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(P.center.x, P.center.y, 0, P.center.x, P.center.y, 80); g.addColorStop(0, 'rgba(0,255,255,.4)'); g.addColorStop(.5, 'rgba(0,150,255,.2)'); g.addColorStop(1, 'rgba(0,50,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(P.center.x, P.center.y, 80, 0, Math.PI * 2); c.fill(); c.restore(); }
  },
  /* v3.261 Tiefgefrier-Schlag: Alles wird eiskalt, spröde und zerspringt bei Berührung */
  freeze: { dur: 4.2,
    start(C) { const o = C.o, L = czTargets({ free: false }); if (!L.length) return null; const el = czPickTarget(C, czPickNear(L, o.x, o.y), o) || pick(czPickNear(L, o.x, o.y)), q = el.getBoundingClientRect(); C.freeze = { x: q.left + q.width / 2, y: q.top + q.height / 2, waveR: 0, maxR: 320, crystals: [], shards: [], phase: 'windup', scream: 0 }; o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1.5, turn: 1, bub: 'excl' }; walkSnd('charge', true); return { x: o.x, y: o.y }; },
    step(C, A, o, t, dt, ts) {
      const F = C.freeze;
      if (t < 1.2) { F.phase = 'windup'; const prog = t / 1.2;
        o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1 + Math.sin(t * 25) * .6, turn: Math.sin(t * 12) > 0 ? 1 : -1, dy: -Math.round(6 * prog + Math.sin(t * 18) * 2) };
        F.waveR = 10 + prog * 40;
        if (Math.random() < .5) { const a = Math.random() * 6.28, r = F.waveR; C.parts.push({ k: 'spark', x: F.x + Math.cos(a) * r, y: F.y + Math.sin(a) * r, vx: -Math.cos(a) * czR(50, 150), vy: -Math.sin(a) * czR(50, 150), g: 0, life: czR(.3, .6), r: czR(2, 4), c: pick(['#aaffff', '#88ffff', '#ffffff', '#66ccff']) }); }
        if (t < .1) { czQuakeInit(0.15, 0, 0, 0.1); czQuakeFlash(F.x, F.y, 0.2, 40); }
        C.light = .2 + prog * .3;
        if (!F.scream && t > .8) { F.scream = 1; walkSnd('sizzle', true); }
        return false;
      }
      if (t < 2.8) {   // Eiskalt-Welle expandiert
        F.phase = 'wave';
        const prog = (t - 1.2) / 1.6;
        F.waveR = 50 + prog * (F.maxR - 50);
        o.cz.pose = { mood: 'happy', armsUp: true, squash: 1 + Math.sin(t * 18) * .3, turn: Math.sin(t * 10) > 0 ? 1 : -1, bub: 'excl' };
        if (t < 1.3) { czQuakeInit(0.5, 0, 0, 0.2); czQuakeFlash(F.x, F.y, 0.5, 60); }
        C.light = .5 + prog * .4;
        if (!A.waveSnd) { A.waveSnd = 1; walkSnd('thunder', true); walkSnd('crunch', true); }
        // Alles in der Welle einfrieren und spröde machen
        czParts(C, { noDevice: false }).forEach(T => { const Fp = czPartFrame(T), d = Math.hypot(Fp.cx - F.x, Fp.cy - F.y); if (d > F.waveR + 30 || d < F.waveR - 30) return;
          if (T.kind === 'src') { const r = T.ref; if (r && !r.frozen) { r.frozen = 1; r.gray = Math.min(.7, r.gray + .5); r.burn = 0; r.wet = 0; r.shake = 1.5; r.vy -= 50; r.vr += czR(-1, 1); r.ice = 1; czIceFrost(C, T.el); } }   // v3.276: Raureif auf der echten Oberkante
          else { const p = T.ref; if (p && !p.frozen) { p.frozen = 1; p.gray = .7; p.vy -= 80; p.vr += czR(-2, 2); } }
          // Eiskristalle am Rand der Welle
          if (Math.random() < .25) { const a = Math.atan2(Fp.cy - F.y, Fp.cx - F.x); czIceAdd(C, { x: F.x + Math.cos(a) * F.waveR, y: F.y + Math.sin(a) * F.waveR, free: false }); }   // v3.276: Kristalle in allen Größen/Formen (czIceAdd)
        });
        return false;
      }
      if (t < 3.8) {   // Alles zerspringt
        F.phase = 'shatter';
        const prog = (t - 2.8) / 1.0;
        o.cz.pose = { mood: 'happy', armsUp: true, squash: .7 + Math.sin(t * 25) * .4, turn: Math.sin(t * 15) > 0 ? 1 : -1 };
        if (t < 2.9) { czQuakeInit(1.2, 0, 0, 0.6); czQuakeFlash(F.x, F.y, 1.0, 100); }
        C.light = .8;
        if (!A.shatter) { A.shatter = 1; walkSnd('kaboom', true); setTimeout(() => walkSnd('crunch', true), 100); }
        // Alle gefrorenen Elemente/Trümmer zerspringen
        czParts(C, { noDevice: false }).forEach(T => { if (T.kind === 'src') { const r = T.ref; if (r && r.frozen) { const Fp = czPartFrame(T); czIceBurst(C, T.el, Fp.cx, Fp.cy); czShatter(C, T, Fp.cx, Fp.cy, 2, 2.5); r.frozen = 0; delete r.ice; for (let i = 0; i < 8; i++) C.parts.push({ k: 'spark', x: Fp.cx, y: Fp.cy, vx: czR(-200, 200), vy: czR(-300, -50), g: 400, life: czR(.4, .8), r: czR(2, 5), c: pick(['#aaffff', '#ffffff', '#88ffff']) }); } }
          else { const p = T.ref; if (p && p.frozen) { p.rest = 0; p.frozen = 0; p.vx += czR(-400, 400); p.vy += czR(-500, -100); p.vr += czR(-6, 6); for (let i = 0; i < 5; i++) C.parts.push({ k: 'dust', x: p.x + p.w / 2, y: p.y + p.h / 2, vx: czR(-200, 200), vy: czR(-200, 50), g: 800, life: czR(.5, 1), r: czR(2, 5), c: pick(['#aaffff', '#ffffff', '#88ffff', '#1a1030']) }); } }
        });
        return false;
      }
      // Ausklang
      F.phase = 'fade';
      o.cz.pose = { mood: 'happy', armsUp: false, squash: .3 + Math.sin(t * 6) * .2, turn: 0 };
      if (t < 3.9) { czQuakeInit(0.2, 0, 0, 0.1); }
      C.light = .3 * (1 - (t - 3.8) / .4);
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) {
      const F = C.freeze; if (!F) return; if (t < 1.4) czCast(c, o, x, y, F.x, F.y, '#aaf4ff', t);
      // Expandierender Eis-Ring
      if (F.phase === 'wave' || F.phase === 'shatter') {
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(170,255,255,${Math.max(0, 1 - (F.waveR - 50) / (F.maxR - 50)) * .7})`; c.lineWidth = 4; c.beginPath(); c.arc(F.x, F.y, F.waveR, 0, Math.PI * 2); c.stroke(); c.restore();
        // Innerer Ring
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(100,220,255,${.5})`; c.lineWidth = 2; c.beginPath(); c.arc(F.x, F.y, F.waveR * .6, 0, Math.PI * 2); c.stroke(); c.restore();
      }
      // v3.276: Eiskristalle zeichnet czIceDraw (bleiben nach der Aktion stehen und tauen ab)
      // Zentrums-Glow
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(F.x, F.y, 0, F.x, F.y, 60); g.addColorStop(0, 'rgba(170,255,255,.4)'); g.addColorStop(1, 'rgba(100,200,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(F.x, F.y, 60, 0, Math.PI * 2); c.fill(); c.restore(); }
    },
  /* v3.261 Schwarzes Loch: Gravitationsbrunnen saugt alles an, komprimiert es und lässt es implodieren */
  blackhole: { dur: 5.0,
    start(C) { const o = C.o, L = czTargets({ free: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), q = el.getBoundingClientRect(); C.blackhole = { x: q.left + q.width / 2, y: q.top + q.height / 2, r: 0, maxR: 280, pullR: 450, coreR: 0, phase: 'form', debris: [], ringAng: 0 }; o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1.3, turn: 1, bub: 'excl' }; walkSnd('charge', true); walkSnd('sizzle', true); return { x: o.x, y: o.y }; },
    step(C, A, o, t, dt, ts) {
      const B = C.blackhole;
      if (t < 1.5) { B.phase = 'form'; const prog = t / 1.5;
        o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1 + Math.sin(t * 20) * .5, turn: Math.sin(t * 10) > 0 ? 1 : -1, dy: -Math.round(5 * prog + Math.sin(t * 15) * 2) };
        B.r = 5 + prog * 30; B.coreR = 2 + prog * 12; B.ringAng += dt * 2;
        if (Math.random() < .6) { const a = B.ringAng + Math.random() * 6.28, r = B.r + Math.random() * 20; C.parts.push({ k: 'spark', x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r, vx: -Math.cos(a) * czR(60, 180) * prog, vy: -Math.sin(a) * czR(60, 180) * prog, g: 0, life: czR(.3, .6), r: czR(1, 3), c: pick(['#ff00ff', '#8800ff', '#ffffff', '#ff88ff']) }); }
        // Progressive shake build-up
        if (prog > 0.2 && !A._shakeForm) { A._shakeForm = true; czQuakeInit(0.2 + prog * 0.5, 0, 0, 0.15); }
        C.light = .3 + prog * .5;
        return false;
      }
      if (t < 3.5) {   // Aktive Anziehung
        B.phase = 'pull';
        const prog = (t - 1.5) / 2.0;
        B.r = 35 + prog * (B.maxR - 35); B.coreR = 14 + prog * 8; B.ringAng += dt * 3;
        o.cz.pose = { mood: 'happy', armsUp: true, squash: 1 + Math.sin(t * 15) * .3, turn: Math.sin(t * 8) > 0 ? 1 : -1, bub: 'excl' };
        // Low continuous shake during pull
        if (prog < 0.1 || !A._shakePull) { A._shakePull = true; czQuakeInit(0.6 + prog * 0.6, 0, 0, 0.2); }
        C.light = .8 + Math.sin(t * 10) * .2;
        if (!A.pullSnd) { A.pullSnd = 1; walkSnd('swoosh', true); }
        // ALLES im Pull-Radius wird angezogen
        czParts(C, { noDevice: false }).forEach(T => { const Fp = czPartFrame(T), d = Math.hypot(Fp.cx - B.x, Fp.cy - B.y); if (d > B.pullR) return;
          const ang = Math.atan2(B.y - Fp.cy, B.x - Fp.cx), pull = (1 - d / B.pullR) * 800;
          if (T.kind === 'src') { const r = T.ref; if (r) { r.vx += Math.cos(ang) * pull * (r.mass || 1); r.vy += Math.sin(ang) * pull * (r.mass || 1); r.vr += czR(-3, 3) * (r.mass || 1); r.shake = 1.5; r.gray = Math.min(.5, r.gray + .1); r.lit = 1; if (d < B.r * 1.2) { r.burn = Math.min(.9, r.burn + .3); } } }
          else { const p = T.ref; if (p) { p.vx += Math.cos(ang) * pull / (p.m || 1); p.vy += Math.sin(ang) * pull / (p.m || 1); p.vr += czR(-4, 4) / (p.m || 1); if (d < B.r * 1.2) { p.rest = 0; B.debris.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, vx: p.vx, vy: p.vy, vr: p.vr, m: p.m, w: p.w, h: p.h, c: p.c || '#1a1030', life: 3 }); p.x = -9999; } } }
        });
        // Partikel: Licht wird hineingesogen
        for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, r = B.pullR * .3 + Math.random() * B.pullR * .7; C.parts.push({ k: 'spark', x: B.x + Math.cos(a) * r, y: B.y + Math.sin(a) * r, vx: -Math.cos(a) * czR(100, 300), vy: -Math.sin(a) * czR(100, 300), g: 0, life: czR(.4, .8), r: czR(2, 5), c: pick(['#ff00ff', '#8800ff', '#ffffff', '#ff88ff', '#440044']) }); }
        return false;
      }
      if (t < 4.2) {   // Implosion
        B.phase = 'implode';
        const prog = (t - 3.5) / .7;
        B.r = B.maxR * (1 - prog); B.coreR = 22 * (1 - prog * .5); B.ringAng += dt * 8;
        o.cz.pose = { mood: 'happy', armsUp: true, squash: .5 + Math.sin(t * 30) * .4, turn: Math.sin(t * 20) > 0 ? 1 : -1 };
        // Big implosion shake + flash
        if (!A.implode) { A.implode = 1; walkSnd('kaboom', true); walkSnd('thunder', true); czQuakeInit(1.5, 0, 0, 0.8); czQuakeFlash(B.x, B.y, 1.2, 120); if (navigator.vibrate && S.settings.vib) navigator.vibrate([150, 50, 150]); }
        if (!A.boomed) { A.boomed = 1; czBoom(C, B.x, B.y, B.maxR * 1.2); }
        C.light = 1.2;
        return false;
      }
      // Ausklang
      B.phase = 'fade';
      o.cz.pose = { mood: 'happy', armsUp: false, squash: .3 + Math.sin(t * 6) * .2, turn: 0 };
      // Shake decay handled by czQuakeUpdate
      C.light = .4 * (1 - (t - 4.2) / .8);
      return t > A.dur; },
    draw(c, C, A, o, t, x, y) {
      const B = C.blackhole; if (!B) return; if (t < 1.8) czCast(c, o, x, y, B.x, B.y, '#d070ff', t);
      // Akkretions-Ring (rotierend)
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const r = B.r * (.6 + i * .25), a = B.ringAng + i * 2.1; c.strokeStyle = `rgba(255,0,255,${(.4 - i * .1) * (B.r / B.maxR)})`; c.lineWidth = 2 - i * .4; c.beginPath(); c.ellipse(B.x, B.y, r, r * .3, a, 0, Math.PI * 2); c.stroke(); }
      c.restore();
      // Ereignishorizont (schwarzer Kern mit Glühen)
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(B.x, B.y, 0, B.x, B.y, B.coreR); g.addColorStop(0, 'rgba(20,0,30,1)'); g.addColorStop(.6, 'rgba(60,0,80,.8)'); g.addColorStop(1, 'rgba(100,0,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(B.x, B.y, B.coreR, 0, Math.PI * 2); c.fill(); c.restore();
      // Gravitations-Linsen-Effekt (verzerrter Licht-Ring)
      if (B.phase === 'pull' || B.phase === 'implode') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(255,100,255,${.5})`; c.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const r = B.r * (.4 + i * .15) * (1 + Math.sin(t * 15 + i) * .1); c.beginPath(); c.arc(B.x, B.y, r, 0, Math.PI * 2); c.stroke(); } c.restore(); }
      // Zentrums-Glow
      c.save(); c.globalCompositeOperation = 'lighter'; const g2 = c.createRadialGradient(B.x, B.y, 0, B.x, B.y, B.r); g2.addColorStop(0, 'rgba(255,0,255,.15)'); g2.addColorStop(.5, 'rgba(150,0,200,.08)'); g2.addColorStop(1, 'rgba(80,0,120,0)'); c.fillStyle = g2; c.beginPath(); c.arc(B.x, B.y, B.r, 0, Math.PI * 2); c.fill(); c.restore(); }
    },
  /* v3.265 Splitter: massives Zertrümmern – alles in der Nähe explodiert in tausende scharfe Scherben */
  splitter: { dur: 3.5,
    start(C) { const o = C.o, L = czTargets({ free: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), q = el.getBoundingClientRect();
      C.splitter = { x: q.left + q.width / 2, y: q.top + q.height / 2, phase: 'charge', waveR: 0, maxR: 300, shards: [], seeds: [] };
      o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1.5, turn: 1, bub: 'excl' };
      walkSnd('charge', true); walkSnd('sizzle', true);
      return { x: o.x, y: o.y }; },
  step(C, A, o, t, dt, ts) {
    const S = C.splitter;
    S.seeds.forEach(s => { s.vy += 1500 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; s.life -= dt; });
    if (t < 1.0) {   // Aufladen
      S.phase = 'charge';
      const prog = t;
      o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1 + Math.sin(t * 30) * .5, turn: Math.sin(t * 15) > 0 ? 1 : -1, dy: -Math.round(8 * prog) };
      S.waveR = 10 + prog * 40;
      // Anticipation quake: subtle HF micro-jitter building up
      if (prog < .1) { czQuakeInit(0.15, 0, 0, 0.1); czQuakeFlash(S.x, S.y, 0.3, 40); }
      C.light = .3 + prog * .5;
      if (Math.random() < .5) { const a = Math.random() * 6.28, r = S.waveR + Math.random() * 30;
        C.parts.push({ k: 'spark', x: S.x + Math.cos(a) * r, y: S.y + Math.sin(a) * r, vx: Math.cos(a) * czR(50, 150), vy: Math.sin(a) * czR(50, 150), g: 0, life: czR(.3, .5), r: czR(2, 4), c: pick(['#ffffff', '#c0c8d0', '#8899aa', '#ffe14f']) }); }
      return false;
    }
    if (t < 2.0) {   // Explosion – Splitter in alle Richtungen
      S.phase = 'burst';
      const prog = (t - 1.0) / 1.0;
      o.cz.pose = { mood: 'happy', armsUp: true, squash: .5 + Math.sin(t * 20) * .3, turn: Math.sin(t * 10) > 0 ? 1 : -1, bub: 'heart' };
      S.waveR = 50 + prog * S.maxR;
      C.light = 1.2;
      if (!A.burstSnd) { A.burstSnd = 1; walkSnd('kaboom', true); walkSnd('crunch', true); }
      if (A.bd) return false; A.bd = 1;
      // Haupt-Explosion
      czBoom(C, S.x, S.y, S.maxR);
      // Alle Ziele im Radius massiv zertrümmern
      czParts(C, { noDevice: false }).forEach(T => { const Fp = czPartFrame(T), d = Math.hypot(Fp.cx - S.x, Fp.cy - S.y); if (d > S.maxR * 1.3) return;
        if (T.kind === 'src') { const r = T.ref; if (r) { r.shake = 2; r.burn = Math.min(.9, r.burn + .5); r.gray = .6; r.lit = 1; r.vx += czR(-600, 600) * (r.mass || 1); r.vy += czR(-800, -200) * (r.mass || 1); r.vr += czR(-5, 5) * (r.mass || 1); } }
        else { const p = T.ref; if (p) { p.rest = 0; p.vx += czR(-800, 800) / (p.m || 1); p.vy += czR(-1000, -300) / (p.m || 1); p.vr += czR(-8, 8) / (p.m || 1); } }
        // Splitter-Partikel erzeugen
        for (let i = 0; i < 12; i++) {
          const a = Math.random() * 6.28, sp = czR(200, 600);
          S.seeds.push({ x: Fp.cx, y: Fp.cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - czR(100, 300), rot: Math.random() * 6.28, vr: czR(-10, 10), life: czR(1.5, 3.0), r: czR(3, 8), c: pick(['#c9b8e8', '#ffffff', '#8899aa', '#1a1030']) });
        }
      });
      // Zusätzliche zufällige Splitter-Wolke
      for (let i = 0; i < 60; i++) {
        const a = Math.random() * 6.28, sp = czR(100, 400);
        C.parts.push({ k: 'spark', x: S.x + Math.cos(a) * 50, y: S.y + Math.sin(a) * 50, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - czR(200, 500), g: 1500, life: czR(1.0, 2.0), r: czR(2, 5), c: pick(['#ffffff', '#c0c8d0', '#8899aa', '#ffe14f', '#ff8844']) });
      }
      return false;
    }
    if (t < 2.8) {   // Nachbeben – weitere Splitter aus dem Zentrum
      S.phase = 'aftershock';
      const prog = (t - 2.0) / .8;
      o.cz.pose = { mood: 'happy', armsUp: true, squash: .3 + Math.sin(t * 15) * .2, turn: Math.sin(t * 8) > 0 ? 1 : -1 };
      // Aftershock quake: LF macro-sway with rotational component
      if (prog < .1) { czQuakeInit(0.6, 0, 0, 0.3); czQuakeFlash(S.x, S.y, 0.5, 60); }
      C.light = .8 * (1 - prog);
      if (Math.random() < .3) {
        const a = Math.random() * 6.28, sp = czR(150, 450);
        C.parts.push({ k: 'spark', x: S.x, y: S.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - czR(200, 400), g: 1500, life: czR(1.0, 1.8), r: czR(3, 7), c: pick(['#ffffff', '#c0c8d0', '#8899aa', '#ffe14f']) });
      }
      return false;
    }
    // Ausklang
    S.phase = 'fade';
    o.cz.pose = { mood: 'happy', armsUp: false, squash: .2 + Math.sin(t * 6) * .15, turn: 0 };
    // Final fade quake: gentle settle
    if (t < 2.9) { czQuakeInit(0.2, 0, 0, 0.1); }
    C.light = .3 * (1 - (t - 2.8) / .7);
    return t > A.dur; },
  draw(c, C, A, o, t, x, y) {
    const S = C.splitter; if (!S) return; if (t < 1.2) czCast(c, o, x, y, S.x, S.y, '#ffd890', t);
    // Druckwellen-Ring
    if (S.phase === 'charge' || S.phase === 'burst') {
      const prog = S.phase === 'charge' ? S.waveR / 50 : S.waveR / S.maxR;
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(255,225,180,${(.8 - prog * .5)})`; c.lineWidth = 3 * (1 - prog * .3);
      c.beginPath(); c.arc(S.x, S.y, S.waveR, 0, Math.PI * 2); c.stroke();
      // Innerer glühender Ring
      c.strokeStyle = `rgba(255,180,80,${(.9 - prog * .6)})`; c.lineWidth = 2;
      c.beginPath(); c.arc(S.x, S.y, S.waveR * .6, 0, Math.PI * 2); c.stroke(); c.restore();
    }
    // Fliegende Splitter zeichnen
    S.seeds.forEach(s => {
      if (s.life <= 0) return;
      c.save(); c.translate(s.x, s.y); c.rotate(s.rot);
      c.globalAlpha = Math.min(1, s.life);
      c.fillStyle = s.c; c.beginPath();
      // Scherben-Form (Dreieck)
      c.moveTo(0, -s.r); c.lineTo(s.r * .6, s.r * .4); c.lineTo(-s.r * .6, s.r * .4); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(20,10,5,.6)'; c.lineWidth = 1; c.stroke(); c.restore();
    });
    // Zentrums-Glow
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(S.x, S.y, 0, S.x, S.y, 80); g.addColorStop(0, 'rgba(255,200,100,.4)'); g.addColorStop(1, 'rgba(255,150,50,0)'); c.fillStyle = g; c.beginPath(); c.arc(S.x, S.y, 80, 0, Math.PI * 2); c.fill(); c.restore(); }
  }
};
/* ===== v3.288: LEICHTE AKTIONEN (wenig Schaden, viel Flair) ===== */
CZ_DO.kratzer = { dur: 2.0,
  start(C) { const o = C.o, L = czTargets({ noDevice: true, small: true }); if (!L.length) return null; const el = pick(czPickNear(L, o.x, o.y).slice(0, 8)), T = czTop(el);
    czHop(o, T.x, T.y, performance.now()); return { el, a: czR(.3, .7), b: czR(.3, .7), dir: Math.random() < .5 ? -1 : 1 }; },
  step(C, A, o, t, dt) { o.cz.pose = { turn: A.dir, mood: t < 1 ? 'surprised' : 'happy', armsUp: t > .5 && t < 1.5 };
    if (t > 1.2 && !A.cut) { A.cut = 1; if (!A.el.isConnected) return true; czCut(C, A.el, A.a, A.b); walkSnd('swoosh', true); setTimeout(() => walkSnd('tap', true), 60); }
    return t > A.dur; },
  draw(c, C, A, o, t, x, y) { if (t < 1.5) return; const R = A.el.getBoundingClientRect(); if (!R) return;
    c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.lineCap = 'round'; c.shadowColor = '#fff'; c.shadowBlur = 4;
    for (let i = 0; i < 3; i++) { const yy = R.top + R.height * (A.a + (A.b - A.a) * i / 2), xx1 = R.left - 8, xx2 = R.right + 8;
      c.beginPath(); c.moveTo(xx1 + Math.sin(t * 10 + i) * 3, yy); c.lineTo(xx2 + Math.sin(t * 10 + i) * 3, yy); c.stroke(); } c.restore(); } };

CZ_DO.funken = { dur: 2.5,
  start(C) { const o = C.o, L = czTargets({ noDevice: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), T = czTop(el);
    czHop(o, T.x, T.y, performance.now()); return { el, x: T.x, y: T.y, phase: 'charge' }; },
  step(C, A, o, t, dt) {
    if (t < .8) { o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1 + Math.sin(t * 20) * .5 };
      if (Math.random() < .4) { const a = Math.random() * 6.28, d = czR(20, 60); C.parts.push({ k: 'spark', x: o.x + o.m + Math.cos(a) * d, y: o.y - o.hh * .5 + Math.sin(a) * d, vx: Math.cos(a) * czR(40, 100), vy: Math.sin(a) * czR(40, 100) - 30, g: 0, life: czR(.3, .5), r: czR(1.5, 3), c: pick(['#ffe14f', '#ffcf3f', '#ffffff', '#bff6ff']) }); }
      return false; }
    o.cz.pose = { mood: 'happy', armsUp: Math.floor(t * 4) % 2 === 0, bub: 'heart' };
    if (Math.random() < .6) { const a = Math.random() * 6.28, v = czR(60, 150); C.parts.push({ k: 'glow', x: A.x, y: A.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, g: 100, life: czR(.5, 1.2), r: czR(2, 5), c: pick(['#ffe14f', '#ffcf3f', '#ffffff', '#ff8a00', '#bff6ff']) }); }
    if (!A.boom && t > 1.5) { A.boom = 1; walkSnd('zap', true); C.light = .3; czQuakeInit(.2, 0, 0, .1); }
    return t > A.dur; },
  draw(c, C, A, o, t, x, y) { if (t < .8) return;
    const px = A.x, py = A.y; c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const r = 8 + Math.sin(t * 15 + i) * 4 + i * 6, a = 1 - i * .2;
      const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(255,240,180,${a})`); g.addColorStop(1, 'rgba(255,180,50,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill(); } c.restore(); } };

CZ_DO.wohlfuehl = { dur: 3.0,
  start(C) { const o = C.o, L = czTargets({ noDevice: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), T = czTop(el);
    czHop(o, T.x, T.y, performance.now()); return { el, x: T.x, y: T.y, heal: [] }; },
  step(C, A, o, t, dt) {
    if (t < 1.5) { o.cz.pose = { mood: 'surprised', armsUp: true, squash: 1, turn: Math.sin(t * 8) > 0 ? 1 : -1 };
      if (Math.random() < .3) { const a = Math.random() * 6.28, r = czR(30, 100); C.parts.push({ k: 'glow', x: A.x + Math.cos(a) * r, y: A.y + Math.sin(a) * r, vx: -Math.cos(a) * r * .5, vy: -Math.sin(a) * r * .5 - 20, g: 0, life: czR(.8, 1.5), r: czR(3, 7), c: pick(['#6fd06a', '#a8e890', '#c8f8b0', '#8fffa0']) }); }
      return false; }
    o.cz.pose = { mood: 'happy', armsUp: false, squash: .3, bub: 'heart' };
    // Leichte Heilung: burn/wet/gray reduzieren bei getroffenen Elementen
    if (!A.healed) { A.healed = 1; czParts(C).forEach(T => { if (T.kind === 'src' && T.ref) { const r = T.ref; const d = Math.hypot(T.el.getBoundingClientRect().left + T.el.offsetWidth / 2 - A.x, T.el.getBoundingClientRect().top + T.el.offsetHeight / 2 - A.y); if (d < 200) { r.burn = Math.max(0, r.burn - .15); r.wet = Math.max(0, r.wet - .1); r.gray = Math.max(0, r.gray - .2); r.lit = .3; C.parts.push({ k: 'glow', x: A.x, y: A.y, vx: czR(-30, 30), vy: czR(-50, -10), g: 0, life: 1, r: czR(4, 8), c: '#6fd06a' }); } } }); }
    C.light = .2 * Math.sin(t);
    return t > A.dur; },
  draw(c, C, A, o, t, x, y) {
    c.save(); c.globalCompositeOperation = 'lighter'; const px = A.x, py = A.y;
    for (let i = 0; i < 3; i++) { const r = 20 + Math.sin(t * 5 + i) * 10 + i * 15, a = .15 - i * .04;
      const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(110,220,120,${a})`); g.addColorStop(.5, `rgba(80,200,100,${a * .5})`); g.addColorStop(1, 'rgba(60,180,80,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill(); } c.restore(); } };

CZ_DO.pixelstaub = { dur: 2.0,
  start(C) { const o = C.o, L = czTargets({ noDevice: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), T = czTop(el);
    czHop(o, T.x, T.y, performance.now()); return { el, x: T.x, y: T.y }; },
  step(C, A, o, t, dt) {
    o.cz.pose = { mood: t < 1 ? 'surprised' : 'happy', armsUp: t > .5, squash: .5 + Math.sin(t * 10) * .2, turn: Math.sin(t * 6) > 0 ? 1 : -1 };
    // Feiner Pixelstaub-Sternenregen
    if (Math.random() < .8) { const a = Math.random() * 6.28, v = czR(40, 120), life = czR(.5, 1.5); C.parts.push({ k: 'dust', x: A.x + czR(-60, 60), y: A.y + czR(-60, 60), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 80, life, r: czR(1, 3), c: pick(['#ffffff', '#ffe14f', '#bff6ff', '#ffcf3f', '#c8f8b0', '#ffd8ff']) }); }
    C.light = .15;
    return t > A.dur; },
  draw(c, C, A, o, t, x, y) { } };

CZ_DO.mini_bombe = { dur: 2.8,
  start(C) { const o = C.o, L = czTargets({ noDevice: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), T = czTop(el), bx = clamp(T.x + czR(-T.r.width * .2, T.r.width * .2), 30, innerWidth - 30);
    czHop(o, bx - 10, T.y, performance.now()); return { bx, by: T.y, el, ph: 0 }; },
  step(C, A, o, t, dt, ts) {
    if (t < .4) { o.cz.pose = { squash: 1, mood: 'happy', turn: 1 }; return false; }
    if (!A.placed) { A.placed = 1; A.T = ts; walkSnd('fuse', true); const away = A.bx < innerWidth / 2 ? 1 : -1; const tx = clamp(A.bx + away * czR(80, 140), 30, innerWidth - 30); czHop(o, tx, clamp(A.by + czR(-60, 60), 120, otBotY() - 10), ts, .5); A.away = away; return false; }
    o.cz.pose = { armsUp: true, mood: 'surprised', turn: -A.away, squash: 1 };
    if (Math.random() < .4) C.parts.push({ k: 'spark', x: A.bx + 4, y: A.by - 16, vx: czR(-30, 30), vy: czR(-60, -20), g: 200, life: .25, r: 1.2, c: Math.random() < .5 ? '#ffe14f' : '#ff8a00' });
    if (t > 1.8 && !A.boom) { A.boom = ts; czBoom(C, A.bx, A.by - 6, 80); C.light = .4; }
    if (A.boom) o.cz.pose = { mood: 'happy', armsUp: Math.floor(t * 5) % 2 === 0, turn: -A.away };
    return t > A.dur; },
  draw(c, C, A, o, t) { if (A.boom || t < .4) return; const x = A.bx, y = A.by, r = 7; c.save(); const g = c.createRadialGradient(x - 2, y - r - 2, 1, x, y - r, r); g.addColorStop(0, '#6a6a7a'); g.addColorStop(1, '#0d0d14'); c.fillStyle = g; c.beginPath(); c.arc(x, y - r, r, 0, Math.PI * 2); c.fill(); c.fillStyle = '#2a2a34'; c.fillRect(x + 2, y - 2 * r - 2, 4, 4); c.strokeStyle = '#c8a060'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 5, y - 2 * r - 2); c.quadraticCurveTo(x + 8, y - 2 * r - 7, x + 5, y - 2 * r - 10); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(x - 2, y - r - 3, 2, 0, Math.PI * 2); c.fill(); c.restore(); } };

CZ_DO.sanft = { dur: 2.5,
  start(C) { const o = C.o, L = czTargets({ noDevice: false }); if (!L.length) return null; const el = czPickTarget(C, L, o) || pick(L), T = czTop(el);
    czHop(o, T.x, T.y, performance.now()); return { el, targets: czPickNear(czTargets({ noDevice: false }), T.x, T.y).slice(0, 6) }; },
  step(C, A, o, t, dt) {
    o.cz.pose = { mood: 'happy', armsUp: Math.floor(t * 3) % 2 === 0, squash: .3 + Math.sin(t * 8) * .2, turn: Math.sin(t * 4) > 0 ? 1 : -1, bub: 'heart' };
    // Elemente wiegen sich sanft hin und her
    A.targets.forEach((el, i) => { const r = czRec(el); if (!r) return; const phase = i * .8 + t * 2; r.vx += Math.sin(phase) * 15 * dt; r.vy += Math.cos(phase) * 8 * dt; r.vr += Math.sin(phase * 1.3) * .03 * dt; r.shake = .2; });
    C.light = .1;
    return t > A.dur; },
  draw(c, C, A, o, t, x, y) { } };

/* v3.266 Zauber-Strahl: macht sichtbar, dass das Pixelmonster die Quelle ist (Orb an der Hand + zackiger Strahl zum Ziel) */
function czCast(c, o, x, y, tx, ty, col, t, k = 1) {
  const hx = x + o.m * .8, hy = y - o.hh * .55, r = 4 + Math.sin(t * 25) * 1.2 + k * 3, n = 8, dx = tx - hx, dy = ty - hy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = 2; c.globalAlpha = .55 * Math.min(1, k + .3);
  c.beginPath(); c.moveTo(hx, hy);
  for (let i = 1; i < n; i++) { const e = i / n, j = Math.sin(i * 5.1 + t * 40) * 7 * Math.sin(e * Math.PI); c.lineTo(hx + dx * e + nx * j, hy + dy * e + ny * j); }
  c.lineTo(tx, ty); c.stroke();
  const g = c.createRadialGradient(hx, hy, 0, hx, hy, r * 2.2); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, col); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.globalAlpha = .9; c.fillStyle = g; c.beginPath(); c.arc(hx, hy, r * 2.2, 0, 6.283); c.fill(); c.restore();
}
/* v3.258 WILD: zwischen den Aktionen kracht es zusätzlich irgendwo (Bombe, Meteor-Einschlag oder Blitz auf ein Element) */
function czExtraBoom(C, ts) { try { const L = czTargets({ free: false }); if (!L.length) return; const el = pick(L), q = el.getBoundingClientRect(), Fm = czForm(el), x = czR(q.left + 8, q.right - 8), y = Fm ? Fm.topY(x) : q.top;
  const o = C.o; if (o) for (let i = 0; i < 10; i++) C.parts.push({ k: 'glow', x: o.x + o.m, y: o.y - o.hh * .6, vx: 0, vy: 0, tx: x, ty: y, life: .45 + i * .03, r: czR(2, 4), c: '#ffcf3f', home: 1 });   // v3.266: Pixelmonster schleudert es erkennbar selbst
  const k = Math.random(); if (k < .45) czBoom(C, x, y, czR(90, 150)); else if (k < .75) { if (C.fires.length < CZ_WILD.fireMax) czIgnite(C, el); } else { const r = czRec(el); if (r) { r.lit = 1; r.shake = 1.5; r.vy -= 200; r.vr += czR(-1, 1); } walkSnd('zap', true); C.light = .4; } } catch (e) { logErr('cz:wild', e); } }
function czBoom(C, x, y, R) {
  if (czWild()) R *= CZ_WILD.boomK;   // v3.258 WILD: alles größer
  C.scorch.push({ x, y, r: R * .42, seed: Math.random() * 99 });
  // NEUES SHAKE: Directional + Rotational + Flash
  czQuakeInit(1.0, 0, 0, 0.4);  // amp, dirX, dirY, rot (deg)
  czQuakeFlash(x, y, 1.0, 80);   // Impact Flash
  C.light = .7;
  C.flash = { x, y, t0: performance.now(), R }; // legacy flash für Canvas-Rendering
  for (let i = 0; i < 28; i++) { const a = Math.random() * 6.28, v = czR(120, 520); C.parts.push({ k: 'fire', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 300, dr: .2, life: czR(.3, .7), r: czR(4, 10), c: '' }); }
  for (let i = 0; i < 14; i++) C.parts.push({ k: 'smoke', x: x + czR(-30, 30), y: y + czR(-20, 10), vx: czR(-40, 40), vy: czR(-90, -30), life: czR(1, 1.8), r: czR(10, 22), c: 'rgba(70,64,80,' });
  for (let i = 0; i < 24; i++) C.parts.push({ k: 'dust', x, y, vx: czR(-300, 300), vy: czR(-420, -80), g: 900, life: czR(.6, 1.2), r: czR(1.5, 3.5), c: pick(['#1a1030', '#5a4a3a', '#ffe14f', '#ffffff']) });
  if (!C.restore) { let n = 0; czParts(C).filter(czDamaged).forEach(T => { if (n > 3) return; const F = czPartFrame(T); if (Math.hypot(F.cx - x, F.cy - y) < R * .6) n += czShatter(C, T, F.cx + czR(-10, 10), F.cy + czR(-10, 10), 2, 1.8) ? 1 : 0; }); }   // v3.259: Beschädigtes zerspringt
  czImpulse(C, x, y, R, 700); walkSnd('kaboom', true); if (navigator.vibrate && S.settings.vib) try { navigator.vibrate(60); } catch (e) { logErr('cz:vib', e); }
}

/* ---------- v3.276 Neue Aktionen (Idee von Andi): Bilder klauen + Buchstabensalat – nur an UNBESCHÄDIGTEN Elementen ----------
   v3.278 (Andi): Das Pixelmonster hüpft zu JEDEM Element, bevor es zugreift – meist eins nach dem anderen, nur manchmal (25 %)
   mehrere nah beieinander auf einmal (czSeqStep). Weggeworfenes bleibt liegen (Bruchstück mit Physik, kann angestoßen werden). */
const czIconOf = el => [...el.querySelectorAll('canvas, img, svg')].find(i => { const r = i.getBoundingClientRect(); return r.width >= 10 && r.height >= 10 && !i.closest('#czlayer') && !(_cz && _cz.recs.has(i)); });
const czTextDone = (C, el) => (C.texts || []).some(x => el.contains(x.el));
function czSeqStart(C, L, n) { const els = czPickNear(L, C.o.x, C.o.y).slice(0, n); return { els, i: 0, at: 0, wait: 0, dur: els.length * 1.4 + 1.5 }; }
function czSeqStep(C, A, o, t, act) {   // hinhüpfen → ankommen → zugreifen → kurz warten → nächstes
  if (A.at && t >= A.at) { A.at = 0; A.cur.forEach(el => { if (el.isConnected) act(el); }); A.wait = t + .5; }
  if (!A.at && t >= A.wait) {
    if (A.i >= A.els.length) return t > A.wait + .2;
    const k = Math.random() < .25 ? Math.min(3, A.els.length - A.i) : 1; A.cur = A.els.slice(A.i, A.i + k); A.i += k;
    const T = czTop(A.cur[0]); czHop(o, T.x, T.y, performance.now()); A.at = t + (o.cz.mv ? o.cz.mv.T : .5) + .12;
  }
  return false;
}
/* Bilder: das Icon wird aus dem Knopf gerissen (der Knopf bleibt leer), fliegt als Bruchstück weg und bleibt liegen. */
CZ_DO.bilder = { dur: 6,
  start(C) { const L = czTargets({}).filter(el => !C.recs.has(el) && czIconOf(el)); return L.length ? czSeqStart(C, L, 4) : null; },
  step(C, A, o, t) { o.cz.pose = { mood: 'happy', armsUp: !A.at && t > .3, squash: A.at ? 1 : 0, turn: Math.sin(t * 8) > 0 ? 1 : -1 };
    return czSeqStep(C, A, o, t, el => { const ic = czIconOf(el); if (ic) czYank(C, ic, o); }); } };
function czFlyNode(C, node, r, o, src) {   // ein DOM-Teil (Icon-Klon oder Buchstabe) als Bruchstück mit Physik wegwerfen
  const w = r.width, h = r.height, wrap = document.createElement('div');
  Object.assign(wrap.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: w + 'px', height: h + 'px', margin: '0', pointerEvents: 'none', transformOrigin: '50% 50%' });
  wrap.appendChild(node); czLayer().appendChild(wrap);
  const a = Math.atan2(r.top - (o.y - 40), r.left + w / 2 - o.x) + czR(-.7, .7), v = czR(260, 480);
  C.pieces.push({ src: src || wrap, cl: wrap, inner: node, x0: r.left, y0: r.top, w, h, x: 0, y: 0, rot: 0, poly: czPolyRect(w, h), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, vr: czR(-9, 9), m: .4, srcClip0: '', plats: czPlatsFor(src || document.body), mat: src ? czColorOf(src) : '#ffe14f' });
}
function czYank(C, ic, o) {
  if (C.pieces.length >= CZ_DMG.pieceMax) return; const r = ic.getBoundingClientRect();
  const rec = czRec(ic); if (!rec) return; rec.poly = [{ x: 0, y: 0, e: null }, { x: 0, y: 0, e: null }, { x: 0, y: 0, e: null }]; ic.style.clipPath = 'polygon(0 0,0 0,0 0)';   // Original verschwindet (Zurücksetzen holt es wieder)
  const inner = czDeepClone(ic); Object.assign(inner.style, { position: 'absolute', left: '0', top: '0', width: r.width + 'px', height: r.height + 'px', margin: '0', transform: 'none', clipPath: 'none' });
  czFlyNode(C, inner, r, o, ic); walkSnd('pop', true); czDust(C, r.left + r.width / 2, r.top + r.height / 2, 5);
}
/* Buchstabensalat (v3.278): 1–3 Buchstaben werden herausgerissen und weggeworfen (bleiben als Bruchstücke liegen), der Rest wird vertauscht.
   Bleibt so, bis aufgeräumt wird (czCleanup setzt C.texts zurück). */
CZ_DO.buchstaben = { dur: 6,
  start(C) { const L = czTargets({}).filter(el => !C.recs.has(el) && !czTextDone(C, el) && czTextNodes(el).length); return L.length ? czSeqStart(C, L, 3) : null; },
  step(C, A, o, t) { o.cz.pose = { mood: 'happy', armsUp: !A.at && t > .3, squash: A.at ? 1 : 0, turn: Math.sin(t * 6) > 0 ? 1 : -1, bub: A.i >= A.els.length && !A.at ? 'note' : null };
    return czSeqStep(C, A, o, t, el => { if (!czTextDone(C, el)) czTextFly(C, el, o); }); } };
function czTextNodes(el) { const L = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const s = n.textContent; if (/\p{L}.*\p{L}/u.test(s) && s.trim().length <= 28 && n.parentElement && !n.parentElement.closest('svg')) L.push(n); } return L.slice(0, 2); }
function czTextFly(C, el, o) {
  C.texts = C.texts || []; let thrown = 0;
  czTextNodes(el).forEach(node => {
    const s = node.textContent, par = node.parentElement, pcs = getComputedStyle(par), chars = [...s], idx = [], rects = [];
    const rg = document.createRange(); let off = 0; chars.forEach((ch, i) => { rg.setStart(node, off); rg.setEnd(node, off + ch.length); off += ch.length; rects.push(rg.getBoundingClientRect()); if (/\p{L}/u.test(ch)) idx.push(i); });
    if (idx.length < 2) return; C.texts.push({ node, orig: s, el: par, color: par.style.color });
    const k = Math.min(idx.length - 1, Math.random() < .6 ? 1 : 2 + (Math.random() < .3)), out = idx.slice().sort(() => Math.random() - .5).slice(0, k), fin = chars.slice();
    out.forEach(i => { const r = rects[i]; if (thrown < 4 && C.pieces.length < CZ_DMG.pieceMax && r.width > 0) { const sp = document.createElement('span'); sp.textContent = chars[i];
      Object.assign(sp.style, { position: 'absolute', left: '0', top: '0', font: `${pcs.fontWeight} ${pcs.fontSize} ${pcs.fontFamily}`, color: pcs.color, lineHeight: r.height + 'px', whiteSpace: 'pre' }); czFlyNode(C, sp, r, o); thrown++; }
      fin[i] = ' '; });   // Lücke, wo der Buchstabe war
    const rest = idx.filter(i => !out.includes(i)), mix = rest.map(i => chars[i]); for (let j = mix.length - 1; j > 0; j--) { const m = Math.floor(Math.random() * (j + 1)); [mix[j], mix[m]] = [mix[m], mix[j]]; }
    rest.forEach((i, j) => { fin[i] = mix[j]; }); node.textContent = fin.join('');
  });
  if (thrown) { walkSnd('swoosh', true); const r = el.getBoundingClientRect(); czDust(C, r.left + r.width / 2, r.top + r.height / 2, 4); }
}
