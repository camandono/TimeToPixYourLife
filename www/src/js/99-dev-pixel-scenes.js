/* ==========================================================================
   DEV Pixel-FX · ALLTAGSSZENEN (9,2 s, mit Abschlusszeile des Pixelmons)
   Ersetzt das alte Overlay-System (97-dev-everyday.js). Ideen bleiben, Umsetzung komplett neu:
   Requisiten wachsen mit dem Monster (Breite/Kopf/Hände aus der Geometrie), liegen hinter oder vor
   ihm, und alles läuft im LCD-Raster. Katalog-Metadaten: 98-dev-pixel-content.js (runner 'pfx').
   ========================================================================== */
const PFX_SCENE_SEC = 9.2;
const pfxSin = (t, f, amp) => Math.round(Math.sin(t * f) * amp);
const pfxBetween = (t, a, b) => t >= a && t < b;

/* ---------- Gliedmaßen-/Kopf-Bausteine für Szenen (v3.126) ----------
   Die Posen der Szenen liefern armL/armR (0…1), legL/legR (px), turn (−1 links … +1 rechts), nod (−1 Nacken … +1 Kinn runter) – wie bei den Reaktionen.
   Requisiten hängen an der echten Hand/am echten Mund, damit Arm, Werkzeug und Gesicht zusammenpassen. */
const pfxAlt = (t, fps) => pfxTick(t, fps) % 2;                  // 0/1 im Takt (auf Zweien)
function pfxHand(a, side, r) { return { x: a.ox + side * (a.g.brx + 2), y: a.hand + limbArmLift(a.g, r) }; } // Handposition bei Armhebung r (0…1); side −1 links / +1 rechts
function pfxFace(a, p) { // Versatz von Augen (dx, dy) und Mund-Mitte (mx) bei Kopfdrehung/Nicken – gleiche Formel wie faceTurn()
  const m = a.g.rx >= 11 ? 4 : a.g.rx >= 7 ? 3 : 2, dx = Math.round((p.turn || 0) * m);
  return { dx, dy: Math.round((p.nod || 0) * (a.g.s >= 8 ? 2 : 1)), mx: a.ox + Math.trunc(dx * 0.67) };
}
function pfxLine(c, x0, y0, x1, y1, col) { const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) pfxPx(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col); }
const pfxCupK = t => { const s = ((t - 1.4) % 2.6 + 2.6) % 2.6; return t < 1.4 ? 0 : s < 0.5 ? 0 : s < 1.0 ? (s - 0.5) / 0.5 : s < 1.6 ? 1 : s < 2.1 ? 1 - (s - 1.6) / 0.5 : 0; }; // Tasse: 0 unten … 1 am Mund
const pfxFitK = t => { const r = ((t - 0.6) % 1.8 + 1.8) % 1.8; return { r, k: t < 0.6 ? 0 : r < 0.7 ? r / 0.7 : r < 1.0 ? 1 : r < 1.7 ? 1 - (r - 1.0) / 0.7 : 0 }; }; // Hantel-Wiederholung: k = Hub 0…1


/* ---------- gemeinsame Szenen-Requisiten ---------- */
function pfxNight(c, mode, t) { if (mode > 0) pfxDither(c, 0, 9, W, H - 9, 'k', mode, 0); }
function pfxBed(c, a) { // Bett hinter dem Monster: Kopfteil links, Fußteil rechts, Matratze, Kissen
  const hw = a.g.brx + 5, x0 = a.ox - hw, len = hw * 2 + 1;
  pfxRect(c, x0 - 2, GROUND - 13, 4, 14, 'k'); pfxRect(c, x0 - 1, GROUND - 12, 2, 12, 'n'); pfxRect(c, x0 - 2, GROUND - 14, 4, 1, 'n');
  pfxRect(c, x0 + len - 2, GROUND - 8, 4, 9, 'k'); pfxRect(c, x0 + len - 1, GROUND - 7, 2, 7, 'n');
  pfxRect(c, x0, GROUND - 2, len, 2, 'n'); pfxRect(c, x0, GROUND, len, 1, 'k');
  pfxRect(c, x0 + 1, GROUND - 6, len - 2, 1, 'k'); pfxRect(c, x0 + 1, GROUND - 5, len - 2, 3, 'w');
  pfxRect(c, x0 + 2, GROUND - 9, 7, 3, 'k'); pfxRect(c, x0 + 3, GROUND - 8, 5, 2, 'P'); pfxPx(c, x0 + 4, GROUND - 8, 'w');
}
function pfxBlanket(c, a, t, drop = 0) { // Decke VOR dem Monster, atmet langsam; drop = rutscht herunter (Aufwachen)
  const hw = a.g.brx + 5, x0 = a.ox - hw + 1, len = hw * 2 - 1, breath = pfxTick(t, 1) % 2 ? 1 : 0;
  const yb = Math.round(a.eye + (a.feet - a.eye) * 0.5) + breath + drop;
  if (yb >= GROUND - 2) return;
  pfxRect(c, x0, yb, len, GROUND - 2 - yb, 'u');
  for (let i = 0; i < len; i++) { pfxPx(c, x0 + i, yb, i % 3 === 1 ? 'P' : 'k'); if (i % 5 === 2) pfxPx(c, x0 + i, yb + 3, 'Y'); if (i % 5 === 0) pfxPx(c, x0 + i, yb + 5, 'b'); }
}
function pfxMoon(c, x, y) { pfxRect(c, x + 1, y, 5, 7, 'k'); pfxRect(c, x, y + 1, 7, 5, 'k'); pfxRect(c, x + 1, y + 1, 5, 5, 'y'); pfxRect(c, x + 2, y, 3, 7, 'y'); pfxPx(c, x + 2, y + 2, 'Y'); pfxPx(c, x + 4, y + 4, 'o'); pfxPx(c, x + 3, y + 3, 'Y'); }
function pfxStars(c, t) {
  [[8, 14], [27, 12], [47, 15], [71, 24], [13, 30], [57, 11]].forEach(([x, y], i) => {
    if ((pfxTick(t, 3) + i) % 3 === 0) pfxSpr(c, PFX_SPRITES.sparkleS, x - 1, y - 1); else pfxPx(c, x, y, 'Y');
  });
}
function pfxZs(c, t, a, t0, n = 3, gap = 1.4) { // schwebende Z's
  for (let i = 0; i < n; i++) {
    const k = (t - (t0 + i * gap)) / 3.2; if (k < 0 || k > 1) continue;
    const y = Math.round(a.top + 3 - k * 18), x = Math.round(a.ox + a.g.rx + 1 + k * 7 + (pfxTick(t, 4) % 2 ? 1 : 0));
    if (y >= 11) pfxText(c, 'Z', x, y, i % 2 ? 'b' : 'u');
  }
}
function pfxFoodCrumbs(c, t, a, t0, t1, every = 0.29) { // Krümel/Spritzer aus dem Mund bei jedem Bissen
  if (t < t0 || t > t1) return;
  const bite = Math.floor((t - t0) / every), k = ((t - t0) % every) / every, rnd = pfxRng(31 + bite);
  for (let i = 0; i < 3; i++) { const dir = rnd() < 0.5 ? -1 : 1, v = 3 + rnd() * 5; pfxPx(c, Math.round(a.ox + dir * (2 + k * v)), Math.round(a.mouth + 1 + k * 3 + k * k * 5), i % 2 ? 'o' : 'n'); }
}


Object.assign(PFX_DEFS, {

  /* 🌙 Gute Nacht · gähnt und streckt sich, legt sich hin, Kopf dreht zum Kissen, Mond & Sterne, Z's steigen auf */
  sleep: {
    dur: PFX_SCENE_SEC, sound: 'sel', line: 'Gute Nacht … träum was Schönes! 💤', endAnim: 'look',
    pose(t) {
      if (t < 1.3) { const y = t > 0.3; return { mood: y ? 'yawn' : 'tired', armL: y ? 0.8 : 0, armR: y ? 0.8 : 0, nod: y ? -1 : 0, squash: pfxAlt(t, 4) }; }
      return { mood: 'sleep', squash: 1, dy: 1, turn: -1, nod: 1, armL: 0, armR: 0, legL: 0, legR: 0 };
    },
    back(c, t, a) {
      pfxNight(c, 1);
      if (t > 0.5) { pfxMoon(c, 63, 12); pfxStars(c, t); }
      pfxBed(c, a);
    },
    front(c, t, a) { pfxBlanket(c, a, t); pfxZs(c, t, a, 1.6); }
  },

  /* 🌅 Aufwachen · Wecker klingelt, Hand haut drauf, Decke rutscht weg, Sonne geht auf, Strecken, Freudenhüpfer mit Armen und Beinen */
  wake: {
    dur: PFX_SCENE_SEC, sound: 'ok', line: 'Guten Morgen! Was machen wir heute?',
    pose(t) {
      if (t < 1.1) return { mood: 'sleep', squash: 1, dy: 1, turn: -1, nod: 1 };
      if (t < 1.9) return { mood: 'tired', turn: 1, armR: t < 1.4 ? 1 : 0.3, dx: pfxBetween(t, 1.4, 1.55) ? 1 : 0 };              // Hand tastet zum Wecker und haut drauf
      if (t < 3.0) return { mood: 'yawn', armL: 1, armR: 1, nod: -1, legL: 1, legR: 1 };                                               // Strecken auf Zehenspitzen
      const hop = pfxArc(t, 3.0, 0.5, 2) + pfxArc(t, 3.6, 0.5, 2) + pfxArc(t, 4.2, 0.5, 2), air = hop > 0;
      return { mood: 'happy', armL: air ? 1 : 0.3, armR: air ? 1 : 0.3, legL: air ? 2 : 0, legR: air ? 2 : 0, turn: air ? [-1, 1, 0][Math.min(2, Math.floor((t - 3.0) / 0.6))] : 0, dy: -Math.round(hop) };
    },
    back(c, t, a) {
      pfxNight(c, t < 1.2 ? 1 : 0);
      if (t < 4.2) pfxBed(c, a);
      if (t > 1.0) { // Sonne mit gedithertem Strahlenkranz
        const k = Math.min(1, (t - 1.0) / 1.2), sy = Math.round(30 - k * 17);
        pfxRect(c, 3, sy, 9, 9, 'k'); pfxRect(c, 4, sy - 1, 7, 11, 'k'); pfxRect(c, 4, sy + 1, 7, 7, 'y'); pfxRect(c, 5, sy, 5, 9, 'y'); pfxPx(c, 6, sy + 2, 'Y'); pfxPx(c, 7, sy + 2, 'Y');
        if (pfxTick(t, 4) % 2) { [[7, -3], [7, 12], [1, 4], [13, 4], [2, -1], [12, -1], [2, 9], [12, 9]].forEach(([dx, dy]) => pfxPx(c, 3 + dx - 1, sy + dy, 'y')); }
        for (let i = 0; i < 5; i++) { const x = 14 + i * 5 + (pfxTick(t, 4) % 2), y = sy + 3 + i * 3; pfxPx(c, x, y, 'Y'); pfxPx(c, x + 1, y, 'y'); }
      }
      if (t < 1.1) pfxZs(c, t, a, 0.1, 2, 0.5);
    },
    front(c, t, a) {
      if (t < 4.2) pfxBlanket(c, a, t, t < 1.1 ? 0 : Math.min(9, Math.floor((t - 1.1) * 30)));
      // Wecker rechts: klingelt, schüttelt sich, wird mit einem Schlag ausgeschaltet
      const x = Math.min(W - 11, a.right + 6), y = GROUND - 8, ring = t < 1.4, sh = ring && pfxTick(t, 16) % 2 ? 1 : 0;
      if (t < 2.4) {
        pfxRect(c, x + sh, y, 8, 8, 'k'); pfxRect(c, x + 1 + sh, y + 1, 6, 6, 'w'); pfxPx(c, x + 4 + sh, y + 2, 'k'); pfxPx(c, x + 4 + sh, y + 3, 'k'); pfxPx(c, x + 5 + sh, y + 4, 'k');
        pfxRect(c, x + sh, y - 2, 2, 2, 'r'); pfxRect(c, x + 6 + sh, y - 2, 2, 2, 'r'); pfxRect(c, x + 1 + sh, y + 8, 2, 1, 'k'); pfxRect(c, x + 5 + sh, y + 8, 2, 1, 'k');
        if (ring && pfxTick(t, 8) % 2) { pfxPx(c, x - 2, y + 1, 'k'); pfxPx(c, x - 3, y + 3, 'k'); pfxPx(c, x + 10, y + 1, 'k'); pfxPx(c, x + 11, y + 3, 'k'); }
        if (pfxBetween(t, 1.4, 1.7)) { pfxSpr(c, PFX_SPRITES.sparkleS, x - 3, y - 4); pfxSpr(c, PFX_SPRITES.sparkleS, x + 9, y - 3); } // Schlag
      }
      if (pfxBetween(t, 2.6, 5.5) && pfxTick(t, 5) % 2) pfxSpr(c, PFX_SPRITES.sparkleL, a.right + 3, clamp(a.top + 2, 11, 28));
    }
  },

  /* 🍳 Frühstück · gedeckter Tisch, Toast in der linken Hand wird weggeknabbert, Spiegelei, Saft trinken mit der rechten, Krümel fliegen */
  breakfast: {
    dur: PFX_SCENE_SEC, sound: 'eat', line: 'Mmmh! Das war lecker!',
    pose(t) {
      const bite = pfxAlt(t, 3.5);
      if (t < 0.9) return { mood: 'eat', turn: -1, armL: 0.6 };                                                                      // greift zum Toast
      if (pfxBetween(t, 5.8, 7.0)) return { mood: 'eat', armL: 0.25, armR: 0.9, nod: -1 };                                              // Saft trinken, Kopf in den Nacken
      return { mood: bite ? 'chomp' : 'eat', armL: t < 6.6 ? (bite ? 0.9 : 0.25) : 0.2, armR: 0, nod: bite ? 0 : 1, dy: bite ? -1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      const hw = a.g.brx + 6, x0 = a.ox - hw, len = hw * 2 + 1, ty = GROUND - 8, rx = Math.min(a.g.rx, 6), p = PFX_DEFS.breakfast.pose(t, {});
      const rise = pfxPop(t, 0.1, 4), drink = pfxBetween(t, 5.8, 7.0);
      pfxRect(c, x0, ty + rise, len, 9 - rise, 'k');
      for (let i = 0; i < len - 2; i++) for (let j = 0; j < 7 - rise; j++) pfxPx(c, x0 + 1 + i, ty + 1 + rise + j, ((i >> 1) + (j >> 1)) % 2 ? 'w' : 'r');
      if (rise > 0) return;
      // Teller + Ei (wird in drei Stufen aufgegessen)
      pfxRect(c, a.ox - 6, ty - 1, 12, 1, 'k'); pfxRect(c, a.ox - 5, ty - 2, 10, 1, 'w');
      const stage = t < 3.2 ? 0 : t < 5.8 ? 1 : t < 7.6 ? 2 : 3;
      if (stage < 3) { pfxRect(c, a.ox - 4, ty - 4, 8 - stage * 2, 2, 'w'); pfxRect(c, a.ox - 2, ty - 5, 4 - stage, 2, 'y'); if (stage === 0) pfxPx(c, a.ox - 2, ty - 5, 'Y'); }
      // Toast: liegt links, wandert in die linke Hand und zum Mund, wird mit jedem Biss kleiner
      const tw = Math.max(3, 6 - Math.floor((t - 0.9) / 1.0)), tz = t < 0.9 ? { x: a.ox - hw + 2, y: ty - 4 } : p.armL > 0.5 ? { x: a.ox - rx - 3 - tw, y: a.mouth - 1 } : (h => ({ x: h.x - tw + 1, y: Math.min(h.y - 2, ty - 5) }))(pfxHand(a, -1, p.armL));
      if (t < 6.6) { pfxRect(c, tz.x, tz.y, tw, 4, 'k'); pfxRect(c, tz.x + 1, tz.y + 1, tw - 2, 2, 'o'); pfxPx(c, tz.x + 1, tz.y + 1, 'Y'); }
      // Saftglas: steht rechts, wandert zum Mund, wird leer getrunken
      if (drink) { const gx = a.ox + rx + 1, gy = a.mouth - 4, lvl = 3 - Math.floor((t - 5.8) / 0.4); pfxRect(c, gx, gy, 4, 5, 'k'); pfxRect(c, gx + 1, gy + 1, 2, 3, 'c'); if (lvl > 0) pfxRect(c, gx + 1, gy + 4 - lvl, 2, lvl, 'o'); }
      else { pfxRect(c, a.ox + hw - 6, ty - 5, 4, 5, 'k'); pfxRect(c, a.ox + hw - 5, ty - 4, 2, 3, t < 5.8 ? 'o' : 'c'); if (t < 5.8) pfxPx(c, a.ox + hw - 5, ty - 4, 'y'); }
      if (t < 2.8 && pfxTick(t, 5) % 2) { pfxPx(c, a.ox - 2, ty - 7, 'S'); pfxPx(c, a.ox + 1, ty - 8, 'S'); }
      pfxFoodCrumbs(c, t, a, 0.9, 7.7);
      if (t > 7.7) pfxRise(c, PFX_SPRITES.heartS, a.ox + a.g.rx + 2, a.top + 6, t, 7.7, 1.2, 12);
    }
  },

  /* 🪥 Zähneputzen · rechte Hand führt die Bürste, Kopf wechselt die Seite, Schaum wächst, Becher zum Ausspülen, Daumen hoch */
  teeth: {
    dur: PFX_SCENE_SEC, sound: 'scrub', line: 'Jetzt blitzt das Lächeln wieder!',
    pose(t) {
      const br = pfxBetween(t, 0.5, 6.6), rinse = pfxBetween(t, 6.6, 7.4);
      return { mood: 'happy', dx: br ? pfxSin(t, 12, 1) : 0, armR: t < 0.5 ? 0.3 : br ? 0.7 + 0.3 * pfxAlt(t, 6) : rinse ? 0 : 1, armL: rinse ? 0.9 : 0,
        turn: br ? (Math.floor((t - 0.5) / 0.9) % 2 ? 1 : -1) : 0, nod: rinse ? -1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      const p = PFX_DEFS.teeth.pose(t, {}), f = pfxFace(a, p), brushing = pfxBetween(t, 0.5, 6.6), mx = f.mx, my = a.mouth + f.dy, sw = brushing ? pfxSin(t, 13, 2) : 0;
      if (brushing) { // Griff läuft von der rechten Hand zum Mund, Borsten am Mund
        const h = pfxHand(a, 1, p.armR);
        pfxLine(c, Math.min(W - 2, h.x + 1 + sw), h.y, mx + 3 + sw, my, 'b'); pfxPx(c, mx + 3 + sw, my, 'k');
        pfxRect(c, mx + 1 + sw, my - 1, 4, 2, 'w'); pfxPx(c, mx + 1 + sw, my - 1, 'C'); pfxPx(c, mx + 4 + sw, my, 'C');
      }
      const n = brushing ? Math.min(7, Math.floor((t - 0.5) * 1.6)) : t < 7.3 ? 7 : 0, rnd = pfxRng(5);
      for (let i = 0; i < n; i++) { const bx = mx + Math.round((rnd() - 0.5) * 12), by = my + Math.round((rnd() - 0.3) * 4); pfxRect(c, bx, by, 2, 2, 'w'); pfxPx(c, bx, by, 'C'); }
      if (pfxBetween(t, 6.6, 7.4)) { // Becher in der linken Hand, Wasser spritzt
        const cx = a.ox - Math.min(a.g.rx, 6) - 6, cy = my - 3; pfxRect(c, cx, cy, 5, 6, 'k'); pfxRect(c, cx + 1, cy + 1, 3, 4, 'c'); pfxRect(c, cx + 1, cy + 3, 3, 2, 'C');
        if (pfxTick(t, 10) % 2) { pfxPx(c, mx - 5, my + 3, 'C'); pfxPx(c, mx + 5, my + 4, 'C'); }
      }
      if (t > 7.3) { const k = pfxTick(t, 5) % 3; pfxSpr(c, k === 2 ? PFX_SPRITES.sparkleS : PFX_SPRITES.sparkleL, mx + 2 - (k === 2 ? 1 : 2), my - 4); if (pfxTick(t, 4) % 2) pfxSpr(c, PFX_SPRITES.sparkleS, mx - 6, my - 2); }
    }
  },

  /* ☕ Kaffeepause · müde, reibt sich die Augen, Tasse in der rechten Hand, Schlückchen mit Dampf, danach Koffein-Zittern an Armen und Beinen */
  coffee: {
    dur: PFX_SCENE_SEC, sound: 'sel', line: 'Ahhh … genau das habe ich gebraucht.',
    pose(t) {
      const sip = ((t - 1.4) % 2.6 + 2.6) % 2.6, up = t > 1.4 && sip > 0.5 && sip < 1.9, k = pfxCupK(t), buzz = pfxBetween(t, 6.4, 8.6), rub = pfxBetween(t, 0.2, 1.2), z = pfxAlt(t, 18);
      return { mood: t < 1.5 ? 'tired' : 'happy', dx: buzz ? (z ? 1 : -1) : 0, dy: up ? -1 : 0,
        armR: t > 0.8 ? 0.2 + 0.75 * k : 0, armL: rub ? 0.9 + 0.1 * pfxAlt(t, 8) : buzz ? (z ? 0.3 : 0) : 0,
        nod: t < 0.6 ? 1 : k >= 1 ? -1 : 0, turn: k === 0 && !buzz && t > 2.2 && t < 6.2 ? [-1, 0, 1][Math.floor(t * 0.8) % 3] : 0,
        legL: buzz && z ? 1 : 0, legR: buzz && !z ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.8) {
        const k = pfxCupK(t), sip = ((t - 1.4) % 2.6 + 2.6) % 2.6;
        const x = Math.round(a.right - 1 - k * (a.right - a.ox - 4)), y = Math.round(a.hand - 2 - k * (a.hand - a.mouth + 3)) + pfxPop(t, 0.8, 5);
        pfxRect(c, x, y, 7, 7, 'k'); pfxRect(c, x + 1, y + 1, 5, 2, 'n'); pfxRect(c, x + 1, y + 3, 5, 3, 'w'); pfxRect(c, x + 7, y + 2, 2, 3, 'k'); pfxPx(c, x + 8, y + 3, 'w'); pfxRect(c, x + 1, y + 7, 5, 1, 'k');
        if (k < 0.2 || k > 0.9) PFX_SIDES.forEach((s, i) => { const h = pfxTick(t, 6) + i; pfxPx(c, x + 2 + s + (h % 3), y - 2 - (h % 3), 'S'); pfxPx(c, x + 4 - s + ((h + 1) % 2), y - 4 - ((h + 1) % 3), 's'); });
        if (k === 1 && pfxTick(t, 6) % 2) { pfxPx(c, a.ox - a.g.rx - 2, a.eye - 2, 'k'); pfxPx(c, a.ox - a.g.rx - 3, a.eye, 'k'); } // „Ahh“-Striche
      }
      if (pfxBetween(t, 0.2, 1.2) && pfxTick(t, 8) % 2) { pfxPx(c, a.ox - a.g.rx - 2, a.eye - 3, 'S'); pfxPx(c, a.ox - a.g.rx - 3, a.eye - 1, 'S'); } // Augen reiben
      if (t > 6.4 && t < 8.6) PFX_SIDES.forEach((s, i) => pfxRect(c, a.ox + s * (a.g.brx + 3 + i), a.eye - 2 + (pfxTick(t, 10) % 3) * 2, 1, 3, 'y')); // Koffein-Zittern
    }
  },

  /* 🚿 Duschen · Hände fangen Wasser, beide Arme schrubben den Kopf, Wasser-Tänzchen mit Beinen, Seifenblasen, Quietscheente, Trockenschütteln */
  shower: {
    dur: PFX_SCENE_SEC, sound: 'spray', line: 'Frisch und flauschig!',
    pose(t) {
      const wash = pfxBetween(t, 1.5, 4.5), rinse = pfxBetween(t, 4.5, 7.3), dry = pfxBetween(t, 7.3, 8.3), alt = pfxAlt(t, 5);
      const base = { mood: 'happy', squash: pfxTick(t, 4) % 3 === 0 ? 1 : 0, dy: pfxTick(t, 4) % 2, dx: dry ? (pfxAlt(t, 20) ? 2 : -2) : 0 };
      if (t < 0.7) return Object.assign(base, { dy: 0 });
      if (wash) return Object.assign(base, { armL: alt ? 1 : 0.55, armR: alt ? 0.55 : 1, turn: Math.floor(t * 2) % 2 ? 1 : -1 });          // Kopf einseifen
      if (rinse) return Object.assign(base, { armL: 0.8, armR: 0.8, nod: t < 5.5 ? -1 : 0, legL: alt, legR: 1 - alt });                    // abspülen + Tänzchen
      if (dry) return Object.assign(base, { armL: alt ? 0.4 : 0, armR: alt ? 0 : 0.4, turn: pfxAlt(t, 20) ? 1 : -1 });                     // trockenschütteln
      return Object.assign(base, { armL: t < 1.5 ? 0.8 : 0, armR: t < 1.5 ? 0.8 : t > 8.3 ? 1 : 0 });
    },
    back(c, t, a) {
      pfxBackShadow(c, t, a);
      const wet = t < 7.3, x = a.ox;
      if (wet) { pfxRect(c, x - 1, 9, 3, 3, 'S'); pfxRect(c, x - 5, 12, 11, 2, 'k'); pfxRect(c, x - 4, 12, 9, 1, 'S'); pfxPx(c, x - 4, 13, 's'); pfxPx(c, x + 4, 13, 's'); }
      if (t > 0.7 && wet) for (let i = 0; i < 3; i++) { const q = pfxTick(t, 6) + i * 2; pfxPx(c, x - 3 + i * 3 + (q % 2), 11 + 5 * (i % 2), 'c'); }
      pfxRect(c, a.ox - a.g.brx - 2, GROUND - 1, a.g.brx * 2 + 5, 2, wet ? 'C' : 'c'); // Pfütze
    },
    front(c, t, a) {
      const x = a.ox, wet = t > 0.7 && t < 7.3;
      if (wet) for (let col = -4; col <= 4; col++) { // Wasserstrahl: Dashes fallen
        const ph = (pfxTick(t, 14) + col * 3 + 20) % 6, y = 14 + ph * Math.max(1, Math.floor((GROUND - 16) / 6));
        for (let j = 0; j < 3; j++) { const yy = y + j * Math.floor((GROUND - 16) / 3); if (yy < GROUND - 1) pfxPx(c, x + col * 2 + (a.g.brx > 9 ? col : 0), yy, j % 2 ? 'b' : 'C'); }
      }
      const foam = t < 1.5 ? 0 : t < 4.5 ? Math.min(6, Math.floor((t - 1.5) * 2.2)) : t < 7 ? Math.max(0, 6 - Math.floor((t - 4.5) * 2.4)) : 0, rnd = pfxRng(9);
      for (let i = 0; i < foam; i++) { const fx = x + Math.round((rnd() - 0.5) * a.g.rx * 1.7), fy = Math.max(PFX_TOP, a.top + Math.round(rnd() * 5) - 1); pfxRect(c, fx, fy, 3, 2, 'k'); pfxRect(c, fx, fy, 2, 1, 'w'); pfxPx(c, fx + 1, fy + 1, 'c'); }
      if (pfxBetween(t, 1.5, 4.5) && pfxAlt(t, 10)) PFX_SIDES.forEach(s => pfxPx(c, x + s * (a.g.rx + 2), Math.max(PFX_TOP, a.top + 2), 'w')); // Schaum spritzt beim Schrubben
      if (t > 2) for (let i = 0; i < 3; i++) { const k = ((t * 0.5 + i / 3) % 1), bx = a.ox + (i - 1) * (a.g.rx + 3) + pfxSin(t + i, 3, 1), by = Math.round(a.feet - 4 - k * (a.h + 6)); if (by > 10 && t < 7.3) { pfxPx(c, bx, by, 'k'); pfxPx(c, bx + 1, by - 1, 'c'); pfxPx(c, bx - 1, by - 1, 'c'); pfxPx(c, bx, by - 2, 'c'); } }
      // Quietscheente rechts auf dem Boden
      const dxp = Math.min(W - 9, a.right + 5), dy2 = GROUND - 6 + (pfxTick(t, 3) % 2);
      pfxRect(c, dxp, dy2 + 1, 6, 4, 'k'); pfxRect(c, dxp + 1, dy2 + 2, 4, 2, 'y'); pfxRect(c, dxp + 3, dy2 - 1, 3, 3, 'k'); pfxRect(c, dxp + 3, dy2, 2, 2, 'y'); pfxPx(c, dxp + 6, dy2 + 1, 'o'); pfxPx(c, dxp + 4, dy2, 'k');
      if (t > 7.3 && t < 8.6) { const rnd2 = pfxRng(21 + pfxTick(t, 12)); for (let i = 0; i < 8; i++) pfxPx(c, a.ox + Math.round((rnd2() - 0.5) * (a.g.brx * 2 + 16)), a.top + Math.round(rnd2() * a.h), i % 2 ? 'C' : 'c'); }
      if (t > 8.3) pfxRise(c, PFX_SPRITES.sparkleL, a.right + 2, a.top + 6, t, 8.3, 0.8, 4);
    }
  }
});

/* Noten für die Tanzpause (6×6, einfarbig einfärbbar) */
const PFX_NOTE = ['...kk.', '...k.k', '...k..', '.kkk..', 'kkkk..', '.kk...'];

Object.assign(PFX_DEFS, {

  /* 📖 Lesestunde · Blick wandert Zeile für Zeile, beide Hände halten das Buch, rechte Hand blättert, Aha mit erhobenem Finger, Brille folgt dem Kopf */
  reading: {
    dur: PFX_SCENE_SEC, sound: 'sel', line: 'Nur noch ein Kapitel …',
    pose(t) {
      const flip = t > 0.8 && t < 7.0 && t % 2 > 1.65, aha = pfxBetween(t, 7.0, 8.4), u = (t * 0.7) % 1;
      return { mood: 'happy', dy: pfxTick(t, 1.2) % 2 ? 0 : 1, squash: pfxBetween(t, 7.2, 7.5) ? 1 : 0, armL: 0.45, armR: aha ? 1 : flip ? 0.9 : 0.45,
        turn: aha ? 0 : [-1, 0, 1][Math.floor(u * 3)], nod: aha ? -1 : 1, legL: aha ? 1 : 0, legR: aha ? 1 : 0 };
    },
    back(c, t, a) {
      pfxBackShadow(c, t, a);
      const lx = Math.max(6, a.ox - a.g.brx - 9);
      pfxDither(c, Math.max(0, lx - 10), 24, 24, GROUND - 24, 'Y', 1, 0); // warmer Lichtkegel
      pfxRect(c, lx, 22, 7, 4, 'k'); pfxRect(c, lx + 1, 22, 5, 3, 'y'); pfxRect(c, lx + 3, 26, 1, GROUND - 26, 'k'); pfxRect(c, lx + 1, GROUND - 1, 5, 2, 'k'); // Stehlampe
    },
    front(c, t, a) {
      const p = PFX_DEFS.reading.pose(t, {}), f = pfxFace(a, p), bx = a.ox - 7, by = pfxHand(a, 1, 0.45).y - 3 + (pfxTick(t, 1.2) % 2 ? 0 : 1), flip = p.armR === 0.9;
      pfxRect(c, bx - 1, by - 1, 16, 9, 'k'); pfxRect(c, bx, by, 7, 7, 'w'); pfxRect(c, bx + 7, by, 7, 7, 'w'); pfxRect(c, bx + 7, by - 1, 1, 9, 'k');
      for (let j = 0; j < 3; j++) { pfxRect(c, bx + 1, by + 1 + j * 2, 5, 1, 'S'); pfxRect(c, bx + 8, by + 1 + j * 2, 5, 1, 'S'); }
      if (flip) { pfxRect(c, bx + 4, by - 3, 4, 7, 'k'); pfxRect(c, bx + 5, by - 2, 2, 5, 'w'); }
      // Brille: zwei Ringe um die tatsächlichen Augenpositionen – wandert mit Kopfdrehung und Nicken
      PFX_SIDES.forEach(s => { const ex = a.ox + s * a.g.eyeX - (s < 0 ? 1 : 0) - 1 + f.dx, ey = a.eye + f.dy; pfxRect(c, ex, ey - 2, 5, 1, 'k'); pfxRect(c, ex, ey + 2, 5, 1, 'k'); pfxRect(c, ex, ey - 1, 1, 3, 'k'); pfxRect(c, ex + 4, ey - 1, 1, 3, 'k'); });
      pfxRect(c, a.ox - 1 + f.dx, a.eye + f.dy, 3, 1, 'k');
      const sx = Math.min(W - 9, a.right + 5); [['r', 5], ['b', 4], ['g', 3]].forEach(([col, w], i) => { pfxRect(c, sx, GROUND - 4 - i * 4, 8, 4, 'k'); pfxRect(c, sx + 1, GROUND - 3 - i * 4, 6, 2, col); pfxRect(c, sx + 1, GROUND - 3 - i * 4, 6 - w + 3, 1, 'w'); });
      if (pfxBetween(t, 7.0, 8.4)) { const sp = pfxSpot(a, 9, 11, 1, 1); pfxBubble(c, sp.x, sp.y, '!', 'r', t < 7.1 ? 0.3 : 1); } // Aha!
    }
  },

  /* 🏋️ Fitness · beide Arme stemmen die Hantel (Kopf im Nacken, Beine zittern), Zähler, Schweiß, Trinkflasche, am Ende Bizeps-Pose */
  fitness: {
    dur: PFX_SCENE_SEC, sound: 'hit', line: 'Puh! Ganz schön anstrengend!',
    pose(t) {
      const { r, k } = pfxFitK(t), tr = pfxAlt(t, 16);
      if (t > 8.2) return { mood: 'happy', armL: 0.55, armR: 0.55, nod: -1 };                                                          // Bizeps-Pose
      return { mood: 'tired', armL: k, armR: k, nod: k > 0.85 ? -1 : k < 0.2 ? 1 : 0, squash: r > 1.0 && r < 1.2 ? 1 : 0, dx: k >= 1 && r > 0.7 ? (tr ? 1 : -1) : 0,
        dy: -(t > 0.6 && r > 0.3 && r < 0.9 ? 1 : 0), legL: k > 0.85 && tr ? 1 : 0, legR: k > 0.85 && !tr ? 1 : 0 };
    },
    back(c, t, a) { pfxBackShadow(c, t, a); pfxRect(c, a.ox - a.g.brx - 5, GROUND - 1, a.g.brx * 2 + 11, 2, 'k'); pfxRect(c, a.ox - a.g.brx - 4, GROUND - 1, a.g.brx * 2 + 9, 1, 'u'); },
    front(c, t, a) {
      const { k } = pfxFitK(t), rep = Math.min(5, Math.floor((t - 0.6) / 1.8) + 1);
      const top = Math.max(11, a.top - 3), y = Math.round(a.hand + 1 - k * (a.hand + 1 - top)), bx = a.ox - 6;
      pfxRect(c, bx + 2, y + 1, 8, 1, 'k'); pfxRect(c, bx, y - 1, 3, 5, 'k'); pfxRect(c, bx + 9, y - 1, 3, 5, 'k'); pfxRect(c, bx + 1, y, 1, 3, 'S'); pfxRect(c, bx + 10, y, 1, 3, 'S'); pfxRect(c, bx + 2, y, 8, 1, 'S');
      pfxRect(c, a.ox - a.g.rx + 1, a.eye - 3, a.g.rx * 2 - 1, 1, 'r'); pfxRect(c, a.ox + a.g.rx, a.eye - 2, 1, 3, 'r'); pfxPx(c, a.ox + a.g.rx + 1, a.eye - 1, 'r'); // Stirnband
      if (k > 0.85 && pfxTick(t, 12) % 2) PFX_SIDES.forEach((s, i) => { const f = (pfxTick(t, 12) + i) % 4; pfxPx(c, a.ox + s * (a.g.rx + 1 + f), a.top + 3 - f + (f * f >> 1), 'C'); pfxPx(c, a.ox + s * (a.g.rx + 1 + f), a.top + 4 - f + (f * f >> 1), 'b'); });
      const sp = pfxSpot(a, 3, 5, -1, 0); if (t > 0.6 && t < 8.4) pfxText(c, String(rep), sp.x, Math.max(11, sp.y), 'r');
      if (t > 8.2) pfxText(c, 'OK', sp.x, Math.max(11, sp.y), 'g');
      const fx = Math.min(W - 6, a.right + 6); pfxRect(c, fx, GROUND - 7, 4, 7, 'k'); pfxRect(c, fx + 1, GROUND - 5, 2, 5, 'b'); pfxRect(c, fx + 1, GROUND - 8, 2, 1, 'k'); // Flasche
    }
  },

  /* 🎵 Tanzpause · Disco-Kugel, Lichtkegel, blinkende Tanzfläche; Arme wechseln, Füße tanzen, Kopf wiegt im Takt, Konfetti-Finale mit Sprüngen */
  dance: {
    dur: PFX_SCENE_SEC, sound: 'fanfare', line: 'YEAH! Noch eine Runde!',
    pose(t) {
      const fin = t > 6.4, w = fin ? 2 : 1, hop = fin ? pfxArc(t, 6.4 + Math.floor((t - 6.4) / 0.5) * 0.5, 0.5, 4) : 0, b = pfxAlt(t, 5), air = hop > 0.5;
      return { mood: 'happy', dx: pfxSin(t, 5, 2 * w), dy: -Math.round(hop) - b, turn: t > 0.6 ? [-1, 0, 1, 0][pfxTick(t, 2.5) % 4] : 0, nod: b,
        armL: fin ? 1 : b ? 1 : 0.2, armR: fin ? 1 : b ? 0.2 : 1, legL: air ? 2 : b ? 2 : 0, legR: air ? 2 : b ? 0 : 2 };
    },
    back(c, t, a) {
      pfxDither(c, 0, 9, W, H - 9, 'k', 1, 0);
      const cols = ['p', 'y', 'C', 'g', 'u', 'r'], k = pfxTick(t, 4);
      for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) pfxRect(c, i * 4, GROUND - 2 + j, 4, 1, cols[(i + k + j * 2) % 6]);
      pfxRect(c, 0, GROUND - 3, W, 1, 'k');
      const cx = a.ox < 40 ? 66 : 14, sw = Math.sin(t * 1.6);                 // Kugel in der Ecke, die das Monster nicht verdeckt
      for (let r = -2; r <= 2; r++) { const ex = Math.round(a.ox + r * 14 + sw * 8); for (let s = 0; s < 40; s += 2) pfxPx(c, Math.round(cx + (ex - cx) * s / 40), 19 + Math.round(s * 0.85), r % 2 ? 'Y' : 'C'); }
      pfxRect(c, cx, 9, 1, 4, 'k'); pfxRect(c, cx - 4, 13, 9, 9, 'k'); pfxRect(c, cx - 3, 12, 7, 11, 'k');
      for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) pfxPx(c, cx - 3 + i, 13 + j, (i + j + k) % 3 === 0 ? 'w' : (i + j) % 2 ? 'S' : 's');
      if (pfxTick(t, 6) % 2) pfxSpr(c, PFX_SPRITES.sparkleS, cx + 4, 14);
      pfxBackShadow(c, t, a);
    },
    front(c, t, a) {
      for (let i = 0; i < 4; i++) { const st = 0.6 + i * 1.1, k = ((t - st) % 4.4) / 4.4; if (t < st) continue; const side = i % 2 ? 1 : -1, y = Math.round(a.top + 4 - k * 22), x = a.ox + side * (a.g.rx + 3 + Math.round(Math.sin(k * 9) * 3)); if (y >= 11 && y < GROUND - 3) pfxSprTint(c, PFX_NOTE, x, y, ['p', 'b', 'y', 'g'][i]); }
      if (t > 6.4) { const rnd = pfxRng(77); for (let i = 0; i < 26; i++) { const x = Math.round(rnd() * W), sp = 12 + rnd() * 16, y = Math.round(((t - 6.4) * sp + rnd() * 50) % (GROUND - 10)) + 10; pfxPx(c, x + pfxSin(t + i, 4, 1), y, ['p', 'y', 'C', 'g', 'r'][i % 5]); } }
    }
  },

  /* ☔ Regentag · Hände über dem Kopf, dann Schirm in der rechten Hand, linke Hand testet den Regen, Kopf schaut umher, Pfützenhüpfer mit Armen und Beinen */
  rain: {
    dur: PFX_SCENE_SEC, sound: 'spray', line: 'Zum Glück habe ich meinen Schirm!',
    pose(t) {
      const j = pfxArc(t, 6.6, 0.6, 3) + pfxArc(t, 7.4, 0.6, 3), air = j > 0.5, alt = pfxAlt(t, 6);
      const base = { dx: t < 6 ? pfxSin(t, 1.4, 1) : 0, dy: -Math.round(j), squash: pfxBetween(t, 7.2, 7.4) ? 1 : 0 };
      if (t < 0.9) return Object.assign(base, { mood: 'sad', armL: 1, armR: 1, nod: 1, legL: alt, legR: 1 - alt });                          // Hände über den Kopf, Trippelschritte
      return Object.assign(base, { mood: 'happy', armR: 0.5, armL: air ? 1 : pfxBetween(t, 2.0, 4.0) ? 0.5 : 0, legL: air ? 2 : 0, legR: air ? 2 : 0, turn: air ? 0 : [0, -1, 0, 1][Math.floor(t / 1.1) % 4] });
    },
    back(c, t, a) {
      pfxDither(c, 0, 9, W, 22, 'S', 2, 0); pfxDither(c, 0, 31, W, GROUND - 31, 'S', 1, 0);
      for (let i = 0; i < 4; i++) { const cx = ((i * 24 + Math.floor(t * 3)) % 100) - 10; pfxRect(c, cx, 11, 18, 4, 'k'); pfxRect(c, cx + 1, 11, 16, 3, 'S'); pfxRect(c, cx + 3, 9, 11, 3, 'k'); pfxRect(c, cx + 4, 10, 9, 2, 'S'); } // Wolken
      for (let i = 0; i < 26; i++) { const x = (i * 7 + 3) % W, y = 16 + ((pfxTick(t, 16) * 3 + i * 11) % (GROUND - 16)); pfxPx(c, x, y, 'C'); pfxPx(c, x - 1, y - 1, 'b'); }
      for (let i = 0; i < 3; i++) { const k = ((t * 1.2 + i / 3) % 1), px = 10 + i * 27; pfxRect(c, px - 5, GROUND - 1, 11, 1, 'C'); if (k < 0.6) { const rr = 1 + Math.round(k * 7); pfxPx(c, px - rr, GROUND - 1, 'k'); pfxPx(c, px + rr, GROUND - 1, 'k'); } }
      pfxBackShadow(c, t, a);
    },
    front(c, t, a) {
      if (t < 0.9) { for (let i = 0; i < 10; i++) { const x = (i * 8 + 5) % W, y = 16 + ((pfxTick(t, 16) * 3 + i * 13) % (GROUND - 16)); if (Math.abs(x - a.ox) < a.g.rx + 6 && y > a.top - 6) pfxPx(c, x, y, 'C'); } return; }
      const hw = clamp(a.g.rx + 6, 9, 22), cy = Math.max(13, a.top - 6) + Math.max(0, 3 - Math.floor((t - 0.9) * 12));
      for (let j = 0; j < 6; j++) { const w = Math.round(hw * Math.sqrt(1 - Math.pow((5 - j) / 6, 2))); for (let i = -w; i <= w; i++) pfxPx(c, a.ox + i, cy + j, (Math.floor((i + 40) / 3)) % 2 ? 'r' : 'w'); pfxPx(c, a.ox - w - 1, cy + j, 'k'); pfxPx(c, a.ox + w + 1, cy + j, 'k'); }
      const hh = pfxHand(a, 1, 0.5), hx = Math.min(a.ox + hw - 2, hh.x); // Griff endet in der rechten Hand
      pfxRect(c, a.ox - hw, cy + 6, hw * 2 + 1, 1, 'k'); pfxPx(c, a.ox, cy - 1, 'k'); pfxRect(c, hx, cy + 7, 1, Math.max(2, hh.y - cy - 7), 'k'); pfxPx(c, hx - 1, hh.y, 'k');
      for (let i = 0; i < 6; i++) { const k = ((t * 3 + i * 0.37) % 1), s = i % 2 ? 1 : -1; if (pfxTick(t, 10) % 3 !== i % 3) continue; pfxPx(c, a.ox + s * (hw - 1 - i % 3 * 3), cy - 1 - (i % 2), 'C'); pfxPx(c, a.ox + s * (hw + 1 + (i % 2)), cy + 6 + Math.round(k * 7), 'b'); }
      for (let i = 0; i < 12; i++) { const x = (i * 6 + 2) % W, y = 16 + ((pfxTick(t, 16) * 3 + i * 9) % (GROUND - 16)); if (Math.abs(x - a.ox) > hw + 2) pfxPx(c, x, y, 'b'); }
      if (pfxBetween(t, 2.0, 4.0) && pfxAlt(t, 6)) { const h = pfxHand(a, -1, 0.5); pfxPx(c, h.x - 1, h.y - 3, 'C'); pfxPx(c, h.x, h.y - 5, 'b'); } // Tropfen landen in der linken Hand
      if (t > 6.6 && t < 8.2) { const k = pfxTick(t, 12); PFX_SIDES.forEach((s, i) => { pfxPx(c, a.ox + s * (a.g.brx + 2 + (k % 4)), GROUND - 2 - ((k + i) % 3), 'C'); }); } // Pfützenhüpfer
    }
  },

  /* 🕹️ Zocken · beide Hände halten die Konsole (Daumen tippen, Fuß wippt), Ausweichen mit dem Kopf, Leben verloren = Arme sinken, Sieg = Konsole als Pokal hoch */
  gaming: {
    dur: PFX_SCENE_SEC, sound: 'sel', line: 'Highscore! Na gut … fast.',
    pose(t) {
      const lose = pfxBetween(t, 5.0, 6.2), win = pfxBetween(t, 6.4, 8.6), tap = pfxAlt(t, 8);
      if (lose) return { mood: 'sad', armL: 0.1, armR: 0.1, nod: 1 };
      if (win) { const air = pfxArc(t, 6.4 + Math.floor((t - 6.4) / 0.55) * 0.55, 0.55, 3); return { mood: 'happy', armL: 1, armR: 1, dy: -Math.round(air), legL: air > 0.5 ? 2 : 0, legR: air > 0.5 ? 2 : 0, turn: [-1, 0, 1, 0][pfxTick(t, 4) % 4] }; }
      return { mood: 'happy', dx: pfxSin(t, 8, 1), armL: tap ? 0.5 : 0.4, armR: tap ? 0.4 : 0.5, nod: 1, turn: t > 1 ? [0, -1, 0, 1][Math.floor(t * 1.5) % 4] : 0, legL: tap ? 1 : 0 };
    },
    back(c, t, a) { pfxDither(c, 0, 9, W, H - 9, 'k', 1, 0); pfxBackShadow(c, t, a); },
    front(c, t, a) {
      const p = PFX_DEFS.gaming.pose(t, {}), win = pfxBetween(t, 6.4, 8.6), w = clamp(a.g.brx * 2 + 2, 14, 24), sw = w - 6, x = a.ox - (w >> 1), flash = pfxAlt(t, 10);
      const y = win ? Math.max(12, a.top - 11) : pfxHand(a, 1, p.armR).y - 3 + pfxPop(t, 0.3, 5), m = Math.floor(t * 6);
      pfxRect(c, x - 1, y - 1, w + 2, 11, 'k'); pfxRect(c, x, y, w, 9, 'u'); pfxRect(c, x + 3, y + 1, sw, 5, 'k'); pfxRect(c, x + 4, y + 2, sw - 2, 3, 'G');
      pfxPx(c, x + 5 + (m % (sw - 4)), y + 3, 'k'); pfxPx(c, x + sw + 1 - (m % (sw - 3)), y + 4, 'k'); pfxRect(c, x + 4, y + 4, sw - 2, 1, 'g'); // Minispiel läuft
      pfxRect(c, x + 1, y + 7, 3, 1, 'k'); pfxRect(c, x + 2, y + 6, 1, 3, 'k'); pfxPx(c, x + w - 4, y + 7, 'r'); pfxPx(c, x + w - 2, y + 7, 'y');
      if (t > 0.5) {
        pfxText(c, '1UP', 3, 11, flash ? 'r' : 'y'); const score = Math.min(9999, Math.floor((t - 0.5) * 520) + (t > 6.4 ? 1800 : 0)); pfxText(c, String(score).padStart(4, '0'), 56, 11, 'k', 'Y');
        const lives = t < 5.0 ? 3 : 2; for (let i = 0; i < lives; i++) pfxSpr(c, PFX_SPRITES.heartS, 3 + i * 6, 18);
      }
      if (pfxBetween(t, 6.4, 8.6)) { const sp = pfxSpot(a, 9, 11, 1, 1); pfxText(c, 'HI', sp.x, sp.y + 3, 'r'); if (pfxTick(t, 8) % 2) pfxSpr(c, PFX_SPRITES.sparkleL, sp.x + 8, sp.y); }
    }
  },

  /* 🥘 Kochen · Kochmütze, linke Hand rührt mit der Kelle im Topf, rechte Hand wendet den Pfannkuchen (Kopf schaut mit), am Ende wird serviert */
  cooking: {
    dur: PFX_SCENE_SEC, sound: 'eat', line: 'Voilà! Das Tagesmenü ist fertig!',
    pose(t) {
      const cycle = (t - 1.0) % 2.4, fly = t > 1.0 && cycle < 0.9, jerk = fly && cycle < 0.25, serve = t > 7.4, stir = t > 1.0 && !serve;
      return { mood: pfxAlt(t, 2.5) ? 'happy' : 'eat', dy: -pfxAlt(t, 4), armR: serve ? 0.5 : jerk ? 0.6 : 0.2, armL: serve ? 0.5 : stir ? 0.2 + 0.25 * pfxAlt(t, 6) : 0.2,
        turn: serve ? 0 : fly ? 1 : stir ? -1 : 0, nod: serve ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      const p = PFX_DEFS.cooking.pose(t, {}), hw = a.g.brx + 7, x0 = a.ox - hw, ty = GROUND - 7, hx = Math.min(a.g.rx, 7);
      // Kochmütze (an der Kopfform ausgerichtet)
      const hy = Math.max(11, a.top - 5) + pfxPop(t, 0.1, 4);
      pfxRect(c, a.ox - hx, hy + 2, hx * 2 + 1, 4, 'k'); pfxRect(c, a.ox - hx + 1, hy + 1, hx * 2 - 1, 5, 'k'); pfxRect(c, a.ox - hx + 1, hy + 2, hx * 2 - 1, 3, 'w'); pfxRect(c, a.ox - hx + 2, hy, hx * 2 - 3, 2, 'w'); pfxRect(c, a.ox - hx + 1, hy + 4, hx * 2 - 1, 1, 's');
      pfxRect(c, x0, ty, hw * 2 + 1, 8, 'k'); pfxRect(c, x0 + 1, ty + 1, hw * 2 - 1, 6, 'S'); pfxRect(c, x0, ty, hw * 2 + 1, 1, 'k'); pfxRect(c, x0 + 1, ty + 1, hw * 2 - 1, 1, 's');
      pfxRect(c, x0 + 3, ty + 4, 2, 2, 'r'); pfxRect(c, x0 + hw * 2 - 4, ty + 4, 2, 2, 'r');
      const cycle = (t - 1.0) % 2.4, fly = t > 1.0 && cycle < 0.9, jerk = fly && cycle < 0.25 ? 2 : 0, px = a.right + 2, py = ty - 5 - jerk;
      pfxRect(c, px, py + 2, 9, 2, 'k'); pfxRect(c, px + 1, py + 2, 7, 1, 'S'); pfxRect(c, px + 9, py + 2, 4, 1, 'n'); // Pfanne, Griff zur rechten Hand
      const h = fly ? Math.round(pfxArc(cycle, 0, 0.9, 12)) : 0, side = fly && cycle > 0.45;
      pfxRect(c, px + 2, py - h, 5, 2, 'k'); pfxRect(c, px + 3, py - h, 3, 1, side ? 'y' : 'o');
      if (t > 1.0 && pfxTick(t, 6) % 2) { pfxPx(c, px + 1, py - 2, 'y'); pfxPx(c, px + 7, py - 3, 'o'); }
      // Topf mit Dampf + Zutaten
      const tx = x0 + 5; pfxRect(c, tx, ty - 5, 8, 5, 'k'); pfxRect(c, tx + 1, ty - 4, 6, 3, 'S'); pfxRect(c, tx - 1, ty - 4, 1, 2, 'k'); pfxRect(c, tx + 8, ty - 4, 1, 2, 'k');
      if (t > 1.0 && t < 7.4) { const hL = pfxHand(a, -1, p.armL), tip = tx + 3 + (pfxAlt(t, 6) ? 2 : 0); pfxLine(c, hL.x + 1, hL.y, tip, ty - 5, 'n'); pfxPx(c, tip, ty - 4, 's'); } // Kelle von der linken Hand
      for (let i = 0; i < 3; i++) { const k = ((t * 0.9 + i / 3) % 1), y = Math.round(ty - 7 - k * 10); if (y > 10) pfxSpr(c, PFX_SPRITES.steam, tx + 2 + pfxSin(t + i, 3, 1), y); }
      pfxRect(c, x0 + hw * 2 - 9, ty - 3, 4, 3, 'k'); pfxRect(c, x0 + hw * 2 - 8, ty - 2, 2, 1, 'r'); pfxRect(c, x0 + hw * 2 - 4, ty - 3, 2, 3, 'o'); pfxPx(c, x0 + hw * 2 - 4, ty - 4, 'g');
      if (t > 7.4) { // Servieren: Teller liegt in beiden Händen
        const d = Math.min(0, pfxHand(a, -1, 0.5).y - (ty - 3)); pfxRect(c, a.ox - 5, ty - 3 + d, 11, 1, 'k'); pfxRect(c, a.ox - 4, ty - 4 + d, 9, 1, 'w'); pfxRect(c, a.ox - 3, ty - 6 + d, 7, 2, 'o');
        if (pfxTick(t, 6) % 2) pfxSpr(c, PFX_SPRITES.sparkleL, a.ox + 4, ty - 10 + d); pfxRise(c, PFX_SPRITES.heartS, a.ox - a.g.rx - 5, a.top + 8, t, 7.5, 1.2, 12);
      }
    }
  }
});

/* ---------- v3.130: Gesichtsteile in den Alltagsszenen (zeitlich grob an die Szenen angelehnt, 9,2 s) ---------- */
const PFX_SCENE_FACE = {
  sleep: t => t < 1.6 ? { mouth: 'o', mouthOpen: 2, lid: 0.5 } : t < 4 ? { lid: 0.5, mouth: 'flat' } : { lid: 1, mouth: 'smile', nose: pfxTick(t, 2) % 4 === 0 ? 'drip' : null },
  wake: t => t < 1.2 ? { lid: 1, mouth: 'frown' } : t < 2.4 ? { lid: 0.5, gazeX: 1, mouth: 'flat' } : t < 3.6 ? { mouth: 'o', mouthOpen: 3 } : { mouth: 'grin', cheek: 1 },
  breakfast: t => ({ mouth: t > 8 ? 'smile' : pfxTick(t, 6) % 2 ? 'o' : 'flat', mouthOpen: 2, nose: t < 1 ? 'sniff' : null, cheek: t > 7 ? 1 : 0 }),
  teeth: t => t < 7.5 ? { mouth: 'grin', gazeY: -1 } : { mouth: 'smile', cheek: 1 },
  coffee: t => t < 1.4 ? { lid: 0.5, mouth: 'flat' } : t < 6 ? { mouth: pfxTick(t, 3) % 3 === 0 ? 'whistle' : 'smile', nose: pfxTick(t, 3) % 3 === 1 ? 'sniff' : null } : { gazeX: pfxTick(t, 10) % 2 ? 1 : -1, mouth: 'grin' },
  shower: t => t < 1 ? { mouth: 'o', mouthOpen: 2 } : t < 7 ? { lid: 1, mouth: pfxTick(t, 2) % 2 ? 'whistle' : 'smile' } : { mouth: 'grin', cheek: 1 },
  reading: t => ({ gazeX: [-1, 0, 1][pfxTick(t, 2.5) % 3], gazeY: 1, mouth: t > 5.5 && t < 6.6 ? 'o' : 'flat', mouthOpen: 2 }),
  fitness: t => t < 8 ? { mouth: 'grin', cheek: 2, cheekCol: 'hot', lid: pfxTick(t, 1.1) % 2 ? 0.5 : 0 } : { mouth: 'wide', mouthOpen: 2, cheek: 1 },
  dance: t => ({ mouth: pfxTick(t, 3) % 2 ? 'wide' : 'smile', mouthOpen: 2, wink: pfxTick(t, 1.5) % 4 === 1 ? 1 : 0, cheek: 1 }),
  rain: t => t < 1.5 ? { gazeY: -1, mouth: 'o', mouthOpen: 2 } : t < 4.5 ? { gazeX: pfxTick(t, 1.5) % 2 ? 1 : -1, mouth: 'smile' } : t < 6 ? { gazeY: -1, mouth: 'tongue' } : { mouth: 'wide', mouthOpen: 2 },
  gaming: t => t < 4 ? { gazeY: 1, mouth: 'tongue' } : t < 5 ? { gazeY: 1, mouth: 'frown', nose: 'scrunch' } : t < 7.5 ? { gazeY: 1, mouth: 'flat' } : { mouth: 'wide', mouthOpen: 3, cheek: 2 },
  cooking: t => t < 3 ? { nose: 'sniff', mouth: 'whistle' } : t < 6 ? { gazeY: 1, mouth: 'o', mouthOpen: 1 } : { mouth: 'grin', cheek: 1 }
};
Object.keys(PFX_SCENE_FACE).forEach(id => { if (PFX_DEFS[id]) PFX_DEFS[id].face = PFX_SCENE_FACE[id]; });

/* v3.159: Textvarianten – jede Alltagsszene hat mehrere Schlusssätze (der erste ist der Originalsatz).
   pfxSceneLine() wählt zufällig und nie zweimal hintereinander denselben; pfxEnd() (99-dev-pixel-fx.js) ruft es auf, wenn der Lauf keinen eigenen Satz (st.line) mitbringt. */
const PFX_SCENE_LINES = {
  sleep: ['Gute Nacht … träum was Schönes! 💤', 'Gähn … bis morgen, ja? 💤', 'Mond an, Pixelmon aus. Schlaf gut! 🌙', 'Ich zähle Pixel-Schäfchen … eins … zwei … 💤', 'Zzz … morgen wieder volle Energie!'],
  wake: ['Guten Morgen! Was machen wir heute?', 'Aaah … schon hell? Na gut, ich bin wach!', 'Guten Morgen! Ich hab so schön geträumt.', 'Auf geht’s – der Tag wartet auf uns!', 'Mhm … noch fünf Minuten? Nein, ich bin bereit! ☀️'],
  breakfast: ['Mmmh! Das war lecker!', 'Frühstück ist die beste Mahlzeit!', 'Satt und zufrieden. Danke! 😋', 'Krümel überall … aber es hat geschmeckt!', 'Ohne Frühstück geht bei mir gar nichts.'],
  teeth: ['Jetzt blitzt das Lächeln wieder!', 'Sauber! Zeig mal deine Zähne … hihi.', 'Zähneputzen – erledigt. Minzig frisch! ✨', 'Schrubb, schrubb, fertig!', 'Strahlend weiß wie ein frischer Pixel!'],
  coffee: ['Ahhh … genau das habe ich gebraucht.', 'Kaffeepause – die beste Erfindung überhaupt.', 'Jetzt kann der Tag kommen! ☕', 'Mmh, so ein Schlückchen Ruhe tut gut.', 'Nur kurz durchatmen … und weiter geht’s.'],
  shower: ['Frisch und flauschig!', 'Plitsch, platsch – wie neugeboren!', 'Herrlich! Jetzt rieche ich nach Seife. 🫧', 'Sauber von den Antennen bis zu den Zehen!', 'Das war eine Wohltat. Danke fürs Duschen!'],
  reading: ['Nur noch ein Kapitel …', 'Spannend! Ich muss unbedingt wissen, wie es weitergeht.', 'Lesen macht klug – und gemütlich. 📖', 'Oh, die Stelle gefällt mir besonders gut.', 'Zack, schon wieder eine Seite weiter.'],
  fitness: ['Puh! Ganz schön anstrengend!', 'Muskeln glühen – so soll es sein! 💪', 'Noch ein bisschen, dann bin ich ein Held.', 'Geschafft! Jetzt habe ich mir was verdient.', 'Schwitzen macht Spaß – fast.'],
  dance: ['YEAH! Noch eine Runde!', 'Tanzen kann ich bis morgen früh! 🎶', 'Hast du meine Drehung gesehen?', 'Der Beat steckt in meinen Pixeln!', 'Wow, was für ein Rhythmus! Nochmal!'],
  rain: ['Zum Glück habe ich meinen Schirm!', 'Regen? Mir egal – ich hab meinen Schirm! ☔', 'Pfützen sind die besten Spielplätze.', 'Plitsch, platsch – ich mag das Wetter!', 'Drinnen ist’s gemütlich, draußen rauscht’s. Schön!'],
  gaming: ['Highscore! Na gut … fast.', 'Noch ein Versuch, dann klappt’s bestimmt!', 'Level geschafft! Das war knapp. 🎮', 'Nicht schummeln – das war ehrlich verdient!', 'Game over? Niemals – nur Pause!'],
  cooking: ['Voilà! Das Tagesmenü ist fertig!', 'Es duftet schon so gut! 🍳', 'Ein Hauch Salz, ein Hauch Pixelstaub – fertig!', 'Guten Appetit! Ich koste nur kurz …', 'Meisterkoch am Herd – ich liebe es!']
};
const _pfxLineLast = {};
function pfxSceneLine(id) {
  const L = PFX_SCENE_LINES[id];
  if (!L || !L.length) return (PFX_DEFS[id] || {}).line || '';
  let i = Math.floor(Math.random() * L.length);
  if (L.length > 1 && i === _pfxLineLast[id]) i = (i + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length; // nie zweimal derselbe Satz hintereinander
  _pfxLineLast[id] = i;
  return L[i];
}
