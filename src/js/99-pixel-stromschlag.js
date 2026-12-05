/* ================= STROMSCHLAG BEIM LADEKABEL (v3.262, Wunsch von Andi) =================
   Steckst du das Ladekabel ins Handy, bekommt das Pixelmonster einen Stromschlag – im Display (Pixel-Stil) und, wenn es gerade
   durch den Magischen Port draußen ist, auch draußen (echt gezeichnet: Lichtbögen, Blitzen, Ruß, Rauch).
   Erkennung: Battery Status API (navigator.getBattery, Ereignis chargingchange – „lädt“ wird wahr). Nur bei sichtbarer App,
   höchstens alle 20 s. Ohne diese Schnittstelle passiert einfach nichts.
   Display: PFX_DEFS.stromschlag (Zappeln, Lichtbögen, Blitzlicht, abstehende Haare, danach Ruß und Rauch, benommen).
   Draußen: o.shock = Startzeit → walkShockDraw (Lichtbögen um das Pixelmonster, Zittern, Flackern, danach verrußt). */
const SHOCK_CFG = { dur: 3.4, outMs: 2600, gapMs: 20000 };
let _shockLast = 0;

PFX_DEFS.stromschlag = {
  dur: SHOCK_CFG.dur,
  pose(t) {
    if (t < .25) { const k = Math.min(1, t / .25); return { mood: 'surprised', dy: -1 - Math.round(3 * Math.sin(k * Math.PI * 1.5)), squash: 1 + Math.floor(k * 2) }; } // federnder Einstieg
    if (t < 1.7) { const k = pfxTick(t, 20); return { mood: 'surprised', armsUp: true, dx: k % 2 ? 1 : -1, dy: k % 3 ? 0 : -1, squash: 1 + k % 2 }; }   // zappelt
    if (t < 2.7) return { mood: 'sad', dy: 0, nod: pfxTick(t, 4) % 2 };                                                                       // benommen
    return { mood: 'happy', dy: 0 };
  },
  back(c, t) { if (t > .25 && t < 1.7 && pfxTick(t, 20) % 4 === 0) pfxDither(c, 0, 9, W, H - 9, '#ffffff', 2); },   // Blitzlicht
  front(c, t, a) {
    const tk = pfxTick(t, 20), cx = a.ox, top = a.top, bot = a.feet, L = a.left - 2, Rr = a.right + 2;
    if (t > .2 && t < 1.7) {
      for (let i = 0; i < 4; i++) {   // Lichtbögen rund ums Pixelmonster
        const s = (tk * 7 + i * 13) % 97, x0 = i % 2 ? L : Rr, y0 = top + (s % Math.max(1, bot - top)), x1 = cx + ((s % 9) - 4), y1 = top - 2 + (s % 5);
        let x = x0, y = y0; const n = 6;
        for (let k = 1; k <= n; k++) { const nx = Math.round(x0 + (x1 - x0) * k / n + ((s + k * 5) % 3) - 1), ny = Math.round(y0 + (y1 - y0) * k / n + ((s + k * 3) % 3) - 1);
          const steps = Math.max(Math.abs(nx - x), Math.abs(ny - y)) || 1; for (let j = 0; j <= steps; j++) pfxPx(c, Math.round(x + (nx - x) * j / steps), Math.round(y + (ny - y) * j / steps), (i + k) % 3 ? '#5ce1e6' : '#ffffff'); x = nx; y = ny; }
      }
      for (let i = 0; i < 5; i++) { const hx = cx - 4 + i * 2, h = 2 + ((tk + i) % 3); for (let k = 0; k < h; k++) pfxPx(c, hx + (k % 2), top - 1 - k, '#ffe14f'); }   // Haare stehen ab
      if (tk % 2) for (let i = 0; i < 6; i++) pfxPx(c, L + ((tk * 11 + i * 17) % (Rr - L + 1)), top + ((tk * 5 + i * 7) % Math.max(1, bot - top)), '#ffffff');   // Funken
    }
    if (t >= 1.7) {   // Ruß und Rauch
      const e = Math.min(1, (t - 1.7) / 1.4); for (let i = 0; i < 5; i++) pfxPx(c, cx - 3 + ((i * 7) % 7), top + 3 + ((i * 5) % Math.max(1, bot - top - 4)), e < .8 ? '#2a2236' : '#4a4258');
      for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i * .33) % 1, x = cx - 2 + i * 2 + Math.round(Math.sin(t * 4 + i) * 1), y = Math.round(top - 2 - ph * 9); if (ph < .85) pfxRect(c, x, y, 2, 2, ph < .4 ? '#8a8494' : '#bdb6c8'); }
      if (t < 2.7) { const r = pfxTick(t, 6) % 4; [[-2, -4], [2, -5], [0, -6]].forEach(([dx, dy], i) => pfxPx(c, cx + dx + (i === r % 3 ? 1 : 0), top + dy, '#ffe14f')); }   // Sternchen (benommen)
    }
  },
  cleanup() {}
};
DEV_PIXEL_CONTENT.push({ id: 'rx-stromschlag', kind: 'reaction', group: 'reaktion', title: '⚡ Stromschlag (Ladekabel)', description: 'Ladekabel eingesteckt: Lichtbögen, Zappeln, Blitzlicht, abstehende Haare, danach Ruß, Rauch und benommen.', tags: ['charger', 'shock'], runner: 'pfx', handler: 'stromschlag', trigger: ['charger'], weight: 1, cooldown: 20, priority: 1 });   // nur über den Auslöser „charger“ (Ladekabel)

/* Auslöser */
function chargeShock(src = 'charger') {
  const p = S && S.pet; if (!p || p.dead || !p.stage || p.sleeping || document.hidden) return false;
  if (src === 'charger' && Date.now() - _shockLast < SHOCK_CFG.gapMs) return false; _shockLast = Date.now();
  sfx('zap'); setTimeout(() => sfx('zap'), 220); if (S.settings.vib && navigator.vibrate) try { navigator.vibrate([60, 40, 90, 40, 60]); } catch (e) { logErr('shock:vib', e); }
  if (S.walk && typeof _wk !== 'undefined' && _wk && _wk.o) { if (_wk.o.st === 'bubble' && typeof walkBubbleRelease === 'function') walkBubbleRelease('shock'); /* v3.264: Blase platzt, Pixelmonster fällt heraus – Stromschlag läuft wie gehabt */ _wk.o.shock = performance.now(); return true; }   // draußen
  if (S.ui.tab !== 'pet' || typeof pfxCanRun !== 'function' || !pfxCanRun()) return false;
  if (typeof _pfx !== 'undefined' && _pfx && _pfx.source !== 'game') return false;   // laufende DEV-/Nutzer-Animation nicht unterbrechen
  if (typeof devAnyAnimationActive === 'function' && devAnyAnimationActive() && !(_pfx && _pfx.source === 'game')) return false;
  return pfxStart('stromschlag', { source: 'game' });
}
if (typeof navigator !== 'undefined' && navigator.getBattery) navigator.getBattery().then(b => {
  let was = b.charging; b.addEventListener('chargingchange', () => { try { if (b.charging && !was) chargeShock('charger'); was = b.charging; } catch (e) { logErr('shock:batt', e); } });
}).catch(e => logErr('shock:getBattery', e));

/* Draußen: Lichtbögen, Zittern, Flackern, danach verrußt (aus walkDraw nach dem Pixelmonster) */
function walkShockOn(o, ts) { return o.shock && ts - o.shock < SHOCK_CFG.outMs; }
function walkShockFilter(o, ts) { if (!o.shock) return ''; const e = (ts - o.shock) / SHOCK_CFG.outMs; if (e >= 1.6) { o.shock = 0; return ''; }
  if (e < .55) return Math.floor(ts / 45) % 2 ? 'brightness(2.2) saturate(.2)' : 'brightness(.7) contrast(1.3)';   // Flackern
  return `brightness(${(.45 + Math.min(1, (e - .55) / 1) * .55).toFixed(2)}) sepia(${(.5 * (1 - Math.min(1, (e - .55)))).toFixed(2)})`; }   // verrußt, erholt sich
function walkShockDraw(c, o, ts, x, y) {
  if (!walkShockOn(o, ts)) return; const e = (ts - o.shock) / SHOCK_CFG.outMs, cy = y - o.hh / 2;
  if (e < .55) { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 5; i++) { const a0 = Math.random() * Math.PI * 2, a1 = a0 + Math.PI * (.6 + Math.random() * .8), r0 = o.m * (1.1 + Math.random() * .4), n = 7;
      c.beginPath(); for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n, rr = r0 + (Math.random() - .5) * 10; c.lineTo(x + Math.cos(a) * rr, cy + Math.sin(a) * rr * (o.hh / (2 * o.m))); }
      c.strokeStyle = 'rgba(92,240,255,.45)'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke(); }
    const g = c.createRadialGradient(x, cy, 4, x, cy, o.hh * 1.3); g.addColorStop(0, 'rgba(160,240,255,.35)'); g.addColorStop(1, 'rgba(160,240,255,0)'); c.fillStyle = g; c.fillRect(x - o.hh * 1.3, cy - o.hh * 1.3, o.hh * 2.6, o.hh * 2.6); c.restore(); }
  else { c.save(); for (let i = 0; i < 3; i++) { const ph = ((ts - o.shock) / 900 + i * .33) % 1; c.globalAlpha = (1 - ph) * .5; c.fillStyle = '#7a7486'; c.beginPath(); c.arc(x - 8 + i * 8 + Math.sin(ts / 200 + i) * 3, y - o.hh - ph * 30, 4 + ph * 6, 0, Math.PI * 2); c.fill(); } c.restore(); }
}
