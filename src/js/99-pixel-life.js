/* Pixelmon-Leben (v3.127): zentraler Verhaltens-Controller für Reaktionen und Alltagsszenen im Spiel.
   - EIN Verhalten zur Zeit (Spuren/„lanes“: 3 System > 2 Nutzeraktion > 1 Ereignis/Kontext > 0 Leerlauf).
   - Alte Engine-Animationen (anim = {type}) werden beim ersten Frame auf die neuen Pixel-FX-Reaktionen umgeleitet (lifeUpgrade).
   - Eigenständiger Takt (lifeTick) startet Leerlauf-Reaktionen und kontextbezogene Alltagsszenen.
   - Neige-Physik je Verhalten: 'yield' (Neigen bricht ab), 'hold' (hält kurz fest, dann Abbruch), 'lock' (ignoriert Neigen).
   - Sound: zeitlich geplante Geräusche je Verhalten, ein Kanal, Umgebungsgeräusche pausieren solange.
   Konzept und Tabellen: README.md → „Pixelmon-Leben“. DEV-Teststart (source 'dev') bleibt getrennt und wird hier nie automatisch ausgelöst. */

/* Alte Engine-Typ → Auslöser im Katalog (die Auswahl trifft pfxPick über trigger/weight/priority). */
const LIFE_LEGACY = {
  happy: 'joy', pet: 'pet_tap', quest: 'quest_done', look: 'curious', no: 'declined', laugh: 'laugh',
  grumble: 'grumble', hop: 'hop', wave: 'greeting', yawn: 'tired', stretch: 'woke_up', sneeze: 'sneeze',
  spinjump: 'big_win', rage: 'rage_button', train: 'trained' // v3.142: Training zeigt die neue Hantel-Reaktion
};
/* Diese alten Typen sind System-Abläufe: sie unterbrechen jedes Verhalten und sperren den Takt. */
const LIFE_SYSTEM = ['evolve', 'hatch', 'death', 'shake'];

/* Neige-Verhalten und Sounds je Katalog-ID. Sound-Liste: [Sekunde, Name] – Name aus sfx() (31-audio) oder PS (64). */
const LIFE_META = {
  'rx-freude-huepfen': { tilt: 'yield', snd: [[0, 'happy'], [0.62, 'boing'], [1.22, 'boing']] },
  'rx-freudensprung': { tilt: 'lock', snd: [[0, 'swoosh'], [0.75, 'thump'], [0.8, 'happy']] },
  'rx-lachen': { tilt: 'yield', snd: [[0, 'giggle'], [0.9, 'laugh'], [2.4, 'giggle']] },
  'rx-lachkrampf': { tilt: 'lock', snd: [[0, 'laugh'], [0.9, 'thump'], [1.8, 'giggle'], [3.2, 'giggle']] },
  'rx-erschrecken': { tilt: 'lock', snd: [[0, 'gasp']] },
  'rx-neugierig': { tilt: 'yield', snd: [[0.15, 'hmm'], [1.1, 'hmm']] },
  'rx-schmollen': { tilt: 'yield', snd: [[0, 'grr'], [0.45, 'step'], [0.85, 'step'], [1.25, 'step']] },
  'rx-wutanfall': { tilt: 'lock', snd: [[0, 'grr'], [0.6, 'rage'], [1.6, 'rage'], [2.6, 'rage'], [3.5, 'grr']] },
  'rx-nein': { tilt: 'yield', snd: [[0, 'no']] },
  'rx-ja': { tilt: 'yield', snd: [[0.1, 'yes']] },
  'rx-winken': { tilt: 'yield', snd: [[0.1, 'hi']] },
  'rx-huepfer': { tilt: 'yield', snd: [[0.12, 'boing']] },
  'rx-gaehnen': { tilt: 'yield', snd: [[0, 'wake']] },
  'rx-strecken': { tilt: 'yield', snd: [[0.35, 'stretch']] },
  'rx-niesen': { tilt: 'yield', snd: [[0, 'sneeze']] },
  'rx-training': { tilt: 'yield', snd: [[0.6, 'hit'], [1.2, 'hit'], [1.8, 'hit'], [2.3, 'thump'], [2.7, 'happy']] },
  'fx-zoomies': { tilt: 'lock', snd: [[0, 'step'], [0.3, 'step'], [0.6, 'step'], [1.4, 'step'], [1.7, 'step'], [8.1, 'step'], [8.4, 'step'], [9.0, 'giggle']] },
  'aurora': { tilt: 'lock', snd: [[0.3, 'hmm'], [1.5, 'evolve'], [5.0, 'swoosh'], [5.3, 'bling'], [7.2, 'bling'], [8.9, 'happy']] },
  'starfall': { tilt: 'lock', snd: [[0.3, 'hmm'], [1.0, 'swoosh'], [1.55, 'swoosh'], [2.65, 'swoosh'], [3.75, 'swoosh'], [4.85, 'swoosh'], [6.0, 'swoosh'], [6.95, 'bling'], [7.15, 'happy']] },
  'atomic': { tilt: 'lock', snd: [[0.3, 'hmm'], [0.6, 'call'], [1.0, 'call'], [1.4, 'call'], [1.7, 'zap'], [1.75, 'thunder'], [2.5, 'swoosh'], [3.1, 'hit'], [3.3, 'thunder-far'], [5.1, 'sneeze'], [6.4, 'sneeze'], [8.6, 'drain'], [11.2, 'swoosh'], [11.8, 'bling'], [12.3, 'hmm']] },
  'meteors': { tilt: 'lock', snd: [[0.3, 'hmm'], [1.5, 'swoosh'], [2.0, 'thunder-far'], [2.4, 'swoosh'], [2.9, 'thunder-far'], [3.4, 'swoosh'], [3.9, 'thunder-far'], [4.4, 'swoosh'], [4.9, 'thunder-far'], [5.0, 'swoosh'], [5.5, 'thunder-far'], [6.0, 'swoosh'], [6.5, 'thunder-far'], [6.8, 'swoosh'], [7.3, 'thunder-far'], [7.3, 'swoosh'], [7.8, 'thunder-far'], [8.4, 'swoosh'], [8.9, 'thunder'], [9.9, 'happy']] },
  'slime': { tilt: 'lock', snd: [[0.3, 'hmm'], [1.5, 'blub'], [1.95, 'boing'], [2.4, 'blub'], [2.85, 'boing'], [3.3, 'blub'], [3.75, 'boing'], [4.3, 'swoosh'], [5.0, 'splash'], [5.6, 'squeak'], [6.4, 'blub'], [7.2, 'blub'], [7.9, 'swoosh'], [8.4, 'splash'], [9.2, 'blub'], [9.8, 'happy']] },
  'garden': { tilt: 'lock', snd: [[0.85, 'boing'], [1.2, 'swoosh'], [2.6, 'swoosh'], [4.4, 'bling'], [5.0, 'giggle'], [6.0, 'bling'], [7.4, 'giggle'], [9.0, 'happy']] },
  'fx-tv': { tilt: 'lock', snd: null }, // Klick/Einschalten/Rauschen/Ausschalten erzeugt der Effekt selbst (pfxTvSnd/pfxTvHum)
  'power': { tilt: 'lock', snd: [[1.0, 'sizzle'], [2.3, 'zap'], [3.2, 'sizzle'], [3.9, 'zap'], [4.5, 'zap'], [5.0, 'sizzle'], [5.5, 'zap'], [5.8, 'zap'], [6.1, 'sizzle'], [6.64, 'crack'], [6.7, 'hit'], [6.78, 'gasp'], [6.9, 'boing'], [9.6, 'swoosh'], [11.3, 'hmm']] },
  'illuminati': { tilt: 'lock', snd: [[0.3, 'hmm'], [0.5, 'swoosh'], [1.9, 'zap'], [3.0, 'evolve'], [3.9, 'bling'], [6.0, 'zap'], [6.15, 'zap'], [7.6, 'bling'], [11.7, 'swoosh'], [14.4, 'gasp'], [16.4, 'swoosh'], [16.53, 'swoosh'], [16.66, 'swoosh'], [17.9, 'crack'], [19.0, 'happy'], [20.0, 'hmm']] },
  'wurm': { tilt: 'lock', snd: [[0.6, 'hmm'], [1.3, 'crunch'], [2.4, 'crunch'], [3.5, 'crunch'], [4.7, 'zap'], [5.0, 'zap'], [5.35, 'zap'], [6.5, 'grr'], [6.9, 'shatter'], [7.8, 'crunch'], [9.2, 'crunch'], [10.6, 'zap'], [11.8, 'crunch'], [13.2, 'crunch'], [15.1, 'burp'], [17.7, 'hmm'], [32.8, 'hmm'], [37.6, 'grr'], [38.9, 'crunch'], [39.4, 'gasp']] },
  'monster': { tilt: 'lock', snd: [[0.3, 'hmm'], [1.25, 'swoosh'], [1.55, 'swoosh'], [1.9, 'squeak'], [3.6, 'clink'], [4.0, 'clink'], [4.6, 'clink'], [5.0, 'clink'], [5.05, 'crack'], [5.7, 'gasp'], [6.3, 'rage'], [6.4, 'crack'], [7.8, 'swoosh'], [8.4, 'bling'], [9.3, 'laugh']] },
  'chickens': { tilt: 'lock', snd: [[0.3, 'hmm'], [1.3, 'cluck'], [1.7, 'cluck'], [2.2, 'cackle'], [2.9, 'cluck'], [3.6, 'cackle'], [4.4, 'honk'], [4.9, 'cackle'], [5.6, 'swoosh'], [6.0, 'thump'], [6.6, 'thump'], [7.2, 'thump'], [7.8, 'thump'], [8.4, 'cluck'], [9.0, 'cackle'], [9.4, 'splash'], [10.0, 'happy']] },
  'glitch': { tilt: 'lock', snd: [[0.5, 'zap'], [1.5, 'zap'], [2.4, 'zap'], [3.3, 'zap'], [4.0, 'zap'], [4.7, 'zap'], [5.4, 'bsod'], [6.4, 'evolve'], [7.7, 'bling'], [7.9, 'happy']] },
  'ufo': { tilt: 'lock', snd: [[0.3, 'hmm'], [0.9, 'swoosh'], [2.6, 'evolve'], [3.4, 'zap'], [4.8, 'zap'], [6.0, 'zap'], [7.0, 'bling'], [7.4, 'happy'], [8.0, 'swoosh']] },
  'fx-gewitter': { tilt: 'lock', snd: [[1.4, 'rain'], [2.7, 'rain'], [3.9, 'thunder-far'], [4.5, 'rain'], [5.2, 'zap'], [5.75, 'thunder'], [6.5, 'rain'], [7.0, 'zap'], [7.25, 'thunder'], [8.6, 'zap'], [8.68, 'thunder'], [9.6, 'rain'], [10.4, 'bling'], [11.0, 'happy']] },
  'fx-flut': { tilt: 'lock', snd: [[0.2, 'rain'], [1.2, 'splash'], [2.4, 'rain'], [4.0, 'rain'], [6.2, 'blub'], [13.4, 'wee'], [15.0, 'drain'], [16.7, 'splash']] }, // Neigen bewegt nur das Wasser
  'fx-spiegel': { tilt: 'lock', snd: [[1.1, 'squeak'], [1.8, 'squeak'], [2.5, 'squeak'], [3.1, 'hmm'], [4.3, 'drum'], [5.6, 'swoosh'], [5.8, 'fanfare'], [7.0, 'happy'], [11.8, 'swoosh'], [12.6, 'squeak'], [13.3, 'squeak']] },
  'fx-glasbruch': { tilt: 'lock', snd: [[0.5, 'swoosh']] }, // Schläge/Risse/Zerspringen klingen ereignisgesteuert (clink, crack, shatter)
  'fx-knabbern': { tilt: 'lock', snd: [[0, 'swoosh']] }, // Bisse/Durchbruch/Heilen klingen ereignisgesteuert (sfx crunch/hit/chest)
  'ax-gute-nacht': { tilt: 'hold', snd: [[0, 'zz'], [1.2, 'wake'], [5.5, 'snore']] },
  'ax-aufwachen': { tilt: 'hold', snd: [[0, 'clock'], [1.1, 'clock'], [2.2, 'hit'], [3.5, 'wake'], [6.2, 'boing'], [6.8, 'boing'], [7.4, 'boing']] },
  'ax-fruehstueck': { tilt: 'hold', snd: [[1.0, 'eat'], [5.0, 'drink']] },
  'ax-zaehneputzen': { tilt: 'hold', snd: [[0.8, 'scrub'], [2.0, 'scrub'], [3.2, 'scrub'], [4.4, 'scrub'], [6.6, 'splash'], [8.4, 'bling']] },
  'ax-kaffeepause': { tilt: 'hold', snd: [[2.0, 'drink'], [6.0, 'giggle']] },
  'ax-duschen': { tilt: 'hold', snd: [[0, 'splash'], [1.0, 'rain'], [2.8, 'scrub'], [4.0, 'scrub'], [5.6, 'rain'], [7.8, 'splash']] },
  'ax-lesestunde': { tilt: 'hold', snd: [[2.6, 'page'], [5.2, 'page'], [7.4, 'yes']] },
  'ax-fitness': { tilt: 'hold', snd: [[1.0, 'hit'], [2.6, 'hit'], [4.2, 'hit'], [5.8, 'hit'], [8.0, 'fanfare']] },
  'ax-tanzpause': { tilt: 'hold', snd: [[0, 'beat'], [2.3, 'beat'], [4.6, 'beat'], [7.0, 'fanfare']] },
  'ax-regentag': { tilt: 'hold', snd: [[0, 'rain'], [2.2, 'rain'], [4.4, 'rain'], [6.4, 'splash'], [7.4, 'splash']] },
  'ax-zocken': { tilt: 'hold', snd: [[1.0, 'coin'], [2.6, 'coin'], [4.4, 'no'], [6.2, 'coin'], [8.2, 'fanfare']] },
  'ax-kochen': { tilt: 'hold', snd: [[0.8, 'sizzle'], [3.0, 'sizzle'], [4.6, 'swoosh'], [7.6, 'bling']] }
};

const LIFE_CFG = {
  idleGap: [14, 35],          // Sekunden zwischen Leerlauf-Reaktionen
  sceneGap: 6 * 60,           // mind. Sekunden zwischen automatischen Alltagsszenen
  sceneRepeat: 45 * 60,       // dieselbe Szene frühestens wieder nach … Sekunden
  sceneChance: 0.35,          // Chance je Prüfung (alle ~60 s), wenn eine Szene passt
  inputQuiet: 4,              // nach einer Berührung so lange nichts Automatisches starten
  holdTilt: 1.6,              // 'hold': so lange Neigen wird ausgehalten, dann Abbruch + Schmollen
  freshMs: 600                // alte anim nur umleiten, wenn sie gerade erst gesetzt wurde
};

/* Unruhig-Modus (v3.237, Wunsch von Andi): S.settings.restless – das Pixelmon ist hektischer. Mehr Leerlauf-Reaktionen, Alltagsszenen,
   Zufalls-Animationen und Sprechblasen (Takt ÷ RESTLESS.k), schnellerer Render-Takt (FRAME-Bewegung), schnellere Reaktionen (Zeit × speed),
   flotterer Spaziergang. Große Display-Effekte laufen im normalen Tempo (Sounds/Gehäuse-Ebene bleiben im Takt). Schalter: Einstellungen → Pixelmonster. */
const RESTLESS = { k: 2.5, renderMs: 70, speed: 1.6, walk: 1.8 };
function restlessOn() { return !!(S && S.settings && S.settings.restless === true && lifeOn()); }
function restlessK() { return restlessOn() ? RESTLESS.k : 1; }
function renderMs() { return restlessOn() ? RESTLESS.renderMs : 120; }
const _life = { lane: -1, item: null, lastEnd: 0, nextIdle: 0, nextSceneCheck: 0, lastScene: 0, sceneAt: {}, input: 0, hidden: 0, tiltHeld: 0, timers: [], booted: false };

function lifeOn() { return !!(S && S.settings && S.settings.life !== false); }
/* v3.267: Pixelmon ist draußen (Magischer Port) → in der Pixel-Welt passiert NICHTS (keine Besuche, Szenen, Reaktionen, Sprüche, Reiter-Animationen). Eine Stelle für alle Auslöser. */
function pixelWorldPaused() { return !!(S && S.walk); }   // Funktion (hochgezogen): boot() läuft schon vor Datei 99
function lifeItem(id) { return typeof devPixelContentById === 'function' ? devPixelContentById(id) : null; }
function lifeItemByHandler(h) { return DEV_PIXEL_CONTENT.find(it => it.handler === h && it.runner === 'pfx') || null; }
function lifeMeta(id) { return LIFE_META[id] || { tilt: 'yield', snd: null }; }

/* Läuft gerade etwas, das kein Pixelmon-Verhalten verträgt? (unabhängig von _pfx selbst) */
function lifeBusy() {
  if (typeof screenCovered === 'function' && screenCovered()) return true;                     // v3.257: Retro-PC/verborgen – nichts im Hintergrund
  if (S && S.walk) return true;                                                              // Magischer Port (v3.172): Pixelmon ist draußen, keine Zimmer-Reaktionen
  if (typeof sceneActive === 'function' && sceneActive()) return true;                       // alte Tagesszenen (62)
  if (typeof discoOn !== 'undefined' && discoOn) return true;
  if (typeof bsodOn !== 'undefined' && bsodOn) return true;
  if (typeof _dance !== 'undefined' && _dance) return true;                                   // Tanz-Choreografie (74)
  if (typeof devAnyAnimationActive === 'function' && devAnyAnimationActive()) return true; // Display-Effekte
  if (anim && LIFE_SYSTEM.includes(anim.type)) return true;
  if (typeof vrHigher === 'function' && vrHigher('effect', ['window', 'intro', 'bubble'])) return true; // v3.189 Vorrang-Regel (39-vorrang.js): Pixel-Update, Polaroid … gehen vor
  return false;
}

/* ---------- Start / Ende ---------- */
/* item = Katalogeintrag, lane = Spur. Gibt true zurück, wenn das Verhalten jetzt läuft. */
function lifeStart(item, lane, opts = {}) {
  if (!item || !lifeOn() || !pfxCanRun() || lifeBusy()) return false;
  if (_pfx) {
    if (_pfx.source === 'dev') return false;                     // manueller Test hat Vorrang
    const userSwap = lane === 2 && _life.lane === 2;             // neueste Nutzeraktion gewinnt
    if (!(lane > _life.lane || userSwap)) return false;          // gleich/niedriger: verwerfen statt stapeln
    pfxEnd('interrupt');
  }
  if (item.runner === 'anim') { anim = { type: item.handler, t0: now(), idle: true, _lv: 1 }; lifeMark(item, lane); _life.lane = -1; return true; }
  if (item.runner !== 'pfx' || !PFX_DEFS[item.handler]) return false;
  _life.quietFirst = !!opts.quietFirst; _life.startLane = lane;
  if (!pfxStart(item.handler, { source: 'game', speed: item.kind === 'reaction' && restlessOn() ? RESTLESS.speed : 1 })) { _life.quietFirst = false; return false; }
  _pfx.lifeId = item.id; _pfx.lane = lane;
  _life.lane = lane; _life.item = item; _life.tiltHeld = 0;
  lifeMark(item, lane);
  return true;
}
function lifeMark(item, lane) {
  _life.lastPick = item.id;
  if (typeof pfxMarkPlayed === 'function') pfxMarkPlayed(item.id);
  if (item.kind === 'animation') { _life.lastScene = Date.now(); _life.sceneAt[item.id] = Date.now(); }
  if (typeof track === 'function' && lane < 2) { try { track('life', { id: item.id }); } catch (e) { logErr('life:track', e); } }
}
/* aus pfxEnd(): Zustand zurücksetzen, Sounds stoppen */
function lifeEnded(st, reason) {
  lifeSoundStop(st);
  if (st.source !== 'game') return;
  _life.lane = -1; _life.item = null; _life.lastEnd = Date.now(); _life.tiltHeld = 0;
  if (_life.nextIdle < Date.now() + 8000) _life.nextIdle = Date.now() + rint(LIFE_CFG.idleGap[0], LIFE_CFG.idleGap[1]) * 1000 / restlessK();
}

/* Auslöser → passender Eintrag: gewichtete Zufallswahl über alle passenden Einträge (pfx + Engine).
   Nutzeraktionen (lane 2) ignorieren den Cooldown – auf eine Berührung reagiert das Pixelmon immer. */
function lifePick(trigger, kind, lane = 1) {
  const t = Date.now();
  const list = DEV_PIXEL_CONTENT.filter(x => (x.runner === 'anim' || (x.runner === 'pfx' && PFX_DEFS[x.handler])) && (!kind || x.kind === kind) &&
    (x.trigger || []).includes(trigger) && (lane >= 2 || (_pfxCooldown[x.id] || 0) <= t));
  if (!list.length) return null;
  if (list.length > 1 && lane < 2) { const i = list.findIndex(x => x.id === _life.lastPick); if (i >= 0) list.splice(i, 1); } // v3.191 Abwechslung: nicht zweimal dieselbe automatische Reaktion hintereinander
  let r = Math.random() * list.reduce((sum, x) => sum + (x.weight || 1), 0);
  for (const x of list) { r -= x.weight || 1; if (r <= 0) return x; }
  return list[list.length - 1];
}
/* Öffentlicher Einstieg für Spielereignisse: lifeEvent('quest_done', 2) */
function lifeEvent(trigger, lane = 1, kind = null) {
  try { const it = lifePick(trigger, kind, lane); return it ? lifeStart(it, lane) : false; }
  catch (e) { logErr('life:event:' + trigger, e); return false; }
}

/* ---------- Umleitung alter Engine-Animationen (Aufruf aus render(), vor der anim-Auswertung) ---------- */
function lifeUpgrade() {
  if (!anim || anim._lv) return; anim._lv = 1;
  if (!lifeOn() || anim.dance) return;
  const type = anim.type;
  if (LIFE_SYSTEM.includes(type)) { if (_pfx && _pfx.source === 'game') pfxEnd('interrupt'); return; }
  const trig = LIFE_LEGACY[type];
  if (!trig) { if (_pfx && _pfx.source === 'game' && !anim.idle) pfxEnd('interrupt'); return; } // z. B. Fressen, Training: Nutzeraktion gewinnt, alte Animation läuft
  if (now() - anim.t0 > LIFE_CFG.freshMs || lifeBusy() || !pfxCanRun()) return;              // Fallback: alte Animation
  const lane = anim.idle && type !== 'rage' ? 1 : 2, it = lifePick(trig, 'reaction', lane);
  if (!it || it.runner !== 'pfx') return;
  const keep = anim; anim = null;
  if (!lifeStart(it, lane, { quietFirst: true })) { if (!_pfx) anim = keep; }                 // abgelehnt: alte bleibt (außer es läuft schon etwas Neues)
}

/* v3.159: Reaktion auf starkes Neigen (tilt_hard) bzw. Anstoßen an die Wand (tilt_wall). Ist „Lebendigkeit“/Leben aus, gilt das alte Verhalten (false).
   Reaktion, die so gestartet wurde, lässt sich vom weiter geneigten Handy nicht sofort wieder wegschieben (tiltLock). */
function lifeTiltReact(trigger) {
  if (!lifeOn()) return false;
  const ok = lifeEvent(trigger, 1, 'reaction');
  if (ok && _pfx && _pfx.lane === 1) _pfx.tiltLock = true;
  return true; // Auslöser gehört dem Leben-Controller: Cooldown/Belegung entscheiden, kein Ersatz durch die alte Animation
}
/* ---------- Neige-Physik ---------- Aufruf aus der Neige-Bedingung in render(): true = Neigen darf das Monster bewegen */
function lifeTiltAllows() {
  if (!_pfx) return true;
  if (_pfx.source === 'dev') return false;                          // DEV-Test: nie durch Neigen stören
  if (_pfx.tiltLock) return false;                                  // v3.159: durch Neigen ausgelöst → läuft zu Ende
  const mode = lifeMeta(_pfx.lifeId).tilt;
  if (mode === 'lock') return false;
  if (mode === 'yield') { pfxEnd('tilt'); return true; }
  _life.tiltHeld += renderMs() / 1000;                              // 'hold': in Sekunden (Render-Takt 120 ms, im Unruhig-Modus kürzer, 90-loop-boot.js)
  if (_life.tiltHeld < LIFE_CFG.holdTilt) return false;
  pfxEnd('tilt'); setTimeout(() => lifeEvent('grumble', 1, 'reaction'), 250); return true;
}

/* ---------- Sound ---------- */
const LIFE_PS = ['giggle', 'thump', 'wake', 'sneeze', 'drink', 'snore', 'splash', 'bling', 'rain', 'step', 'scrub', 'eat']; // Pixelmon-Geräusche aus 64 (PS), Rest über sfx()
function lifeSnd(name) {
  try {
    if (!S.settings.sound || S.settings.mute || document.hidden) return;
    if (typeof soundQuiet === 'function' && soundQuiet()) return; // v3.180 Ruhezone: Pixelmon-Leben stumm
    if (LIFE_PS.includes(name) && typeof PS !== 'undefined' && PS[name]) { audio(); _psLevel = (typeof PS_LEVEL !== 'undefined' && PS_LEVEL[name]) || 1; try { PS[name](); } finally { _psLevel = 1; } _sndLast = Date.now(); return; }
    sfx(name);
  } catch (e) { logErr('life:snd:' + name, e); }
}
/* aus pfxStart(): Geräusche des Verhaltens planen (ersetzt def.sound, falls LIFE_META eine Liste hat) */
function pfxSound(st) {
  const item = lifeItemByHandler(st.id) || {};
  const list = (LIFE_META[item.id] || {}).snd;
  const quiet = st.source === 'game' && _life.quietFirst && Date.now() - _sndLast < 250; _life.quietFirst = false;
  st.sndTimers = [];
  let list2 = list; if (list2 && st.source === 'game' && _life.startLane === 0) list2 = list2.slice(0, 1); // Leerlauf: nur ein leiser Ton, kein Dauergepiepse
  if (!list2) { if (st.def.sound && !quiet) sfx(st.def.sound); return; }
  list2.forEach(([t, n], i) => {
    if (i === 0 && t === 0 && quiet) return;                        // Aufrufer hat schon einen Sound gespielt
    if (t === 0) lifeSnd(n); else st.sndTimers.push(setTimeout(() => { if (_pfx === st) lifeSnd(n); }, t * 1000 / (st.speed || 1)));
  });
}
function lifeSoundStop(st) { (st && st.sndTimers || []).forEach(clearTimeout); if (st) st.sndTimers = []; }
/* Umgebungsgeräusche (Fliegen, Schnarchen, Regen, Schritte) schweigen, solange ein Verhalten läuft oder gerade ein Effekt kam */
function lifeQuiet() { return !!_pfx || Date.now() - _sndLast < 700 || !!(anim && !anim.idle); }

/* ---------- Eigenständiger Takt ---------- */
function lifeDayPart() {
  const h = new Date().getHours(), bed = +S.settings.bed || 22, wake = +S.settings.wake || 7;
  const rel = x => (h - x + 24) % 24;
  if (rel(bed - 1) === 0) return 'bedtime';
  if (rel(wake) < 3) return 'morning';
  if (h >= 13 && h < 17) return 'afternoon';
  if (rel(bed - 4) < 3) return 'evening';
  return 'day';
}
/* Kontext-Auslöser für Alltagsszenen, wichtigste zuerst */
function lifeContext(p) {
  const out = [], st = p.st || {};
  if (st.hygiene < 40) out.push('hygiene_low');
  if (st.energy < 35) out.push('low_energy');
  if (st.fun < 35) out.push('fun_low');
  const wk = typeof wxKind === 'function' ? wxKind() : null;
  if (wk && ['drizzle', 'rain', 'storm'].includes(wk)) out.push('weather_rain');
  if (S.settings.music && !S.settings.mute && typeof mus !== 'undefined' && mus.timer) out.push('music');
  const dp = lifeDayPart(); if (dp !== 'day') out.push(dp);
  const wd = new Date().getDay();                                       // v3.191 Wochentag: Montagmorgen Kaffee, Freitagabend Tanz, Wochenende Freizeit
  if (wd === 1 && dp === 'morning') out.push('monday'); else if (wd === 5 && dp === 'evening') out.push('friday'); else if (wd === 0 || wd === 6) out.push('weekend');
  if ((S.foes || []).some(f => !f.addict && !f.defeated && f.hp > 0)) out.push('foe_active'); // offener Gegner: das Pixelmon trainiert
  if (Date.now() - _life.input > 120000) out.push('idle_long');
  return out;
}
function lifeTick() {
  try {
    if (!lifeOn() || document.hidden || !pfxCanRun() || _pfx || anim || lifeBusy()) return;
    const p = S.pet, t = Date.now();
    if ($('#mod')) return;
    if (t - _life.input < LIFE_CFG.inputQuiet * 1000 / restlessK()) return;
    if (typeof _tilt !== 'undefined' && Math.abs(_tilt.g) > 12 && now() - _tilt.t < 1500) return;
    if (p.sick) return;                                               // krank: kein Herumalbern (Zittern + Husten laufen weiter)
    if (typeof _scn !== 'undefined' && _scn.t0 && now() - _scn.t0 < 20000) return; // direkt nach alter Tagesszene Ruhe
    // 1) Alltagsszene, wenn der Kontext passt
    if (t >= _life.nextSceneCheck) {
      _life.nextSceneCheck = t + 60000 / restlessK();
      if (t - _life.lastScene > LIFE_CFG.sceneGap * 1000 / restlessK() && !(typeof _say !== 'undefined' && _say.until > now()) && Math.random() < Math.min(.8, LIFE_CFG.sceneChance * (restlessOn() ? 1.6 : 1))) {
        for (const trig of lifeContext(p)) {
          const cand = DEV_PIXEL_CONTENT.filter(x => x.kind === 'animation' && x.runner === 'pfx' && PFX_DEFS[x.handler] && (x.trigger || []).includes(trig) && t - (_life.sceneAt[x.id] || 0) > LIFE_CFG.sceneRepeat * 1000 / restlessK());
          if (cand.length && lifeStart(pick(cand), 1)) return;
        }
      }
    }
    // 2) Leerlauf-Reaktion
    if (!_life.nextIdle) _life.nextIdle = t + rint(8, 15) * 1000 / restlessK();
    if (t < _life.nextIdle) return;
    _life.nextIdle = t + rint(LIFE_CFG.idleGap[0], LIFE_CFG.idleGap[1]) * 1000 / restlessK();
    const dp = lifeDayPart();
    const trig = (p.st && p.st.energy < 35) || dp === 'bedtime' ? pick(['tired', 'idle']) : dp === 'evening' && Math.random() < .3 ? 'tired' : 'idle';
    if (Math.random() < (restlessOn() ? 0.45 : 0.25)) { // kleine alte Gesten + gelernte Tricks bleiben Teil des Alltags
      const pool = ['look', 'look', 'wave', ...(typeof trickIdlePool === 'function' ? trickIdlePool(p) : [])];
      const musicOn = S.settings.music && !S.settings.mute && typeof mus !== 'undefined' && mus.timer;
      if (musicOn) pool.push('dance', 'dance');
      anim = { type: pick(pool), t0: now(), idle: true, _lv: 1 }; return;
    }
    lifeEvent(trig, 0, 'reaction');
  } catch (e) { logErr('life:tick', e); }
}
setInterval(lifeTick, 3000);
document.addEventListener('pointerdown', () => { _life.input = Date.now(); }, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { _life.hidden = Date.now(); return; }
  if (_life.hidden && Date.now() - _life.hidden > 3 * 60000) setTimeout(() => lifeEvent('app_return', 1, 'reaction'), 1200);
  _life.hidden = 0;
});
function lifeGreet() { setTimeout(() => { if (!_life.booted) { _life.booted = true; lifeEvent('app_open', 1, 'reaction'); } }, 2600); }
/* Der erste Start läuft meist synchron in 90-loop-boot.js, also bevor diese Datei geladen ist → dann direkt begrüßen. */
if (typeof APP_READY !== 'undefined' && APP_READY) lifeGreet(); else hooks.after('boot', lifeGreet);
