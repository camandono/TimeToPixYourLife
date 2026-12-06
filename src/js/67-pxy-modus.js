/* ================= PXY-MODUS (v3.336, Story S5a · Design und Schutz) =================
   docs/26-story-konzept.md §3 Kapitel 3, §4 „PXY-Modus“. Ab Update 3 (pxyUnlocked) schaltet der Knopf „PXY“ den Modus ein:
   S.saga.pxyMode. Der Pixel-Reiter zeigt das Gerät als moderne PXY, die Reiter-Leiste wird zum CD-Regal, alle Hauptreiter
   bekommen einen leichten PXY-Stil (body.pxymode, nur CSS). Pflege-Knöpfe bleiben (seit v3.343).
   v3.343 (Andi): Im Modus verhält sich das Pixelmon ganz normal wie bei Ei und Konsole (Bedürfnisse, Krankheit, Pflegefehler).
   Nur solange die PXY im Querformat-Vollbild läuft (pxyOpen, man spielt), hält alles an – wie die Pause (simulate, 33-simulation-xp.js).
   Verlassen jederzeit (Leiste im Pixel-Reiter). Das Vollbild der PXY-Konsole (pxyOpen) bleibt als „Spiele“ erreichbar. */
function pxyModeOn() { return !!(typeof S !== 'undefined' && S && S.saga && S.saga.pxyMode) && typeof pxyUnlocked === 'function' && pxyUnlocked(); }
function pxyModeSync() {
  if (typeof document === 'undefined' || !document.body) return; const on = pxyModeOn();
  document.body.classList.toggle('pxymode', on);
  document.body.classList.toggle('pxypet', on && !!(S.ui && S.ui.tab === 'pet'));   // v3.344: ganzer Pixel-Reiter im PXY-Look (67-pxy-look.css)
  if (typeof pxyLookApply === 'function') pxyLookApply();
}
function pxyModeSet(on) {
  on = !!on; if (on && !(typeof pxyUnlocked === 'function' && pxyUnlocked())) return false;
  const G = sagaState(); if (!!G.pxyMode === on) return on;
  if (pxyNeedHome(() => pxyModeSet(on))) return false;   // v3.364 (Andi): Wechsel nur, wenn das Pixelmon im Gerät ist – sonst erst durch den Port zurück
  if (typeof simulate === 'function') simulate();   // bis jetzt normal rechnen, ab jetzt geschützt (bzw. wieder normal)
  G.pxyMode = on;
  if (on && !G.flags.pxyFirstOn) { G.flags.pxyFirstOn = now(); sagaLog('pxy_on'); }
  if (!on && !G.flags.pxyFirstOff) { G.flags.pxyFirstOff = now(); sagaLog('pxy_off'); }
  /* v3.344 (Andi): CDs und Gerät erscheinen schon im Startzustand der Einfahr-Animation – vorher waren sie für einen Moment
     komplett zu sehen, bevor pxyBootPlay (30 ms später) einsetzte. Sicherheitsnetz, falls die Szene doch nicht startet. */
  const intro = on && !pxyBootQuiet(); if (intro) { document.body.classList.add('pxyin'); setTimeout(() => { if (!pxyBootOn()) document.body.classList.remove('pxyin'); }, PXY_BOOT_MS.fold + 1000); }
  track('pxy_mode', {on: on ? 1 : 0}); sfx('sel'); save(); pxyModeSync();
  if (typeof renderNav === 'function') renderNav(); if (typeof renderView === 'function') renderView();
  if (intro) { const dev = document.querySelector('#view .device'); if (dev) dev.classList.add('pxyfold'); }
  if (on) setTimeout(pxyBootPlay, 30); else { if (_pxyBoot) pxyBootEnd(false); if (typeof _pxr !== 'undefined') _pxr.on = false; }   // v3.338: Gaming-Room endet mit dem Modus
  toast(on ? 'PXY-Modus an. Dein Pixelmon lebt hier ganz normal weiter. Beim Spielen im Vollbild hält alles an.' : 'PXY-Modus aus. Zurück im gewohnten Gerät.', 4200);
  return on;
}
/* Leiste im Pixel-Reiter (nur im Modus) */
function pxyModeBar() {
  if (!pxyModeOn()) return '';
  /* v3.345 (Andi): eigener, aufklappbarer Bereich über den Bedürfnissen (Klappe „pxybar“, Standard offen) */
  const open = typeof foldGet === 'function' ? foldGet('pxybar', true) : true, room = typeof pxyRoomOn === 'function' && pxyRoomOn();
  return `<div class="pxybar${open ? ' open' : ''}" role="region" aria-label="PXY-Modus"><button type="button" class="pxybh" data-pxyfold="1" aria-expanded="${open}"><i class="pxyled" aria-hidden="true"></i><b>PXY-MODUS</b><span class="pxybst">${room ? 'Gaming-Room' : 'aktiv'}</span><em aria-hidden="true">${open ? '▾' : '▸'}</em></button>`
    + (open ? `<div class="pxybody"><p class="pxybt">Dein Pixelmon lebt hier ganz normal weiter. Beim Spielen im Vollbild hält alles an.</p><div class="pxybb"><button type="button" class="pxyb${room ? ' on' : ''}" data-act="pxyroom" aria-pressed="${room ? 'true' : 'false'}">Gaming-Room</button><button type="button" class="pxyb pri" data-act="pxy">Spiele</button><button type="button" class="pxyb" data-act="pxyend">PXY beenden</button></div></div>` : '') + '</div>';
}

/* ---------- v3.337 (S5b): B6 Umbau · B7 Hochfahren · B8 Pixelmon baut sich pixelig auf ----------
   Läuft beim Einschalten des Modus (vom Nutzer ausgelöst, im Pixel-Reiter) – ~4,3 s, Antippen überspringt.
   B6: Gerät klappt zur PXY um (CSS .pxyfold), CDs gleiten ins Regal (body.pxyin). B7: im Display ruhige Wellen + eigenes
   Pixel-Logo „PXY“ (keine fremden Marken). B8: die Pixel des Pixelmons fliegen verstreut zusammen, dann blendet das Zimmer ein.
   Bewegung reduzieren: nur der Modus-Wechsel, keine Szene. Still bei Snake, Fokus, Intro und außerhalb des Pixel-Reiters.
   Vorrang: solange die Szene läuft, meldet vrActive „scene“ (pxyBootOn). */
const PXY_BOOT_MS = { fold: 550, boot: 2000, build: 1500, fade: 350 };
const PXY_LOGO = { P: ['1110', '1001', '1001', '1110', '1000', '1000', '1000'], X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'], Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'] };
let _pxyBoot = null;
function pxyBootOn() { return !!(_pxyBoot && _pxyBoot.cv && _pxyBoot.cv.isConnected); }
function pxyBootQuiet() {
  if (typeof pfxReduced === 'function' && pfxReduced()) return 'reduced';
  if (!S.ui || S.ui.tab !== 'pet') return 'tab';
  if (S.focus) return 'focus';
  if (typeof snkActive === 'function' && snkActive()) return 'snake';
  if ((typeof _intro !== 'undefined' && _intro && _intro.on) || (S.ui && S.ui.obStep)) return 'intro';
  if (typeof screenCovered === 'function' && screenCovered()) return 'cover';
  return '';
}
/* v3.352 (Andi, L1): Beim Ver- und Entpixeln zählt der AKTUELLE Stand – Stimmung, Outfit, Farben (nicht ein Standardbild). */
function pxyNowMood(p) { let m = 'happy'; try { m = typeof petMood === 'function' ? petMood(p) : 'happy'; } catch (e) { logErr('pxy:mood', e); } return ['idle', 'happy', 'sad', 'sick', 'sleep', 'tired', 'hungry'].includes(m) ? m : 'idle'; }
/* Pixel-Liste des Pixelmons (für B8); ohne Canvas (Tests) eine kleine Ersatzform */
function pxyBootPixels(size) {
  const p = S.pet; let cv = null;
  try { cv = p && !p.dead && p.stage > 0 && typeof monsterThumb === 'function' ? monsterThumb(p.line, p.stage, p.shiny, size, pxyNowMood(p), p.equip, p.look) : null; } catch (e) { logErr('pxyboot:spr', e); }
  const ctx = cv && cv.getContext && cv.getContext('2d'); const L = [];
  if (ctx) {
    try { const d = ctx.getImageData(0, 0, size, size).data;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = (y * size + x) * 4; if (d[i + 3] > 40) L.push({x, y, c: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`}); }
    } catch (e) { logErr('pxyboot:px', e); }
  }
  if (!L.length) for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if ((x - 4.5) ** 2 + (y - 5) ** 2 < 20) L.push({x: x + (size - 10) / 2, y: y + (size - 10) / 2, c: '#9b6bff'});
  return L;
}
/* v3.364 (Andi): Die Ein-/Aus-Animation geht vom ECHTEN Pixelmon aus – gleiche Stelle im LCD (p.x, Boden), gleiche Stimmung, Outfit,
   Farben. Die Leinwand der Animation hat das LCD-Raster (80×64), liegt deckungsgleich über dem Display, und solange sie läuft, ist das
   Pixelmon im LCD unsichtbar und bleibt stehen (pxyPetHold). So gibt es nie zwei Pixelmon. Ohne Canvas (Tests): alte Ersatzform. */
let _pxyHold = false;
function pxyPetHoldSet(on) { _pxyHold = !!on; }
function pxyPetHold() { return _pxyHold; }
function pxyPetHidden() { return _pxyHold && !!S.pet && !S.pet.dead && S.pet.stage > 0; }
function pxyPetPixels() {
  const LW = typeof lcd !== 'undefined' && lcd && lcd.width ? lcd.width : 80, LH = typeof lcd !== 'undefined' && lcd && lcd.height ? lcd.height : 64, p = S.pet, L = [];
  try {
    if (p && !p.dead && p.stage > 0 && typeof document !== 'undefined') {
      const cv = document.createElement('canvas'); cv.width = LW; cv.height = LH; const c = cv.getContext && cv.getContext('2d');
      if (c) { c.imageSmoothingEnabled = false; const g = speciesGeo(p.stage, p.line);
        drawPetCached(c, p.line, p.stage, { mood: pxyNowMood(p), shiny: p.shiny, blink: false, frame: typeof FRAME !== 'undefined' ? FRAME : 0, squash: 0, armsUp: false, step: false, look: p.look }, p.equip, Math.round(p.x), GROUND - g.bottom);
        const d = c.getImageData(0, 0, LW, LH).data; for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const i = (y * LW + x) * 4; if (d[i + 3] > 40) L.push({ x, y, c: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` }); } }
    }
  } catch (e) { logErr('pxy:petpx', e); }
  if (!L.length) { const size = 24, ox = Math.round((LW - size) / 2), oy = Math.round((LH - size) / 2); pxyBootPixels(size).forEach(q => L.push({ x: ox + q.x, y: oy + q.y, c: q.c })); }
  return { W: LW, H: LH, L };
}
/* v3.364 (Andi): Modus-Wechsel nur mit Pixelmon im Gerät. Ist es draußen, holt der Port es zuerst zurück, danach läuft der Wechsel.
   Gilt für jeden Weg in den Modus und hinaus (pxyModeSet, pxyModeExit). true = wartet. */
let _pxyWait = null;
function pxyNeedHome(next) {
  if (!S.walk) return false; if (_pxyWait) return true;
  if (typeof walkClose === 'function') walkClose('pxy');
  toast(`${esc((S.pet && S.pet.name) || 'Dein Pixelmon')} kommt erst durch den Port zurück ins Gerät, dann wechselt die PXY.`, 3200);
  const t0 = Date.now();
  _pxyWait = setInterval(() => { if (S.walk && Date.now() - t0 < 30000) return; clearInterval(_pxyWait); _pxyWait = null; if (S.walk) return; setTimeout(() => { try { if (S.ui) S.ui.tab = 'pet'; next(); } catch (e) { logErr('pxy:home', e); } }, 350); }, 250);
  return true;
}
const pxySwitching = () => !!(_pxyWait || pxyBootOn() || _pxyShut);
function pxyBootEase(t) { t = Math.min(1, Math.max(0, t)); return 1 - Math.pow(1 - t, 3); }
function pxyBootPlay() {
  if (pxyBootOn() || pxyBootQuiet()) return false;
  const box = document.querySelector('#lcdslot'); if (!box) return false;
  const LP = pxyPetPixels(), W = LP.W, H = LP.H;   // v3.364 (Andi): Leinwand = LCD-Raster, Pixel = das echte Pixelmon an seiner echten Stelle
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'pxyboot'; cv.setAttribute('aria-label', 'PXY fährt hoch – antippen zum Überspringen'); cv.setAttribute('role', 'img');
  box.appendChild(cv); const dev = document.querySelector('#view .device'); if (dev && !dev.classList.contains('pxyfold')) { void dev.offsetWidth; dev.classList.add('pxyfold'); }   // v3.344: läuft schon seit pxyModeSet – nicht neu starten
  document.body.classList.add('pxyin');
  const parts = LP.L.map(q => ({ tx: q.x, ty: q.y, c: q.c, sx: Math.random() * W, sy: Math.random() * H, d: Math.random() * .45 }));
  pxyPetHoldSet(true);
  const B = _pxyBoot = { cv, t0: performance.now(), raf: 0, parts, W, H, T: [] };
  track('pxy_boot', {});
  cv.addEventListener('pointerdown', e => { e.stopPropagation(); pxyBootEnd(true); });
  B.T.push(setTimeout(() => document.body.classList.remove('pxyin'), PXY_BOOT_MS.fold + 900));
  if (S.settings && S.settings.sound && !S.settings.mute) { try { [523, 659, 784].forEach((f, i) => tone(f, 0.35, 'sine', 0.6 + i * 0.18, sfxGain, 0.05)); } catch (e) { logErr('pxyboot:snd', e); } }
  const step = now2 => { if (_pxyBoot !== B) return; if (!pxyReattach(cv)) return pxyBootEnd(false);   /* v3.352: bei Neuzeichnen weiterlaufen */ const t = now2 - B.t0; pxyBootDraw(B, t);
    if (t >= PXY_BOOT_MS.fold + PXY_BOOT_MS.boot + PXY_BOOT_MS.build) return pxyBootEnd(false); B.raf = requestAnimationFrame(step); };
  B.raf = requestAnimationFrame(step);
  return true;
}
function pxyBootDraw(B, t) {
  const c = B.cv.getContext && B.cv.getContext('2d'); if (!c) return; const { W, H } = B, F = PXY_BOOT_MS;
  c.fillStyle = '#0b0c12'; c.fillRect(0, 0, W, H);
  const tb = t - F.fold, wv = Math.max(0, Math.min(1, tb / 500));
  for (let k = 0; k < 3; k++) {   // ruhige Wellen, je Zeile ein Pixel
    c.fillStyle = ['#2a3f8f', '#3d5fd0', '#6a4fc9'][k]; c.globalAlpha = wv * (.55 - k * .12);
    for (let x = 0; x < W; x++) { const y = Math.round(H * (.7 + k * .07) + Math.sin(x / (14 + k * 5) + t / (900 + k * 300) + k) * (3 + k)); c.fillRect(x, y, 1, H - y); }
  }
  c.globalAlpha = 1;
  const logoA = Math.max(0, Math.min(1, (tb - 250) / 600)) * (tb > F.boot ? Math.max(0, 1 - (tb - F.boot) / 400) : 1);
  if (logoA > 0) { const s = 2, gw = (4 + 1 + 5 + 1 + 5) * s, lx = Math.round((W - gw) / 2), ly = Math.round(H * .32 - 3.5 * s); let x = lx; c.globalAlpha = logoA;
    for (const ch of ['P', 'X', 'Y']) { const g = PXY_LOGO[ch]; g.forEach((row, yy) => [...row].forEach((v, xx) => { if (v === '1') { c.fillStyle = yy < 3 ? '#cfe0ff' : '#8fb0ff'; c.fillRect(x + xx * s, ly + yy * s, s, s); } })); x += (g[0].length + 1) * s; }
    const dots = Math.floor(tb / 260) % 4; for (let i = 0; i < 3; i++) { c.fillStyle = i < dots ? '#8fb0ff' : '#2b3350'; c.fillRect(Math.round(W / 2) - 5 + i * 4, ly + 9 * s, 2, 2); }
    c.globalAlpha = 1; }
  const tp = t - F.fold - F.boot + 200;
  if (tp > 0) for (const q of B.parts) { const e = pxyBootEase((tp / F.build - q.d) / (1 - .45)); const x = Math.round(q.sx + (q.tx - q.sx) * e), y = Math.round(q.sy + (q.ty - q.sy) * e);
    c.globalAlpha = Math.min(1, .25 + e); c.fillStyle = q.c; c.fillRect(x, y, 1, 1); }
  c.globalAlpha = 1;
}
function pxyBootEnd(skipped) {
  const B = _pxyBoot; if (!B) return; _pxyBoot = null; cancelAnimationFrame(B.raf); B.T.forEach(clearTimeout); pxyPetHoldSet(false);
  document.body.classList.remove('pxyin'); const dev = document.querySelector('#view .device'); if (dev) dev.classList.remove('pxyfold');
  if (skipped) track('pxy_boot_skip', {});
  const cv = B.cv; if (!cv.isConnected) return; cv.classList.add('out'); setTimeout(() => cv.remove(), PXY_BOOT_MS.fade + 30);
}

/* ================= v3.352 (Andi, L1): Herunterfahren – kurz und spiegelverkehrt zum Hochfahren =================
   Hochfahren: Gerät klappt auf → PXY-Logo → Pixel fliegen zum Pixelmon zusammen.
   Herunterfahren: Pixelmon (aktueller Stand) zerfällt in Pixel → PXY-Logo blendet kurz auf → Gerät klappt zu →
   im gewohnten Gerät (Ei/Konsole) setzen sich dieselben Pixel wieder zum Pixelmon zusammen. Zusammen etwa 1,9 s.
   Antippen, Esc oder Wechsel weg von der App brechen sauber ab (Modus geht trotzdem sofort aus).
   „Bewegung reduzieren“, anderer Reiter, Fokus, Einführung usw. (pxyBootQuiet): ohne Animation. */
/* Wird der Pixel-Reiter zwischendurch neu gezeichnet (Takt, Meldungen), hängt die Animation sich ins neue Display statt abzubrechen */
function pxyReattach(cv) { if (cv.isConnected) return true; const b = document.querySelector('#lcdslot'); if (!b) return false; b.appendChild(cv); return true; }
const PXY_SHUT_MS = { apart: 650, logo: 250, fold: 320, build: 600, fade: 250 };
let _pxyShut = null;
function pxyShutOn() { return !!_pxyShut; }
function pxyModeExit() {
  if (!pxyModeOn()) return false; if (_pxyShut) return true;
  if (pxyNeedHome(pxyModeExit)) return true;   // v3.364: auch beim Ausschalten erst heimholen
  if (pxyBootOn()) pxyBootEnd(true);
  const box = document.querySelector('#lcdslot');
  if (pxyBootQuiet() || !box || typeof requestAnimationFrame !== 'function') { pxyModeSet(false); return true; }
  const LP = pxyPetPixels(), W = LP.W, H = LP.H;   // v3.364: echtes Pixelmon an seiner Stelle zerfällt
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'pxyboot pxyshut'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'PXY fährt herunter – antippen zum Überspringen');
  box.appendChild(cv); pxyPetHoldSet(true);
  const pix = LP.L;
  const parts = pix.map(q => ({ x: q.x, y: q.y, c: q.c, ex: Math.random() * W, ey: Math.random() * H, d: Math.random() * .4 }));
  const T = _pxyShut = { cv, t0: performance.now(), raf: 0, parts, pix, W, H, phase: 1, T: [] };
  track('pxy_shut', {});
  if (S.settings && S.settings.sound && !S.settings.mute) { try { [784, 659, 523].forEach((f, i) => tone(f, 0.3, 'sine', 0.5 + i * 0.16, sfxGain, 0.05)); } catch (e) { logErr('pxyshut:snd', e); } }
  cv.addEventListener('pointerdown', e => { e.stopPropagation(); pxyShutEnd(true); });
  const step = now2 => { if (_pxyShut !== T || T.phase !== 1) return; if (!pxyReattach(cv)) return pxyShutEnd(true); const t = now2 - T.t0; pxyShutDraw(T, t);
    if (t >= PXY_SHUT_MS.apart + PXY_SHUT_MS.logo && !T.folding) { T.folding = true; const dev = document.querySelector('#view .device'); if (dev) dev.classList.add('pxyunfold'); }
    if (t >= PXY_SHUT_MS.apart + PXY_SHUT_MS.logo + PXY_SHUT_MS.fold) return pxyShutSwitch(T);
    T.raf = requestAnimationFrame(step); };
  T.raf = requestAnimationFrame(step);
  return true;
}
function pxyShutDraw(T, t) {
  const c = T.cv.getContext && T.cv.getContext('2d'); if (!c) return; const { W, H } = T;
  c.fillStyle = '#0b0c12'; c.globalAlpha = Math.min(1, t / 200); c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  for (const q of T.parts) { const e = pxyBootEase((t / PXY_SHUT_MS.apart - q.d) / (1 - .4)); const x = Math.round(q.x + (q.ex - q.x) * e), y = Math.round(q.y + (q.ey - q.y) * e);
    c.globalAlpha = Math.max(0, 1 - e * .85); c.fillStyle = q.c; c.fillRect(x, y, 1, 1); }
  c.globalAlpha = 1;
  const tl = t - PXY_SHUT_MS.apart + 150; if (tl > 0) { const a = Math.max(0, Math.min(1, tl / 180)) * Math.max(0, 1 - Math.max(0, tl - 260) / 160);
    if (a > 0 && typeof PXY_LOGO !== 'undefined') { const s = 2, gw = 16 * s, lx = Math.round((W - gw) / 2), ly = Math.round(H * .4 - 3.5 * s); let x = lx; c.globalAlpha = a;
      for (const ch of ['P', 'X', 'Y']) { const g = PXY_LOGO[ch]; g.forEach((row, yy) => [...row].forEach((v, xx) => { if (v === '1') { c.fillStyle = '#8fb0ff'; c.fillRect(x + xx * s, ly + yy * s, s, s); } })); x += (g[0].length + 1) * s; }
      c.globalAlpha = 1; } }
}
/* Phase 2: Modus aus, gewohntes Gerät erscheint – dort setzen sich die Pixel wieder zusammen */
function pxyShutSwitch(T) {
  if (_pxyShut !== T) return; T.phase = 2; cancelAnimationFrame(T.raf);
  try { pxyModeSet(false); } catch (e) { logErr('pxyshut:off', e); }
  const box = document.querySelector('#lcdslot'); if (!box || typeof requestAnimationFrame !== 'function') return pxyShutEnd(false);
  const LP = pxyPetPixels(), W = LP.W, H = LP.H;   // v3.364: setzt sich an der echten Stelle wieder zusammen
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'pxyboot pxyshut'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Pixelmon kehrt zurück');
  box.appendChild(cv); cv.addEventListener('pointerdown', e => { e.stopPropagation(); pxyShutEnd(true); });
  T.cv = cv; T.W = W; T.H = H; T.parts = LP.L.map(q => ({ tx: q.x, ty: q.y, c: q.c, sx: Math.random() * W, sy: Math.random() * H, d: Math.random() * .4 })); T.t0 = performance.now();
  const step = now2 => { if (_pxyShut !== T) return; if (!pxyReattach(cv)) return pxyShutEnd(false); const t = now2 - T.t0;
    const c = cv.getContext && cv.getContext('2d'); if (c) { c.clearRect(0, 0, W, H); c.fillStyle = '#0b0c12'; c.globalAlpha = Math.max(0, .85 - t / PXY_SHUT_MS.build); c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      for (const q of T.parts) { const e = pxyBootEase((t / PXY_SHUT_MS.build - q.d) / (1 - .4)); c.globalAlpha = Math.min(1, .3 + e); c.fillStyle = q.c; c.fillRect(Math.round(q.sx + (q.tx - q.sx) * e), Math.round(q.sy + (q.ty - q.sy) * e), 1, 1); }
      c.globalAlpha = 1; }
    if (t >= PXY_SHUT_MS.build) return pxyShutEnd(false); T.raf = requestAnimationFrame(step); };
  T.raf = requestAnimationFrame(step);
}
function pxyShutEnd(skipped) {
  const T = _pxyShut; if (!T) return; cancelAnimationFrame(T.raf); T.T.forEach(clearTimeout);
  if (T.phase === 1) { T.phase = 2; _pxyShut = null; try { pxyModeSet(false); } catch (e) { logErr('pxyshut:off2', e); } }
  _pxyShut = null; pxyPetHoldSet(false); if (skipped) track('pxy_shut_skip', {});
  const dev = document.querySelector('#view .device'); if (dev) dev.classList.remove('pxyunfold');
  document.querySelectorAll('#lcdslot .pxyshut').forEach(cv => { cv.classList.add('out'); setTimeout(() => cv.remove(), PXY_SHUT_MS.fade + 30); });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && _pxyShut) pxyShutEnd(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && _pxyShut) pxyShutEnd(true); });
