/* ================= AUDIO (8-Bit) ================= */
let AC = null, master = null, musicGain = null, sfxGain = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); musicGain = AC.createGain(); sfxGain = AC.createGain(); musicGain.connect(master); sfxGain.connect(master); applyVol(); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended' && !(typeof appHidden === 'function' && appHidden())) AC.resume();   // v3.242: bei Bildschirm aus angehalten lassen
  return AC;
}
function applyVol() { if (!AC) return; const st = S.settings; master.gain.value = st.mute ? 0 : st.vol; musicGain.gain.value = (st.music || (typeof mus !== 'undefined' && mus.force)) ? 0.38 * (st.mvol ?? 0.6) : 0; sfxGain.gain.value = st.sound ? 0.8 * (st.svol ?? 0.6) : 0; }
// Game-Boy-Pulswellen (12,5 / 25 / 50 % Tastgrad)
const _waves = {};
function pulseWave(d) { if (_waves[d]) return _waves[d]; const N = 40, re = new Float32Array(N), im = new Float32Array(N); for (let n = 1; n < N; n++) re[n] = 2 * Math.sin(n * Math.PI * d) / (n * Math.PI); return (_waves[d] = AC.createPeriodicWave(re, im)); }
function tone(f, d = 0.08, type = 'square', t0 = 0, g = sfxGain, v = 0.3, slide = 0, vib = 0) {
  if (!AC || !g) return; const t = AC.currentTime + Math.max(0, t0); const o = AC.createOscillator(), a = AC.createGain();
  if (g === sfxGain) { v *= _sfxK; f *= _sfxPitch; if (_sfxSoft && type !== 'sine') type = 'triangle'; } // v3.180: Lautstärke-Stufe + weicher Klang (sfxLevel)
  if (type === 'p12' || type === 'p25') o.setPeriodicWave(pulseWave(type === 'p12' ? 0.125 : 0.25)); else o.type = type;
  o.frequency.setValueAtTime(f, t); if (slide) o.frequency.linearRampToValueAtTime(f + slide, t + d);
  if (vib && d > 0.25) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + d); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + 0.02); }
  a.gain.setValueAtTime(v, t); a.gain.setValueAtTime(v, t + d * 0.6); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(g); o.start(t); o.stop(t + d + 0.02);
}
function noise(d = 0.15, t0 = 0, v = 0.2) { if (!AC) return; v *= _sfxK; const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate); const ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), a = AC.createGain(); s.buffer = b; a.gain.setValueAtTime(v, AC.currentTime + t0); a.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + t0 + d); s.connect(a); a.connect(sfxGain); s.start(AC.currentTime + t0); }
/* v3.180 Ruhe-Regel + chilligere Geräusche (Konzept B, docs/13):
   - Lautstärke-Stufe je Effekt (SFX_LEVEL, Standard .85). Häufige Geräusche sind leiser und weicher (SFX_SOFT: Dreieck statt Rechteck).
     Kräftig bleiben nur seltene Ereignisse (Schlüpfen, Entwicklung, Tod, Boss, Fanfare …). Das Abhaken ('quest') ist leise und weich.
   - Ruhezone (soundQuiet): Quest-Reiter und Fenster mit Texteingabe → keine Geräusche außer SFX_QUIET_OK (Abhaken leise, seltene
     Ereignisse); Klicks werden zu einer kurzen Vibration. Abschaltbar: Einstellungen → Klang → „Ruhe beim Bearbeiten“ (S.settings.quietEdit). */
let _sfxK = 1, _sfxSoft = false, _sfxPitch = 1; // _sfxPitch: kleine Zufalls-Streuung (±4 %) für häufige Töne → klingt nicht monoton
const SFX_LEVEL = { sel: .5, ok: .55, no: .6, coin: .55, eat: .55, scrub: .5, spray: .5, pong: .5, page: .5, pet: .55, clink: .55, swoosh: .55, boing: .55, blub: .55, squeak: .55,
  wee: .6, drum: .6, burp: .6, crunch: .55, hi: .6, hmm: .6, yes: .6, happy: .6, laugh: .65, meow: .6, cluck: .6, honk: .6, splat: .55, zz: .5, gasp: .6, grr: .65, stretch: .55,
  sizzle: .55, beat: .6, buy: .7, quest: .45, chest: .75, hit: .8, switch: .5, creak: .5, water: .5, pluck: .55, shutter: .8, print: .6, 'amb-bird': .3, 'amb-cricket': .25, 'amb-wind': .3, 'amb-rain': .3,
  charge: .6, fuse: .45, rewind: .6, kaboom: 1, evolve: 1, hatch: 1, death: 1, fanfare: 1, boss: 1, rage: 1, bsod: 1, thunder: 1, 'thunder-far': 1, zap: 1, shatter: 1, call: 1 };
const SFX_SOFT = new Set(['sel', 'ok', 'no', 'coin', 'eat', 'pong', 'page', 'pet', 'clink', 'boing', 'blub', 'squeak', 'hi', 'hmm', 'yes', 'happy', 'quest', 'buy', 'zz', 'stretch', 'beat', 'switch', 'pluck']);
const SFX_QUIET_OK = new Set(['quest', 'evolve', 'hatch', 'death', 'call']);   // in der Ruhezone erlaubt (Abhaken leise, seltene Ereignisse)
const QUIET_SEL = '#mod textarea, #mod input:not([type]), #mod input[type=text], #mod input[type=search], #mod input[type=number], #mod input[type=date], #mod input[type=time], #mod [contenteditable="true"]';
function soundQuiet() {
  try { if (typeof diaryOpen === 'function' && diaryOpen()) return true;   /* v3.366 (G2): Tagebuch offen = Ruhe, unabhängig von quietEdit */
    if (!S || !S.settings || S.settings.quietEdit === false) return false; return !!(S.ui && S.ui.tab === 'quests') || !!document.querySelector(QUIET_SEL); }
  catch (e) { logErr('31:quiet', e); return false; }
}
function quietBuzz(ms) { if (S.settings.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { logErr('31:buzz', e); } }
let _sndLast = 0, _sndLastN = ''; // zuletzt gespielter Effekt (sfx/psnd/Pixelmon-Leben) – gegen doppelte/übereinanderliegende Sounds
function sfx(n) {
  if (!S.settings.sound || S.settings.mute) return;
  if (typeof appHidden === 'function' && appHidden()) return;   // v3.242: Bildschirm aus / App im Hintergrund → kein Ton (31-bildschirm-aus.js)
  const quiet = soundQuiet();
  if (quiet && !SFX_QUIET_OK.has(n)) { if (['sel', 'ok', 'coin', 'pong', 'page'].includes(n)) quietBuzz(12); else if (n === 'no') quietBuzz([20, 40, 20]); return; } // Ruhezone: Vibration statt Ton
  if (n === 'sel' && !quiet && S.settings.keysetGlobal && typeof rpcKeyGlobal === 'function' && rpcKeyGlobal()) return; // v3.232: Retro-PC-Tastenklang für alle Knöpfe
  _sfxK = (SFX_LEVEL[n] ?? .85) * (quiet && n === 'quest' ? .75 : 1); _sfxSoft = SFX_SOFT.has(n); _sfxPitch = _sfxSoft ? .96 + Math.random() * .08 : 1;
  try { sfxPlay(n); } finally { _sfxK = 1; _sfxSoft = false; _sfxPitch = 1; }
}
function sfxPlay(n) {
  if (!audio()) return;
  if (n === _sndLastN && Date.now() - _sndLast < 90) return; // derselbe Sound im selben Augenblick (z. B. Aufrufer + Reaktion) nur einmal
  _sndLast = Date.now(); _sndLastN = n;
  const T = (seq, type = 'square', dur = 0.07) => seq.forEach((f, i) => f && tone(f, dur, type, i * dur));
  switch (n) {
    case 'sel': tone(880, 0.04); break;
    case 'ok': T([660, 990]); break;
    case 'no': T([220, 160], 'square', 0.1); break;
    case 'coin': T([988, 1319], 'square', 0.06); break;
    case 'eat': T([300, 0, 300, 0, 400], 'square', 0.06); break;
    case 'quest': T([523, 659, 784, 1047], 'square', 0.07); break;
    case 'evolve': T([392, 523, 659, 784, 659, 784, 1047, 1319], 'square', 0.1); break;
    case 'hatch': T([1047, 0, 784, 1047, 1319], 'triangle', 0.08); noise(0.1); break;
    case 'poop': tone(180, 0.18, 'square', 0, sfxGain, 0.25, -80); break;
    case 'flush': noise(0.6, 0, 0.25); T([200, 300, 400, 500], 'triangle', 0.1); break;
    case 'scrub': noise(0.05, 0, 0.08); break;
    case 'spray': noise(0.06, 0, 0.12); break;
    case 'death': T([523, 494, 466, 440, 415, 392, 0, 262], 'triangle', 0.18); break;
    case 'call': T([1319, 0, 1319, 0, 1319], 'square', 0.05); break;
    case 'hit': tone(120, 0.1, 'sawtooth', 0, sfxGain, 0.3, -60); noise(0.08, 0, 0.15); break;
    case 'pong': tone(440, 0.04); break;
    case 'buy': T([784, 988, 1175, 1568], 'square', 0.06); break;
    case 'chest': T([523, 659, 784, 1047, 1319, 1568], 'triangle', 0.07); break;
    case 'pet': T([660, 880, 660], 'triangle', 0.08); break;
    case 'boss': T([110, 0, 110, 98, 0, 82], 'sawtooth', 0.12); break;
    case 'heal': T([330, 392, 440], 'triangle', 0.09); break;
    case 'laugh': T([784, 988, 784, 988, 784, 1175, 0, 659, 784, 659, 784, 988], 'p25', 0.07); break;
    case 'bsod': T([220, 0, 196, 0, 147], 'square', 0.15); break;
    case 'happy': T([784, 1047, 1319], 'p25', 0.06); break;                       // Pixelmon-Leben (v3.127)
    case 'boing': tone(260, 0.12, 'square', 0, sfxGain, 0.22, 420); break;
    case 'blub': tone(300, 0.09, 'triangle', 0, sfxGain, 0.2, 260); tone(520, 0.06, 'triangle', 0.08, sfxGain, 0.14, -200); break; // v3.165 (Spielzeug-Tipp): Seifenblase
    case 'squeak': tone(1400, 0.07, 'square', 0, sfxGain, 0.14, 500); break; // Quietsche-Ente
    case 'wee': tone(500, 0.35, 'triangle', 0, sfxGain, 0.16, 500, 1); break; // Mini-UFO
    case 'drum': noise(0.09, 0, 0.16); tone(140, 0.12, 'triangle', 0, sfxGain, 0.3, -60); break; // Trommel
    case 'swoosh': noise(0.18, 0, 0.1); tone(300, 0.2, 'triangle', 0, sfxGain, 0.15, 700); break;
    case 'portal': noise(0.6, 0, 0.05); tone(110, 0.7, 'sawtooth', 0, sfxGain, 0.06, 160, 1); tone(440, 0.5, 'triangle', 0.15, sfxGain, 0.08, 500); break; // v3.257 Magischer Port: Knistern, tiefes Brummen, aufsteigender Ton
    case 'gasp': tone(700, 0.08, 'square', 0, sfxGain, 0.25, 500); tone(1200, 0.12, 'p25', 0.08, sfxGain, 0.2, -200); break;
    case 'hmm': tone(330, 0.16, 'triangle', 0, sfxGain, 0.2, 60); tone(440, 0.12, 'triangle', 0.18, sfxGain, 0.2, 90); break;
    case 'grr': tone(110, 0.28, 'sawtooth', 0, sfxGain, 0.22, -20, 1); break;
    case 'rage': T([196, 0, 185, 0, 175, 220], 'sawtooth', 0.06); noise(0.1, 0.2, 0.1); break;
    case 'yes': T([523, 784], 'triangle', 0.08); break;
    case 'hi': T([659, 0, 880], 'p25', 0.07); break;
    case 'stretch': tone(260, 0.45, 'triangle', 0, sfxGain, 0.18, 380, 1); break;
    case 'zz': tone(180, 0.4, 'triangle', 0, sfxGain, 0.12, -40); break;
    case 'clock': T([1568, 0, 1568, 0, 1568, 0, 1568], 'square', 0.05); break;
    case 'page': noise(0.07, 0, 0.07); tone(1800, 0.03, 'triangle', 0.03, sfxGain, 0.06); break;
    case 'beat': [0, .29, .58, .87].forEach((t, i) => { tone(i % 2 ? 180 : 90, 0.08, 'square', t, sfxGain, 0.2, -40); if (i % 2) noise(0.03, t, 0.08); }); T([0, 0, 659, 0, 784, 0, 880], 'p25', 0.07); break;
    case 'sizzle': noise(0.5, 0, 0.06); noise(0.2, 0.3, 0.05); break;
    case 'meow': tone(700, 0.12, 'triangle', 0, sfxGain, 0.2, 300); tone(1000, 0.28, 'triangle', 0.12, sfxGain, 0.2, -500, 1); break; // Miau
    case 'blub': for (let i = 0; i < 4; i++) tone(260 + i * 90, 0.06, 'sine', i * 0.07, sfxGain, 0.22, 380); break; // Luftblasen
    case 'drain': noise(1.4, 0, 0.12); tone(220, 1.2, 'sine', 0, sfxGain, 0.12, -150, 1); break; // Wasser läuft ab
    case 'charge': for (let i = 0; i < 8; i++) tone(220 + i * 70, 0.12, 'triangle', i * 0.11, sfxGain, 0.12, 60, 1); break; // v3.242 Energieball lädt auf
    case 'fuse': noise(0.6, 0, 0.04); for (let i = 0; i < 6; i++) noise(0.03, 0.1 * i, 0.06); break; // v3.242 Lunte zischt
    case 'rewind': tone(1400, 0.5, 'triangle', 0, sfxGain, 0.14, -1100); tone(900, 0.4, 'square', 0.12, sfxGain, 0.06, -700); break; // v3.242 alles wird wieder heil (Rückspulen)
    case 'kaboom': noise(0.7, 0, 0.42); tone(90, 0.5, 'sawtooth', 0, sfxGain, 0.3, -60); tone(55, 0.6, 'square', 0.05, sfxGain, 0.18, -30); break; // v3.242 Bombe
    case 'zap': noise(0.25, 0, 0.3); tone(1800, 0.18, 'sawtooth', 0, sfxGain, 0.18, -1500); break; // Blitz knallt
    case 'thunder': noise(1.6, 0, 0.2); tone(70, 1.4, 'sawtooth', 0, sfxGain, 0.2, -35, 1); tone(48, 1.6, 'sine', 0.1, sfxGain, 0.25, -20); break; // Donner (nah)
    case 'thunder-far': noise(1.8, 0, 0.08); tone(55, 1.6, 'sine', 0, sfxGain, 0.16, -15); break; // Donner (fern)
    case 'wee': tone(880, 0.7, 'triangle', 0, sfxGain, 0.18, -420, 1); break; // Weeeeh
    case 'squeak': tone(1400, 0.06, 'triangle', 0, sfxGain, 0.1, 500); tone(1700, 0.05, 'triangle', 0.08, sfxGain, 0.08, -300); break; // Rollen quietschen
    case 'drum': for (let i = 0; i < 18; i++) { noise(0.04, i * 0.065, 0.06 + i * 0.006); tone(110, 0.03, 'square', i * 0.065, sfxGain, 0.08); } break; // Trommelwirbel
    case 'clink': tone(2400, 0.05, 'square', 0, sfxGain, 0.18, -600); noise(0.05, 0, 0.18); tone(180, 0.08, 'sawtooth', 0, sfxGain, 0.2, -60); break; // Hammer auf Glas
    case 'crack': noise(0.12, 0, 0.1); tone(3200, 0.03, 'square', 0.02, sfxGain, 0.08); tone(2700, 0.03, 'square', 0.07, sfxGain, 0.07); break;
    case 'shatter': noise(0.5, 0, 0.3); T([2637, 2349, 3136, 2093, 2794, 1760, 2349, 1568], 'triangle', 0.06); break; // Glas zerspringt
    case 'crunch': noise(0.07, 0, 0.22); tone(140, 0.06, 'square', 0, sfxGain, 0.2, -60); noise(0.04, 0.08, 0.12); break; // Knabbern
    case 'honk': tone(330, 0.09, 'square', 0, sfxGain, 0.25, -40); tone(262, 0.14, 'square', 0.1, sfxGain, 0.25, -30); break; // Clownsnase
    case 'cluck': tone(620, 0.05, 'square', 0, sfxGain, 0.16, -140); tone(520, 0.07, 'square', 0.07, sfxGain, 0.14, -90); break; // Huhn: Gack
    case 'cackle': [0, 0.09, 0.18, 0.27].forEach((d, i) => tone(700 - i * 60, 0.05, 'square', d, sfxGain, 0.14, -120)); tone(480, 0.12, 'square', 0.38, sfxGain, 0.14, 160); break; // Huhn: aufgeregtes Gackern
    case 'burp': tone(118, 0.34, 'sawtooth', 0, sfxGain, 0.2, -50); tone(92, 0.2, 'square', 0.12, sfxGain, 0.12, -20); noise(0.18, 0.04, 0.06); break; // Rülpser (Virus-Wurm)
    case 'splat': noise(0.07, 0, 0.16); tone(210, 0.07, 'square', 0, sfxGain, 0.12, -150); break; // Schleimtropfen
    case 'switch': tone(1800, 0.02, 'square', 0, sfxGain, 0.2); tone(900, 0.03, 'square', 0.035, sfxGain, 0.16); break; // v3.181 Lichtschalter: Klick-Klack
    case 'creak': tone(140, 0.55, 'sawtooth', 0, sfxGain, 0.08, 90, 1); tone(210, 0.35, 'triangle', 0.25, sfxGain, 0.06, -60); break; // v3.181 Tür knarrt (Magischer Port)
    case 'water': for (let i = 0; i < 5; i++) tone(700 + Math.random() * 500, 0.05, 'sine', i * 0.07, sfxGain, 0.12, 300); noise(0.4, 0, 0.05); break; // v3.181 Gießen: Plätschern
    case 'pluck': tone(330, 0.06, 'triangle', 0, sfxGain, 0.2, -120); noise(0.05, 0.02, 0.06); break; // v3.181 Samen in die Erde
    case 'shutter': tone(2600, 0.02, 'square', 0, sfxGain, 0.2); noise(0.06, 0.01, 0.18); tone(1200, 0.03, 'square', 0.06, sfxGain, 0.12); break; // v3.182 Polaroid: Auslöser-Klick
    // v3.197 Umgebung draußen (Ausflug): sehr leise, zufällig variiert
    case 'amb-bird': { const n = 2 + Math.floor(Math.random() * 3), f = 2200 + Math.random() * 900; for (let k = 0; k < n; k++) tone(f + (k % 2) * 300, 0.06, 'sine', k * 0.11, sfxGain, 0.12, 700, 0); break; }
    case 'amb-cricket': for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) tone(4300, 0.025, 'square', r * 0.38 + k * 0.05, sfxGain, 0.05); break;
    case 'amb-wind': noise(1.1, 0, 0.06); tone(180 + Math.random() * 60, 1.0, 'sine', 0, sfxGain, 0.04, 90); break;
    case 'amb-rain': for (let k = 0; k < 9; k++) noise(0.012, Math.random() * 0.9, 0.08); break;
    case 'print': for (let i = 0; i < 10; i++) tone(180 + (i % 2) * 40, 0.06, 'sawtooth', i * 0.06, sfxGain, 0.05); break; // v3.182 Sofortbild surrt heraus
    case 'fanfare': T([523, 523, 523, 659, 0, 587, 659, 784, 0, 1047], 'p25', 0.11); break;
  }
  if (S.settings.vib && navigator.vibrate && ['quest', 'evolve', 'hatch', 'death', 'hit', 'call'].includes(n)) try { navigator.vibrate(n === 'death' ? [80, 60, 200] : 40); } catch (e) { logErr('31:49', e); }
}
const NOTE = n => { if (!n || n === '-') return 0; const m = n.match(/([A-G]#?)(\d)/); const idx = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].indexOf(m[1]); return 440 * Math.pow(2, (idx - 9) / 12 + (+m[2] - 4)); };
// Eigene Kompositionen im Game-Boy-Stil: mel = Puls 1 (Melodie), har = Puls 2 (Begleitung/Arpeggio), bass = Wave-Kanal, drum = Rauschen
const SONGS = {
  home: {n: 'Pixel-Dorf', bpm: 118, lead: 'p25',
    mel: 'C5 - E5 G5 C6 - B5 A5 G5 - E5 - C5 - D5 E5 F5 - A5 - G5 F5 E5 D5 E5 - C5 - - - - - A4 - C5 E5 A5 - G5 F5 E5 - G5 - C6 - B5 - A5 G5 F5 E5 D5 - G4 B4 C5 - - - - - - -',
    har: 'E4 - G4 - E4 - G4 - E4 - G4 - C5 - G4 - A4 - C5 - A4 - C5 - G4 - E4 - G4 - E4 - C5 - E4 - C5 - E4 - G4 - E4 - G4 - E4 - A4 - F4 - B4 - G4 - E4 - G4 - E4 - - -',
    bass: 'C3 - G3 - C3 - G3 - C3 - G3 - E3 - G3 - F2 - C3 - F2 - C3 - C3 - G2 - C3 - G2 - A2 - E3 - A2 - E3 - C3 - G2 - C3 - E3 - F2 - A2 - G2 - B2 - C3 - G2 - C3 - - -', drum: 'x---o---x---o---'},
  route: {n: 'Abenteuer-Route', bpm: 144, lead: 'p25',
    mel: 'G4 - B4 D5 G5 - F#5 E5 D5 - B4 - G4 A4 B4 - C5 - E5 - D5 C5 B4 A4 B4 - G4 - - - D5 - E5 - G5 - F#5 E5 D5 - C5 - E5 - D5 - B4 - A4 B4 C5 D5 E5 - F#5 - G5 - - - G4 - - -',
    har: 'B3 D4 B3 D4 B3 D4 B3 D4 B3 D4 G4 D4 B3 D4 G4 D4 C4 E4 G4 E4 C4 E4 G4 E4 B3 D4 G4 D4 B3 D4 G4 D4 C4 E4 G4 E4 C4 E4 G4 E4 E4 A4 C5 A4 D4 G4 B4 G4 D4 F#4 A4 F#4 D4 F#4 A4 C5 B4 - - - G4 - - -',
    bass: 'G2 - D3 - G2 - D3 - G2 - D3 - G2 - B2 - C3 - G2 - C3 - G2 - G2 - D3 - G2 - D3 - C3 - G2 - C3 - G2 - A2 - E3 - G2 - D3 - D3 - A2 - D3 - C3 - G2 - D3 - G2 - - -', drum: 'x-o-x-o-x-o-xoo-'},
  shop: {n: 'Pixel-Markt', bpm: 132, lead: 'p12',
    mel: 'F5 - C5 - A4 - C5 F5 G5 - E5 - C5 - - - A5 - F5 - D5 - F5 A5 G5 F5 E5 D5 C5 - - - D5 - F5 - A#5 - A5 G5 F5 - A5 - C6 - A5 - G5 - - E5 - - C5 - F5 - - - - - - -',
    har: 'A4 - C5 - A4 - C5 - G4 - C5 - G4 - C5 - F4 - A4 - F4 - A4 - E4 - G4 - E4 - G4 - D4 - F4 - D4 - F4 - A4 - C5 - A4 - C5 - E4 - G4 - E4 - G4 - A4 - - - - - - -',
    bass: 'F2 - C3 - F2 - C3 - C3 - G2 - C3 - G2 - D3 - A2 - D3 - A2 - C3 - G2 - C3 - E3 - A#2 - F2 - A#2 - F2 - F2 - C3 - F2 - A2 - C3 - G2 - C3 - E3 - F2 - C3 - F2 - - -', drum: 'x---o-o-x---o---'},
  battle: {n: 'Gegner taucht auf!', bpm: 172, lead: 'p25',
    mel: 'A4 - A4 C5 - A4 E5 - D5 C5 B4 A4 G#4 - B4 - A4 - A4 C5 - A4 F5 - E5 D5 C5 B4 E5 - - - F5 - E5 - D5 - C5 - D5 - C5 - B4 - A4 - C5 B4 A4 G#4 A4 B4 C5 D5 E5 - E4 - G#4 - B4 -',
    har: 'E4 - E4 - E4 - E4 - E4 - E4 - D4 - D4 - F4 - F4 - F4 - F4 - G#4 - G#4 - G#4 - G#4 - A4 - A4 - F4 - F4 - E4 - E4 - C4 - C4 - A4 - A4 - B4 - B4 - G#4 - G#4 - G#4 - G#4 -',
    bass: 'A2 A3 A2 A3 A2 A3 A2 A3 E2 E3 E2 E3 E2 E3 E2 E3 F2 F3 F2 F3 F2 F3 F2 F3 E2 E3 E2 E3 E2 E3 E2 E3 D2 D3 D2 D3 D2 D3 D2 D3 A2 A3 A2 A3 A2 A3 A2 A3 F2 F3 F2 F3 E2 E3 E2 E3 E2 E3 E2 E3 E2 E3 G#2 B2', drum: 'xoxoxoxoxoxoxxoo'},
  night: {n: 'Schlaflied', bpm: 76, lead: 'p12',
    mel: 'A4 - - C5 F5 - - E5 D5 - - C5 A4 - - - A#4 - - D5 F5 - - E5 C5 - - - - - - - A4 - - C5 F5 - - G5 A5 - - G5 F5 - - D5 C5 - - A#4 A4 - - G4 F4 - - - - - - -',
    bass: 'F2 - - - C3 - - - A#2 - - - F2 - - - A#2 - - - F2 - - - C3 - - - G2 - - - F2 - - - C3 - - - D3 - - - A2 - - - A#2 - - - C3 - - - F2 - - - - - - -'},
  game: {n: 'Pixel-Regen', bpm: 168, lead: 'p25', mel: 'A4 C5 E5 A5 G5 E5 C5 E5 F4 A4 C5 F5 E5 C5 A4 C5 G4 B4 D5 G5 F5 D5 B4 D5 E5 - E5 G#5 B5 - - -', bass: 'A2 - A3 - A2 - A3 - F2 - F3 - F2 - F3 - G2 - G3 - G2 - G3 - E2 - E3 - E2 - B2 -', drum: 'x-o-x-o-'},
  calm: {n: 'Fokus', bpm: 70, lead: 'triangle', mel: 'A4 - - - C5 - - - E5 - - - D5 - - - C5 - - - A4 - - - G4 - - - A4 - - -', bass: 'A2 - - - - - - - F2 - - - - - - - C3 - - - - - - - G2 - - - - - - -'},
};
// ===== Gemeinfreie Klassiker & Volkslieder (Disco-Modus) – eigene 8-Bit-Arrangements =====
const PD_SONGS = {
  pd_elise: {n: 'Für Elise (Beethoven)', bpm: 150, lead: 'p25', mel: 'E5 D#5 E5 D#5 E5 B4 D5 C5 A4 - - C4 E4 A4 B4 - - E4 G#4 B4 C5 - - E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4 - - C4 E4 A4 B4 - - E4 C5 B4 A4 - - -', bass: 'A2 A3 A2 A3', drum: 'x-o-'},
  pd_tuerk: {n: 'Türkischer Marsch (Mozart)', bpm: 170, lead: 'p25', mel: 'B4 A4 G#4 A4 C5 - - - D5 C5 B4 C5 E5 - - - F5 E5 D#5 E5 B5 A5 G#5 A5 B5 A5 G#5 A5 C6 - - - A5 - C6 - B5 - A5 - G5 - A5 - B5 - A5 - G5 - A5 - B5 - A5 - G5 - F#5 - E5 - - -', bass: 'A2 A3 A2 A3', drum: 'x-o-'},
  pd_berg: {n: 'Halle des Bergkönigs (Grieg)', bpm: 160, lead: 'p25', mel: 'B3 C#4 D4 E4 F#4 D4 F#4 - F4 C#4 F4 - E4 C4 E4 - B3 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4 - - -', bass: 'B2 B3 B2 B3', drum: 'xoxo'},
  pd_korob: {n: 'Korobeiniki (Volkslied)', bpm: 150, lead: 'p25', mel: 'E5 - B4 C5 D5 - C5 B4 A4 - A4 C5 E5 - D5 C5 B4 - - C5 D5 - E5 - C5 - A4 - A4 - - - - D5 - F5 A5 - G5 F5 E5 - - C5 E5 - D5 C5 B4 - B4 C5 D5 - E5 - C5 - A4 - A4 - - -', bass: 'A2 A3 A2 A3', drum: 'x-o-'},
  pd_ode: {n: 'Ode an die Freude (Beethoven)', bpm: 140, lead: 'p25', mel: 'E5 - E5 - F5 - G5 - G5 - F5 - E5 - D5 - C5 - C5 - D5 - E5 - E5 - - D5 D5 - - - E5 - E5 - F5 - G5 - G5 - F5 - E5 - D5 - C5 - C5 - D5 - E5 - D5 - - C5 C5 - - -', bass: 'C3 - C4 - G2 - G3 - G2 - G3 - D3 - D3 - C3 - C4 - G2 - G3 - G2 - G3 - D3 - G2 - C3 - C4 - G2 - G3 - G2 - G3 - D3 - D3 - C3 - C4 - G2 - G3 - G2 - D3 - C3 - C3 -', drum: 'x-o-'},
  pd_nacht: {n: 'Kleine Nachtmusik (Mozart)', bpm: 150, lead: 'p25', mel: 'G5 - - D5 G5 - - D5 G5 D5 G5 B5 D6 - - - C6 - - A5 C6 - - A5 C6 A5 F#5 A5 D5 - - -', bass: 'G2 G3 G2 G3 G2 G3 G2 G3 G2 G3 G2 G3 G2 G3 G2 G3 D3 D4 D3 D4 D3 D4 D3 D4 D3 D4 D3 D4 D3 D4 D3 D4', drum: 'x-o-'},
  pd_bday: {n: 'Happy Birthday', bpm: 150, lead: 'p25', mel: 'G4 G4 A4 - G4 - C5 - B4 - - - G4 G4 A4 - G4 - D5 - C5 - - - G4 G4 G5 - E5 - C5 - B4 - A4 - F5 F5 E5 - C5 - D5 - C5 - - -', bass: 'C3 - C4 - C3 - C4 - G2 - G3 - G2 - G3 - G2 - G3 - C3 - C4 - C3 - C4 - F2 - F3 - F2 - F3 - C3 - G2 - C3 - C3 -', drum: 'x-o-'},
  pd_jingle: {n: 'Jingle Bells', bpm: 160, lead: 'p25', mel: 'E5 - E5 - E5 - - - E5 - E5 - E5 - - - E5 - G5 - C5 - D5 - E5 - - - - - - - F5 - F5 - F5 - F5 - F5 - E5 - E5 - E5 E5 E5 - D5 - D5 - E5 - D5 - - - G5 - - -', bass: 'C3 C4 C3 C4', drum: 'x-o-'},
};
Object.assign(SONGS, PD_SONGS);
let discoOn = false, discoIdx = -1, discoT0 = 0;
function discoFun(n) { // Disco hebt die Laune – höchstens +20 pro Tag
  const p = S.pet; if (!p || p.dead || p.stage === 0) return; const k = dkey(); if (S.discoDay !== k) { S.discoDay = k; S.discoFun = 0; }
  const add = Math.max(0, Math.min(n, 20 - (S.discoFun || 0))); if (!add) return; S.discoFun = (S.discoFun || 0) + add; p.st.fun = clamp(p.st.fun + add, 0, 100); save();
}
// Zwei Party-Boxen fahren von links und rechts rein und wummern im Takt
function drawSpeakers(ctx) {
  const at = (now() - discoT0) / 1000; const inT = Math.min(1, at / 0.8); const ease = 1 - Math.pow(1 - inT, 3);
  const beat = Math.floor(FRAME / 2) % 2 === 0; const big = FRAME % 4 < 2; const lastBox = at < 0.8;
  const one = (side) => {
    const w = 13, h = 22, base = GROUND; const x0 = side < 0 ? 1 : W - w - 1; const x = Math.round(x0 + side * (1 - ease) * 26); const y = base - h - (beat && !lastBox ? 1 : 0);
    ctx.save(); const cx = x + w / 2, cy = base; ctx.translate(cx, cy); ctx.rotate(lastBox ? 0 : (beat ? 0.05 : -0.05) * side); ctx.translate(-cx, -cy);
    R(ctx, x - 1, y - 1, w + 2, h + 2, '#000'); R(ctx, x, y, w, h, '#2a2140'); R(ctx, x, y, w, 1, '#4a3a6a'); R(ctx, x, y, 1, h, '#4a3a6a'); R(ctx, x + w - 1, y, 1, h, '#1a1030');
    const tx = x + Math.floor(w / 2); // Hochtöner
    for (let yy = -2; yy <= 2; yy++) for (let xx = -2; xx <= 2; xx++) if (xx * xx + yy * yy <= 4) P(ctx, tx + xx, y + 4 + yy, xx * xx + yy * yy <= 1 ? '#c9c9d9' : '#555566');
    const r = big ? 5 : 4, wy = y + 13; // Tieftöner pumpt im Takt
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) { const d = xx * xx + yy * yy; if (d <= 25) P(ctx, tx + xx, wy + yy, d > r * r ? '#3a2f55' : d > (r - 1.5) * (r - 1.5) ? '#8a8aa0' : d <= 2 ? (big ? '#ff5ca8' : '#c8357f') : '#1a1030'); }
    const led = ['#ff5ca8', '#5ce1e6', '#ffe14f', '#58d26b']; for (let i = 0; i < 4; i++) P(ctx, x + 2 + i * 3, y + h - 2, led[(i + Math.floor(FRAME / 3)) % 4]);
    ctx.restore();
    if (!lastBox) { for (let k = 0; k < 2; k++) { const off = k * 4 + (FRAME % 4); const px = side < 0 ? x + w + 2 + off : x - 3 - off; for (let yy = -2 - k; yy <= 2 + k; yy++) if (Math.abs(yy) >= k) P(ctx, px + (Math.abs(yy) > 1 + k - 1 ? -side : 0), wy + yy, k ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.7)'); } }
    if (!lastBox && FRAME % 12 < 6) { const nx = side < 0 ? x + 4 + (FRAME % 24) / 4 : x + 6 - (FRAME % 24) / 4, ny = y - 3 - (FRAME % 12); P(ctx, Math.round(nx), ny, '#ffe14f'); P(ctx, Math.round(nx), ny + 1, '#ffe14f'); P(ctx, Math.round(nx) - 1, ny + 2, '#ffe14f'); P(ctx, Math.round(nx) + 1, ny, '#ffe14f'); }
  };
  one(-1); one(1);
}
function discoStop(msg) { if (!discoOn) return; discoOn = false; discoIdx = -1; stopMusic(); bgMusic(); if (msg) toast(msg); }
function discoNext() {
  const keys = Object.keys(PD_SONGS); discoIdx++;
  if (discoIdx >= keys.length) { discoOn = false; discoIdx = -1; stopMusic(); bgMusic(); toast('🪩 Disco aus'); return; }
  const first = !discoOn; if (first) discoT0 = now(); discoOn = true; const k = keys[discoIdx]; stopMusic(); audio(); discoFun(first ? 8 : 3);
  if (S.settings.mute || S.settings.discoMusic === false) toast(`🪩 Disco! ♪ ${SONGS[k].n} (Disco-Musik ist aus – Einstellungen → Klang)`); else { playMusic(k, true); toast(`🪩 Disco! ♪ ${SONGS[k].n} · START = nächstes Lied · Pixelmonster antippen = aus`); }
  track('disco', {name: SONGS[k].n});
}
const SONG_FOR_TAB = {pet: 'home', quests: 'route', arena: 'battle', shop: 'shop', more: 'home'};
let mus = {song: null, step: 0, next: 0, timer: 0};
function playMusic(name, force) {
  if (mus.song === name && mus.timer) return;
  stopMusic(); if ((!S.settings.music && !force) || S.settings.mute || !audio() || !SONGS[name]) return;
  mus.song = name; mus.step = 0; mus.next = AC.currentTime + 0.05; mus.force = !!force; applyVol();
  const sg = SONGS[name], mel = sg.mel.split(' '), bass = sg.bass.split(' '), har = sg.har ? sg.har.split(' ') : null, dr = sg.drum || '', dur = 60 / sg.bpm / 2;
  const len = k => { let n = 1; while (mel[(k + n) % mel.length] === '-' && n < 8) n++; return n; };
  mus.timer = setInterval(() => {
    if (!AC) return;
    while (mus.next < AC.currentTime + 0.25) {
      const i = mus.step % mel.length, t0 = mus.next - AC.currentTime;
      const f = NOTE(mel[i]); if (f) { const L = len(i); tone(f, dur * L * 0.92, sg.lead || 'p25', t0, musicGain, 0.16, 0, 1); }
      if (har) { const h = NOTE(har[i % har.length]); if (h) tone(h, dur * 0.8, 'p12', t0, musicGain, 0.07); }
      const b = NOTE(bass[i % bass.length]); if (b) tone(b, dur * 0.95, 'triangle', t0, musicGain, 0.34);
      if (dr) { const c = dr[i % dr.length]; if (c === 'x') noiseHat(t0, 0.14, 0.06); else if (c === 'o') noiseHat(t0, 0.07, 0.025); }
      mus.step++; mus.next += dur;
    }
  }, 60);
}
function noiseHat(t0, v = 0.12, d = 0.03) { if (!AC) return; const b = AC.createBuffer(1, Math.max(1, Math.floor(AC.sampleRate * d)), AC.sampleRate); const ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), a = AC.createGain(); s.buffer = b; a.gain.value = v; s.connect(a); a.connect(musicGain); s.start(AC.currentTime + Math.max(0, t0)); }
function stopMusic() { clearInterval(mus.timer); mus.timer = 0; mus.song = null; mus.force = false; if (AC) applyVol(); }
function bgMusic() { if (discoOn && S.ui.tab === 'pet' && S.settings.discoMusic !== false && !S.settings.mute) return; if (!S.settings.music || S.settings.mute) return stopMusic(); const pick = S.settings.song && SONGS[S.settings.song] && (!SONGS[S.settings.song].juke || has('jukebox')) ? S.settings.song : 'auto'; playMusic(pick && pick !== 'auto' ? pick : S.pet && (S.pet.sleeping || S.pet.lightOff) ? 'night' : SONG_FOR_TAB[S.ui.tab] || 'home'); }

