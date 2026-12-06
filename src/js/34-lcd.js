/* ================= LCD ================= */
let lcd = null, lctx = null, anim = null, fx = [], mode = 'normal', menuSel = -1, pointer = null, cleanState = null, wave = null;
const MENU = [
  {id: 'feed', g: ['.###.', '#####', '#.#.#', '#####', '.###.']},
  {id: 'light', g: ['.###.', '#...#', '#...#', '.###.', '..#..']},
  {id: 'play', g: ['.###.', '#.#.#', '#####', '#.#.#', '.###.']},
  {id: 'med', g: ['..#..', '..#..', '#####', '..#..', '..#..']},
  {id: 'poop', g: ['..#..', '.###.', '.###.', '#####', '#####']},
  {id: 'clean', g: ['#####', '#.#.#', '#####', '.#.#.', '#.#.#']},
  {id: 'stats', g: ['....#', '...##', '..###', '.####', '#####']},
  {id: 'disc', g: ['##.##', '#.#.#', '.###.', '#####', '##.##']},   // v3.364: Kampfanzug mit Gürtel (Dojo)
];
function lcdPalette() { const it = ITEM[S.settings.lcd] || ITEM.lcd_farbe; LCD_MODE = it.id !== 'lcd_farbe'; LCD_PAL = it.pal; }
function setupLCD(cv) {
  lcd = cv; lctx = cv.getContext('2d'); lctx.imageSmoothingEnabled = false;
  const pos = e => { const r = cv.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return {x: (t.clientX - r.left) / r.width * W, y: (t.clientY - r.top) / r.height * H}; };
  const down = e => { e.preventDefault(); pointer = pos(e); pointer.down = true; onLcdDown(pointer); };
  const move = e => { if (!pointer || !pointer.down) { if (mode === 'clean' && !e.touches) pointer = pos(e); return; } e.preventDefault(); pointer = Object.assign(pos(e), {down: true}); onLcdMove(pointer); };
  const up = () => { if (pointer) pointer.down = false; };
  cv.addEventListener('touchstart', down, {passive: false}); cv.addEventListener('touchmove', move, {passive: false}); cv.addEventListener('touchend', up);
  cv.addEventListener('mousedown', down); cv.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
}
function petPos() { const p = S.pet; const g = speciesGeo(p.stage, p.line); return {x: Math.round(p.x), y: GROUND - g.bottom, g}; }
function onPet(pt, pp, pad = 2) { const g = pp.g; const dx = pt.x - pp.x, dy = pt.y - pp.y; return (Math.abs(dx) < g.brx + pad && dy > -g.bry - pad && dy < g.bottom + pad) || (Math.abs(dx) < g.rx + pad && Math.abs(dy - g.hy) < g.ry + pad); }
function onLcdDown(pt) {
  if (typeof pfxTap === 'function' && pfxTap(pt)) return; // Pixel-FX mit Tipp-Interaktion (v3.170: „illuminati“ – OK/ABBRECHEN)
  if (typeof walkLcdTap === 'function' && walkLcdTap(pt)) return; // v3.172: Magischer Port – Schließen-Knopf, sonst Tipp schlucken
  if (typeof fwLcdTap === 'function' && fwLcdTap(pt)) return; // v3.184: Pixel-Update-Symbol
  if (danceTapStop(pt)) return;  // Tanz läuft: Antippen beendet ihn
  if (toyTapHit(pt)) return;     // Spielzeug getroffen: Ball schießen / hüpfen
  if (S && S.focus) return;      // Fokus-Modus sperrt das Display
  audio(); const p = S.pet; if (!p) { eggModal(!S.onboard); return; } if (p.dead) return;
  if (typeof sceneActive === 'function' && sceneActive()) { const sx = _scn.x; endScene(); p.x = clamp(sx, 12, 68); anim = {type: 'look', t0: now()}; sfx('sel'); return; }
  if (discoOn && p.stage > 0 && onPet(pt, petPos(), 10)) { discoStop('🪩 Disco aus – was für eine Party! 🎉'); anim = {type: 'happy', t0: now()}; sfx('ok'); return; }
  if (p.stage === 0) { p.eggTaps++; p.hatchAt -= 5000; if (typeof psnd === 'function' && psCfg().on && psCfg().egg) psnd(p.hatchAt - now() < 60000 ? 'crackle' : 'knock', 'egg'); else sfx('sel'); /* v3.181: Klopfen von innen, kurz vor dem Schlüpfen Knistern */ fx.push({k: 'spark', x: pt.x, y: pt.y, t: 6}); if (now() >= p.hatchAt) hatch(); save(); return; }
  if (mode === 'clean') return onLcdMove(pt);
  if (mode === 'poop') {
    /* v3.282 (Andi: Werkzeug und Aufwand ins Verhältnis): mit der HAND braucht jedes Häufchen 2 Tipps und es geht immer nur eins;
       die GOLD-SCHAUFEL räumt mit einem Tipp alles in der Nähe weg; Turbo-Spülung = alles auf einmal; Roboter = von allein. */
    const shovel = has('schaufel') && !window._noShovel, r = shovel ? 14 : 6; let hit = 0;
    if (shovel) p.poops = p.poops.filter(q => { const near = Math.hypot(q.x + 3 - pt.x, q.y - 3 - pt.y) < r; if (near) { hit++; fx.push({k: 'puff', x: q.x + 3, y: q.y - 3, t: 8}); S.stats.poops++; } return !near; });
    else { let best = null, bd = r; p.poops.forEach(q => { const d = Math.hypot(q.x + 3 - pt.x, q.y - 3 - pt.y); if (d < bd) { bd = d; best = q; } });
      if (best) { best.hp = (best.hp == null ? 2 : best.hp) - 1; fx.push({k: 'puff', x: best.x + 3, y: best.y - 3, t: 5});
        if (best.hp <= 0) { p.poops = p.poops.filter(q => q !== best); hit = 1; S.stats.poops++; } else { sfx('scrub'); toast('Noch einmal tippen …', 900); return; } } }
    if (hit) { sfx('scrub'); careXP(1); track('poop', {n: hit}); if (!p.poops.length) { setTimeout(() => { mode = 'normal'; renderView(); }, 400); anim = {type: 'happy', t0: now()}; toast('Alles sauber!'); } save(); }
    return;
  }
  if (S.petPause) { toast('⏸ Pausiert – Pause beenden, um zu spielen.'); return; }
  if ((p.sleeping || p.lightOff) && onPet(pt, petPos())) { tryWake(); return; }
  if (S.visitor && Math.abs(pt.x - 12) < 9 && pt.y > 30) return greetVisitor();
  if (typeof guestTap === 'function' && guestTap(pt)) return;   // v3.363 (D1): eingeladene Freunde winken zurück
  if (onPet(pt, petPos())) { doPet(); if (Math.random() < .18) petSayFrom(Math.random() < .3 ? S.pet.line : 'tap', true); }
}
const CLEAN_SPOT_HP = 45, CLEAN_MIN_WORK = 260;   // v3.282: Aushalten je Fleck · Mindest-Rubbelarbeit (Strecke × Kraft) fürs ganze Bad
function onLcdMove(pt) {
  if (mode !== 'clean' || !cleanState) return; const p = S.pet; const pp = petPos();
  /* v3.282 (Andi): Baden dauerte viel zu kurz. Jetzt zählt die gerubbelte STRECKE (nicht die Anzahl Bewegungen) × Werkzeugkraft,
     jeder Schmutzfleck hält etwas aus. Schwamm (Hand) ≈ 10–15 s, Gartenschlauch ≈ 5 s, Hochdruckreiniger ≈ 2 s. */
  const tool = cleanState.tool; const R0 = tool === 'hochdruck' ? 9 : tool === 'schlauch' ? 5.5 : 2.5, POW = tool === 'hochdruck' ? 5 : tool === 'schlauch' ? 2.5 : 1;
  const lp = cleanState.lastPt, dist = lp ? Math.min(6, Math.hypot(pt.x - lp.x, pt.y - lp.y)) : 0; cleanState.lastPt = {x: pt.x, y: pt.y};
  if (tool !== 'schwamm') for (let i = 0; i < (tool === 'hochdruck' ? 4 : 2); i++) fx.push({k: 'drop', x: pt.x + rnd(-2, 2), y: pt.y + rnd(-2, 2), vx: rnd(-1, 1), vy: rnd(-1.5, 0.3), t: 6});
  if (onPet(pt, pp, R0)) { if (typeof psnd === 'function' && now() - (cleanState._snd || 0) > 320) { cleanState._snd = now(); psnd('scrub', 'clean'); }
    const dx = pt.x - pp.x, dy = pt.y - pp.y;
    cleanState.scrub += dist * POW;
    if (FRAME % 2 === 0) sfx(tool === 'schwamm' ? 'scrub' : 'spray');
    if (Math.random() < 0.5) fx.push({k: 'bubble', x: pt.x + rnd(-3, 3), y: pt.y + rnd(-3, 3), t: 10});
    if (!cleanState.dirt0) cleanState.dirt0 = Math.max(1, p.dirt.length);
    p.dirt = p.dirt.filter(dd => { if (Math.hypot(dd.dx - dx, dd.dy - dy) > R0 + 1.5) return true; dd.hp = (dd.hp == null ? CLEAN_SPOT_HP : dd.hp) - dist * POW; if (dd.hp > 0) return true; fx.push({k: 'bubble', x: pp.x + dd.dx, y: pp.y + dd.dy, t: 12}); return false; });
    const dirtLeft = p.dirt.reduce((a, dd) => a + Math.max(0, dd.hp == null ? CLEAN_SPOT_HP : dd.hp), 0) / (cleanState.dirt0 * CLEAN_SPOT_HP);
    cleanState.prog = clamp(Math.min(1 - dirtLeft, cleanState.scrub / CLEAN_MIN_WORK) * .5 + Math.min(1, cleanState.scrub / CLEAN_MIN_WORK) * .5 - (p.dirt.length ? .02 : 0), 0, 1);
    if (!p.dirt.length && cleanState.scrub >= CLEAN_MIN_WORK) finishClean();
    updateCleanBar();
  }
}
function finishClean() {
  const p = S.pet; p.st.hygiene = clamp(Math.max(p.st.hygiene, 92) + (upgUse('seife') ? 15 : 0), 0, 100); p.dirt = []; S.stats.cleans++;
  careXP(2); if (typeof lifeSoon === 'function') lifeSoon('care_done', 2500); if (typeof psnd === 'function') { psnd('splash', 'clean'); setTimeout(() => psnd('bling', 'clean'), 450); } track('clean', {tool: cleanState ? cleanState.tool : ''}); mode = 'normal'; cleanState = null; anim = {type: 'sparkle', t0: now()}; sfx('ok'); toast('Blitzblank!'); save(); renderView();
}
function hatch() {
  const p = S.pet; if (p.stage > 0) return; p.stage = 1; p.born = now(); p.lastTick = now(); p.weight = baseWeight(1); S.stats.hatched++; S.stats.maxStage = Math.max(S.stats.maxStage, 1);
  p.bsodAt = now() + (4 + Math.random() * 21) * 60000; // Easter Egg: einmal in den ersten 30 Minuten
  anim = {type: 'hatch', t0: now()}; sfx('hatch'); track('hatch', {line: p.line}); save();
  setTimeout(() => nameModal(), 900);
}
function petMood(p) {
  if (p.dead) return 'dead';
  if (p.sleeping || p.lightOff || S.petPause) return 'sleep';
  if (p.sick) return 'sick';
  if (anim && ['happy', 'sparkle', 'pet', 'quest', 'evolve', 'hatch'].includes(anim.type)) return 'happy';
  const s = p.st; if (s.hunger < 25) return FRAME % 50 < 8 ? 'chomp' : 'hungry'; if (s.energy < 20 && !p.sleeping) return FRAME % 60 < 8 ? 'yawn' : 'tired'; if (s.fun < 20 || s.health < 35) return 'sad';
  return 'idle';
}
function needs(p) {
  if (!p || p.dead || p.stage === 0 || S.trip || S.focus || S.petPause || (p.frozenUntil || 0) > now()) return [];
  const n = []; const s = p.st;
  if (s.hunger < 25) n.push('feed'); if (s.fun < 25) n.push('play'); if (p.poops.length) n.push('poop'); if (s.hygiene < 35) n.push('clean');
  if (p.sick) n.push('med'); if (p.sleeping && !p.lightOff) n.push('light'); if (p.fakeCall || (p.manners && p.manners.live)) n.push('disc'); /* v3.282: Alltags-Moment wartet */
  return n;
}
let _animSeen = null;

function petIntoView() {
  const el = lcd && lcd.parentNode; if (!el || S.ui.tab !== 'pet') return; const r = el.getBoundingClientRect(); const vh = window.innerHeight;
  if (r.top < 50 || r.bottom > vh - 90) el.scrollIntoView({behavior: 'smooth', block: 'center'});
}
function render() {
  if (!lctx) return; const ctx = lctx; const p = S.pet; lcdPalette();
  if (anim && anim !== _animSeen) { _animSeen = anim; if (anim.idle) {} else if (!document.querySelector('#modalRoot .sheet')) petIntoView(); else setTimeout(petIntoView, 60); }
  ctx.clearRect(0, 0, W, H);
  const night = p && p.lightOff && !p.dead; const dimBed = p && p.sleeping && !p.lightOff && !p.dead;
  const bgId = S.settings.bg;
  if (LCD_MODE) { R(ctx, 0, 0, W, H, LCD_PAL[3]); if (bgId !== 'bg_zimmer') { ctx.globalAlpha = 0.45; drawBG(ctx, bgId, FRAME, false); ctx.globalAlpha = 1; } }
  else { drawBG(ctx, bgId, FRAME, false); if (typeof bgLife === 'function') bgLife(ctx, bgId, FRAME); } /* v3.250: Tageszeit-Licht, bewegte Ebenen, Jahreszeit */
  if (typeof weatherBack === 'function' && p && !S.trip) weatherBack(ctx);
  const ev = activeEvent(); if (ev && (ev.id === 'winter' || ev.id === 'neujahr')) for (let i = 0; i < 14; i++) P(ctx, (i * 29 + Math.floor(FRAME / 2) * (i % 3 + 1)) % W, (i * 17 + FRAME * (1 + i % 2)) % H, '#ffffff');
  drawDeco(ctx, FRAME, night);
  if (!p) { drawMenuBar(ctx); if (FRAME % 12 < 8) { const eb = new PixBuf(); eb.ell(0, 0, 7, 9, '#ffffff'); eb.outline('#8a80a0'); eb.draw(ctx, 40, 34); txt(ctx, '?', 38, 31, '#8a80a0'); } txt(ctx, 'TIPP!', 30, 52, '#1a1030'); return; }
  if (S.trip && !p.dead) { drawAway(ctx); drawMenuBar(ctx); return; }
  if (S.focus && p.stage > 0 && !p.dead && !(anim && anim.type === 'evolve')) { drawStudy(ctx, p); drawMenuBar(ctx); return; }
  if (S.walk && p.stage > 0 && !p.dead && typeof walkRoomTick === 'function' && walkRoomTick(ctx, p)) return; // v3.172: Magischer Port – Zimmer-Phasen (65-welt-ausflug.js)
  p.poops.forEach((q, i) => { drawSpr(ctx, 'poop', q.x - 2, q.y - 9, ['#8a5a2a']); if ((FRAME + i) % 6 < 3) { P(ctx, q.x + 1, q.y - 12, '#9a9a9a'); P(ctx, q.x + 3, q.y - 13, '#9a9a9a'); } else { P(ctx, q.x + 2, q.y - 12, '#9a9a9a'); P(ctx, q.x, q.y - 13, '#9a9a9a'); } });
  if (p.stage > 0 && !p.dead && typeof sceneTick === 'function') { sceneTick(); if (_scn.id) { drawSceneFrame(ctx, p); if (typeof weatherFront === 'function') weatherFront(ctx, null); drawMenuBar(ctx); return; } }
  if (p.stage === 0) {
    const left = Math.max(0, p.hatchAt - now()); const prog = 1 - left / HATCH_MS; if (FRAME % 8 === 0) { const el = document.getElementById('eggleft'); if (el) el.textContent = eggLeftTxt(Math.ceil(left / 1000)); } const crack = prog > .85 ? 3 : prog > .6 ? 2 : prog > .3 ? 1 : 0;
    const wob = (FRAME % 8 < 2) ? (FRAME % 2 ? 1 : -1) : 0; drawEgg(ctx, 40, 44, p.line, crack, wob);
    if (left <= 0) { if (anim && anim.type !== 'hatch') anim = null; if (!anim) hatch(); }
    txt(ctx, 'TIPP!', 30, 58, '#1a1030');
  } else if (p.dead) {
    const t = (now() - p.died) / 1000; drawSpr(ctx, 'grave', 34, 44, ['#b0b0c0', '#3fb950']);
    const gy = 30 - Math.min(16, t * 4) + Math.sin(FRAME / 3) * 1.5; const gb = new PixBuf(); gb.ell(0, 0, 4, 4, '#ffffff'); gb.rect(-4, 0, 9, 4, '#ffffff'); gb.del(-4, 4); gb.del(0, 4); gb.del(4, 4); gb.outline(OUT); gb.set(-2, -1, OUT); gb.set(2, -1, OUT); gb.draw(ctx, 52, Math.round(gy)); for (let i = -4; i <= 4; i++) P(ctx, 52 + i, Math.round(gy) - 7, '#ffe14f');
  } else {
    const g = speciesGeo(p.stage, p.line);
    let lean = 0; // Handy neigen: Pixelmonster rutscht/stolpert zur tieferen Seite
    if (typeof _tilt !== 'undefined' && !(typeof sceneActive === 'function' && sceneActive()) && Math.abs(_tilt.g) > 12 && now() - _tilt.t < 1500 && (!anim || (anim.idle && anim.type !== 'duck' && anim.type !== 'grumble')) && mode === 'normal' && !S.petPause && !(p.sleeping || p.lightOff) && !(p.ctrlUntil > now()) && (typeof lifeTiltAllows !== 'function' || lifeTiltAllows())) { // v3.127: laufendes Verhalten entscheidet (yield/hold/lock)
      const dir = Math.sign(_tilt.g), sp = 0.35 + Math.min(1.6, (Math.abs(_tilt.g) - 12) / 18); anim = null; p.vx = dir; p.x = clamp(p.x + dir * sp, g.brx + 3 + (typeof compPad === 'function' ? compPad('L') : 0), 77 - g.brx - (typeof compPad === 'function' ? compPad('R') : 0)); lean = dir * Math.min(0.35, 0.08 + (Math.abs(_tilt.g) - 12) / 90);
      if ((p.x <= g.brx + 3 || p.x >= 77 - g.brx) && Math.random() < 0.015) { if (!lifeTiltReact('tilt_wall')) anim = {type: 'grumble', t0: now(), idle: true}; } // v3.159: Katalog-Auslöser tilt_wall
      else if (Math.abs(_tilt.g) > 22 && Math.random() < 0.012) { if (!lifeTiltReact('tilt_hard')) anim = {type: 'duck', t0: now(), idle: true}; } // v3.159: Katalog-Auslöser tilt_hard
    }
    if (!lean && !anim && !(typeof _devPetPose !== 'undefined' && _devPetPose) && mode === 'normal' && !S.petPause && !(p.sleeping || p.lightOff) && !p.sick && !(p.ctrlUntil > now()) && !(typeof pxyPetHidden === 'function' && pxyPetHold()) && FRAME % 4 === 0) { p.vx = p.vx || 1; const rl = typeof restlessOn === 'function' && restlessOn(); if (Math.random() < (rl ? 0.22 : 0.08)) p.vx = -p.vx; if (Math.random() < (rl ? 0.7 : 0.3)) p.x += p.vx * (rl ? 2 : 1); p.x = clamp(p.x, g.brx + 5 + (typeof compPad === 'function' ? compPad('L') : 0), (p.poops.length ? 54 : 76) - g.brx - 2 - (typeof compPad === 'function' ? compPad('R') : 0)); }
    if (anim && !anim._lv && typeof lifeUpgrade === 'function') lifeUpgrade(); // v3.127: alte Engine-Animation → neue Reaktion (Pixelmon-Leben)
    let oy = GROUND - g.bottom, ox = Math.round(p.x); let mood = petMood(p); let squash = 0, armsUp = false, step = FRAME % 8 < 4;
    const at = anim ? (now() - anim.t0) / 1000 : 0; let limb = null, lie = null; // lie: Liegepose (pose.rot) · limb: optionale Einzelpose pro Arm/Bein (armL/armR/legL/legR), siehe limbArm() in 23-creatures.js
    if (anim) {
      if (anim.type === 'eat') { mood = Math.floor(at * 4) % 2 ? 'chomp' : 'eat'; if (at > 2) anim = null; }
      else if (anim.type === 'happy' || anim.type === 'quest' || anim.type === 'pet') { oy -= Math.abs(Math.round(Math.sin(at * 8) * 3)); armsUp = true; if (at > (anim.type === 'quest' ? 1.18 : 1.6)) anim = null; /* v3.112: Quest-Hüpfer enden exakt am Boden nach 3 Hopsern */ }
      else if (anim.type === 'sparkle') { if (at > 1.4) anim = null; }
      else if (anim.type === 'grad') { mood = 'happy'; armsUp = Math.floor(at * 4) % 2 === 0; oy -= Math.abs(Math.round(Math.sin(at * 7) * 4)); if (at > 4) anim = null; }
      else if (anim.type === 'evolve') { if (at > 2.4) { anim = null; showEvolution(); } }
      else if (anim.type === 'hatch') { if (at > 1) anim = null; }
      else if (anim.type === 'no') { limb = {turn: Math.sin(at * 22) > 0 ? 1 : -1}; if (at > 0.8) anim = null; } /* v3.124: Kopfschütteln statt Körperzittern */
      else if (anim.type === 'death') { anim = null; }
      else if (anim.type === 'bday') { oy -= Math.abs(Math.round(Math.sin(at * 6) * 3)); armsUp = true; mood = 'happy'; if (at > 5) anim = null; }
      else if (anim.type === 'duck') { squash = 1; oy += 1; if (at > 0.9) anim = null; }
      else if (anim.type === 'train') { squash = Math.floor(at * 6) % 2; if (at > 1.6) anim = null; }
      else if (anim.type === 'shake') { if (at > 5.8) { anim = {type: 'stretch', t0: now(), idle: true}; } }
      else if (anim.type === 'rage') { const g2 = speciesGeo(p.stage, p.line); ox = clamp(ox + Math.round(Math.sin(at * 7.3) * 20 + Math.sin(at * 17) * 6), g2.rx + 3, 77 - g2.rx); oy -= Math.round(Math.abs(Math.sin(at * 11)) * 9); armsUp = Math.floor(at * 9) % 2 === 0; mood = Math.floor(at * 3) % 2 ? 'chomp' : 'happy'; squash = Math.floor(at * 11) % 4 === 0 ? 1 : 0; if (at > 4.5) anim = null; }
      else if (anim.type === 'grumble') { ox += at < .5 ? Math.round(Math.sin(at * 50)) : 0; squash = at > .3 && at < .8 ? 1 : 0; if (at > 1) anim = null; }
      else if (anim.type === 'laugh') { mood = 'happy'; armsUp = true; if (at < 1) { oy -= Math.round(Math.abs(Math.sin(at * 14)) * 2); ox += Math.round(Math.sin(at * 40)); } if (at > 4.2) anim = null; }
      else if (anim.type === 'hop') { oy -= Math.round(Math.abs(Math.sin(at * 7)) * 3); if (at > 0.9) anim = null; }
      else if (anim.type === 'wave') { armsUp = Math.floor(at * 7) % 2 === 0; mood = 'happy'; if (at > 1.3) anim = null; }
      else if (anim.type === 'dance') { ox += Math.round(Math.sin(at * 8) * 2); armsUp = Math.floor(at * 5) % 2 === 0; mood = 'happy'; oy -= Math.floor(at * 5) % 2; if (at > 2.4) anim = null; }
      else if (anim.type === 'yawn') { mood = 'yawn'; if (at > 1.6) anim = null; }
      else if (anim.type === 'look') { limb = {turn: at < .25 ? 0 : at < .8 ? -1 : at < 1.3 ? 1 : 0}; if (at > 1.5) anim = null; } /* v3.124: Kopf dreht, Körper bleibt */
      else if (anim.type === 'stretch') { if (at < .5) squash = 1; else { oy -= 1; armsUp = true; } if (at > 1.2) anim = null; }
      else if (anim.type === 'sneeze') { if (at < .5) { squash = 1; mood = 'tired'; } else if (at < .8) { ox += Math.round(Math.sin(at * 60)); } if (at > 1.1) anim = null; }
      else if (anim.type === 'spinjump') { oy -= Math.round(Math.sin(Math.min(1, at / .7) * Math.PI) * 6); armsUp = true; mood = 'happy'; if (at > 0.8) anim = null; }
      else if (at > 2) anim = null;
    } else if (!(p.sleeping || p.lightOff) && FRAME % 10 < 5) oy -= (p.sick ? 0 : 1);
    if (typeof _devPetPose !== 'undefined' && _devPetPose && S.ui.tab === 'pet') { // gesetzt wird sie nur von DEV-/Pixel-FX-Code
      const pose = devPetPoseFrame(_devPetPose.kind, _devPetPose.owner ? pfxElapsed(_devPetPose.owner) : (performance.now() - _devPetPose.t0) / 1000, p, g);
      ox += pose.dx; oy += pose.dy; mood = pose.mood || mood; squash = pose.squash; armsUp = pose.armsUp; step = pose.step;
      const fp = PFX_FACE_KEYS.some(k => pose[k] != null && pose[k] !== 0); // v3.130 Gesichtsteile (Blick, Lider, Mund, Wangen, Nase)
      if (fp || pose.armL != null || pose.armR != null || pose.legL != null || pose.legR != null || pose.turn || pose.nod) { limb = {armL: pose.armL, armR: pose.armR, legL: pose.legL, legR: pose.legR, turn: pose.turn || 0, nod: pose.nod || 0}; if (fp) PFX_FACE_KEYS.forEach(k => { if (pose[k] != null) limb[k] = pose[k]; }); }
      if (pose.rot && typeof pfxLie === 'function') lie = {rot: pose.rot, dy: pose.dy, k: Math.min(1, Math.abs(pose.rot) / (Math.PI / 2))};
    }
    if (!anim && p.sick && FRAME % 20 < 4) ox += FRAME % 2 ? 1 : -1; // Zittern bei Krankheit
    // Lebendigkeit: zufällige kleine Gesten, wenn nichts los ist
    if (!anim && !(typeof lifeOn === 'function' && lifeOn()) && !(typeof _devPetPose !== 'undefined' && _devPetPose) && !(typeof sceneActive === 'function' && sceneActive()) && mode === 'normal' && !S.petPause && !(p.sleeping || p.lightOff) && !p.sick && FRAME % 20 === 0 && Math.random() < 0.3) {
      const hr = new Date().getHours(), late = inBedAt(new Date(Date.now() + 3600000)), musicOn = S.settings.music && !S.settings.mute && mus.timer;
      const pool = ['hop', 'wave', 'look', 'look', 'stretch', 'sneeze', 'spinjump', ...(musicOn ? ['dance', 'dance', 'dance'] : ['dance']), ...(late || p.st.energy < 40 ? ['yawn', 'yawn', 'yawn'] : ['yawn']), ...(p.bond > 100 ? ['wave', 'spinjump'] : []), ...trickIdlePool(p)];
      anim = {type: pick(pool), t0: now(), idle: true};
    }
    if (typeof pfxLayer === 'function') pfxLayer(ctx, 'back', p, g, ox, oy); // Pixel-FX hinter dem Pixelmon
    const blink = FRAME % 37 === 0 || FRAME % 37 === 1;
    const _pxyHid = typeof pxyPetHidden === 'function' && pxyPetHidden(); if (_pxyHid) { ctx.save(); ctx.globalAlpha = 0; }   // v3.364 (Andi): beim PXY-Wechsel ist das echte Pixelmon die Animation – nie zwei gleichzeitig
    if (anim && anim.type === 'evolve' && Math.floor(at * 8) % 2) { const g2 = speciesGeo(Math.max(1, p.stage - 1), p.line); drawPetCached(ctx, p.line, Math.max(1, p.stage - 1), {mood: 'happy', shiny: p.shiny, look: p.look}, {}, ox, GROUND - g2.bottom); }
    else if (anim && anim.type === 'shake') drawShaken(ctx, p, g, at);
    else if (anim && anim.type === 'laugh' && at >= 1 && at < 3.8) { // vor Lachen am Boden wälzen
      const roll = Math.floor(at * 5) % 2 ? 1 : -1; const cy = oy + (g.top + g.bottom) / 2; ctx.save(); ctx.translate(ox + roll * 3, GROUND - g.rx - 1); ctx.rotate(roll * Math.PI / 2);
      drawPetCached(ctx, p.line, p.stage, {mood: 'happy', shiny: p.shiny, blink: false, frame: FRAME, squash: 0, armsUp: true, step: false, look: p.look}, p.equip, 0, oy - cy); ctx.restore();
      [[-g.rx - 4, -3], [g.rx + 3, -4]].forEach(([dx, dy], i) => { if ((FRAME + i * 2) % 6 < 4) { P(ctx, ox + dx, GROUND + dy - (FRAME % 3), '#7ad3ff'); P(ctx, ox + dx, GROUND + dy + 1 - (FRAME % 3), '#7ad3ff'); } });
    }
    else if (lie) { // Liegepose: Drehpunkt Körpermitte, liegend Kante auf dem Boden (z. B. Lachkrampf am Boden)
      const L = pfxLie(g, ox, lie.k); ctx.save(); ctx.translate(L.cx, L.cy + lie.dy); ctx.rotate(lie.rot);
      drawPetCached(ctx, p.line, p.stage, Object.assign({mood, shiny: p.shiny, blink: false, frame: FRAME, squash, armsUp, step, look: p.look}, limb), p.equip, 0, -L.mid); ctx.restore();
    }
    else if (lean) { const cy0 = oy + (g.top + g.bottom) / 2; ctx.save(); ctx.translate(Math.round(p.x), Math.round(cy0)); ctx.rotate(lean); drawPetCached(ctx, p.line, p.stage, {mood: Math.abs(lean) > .2 ? 'sad' : mood, shiny: p.shiny, blink, frame: FRAME, squash, armsUp: Math.abs(lean) > .2, step: FRAME % 4 < 2, look: p.look}, p.equip, 0, oy - cy0); ctx.restore(); }
    else drawPetCached(ctx, p.line, p.stage, Object.assign({mood, shiny: p.shiny, blink, frame: FRAME, squash, armsUp, step, look: p.look}, limb), p.equip, ox, oy);
    if (_pxyHid) ctx.restore();
    if (typeof drawCompanion === 'function') { try { drawCompanion(ctx, p, g, Math.round(p.x), mode, anim, lean); } catch (e) { logErr('34:167', e); } }
    p.dirt.forEach(d => { P(ctx, ox + d.dx, oy + d.dy, '#6a4a2a'); P(ctx, ox + d.dx + 1, oy + d.dy, '#8a6a3a'); P(ctx, ox + d.dx, oy + d.dy + 1, '#8a6a3a'); });
    const headTop = oy + g.top;
    if (typeof pfxLayer === 'function') pfxLayer(ctx, 'front', p, g, ox, oy); // Pixel-FX vor dem Pixelmon
    if (p.st.hygiene < 35 && FRAME % 6 < 3) { P(ctx, ox - g.rx - 2, headTop + 1, '#7a9a5a'); P(ctx, ox + g.rx + 2, headTop, '#7a9a5a'); P(ctx, ox - g.rx - 1, headTop - 2, '#7a9a5a'); }
    if (p.sick) drawSkull(ctx, ox + g.rx + 4, headTop - 1);
    if (p.sleeping || p.lightOff) { const bub = FRAME % 24; if (bub < 18) { const r = Math.min(3, Math.floor(bub / 5)); for (let a = 0; a < 12; a++) P(ctx, ox - g.rx - 2 + Math.round(Math.cos(a / 12 * 6.28) * r), headTop + 6 + Math.round(Math.sin(a / 12 * 6.28) * r), '#cfe9ff'); } const zz = Math.floor(FRAME / 4) % 3; txt(ctx, 'z', ox + g.rx + 1 + zz, headTop - zz * 3, '#ffffff'); if (zz > 0) txt(ctx, 'Z', ox + g.rx + 5, headTop - 7, '#ffffff'); }
    if (anim && anim.type === 'dance') { const nx = ox + (Math.floor(FRAME / 3) % 2 ? g.rx + 3 : -g.rx - 6), ny = headTop - 2 - (FRAME % 6); [[1, 0], [1, 1], [1, 2], [1, 3], [0, 3], [0, 4], [1, 4], [2, 0]].forEach(([a, b2]) => P(ctx, nx + a, ny + b2, '#1a1030')); }
    if (anim && anim.type === 'sneeze' && (now() - anim.t0) / 1000 > .5) [[g.rx + 2, 2], [g.rx + 4, 0], [g.rx + 3, 4]].forEach(([a, b2]) => P(ctx, ox + a, oy + g.top + 10 + b2, '#cfe9ff'));
    if (anim && anim.type === 'rage') { const at2 = (now() - anim.t0) / 1000; if (Math.floor(at2 * 6) % 2) { [[-g.rx - 5, -4], [g.rx + 3, -6]].forEach(([dx, dy]) => { P(ctx, ox + dx, headTop + dy, '#ff3d3d'); P(ctx, ox + dx, headTop + dy + 1, '#ff3d3d'); P(ctx, ox + dx, headTop + dy + 3, '#ff3d3d'); }); } }
    const nd = needs(p); if (mode === 'normal' && !S.petPause && !(p.sleeping || p.lightOff) && !anim) drawNeedFx(ctx, p, nd, ox, oy, g, headTop);
    if (anim && anim.type === 'eat' && anim.item) { const k = Math.min(2, Math.floor(at * 1.2)); const it = ITEM[anim.item]; if (it) { const fxp = ox - g.brx - 13; ctx.save(); ctx.beginPath(); ctx.rect(fxp, 0, 10 - k * 3, H); ctx.clip(); drawSpr(ctx, it.spr, fxp, oy - 6, it.c); ctx.restore(); } }
    if (anim && (anim.type === 'pet' || anim.type === 'happy')) { for (let i = 0; i < 3; i++) { const hy = headTop - 2 - ((FRAME * 2 + i * 6) % 14); drawMiniHeart(ctx, ox - 8 + i * 8, hy); } }
    if (p.stage > 0 && !(p.sleeping || p.lightOff) && ((anim && anim.type === 'bday') || (typeof isBirthday === 'function' && isBirthday(p)))) drawPartyHat(ctx, ox, headTop, at, anim && anim.type === 'bday');
    if (anim && anim.type === 'bday') for (let i = 0; i < 14; i++) P(ctx, (i * 13 + FRAME * (i % 3 + 1)) % W, 9 + (i * 7 + FRAME * 2) % 48, ['#ff5ca8', '#ffe14f', '#5ce1e6', '#3fbf55'][i % 4]);
    if (S.visitor) drawVisitor(ctx, ox, headTop);
    if (S.guests && S.guests.length && typeof drawGuests === 'function') drawGuests(ctx, ox, oy, g, headTop);   // v3.363 (D1/D2)
    if (anim && anim.type === 'grad') drawGradFx(ctx, ox, oy, g, at);
    if (anim && anim.type === 'sparkle') for (let i = 0; i < 8; i++) { const a = FRAME / 3 + i; P(ctx, ox + Math.cos(a) * (g.brx + 4), oy + (g.top + g.bottom) / 2 + Math.sin(a) * ((g.bottom - g.top) / 2 + 2), '#ffe14f'); }
    if (anim && anim.type === 'evolve') { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + at * 3; P(ctx, ox + Math.cos(a) * (g.brx + 8), oy + (g.top + g.bottom) / 2 + Math.sin(a) * ((g.bottom - g.top) / 2 + 5), i % 2 ? '#ffe14f' : '#ffffff'); } }
    if (anim && anim.type === 'hatch') { for (let i = 0; i < 6; i++) { P(ctx, ox - 8 + i * 3 + Math.round(at * (i - 3) * 6), oy + 4 - Math.round(at * 10), '#fff3d6'); } }
    if (p.frozenUntil > now()) { ctx.fillStyle = 'rgba(122,224,255,.35)'; ctx.fillRect(ox - g.brx - 4, oy + g.top - 2, g.brx * 2 + 9, g.bottom - g.top + 4); drawIceIcon(ctx, 2, 50); }
  }
  fx = fx.filter(f => f.t-- > 0);
  fx.forEach(f => {
    if (f.k === 'drop') { f.x += f.vx; f.y += f.vy; f.vy += 0.3; P(ctx, f.x, f.y, '#3fa9ff'); }
    else if (f.k === 'bubble') { P(ctx, f.x, f.y - (10 - f.t) / 2, '#ffffff'); P(ctx, f.x + 1, f.y - (10 - f.t) / 2, '#bfe8ff'); }
    else if (f.k === 'puff') { const r = 8 - f.t; [[-r, 0], [r, 0], [0, -r], [0, r]].forEach(([a, b]) => P(ctx, f.x + a, f.y + b, '#c9c9d9')); }
    else if (f.k === 'spark') { P(ctx, f.x, f.y - (6 - f.t), '#ffe14f'); P(ctx, f.x + 2, f.y - (6 - f.t), '#fff'); }
  });
  if (typeof weatherFront === 'function') weatherFront(ctx, p);
  if (typeof psStepCheck === 'function') psStepCheck(p);
  if (wave) { const tw = (now() - wave) / 1200; const wx = Math.round(W - tw * (W + 20)); for (let y = 30; y < H; y++) R(ctx, wx + Math.round(Math.sin(y / 3 + FRAME) * 2), y, 24, 1, y % 4 ? '#3fa9ff' : '#bfe8ff'); if (S.pet.poops.some(q => q.x > wx)) { const n = S.pet.poops.filter(q => q.x > wx).length; S.stats.poops += n; S.pet.poops = S.pet.poops.filter(q => q.x <= wx); } if (tw > 1) { wave = null; mode = 'normal'; S.pet.poops = []; track('poop', {flush: true}); careXP(1); save(); toast('Wusch – alles weggespült!'); renderView(); } }
  if (mode === 'clean' && pointer && cleanState) { const tl = cleanState.tool; drawSpr(ctx, tl === 'schwamm' ? 'sponge' : tl === 'schlauch' ? 'hose' : 'washer', Math.round(pointer.x) - 5, Math.round(pointer.y) - 5, tl === 'schwamm' ? ['#ffcf3f', '#3fb950'] : tl === 'schlauch' ? ['#3fb950', '#c9c9d9', '#7ae0ff'] : ['#ffcf3f', '#3a3a3a', '#7ae0ff']); }
  if (mode === 'poop' && pointer) { if (has('schaufel') && !window._noShovel) drawSpr(ctx, 'shovel', Math.round(pointer.x) - 2, Math.round(pointer.y) - 8, ['#ffcf3f', '#8a5a2a']); else { const hx = Math.round(pointer.x) - 3, hy = Math.round(pointer.y) - 7; ['.k.k.k.', 'kwkwkwk', 'kwwwwwk', 'kwwwwwk', '.kwwwk.', '..kkk..'].forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') R(ctx, hx + i, hy + j, 1, 1, c === 'k' ? OUT : '#ffd8b0'); })); } };
  if (discoOn && p && !p.dead && p.stage > 0) {
    const cols = ['rgba(255,60,160,.2)', 'rgba(60,200,255,.2)', 'rgba(255,220,60,.2)', 'rgba(120,255,120,.18)', 'rgba(180,100,255,.2)'];
    for (let i = 0; i < 4; i++) { const t = FRAME / 6 + i * 1.7; ctx.fillStyle = cols[(i + Math.floor(FRAME / 8)) % cols.length]; ctx.beginPath(); ctx.arc(40 + Math.sin(t) * 30, 34 + Math.cos(t * 1.3) * 16, 10, 0, 7); ctx.fill(); }
    for (let x = 0; x < 80; x += 8) { ctx.fillStyle = cols[((x / 8) + Math.floor(FRAME / 3)) % cols.length]; ctx.fillRect(x, 60, 8, 4); }
    const bx = 40, by = 12; ctx.fillStyle = '#9a9aaa'; ctx.fillRect(bx, 8, 1, 2); for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) if (xx * xx + yy * yy <= 5) { ctx.fillStyle = (xx + yy + FRAME) % 3 === 0 ? '#ffffff' : (xx + yy + FRAME) % 3 === 1 ? '#c9c9d9' : '#8a8aa0'; ctx.fillRect(bx + xx, by + yy, 1, 1); }
    drawSpeakers(ctx);
    if (!anim && FRAME % 6 === 0) anim = {type: 'dance', t0: now(), idle: true};
  }
  if (S.petPause && p && !p.dead && p.stage > 0) { ctx.fillStyle = LCD_MODE ? 'rgba(0,0,0,.25)' : 'rgba(120,180,255,.35)'; ctx.fillRect(0, 8, W, H - 8); const bx = 3, by = 11; ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, 9, 9); ctx.fillStyle = '#1a1030'; ctx.fillRect(bx + 2, by + 2, 2, 5); ctx.fillRect(bx + 5, by + 2, 2, 5); }
  else if (night) { ctx.fillStyle = LCD_MODE ? 'rgba(0,0,0,.45)' : 'rgba(10,6,30,.6)'; ctx.fillRect(0, 8, W, H - 8); } else if (dimBed) { ctx.fillStyle = LCD_MODE ? 'rgba(0,0,0,.2)' : 'rgba(20,12,60,.3)'; ctx.fillRect(0, 8, W, H - 8); }
  if (typeof fwLcdDraw === 'function') fwLcdDraw(ctx); // v3.184 Pixel-Update: Virus-Flackern + Symbol (66-pixel-update.js)
  drawMenuBar(ctx);
  if (typeof pfxTopLayer === 'function') pfxTopLayer(ctx); // Pixel-FX über ALLEM, auch über der Menüleiste (v3.169: Wurm-Blackout)
}
function drawMenuBar(ctx) {
  R(ctx, 0, 0, W, 8, LCD_MODE ? LCD_PAL[3] : '#f6f1ff'); R(ctx, 0, 8, W, 1, LCD_MODE ? LCD_PAL[1] : '#c9b8e8');
  const nd = needs(S.pet);
  MENU.forEach((m, i) => {
    const x = i * 10 + 2, y = 1; const sel = i === menuSel; const hot = nd.includes(m.id) && FRAME % 6 < 3;
    if (sel) R(ctx, i * 10, 0, 10, 8, LCD_MODE ? LCD_PAL[0] : '#1a1030'); // 8 Felder x 10 px = genau W (80): erstes und letztes Icon sitzen bündig am Rand
    const col = sel ? (LCD_MODE ? LCD_PAL[3] : '#ffffff') : hot ? (LCD_MODE ? LCD_PAL[0] : '#ff3d3d') : (LCD_MODE ? LCD_PAL[1] : '#6d5a9a');
    m.g.forEach((row, j) => [...row].forEach((ch, k) => { if (ch === '#') { ctx.fillStyle = col; ctx.fillRect(x + k + 1, y + j + 1, 1, 1); } }));
  });
}
const FONT = {z: ['###', '..#', '.#.', '#..', '###'], Z: ['####', '...#', '..#.', '.#..', '####'], T: ['###', '.#.', '.#.', '.#.', '.#.'], I: ['#', '#', '#', '#', '#'], P: ['##.', '#.#', '##.', '#..', '#..'], '!': ['#', '#', '#', '.', '#'], K: ['#.#', '##.', '#..', '##.', '#.#'], R: ['##.', '#.#', '##.', '#.#', '#.#'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], O: ['.#.', '#.#', '#.#', '#.#', '.#.']};
function drawPartyHat(ctx, x, top, at, party) {
  const tx = x + 1, ty = top - 8; // Spitzhut, gestreift
  for (let r = 0; r < 7; r++) { const w = Math.floor(r / 2); for (let k = -w; k <= w; k++) P(ctx, tx + k, ty + r, (r + k + 9) % 3 === 0 ? '#ffe14f' : '#ff5ca8'); }
  P(ctx, tx - 4, ty + 7, '#1a1030'); for (let k = -3; k <= 3; k++) P(ctx, tx + k, ty + 7, '#5ce1e6');
  const pp = FRAME % 4 < 2; P(ctx, tx, ty - 1, '#fff'); P(ctx, tx + (pp ? 1 : -1), ty - 2, '#fff'); P(ctx, tx - 1, ty - 1, '#ffe14f');
  if (party) { const bx = x + 16, by = 12 + Math.round(Math.sin(at * 3) * 2); R(ctx, bx - 2, by - 3, 5, 6, '#ff5ca8'); R(ctx, bx - 1, by - 4, 3, 8, '#ff5ca8'); P(ctx, bx - 1, by - 2, '#ffc0e0'); P(ctx, bx, by + 4, '#c8357f'); for (let i = 5; i < 14; i++) P(ctx, bx + (i % 4 < 2 ? 0 : 1), by + i, '#e8e8f0'); }
}
function txt(ctx, s, x, y, c) { ctx.fillStyle = C(c); let cx = x; for (const ch of s) { const g = FONT[ch]; if (!g) { cx += 3; continue; } g.forEach((row, j) => [...row].forEach((v, k) => { if (v === '#') ctx.fillRect(cx + k, y + j, 1, 1); })); cx += g[0].length + 1; } }
function drawMiniHeart(ctx, x, y) { [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]].forEach(([a, b]) => P(ctx, x + a, y + b, '#ff3d6d')); }
function drawSkull(ctx, x, y) { const b = new PixBuf(); b.ell(0, 0, 2, 2, '#ffffff'); b.rect(-1, 2, 3, 1, '#ffffff'); b.outline(OUT); b.set(-1, 0, OUT); b.set(1, 0, OUT); b.draw(ctx, x, y); }
function activeEvent(k = dkey()) { const md = k.slice(5); return EVENTS.find(e => e.from <= e.to ? (md >= e.from && md <= e.to) : (md >= e.from || md <= e.to)) || null; }

