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
    <p class="hint">Eigene Hintergründe folgen. Die Platzhalter werden dann ersetzt.</p>`;
}
function pxyDesignBind(body, redraw) {
  body.querySelectorAll('[data-pxyds]').forEach(b => b.onclick = () => {
    const k = b.dataset.pxyds === 'shell' ? 'pxyShell' : 'pxyBg'; S.settings[k] = b.dataset.id; sfx('sel'); pxyLookApply(); redraw();
  });
}
