/* ================= ARENA-KAMPF (v3.290) =================
 * Ablauf: Arena-Bild oben antippen → Boss-Auswahl („Pixelmon vs. Boss“) → Vollbild-Kampf ohne Buttons
 * (nur eine unsichtbare Fläche oben links zum Verlassen). Die beiden Monster greifen sich abwechselnd mit
 * den Zerstörungs-Animationen an (Messer, Energiewelle, Blitz, Feuer, Bombe, Wasser) – gezeichnet mit den
 * vorhandenen czKnife/czBeam/czBolt/czFlame/czBucket/czOrb aus 65-welt-zerstoerung.js.
 * NEU: Wenn im Arena-Reiter eine Zerstörung läuft (Battle Controller / Chaos), erwachen die dargestellten Bosse
 * zum Leben und greifen an. Das Pixelmonster nimmt KEINEN Schaden, kontert, und der zuschauende Arena-Pixelmonster
 * wird lebendig, schaut erschrocken, fasst Mut und führt den finalen Schlag aus (3-6 Attacken).
 * Alle Pixelmonster in der Welt erleben alle Attacken – sie sind EINE Welt. */
let _ak = null;
const AK_CFG = {
  messer: {dur: 1500, imp: .58, dmg: 1},
  energie: {dur: 1600, imp: .46, dmg: 1.3},
  blitz: {dur: 1300, imp: .3, dmg: 1.1},
  feuer: {dur: 1600, imp: .55, dmg: 1.1},
  bombe: {dur: 1600, imp: .5, dmg: 1.5},
  wasser: {dur: 1700, imp: .45, dmg: .8}
};
const AK_KINDS = Object.keys(AK_CFG);
const akFoes = () => S.foes.filter(f => !f.addict && !f.defeated);
const akCl = x => Math.max(0, Math.min(1, x));

/* ---------- Arena-Bild im Reiter als Zerstörungs-Ziel registrieren ---------- */
function akRegisterArenaTarget() {
  const ring = document.querySelector('.ringwrap');
  if (!ring) return;
  // Das Ring-Bild als czTarget markieren, damit die Zerstörung es angreift
  ring.dataset.czTarget = 'arena-boss';
  ring.dataset.czArenaBoss = ring.dataset.foe || '';
  // Auch das Pixelmonster-Bild in der Arena als Ziel
  const petImg = ring.querySelector('.petimg, canvas, img');
  if (petImg) petImg.dataset.czTarget = 'arena-pet';
}

/* ---------- Zerstörung im Arena-Reiter: Boss-Erwachen triggern ---------- */
function akOnDestructionStart() {
  if (S.ui.tab !== 'arena') return;
  akRegisterArenaTarget();
  // Signal an Battle Pilot, dass Arena-Angriff startet
  if (typeof bcArenaCheckStart === 'function') {
    const C = typeof _cz !== 'undefined' ? _cz : null;
    if (C) bcArenaCheckStart(C, performance.now());
  }
}

/* Tippen aufs Arena-Bild oben (ein einziger Listener – die Ansicht wird oft neu gezeichnet) */
document.addEventListener('click', e => {
  try { const w = e.target && e.target.closest && e.target.closest('.ringwrap'); if (w && !_ak && S && S.ui && S.ui.tab === 'arena') akOpen(); }
  catch (err) { logErr('45:akclick', err); }
});

function akOpen() {
  const p = S.pet, L = akFoes();
  if (!L.length) { toast('Noch kein Boss im Ring – lege unten einen Gewohnheits-Boss an.'); return; }
  if (S.trip || !p || p.stage < 1 || p.dead) { toast('Dein Pixelmonster ist gerade nicht kampfbereit.'); return; }
  const ov = document.createElement('div'); ov.id = 'akov'; document.body.appendChild(ov);
  _ak = {ov, sel: L[0].id, raf: 0, mode: 'pick'}; akPick();
}
function akClose() {
  const A = _ak; if (!A) return; cancelAnimationFrame(A.raf);
  if (A.rs) window.removeEventListener('resize', A.rs);
  A.ov.remove(); _ak = null; bgMusic();
}

/* ---- Schritt 1: Auswahl – klassisches „Pixelmon vs. Boss“-Bild ---- */
function akPick() {
  const A = _ak, L = akFoes(); if (!L.length) { akClose(); return; }
  const f = L.find(x => x.id === A.sel) || L[0]; A.sel = f.id; A.mode = 'pick'; cancelAnimationFrame(A.raf);
  A.ov.className = 'akov akpick';
  A.ov.innerHTML = `<button class="akx" id="akx" aria-label="Zurück"></button><b class="px aktit">WÄHLE DEINEN GEGNER</b><canvas id="akpv" width="320" height="256"></canvas>`
    + `<div class="akname px">${esc(f.name)}${f.lvl > 1 ? ' Lv.' + f.lvl : ''}</div><div class="aktiles">${L.map(x => `<button class="aktile ${x.id === f.id ? 'on' : ''}" data-ak="${x.id}"><canvas width="48" height="48"></canvas><small>${esc(x.name)}</small></button>`).join('')}</div>`
    + `<button class="btn pri akgo" id="akgo">KAMPF!</button>`;
  A.ov.querySelectorAll('.aktile').forEach((b, i) => { const cx = b.querySelector('canvas').getContext('2d'); cx.imageSmoothingEnabled = false; cx.drawImage(foeThumb(L[i].look, 48), 0, 0); b.onclick = () => { A.sel = b.dataset.ak; sfx('sel'); akPick(); }; });
  document.getElementById('akx').onclick = akClose;
  document.getElementById('akgo').onclick = () => { sfx('boss'); akFight(f); };
  let fr = 0; const loop = () => { if (!_ak || _ak.mode !== 'pick') return; fr++; const cv = document.getElementById('akpv'); if (!cv) return; try { drawFoeScene(cv, f, Math.floor(fr / 8), {}); } catch (e) { logErr('45:akpv', e); return; } A.raf = requestAnimationFrame(loop); };
  loop();
}

/* ---- Schritt 2: Vollbild-Arena ---- */
function akFight(f) {
  const A = _ak; cancelAnimationFrame(A.raf); A.mode = 'fight'; A.foe = f;
  A.ov.className = 'akov akfight';
  A.ov.innerHTML = '<canvas id="akcv"></canvas><button class="akexit" id="akexit" aria-label="Arena verlassen"></button>';
  document.getElementById('akexit').onclick = akClose;
  A.cv = document.getElementById('akcv'); A.g = A.cv.getContext('2d'); A.off = document.createElement('canvas'); A.c = A.off.getContext('2d');
  A.rs = () => akSize(); window.addEventListener('resize', A.rs); akSize(); akReset(0);
  playMusic('battle'); A.raf = requestAnimationFrame(akFrame);
}
function akSize() {
  const A = _ak; if (!A || !A.cv) return;
  const w = innerWidth, h = innerHeight, s = Math.max(3, Math.round(Math.min(w, h) / 85));
  const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)'; document.body.appendChild(pr); const st = pr.offsetHeight; pr.remove();
  A.sat = st; A.cv.width = w; A.cv.height = h; A.s = s; A.LW = Math.ceil(w / s); A.LH = Math.ceil(h / s); A.off.width = A.LW; A.off.height = A.LH;
  A.floorY = Math.round(A.LH * .66); A.hudY = Math.ceil((st + 72) / s);
  const sep = Math.min(A.LW * .5, 70); A.px = Math.round(A.LW / 2 - sep / 2); A.bx = Math.round(A.LW / 2 + sep / 2);
  A.crowd = null;
}
function akReset(ts) { const A = _ak; A.hp = {pet: 100, boss: 100}; A.turn = null; A.over = null; A.hurt = null; A.shake = 0; A.fx = []; A.who = 'pet'; A.next = ts + 900; A.last = ''; }
const akPos = (A, who) => ({x: (who === 'pet' ? A.px : A.bx) * A.s, y: (A.floorY - 16) * A.s});

function akFrame(ts) {
  const A = _ak; if (!A || A.mode !== 'fight') return;
  A.raf = requestAnimationFrame(akFrame);
  const old = LCD_MODE; LCD_MODE = false;
  try { akStep(A, ts); akDraw(A, ts); } catch (e) { logErr('45:akframe', e); LCD_MODE = old; akClose(); return; }
  LCD_MODE = old;
}

/* Kampflogik: abwechselnd angreifen, Treffer, K.O., danach Revanche in Dauerschleife */
function akStep(A, ts) {
  if (!A.t0) { A.t0 = ts; A.next = ts + 900; }
  if (A.over) { if (ts - A.over.t0 > 3300) akReset(ts); return; }
  if (!A.turn && ts >= A.next) {
    let k; do { k = AK_KINDS[Math.floor(Math.random() * AK_KINDS.length)]; } while (k === A.last); A.last = k;
    A.turn = Object.assign({who: A.who, kind: k, t0: ts, hit: false}, AK_CFG[k]);
  }
  const T = A.turn; if (!T) return; const p = (ts - T.t0) / T.dur;
  if (!T.hit && p >= T.imp) { T.hit = true; akHit(A, T, ts); }
  if (p >= 1) {
    const def = T.who === 'pet' ? 'boss' : 'pet'; A.turn = null; A.who = def === 'pet' ? 'pet' : 'boss'; A.next = ts + 650;
    if (A.hp[def] <= 0) { A.over = {t0: ts, win: T.who}; sfx(T.who === 'pet' ? 'ok' : 'boss'); }
  }
}
function akHit(A, T, ts) {
  const def = T.who === 'pet' ? 'boss' : 'pet', dmg = Math.round((T.who === 'pet' ? rint(9, 18) : rint(6, 14)) * T.dmg);
  A.hp[def] = Math.max(0, A.hp[def] - dmg); A.hurt = {who: def, t0: ts}; A.shake = ts + (T.kind === 'bombe' ? 480 : 260); sfx('hit');
  const D = akPos(A, def); A.fx.push({x: D.x, y: D.y - A.s * 16, t0: ts, txt: '-' + dmg, col: def === 'boss' ? '#ffe14f' : '#ff6a6a'});
}

/* ---- Zeichnen ---- */
function akDraw(A, ts) {
  const c = A.c, LW = A.LW, LH = A.LH, fl = A.floorY, s = A.s, p = S.pet, f = A.foe, fi = Math.floor(ts / 170);
  akBg(A, c, ts);
  const T = A.turn, over = A.over, hurt = A.hurt && ts - A.hurt.t0 < 420 ? A.hurt : null;
  const petDead = over && over.win === 'boss', bossDead = over && over.win === 'pet';
  // Schatten
  c.fillStyle = 'rgba(0,0,0,.32)'; [A.px, A.bx].forEach(x => c.fillRect(x - 12, fl - 1, 24, 2));
  // Anlauf des Angreifers und Rückstoß des Getroffenen (in Pixel)
  const off = who => { let o = 0; if (T && T.who === who) o += Math.sin(akCl((ts - T.t0) / (T.dur * .3)) * Math.PI) * 4 * (who === 'pet' ? 1 : -1); if (hurt && hurt.who === who) o += Math.max(0, 1 - (ts - hurt.t0) / 320) * 4 * (who === 'pet' ? -1 : 1); return o; };
  const blink = who => hurt && hurt.who === who && Math.floor(ts / 60) % 2 === 0;
  // Boss
  const bk = fi + (bossDead ? 'd' : ''); if (A.bk !== bk) { A.bk = bk; A.bb = buildFoe(f.look, fi, !!bossDead); }
  if (!blink('boss')) { const bx = Math.round(A.bx + off('boss')), by = fl - 24 + (bossDead ? 7 : (fi % 8 < 4 ? 0 : 1)); A.bb.b.draw(c, bx, by); A.bb.face.draw(c, bx, by); }
  // Pixelmonster
  const mood = petDead ? 'dead' : ((T && T.who === 'pet') || (over && over.win === 'pet') ? 'happy' : (hurt && hurt.who === 'pet' ? 'sad' : 'idle'));
  const pk = fi + mood; if (A.pk !== pk) { A.pk = pk; A.pm = buildMonster(p.line, Math.min(p.stage, 6), {mood, shiny: p.shiny, frame: fi, look: p.look}); }
  if (!blink('pet')) { const jump = over && over.win === 'pet' ? -Math.abs(Math.sin(ts / 150)) * 4 : (petDead ? 3 : 0); drawPet(c, A.pm, Math.round(A.px + off('pet')), Math.round(fl - A.pm.geo.bottom + jump), p.equip, fi); }
  // Lebensbalken
  const bw = Math.min(60, Math.floor(LW / 2 - 8)), hy = A.hudY, bar = (x, hp, rev) => { R(c, x - 1, hy - 1, bw + 2, 6, '#000'); R(c, x, hy, bw, 4, '#3a2a50'); const w = Math.round(bw * hp / 100), col = hp > 50 ? '#3fff7a' : hp > 25 ? '#ffd23f' : '#ff3d3d'; R(c, rev ? x + bw - w : x, hy, w, 4, col); };
  bar(4, A.hp.pet, false); bar(LW - 4 - bw, A.hp.boss, true);
  // auf den Bildschirm skalieren (mit Wackeln)
  const g = A.g; g.imageSmoothingEnabled = false; g.fillStyle = '#000'; g.fillRect(0, 0, A.cv.width, A.cv.height);
  let sx = 0, sy = 0; if (ts < A.shake) { const k = Math.min(1, (A.shake - ts) / 260); sx = czR(-5, 5) * k; sy = czR(-4, 4) * k; }
  g.drawImage(A.off, 0, 0, LW, LH, sx, sy, LW * s, LH * s);
  if (T) akAtk(A, g, T, ts);
  akText(A, g, ts, over);
}
function akBg(A, c, ts) {
  const LW = A.LW, LH = A.LH, fl = A.floorY, f = Math.floor(ts / 140);
  const gr = c.createLinearGradient(0, 0, 0, fl); gr.addColorStop(0, '#120a24'); gr.addColorStop(1, '#2a1650'); c.fillStyle = gr; c.fillRect(0, 0, LW, LH);
  // Publikum (Reihen oben)
  const col = ['#ff7ab8', '#5ce1e6', '#ffd23f', '#9b5cff', '#58d26b', '#ff8a3d', '#c9c9d9'], top = Math.round(A.hudY + 12);
  for (let row = 0; row < 4; row++) for (let i = 0; i < Math.ceil(LW / 6) + 1; i++) {
    const x = i * 6 + (row % 2) * 3 - 2, bob = ((i * 7 + row * 3 + Math.floor(f / 2)) % 9 === 0) ? -2 : 0, y = top + row * 8 + bob, cc = col[(i * 3 + row * 5) % col.length];
    if (y > fl - 44) continue; R(c, x, y, 4, 4, row === 3 ? cc : shade(cc, -.4 + row * .1)); R(c, x, y + 4, 4, 4, '#1a1030');
  }
  // Scheinwerfer
  c.globalAlpha = .13; c.fillStyle = '#fff6c8';
  [LW * .25, LW * .75].forEach(sx => { c.beginPath(); c.moveTo(sx - 3, 0); c.lineTo(sx + 3, 0); c.lineTo(sx + 30 + Math.sin(ts / 900) * 8, fl); c.lineTo(sx - 30 + Math.sin(ts / 900) * 8, fl); c.fill(); }); c.globalAlpha = 1;
  // Ringboden + Rand
  R(c, 0, fl - 2, LW, LH - fl + 2, '#3d6fd8'); R(c, 0, fl - 2, LW, 2, '#6a94f0');
  for (let y = fl + 4; y < fl + 30; y += 8) for (let x = ((y / 8) % 2) * 6; x < LW; x += 12) R(c, x, y, 6, 1, '#4a7ce4');
  const ay = fl + 30; R(c, 0, ay, LW, LH - ay, '#d62d4f'); R(c, 0, ay, LW, 2, '#ff5a76'); R(c, 0, ay + 12, LW, 2, '#8a1028');
  for (let x = 6; x < LW - 8; x += 16) R(c, x, ay + 5, 8, 3, (x / 16) % 2 ? '#ffd23f' : '#ffffff');
  // Ringseile + Pfosten hinter den Monstern
  [[6, '#ff3d3d'], [-1, '#ffffff'], [-8, '#3d8bff']].forEach(([dy, cl]) => { R(c, 4, fl - 24 + dy, LW - 8, 1, cl); R(c, 4, fl - 23 + dy, LW - 8, 1, shade(cl, -.4)); });
  [3, LW - 7].forEach(x => { R(c, x, fl - 40, 4, 44, '#c9c9d9'); R(c, x, fl - 40, 4, 3, '#ff5a76'); });
}
function akText(A, g, ts, over) {
  const s = A.s, w = A.cv.width, h = A.cv.height, fs = Math.max(8, Math.round(s * 2.2)), f = A.foe, p = S.pet;
  g.save(); g.textBaseline = 'top'; g.font = `${fs}px 'Press Start 2P', monospace`;
  const bw = Math.min(60, Math.floor(A.LW / 2 - 8)) * s, y = (A.hudY + 6) * s;
  g.fillStyle = '#000'; g.fillText(String(p.name || 'PIXELMON').toUpperCase().slice(0, 10), 4 * s + 2, y + 2); g.fillText(String(f.name).toUpperCase().slice(0, 10), w - 4 * s - bw + 2, y + 2);
  g.fillStyle = '#fff'; g.fillText(String(p.name || 'PIXELMON').toUpperCase().slice(0, 10), 4 * s, y); g.fillText(String(f.name).toUpperCase().slice(0, 10), w - 4 * s - bw, y);
  // schwach sichtbarer Hinweis auf die unsichtbare Verlassen-Fläche
  g.globalAlpha = .22; g.fillStyle = '#fff'; g.font = `${Math.round(s * 3)}px 'Press Start 2P', monospace`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('✕', 32, 32 + A.sat); g.globalAlpha = 1;
  // Schadenszahlen
  g.textAlign = 'center'; g.textBaseline = 'middle'; A.fx = A.fx.filter(q => ts - q.t0 < 900);
  A.fx.forEach(q => { const k = (ts - q.t0) / 900; g.globalAlpha = 1 - k * k; g.font = `${Math.round(s * 4)}px 'Press Start 2P', monospace`; g.fillStyle = '#000'; g.fillText(q.txt, q.x + 3, q.y - k * s * 14 + 3); g.fillStyle = q.col; g.fillText(q.txt, q.x, q.y - k * s * 14); }); g.globalAlpha = 1;
  if (over) { const k = akCl((ts - over.t0) / 300), win = over.win === 'pet'; g.font = `${Math.round(s * 7 * (.6 + .4 * k))}px 'Press Start 2P', monospace`; g.fillStyle = '#000'; g.fillText(win ? 'SIEG!' : 'K.O.', w / 2 + 4, h * .3 + 4); g.fillStyle = win ? '#ffd23f' : '#ff3d3d'; g.fillText(win ? 'SIEG!' : 'K.O.', w / 2, h * .3); }
  g.restore();
}

/* Angriffe: eigene Abläufe, aber mit den Zeichen-Helfern der Zerstörung */
function akAtk(A, g, T, ts) {
  const p = (ts - T.t0) / T.dur, dir = T.who === 'pet' ? 1 : -1, s = A.s, F = akPos(A, T.who), D = akPos(A, T.who === 'pet' ? 'boss' : 'pet'), ease = x => x * x * (3 - 2 * x);
  g.save();
  switch (T.kind) {
    case 'messer':
      for (let i = 0; i < 3; i++) { const k = akCl((p - .12 - i * .07) / .46); if (k <= 0 || k >= 1) continue; czKnife(g, F.x + (D.x - F.x) * k, F.y + (D.y - F.y) * k - Math.sin(k * Math.PI) * s * 9 + (i - 1) * s * 3, k * Math.PI * 6 * dir + (dir < 0 ? Math.PI : 0), s * 7); }
      break;
    case 'energie': {
      const ox = F.x + dir * s * 10;
      if (p < .4) czOrb(g, ox, F.y, s * (1 + akCl((p - .05) / .35) * 3), ts / 1000);
      else if (p < .86) czBeam(g, {x: ox, y: F.y, dir, w: s * 3.2 * akCl((p - .4) / .08) * akCl((.86 - p) / .1) + 1}, ts);
      break; }
    case 'blitz':
      if (p < .2) czOrb(g, F.x, F.y - s * 14, s * 2 * akCl(p / .2), ts / 1000);
      if (p > .15 && p < .75) { g.fillStyle = `rgba(255,255,255,${.2 * Math.max(0, 1 - (p - .15) / .2)})`; g.fillRect(0, 0, A.cv.width, A.cv.height); if (Math.floor(ts / 70) % 3 !== 2) czBolt(g, D.x + czR(-10, 10), 0, D.x, D.y - s * 6); }
      break;
    case 'feuer':
      for (let j = 0; j < 3; j++) { const k = akCl((p - .12 - j * .07) / .4); if (k > 0 && k < 1) czFlame(g, F.x + (D.x - F.x) * k, F.y + (D.y - F.y) * k - Math.sin(k * Math.PI) * s * 4, s * (3 + k * 3), .95); }
      if (p > .55 && p < .95) { const a = akCl((.95 - p) / .3); for (let j = 0; j < 4; j++) czFlame(g, D.x + (j - 1.5) * s * 5 + czR(-2, 2), D.y + s * 10, s * (5 + (j % 2) * 2) * (.8 + .2 * Math.sin(ts / 60 + j)), a); }
      break;
    case 'bombe':
      if (p < .5) { const k = p / .5, x = F.x + (D.x - F.x) * k, y = F.y + (D.y - F.y) * k - Math.sin(k * Math.PI) * s * 20;
        g.fillStyle = '#1a1030'; g.beginPath(); g.arc(x, y, s * 3.2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#6a5a90'; g.fillRect(x - s * 1.5, y - s * 1.8, s, s); czFlame(g, x + s * 2, y - s * 4, s * 1.4, 1);
      } else if (p < .92) { const e = akCl((p - .5) / .42); g.fillStyle = `rgba(255,255,255,${.35 * (1 - e)})`; g.fillRect(0, 0, A.cv.width, A.cv.height);
        czFlame(g, D.x, D.y + s * 6, s * (7 + e * 14), 1 - e * .6); czFlame(g, D.x - s * 6, D.y + s * 8, s * (4 + e * 8), 1 - e * .7); czFlame(g, D.x + s * 6, D.y + s * 8, s * (4 + e * 8), 1 - e * .7);
        g.strokeStyle = `rgba(255,255,255,${1 - e})`; g.lineWidth = 3; g.beginPath(); g.arc(D.x, D.y, s * (4 + e * 26), 0, Math.PI * 2); g.stroke(); }
      break;
    case 'wasser': {
      const bx = D.x, by = D.y - s * 30, e = akCl((p - .08) / .2) * akCl((.92 - p) / .1);
      if (e > 0) { g.globalAlpha = e; czBucket(g, bx, by, -ease(akCl((p - .25) / .2)) * 1.1, s * 4.5); g.globalAlpha = 1; }
      if (p > .35 && p < .88) { g.fillStyle = '#9fdcff'; for (let i = 0; i < 22; i++) { const ph = (ts / 520 + i * .137) % 1; g.fillRect(bx + Math.sin(i * 7) * s * 5 + s * 4, by + s * 4 + ph * (D.y - by + s * 14), 3, 7); } }
      if (p > .45 && p < .95) { g.fillStyle = 'rgba(90,184,255,.5)'; g.beginPath(); g.ellipse(D.x, D.y + s * 12, s * (4 + akCl((p - .45) / .3) * 9), s * 2, 0, 0, Math.PI * 2); g.fill(); }
      break; }
  }
  g.restore();
}

/* ---- NEU: Arena-Zerstörungs-Integration (wird vom Battle Pilot aufgerufen) ---- */
// Wird aufgerufen, wenn eine Zerstörungs-Aktion im Arena-Reiter ausgeführt wird
function akDestructionAct(id, ts) {
  if (!_ak || _ak.mode !== 'fight') return; // Nur im Vollbild-Kampf
  // Die Zerstörung "triggert" einen Konter im Arena-Kampf
  const A = _ak;
  if (!A.turn && ts >= A.next) {
    // Sofortiger Konter des Pixelmonsters
    const counterKinds = ['messer', 'energie', 'blitz', 'feuer'];
    const kind = counterKinds[Math.floor(Math.random() * counterKinds.length)];
    A.turn = Object.assign({who: 'pet', kind, t0: ts, hit: false}, AK_CFG[kind]);
    A.who = 'boss'; // Nächster wäre Boss, aber Pixelmonster kontert sofort
    bcSay('⚡ ' + (S.pet.name || 'Pixelmonster') + ' kontert mit ' + kind + '!', 1500);
  }
}

// Weltweiter Puls für alle Pixelmonster (visuelles Feedback)
function akWorldPulse(type) {
  document.querySelectorAll('.device, #walkcv, .ringwrap').forEach(el => {
    if (type === 'attack') {
      el.style.animation = 'akWorldPulse .3s ease-out';
      setTimeout(() => el.style.animation = '', 300);
    } else if (type === 'victory') {
      el.style.animation = 'akWorldVictory .6s ease-out';
      setTimeout(() => el.style.animation = '', 600);
    }
  });
}

// CSS für Welt-Puls (einmalig injizieren)
if (typeof document !== 'undefined' && !document.getElementById('ak-world-pulse-css')) {
  const st = document.createElement('style');
  st.id = 'ak-world-pulse-css';
  st.textContent = `
@keyframes akWorldPulse {
  0% { filter: brightness(1) hue-rotate(0deg); }
  50% { filter: brightness(1.3) hue-rotate(30deg); transform: scale(1.02); }
  100% { filter: brightness(1) hue-rotate(0deg); }
}
@keyframes akWorldVictory {
  0% { filter: brightness(1); }
  25% { filter: brightness(1.4) saturate(2) hue-rotate(60deg); transform: scale(1.05); }
  50% { filter: brightness(1.2) saturate(1.5) hue-rotate(-30deg); }
  100% { filter: brightness(1); }
}
`;
  document.head.appendChild(st);
}

// Export für Battle Pilot
if (typeof window !== 'undefined') {
  window.akDestructionAct = akDestructionAct;
  window.akWorldPulse = akWorldPulse;
  window.akOnDestructionStart = akOnDestructionStart;
  window.akRegisterArenaTarget = akRegisterArenaTarget;
}