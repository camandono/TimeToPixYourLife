/* ================= QUEST-KALENDER (Planer + Rückblick) ================= */
let calMonth2 = null;
/* ================= TAGEBUCH-SELFIE MIT MONSTER ================= */
const POSES = [['jubel', 'Jubel', '🎉'], ['cool', 'Cool', '😎'], ['herz', 'Herz', '💖'], ['sprung', 'Sprung', '🦘'], ['schlaf', 'Schläfrig', '😴'], ['schreck', 'Erschreckt', '😱'], ['futter', 'Mampf', '🍎'], ['ohne', 'Ohne Monster', '🚫']];
function diaryPhotoModal(onDone, album) {
  const p = S.pet; if (!p || p.stage === 0 || p.dead) return toast('Dafür braucht es ein geschlüpftes Pixelmonster.');
  let img = null, pose = 'jubel', side = 'right', stream = null, facing = 'user', live = false;
  const stopCam = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; live = false; };
  const repaint = () => { if (live) { const ov = $('#dpov'); if (ov) { const c = ov.getContext('2d'); c.clearRect(0, 0, 320, 320); paintPetLayer(c, pose, side); } } else { const cv = $('#dpcv'); if (cv) (album ? paintLcdSelfie : paintSelfie)(cv, img, pose, side); } };
  const startCam = async () => {
    stopCam();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Live-Kamera wird hier nicht unterstützt – nimm „Foto-App öffnen“.'); return; }
    try { stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: facing, width: {ideal: 1280}, height: {ideal: 1280}}, audio: false}); live = true; img = null; draw(); }
    catch (e) { stopCam(); toast('Kein Kamerazugriff – erlaube die Kamera oder nimm „Foto-App öffnen“.'); draw(); }
  };
  const shoot = () => {
    const v = $('#dpvid'); if (!v || !v.videoWidth) return; const sz = Math.min(v.videoWidth, v.videoHeight); const c = document.createElement('canvas'); c.width = c.height = 640; const ctx = c.getContext('2d');
    if (facing === 'user') { ctx.translate(640, 0); ctx.scale(-1, 1); } // Selfie wie im Spiegel
    ctx.drawImage(v, (v.videoWidth - sz) / 2, (v.videoHeight - sz) / 2, sz, sz, 0, 0, 640, 640);
    img = c; stopCam(); sfx('chest'); draw();
  };
  const draw = () => {
    const body = openModal('Foto mit deinem Pixelmonster', `<p>${esc(p.name)} springt mit aufs Bild! ${live ? 'Richte die Kamera aus und drück den Auslöser.' : ''}</p>
      ${live ? `<div class="camwrap"><video id="dpvid" autoplay playsinline muted class="${facing === 'user' ? 'mirror' : ''}"></video><canvas id="dpov" width="320" height="320"></canvas></div>
        <div class="row mt" style="gap:6px"><button class="btn" id="dpflip">↺ Kamera drehen</button><button class="btn pri grow" id="dpshot">● AUSLÖSEN</button></div><button class="btn sm mt" id="dpstop">Abbrechen</button>`
      : `<div class="row" style="gap:6px"><button class="btn pri grow" id="dplive">📷 ${img ? 'Neu aufnehmen' : 'Live-Kamera'}</button><label class="btn grow" style="text-align:center">Foto-App öffnen<input type="file" accept="image/*" capture="user" id="dpin" style="display:none"></label></div>
        <label class="btn sm mt" style="display:inline-block">Aus Galerie<input type="file" accept="image/*" id="dpgal" style="display:none"></label>
        <div class="center mt"><canvas id="dpcv" width="320" height="${album ? 256 : 320}" class="photo big" style="image-rendering:pixelated"></canvas></div>${album ? '<p class="hint center">So sieht es aus, als wärst du mit im Pixel-Gerät 😄</p>' : ''}`}
      <h4 class="sub">Pose</h4><div class="pickgrid" id="dpposes">${POSES.map(([k, n, ic]) => `<button type="button" data-pose="${k}" class="${pose === k ? 'on' : ''}"><span class="pi">${ic}</span>${n}</button>`).join('')}</div>
      <h4 class="sub">Position</h4><div class="pickgrid c2" id="dpsides"><button type="button" data-side="left" class="${side === 'left' ? 'on' : ''}"><span class="pi">⬅️</span>Links</button><button type="button" data-side="right" class="${side === 'right' ? 'on' : ''}"><span class="pi">➡️</span>Rechts</button></div>
      ${album || live ? '' : `<h4 class="sub">Pixel-Stil fürs Foto</h4>${pixFxPicker('dpfx')}`}
      ${live ? '' : `<div class="field"><label>Notiz (optional)</label><input id="dpnote" placeholder="z. B. Endlich Wochenende!"></div>${album ? '<button class="switchrow" id="dpdia"><span class="sw"><i></i></span><span class="grow"><b>AUCH INS TAGEBUCH</b><small>Erscheint dann auch auf der heutigen Tagebuch-Seite</small></span></button>' : ''}<button class="btn pri bigbtn" id="dpsave" ${img ? '' : 'disabled'}>${album ? 'Ins Fotoalbum' : 'Ins Tagebuch'}</button>`}`, stopCam);
    const load = e => { const f = e.target.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { img = im; draw(); }; im.src = fr.result; }; fr.readAsDataURL(f); };
    pixFxBind(body, 'dpfx', () => repaint());
    body.querySelectorAll('[data-pose]').forEach(b => b.onclick = () => { pose = b.dataset.pose; sfx('sel'); body.querySelectorAll('[data-pose]').forEach(x => x.classList.toggle('on', x === b)); repaint(); });
    body.querySelectorAll('[data-side]').forEach(b => b.onclick = () => { side = b.dataset.side; sfx('sel'); body.querySelectorAll('[data-side]').forEach(x => x.classList.toggle('on', x === b)); repaint(); });
    if (live) {
      const v = $('#dpvid'); v.srcObject = stream; v.play && v.play().catch(() => {});
      $('#dpshot', body).onclick = shoot; $('#dpstop', body).onclick = () => { stopCam(); draw(); };
      $('#dpflip', body).onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; startCam(); };
    } else {
      const dd = $('#dpdia', body); if (dd) dd.onclick = () => { dd.classList.toggle('on'); sfx('sel'); };
      $('#dplive', body).onclick = startCam; $('#dpin', body).onchange = load; $('#dpgal', body).onchange = load;
      $('#dpsave', body).onclick = () => { if (!img) return; let url; if (album) { const sm = document.createElement('canvas'); sm.width = 160; sm.height = 128; const sx = sm.getContext('2d'); sx.imageSmoothingEnabled = false; sx.drawImage($('#dpcv'), 0, 0, 160, 128); url = sm.toDataURL('image/png'); } else if (hiResPhotos()) { const hi = document.createElement('canvas'); hi.width = hi.height = 640; hi.getContext('2d').scale(2, 2); paintSelfie(hi, img, pose, side); url = hi.toDataURL('image/jpeg', 0.88); } /* v3.109: doppelte Auflösung, bessere Qualität */ else url = $('#dpcv').toDataURL('image/jpeg', 0.72); const k = dkey(); const note = $('#dpnote').value; const toDia = !album || !!(document.querySelector('#dpdia.on')); const phObj = {d: k, t: now(), img: url, cap: album ? (note || 'Selfie mit ' + (p.name || 'Pixelmonster')) : 'Tagebuch' + (note ? ': ' + note : ''), diary: toDia}; S.photos.push(phObj); if (S.photos.length > 40) S.photos.shift(); track('photo', {name: album ? 'Kamera-Selfie' : 'Tagebuch-Selfie'}); sfx('chest'); checkAch(); save(); if (album) { closeModal(); toast(toDia ? 'Foto im Album und Tagebuch gespeichert!' : 'Foto im Album gespeichert!'); return; } if (onDone) { onDone(phObj); toast('Foto angehängt!'); } else { closeModal(); moodModal(); toast('Foto im Tagebuch gespeichert!'); } };
    }
    repaint();
  };
  draw();
}
function paintPetLayer(ctx, pose, side) {
  if (pose === 'ohne') return; // Foto ganz ohne Pixelmonster
  const S2 = 320; const p = S.pet; const off = document.createElement('canvas'); off.width = 64; off.height = 64; const c = off.getContext('2d'); const old = LCD_MODE; LCD_MODE = false;
  const eq = Object.assign({}, p.equip); if (pose === 'cool') eq.face = eq.face || 'coolebrille';
  const MOOD = {cool: 'idle', schlaf: 'sleep', schreck: 'sad', futter: 'chomp'};
  const m = buildMonster(p.line, p.stage, {mood: MOOD[pose] || 'happy', shiny: p.shiny, frame: 3, look: p.look, armsUp: !['cool', 'schlaf', 'futter'].includes(pose)});
  const oy = 62 - m.geo.bottom - (pose === 'sprung' ? 8 : 0); if (pose === 'sprung') { for (let i = 0; i < 18; i++) P(c, 23 + i, 62, 'rgba(0,0,0,.35)'); } drawPet(c, m, 32, oy, eq, 3);
  if (pose === 'schlaf') { [[46, 12, 3], [52, 6, 4]].forEach(([x, y, z]) => { for (let q = 0; q < z; q++) { P(c, x + q, y, '#cfe8ff'); P(c, x + z - 1 - q, y + q, '#cfe8ff'); P(c, x + q, y + z - 1, '#cfe8ff'); } }); }
  if (pose === 'schreck') { for (const [x, y] of [[10, 8], [12, 6], [52, 8], [50, 6]]) P(c, x, y, '#ffffff'); for (let q = 0; q < 4; q++) P(c, 32, 2 + q, '#ff3d3d'); P(c, 32, 7, '#ff3d3d'); }
  if (pose === 'futter') { const fx = 32 + m.geo.brx + 1, fy = oy + m.geo.armY - 2; [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, -1]].forEach(([a2, b2]) => P(c, fx + a2, fy + b2, '#ff8a3d')); P(c, fx + 1, fy - 2, '#3fb950'); }
  if (pose === 'herz') for (const [x, y] of [[8, 14], [52, 10], [12, 30], [55, 28], [30, 4]]) drawMiniHeart(c, x, y);
  if (pose === 'jubel') for (const [x, y] of [[8, 10], [54, 14], [14, 26]]) { P(c, x, y, '#ffe14f'); P(c, x - 1, y, '#fff6c8'); P(c, x + 1, y, '#fff6c8'); P(c, x, y - 1, '#fff6c8'); P(c, x, y + 1, '#fff6c8'); }
  if (pose === 'cool') { const hx = 32 + m.geo.brx + 2, hy = oy + m.geo.armY - 3; [[0, 0], [0, -1], [0, -2], [1, 0], [2, 0], [1, 1], [2, 1]].forEach(([a, b]) => P(c, hx + a, hy + b, '#ffe0a0')); P(c, hx, hy - 3, OUT); }
  LCD_MODE = old; ctx.imageSmoothingEnabled = false; const sz = 192; const x = side === 'left' ? 0 : S2 - sz; ctx.drawImage(off, x, S2 - sz, sz, sz);
}
function paintLcdSelfie(cv, img, pose, side) {
  // Foto im Pixel-Look: Kamerabild wird zum Pixel-Display, Pixelmonster steht mittendrin, oben die Menüleiste
  const out = cv.getContext('2d'); out.imageSmoothingEnabled = false; out.clearRect(0, 0, cv.width, cv.height);
  const L = document.createElement('canvas'); L.width = 160; L.height = 128; const lc = L.getContext('2d'); lc.imageSmoothingEnabled = true;
  if (img) { const iw = img.width, ih = img.height, ar = 160 / 112; let sw = iw, sh = iw / ar; if (sh > ih) { sh = ih; sw = ih * ar; } lc.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 16, 160, 112);
    const d = lc.getImageData(0, 16, 160, 112); const a = d.data; lcdPalette();
    for (let i = 0; i < a.length; i += 4) { if (LCD_MODE) { const l = (0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]) / 255; const [r, g, b] = hexRGB(LCD_PAL[l < 0.22 ? 0 : l < 0.48 ? 1 : l < 0.78 ? 2 : 3]); a[i] = r; a[i + 1] = g; a[i + 2] = b; } else for (let c = 0; c < 3; c++) a[i + c] = Math.round(a[i + c] / 255 * 5) * 51; }
    lc.putImageData(d, 0, 16);
  } else { const off = document.createElement('canvas'); off.width = W; off.height = H; drawBG(off.getContext('2d'), S.settings.bg, 3, false); lc.imageSmoothingEnabled = false; lc.drawImage(off, 0, 0, W, H, 0, 0, 160, 128); }
  // Pixelmonster + Menüleiste auf LCD-Auflösung (80x64) und doppelt so groß drüber
  const fg = document.createElement('canvas'); fg.width = W; fg.height = H; const c = fg.getContext('2d'); const p = S.pet;
  drawMenuBar(c);
  const eq = Object.assign({}, p.equip); if (pose === 'cool') eq.face = eq.face || 'coolebrille';
  const MOOD = {cool: 'idle', schlaf: 'sleep', schreck: 'sad', futter: 'chomp'};
  const m = buildMonster(p.line, p.stage, {mood: MOOD[pose] || 'happy', shiny: p.shiny, frame: 3, look: p.look, armsUp: !['cool', 'schlaf', 'futter'].includes(pose)});
  const x = side === 'left' ? 20 : 60, oy = GROUND - m.geo.bottom + 4 - (pose === 'sprung' ? 6 : 0); if (pose !== 'ohne') drawPet(c, m, x, oy, eq, 3);
  if (pose === 'schlaf') { P(c, x + 10, oy + m.geo.top + 4, '#cfe8ff'); P(c, x + 12, oy + m.geo.top + 1, '#cfe8ff'); P(c, x + 13, oy + m.geo.top + 1, '#cfe8ff'); }
  if (pose === 'schreck') { P(c, x, oy + m.geo.top + 2, '#ff3d3d'); P(c, x, oy + m.geo.top + 3, '#ff3d3d'); P(c, x, oy + m.geo.top + 5, '#ff3d3d'); }
  if (pose === 'herz') for (const [dx, dy] of [[-14, -18], [10, -22], [-12, -6], [12, -8]]) drawMiniHeart(c, x + dx, oy + m.geo.top + 10 + dy);
  if (pose === 'jubel') for (const [dx, dy] of [[-12, -14], [12, -10], [-8, -2]]) { const sx = x + dx, sy = oy + m.geo.top + 10 + dy; P(c, sx, sy, '#ffe14f'); P(c, sx - 1, sy, '#fff6c8'); P(c, sx + 1, sy, '#fff6c8'); P(c, sx, sy - 1, '#fff6c8'); P(c, sx, sy + 1, '#fff6c8'); }
  lc.imageSmoothingEnabled = false; lc.drawImage(fg, 0, 0, W, H, 0, 0, 160, 128);
  out.drawImage(L, 0, 0, cv.width, cv.height);
}
function paintSelfie(cv, img, pose, side) {
  const ctx = cv.getContext('2d'); const S2 = 320; ctx.imageSmoothingEnabled = true;
  const fxSm = img ? pixFxSmall(img, pixFxId(), true) : null; // Pixel-Stil (null = Original)
  if (fxSm) { ctx.imageSmoothingEnabled = false; ctx.drawImage(fxSm, 0, 0, S2, S2); ctx.imageSmoothingEnabled = true; }
  else if (img) { const sc = Math.max(S2 / img.width, S2 / img.height); const w = img.width * sc, h = img.height * sc; ctx.drawImage(img, (S2 - w) / 2, (S2 - h) / 2, w, h); }
  else { const off = document.createElement('canvas'); off.width = W; off.height = H; const c = off.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; drawBG(c, S.settings.bg, 3, false); LCD_MODE = old; ctx.imageSmoothingEnabled = false; ctx.drawImage(off, 8, 0, 64, 64, 0, 0, S2, S2); }
  paintPetLayer(ctx, pose, side);
  ctx.fillStyle = 'rgba(26,16,48,.75)'; ctx.fillRect(0, 0, S2, 22); ctx.fillStyle = '#fff'; ctx.font = 'bold 13px monospace'; ctx.fillText('PIXEL YOU · ' + deDate(dkey()), 8, 15);
  ctx.strokeStyle = '#1a1030'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, S2 - 6, S2 - 6);
}

/* ================= STATISTIK 2.0 ================= */
// Aufbau: Zeitraum + Vergleich oben · Bereiche als Reiter · Dashboard frei anpassbar (Widgets & Kennzahlen)
const ST_RANGES = [[7, '7 T'], [30, '30 T'], [90, '90 T'], [365, '1 J'], [0, 'Alles']];
const ST_PERIODS = [['day', 'Heute'], ['week', 'Woche'], ['month', 'Monat'], ['all', 'Gesamt']]; // v3.139: Zeitraum = Kalender-Abschnitt (mit ◀ ▶ blättern)
const ST_TABS = [['over', 'Überblick'], ['dash', 'Mein Board'], ['time', 'Verlauf'], ['rhythm', 'Rhythmus'], ['quests', 'Quests'], ['proj', 'Projekte'], ['char', 'Charakter'], ['mind', 'Stimmung'], ['arena', 'Arena'], ['care', 'Pflege'], ['games', 'Spiele'], ['log', 'Protokoll'], ['export', 'Export']];
const ST_WIDGETS = {
  kpis: ['Kennzahlen', 'Kacheln mit Vergleich zur Vorperiode'],
  insights: ['Erkenntnisse', 'Automatische Auswertung deiner Daten'],
  q_daily: ['Quests pro Tag', 'Balken + gleitender 7-Tage-Schnitt'],
  rate: ['Erfüllungsquote', '% der geplanten Quests erledigt'],
  heat: ['Aktivitäts-Kalender', 'Heatmap: jeder Tag ein Kästchen'],
  weekday: ['Wochentage', 'Ø Quests je Wochentag'],
  hours: ['Tageszeit', 'Wann du Quests erledigst'],
  punch: ['Wochen-Raster', 'Wochentag × Uhrzeit'],
  cats: ['Kategorien', 'Anteil je Kategorie'],
  cat_weeks: ['Kategorien im Zeitverlauf', 'gestapelt pro Woche/Monat'],
  radar: ['Charakter-Radar', 'Eigenschaften im Vergleich'],
  xp: ['XP-Kurve', 'kumulierte XP mit Entwicklungen'],
  mood: ['Stimmung & Energie', 'Verlauf über die Zeit'],
  moodq: ['Stimmung × Quests', 'Wie hängt beides zusammen?'],
  foes: ['Arena', 'Widerstanden vs. Rückfall'],
  top: ['Top-Quests', 'beste Quoten'],
  care: ['Pflege', 'Aktionen pro Tag'],
  steps: ['Schritte', 'Tagesschritte mit Ziel'],
  hard: ['Schwere Tage & Mini-Quests', 'Wie du durch schwierige Tage kommst'],
};
const ST_DEFAULT_DASH = ['kpis', 'insights', 'q_daily', 'rate', 'heat', 'weekday', 'cats', 'mood'];
const ST_KPIS = {q: 'Quests', avg: 'Ø pro Tag', rate: 'Quote', active: 'Aktive Tage', streak: 'Serie aktuell', xp: 'XP', coins: 'Münzen', resist: 'Widerstanden', mood: 'Ø Stimmung', energy: 'Ø Energie', care: 'Pflege', best: 'Bester Tag', hard: 'Schwere Tage', mini: 'Mini-Quests'};
const ST_DEFAULT_KPIS = ['q', 'avg', 'rate', 'active', 'streak', 'xp'];
const CARE_K = new Set(['feed', 'toy', 'pet', 'clean', 'poop', 'med', 'train', 'light', 'disc']);
const ST_SEQ = ['#efeaf7', '#cdb9f2', '#a27fe8', '#7a4fd9', '#4b1fa3']; // eine Farbe, hell → dunkel
const ST_ACC = '#7a4fd9', ST_AVG = '#ff3fa4', ST_INK = '#1a1030', ST_MUTED = '#8a7aa8', ST_GRID = '#ece6f5';
const ST_GOOD = '#2f9e44', ST_BAD = '#e03131';
let stEdit = false, stLogFilter = 'Alle', stLogLimit = 80, stQSort = 'rate';

function stPrefs() {
  // immer dasselbe Objekt zurückgeben (nicht ersetzen), sonst gehen Klicks verloren
  const p = S.settings.stat || (S.settings.stat = {}); for (const [k, v] of Object.entries({range: 30, tab: 'over', cmp: true, smooth: true})) if (p[k] === undefined) p[k] = v;
  if (!ST_PERIODS.some(x => x[0] === p.per)) { p.per = p.range === 7 ? 'week' : p.range === 0 ? 'all' : p.range === 365 ? 'all' : 'month'; p.off = 0; } // alter Zeitraum (7/30/90/365/Alles) → neuer Abschnitt
  if (!(p.off >= 0) || p.per === 'all') p.off = 0;
  if (!Array.isArray(p.dash)) p.dash = ST_DEFAULT_DASH.slice(); if (!Array.isArray(p.kpis)) p.kpis = ST_DEFAULT_KPIS.slice();
  p.dash = p.dash.filter(w => ST_WIDGETS[w]); p.kpis = p.kpis.filter(k => ST_KPIS[k]); return p;
}
function stDays(range, offset = 0) {
  const k = kAdd(dkey(), -offset); let n = range;
  if (!n) { const first = S.events.length ? S.events.reduce((a, e) => e.d < a ? e.d : a, dkey()) : dkey(); n = Math.max(7, kDays(first, dkey()) + 1); }
  return Array.from({length: n}, (_, i) => kAdd(k, i - n + 1));
}
/* ---------- v3.139: Zeitraum als Kalender-Abschnitt (Heute · Woche · Monat · Gesamt) ---------- */
function stFirstDay() { let f = dkey(); for (const e of S.events) if (e.d < f) f = e.d; return f; }
function stSpan(a, b) { const out = []; for (let k = a; k <= b; k = kAdd(k, 1)) out.push(k); return out; }
// Liefert den Abschnitt: full = alle Tage (auch zukünftige), days = bis heute, start/end, Titel
function stPeriod(per, off = 0) {
  const today = dkey();
  if (per === 'day') { const k = kAdd(today, -off); return {per, off, start: k, end: k, full: [k], days: [k], title: off === 0 ? 'Heute' : off === 1 ? 'Gestern' : `${WD[fromKey(k).getDay()]}, ${deDate(k)}`, prevName: 'dem Vortag'}; }
  if (per === 'week') { const mon = kAdd(weekKeyOf(today), -7 * off), sun = kAdd(mon, 6); const full = stSpan(mon, sun); return {per, off, start: mon, end: sun, full, days: full.filter(d => d <= today), title: `${off === 0 ? 'Diese Woche' : off === 1 ? 'Letzte Woche' : 'KW ' + isoWeek(fromKey(mon))} · ${dShort(mon)}–${dShort(sun)}`, prevName: 'der Vorwoche'}; }
  if (per === 'month') { const t = fromKey(today); const m0 = new Date(t.getFullYear(), t.getMonth() - off, 1), m1 = new Date(m0.getFullYear(), m0.getMonth() + 1, 0); const full = stSpan(fmtD(m0), fmtD(m1)); return {per, off: off, start: full[0], end: full[full.length - 1], full, days: full.filter(d => d <= today), title: `${MONTHS[m0.getMonth()]} ${m0.getFullYear()}`, prevName: 'dem Vormonat'}; }
  const days = stDays(0); return {per: 'all', off: 0, start: days[0], end: days[days.length - 1], full: days, days, title: 'Gesamt', prevName: ''};
}
// Vergleichszeitraum: gleich viele Tage am Anfang des vorherigen Abschnitts (z. B. Mo–Do mit Mo–Do der Vorwoche)
function stPrevDays(R) {
  if (R.per === 'all') return null; const pv = stPeriod(R.per, R.off + 1); const n = Math.min(R.days.length, pv.full.length); return pv.full.slice(0, n);
}
function stCanBack(R) { return R.per !== 'all' && R.start > stFirstDay(); }
let _stAggMemo = null;
function stAggMemo(days) { // einmal pro Ansicht rechnen: Reiterwechsel/Neuzeichnen nutzen das Ergebnis weiter, solange sich nichts geändert hat
  const key = [days[0], days.length, S.events.length, S.habits.length, dkey()].join('|');
  if (_stAggMemo && _stAggMemo.key === key && _stAggMemo.ev === S.events && now() - _stAggMemo.t < 3e4) return _stAggMemo.A;
  const A = stAgg(days); _stAggMemo = {key, ev: S.events, t: now(), A}; return A;
}
function stLongestRun(days, has) { let best = 0, cur = 0; days.forEach(d => { if (has(d)) { cur++; best = Math.max(best, cur); } else cur = 0; }); return best; }
const moodScore = d => S.moods[d] ? 5 - S.moods[d].m : null; // 5 = super … 1 = schlimm
const energyScore = d => S.checkin[d] && ENERGY[S.checkin[d].energy] ? ENERGY[S.checkin[d].energy][1] : null;
function stAgg(days) {
  const set = new Set(days), today = dkey(), D = {};
  days.forEach(d => D[d] = {q: 0, xp: 0, coins: 0, cats: {}, care: 0, careK: {}, games: 0, resist: 0, relapse: 0, sched: 0, done: 0, hard: !!(S.hard || {})[d], mini: ((S.mini || {})[d] || []).length});
  const QE = questEvents().filter(e => set.has(e.d)); const hours = new Array(24).fill(0); const punch = Array.from({length: 7}, () => new Array(24).fill(0));
  QE.forEach(e => { const o = D[e.d]; o.q++; o.xp += e.xp || 0; o.coins += e.coins || 0; o.cats[e.cat] = (o.cats[e.cat] || 0) + 1; const t = new Date(e.t); hours[t.getHours()]++; punch[t.getDay()][t.getHours()]++; });
  S.events.forEach(e => { const o = D[e.d]; if (!o) return; if (CARE_K.has(e.k)) { o.care++; o.careK[e.k] = (o.careK[e.k] || 0) + 1; } if (e.k === 'game') o.games++; if (e.k === 'resist') o.resist++; if (e.k === 'relapse') o.relapse++; });
  S.habits.forEach(h => { const c = fmtD(new Date(h.created)); days.forEach(d => { if (d < c || d > today || isRest(d)) return; if (h.type === 'once') { if (h.doneDate === d) { D[d].sched++; D[d].done++; } return; } if (isSched(h, d)) { D[d].sched++; if (doneOn(h, d)) D[d].done++; } }); });
  return {days, D, QE, hours, punch};
}
function stGlobalStreak() { let k = dkey(), n = 0; const has = new Set(questEvents().map(e => e.d)); if (!has.has(k)) k = kAdd(k, -1); while (has.has(k)) { n++; k = kAdd(k, -1); } return n; }
function stKpiVals(A) {
  const ds = A.days, sum = f => ds.reduce((a, d) => a + f(A.D[d]), 0); const q = sum(o => o.q), sch = sum(o => o.sched), dn = sum(o => o.done);
  const ms = ds.map(moodScore).filter(v => v != null), es = ds.map(energyScore).filter(v => v != null);
  return {q, avg: q / ds.length, rate: sch ? dn / sch * 100 : null, active: ds.filter(d => A.D[d].q).length, xp: sum(o => o.xp), coins: sum(o => o.coins), resist: sum(o => o.resist), mood: ms.length ? ms.reduce((a, b) => a + b, 0) / ms.length : null, energy: es.length ? es.reduce((a, b) => a + b, 0) / es.length : null, care: sum(o => o.care), best: Math.max(0, ...ds.map(d => A.D[d].q)), hard: ds.filter(d => A.D[d].hard).length, mini: sum(o => o.mini)};
}
const stFmt = (k, v) => v == null ? '–' : k === 'avg' ? v.toFixed(1).replace('.', ',') : k === 'rate' ? Math.round(v) + ' %' : k === 'mood' ? MOODS[5 - Math.round(v)][2] + ' ' + v.toFixed(1).replace('.', ',') : k === 'energy' ? v.toFixed(1).replace('.', ',') + '/3' : Math.round(v).toLocaleString('de-DE');
function movAvg(v, w = 7) { return v.map((_, i) => { const s = v.slice(Math.max(0, i - w + 1), i + 1).filter(x => x != null); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : null; }); }
function niceMax(m) { if (m <= 4) return Math.max(1, Math.ceil(m)); const p = Math.pow(10, Math.floor(Math.log10(m))); const f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
const dShort = d => { const x = fromKey(d); return pad(x.getDate()) + '.' + pad(x.getMonth() + 1) + '.'; };

/* ---------- Diagramm-Grundgerüst (Canvas, scharf auf jedem Display, Tipp = Tooltip) ---------- */
function stPrep(cv) {
  if (!cv || !cv.isConnected) return null;
  const dpr = Math.min(3, window.devicePixelRatio || 1); const w = Math.max(200, cv.clientWidth || 300), h = cv.clientHeight || 120;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, w, h); x.font = '600 11px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'; x.textBaseline = 'middle'; cv._hits = []; return {x, w, h};
}
function stGrid(x, w, h, L, mx, fmt = v => v) {
  x.strokeStyle = ST_GRID; x.lineWidth = 1; x.fillStyle = ST_MUTED; x.textAlign = 'right';
  for (let i = 0; i <= 2; i++) { const v = mx * i / 2, y = Math.round(L.t + (h - L.t - L.b) * (1 - i / 2)) + .5; x.beginPath(); x.moveTo(L.l, y); x.lineTo(w - L.r, y); x.stroke(); x.fillText(fmt(+v.toFixed(1)), L.l - 4, y); }
  x.textAlign = 'left';
}
function stXLabels(x, w, h, L, labels) {
  const n = labels.length, sparse = labels.some(l => l === ''), step = sparse ? 1 : Math.max(1, Math.ceil(n / 5)); x.fillStyle = ST_MUTED; x.textAlign = 'center';
  for (let i = 0; i < n; i += step) { if (!labels[i]) continue; const cx = L.l + (i + .5) * (w - L.l - L.r) / n; x.fillText(labels[i], Math.min(w - 20, Math.max(L.l + 14, cx)), h - 8); }
  x.textAlign = 'left';
}
function stBars(cv, labels, vals, o = {}) {
  const _sp = stPrep(cv); if (!_sp) return; const {x, w, h} = _sp; const L = {l: 30, r: 6, t: 12, b: 18}; const avg = o.avg; const mx = niceMax(Math.max(1, ...vals, ...(avg || [])));
  stGrid(x, w, h, L, mx, o.yfmt); const n = vals.length, bw = (w - L.l - L.r) / n, gap = bw > 6 ? 2 : bw > 3 ? 1 : 0, base = h - L.b;
  vals.forEach((v, i) => { const bh = v / mx * (h - L.t - L.b); const bx = L.l + i * bw + gap / 2, bwid = Math.max(1, bw - gap); x.fillStyle = (o.colors && o.colors[i]) || o.color || ST_ACC; if (bh > 0) { const r = Math.min(3, bwid / 2, bh); x.beginPath(); x.moveTo(bx, base); x.lineTo(bx, base - bh + r); x.quadraticCurveTo(bx, base - bh, bx + r, base - bh); x.lineTo(bx + bwid - r, base - bh); x.quadraticCurveTo(bx + bwid, base - bh, bx + bwid, base - bh + r); x.lineTo(bx + bwid, base); x.fill(); }
    cv._hits.push({x0: L.l + i * bw, x1: L.l + (i + 1) * bw, t: (o.tip ? o.tip(i) : `${labels[i]}: ${o.vfmt ? o.vfmt(v) : v}`)}); });
  if (avg) { x.strokeStyle = ST_AVG; x.lineWidth = 2; x.beginPath(); avg.forEach((v, i) => { const px = L.l + (i + .5) * bw, py = base - v / mx * (h - L.t - L.b); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); }
  stXLabels(x, w, h, L, o.xl || labels);
}
function stLine(cv, labels, series, o = {}) {
  const _sp = stPrep(cv); if (!_sp) return; const {x, w, h} = _sp; const L = {l: 38, r: 8, t: 12, b: 18}; const all = series.flatMap(s => s.vals.filter(v => v != null));
  const mn = o.min ?? 0, mx = o.max ?? niceMax(Math.max(1, ...all)); const n = labels.length, bw = (w - L.l - L.r) / n;
  if (o.min != null && o.max != null) { x.strokeStyle = ST_GRID; x.fillStyle = ST_MUTED; x.textAlign = 'right'; (o.ticks || [mn, (mn + mx) / 2, mx]).forEach(v => { const y = Math.round(L.t + (h - L.t - L.b) * (1 - (v - mn) / (mx - mn))) + .5; x.beginPath(); x.moveTo(L.l, y); x.lineTo(w - L.r, y); x.stroke(); x.fillText(o.yfmt ? o.yfmt(v) : v, L.l - 4, y); }); x.textAlign = 'left'; }
  else stGrid(x, w, h, L, mx, o.yfmt);
  const Y = v => L.t + (h - L.t - L.b) * (1 - (v - mn) / (mx - mn)), X = i => L.l + (i + .5) * bw;
  (o.marks || []).forEach(m => { const px = X(m.i); x.strokeStyle = '#c9b8e8'; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(px, L.t); x.lineTo(px, h - L.b); x.stroke(); x.setLineDash([]); x.fillStyle = ST_MUTED; x.fillText(m.t, Math.min(px + 3, w - 30), L.t + 2); });
  series.forEach(s => {
    if (s.area) { x.fillStyle = s.color + '22'; x.beginPath(); let st = false; s.vals.forEach((v, i) => { if (v == null) return; if (!st) { x.moveTo(X(i), h - L.b); st = true; } x.lineTo(X(i), Y(v)); }); x.lineTo(X(s.vals.length - 1), h - L.b); x.fill(); }
    x.strokeStyle = s.color; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath(); let pen = false; s.vals.forEach((v, i) => { if (v == null) { pen = false; return; } pen ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v)); pen = true; }); x.stroke();
    if (n <= 40 && !s.nodots) s.vals.forEach((v, i) => { if (v == null) return; x.fillStyle = '#fff'; x.beginPath(); x.arc(X(i), Y(v), 3.5, 0, 7); x.fill(); x.strokeStyle = s.color; x.lineWidth = 2; x.stroke(); });
  });
  labels.forEach((l, i) => cv._hits.push({x0: L.l + i * bw, x1: L.l + (i + 1) * bw, t: o.tip ? o.tip(i) : l + ': ' + series.map(s => (s.name ? s.name + ' ' : '') + (s.vals[i] == null ? '–' : (o.vfmt ? o.vfmt(s.vals[i]) : s.vals[i]))).join(' · ')}));
  stXLabels(x, w, h, L, o.xl || labels);
}
function stStacked(cv, labels, stacks, o = {}) { // stacks[i] = [{v, c, n}]
  const _sp = stPrep(cv); if (!_sp) return; const {x, w, h} = _sp; const L = {l: 30, r: 6, t: 12, b: 18}; const tot = stacks.map(s => s.reduce((a, b) => a + b.v, 0)); const mx = niceMax(Math.max(1, ...tot));
  stGrid(x, w, h, L, mx); const n = labels.length, bw = (w - L.l - L.r) / n, gap = bw > 6 ? 3 : 1, base = h - L.b;
  stacks.forEach((st, i) => { let y = base; st.forEach(seg => { if (!seg.v) return; const sh = seg.v / mx * (h - L.t - L.b); x.fillStyle = seg.c; x.fillRect(L.l + i * bw + gap / 2, y - sh + 1, Math.max(1, bw - gap), Math.max(1, sh - 1)); y -= sh; });
    cv._hits.push({x0: L.l + i * bw, x1: L.l + (i + 1) * bw, t: `${labels[i]}: ${tot[i]} gesamt` + st.filter(s => s.v).map(s => `\n${s.n}: ${s.v}`).join('')}); });
  stXLabels(x, w, h, L, labels);
}
function stHeat(cv, days, val, o = {}) { // Kalender-Heatmap: Spalten = Wochen (Mo–So)
  const _sp = stPrep(cv); if (!_sp) return; const {x, w, h} = _sp; const first = fromKey(days[0]); const off = (first.getDay() + 6) % 7; const weeks = Math.ceil((days.length + off) / 7);
  const lw = 16, top = 14, cs = Math.max(4, Math.min(16, Math.floor((w - lw) / weeks) - 1, Math.floor((h - top - 2) / 7) - 1)); const g = cs > 6 ? 2 : 1;
  const vals = days.map(val); const mx = Math.max(1, ...vals.filter(v => v != null));
  x.fillStyle = ST_MUTED; ['Mo', '', 'Mi', '', 'Fr', '', 'So'].forEach((t, r) => t && x.fillText(t, 0, top + r * (cs + g) + cs / 2));
  let lastM = -1, lastX = -99;
  days.forEach((d, i) => { const p = i + off, c = Math.floor(p / 7), r = p % 7; const px = lw + c * (cs + g), py = top + r * (cs + g); const v = vals[i];
    const m = fromKey(d).getMonth(); if (m !== lastM && px - lastX > 30 && px < w - 24) { lastX = px; x.fillStyle = ST_MUTED; x.fillText(['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][m], px, 6); lastM = m; }
    x.fillStyle = o.color ? o.color(v, d) : v == null ? '#fff' : v === 0 ? ST_SEQ[0] : ST_SEQ[Math.min(4, 1 + Math.floor((v / mx) * 3.999))];
    x.fillRect(px, py, cs, cs); if (d === dkey()) { x.strokeStyle = ST_INK; x.lineWidth = 1.5; x.strokeRect(px + .5, py + .5, cs - 1, cs - 1); }
    cv._hits.push({x0: px, x1: px + cs + g, y0: py, y1: py + cs + g, t: `${WD[fromKey(d).getDay()]}, ${deDate(d)}: ${o.tip ? o.tip(v, d) : (v ?? 0) + ' Quests'}`}); });
}
function stPunch(cv, P) {
  const _sp = stPrep(cv); if (!_sp) return; const {x, w, h} = _sp; const lw = 22, top = 4, bot = 14; const cw = (w - lw) / 24, ch = (h - top - bot) / 7; const mx = Math.max(1, ...P.flat()); const order = [1, 2, 3, 4, 5, 6, 0];
  order.forEach((wd, r) => { x.fillStyle = ST_MUTED; x.fillText(WD[wd], 0, top + r * ch + ch / 2); for (let hr = 0; hr < 24; hr++) { const v = P[wd][hr]; const cx = lw + hr * cw + cw / 2, cy = top + r * ch + ch / 2; if (v) { x.fillStyle = ST_ACC; x.beginPath(); x.arc(cx, cy, Math.max(1.5, Math.sqrt(v / mx) * Math.min(cw, ch) * .48), 0, 7); x.fill(); } else { x.fillStyle = ST_GRID; x.fillRect(cx - 1, cy - 1, 2, 2); }
    cv._hits.push({x0: lw + hr * cw, x1: lw + (hr + 1) * cw, y0: top + r * ch, y1: top + (r + 1) * ch, t: `${WD[wd]}, ${hr}–${hr + 1} Uhr: ${v} Quests`}); } });
  x.fillStyle = ST_MUTED; x.textAlign = 'center'; [0, 6, 12, 18, 23].forEach(hr => x.fillText(hr + 'h', lw + hr * cw + cw / 2, h - 6)); x.textAlign = 'left';
}
function stRadar(cv, items) { // items: [{n, v, c}] v = Level
  const _sp = stPrep(cv); if (!_sp) return; const {x, w, h} = _sp; const cx = w / 2, cy = h / 2 + 2, R = Math.min(w / 2 - 70, h / 2 - 26); const n = items.length, mx = Math.max(5, ...items.map(i => i.v));
  const P = (i, r) => [cx + Math.sin(i / n * Math.PI * 2) * r, cy - Math.cos(i / n * Math.PI * 2) * r];
  x.strokeStyle = ST_GRID; x.lineWidth = 1; [.25, .5, .75, 1].forEach(f => { x.beginPath(); items.forEach((_, i) => { const [a, b] = P(i, R * f); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.stroke(); });
  items.forEach((_, i) => { const [a, b] = P(i, R); x.beginPath(); x.moveTo(cx, cy); x.lineTo(a, b); x.stroke(); });
  x.fillStyle = ST_ACC + '44'; x.strokeStyle = ST_ACC; x.lineWidth = 2; x.beginPath(); items.forEach((it, i) => { const [a, b] = P(i, R * it.v / mx); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath(); x.fill(); x.stroke();
  items.forEach((it, i) => { const [a, b] = P(i, R * it.v / mx); x.fillStyle = it.c; x.beginPath(); x.arc(a, b, 4, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.stroke();
    const [lx, ly] = P(i, R + 16); x.fillStyle = ST_INK; x.textAlign = lx < cx - 5 ? 'right' : lx > cx + 5 ? 'left' : 'center'; x.fillText(`${it.n} ${it.v}`, lx, ly); x.textAlign = 'left';
    cv._hits.push({x0: lx - 30, x1: lx + 30, y0: ly - 10, y1: ly + 10, t: `${it.n}: Level ${it.v}`}); });
}
function stSpark(vals, color, wd = 90, ht = 22) {
  const mx = Math.max(1, ...vals); const pts = vals.map((v, i) => `${(i / Math.max(1, vals.length - 1) * wd).toFixed(1)},${(ht - 2 - v / mx * (ht - 4)).toFixed(1)}`).join(' ');
  return `<svg width="${wd}" height="${ht}" viewBox="0 0 ${wd} ${ht}" class="spark"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
function stTipBind(root) {
  let tip = document.getElementById('sttip'); if (!tip) { tip = document.createElement('div'); tip.id = 'sttip'; document.body.appendChild(tip); }
  const hide = () => tip.style.display = 'none';
  root.querySelectorAll('canvas.stc').forEach(cv => { cv.onpointerdown = cv.onpointermove = e => { if (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons) return; const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    const hit = (cv._hits || []).find(hh => px >= hh.x0 && px < hh.x1 && (hh.y0 == null || (py >= hh.y0 && py < hh.y1))); if (!hit) return hide();
    tip.innerHTML = esc(hit.t).replace(/\n/g, '<br>'); tip.style.display = 'block'; const tw = tip.offsetWidth; tip.style.left = Math.max(6, Math.min(window.innerWidth - tw - 6, e.clientX - tw / 2)) + 'px'; tip.style.top = Math.max(6, r.top + (hit.y0 ?? 0) - tip.offsetHeight - 8) + 'px'; }; cv.onpointerleave = e => { if (e.pointerType === 'mouse') hide(); }; });
  const sh = root.closest('.sheet'); if (sh) sh.addEventListener('scroll', hide, {passive: true}); hide();
}

/* ---------- Erkenntnisse ---------- */
function stInsights(A, B) {
  const out = []; const ds = A.days, D = A.D; const tot = ds.reduce((a, d) => a + D[d].q, 0); if (!tot) return ['Noch keine erledigten Quests in diesem Zeitraum – sobald du loslegst, findest du hier Auswertungen.'];
  const wd = [0, 0, 0, 0, 0, 0, 0], wn = [0, 0, 0, 0, 0, 0, 0]; ds.forEach(d => { const g = fromKey(d).getDay(); wd[g] += D[d].q; wn[g]++; }); const wa = wd.map((v, i) => wn[i] ? v / wn[i] : 0); const bi = wa.indexOf(Math.max(...wa)), wi = wa.indexOf(Math.min(...wa.filter((_, i) => wn[i])));
  const WDL = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  out.push(`📅 Stärkster Tag: <b>${WDL[bi]}</b> (Ø ${wa[bi].toFixed(1).replace('.', ',')}), schwächster: <b>${WDL[wi]}</b> (Ø ${wa[wi].toFixed(1).replace('.', ',')}).`);
  let bh = 0, bs = -1; for (let s = 0; s < 24; s++) { const v = A.hours[s] + A.hours[(s + 1) % 24] + A.hours[(s + 2) % 24]; if (v > bs) { bs = v; bh = s; } } out.push(`⏰ Deine produktivste Zeit: <b>${bh}–${(bh + 3) % 24} Uhr</b> (${Math.round(bs / tot * 100)} % deiner Quests).`);
  const wkEnd = [0, 6], we = ds.filter(d => wkEnd.includes(fromKey(d).getDay())), wk = ds.filter(d => !wkEnd.includes(fromKey(d).getDay())); const av = l => l.length ? l.reduce((a, d) => a + D[d].q, 0) / l.length : 0;
  if (we.length && wk.length) { const a = av(wk), b = av(we); out.push(`🛋️ Wochenende vs. Werktage: Ø <b>${b.toFixed(1).replace('.', ',')}</b> vs. <b>${a.toFixed(1).replace('.', ',')}</b> Quests – ${b >= a ? 'am Wochenende bist du sogar fleißiger!' : `unter der Woche läuft es ${Math.round((a / Math.max(.1, b) - 1) * 100)} % besser.`}`); }
  const byM = [[], [], [], [], [], []]; ds.forEach(d => { const m = moodScore(d); if (m) byM[m].push(D[d].q); }); const good = [...byM[4], ...byM[5]], bad = [...byM[1], ...byM[2]]; const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
  if (good.length >= 3 && bad.length >= 3) out.push(`🙂 An guten Tagen schaffst du Ø <b>${mean(good).toFixed(1).replace('.', ',')}</b> Quests, an miesen Ø <b>${mean(bad).toFixed(1).replace('.', ',')}</b>.`);
  const byE = {1: [], 2: [], 3: []}; ds.forEach(d => { const e = energyScore(d); if (e) byE[e].push(D[d].q); }); if (byE[1].length >= 3) out.push(`🔋 Selbst mit wenig Energie schaffst du Ø <b>${mean(byE[1]).toFixed(1).replace('.', ',')}</b> Quests – stark!`);
  if (B) { const a = A.days.reduce((s, d) => s + A.D[d].q, 0), b = B.days.reduce((s, d) => s + B.D[d].q, 0); if (b) { const p = Math.round((a / b - 1) * 100); out.push(p >= 0 ? `📈 <b>+${p} %</b> mehr Quests als im Zeitraum davor.` : `📉 <b>${p} %</b> weniger Quests als im Zeitraum davor – kleine Schritte zählen auch.`); } }
  const hs = stHabitStats(A).filter(x => x.sched >= 4); if (hs.length >= 2) { const s = hs.slice().sort((a, b) => b.trend - a.trend); if (s[0].trend > 10) out.push(`🚀 Größter Aufsteiger: <b>${esc(s[0].h.name)}</b> (+${Math.round(s[0].trend)} Prozentpunkte in der 2. Hälfte).`); const lo = hs.slice().sort((a, b) => a.rate - b.rate)[0]; if (lo.rate < 50) out.push(`🎯 Am meisten Luft nach oben: <b>${esc(lo.h.name)}</b> (${Math.round(lo.rate)} %). Vielleicht eine Mini-Version davon?`); }
  const cat = CATS.map(c => [c, A.QE.filter(e => e.cat === c.id).length]).sort((a, b) => b[1] - a[1]); if (cat[0][1]) out.push(`💪 Am meisten trainierst du <b>${cat[0][0].trait}</b> (${Math.round(cat[0][1] / tot * 100)} % aller Quests).`);
  const lowQ = A.QE.filter(e => e.low).length; if (lowQ) out.push(`🌧️ ${lowQ} Quests hast du an Tagen mit wenig Energie geschafft.`);
  return out;
}
function stHabitStats(A) {
  const ds = A.days, half = Math.floor(ds.length / 2), today = dkey();
  return S.habits.filter(h => h.type !== 'once').map(h => { const c = fmtD(new Date(h.created)); let sched = 0, done = 0, s1 = 0, d1 = 0, s2 = 0, d2 = 0;
    ds.forEach((d, i) => { if (d < c || d > today || isRest(d) || !isSched(h, d)) return; const ok = doneOn(h, d); sched++; if (ok) done++; if (i < half) { s1++; if (ok) d1++; } else { s2++; if (ok) d2++; } });
    let best = 0, cur = 0; for (let k = c; k <= today; k = kAdd(k, 1)) { if (!isSched(h, k) || isRest(k)) continue; if (doneOn(h, k)) { cur++; best = Math.max(best, cur); } else if (k !== today) cur = 0; }
    return {h, sched, done, rate: sched ? done / sched * 100 : 0, trend: (s2 ? d2 / s2 * 100 : 0) - (s1 ? d1 / s1 * 100 : 0), streak: streakOf(h), best}; });
}

/* ---------- Widgets ---------- */
function stLabels(days) { return days.map(dShort); }
function stWeeks(A) { // gruppiert Tage zu Wochen (oder Monaten bei langen Zeiträumen)
  const byMonth = A.days.length > 200; const groups = []; let cur = null;
  A.days.forEach(d => { const x = fromKey(d); const key = byMonth ? x.getFullYear() + '-' + x.getMonth() : kAdd(d, -((x.getDay() + 6) % 7)); if (!cur || cur.key !== key) { cur = {key, days: [], label: byMonth ? ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'][x.getMonth()] : 'KW ' + isoWeek(x)}; groups.push(cur); } cur.days.push(d); });
  return groups;
}
function isoWeek(dt) { const d = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate())); const n = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - n); const y = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return Math.ceil(((d - y) / 864e5 + 1) / 7); }
function stCard(id, title, sub, inner, extra = '') {
  const P = stPrefs(); const i = P.dash.indexOf(id);
  const ctl = stEdit && P.tab === 'dash' ? `<span class="stctl"><button data-wmv="${id}|-1" ${i <= 0 ? 'disabled' : ''}>▲</button><button data-wmv="${id}|1" ${i >= P.dash.length - 1 ? 'disabled' : ''}>▼</button><button data-wrm="${id}">✕</button></span>` : extra;
  return `<div class="stcard"><div class="sthead"><div><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>${ctl}</div>${inner}</div>`;
}
const cvs = (id, h) => `<canvas class="stc" id="${id}" style="height:${h}px"></canvas>`;
const legend = items => `<div class="stleg">${items.map(([c, n, line]) => `<span><i style="background:${c};${line ? 'height:3px;margin-top:5px' : ''}"></i>${n}</span>`).join('')}</div>`;

function stWidget(id, A, B, draws) {
  const P = stPrefs(); const D = A.D, ds = A.days; const W = ST_WIDGETS[id]; const uid2 = 'st_' + id;
  switch (id) {
    case 'kpis': {
      const a = stKpiVals(A), b = B ? stKpiVals(B) : null; a.streak = stGlobalStreak(); if (b) b.streak = null;
      const tiles = P.kpis.map(k => { const v = a[k], pv = b ? b[k] : null; let dl = ''; if (P.cmp && pv != null && v != null && k !== 'streak') { const diff = v - pv; const up = diff >= 0; const pct = pv ? Math.round(diff / Math.abs(pv) * 100) : null; dl = `<em class="${Math.abs(diff) < 1e-9 ? '' : up ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${k === 'rate' ? Math.abs(Math.round(diff)) + ' Pkt' : pct == null ? '' : Math.abs(pct) + ' %'}</em>`; }
        return `<div class="kt"><small>${ST_KPIS[k]}</small><b>${stFmt(k, v)}</b>${dl}</div>`; }).join('');
      const pick = stEdit ? `<div class="kpick">${Object.entries(ST_KPIS).map(([k, n]) => `<button class="chip ${P.kpis.includes(k) ? 'on' : ''}" data-kpi="${k}">${n}</button>`).join('')}</div>` : '';
      return stCard(id, W[0], P.cmp && B ? 'Pfeile = Vergleich mit dem Zeitraum davor' : '', `<div class="kgrid">${tiles}</div>${pick}`);
    }
    case 'insights': return stCard(id, W[0], W[1], stInsights(A, B).map(t => `<div class="ins">${t}</div>`).join(''));
    case 'q_daily': { const v = ds.map(d => D[d].q); draws.push(() => stBars($('#' + uid2), stLabels(ds), v, {avg: P.smooth && ds.length >= 10 ? movAvg(v) : null, tip: i => `${WD[fromKey(ds[i]).getDay()]}, ${deDate(ds[i])}: ${v[i]} Quests`})); return stCard(id, W[0], `${v.reduce((a, b) => a + b, 0)} gesamt`, cvs(uid2, 150) + legend([[ST_ACC, 'Quests'], ...(P.smooth && ds.length >= 10 ? [[ST_AVG, 'Ø 7 Tage', 1]] : [])])); }
    case 'rate': { const td = dkey(); const v = ds.map(d => D[d].sched && !(d === td && D[d].done < D[d].sched) ? Math.round(D[d].done / D[d].sched * 100) : null); const sm = P.smooth && ds.length >= 10 ? movAvg(v) : null;
      draws.push(() => stLine($('#' + uid2), stLabels(ds), [{vals: v, color: ST_ACC, area: true}, ...(sm ? [{vals: sm.map(x => x == null ? null : Math.round(x)), color: ST_AVG, nodots: true}] : [])], {min: 0, max: 100, yfmt: x => x + '%', tip: i => `${deDate(ds[i])}: ${v[i] == null ? (ds[i] === td ? 'heute noch offen' : 'nichts geplant') : v[i] + ' % (' + D[ds[i]].done + '/' + D[ds[i]].sched + ')'}`}));
      return stCard(id, W[0], W[1], cvs(uid2, 140) + legend([[ST_ACC, 'Quote'], ...(sm ? [[ST_AVG, 'Ø 7 Tage', 1]] : [])])); }
    case 'heat': { const hd = ds.length > 371 ? ds.slice(-371) : ds; draws.push(() => stHeat($('#' + uid2), hd, d => D[d].q)); return stCard(id, W[0], W[1], cvs(uid2, Math.min(150, 14 + 7 * 17)) + `<div class="stleg">weniger ${ST_SEQ.map(c => `<i style="background:${c}"></i>`).join('')} mehr</div>`); }
    case 'weekday': { const order = [1, 2, 3, 4, 5, 6, 0]; const s = [0, 0, 0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0, 0, 0]; ds.forEach(d => { const g = fromKey(d).getDay(); s[g] += D[d].q; n[g]++; }); const v = order.map(g => n[g] ? +(s[g] / n[g]).toFixed(2) : 0);
      draws.push(() => stBars($('#' + uid2), order.map(g => WD[g]), v, {vfmt: x => 'Ø ' + x.toFixed(1).replace('.', ','), colors: order.map(g => g === 0 || g === 6 ? '#b197fc' : ST_ACC), yfmt: x => x}));
      return stCard(id, W[0], W[1], cvs(uid2, 130) + legend([[ST_ACC, 'Werktag'], ['#b197fc', 'Wochenende']])); }
    case 'hours': { draws.push(() => stBars($('#' + uid2), A.hours.map((_, i) => i + 'h'), A.hours, {xl: A.hours.map((_, i) => i % 6 === 0 ? i + ' Uhr' : ''), tip: i => `${i}–${i + 1} Uhr: ${A.hours[i]} Quests`})); return stCard(id, W[0], W[1], cvs(uid2, 120)); }
    case 'punch': draws.push(() => stPunch($('#' + uid2), A.punch)); return stCard(id, W[0], 'Größere Punkte = mehr Quests', cvs(uid2, 160));
    case 'cats': { const tot = Math.max(1, A.QE.length); const pc = B ? Object.fromEntries(CATS.map(c => [c.id, B.QE.filter(e => e.cat === c.id).length])) : null; const rows = CATS.map(c => [c, A.QE.filter(e => e.cat === c.id).length]).filter(r => r[1] || S.habits.some(h => h.cat === r[0].id)).sort((a, b) => b[1] - a[1]); const mx = Math.max(1, ...rows.map(r => r[1]));
      return stCard(id, W[0], `${A.QE.length} Quests · trainiert die Eigenschaften`, rows.map(([c, n]) => { const d = pc ? n - pc[c.id] : null; const sp = stSpark(stWeeks(A).map(g => g.days.reduce((a, dd) => a + (D[dd].cats[c.id] || 0), 0)), c.col, 54, 18);
        return `<div class="hbar2">${catIc(c, 18)}<span>${c.short}</span><div class="tb"><b style="width:${n / mx * 100}%;background:${c.col}"></b></div><em>${n}<small>${Math.round(n / tot * 100)} %</small></em>${sp}${P.cmp && d != null ? `<i class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : ''}${d}</i>` : ''}</div>`; }).join('') || '<p class="muted">Noch keine Daten.</p>'); }
    case 'cat_weeks': { const G = stWeeks(A); const used = CATS.filter(c => A.QE.some(e => e.cat === c.id)); draws.push(() => stStacked($('#' + uid2), G.map(g => g.label), G.map(g => used.map(c => ({v: g.days.reduce((a, d) => a + (D[d].cats[c.id] || 0), 0), c: c.col, n: c.short}))))); return stCard(id, W[0], ds.length > 200 ? 'pro Monat' : 'pro Kalenderwoche', cvs(uid2, 160) + legend(used.map(c => [c.col, c.short]))); }
    case 'radar': { const p = S.pet; if (!p || !p.traits) return stCard(id, W[0], '', '<p class="muted">Noch kein Pixelmonster.</p>'); draws.push(() => stRadar($('#' + uid2), usedCats().map(c => ({n: c.trait, v: traitLv(p.traits[c.id] || 0), c: c.col})))); return stCard(id, W[0], 'Level deines aktuellen Pixelmonsters', cvs(uid2, 240)); }
    case 'xp': { let acc = 0; const v = ds.map(d => (acc += D[d].xp)); const idx = Object.fromEntries(ds.map((d, i) => [d, i])); const marks = S.events.filter(e => e.k === 'evolve' && idx[e.d] != null).map(e => ({i: idx[e.d], t: 'St.' + e.stage}));
      draws.push(() => stLine($('#' + uid2), stLabels(ds), [{vals: v, color: ST_ACC, area: true}], {marks, vfmt: x => x + ' XP'})); return stCard(id, W[0], `+${acc} XP aus Quests · gestrichelt = Entwicklung`, cvs(uid2, 140)); }
    case 'mood': { const m = ds.map(moodScore), e = ds.map(energyScore); const sm = P.smooth && ds.length >= 10;
      draws.push(() => stLine($('#' + uid2 + 'a'), stLabels(ds), [{vals: m, color: '#f59f00'}, ...(sm ? [{vals: movAvg(m).map(x => x == null ? null : +x.toFixed(2)), color: ST_AVG, nodots: true}] : [])], {min: 1, max: 5, ticks: [1, 3, 5], yfmt: v => ({1: '😞', 3: '😐', 5: '😄'}[v] || ''), tip: i => `${deDate(ds[i])}: ${m[i] ? MOODS[5 - m[i]][2] + ' ' + MOODS[5 - m[i]][0] : 'kein Eintrag'}`}));
      draws.push(() => stBars($('#' + uid2 + 'b'), stLabels(ds), e.map(x => x || 0), {colors: e.map(x => x === 1 ? '#ff6b6b' : x === 2 ? '#ffd43b' : x === 3 ? '#51cf66' : '#ddd'), tip: i => `${deDate(ds[i])}: Energie ${e[i] ? ENERGY[['', 'low', 'normal', 'high'][e[i]]][0] : '–'}`, yfmt: v => v}));
      return stCard(id, W[0], 'oben Stimmung · unten Energie (1–3)', cvs(uid2 + 'a', 120) + cvs(uid2 + 'b', 70) + legend([['#f59f00', 'Stimmung'], ...(sm ? [[ST_AVG, 'Ø 7 Tage', 1]] : []), ['#ff6b6b', 'wenig'], ['#ffd43b', 'normal'], ['#51cf66', 'volle Power']])); }
    case 'moodq': { const lv = [5, 4, 3, 2, 1]; const v = lv.map(s => { const l = ds.filter(d => moodScore(d) === s); return l.length ? +(l.reduce((a, d) => a + D[d].q, 0) / l.length).toFixed(2) : 0; }); const nn = lv.map(s => ds.filter(d => moodScore(d) === s).length);
      const ev = [3, 2, 1].map(s => { const l = ds.filter(d => energyScore(d) === s); return l.length ? +(l.reduce((a, d) => a + D[d].q, 0) / l.length).toFixed(2) : 0; }); const en = [3, 2, 1].map(s => ds.filter(d => energyScore(d) === s).length);
      draws.push(() => stBars($('#' + uid2 + 'a'), lv.map(s => MOODS[5 - s][0]), v, {colors: lv.map(s => MOODS[5 - s][1]), tip: i => `${MOODS[5 - lv[i]][0]}: Ø ${v[i].toFixed(1).replace('.', ',')} Quests (${nn[i]} Tage)`}));
      draws.push(() => stBars($('#' + uid2 + 'b'), ['Volle Power', 'Normal', 'Wenig'], ev, {colors: ['#51cf66', '#ffd43b', '#ff6b6b'], tip: i => `${['Volle Power', 'Normal', 'Wenig'][i]}: Ø ${ev[i].toFixed(1).replace('.', ',')} Quests (${en[i]} Tage)`}));
      return stCard(id, W[0], 'Ø erledigte Quests je Stimmung bzw. Energie', cvs(uid2 + 'a', 120) + cvs(uid2 + 'b', 110)); }
    case 'foes': { const G = stWeeks(A); draws.push(() => stStacked($('#' + uid2), G.map(g => g.label), G.map(g => [{v: g.days.reduce((a, d) => a + D[d].resist, 0), c: ST_GOOD, n: '✓ Widerstanden'}, {v: g.days.reduce((a, d) => a + D[d].relapse, 0), c: ST_BAD, n: '✖ Rückfall'}])));
      const r = ds.reduce((a, d) => a + D[d].resist, 0), l = ds.reduce((a, d) => a + D[d].relapse, 0);
      return stCard(id, W[0], `${r} × widerstanden · ${l} × Rückfall · Erfolgsquote ${r + l ? Math.round(r / (r + l) * 100) : 0} %`, cvs(uid2, 140) + legend([[ST_GOOD, '✓ Widerstanden'], [ST_BAD, '✖ Rückfall']])); }
    case 'top': { const hs = stHabitStats(A).filter(x => x.sched).sort((a, b) => b.rate - a.rate).slice(0, 5); return stCard(id, W[0], W[1], hs.map(x => `<div class="toprow" data-hst="${x.h.id}"><span class="grow">${esc(x.h.name)}</span><span class="rbar"><b style="width:${x.rate}%;background:${CAT[x.h.cat].col}"></b></span><em>${Math.round(x.rate)} %</em></div>`).join('') || '<p class="muted">Noch keine Daten.</p>'); }
    case 'hard': {
      const hd = ds.filter(d => D[d].hard), nd = ds.filter(d => !D[d].hard); const av = l => l.length ? (l.reduce((a, d) => a + D[d].q, 0) / l.length).toFixed(1).replace('.', ',') : '–';
      const miniCnt = {}; ds.forEach(d => ((S.mini || {})[d] || []).forEach(id => miniCnt[id] = (miniCnt[id] || 0) + 1)); const top = Object.entries(miniCnt).sort((a, b) => b[1] - a[1]).slice(0, 5); const mx = Math.max(1, ...top.map(t => t[1]));
      const hm = ds.length > 371 ? ds.slice(-371) : ds; draws.push(() => stHeat($('#' + uid2), hm, d => D[d].hard ? 2 : D[d].mini ? 1 : 0, {color: v => v === 2 ? '#3fa9ff' : v === 1 ? '#c5e3ff' : ST_SEQ[0], tip: (v, d) => (D[d].hard ? 'Schwerer Tag' : 'normaler Tag') + ` · ${D[d].q} Quests · ${D[d].mini} Mini-Quests`}));
      return stCard(id, W[0], `${hd.length} schwere ${hd.length === 1 ? 'Tag' : 'Tage'} im Zeitraum`, `<div class="kgrid">${[['Schwere Tage', hd.length], ['Ø Quests dann', av(hd)], ['Ø Quests sonst', av(nd)], ['Mini-Quests', ds.reduce((a, d) => a + D[d].mini, 0)], ['davon an schw. T.', hd.reduce((a, d) => a + D[d].mini, 0)], ['Quests an schw. T.', hd.reduce((a, d) => a + D[d].q, 0)]].map(([n, v]) => `<div class="kt"><small>${n}</small><b>${v}</b></div>`).join('')}</div>` + cvs(uid2, Math.min(150, 14 + 7 * 17)) + legend([['#3fa9ff', 'Schwerer Tag'], ['#c5e3ff', 'Mini-Quest erledigt']]) + (top.length ? `<h4 class="sub">Häufigste Mini-Quests</h4>` + top.map(([mid, n]) => `<div class="hbar"><span></span><span>${esc(miniName(mid))}</span><div class="tb"><b style="width:${n / mx * 100}%;background:#3fa9ff"></b></div><em>${n}</em></div>`).join('') : ''));
    }
    case 'steps': { const C = stepsCfg(); const v = ds.map(d => (S.steps || {})[d] || 0); const tot = v.reduce((a, b) => a + b, 0); const hit = v.filter(x => x >= C.goal).length;
      draws.push(() => stBars($('#' + uid2), stLabels(ds), v, {avg: P.smooth && ds.length >= 10 ? movAvg(v) : null, colors: v.map(x => x >= C.goal ? '#2f9e44' : ST_ACC), vfmt: x => fmtN(x) + ' Schritte', yfmt: x => x >= 1000 ? Math.round(x / 1000) + 'k' : x}));
      return stCard(id, W[0], `Ø ${fmtN(tot / ds.length)} pro Tag · Ziel ${hit}× erreicht`, cvs(uid2, 140) + legend([[ST_ACC, 'Schritte'], ['#2f9e44', 'Ziel erreicht'], ...(P.smooth && ds.length >= 10 ? [[ST_AVG, 'Ø 7 Tage', 1]] : [])])); }
    case 'care': { const K = [['feed', 'Füttern', '#ff922b'], ['clean', 'Baden', '#22b8cf'], ['poop', 'Klo', '#a0785a'], ['pet', 'Kuscheln', '#f06595'], ['toy', 'Spielzeug', '#845ef7'], ['train', 'Training', '#495057']];
      const G = stWeeks(A); draws.push(() => stStacked($('#' + uid2), G.map(g => g.label), G.map(g => K.map(([k, n, c]) => ({v: g.days.reduce((a, d) => a + (D[d].careK[k] || 0), 0), c, n}))))); return stCard(id, W[0], ds.length > 200 ? 'pro Monat' : 'pro Woche', cvs(uid2, 140) + legend(K.map(([, n, c]) => [c, n]))); }
  }
  return '';
}

/* ---------- v3.139: Überblick je Zeitraum ---------- */
const stDelta = (a, b, unit = '') => { if (b == null || a == null) return ''; const d = Math.round((a - b) * 10) / 10; if (!d) return '<em>= gleich</em>'; return `<em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '↑' : '↓'} ${String(Math.abs(d)).replace('.', ',')}${unit}</em>`; };
function stOvKpis(R, A, B) {
  const ds = A.days, D = A.D, sum = (X, f) => X.days.reduce((a, d) => a + f(X.D[d]), 0);
  const q = sum(A, o => o.q), dn = sum(A, o => o.done), sch = sum(A, o => o.sched), xp = sum(A, o => o.xp);
  const rate = sch ? Math.round(dn / sch * 100) : null;
  // laufender Abschnitt: im Vergleich zählt der letzte Tag nur bis zur gleichen Uhrzeit (sonst wirkt „heute“ immer schlechter)
  const live = R.off === 0 && R.days.includes(dkey()), lastB = B ? B.days[B.days.length - 1] : null, cutT = live && lastB ? fromKey(lastB).getTime() + (now() - fromKey(dkey()).getTime()) : Infinity;
  const BQ = B ? B.QE.filter(e => e.d !== lastB || e.t <= cutT) : null;
  const bq = BQ ? BQ.length : null, bsch = B ? sum(B, o => o.sched) : null, brate = B && bsch && !(live && R.per === 'day') ? Math.round(sum(B, o => o.done) / bsch * 100) : null, bxp = BQ ? BQ.reduce((a, e) => a + (e.xp || 0), 0) : null;
  const run = stLongestRun(ds, d => D[d].q > 0), cur = stGlobalStreak(), withToday = live;
  const qd = new Set(questEvents().map(e => e.d)), ever = withToday ? stLongestRun(stDays(0), d => qd.has(d)) : 0;
  const tiles = [
    ['Erledigt', sch ? `${dn}/${sch}` : String(q), sch ? `${q} Quests insgesamt` : 'Quests', stDelta(q, bq)],
    ['Quote', rate == null ? '–' : rate + ' %', sch ? 'der geplanten' : 'nichts geplant', stDelta(rate, brate, ' Pkt')],
    withToday ? ['Serie aktuell', cur + (cur === 1 ? ' Tag' : ' Tage'), `Rekord: ${ever} ${ever === 1 ? 'Tag' : 'Tage'} in Folge`, ''] : ['Längste Serie', run + (run === 1 ? ' Tag' : ' Tage'), 'Tage in Folge mit Quest', ''],
    ['XP', '+' + fmtN(xp), 'aus Quests', stDelta(xp, bxp)],
  ];
  let trend = '';
  if (B && bq != null) { const d = q - bq; const when = R.per === 'day' ? (live ? 'gestern um diese Zeit' : 'am Vortag') : (live ? 'zur gleichen Zeit in ' : 'in ') + R.prevName; trend = `<div class="sttrend ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '↑' : d < 0 ? '↓' : '='} ${d ? `${Math.abs(d)} ${Math.abs(d) === 1 ? 'Quest' : 'Quests'} ${d > 0 ? 'mehr' : 'weniger'} als ${when}` : `genauso viele Quests wie ${when}`} (${bq})</div>`; }
  return `<div class="kgrid stov4">${tiles.map(([n, v, sub, dl]) => `<div class="kt"><small>${n}</small><b>${v}</b><span class="ktsub">${sub}</span>${dl}</div>`).join('')}</div>${trend}`;
}
function stOvDay(R, A) { // Heute/Tag: Liste der geplanten Quests mit Häkchen
  const d = R.days[0], c0 = h => fmtD(new Date(h.created));
  const hs = S.habits.filter(h => c0(h) <= d && (h.type === 'once' ? h.doneDate === d : !isRest(d) && isSched(h, d)));
  const xpOf = h => questEvents().filter(e => e.hid === h.id && e.d === d).reduce((a, e) => a + (e.xp || 0), 0);
  const rows = hs.map(h => ({h, ok: doneOn(h, d), xp: xpOf(h)})).sort((a, b) => (b.ok - a.ok) || a.h.name.localeCompare(b.h.name));
  const extra = A.QE.filter(e => !hs.some(h => h.id === e.hid)).length; // z. B. Zähl-Runden gelöschter Quests
  return stCard('ovday', R.off ? 'Quests an diesem Tag' : 'Quests heute', isRest(d) ? 'Ruhetag' : `${rows.filter(r => r.ok).length} von ${rows.length} erledigt`,
    rows.map(({h, ok, xp}) => `<div class="ovq ${ok ? 'ok' : ''}" data-hst="${h.id}" style="--cc:${CAT[h.cat] ? CAT[h.cat].col : ST_ACC}"><i>${ok ? '✓' : ''}</i><span class="grow">${esc(h.name)}</span>${xp ? `<em>+${xp} XP</em>` : ''}</div>`).join('') + (extra ? `<p class="muted">+ ${extra} weitere erledigte Einträge</p>` : '') || '<p class="muted">Für diesen Tag ist nichts geplant.</p>');
}
function stOvChart(R, A, draws) {
  const D = A.D;
  if (R.per === 'day') return stOvDay(R, A);
  if (R.per === 'week') {
    const v = R.full.map(d => D[d] ? D[d].q : 0), today = dkey();
    draws.push(() => stBars($('#st_ovwk'), R.full.map(d => WD[fromKey(d).getDay()]), v, {colors: R.full.map(d => d === today ? ST_AVG : d > today ? '#ddd' : ST_ACC), tip: i => { const d = R.full[i], o = D[d]; return `${WD[fromKey(d).getDay()]}, ${deDate(d)}: ` + (d > today ? 'kommt noch' : `${o.q} Quests${o.sched ? ` · ${o.done}/${o.sched} geplant erledigt` : ''}`); }}));
    return stCard('ovwk', 'Woche im Überblick', 'Quests je Tag · pink = heute', cvs('st_ovwk', 130));
  }
  if (R.per === 'month') {
    const today = dkey(); draws.push(() => stHeat($('#st_ovmo'), R.full, d => d > today ? null : D[d].q, {tip: (v, d) => d > today ? 'kommt noch' : `${v} Quests${D[d].sched ? ` · ${D[d].done}/${D[d].sched} geplant erledigt` : ''}`}));
    return stCard('ovmo', 'Monat im Kalender', 'Jedes Kästchen ein Tag · dunkler = mehr Quests', cvs('st_ovmo', 120) + `<div class="stleg">weniger ${ST_SEQ.map(c => `<i style="background:${c}"></i>`).join('')} mehr</div>`);
  }
  const hd = A.days.length > 371 ? A.days.slice(-371) : A.days; const months = []; A.days.forEach(d => { const m = d.slice(0, 7); let g = months[months.length - 1]; if (!g || g.m !== m) months.push(g = {m, q: 0}); g.q += D[d].q; });
  const mv = months.slice(-12); draws.push(() => stHeat($('#st_ovall'), hd, d => D[d].q)); draws.push(() => stBars($('#st_ovallm'), mv.map(g => MONTHS[+g.m.slice(5) - 1].slice(0, 3)), mv.map(g => g.q), {tip: i => `${MONTHS[+mv[i].m.slice(5) - 1]} ${mv[i].m.slice(0, 4)}: ${mv[i].q} Quests`}));
  return stCard('ovall', 'Seit Beginn', `${deDate(A.days[0])} – heute · ${A.days.length} Tage`, cvs('st_ovall', Math.min(150, 14 + 7 * 17)) + `<h4 class="sub">Quests je Monat</h4>` + cvs('st_ovallm', 120));
}
function stOvBestWorst(A) {
  const hs = stHabitStats(A).filter(x => x.sched >= 2); if (!hs.length) return '';
  const by = (a, b) => (b.rate - a.rate) || (b.done - a.done) || a.h.name.localeCompare(b.h.name);
  const s = hs.slice().sort(by), best = s[0], worst = s[s.length - 1];
  const row = (x, lab, cls) => `<div class="ovbw ${cls}" data-hst="${x.h.id}"><small>${lab}</small><b>${esc(x.h.name)}</b><span class="rbar"><b style="width:${Math.round(x.rate)}%;background:${CAT[x.h.cat] ? CAT[x.h.cat].col : ST_ACC}"></b></span><em>${Math.round(x.rate)} % · ${x.done}/${x.sched}</em></div>`;
  return stCard('ovbw', 'Beste und schwächste Quest', 'nach Quote im Zeitraum · antippen für Details', row(best, 'Am zuverlässigsten', 'good') + (worst !== best && worst.rate < best.rate ? row(worst, 'Am meisten Luft nach oben', 'weak') : '<p class="muted">Alle Quests liegen gleichauf – stark!</p>'));
}
function stOvFoes(R, A) {
  const set = new Set(A.days), cnt = {}; S.events.forEach(e => { if (!e.foe || !set.has(e.d) || (e.k !== 'resist' && e.k !== 'relapse')) return; const c = cnt[e.foe] || (cnt[e.foe] = {r: 0, l: 0}); e.k === 'resist' ? c.r++ : c.l++; });
  const foes = (S.foes || []).filter(f => cnt[f.name] || (!f.defeated && R.per !== 'day') || (f.defeated && f.wonAt && set.has(f.wonAt)));
  if (!foes.length) return '';
  foes.sort((a, b) => ((cnt[b.name] || {}).r || 0) + ((cnt[b.name] || {}).l || 0) - ((cnt[a.name] || {}).r || 0) - ((cnt[a.name] || {}).l || 0));
  return stCard('ovfoe', 'Gegner-Fortschritt', 'Widerstanden / Rückfall im Zeitraum', foes.slice(0, 5).map(f => { const c = cnt[f.name] || {r: 0, l: 0};
    const st = f.addict ? `${f.runStart ? kDays(f.runStart, dkey()) : 0} Tage clean · Rekord ${f.bestRun || 0}` : f.defeated ? `besiegt am ${deDate(f.wonAt)}` : `noch ${f.hp}/${f.maxHp} HP`;
    const pr = f.addict ? Math.min(100, Math.round(addictTotal(f) / Math.max(1, addictTarget(f)) * 100)) : f.defeated ? 100 : Math.round((1 - f.hp / Math.max(1, f.maxHp)) * 100);
    return `<div class="ovfoe"><span class="grow"><b>${esc(f.name)}</b><small class="muted">${st}</small><span class="rbar"><b style="width:${pr}%;background:${f.defeated ? ST_GOOD : '#ff922b'}"></b></span></span><em><span class="up">${c.r}✓</span> <span class="dn">${c.l}✗</span></em></div>`; }).join(''));
}
function stOvMonster(R, A) {
  const set = new Set(A.days), p = S.pet; const K = {hatch: 'geschlüpft', evolve: 'entwickelt', death: 'gestorben', revive: 'zurückgeholt'};
  const ev = S.events.filter(e => K[e.k] && (R.per === 'all' || set.has(e.d)));
  const txt = e => e.k === 'hatch' ? `Ei geschlüpft${LINES[e.line] ? ' · ' + esc(LINES[e.line].name) : ''}` : e.k === 'evolve' ? `${esc(e.pet || 'Pixelmonster')} erreicht Stufe ${e.stage} · ${STAGE_NAMES[e.stage] || ''}` : e.k === 'death' ? `${esc(e.pet || 'Pixelmonster')} ist gestorben${e.stage ? ' (Stufe ' + e.stage + ')' : ''}` : `${esc(e.pet || 'Pixelmonster')} ist zurück`;
  let now_ = '';
  if (p && !p.dead && p.stage > 0) { const nx = p.stage < 10 ? STAGE_XP[p.stage + 1] : null; const pr = nx ? Math.max(0, Math.min(1, (p.xp - STAGE_XP[p.stage]) / (nx - STAGE_XP[p.stage]))) : 1;
    now_ = `<div class="ovmon"><span><b>${esc(p.name || (LINES[p.line] || {}).name || 'Pixelmonster')}</b> · Stufe ${p.stage} ${STAGE_NAMES[p.stage] || ''}</span><span class="rbar"><b style="width:${Math.round(pr * 100)}%;background:${ST_ACC}"></b></span><small class="muted">${nx ? `noch ${fmtN(Math.max(0, nx - p.xp))} XP bis Stufe ${p.stage + 1}` : 'Endstufe erreicht'}</small></div>`; }
  else if (p && p.stage === 0 && !p.dead) now_ = '<div class="ovmon">Ein Ei wartet aufs Schlüpfen.</div>';
  const list = ev.slice(-8).reverse().map(e => `<div class="ovev ${e.k}"><span>${dShort(e.d)}</span><span class="grow">${txt(e)}</span></div>`).join('');
  if (!now_ && !list) return '';
  return stCard('ovmon', 'Pixelmonster-Werdegang', R.per === 'all' ? 'die letzten Stationen' : 'Stationen im Zeitraum', now_ + (list || '<p class="muted">In diesem Zeitraum keine neue Stufe.</p>') + (ev.length > 8 ? `<p class="muted">… und ${ev.length - 8} frühere</p>` : ''));
}
function stOverview(R, A, B, draws) {
  return stCard('ovk', 'Kennzahlen', B ? `Pfeile = Vergleich mit ${R.prevName}` : '', stOvKpis(R, A, B)) + stOvChart(R, A, draws) + stWidget('cats', A, B, draws) + (R.per === 'day' ? '' : stOvBestWorst(A)) + stOvFoes(R, A) + stOvMonster(R, A);
}

/* ---------- Bereiche ---------- */
function stSection(tab, A, B, draws, R) {
  const w = id => stWidget(id, A, B, draws); const P = stPrefs();
  if (tab === 'over') return stOverview(R || stPeriod(P.per, P.off), A, B, draws);
  if (tab === 'dash') {
    let h = P.dash.map(w).join('');
    if (stEdit) { const rest = Object.keys(ST_WIDGETS).filter(k => !P.dash.includes(k)); h += `<div class="stcard"><div class="sthead"><div><b>+ Widget hinzufügen</b><small>Tippe, um es unten anzuhängen</small></div></div>${rest.map(k => `<button class="wadd" data-wadd="${k}"><b>${ST_WIDGETS[k][0]}</b><small>${ST_WIDGETS[k][1]}</small></button>`).join('') || '<p class="muted">Alle Widgets sind schon drin.</p>'}<button class="btn sm mt" id="wreset">Standard wiederherstellen</button></div>`; }
    return h;
  }
  if (tab === 'time') return ['q_daily', 'rate', 'heat', 'xp', 'steps', 'cat_weeks'].map(w).join('');
  if (tab === 'rhythm') return ['weekday', 'hours', 'punch', 'insights'].map(w).join('');
  if (tab === 'char') {
    const p = S.pet; let h = w('radar');
    if (p && p.traits) h += stCard('traits', 'Eigenschaften', 'Wachstum im Zeitraum · Punkte = Summe der Quest-Ränge', usedCats().map(c => { const g = stWeeks(A).map(gg => gg.days.reduce((a, d) => a + A.QE.filter(e => e.d === d && e.cat === c.id).reduce((s, e) => s + (e.xp || 0), 0), 0)); const gained = g.reduce((a, b) => a + b, 0); const x = p.traits[c.id] || 0, lv = traitLv(x), {cur, nx} = traitNext(x);
      return `<div class="trow" data-tr="${c.id}">${catIc(c, 20)}<span class="grow"><b>${c.trait}</b> <span class="muted">Lv ${lv}</span><span class="tb"><b style="width:${Math.round((x - cur) / (nx - cur) * 100)}%;background:${c.col}"></b></span></span>${stSpark(g, c.col, 60, 20)}<em>+${gained}</em></div>`; }).join(''));
    return h + w('cats') + w('cat_weeks');
  }
  if (tab === 'mind') {
    const ds = A.days.length > 371 ? A.days.slice(-371) : A.days; draws.push(() => stHeat($('#st_yip'), ds, moodScore, {color: v => v == null ? '#fff' : MOODS[5 - v][1], tip: v => v ? MOODS[5 - v][2] + ' ' + MOODS[5 - v][0] : 'kein Eintrag'}));
    const cnt = [5, 4, 3, 2, 1].map(s => [s, A.days.filter(d => moodScore(d) === s).length]); const tot = Math.max(1, cnt.reduce((a, b) => a + b[1], 0));
    return w('mood') + w('hard') + stCard('yip', 'Jahr in Pixeln', 'Jeder Tag in der Farbe deiner Stimmung', cvs('st_yip', Math.min(150, 14 + 7 * 17)) + legend(MOODS.map(m => [m[1], m[2] + ' ' + m[0]])))
      + stCard('mdist', 'Verteilung', `${tot === 1 && !cnt.some(c => c[1]) ? 0 : cnt.reduce((a, b) => a + b[1], 0)} Tage mit Eintrag`, `<div class="dist">${cnt.map(([s, n]) => `<span style="flex:${Math.max(n, .0001)};background:${MOODS[5 - s][1]}" title="${MOODS[5 - s][0]}">${n / tot > .08 ? MOODS[5 - s][2] : ''}</span>`).join('')}</div><div class="stleg">${cnt.map(([s, n]) => `<span>${MOODS[5 - s][2]} ${Math.round(n / tot * 100)} %</span>`).join('')}</div>`) + w('moodq');
  }
  if (tab === 'arena') {
    let h = w('foes'); const foes = S.foes || [];
    h += stCard('foelist', 'Gegner im Detail', '', foes.map(f => { const ev = S.events.filter(e => e.foe === f.name && A.D[e.d]); const r = ev.filter(e => e.k === 'resist').length, l = ev.filter(e => e.k === 'relapse').length;
      const info = f.addict ? `${f.runStart ? kDays(f.runStart, dkey()) : 0} Tage clean · Rekord ${f.bestRun || 0} · ${(f.slips || []).length} Ausrutscher` : f.defeated ? `besiegt am ${deDate(f.wonAt)}` : `${f.hp}/${f.maxHp} HP · ${r}× widerstanden · ${l}× Rückfall`;
      const strip = A.days.slice(-30).map(d => { const rr = S.events.some(e => e.d === d && e.foe === f.name && e.k === 'resist'), ll = S.events.some(e => e.d === d && e.foe === f.name && e.k === 'relapse'); return `<i style="background:${ll ? ST_BAD : rr ? ST_GOOD : '#eee'}"></i>`; }).join('');
      return `<div class="foerow">${icFoe(f.look, 32, f.defeated)}<div class="grow"><b>${esc(f.name)}</b><br><small class="muted">${info}</small><div class="strip">${strip}</div></div>${!f.addict && r + l ? `<em>${Math.round(r / (r + l) * 100)} %</em>` : ''}</div>`; }).join('') || '<p class="muted">Noch keine Gegner.</p>');
    return h;
  }
  if (tab === 'care') {
    const cnt = k => A.days.reduce((a, d) => a + (A.D[d].careK[k] || 0), 0); const g = A.days.reduce((a, d) => a + A.D[d].games, 0);
    const rows = [['Gefüttert', cnt('feed')], ['Gebadet', cnt('clean')], ['Häufchen weg', cnt('poop')], ['Gekuschelt', cnt('pet')], ['Spielzeug', cnt('toy')], ['Training', cnt('train')], ['Medizin', cnt('med')], ['Minispiele', g]]; const mx = Math.max(1, ...rows.map(r => r[1]));
    return w('care') + stCard('carelist', 'Im Zeitraum', 'Alle Pflege-Aktionen', rows.map(([n, v]) => `<div class="hbar"><span></span><span>${n}</span><div class="tb"><b style="width:${v / mx * 100}%;background:${ST_ACC}"></b></div><em>${v}</em></div>`).join(''));
  }
  if (tab === 'quests') {
    const hs = stHabitStats(A); const sorters = {rate: (a, b) => b.rate - a.rate, done: (a, b) => b.done - a.done, streak: (a, b) => b.streak - a.streak, best: (a, b) => b.best - a.best, trend: (a, b) => b.trend - a.trend, name: (a, b) => a.h.name.localeCompare(b.h.name)};
    hs.sort(sorters[stQSort] || sorters.rate);
    const head = `<div class="chips wrapchips" style="margin-bottom:6px">${[['rate', 'Quote'], ['done', 'Erledigt'], ['streak', 'Serie'], ['best', 'Rekord'], ['trend', 'Trend'], ['name', 'A–Z']].map(([k, n]) => `<button class="chip ${stQSort === k ? 'on' : ''}" data-qsort="${k}">${n}</button>`).join('')}</div>`;
    const rows = hs.map(x => { const c = CAT[x.h.cat]; const strip = A.days.slice(-28).map(d => `<i style="background:${!isSched(x.h, d) || d < fmtD(new Date(x.h.created)) ? '#f4f1f9' : doneOn(x.h, d) ? c.col : '#ddd'}"></i>`).join('');
      return `<div class="qrow" data-hst="${x.h.id}" style="--cc:${c.col}"><div class="row"><b class="grow">${esc(x.h.name)}${x.h.project ? ` <small class="muted">📁 ${esc(x.h.project)}</small>` : ''}${x.h.desc ? `<small class="muted qsdesc">${esc(x.h.desc)}</small>` : ''}</b>${rankBadge(x.h.rank || 'C')}</div><div class="strip">${strip}</div><div class="qnums"><span><b>${Math.round(x.rate)} %</b>Quote</span><span><b>${x.done}/${x.sched}</b>erledigt</span><span><b>${x.streak}</b>Serie</span><span><b>${x.best}</b>Rekord</span><span><b class="${x.trend >= 0 ? 'up' : 'dn'}">${x.trend >= 0 ? '▲' : '▼'}${Math.abs(Math.round(x.trend))}</b>Trend</span></div></div>`; }).join('');
    return w('top') + stCard('qlist', 'Alle Quests', 'Antippen für Details · Streifen = letzte 28 Tage', head + (rows || '<p class="muted">Noch keine Quests.</p>'));
  }
  if (tab === 'games') return typeof gameBoardHtml === 'function' ? gameBoardHtml() : '';   // v3.328: Gameboard (85-spiele-register.js)
  if (tab === 'proj') return stCard('projs', 'Projekte', 'Quote, erledigte Quests und XP je Projekt im gewählten Zeitraum · Streifen = letzte 28 Tage', projSection(A));
  if (tab === 'log') {
    const groups = ['Alle', 'Quests', 'Pflege', 'Arena', 'Spiele', 'Shop', 'Tagebuch', 'Geld', 'Pixelmonster']; const set = new Set(A.days);
    const list = S.events.filter(e => set.has(e.d) && (stLogFilter === 'Alle' || EV_GROUP(e.k) === stLogFilter)).slice().reverse();
    let lastD = ''; return `<div class="chips wrapchips">${groups.map(g => `<button class="chip ${stLogFilter === g ? 'on' : ''}" data-lf="${g}">${g}</button>`).join('')}</div><p class="hint">${list.length} Einträge im Zeitraum – jeder wird gespeichert und ist exportierbar.</p>`
      + list.slice(0, stLogLimit).map(e => { const hd = e.d !== lastD ? `<div class="logday">${WD[fromKey(e.d).getDay()]}, ${deDate(e.d)}</div>` : ''; lastD = e.d; const t = new Date(e.t); return hd + `<div class="logrow"><span class="lt">${pad(t.getHours())}:${pad(t.getMinutes())}</span><span class="grow"><b>${EV_NAMES[e.k] || e.k}</b> ${evDetail(e)}</span></div>`; }).join('') + (list.length > stLogLimit ? `<button class="btn mt" id="logmore">Mehr laden</button>` : '');
  }
  if (tab === 'export') return `<p>Alle Daten gehören dir. Kopiere sie z. B. in Excel oder Google Sheets (Trennzeichen „;“).</p>${btnRow('<button class="btn sec" id="csvall">Alle Ereignisse (CSV)</button><button class="btn" id="csvday">Tages-Protokoll (CSV)</button><button class="btn" id="csvhab">Quests je Tag (CSV)</button>')}<textarea id="csvout" rows="8" readonly style="margin-top:10px;font-size:14px"></textarea>`;
  return '';
}
function habitsCSV() { const days = stDays(0); const hs = S.habits.filter(h => h.type !== 'once'); return ['Datum;' + hs.map(h => csvEsc(h.name)).join(';'), 'Projekt;' + hs.map(h => csvEsc(h.project || '')).join(';'), 'Beschreibung;' + hs.map(h => csvEsc(h.desc || '')).join(';'), ...days.map(d => d + ';' + hs.map(h => d < fmtD(new Date(h.created)) || !isSched(h, d) ? '' : doneOn(h, d) ? 1 : 0).join(';'))].join('\n'); }

/* ---------- Hauptfenster ---------- */
/* v3.282 (Andi): viele Filter-Knöpfe – je Funktion eigene Optik (ZEITRAUM blau, ANZEIGE gelb = Schalter, BEREICH = Reiter)
   und Kurzinfo: am PC beim Drüberfahren (title), am Handy lange drücken → kurzer Hinweis. */
const ST_TIPS = {day: 'Nur heute', week: 'Diese Woche (Mo–So) – mit ◀ ▶ blättern', month: 'Dieser Monat – mit ◀ ▶ blättern', all: 'Alles seit Beginn',
  cmp: 'Vergleich mit dem Zeitraum davor (gestrichelt)', smooth: 'Glättet Zacken in den Kurven – zeigt den Trend', edit: 'Kacheln im Board hinzufügen, verschieben oder entfernen', now: 'Zurück zum aktuellen Zeitraum',
  over: 'Das Wichtigste auf einen Blick', dash: 'Deine eigene Zusammenstellung', time: 'Entwicklung über die Zeit', rhythm: 'Wann am Tag und in der Woche du aktiv bist', quests: 'Jede Quest einzeln', proj: 'Fortschritt deiner Projekte',
  char: 'Eigenschaften deines Pixelmonsters', mind: 'Stimmung und Tagebuch', arena: 'Kämpfe und Gegner', care: 'Füttern, Baden, Spielen …', games: 'Gameboard: Rekorde und letzte Ergebnisse aller Spiele', log: 'Jeder Eintrag einzeln', export: 'Daten als Datei sichern'};
const stTip = t => t ? ` title="${esc(t)}" data-tip="${esc(t)}"` : '';
{ let lpT = 0, lpB = null;
  document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('#mbody [data-tip]'); if (!b) return; lpB = null; clearTimeout(lpT); lpT = setTimeout(() => { lpB = b; toast(b.dataset.tip, 2200); if (S.settings.vib && navigator.vibrate) try { navigator.vibrate(15); } catch (er) { logErr('50:tip', er); } }, 480); });
  ['pointerup', 'pointercancel', 'pointermove'].forEach(t => document.addEventListener(t, e => { if (t === 'pointermove' && !(Math.abs(e.movementX) + Math.abs(e.movementY) > 6)) return; clearTimeout(lpT); }, {passive: true}));
  document.addEventListener('click', e => { if (lpB && e.target.closest && e.target.closest('#mbody [data-tip]') === lpB) { e.stopImmediatePropagation(); e.preventDefault(); } lpB = null; }, true); }
function statsModal(tab) {
  const P = stPrefs(); if (tab === 'over') P.tab = 'over'; else if (tab && ST_TABS.some(t => t[0] === tab)) P.tab = tab; if (tab === 'traits') P.tab = 'char';
  const R = stPeriod(P.per, P.off); const A = stAggMemo(R.days); const pd = P.cmp ? stPrevDays(R) : null; const B = pd ? stAggMemo(pd) : null; const draws = [];
  const head = `<div class="stbar"><small class="stlbl">ZEITRAUM</small><div class="seg strange">${ST_PERIODS.map(([v, n]) => `<button data-per="${v}" class="${P.per === v ? 'on' : ''}"${stTip(ST_TIPS[v])}>${n}</button>`).join('')}</div>
    <div class="stnav"><button class="btn sm" id="stprev" ${stCanBack(R) ? '' : 'disabled'} aria-label="früher">◀</button><b>${R.title}</b><button class="btn sm" id="stnext" ${R.off > 0 ? '' : 'disabled'} aria-label="später">▶</button></div>
    <div class="stopts"><small class="stlbl">ANZEIGE</small><button class="chip ${P.cmp ? 'on' : ''}" id="stcmp" ${R.per === 'all' ? 'disabled' : ''}${stTip(ST_TIPS.cmp)}>⇄ Vergleich</button><button class="chip ${P.smooth ? 'on' : ''}" id="stsm"${stTip(ST_TIPS.smooth)}>〰 Glätten</button>${P.tab === 'dash' ? `<button class="chip ${stEdit ? 'on' : ''}" id="stedit"${stTip(ST_TIPS.edit)}>${stEdit ? '✓ Fertig' : '✎ Anpassen'}</button>` : ''}${R.off ? `<button class="chip" id="stnow"${stTip(ST_TIPS.now)}>↺ Jetzt</button>` : ''}</div>
    <small class="stlbl">BEREICH</small><div class="sttabs">${ST_TABS.map(([id, n]) => `<button data-st="${id}" class="${P.tab === id ? 'on' : ''}"${stTip(ST_TIPS[id])}>${n}</button>`).join('')}</div>
    <div class="strng">${R.days.length > 1 ? `${deDate(A.days[0])} – ${deDate(A.days[A.days.length - 1])} · ${A.days.length} Tage` : deDate(A.days[0])}${B ? ` · Vergleich: ${B.days.length > 1 ? deDate(B.days[0]) + ' – ' + deDate(B.days[B.days.length - 1]) : deDate(B.days[0])}` : ''}</div></div>`;
  const body = openModal('Statistik', head + `<div class="stwrap">${stSection(P.tab, A, B, draws, R)}</div>`); readable(body);
  requestAnimationFrame(() => { draws.forEach(f => { try { f(); } catch (e) { logErr('stats:draw', e); } }); stTipBind(body); });
  const re = () => { save(); statsModal(); };
  body.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { P.per = b.dataset.per; P.off = 0; sfx('sel'); re(); });
  const on = (s, f) => { const el = $(s, body); if (el) el.onclick = f; };
  on('#stprev', () => { if (!stCanBack(R)) return; P.off = (P.off || 0) + 1; sfx('sel'); re(); }); on('#stnext', () => { P.off = Math.max(0, (P.off || 0) - 1); sfx('sel'); re(); }); on('#stnow', () => { P.off = 0; sfx('sel'); re(); });
  body.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { P.tab = b.dataset.st; stLogLimit = 80; sfx('sel'); re(); });
  on('#stcmp', () => { P.cmp = !P.cmp; re(); }); on('#stsm', () => { P.smooth = !P.smooth; re(); }); on('#stedit', () => { stEdit = !stEdit; re(); });
  on('#wreset', () => { P.dash = ST_DEFAULT_DASH.slice(); P.kpis = ST_DEFAULT_KPIS.slice(); re(); });
  body.querySelectorAll('[data-wmv]').forEach(b => b.onclick = () => { const [id, d] = b.dataset.wmv.split('|'); const i = P.dash.indexOf(id), j = i + +d; if (j < 0 || j >= P.dash.length) return; [P.dash[i], P.dash[j]] = [P.dash[j], P.dash[i]]; re(); });
  body.querySelectorAll('[data-wrm]').forEach(b => b.onclick = () => { P.dash = P.dash.filter(x => x !== b.dataset.wrm); re(); });
  body.querySelectorAll('[data-wadd]').forEach(b => b.onclick = () => { P.dash.push(b.dataset.wadd); re(); });
  body.querySelectorAll('[data-kpi]').forEach(b => b.onclick = () => { const k = b.dataset.kpi; P.kpis = P.kpis.includes(k) ? P.kpis.filter(x => x !== k) : [...P.kpis, k]; re(); });
  body.querySelectorAll('[data-qsort]').forEach(b => b.onclick = () => { stQSort = b.dataset.qsort; re(); });
  body.querySelectorAll('[data-hst]').forEach(b => b.onclick = () => habitStatModal(b.dataset.hst));
  body.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => traitModal(b.dataset.tr));
  body.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { stLogFilter = b.dataset.lf; stLogLimit = 80; re(); });
  on('#logmore', () => { stLogLimit += 150; re(); });
  const out = t => { $('#csvout').value = t; try { navigator.clipboard.writeText(t); toast('In die Zwischenablage kopiert.'); } catch (e) { logErr('50:428', e); } };
  on('#csvall', () => out(eventsCSV())); on('#csvday', () => out(dailyCSV())); on('#csvhab', () => out(habitsCSV()));
}
function habitStatModal(id) {
  const h = S.habits.find(x => x.id === id); if (!h) return; const c = CAT[h.cat]; const P = stPrefs(); const R = stPeriod(P.per, P.off); const days = R.per === 'day' ? stDays(30, P.off) : R.days; const A = stAggMemo(days); const x = stHabitStats(A).find(s => s.h.id === id) || {rate: 0, done: 0, sched: 0, streak: 0, best: 0, trend: 0};
  const QE = questEvents().filter(e => e.hid === id); const hr = new Array(24).fill(0); QE.forEach(e => hr[new Date(e.t).getHours()]++); const wd = [1, 2, 3, 4, 5, 6, 0].map(g => QE.filter(e => fromKey(e.d).getDay() === g).length);
  const draws = [];
  draws.push(() => stHeat($('#hs_heat'), days.length > 371 ? days.slice(-371) : days, d => d < fmtD(new Date(h.created)) || !isSched(h, d) ? null : doneOn(h, d) ? 1 : 0, {color: v => v == null ? '#f6f3fa' : v ? c.col : '#e3dced', tip: v => v == null ? 'nicht geplant' : v ? '✓ erledigt' : '✖ offen'}));
  draws.push(() => stBars($('#hs_wd'), ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'], wd, {color: c.col}));
  draws.push(() => stBars($('#hs_hr'), hr.map((_, i) => i + 'h'), hr, {color: c.col, xl: hr.map((_, i) => i % 6 === 0 ? i + ' Uhr' : '')}));
  const body = openModal(esc(h.name), `<div class="row" style="gap:8px;margin-bottom:8px">${catIc(c, 28)}<span class="grow"><b>${c.name}</b><br><small class="muted">trainiert ${c.trait} · Rang ${h.rank || 'C'} · seit ${deDate(fmtD(new Date(h.created)))}</small></span></div>${h.desc ? `<p class="hsdesc">${esc(h.desc)}</p>` : ''}
    <div class="kgrid">${[['Quote', Math.round(x.rate) + ' %'], ['Erledigt', x.done + '/' + x.sched], ['Serie', x.streak], ['Rekord', x.best], ['Trend', (x.trend >= 0 ? '+' : '') + Math.round(x.trend) + ' Pkt'], ['Gesamt', QE.length]].map(([n, v]) => `<div class="kt"><small>${n}</small><b>${v}</b></div>`).join('')}</div>
    ${stCard('h1', 'Kalender', 'farbig = erledigt · grau = offen', cvs('hs_heat', Math.min(150, 14 + 7 * 17)))}${stCard('h2', 'Wochentage', 'gesamt erledigt', cvs('hs_wd', 120))}${stCard('h3', 'Uhrzeit', 'wann du sie erledigst', cvs('hs_hr', 110))}
    <button class="btn mt" id="hsback">Zurück zur Statistik</button>`); readable(body);
  requestAnimationFrame(() => { draws.forEach(f => f()); stTipBind(body); }); $('#hsback', body).onclick = () => statsModal('quests');
}

/* ================= TAGEBUCH 2.0 (Gästebuch-Stil) ================= */
// Jeder Eintrag: {id, t, d, m (Stimmung 0–4), e (Energie), text, q (Frage des Tages), grat [3], tags [], ph (Foto-ID), pet (Kommentar des Pixelmonsters), fav, kind}
const DIARY_TAGS = ['Arbeit', 'Familie', 'Freunde', 'Partner', 'Sport', 'Gaming', 'Natur', 'Essen', 'Kreativ', 'Lernen', 'Ruhe', 'Stress', 'Gesundheit', 'Reise', 'Feiern'];
const DIARY_Q = ['Was hat dich heute zum Lächeln gebracht?', 'Worauf bist du heute stolz?', 'Was hat dir heute Energie gegeben – und was hat sie dir geraubt?', 'Welcher Moment heute war der beste?', 'Was würdest du heute anders machen?', 'Wem bist du heute dankbar und warum?', 'Was hast du heute Neues gelernt?', 'Was hat dich heute geärgert – und wie bist du damit umgegangen?', 'Worauf freust du dich morgen?', 'Was hast du heute für dich selbst getan?', 'Welche kleine Sache hat heute einen Unterschied gemacht?', 'Wie würdest du deinen Tag in drei Wörtern beschreiben?', 'Was hat dich heute überrascht?', 'Welche Gewohnheit hat dir heute geholfen?', 'Was beschäftigt dich gerade am meisten?', 'Was möchtest du loslassen?', 'Welches Lied passt zu deinem Tag?', 'Mit wem hast du heute gerne Zeit verbracht?', 'Was war heute schwer – und was hat geholfen?', 'Was ist dir heute leichtgefallen?', 'Wenn dein Pixelmonster deinen Tag bewerten würde – was würde es sagen?', 'Welches Ziel bist du heute ein Stück näher gekommen?', 'Was hat dich heute entspannt?', 'Worüber hast du heute gelacht?', 'Was möchtest du nicht vergessen?'];
const PET_SAYS = [
  ['Was für ein Tag! Ich hüpfe vor Freude! 🎉', 'Das schreib ich mir hinter die Ohren – super gemacht!', 'Mit dir macht das Leben Spaß! ✨', 'Heute leuchten sogar meine Pixel heller!'],
  ['Schön, dass es dir gut geht! 💛', 'Ein guter Tag – merken wir uns!', 'Ich hab das Gefühl, wir rocken das zusammen.', 'Gute Tage sammeln wir wie Münzen!'],
  ['Okay ist auch okay. 🙂', 'Nicht jeder Tag muss glänzen. Ich bin trotzdem da.', 'Morgen gibt’s eine neue Runde!', 'Ein ruhiger Tag tut auch mal gut.'],
  ['Hey, ich kuschel mich zu dir. 🫂', 'Mies ist mies – aber du hast es aufgeschrieben. Stark.', 'Morgen wird besser. Ich glaub an dich!', 'Ein Pixel nach dem anderen.'],
  ['Ich bin da. Du bist nicht allein. 💜', 'Heute nur das Nötigste – das reicht völlig.', 'Danke, dass du es mir erzählst.', 'Atmen. Wasser trinken. Ich pass auf dich auf.'],
];
/* v3.248: mehr Kommentare des Pixelmonsters im Tagebuch, je Stimmung (0 = super … 4 = schlecht) */
[['Heute bist du ein echter Held. Ich hab es aufgeschrieben.', 'So ein Tag gehört in die Bestenliste.', 'Ich tanz gleich vor Freude über deinen Eintrag.'],
 ['Das klingt nach einem schönen Tag.', 'Ich freu mich mit dir.', 'Davon wollen wir mehr.'],
 ['Ein ganz normaler Tag ist auch ein guter Tag.', 'Mittendrin ist auch schön.', 'Danke fürs Aufschreiben. Das hilft.'],
 ['Nicht so dein Tag. Ich setz mich einfach neben dich.', 'Auch schwere Tage gehen vorbei.', 'Du hast trotzdem weitergemacht. Das zählt.'],
 ['Heute zählt nur, dass du da bist.', 'Sei sanft zu dir. Ich bin es auch.', 'Morgen schauen wir weiter. Ganz in Ruhe.']
].forEach((v, i) => { PET_SAYS[i] = PET_SAYS[i].concat(v); });
let diaryTab = 'book', diaryDraft = null, diaryDay = null, diaryCal = null, diarySearch = {q: '', tag: '', mood: -1};

function diaryList() {
  if (!Array.isArray(S.diary)) S.diary = [];
  if (!S.diaryMig) { // alte Notizen übernehmen
    Object.entries(S.moods || {}).forEach(([d, m]) => { if (m && m.note && !S.diary.some(e => e.d === d && e.text === m.note)) S.diary.push({id: uid(), t: fromKey(d).getTime() + 20 * 36e5, d, m: m.m, e: (S.checkin[d] || {}).energy || '', text: m.note, tags: [], grat: [], kind: 'alt'}); });
    S.diaryMig = true; save();
  }
  return S.diary;
}
const diaryPhoto = id => id ? (S.photos || []).find(p => p.t === id) : null;
function diaryStreak() { const days = new Set(diaryList().map(e => e.d)); let k = dkey(), n = 0; if (!days.has(k)) k = kAdd(k, -1); while (days.has(k)) { n++; k = kAdd(k, -1); } return n; }
function petComment(m) { const p = S.pet; const nm = p && p.stage > 0 && !p.dead ? (p.name || LINES[p.line].name) : null; if (!nm) return null; const s0 = sayFill(sayPick('diary' + (m == null ? 2 : m), PET_SAYS[m == null ? 2 : m])); return {n: nm, s: typeof has === 'function' && has('feder') && typeof upgQuill === 'function' ? s0 + ' ' + upgQuill() : s0}; /* v3.252: Tagebuch-Feder */ }

/* v3.200 Tagebuch als Notizbuch: Papierart (pp), Überschrift (ti), bis zu 3 Sticker (st) je Eintrag – alles optional */
const DIARY_PAPERS = [['linie', 'Liniert'], ['kariert', 'Kariert'], ['rosa', 'Rosa'], ['mint', 'Mint'], ['himmel', 'Himmel'], ['nacht', 'Nacht']];
const DIARY_STICKERS = ['⭐', '🌸', '☀️', '🌙', '🌈', '❤️', '🍀', '☕', '🍕', '🍰', '🎮', '👾', '🐱', '🐶', '🎵', '📚', '🏃', '💪', '🎉', '🎁', '😴', '🌧️', '❄️', '✈️'];
const DIARY_STARTS = ['Heute habe ich …', 'Am schönsten war …', 'Gelacht habe ich über …', 'Geärgert hat mich …', 'Ich bin stolz, dass …', 'Morgen will ich …'];
const diaryPP = e => DIARY_PAPERS.some(x => x[0] === e.pp) ? e.pp : 'linie';
/* v3.222: Schriftarten für die Seite – nur Schriften, die offline auf dem Gerät da sind (VT323 liegt bei, Rest sind System-Schriften) */
const DIARY_FONTS = [['klar', 'Klar'], ['hand', 'Handschrift'], ['kritzel', 'Kritzelig'], ['buch', 'Buch'], ['schreib', 'Schreibmaschine'], ['pixel', 'Pixel']];
const diaryFO = e => DIARY_FONTS.some(x => x[0] === e.fo) ? e.fo : 'klar';
function diaryCard(e, compact) {
  const ph = diaryPhoto(e.ph); const tm = new Date(e.t); const p = S.pet;
  const stk = (e.st || []).slice(0, 3);
  return `<div class="dpage dpp-${diaryPP(e)} dfo-${diaryFO(e)} ${e.fav ? 'fav' : ''}" data-did="${e.id}"><i class="dtape"></i>${stk.length ? `<div class="dstk">${stk.map((x, i) => `<span style="--r:${[-12, 9, -4][i]}deg">${x}</span>`).join('')}</div>` : ''}
    <div class="dtop"><span class="dtime">${pad(tm.getHours())}:${pad(tm.getMinutes())}</span>${e.m != null && MOODS[e.m] ? `<span class="demo" title="${MOODS[e.m][0]}">${MOODS[e.m][2]}</span>` : ''}${e.e ? batt(e.e, true) : ''}${e.kind === 'checkin' ? '<span class="dkind">Check-in</span>' : ''}<span class="grow"></span>${compact ? '' : `<button class="dico" data-dfav="${e.id}" title="Favorit">${e.fav ? '★' : '☆'}</button><button class="dico" data-dedit="${e.id}" title="Bearbeiten">✎</button>`}</div>
    ${e.ti ? `<div class="dti">${esc(e.ti)}</div>` : ''}
    ${e.q ? `<div class="dq">„${esc(e.q)}“</div>` : ''}
    ${e.text ? `<div class="dtext">${esc(e.text).replace(/\n/g, '<br>')}</div>` : ''}
    ${e.grat && e.grat.filter(Boolean).length ? `<div class="dgrat"><b>🙏 Dankbar für</b>${e.grat.filter(Boolean).map(g => `<span>· ${esc(g)}</span>`).join('')}</div>` : ''}
    ${ph ? `<img src="${ph.img}" class="dphoto" data-dimg="${ph.t}">` : ''}${diaryPhx(e).length ? `<div class="dphx">${diaryPhx(e).map(t => diaryPhoto(t)).filter(Boolean).map(q => `<img src="${q.img}" class="dphoto sm" data-dimg="${q.t}" alt="Foto">`).join('')}</div>` : ''}
    ${e.tags && e.tags.length ? `<div class="dtags">${e.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}
    ${e.pet ? `<div class="dsign">${p && p.stage > 0 ? icPet(p, 26) : ''}<span><b>${esc(e.pet.n)}</b> hat unterschrieben:<br>${esc(e.pet.s)}</span></div>` : ''}
  </div>`;
}
function diaryDayBlock(d, entries) {
  const w = (S.wins || []).filter(x => x.d === d); const loose = (S.photos || []).filter(p => p.diary && p.d === d && !entries.some(e => e.ph === p.t || diaryPhx(e).includes(p.t)));
  const x = fromKey(d); const WDL = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  return `<div class="dday"><div class="dhead"><span class="dstamp"><b>${x.getDate()}</b><small>${['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'][x.getMonth()]}</small></span><span><b>${WDL[x.getDay()]}</b><br>${deDate(d)}</span>${d === dkey() ? ' <span class="pill">HEUTE</span>' : ''}</div>
    ${entries.sort((a, b) => b.t - a.t).map(e => diaryCard(e)).join('')}
    ${w.length ? `<div class="dwins">★ Kleine Siege: ${w.map(y => esc(y.t)).join(' · ')}</div>` : ''}
    ${loose.map(p => `<img src="${p.img}" class="dphoto sm" data-dimg="${p.t}">`).join('')}</div>`;
}

function moodModal(tab) {
  if (!diaryOk(() => moodModal(tab))) return;
  if (!document.querySelector('#mod .sheet.dfull')) diaryPg.at = null;   // v3.366 (G3): frisch geöffnet = neueste Seite
  if (tab) diaryTab = tab; const L = diaryList(); const k = dkey(); const todayN = L.filter(e => e.d === k).length; const st = diaryStreak();
  const tabs = [['book', '📖 Buch'], ['notes', '🗒 Notizblock'], ['cal', '📅 Kalender'], ['memo', '💭 Rückblick'], ['find', '🔍 Suche']]; if (diaryTab === 'cal') diaryTab = 'book';
  const pp = S.pet; const who = (S.profile && S.profile.name) ? esc(S.profile.name) : '';
  let h = `<div class="dcover"><div class="dcv-band"></div><div class="dcv-lbl"><small>${who ? 'von ' + who : 'Pixel You'}</small><b>MEIN TAGEBUCH</b></div>${pp && pp.stage > 0 && !pp.dead ? `<div class="dcv-pet">${icPet(pp, 44, 'happy')}</div>` : ''}
    <div class="dhero"><div><b>${L.length}</b><small>Einträge</small></div><div><b>${st}</b><small>Tage-Serie</small></div><div><b>${todayN}</b><small>heute</small></div></div></div>
    <button class="btn pri bigbtn" id="dnew">✎ Neuer Eintrag</button>
    <div class="row wrap mt" style="gap:6px"><button class="btn sm" id="mci">🔋 Check-in</button><button class="btn sm" id="mwin">★ Kleiner Sieg</button><button class="btn sm" id="mph">📷 Foto mit Pixelmonster</button></div>
    <div class="sttabs five mt">${tabs.map(([id, n]) => `<button data-dt="${id}" class="${diaryTab === id ? 'on' : ''}">${n}</button>`).join('')}</div><div id="dpane">`;
  if (diaryTab === 'book') {
    const days = [...new Set([...L.map(e => e.d), ...(S.wins || []).map(w => w.d), ...(S.photos || []).filter(p => p.diary).map(p => p.d)])].sort().reverse();
    /* v3.366 (G3): Blättern nach Woche oder Monat statt endloser Liste */
    const pg = diaryPageRange(days), inPg = days.filter(d => d >= pg.from && d <= pg.to);
    h += days.length ? diaryPagerHtml(pg) + `<div class="dpgbody" id="dpgbody">${inPg.length ? inPg.map(d => diaryDayBlock(d, L.filter(e => e.d === d))).join('') : `<p class="dpgempty">${pg.mode === 'week' ? 'In dieser Woche' : 'In diesem Monat'} steht nichts. Blättere weiter oder schreib etwas Neues.</p>`}</div>` : `<div class="dempty">📖<p>Dein Tagebuch ist noch leer.<br>Schreib deinen ersten Eintrag – ${S.pet && S.pet.stage > 0 ? esc(S.pet.name || 'dein Pixelmonster') + ' unterschreibt' : 'dein Pixelmonster unterschreibt'} jede Seite!</p></div>`;
  }
  if (diaryTab === 'cal') {
    const mk = diaryCal || k.slice(0, 7); const [yy, mm] = mk.split('-').map(Number); const first = new Date(yy, mm - 1, 1); const off = (first.getDay() + 6) % 7; const dim = new Date(yy, mm, 0).getDate();
    const MN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    h += `<div class="row mt" style="justify-content:space-between"><button class="btn sm" data-dcm="-1">‹</button><b class="px" style="font-size:10px">${MN[mm - 1]} ${yy}</b><button class="btn sm" data-dcm="1">›</button></div><div class="dcal">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<span class="dcw">${x}</span>`).join('')}${'<span></span>'.repeat(off)}${Array.from({length: dim}, (_, i) => { const d = `${yy}-${pad(mm)}-${pad(i + 1)}`; const n = L.filter(e => e.d === d).length; const mo = S.moods[d]; return `<button class="dcd ${d === k ? 'today' : ''} ${diaryDay === d ? 'sel' : ''}" data-dday="${d}" style="${mo ? `background:${MOODS[mo.m][1]}` : ''}"><span>${i + 1}</span>${n ? `<i>${n > 1 ? n : '•'}</i>` : ''}</button>`; }).join('')}</div>
      <div class="stleg">${MOODS.map(m => `<span><i style="background:${m[1]}"></i>${m[2]}</span>`).join('')}<span>• = Eintrag</span></div>`;
    if (diaryDay) { const de = L.filter(e => e.d === diaryDay); h += `<div class="mt">${de.length || (S.wins || []).some(w => w.d === diaryDay) ? diaryDayBlock(diaryDay, de) : `<p class="muted center">Keine Einträge am ${deDate(diaryDay)}.</p>`}${diaryDay <= k ? `<button class="btn sm" id="dnewday">+ Eintrag für ${deDate(diaryDay)}</button>` : ''}</div>`; }
  }
  if (diaryTab === 'memo') {
    const ago = [[7, 'Vor einer Woche'], [30, 'Vor einem Monat'], [91, 'Vor drei Monaten'], [365, 'Vor einem Jahr']].map(([n, t]) => [t, L.filter(e => e.d === kAdd(k, -n))]).filter(x => x[1].length);
    const favs = L.filter(e => e.fav).sort((a, b) => b.t - a.t);
    const tagc = {}; L.forEach(e => (e.tags || []).forEach(t => tagc[t] = (tagc[t] || 0) + 1)); const tops = Object.entries(tagc).sort((a, b) => b[1] - a[1]).slice(0, 6); const tmx = Math.max(1, ...tops.map(t => t[1]));
    const words = L.reduce((a, e) => a + ((e.text || '').trim() ? e.text.trim().split(/\s+/).length : 0), 0); const grats = L.reduce((a, e) => a + (e.grat || []).filter(Boolean).length, 0);
    const moodByTag = t => { const l = L.filter(e => (e.tags || []).includes(t) && e.m != null); return l.length ? l.reduce((a, e) => a + (5 - e.m), 0) / l.length : null; };
    h += `<div class="stcard mt"><div class="sthead"><div><b>An diesem Tag</b><small>Was du früher geschrieben hast</small></div></div>${ago.length ? ago.map(([t, es]) => `<div class="dmemo"><b>${t}</b>${es.map(e => diaryCard(e, true)).join('')}</div>`).join('') : '<p class="muted">Noch nichts – in einer Woche taucht hier dein erster Rückblick auf.</p>'}<button class="btn sm mt" id="drand" ${L.length ? '' : 'disabled'}>🎲 Zufällige Erinnerung</button><div id="drandout"></div></div>
      <div class="stcard"><div class="sthead"><div><b>Dein Tagebuch in Zahlen</b></div></div><div class="kgrid">${[['Einträge', L.length], ['Serie', st + ' Tage'], ['Wörter', words.toLocaleString('de-DE')], ['Dankbar', grats + '×'], ['Favoriten', favs.length], ['Fotos', L.filter(e => e.ph).length]].map(([n, v]) => `<div class="kt"><small>${n}</small><b>${v}</b></div>`).join('')}</div>
      ${tops.length ? `<h4 class="sub">Häufigste Themen</h4>${tops.map(([t, n]) => { const mb = moodByTag(t); return `<div class="hbar"><span></span><span>#${esc(t)}</span><div class="tb"><b style="width:${n / tmx * 100}%;background:${ST_ACC}"></b></div><em>${n}${mb ? ' ' + MOODS[5 - Math.round(mb)][2] : ''}</em></div>`; }).join('')}<p class="hint">Emoji = Ø Stimmung, wenn du über das Thema schreibst.</p>` : ''}</div>
      ${favs.length ? `<div class="stcard"><div class="sthead"><div><b>★ Lieblingsseiten</b></div></div>${favs.slice(0, 10).map(e => `<div class="dmemo"><b>${deDate(e.d)}</b>${diaryCard(e, true)}</div>`).join('')}</div>` : ''}
      <button class="btn sm" id="dexp">Tagebuch als Text kopieren</button><textarea id="dexpout" rows="5" readonly style="display:none;margin-top:8px;font-size:13px"></textarea>`;
  }
  if (diaryTab === 'notes') { h += notesPane(); _notesHome = 'diary'; }
  if (diaryTab === 'find') {
    h += `<div class="field mt"><input id="dsq" placeholder="Suchbegriff …" value="${esc(diarySearch.q)}"></div>
      <div class="chips wrapchips">${MOODS.map((m, i) => `<button class="chip ${diarySearch.mood === i ? 'on' : ''}" data-dsm="${i}">${m[2]}</button>`).join('')}</div>
      <div class="chips wrapchips">${DIARY_TAGS.concat(Object.keys(L.reduce((a, e) => { (e.tags || []).forEach(t => a[t] = 1); return a; }, {})).filter(t => !DIARY_TAGS.includes(t))).map(t => `<button class="chip ${diarySearch.tag === t ? 'on' : ''}" data-dst="${esc(t)}">#${esc(t)}</button>`).join('')}</div><div id="dres"></div>`;
  }
  h += '</div>';
  const body = openModal('Tagebuch', h); readable(body); { const sh = body.closest('.sheet'); if (sh) sh.classList.add('dsheet', 'dfull'); } bindDiary(body);   // v3.366 (G1): Vollbild if (diaryTab === 'notes') bindNotes(body);
  if (diaryTab === 'find') runDiarySearch();
}
function runDiarySearch() {
  const out = $('#dres'); if (!out) return; const q = diarySearch.q.trim().toLowerCase(); const L = diaryList();
  const res = L.filter(e => (!q || [e.ti, e.text, e.q, ...(e.grat || []), ...(e.tags || [])].join(' ').toLowerCase().includes(q)) && (!diarySearch.tag || (e.tags || []).includes(diarySearch.tag)) && (diarySearch.mood < 0 || e.m === diarySearch.mood)).sort((a, b) => b.t - a.t);
  out.innerHTML = `<p class="hint">${res.length} Treffer</p>` + res.slice(0, 40).map(e => `<div class="dmemo"><b>${WD[fromKey(e.d).getDay()]}, ${deDate(e.d)}</b>${diaryCard(e)}</div>`).join(''); hydrate(out); bindDiaryCards(out);
}
function bindDiaryCards(root) {
  root.querySelectorAll('[data-dedit]').forEach(b => b.onclick = () => diaryEditor(diaryList().find(e => e.id === b.dataset.dedit)));
  root.querySelectorAll('[data-dfav]').forEach(b => b.onclick = () => { const e = diaryList().find(x => x.id === b.dataset.dfav); if (!e) return; e.fav = !e.fav; save(); b.textContent = e.fav ? '★' : '☆'; b.closest('.dpage').classList.toggle('fav', e.fav); sfx('sel'); });
  root.querySelectorAll('[data-dimg]').forEach(b => b.onclick = () => { const ph = (S.photos || []).find(p => String(p.t) === b.dataset.dimg); if (ph) { const bb = openModal('Foto', `<div class="center"><img src="${ph.img}" class="photo big"><p>${esc(ph.cap || '')}<br><span class="muted">${deDate(ph.d)}</span></p><button class="btn" id="phb">Zurück zum Tagebuch</button></div>`); $('#phb', bb).onclick = () => moodModal(); } });
}
function bindDiary(body) {
  const on = (s, f) => { const el = $(s, body); if (el) el.onclick = f; };
  on('#dnew', () => diaryEditor()); on('#mci', checkinModal); on('#mwin', winModal); on('#mph', () => diaryPhotoModal());
  body.querySelectorAll('[data-dt]').forEach(b => b.onclick = () => { if (b.dataset.dt === 'cal') { S.ui.calLens = 'mood'; sfx('sel'); return calModal(); } diaryTab = b.dataset.dt; sfx('sel'); moodModal(); });
  diaryPagerBind(body);   // v3.366 (G3): Blättern, Springen, Wischen
  body.querySelectorAll('[data-dcm]').forEach(b => b.onclick = () => { const [y, m] = (diaryCal || dkey().slice(0, 7)).split('-').map(Number); const d = new Date(y, m - 1 + +b.dataset.dcm, 1); diaryCal = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; moodModal(); });
  body.querySelectorAll('[data-dday]').forEach(b => b.onclick = () => { diaryDay = b.dataset.dday; sfx('sel'); moodModal(); });
  on('#dnewday', () => diaryEditor(null, diaryDay));
  on('#drand', () => { const L = diaryList(); const e = pick(L); const o = $('#drandout'); o.innerHTML = `<div class="dmemo"><b>${deDate(e.d)}</b>${diaryCard(e, true)}</div>`; hydrate(o); });
  on('#dexp', () => { const t = diaryList().slice().sort((a, b) => a.t - b.t).map(e => { const tm = new Date(e.t); return `${deDate(e.d)} ${pad(tm.getHours())}:${pad(tm.getMinutes())}${e.m != null ? ' ' + MOODS[e.m][2] + ' ' + MOODS[e.m][0] : ''}${e.e ? ' · Energie: ' + ENERGY[e.e][0] : ''}${(e.st || []).length ? ' ' + e.st.join('') : ''}\n${e.ti ? e.ti.toUpperCase() + '\n' : ''}${e.q ? 'Frage: ' + e.q + '\n' : ''}${e.text || ''}${(e.grat || []).filter(Boolean).length ? '\nDankbar für: ' + e.grat.filter(Boolean).join(', ') : ''}${(e.tags || []).length ? '\n#' + e.tags.join(' #') : ''}`; }).join('\n\n———\n\n'); const ta = $('#dexpout'); ta.style.display = 'block'; ta.value = t; try { navigator.clipboard.writeText(t); toast('Tagebuch kopiert.'); } catch (e) { logErr('50:550', e); } });
  const sq = $('#dsq', body); if (sq) { let to; sq.oninput = () => { clearTimeout(to); to = setTimeout(() => { diarySearch.q = sq.value; runDiarySearch(); }, 200); }; }
  body.querySelectorAll('[data-dsm]').forEach(b => b.onclick = () => { const i = +b.dataset.dsm; diarySearch.mood = diarySearch.mood === i ? -1 : i; body.querySelectorAll('[data-dsm]').forEach(x => x.classList.toggle('on', +x.dataset.dsm === diarySearch.mood)); runDiarySearch(); });
  body.querySelectorAll('[data-dst]').forEach(b => b.onclick = () => { const t = b.dataset.dst; diarySearch.tag = diarySearch.tag === t ? '' : t; body.querySelectorAll('[data-dst]').forEach(x => x.classList.toggle('on', x.dataset.dst === diarySearch.tag)); runDiarySearch(); });
  bindDiaryCards(body);
}

function diaryEditor(ex, forDay) {
  if (!diaryOk(() => diaryEditor(ex, forDay))) return;
  const k = dkey();
  const _dfor = ex ? ex.id : 'new:' + (forDay || k), _dkey = 'diary:' + _dfor; let _dRestored = null; /* v3.221: Entwurf überlebt Zurück, Foto, Neustart */
  if ((!diaryDraft || diaryDraft._for !== _dfor) && typeof draftGet === 'function') { const dr = draftGet(_dkey); if (dr && dr.v && dr.v._for === _dfor) { diaryDraft = dr.v; _dRestored = dr; } }
  if (!diaryDraft || diaryDraft._for !== (ex ? ex.id : 'new:' + (forDay || k))) diaryDraft = ex ? Object.assign({_for: ex.id}, JSON.parse(JSON.stringify(ex))) : {_for: 'new:' + (forDay || k), id: uid(), d: forDay || k, m: S.moods[forDay || k] ? S.moods[forDay || k].m : null, e: (S.checkin[forDay || k] || {}).energy || '', text: '', q: pick(DIARY_Q), grat: ['', '', ''], tags: [], ph: null, ti: '', pp: (S.ui && S.ui.diaryPP) || 'linie', fo: (S.ui && S.ui.diaryFO) || 'klar', st: []};
  const D = diaryDraft; D.grat = (D.grat || []).concat(['', '', '']).slice(0, 3); D.st = D.st || []; D.pp = diaryPP(D); const ph = diaryPhoto(D.ph);
  const custom = Object.keys(diaryList().reduce((a, e) => { (e.tags || []).forEach(t => a[t] = 1); return a; }, {})).filter(t => !DIARY_TAGS.includes(t));
  const body = openModal(ex ? 'Eintrag bearbeiten' : (D.d === k ? 'Neuer Eintrag' : 'Eintrag für ' + deDate(D.d)), `
    ${_dRestored ? draftBar(_dRestored.t, 'Dein angefangener Eintrag') : ''}<div class="dpaper">
    <label class="dl">Überschrift <small class="muted">(optional)</small></label><input id="dti" class="dtiin" maxlength="60" placeholder="z. B. Ein richtig guter Tag" value="${esc(D.ti || '')}">
    <label class="dl">Wie geht’s dir?</label><div class="moodpick">${MOODS.map(([n, c, e], i) => `<button data-em="${i}" class="${D.m === i ? 'on' : ''}"><span>${e}</span>${n}</button>`).join('')}</div>
    <label class="dl">Energie</label><div class="battpick">${Object.entries(ENERGY).map(([v, [n]]) => `<button data-ee="${v}" class="${D.e === v ? 'on' : ''}">${batt(v)}<span>${n}</span></button>`).join('')}</div>
    <label class="dl">Frage des Tages <button class="dico" id="dqnext" title="Andere Frage">🎲</button> <button class="dico" id="dqoff" title="Ohne Frage">✕</button></label><div class="dq" id="dqtxt">${D.q ? '„' + esc(D.q) + '“' : '<span class="muted">Ohne Frage – schreib einfach drauflos.</span>'}</div>
    <label class="dl">Papier</label><div class="dpppick">${DIARY_PAPERS.map(([id, n]) => `<button data-pp="${id}" class="dpp-${id} ${D.pp === id ? 'on' : ''}" title="${n}"><span>${n}</span></button>`).join('')}</div>
    <label class="dl">Schrift</label><div class="dfopick">${DIARY_FONTS.map(([id, n]) => `<button data-fo="${id}" class="dfo-${id} ${diaryFO(D) === id ? 'on' : ''}"><b>Aa</b><span>${n}</span></button>`).join('')}</div>
    <textarea id="dtext" rows="8" class="dwrite dpp-${D.pp} dfo-${diaryFO(D)}" placeholder="Liebes Tagebuch …">${esc(D.text || '')}</textarea><div class="dcount" id="dcount"></div>
    <div class="dstarts">${DIARY_STARTS.map((t, i) => `<button class="chip" data-dstart="${i}">${t}</button>`).join('')}</div>
    <label class="dl">Sticker <small class="muted">(bis zu 3)</small></label><div class="dstkpick">${DIARY_STICKERS.map(x => `<button data-stk="${x}" class="${D.st.includes(x) ? 'on' : ''}">${x}</button>`).join('')}</div>
    <label class="dl">🙏 Drei Dinge, für die ich dankbar bin <small class="muted">(optional)</small></label>${D.grat.map((g, i) => `<input class="dgin" data-dg="${i}" value="${esc(g)}" placeholder="${['z. B. Kaffee am Morgen', 'z. B. ein nettes Gespräch', 'z. B. Sonne auf dem Heimweg'][i]}">`).join('')}
    <label class="dl">Themen</label><div class="chips wrapchips" id="dtags">${DIARY_TAGS.concat(custom).map(t => `<button class="chip ${D.tags.includes(t) ? 'on' : ''}" data-tg="${esc(t)}">#${esc(t)}</button>`).join('')}<button class="chip" id="dtagadd">+ eigenes</button></div>
    <label class="dl">Foto</label>${ph ? `<div class="row wrap dphrow" style="gap:8px"><img src="${ph.img}" class="dphoto sm">${diaryPhx(D).map(t => diaryPhoto(t)).filter(Boolean).map(q => `<span class="dphxed"><img src="${q.img}" class="dphoto sm" alt="Zusatzbild"><button class="dico" data-dphx="${q.t}" aria-label="Bild entfernen"><span>✕</span></button></span>`).join('')}<button class="btn sm" id="dphdel">Alle entfernen</button></div>` : `<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" id="dphadd">📷 Foto mit Pixelmonster</button><label class="btn sm" id="dphraw">🖼 Aus Galerie<input type="file" accept="image/*" id="dphrawin" multiple hidden></label></div><p class="hint" style="margin:4px 0 0">„Aus Galerie“: bis zu ${DIARY_PH_MAX} Bilder auf einmal, in guter Qualität. Darunter wählst du, ob es Original bleibt oder einen Pixel-Stil bekommt.</p><h4 class="sub" style="margin-top:8px">Pixel-Stil fürs Foto</h4>${pixFxPicker('dpfxe')}`}
    </div>
    <button type="button" class="dprevbtn" id="dprev" aria-label="Vorschau der Seite">👁 Vorschau</button>
    <div class="row mt" style="gap:6px">${ex ? '<button class="btn bad" id="ddel">Löschen</button>' : ''}<button class="btn pri grow" id="dsave">Speichern</button></div>
    <button class="btn sm mt" id="dback">Zurück zum Tagebuch</button>`); readable(body); { const sh = body.closest('.sheet'); if (sh) sh.classList.add('dfull'); }   // v3.366 (G1): Schreiben im Vollbild
  const sync = () => { D.text = $('#dtext').value; D.ti = $('#dti').value; body.querySelectorAll('[data-dg]').forEach(i => D.grat[+i.dataset.dg] = i.value); const n = D.text.trim() ? D.text.trim().split(/\s+/).length : 0; $('#dcount').textContent = n ? n + (n === 1 ? ' Wort' : ' Wörter') : ''; };
  $('#dtext').oninput = sync; $('#dti').oninput = sync; body.querySelectorAll('[data-dg]').forEach(i => i.oninput = sync); sync();
  const dHas = () => !!(D.text.trim() || (D.ti || '').trim() || D.grat.some(g => g.trim()) || D.ph || (D.st || []).length || (!ex && D.m != null && !(S.moods[D.d] && S.moods[D.d].m === D.m)));
  const dDirty = () => ex ? JSON.stringify(['text', 'ti', 'm', 'e', 'q', 'grat', 'tags', 'ph', 'pp', 'st'].map(f => D[f]).concat(diaryFO(D), String(diaryPhx(D)))) !== JSON.stringify(['text', 'ti', 'm', 'e', 'q', 'grat', 'tags', 'ph', 'pp', 'st'].map(f => f === 'grat' ? (ex.grat || []).concat(['', '', '']).slice(0, 3) : f === 'st' ? ex.st || [] : f === 'tags' ? ex.tags || [] : f === 'pp' ? diaryPP(ex) : ex[f] ?? (f === 'm' || f === 'ph' ? null : '')).concat(diaryFO(ex), String(diaryPhx(ex)))) : dHas();
  const dKeep = () => { sync(); if (dDirty()) draftSave(_dkey, D, D.ti || D.text.trim().slice(0, 40) || 'Tagebucheintrag'); else draftDrop(_dkey); };
  modalGuard({keep: dKeep, dirty: () => { sync(); return dDirty(); }});
  body.addEventListener('input', () => { clearTimeout(body._dk); body._dk = setTimeout(dKeep, 700); }); body.addEventListener('click', () => setTimeout(() => { if (document.body.contains(body)) dKeep(); }, 0));
  if (_dRestored) _draftTossFn = () => { draftDrop(_dkey); diaryDraft = null; diaryEditor(ex, forDay); };
  body.querySelectorAll('[data-pp]').forEach(b => b.onclick = () => { D.pp = b.dataset.pp; sfx('sel'); body.querySelectorAll('[data-pp]').forEach(x => x.classList.toggle('on', x.dataset.pp === D.pp)); const ta = $('#dtext'); ta.className = 'dwrite dpp-' + D.pp + ' dfo-' + diaryFO(D); dPrevPeek(); });
  body.querySelectorAll('[data-fo]').forEach(b => b.onclick = () => { D.fo = b.dataset.fo; sfx('sel'); body.querySelectorAll('[data-fo]').forEach(x => x.classList.toggle('on', x.dataset.fo === D.fo)); const ta = $('#dtext'); ta.className = 'dwrite dpp-' + D.pp + ' dfo-' + diaryFO(D); dPrevPeek(); });
  /* v3.222: Vorschau – zeigt die Seite genau so, wie sie im Buch steht (Papier, Schrift, Sticker, Unterschrift) */
  const dPrevEntry = () => { sync(); return {id: D.id, t: ex ? ex.t : now(), d: D.d, m: D.m, e: D.e, text: D.text.trim(), q: D.text.trim() ? D.q : '', grat: D.grat, tags: D.tags, ph: D.ph, phx: diaryPhx(D), ti: (D.ti || '').trim(), pp: D.pp, fo: diaryFO(D), st: D.st, pet: ex && ex.pet ? ex.pet : (S.pet && S.pet.stage > 0 && !S.pet.dead ? petComment(D.m) : null)}; };
  const dPrevShow = () => { const sh = body.closest('.sheet'); if (!sh) return; let ov = sh.querySelector('.dprevov'); if (ov) ov.remove(); const e = dPrevEntry();
    ov = document.createElement('div'); ov.className = 'dprevov'; ov.innerHTML = `<div class="dprevin"><b class="dprevt">So sieht deine Seite aus</b>${e.text || e.ti || e.m != null ? diaryCard(e, true) : diaryCard(Object.assign({}, e, {text: 'Hier steht gleich dein Text …'}), true)}<button class="btn pri" type="button">Weiter schreiben</button></div>`;
    sh.appendChild(ov); hydrate(ov); sfx('sel'); const close = () => ov.remove(); ov.querySelector('.btn').onclick = close; ov.addEventListener('click', ev => { if (ev.target === ov) close(); }); };
  let _peekT = 0; const dPrevPeek = () => { const b = $('#dprev', body); if (!b) return; b.classList.remove('peek'); void b.offsetWidth; b.classList.add('peek'); clearTimeout(_peekT); _peekT = setTimeout(() => b.classList.remove('peek'), 1600); };
  { const pb = $('#dprev', body); if (pb) pb.onclick = dPrevShow; }
  body.querySelectorAll('[data-stk]').forEach(b => b.onclick = () => { const x = b.dataset.stk; if (D.st.includes(x)) D.st = D.st.filter(y => y !== x); else { if (D.st.length >= 3) D.st.shift(); D.st.push(x); } sfx('sel'); body.querySelectorAll('[data-stk]').forEach(y => y.classList.toggle('on', D.st.includes(y.dataset.stk))); dPrevPeek(); });
  body.querySelectorAll('[data-dstart]').forEach(b => b.onclick = () => { const ta = $('#dtext'), t = DIARY_STARTS[+b.dataset.dstart].replace(' …', ' '); ta.value = (ta.value.trim() ? ta.value.replace(/\s*$/, '\n') : '') + t; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); sync(); });
  body.querySelectorAll('[data-em]').forEach(b => b.onclick = () => { const i = +b.dataset.em; D.m = D.m === i ? null : i; sfx('sel'); body.querySelectorAll('[data-em]').forEach(x => x.classList.toggle('on', +x.dataset.em === D.m)); });
  body.querySelectorAll('[data-ee]').forEach(b => b.onclick = () => { const v = b.dataset.ee; D.e = D.e === v ? '' : v; sfx('sel'); body.querySelectorAll('[data-ee]').forEach(x => x.classList.toggle('on', x.dataset.ee === D.e)); });
  $('#dqnext').onclick = () => { D.q = pick(DIARY_Q.filter(q => q !== D.q)); $('#dqtxt').innerHTML = '„' + esc(D.q) + '“'; sfx('sel'); };
  $('#dqoff').onclick = () => { D.q = ''; $('#dqtxt').innerHTML = '<span class="muted">Ohne Frage – schreib einfach drauflos.</span>'; };
  body.querySelectorAll('[data-tg]').forEach(b => b.onclick = () => { const t = b.dataset.tg; D.tags = D.tags.includes(t) ? D.tags.filter(x => x !== t) : [...D.tags, t]; b.classList.toggle('on', D.tags.includes(t)); sfx('sel'); });
  $('#dtagadd').onclick = () => { const t = (prompt('Eigenes Thema (ohne #):') || '').trim().replace(/^#/, '').slice(0, 20); if (!t) return; sync(); if (!D.tags.includes(t)) D.tags.push(t); diaryEditor(ex, forDay); };
  const pa = $('#dphadd', body); if (pa) pa.onclick = () => { sync(); dKeep(); diaryPhotoModal(phObj => { D.ph = phObj.t; diaryEditor(ex, forDay); }); modalParentSet(() => diaryEditor(ex, forDay)); }; /* v3.221: Zurück aus dem Foto = zurück in den Eintrag */
  pixFxBind(body, 'dpfxe');
  const pr = $('#dphrawin', body); if (pr) pr.onchange = e => { const fs = [...(e.target.files || [])].slice(0, DIARY_PH_MAX); if (!fs.length) return; sync(); dKeep(); diaryRawPhotos(fs, ts => { if (!ts.length) return; D.ph = ts[0]; D.phx = ts.slice(1); diaryEditor(ex, forDay); });   /* v3.366 (G4): mehrere Bilder */ setTimeout(() => { if (modalTitle && !/Eintrag/.test(modalTitle)) modalParentSet(() => diaryEditor(ex, forDay)); }, 0); };
  const pd = $('#dphdel', body); if (pd) pd.onclick = () => { sync(); D.ph = null; D.phx = []; diaryEditor(ex, forDay); };
  body.querySelectorAll('[data-dphx]').forEach(b => b.onclick = () => { sync(); D.phx = diaryPhx(D).filter(t => String(t) !== b.dataset.dphx); diaryEditor(ex, forDay); });   // v3.366 (G4): einzelnes Zusatzbild entfernen
  $('#dback').onclick = () => { sync(); if (dDirty()) { dKeep(); toast('💾 Entwurf gesichert – öffne den Eintrag wieder, um weiterzuschreiben.', 3200); } else { draftDrop(_dkey); diaryDraft = null; } moodModal(); };
  const dl = $('#ddel', body); if (dl) dl.onclick = () => { if (!dl.dataset.sure) { dl.dataset.sure = 1; dl.textContent = 'Wirklich löschen?'; return; } const entry = JSON.parse(JSON.stringify(ex)); S.diary = diaryList().filter(e => e.id !== ex.id); track('diary_del', {}); diaryDraft = null; draftDrop(_dkey); const tid = trashPut('diary', entry.ti || deDate(entry.d), entry, (entry.text || '').split(/\s+/).filter(Boolean).length + ' Wörter'); save(); toast('Eintrag in den Papierkorb gelegt. ' + trashUndoLink(tid), 8000); moodModal(); };
  $('#dsave').onclick = () => {
    sync(); if (!D.text.trim() && !D.ti.trim() && D.m == null && !D.grat.some(g => g.trim()) && !D.ph) return toast('Schreib etwas oder wähle deine Stimmung.');
    const L = diaryList(); const firstToday = !L.some(e => e.d === D.d);
    const entry = {id: D.id, t: ex ? ex.t : (D.d === dkey() ? now() : fromKey(D.d).getTime() + 20 * 36e5), d: D.d, m: D.m, e: D.e, text: D.text.trim(), q: D.text.trim() ? D.q : '', grat: D.grat.map(g => g.trim()), tags: D.tags, ph: D.ph, phx: diaryPhx(D), ti: D.ti.trim(), pp: D.pp, fo: diaryFO(D), st: D.st.slice(0, 3), fav: ex ? ex.fav : false, kind: ex ? ex.kind : 'entry', pet: ex && ex.pet ? ex.pet : petComment(D.m)};
    if (ex) Object.assign(ex, entry); else L.push(entry); S.ui.diaryPP = D.pp; S.ui.diaryFO = diaryFO(D);
    if (D.m != null) S.moods[D.d] = {m: D.m, note: (S.moods[D.d] || {}).note || ''}; if (D.e) S.checkin[D.d] = Object.assign({}, S.checkin[D.d] || {}, {energy: D.e, mood: D.m ?? (S.checkin[D.d] || {}).mood});
    track(ex ? 'diary_edit' : 'diary', {mood: D.m != null ? MOODS[D.m][0] : '', words: entry.text ? entry.text.split(/\s+/).length : 0});
    if (!ex && firstToday && D.d === dkey() && S.diaryBonusDay !== D.d) { S.diaryBonusDay = D.d; addCoins(5); gainXP(3); } /* v3.256: Bonus 1× am Tag, auch nach Löschen + neu schreiben */
    diaryDraft = null; draftDrop(_dkey); sfx('ok'); save(); checkAch(); diaryTab = 'book'; moodModal();
    if (!ex && entry.pet) setTimeout(() => toast(`${entry.pet.n} hat deine Seite unterschrieben 🐾`), 300); else if (!ex) toast('Gespeichert.');
    renderView();
  };
}


/* ===== v3.222: Notizblock – schnelle private Notizen, an keinen Tag gebunden =====
   S.notes = [{id, t (angelegt), upd (geändert), text, pin, col}] · Schnellnotiz-Entwurf „note:quick“, Bearbeiten-Entwurf „note:<id>“
   Löschen → Papierkorb (Art „note“). Geschützt wie das Tagebuch (App-Sperre über diaryOk). */
const NOTE_COLS = [['gelb', '#fff2a8'], ['rosa', '#ffd6e8'], ['mint', '#d4f7e2'], ['blau', '#d8ecff'], ['lila', '#e6dcff']];
const noteList = () => (S.notes = Array.isArray(S.notes) ? S.notes : []);
const noteCol = n => (NOTE_COLS.find(c => c[0] === n.col) || NOTE_COLS[0])[1];
function noteWhen(t) { const k = fmtD(new Date(t)), d = new Date(t); return (k === fmtD(new Date()) ? 'heute' : k === kAdd(fmtD(new Date()), -1) ? 'gestern' : deDate(k)) + ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
/* v3.228: eigene Kachel „Notizen“ im Mehr-Reiter – gleicher Notizblock, geschützt wie das Tagebuch (diaryOk) */
let _notesHome = 'diary';
const notesBack = () => _notesHome === 'tile' ? notesModal() : moodModal('notes');
function notesModal() {
  if (!diaryOk(() => notesModal())) return; _notesHome = 'tile';
  const body = openModal('Notizen', notesPane()); readable(body); { const sh = body.closest('.sheet'); if (sh) sh.classList.add('dsheet'); } bindNotes(body);
}
function notesPane() {
  const L = noteList().slice().sort((a, b) => (!!b.pin - !!a.pin) || (b.upd || b.t) - (a.upd || a.t)); const q = draftGet('note:quick');
  return `<div class="npad"><div class="npadtop"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><textarea id="nquick" rows="3" maxlength="2000" placeholder="Schnell notieren … (nur für dich)">${esc(q && q.v ? q.v.text || '' : '')}</textarea><div class="row" style="gap:6px;align-items:center"><small class="muted grow">Wird beim Tippen gesichert.</small><button class="btn sm ok" id="nadd">＋ Ablegen</button></div></div>
    ${L.length ? `<div class="ngrid">${L.map((n, i) => `<button class="nnote ${n.pin ? 'pin' : ''}" data-note="${n.id}" style="--nc:${noteCol(n)};--r:${[-1.5, 1.2, -.6, 1.8, -1][i % 5]}deg">${n.pin ? '<span class="npin" aria-label="Angeheftet"></span>' : ''}<span class="ntext">${esc(n.text).replace(/\n/g, '<br>')}</span><small>${noteWhen(n.upd || n.t)}</small></button>`).join('')}</div>`
      : '<div class="nempty"><b>Noch keine Notizen</b><p>Einkaufsliste, Idee, Gedanke zwischendurch – alles, was nicht zu einem bestimmten Tag gehört.</p></div>'}`;
}
function bindNotes(body) {
  const qa = $('#nquick', body); if (!qa) return; let to;
  qa.oninput = () => { clearTimeout(to); to = setTimeout(() => { if (qa.value.trim()) draftSave('note:quick', {text: qa.value}, 'Schnellnotiz'); else draftDrop('note:quick'); }, 500); };
  modalGuard({keep: () => { if (qa.isConnected && qa.value.trim()) draftSave('note:quick', {text: qa.value}, 'Schnellnotiz'); }, dirty: () => qa.isConnected && !!qa.value.trim()});
  $('#nadd', body).onclick = () => { clearTimeout(to); const t = qa.value.trim(); if (!t) { qa.focus(); return toast('Schreib erst etwas auf.'); } noteList().unshift({id: uid(), t: now(), upd: now(), text: t.slice(0, 2000), pin: false, col: pick(NOTE_COLS)[0]}); draftDrop('note:quick'); track('note', {}); sfx('ok'); save(); notesBack(); };
  body.querySelectorAll('[data-note]').forEach(b => b.onclick = () => noteEditor(b.dataset.note));
}
function noteEditor(id) {
  const n = noteList().find(x => x.id === id); if (!n) return notesBack(); const dk = 'note:' + id; const dr = draftGet(dk); const D = Object.assign({text: n.text, col: n.col, pin: !!n.pin}, dr && dr.v ? dr.v : {});
  const draw = () => {
    const body = openModal('Notiz', `${dr ? draftBar(dr.t, 'Deine ungespeicherten Änderungen') : ''}<div class="nedit" style="--nc:${noteCol(D)}"><textarea id="ntext" rows="9" maxlength="2000">${esc(D.text)}</textarea><small class="muted">angelegt ${noteWhen(n.t)}${n.upd && n.upd !== n.t ? ' · geändert ' + noteWhen(n.upd) : ''}</small></div>
      <div class="row wrap mt" style="gap:6px;align-items:center">${NOTE_COLS.map(([c, v]) => `<button type="button" class="ncol ${D.col === c ? 'on' : ''}" data-ncol="${c}" style="background:${v}" aria-label="Farbe ${c}"></button>`).join('')}<span class="grow"></span><button type="button" class="btn sm ${D.pin ? 'pri' : ''}" id="npin">${D.pin ? '📌 Angeheftet' : '📌 Anheften'}</button></div>
      <div class="row mt" style="gap:6px"><button class="btn bad" id="ndel">Löschen</button><button class="btn" id="nback">Zurück</button><button class="btn ok grow" id="nsave">Speichern</button></div>`); readable(body);
    if (dr) _draftTossFn = () => { draftDrop(dk); noteEditor(id); };
    const ta = $('#ntext', body); const dirty = () => ta.value !== n.text || D.col !== n.col || D.pin !== !!n.pin; const keep = () => { D.text = ta.value; if (dirty()) draftSave(dk, D, 'Notiz'); else draftDrop(dk); };
    modalGuard({keep, dirty: () => { D.text = ta.value; return dirty(); }}); modalParentSet(() => { keep(); if (dirty()) toast('💾 Entwurf gesichert.'); notesBack(); });
    ta.oninput = () => { clearTimeout(ta._t); ta._t = setTimeout(keep, 500); };
    body.querySelectorAll('[data-ncol]').forEach(b => b.onclick = () => { D.text = ta.value; D.col = b.dataset.ncol; sfx('sel'); keep(); draw(); });
    $('#npin', body).onclick = () => { D.text = ta.value; D.pin = !D.pin; sfx('sel'); keep(); draw(); };
    $('#nback', body).onclick = () => { keep(); if (dirty()) toast('💾 Entwurf gesichert.'); notesBack(); };
    $('#nsave', body).onclick = () => { const t = ta.value.trim(); if (!t) return toast('Eine leere Notiz? Dann lieber löschen.'); Object.assign(n, {text: t.slice(0, 2000), col: D.col, pin: D.pin, upd: now()}); draftDrop(dk); sfx('ok'); save(); notesBack(); };
    const del = $('#ndel', body); del.onclick = () => { if (!delAsk(del, {name: (n.text.split('\n')[0] || 'Notiz').slice(0, 30)})) return; const tid = trashPut('note', (n.text.split('\n')[0] || 'Notiz').slice(0, 40), n); S.notes = noteList().filter(x => x.id !== id); draftDrop(dk); save(); notesBack(); toast('Notiz im Papierkorb. ' + trashUndoLink(tid), 8000); };
  };
  draw();
}
