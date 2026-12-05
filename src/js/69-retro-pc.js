/* ================= RETRO-PC („PX-OS“, v3.233) =================
   Eigener Vollbild-Bereich (Mehr → App → Retro-PC), kein Fenster und kein Schreibtisch mehr: Man schaltet einen Röhren-Computer ein,
   sieht den Einschalt-Punkt und BIOS-Zeilen und landet auf dem Desktop von PX-OS mit Programmen (Schreiben, Tipp-Meditation,
   Monster tippt, Klang, Kugelmaus) und Disketten (öffnen die echten Bereiche Album, Tagebuch, Notizen). Unten steckt die Tastatur.
   Das Pixelmonster tippt wie ein Mensch (rpcMonNext: Tempo-Gänge, Pausen, Vertipper). Alles wird mit Web Audio erzeugt.
   Getipptes wird NIE gespeichert und nie geloggt.
   Klangprofile: RPC_KEYSETS {id: {name, unlock, play(kind, row)}}; kind = key|space|enter|back (+ …up beim Loslassen) | bell.
   Einstellungen: S.settings.keyset ('klack'), S.settings.keysetGlobal (false) – siehe MIGRATIONS v4 und docs/18-retro-pc.md. */
const RPC_COLS = 30, RPC_ROWS = 9, RPC_ROWF = [1.06, 1.03, 1, .97, .94];
const _rpc = {power: true, app: null, lines: [''], disk: null, diskBusy: false, booting: false, bootT: [], exiting: false, hum: null, monT: null, monTok: null, mediT: null, ballOut: false, bx: 0, by: 0, lastRoll: 0, held: new Set(), phos: 'g', intro: false, after: null};   // after (v3.325): Programm, das nach dem Einschalten startet ({app, then}, 69-retro-pc-updater.js)   // intro (v3.324): Kapitel 0 läuft (86-intro-vm.js)
/* v3.257 (Andi: „im Retro-PC kam im Hintergrund eine Animation mit Tönen und Stopp-Knopf“): beim Öffnen läuft hinter dem PC nichts weiter.
   Laufende Display-Effekte/Szenen/Tänze werden beendet; neue starten nicht, solange body.rpcopen (screenCovered in 39-vorrang.js). */
function rpcQuietBehind() {
  try {
    if (typeof _pfx !== 'undefined' && _pfx && typeof pfxEnd === 'function') pfxEnd('rpc');
    if (typeof sceneActive === 'function' && sceneActive() && typeof endScene === 'function') endScene();
    if (typeof _dance !== 'undefined' && _dance && typeof danceStop === 'function') danceStop();
    if (typeof devAnyAnimationActive === 'function' && devAnyAnimationActive() && typeof devPultStopAll === 'function') devPultStopAll();
    if (typeof _say !== 'undefined' && _say) _say.until = 0;
  } catch (e) { logErr('rpc:quiet', e); }
}
function rpcOn() { return !!document.getElementById('rpc'); }
function rpcCanSound() { return !!(S && S.settings && S.settings.sound && !S.settings.mute && audio()); }
function rpcQuiet() { return typeof soundQuiet === 'function' && soundQuiet(); }
function rpcReduced() { return typeof pfxReduced === 'function' && pfxReduced(); }
// Klammer wie sfx(): Pegel (SFX_LEVEL-artig), weicher Klang, Tonhöhe
function rpcPlay(level, soft, pitch, fn) { if (!rpcCanSound() || rpcQuiet()) return; _sfxK = level; _sfxSoft = soft; _sfxPitch = pitch; try { fn(); } finally { _sfxK = 1; _sfxSoft = false; _sfxPitch = 1; } }
const rpcRnd = () => .96 + Math.random() * .08;
function rpcNoise(d, t0, v, hp) { // noise() mit Hochpass, gleiche Pegel-Klammer wie in 31-audio.js
  if (!AC) return; v *= _sfxK; const b = AC.createBuffer(1, Math.max(1, Math.floor(AC.sampleRate * d)), AC.sampleRate); const ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource(), a = AC.createGain(), t = AC.currentTime + t0; s.buffer = b; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.001, t + d);
  if (hp) { const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; s.connect(f); f.connect(a); } else s.connect(a); a.connect(sfxGain); s.start(t);
}
const rpcT = (seq, type = 'square', dur = 0.07) => seq.forEach((f, i) => f && tone(f, dur, type, i * dur));
// Pflege-Tasten-Klack: gleiche Bursts wie keyClick() (75-patches), dazu Tonlage f, Lautstärke g, Länge des „Thock“
let _rpcNB = null;
function rpcKlack(up, f = 1, g = 1, thock = 1) {
  if (!rpcCanSound() || rpcQuiet()) return; const t = AC.currentTime;
  if (!_rpcNB) { _rpcNB = AC.createBuffer(1, Math.floor(AC.sampleRate * 0.06), AC.sampleRate); const d = _rpcNB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const burst = (dur, fr, q, type, vol, delay = 0) => { const s = AC.createBufferSource(); s.buffer = _rpcNB; const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.value = fr; fl.Q.value = q; const gn = AC.createGain(); const st = t + delay;
    gn.gain.setValueAtTime(0.0001, st); gn.gain.exponentialRampToValueAtTime(vol * g, st + 0.0015); gn.gain.exponentialRampToValueAtTime(0.0001, st + dur); s.connect(fl); fl.connect(gn); gn.connect(sfxGain); s.start(st); s.stop(st + dur + 0.01); };
  const v = (0.9 + Math.random() * 0.2) * f;
  if (!up) { burst(0.012, 3800 * v, 1.2, 'bandpass', 0.55); burst(0.045 * thock, 420 * v / thock, 0.9, 'lowpass', 0.6, 0.004); burst(0.02, 1800 * v, 2, 'bandpass', 0.18, 0.006); }
  else burst(0.01, 2600 * v, 1.5, 'bandpass', 0.22);
}
const RPC_KEYSETS = {
  klack: {name: 'Pflege-Klack', unlock: 'start', play(k, i = 2) { const rf = RPC_ROWF[i] || 1; // wie die Pflege-Tasten; große Tasten tiefer und satter
    if (k === 'key') rpcKlack(false, rf); else if (k === 'keyup') rpcKlack(true, rf);
    else if (k === 'space') rpcKlack(false, .82, 1.05, 1.35); else if (k === 'spaceup') rpcKlack(true, .8, 1.1);
    else if (k === 'enter') rpcKlack(false, .9, 1.1, 1.2); else if (k === 'enterup') rpcKlack(true, .88, 1.1);
    else if (k === 'back') rpcKlack(false, 1.02, .95, 1.1); else if (k === 'backup') rpcKlack(true, 1); }},
  soft: {name: 'Weich', unlock: 'start', play(k, i = 2) { // = sfx('sel'): Dreieck 880 Hz, 40 ms, Tonhöhe 0,96–1,04, Pegel 0,5
    if (k === 'key') rpcPlay(.5, true, rpcRnd() * (RPC_ROWF[i] || 1), () => tone(880, 0.04));
    else if (k === 'space') rpcPlay(.5, true, rpcRnd() * .72, () => { tone(1800, 0.02, 'square', 0, sfxGain, 0.2); tone(900, 0.03, 'square', 0.035, sfxGain, 0.16); });
    else if (k === 'enter') rpcPlay(.55, true, rpcRnd(), () => rpcT([660, 990]));
    else if (k === 'back') rpcPlay(.45, true, rpcRnd(), () => rpcT([220, 160], 'square', 0.07)); }},
  mech: {name: 'Mechanisch', unlock: 'shop', play(k, i = 2) {
    if (k === 'key') rpcPlay(.55, false, rpcRnd() * (RPC_ROWF[i] || 1), () => { rpcNoise(0.008, 0, 0.35, 1800); tone(1400, 0.015, 'square', 0, sfxGain, 0.16); });
    else if (k === 'space') rpcPlay(.6, false, rpcRnd(), () => { rpcNoise(0.014, 0, 0.4, 900); tone(820, 0.02, 'square', 0, sfxGain, 0.16); rpcNoise(0.008, 0.05, 0.2, 1500); });
    else if (k === 'enter') rpcPlay(.6, false, rpcRnd(), () => { rpcNoise(0.01, 0, 0.4, 1200); tone(1100, 0.02, 'square', 0, sfxGain, 0.16); rpcNoise(0.008, 0.06, 0.25, 1200); tone(700, 0.02, 'square', 0.06, sfxGain, 0.14); });
    else if (k === 'back') rpcPlay(.55, false, rpcRnd(), () => { rpcNoise(0.008, 0, 0.3, 1800); tone(1250, 0.015, 'square', 0, sfxGain, 0.14, -300); }); }},
  typer: {name: 'Schreibmaschine', unlock: 'ach', play(k, i = 2) {
    if (k === 'key') rpcPlay(.6, false, rpcRnd(), () => { rpcNoise(0.025, 0, 0.32, 600); tone(180 * (RPC_ROWF[i] || 1), 0.05, 'square', 0, sfxGain, 0.18, -50); });
    else if (k === 'space') rpcPlay(.55, false, rpcRnd(), () => { rpcNoise(0.02, 0, 0.18, 300); tone(120, 0.06, 'square', 0, sfxGain, 0.14, -30); });
    else if (k === 'enter') rpcPlay(.6, false, 1, () => { for (let n = 0; n < 9; n++) rpcNoise(0.018, n * 0.035, 0.12 + n * 0.012, 900); rpcNoise(0.05, 0.34, 0.4, 200); tone(140, 0.08, 'square', 0.34, sfxGain, 0.2, -50); });
    else if (k === 'back') rpcPlay(.5, false, rpcRnd(), () => { rpcNoise(0.02, 0, 0.2, 700); tone(260, 0.04, 'square', 0, sfxGain, 0.14, 40); });
    else if (k === 'bell') rpcPlay(.5, false, 1, () => { tone(2200, 0.5, 'sine', 0, sfxGain, 0.22); tone(4400, 0.18, 'sine', 0, sfxGain, 0.05); }); }},
  dome: {name: 'Gummikuppel', unlock: 'souvenir', play(k, i = 2) {
    if (k === 'key') rpcPlay(.6, true, rpcRnd() * (RPC_ROWF[i] || 1), () => { tone(400, 0.03, 'triangle', 0, sfxGain, 0.3, -60); rpcNoise(0.01, 0, 0.05, 400); });
    else if (k === 'space') rpcPlay(.6, true, rpcRnd(), () => { tone(300, 0.045, 'triangle', 0, sfxGain, 0.3, -60); rpcNoise(0.014, 0, 0.06, 300); });
    else if (k === 'enter') rpcPlay(.6, true, rpcRnd(), () => { tone(360, 0.04, 'triangle', 0, sfxGain, 0.3, -60); tone(480, 0.04, 'triangle', 0.05, sfxGain, 0.25, -60); });
    else if (k === 'back') rpcPlay(.55, true, rpcRnd(), () => tone(330, 0.04, 'triangle', 0, sfxGain, 0.28, -90)); }},
  home: {name: 'Heimcomputer', unlock: 'shop', play(k, i = 2) {
    if (k === 'key') rpcPlay(.45, false, (RPC_ROWF[i] || 1) * (.98 + Math.random() * .04), () => tone(660, 0.025, 'p25', 0, sfxGain, 0.22));
    else if (k === 'space') rpcPlay(.45, false, 1, () => tone(440, 0.03, 'p25', 0, sfxGain, 0.22));
    else if (k === 'enter') rpcPlay(.45, false, 1, () => rpcT([660, 880, 1320], 'p25', 0.03));
    else if (k === 'back') rpcPlay(.45, false, 1, () => rpcT([440, 330], 'p25', 0.03)); }},
};
const RPC_KINDS = ['key', 'keyup', 'space', 'spaceup', 'enter', 'enterup', 'back', 'backup'];
function rpcKeysetId() { const k = S && S.settings && S.settings.keyset; return RPC_KEYSETS[k] ? k : 'klack'; }
function rpcBuzz(ms) { if (S.settings.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { logErr('69rpc:buzz', e); } }
function rpcKey(kind, row) { if (rpcQuiet()) { if (!kind.endsWith('up')) rpcBuzz(8); return; } RPC_KEYSETS[rpcKeysetId()].play(kind, row); if (!kind.endsWith('up')) rpcBuzz(kind === 'key' ? 6 : 10); }
// Schalter „Tastenklang für alle Knöpfe“: sfx('sel') spielt dann den gewählten Tastenklang (Druck + Loslassen)
function rpcKeyGlobal() { if (!S.settings.keysetGlobal || !rpcCanSound()) return false; const ks = RPC_KEYSETS[rpcKeysetId()]; ks.play('key', 2); setTimeout(() => ks.play('keyup', 2), 70); return true; }

/* ----- Röhre & PX-OS (eigener Vollbild-Bereich) ----- */
const RPC_TYPING = ['write', 'mon', 'klang']; // Programme, in denen die Tastatur unten erscheint
const RPC_APPS = [{id: 'spiel', name: 'Spielwiese', ic: 'spiel'}, {id: 'write', name: 'Schreiben', ic: 'doc'}, {id: 'mon', name: 'Monster tippt', ic: 'pet'}, {id: 'klang', name: 'Klang', ic: 'spk'}, {id: 'maus', name: 'Kugelmaus', ic: 'mouse'}, {id: 'upd', name: 'Updater', ic: 'upd'}, {id: 'rep', name: 'Wiedergabe', ic: 'rep'}, {id: 'log', name: 'Logbuch', ic: 'log'}];   // v3.333: Logbuch (69-retro-pc-logbuch.js)   // v3.325: Updater + Wiedergabe (69-retro-pc-updater.js)
const RPC_ICONS = {doc: '<path d="M7 3h14l5 5v21H7z M21 3v5h5 M11 14h11 M11 18h11 M11 22h8"/>', lotus: '<path d="M16 27c-6-1-10-5-11-10 5 0 9 2 11 6 2-4 6-6 11-6-1 5-5 9-11 10z M16 23c-3-3-3-9 0-15 3 6 3 12 0 15z"/>',
  spk: '<path d="M5 12h6l7-6v20l-7-6H5z M22 11c3 3 3 7 0 10 M25 8c5 5 5 11 0 16"/>', mouse: '<rect x="9" y="4" width="14" height="24" rx="7"/><path d="M16 4v10 M9 14h14"/>',
  disk: '<path d="M5 4h20l3 3v21H5z M10 4v8h12V4 M18 6v4 M8 28v-9h16v9 M11 22h10 M11 25h7"/><path d="M6 6h1" stroke-width="2"/>',   /* v3.282: 3½"-Diskette mit Schieber, Etikett-Zeilen, Schreibschutz */
  spiel: '<path d="M4 28h24 M7 28V10h5v18 M12 12l13 16 M7 10h5"/><path d="M22 6a3 3 0 1 0 0.1 0"/><path d="M20 14l2-2 2 2"/>',   /* v3.282: Spielwiese – Rutsche mit Ball */ kapsel: '<rect x="5" y="11" width="22" height="10" rx="5"/><path d="M16 11v10"/>',
  upd: '<path d="M4 4h24v24H4z"/><path d="M14 13a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M15 22h2v4h-2z"/><path d="M9 7h14 M16 7v2"/>',   /* v3.325: 5¼″-Diskette (Updater) */
  log: '<path d="M8 3h12l5 5v21H8z M20 3v5h5 M12 13h9 M12 17h9 M12 21h6"/><path d="M4 9h4 M4 15h4 M4 21h4"/>',   /* v3.333: Logbuch (Textdatei mit Ringbindung) */
  rep: '<rect x="4" y="7" width="24" height="18"/><path d="M13 11v10l8-5z M4 11h3 M4 21h3 M25 11h3 M25 21h3"/>'};   /* Wiedergabe: Film mit Play */
const rpcIcon = k => `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges">${RPC_ICONS[k] || ''}</svg>`;
function rpcStopAll() { rpcHumStop(); clearTimeout(_rpc.monT); _rpc.monT = null; _rpc.monTok = null;  (_rpc.bootT || []).forEach(clearTimeout); _rpc.bootT = []; _rpc.booting = false; _rpc.held.clear(); }
function rpcHumStart() { if (_rpc.hum || !_rpc.power || !rpcOn() || S.settings.rpcHum === false || !rpcCanSound() || rpcQuiet()) return;
  try { const o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), g2 = AC.createGain(); o.type = 'sine'; o.frequency.value = 50; o2.type = 'sine'; o2.frequency.value = 7867;
    g.gain.value = 0; g.gain.linearRampToValueAtTime(0.018, AC.currentTime + 0.8); g2.gain.value = 0.004; o.connect(g); o2.connect(g2); g.connect(sfxGain); g2.connect(sfxGain); o.start(); o2.start(); _rpc.hum = {o, o2, g}; } catch (e) { logErr('69rpc:hum', e); } }
function rpcHumStop() { const h = _rpc.hum; if (!h) return; _rpc.hum = null; try { h.g.gain.linearRampToValueAtTime(0, AC.currentTime + 0.15); h.o.stop(AC.currentTime + 0.2); h.o2.stop(AC.currentTime + 0.2); } catch (e) { logErr('69rpc:humstop', e); } }
function rpcCrackle(n = 12) { rpcPlay(.5, false, 1, () => { for (let i = 0; i < n; i++) rpcNoise(0.006 + Math.random() * 0.01, Math.random() * 0.5, 0.05 + Math.random() * 0.12, 2500); }); }
// Einschalten = Start von PX-OS: weißer Punkt, BIOS-Zeilen, dann der Desktop (Tippen überspringt)
function rpcBoot() {
  const r = document.getElementById('rpc'), gl = document.getElementById('rpcglass'), scr = document.getElementById('rpcscr'); if (!r || !gl) return;
  rpcStopAll(); rpcMon(false); _rpc.power = true; _rpc.app = null; _rpc.disk = null; _rpc.booting = true; r.classList.remove('off'); gl.classList.remove('boot', 'offa', 'on'); void gl.offsetWidth; scr.innerHTML = ''; rpcBar(); rpcKbdShow(false);
  rpcPlay(.6, false, 1, () => { tone(90, 0.12, 'square', 0, sfxGain, 0.2, -30); rpcNoise(0.05, 0, 0.2, 200); }); rpcCrackle(14);
  const red = rpcReduced(), T = (f, ms) => { _rpc.bootT.push(setTimeout(() => { if (rpcOn() && _rpc.booting) f(); }, ms)); };
  if (!red) gl.classList.add('boot');
  const name = S.pet && !S.pet.dead ? String(S.pet.name || 'PIXELMONSTER').toUpperCase() : 'KEINS';
  const L = ['PX-BIOS 1.0', 'SPEICHERTEST 640K ... OK', 'TASTATUR ... OK', 'KUGELMAUS ... OK', 'PIXELMONSTER ... ' + name, '', 'STARTE PX-OS'];
  T(() => { gl.classList.add('on'); rpcHumStart(); if (red) rpcBootDone(); }, red ? 0 : 500);
  if (!red) { L.forEach((t, i) => T(() => { scr.innerHTML += esc(t) + '\n'; if (!rpcQuiet()) RPC_KEYSETS[rpcKeysetId()].play('key', 1); }, 650 + i * 170)); T(rpcBootDone, 650 + L.length * 170 + 300); }
}
function rpcBootDone() { if (!_rpc.booting) return; _rpc.booting = false; (_rpc.bootT || []).forEach(clearTimeout); _rpc.bootT = []; const gl = document.getElementById('rpcglass'); if (gl) gl.classList.add('on'); if (_rpc.intro && typeof introRun === 'function') return introRun(); const a = _rpc.after; _rpc.after = null; rpcGo(a ? a.app : null); if (a && a.then) a.then(); }
function rpcPower(on) { // DEV und „Einschalten“-Knopf; Ausschalten lässt den Punkt zusammenfallen
  const r = document.getElementById('rpc'), gl = document.getElementById('rpcglass'); if (!r || !gl) return;
  if (on) return rpcBoot();
  rpcStopAll(); rpcMon(false); _rpc.power = false; _rpc.app = null; _rpc.disk = null; r.classList.add('off'); gl.classList.remove('on', 'boot', 'offa'); void gl.offsetWidth; if (!rpcReduced()) gl.classList.add('offa');
  rpcKbdShow(false); rpcBar(); rpcPlay(.5, false, 1, () => tone(300, 0.2, 'sine', 0, sfxGain, 0.15, -260));
}
function rpcExit(instant) { // PX-OS beenden: zurück zur App
  const r = document.getElementById('rpc'); if (!r || _rpc.exiting || _rpc.intro || (typeof updBusy === 'function' && updBusy())) return; if (typeof updStop === 'function') updStop();   // v3.325: während einer Update-Szene nicht verlassbar (Überspringen geht) rpcStopAll();   // v3.324: im Intro (Kapitel 0) nicht verlassbar rpcPlay(.5, false, 1, () => tone(300, 0.2, 'sine', 0, sfxGain, 0.15, -260));
  const done = () => { const e = document.getElementById('rpc'); if (e) e.remove(); document.body.classList.remove('rpcopen'); if (typeof saverSysBars === 'function' && !(typeof playOn === 'function' && playOn())) saverSysBars(false); _rpc.exiting = false; _rpc.app = null; _rpc.disk = null; _rpc.lines = ['']; };
  if (instant || rpcReduced()) return done(); _rpc.exiting = true; const gl = document.getElementById('rpcglass'); if (gl) { gl.classList.remove('on'); gl.classList.add('offa'); } setTimeout(done, 450);
}
const RPC_HDR = {write: 'PX> SCHREIBEN', mon: 'PX> PIXELMONSTER TIPPT', klang: 'PX> KLANG\nWähle einen Klang und probiere die Tasten'};
const RPC_TITLE = {write: 'SCHREIBEN', mon: 'MONSTER TIPPT', klang: 'KLANG', maus: 'KUGELMAUS', upd: 'UPDATER', rep: 'WIEDERGABE', log: 'LOGBUCH.TXT'};
function rpcBar() {
  const t = document.getElementById('rpctitle'), b = document.getElementById('rpcback'), ph = document.getElementById('rpcphos'); if (!t) return;
  t.textContent = _rpc.app ? 'PX> ' + RPC_TITLE[_rpc.app] : 'VIRTUAL PIXEL MACHINE';   // v3.305: oben der Rechner, „PX-OS 1.0“ steht unten im grünen Bildschirm b.style.visibility = _rpc.app || _rpc.disk ? 'visible' : 'hidden'; ph.textContent = _rpc.phos === 'g' ? 'GRÜN' : 'BERNSTEIN';
  const off = document.getElementById('rpcoff'); if (off) off.textContent = _rpc.power ? 'AUS' : 'EIN';   // v3.297
}
function rpcKbdShow(on) { const k = document.getElementById('rpckbd'); if (k) k.style.display = on ? '' : 'none'; }
function rpcGo(app) { // Programm wechseln (null = Desktop)
  if (!rpcOn() || !_rpc.power) return; rpcMon(false);  _rpc.app = app; _rpc.disk = null; if (!app || RPC_TYPING.includes(app)) _rpc.lines = [''];
  rpcKbdShow(RPC_TYPING.includes(app)); rpcBar(); rpcRender(); if (app === 'mon') rpcMon(true);
}
function rpcDeskHtml() {
  const p = S.pet && !S.pet.dead && S.pet.stage > 0 ? S.pet : null, g = (i, n, attr) => `<button class="rico" ${attr}><span class="rig">${i}</span><span>${esc(n)}</span></button>`;
  return `<div class="rdsk"><div class="rlogo">PX-OS</div><div class="rsub">${p ? esc(String(p.name || 'PIXELMONSTER').toUpperCase()) + ' IST ONLINE' : 'KEIN PIXELMONSTER GEFUNDEN'}</div>
    ${typeof buildDeskCard === 'function' ? buildDeskCard() : ''}<div class="rgrp">PROGRAMME</div><div class="rgrid">${RPC_APPS.map(a => g((a.id === 'mon' ? `<span class="rpet">${rpcPetHtml(32)}</span>` : rpcIcon(a.ic)) + (a.id === 'upd' && typeof fwShowBtn === 'function' && fwShowBtn() ? '<i class="rdue" aria-label="Update bereit">!</i>' : ''), a.name, `data-app="${a.id}"`)).join('')}</div>
    <div class="rgrp">DISKETTEN</div><div class="rgrid">${RPC_DISKS.map(d => g(rpcIcon(d.id === 'kapsel' ? 'kapsel' : 'disk'), d.name, `data-disk="${d.id}"`)).join('')}</div></div>${rpcConHtml()}`;
}
function rpcRender() {
  const scr = document.getElementById('rpcscr'); if (!scr || !_rpc.power || _rpc.booting) return;
  if (_rpc.disk) return rpcDiskRender(); const app = _rpc.app;
  if (!app) { scr.innerHTML = rpcDeskHtml(); hydrate(scr); rpcConStart(scr); return; }
  if (app === 'upd') return updRender(scr); if (app === 'rep') return repRender(scr); if (app === 'log') return logRender(scr);   // v3.333   // v3.325 (69-retro-pc-updater.js)
  if (app === 'maus') { scr.innerHTML = `<span class="rhdr">PX> KUGELMAUS\nRoll die Kugel, klick die Tasten</span><div class="rmw"><div class="rtb"><i class="rcab"></i><div class="rtbb"><button data-mb="l" aria-label="Linke Taste"></button><button data-mb="r" aria-label="Rechte Taste"></button></div><div id="rpcsock"><div id="rpcfluff"></div><div id="rpcball"></div></div><i class="rscr s1"></i><i class="rscr s2"></i></div><div class="rside"><button class="btn" id="rpcout">Kugel rausnehmen</button></div></div>`; rpcBall(scr); const o = scr.querySelector('#rpcout'); if (o) o.onclick = () => rpcFluff(); return; }
  if (app === 'klang') { const ks = rpcKeysetId(); scr.innerHTML = `<div class="rcol"><div class="rtop"><span class="rhdr">${esc(RPC_HDR.klang)}</span>\n\n` + Object.entries(RPC_KEYSETS).map(([id, k]) => `<span class="rfit${id === ks ? ' hv' : ''}" data-ks="${id}">${id === ks ? '> ' : '  '}${esc(k.name.toUpperCase())}</span>`).join('') + `</div><div class="rtext"><pre id="rpctxt"></pre></div></div>`; rpcTextRender(); return; }
  scr.innerHTML = `<div class="rcol"><div class="rtop"><span class="rhdr">${esc(RPC_HDR[app])}</span>\n</div><div class="rtext"><pre id="rpctxt"></pre></div></div>`; rpcTextRender();
}
function rpcTextRender() { const t = document.getElementById('rpctxt'); if (!t || !_rpc.power) return; const L = _rpc.lines; t.innerHTML = L.map((l, i) => esc(l) + (i === L.length - 1 ? '<span class="rcur"></span>' : '')).join('\n'); }
function rpcType(ch) {
  const L = _rpc.lines; if (L[L.length - 1].length >= RPC_COLS) L.push(''); L[L.length - 1] += ch;
  if (rpcKeysetId() === 'typer' && L[L.length - 1].length === RPC_COLS - 5) setTimeout(() => RPC_KEYSETS.typer.play('bell'), 40);
}
function rpcNewline() { _rpc.lines.push(''); if (_rpc.lines.length > 60) _rpc.lines.splice(0, _rpc.lines.length - 60); }
function rpcBack() { const L = _rpc.lines, l = L[L.length - 1]; if (l.length) L[L.length - 1] = l.slice(0, -1); else if (L.length > 1) L.pop(); }
function rpcTyping() { return RPC_TYPING.includes(_rpc.app) || (_rpc.app === 'upd' && typeof updTyping === 'function' && updTyping()); }   // v3.325: beim Brennen tippt das Pixelmonster Code
function rpcInput(kind, ch, row) {
  rpcKey(kind, row); if (!_rpc.power || !rpcTyping()) return;
  if (kind === 'key') rpcType(ch); else if (kind === 'space') rpcType(' '); else if (kind === 'enter') rpcNewline(); else if (kind === 'back') rpcBack();
  rpcTextRender();
}

/* ----- Tastatur ----- */
const RPC_LAYOUT = [['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'ß'], ['Q', 'W', 'E', 'R', 'T', 'Z', 'U', 'I', 'O', 'P', 'Ü'], ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ö', 'Ä'], ['Y', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '-'], ['*space', '*back', '*enter']];
function rpcKbdHtml() {
  return RPC_LAYOUT.map((r, ri) => `<div class="rrow">${r.map(c => { const sp = {'*space': ['space', '', 'w6', ' '], '*back': ['back', '←', 'w15 dk', 'backspace'], '*enter': ['enter', 'ENTER', 'w2 dk', 'enter']}[c];
    const [kind, lab, cls, code] = sp || ['key', c, '', c.toLowerCase()]; return `<button class="rk ${cls}" data-rk="${kind}" data-ch="${sp ? '' : c}" data-row="${ri}" data-code="${esc(code)}">${lab}</button>`; }).join('')}</div>`).join('');
}
function rpcKeyUp(b) { if (!b || !b.classList.contains('dn')) return; b.classList.remove('dn'); rpcKey(b.dataset.rk + 'up', +b.dataset.row); }
function rpcPress(b, hold) { b.classList.add('dn'); if (hold) setTimeout(() => rpcKeyUp(b), hold === true ? 110 : hold); rpcInput(b.dataset.rk, b.dataset.ch, +b.dataset.row); }
function rpcKeyEl(code) { const kb = document.getElementById('rpckbd'); return kb && [...kb.querySelectorAll('[data-code]')].find(b => b.dataset.code === code); }
document.addEventListener('keydown', e => { if (!rpcOn() || !_rpc.power || _rpc.booting || !rpcTyping() || document.getElementById('mod') || e.ctrlKey || e.metaKey || e.altKey) return; const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  const code = e.key === ' ' ? ' ' : String(e.key).toLowerCase(), b = rpcKeyEl(code); if (!b) return; e.preventDefault(); if (_rpc.held.has(code)) return; _rpc.held.add(code); b.classList.add('dn'); rpcInput(b.dataset.rk, b.dataset.ch, +b.dataset.row); });
document.addEventListener('keyup', e => { const code = e.key === ' ' ? ' ' : String(e.key).toLowerCase(); _rpc.held.delete(code); if (rpcOn()) rpcKeyUp(rpcKeyEl(code)); });

/* ----- Pixelmonster tippt wie ein Mensch -----
   Es hüpft von Taste zu Taste und schreibt echte Sätze. Das Tempo wechselt in „Gängen“ (flink / gleichmäßig / bedächtig),
   nach Wörtern und Kommas gibt es kleine Pausen, nach Sätzen eine längere (Enter), nahe Tasten gehen schneller als weite Sprünge,
   ab und zu Stocken und selten ein Vertipper mit Backspace. rpcMonNext() ist reine Logik (ohne DOM, testbar). */
const RPC_MON_TEXT = ['HALLO WELT.', 'ICH BIN EIN PIXELMONSTER.', 'TIPPEN MACHT SPASS.', 'HEUTE IST EIN GUTER TAG.', 'KLACK, KLACK, KLACK.', 'DER KAFFEE IST ALLE.', 'NOCH EIN SATZ, DANN PAUSE.', 'PIXEL, PIXEL, PIXEL.', 'WER TIPPT, DER GEWINNT.', 'ZWEI MAL ZWEI IST VIER.', 'SEHR GEEHRTE DAMEN UND HERREN.', 'FEIERABEND IN 3 STUNDEN.', 'GEHEIMCODE 4711 GEFUNDEN.', 'QUAK. ÜBER DEN WOLKEN.'];
const RPC_GEARS = {flow: [80, 135], steady: [140, 230], careful: [260, 470]};
const RPC_FLAT = RPC_LAYOUT.slice(0, 4).map((r, ri) => r.map((c, ci) => [c, ri, ci])).flat();
function rpcKeyPos(c) { if (c === ' ') return [4, 5]; const f = RPC_FLAT.find(x => x[0] === c); return f ? [f[1], f[2]] : null; }
function rpcMonNext(st, rnd = Math.random) {
  const R = (a, b) => a + rnd() * (b - a);
  if (st.run-- <= 0) { const r = rnd(); st.gear = r < .34 ? 'flow' : r < .78 ? 'steady' : 'careful'; st.run = 4 + Math.floor(rnd() * 9); } // Tempo-Gang wechselt alle paar Tasten
  if (st.queue.length) return st.queue.shift();
  const TX = st.list || RPC_MON_TEXT;   // v3.325: eigene Sätze (Updater: Programmcode)
  if (st.i >= st.txt.length) { let n = st.list ? (st.n = (st.n || 0) + 1) - 1 : Math.floor(rnd() * TX.length); n %= TX.length; if (!st.list && TX[n] === st.txt) n = (n + 1) % TX.length; const first = !st.txt; st.txt = TX[n]; st.i = 0;
    return first ? {k: 'key', ch: '', gap: R(300, 600), skip: true} : {k: 'enter', ch: '', gap: R(900, 1600)}; } // Satz fertig: Enter, dann Denkpause
  const c = st.txt[st.i], nx = st.txt[st.i + 1], [lo, hi] = RPC_GEARS[st.gear];
  if (st.gear !== 'flow' && /[A-Z]/.test(c) && rnd() < .035) { const p = rpcKeyPos(c), row = RPC_LAYOUT[p[0]], nb = row[p[1] + (rnd() < .5 ? -1 : 1)]; // Vertipper: Nachbartaste, Stocken, Backspace, richtig
    if (nb && /[A-Z]/.test(nb)) { st.queue.push({k: 'back', ch: '', gap: R(110, 190)}, {k: 'key', ch: c, gap: R(150, 260)}); st.i++; return {k: 'key', ch: nb, gap: R(230, 420)}; } }
  st.i++; let gap = R(lo, hi);
  if (c === ' ') gap = gap * 1.3 + R(30, 110); else if (c === ',') gap = gap * 2.2 + R(80, 200); // Wortgrenze, Komma
  if (nx) { const a = rpcKeyPos(c), b = rpcKeyPos(nx); if (a && b) { const d = Math.hypot(a[0] - b[0], (a[1] - b[1]) * .6); gap *= d < 1.2 ? .85 : d > 3.5 ? 1.25 : 1; } } // nahe Tasten schneller
  if (rnd() < .06) gap *= 1.8 + rnd() * .8; // kurzes Stocken
  return c === ' ' ? {k: 'space', ch: '', gap: Math.max(70, gap)} : {k: 'key', ch: c, gap: Math.max(70, gap)};
}
function rpcPetHtml(size) { const p = S.pet; return p && !p.dead && p.stage > 0 ? icPet(p, size, 'happy') : `<canvas width="${size}" height="${size}" data-spr="smile" data-c="#9b6bff"></canvas>`; }
function rpcMon(on, opt) {   // opt (v3.325): {list: Sätze der Reihe nach, alive: () => bool} – sonst „Monster tippt“
  clearTimeout(_rpc.monT); _rpc.monT = null; _rpc.monTok = null; const m = document.getElementById('rpcmon'); if (!m) return;
  m.style.display = on ? 'block' : 'none'; if (!on) return;
  if (!opt) track('rpc_mon'); const kbd = document.getElementById('rpckbd'), by = {}; kbd.querySelectorAll('[data-rk]').forEach(b => { by[b.dataset.rk === 'key' ? b.dataset.ch : '#' + b.dataset.rk] = b; });
  const tok = _rpc.monTok = {}, st = {gear: 'steady', run: 0, txt: '', i: 0, queue: [], list: opt && opt.list}, alive = () => _rpc.monTok === tok && rpcOn() && _rpc.power && (opt && opt.alive ? opt.alive() : _rpc.app === 'mon');
  const tick = () => { if (!alive()) return; const ev = rpcMonNext(st); _rpc.monT = setTimeout(tick, ev.gap); if (ev.skip) return;
    const b = ev.k === 'key' ? by[ev.ch] : by['#' + ev.k]; if (!b) return; const red = rpcReduced(), travel = red ? 0 : clamp(ev.gap * .6, 55, 150), kr = kbd.getBoundingClientRect(), r = b.getBoundingClientRect(); // Sprungzeit passt zum Tempo
    m.style.transitionDuration = travel + 'ms'; m.style.left = (r.left - kr.left + r.width / 2 - 17) + 'px'; m.style.top = (r.top - kr.top - 22) + 'px';
    const inner = m.firstElementChild; if (!red && inner && inner.animate) { try { inner.animate([{transform: 'translateY(0)'}, {transform: 'translateY(-10px)'}, {transform: 'translateY(0)'}], {duration: Math.max(60, travel * 1.2), easing: 'steps(3,end)'}); } catch (e) { logErr('69rpc:hop', e); } }
    setTimeout(() => { if (alive()) rpcPress(b, Math.max(50, Math.min(120, ev.gap * .7))); }, travel); };
  _rpc.monT = setTimeout(tick, 80);
}

/* ----- Kugelmaus (graue Kugel) ----- */
function rpcBall(body) {
  const ball = body.querySelector('#rpcball'); let drag = null;
  ball.addEventListener('pointerdown', e => { if (_rpc.ballOut) return; e.preventDefault(); try { ball.setPointerCapture(e.pointerId); } catch (x) { logErr('69rpc:cap', x); } drag = {x: e.clientX, y: e.clientY, t: performance.now()}; audio(); });
  ball.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, t = performance.now(), dt = Math.max(1, t - drag.t); drag.x = e.clientX; drag.y = e.clientY; drag.t = t;
    _rpc.bx += dx; _rpc.by += dy; ball.style.backgroundPosition = `${_rpc.bx}px ${_rpc.by}px, ${_rpc.bx + 9}px ${_rpc.by + 9}px`;
    const sp = Math.hypot(dx, dy) / dt; if (t - _rpc.lastRoll > Math.max(28, 70 - sp * 40)) { _rpc.lastRoll = t; rpcPlay(.5, false, 1, () => rpcNoise(0.012, 0, Math.min(0.22, 0.03 + sp * 0.12), 1200)); } }); // Rollgeräusch nach Tempo
  const end = () => { drag = null; }; ball.addEventListener('pointerup', end); ball.addEventListener('pointercancel', end);
  body.querySelectorAll('[data-mb]').forEach(b => { b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('dn'); rpcPlay(.5, true, rpcRnd() * (b.dataset.mb === 'r' ? .85 : 1), () => { tone(1800, 0.02, 'square', 0, sfxGain, 0.2); tone(900, 0.03, 'square', 0.035, sfxGain, 0.16); }); rpcBuzz(8); });
    const u = () => b.classList.remove('dn'); b.addEventListener('pointerup', u); b.addEventListener('pointerleave', u); });
}
// Gag: Kugel rausnehmen – das Pixelmonster putzt die Flusen weg
function rpcFluff() {
  const sock = document.getElementById('rpcsock'), ball = document.getElementById('rpcball'), fl = document.getElementById('rpcfluff'), btn = document.getElementById('rpcout'); if (!sock || _rpc.ballOut) return;
  _rpc.ballOut = true; if (btn) btn.disabled = true; track('rpc_fluff');
  rpcPlay(.6, false, 1, () => { tone(500, 0.03, 'square', 0, sfxGain, 0.2, 200); rpcNoise(0.02, 0, 0.15, 800); }); ball.classList.add('out'); fl.innerHTML = '';
  const n = 4 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const f = document.createElement('b'); f.style.left = (8 + Math.random() * 38) + 'px'; f.style.top = (8 + Math.random() * 38) + 'px'; fl.appendChild(f); }
  const m = document.createElement('div'); m.className = 'rfmon'; m.innerHTML = rpcPetHtml(34); hydrate(m); sock.appendChild(m);
  const fs = [...fl.children]; let i = 0;
  const next = () => { if (!rpcOn() || !document.getElementById('rpcsock')) { _rpc.ballOut = false; return; }
    if (i >= fs.length) return setTimeout(() => { m.remove(); ball.classList.remove('out'); rpcPlay(.6, false, 1, () => { tone(700, 0.03, 'square', 0, sfxGain, 0.2, -300); rpcNoise(0.02, 0, 0.15, 800); }); sfx('ok'); _rpc.ballOut = false; if (btn) btn.disabled = false; }, 400);
    const f = fs[i++]; m.style.left = (parseFloat(f.style.left) - 6) + 'px'; m.style.top = (parseFloat(f.style.top) - 20) + 'px';
    setTimeout(() => { f.style.transform = `translate(${Math.random() > .5 ? 60 : -60}px,-50px) scale(.4)`; f.style.opacity = 0; rpcPlay(.4, false, 1, () => rpcNoise(0.06, 0, 0.12, 2500)); setTimeout(next, 380); }, 260); };
  setTimeout(next, 500);
}

/* ----- Disketten: öffnen die echten Bereiche (Zeitkapsel folgt) ----- */
const RPC_DISKS = [
  {id: 'album', name: 'Fotoalbum', c: '#3f6fd8', info: () => `${(S.photos || []).length} FOTOS`, open: () => albumModal()},
  {id: 'diary', name: 'Tagebuch', c: '#c0435a', info: () => 'GESCHÜTZT', open: () => moodModal()},
  {id: 'notes', name: 'Notizen', c: '#d9a800', info: () => 'NOTIZBLOCK', open: () => notesModal()},
  {id: 'kapsel', name: 'Zeitkapsel', c: '#2e9a6a', info: () => 'LEER · KOMMT SPÄTER', open: null},
];
function rpcDiskIn(id) { // Diskette einlegen: Klack, Laufwerk-Knattern, dann öffnet das echte Fenster (liegt über PX-OS)
  const d = RPC_DISKS.find(x => x.id === id); if (!d || _rpc.diskBusy || !rpcOn()) return; if (!_rpc.power) rpcPower(true); if (_rpc.booting) return;
  _rpc.diskBusy = true; _rpc.disk = d; _rpc.app = null; rpcMon(false); rpcKbdShow(false); rpcBar(); track('rpc_disk', {id});
  rpcPlay(.6, false, 1, () => { rpcNoise(0.02, 0.1, 0.35, 400); tone(160, 0.05, 'square', 0.1, sfxGain, 0.2, -40); }); // Klack
  setTimeout(() => rpcPlay(.5, false, 1, () => { for (let i = 0; i < 14; i++) { rpcNoise(0.012, i * 0.05, 0.12, 700); if (i % 3 === 0) tone(110, 0.03, 'square', i * 0.05, sfxGain, 0.08); } }), 250); // Laufwerk-Knattern
  rpcRender();
  setTimeout(() => { _rpc.diskBusy = false; if (!rpcOn() || _rpc.disk !== d) return; rpcRender(); if (d.open) { rpcPlay(.5, false, 1, () => { for (let k = 0; k < 5; k++) rpcNoise(0.01, k * 0.05, 0.1, 700); }); setTimeout(() => { if (rpcOn() && _rpc.disk === d) { _rpc.disk = null; rpcBar(); rpcRender(); d.open(); } }, 450); } else setTimeout(() => { if (rpcOn() && _rpc.disk === d) { _rpc.disk = null; rpcBar(); rpcRender(); } }, 1800); }, 1050);
}
function rpcDiskRender() {
  const scr = document.getElementById('rpcscr'), d = _rpc.disk; if (!scr || !d) return;
  scr.innerHTML = _rpc.diskBusy ? `<span class="rhdr">LESE DISKETTE ...</span>\n${esc(d.name.toUpperCase())}<span class="rcur"></span>` : `<span class="rhdr">DISKETTE: ${esc(d.name.toUpperCase())}</span>\n${esc(d.info())}\n\n${d.open ? 'ÖFFNE ...' : '(noch leer)'}`;
}

/* ----- PX-OS-Bereich ----- */
function rpcModal() { // Name bleibt (Mehr-Kachel): öffnet jetzt den Vollbild-Bereich statt eines Fensters
  const old = document.getElementById('rpc'); if (old) return old; track('rpc_open'); document.body.classList.add('rpcopen'); rpcQuietBehind(); _rpc.exiting = false; if (typeof saverSysBars === 'function') saverSysBars(true);   // v3.276: Android-Leisten weg (echtes Vollbild)
  const el = document.createElement('div'); el.id = 'rpc'; if (rpcReduced()) el.classList.add('rm');
  /* v3.297 (Andi): wie ein echter PC der 80er/90er – Fenster-Titelleiste mit X oben, beiger Röhrenmonitor (Knöpfe unten am Rahmen,
     dunkel mit heller Schrift, kein Weiß dahinter), darunter das Rechnergehäuse mit Laufwerk und rotem Netzschalter. Die alte Leiste hieß
     „.rbar“ und erbte von der gleichnamigen Fortschrittsbalken-Klasse (30-v2-components.css) einen weißen Hintergrund. */
  el.innerHTML = `<div class="rpcwin"><i class="rpcwico" aria-hidden="true"></i><span id="rpctitle">VIRTUAL PIXEL MACHINE</span><button type="button" id="rpcx" aria-label="Retro-PC schließen">✕</button></div>
    <div class="rpcmonc"><div id="rpcglass" class="${_rpc.phos}"><div id="rpcscr"></div><button id="rpcon">EINSCHALTEN</button><i class="rdot"></i></div>
      <div class="rpcctl"><button type="button" id="rpcback">&lt; DESKTOP</button><button type="button" id="rpcphos">GRÜN</button><span class="rpcbrand" aria-hidden="true">PIXEL YOU<small>PX-OS</small></span><i class="rpcknob" aria-hidden="true"></i><i class="rpcknob" aria-hidden="true"></i><i class="rpcled" aria-hidden="true"></i><button type="button" id="rpcoff">AUS</button></div></div>
    <div class="rpcbase" aria-hidden="true"><i class="rpcslot"></i><i class="rpcslot s2"></i>${typeof pxyUnlocked === 'function' && pxyUnlocked() ? '<i class="rpccd" aria-hidden="true"><b><i></i></b></i>' : ''}<span class="rpcbadge">Consuetudo IA 13</span><button type="button" id="rpcpwr" tabindex="-1" aria-label="Netzschalter"></button></div>
    <div id="rpckbd" style="display:none">${rpcKbdHtml()}<div id="rpcmon"><div class="rmi">${rpcPetHtml(34)}</div></div></div>`;
  document.body.appendChild(el); hydrate(el); _rpc.bx = 0; _rpc.by = 0; _rpc.ballOut = false; _rpc.diskBusy = false;
  { // Tastatur: mehrere Finger gleichzeitig, und mit der Hand über die Tasten wischen tippt sie der Reihe nach (Glissando)
    const kb = el.querySelector('#rpckbd'), pts = new Map(); // pointerId → {x, y, b} (b = Taste unter dem Finger)
    const keyAt = (x, y) => { const t = document.elementFromPoint(x, y); return t && t.classList && t.classList.contains('rk') && kb.contains(t) ? t : null; };
    const held = (b, but) => [...pts.entries()].some(([id, q]) => id !== but && q.b === b);
    const lift = (id, p) => { if (p.b && !held(p.b, id)) rpcKeyUp(p.b); p.b = null; };
    const go = (id, p, k) => { if (k === p.b) return; lift(id, p); if (!k) return; p.b = k; if (!k.classList.contains('dn')) rpcPress(k); }; // Taste verlassen = sie geht hoch; die nächste drückt sich nur, wenn dort eine ist
    kb.addEventListener('pointerdown', e => { const k = keyAt(e.clientX, e.clientY); if (!k) return; e.preventDefault(); audio(); try { kb.setPointerCapture(e.pointerId); } catch (x) { logErr('69rpc:kcap', x); }
      const p = {x: e.clientX, y: e.clientY, b: null}; pts.set(e.pointerId, p); go(e.pointerId, p, k); });
    kb.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 7)); // schnelle Wischer: Strecke abtasten, keine Taste überspringen
      for (let i = 1; i <= n; i++) go(e.pointerId, p, keyAt(p.x + dx * i / n, p.y + dy * i / n)); p.x = e.clientX; p.y = e.clientY; });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => kb.addEventListener(ev, e => { const p = pts.get(e.pointerId); if (!p) return; lift(e.pointerId, p); pts.delete(e.pointerId); }));
  }
  const scr = el.querySelector('#rpcscr');
  scr.addEventListener('click', e => { const a = e.target.closest('[data-app]'), d = e.target.closest('[data-disk]'), k = e.target.closest('[data-ks]'), u = e.target.closest('[data-upd]');
    if (u) { if (!u.disabled) updAct(u.dataset.upd, u.dataset.n); }   // v3.325: Knöpfe im Updater und in der Wiedergabe
    else if (a) { sfx('sel'); if (a.dataset.app === 'spiel') { rpcExit(true); return playOpen(); } rpcGo(a.dataset.app); }   /* v3.276: Spielwiese (Prototyp, 98-spielwiese.js) · v3.282: Disketten-Zweig stand hinter // und lief nie */
    else if (d) { sfx('sel'); rpcDiskIn(d.dataset.disk); }
    else if (k) { S.settings.keyset = k.dataset.ks; save(); track('rpc_keyset', {id: k.dataset.ks}); rpcKey('key', 2); setTimeout(() => rpcKey('keyup', 2), 80); rpcRender(); } });
  el.querySelector('#rpcglass').addEventListener('pointerdown', () => { if (_rpc.booting) rpcBootDone(); });
  el.querySelector('#rpcback').onclick = () => { sfx('sel'); rpcGo(null); };
  el.querySelector('#rpcoff').onclick = () => { sfx('switch'); rpcPower(!_rpc.power); };   // v3.297: AUS schaltet den PC aus (EIN wieder an) – Schließen geht über das X
  el.querySelector('#rpcx').onclick = () => { sfx('sel'); rpcExit(); };
  el.querySelector('#rpcpwr').onclick = () => { sfx('switch'); rpcPower(!_rpc.power); };   // roter Netzschalter am Gehäuse
  el.querySelector('#rpcon').onclick = () => rpcBoot();
  el.querySelector('#rpcphos').onclick = () => { _rpc.phos = _rpc.phos === 'g' ? 'a' : 'g'; const gl = document.getElementById('rpcglass'); gl.classList.toggle('g', _rpc.phos === 'g'); gl.classList.toggle('a', _rpc.phos === 'a'); rpcBar(); sfx('switch'); };
  rpcBoot(); return el;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) rpcHumStop(); else if (rpcOn() && _rpc.power && !_rpc.booting) rpcHumStart(); });

/* ----- DEV-Pult: jede Animation einzeln startbar ----- */
function rpcDevSec(B, sec) { return sec('RETRO-PC', B('rpc:open', 'Retro-PC öffnen') + B('rpc:boot', 'Einschalten (Punkt, BIOS, Desktop)') + B('rpc:off', 'Ausschalten') + B('rpc:mon', 'Pixelmonster tippt') + B('rpc:fluff', 'Kugel raus, Flusen putzen') + B('rpc:disk', 'Diskette einlegen (Fotoalbum)') + B('rpc:bell', 'Schreibmaschinen-Klingel') + B('rpc:intro', 'Intro „Das leere Gerät“ abspielen (Kapitel 0)') + B('rpc:updopen', 'Updater öffnen') + B('rpc:updburn', 'Update-Szene: Brennen (Wiedergabe)') + B('rpc:updins', 'Update-Szene: Installieren (Wiedergabe)') + B('rpc:updsaver', 'Freischalt-Szene Schoner (Wiedergabe)') + B('rpc:updpxy', 'CD-Laufwerk-Szene (Wiedergabe)') + B('rpc:upddpx', '3D-Scan-Szene (Wiedergabe)') + B('rpc:updfinale', 'Finale Kapitel 5 (Wiedergabe)') + B('rpc:updtrojan', 'Fehl-Update + Trojaner + Port (Wiedergabe)')); }
function rpcSkipBoot() { if (_rpc.booting) rpcBootDone(); else if (!_rpc.power) { rpcBoot(); rpcBootDone(); } }
function rpcDev(a) {
  if (a === 'intro') { if (rpcOn()) { _rpc.intro = false; rpcExit(true); } if (typeof introStart === 'function') introStart({replay: true}); return true; }   // v3.324: nur abspielen, Spielstand bleibt
  if (a.startsWith('upd')) { if (typeof closeModal === 'function' && document.getElementById('mod')) closeModal(); return updDev(a); }   // v3.325 (69-retro-pc-updater.js)
  if (!rpcOn()) { if (typeof closeModal === 'function' && document.getElementById('mod')) closeModal(); rpcModal(); }
  if (a === 'boot') rpcBoot(); else if (a === 'off') rpcPower(false);
  else if (a === 'mon') { rpcSkipBoot(); rpcGo('mon'); }
  else if (a === 'fluff') { rpcSkipBoot(); rpcGo('maus'); setTimeout(rpcFluff, 100); }
  else if (a === 'disk') { rpcSkipBoot(); rpcDiskIn('album'); } else if (a === 'bell') RPC_KEYSETS.typer.play('bell');
  return true;
}

/* ===== v3.282 (Andi): Konsole unten auf dem Desktop – laufen lustige Codes, Hinweise und Sprüche durch; man kann etwas eintippen.
   Nichts wird gespeichert oder geloggt (wie überall im Retro-PC). Befehle sind Platzhalter für spätere Funktionen. ===== */
const RPC_CON_LINES = ['C:\\PX> SCAN PIXEL.SYS ... OK', 'LADE KEKSE.DLL ............ 100%', 'TIPP: Disketten öffnen Album, Tagebuch und Notizen', 'DEFRAG HERZ.EXE ... 3 Krümel gefunden',
  'PING SPIELWIESE ... PONG (12 ms)', 'WARNUNG: Zu wenig Snacks im RAM', 'TIPP: Kugel rausnehmen – {name} putzt die Flusen weg', '0x1F4A9 ... nein, das ist kein Häufchen', 'MODEM: piiiep-krrrrz-düdüdü',
  'UPDATE VERFÜGBAR: Bald neue Programme (Baustelle)', 'TIPP: Grün oder Bernstein – oben umschalten', 'C:\\PX> DIR /W  ... 640 KB reichen für alle', '{name}.EXE läuft stabil', 'SPEICHER: 1 Pixelmonster, 0 Viren',
  'TIPP: „Monster tippt“ – {name} schreibt dir was', 'KAFFEE.SYS nicht gefunden – bitte nachfüllen', 'REM Gut gemacht heute!', 'NIBBLE 1010 0110 ... PIXEL OK', 'SUCHE EASTER-EGG ... noch nicht'];
let _rpcCon = null;
function rpcConHtml() { return `<div class="rcon" id="rpccon"><div class="rconlog" id="rpcclog"></div><div class="rconver" aria-hidden="true">PX-OS 1.0</div><label class="rconin"><span>C:\\PX&gt;</span><input id="rpccin" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" enterkeyhint="send" aria-label="Befehl eingeben"></label></div>`; }
function rpcConPrint(t, cls) { const lg = document.getElementById('rpcclog'); if (!lg) return; const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = t; lg.appendChild(d); while (lg.children.length > 30) lg.firstChild.remove(); lg.scrollTop = lg.scrollHeight; }
function rpcConStart(scr) {
  clearTimeout(_rpcCon); const nm = String((S.pet && S.pet.name) || 'PIXELMON').toUpperCase(), line = () => pick(RPC_CON_LINES.concat(typeof trojanConLines === 'function' ? trojanConLines() : [])).replace(/\{name\}/g, nm);   // v3.326: + Zeilen des Trojaners
  rpcConPrint('PX-OS KONSOLE 1.0 – tippe HILFE', 'rch');
  const tick = () => { if (!document.getElementById('rpcclog') || !rpcOn() || _rpc.app || _rpc.disk) return; rpcConPrint(line()); _rpcCon = setTimeout(tick, 1600 + Math.random() * 2200); }; _rpcCon = setTimeout(tick, 900);
  const inp = scr.querySelector('#rpccin'); if (!inp) return;
  inp.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const v = inp.value.trim(); inp.value = ''; if (!v) return; rpcConPrint('C:\\PX> ' + v, 'rcu'); rpcConCmd(v.toUpperCase(), nm); });
}
function rpcConCmd(c, nm) {
  const out = t => setTimeout(() => rpcConPrint(t, 'rca'), 180); rpcPlay(.4, true, 1, () => tone(1200, 0.02, 'square', 0, sfxGain, 0.15));
  if (c === 'HILFE' || c === 'HELP') return out('BEFEHLE: HILFE · VER · ZEIT · DATUM · NAME · CLS – mehr kommt mit späteren Updates');
  if (c === 'VER') return out('PX-OS 1.0 · Pixel You ' + APP_VERSION);
  if (c === 'ZEIT') return out(new Date().toLocaleTimeString('de-DE'));
  if (c === 'DATUM') return out(new Date().toLocaleDateString('de-DE'));
  if (c === 'NAME') return out('Hier wohnt ' + nm + '.');
  { const tr = typeof trojanConCmd === 'function' ? trojanConCmd(c) : null; if (tr) return out(tr); }   // v3.326: PFERD / TROJANER / PORT
  if (c === 'CLS') { const lg = document.getElementById('rpcclog'); if (lg) lg.innerHTML = ''; return; }
  out('UNBEKANNTER BEFEHL: ' + c.slice(0, 20) + ' – tippe HILFE');
}
