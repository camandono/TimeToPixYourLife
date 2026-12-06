/* ================= PXY-DESIGN (v3.344, Andi) =================
   Sobald die PXY freigeschaltet ist (pxyUnlocked), lässt sie sich in „Gerät & Design“ gestalten wie Ei und Konsole:
   eine kleine Auswahl an Gehäusen im modernen PXY-Stil (je mit Akzentfarbe) und Hintergründe für den Pixel-Reiter im PXY-Modus.
   Die Hintergründe sind vorerst Platzhalter (Verlauf) – Andi liefert eigene Bilder nach: dann bei PXY_BGS „img“ setzen
   (Pfad oder data:-URL), mehr ist nicht nötig. Spielstand: S.settings.pxyShell, S.settings.pxyBg (MIGRATIONS v10).
   Wirkung nur im PXY-Modus: pxyLookApply setzt CSS-Variablen am body (67-pxy-modus.css Gerät, 67-pxy-look.css Seite). */
const PXY_SHELLS = [
  {id: 'graphit', n: 'Graphit', a: '#3a3e4a', b: '#1c1e24', c: '#121318', acc: '#5b8cff'},
  {id: 'mitternacht', n: 'Mitternacht', a: '#2c3a66', b: '#141c36', c: '#0a0f1f', acc: '#7aa2ff'},
  {id: 'titan', n: 'Titan', a: '#8d939f', b: '#4c515c', c: '#2a2e36', acc: '#9fd3ff'},
  {id: 'polar', n: 'Polar', a: '#f4f6fa', b: '#cfd5e0', c: '#9aa3b4', acc: '#3f6fd8'},
  {id: 'aurora', n: 'Aurora', a: '#3b2f6b', b: '#1d3b4a', c: '#101624', acc: '#5ce1c6'},
  {id: 'glut', n: 'Glut', a: '#5a2630', b: '#2a1218', c: '#140a0d', acc: '#ff6b81'}
];
const PXY_BGS = [   // img: null = Platzhalter (Verlauf). Eigene Bilder später hier eintragen.
  {id: 'none', n: 'Standard', css: 'radial-gradient(120% 70% at 50% 0%,#1d2130 0%,#0f1117 60%)', img: null},
  {id: 'p1', n: 'Platzhalter 1', css: 'linear-gradient(160deg,#1b2440,#0d1020 70%)', img: null},
  {id: 'p2', n: 'Platzhalter 2', css: 'linear-gradient(160deg,#2a1b3d,#0f0c18 70%)', img: null},
  {id: 'p3', n: 'Platzhalter 3', css: 'linear-gradient(160deg,#10322f,#081413 70%)', img: null},
  {id: 'p4', n: 'Platzhalter 4', css: 'linear-gradient(160deg,#3a2216,#120b08 70%)', img: null}
];
function pxyShellCur() { const id = S && S.settings && S.settings.pxyShell; return PXY_SHELLS.find(x => x.id === id) || PXY_SHELLS[0]; }
function pxyBgCur() { const id = S && S.settings && S.settings.pxyBg; return PXY_BGS.find(x => x.id === id) || PXY_BGS[0]; }
function pxyBgCss(b) { return b.img ? `url("${String(b.img).replace(/"/g, '%22')}") center/cover no-repeat, ${b.css}` : b.css; }
/* CSS-Variablen setzen (nur wirksam, solange body.pxymode/pxypet gesetzt ist) */
function pxyLookApply() {
  if (typeof document === 'undefined' || !document.body) return; const sh = pxyShellCur(), st = document.body.style;
  st.setProperty('--pxy-sh1', sh.a); st.setProperty('--pxy-slab', sh.b); st.setProperty('--pxy-sh3', sh.c); st.setProperty('--pxy-acc', sh.acc);
  st.setProperty('--pxy-pagebg', pxyBgCss(pxyBgCur()));
  document.body.classList.toggle('pxylight', sh.id === 'polar');
}
/* Inhalt des PXY-Bereichs in „Gerät & Design“ (designSheet, 74-patches-v3.33-v3.50.js) */
function pxyDesignHtml(mid = '') {
  const sh = pxyShellCur(), bg = pxyBgCur();
  const tile = (key, o, on, sw) => `<button type="button" class="dsit pxyds ${on ? 'on' : ''}" data-pxyds="${key}" data-id="${o.id}" aria-pressed="${on ? 'true' : 'false'}"><i class="pxysw" style="${sw}"></i><span>${esc(o.n)}</span></button>`;
  return `<div class="pxydsprev" style="background:${pxyBgCss(bg).replace(/"/g, "'")}"><div class="pxydsdev" style="background:linear-gradient(165deg,${sh.a},${sh.b} 45%,${sh.c})"><i class="pxydsscr"></i><b style="color:${sh.acc}">PXY</b></div></div>
    <p class="hint" style="margin-top:0">Gilt im PXY-Modus. Übernommen wird erst mit <b>Speichern</b>.</p>${mid}
    <h4 class="sub">PXY-Gehäuse</h4><div class="dsgrid">${PXY_SHELLS.map(o => tile('shell', o, o.id === sh.id, `background:linear-gradient(165deg,${o.a},${o.b} 50%,${o.c});box-shadow:inset 0 0 0 2px ${o.acc}`)).join('')}</div>
    <h4 class="sub">PXY-Hintergrund <small class="muted">(Pixel-Reiter im PXY-Modus)</small></h4><div class="dsgrid">${PXY_BGS.map(o => tile('bg', o, o.id === bg.id, `background:${pxyBgCss(o).replace(/"/g, "'")}`)).join('')}</div>
    <p class="hint">Gilt für den Pixel-Reiter im PXY-Modus. „Standard“ führt jederzeit zurück.</p>`;
}
function pxyDesignBind(body, redraw) {
  body.querySelectorAll('[data-pxyds]').forEach(b => b.onclick = () => {
    const k = b.dataset.pxyds === 'shell' ? 'pxyShell' : 'pxyBg'; S.settings[k] = b.dataset.id; sfx('sel'); pxyLookApply(); redraw();
  });
}

/* ---------- v3.345 (Andi): moderne Linien-Symbole für den Pixel-Reiter im PXY-Modus ----------
   Ersetzt dort die Pixel-Symbole in Erleben, Entwicklung und Charakter (Pflege-Knöpfe behalten ihre Symbole, Andis Wunsch).
   Eigene, schlichte Formen (24er-Raster, Strich), keine fremden Marken. Farbe über currentColor bzw. --pi. */
const PXI = {
  suitcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V5.5a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0115 5.5v2M3.5 12.5h17"/>',
  sprout: '<path d="M12 20v-8"/><path d="M12 12c0-3.5-2.5-6-6.5-6 0 3.5 2.5 6 6.5 6zM12 14c0-3 2.2-5.5 6.5-5.5 0 3-2.2 5.5-6.5 5.5z"/><path d="M7 20h10"/>',
  camera: '<path d="M4 8.5a2 2 0 012-2h2l1.5-2h5l1.5 2h2a2 2 0 012 2V18a2 2 0 01-2 2H6a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  people: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5c.4-3.3 2.6-5 5.5-5s5.1 1.7 5.5 5"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15.5 14.6c2.6-.3 4.6 1.2 5 4.4"/>',
  cake: '<path d="M4.5 20h15v-6.5a1.5 1.5 0 00-1.5-1.5H6a1.5 1.5 0 00-1.5 1.5z"/><path d="M4.5 15.5c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 1-.5 1.5-.5M12 12V8.5"/><path d="M12 4.5c.9 1 .9 2.2 0 3-.9-.8-.9-2 0-3z"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>',
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  chart: '<path d="M4 20h16"/><rect x="5.5" y="12" width="3" height="6" rx=".8"/><rect x="10.5" y="8" width="3" height="10" rx=".8"/><rect x="15.5" y="4.5" width="3" height="13.5" rx=".8"/>',
  heart: '<path d="M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0112 6.6a4.2 4.2 0 017.5 2.9c0 5.6-7.5 10-7.5 10z"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.3 2.6-5 3.4-8.4 1.9 1.3 2.6 3 2.6 4.6 1-.8 1.6-2 1.6-3.4 2.4 1.7 4.4 4.3 4.4 7.2 0 3.2-2.4 5.6-6 5.6z"/>',
  bolt: '<path d="M13 3L5.5 13.5H11L10 21l7.5-10.5H12z"/>',
  gi: '<path d="M8 3.5 4 6l-1.5 5 3 1L7 9.5V21h10V9.5l1.5 2.5 3-1L20 6l-4-2.5"/><path d="M8 3.5l4 6 4-6"/><path d="M7 14h10"/><path d="M11 14l-1 4M13 14l1 4"/>',   // v3.364: Dojo-Kampfanzug
  dumbbell: '<path d="M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11"/>',
  apple: '<path d="M12 7.5c-1.5-1.2-5.5-1.3-6.5 2.5-.9 3.5 1.4 9.5 4.2 9.5 1 0 1.4-.6 2.3-.6s1.3.6 2.3.6c2.8 0 5.1-6 4.2-9.5-1-3.8-5-3.7-6.5-2.5z"/><path d="M12 7.5c0-2 .8-3.3 2.5-4"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  brush: '<path d="M14.5 4.5l5 5-7 7-5-5z"/><path d="M7.5 11.5c-2.5 0-4 1.8-4 4.5v4h4c2.5 0 4-1.5 4-4"/>',
  book: '<path d="M4 5.5A1.5 1.5 0 015.5 4H11v16H5.5A1.5 1.5 0 014 18.5zM20 5.5A1.5 1.5 0 0018.5 4H13v16h5.5a1.5 1.5 0 001.5-1.5z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9c-.5-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.9 2.5 2.1-1 2-2.5 2c-1.2 0-2.1-.5-2.6-1.5M12 6v1.5M12 16.5V18"/>',
  house: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V20h12V9.5M10 20v-5h4v5"/>'
};
/* v3.351 (Andi, L2): Linien-Symbole für Schritt- und Wetter-Anzeige im PXY-Modus (statt Emoji) */
Object.assign(PXI, {
  steps: '<path d="M8 3.5c1.7 0 2.6 1.8 2.6 4.2 0 2-1 3.3-2.6 3.3S5.4 9.7 5.4 7.7C5.4 5.3 6.3 3.5 8 3.5zM6 13.5h4.2l-.4 2.6a1.7 1.7 0 01-3.4 0zM16 7.5c1.7 0 2.6 1.8 2.6 4.2 0 2-1 3.3-2.6 3.3s-2.6-1.3-2.6-3.3c0-2.4.9-4.2 2.6-4.2zM14 17.5h4.2l-.4 2.6a1.7 1.7 0 01-3.4 0z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  cloud: '<path d="M7 18h10a4 4 0 00.6-8 5.5 5.5 0 00-10.6 1.2A3.4 3.4 0 007 18z"/>',
  partly: '<path d="M8.5 5V3.5M4 9.5H2.5M5.3 6.3l-1-1M12.2 6.3l1-1"/><path d="M5.6 11.5A3.5 3.5 0 0111.8 8"/><path d="M9 19h8.5a3.5 3.5 0 00.5-7 4.8 4.8 0 00-9.2 1A3 3 0 009 19z"/>',
  rain: '<path d="M7 14h10a4 4 0 00.6-8 5.5 5.5 0 00-10.6 1.2A3.4 3.4 0 007 14z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  snow: '<path d="M7 14h10a4 4 0 00.6-8 5.5 5.5 0 00-10.6 1.2A3.4 3.4 0 007 14z"/><path d="M8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01"/>',
  thunder: '<path d="M7 13h10a4 4 0 00.6-8 5.5 5.5 0 00-10.6 1.2A3.4 3.4 0 007 13z"/><path d="M12.5 13l-2.5 4h3l-2 4"/>',
  fog: '<path d="M4 9h16M6 13h12M4 17h16"/>',
  wind: '<path d="M3 9h11a2.5 2.5 0 10-2.5-2.5M3 15h15a2.5 2.5 0 11-2.5 2.5M3 12h8"/>',
  hourglass: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 4 5.5 4 8.5s-4 4.5-4 8.5M16 3.5c0 4-4 5.5-4 8.5s4 4.5 4 8.5"/>',
  bomb: '<circle cx="11" cy="14" r="6"/><path d="M15 9.5l2-2M17 7.5l1.5-1.5M19.5 4.5l.5-.5M18 3.5v1M21 6h-1"/>', /* v3.355: Kampfschule */
  sword: '<path d="M14.5 4.5H19.5V9.5L9 20l-5-5z"/><path d="M6.5 13.5l4 4M3.5 20.5l2-2"/>',
  drop: '<path d="M12 3.5c3.5 4.5 6 7.6 6 10.5a6 6 0 01-12 0c0-2.9 2.5-6 6-10.5z"/>',
});
const PXI_WX = {sun: 'sun', hot: 'sun', partly: 'partly', cloudy: 'cloud', fog: 'fog', drizzle: 'rain', rain: 'rain', storm: 'rain', thunder: 'thunder', snow: 'snow', blizzard: 'snow', wind: 'wind', night: 'moon'};
const PXI_CAT = {fit: 'dumbbell', health: 'heart', food: 'apple', mind: 'moon', crea: 'brush', learn: 'book', money: 'coin', social: 'people', home: 'house'};
function pxIcon(name, size = 22, col = '') {
  return `<svg class="pxi" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false" fill="none" stroke="${col || 'currentColor'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${PXI[name] || PXI.star}</svg>`;
}
function pxCatIcon(c, size = 22) { return pxIcon(PXI_CAT[c.id] || c.icon || 'star', size, c.col); }
const pxLook = () => typeof pxyModeOn === 'function' && pxyModeOn();
