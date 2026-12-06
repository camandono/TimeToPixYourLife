/* ================= BILDSCHIRMSCHONER (v3.265, Wunsch von Andi) =================
   3D-Text-Schoner mit Chrom-Schrift („Send Pix“ als Standardtext) – Teil von Update 1 (Pixel OS 1.0, seit v3.323 – vorher Update 2).
   - Knopf „Schoner“ im Bereich UPDATE-FUNKTIONEN (unter den Bedürfnissen), direkt neben „Port“ (updFnList in 43-view-pet.js).
   - Der Schoner liegt über dem GANZEN Handy-Bildschirm (Vollbild, position:fixed am <body>) – nicht im Gerät/LCD. Beenden: antippen, Esc, Zurück-Taste.
   - Der Text ist änderbar (Fenster „Bildschirmschoner“, Einstellungen S.settings.saverText/saverAnim/saverSpeed).
   - Die 3D-Engine (three.js + sstext3d.scr, ISC) steckt als fertiges Bündel in src/vendor/sstext3d.min.js. build.js bettet sie als
     unausgeführtes Skript-Element (Typ octet-stream, Kennung vendorSaver3d) ein; sie wird erst beim ersten Start geladen (saverLoad) – App-Start bleibt schnell.
     Neu bauen nur, wenn tools/sstext3d/saver.js geändert wird (siehe tools/sstext3d/build.js).
   - Solange der Schoner läuft, gilt body.SS3dTextActive → screenCovered() (39-vorrang.js): nichts läuft im Hintergrund (Rang „cover“), das Display steht still.
   - Freischaltung: storyUnlocked('saver') = Update 1 (Story-Tabelle, 66-saga.js); im Entwicklermodus sofort. Hinweis-Fenster nach der Installation: saverUnlockShow. */
const SAVER_TEXT = 'Send Pix';
const SAVER_ANIMS = [['spin', 'Drehen'], ['seesaw', 'Wippen'], ['wobble', 'Wackeln'], ['tumble', 'Purzeln']];
const SAVER_SPEEDS = [['slow', 'Langsam', 1.7], ['normal', 'Normal', 1], ['fast', 'Schnell', 0.55]];   // Faktor = Dauer einer Drehung (kleiner = schneller)
const SAVER_FONTSIZES = [['small', 'Klein'], ['normal', 'Normal'], ['large', 'Groß']];
const SAVER_COLS = ['#7ad7ff', '#1a1030', '#ffe14f'];

function saverUnlocked() { return typeof storyUnlocked === 'function' && storyUnlocked('saver'); }   // v3.323: Update 1 (Story-Tabelle, 66-saga.js)
/* Einstellungen immer geprüft lesen (alte Spielstände, Backups): Text ≤ 20 Zeichen, Bewegung/Tempo/Schriftgröße nur aus der Liste */
function saverCfg() {
  const s = (S && S.settings) || {};
  let t = typeof s.saverText === 'string' ? s.saverText.replace(/\s+/g, ' ').trim().slice(0, 20) : '';
  return {
    text: t || SAVER_TEXT,
    anim: SAVER_ANIMS.some(a => a[0] === s.saverAnim) ? s.saverAnim : 'spin',
    speed: SAVER_SPEEDS.some(a => a[0] === s.saverSpeed) ? s.saverSpeed : 'normal',
    fontSize: SAVER_FONTSIZES.some(a => a[0] === s.saverFontSize) ? s.saverFontSize : 'normal'
  };
}
function saverActive() { return typeof window !== 'undefined' && !!(window.PXSaver3D && window.PXSaver3D.running()); }
function saverStop() { if (saverActive()) window.PXSaver3D.stop(); }

/* Bündel beim ersten Gebrauch ausführen (liegt unausgeführt im Dokument) */
function saverLoad() {
  if (window.PXSaver3D) return true;
  const el = document.getElementById('vendorSaver3d'); if (!el) return false;
  try { const sc = document.createElement('script'); sc.textContent = el.textContent; document.head.appendChild(sc); sc.remove(); }
  catch (e) { logErr('67:load', e); return false; }
  return !!window.PXSaver3D;
}

/* v3.275 (Andi: „unten sieht man noch die Home- und Zurück-Leiste“): CSS kann die Android-Leiste nicht überdecken. Während der Schoner
   läuft, blendet die Handy-App die Systemleisten deshalb aus (PixelUi.setNavBar show:false = Vollbild); danach stellt navBarApply()
   die eigene Einstellung „Android-Tasten unten anzeigen“ wieder her (auch nach einem Neustart beim Booten). */
function saverSysBars(hide) {
  try {
    if (typeof isNativeApp !== 'function' || !isNativeApp()) return;
    if (!hide) { if (typeof navBarApply === 'function') navBarApply(); return; }
    const P = (typeof capP === 'function' && capP('PixelUi')) || (window.Capacitor && window.Capacitor.registerPlugin ? window.Capacitor.registerPlugin('PixelUi') : null);
    if (P && P.setNavBar) P.setNavBar({show: false}).catch(e => logErr('67:bars', e));
  } catch (e) { logErr('67:bars', e); }
}
function saverStart() {
  if (!saverUnlocked()) { sfx('no'); return toast('🔒 Der Bildschirmschoner kommt mit dem ersten Pixel-Update (Pixel OS 1.0) – Gerät & Design → Pixel-Update.'); }
  if (saverActive()) return;
  if (!saverLoad()) return toast('Der Bildschirmschoner konnte nicht geladen werden.', 3500);
  const c = saverCfg(), sp = SAVER_SPEEDS.find(x => x[0] === c.speed) || SAVER_SPEEDS[1];
  // Safe Areas für Android Nav-Bar / iOS Notch ermitteln
  // visualViewport hat die korrekte Größe ohne Browser-UI (Nav-Bar, Adressleiste)
  const vv = window.visualViewport || window;
  const safeArea = { top: 0, bottom: 0, left: 0, right: 0 };
  if (window.visualViewport) {
    const wDiff = window.innerWidth - vv.width;
    const hDiff = window.innerHeight - vv.height;
    // Heuristik: Unterschied wird meist unten (Nav-Bar) oder oben (Adressleiste) sein
    if (hDiff > 0) safeArea.bottom = hDiff;
    if (wDiff > 0) safeArea.right = wDiff;
  }
  // Zusätzlich CSS env() auslesen falls gesetzt (für Notch etc.)
  try {
    const cs = getComputedStyle(document.documentElement);
    const envVal = (name) => { const v = cs.getPropertyValue(name); return v ? parseInt(v) : 0; };
    safeArea.top = Math.max(safeArea.top, envVal('--sat') || envVal('env(safe-area-inset-top)') || 0);
    safeArea.bottom = Math.max(safeArea.bottom, envVal('--sab') || envVal('env(safe-area-inset-bottom)') || 0);
    safeArea.left = Math.max(safeArea.left, envVal('--sal') || envVal('env(safe-area-inset-left)') || 0);
    safeArea.right = Math.max(safeArea.right, envVal('--sar') || envVal('env(safe-area-inset-right)') || 0);
  } catch (e) { /* ignore */ }
  closeModal();
  if (typeof rpcQuietBehind === 'function') rpcQuietBehind();   // laufende Szenen/Effekte/Sprechblasen beenden (wie beim Retro-PC)
  const ok = window.PXSaver3D.start({
    text: c.text, animation: c.anim, rotationSpeed: sp[2], fontSize: c.fontSize, safeArea,
    hint: 'Tippen zum Beenden',
    onStop: () => { saverSysBars(false); try { renderView(); } catch (e) { logErr('67:stop', e); } },
    onError: e => logErr('67:start', e)
  });
  if (!ok) return toast('Dein Handy kann den 3D-Schoner leider nicht anzeigen (WebGL fehlt).', 4000);
  saverSysBars(true);
  sfx('sel');
}

function saverModal() {
  if (!saverUnlocked()) { sfx('no'); return toast('🔒 Der Bildschirmschoner kommt mit dem ersten Pixel-Update (Pixel OS 1.0) – Gerät & Design → Pixel-Update.'); }
  const c = saverCfg();
  // 3 gespeicherte Presets laden
  const presets = (S.settings.saverPresets && Array.isArray(S.settings.saverPresets)) ? S.settings.saverPresets : ['', '', ''];
  const chips = (id, L, cur) => L.map(([k, n]) => `<button type="button" class="chip ${cur === k ? 'on' : ''}" data-${id}="${k}">${n}</button>`).join('');
  const presetBtns = presets.map((p, i) => `<button type="button" class="chip${p ? '' : ' empty'}" data-preset="${i}" title="${p || 'Leer – tippen zum Speichern des aktuellen Textes'}">${p ? esc(p) : '—'}</button>`).join('');
  const body = openModal('Bildschirmschoner', `<div class="center">${ic('saver', SAVER_COLS, 64)}<p class="bigtxt">✦ 3D-SCHONER ✦</p><p class="muted">Dein Text schwebt in Chrom über dem ganzen Handy-Bildschirm.</p></div>
    <div class="field"><label>Text</label><input id="svtext" maxlength="20" autocomplete="off" placeholder="${SAVER_TEXT}" value="${esc(c.text)}"><small class="muted">Bis 20 Zeichen. Ä, Ö, Ü und ß erscheinen als ae, oe, ue und ss.</small></div>
    <div class="field"><label>Gespeicherte Texte (tippen = laden, lang drücken = speichern)</label><div class="svopts" id="svpresets">${presetBtns}</div></div>
    <div class="field"><label>Schriftgröße</label><div class="svopts" id="svfont">${chips('sf', SAVER_FONTSIZES, c.fontSize)}</div></div>
    <div class="field"><label>Bewegung</label><div class="svopts" id="svanim">${chips('sa', SAVER_ANIMS, c.anim)}</div></div>
    <div class="field"><label>Tempo</label><div class="svopts" id="svspeed">${chips('ss', SAVER_SPEEDS, c.speed)}</div></div>
    <button class="btn ok" id="svgo" style="width:100%">Schoner starten</button>
    <p class="muted" style="margin-top:8px">Beenden: irgendwo auf den Bildschirm tippen oder „Zurück“ drücken.</p>`);
  const inp = $('#svtext', body);
  const keep = () => { S.settings.saverText = inp.value.replace(/\s+/g, ' ').trim().slice(0, 20); save(); };
  inp.oninput = keep;
  // Presets: Tippen = laden, lang drücken = speichern
  let pressTimer = null;
  body.querySelectorAll('[data-preset]').forEach(b => {
    b.onclick = () => { const i = +b.dataset.preset; if (presets[i]) { inp.value = presets[i]; keep(); sfx('sel'); } };
    b.oncontextmenu = e => { e.preventDefault(); const i = +b.dataset.preset; presets[i] = inp.value.replace(/\s+/g, ' ').trim().slice(0, 20) || ''; S.settings.saverPresets = presets; save(); b.textContent = presets[i] || '—'; b.classList.toggle('empty', !presets[i]); b.title = presets[i] || 'Leer – tippen zum Speichern des aktuellen Textes'; sfx('ok'); toast(`Preset ${i + 1} gespeichert: "${presets[i] || 'leer'}"`); };
    // Touch: lang drücken zum Speichern
    b.addEventListener('touchstart', () => { pressTimer = setTimeout(() => { const i = +b.dataset.preset; presets[i] = inp.value.replace(/\s+/g, ' ').trim().slice(0, 20) || ''; S.settings.saverPresets = presets; save(); b.textContent = presets[i] || '—'; b.classList.toggle('empty', !presets[i]); b.title = presets[i] || 'Leer – tippen zum Speichern des aktuellen Textes'; sfx('ok'); toast(`Preset ${i + 1} gespeichert: "${presets[i] || 'leer'}"`); }, 600); }, {passive: true});
    b.addEventListener('touchend', () => { clearTimeout(pressTimer); }, {passive: true});
    b.addEventListener('touchmove', () => { clearTimeout(pressTimer); }, {passive: true});
  });
  body.querySelectorAll('[data-sf]').forEach(b => b.onclick = () => { S.settings.saverFontSize = b.dataset.sf; save(); sfx('sel'); body.querySelectorAll('[data-sf]').forEach(x => x.classList.toggle('on', x === b)); });
  body.querySelectorAll('[data-sa]').forEach(b => b.onclick = () => { S.settings.saverAnim = b.dataset.sa; save(); sfx('sel'); body.querySelectorAll('[data-sa]').forEach(x => x.classList.toggle('on', x === b)); });
  body.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => { S.settings.saverSpeed = b.dataset.ss; save(); sfx('sel'); body.querySelectorAll('[data-ss]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#svgo', body).onclick = () => { keep(); saverStart(); };
}

/* Freischaltung (nach Update 1, v3.323): Fenster „Neu freigeschaltet!“ */
function saverUnlockShow() {
  if (!saverUnlocked() || (S.ui && S.ui.saverShown)) return; S.ui.saverShown = 1; save(); sfx('fanfare');
  const body = openModal('Neu freigeschaltet!', `<div class="center">${ic('saver', SAVER_COLS, 96)}
    <p class="bigtxt">✦ BILDSCHIRMSCHONER ✦</p><p>Pixel OS 1.0 bringt einen 3D-Schoner mit: Dein Text („${SAVER_TEXT}“, änderbar) dreht sich in Chrom über dem ganzen Handy-Bildschirm.</p>
    <p class="muted">Starten: Knopf „Schoner“ unter den Bedürfnissen, neben dem Port.</p></div>
    <button class="btn ok" id="svtry" style="width:100%">Jetzt ansehen</button><button class="btn" id="svlater" style="width:100%;margin-top:8px">Später</button>`);
  $('#svtry', body).onclick = () => saverStart();
  $('#svlater', body).onclick = () => closeModal();
}

FAQ.push(['Was ist der Bildschirmschoner?', 'Ab dem ersten Pixel-Update (Pixel OS 1.0) gibt es den Knopf „Schoner“ unter den Bedürfnissen, neben dem Port. Er zeigt deinen Text als drehenden Chrom-Schriftzug in 3D über dem ganzen Handy-Bildschirm – ein Bildschirmschoner für dein Telefon. Der Standardtext ist „Send Pix“; im Fenster kannst du Text, Bewegung und Tempo ändern. Beenden: irgendwo tippen oder „Zurück“.']);
