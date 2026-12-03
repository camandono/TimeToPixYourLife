/* ================= BATTLE PILOT (v3.290) – was die Tasten des Battle Controllers bewirken =================
   Gegenstück zu 65-welt-battle-controller.js (Oberfläche + Eingabe). Hier steht die Spiel-Logik, jeweils ein kleiner Baustein:
   - LAUFEN  bcDrive: linker Stick setzt das Lauf-Ziel (o.tx) auf der aktuellen Fläche; Tempo = Ausschlag (o.pilotMag, walkUpdate).
             Am Rand (oder vor einem Hindernis) weiterschieben = zur nächsten Fläche in dieser Richtung springen; gibt es keine,
             tritt es nach kurzem Zögern über die Kante und fällt.
   - SPRINGEN bcHop(vx, vy): wählt die beste Fläche in dieser Richtung (Kegel ±58°) und nimmt den passenden Weg der Magischen Tür –
             Sprung (walkJump), Sprungfeder (walkSpringGo) oder Enterhaken (walkRopeGo) nach oben, bei tiefem Sprung/Sturz der Fallschirm
             (walkChute, mit o.pilot immer). Steuerkreuz = genau eine Richtung, Stick = ruckartig geschnippt. Eingaben in der Luft werden 0,7 s gemerkt.
   - DRÜCKEN bcPush: löst den echten Knopf aus, auf dem es steht (el.click()) – man bedient die App also mit dem Pixelmonster.
   - ZIELEN  Fadenkreuz (_bc.aim) mit dem rechten Stick; Ziel = kleinstes Zerstörungs-Ziel (czTargets) unter dem Kreuz, sonst knapp daneben (28 px).
             LT/RT springen in Leserichtung von Ziel zu Ziel. Eigene Leinwand #bcaim (Zielkasten, Schild, Linie zum Pixelmonster).
   - FEUERN  bcFire: jede Betätigung = EIN Befehl {id, el, aim} an eine LIVE-SITZUNG der Zerstörung (czStart opt.live, czNextAct, 65-welt-zerstoerung.js).
             Der Schaden bleibt stehen, bis B gedrückt wird, der Bildschirm gescrollt/angetippt wird oder CZ_CFG.liveIdleMs ohne Befehl vergehen. */
const BC_DIRS = { UP: [0, -1], DOWN: [0, 1], LEFT: [-1, 0], RIGHT: [1, 0] };
const BC_PUSH = 'button, [role="button"], .btn, .chip, .tool, .bigbtn, .act, .xpbtn, .mt, .mhq-t, .shopit, .pill, [data-dp]';
const BC_NAMES = [['#nav button', 'Reiter'], ['.qcard', 'Quest'], ['.shopit', 'Shop-Item'], ['.stcard', 'Karte'], ['.gamecard', 'Spiel'], ['.catsec', 'Kategorie'], ['.chip', 'Chip'], ['.pill', 'Pille'], ['.banner', 'Banner'], ['.tool', 'Werkzeug'], ['.bigbtn', 'Knopf'], ['.btn', 'Knopf'], ['.item', 'Eintrag'], ['.panel', 'Panel'], ['.device', 'Konsole']];
function bcPet() { return typeof walkOut === 'function' && walkOut() ? _wk.o : null; }
function bcCanAct(o) { return !!(o && !o.hidden && o.plat && ['stand', 'walk'].includes(o.st) && !(typeof _cz !== 'undefined' && _cz) && !(o.modal && !o.plat.mod)); }
const bcGapX = (pl, q) => q.x1 > pl.x2 ? q.x1 - pl.x2 : q.x2 < pl.x1 ? pl.x1 - q.x2 : 0;

/* ---------- Laufen (linker Stick) ---------- */
function bcDrive(o, ts) {
  const L = _bc.L, mag = Math.hypot(L.x, L.y), pl = o.plat;
  if (!bcCanAct(o)) {
    o.pilotMag = 0; if (mag < .55) _bc.flick = false;
    if (typeof _cz !== 'undefined' && _cz && _cz.live && mag > .5 && ts > (_bc.busyAt || 0)) { _bc.busyAt = ts + 4500; bcSay('Im Kampf – B macht alles heil, dann läufst du wieder.'); }
    return;
  }
  if (mag < BC.dead) { _bc.flick = false; _bc.edgeT = 0; o.pilotMag = 0; if (o.pilotGo) { o.pilotGo = false; o.tx = null; o.wv = 0; } return; }
  if (mag > .85 && Math.abs(L.y) > .45 && !_bc.flick) { _bc.flick = true; return bcHop(L.x, L.y); }   // ruckartig geschnippt = Sprung in diese Richtung
  if (mag < .55) _bc.flick = false;
  const ax = L.x; o.pilotMag = clamp((Math.abs(ax) - BC.dead) / (1 - BC.dead), 0, 1);
  if (Math.abs(ax) < .2) { if (o.pilotGo) { o.pilotGo = false; o.tx = null; o.wv = 0; } return; }
  o.act = null; o.after = null; o.afterAct = null; o.idleUntil = ts + 300;
  const dir = Math.sign(ax), lo = Math.min(o.m * .6, pl.w / 2), hi = Math.max(pl.w - o.m * .6, pl.w / 2), next = o.off0 + dir * 22;
  if (next >= lo && next <= hi && walkPathOk(o, pl, o.off0, next)) { _bc.edgeT = 0; o.tx = next; o.pilotGo = true; return; }
  o.tx = null; o.pilotGo = false; o.wv = 0;   // Kante oder Hindernis
  if (Math.abs(ax) < .55) return;
  if (ts > _bc.hopAt && bcHop(dir, 0, true)) return;   // es gibt eine Fläche in dieser Richtung → hinüber
  if (!_bc.edgeT) _bc.edgeT = ts;
  if (ts - _bc.edgeT > 450 && o.off0 + dir * 2 > hi - 1 | o.off0 + dir * 2 < lo + 1) bcStepOff(o, dir);   // sonst: nach kurzem Zögern über die Kante
}
function bcStepOff(o, dir) {   // über die Kante laufen und fallen – gibt es unten keine Fläche, bleibt es stehen
  const pl = o.plat, x = pl.x1 + o.off0 + dir * 8; _bc.edgeT = 0;
  if (!o.plats.some(q => q !== pl && x >= q.x1 - 4 && x <= q.x2 + 4 && q.y > o.y + 1)) return;
  walkSet(o, 'fall', { x, vy: 0, fallChk: 0 }); o.dir = dir; S.stats.bcFalls = (S.stats.bcFalls || 0) + 1;
}

/* ---------- Springen (Steuerkreuz / Stick geschnippt / Rand) ---------- */
function bcPickSurface(o, vx, vy) {
  const pl = o.plat, n = Math.hypot(vx, vy) || 1, ux = vx / n, uy = vy / n; let best = null, bs = 1e9;
  o.plats.forEach(q => {
    if (q === pl || q.key === pl.key || walkSpot(o, q, q.w / 2) == null) return;
    const px = clamp(o.x, q.x1, q.x2), dx = px - o.x, dy = walkSY(q, px) - o.y, par = dx * ux + dy * uy;
    if (par < 6) return; const perp = Math.abs(dx * uy - dy * ux); if (perp > par * 1.6 + 40) return;   // Kegel ±58° (+ etwas Spielraum)
    const sc = par + perp * 1.6; if (sc < bs) { bs = sc; best = q; }
  });
  return best;
}
function bcHop(vx, vy, quiet) {
  const o = bcPet(); if (!o) return bcNoPet();
  const ts = performance.now(); if (!bcCanAct(o)) { _bc.hopQ = { vx, vy, t: ts }; return false; }   // in der Luft/im Kampf: kurz merken
  const q = bcPickSurface(o, vx, vy); _bc.hopAt = ts + BC.hopCool;
  if (!q) { if (!quiet) { sfx('no'); bcSay('Da ist nichts zum Draufspringen.'); walkAct(o, 'look', ts, 'q'); } return false; }
  return bcJumpTo(o, q, ts, quiet);
}
function bcJumpTo(o, q, ts, quiet) {
  const pl = o.plat, up = pl.y - q.y, gap = bcGapX(pl, q), R = walkReach(o).filter(c => c.q === q), hop = R.find(c => !c.rope && !c.spring), spr = R.find(c => c.spring), rope = R.find(c => c.rope);
  o.tx = null; o.act = null; o.pilotGo = false; o.pilotMag = 0;
  if (hop || (up <= 0 && gap <= WALK_CFG.springGap)) walkJump(o, q, ts);   // tiefer/gleich hoch: jeder Weg bis zur Federweite – tief = Fallschirm
  else if (spr) walkSpringGo(o, q, ts);
  else if (rope) walkRopeGo(o, q, ts);
  else { if (!quiet) { sfx('no'); bcSay(up > 0 ? 'Zu hoch – such dir eine Fläche dazwischen.' : 'Zu weit weg.'); walkAct(o, 'look', ts, 'excl'); } return false; }
  S.stats.bcHops = (S.stats.bcHops || 0) + 1; return true;
}

/* ---------- Drücken (X) ---------- */
function bcPush() {
  const o = bcPet(); if (!o) return bcNoPet(); const q = o.plat, el = q && q.el;
  if (!bcCanAct(o) || !el || !el.isConnected) { sfx('no'); return bcSay('Erst landen – dann drücken.'); }
  if (!el.matches(BC_PUSH)) { sfx('no'); walkAct(o, 'look', performance.now(), 'q'); return bcSay('Hier gibt es nichts zu drücken. Stell dich auf einen Knopf.'); }
  walkBoing(el); walkPuff(o, o.x, o.y - 2, 5, ['#ffffff', '#ffe14f']); sfx('sel'); S.stats.bcPush = (S.stats.bcPush || 0) + 1;
  const nm = bcName(el); try { el.click(); } catch (e) { logErr('bc:push', e); } bcSay('👆 ' + nm);
}
function bcName(el) {
  const hit = BC_NAMES.find(([s]) => el.matches(s)); let t = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim(); if (t.length > 14) t = t.slice(0, 13) + '…';
  const kind = hit ? hit[1] : el.tagName.toLowerCase(); return t ? kind + ': ' + t : kind;
}

/* ---------- Zielen (rechter Stick, LT/RT) ---------- */
function bcTargets() { try { return czTargets({ free: false }); } catch (e) { logErr('bc:targets', e); return []; } }
function bcAimFind() {
  const A = _bc.aim, L = bcTargets(); let best = null, ba = 1e12;
  L.forEach(el => { const r = taktRect(el); if (A.x >= r.left && A.x <= r.right && A.y >= r.top && A.y <= r.bottom && r.width * r.height < ba) { ba = r.width * r.height; best = el; } });   // das kleinste Ziel unter dem Kreuz
  if (!best) { let bd = 28; L.forEach(el => { const r = taktRect(el), d = Math.hypot(Math.max(r.left - A.x, 0, A.x - r.right), Math.max(r.top - A.y, 0, A.y - r.bottom)); if (d < bd) { bd = d; best = el; } }); }   // knapp daneben zählt auch
  A.el = best; A.name = best ? bcName(best) : '';
}
function bcAimMove(dt, ts) {
  const A = _bc.aim, R = _bc.R, m = Math.hypot(R.x, R.y); let moved = false;
  if (m > BC.dead) { const k = Math.pow((m - BC.dead) / (1 - BC.dead), 1.6) * BC.aimSpeed * dt / m; A.x = clamp(A.x + R.x * k, 6, innerWidth - 6); A.y = clamp(A.y + R.y * k, 4, innerHeight - 6); moved = true; }
  if (moved || ts - A.t > 250) { A.t = ts; bcAimFind(); }
}
function bcAimStep(d) {   // LT/RT: nächstes bzw. voriges Ziel in Leserichtung (nur Blätter – Container bleiben dem Stick vorbehalten)
  const A = _bc.aim, all = bcTargets(), L = all.filter(a => !all.some(b => b !== a && a.contains(b)));
  if (!L.length) { sfx('no'); return bcSay('Keine Ziele auf dieser Seite.'); }
  L.sort((a, b) => { const p = taktRect(a), q = taktRect(b), ra = Math.round(p.top / 18), rb = Math.round(q.top / 18); return ra - rb || p.left - q.left; });
  const i = L.indexOf(A.el), t = L[i < 0 ? (d > 0 ? 0 : L.length - 1) : (i + d + L.length) % L.length], r = taktRect(t);
  A.x = clamp(r.left + r.width / 2, 6, innerWidth - 6); A.y = clamp(r.top + r.height / 2, 4, innerHeight - 6); A.el = t; A.name = bcName(t); A.t = performance.now(); sfx('sel'); bcSay('🎯 ' + A.name);
}
function bcAimCanvas(on) {
  let cv = document.getElementById('bcaim');
  if (!on) { if (cv) cv.remove(); _bc.aim.cv = null; return; }
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'bcaim'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); }
  _bc.aim.cv = cv; cv.width = innerWidth; cv.height = innerHeight;
}
function bcAimDraw(o, ts) {
  const A = _bc.aim, cv = A.cv; if (!cv || !cv.isConnected) return;
  if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); if (bcCfg().mini || !o) return;
  const hit = !!(A.el && A.el.isConnected), col = hit ? '#ff3d6d' : '#ffe14f';
  if (hit) {   // Zielkasten mit laufender Strichlinie + Namensschild
    const r = taktRect(A.el); c.save(); c.strokeStyle = col; c.lineWidth = 2; c.setLineDash([6, 4]); c.lineDashOffset = -((ts / 60) % 10); c.strokeRect(r.left + 1, r.top + 1, Math.max(1, r.width - 2), Math.max(1, r.height - 2)); c.restore();
    c.font = '15px VT323, monospace'; const tw = Math.ceil(c.measureText(A.name).width) + 10, ty = r.top > 30 ? r.top - 17 : r.bottom + 2; c.fillStyle = 'rgba(26,16,48,.88)'; c.fillRect(Math.round(r.left), Math.round(ty), tw, 16); c.fillStyle = '#fff'; c.fillText(A.name, Math.round(r.left) + 5, Math.round(ty) + 12);
  }
  if (!o.hidden) { c.save(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.setLineDash([2, 6]); c.beginPath(); c.moveTo(o.x, o.y - o.hh * .6); c.lineTo(A.x, A.y); c.stroke(); c.restore(); }   // Zielrohr-Linie
  const s = Math.round(15 + Math.sin(ts / 140) * 1.5), x = Math.round(A.x), y = Math.round(A.y), b = 7;   // Fadenkreuz im Pixelstil: Eckklammern + Mittelkreuz
  c.fillStyle = 'rgba(0,0,0,.55)'; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { c.fillRect(x + sx * s - (sx > 0 ? b - 3 : -1) - 1, y + sy * s - 2, b + 2, 6); c.fillRect(x + sx * s - 2, y + sy * s - (sy > 0 ? b - 3 : -1) - 1, 6, b + 2); });
  c.fillStyle = col; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { c.fillRect(x + sx * s - (sx > 0 ? b - 1 : 0), y + sy * s - 1, b, 2); c.fillRect(x + sx * s - 1, y + sy * s - (sy > 0 ? b - 1 : 0), 2, b); });
  c.fillRect(x - 1, y - 6, 2, 4); c.fillRect(x - 1, y + 3, 2, 4); c.fillRect(x - 6, y - 1, 4, 2); c.fillRect(x + 3, y - 1, 4, 2);
}

/* ---------- Feuern (A) und Heilen (B) ---------- */
function bcFire() {
  const o = bcPet(); if (!o) return bcNoPet(); const id = bcWeapon(); if (!id) return;
  bcAimFind(); const cmd = { id, el: _bc.aim.el, aim: { x: _bc.aim.x, y: _bc.aim.y }, t: performance.now() }; S.stats.bcShots = (S.stats.bcShots || 0) + 1;
  let C = typeof _cz !== 'undefined' ? _cz : null;
  if (C && !C.live) { czAbort(); C = null; }   // eine fremde Zerstörung (Mini-Chaos …) weicht dem Spieler
  if (C && C.live && !C.restore) { if (C.queue.length >= BC.queueMax) { sfx('no'); return bcSay('Langsam – dein Pixelmonster ist noch dran.'); } C.queue.push(cmd); return; }
  _bc.fireQ = cmd; if (!(C && C.restore) && bcCanAct(o)) bcQueues(o, performance.now()); else bcSay('Gleich … erst heil und landen.');   // sonst startet bcQueues nach der Landung
}
function bcSessionStart(o, ts, cmd) {
  if (!czStart(o, ts, { mini: true, live: true, onAct: bcOnAct, onFail: bcOnFail, onDone: bcOnDone })) return bcSay('Das geht gerade nicht – gleich nochmal.');
  _cz.queue.push(cmd); save();
}
function bcOnAct(id) { const n = CZ_NAMES[id]; bcSay((n ? n[0] + ' ' : '') + bcShort(id) + '!'); }
function bcOnFail(id) { sfx('no'); bcSay('Kein Ziel für ' + bcShort(id) + ' – Fadenkreuz woandershin.'); }
function bcOnDone() { bcSay('✔ Alles wieder heil – du kannst weiterlaufen.', 4200); }
function bcHeal() {
  _bc.fireQ = null; const C = typeof _cz !== 'undefined' ? _cz : null;
  if (C) { if (C.live) C.queue.length = 0; czRestore('user'); sfx('ok'); bcSay('↺ Alles wieder heil.'); } else bcSay('Alles ganz – nichts zu heilen.');
}
function bcQueues(o, ts) {   // gemerkte Eingaben abarbeiten, sobald das Pixelmonster wieder steht
  const H = _bc.hopQ; if (H) { if (ts - H.t > 700) _bc.hopQ = null; else if (bcCanAct(o)) { _bc.hopQ = null; bcHop(H.vx, H.vy); } }
  const F = _bc.fireQ; if (F) { if (ts - F.t > 3000) { _bc.fireQ = null; bcSay('Zu spät – nochmal A drücken.'); } else if (typeof _cz !== 'undefined' && _cz && _cz.live && !_cz.restore) { _bc.fireQ = null; _cz.queue.push(F); } else if (bcCanAct(o)) { _bc.fireQ = null; bcSessionStart(o, ts, F); } }
}

/* ---------- Tor ---------- */
function bcNoPet() { sfx('no'); bcSay('Tor ist zu – START öffnet es.'); }
function bcStart() {
  if (bcPet()) return walkBagMenu();   // draußen: Rucksack (Spielzeug)
  if (S.walk) return bcSay('Das Tor geht gerade auf …');
  if (typeof walkStart === 'function') { walkStart(); if (S.walk) bcSay('🌀 Das Tor geht auf – gleich geht’s los!', 4200); else bcSay('Das Tor geht gerade nicht (Zimmer-Ansicht nötig).'); }
}
