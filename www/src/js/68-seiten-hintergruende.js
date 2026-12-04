/* ================= SEITEN-HINTERGRÜNDE (v3.219) =================
   Drei weitere Hintergründe hinter Ei/Konsole (Einstellung „Hintergrund Pixel-Ansicht“, Doppeltipp neben das Gerät):
     wald   – Pixelwald: Tannen in drei Ebenen, tagsüber Vögel, nachts Mond, Sterne und Glühwürmchen (Tageszeit wie „Wetter“)
     stadt  – Retro-Stadt: Häuser mit blinkenden Fenstern, Mond, ab und zu fährt eine Bahn durch
     kirsch – Kirschblüten: rosa Himmel, Berge in der Ferne, Blütenzweige, fallende Blütenblätter
   Gezeichnet in der kleinen Leinwand von PSKY (72-patches: pskyPaint ruft PSKY_EXTRA[mode] auf), 1 Pixel = 4 Bildschirm-Pixel.
   Neuer Hintergrund: Eintrag in PSKY_EXTRA + Name in PSKY_EXTRA_NAMES – Liste, Einstellungen und Doppeltipp holen ihn automatisch. */
const PSKY_EXTRA_NAMES = [['wald', 'Pixelwald'], ['stadt', 'Retro-Stadt'], ['kirsch', 'Kirschblüten']];
const pskyRect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
const pskyHash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

function pskyWald(c, w, h, t) {
  const ph = pskyPhase(), night = ph === 'nacht';
  if (night) { pskyBands(c, w, h, ['#0b1430', '#132a4a', '#1e3a52']); pskyStars(c, w, h * 0.6, t, .8); pskyMoon(c, Math.round(w * .86), Math.round(h * .22)); }
  else if (ph === 'abend') { pskyBands(c, w, h, ['#3a2a6a', '#a04a6a', '#ff9a5a']); pskySun(c, Math.round(w * .3), Math.round(h * .55), 6, '#ffb347', 'rgba(255,150,90,.35)'); }
  else if (ph === 'morgen') { pskyBands(c, w, h, ['#6a8ad8', '#c8a0d0', '#ffd0a0']); pskySun(c, Math.round(w * .2), Math.round(h * .5), 5, '#ffe08a', 'rgba(255,220,160,.35)'); }
  else { pskyBands(c, w, h, ['#4a9ae8', '#8ac8f0', '#d8f0ff']); pskySun(c, Math.round(w * .82), Math.round(h * .26), 4, '#ffe66b', 'rgba(255,240,170,.35)'); }
  const layers = night ? ['#0e2230', '#0a1a24', '#06121a'] : ph === 'abend' ? ['#5a3a5a', '#3a2a40', '#22182a'] : ['#5a9a7a', '#3a7a5a', '#245a3e'];
  layers.forEach((col, L) => { const base = h * (0.55 + L * 0.14), sz = 7 + L * 4, gap = 9 + L * 5;
    for (let i = -1; i < w / gap + 1; i++) { const x = i * gap + (L % 2 ? gap / 2 : 0) + pskyHash(i + L * 31) * 4, hh = sz * (1.6 + pskyHash(i * 3 + L) * .9), sw = L === 2 ? Math.round(Math.sin((t + i * 9) / 30)) : 0;
      for (let r = 0; r < hh; r++) { const ww = Math.round((r / hh) * sz * .9) + 1; pskyRect(c, x - ww + (r < hh * .3 ? sw : 0), base - hh + r, ww * 2, 1, col); }
      pskyRect(c, x - 1, base, 2, 3, col); }
    pskyRect(c, 0, base + 2, w, h - base, col); });
  if (night || ph === 'abend') for (let i = 0; i < 12; i++) { const on = Math.sin((t + i * 17) / 9) > .2; if (!on) continue; const x = (pskyHash(i) * w + Math.sin((t + i * 30) / 25) * 6) % w, y = h * (.62 + pskyHash(i + 9) * .3) + Math.sin((t + i * 11) / 14) * 3;
    c.fillStyle = '#e8ff7a'; c.fillRect(Math.round(x), Math.round(y), 1, 1); c.globalAlpha = .35; c.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); c.fillRect(Math.round(x), Math.round(y) - 1, 1, 3); c.globalAlpha = 1; }
  else for (let i = 0; i < 3; i++) { const x = ((t * (0.4 + i * .1) + i * 40) % (w + 20)) - 10, y = h * (.15 + i * .07) + Math.sin((t + i * 20) / 8) * 2, f = Math.floor(t / 4 + i) % 2;
    c.fillStyle = '#2a3a4a'; c.fillRect(Math.round(x), Math.round(y), 1, 1); c.fillRect(Math.round(x) - 1, Math.round(y) - f, 1, 1); c.fillRect(Math.round(x) + 1, Math.round(y) - f, 1, 1); }
}

function pskyStadt(c, w, h, t) {
  const ph = pskyPhase(), dark = ph === 'nacht' || ph === 'abend';
  if (ph === 'nacht') { pskyBands(c, w, h, ['#0c0a24', '#1e1450', '#3a1e6a']); pskyStars(c, w, h * .5, t, .7); pskyMoon(c, Math.round(w * .1), Math.round(h * .2)); }
  else if (ph === 'abend') { pskyBands(c, w, h, ['#2a1a5a', '#8a3a7a', '#ff7a5a']); pskySun(c, Math.round(w * .7), Math.round(h * .5), 7, '#ffb347', 'rgba(255,120,80,.35)'); }
  else { pskyBands(c, w, h, ['#6aa8e8', '#a8d4f4', '#e8f4ff']); PSKY.clouds.slice(0, 3).forEach(k => { k.x = (k.x + k.v * .6) % (w + 30); pskyCloud(c, k.x - 20, k.y, k.s, '#ffffff', '#d4e6f6'); }); }
  const far = dark ? '#2a2050' : '#9aaccc', near = dark ? '#16102e' : '#5a6a8a', win = dark ? ['#ffd86a', '#ffb84a', '#fff0a8'] : ['#3a4a6a', '#4a5a7a'];
  [[far, .5, 7, 0], [near, .62, 10, 1]].forEach(([col, top, bw, L]) => { let x = -2, i = 0;
    while (x < w) { const ww = bw + Math.round(pskyHash(i * 7 + L * 50) * bw * .8), hh = h * (1 - top) * (.35 + pskyHash(i * 13 + L) * .65), y = h - hh;
      pskyRect(c, x, y, ww - 1, hh, col); if (L === 1 && pskyHash(i + 3) < .4) { pskyRect(c, x + ww / 2 - 1, y - 4, 1, 4, col); if (dark && (t >> 3) % 2) pskyRect(c, x + ww / 2 - 1, y - 5, 1, 1, '#ff3d3d'); }
      for (let yy = y + 2; yy < h - 3; yy += 3) for (let xx = x + 1; xx < x + ww - 2; xx += 2) { const hsh = pskyHash(xx * 31 + yy * 17 + L); if (hsh < (dark ? .45 : .25)) { const blink = dark && hsh < .03 && Math.sin((t + xx * 7) / 20) < 0; if (!blink) pskyRect(c, xx, yy, 1, 1, win[Math.floor(hsh * 100) % win.length]); } }
      x += ww; i++; } });
  const span = w + 60, p = (t * 1.2) % (span * 3); if (p < span) { const x = Math.round(p - 40), y = h - 6; pskyRect(c, 0, y + 4, w, 1, dark ? '#3a3060' : '#4a4a5a');
    for (let k = 0; k < 3; k++) { pskyRect(c, x + k * 13, y, 12, 4, dark ? '#c83c4a' : '#e8503a'); pskyRect(c, x + k * 13 + 1, y + 1, 10, 1, dark ? '#ffe08a' : '#cfe8ff'); } }
}

function pskyKirsch(c, w, h, t) {
  pskyBands(c, w, h, ['#a8507e', '#e890b8', '#ffd6e8', '#fff4e0']);
  pskySun(c, Math.round(w * .72), Math.round(h * .28), 7, '#fff0d0', 'rgba(255,200,220,.35)');
  for (let x = 0; x < w; x++) { const m1 = h * .62 - Math.max(0, 22 - Math.abs(x - w * .35) * .9), m2 = h * .7 - Math.max(0, 14 - Math.abs(x - w * .8) * .7);
    pskyRect(c, x, m1, 1, h - m1, '#c8a8d8'); if (m1 < h * .62 - 14) pskyRect(c, x, m1, 1, 3, '#ffffff'); pskyRect(c, x, m2, 1, h - m2, '#a888c0'); }
  pskyRect(c, 0, h * .84, w, h * .16, '#9ad0a0'); for (let x = 0; x < w; x += 3) pskyRect(c, x, h * .84 - (x % 2), 1, 1, '#7ab88a');
  const branch = (x0, y0, dir) => { c.fillStyle = '#5a3a3a'; for (let i = 0; i < 34; i++) { const x = x0 + dir * i, y = y0 + Math.round(Math.sin(i / 6) * 3) + i * .35; c.fillRect(Math.round(x), Math.round(y), 2, 1);
      if (i % 4 === 0) { c.fillRect(Math.round(x), Math.round(y) - 3, 1, 3); for (let k = 0; k < 5; k++) { const bx = Math.round(x + (pskyHash(i + k + x0) - .5) * 6), by = Math.round(y - 3 + (pskyHash(i * 3 + k) - .5) * 5); c.fillStyle = k % 3 ? '#ff9ac8' : '#ffffff'; c.fillRect(bx, by, 1, 1); c.fillStyle = '#5a3a3a'; } } } };
  branch(-2, Math.round(h * .3), 1); branch(w + 1, Math.round(h * .5), -1);
  for (let i = 0; i < 22; i++) { const sp = .25 + pskyHash(i) * .35, y = ((t * sp + i * 41) % (h + 10)) - 5, x = (pskyHash(i + 7) * w + Math.sin((t + i * 23) / 12) * 5 + t * .15) % w;
    c.fillStyle = i % 3 ? '#ffb0d4' : '#ffffff'; c.fillRect(Math.round(x), Math.round(y), 1, 1); if (i % 4 === 0) c.fillRect(Math.round(x) + 1, Math.round(y), 1, 1); }
}
const PSKY_EXTRA = { wald: pskyWald, stadt: pskyStadt, kirsch: pskyKirsch };
