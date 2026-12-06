/* ================= MAGISCHES PORTAL (v3.257, Wunsch von Andi) =================
   Ersetzt die Holztür des Ausflugs: Im Display öffnet sich ein runder Funken-Port (Pixel-Stil, LCD-Pixel), das Pixelmonster
   wird hineingezogen (Spirale, schrumpft), und IRGENDWO auf der App öffnet sich ein zweites Portal – diesmal „echt“ gezeichnet
   (weich, leuchtend, Funkenregen) –, aus dem es herausfällt. Heimweg genauso rückwärts: draußen öffnet sich ein Portal neben
   dem Pixelmonster und saugt es ein, im Display purzelt es aus dem Pixel-Portal.
   - Freischaltung (v3.323): mit Update 2 (Kapitel 2, storyUnlocked('port')); im Entwicklermodus sofort; wer schon draußen war, behält es.
   - Zimmer: walkPortalDraw(ctx, open, t) – open 0…1 (0 = zu). Mitte PORTAL_POS (LCD-Pixel), Tipp-Bereich bleibt WALK_DOOR.
   - Draußen: o.portal = {x, y, R, t0, mode:'out'|'in', closeAt}; Zustände o.st 'portal' (wartet im Portal) und 'suck' (wird eingesaugt).
   Ablauf und Zeiten stehen in walkPortalTick; Zeichnen in walkPortalOverlay (über dem Pixelmonster) und walkPortalSuckDraw. */
const PORTAL_POS = { cx: WALK_DOOR.x + Math.floor(WALK_DOOR.w / 2), cy: GROUND - 15, r: 12 };
const PORTAL_CFG = { openMs: 550, popMs: 260, outCloseMs: 1300, suckMs: 950, above: 70 };
const PORTAL_COLS = ['#ff7a00', '#ffb238', '#ffe14f', '#ff4d1a', '#fff1c2'];

function portalUnlocked() { return typeof storyUnlocked === 'function' && storyUnlocked('port'); }   // v3.323: Story-Tabelle (Kapitel 2, Update 2) – 66-saga.js
function portalOn() { return portalUnlocked() && S.settings.magicDoor !== false; }

/* ---------- Zimmer: Pixel-Portal ---------- */
function portalPx(c) { if (!LCD_MODE) return c; const i = ['#140a24', '#ff4d1a', '#ff7a00', '#ffb238', '#ffe14f', '#fff1c2'].indexOf(c); return LCD_PAL[i < 0 ? 2 : Math.min(3, Math.max(0, i - 2))]; }
function walkPortalDraw(ctx, open, t) {
  if (open <= 0) return; const { cx, cy } = PORTAL_POS, sketch = clamp(open / .35, 0, 1), o2 = clamp((open - .2) / .8, 0, 1);
  const r = Math.max(1, Math.round(PORTAL_POS.r * (o2 < 1 ? 1 - Math.pow(1 - o2, 3) * 1 : 1))), ph = Math.floor(t * 10);
  if (o2 > 0) { // Innenraum: dunkler Wirbel mit einem Blick nach „draußen“ (lila/türkis Schlieren)
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r - .6) continue;
      const a = Math.atan2(y, x), sw = Math.sin(a * 3 + d * .9 - t * 5); let col = '#140a24';
      if (sw > .78) col = d < r * .5 ? '#5ce1e6' : '#6d3fd9'; else if (sw > .55 && (x + y + ph) % 3 === 0) col = '#3a2470';
      P(ctx, cx + x, cy + y, portalPx(col)); }
  }
  // Ring aus Funken: zuerst zeichnet ein Funke den Kreis (sketch), dann dreht sich der Ring
  const rr = o2 > 0 ? r : PORTAL_POS.r * .55, span = sketch * Math.PI * 2, n = Math.round(rr * 7);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (a > span) break; const aa = a + t * 3, fl = (i + ph) % 5;
    P(ctx, Math.round(cx + Math.cos(aa) * rr), Math.round(cy + Math.sin(aa) * rr), portalPx(PORTAL_COLS[fl % 3]));
    if (fl === 0) P(ctx, Math.round(cx + Math.cos(aa) * (rr + 1)), Math.round(cy + Math.sin(aa) * (rr + 1)), portalPx('#fff1c2')); }
  if (sketch < 1) { const a = span + t * 3; P(ctx, Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), portalPx('#ffffff')); }
  if (o2 > 0) for (let i = 0; i < 12; i++) { // tangential wegfliegende Funken
    const k = (t * 1.7 + i * .37) % 1, a = i * 2.39 + t * 3, d0 = r + 1 + k * 5, tx = -Math.sin(a), ty = Math.cos(a);
    if (k > .8 && (ph + i) % 2) continue;
    P(ctx, Math.round(cx + Math.cos(a) * d0 + tx * k * 4), Math.round(cy + Math.sin(a) * d0 + ty * k * 4 + k * k * 3), portalPx(PORTAL_COLS[(i + ph) % 5]));
  }
}
/* Pixelmonster im Zimmer an beliebiger Stelle: Mitte (mx, my), Größe sc, Drehung rot (für Hineinziehen / Herauspurzeln). */
function walkRoomPetAt(ctx, p, mx, my, sc, al, rot, mood) {
  const g = speciesGeo(p.stage, p.line), mid = GROUND - (g.bottom - g.top) / 2; ctx.save(); ctx.globalAlpha = al;
  ctx.translate(mx, my); ctx.rotate(rot); ctx.scale(sc, sc); ctx.translate(-40, -mid);
  drawPetCached(ctx, p.line, p.stage, { mood, shiny: p.shiny, blink: false, frame: FRAME, squash: 0, armsUp: true, step: false, look: p.look }, p.equip, 40, GROUND - g.bottom); ctx.restore();
}
function walkPortalSparkBurst(n) { for (let k = 0; k < n; k++) fx.push({ k: 'spark', x: PORTAL_POS.cx + rint(-PORTAL_POS.r, PORTAL_POS.r), y: PORTAL_POS.cy + rint(-PORTAL_POS.r, PORTAL_POS.r), t: 5 + k % 5 }); }

/* ---------- Draußen: echtes Portal ---------- */
function walkPortalOpen(o, x, y, mode, ts) {
  const R = clamp(o.hh * .8 + 10, 26, 60); o.portal = { x: clamp(x, R + 6, innerWidth - R - 6), y: clamp(y, o.top + R + 4, innerHeight - R - 4), R, t0: ts, mode, closeAt: 0, sp: [] };
  walkSnd('portal', true); return o.portal;
}
/* Ankunft: Portal über einer freien Fläche, Pixelmonster fällt heraus. false = keine passende Fläche (dann alter Sprung). */
function walkPortalArrive(o, ts) {
  const C = []; o.plats.forEach(q => { if (q.typ === 'versteck' || q.y < o.top + o.hh + 50 || q.y > innerHeight - 30) return; const off = walkSpot(o, q, rint(0, Math.round(q.w))); if (off != null) C.push([q, off]); });
  const c = pick(C), R = clamp(o.hh * .8 + 10, 26, 60);
  let x, y; if (c) { x = c[0].x1 + c[1]; y = Math.max(o.top + R + 6, c[0].y - o.hh - PORTAL_CFG.above); }
  else { x = innerWidth * (.25 + Math.random() * .5); y = Math.max(o.top + R + 6, innerHeight * .3); }   // keine freie Fläche: mitten in der Luft – es fällt auf das, was darunter liegt
  const P2 = walkPortalOpen(o, x, y, 'out', ts); o.x = P2.x; o.y = P2.y + o.hh / 2; o.st = 'portal'; o.vy = 0; o.plat = null; return true;
}
function walkPortalLeave(o, ts) { // Heimweg: Portal neben dem Pixelmonster, es wird hineingezogen
  const dir = o.x > innerWidth / 2 ? -1 : 1; walkPortalOpen(o, o.x + dir * (o.m + 34), o.y - o.hh * .55, 'in', ts);
  o.st = 'suck'; o.suck = { t0: ts + PORTAL_CFG.openMs * .7, x0: o.x, y0: o.y - o.hh / 2 }; o.act = null; o.tx = null; o.slide = 0;
}
/* Aus walkUpdate: true = dieser Schritt ist erledigt (Pixelmonster hängt im Portal oder wird eingesaugt). */
function walkPortalTick(o, w, ts) {
  const P2 = o.portal; if (P2 && P2.closeAt && ts > P2.closeAt + 450) o.portal = null;
  if (o.st === 'portal') {
    if (!P2) { o.st = 'fall'; return false; }
    if (ts - P2.t0 < PORTAL_CFG.openMs) return true;
    o.st = 'fall'; o.vy = -90; o.fallChk = 0; o.pop = ts; P2.closeAt = ts + PORTAL_CFG.outCloseMs; walkSnd('bling', true); return false;
  }
  if (o.st === 'suck') {
    const e = (ts - o.suck.t0) / PORTAL_CFG.suckMs; if (e < 1) return true;
    if (!o.suck.done) { o.suck.done = 1; walkOverlayStop(w); w.phase = 'enter'; w.t0 = performance.now(); sfx('swoosh'); }
    return true;
  }
  return false;
}
/* Zeichnet das eingesaugte Pixelmonster (Spirale in die Portalmitte). true = normales Zeichnen überspringen. */
function walkPortalSuckDraw(c, o, ts, img, ks) {
  if (o.st !== 'suck' || !o.portal) return false; const P2 = o.portal, e = clamp((ts - o.suck.t0) / PORTAL_CFG.suckMs, 0, 1), ee = e * e;
  const g = speciesGeo(S.pet.stage, S.pet.line), mid = GROUND - (g.bottom - g.top) / 2, sw = Math.sin(e * Math.PI) * 18;
  const mx = o.suck.x0 + (P2.x - o.suck.x0) * ee + sw, my = o.suck.y0 + (P2.y - o.suck.y0) * ee;
  c.save(); c.globalAlpha = 1 - Math.pow(e, 4); c.translate(Math.round(mx), Math.round(my)); c.rotate(ee * Math.PI * 5 * (P2.x < o.suck.x0 ? -1 : 1));
  c.scale(1 - e * .92, (1 - e * .92) * (1 + Math.sin(e * 9) * .08)); c.drawImage(img, Math.round(-40 * ks), Math.round(-mid * ks), W * ks, H * ks); c.restore(); return true;
}
/* Wachsen beim Herausfallen (Faktor für die Figurengröße) */
function walkPortalPopScale(o, ts) { return o.pop && ts - o.pop < PORTAL_CFG.popMs ? .35 + .65 * (ts - o.pop) / PORTAL_CFG.popMs : 1; }

/* Echtes Portal (weich, glühend): Ring aus kreisenden Funken, wirbelnder Innenraum, Funkenregen. */
function walkPortalOverlay(c, o, ts) {
  const P2 = o.portal; if (!P2) return; const age = ts - P2.t0;
  let open = clamp(age / PORTAL_CFG.openMs, 0, 1); open = 1 - Math.pow(1 - open, 3);
  if (P2.closeAt && ts > P2.closeAt) open *= clamp(1 - (ts - P2.closeAt) / 450, 0, 1);
  if (open <= 0.01) return; const R = P2.R * open, t = ts / 1000;
  c.save(); c.imageSmoothingEnabled = true; c.translate(P2.x, P2.y); c.scale(1, .96);
  const halo = c.createRadialGradient(0, 0, R * .6, 0, 0, R * 1.9); halo.addColorStop(0, 'rgba(255,140,30,.35)'); halo.addColorStop(1, 'rgba(255,120,0,0)');
  c.fillStyle = halo; c.beginPath(); c.arc(0, 0, R * 1.9, 0, Math.PI * 2); c.fill();
  // Innenraum: tiefes Violett mit drehenden Schlieren (Blick in eine andere Welt)
  c.save(); c.beginPath(); c.arc(0, 0, R * .94, 0, Math.PI * 2); c.clip();
  const inner = c.createRadialGradient(0, 0, 0, 0, 0, R); inner.addColorStop(0, '#2a0f4a'); inner.addColorStop(.7, '#160828'); inner.addColorStop(1, '#3a1a10');
  c.fillStyle = inner; c.fillRect(-R, -R, R * 2, R * 2); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { c.save(); c.rotate(t * (1.2 + i * .25) + i * 1.3); c.strokeStyle = i % 2 ? 'rgba(92,225,230,.28)' : 'rgba(155,107,255,.35)'; c.lineWidth = Math.max(1.5, R * .08);
    c.beginPath(); c.arc(0, 0, R * (.25 + i * .14), 0, Math.PI * (.6 + i * .15)); c.stroke(); c.restore(); }
  c.restore();
  // Funkenring: viele kleine Funken auf dem Rand, ungleichmäßig hell, dreht sich
  c.globalCompositeOperation = 'lighter'; const N = Math.round(26 + R * 1.2);
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + t * 2.6, jit = Math.sin(i * 12.9898 + t * 18) * .5 + .5, rr = R * (.96 + jit * .1);
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr, len = 3 + jit * 6;
    c.strokeStyle = `rgba(255,${150 + Math.round(jit * 90)},${Math.round(jit * 80)},${(.55 + jit * .45).toFixed(2)})`; c.lineWidth = 1.2 + jit * 1.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.sin(a) * len, y + Math.cos(a) * len); c.stroke(); }
  c.strokeStyle = 'rgba(255,220,140,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke();
  // Funkenregen: tangential weggeschleuderte Funken mit Schwerkraft (Teilchen leben im Portal-Objekt)
  if (open > .5 && (!P2.closeAt || ts < P2.closeAt)) for (let k = 0; k < 3; k++) { const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 120;
    P2.sp.push({ x: Math.cos(a) * R, y: Math.sin(a) * R, vx: -Math.sin(a) * sp + Math.cos(a) * 20, vy: Math.cos(a) * sp, l: .35 + Math.random() * .35, t: ts }); }
  P2.sp = P2.sp.filter(s => (ts - s.t) / 1000 < s.l);
  P2.sp.forEach(s => { const e = (ts - s.t) / 1000, x = s.x + s.vx * e, y = s.y + s.vy * e + 260 * e * e, f = 1 - e / s.l;
    c.strokeStyle = `rgba(255,${Math.round(170 + 80 * f)},80,${f.toFixed(2)})`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - s.vx * .02, y - (s.vy + 520 * e) * .02); c.stroke(); });
  c.restore();
}
FAQ.push(['Was ist der Magische Port?', 'Seit dem zweiten Pixel-Update steht ein Magischer Port offen, durch den dein Pixelmonster nach draußen kann: Es wird im Display hineingezogen und fällt irgendwo in der App aus einem zweiten Port. Dort läuft es bis zu zehn Minuten frei herum. Zurückrufen: Schild oder Port im Display doppelt antippen, einmal tippen fragt nach. Das Schild füllt sich mit der Zeit von Rot über Gelb bis Grün. Starten: Knopf „Port“ unter dem Display.']);
/* Freischaltung (nach Update 2, v3.323): Fenster mit sich öffnendem Pixel-Port, „Jetzt ausprobieren“ startet den Ausflug. */
function portalUnlockShow() {
  if (!portalUnlocked() || (S.ui && S.ui.portalShown)) return; S.ui.portalShown = 1; save(); sfx('fanfare');
  const nm = esc((S.pet && S.pet.name) || 'Dein Pixelmonster');
  const body = openModal('Neu freigeschaltet!', `<div class="center"><canvas id="ptcv" width="32" height="32" style="width:128px;height:128px;image-rendering:pixelated;background:#1a1030;border:3px solid #000;box-shadow:4px 4px 0 #000"></canvas>
    <p class="bigtxt">✦ MAGISCHER PORT ✦</p><p>Update 2 hat eine Lücke ins System gerissen – und sie bleibt offen: einen Funken-Port nach draußen. ${nm} springt hinein und fällt irgendwo in der App wieder heraus – und streift dann bis zu zehn Minuten frei herum.</p>
    <p class="muted">Starten: Knopf „Port“ unter dem Display. Zurückrufen: Schild oder Port im Display doppelt antippen, einmal tippen fragt nach. Das Schild füllt sich mit der Zeit von Rot über Gelb bis Grün.</p></div>
    <button class="btn ok" id="pttry" style="width:100%">Jetzt ausprobieren</button><button class="btn" id="ptlater" style="width:100%;margin-top:8px">Später</button>`);
  const cv = $('#ptcv', body), c = cv && cv.getContext('2d'), t0 = performance.now();
  const loop = () => { if (!cv || !cv.isConnected) return; c.imageSmoothingEnabled = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 32, 32); c.translate(-(PORTAL_POS.cx - 16), -(PORTAL_POS.cy - 16));
    try { const t = (performance.now() - t0) / 1000; walkPortalDraw(c, clamp(t / 1.4, 0, 1), t); } catch (e) { logErr('portal:modal', e); return; } requestAnimationFrame(loop); };
  if (c) requestAnimationFrame(loop);
  $('#pttry', body).onclick = () => { closeModal(); walkStart(); };
  $('#ptlater', body).onclick = () => closeModal();
}
