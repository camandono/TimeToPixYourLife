/* ================= REITER-ANIMATIONEN (v3.204) =================
   Je Reiter eine seltene, eigene Pixelmon-Animation ÜBER der App (Wunsch von Andi, 29.11.2026):
     pet    – Gehäuse putzen (im Display als Pixel-FX 'putzen', danach glänzt das Gehäuse und verblasst langsam)
     arena  – Bazooka: zielt auf einen echten Gegner auf der Seite, Rakete, KAWUMM, Gegner kommt benommen zurück
     quests – Fähnchen: nach der letzten Quest des Tages hisst es unten ein Fähnchen (STUMM – Quest-Reiter ist Ruhezone)
              Zettel-Assistent (v3.208): ein Notizzettel mit Schnurrbart und Büroklammer bietet Hilfe an – „Ich bin schon sein Partner!“, Flip-Flop
     shop   – Schaufensterbummel: drückt sich die Nase an einem Artikel platt; zu teuer → leere Taschen, eine Motte fliegt raus
     more   – Hausmeister: wischt mit dem Staubwedel über die Kacheln, poliert den Pokal bei „Erfolge“
   Regeln: Figur zeichnet auf eigener Leinwand (#racv, pointer-events:none) – Bedienung bleibt frei. Reiterwechsel, Fenster,
   Ausflug, App im Hintergrund → sofort Ende, alles zurückgesetzt. Nur Optik: nichts am Spielstand außer Merkern in S.ui.
   Automatisch: selten (RA_CFG), nur wenn die Vorrang-Regel 'effect' erlaubt, Pixelmonster wach. DEV-Pult: Knöpfe „Reiter-Animation“.
   Neue Animation: Eintrag in RA_DEFS (tab, dur, name, start, draw) – Rest (Leinwand, Abbruch, Auslöser, DEV) kommt automatisch.
   Doku: docs/12-welt-ausflug.md (Abschnitt Reiter-Animationen), docs/16-register.md. Test: tests/reiter-anim.test.js */
const RA_CFG = { tickMs: 15000, minOnTab: 20000, chance: .12, gapMs: 2 * 3600000, cleanChance: .05, shineMs: 30 * 60000 };
let _ra = null, _raTab = { tab: '', since: 0 };

const raK = () => clamp(Math.round(innerWidth / 130), 2, 3);
const raNavTop = () => { const n = document.getElementById('nav'); return n ? n.getBoundingClientRect().top : innerHeight - 80; };
const raTopMin = () => ((document.getElementById('topbar') || {}).offsetHeight || 48) + 6;
function raVisible(el) { const r = el.getBoundingClientRect(); return r.width > 20 && r.height > 20 && r.top > raTopMin() + 20 && r.bottom < raNavTop() - 4 && r.left >= 0 && r.right <= innerWidth; }
function raQuiet() { return (_ra && _ra.def.tab === 'quests') || (typeof soundQuiet === 'function' && soundQuiet()); }
function raSnd(n) { if (raQuiet()) return; if (typeof lifeSnd === 'function') lifeSnd(n); else sfx(n); }
function raPuff(st, x, y, n, cols, sp = 90) { for (let i = 0; i < n; i++) st.fx.push({ x, y, vx: (Math.random() - .5) * sp, vy: -Math.random() * sp * .8, g: 120, life: .5 + Math.random() * .4, c: cols[i % cols.length] }); }

/* Pixelmonster als Figur (gleiche Zeichnung wie draußen): x = Mitte, y = Füße (Bildschirm-px) */
function raPet(c, st, x, y, ps = {}) {
  const p = S.pet, k = st.k, g = speciesGeo(p.stage, p.line), key = [ps.mood || 'happy', ps.squash || 0, +!!ps.armsUp, +!!ps.step, ps.turn || 0, FRAME >> 2].join('|');
  if (key !== st.sprKey) { st.sprKey = key; const oc = st.off.getContext('2d'); oc.clearRect(0, 0, W, H); drawPetCached(oc, p.line, p.stage, { mood: ps.mood || 'happy', shiny: p.shiny, blink: false, frame: FRAME, squash: ps.squash || 0, armsUp: !!ps.armsUp, step: !!ps.step, look: p.look, turn: ps.turn || 0 }, p.equip, 40, GROUND - g.bottom); }
  st.m = Math.max(6, g.brx * k + 2); st.hh = (g.bottom - g.top) * k;
  c.save(); if (ps.clipY != null) { c.beginPath(); c.rect(0, 0, c.canvas.width, Math.round(ps.clipY)); c.clip(); }
  c.drawImage(st.off, Math.round(x - 40 * k), Math.round(y - GROUND * k), W * k, H * k); c.restore();
}
/* Pixel-Block-Zeichner relativ zu (ox, oy), Blockgröße u, Richtung d (spiegelt x) */
const raR = (c, ox, oy, u, d) => (x, y, w, h, col) => { c.fillStyle = col; const a = Math.round(ox + d * x * u), b = Math.round(ox + d * (x + w) * u); c.fillRect(Math.min(a, b), Math.round(oy + y * u), Math.max(1, Math.abs(b - a)), Math.max(1, Math.round(h * u))); };
/* Sprengung (wie beim Gegner-Alarm): Blitz, Druckwelle, Brocken aus einer Leinwand, Krachwort */
function raBoom(st, x, y, size, src) {
  const bits = []; if (src && src.width) { const n = 4, sw = src.width / n, sh = src.height / n, cs = size / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) bits.push({ sx: i * sw, sy: j * sh, sw, sh, x: x + (i - 1.5) * cs, y: y + (j - 1.5) * cs, vx: (i - 1.5) * (120 + Math.random() * 150), vy: (j - 1.5) * 100 - 170 - Math.random() * 120, r: (Math.random() - .5) * 14 }); }
  st.boom = { x, y, size, src, bits, t0: performance.now(), word: pick(typeof WALK_ZAP_BOOM !== 'undefined' ? WALK_ZAP_BOOM : ['BUMM!']) };
  raPuff(st, x, y, 36, ['#ffe14f', '#ff8fc7', '#ffffff', '#5ce1e6', '#ff3d6d', '#ff8a00'], 160); raSnd('shatter');
  const red = typeof pfxReduced === 'function' && pfxReduced(); const shake = red && (red.all || red.screenShake);
  if (!shake) { const v = document.getElementById('view'); if (v) { v.classList.remove('zapshake'); void v.offsetWidth; v.classList.add('zapshake'); setTimeout(() => v.classList.remove('zapshake'), 420); } }
}
function raBoomDraw(c, st, ts) {
  const B = st.boom; if (!B) return; const e = (ts - B.t0) / 1000, k = st.k; if (e > 1.4) { st.boom = null; return; }
  if (B.bits.length) { c.save(); c.globalAlpha = Math.max(0, 1 - e / 1.3); const cs = B.size / 4; B.bits.forEach(q => { c.save(); c.translate(Math.round(q.x + q.vx * e), Math.round(q.y + q.vy * e + 420 * e * e)); c.rotate(Math.round(q.r * e * 4) * Math.PI / 8); c.drawImage(B.src, q.sx, q.sy, q.sw, q.sh, -cs / 2, -cs / 2, cs, cs); c.restore(); }); c.restore(); }
  if (e < .45) { const f = e / .45, r = B.size * (.35 + f * .9); c.save(); c.globalAlpha = 1 - f; c.fillStyle = f < .3 ? '#ffffff' : f < .6 ? '#ffe14f' : '#ff8a00'; c.beginPath(); c.arc(B.x, B.y, r * (1 - f * .5), 0, Math.PI * 2); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(2, k * 1.5); c.beginPath(); c.arc(B.x, B.y, r * 1.25, 0, Math.PI * 2); c.stroke(); c.restore(); }
  if (e > .05 && e < 1.1 && typeof WALK_ZAP_FONT !== 'undefined') { const f = (e - .05) / 1.05, fu = Math.max(3, Math.round(k * 2.2 * Math.min(1, f * 6))), wd = [...B.word].reduce((s, ch) => s + ((WALK_ZAP_FONT[ch] || ['#'])[0].length + 1) * fu, 0);
    let x0 = Math.round(B.x - wd / 2); const y0 = Math.round(B.y - B.size * .55 - f * 30 * k); c.save(); c.globalAlpha = f > .7 ? (1 - f) / .3 : 1;
    [...B.word].forEach((ch, n) => { const g = WALK_ZAP_FONT[ch] || ['#']; [[1, '#1a1030'], [0, n % 2 ? '#ffe14f' : '#ff5ab0']].forEach(([o, col]) => { c.fillStyle = col; g.forEach((row, j) => [...row].forEach((h, i) => { if (h === '#') c.fillRect(x0 + (i + o * .4) * fu, y0 + (j + o * .4) * fu + (n % 2 ? -fu : 0), fu, fu); })); }); x0 += (g[0].length + 1) * fu; });
    c.restore(); }
}

/* Sprechblase auf der Leinwand (Text der App-Schrift), Spitze nach unten; side 1 = Spitze links, -1 = rechts */
function raBubble(c, x, y, text, k, side = 1) {
  c.save(); c.font = '700 12px system-ui, -apple-system, sans-serif'; const maxW = Math.min(170, innerWidth * .45), words = text.split(' '), lines = [''];
  words.forEach(w => { const tl = (lines[lines.length - 1] + ' ' + w).trim(); if (c.measureText(tl).width > maxW && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tl; });
  const lw = Math.max(...lines.map(l => c.measureText(l).width)), bw = Math.round(lw + 14), bh = lines.length * 15 + 8;
  let bx = Math.round(side > 0 ? x - 14 : x - bw + 14); bx = Math.max(4, Math.min(innerWidth - bw - 4, bx)); const by = Math.round(y - bh);
  c.fillStyle = '#1a1030'; c.fillRect(bx + 2, by + 2, bw, bh); c.fillRect(bx - 2, by - 2, bw + 4, bh + 4); c.fillStyle = '#ffffff'; c.fillRect(bx, by, bw, bh);
  const tx = Math.max(bx + 8, Math.min(bx + bw - 14, Math.round(x))); c.fillStyle = '#1a1030'; c.beginPath(); c.moveTo(tx - 2, by + bh); c.lineTo(tx + 10, by + bh); c.lineTo(tx + (side > 0 ? 0 : 10), by + bh + 9); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(tx + 1, by + bh - 1); c.lineTo(tx + 7, by + bh - 1); c.lineTo(tx + (side > 0 ? 2 : 8), by + bh + 4); c.fill();
  c.fillStyle = '#1a1030'; c.textBaseline = 'top'; lines.forEach((l, i) => c.fillText(l, bx + 7, by + 5 + i * 15)); c.restore();
}
/* Flip-Flop (Draufsicht, dreht sich) */
function raFlip(c, x, y, k, a) {
  c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(Math.round(a * 2) * Math.PI / 8); const R = raR(c, 0, 0, k, 1);
  R(-3, -6, 7, 13, '#1a1030'); R(-2, -5, 5, 11, '#ff5ab0'); R(-2, -5, 5, 1, '#ff9fd2'); R(-2, 4, 5, 1, '#c42f84'); R(0, -3, 1, 3, '#5ce1e6'); R(-2, -1, 2, 1, '#5ce1e6'); R(1, -1, 2, 1, '#5ce1e6'); c.restore();
}
/* v3.224: Zettel-Assistent (Notizzettel mit Schnurrbart, Büroklammer ohne Gesicht) – drinnen (RA zettel) und draußen (65b) gleich */
function raNote(c, zx, zy, rot, sq, u, t, hurt) {
  c.save(); c.translate(Math.round(zx), Math.round(zy)); c.rotate(rot); c.scale(1, sq); const R = raR(c, 0, 0, u, 1);
        R(-9, -8, 19, 19, '#1a1030'); R(-8, -7, 17, 17, '#ffe96a'); R(-8, -7, 17, 2, '#fff4a6'); R(6, 7, 3, 3, '#e6c240'); R(6, 7, 1, 1, '#1a1030');   // Zettel mit Eselsohr
        [-1, 2].forEach(yy => R(-5, yy + 3, 9, 1, '#d9b96a'));                                                                                     // Linien
        const bl = !hurt && Math.floor(t * 3) % 7 === 0;
        [-4, 3].forEach(ex => { R(ex - 1, -4, 4, 4, '#1a1030'); R(ex, -3, 2, 2, '#ffffff'); if (hurt) { R(ex - 1, -4, 1, 1, '#1a1030'); R(ex + 2, -1, 1, 1, '#1a1030'); R(ex, -2, 2, 1, '#1a1030'); } else if (!bl) R(ex + (t > 2.2 && t < 3.9 ? -1 : 1), -2, 1, 1, '#1a1030'); else R(ex, -2, 2, 1, '#1a1030'); }); // Glubschaugen
        R(-5, 1, 3, 1, '#6b3e1f'); R(-2, 1, 4, 2, '#6b3e1f'); R(2, 1, 3, 1, '#6b3e1f'); R(-6, 0, 1, 1, '#6b3e1f'); R(5, 0, 1, 1, '#6b3e1f');                    // Schnurrbart
        R(-6, -11, 4, 1, '#1a1030'); R(-7, -10, 1, 7, '#1a1030'); R(-2, -10, 1, 5, '#1a1030'); R(-6, -10, 3, 1, '#c9cfdb'); R(-6, -9, 1, 6, '#c9cfdb'); R(-3, -9, 1, 4, '#c9cfdb'); R(-5, -8, 1, 4, '#939db3'); // Büroklammer (ohne Gesicht) steckt oben
  c.restore();
}
/* ---------- Die Animationen ---------- */
const RA_DEFS = {
  bazooka: { tab: 'arena', dur: 4.6, name: 'Arena: Bazooka', ico: '💥',
    start(st) { const L = [...document.querySelectorAll('#view canvas[data-foe]')].filter(raVisible);
      if (!L.length) { if (typeof FOES === 'undefined' || typeof foeThumb !== 'function') return false; /* v3.224: kein Gegner sichtbar → ein zufälliger Boss taucht auf */
        st.el = null; st.spawn = { look: pick(FOES.map(f => f.look)), x: Math.round(innerWidth * (.55 + Math.random() * .3)), y: Math.round(raTopMin() + (raNavTop() - raTopMin()) * (.28 + Math.random() * .3)) }; st.dir = 1; st.x = 54; return true; }
      st.el = L.find(e => e.dataset.foe) || L[0]; const r = st.el.getBoundingClientRect(); st.dir = r.left + r.width / 2 > innerWidth / 2 ? 1 : -1; st.x = st.dir > 0 ? 54 : innerWidth - 54; return true; },
    draw(c, st, t, ts) {
      const k = st.k, y0 = raNavTop() - 4, sp = st.spawn, r = st.el ? st.el.getBoundingClientRect() : { left: sp.x - 26 * k, top: sp.y - 26 * k, width: 52 * k, height: 52 * k }, tx = r.left + r.width / 2, ty = r.top + r.height / 2, u = k;
      if (sp && !st.hit) { const e = Math.min(1, t / .3), s = Math.round(r.width * e), sh = t > 2 ? (Math.floor(t * 30) % 2 ? 2 : -2) * k : Math.round(Math.sin(t * 9) * k); if (s > 0) c.drawImage(foeThumb(sp.look, 48), Math.round(tx - s / 2 + sh), Math.round(ty - s / 2), s, s); if (!st.pp) { st.pp = 1; raPuff(st, tx, ty, 10, ['#ffffff', '#b9a8e8']); } }
      const rise = t < .5 ? 1 - t / .5 : t > 4.1 ? (t - 4.1) / .4 : 0, y = y0 + Math.round(rise * (st.hh || 60));
      const aim = Math.atan2(ty - (y - (st.hh || 60) * .8), Math.max(30, (tx - st.x) * st.dir)), hold = t > .55 && t < 2.6;
      if (hold) { const hx = st.x + st.dir * st.m * .25, hy = y - st.hh * .8, rec = t > 1.6 && t < 1.85 ? (1.85 - t) * 10 : 0; c.save(); c.translate(Math.round(hx - st.dir * rec), Math.round(hy)); c.scale(st.dir, 1); c.rotate(Math.max(-1.1, Math.min(.4, aim)));
        const R = raR(c, 0, 0, u, 1), O = (x, yy, w, h) => R(x - 1, yy - 1, w + 2, h + 2, '#1a1030');
        O(-8, -3, 22, 6); O(14, -4, 3, 8); O(-11, -4, 3, 8); O(-2, 3, 3, 4);
        R(-8, -3, 22, 6, '#58d26b'); R(-8, -3, 22, 1, '#a8f0a0'); R(-8, 2, 22, 1, '#2f8a3c'); R(14, -4, 3, 8, '#3a3a4a'); R(-11, -4, 3, 8, '#ff5ab0'); R(-2, 3, 3, 4, '#6d3fd9');
        [[-4, -1], [4, -1]].forEach(([sx, sy]) => { R(sx, sy - 1, 1, 3, '#ffe14f'); R(sx - 1, sy, 3, 1, '#ffe14f'); });
        if (t < 1.6) { R(17, -1, 2, 2, Math.floor(t * 10) % 2 ? '#ffe14f' : '#ff8a00'); } c.restore();
        st.mz = { x: hx + st.dir * Math.cos(aim) * 17 * u, y: hy + Math.sin(aim) * 17 * u }; }
      raPet(c, st, st.x, y, { clipY: y0, turn: st.dir, mood: t < 1.1 ? 'surprised' : t < 2.3 ? 'idle' : 'happy', armsUp: t > 2.6 && t < 4.1 && Math.floor(t * 6) % 2 === 0, squash: t > 1.6 && t < 1.75 ? 1 : 0 });
      if (t > 1.1 && t < 1.6 && !st.said) { st.said = 1; raSnd('gasp'); }
      if (t >= 1.6 && t < 2.3 && st.mz) { // Rakete mit Rauchspur
        if (!st.fired) { st.fired = 1; st.from = { ...st.mz }; raSnd('hit'); raPuff(st, st.mz.x, st.mz.y, 10, ['#ffffff', '#c9c9d9'], 60); }
        const e = (t - 1.6) / .7, x = st.from.x + (tx - st.from.x) * e, yy = st.from.y + (ty - st.from.y) * e - Math.sin(e * Math.PI) * 40, a = Math.atan2(ty - st.from.y, tx - st.from.x);
        if (Math.random() < .8) st.fx.push({ x, y: yy, vx: (Math.random() - .5) * 20, vy: -10, g: -20, life: .6, c: Math.random() < .5 ? '#d9d9e6' : '#ffffff' });
        c.save(); c.translate(Math.round(x), Math.round(yy)); c.rotate(a); const R = raR(c, 0, 0, u, 1);
        R(-5, -2, 9, 4, '#1a1030'); R(-4, -1, 7, 2, '#ffffff'); R(3, -1, 2, 2, '#ff3d6d'); R(-6, -3, 2, 1, '#ff3d6d'); R(-6, 2, 2, 1, '#ff3d6d'); R(-8 - Math.floor(t * 20) % 2, -1, 2, 2, '#ffe14f'); c.restore(); }
      if (t >= 2.3 && !st.hit) { st.hit = 1; const big = Math.max(48, Math.min(r.width, r.height)); raBoom(st, tx, ty, big, sp ? foeThumb(sp.look, 48) : st.el.tagName === 'CANVAS' ? st.el : null); if (st.el) st.el.style.visibility = 'hidden'; S.stats.raBoom = (S.stats.raBoom || 0) + 1; }
      if (t >= 3.4 && st.hit === 1) { st.hit = 2; if (st.el) { st.el.style.visibility = ''; st.el.classList.add('ra-dizzy'); } else st.hit = 3; }
      if (st.hit === 2 && t < 4.4) { const n = 3, rr = r.width * .35; for (let i = 0; i < n; i++) { const a = t * 5 + i * 2.1; c.fillStyle = '#ffe14f'; const sx = Math.round(tx + Math.cos(a) * rr), sy = Math.round(r.top + 4 + Math.sin(a) * rr * .3); c.fillRect(sx - k, sy, 3 * k, k); c.fillRect(sx, sy - k, k, 3 * k); } }
    },
    end(st) { if (st.el) { st.el.style.visibility = ''; st.el.classList.remove('ra-dizzy'); } } },

  flag: { tab: 'quests', dur: 5.2, name: 'Quests: Fähnchen (alles geschafft)', ico: '🚩',
    start(st) { st.x = innerWidth - 70; return true; },
    draw(c, st, t) {
      const k = st.k, y0 = raNavTop() - 4, rise = t < .5 ? 1 - t / .5 : t > 4.7 ? (t - 4.7) / .5 : 0, y = y0 + Math.round(rise * (st.hh || 60)), px = st.x - 26 * k / 2;
      const pole = clamp((t - .8) / .6, 0, 1), ph = Math.round(30 * k * pole), fx = Math.round(px), fy = Math.round(y0 - ph);
      if (pole > 0) { c.fillStyle = '#1a1030'; c.fillRect(fx - k, fy - k, 3 * k, ph + k); c.fillStyle = '#c9c9d9'; c.fillRect(fx, fy, k, ph); c.fillStyle = '#ffe14f'; c.fillRect(fx - k, fy - 2 * k, 3 * k, 2 * k); }
      if (pole >= 1) { const up = clamp((t - 1.4) / .7, 0, 1), fyy = Math.round(y0 - ph * (.25 + .7 * up)), wv = Math.floor(t * 5) % 2;
        for (let i = 0; i < 12; i++) { const h = Math.round((8 - i * .55) * k), dy = Math.round(Math.sin(t * 6 + i * .6) * k * (wv ? 1 : .6)); c.fillStyle = '#1a1030'; c.fillRect(fx + k + i * k, fyy + dy - k, k, h + 2 * k); c.fillStyle = i % 4 < 2 ? '#ff5ab0' : '#ff8fc7'; c.fillRect(fx + k + i * k, fyy + dy, k, h); }
        c.fillStyle = '#ffffff'; c.fillRect(fx + 4 * k, fyy + 3 * k, 2 * k, 2 * k); }
      const hop = t > 2.2 && t < 4.5 ? Math.abs(Math.sin((t - 2.2) * Math.PI * 1.6)) : 0;
      raPet(c, st, st.x, y - Math.round(hop * 6 * k), { clipY: y0, turn: -1, mood: 'happy', armsUp: t < 1.4 || hop > .3, step: t > .5 && t < .8 });
      if (t > 2.2 && t < 4.5 && Math.floor(t * 4) % 3 === 0 && Math.random() < .3) raPuff(st, st.x, y - st.hh, 1, ['#ff3d6d', '#ffe14f'], 30);
    } },

  zettel: { tab: 'quests', dur: 7.4, name: 'Quests: Zettel-Assistent kriegt den Flip-Flop', ico: '🩴',
    start(st) { st.x = 58; st.zx = Math.round(innerWidth * .66); st.zy = Math.round(raTopMin() + (raNavTop() - raTopMin()) * .38); return true; },
    draw(c, st, t) {
      const k = st.k, u = Math.round(k * 1.4), y0 = raNavTop() - 4, rise = t < .5 ? 1 - t / .5 : t > 6.9 ? (t - 6.9) / .5 : 0, py = y0 + Math.round(rise * (st.hh || 60));
      // Zettel: fliegt flatternd rein, wird getroffen, knickt um und segelt beleidigt davon
      let zx = st.zx, zy = st.zy, rot = Math.sin(t * 3) * .08, sq = 1;
      if (t < .9) { const e = t / .9; zx = innerWidth + 60 - (innerWidth + 60 - st.zx) * (1 - Math.pow(1 - e, 2)); zy = st.zy - Math.sin(e * Math.PI) * 30; rot = Math.sin(t * 14) * .25; }
      else if (t < 4.1) { zy = st.zy + Math.round(Math.sin(t * 4) * 3 * k); zx = st.zx + (t > 1 && t < 3.3 ? Math.round(Math.sin(t * 9) * k) : 0); }
      else { const e = t - 4.1; sq = e < .25 ? 1 - e * 1.6 : .6; zx = st.zx + e * 110 + Math.sin(e * 6) * 20; zy = st.zy + e * e * 160; rot = .6 + e * 2.2; }
      if (zy < innerHeight + 80) raNote(c, zx, zy, rot, sq, u, t, t > 4.1);
      if (t > 1.1 && t < 3.3) raBubble(c, st.zx - 10, st.zy - 12 * k, 'Hallo! Soll ich dir bei deinen Quests helfen? Ich bin ein super Assistent!', k, 1);
      // Pixelmonster: kommt hoch, ist empört, wirft den Flip-Flop
      const thr = t > 3.6 && t < 3.9;
      raPet(c, st, st.x, py, { clipY: y0, turn: 1, mood: t < 2.4 ? 'surprised' : t < 4.1 ? 'idle' : 'happy', armsUp: thr || (t > 4.5 && t < 6.6 && Math.floor(t * 5) % 2 === 0), squash: t > 2.4 && t < 3.5 ? 1 : 0 });
      if (t > 2.5 && t < 3.6) raBubble(c, st.x + 20, py - (st.hh || 60) - 8 * k, 'Ich bin schon sein Partner!', k, -1);
      if (t > 3.6 && t < 4.1) { const e = (t - 3.6) / .5, fx = st.x + (st.zx - st.x) * e, fy = py - st.hh * .7 + (st.zy - (py - st.hh * .7)) * e - Math.sin(e * Math.PI) * 60; raFlip(c, fx, fy, k, t * 14); }
      if (t >= 4.1 && t < 5.4) { const e = t - 4.1; raFlip(c, st.zx - e * 60, st.zy + e * 140 + e * e * 200 - 40 * Math.sin(e * 4), k, 2 + e * 9);
        if (!st.bonk) { st.bonk = 1; raPuff(st, st.zx, st.zy - 6 * k, 14, ['#ffe14f', '#ffffff', '#ff8fc7'], 120); raSnd('hit'); S.stats.zettel = (S.stats.zettel || 0) + 1; }
        if (e < .8) { for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.6, sx = Math.round(st.zx + Math.cos(a) * 12 * k), sy = Math.round(st.zy - 10 * k + Math.sin(a) * 3 * k); c.fillStyle = '#ffe14f'; c.fillRect(sx - k, sy, 3 * k, k); c.fillRect(sx, sy - k, k, 3 * k); } } }
    } },

  window: { tab: 'shop', dur: 5.6, name: 'Shop: Schaufensterbummel', ico: '🛍️',
    start(st) { const L = [...document.querySelectorAll('#view .shopit[data-item]')].filter(raVisible); if (!L.length) return false;
      const pr = el => ((typeof ITEM !== 'undefined' && ITEM[el.dataset.item]) || {}).price || 0, own = el => !!(S.owned && S.owned[el.dataset.item]);
      const exp = L.filter(e => !own(e) && pr(e) > (S.coins || 0)); st.el = pick(exp.length ? exp : L); st.broke = exp.includes(st.el); return true; },
    draw(c, st, t) {
      const k = st.k, r = st.el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + 2, appear = t < .3 ? t / .3 : t > 5.2 ? 0 : 1;
      if (t < .05 && !st.p0) { st.p0 = 1; raPuff(st, x, y - 20, 10, ['#ffffff', '#ff8fc7', '#ffe14f']); raSnd('bling'); }
      if (t > 5.2 && !st.p1) { st.p1 = 1; raPuff(st, x, y - 20, 10, ['#ffffff', '#ff8fc7', '#ffe14f']); }
      if (!appear) return;
      const press = t > .6 && t < 2.2, sad = st.broke && t > 2.6;
      raPet(c, st, x, y + (press ? Math.round(2 * k) : 0), { turn: 0, mood: sad ? 'sad' : t > .6 ? 'happy' : 'surprised', squash: press ? 2 : 0, armsUp: !st.broke && t > 2.6 && Math.floor(t * 5) % 2 === 0 });
      if (press && t > 1.1) { const d = (t - 1.1) % .7 / .7; c.fillStyle = '#5ce1e6'; c.fillRect(Math.round(x + st.m * .2), Math.round(y - st.hh * .35 + d * st.hh * .45), k, Math.round(k * 2)); } // Sabber-Tropfen
      if (press) { c.fillStyle = '#ff3d6d'; [[-1, 0], [1, 0]].forEach(([s]) => { const hx = Math.round(x + s * st.m * .9), hy = Math.round(y - st.hh - 4 * k - Math.sin(t * 4) * k); c.fillRect(hx - k, hy, k, k); c.fillRect(hx + k, hy, k, k); c.fillRect(hx - 2 * k, hy + k, 5 * k, k); c.fillRect(hx - k, hy + 2 * k, 3 * k, k); c.fillRect(hx, hy + 3 * k, k, k); }); }
      if (st.broke && t > 2.6) { // Taschen umgestülpt + Motte
        [-1, 1].forEach(s => { const px = Math.round(x + s * (st.m + k)), py = Math.round(y - st.hh * .4); c.fillStyle = '#1a1030'; c.fillRect(px - 2 * k, py - k, 4 * k, 5 * k); c.fillStyle = '#ffffff'; c.fillRect(px - k, py, 2 * k, 3 * k); });
        const e = (t - 2.8) / 2.2; if (e > 0) { const mx = Math.round(x + Math.sin(e * 9) * 18 + e * 40), my = Math.round(y - st.hh * .4 - e * 120), w = Math.floor(t * 12) % 2; c.fillStyle = '#c9b8a0'; c.fillRect(mx - (w ? 3 : 2) * k, my - (w ? k : 0), (w ? 2 : 1) * k, k * 2); c.fillRect(mx + k, my - (w ? k : 0), (w ? 2 : 1) * k, k * 2); c.fillStyle = '#6b5a4a'; c.fillRect(mx - k, my, 2 * k, k * 2); }
        if (t > 2.7 && !st.sn) { st.sn = 1; raSnd('sigh'); } }
      else if (t > 2.6 && Math.random() < .2) raPuff(st, x, y - st.hh, 1, ['#ffcf3f', '#ffe14f'], 50);
    } },

  janitor: { tab: 'more', dur: 6.6, name: 'Mehr: Hausmeister mit Staubwedel', ico: '🧹',
    start(st) { const L = [...document.querySelectorAll('#view .menu [data-more]')].filter(raVisible); if (L.length < 2) return false;
      const i = Math.floor(Math.random() * Math.max(1, L.length - 2)); st.tiles = L.slice(i, i + 3); const a = L.find(e => e.dataset.more === 'ach'); if (a && !st.tiles.includes(a) && Math.random() < .5) st.tiles[st.tiles.length - 1] = a; return true; },
    draw(c, st, t) {
      const k = st.k, n = st.tiles.length, seg = 6 / n, i = Math.min(n - 1, Math.floor(t / seg)), lt = t - i * seg, el = st.tiles[i]; if (!el.isConnected) return;
      const r = el.getBoundingClientRect(), x = r.left + r.width * (.3 + .4 * ((lt / seg * 2) % 1)), y = r.top + 2;
      if (lt < .05 && st.pi !== i) { st.pi = i; raPuff(st, x, y - 20, 8, ['#ffffff', '#c9b8e8']); raSnd('boing'); }
      raPet(c, st, x, y, { turn: Math.floor(lt * 2) % 2 ? 1 : -1, mood: 'happy', step: Math.floor(lt * 6) % 2 === 0, armsUp: Math.floor(lt * 8) % 2 === 0 });
      const sw = Math.sin(lt * 14), hx = x + st.m * .7, hy = y - st.hh * .55, ex = hx + sw * 6 * k, ey = hy - 10 * k; // Staubwedel
      c.fillStyle = '#8a5427'; const nn = Math.ceil(Math.hypot(ex - hx, ey - hy) / k); for (let j = 0; j <= nn; j++) c.fillRect(Math.round(hx + (ex - hx) * j / nn), Math.round(hy + (ey - hy) * j / nn), k, k);
      [['#ff8fc7', 0, 0], ['#ffe14f', -2, -1], ['#5ce1e6', 2, -1], ['#ff5ab0', 0, -2]].forEach(([col, dx, dy]) => { c.fillStyle = col; c.fillRect(Math.round(ex + dx * k - k), Math.round(ey + dy * k - k), 3 * k, 2 * k); });
      if (Math.random() < .5) st.fx.push({ x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height * .6, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 30, g: 30, life: .7, c: Math.random() < .5 ? '#b9b0a0' : '#d8d0c4' });
      if (el.dataset.more === 'ach' && lt > seg * .4) { const s = Math.floor(lt * 6) % 2; c.fillStyle = '#ffffff'; const sx = Math.round(r.left + 28), sy = Math.round(r.top + r.height / 2 - 10); c.fillRect(sx - (s ? 3 : 2) * k, sy, (s ? 7 : 5) * k, k); c.fillRect(sx, sy - (s ? 3 : 2) * k, k, (s ? 7 : 5) * k); if (!st.shn) { st.shn = 1; raSnd('bling'); } }
      if (t > 6.3 && !st.out) { st.out = 1; raPuff(st, x, y - 20, 10, ['#ffffff', '#ff8fc7', '#ffe14f']); }
    } }
};

/* ---------- Ablauf ---------- */
function raCan(def, user) {
  const p = S.pet; if (!p || p.dead || !p.stage || p.sleeping || p.lightOff || S.walk || S.trip || S.focus || S.petPause) return false;
  if (S.ui.tab !== def.tab || document.querySelector('#mod .sheet') || document.hidden) return false;
  return typeof vrMay !== 'function' || vrMay('effect', user ? { user: true } : {});
}
function raStart(id, user) {
  const def = RA_DEFS[id]; if (pixelWorldPaused() || !def || _ra || !raCan(def, user)) return false;
  const st = { id, def, t0: performance.now(), k: raK(), fx: [], off: Object.assign(document.createElement('canvas'), { width: W, height: H }), m: 10, hh: 50 };
  st.off.getContext('2d').imageSmoothingEnabled = false; try { const g = speciesGeo(S.pet.stage, S.pet.line); st.m = g.brx * st.k + 2; st.hh = (g.bottom - g.top) * st.k; } catch (e) { logErr('67:geo', e); }
  if (!def.start(st)) return false;
  const cv = document.createElement('canvas'); cv.id = 'racv'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv); st.cv = cv; st.ctx = cv.getContext('2d');
  _ra = st; S.ui.raLast = S.ui.raLast || {}; S.ui.raLast[def.tab] = now(); track('tab_anim', { id }); taktAdd('reiter', raFrame); return true;   // v3.243: zentraler Takt
}
function raEnd(why) {
  const st = _ra; if (!st) return; _ra = null; taktDel('reiter'); try { if (st.def.end) st.def.end(st); } catch (e) { logErr('67:end', e); } st.cv.remove();
  if (why === 'done') save();
}
function raFrame(ts) {
  const st = _ra; if (!st) return taktDel('reiter');
  const t = (ts - st.t0) / 1000, def = st.def;
  if (S.ui.tab !== def.tab || S.walk || document.hidden || document.querySelector('#mod .sheet') || (typeof screenCovered === 'function' && screenCovered()) || (st.el && !st.el.isConnected)) return raEnd('abort');
  if (t > def.dur) return raEnd('done');
  const c = st.ctx; if (st.cv.width !== innerWidth || st.cv.height !== innerHeight) { st.cv.width = innerWidth; st.cv.height = innerHeight; } c.clearRect(0, 0, st.cv.width, st.cv.height); c.imageSmoothingEnabled = false;
  const dt = Math.min(.05, (ts - (st.last || ts)) / 1000); st.last = ts;
  st.fx = st.fx.filter(q => (q.life -= dt) > 0); st.fx.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; });
  try { def.draw(c, st, t, ts); raBoomDraw(c, st, ts); } catch (e) { logErr('67:' + st.id, e); return raEnd('error'); }
  const b = Math.max(2, st.k); st.fx.forEach(q => { c.globalAlpha = Math.min(1, q.life * 2); c.fillStyle = q.c; c.fillRect(Math.round(q.x), Math.round(q.y), b, b); }); c.globalAlpha = 1;
}
/* Quests: letzte Quest des Tages geschafft (Aufruf aus 70-patches, „alles geschafft“) */
function raAllDone() { try { if (S.ui.raFlag === dkey()) return; setTimeout(() => { if (raStart('flag')) { S.ui.raFlag = dkey(); save(); } }, 1600); } catch (e) { logErr('67:alldone', e); } }

/* ---------- Gehäuse putzen (Pixel-Reiter): Pixel-FX im Display + Glanz auf dem Gehäuse ---------- */
function raCleanReg() {
  if (typeof PFX_DEFS === 'undefined' || PFX_DEFS.putzen) return;
  PFX_DEFS.putzen = { dur: 7.2, line: 'Blitzblank! Jetzt glänzt mein Zuhause.', endAnim: 'happy',
    pose(t) { if (t < .8) return { gazeX: 1, mouth: 'o' }; if (t > 6.4) return { armR: 1, armL: 1, mouth: 'wide', mouthOpen: 1, cheek: 1 }; const s = pfxTick(t, 6) % 2; return { armR: s ? .9 : .5, armL: .2, gazeX: s ? 1 : -1, mouth: 'smile', dx: Math.round(Math.sin(t * 2.2) * 6), nod: s }; },
    front(c, t, a) {
      const smudges = [[12, 18], [30, 30], [55, 16], [66, 38], [20, 44], [47, 46]], cx = 40 + Math.round(Math.sin((t - .8) * 2.2) * 28), cy = 18 + Math.round(((t - .8) * 6) % 34);
      smudges.forEach(([x, y], i) => { const gone = t > 1 + i * .8; if (!gone) { pfxRect(c, x, y, 4, 2, '#b9a98a'); pfxPx(c, x + 1, y - 1, '#c9bb9c'); pfxPx(c, x + 3, y + 2, '#a8987a'); } else if (t < 1.4 + i * .8) { pfxPx(c, x + 1, y, '#ffffff'); pfxPx(c, x + 2, y - 1, '#ffffff'); } });
      if (t > .8 && t < 6.4) { pfxRect(c, cx - 3, cy - 2, 7, 5, '#1a1030'); pfxRect(c, cx - 2, cy - 1, 5, 3, '#5ce1e6'); pfxPx(c, cx - 2, cy - 1, '#b8fbff'); if (pfxTick(t, 8) % 2) { pfxPx(c, cx + 4, cy - 3, '#ffffff'); pfxPx(c, cx - 4, cy + 3, '#b8fbff'); } }
      if (t > 6.4) { const s = Math.round((t - 6.4) * 50); for (let i = 0; i < 3; i++) { const x = (s + i * 26) % 96 - 8; for (let j = 0; j < 8; j++) pfxPx(c, x + j, 12 + j * 2, '#ffffff'); } }
    },
    cleanup() { try { S.ui.shineAt = now(); save(); raShine(); } catch (e) { logErr('67:clean', e); } } };
}
function raClean(user) {
  raCleanReg(); if (user && typeof _pfx !== 'undefined' && _pfx && _pfx.source === 'game') pfxEnd('interrupt');
  if (!(typeof pfxCanRun === 'function' && pfxCanRun()) || (typeof _pfx !== 'undefined' && _pfx) || (!user && typeof vrMay === 'function' && !vrMay('effect'))) return false;
  if (typeof _say !== 'undefined') { _say.until = 0; try { showBubble(); } catch (e) { logErr('67:bub', e); } }
  if (!pfxStart('putzen', { source: user ? 'dev' : 'game' })) return false; if (typeof _life !== 'undefined' && _life) _life.lane = 3;
  S.ui.raClean = dkey(); S.stats.cleaned = (S.stats.cleaned || 0) + 1; track('tab_anim', { id: 'putzen' }); save(); return true;
}
/* Glanz auf dem Gehäuse (v3.242 neu): EIN weicher Lichtschimmer läuft einmal über das frisch geputzte Gehäuse und ist dann weg.
   Früher: schräge Streifen für 30 Min. (Pseudo-Element mit mix-blend-mode + Helligkeits-Animation) – die flackerten auf dem Handy,
   kamen nach jedem Reiterwechsel wieder (raTick alle 15 s) und lagen beim Ei als Rechteck über der Rundung. Jetzt: eigenes Kind-Element,
   an die Gehäuseform geschnitten (border-radius: inherit + overflow), nur transform-Animation, räumt sich nach 1,6 s selbst weg. */
function raShine(sweep = true) {
  const dv = document.querySelector('.device'); if (!dv) return; dv.classList.remove('shiny'); dv.style.removeProperty('--shine');   // Altlast (v3.204–v3.241) entfernen
  const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
  if (!sweep || part) return;
  const old = dv.querySelector('.raglint'); if (old) old.remove();
  const g = document.createElement('i'); g.className = 'raglint'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = '<b></b>'; dv.appendChild(g); setTimeout(() => g.remove(), 1700);
}

function raTick() {
  try {
    if (!S || !S.ui || (typeof screenCovered === 'function' && screenCovered())) return; const tab = S.ui.tab; if (tab !== _raTab.tab) { _raTab = { tab, since: now() }; if (_ra && _ra.def.tab !== tab) raEnd('abort'); }
    if (_ra || now() - _raTab.since < RA_CFG.minOnTab) return;   // v3.242: kein Dauer-Glanz mehr (flackerte), nur noch der einmalige Schimmer nach dem Putzen
    if (tab === 'pet') { if (S.ui.raClean !== dkey() && Math.random() < RA_CFG.cleanChance) raClean(false); return; }
    const ids = Object.keys(RA_DEFS).filter(id => RA_DEFS[id].tab === tab && id !== 'flag'); if (!ids.length) return;
    if (now() - ((S.ui.raLast || {})[tab] || 0) < RA_CFG.gapMs || Math.random() > RA_CFG.chance) return;
    raStart(pick(ids), false);
  } catch (e) { logErr('67:tick', e); }
}
setInterval(raTick, RA_CFG.tickMs);
/* DEV-Pult: Liste für die Knöpfe */
function raDevList() { return [{ id: 'putzen', ico: '🧽', name: 'Pixel: Gehäuse putzen', tab: 'pet' }].concat(Object.entries(RA_DEFS).map(([id, d]) => ({ id, ico: d.ico, name: d.name, tab: d.tab }))); }
function raDevGo(id) {
  const it = raDevList().find(x => x.id === id); if (!it) return; if (S.walk) return toast('Erst das magische Tor schließen.');
  if (typeof closeModal === 'function') closeModal(); if (S.ui.tab !== it.tab) { S.ui.tab = it.tab; renderView(); }
  setTimeout(() => { const ok = id === 'putzen' ? raClean(true) : raStart(id, true); if (!ok) toast(id === 'putzen' ? 'Geht gerade nicht (Pixelmonster wach im Pixel-Reiter?).' : 'Geht gerade nicht – passendes Ziel sichtbar? (Gegner, Artikel, Kacheln)'); }, 450);
}
ACHIEVEMENTS.push(['clean1', 'Blitzblank', 'Dein Pixelmonster hat das Gehäuse geputzt', s => (s.stats.cleaned || 0) >= 1],
  ['raboom1', 'Raketenstart', 'Bazooka-Treffer in der Arena', s => (s.stats.raBoom || 0) >= 1],
  ['zettel1', 'Mein Partner!', 'Dein Pixelmonster hat einen aufdringlichen Zettel-Assistenten vertrieben', s => (s.stats.zettel || 0) >= 1]);
