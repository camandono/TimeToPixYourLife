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
/* Pixel-Liste des Pixelmons (für B8); ohne Canvas (Tests) eine kleine Ersatzform */
function pxyBootPixels(size) {
  const p = S.pet; let cv = null;
  try { cv = p && !p.dead && p.stage > 0 && typeof monsterThumb === 'function' ? monsterThumb(p.line, p.stage, p.shiny, size, 'happy', p.equip, p.look) : null; } catch (e) { logErr('pxyboot:spr', e); }
  const ctx = cv && cv.getContext && cv.getContext('2d'); const L = [];
  if (ctx) {
    try { const d = ctx.getImageData(0, 0, size, size).data;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = (y * size + x) * 4; if (d[i + 3] > 40) L.push({x, y, c: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`}); }
    } catch (e) { logErr('pxyboot:px', e); }
  }
  if (!L.length) for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) if ((x - 4.5) ** 2 + (y - 5) ** 2 < 20) L.push({x: x + (size - 10) / 2, y: y + (size - 10) / 2, c: '#9b6bff'});
  return L;
}
function pxyBootEase(t) { t = Math.min(1, Math.max(0, t)); return 1 - Math.pow(1 - t, 3); }
function pxyBootPlay() {
  if (pxyBootOn() || pxyBootQuiet()) return false;
  const box = document.querySelector('#lcdslot'); if (!box) return false;
  const r = box.getBoundingClientRect(), W = 120, H = Math.max(40, Math.round(W * ((r.height || 68) / (r.width || 120))));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.className = 'pxyboot'; cv.setAttribute('aria-label', 'PXY fährt hoch – antippen zum Überspringen'); cv.setAttribute('role', 'img');
  box.appendChild(cv); const dev = document.querySelector('#view .device'); if (dev && !dev.classList.contains('pxyfold')) { void dev.offsetWidth; dev.classList.add('pxyfold'); }   // v3.344: läuft schon seit pxyModeSet – nicht neu starten
  document.body.classList.add('pxyin');
  const size = Math.max(16, Math.min(48, Math.round(H * .62))), ox = Math.round((W - size) / 2), oy = Math.round((H - size) / 2) + 2;
  const parts = pxyBootPixels(size).map(q => ({ tx: ox + q.x, ty: oy + q.y, c: q.c, sx: Math.random() * W, sy: Math.random() * H, d: Math.random() * .45 }));
  const B = _pxyBoot = { cv, t0: performance.now(), raf: 0, parts, W, H, T: [] };
  track('pxy_boot', {});
  cv.addEventListener('pointerdown', e => { e.stopPropagation(); pxyBootEnd(true); });
  B.T.push(setTimeout(() => document.body.classList.remove('pxyin'), PXY_BOOT_MS.fold + 900));
  if (S.settings && S.settings.sound && !S.settings.mute) { try { [523, 659, 784].forEach((f, i) => tone(f, 0.35, 'sine', 0.6 + i * 0.18, sfxGain, 0.05)); } catch (e) { logErr('pxyboot:snd', e); } }
  const step = now2 => { if (_pxyBoot !== B) return; if (!cv.isConnected) return pxyBootEnd(false); const t = now2 - B.t0; pxyBootDraw(B, t);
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
  const B = _pxyBoot; if (!B) return; _pxyBoot = null; cancelAnimationFrame(B.raf); B.T.forEach(clearTimeout);
  document.body.classList.remove('pxyin'); const dev = document.querySelector('#view .device'); if (dev) dev.classList.remove('pxyfold');
  if (skipped) track('pxy_boot_skip', {});
  const cv = B.cv; if (!cv.isConnected) return; cv.classList.add('out'); setTimeout(() => cv.remove(), PXY_BOOT_MS.fade + 30);
}
