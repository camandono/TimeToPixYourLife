/* ================= WELT-AUSFLUG „MAGISCHER PORT“ (v3.172 Prototyp, v3.177 „Leben draußen“) =================
   Ausflug-Variante ohne Reise: Im Zimmer erscheint ein Magischer Port nach draußen. Das Pixelmon öffnet sie, geht hinaus und
   läuft als kleine Figur über die ECHTE Oberfläche (Konsole, Tasten, Panels, Tab-Leiste) – bis die Tür per Knopf im Zimmer
   geschlossen wird oder nach WALK_CFG.dur (10 Min.) von selbst. Dann kommt es durch die Tür zurück.
   - Spielstand: S.walk = {start, dur} (null = kein Spaziergang). Laufzeit-Zustand steht nur in _wk (nicht gespeichert).
   - Phasen: door (Tür erscheint/öffnet) → go (Pixelmon geht zur Tür) → out (Overlay-Figur streift herum) → back (springt zur Tür)
             → enter (kommt ins Zimmer) → shut (Tür schließt) → fertig. Zimmer-Phasen zeichnet walkRoomTick() im LCD, „out/back“ das Overlay.
   - DEV-/Display-Animationen ruhen währenddessen (pfxCanRun, lifeBusy, devCrazyStart, checkBsod). Draußen laufen NUR die
     Beschäftigungen aus WALK_ACTS (feste Liste, nicht „alles außer …“).
   - v3.177: Stehpunkte mit Typ (WALK_SPOTS), Tabu-Bereiche (WALK_TABU: Eingaben, Abhak-Knöpfe, Tastatur), weicht dem Finger aus,
     reagiert auf abgehakte Quests (walkCheer) und schnelles Scrollen, setzt sich auf offene Fenster. Figur ist NICHT antippbar
     (fängt keine Berührung ab). Stumm in der Ruhezone (Quest-Reiter, Eingabefenster).
   - v3.178: Alltagsszenen auch draußen (WALK_SCENES, eigene 80×64-Fläche um die Figur; Fenster/Fallen bricht sie ab, Requisiten
     verschwinden) · Fenster trägt die Figur mit hoch (sie bleibt stehen, bis die Kante sie erreicht – nie dahinter) · Enterhaken:
     zu hohe Ebenen (über WALK_CFG.jumpUp) erklimmt sie mit Seil und Haken (Zustand 'rope', auch auf dem Heimweg zur Tür).
   - v3.179: Golf als Beschäftigung (Zustand 'golf'): 5 Löcher (v3.227: echte Löcher in der Oberfläche, `walkHoleDraw`; 4 Randbereiche zufällig + Mitte), Figur läuft
     kreuz und quer (nicht an Flächen gebunden), schlägt, locht ein; danach zurück auf eine Fläche. Fenster/Heimweg beenden es.
   - v3.179: DEV-Pult-Reiter „Draußen“ (walkDevList/walkDevGo): jede Beschäftigung einzeln startbar, Tür auf/zu.
   Doku: docs/12-welt-ausflug.md, Konzept docs/13-konzept-naechste-features.md (C) */
const WALK_CFG = { dur: 10 * 60000, roomSpeed: 22, speed: 52, jumpUp: 120, gap: 80, warnMs: 60000, dodgeR: 70, dodgeMs: 700, holdPx: 14, grabMs: 380, grabSlop: 9, grabPad: 14, throwMin: 260, throwMax: 1500, bounceMin: 380, bounceK: .34, slideMin: 40, slideDecay: 3.2, slideFall: 130, sndMs: 1500, ropeUp: 360, ropeUpHome: 640, ropeGap: 40, ropeSpeed: 190, ropeChance: .3, ropeChanceHome: .5,
  springGap: 230, springUp: 420, springChance: .35, chuteMin: 170, chuteChance: .8, chuteSpeed: 115,   // v3.231 Sprungfeder & Fallschirm
  golfHoles: 5, golfSpeed: 80, golfGapMs: 4 * 60000, golfMinDist: 140, golfAlpha: .45,
  ambMin: 25000, ambMax: 60000,   // v3.197 Umgebungsgeräusche draußen: Abstand (ms)
  zapGapMs: 3 * 60000, zapMinDist: 150, zapSize: .8,
  g: 1100, step: 1 / 120, accel: 260, decel: 320, crouch: .11, turnMs: 150 };   // v3.243 Physik: Schwerkraft, fester Rechenschritt, Anlaufen/Bremsen, Absprung-Hocke, Umdrehen vor dem Loslaufen   // v3.195 Gegner-Alarm: Abstand zwischen zwei Alarmen, Mindestabstand zur Figur, Größe (× Figur-Maßstab)
const WALK_DOOR = { x: 61, y: 25, w: 16, h: 31 };   // Tür im Zimmer (LCD-Pixel, rechte Wand, steht auf GROUND) – v3.185 größer, deckt den Schrank ab
const WALK_BTN = { x: 33, y: 22, w: 15, h: 16 };   // v3.362 (Sammelauftrag I2): Schild mitten im Display statt Sanduhr neben dem Port;      // v3.227: Sanduhr an der Wand links neben der Tür = Zurückrufen (zeigt die Restzeit); Tür antippen geht auch
const WALK_GLYPH = ['#####', '#...#', '#..##', '#...#', '#####'];
// Stehpunkte: [Selektor, Typ, Merkmal]. Typ: boden (breit: laufen, Kante, Pause) · sockel (klein: draufstellen, umschauen)
// · aussicht (oben an der Konsole: in die Ferne schauen) · versteck (Tab-Leiste: abtauchen, rausspitzen) · fenster (offenes Fenster)
const WALK_SPOTS = [
  ['#nav', 'versteck'], ['#nav button', 'sockel'], ['.device', 'aussicht'], ['#lcdslot', 'aussicht'],   ['[data-dp]', 'sockel'], ['.actions .act', 'sockel'], ['.xpgrid .xpbtn', 'sockel'], ['#view .qcard', 'boden', 'quest'],
  ['#view .panel', 'boden'], ['#view .banner', 'boden'], ['#view .btn', 'sockel'],
  // v3.240: mehr Dinge, auf die das Pixelmonster klettern kann (Shop-Karten, Statistik-/Spielkarten, Listeneinträge, Kategorien, Chips, Pillen, Fotos)
  ['#view .shopit', 'boden'], ['#view .stcard', 'boden'], ['#view .gamecard', 'boden'], ['#view .item', 'boden'], ['#view .catsec', 'boden'], ['#view .sthead', 'boden'],
  ['#view .chip', 'sockel'], ['#view .pill', 'sockel'], ['#view .photo', 'aussicht'], ['#view .bigbtn', 'sockel'],
  // v3.241: Fortschrittsbalken (rutschig), Schalter-Zeilen, Werkzeug-Kacheln, Meldungen (Toasts)
  ['#view .xpbar', 'boden'], ['#view .pjbar', 'boden'], ['#view .achbar', 'boden'], ['#view .hbar2 .tb', 'boden'], ['#view .switchrow', 'boden'], ['#view .tool', 'sockel'], ['#toasts .toast', 'sockel'],
  // v3.276 (Andi: „Kacheln bei Mehr werden schlechter erkannt als die Shop-Kacheln“): Mehr-Kacheln, Hauptquartier-Kacheln, Shop-Regale und
  //   ihre Leisten – und zuletzt JEDER sichtbare Knopf im Inhalt (gleiche Elemente werden nur einmal genommen, siehe walkScan)
  ['#view .mt', 'sockel'], ['#view .mhq-t', 'sockel'], ['#view .fsec', 'boden'], ['#view .fhead', 'boden'], ['#view .chipgrid', 'boden'], ['#view button', 'sockel'],
];
const WALK_SEL = WALK_SPOTS.map(x => x[0]); // (alt, für Tests/Kompatibilität)
// Tabu: dort steht/läuft die Figur nie (ihr Körper würde verdecken, was man bedienen will)
const WALK_TABU = 'input, textarea, select, [contenteditable="true"], .qchk, .chk, .counter, #mx';
// v3.241 Materialien: jede Fläche hat ein Material, das Landung, Aufprall und Rutschen bestimmt.
//   gummi – Knöpfe/Chips/Kacheln: federn nach (höherer Rückprall, „boing“, der Knopf gibt sichtbar nach)
//   eis   – Fortschrittsbalken & Co.: rutschig (längeres Rutschen, kann über die Kante rutschen)
//   weich – Karten, Panels, Toasts: schlucken den Aufprall (kein Nachfedern, dumpfer Plumps)
//   hart  – alles andere (Standard)
const WALK_MATS = {
  gummi: 'button, .btn, .bigbtn, .act, .xpbtn, .chip, .pill, .qq, .qhbtn, .qpjbtn, .tool, .switchrow, [data-dp]',
  eis: '.xpbar, .pjbar, .achbar, .tb, .hbar2 .tb, .stkbar, .grprog, .permprog',
  weich: '.qcard, .panel, .banner, .shopit, .stcard, .gamecard, .item, .catsec, .toast, .fsec'
};
const WALK_MAT_CFG = { gummiK: .62, gummiMin: 220, iceDecay: 1.05, iceSlide: 95, iceMin: 18, softK: 0 };
function walkMatOf(el) { try { for (const m of ['eis', 'gummi', 'weich']) if (el.matches(WALK_MATS[m])) return m; } catch (e) { logErr('65:mat', e); } return 'hart'; }
/* v3.242 Ei-Rundung: Das Ei (.device ohne .console) ist oben rund (border-radius 50%/58 %). Früher stand die Figur auf der geraden
   Oberkante des Rahmens – an den Seiten also in der Luft. Jetzt hat die Fläche eine Bogen-Form (q.arc) und walkSY liefert die echte
   Oberfläche an der Stelle x. Nur der mittlere Teil (±lim · Radius) ist begehbar, dort ist die Rundung flach genug. Konsole bleibt eckig. */
function walkArcOf(el, r) { try { if (!el.matches('.device:not(.console)')) return null; } catch (e) { logErr('65:arc', e); return null; } const rx = r.width / 2; return { cx: r.left + rx, rx, ry: r.height * .58, lim: .45 }; }
function walkSY(q, x) { if (!q || !q.arc) return q ? q.y : 0; const d = Math.max(-1, Math.min(1, (x - q.arc.cx) / q.arc.rx)); return q.y + q.arc.ry * (1 - Math.sqrt(1 - d * d)); }
function walkBoing(el, cls) { // Element gibt kurz nach (nur Optik, Klassen-Animation, räumt sich selbst auf)
  if (!el || !el.classList || !el.isConnected) return; cls = cls || 'walkboing'; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  clearTimeout(el._wbt); el._wbt = setTimeout(() => el.classList.remove(cls), 460);
}
// Landung auf Fläche q mit Aufprallgeschwindigkeit vy: Material-Effekt (Geräusch, Optik) – gibt den Rückprallfaktor zurück (0 = kein Rückprall)
function walkLandFx(o, q, vy) {
  if (!q) return WALK_CFG.bounceK; const m = q.mat || 'hart';
  if (m === 'gummi') { if (vy > 90) { walkBoing(q.el, 'walkboing'); walkSnd('boing', true); } return vy > WALK_MAT_CFG.gummiMin ? WALK_MAT_CFG.gummiK : 0; }
  if (m === 'weich') { if (vy > 160) { walkBoing(q.el, 'walkdent'); walkSnd('pet'); } return WALK_MAT_CFG.softK; }
  if (m === 'eis' && vy > 200) walkSnd('swoosh');
  return WALK_CFG.bounceK;
}
// Erlaubte Beschäftigungen draußen (feste Liste). w = Gewicht, dur = Sekunden, bub = Sprechblase,
// typ/tag/minW = Bedingung an den Stehpunkt. Große DEV-/Display-Effekte, Zimmer-Szenen, Polaroid & Co. sind hier bewusst NICHT drin.
const WALK_ACTS = {
  walk: { w: 30 }, hop2: { w: 22 },
  look: { w: 8, dur: 2.4, bub: 'q' }, wave: { w: 6, dur: 2 }, sit: { w: 6, dur: 5 }, yawn: { w: 5, dur: 2.2, bub: 'z' },
  hop: { w: 5, dur: 1.5 }, stretch: { w: 5, dur: 2.2 }, scratch: { w: 4, dur: 1.8 }, whistle: { w: 5, dur: 3.5, bub: 'note' },
  edge: { w: 7, dur: 6, typ: ['boden', 'fenster'], minW: 60 }, butterfly: { w: 4, dur: 5.5, typ: ['boden', 'aussicht'], minW: 50 },
  coffee: { w: 6, dur: 6, minW: 70 }, dance: { w: 5, dur: 5, minW: 70 }, nap: { w: 3, dur: 6, minW: 50 },
  gaze: { w: 12, dur: 3.5, bub: 'dots', typ: ['aussicht'] }, count: { w: 4, dur: 3, bub: 'coin' },
  read: { w: 9, dur: 3, bub: 'excl', tag: 'quest' }, hide: { w: 10, dur: 4, typ: ['versteck'] },
  scene: { w: 12, typ: ['boden'], minW: 110 },   // echte Alltagsszene (WALK_SCENES), Dauer aus der Szene
  golf: { w: 5, typ: ['boden', 'sockel', 'versteck', 'aussicht'] },
  zap: { w: 3, dur: 3.9 },   // v3.195 Gegner-Alarm: ein Arena-Gegner taucht irgendwo auf, das Pixelmonster pustet ihn sofort mit dem Laser weg (WALK_CFG.zapGapMs Abstand)   // Golf: 5 Löcher, Figur läuft frei (WALK_CFG.golfGapMs Abstand)
  cheer: { w: 0, dur: 1.6, bub: 'heart' }, hold: { w: 0, dur: .7 }
};
/* v3.243 EIN Zustands-Übergang: walkSet(o, st, data) räumt alles auf, was zum alten Zustand gehörte (Absichten, Sprung-, Seil-,
   Feder-, Schirm-, Golf-Daten, Rutschen, gedrückte Taste) und setzt dann den neuen. So kann kein vergessenes Feld einen
   widersprüchlichen Zustand hinterlassen. Luft-Zustände lösen die Figur von ihrer Fläche. */
const WALK_AIR = ['jump', 'fall', 'fling', 'held', 'rope', 'spring', 'chute', 'golf', 'chaos', 'bubble'];   // v3.264: 'bubble' = Pixelmonster schwebt in der Rucksack-Blase
function walkSet(o, st, data) {
  o.act = null; o.tx = null; o.after = null; o.afterAct = null; o.afterRope = false; o.afterExtra = null; o.bf = null; o.wv = 0; o.turnUntil = 0;
  if (st !== 'jump') o.j = null; if (st !== 'rope') o.rope = null; if (st !== 'spring') o.spr = null; if (st !== 'chute') o.ch = null;
  if (st !== 'golf' && o.golf) { o.golf = null; o.ball = null; } if (st !== 'stand') o.slide = 0; o.zap = null;
  if (WALK_AIR.includes(st)) { o.plat = null; walkPress(o, null); }
  o.st = st; o.stT = performance.now(); if (data) Object.assign(o, data); return o;
}
// v3.243 Ruhe-Modus: arbeitet der Nutzer gerade (vrUserBusy: Tippen, Scrollen, Eingabefeld, Tastatur), nur diese ruhigen Gesten – kein Herumlaufen
const WALK_CALM = ['look', 'sit', 'yawn', 'stretch', 'gaze', 'read', 'scratch', 'edge'];
const walkBusy = () => typeof vrUserBusy === 'function' && vrUserBusy();
// v3.243 Fenster: auch der INHALT eines offenen Fensters ist begehbar (vorher nur die Oberkante). [Selektor, Typ]
const WALK_MOD_SPOTS = [['.panel', 'boden'], ['.item', 'boden'], ['.qcard', 'boden'], ['.shopit', 'boden'], ['.stcard', 'boden'], ['.gamecard', 'boden'], ['.catsec', 'boden'], ['.fsec', 'boden'], ['.sqmini', 'boden'], ['.favrow', 'boden'], ['.qmorebtn', 'boden'], ['.seg', 'boden'], ['.catgrid', 'boden'],
  ['.btn', 'sockel'], ['.chip', 'sockel'], ['.tool', 'sockel'], ['.bigbtn', 'sockel'], ['.pill', 'sockel']];
// v3.243 Fenster-Art → passende Geste (vorhandene Gesten, nur andere Auswahl). Titel-Muster → [Geste, Sprechblase]
const WALK_MOD_MOOD = [[/Füttern|Kochen|Rucksack|Garten/, 'look', 'heart'], [/Shop|Geld|Schatz|Münz/, 'count', 'coin'], [/Quest|Favorit|Projekt/, 'read', 'excl'],
  [/Statistik|Kalender|Woche|Schritt|Lebens/, 'gaze', 'dots'], [/Erfolg|Sieg|Album|Troph/, 'cheer', 'heart'], [/Einstellung|Gerät|Berechtig|Backup/, 'scratch', 'q'], [/SOS|Schwerer Tag|Atmen|Verlangen/, 'sit', 'heart'], [/Tagebuch|Notiz|Eintrag/, 'read', 'note']];
function walkModMood(title) { const t = String(title || ''); const m = WALK_MOD_MOOD.find(([re]) => re.test(t)); return m ? { act: m[1], bub: m[2] } : null; }
/* v3.244 Gedächtnis + Stimmung (Schritt 7):
   - o.hist = die letzten 6 Aktionen. Was in den letzten 3 vorkam, zählt nur noch ein Viertel, sonst 60 % → weniger „schauen, laufen, schauen“.
   - o.cur (Neugier 0…1): steigt, wenn sich die Seite ändert (anderer Reiter, neues Fenster, neue Quest), klingt in ~40 s ab.
   - o.bore (Langeweile 0…1): wächst langsam, solange nichts passiert; lebhafte Aktionen bauen sie ab.
   Neugier → mehr Umschauen/Lesen/Aussicht/Flächen wechseln; Langeweile → mehr Pfeifen/Tanzen/Hüpfen/Münzen/Mini-Chaos.
   walkWeight ist rein (ohne Zufall/DOM) und wird getestet; der Zufall kommt aus WALK_RND (im Test austauschbar). */
const WALK_CUR_ACTS = ['look', 'read', 'gaze', 'hop2', 'butterfly'], WALK_BORE_ACTS = ['whistle', 'dance', 'hop', 'count', 'chaosmini', 'golf', 'muenzen'];
let WALK_RND = () => Math.random();
function walkWeight(n, base, hist, cur, bore) {
  let w = base; const i = (hist || []).lastIndexOf(n), back = i < 0 ? 99 : hist.length - 1 - i;
  if (n !== 'walk') w *= back < 3 ? .25 : back < 6 ? .6 : 1;
  if (WALK_CUR_ACTS.includes(n)) w *= 1 + 1.4 * (cur || 0);
  if (WALK_BORE_ACTS.includes(n)) w *= 1 + 1.6 * (bore || 0);
  if ((n === 'rope' || n === 'hop2') && typeof has === 'function' && has('kletterseil')) w *= 1.8; /* v3.252: Kletterseil */
  return w;
}
function walkPickW(opts, rnd = WALK_RND) { const sum = opts.reduce((s2, x) => s2 + x[1], 0); let r = rnd() * sum; for (const [id, wt] of opts) { if ((r -= wt) <= 0) return id; } return opts.length ? opts[opts.length - 1][0] : null; }
function walkMoodTick(o, ts) { // Neugier klingt ab, Langeweile wächst (pro Nachdenken aufgerufen)
  const dt = Math.min(5, (ts - (o.moodT == null ? ts : o.moodT)) / 1000); o.moodT = ts; o.cur = Math.max(0, (o.cur || 0) - dt / 40); o.bore = Math.min(1, (o.bore || 0) + dt / 90);
}
// Alltagsszenen, die draußen laufen dürfen (Pixel-FX-Handler aus 99-dev-pixel-scenes.js). Nur Szenen, die um die Figur herum
// bleiben – keine, die das ganze Display einfärben (Nacht, Disco, Regen …), die sähen draußen wie ein Kasten aus.
const WALK_SCENES = ['wake', 'breakfast', 'teeth', 'coffee', 'shower', 'reading', 'fitness', 'cooking']; // gemessen v3.178: sleep, dance, rain, gaming färben das ganze Display → nur im Zimmer
const WALK_BUB = { heart: ['.#.#.', '#####', '#####', '.###.', '..#..'], note: ['..###', '..#.#', '..#..', '###..', '###..'], q: ['.###.', '#...#', '..##.', '.....', '..#..'], z: ['####.', '...#.', '..#..', '.#...', '####.'],
  dots: ['.....', '.....', '.....', '.....', '#.#.#'], coin: ['.###.', '##.##', '#.#.#', '##.##', '.###.'], excl: ['..#..', '..#..', '..#..', '.....', '..#..'] };
const WALK_BUBC = { heart: '#ff3d6d', note: '#5ce1e6', q: '#ffe14f', z: '#b8b8ff', dots: '#ffffff', coin: '#ffcf3f', excl: '#ff8fc7' };
let _wk = null;

const walkRem = () => S.walk ? S.walk.start + S.walk.dur - now() : 0;
const walkSay = t => `${esc((S.pet && S.pet.name) || 'Dein Pixelmonster')} ${t}`;

/* ---------- Start / Ende ---------- */
function walkStart() {
  const p = S.pet;
  if (S.walk || !needAlive()) return;
  if (typeof pxySwitching === 'function' && pxySwitching()) return;   // v3.364: während die PXY wechselt, bleibt der Port zu
  if (p.sleeping || p.lightOff) { sfx('no'); return toast('Psst … ' + esc(p.name || 'dein Pixelmonster') + ' schläft. Der Magische Port geht erst, wenn es wieder wach ist.'); }   // v3.266: gar nicht erst öffnen
  if (!portalUnlocked()) { sfx('no'); return toast('🔒 Der Magische Port öffnet sich erst mit dem zweiten Pixel-Update (Gerät & Design → Pixel-Update).'); }   // v3.257
  if (S.focus || S.petPause) { sfx('no'); return toast('Gerade nicht möglich – erst Fokus bzw. Pause beenden.'); }
  const here = S.ui.tab === 'pet' && !!lcd && lcd.isConnected;   /* v3.267: Der Port geht in JEDEM Reiter auf – nicht mehr nur im Pixelmonster-Reiter (kein erzwungener Reiterwechsel) */
  if (typeof guestsLeave === 'function') guestsLeave('port');   // v3.363 (D1, Andi): geht das Pixelmon durch den Port, gehen eingeladene Freunde nach Hause
  closeModal(); anim = null; S.walk = { start: now(), dur: typeof stamWalkMs === 'function' ? stamWalkMs() : WALK_CFG.dur };   // v3.359: + Ausdauer (61-ausdauer.js)
  _wk = { phase: here ? 'door' : 'out', t0: performance.now() }; sfx('bling'); save();
  if (here) renderView(); else walkOverlayStart(null, true);
  if (!S.ui.walkHint) { S.ui.walkHint = 1; save(); setTimeout(() => toast('Tipp: Dein Pixelmonster läuft gleich frei durch die App. Es stört nicht – du kannst alles ganz normal bedienen. Zurückrufen: Schild im Display doppelt antippen (einmal tippen fragt nach).', 7000), 2600); } // v3.187: Hinweis beim ersten Mal
  toast(`🌀 Ein Magischer Port öffnet sich! ${esc(p.name || 'Dein Pixelmonster')} darf nach draußen.`, 3500);
}
function walkClose(reason) {
  const w = _wk; if (!w || !S.walk) return;
  if (['back', 'enter', 'shut'].includes(w.phase)) return;
  sfx('sel');
  if (typeof czAbort === 'function') czAbort();   // v3.242: Zerstörung sofort rückgängig
  if (w.phase === 'out') { if (w.o.st === 'golf') walkGolfEnd(w.o, false); w.phase = 'back'; w.o.backN = 0; w.o.act = null; w.o.tx = null; w.o.after = null; w.o.idleUntil = 0; return toast(reason === 'time' ? `Die Zeit draußen ist um – ${walkSay('kommt nach Hause!')}` : walkSay('wird zurückgerufen …')); }
  w.open0 = w.phase === 'door' && performance.now() - w.t0 < 900 ? 0 : 1; w.phase = 'shut'; w.t0 = performance.now();
}
function walkFinish(reason) {
  const w = _wk, p = S.pet; if (typeof walkBitesHealAll === 'function') walkBitesHealAll();   // v3.241: Bissspuren wachsen zu
  if (typeof czAbort === 'function') czAbort();   // v3.242: alles Zerstörte sofort wieder heil
  if (w) { taktDel('walk'); if (w.o) walkOverlayStop(w); }   // v3.243: zentraler Takt (02-takt.js)
  const mins = S.walk ? Math.round((now() - S.walk.start) / 6e4) : 0; S.walk = null; _wk = null;
  if (p && !p.dead) {
    if (reason === 'done') { p.st.fun = clamp(p.st.fun + 10, 0, 100); if (mins >= 2) addBond(1); S.stats.walks = (S.stats.walks || 0) + 1; track('walk', { min: mins }); if (typeof checkAch === 'function') checkAch(); anim = { type: 'happy', t0: now() }; sfx('ok'); toast(`🏠 ${walkSay('ist vom Spaziergang zurück')} – Laune +10.`); }
    else toast(`🏠 ${walkSay('ist wieder zu Hause.')}`);
  }
  save(); renderView();
}
function walkResume() { // App neu gestartet, während die Tür offen war → Figur direkt draußen starten (oder Tür schließen, wenn Zeit um)
  if (!S || !S.walk || _wk) return; const p = S.pet;
  if (!p || p.dead || p.stage === 0 || walkRem() <= 0) { S.walk = null; return save(); }
  _wk = { phase: 'out', t0: performance.now() }; walkOverlayStart(null);
}
/* v3.267: Zimmer-Ansicht (Display im Pixelmonster-Reiter) sichtbar? Nur dort laufen die Zimmer-Phasen (Port auf, hineinlaufen, herauspurzeln). */
function walkRoomVisible() { return !!(S && S.ui && S.ui.tab === 'pet' && lcd && lcd.isConnected && !(typeof screenCovered === 'function' && screenCovered())); }
function walkTick() {
  try {
    if (!S || !S.walk) return; const p = S.pet; if (!_wk) return walkResume();
    /* v3.267: Reiter gewechselt, mitten im Zimmer-Ablauf → Ablauf läuft draußen (oder zu Hause) weiter statt zu hängen */
    if (!walkRoomVisible() && performance.now() - _wk.t0 > 350 && !(typeof screenCovered === 'function' && screenCovered())) {
      if (['door', 'go'].includes(_wk.phase)) { _wk.phase = 'out'; _wk.t0 = performance.now(); _wk.pull = null; walkOverlayStart(null, true); }
      else if (['enter', 'shut'].includes(_wk.phase)) return walkFinish('done');
    }
    if (typeof czHold === 'function' && czHold()) S.walk.dur += 1000;   // v3.242: solange zerstört ist, läuft die Tür-Zeit nicht ab (sonst wäre beim Zurückkommen schon alles weg)
    if (!p || p.dead || p.stage === 0 || S.trip || S.focus || S.petPause || p.sleeping || p.lightOff) return walkFinish('abort');
    const rem = walkRem(); if (rem <= 0 && ['door', 'go', 'out'].includes(_wk.phase)) return walkClose('time');
    if (rem <= WALK_CFG.warnMs && !_wk.warn) { _wk.warn = 1; toast('🌀 Noch eine Minute – dann schließt sich der Port.'); }
  } catch (e) { logErr('65:tick', e); }
}
setInterval(walkTick, 1000);
hooks.after('boot', walkResume);

/* ---------- Ausflug-Fenster ---------- */
function walkDoorCard() {
  if (S.settings.magicDoor === false) return ''; // v3.187: in den Einstellungen ausblendbar
  if (!portalUnlocked()) return `<div class="tool" style="--tc:#8a7aa8;width:100%;margin:8px 0;opacity:.85"><span style="font-size:30px">🔒</span><span><b>MAGISCHER PORT</b><small>Öffnet sich mit dem zweiten Pixel-Update – Shop → Gerät.</small></span></div>`; // v3.257
  return `<button class="tool" style="--tc:#ff9a1f;width:100%;margin:8px 0" id="walkgo"><span style="font-size:30px">🌀</span><span><b>MAGISCHER PORT</b><small>${walkSay('springt')} durch den Port und streift bis zu ${WALK_CFG.dur / 6e4} Min. durch die App – bis du das Tor wieder schließt. Kostet nichts.</small></span></button>`;
}
function walkBind(body) { const b = $('#walkgo', body); if (b) b.onclick = walkStart; return body; }
function walkModal() {
  const body = openModal('Magischer Port', `<div class="center"><canvas id="wkdoorcv" width="32" height="32" style="width:96px;height:96px;image-rendering:pixelated"></canvas><p class="bigtxt">${walkSay('ist draußen unterwegs')}</p><p>Der Port schließt sich in <b>${fmtLeft(walkRem())}</b>.</p><p class="muted">Pflege geht erst wieder, wenn der Port zu ist. DEV-Animationen ruhen so lange.</p></div><button class="btn" id="walkend" style="width:100%">Tor jetzt schließen</button>`);
  { const cv = $('#wkdoorcv', body), c = cv && cv.getContext('2d'); if (c) { c.imageSmoothingEnabled = false; c.translate(-(PORTAL_POS.cx - 16), -(PORTAL_POS.cy - 16)); try { walkPortalDraw(c, 1, performance.now() / 1000); } catch (e) { logErr('65:doorcv', e); } } }   // v3.243: echte Pixel-Tür statt Emoji
  $('#walkend', body).onclick = () => { closeModal(); walkClose('user'); }; return body;
}

/* ---------- Zimmer (LCD): Tür, Knopf, Pixelmon geht hinaus / kommt zurück ---------- */
/* v3.185: Tür neu gezeichnet – Bogenrahmen in der Gehäusefarbe mit leuchtenden Runen, Holz-Türblatt mit Scharnieren und Knauf;
   dahinter das INNENLEBEN des Geräts (Platine, Leiterbahnen, Chips, Kondensator, blinkende LEDs) mit magischem Schimmer und
   kreisenden Funken. open = 0 (zu) … 1 (offen), rev = 0…1 Erscheinen von unten nach oben. */
/* v3.257: Die Holztür ist durch den Magischen Port ersetzt (walkPortalDraw, 65-welt-portal.js). */
function walkBtnDraw(ctx, t) { // v3.362/363 (Sammelauftrag I2, Andi): SCHILD wie ein Defender-Schild mitten im Display – breit, runde Schultern,
  // unten rund zulaufend, zweifarbig geteilt. Erst farblos, füllt sich mit der Zeit von unten. Die GANZE Füllung hat die Farbe der Phase:
  // erstes Drittel rot, dann gelb, ab zwei Dritteln grün. Voll und grün = Haken, der Port schließt sich. Unter 1 Min. blinkt der Rand.
  const b = WALK_BTN, pal = LCD_MODE, fill = 1 - clamp(walkRem() / S.walk.dur, 0, 1), soon = walkRem() < WALK_CFG.warnMs, blink = soon && FRAME % 8 < 4;
  const ph = fill < 1 / 3 ? 0 : fill < 2 / 3 ? 1 : 2;
  const K = pal ? LCD_PAL[0] : (blink ? '#ffffff' : '#1a1030'), E = pal ? LCD_PAL[3] : '#dcd7e6', E2 = pal ? LCD_PAL[2] : '#c4bdd2';
  const C1 = pal ? LCD_PAL[1] : ['#ff4d5a', '#ffcf3f', '#3fbf55'][ph], C2 = pal ? LCD_PAL[1] : ['#c8283a', '#e0a800', '#2a9440'][ph], HI = pal ? LCD_PAL[3] : ['#ff9aa3', '#fff0a0', '#9af0a8'][ph];
  const x = b.x, y = b.y, h = b.h, cx = x + Math.floor(b.w / 2);
  const HW = [6, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4, 3, 2, 1];   // halbe Breite je Reihe: runde Schultern oben, breiter Körper, runde Spitze
  const lvl = Math.round(fill * (h - 2));
  for (let k = 0; k < h; k++) {
    const r = HW[k] || 1, yy = y + k;
    if (k === 0 || k === h - 1) { R(ctx, cx - r, yy, r * 2 + 1, 1, K); continue; }
    P(ctx, cx - r, yy, K); P(ctx, cx + r, yy, K);
    const filled = (h - 1 - k) <= lvl;
    for (let xx = cx - r + 1; xx <= cx + r - 1; xx++) {
      const right = xx > cx, edge = xx === cx - r + 1 && k > 1 && k < h - 3;
      P(ctx, xx, yy, filled ? (edge ? HI : right ? C2 : C1) : (right ? E2 : E));
    }
  }
  if (fill >= .985 || ph === 2) { const W2 = pal ? LCD_PAL[3] : '#ffffff'; if (fill >= .985) { P(ctx, cx - 3, y + 7, W2); P(ctx, cx - 2, y + 8, W2); P(ctx, cx - 1, y + 9, W2); P(ctx, cx, y + 8, W2); P(ctx, cx + 1, y + 7, W2); P(ctx, cx + 2, y + 6, W2); P(ctx, cx + 3, y + 5, W2); } }   // voll: Haken
  if (ph === 2 && !pal && FRAME % 12 < 2) { P(ctx, x - 1, y + 2, '#fff1c2'); P(ctx, x + b.w, y + 5, '#fff1c2'); }   // grün = Schild wirkt, funkelt
}
function walkTapHint(ctx, t) { // die ersten Male: kleiner Pfeil + Blinken zeigt, wo man zurückruft
  if ((S.ui.walkTap || 0) >= 3 || t > 7) return; const b = WALK_BTN, on = FRAME % 10 < 6; if (!on) return;
  const ax = b.x - 6, ay = b.y + 4; R(ctx, ax, ay + 1, 3, 1, '#ffffff'); P(ctx, ax + 3, ay, '#ffffff'); P(ctx, ax + 3, ay + 2, '#ffffff'); P(ctx, ax + 4, ay + 1, '#ffffff');
}
function walkRoomPet(ctx, p, x, sc, al, mood, step, armsUp, clip, dy = 0) {
  const g = speciesGeo(p.stage, p.line); ctx.save(); if (clip) { ctx.beginPath(); ctx.rect(clip.x, clip.y, clip.w, clip.h); ctx.clip(); } ctx.globalAlpha = al; ctx.translate(x, GROUND + dy); ctx.scale(sc, sc); ctx.translate(-x, -GROUND);
  drawPetCached(ctx, p.line, p.stage, { mood, shiny: p.shiny, blink: false, frame: FRAME, squash: 0, armsUp: !!armsUp, step, look: p.look }, p.equip, Math.round(x), GROUND - g.bottom); ctx.restore();
}
/* Wird aus render() (34-lcd.js) aufgerufen. true = Zimmer ist fertig gezeichnet (Pixelmon, Tür, Knopf, Menüleiste). */
function walkRoomTick(ctx, p) {
  const w = _wk; if (!w) return false;
  const t = (performance.now() - w.t0) / 1000, dx = WALK_DOOR.x + WALK_DOOR.w / 2, rk = w.rk || .5, st = FRAME % 8 < 4;
  p.poops.forEach(q => drawSpr(ctx, 'poop', q.x - 2, q.y - 9, ['#8a5a2a']));
  let open = .8, btn = true, done = false, front = null; const pmid = PORTAL_POS.cx, pcy = PORTAL_POS.cy;   /* v3.257: Portal statt Tür (open 0…1) */
  if (w.phase === 'door') { // Portal öffnet sich: ein Funke zeichnet den Kreis, dann reißt es auf
    open = clamp(t / 1.2, 0, 1); if (!w.creak) { w.creak = 1; sfx('portal'); } if (t > .9 && !w.creak3) { w.creak3 = 1; sfx('bling'); }
    front = () => walkRoomPet(ctx, p, p.x, 1, 1, t > .5 ? 'surprised' : 'happy', false, false);
    if (t > 1.5) { w.phase = 'go'; w.t0 = performance.now(); w.x0 = p.x; }
  } else if (w.phase === 'go') { // hinlaufen, dann vom Sog erfasst: Spirale in die Portalmitte, schrumpft, dreht sich
    open = 1; const wt = Math.abs(pmid - w.x0) / WALK_CFG.roomSpeed, e = clamp((t - wt - .25) / 1.1, 0, 1), ee = e * e;
    if (e <= 0) { const x = t < wt ? w.x0 + (pmid - w.x0) * t / wt : pmid; front = () => walkRoomPet(ctx, p, x, 1, 1, t < wt ? 'happy' : 'surprised', t < wt && st, t >= wt, null, t >= wt ? -Math.round(Math.sin((t - wt) * 20)) : 0); }
    else { const g = speciesGeo(p.stage, p.line), my0 = GROUND - (g.bottom - g.top) / 2; w.pull = { mx: pmid + Math.sin(e * Math.PI) * 6, my: my0 + (pcy - my0) * ee, sc: 1 - e * .9, al: 1 - Math.pow(e, 4), rot: ee * Math.PI * 4, e }; }
    if (e >= 1 && !w.spark) { w.spark = 1; walkPortalSparkBurst(8); sfx('bling'); }
    if (t >= wt + 1.6) { w.phase = 'out'; w.pull = null; walkOverlayStart(walkDoorScreen()); }
  } else if (w.phase === 'enter') { // Portal flammt auf, Pixelmonster purzelt heraus (dreht sich rückwärts), fällt, federt
    btn = false; open = clamp(.8 + t * .6, 0, 1); const e1 = clamp(t / .45, 0, 1), e2 = clamp((t - .45) / .55, 0, 1), g = speciesGeo(p.stage, p.line), my0 = GROUND - (g.bottom - g.top) / 2, tx = 50;
    if (e2 <= 0) w.pull = { mx: pmid, my: pcy, sc: .15 + .85 * e1, al: e1, rot: -(1 - e1) * Math.PI * 2 };
    else { const by = e2 < .75 ? pcy + (my0 - pcy) * Math.pow(e2 / .75, 2) : my0 - Math.sin((e2 - .75) / .25 * Math.PI) * 3; w.pull = { mx: pmid + (tx - pmid) * e2, my: by, sc: 1, al: 1, rot: (1 - e2) * -.6 }; p.x = pmid + (tx - pmid) * e2; }
    if (e2 >= 1 && !w.land) { w.land = 1; sfx('boing'); }
    if (t > 1.25) { w.phase = 'shut'; w.t0 = performance.now(); w.open0 = 1; w.pull = null; p.x = tx; }
  } else if (w.phase === 'shut') { // Portal fällt in sich zusammen – Funkenstoß
    btn = false; open = clamp((w.open0 ? 1 : .6) * (1 - t / .55), 0, 1); if (!w.creak2) { w.creak2 = 1; sfx('swoosh'); } if (t > .55 && !w.burst) { w.burst = 1; walkPortalSparkBurst(10); }
    if (S.pet.stage > 0) front = () => walkRoomPet(ctx, p, p.x, 1, 1, 'happy', false, false);
    if (t > 1.0) done = true;
  }
  walkPortalDraw(ctx, open, t + performance.now() / 1000);
  if (front) front();   // v3.362 (Sammelauftrag I1): Pixelmon steht VOR dem Port (Port hängt hinten an der Wand) – vorher lief es erst dahinter und sprang beim Einsaugen plötzlich nach vorn
  if (w.pull) { const q = w.pull, inPort = w.phase === 'go' && q.e > .45;   // v3.362 (I1): die zweite Hälfte des Sogs nur noch innerhalb der Port-Öffnung → es verschwindet IM Port
    if (inPort) { ctx.save(); ctx.beginPath(); ctx.arc(pmid, pcy, PORTAL_POS.r + (1 - q.e) * 14, 0, Math.PI * 2); ctx.clip(); }
    walkRoomPetAt(ctx, p, q.mx, q.my, q.sc, q.al, q.rot, w.phase === 'enter' ? 'surprised' : 'happy'); if (inPort) ctx.restore(); }
  if (btn && w.phase === 'out') { walkBtnDraw(ctx, t); walkTapHint(ctx, t); }   // v3.362: Schild nur, solange das Pixelmon draußen ist
  drawMenuBar(ctx); if (done && !w.fin) { w.fin = 1; setTimeout(() => walkFinish('done'), 0); }
  return true;
}
/* Tipp aufs Display (Hook in onLcdDown): Schließen-Knopf; sonst schluckt der Spaziergang den Tipp (kein „unsichtbares“ Streicheln). */
function walkLcdTap(pt) {
  if (!S.walk || !_wk) return false; const b = WALK_BTN, D = WALK_DOOR;
  const onBtn = pt.x >= b.x - 3 && pt.x <= b.x + b.w + 2 && pt.y >= b.y - 4 && pt.y <= b.y + b.h + 2, onDoor = pt.x >= D.x - 2 && pt.x <= D.x + D.w + 2 && pt.y >= D.y - 2 && pt.y <= GROUND + 1;
  if (!['enter', 'shut'].includes(_wk.phase) && (onBtn || onDoor)) { walkRecallTap(); return true; } /* v3.227: Tür antippen = zurückrufen · v3.362 (I2, Andi): Schild oder Port – doppelt tippen sofort, einmal tippen fragt */
  if (pt.x > 56 && pt.y > 28) { sfx('bling'); fx.push({ k: 'spark', x: pt.x, y: pt.y, t: 6 }); }
  return true;
}
/* v3.362 (Sammelauftrag I2, Andi): Zurückrufen über Schild oder Port. Doppelt tippen (innerhalb WALK_DBL ms) holt das Pixelmon sofort
   zurück, einmal tippen fragt nach (damit niemand es aus Versehen hereinholt). */
const WALK_DBL = 340; let _wkTap = 0;
function walkRecallTap() {
  if (_wkTap) { clearTimeout(_wkTap); _wkTap = 0; S.ui.walkTap = (S.ui.walkTap || 0) + 1; walkClose('user'); return 'now'; }
  _wkTap = setTimeout(() => { _wkTap = 0; try { walkRecallAsk(); } catch (e) { logErr('walk:ask', e); } }, WALK_DBL); return 'wait';
}
function walkRecallAsk() {
  if (!S.walk || !_wk || ['enter', 'shut'].includes(_wk.phase)) return; sfx('sel');
  const body = openModal('Zurückholen?', `<p>${walkSay('ist gerade draußen')}. Noch <b>${fmtLeft(walkRem())}</b>, dann ist das Schild grün und der Port schließt sich von selbst.</p>
    <p class="hint">Tipp: Doppelt auf das Schild tippen holt es sofort zurück.</p><div class="row wrap mt"><button class="btn pri" id="wkback">Jetzt zurückholen</button><button class="btn" id="wkstay">Draußen lassen</button></div>`);
  $('#wkback', body).onclick = () => { closeModal(); S.ui.walkTap = (S.ui.walkTap || 0) + 1; walkClose('user'); };
  $('#wkstay', body).onclick = () => closeModal();
}
function walkDoorScreen() {
  if (!lcd || !lcd.isConnected || !S.ui || S.ui.tab !== 'pet') return null; const r = lcd.getBoundingClientRect();
  if (r.width < 40 || r.bottom < 0 || r.top > innerHeight) return null; const s = r.width / W;
  return { x: r.left + (WALK_DOOR.x + WALK_DOOR.w / 2) * s, y: r.top + GROUND * s, s };
}

/* ---------- Draußen: Overlay-Figur auf der echten Oberfläche ---------- */
// Ruhezone (Konzept B): Quest-Reiter oder Fenster mit Eingabefeld → draußen keine Geräusche.
function walkQuiet() { return typeof soundQuiet === 'function' ? soundQuiet() : !!(S.ui && S.ui.tab === 'quests'); } // v3.180: zentrale Ruhe-Regel (31-audio.js)
function walkSnd(n, force) {
  const o = _wk && _wk.o, ts = performance.now(); if (walkQuiet() || (typeof screenCovered === 'function' && screenCovered())) return;
  if (!force && o && ts - (o.snd || 0) < WALK_CFG.sndMs) return; if (o) o.snd = ts;
  if (typeof lifeSnd === 'function') lifeSnd(n); else sfx(n);
}
function walkOverlayStart(d, via) {   // via (v3.267): ohne Zimmer-Ansicht trotzdem aus einem Portal fallen
  const w = _wk, k = d ? clamp(Math.round(d.s * .5), 2, 4) : 2, cv = document.createElement('canvas'); cv.id = 'walkcv'; cv.width = innerWidth; cv.height = innerHeight; document.body.appendChild(cv);
  const o = w.o = { cv, ctx: cv.getContext('2d'), off: Object.assign(document.createElement('canvas'), { width: W, height: H }), last: performance.now(), scanT: 0, plats: [], tabu: [], plat: null, fx: [], k, x: 0, y: 0, off0: 0, st: 'fall', vy: 0, tx: null, after: null, afterAct: null, act: null, lastAct: '', idleUntil: 0, pressEl: null, sprKey: '', m: 10, hh: 30, top: 54, modal: false, hidden: false, dodgeT: 0 };
  o.off.getContext('2d').imageSmoothingEnabled = false; w.rk = d ? k / d.s : .5;
  // Nicht antippbar: Wir hören nur zu (passiv), fangen nichts ab – Tippen/Scrollen geht immer an die App.
  w.onDown = e => { try { walkPtrDown(w, e); } catch (er) { logErr('65:dodge', er); } };
  w.onMove = e => { try { walkPtrMove(w, e); } catch (er) { logErr('65:grab', er); } };
  w.onUp = e => { try { walkPtrUp(w, e); } catch (er) { logErr('65:grab', er); } };
  w.onTouch = e => { if (w.gr && e.cancelable) e.preventDefault(); };   // festgehalten: die Seite scrollt nicht mit
  w.onCtx = e => { if (w.gr || w.pr || performance.now() < (w.noClickUntil || 0)) e.preventDefault(); };
  w.onClick = e => { if (performance.now() < (w.noClickUntil || 0)) { e.stopPropagation(); e.preventDefault(); } };   // Loslassen nach dem Hochnehmen löst keinen Tipp darunter aus
  document.addEventListener('pointerdown', w.onDown, { capture: true, passive: true });
  document.addEventListener('pointermove', w.onMove, { capture: true, passive: true });
  document.addEventListener('pointerup', w.onUp, { capture: true, passive: true });
  document.addEventListener('pointercancel', w.onUp, { capture: true, passive: true });
  document.addEventListener('touchmove', w.onTouch, { capture: true, passive: false });
  document.addEventListener('contextmenu', w.onCtx, { capture: true });
  document.addEventListener('click', w.onClick, { capture: true });
  walkScan(o, o.last, true);
  if ((d || via) && walkPortalArrive(o, o.last)) { /* v3.257: fällt irgendwo aus einem zweiten Port (65-welt-portal.js) */ }
  else if (d) { // aus der Tür springen (Rückfall, wenn keine Fläche frei ist): Landeplatz = nächste passende Fläche
    const c = o.plats.filter(q => q.y >= d.y - 140 && walkSpot(o, q, q.w / 2) != null).sort((a, b) => Math.hypot(a.x1 + a.w / 2 - d.x, a.y - d.y) - Math.hypot(b.x1 + b.w / 2 - d.x, b.y - d.y))[0] || o.plats[0];
    o.x = d.x; o.y = d.y; if (c) { if (c.y - d.y > WALK_CFG.chuteMin * .8 && Math.random() < .75) { const off = walkSpot(o, c, clamp(d.x - c.x1, 0, c.w)); walkChute(o, c, o.last, c.x1 + (off ?? c.w / 2), c.y); } else walkJump(o, c, o.last, .8, 36); } else o.st = 'fall'; /* v3.231: aus der Tür oft am Fallschirm */
  } else { const c = pick(o.plats.filter(q => q.typ === 'versteck')) || o.plats[0]; if (c) { o.plat = c; o.off0 = walkSpot(o, c, c.w / 2) ?? c.w / 2; o.x = c.x1 + o.off0; o.y = c.y; o.st = 'stand'; } }
  taktAdd('walk', walkFrame);   // v3.243: zentraler Takt statt eigener Schleife
}
function walkOverlayStop(w) {
  const o = w.o; if (!o) return; taktDel('walk'); walkPress(o, null); o.cv.remove(); walkGrabEnd(w, true); if (w.pr) { clearTimeout(w.pr.timer); w.pr = null; }
  if (w.onDown) { ['pointerdown:onDown', 'pointermove:onMove', 'pointerup:onUp', 'pointercancel:onUp', 'touchmove:onTouch', 'contextmenu:onCtx', 'click:onClick'].forEach(k => { const [ev, fn] = k.split(':'); document.removeEventListener(ev, w[fn], { capture: true }); }); } w.o = null;
}
/* Flächen + Tabu-Bereiche messen (gedrosselt; die aktuelle Fläche wird jedes Bild nachgeführt → Figur scrollt mit). */
function walkScan(o, ts, force) {
  const modal = !!document.querySelector('#mod .sheet');
  let need = force || ts - o.scanT > 400 || modal !== o.modal; const pl = o.plat;
  if (!need && pl) { const r = taktRect(pl.el); need = !pl.el.isConnected || Math.abs(r.top - pl.y) > .5 || Math.abs((pl.arc ? r.left + r.width / 2 - pl.arc.rx * pl.arc.lim : r.left) - pl.x1) > .5; }
  if (!need) return; o.scanT = ts;
  const vv = window.visualViewport, vb = vv ? vv.offsetTop + vv.height : innerHeight; // offene Tastatur: unten ist dann kein Platz
  const top = ((document.getElementById('topbar') || {}).offsetHeight || 48) + 6, bot = Math.min(innerHeight, vb) - 2, list = [];
  const add = (el, typ, tag, key) => { if (el.closest('.playbar, #btlpad')) return; const r = taktRect(el);   // v3.278: Spielwiesen-Leiste ist keine Plattform
   // v3.243: Messung einmal pro Bild (02-takt.js)
    if (r.width >= 28 && r.height > 6 && r.top >= top && r.top <= bot && r.right > 0 && r.left < innerWidth) {
    const arc = walkArcOf(el, r), x1 = Math.max(0, arc ? arc.cx - arc.rx * arc.lim : r.left), x2 = Math.min(innerWidth, arc ? arc.cx + arc.rx * arc.lim : r.right);   // v3.242: Ei = runde Oberkante
    list.push({ key, el, typ, tag, mat: walkMatOf(el), arc, x1, x2, y: r.top, w: x2 - x1 }); } };
  if (modal) { // Fenster offen: nur seine Oberkante – auch solange es noch hochfährt (walkModalTick führt sie jedes Bild nach)
    const sh = document.querySelector('#mod .sheet'), r = sh.getBoundingClientRect(); list.push({ key: 'fenster', el: sh, typ: 'fenster', tag: '', mat: 'hart', mod: 1, x1: Math.max(0, r.left), x2: Math.min(innerWidth, r.right), y: r.top, w: Math.min(innerWidth, r.right) - Math.max(0, r.left) });
    o.sheetR = { top: r.top, bottom: Math.min(r.bottom, bot) };
    if (r.top < innerHeight * .8) walkModSpots(sh, r, bot).forEach(q => list.push(q));   // v3.243: Fenster-Inhalt begehbar
  } else { const seen = new Set(); WALK_SPOTS.forEach(([sel, typ, tag]) => document.querySelectorAll(sel).forEach((el, i) => { if (seen.has(el) || el.closest('#mod') || el.matches(WALK_TABU)) return; seen.add(el); add(el, typ, tag, sel + '#' + i); })); }   // v3.276: jedes Element nur einmal (erste passende Art gewinnt)
  const tabu = []; document.querySelectorAll(WALK_TABU).forEach(el => { const r = el.getBoundingClientRect(); if (r.width && r.height && r.bottom > 0 && r.top < innerHeight) tabu.push({ x1: r.left - 4, x2: r.right + 4, y1: r.top - 4, y2: r.bottom + 4 }); });
  const ae = document.activeElement; if (ae && ae.matches && ae.matches('input, textarea, select, [contenteditable="true"]')) { const r = ae.getBoundingClientRect(); tabu.push({ x1: r.left - 20, x2: r.right + 20, y1: r.top - 40, y2: r.bottom + 20 }); }
  if (vb < innerHeight - 80) tabu.push({ x1: 0, x2: innerWidth, y1: vb - 10, y2: innerHeight }); // Tastatur
  o.tabu = tabu; o.top = top; o.bot = bot;
  const was = o.modal; o.modal = modal; o.plats = list;
  { const sig = (modal ? 'm' : '') + (S.ui && S.ui.tab) ; if (o.viewSig && sig !== o.viewSig) o.cur = Math.min(1, (o.cur || 0) + .6); o.viewSig = sig;   // v3.244: neue Ansicht → neugierig
    const ids = list.filter(q => q.tag === 'quest' && q.el.dataset && q.el.dataset.hid).map(q => q.el.dataset.hid);
    if (o.seenQ) { const nq = list.find(q => q.tag === 'quest' && q.el.dataset && q.el.dataset.hid && !o.seenQ.has(q.el.dataset.hid)); if (nq) { o.newQ = nq.key; o.cur = 1; } }
    o.seenQ = new Set([...(o.seenQ || []), ...ids]); }
  if (modal && !was && o.st === 'golf') walkGolfEnd(o, false);
  if (modal && !was) { o.act = null; o.tx = null; o.after = null; o.afterAct = null; o.afterRope = false; o.shPrev = null; o.shStill = 0; }
  if (!modal && was) { o.shPrev = null; o.shStill = 0; if (o.hidden) { o.hidden = false; return walkPoof(o); } }
  // Fläche weg: draußen → fallen; bei offenem Fenster → stehen bleiben, bis die Fensterkante kommt (walkModalTick)
  if (o.plat) { const keep = list.find(q => q.key === o.plat.key); if (keep) { o.plat = keep; } else { o.plat = null; if ((!modal || (o.sheetR && o.y > o.sheetR.top + 4)) && ['stand', 'walk'].includes(o.st)) { o.st = 'fall'; o.vy = 0; o.act = null; } } }   // v3.243: im Fenster → auf die nächste Fläche darunter fallen
}
/* v3.243: begehbare Flächen IM Fenster – nur sichtbare (das Fenster scrollt selbst), unter der Kopfzeile, ohne Eingabefelder */
function walkModSpots(sh, sr, bot) {
  const out = [], seen = new Set(), h2 = sh.querySelector('h2'), top = Math.max(sr.top + (h2 ? h2.offsetHeight : 40) + 8, 60), low = Math.min(sr.bottom, bot) - 6;
  const push = (el, typ, key) => { if (seen.has(el)) return; seen.add(el); if (el.closest('.qmore:not(.on)') || el.matches(WALK_TABU)) return; const r = taktRect(el); if (r.width < 30 || r.height < 8 || r.top < top || r.top > low) return;
    const x1 = Math.max(sr.left + 2, r.left), x2 = Math.min(sr.right - 2, r.right); if (x2 - x1 < 30) return;
    out.push({ key, el, typ: typ || (r.width > 110 ? 'boden' : 'sockel'), tag: '', mod: 1, mat: walkMatOf(el), x1, x2, y: r.top, w: x2 - x1 }); };
  WALK_MOD_SPOTS.forEach(([sel, typ]) => sh.querySelectorAll(sel).forEach((el, i) => push(el, typ, 'mod:' + sel + '#' + i)));
  // Alles andere, was wie ein Kasten aussieht (Hintergrund oder Rahmen), bis 3 Ebenen tief – so ist JEDES Fenster begehbar, auch ohne bekannte Klassen
  const body = sh.querySelector('#mbody') || sh; let n = 0;
  body.querySelectorAll(':scope > *, :scope > * > *, :scope > * > * > *').forEach((el, i) => { if (n > 60 || seen.has(el)) return; if (walkModBox(el)) { n++; push(el, null, 'mod:box#' + i); } });
  return out;
}
const _wkBox = new WeakMap();
function walkModBox(el) { // sieht das Element wie ein Kasten aus? (einmal je Element gemerkt)
  if (_wkBox.has(el)) return _wkBox.get(el); let b = false;
  try { if (!/^(INPUT|TEXTAREA|SELECT|LABEL|SMALL|B|I|SPAN|EM|STRONG|SVG|PATH|IMG|BR|H2)$/.test(el.tagName)) { const cs = getComputedStyle(el), bg = cs.backgroundColor, bw = parseFloat(cs.borderTopWidth) || 0;
    b = (bg && bg !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(bg)) || cs.backgroundImage !== 'none' || bw >= 2 || el.tagName === 'BUTTON' || el.tagName === 'CANVAS'; } } catch (e) { logErr('65:box', e); }
  _wkBox.set(el, b); return b;
}
/* Fenster offen (jedes Bild): Die Figur bleibt stehen, bis die hochfahrende Fensterkante ihre Füße erreicht – dann fährt sie
   oben drauf mit (kann die Kante nie „durchqueren“). Hält das Fenster unterhalb an, hüpft sie hinunter. Reicht es fast bis oben,
   wartet sie unsichtbar dahinter. */
function walkModalTick(o, ts) {
  if (o.st === 'held' || o.st === 'fling' || o.st === 'bubble') return;   // v3.239: gerade in der Hand / im Flug (v3.264: oder in der Blase)
  const f = o.plats.find(q => q.key === 'fenster'); if (!f || !f.el.isConnected) return;
  const r = f.el.getBoundingClientRect(); f.x1 = Math.max(0, r.left); f.x2 = Math.min(innerWidth, r.right); f.w = f.x2 - f.x1; f.y = r.top;
  const moving = o.shPrev != null && Math.abs(r.top - o.shPrev) > .5; o.shPrev = r.top; o.shStill = moving ? 0 : (o.shStill || 0) + 1;
  o.sheetR = { top: r.top, bottom: r.bottom };
  if (o.plat && o.plat.mod && o.plat.key !== 'fenster') return;   // v3.243: steht IM Fenster – normale Bewegung übernimmt
  const inner = () => o.plats.filter(q => q.mod && q.key !== 'fenster' && walkSpot(o, q, q.w / 2) != null);
  if (r.top < o.hh + 8) { if (o.shStill > 3) { const L = inner(); if (L.length) { o.hidden = false; return walkPoof(o, L.sort((a, b) => a.y - b.y)[0]); } }   // v3.243: hohes Fenster → hineinzaubern statt verstecken
    if (!o.hidden) { walkPuff(o, o.x, o.y - o.hh / 2, 8, ['#ffffff', '#c9b8e8']); o.hidden = true; o.plat = null; o.st = 'stand'; } return; }
  if (o.hidden) { if (o.shStill > 3) { o.hidden = false; walkPoof(o, f); } return; }
  if (o.plat && o.plat.key === 'fenster') { o.plat = f; return; }
  if (['jump', 'rope', 'fall'].includes(o.st)) return;
  if (o.x >= f.x1 - 4 && o.x <= f.x2 + 4 && r.top <= o.y + 1) { // Kante erreicht → mitfahren
    o.plat = f; o.off0 = clamp(o.x - f.x1, 0, f.w); o.y = f.y; o.st = 'stand'; o.act = null; o.tx = null; o.after = null; o.afterAct = null; o.afterRope = false;
    o.land = ts; o.idleUntil = ts + 700; o.pyKey = f.key; o.py = f.y; return;
  }
  if (o.shStill > 3) walkJump(o, f, ts, .55, 26); // Fenster steht unterhalb → hinunterhüpfen
}
/* Würde die Figur bei Versatz off auf Fläche q etwas Tabu verdecken? */
function walkHit(o, q, off) { const x = q.x1 + off, y = q.y, a = { x1: x - o.m, x2: x + o.m, y1: y - o.hh - 6, y2: y + 2 }; return o.tabu.some(t => a.x1 < t.x2 && a.x2 > t.x1 && a.y1 < t.y2 && a.y2 > t.y1); }
/* Freier Versatz auf Fläche q, möglichst nah an pref (null = kein Platz) */
function walkSpot(o, q, pref) {
  const lo = Math.min(o.m, q.w / 2), hi = Math.max(q.w - o.m, q.w / 2); pref = clamp(pref, lo, hi);
  for (let d = 0; d <= q.w; d += 8) { for (const s of d ? [1, -1] : [1]) { const off = pref + s * d; if (off >= lo && off <= hi && !walkHit(o, q, off)) return off; } }
  return null;
}
function walkPathOk(o, q, a, b) { const n = Math.ceil(Math.abs(b - a) / 8); for (let i = 1; i <= n; i++) if (walkHit(o, q, a + (b - a) * i / n)) return false; return true; }
function walkFrame(ts) {
  const w = _wk; if (!w || !w.o) return taktDel('walk'); const o = w.o, p = S.pet;
  if (document.hidden || !p) { o.last = ts; return; }
  const dt = Math.min(.05, (ts - o.last) / 1000); o.last = ts;
  if (o.cv.width !== innerWidth || o.cv.height !== innerHeight) { o.cv.width = innerWidth; o.cv.height = innerHeight; }
  o.cv.style.zIndex = o.modal && !o.hidden ? '60' : ''; // auf dem Fenster sitzen = über dem Fenster zeichnen (bleibt durchlässig)
  try { walkScan(o, ts, false); if (o.modal) walkModalTick(o, ts); if (!o.hidden) walkSteps(o, w, p, dt, ts); if (typeof walkCrumbTick === 'function') walkCrumbTick(o, dt, ts); if (typeof czTick === 'function') czTick(o, w, ts, dt); walkDraw(o, w, p, ts); walkAmbTick(o, ts); walkCvAnchor(o.cv, walkDocAnchor(o)); } catch (e) { logErr('65:frame', e); }
}
/* v3.242 Flüssig beim Scrollen: Steht die Figur auf Inhalt, der mitscrollt, hängt die Leinwand im DOKUMENT (position:absolute,
   an der aktuellen Scroll-Lage). Dann verschiebt der Browser sie beim Scrollen im selben Bild wie den Inhalt – die Figur „schwimmt“
   nicht mehr ein Bild hinterher. In der Luft, beim Golf, in der Hand, auf Fenstern und festen Teilen (Tab-Leiste, Meldungen) bleibt sie fest. */
const _wkFix = new WeakMap();
function walkFixedEl(el) {
  if (!el) return true; if (_wkFix.has(el)) return _wkFix.get(el); let f = false;
  try { for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') { f = true; break; } } catch (er) { logErr('65:fix', er); }
  _wkFix.set(el, f); return f;
}
function walkDocAnchor(o) { return !!(o && o.plat && o.plat.el && !o.modal && !o.hidden && ['stand', 'walk'].includes(o.st) && !(o.act && o.act.free) && !walkFixedEl(o.plat.el)); }
function walkCvAnchor(cv, doc) {
  if (!cv) return; const sx = doc ? window.scrollX : 0, sy = doc ? window.scrollY : 0, key = doc ? sx + ',' + sy : 'f'; if (cv._anc === key) return; cv._anc = key;
  cv.style.position = doc ? 'absolute' : ''; cv.style.transform = doc ? `translate3d(${sx}px,${sy}px,0)` : '';
}
/* v3.243 Fester Rechenschritt (WALK_CFG.step = 1/120 s): Die Physik rechnet unabhängig von der Bildrate (60/90/120 Hz, Ruckler)
   gleich. Pro Bild höchstens 8 Schritte (danach wird der Rest verworfen statt aufzuholen – kein „Zeitraffer“ nach einer Pause). */
function walkSteps(o, w, p, dt, ts) {
  const S0 = WALK_CFG.step; o.acc = Math.min((o.acc || 0) + dt, S0 * 8); let n = 0;
  while (o.acc >= S0 && n < 8) { o.acc -= S0; n++; walkUpdate(o, w, p, S0, ts - o.acc * 1000); if (w.o !== o || o.hidden) { o.acc = 0; break; } }
}
function walkPlat(o, key) { return o.plats.find(q => q.key === key) || null; }
function walkPoof(o, q) { // Zauber-Hüpfer: Rauchwolke weg, Rauchwolke da (nur auf freie Plätze)
  walkPuff(o, o.x, o.y - o.hh / 2, 10, ['#ffffff', '#ff8fc7', '#5ce1e6', '#ffe14f']);
  const ok = o.plats.filter(c => walkSpot(o, c, c.w / 2) != null); if (!q || walkSpot(o, q, q.w / 2) == null) q = pick(ok); if (!q) { o.st = 'fall'; o.vy = 0; return; }
  walkSet(o, 'stand', { plat: q }); o.off0 = walkSpot(o, q, rint(0, Math.round(q.w))); o.x = q.x1 + o.off0; o.y = walkSY(q, o.x);
  walkPuff(o, o.x, o.y - o.hh / 2, 10, ['#ffffff', '#ff8fc7', '#5ce1e6', '#ffe14f']); walkSnd('bling');
}
function walkPuff(o, x, y, n, cols) { for (let i = 0; i < n; i++) o.fx.push({ x, y, vx: (Math.random() - .5) * 90, vy: -Math.random() * 70, g: 120, life: .5 + Math.random() * .4, c: cols[i % cols.length] }); }
function walkJump(o, q, ts, T, h, door) { // Sprung in Parabel zur Fläche q (oder zur Tür); Landeplatz immer frei von Tabu
  let lx, ly; if (door) { lx = door.x; ly = door.y; } else { const off = walkSpot(o, q, clamp(o.x - q.x1, 0, q.w)); if (off == null) return walkPoof(o); lx = q.x1 + off; ly = walkSY(q, lx); }
  if (!door && q && ly - o.y > WALK_CFG.chuteMin && Math.random() < WALK_CFG.chuteChance && performance.now() - (o.noChute || 0) > 1500) return walkChute(o, q, ts, lx, ly); /* v3.231 */
  const dist = Math.hypot(lx - o.x, ly - o.y), cr = door ? .06 : clamp(WALK_CFG.crouch + dist / 4000, .08, .2);   // v3.243: erst in die Hocke (weiter = tiefer), dann ab
  walkSet(o, 'jump', { j: { x0: o.x, y0: o.y, x1: lx, y1: ly, t0: ts + cr * 1000, cr, T: T || clamp(.38 + dist / 520, .4, 1), h: h != null ? h : 16 + Math.max(0, o.y - ly) * .5, key: q && q.key, door: !!door } });
  o.dir = Math.sign(lx - o.x) || o.dir || 1; if (!door) setTimeout(() => walkSnd('boing'), cr * 1000);
}
/* v3.231 Sprungfeder: Feder unter die Füße, in die Knie (0,45 s), großer Bogen zum Ziel; die Feder bleibt kurz federnd zurück */
function walkSpringGo(o, q, ts) { const from = o.plat && o.plat.key; walkSet(o, 'spring', { spr: { t0: ts, key: q.key, from, x: o.x, y: o.y } }); walkSnd('squeak', true); }
/* v3.231 Fallschirm: gleitet pendelnd zum Landeplatz (q) – bei tiefen Sprüngen, beim Fallen von hoch oben und aus der Tür */
function walkChute(o, q, ts, lx, ly) { const d = Math.hypot(lx - o.x, ly - o.y); walkSet(o, 'chute', { ch: { x0: o.x, y0: o.y, x1: lx, y1: ly, t0: ts, T: clamp(d / WALK_CFG.chuteSpeed, 1, 3.4), key: q ? q.key : null } }); o.fallChk = 1; walkSnd('swoosh', true); S.stats.chutes = (S.stats.chutes || 0) + 1; }
function walkReach(o) {
  const pl = o.plat, out = []; if (!pl) return out;
  o.plats.forEach(q => { if (q.key === pl.key || walkSpot(o, q, q.w / 2) == null) return; const gap = q.x1 > pl.x2 ? q.x1 - pl.x2 : q.x2 < pl.x1 ? pl.x1 - q.x2 : 0, up = pl.y - q.y;
    if (gap <= WALK_CFG.gap && up <= WALK_CFG.jumpUp && up >= -420) out.push({ q, gap, up });
    else if (gap <= WALK_CFG.ropeGap && up > WALK_CFG.jumpUp && up <= WALK_CFG.ropeUp * (typeof has === 'function' && has('kletterseil') ? 1.45 : 1) && q.y - o.hh > o.top - 4) /* v3.252: Kletterseil */ out.push({ q, gap, up, rope: true }); // zu hoch → Enterhaken
    if (gap <= WALK_CFG.springGap && up <= WALK_CFG.springUp && up > -200 && (gap > WALK_CFG.gap * .6 || up > 70) && q.y - o.hh > o.top - 4) out.push({ q, gap, up, spring: true }); }); // v3.231 Sprungfeder: höher und weiter
  return out;
}
function walkAct(o, n, ts, bub) { const A = WALK_ACTS[n] || {}; (o.hist = o.hist || []).push(n); if (o.hist.length > 6) o.hist.shift(); if (['dance', 'whistle', 'hop', 'cheer', 'count'].includes(n)) o.bore = Math.max(0, (o.bore || 0) - .35); o.act = { n, t0: ts, dur: A.dur || 2, bub: bub || A.bub || null, side: Math.random() < .5 ? -1 : 1 }; o.lastAct = n; o.tx = null; o.after = null; o.afterAct = null; }
/* Finger kommt in die Nähe → kleiner Hüpfer zur Seite (nur Optik; der Tipp selbst geht ganz normal an die App). */
/* v3.239 Hochnehmen: Finger länger auf das Pixelmonster (≈ 0,4 s, ohne zu wischen) → es hängt am Finger; ziehen, dann
   loslassen = absetzen (sanft) oder wischen = werfen. Alles per Touch direkt auf dem Overlay-Bild, kein Menü. */
function walkGrabHit(o, x, y) { const P = WALK_CFG.grabPad; return !o.hidden && x >= o.x - o.m - P && x <= o.x + o.m + P && y >= o.y - o.hh - P && y <= o.y + P; }
function walkThrowVel(hist, ts) { // Wisch-Geschwindigkeit (px/s) aus den Messpunkten der letzten 120 ms; langsam = 0 (absetzen)
  const h = (hist || []).filter(q => ts - q.t <= 120); if (h.length < 2) return { vx: 0, vy: 0 };
  const a = h[0], b = h[h.length - 1], d = Math.max(.016, (b.t - a.t) / 1000); let vx = (b.x - a.x) / d, vy = (b.y - a.y) / d; const sp = Math.hypot(vx, vy);
  if (sp < WALK_CFG.throwMin) return { vx: 0, vy: 0 }; if (sp > WALK_CFG.throwMax) { vx *= WALK_CFG.throwMax / sp; vy *= WALK_CFG.throwMax / sp; } return { vx, vy };
}
function walkGrabOk(w, o) { return w.phase === 'out' && !o.hidden && !['portal', 'suck', 'bubble'].includes(o.st) && !(typeof _pol !== 'undefined' && _pol) && !(typeof _cz !== 'undefined' && _cz); }
function walkPtrDown(w, e) {
  const o = w.o; if (!o) return; const ts = performance.now(); if (w.gr || w.pr) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.target && e.target.closest && e.target.closest('#btlpad')) return;   // v3.298: Battle Controller – kein Ausweichen, kein Hochnehmen
  if (walkGrabOk(w, o) && walkGrabHit(o, e.clientX, e.clientY)) { w.pr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: ts, timer: setTimeout(() => { try { walkGrabGo(w); } catch (er) { logErr('65:grabgo', er); } }, WALK_CFG.grabMs) }; return; }
  walkDodge(o, e.clientX, e.clientY, ts);
}
function walkPtrMove(w, e) {
  const o = w.o; if (!o) return; const G = w.gr, P = w.pr;
  if (G && e.pointerId === G.id) { G.x = e.clientX; G.y = e.clientY; G.hist.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (G.hist.length > 12) G.hist.shift(); return; }
  if (P && e.pointerId === P.id && Math.hypot(e.clientX - P.x0, e.clientY - P.y0) > WALK_CFG.grabSlop) { clearTimeout(P.timer); w.pr = null; walkDodge(o, P.x0, P.y0, performance.now()); } // gewischt/gescrollt = kein Hochnehmen
}
function walkPtrUp(w, e) {
  const o = w.o; if (!o) return; const G = w.gr, P = w.pr;
  if (G && e.pointerId === G.id) return walkGrabEnd(w, e.type === 'pointercancel' && !G.hist.length);
  if (P && e.pointerId === P.id) { clearTimeout(P.timer); w.pr = null; if (e.type === 'pointerup') walkDodge(o, P.x0, P.y0, performance.now()); } // kurzes Antippen: wie früher ausweichen
}
function walkGrabGo(w) {
  const o = w.o, P = w.pr; w.pr = null; if (!o || !P || !walkGrabOk(w, o)) return; const ts = performance.now();
  if (o.st === 'golf') walkGolfEnd(o, true); walkPress(o, null);
  walkSet(o, 'held', { vx: 0, vy: 0, lean: 0, grabX: o.x, bn: 0 }); /* v3.243: ein Übergang statt 14 Einzelfelder */ w.gr = { id: P.id, x: P.x0, y: P.y0, hist: [{ x: P.x0, y: P.y0, t: ts }] };
  document.body.classList.add('walkgrab'); try { if (navigator.vibrate) navigator.vibrate(18); } catch (er) { /* egal */ }
  walkPuff(o, o.x, o.y - o.hh, 5, ['#ffffff', '#ffe14f']); walkSnd('squeak', true); S.stats.grabs = (S.stats.grabs || 0) + 1;
}
function walkGrabEnd(w, cancel) {
  const G = w.gr, o = w.o; if (!G) return; w.gr = null; document.body.classList.remove('walkgrab'); w.noClickUntil = performance.now() + 450;
  if (typeof walkBubbleDrop === 'function' && walkBubbleDrop(w, o, G, cancel)) return;   // v3.264: in die Rucksack-Blase gesteckt
  if (!o || o.st !== 'held') return; const ts = performance.now(), v = cancel ? { vx: 0, vy: 0 } : walkThrowVel(G.hist, ts);
  o.vx = v.vx; o.vy = v.vy; o.land = 0; o.fallChk = 1; o.bn = 0; o.tb = 0; o.slide = 0;
  if (!v.vx && !v.vy) { // sanft absetzen: liegt eine Fläche knapp unter/neben den Füßen, direkt draufstellen
    const near = o.plats.filter(q => o.x >= q.x1 - 4 && o.x <= q.x2 + 4 && Math.abs(walkSY(q, o.x) - o.y) <= 28).sort((a, b) => Math.abs(walkSY(a, o.x) - o.y) - Math.abs(walkSY(b, o.x) - o.y))[0];
    if (near) { o.fallChk = 0; o.plat = near; o.off0 = clamp(o.x - near.x1, 0, near.w); o.y = walkSY(near, o.x); o.st = 'stand'; o.land = ts; o.idleUntil = ts + 600; walkPuff(o, o.x, o.y - 2, 4, ['#ffffff', '#c9b8e8']); return walkSnd('boing', true); }
  } else { walkSnd('swoosh', true); S.stats.throws = (S.stats.throws || 0) + 1; }
  o.st = 'fling';
}
/* v3.240 Hindernisse im Flug: Tabu-Rechtecke (Eingaben, Zähler, Haken, Tastatur) sind fest. Seitlich = abprallen; von oben = abgleiten; von unten = wegstoßen. */
function walkBump(o) {
  let touch = false;
  for (const t of o.tabu) {
    const bx1 = o.x - o.m, bx2 = o.x + o.m, by1 = o.y - o.hh, by2 = o.y; if (!(bx1 < t.x2 && bx2 > t.x1 && by1 < t.y2 && by2 > t.y1)) continue;
    touch = true; const pxl = Math.min(bx2 - t.x1, t.x2 - bx1), pyl = Math.min(by2 - t.y1, t.y2 - by1), cx = (t.x1 + t.x2) / 2, cy = (t.y1 + t.y2) / 2;
    if (pxl < pyl) { const d = o.x < cx ? -1 : 1; o.x += d * pxl; o.vx = d * Math.max(60, Math.abs(o.vx) * .5); }
    else if (o.y - o.hh / 2 < cy) { o.y -= pyl; o.vy = -Math.abs(o.vy) * .3; o.vx += (o.x < cx ? -1 : 1) * 120; }
    else { o.y += pyl; o.vy = Math.abs(o.vy) * .3; }
    walkSnd('clink');
  }
  o.tb = touch ? (o.tb || 0) + 1 : 0; if (o.tb > 90) { o.tb = 0; o.vx = o.vy = 0; walkPoof(o); } // klemmt fest → Zauber-Hüpfer
}
function walkDodge(o, cx, cy, ts) {
  const w = _wk; if (!w || w.phase !== 'out' || o.hidden || !o.plat || !['stand', 'walk'].includes(o.st) || ts - o.dodgeT < WALK_CFG.dodgeMs || (o.act && (o.act.n === 'zap' || (typeof WALK_EXTRA !== 'undefined' && WALK_EXTRA[o.act.n])))) return; // beim Laserschuss / Außen-Animation nicht ausweichen
  if (Math.hypot(cx - o.x, cy - (o.y - o.hh / 2)) > WALK_CFG.dodgeR) return; o.dodgeT = ts;
  const pl = o.plat, away = cx < o.x ? 1 : -1, want = clamp(o.off0 + away * (WALK_CFG.dodgeR + o.m), 0, pl.w), off = walkSpot(o, pl, want);
  if (off != null && Math.abs(pl.x1 + off - cx) > WALK_CFG.dodgeR * .7) { o.act = null; o.tx = null; o.after = null; o.afterAct = null; o.j = { x0: o.x, y0: o.y, x1: pl.x1 + off, y1: pl.y, t0: ts, T: .35, h: 14, key: pl.key }; o.st = 'jump'; o.plat = null; return; }
  const c = walkReach(o).filter(r => Math.abs(r.q.x1 + r.q.w / 2 - cx) > WALK_CFG.dodgeR)[0]; if (c) return walkJump(o, c.q, ts, .45, 18);
  walkPoof(o);
}
/* Quest abgehakt (Aufruf aus grantHabit) → das Pixelmonster jubelt dort, wo es gerade ist. */
function walkCheer() {
  try { const w = _wk, o = w && w.o; if (!o || w.phase !== 'out' || o.hidden) return;
    // v3.243 Vorrang: Eine erledigte Quest ist wichtiger als jede Spaß-Animation – laufende Geste/Szene/Außen-Animation/Golf wird beendet
    if (typeof _cz !== 'undefined' && _cz && _cz.mini && typeof czRestore === 'function') czRestore('user');
    if (o.st === 'golf') walkGolfEnd(o, true);
    if (o.act && !['cheer', 'hold'].includes(o.act.n)) { o.act = null; o.zap = null; o.bf = null; }
    o.cheerDue = performance.now(); o.idleUntil = 0;
    setTimeout(() => { if (_wk === w && w.o === o && o.cheerDue && o.plat && ['stand', 'walk'].includes(o.st)) { o.cheerDue = 0; o.tx = null; walkAct(o, 'cheer', performance.now()); walkSnd('happy', true); } }, 350); } catch (e) { logErr('65:cheer', e); }
}
function walkThink(o, w, p, ts) {
  const pl = o.plat; if (!pl) return;
  if (w.phase === 'back') return walkBackThink(o, ts);
  if (walkHit(o, pl, o.off0)) { const off = walkSpot(o, pl, o.off0); if (off != null && walkPathOk(o, pl, o.off0, off)) { o.tx = off; return; } const c = walkReach(o)[0]; return c ? walkJump(o, c.q, ts) : walkPoof(o); } // steht im Weg → weg da
  if (_wkDev && walkDevRun(o, _wkDev, ts)) return;
  if (o.cheerDue && performance.now() - o.cheerDue < 4000) { o.cheerDue = 0; walkAct(o, 'cheer', ts); return walkSnd('happy', true); }   // v3.243: Quest-Jubel hat Vorrang
  const busy = walkBusy(); walkMoodTick(o, ts);
  if (o.wantAct) { const a = o.wantAct; o.wantAct = null; if (!busy) return walkAct(o, a, ts); }
  if (o.newQ && !busy && !o.modal) { const q = walkPlat(o, o.newQ); o.newQ = null; if (q && q !== pl && walkSpot(o, q, q.w / 2) != null) { o.wantAct = 'read'; return walkJump(o, q, ts); } if (q === pl && (o.hist || []).slice(-1)[0] !== 'read') return walkAct(o, 'read', ts, 'excl'); }   // v3.244: neue Quest → neugierig hin und lesen
  if (o.modal && pl.mod && !busy && Math.random() < .3) { const md = walkModMood(typeof modalTitle !== 'undefined' ? modalTitle : ''); if (md) return walkAct(o, md.act, ts, md.bub); }   // v3.243: passend zum Fenster
  if (o.afterExtra) { const ne = o.afterExtra; o.afterExtra = null; if (typeof walkExtraStart === 'function' && walkExtraStart(o, ne, ts, true)) return; } /* v3.224: Ziel erreicht → Außen-Animation starten */
  const tired = p.st.energy < 60, glad = p.st.fun > 70, opts = [];
  Object.entries(WALK_ACTS).forEach(([n, A]) => {
    if (!A.w || n === o.lastAct && n !== 'walk') return; if (!walkActAllowed(n)) return; /* v3.269: Art (friedlich/Zerstörung) ausgeschaltet */ if (A.typ && !A.typ.includes(pl.typ)) return; if (A.tag && A.tag !== pl.tag) return; if (A.minW && pl.w < A.minW) return;
    if (o.modal && ['nap', 'coffee', 'dance', 'butterfly'].includes(n)) return; // im Fenster: ruhig bleiben (v3.243: Klettern/Hüpfen erlaubt)
    if (busy && !WALK_CALM.includes(n)) return;   // v3.243: du arbeitest gerade → nur ruhige Gesten
    let wt = A.w; if (tired && ['sit', 'nap', 'yawn', 'edge'].includes(n)) wt *= 2.5; if (tired && ['dance', 'hop', 'hop2'].includes(n)) wt *= .5; if (glad && ['dance', 'whistle', 'wave'].includes(n)) wt *= 1.6;
    opts.push([n, walkWeight(n, wt, o.hist, o.cur, o.bore)]);   // v3.244: Gedächtnis + Stimmung
  });
  let n = walkPickW(opts) || (busy ? 'look' : 'walk');
  if (busy) o.idleUntil = ts + 1500;   // ruhiger Takt
  if (n === 'walk') { const off = walkSpot(o, pl, rint(0, Math.round(pl.w))); if (off != null && Math.abs(off - o.off0) >= 25 && walkPathOk(o, pl, o.off0, off)) o.tx = off; o.idleUntil = ts + 300; o.lastAct = 'walk'; return; }
  if (n === 'hop2') {
    const c = walkReach(o); if (!c.length) { if (Math.random() < .35) walkPoof(o); return walkAct(o, 'look', ts); }
    const ropes = c.filter(r => r.rope), springs = c.filter(r => r.spring), hops = c.filter(r => !r.rope && !r.spring); o.lastAct = 'hop2';
    if (springs.length && (!hops.length || Math.random() < WALK_CFG.springChance) && (!ropes.length || Math.random() < .5)) return walkSpringGo(o, pick(springs).q, ts); /* v3.231: Abwechslung Seil ↔ Feder */
    if (ropes.length && (!hops.length || Math.random() < WALK_CFG.ropeChance)) return walkRopeGo(o, pick(ropes).q, ts);
    if (!hops.length) return walkAct(o, 'look', ts);
    const t = pick(hops.sort((a, b) => a.gap + Math.abs(a.up) / 2 - b.gap - Math.abs(b.up) / 2).slice(0, 4)); const off = clamp(t.q.x1 + t.q.w / 2 - pl.x1, o.m, Math.max(o.m, pl.w - o.m)); if (walkPathOk(o, pl, o.off0, off)) { o.tx = off; o.after = t.q.key; } else walkJump(o, t.q, ts); return;
  }
  if (n === 'golf') { if (!o.modal && performance.now() - (o.golfAt || -9e9) > WALK_CFG.golfGapMs) return walkGolfStart(o, ts); n = 'look'; }
  if (n === 'zap') { if (!o.modal && !walkQuiet() && performance.now() - (o.zapAt || -9e9) > WALK_CFG.zapGapMs && walkZapStart(o, ts)) return; n = 'look'; }
  if (n === 'scene') { const ids = walkSceneIds().filter(h => h !== o.lastScene); if (ids.length) return walkScene(o, pick(ids), ts); n = 'sit'; }
  if (n === 'edge') { // zur Kante laufen, dort mit Baumelbeinen sitzen
    const side = o.off0 < pl.w / 2 ? -1 : 1, edge = side < 0 ? o.m * .6 : pl.w - o.m * .6;
    if (!walkHit(o, pl, edge) && walkPathOk(o, pl, o.off0, edge)) { o.tx = edge; o.afterAct = 'edge'; o.edgeSide = side; o.lastAct = 'edge'; return; }
    n = 'sit';
  }
  if ((typeof WALK_EXTRA !== 'undefined' && WALK_EXTRA[n])) { if (walkExtraStart(o, n, ts)) return; n = 'look'; } /* v3.224 Außen-Animationen (65-welt-extras) */
  walkAct(o, n, ts);
}
function walkBackThink(o, ts) {
  if (o.st !== 'suck') return walkPortalLeave(o, ts);   /* v3.257: Portal öffnet sich neben dem Pixelmonster und saugt es ein */
  const d = walkDoorScreen(); if (!d) return walkFinish('done');
  const dist = Math.hypot(d.x - o.x, d.y - o.y);
  if (dist < 170 && o.y - d.y < 150) return walkJump(o, null, ts, .6, 26, d);
  if (++o.backN > 10) { walkPuff(o, o.x, o.y - o.hh / 2, 10, ['#ffffff', '#5ce1e6']); return walkJump(o, null, ts, .5, 20, d); }
  const pl = o.plat, here = Math.hypot(pl.x1 + pl.w / 2 - d.x, pl.y - d.y), dd = q => Math.hypot(q.x1 + q.w / 2 - d.x, q.y - d.y);
  const L = walkReach(o).map(r => ({ r, d: dd(r.q) })).filter(x => x.d < here - 8).sort((a, b) => a.d - b.d); let c = L[0];
  // v3.185: Heimweg öfter mit Seil und Haken – auch wenn ein Hüpfer ginge (ähnlich nah an der Tür)
  const rp = L.find(x => x.r.rope && x.d <= (c ? c.d : 1e9) + 90); if (rp && Math.random() < WALK_CFG.ropeChanceHome) c = rp;
  if (!c) { // keine Fläche zum Hüpfen: Seil mit größerer Reichweite zu einer höheren Fläche näher an der Tür …
    const up = o.plats.filter(q => q.key !== pl.key && q.y < pl.y - WALK_CFG.jumpUp && pl.y - q.y <= WALK_CFG.ropeUpHome && q.x1 <= o.x + 120 && q.x2 >= o.x - 120 && q.y - o.hh > o.top - 4 && dd(q) < here - 8 && walkSpot(o, q, q.w / 2) != null).sort((a, b) => dd(a) - dd(b))[0];
    if (up) return walkRopeGo(o, up, ts);
    // … sonst ein großer, sichtbarer Bogensprung direkt in die Tür (früher: Zauber-Teleport auf das Gerät)
    return walkJump(o, null, ts, clamp(dist / 520, .75, 1.3), Math.max(60, (o.y - d.y) * .35 + 40), d);
  }
  if (c.r.spring) return walkSpringGo(o, c.r.q, ts);
  if (c.r.rope) return walkRopeGo(o, c.r.q, ts);
  o.tx = clamp(c.r.q.x1 + c.r.q.w / 2 - pl.x1, o.m, Math.max(o.m, pl.w - o.m)); o.after = c.r.q.key;
}
/* ---------- Alltagsszenen draußen: dieselben Pixel-FX-Szenen wie im Zimmer, auf eigener transparenter 80×64-Fläche ---------- */
function walkSceneIds() { return typeof PFX_DEFS === 'undefined' ? [] : WALK_SCENES.filter(h => PFX_DEFS[h] && !PFX_DEFS[h].top && !PFX_DEFS[h].tap); }
function walkScene(o, h, ts) {
  const def = PFX_DEFS[h]; if (!def) return walkAct(o, 'look', ts);
  walkAct(o, 'scene', ts); o.act.h = h; o.act.dur = def.dur || PFX_SCENE_SEC; o.act.bub = null; o.lastScene = h;
}
/* Zeichnet Szene + Pixelmonster in o.sc (LCD-Koordinaten, Figur bei x = 40 auf GROUND) und gibt die Fläche zurück. */
function walkSceneFrame(o, p, a, ts) {
  const def = PFX_DEFS[a.h]; if (!def) { o.act = null; return null; }
  const sc = o.sc || (o.sc = Object.assign(document.createElement('canvas'), { width: W, height: H })), cx = sc.getContext('2d'); cx.imageSmoothingEnabled = false; cx.clearRect(0, 0, W, H);
  const t = (ts - a.t0) / 1000, g = speciesGeo(p.stage, p.line), pet = Object.assign(Object.create(p), { x: 40 }), pose = pfxPose(def, t, pet, g);
  const ox = 40 + pose.dx, oy = GROUND - g.bottom + pose.dy, A = pfxAnchor(pet, g, ox, oy);
  let limb = {}; const fp = PFX_FACE_KEYS.some(k => pose[k] != null && pose[k] !== 0);
  if (fp || pose.armL != null || pose.armR != null || pose.legL != null || pose.legR != null || pose.turn || pose.nod) { limb = { armL: pose.armL, armR: pose.armR, legL: pose.legL, legR: pose.legR, turn: pose.turn || 0, nod: pose.nod || 0 }; if (fp) PFX_FACE_KEYS.forEach(k => { if (pose[k] != null) limb[k] = pose[k]; }); }
  if (def.back) def.back(cx, t, A);
  drawPetCached(cx, p.line, p.stage, Object.assign({ mood: pose.mood || petMood(p), shiny: p.shiny, blink: false, frame: FRAME, squash: pose.squash || 0, armsUp: !!pose.armsUp, step: !!pose.step, look: p.look }, limb), p.equip, ox, oy);
  if (def.front) def.front(cx, t, A);
  return sc;
}
/* ---------- DEV-Pult „Draußen“ (95-dev-pixel-menu.js): Beschäftigungen draußen einzeln testen ---------- */
let _wkDev = null; // gewünschte Aktion, läuft beim nächsten „Nachdenken“ der Figur (öffnet notfalls erst die Tür)
const WALK_DEV_NAMES = { hop2: ['↗️', 'Fläche wechseln'], rope: ['🪝', 'Enterhaken'], spring: ['🌀', 'Sprungfeder (hoch/weit)'], chute: ['🪂', 'Fallschirm (nach unten)'], golf: ['⛳', 'Golf (5 Löcher)'], zap: ['🔫', 'Gegner-Alarm (Laser)'], look: ['👀', 'Umschauen'], wave: ['👋', 'Winken'], sit: ['🪑', 'Sitzen'],
  edge: ['🦵', 'Kante, Baumelbeine'], yawn: ['🥱', 'Gähnen'], hop: ['⬆️', 'Hüpfen'], stretch: ['🙆', 'Strecken'], scratch: ['🤚', 'Kratzen'], whistle: ['🎶', 'Pfeifen'],
  butterfly: ['🦋', 'Schmetterling'], coffee: ['☕', 'Kaffeepause'], dance: ['💃', 'Tänzchen'], nap: ['💤', 'Nickerchen'], gaze: ['🔭', 'Aussicht'], count: ['🪙', 'Münzen zählen'],
  read: ['📋', 'Quest lesen'], hide: ['🫣', 'Verstecken (Tab-Leiste)'], cheer: ['🎉', 'Jubel (Quest)'], hold: ['😱', 'Festhalten (Scrollen)'],
  ausbruch: ['🔨', 'Ausbruch in die echte Welt (3D)'] };   // v3.308: 65-welt-ausbruch.js
function walkDevList() {
  const out = [{ id: 'door', ico: '🌀', name: S.walk ? 'Port schließen' : 'Port öffnen', desc: 'Magischen Port öffnen bzw. schließen' }, { id: 'meter', ico: '📈', name: (typeof _takt !== 'undefined' && _takt.meter) ? 'Leistungsmesser aus' : 'Leistungsmesser an', desc: 'Bildzeit, laufende Schleifen, Speicher (v3.243)' }];
  Object.keys(WALK_DEV_NAMES).forEach(n => out.push({ id: n, ico: WALK_DEV_NAMES[n][0], name: WALK_DEV_NAMES[n][1], desc: 'Draußen: ' + WALK_DEV_NAMES[n][1] }));
  if (typeof polStartOutside === 'function') out.push({ id: 'pol:snap', ico: '📸', name: 'Polaroid: Foto von dir', desc: 'Sofortbild draußen' }, { id: 'pol:itch', ico: '🍑', name: 'Polaroid: Mich juckt\'s', desc: 'Fragt erst, dann Foto' });
  walkSceneIds().forEach(h => { const it = (typeof DEV_PIXEL_CONTENT !== 'undefined' ? DEV_PIXEL_CONTENT : []).find(x => x.handler === h && x.group === 'alltag'); const t = it ? it.title : h; const m = String(t).match(/^(\p{Extended_Pictographic}️?)\s*/u);
    out.push({ id: 'scene:' + h, ico: m ? m[1] : '🎬', name: 'Szene · ' + String(t).replace(/^(\p{Extended_Pictographic}️?)\s*/u, '').replace(/^Alltag · /, ''), desc: 'Alltagsszene draußen' }); });
  return out;
}
function walkDevGo(id) {
  if (id === 'door') { if (S.walk) walkClose('user'); else walkStart(); return; }
  if (id === 'meter') { if (typeof taktMeter === 'function') taktMeter(!_takt.meter); return; }
  _wkDev = id;
  if (!S.walk) { walkStart(); if (S.walk) toast('🌀 Der Port geht auf – die Aktion startet, sobald das Pixelmonster draußen ist.', 2200); return; }
  const o = _wk && _wk.o; if (o && o.plat && ['stand', 'walk'].includes(o.st)) { o.idleUntil = 0; o.tx = null; o.act = null; }
}
function walkDevStop() { _wkDev = null; const o = _wk && _wk.o; if (!o) return; if (o.st === 'golf') walkGolfEnd(o, true); o.act = null; o.tx = null; o.after = null; o.afterAct = null; }
/* Führt die DEV-Aktion aus; true = erledigt bzw. unterwegs. Fehlt der passende Platz, zaubert sich die Figur erst dorthin. */
function walkDevRun(o, id, ts) {
  const pl = o.plat; if (!pl || o.modal) return false;
  const n = id.startsWith('scene:') ? 'scene' : id.startsWith('pol:') ? 'pol' : id, A = n === 'pol' ? { minW: 80 } : WALK_ACTS[n] || {}, fits = q => (!A.typ || A.typ.includes(q.typ)) && (!A.tag || A.tag === q.tag) && (!A.minW || q.w >= A.minW) && walkSpot(o, q, q.w / 2) != null;
  if (n === 'rope') { const c = walkReach(o).filter(r => r.rope); if (c.length) { _wkDev = null; walkRopeGo(o, c[0].q, ts); return true; }
    const keep = o.plat, from = o.plats.filter(q => q.key !== pl.key && walkSpot(o, q, q.w / 2) != null).find(q => { o.plat = q; const ok = walkReach(o).some(r => r.rope); o.plat = keep; return ok; }); // Startplatz mit Seil-Ziel suchen
    if (from) { walkPoof(o, from); return true; } _wkDev = null; toast('Auf dieser Seite gibt es gerade keine Ebene für den Enterhaken.'); return false; }
  if (n === 'spring') { _wkDev = null; const c = walkReach(o).filter(r => r.spring); if (c.length) { walkSpringGo(o, pick(c).q, ts); return true; }
    const q = o.plats.filter(x => x.key !== pl.key && x.y < pl.y - 40 && x.y - o.hh > o.top && walkSpot(o, x, x.w / 2) != null).sort((a, b) => Math.hypot(a.x1 + a.w / 2 - o.x, a.y - o.y) - Math.hypot(b.x1 + b.w / 2 - o.x, b.y - o.y))[0]; if (q) { walkSpringGo(o, q, ts); return true; } toast('Keine höhere Ebene in Reichweite.'); return false; }
  if (n === 'chute') { _wkDev = null; const q = o.plats.filter(x => x.key !== pl.key && x.y > pl.y + 120 && walkSpot(o, x, x.w / 2) != null).sort((a, b) => b.y - a.y)[0]; if (q) { const off = walkSpot(o, q, clamp(o.x - q.x1, 0, q.w)); walkChute(o, q, ts, q.x1 + (off ?? q.w / 2), q.y); return true; } toast('Keine tiefere Ebene für den Fallschirm.'); return false; }
  if (n === 'hop2') { _wkDev = null; const c = walkReach(o).filter(r => !r.rope && !r.spring); if (c.length) { walkJump(o, pick(c).q, ts); return true; } walkPoof(o); return true; }
  if (n === 'golf') { _wkDev = null; o.golfAt = -9e9; walkGolfStart(o, ts); return true; }
  if (n === 'ausbruch') { _wkDev = null; return walkAusbruchStart(o, ts); }   // v3.308: Glas bricht, 3D-Pixelmon kommt heraus (nur DEV)
  if (n === 'zap') { _wkDev = null; if (!walkZapStart(o, ts)) toast('Gerade kein freier Platz für einen Gegner.'); return true; }
  if ((typeof WALK_EXTRA !== 'undefined' && WALK_EXTRA[n])) { _wkDev = null; if (!walkExtraStart(o, n, ts, true)) toast('Gerade kein passender Platz dafür – gleich nochmal versuchen.'); return true; } /* v3.224 */
  if (!fits(pl)) { const q = o.plats.filter(fits).sort((a, b) => Math.hypot(a.x1 + a.w / 2 - o.x, a.y - o.y) - Math.hypot(b.x1 + b.w / 2 - o.x, b.y - o.y))[0];
    if (!q) { _wkDev = null; toast('Dafür gibt es auf dieser Seite keinen passenden Platz (' + (A.tag || (A.typ || []).join('/') || 'breiter Boden') + ').'); return false; }
    walkPoof(o, q); return true; } // nächstes Nachdenken startet die Aktion
  _wkDev = null;
  if (n === 'scene') { walkScene(o, id.slice(6), ts); return true; }
  if (n === 'pol') { const k = id.slice(4); if (k === 'itch') polItchAsk(true); else polStartOutside('snap', true); return true; }
  if (n === 'edge') { const side = o.off0 < pl.w / 2 ? -1 : 1, edge = side < 0 ? o.m * .6 : pl.w - o.m * .6; if (!walkHit(o, pl, edge) && walkPathOk(o, pl, o.off0, edge)) { o.tx = edge; o.afterAct = 'edge'; o.edgeSide = side; return true; } }
  walkAct(o, n === 'edge' ? 'sit' : n, ts); return true;
}
/* ---------- Golf (Konzept E): Beschäftigung, kein Spiel. Figur läuft frei über den Bildschirm, alles bleibt bedienbar. ---------- */
// Lochpositionen (Bildschirm-Koordinaten): 4 Randbereiche in zufälliger Reihenfolge, das letzte ungefähr mittig. rnd = Zufall (0…1)
function walkGolfHoles(w, h, top, bot, rnd = Math.random, tabu = []) {
  const m = 44, out = [], zones = [[0, 0], [1, 0], [1, 1], [0, 1]];
  for (let i = zones.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [zones[i], zones[j]] = [zones[j], zones[i]]; }
  const H = Math.max(120, bot - top), Wd = Math.max(120, w - 2 * m), free = (x, y) => !tabu.some(t => x > t.x1 - 30 && x < t.x2 + 30 && y > t.y1 - 30 && y < t.y2 + 30);
  const far = (x, y) => out.every(q => Math.hypot(q.x - x, q.y - y) >= WALK_CFG.golfMinDist);
  zones.concat([null]).forEach(z => {
    let best = null;
    for (let k = 0; k < 30; k++) {
      const x = z ? (z[0] ? w - m - rnd() * Wd * .3 : m + rnd() * Wd * .3) : w / 2 + (rnd() - .5) * w * .24;
      const y = z ? (z[1] ? bot - rnd() * H * .3 : top + rnd() * H * .3) : top + H / 2 + (rnd() - .5) * H * .2;
      best = { x: Math.round(x), y: Math.round(y) }; if (far(x, y) && free(x, y)) break;
    }
    out.push(best);
  });
  return out;
}
function walkGolfStart(o, ts) {
  const nav = document.getElementById('nav'), bot = Math.min(o.bot || innerHeight, nav && nav.offsetHeight ? nav.getBoundingClientRect().top - 30 : innerHeight - 90);
  o.golf = { holes: walkGolfHoles(innerWidth, innerHeight, o.top + 30, bot, Math.random, o.tabu), i: 0, ph: 'open', t0: ts, strokes: 0 };
  const G = o.golf; walkSet(o, 'golf', { golf: G, golfAt: ts }); o.lastAct = 'golf';
}
function walkGolfEnd(o, done) {
  if (!o.golf) return; if (done && o.golf.i >= o.golf.holes.length) { S.stats.golf = (S.stats.golf || 0) + 1; if (typeof checkAch === 'function') checkAch(); } o.golf = null; o.ball = null; o.st = 'fall'; o.vy = 0; o.act = null;
  if (done) { const q = o.plats.filter(c => walkSpot(o, c, c.w / 2) != null).sort((a, b) => Math.hypot(a.x1 + a.w / 2 - o.x, a.y - o.y) - Math.hypot(b.x1 + b.w / 2 - o.x, b.y - o.y))[0]; if (q) walkJump(o, q, performance.now(), .7, 30); }
}
function walkGolfUpdate(o, dt, ts) {
  const G = o.golf, hole = G.holes[G.i], t = (ts - G.t0) / 1000, go = ph => { G.ph = ph; G.t0 = ts; };
  if (!hole) return walkGolfEnd(o, true);
  if (G.ph === 'open') { if (t > .45) { G.stand = Math.min(Math.hypot(hole.x - o.x, hole.y - o.y), 120 + Math.random() * 90); go('walk'); } return; }
  if (G.ph === 'walk') { // frei auf das Loch zu, bis Schlagdistanz erreicht
    const dx = hole.x - o.x, dy = hole.y - o.y, d = Math.hypot(dx, dy);
    if (d <= G.stand + 1) { o.ball = { x: o.x + Math.sign(dx || 1) * o.m * .9, y: o.y }; G.dir = Math.sign(dx || 1); return go('aim'); }
    const step = Math.min(d - G.stand, WALK_CFG.golfSpeed * dt); o.x += dx / d * step; o.y += dy / d * step; o.dir = Math.sign(dx) || o.dir; return;
  }
  if (G.ph === 'aim') { if (t > .9) { go('swing'); walkSnd('swoosh', true); } return; }
  if (G.ph === 'swing') { if (t > .3) { G.strokes++; const b = o.ball; G.fly = { x0: b.x, y0: b.y, T: clamp(Math.hypot(hole.x - b.x, hole.y - b.y) / 300, .5, 1.3) }; walkSnd('hit', true); go('fly'); } return; }
  if (G.ph === 'fly') {
    const F = G.fly, e = Math.min(1, t / F.T), d = Math.hypot(hole.x - F.x0, hole.y - F.y0);
    o.ball = { x: F.x0 + (hole.x - F.x0) * e, y: F.y0 + (hole.y - F.y0) * e - Math.sin(e * Math.PI) * Math.min(120, d * .35), s: 1 };
    if (e >= 1) { walkSnd('blub', true); go('sink'); } return;
  }
  if (G.ph === 'sink') { o.ball = t < .3 ? { x: hole.x, y: hole.y + t * 10, s: 1 - t / .3 } : null; if (t > .9) go('close'); return; }
  if (G.ph === 'close') { if (t > .45) { G.i++; if (G.i >= G.holes.length) { walkSnd('happy', true); o.golfCheer = ts; return walkGolfEnd(o, true); } go('open'); } }
}
/* v3.227: echtes Loch IN der Bildschirmoberfläche (Draufsicht, ohne Fahne): Splitter beim Aufbrechen, dunkle Tiefe, hinten die
   beleuchtete Innenwand, vorne die helle Schnittkante; beim Schließen wächst es mit einem Funkeln wieder zu. Gezeichnet im Pixelraster b. */
function walkHoleDraw(c, x, y, rx, ry, b, glow) {
  const cell = Math.max(2, Math.round(b)), inE = (px, py, ax, ay) => ((px * px) / (ax * ax) + (py * py) / (ay * ay)) <= 1;
  for (let py = -ry - cell; py <= ry + cell; py += cell) for (let px = -rx - cell; px <= rx + cell; px += cell) {
    const cx = px + cell / 2, cy = py + cell / 2, ins = inE(cx, cy, rx, ry), ring = !ins && inE(cx, cy, rx + cell, ry + cell);
    if (!ins && !ring) continue; let col;
    if (ring) col = cy > 0 ? 'rgba(255,255,255,.85)' : 'rgba(10,6,18,.55)';                         // vorne helle Schnittkante, hinten Schattenrand
    else { const v = (cy + ry) / (2 * ry); col = v < .28 ? '#4a3d66' : v < .42 ? '#2a2140' : '#0b0716'; if (v < .28 && glow) col = '#5a4a7a'; } // hinten Innenwand, dann Tiefe
    c.fillStyle = col; c.fillRect(Math.round(x + px), Math.round(y + py), cell, cell);
  }
}
function walkGolfDraw(c, o, ts, b) {
  const G = o.golf; if (!G) return; const hole = G.holes[G.i]; if (!hole) return; const t = (ts - G.t0) / 1000;
  const sc = G.ph === 'open' ? Math.min(1, t / .35) : G.ph === 'close' ? Math.max(0, 1 - t / .4) : 1, x = Math.round(hole.x), y = Math.round(hole.y);
  if (G.ph === 'open' && !G.chips) { G.chips = 1; walkPuff(o, x, y, 14, ['#ffffff', '#d8d0ec', '#9a8ab8', '#1a1030']); walkSnd('crack', true); }
  if (G.ph === 'close' && !G.seal) { G.seal = 1; walkPuff(o, x, y, 10, ['#ffffff', '#ffe14f', '#cdefff']); }
  if (G.ph !== 'close') G.seal = 0; if (G.ph !== 'open') G.chips = 0;
  if (sc <= 0) return; const rx = Math.max(2, Math.round(9 * b * sc)), ry = Math.max(2, Math.round(rx * .45));
  if (G.ph === 'open' && t < .25) { c.save(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = Math.max(1, b / 2); for (let k = 0; k < 6; k++) { const a = k * 1.05 + .3, L = rx * (1.2 + (k % 2) * .5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L * .5); c.stroke(); } c.restore(); } // Riss vor dem Aufbrechen
  walkHoleDraw(c, x, y, rx, ry, b, G.ph === 'sink');
  if (G.ph === 'sink' && t < .6) { c.save(); c.globalAlpha = 1 - t / .6; c.fillStyle = '#ffe14f'; for (let k = 0; k < 5; k++) c.fillRect(Math.round(x + (k - 2) * b * 1.5), Math.round(y - ry - b * 2 - t * 20 - (k % 2) * b), b, b); c.restore(); }
}
/* ---------- Enterhaken: zu hohe Ebene → erst unter den Ankerpunkt laufen, dann Haken werfen und hochziehen ---------- */
/* ---------- v3.195 Gegner-Alarm: ein Arena-Gegner (eigene Figuren aus FOES) taucht an einer zufälligen freien Stelle auf.
   Das Pixelmonster zögert nicht: Ausruf, Laser, Gegner zerplatzt in Pixel und ist weg. Nur Optik – nichts zählt als Kampf. ---------- */
const WALK_ZAP_T = { see: .35, aim: 1.0, fire: 1.55, boom: 1.9 };   // Zeitpunkte (s): entdeckt → Riesen-Laser raus → Strahl → Sprengung
// Sprüche passend zum Gegner (lustig, süß, kindgerecht); WALK_ZAP_SAY._ = für jeden Gegner
const WALK_ZAP_SAY = {
  _: ['Monster-Alarm! Ich übernehme.', 'Keine Angst, ich mach das schon.', 'Dich kenn ich! Und tschüss!', 'Laser bereit, Mut bereit.', 'Ich zähl bis drei. Eins …', 'Huch, ein Monster! Ganz kurz stillhalten …', 'Kein Problem, ich hab da was Großes dabei!', 'Monster gesichtet. Monster gleich weg.', 'Achtung, jetzt wird es laut!', 'Hallo Monster! Und tschüss!', 'Mein Laser ist größer als ich. Das ist Absicht!'],
  smoke: ['Rauch-Dämon? Ich puste zurück – mit Laser!', 'Hier wird nicht gequalmt!'],
  weed: ['Nebelgeist, du vernebelst mir die Aussicht!', 'Klare Sicht, bitte!'],
  alc: ['Flaschengeist, zurück in die Flasche – in kleinen Stücken!', 'Korken knallen? Nein, Monster knallen!'],
  vape: ['Dampf-Phantom? Ich mach Dampf!', 'Wölkchen weg!'],
  energy: ['Koffein-Kobold, du bist mir zu hibbelig!', 'Ich bin wach genug, danke!'],
  gamble: ['Zocker-Automat! Drei Kirschen … und BUMM!', 'Jackpot! Für mich!'],
  candy: ['Zucker-Monster? Viel zu süß – Laser an!', 'Karies-Alarm!'],
  film: ['Schleicher, hier wird nicht geschlichen!', 'Kanal gewechselt!'],
  hund: ['Innerer Schweinehund? Heute nicht, Hündchen!', 'Sitz! Platz! Laser!'],
  phone: ['Doomscroll-Dämon, ich wisch dich weg!', 'Bildschirmzeit: abgelaufen!'],
  social: ['Follower-Fürst, ich folge dir nicht!', 'Gefällt mir … nicht!'],
  golem: ['Aufschieb-Golem? Nix da, sofort!', 'Ich schieb nix auf – nur den Laser an!'],
  oni: ['Impulskauf-Oni, du landest nicht im Warenkorb!', 'Zurück an den Absender!'],
  slime: ['Fastfood-Schleim, igitt, mit extra Laser!', 'Einmal Schleim zum Mitnehmen – in Stücken!'],
  couch: ['Couch-Troll, aufstehen ist angesagt!', 'Sofa-Alarm! Bewegung!'],
  shadow: ['Schatten, ich mach dir Licht!', 'Keiner ist allein – ich bin ja da!'],
  owl: ['Nachteulen-Geist, ab ins Bett mit dir!', 'Gute Nacht … für immer!'],
  chaos: ['Chaos-Krake, ich räum dich auf!', 'Acht Arme, null Chance!'],
  block: ['Blockade-Blob, ich bin dann mal durch!', 'Weg frei!']
};
const walkZapLine = id => pick((WALK_ZAP_SAY[id] || []).concat(WALK_ZAP_SAY._));
const WALK_ZAP_FONT = { B: ['##.', '#.#', '##.', '#.#', '##.'], U: ['#.#', '#.#', '#.#', '#.#', '###'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], '!': ['#', '#', '#', '.', '#'],
  Z: ['###', '..#', '.#.', '#..', '###'], A: ['.#.', '#.#', '###', '#.#', '#.#'], P: ['##.', '#.#', '##.', '#..', '#..'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'] };
const WALK_ZAP_BOOM = ['BUMM!', 'ZAPP!', 'KAWUMM!', 'BAMM!'];
function walkZapSpot(w, h, top, bot, px, py, rnd = Math.random, tabu = []) {
  const m = 40, free = (x, y) => !tabu.some(t => x > t.x1 - 26 && x < t.x2 + 26 && y > t.y1 - 26 && y < t.y2 + 26);
  for (let k = 0; k < 40; k++) { const x = Math.round(m + rnd() * Math.max(1, w - 2 * m)), y = Math.round(top + 30 + rnd() * Math.max(1, bot - top - 60));
    if (Math.hypot(x - px, y - py) >= WALK_CFG.zapMinDist && free(x, y)) return { x, y }; }
  return null;
}
function walkZapStart(o, ts) {
  if (typeof FOES === 'undefined' || !FOES.length || typeof foeThumb !== 'function') return false;
  const nav = document.getElementById('nav'), bot = Math.min(o.bot || innerHeight, nav && nav.offsetHeight ? nav.getBoundingClientRect().top - 20 : innerHeight - 90);
  const at = walkZapSpot(innerWidth, innerHeight, o.top + 70, bot,   // oben Platz lassen für Hinweise (Toasts)
    o.x, o.y - o.hh / 2, Math.random, o.tabu); if (!at) return false;
  const pool = FOES.filter(f => f.look !== (o.zapLook || '')), f = pick(pool.length ? pool : FOES);
  o.zap = { look: f.look, x: at.x, y: at.y, dir: at.x < o.x ? -1 : 1, t0: ts, boom: false, word: pick(WALK_ZAP_BOOM), bits: [] }; o.zapLook = f.look; o.zapAt = ts;
  o.tx = null; o.after = null; o.afterAct = null; walkAct(o, 'zap', ts); walkPuff(o, at.x, at.y, 8, ['#ffffff', '#b9a8e8']); walkSnd('gasp', true);
  if (!walkQuiet()) toast(walkSay('ruft: „' + walkZapLine(f.id) + '“'), 2800);
  if (typeof track === 'function') track('walk_zap', { foe: f.id }); return true;
}
function walkZapGun(c, o, Z, t, gx, gy, u, dir) { // übergroße Spielzeug-Laserkanone (Pixel-Blöcke à u px), zeigt in Blickrichtung
  const T = WALK_ZAP_T, pop = Math.min(1, (t - T.aim) / .15), q = u * (pop < 1 ? .4 + pop * .6 : 1), rec = t > T.fire && t < T.fire + .25 ? (1 - (t - T.fire) / .25) * 3 : 0;
  const X = x => Math.round(gx + dir * (x - rec) * q), Y = y => Math.round(gy + y * q);
  const R = (x, y, w, h, col) => { c.fillStyle = col; const a = X(x), b2 = X(x + w); c.fillRect(Math.min(a, b2), Y(y), Math.max(1, Math.abs(b2 - a)), Math.max(1, Math.round(h * q))); };
  const O = (x, y, w, h) => R(x - 1, y - 1, w + 2, h + 2, '#1a1030');
  O(-3, -5, 3, 3); O(0, -6, 15, 5); O(14, -5, 6, 3); O(20, -6, 2, 5); O(2, -1, 3, 5); O(6, -9, 5, 3); O(8, -11, 1, 2);
  R(-3, -5, 3, 3, '#8a7cff'); R(0, -6, 15, 5, '#ff5ab0'); R(0, -6, 15, 1, '#ff9fd2'); R(0, -2, 15, 1, '#c42f84'); R(4, -6, 1, 5, '#ffe14f'); R(9, -6, 1, 5, '#ffe14f');
  R(14, -5, 6, 3, '#8a7cff'); R(14, -5, 6, 1, '#b9b0ff'); R(20, -6, 2, 5, '#5ce1e6'); R(2, -1, 3, 5, '#6d3fd9'); R(6, -9, 5, 3, '#5ce1e6'); R(7, -9, 3, 1, '#b8fbff');
  R(8, -11, 1, 2, '#ffffff'); R(8, -12, 1, 1, Math.floor(t * 8) % 2 ? '#ff3d6d' : '#ffe14f');             // Antenne blinkt
  return { x: X(22), y: Y(-3.5) };                                                                       // Mündung
}
function walkZapDraw(c, o, ts, b, px, py) {
  const Z = o.zap, A = o.act; if (!A || A.n !== 'zap') { o.zap = null; return; }   // abgebrochen (Fenster, Fallen, Heimweg) → Gegner weg
  const t = (ts - Z.t0) / 1000, T = WALK_ZAP_T, k = o.k, u = Math.max(2, Math.round(o.hh / 15)), img = foeThumb(Z.look, 48), S0 = Math.round(48 * k * WALK_CFG.zapSize);
  if (t < T.boom) {                                                                              // Gegner: ploppt auf, wackelt, zittert beim Treffer, wird hell
    const s = Math.round(S0 * Math.min(1, t / T.see)), wob = Math.round(Math.sin(t * 9) * k * .6), hit = t > T.fire, sh = hit ? (Math.floor(t * 40) % 2 ? 2 : -2) * k : wob, gr = hit ? 1 + (t - T.fire) * .5 : 1;
    if (s > 0) { c.save(); if (hit && Math.floor(t * 30) % 2) c.filter = 'brightness(3)'; const ss = Math.round(s * gr); c.drawImage(img, Math.round(Z.x - ss / 2 + sh), Math.round(Z.y - ss / 2), ss, ss); c.restore(); }
  } else if (!Z.boom && typeof raBoom === 'function') {                                         // v3.244: EINE Sprengung für alle (raBoom aus 67-reiter-anim: Brocken, Blitz, Druckwelle, Krachwort, Wackeln)
    Z.boom = true; Z.shared = true; raBoom(o, Z.x, Z.y, S0, img); S.stats.zaps = (S.stats.zaps || 0) + 1; if (typeof checkAch === 'function') checkAch(); if (typeof otImpulse === 'function') otImpulse(Z.x, Z.y, S0 * 2, 700);
  } else if (!Z.boom) {                                                                          // Rückfall: eigene Sprengung (falls raBoom fehlt)
    Z.boom = true; const n = 4, cs = S0 / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = i - 1.5, dy = j - 1.5; Z.bits.push({ sx: i * 12, sy: j * 12, x: Z.x + dx * cs, y: Z.y + dy * cs, vx: dx * (120 + Math.random() * 160) + (Math.random() - .5) * 80, vy: dy * 110 - 160 - Math.random() * 140, r: (Math.random() - .5) * 14 }); }
    walkPuff(o, Z.x, Z.y, 40, ['#ffe14f', '#ff8fc7', '#ffffff', '#5ce1e6', '#ff3d6d', '#ff8a00']); for (let i = 0; i < 10; i++) o.fx.push({ x: Z.x + (Math.random() - .5) * S0 * .6, y: Z.y + (Math.random() - .5) * S0 * .4, vx: (Math.random() - .5) * 40, vy: -20 - Math.random() * 30, g: -10, life: .9 + Math.random() * .5, c: i % 2 ? '#8a8aa0' : '#b9b9cc' });
    walkSnd('shatter', true); S.stats.zaps = (S.stats.zaps || 0) + 1; if (typeof checkAch === 'function') checkAch();
    if (!(typeof pfxReduced === 'function' && pfxReduced())) { const v = document.getElementById('view'); if (v) { v.classList.remove('zapshake'); void v.offsetWidth; v.classList.add('zapshake'); setTimeout(() => v.classList.remove('zapshake'), 420); } }
  }
  if (!Z.shared && Z.bits.length && t >= T.boom) {                                                            // Brocken fliegen, drehen, fallen
    const e = t - T.boom; c.save(); c.globalAlpha = Math.max(0, 1 - e / 1.3);
    Z.bits.forEach(q => { const x = q.x + q.vx * e, y = q.y + q.vy * e + 420 * e * e, cs = S0 / 4; c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(Math.round(q.r * e * 4) * Math.PI / 8); c.drawImage(img, q.sx, q.sy, 12, 12, -cs / 2, -cs / 2, cs, cs); c.restore(); });
    c.restore(); if (e > 1.3) Z.bits = [];
  }
  if (!Z.shared && t >= T.boom && t < T.boom + .45) {                                                         // Blitz-Kugel + Druckwelle
    const e = (t - T.boom) / .45, r = Math.round(S0 * (.35 + e * .9)); c.save(); c.globalAlpha = 1 - e;
    c.fillStyle = e < .3 ? '#ffffff' : e < .6 ? '#ffe14f' : '#ff8a00'; c.beginPath(); c.arc(Z.x, Z.y, r * (1 - e * .5), 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1 - e; c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(2, b * 1.5); c.beginPath(); c.arc(Z.x, Z.y, r * 1.25, 0, Math.PI * 2); c.stroke(); c.restore();
  }
  if (!Z.shared && t >= T.boom + .05 && t < T.boom + 1.1) {                                                   // Krachwort in Comic-Pixelschrift
    const e = (t - T.boom - .05) / 1.05, fu = Math.max(3, Math.round(b * 2.2 * Math.min(1, e * 6))), wd = [...Z.word].reduce((s2, ch) => s2 + ((WALK_ZAP_FONT[ch] || ['#'])[0].length + 1) * fu, 0);
    let x0 = Math.round(Z.x - wd / 2); const y0 = Math.round(Z.y - S0 * .55 - e * 30 * k); c.save(); c.globalAlpha = e > .7 ? (1 - e) / .3 : 1;
    [...Z.word].forEach((ch, n) => { const g = WALK_ZAP_FONT[ch] || ['#']; [[1, 1, '#1a1030'], [0, 0, n % 2 ? '#ffe14f' : '#ff5ab0']].forEach(([ox, oy, col]) => { c.fillStyle = col; g.forEach((row, j) => [...row].forEach((h, i) => { if (h === '#') c.fillRect(x0 + (i + ox * .4) * fu, y0 + (j + oy * .4) * fu + (n % 2 ? -fu : 0), fu, fu); })); }); x0 += (g[0].length + 1) * fu; });
    c.restore();
  }
  if (t >= T.aim && t < T.boom + .7) {                                                           // Riesen-Laser in der Hand
    const gx = px + Z.dir * o.m * .25, gy = py - o.hh * .38, ang = clamp(Math.atan2(Z.y - gy, Math.max(8, (Z.x - gx) * Z.dir)), -1.2, 1.2), ph = Z.dir * ang, cs = Math.cos(ph), sn = Math.sin(ph);   // v3.242: Laser zielt auf den Gegner
    c.save(); c.translate(gx, gy); c.rotate(ph); c.translate(-gx, -gy); const m0 = walkZapGun(c, o, Z, t, gx, gy, u, Z.dir); c.restore();
    const m = { x: gx + (m0.x - gx) * cs - (m0.y - gy) * sn, y: gy + (m0.x - gx) * sn + (m0.y - gy) * cs };
    if (t < T.fire) { const r = Math.round(u * (1.2 + (t - T.aim) * 4 + (Math.floor(t * 16) % 2))); c.fillStyle = '#ff8fc7'; c.fillRect(m.x - r, m.y - r, 2 * r, 2 * r); c.fillStyle = '#ffffff'; c.fillRect(m.x - u, m.y - u, 2 * u, 2 * u); } // lädt auf
    else if (t < T.boom + .08) {                                                                 // dicker Strahl: rot, rosa, weißer Kern, Funken
      const L = Math.hypot(Z.x - m.x, Z.y - m.y), n = Math.max(1, Math.ceil(L / u)), ux = (Z.x - m.x) / n, uy = (Z.y - m.y) / n, grow = Math.min(1, (t - T.fire) / .1), fl = Math.floor(t * 30) % 2;
      [[3 + fl, '#ff3d6d'], [2, '#ff9fd2'], [1, '#ffffff']].forEach(([w2, col]) => { c.fillStyle = col; for (let i = 0; i <= n * grow; i++) c.fillRect(Math.round(m.x + ux * i - w2 * u / 2), Math.round(m.y + uy * i - w2 * u / 2), w2 * u, w2 * u); });
      c.fillStyle = '#ffe14f'; for (let i = Math.floor(t * 40) % 5; i <= n * grow; i += 5) c.fillRect(Math.round(m.x + ux * i + (Math.random() - .5) * 4 * u), Math.round(m.y + uy * i + (Math.random() - .5) * 4 * u), u, u);
      if (!Z.zz) { Z.zz = 1; walkSnd('zap', true); }
    }
  }
  if (t > A.dur - .05) o.zap = null;
}
/* ---------- v3.197 Umgebungsgeräusche draußen: passend zu Wetter und Tageszeit, sehr leise und selten, nie in der Ruhezone ---------- */
// h = Stunde, wx = wxKind() oder null → Geräusch-Name oder null (still). Rein, damit testbar.
function walkAmbKind(h, wx) {
  if (['rain', 'drizzle', 'storm', 'thunder'].includes(wx)) return 'amb-rain';
  if (['wind', 'blizzard'].includes(wx)) return 'amb-wind';
  if (h >= 22 || h < 5 || wx === 'night') return 'amb-cricket';
  if (['snow', 'fog'].includes(wx)) return Math.random() < .5 ? 'amb-wind' : null;
  return h < 20 ? 'amb-bird' : 'amb-cricket';
}
function walkAmbTick(o, ts) {
  if (!o.ambAt) { o.ambAt = ts + 6000 + Math.random() * 8000; return; } if (ts < o.ambAt) return;
  o.ambAt = ts + WALK_CFG.ambMin + Math.random() * (WALK_CFG.ambMax - WALK_CFG.ambMin);
  if (o.modal || walkQuiet() || (o.act && o.act.n === 'zap')) return;
  const n = walkAmbKind(new Date().getHours(), typeof wxKind === 'function' ? wxKind() : null); if (n) sfx(n);
}
function walkRopeGo(o, q, ts) {
  const pl = o.plat, aoff = walkSpot(o, q, clamp(o.x - q.x1, 0, q.w)); if (aoff == null || !pl) return walkAct(o, 'look', ts);
  const want = clamp(q.x1 + aoff - pl.x1, Math.min(o.m, pl.w / 2), Math.max(pl.w - o.m, pl.w / 2));
  if (Math.abs(want - o.off0) > 6 && walkPathOk(o, pl, o.off0, want) && !walkHit(o, pl, want)) { o.tx = want; o.after = q.key; o.afterRope = true; return; }
  walkRope(o, q, ts);
}
function walkRope(o, q, ts) {
  const aoff = walkSpot(o, q, clamp(o.x - q.x1, 0, q.w)); if (aoff == null) return walkPoof(o);
  const ax = q.x1 + aoff, ay = walkSY(q, ax), dist = Math.hypot(ax - o.x, ay - o.y);
  o.rope = { key: q.key, aoff, x0: o.x, y0: o.y, t0: ts, T1: .5, T2: clamp(dist / WALK_CFG.ropeSpeed, .6, 1.8), ax, ay, side: Math.sign(ax - o.x) || 1 };
  const rp = o.rope; walkSet(o, 'rope', { rope: rp }); walkSnd('swoosh', true);
}
function walkPress(o, el) { // Taste unter dem Pixelmonster wird sichtbar eingedrückt (nur Optik, löst nichts aus)
  if (el && typeof walkPressOk === 'function' && !walkPressOk(o)) el = null;   // v3.241: beim Trampolin-Sprung in der Luft drückt es nichts
  if (o.pressEl === el) return; if (o.pressEl) o.pressEl.classList.remove('walkpress'); o.pressEl = el; if (el) el.classList.add('walkpress');
}
/* v3.257: Neigung des Handys (−1…1), erst ab ~12° – gleiche Quelle wie im Display (_tilt) */
function walkTilt() { return (typeof _tilt !== 'undefined' && now() - _tilt.t < 1500 && Math.abs(_tilt.g) > 12) ? Math.sign(_tilt.g) * Math.min(1, (Math.abs(_tilt.g) - 12) / 25) : 0; }
/* v3.258 Schwung fürs Pixelmonster: robust – erst ab 6 m/s² taumelt es (rutscht ein Stück), erst ab 15 m/s² verliert es den Halt und
   fliegt wie geworfen (höchstens alle 2,5 s). Nur stehend/laufend ohne Animation, nicht bei Zerstörung, Port oder in der Hand. */
function walkMotion(o, w, ts) {
  if (typeof motionAcc !== 'function' || w.phase !== 'out' || !o.plat || !['stand', 'walk'].includes(o.st) || o.act || o.modal || (typeof _cz !== 'undefined' && _cz)) return;
  const [ax, ay] = motionAcc(6); if (!ax && !ay) return; const m = Math.hypot(ax, ay);
  if (m > 9 && ts - (o.motF || 0) > 2500) { o.motF = ts; o.vx = clamp(-ax * 32, -650, 650); o.vy = clamp(-260 - ay * 26, -700, -120); o.slide = 0; o.plat = null; o.st = 'fling'; o.bn = 0; o.tb = 0; walkSnd('gasp', true); return true; }
  if (o.st === 'stand' && ts - (o.motT || 0) > 600) { o.motT = ts; o.slide = clamp(-ax * 14, -160, 160); }
  return false;
}
function walkUpdate(o, w, p, dt, ts) {
  if (o.slide && o.st !== 'stand') o.slide = 0; // Rutschen endet, sobald etwas anderes passiert (Ausweichen, Sprung …)
  const g = speciesGeo(p.stage, p.line); o.m = Math.max(6, g.brx * o.k + 2); o.hh = (g.bottom - g.top) * o.k;
  o.fx = o.fx.filter(q => (q.life -= dt) > 0); o.fx.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; });
  if (o.bf) { o.bf.t += dt; }
  if ((o.portal || o.st === 'portal' || o.st === 'suck') && walkPortalTick(o, w, ts)) return;   // v3.257 Portal
  if (o.shock && o.plat && typeof walkShockOn === 'function' && walkShockOn(o, ts) && ['stand', 'walk'].includes(o.st)) { o.act = null; o.tx = null; return; }   // v3.262: Stromschlag – erstarrt kurz
  if (o.st === 'bubble' && typeof walkBubbleStep === 'function') return walkBubbleStep(o, w, ts);   // v3.264: schwebt mit der Rucksack-Blase (65-welt-extras.js)
  if (o.st === 'held') { const G = w.gr; if (!G) { o.st = 'fall'; o.vy = 0; o.fallChk = 0; return; }
    if (typeof walkBubbleHint === 'function') walkBubbleHint(o, G);   // v3.264: über der Blase leuchtet sie auf
    const e = Math.min(1, dt * 22), tx = clamp(G.x, ...screenWalls(G.y, o.m)), ty = G.y + o.hh * .55, px = o.x; o.x += (tx - o.x) * e; o.y += (ty - o.y) * e;
    o.lean += (clamp(-(o.x - px) / Math.max(dt, .008) / 260, -1, 1) - o.lean) * Math.min(1, dt * 10); return; }
  if (o.st === 'fling') { const y0 = o.y, [lo, hi] = screenWalls(o.y - o.hh / 2, o.m);   // v3.257: Wände = Handy-Display mit runden Ecken
    o.vy += WALK_CFG.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1 - Math.min(1, dt * .9);
    if (o.x < lo) { o.x = lo; o.vx = Math.abs(o.vx) * .55; walkSnd('clink'); } else if (o.x > hi) { o.x = hi; o.vx = -Math.abs(o.vx) * .55; walkSnd('clink'); }
    if (o.y - o.hh < o.top) { o.y = o.top + o.hh; o.vy = Math.abs(o.vy) * .4; }
    walkBump(o); // v3.240: Eingabefelder, Zähler, Haken … sind feste Hindernisse – das Pixelmonster prallt ab, statt hindurchzufliegen
    const hit = o.vy > 0 && o.plats.find(q => { const sy = walkSY(q, o.x); return o.x >= q.x1 - 4 && o.x <= q.x2 + 4 && sy >= y0 - 1 && sy <= o.y + 1; });
    if (hit) {
      const bk = walkLandFx(o, hit, o.vy);
      if (o.vy > (hit.mat === 'gummi' ? WALK_MAT_CFG.gummiMin : WALK_CFG.bounceMin) && (o.bn || 0) < (hit.mat === 'gummi' ? 3 : 2) && bk > 0) { o.bn = (o.bn || 0) + 1; o.y = walkSY(hit, o.x); o.vy = -o.vy * bk; o.vx *= .8; o.land = ts; walkPuff(o, o.x, o.y - 2, 4, ['#ffffff', '#c9b8e8']); walkSnd('clink'); return; } // v3.240: federt nach hartem Aufprall noch ein-, zweimal nach
      const hard = ((o.bn || 0) > 0 || o.vy > 650) && hit.mat !== 'weich', ice = hit.mat === 'eis', sl = Math.abs(o.vx) >= (ice ? WALK_MAT_CFG.iceMin : WALK_CFG.slideMin) ? o.vx * (ice ? 1.15 : hit.mat === 'weich' ? .5 : .85) : 0;
      // v3.265: Federndes Einschwingverhalten (inspiriert von Zerstörungs-Physik spring/hinge) – sanftes "Einschlafen" in die Ruhelage
      o.settle = { tx: 0, ty: hard ? 6 : 3, vx: 0, vy: 0, t0: ts, dur: hard ? 1.2 : .6 };
      o.fallChk = 0; o.plat = hit; o.off0 = clamp(o.x - hit.x1, 0, hit.w); o.y = walkSY(hit, o.x); o.st = 'stand'; o.land = ts; o.idleUntil = ts + (hard ? 1100 : 500) + (sl ? 500 : 0); o.slide = sl; o.vx = 0; o.vy = 0; o.bn = 0; o.tb = 0;
      walkPuff(o, o.x, o.y - 2, hard ? 9 : 5, ['#ffffff', '#c9b8e8']); if (hard) walkSnd('squeak'); }
    else if (o.y > innerHeight + 60) { o.vx = 0; o.vy = 0; o.bn = 0; walkPoof(o); }
    return; }
  if (o.st === 'jump') {
    const j = o.j, t = (ts - j.t0) / 1000 / j.T;
    if (t < 0) return;   // v3.243: noch in der Hocke (Absprung kommt)
    if (t < 1) { o.x = j.x0 + (j.x1 - j.x0) * t; o.y = j.y0 + (j.y1 - j.y0) * t - 4 * j.h * t * (1 - t); return; }
    o.x = j.x1; o.y = j.y1;
    if (j.door) { walkOverlayStop(w); w.phase = 'enter'; w.t0 = performance.now(); sfx('swoosh'); return; }
    const q = walkPlat(o, j.key); o.land = ts; walkPuff(o, o.x, o.y - 2, 4, ['#ffffff', '#c9b8e8']); if (q) walkLandFx(o, q, 160);
    if (q) { o.fallChk = 0; o.plat = q; o.off0 = clamp(o.x - q.x1, 0, q.w); o.st = 'stand'; o.idleUntil = ts + 400; } else { o.st = 'fall'; o.vy = 0; } return;
  }
  if (o.st === 'rope') {
    const r = o.rope, t = (ts - r.t0) / 1000, q = walkPlat(o, r.key);
    if (!q) { o.rope = null; o.st = 'fall'; o.vy = 0; return; }       // Ziel verschwunden (Reiterwechsel, Fenster) → fallen
    r.ax = q.x1 + r.aoff; r.ay = walkSY(q, r.ax);                                   // Anker scrollt mit
    if (t < r.T1) return;                                               // Haken fliegt (nur Zeichnung)
    if (!r.hooked) { r.hooked = 1; walkSnd('clink', true); r.x0 = o.x; r.y0 = o.y; }
    if (t < r.T1 + .35) return;                                         // Haken greift, Ruck am Seil
    const e = clamp((t - r.T1 - .35) / r.T2, 0, 1), ee = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2;
    o.x = r.x0 + (r.ax - r.x0) * ee; o.y = r.y0 + (r.ay - r.y0) * ee;
    if (e >= 1) { S.stats.ropes = (S.stats.ropes || 0) + 1; o.plat = q; o.off0 = r.aoff; o.y = walkSY(q, o.x); o.st = 'stand'; o.land = ts; o.idleUntil = ts + 500; o.rope = null; o.pyKey = q.key; o.py = q.y; walkPuff(o, o.x, o.y - 2, 5, ['#ffffff', '#c9b8e8']); }
    return;
  }
  if (o.st === 'golf') { if (o.golf && walkBusy()) { walkGolfEnd(o, true); return; } if (o.golf) walkGolfUpdate(o, dt, ts); else o.st = 'fall'; return; }   // v3.243: du arbeitest → Golf hört auf
  if (o.st === 'chaos') { if (typeof czUpdate === 'function' && typeof _cz !== 'undefined' && _cz) czUpdate(o, dt, ts); else { o.st = 'fall'; o.vy = 0; } return; }   // v3.242 Zerstörung (65-welt-zerstoerung.js)
  if (o.st === 'spring') { const F = o.spr, t = (ts - F.t0) / 1000, q = walkPlat(o, F.key), pl0 = walkPlat(o, F.from); if (pl0) { o.y = pl0.y; F.y = pl0.y; }
    if (!q) { o.spr = null; o.st = 'fall'; o.vy = 0; return; } if (t < .45) return;
    const dist = Math.hypot(q.x1 + q.w / 2 - o.x, q.y - o.y), up = Math.max(0, o.y - q.y); o.spr = null; o.noChute = performance.now(); walkJump(o, q, ts, clamp(.55 + dist / 700, .6, 1.2), Math.max(70, up * .55 + 80));
    if (o.j) { o.j.t0 = ts; o.j.cr = 0; o.j.spring = { x: F.x, y: F.y, t0: ts }; } /* v3.243: Feder ist schon die Hocke */ walkSnd('boing', true); S.stats.springs = (S.stats.springs || 0) + 1; return; }
  if (o.st === 'chute') { const C = o.ch, q = walkPlat(o, C.key); if (q) { C.x1 = clamp(C.x1, q.x1 + 4, q.x2 - 4); C.y1 = walkSY(q, C.x1); } else if (C.key) { o.ch = null; o.st = 'fall'; o.vy = 60; o.noChute = performance.now(); return; }
    const e = Math.min(1, (ts - C.t0) / 1000 / C.T), ee = e < .15 ? e * e / .15 * .5 : .075 + (e - .15) / .85 * .925, sw = Math.sin((ts - C.t0) / 380) * 10 * (1 - e);
    o.x = C.x0 + (C.x1 - C.x0) * (e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2) + sw; o.y = C.y0 + (C.y1 - C.y0) * ee;
    if (e >= 1) { o.ch = null; o.land = ts; o.fallChk = 0; walkPuff(o, o.x, o.y - 2, 6, ['#ffffff', '#c9b8e8']); if (q) { o.plat = q; o.off0 = clamp(o.x - q.x1, 0, q.w); o.y = walkSY(q, o.x); o.st = 'stand'; o.idleUntil = ts + 600; o.pyKey = q.key; o.py = q.y; } else { o.st = 'fall'; o.vy = 0; } o.chuteOut = { x: o.x, y: o.y, t0: ts }; }
    return; }
  if (o.modal && o.st !== 'fall' && !(o.plat && o.plat.mod)) { o.st = 'stand'; o.act = null; return; } // wartet auf die Fensterkante (v3.243: oder steht im Fenster)
  if (o.st === 'fall') {
    // fällt → laufende Szene/Geste hört auf, Requisiten verschwinden
    o.act = null; if (!o.fallChk) { o.fallChk = 1; const below = o.plats.filter(q => o.x >= q.x1 - 4 && o.x <= q.x2 + 4 && q.y > o.y + 1).sort((a, b) => a.y - b.y)[0];
      if (below && below.y - o.y > WALK_CFG.chuteMin && (o.pilot || Math.random() < WALK_CFG.chuteChance) && ts - (o.noChute || 0) > 1500) return walkChute(o, below, ts, o.x, below.y); } /* v3.231: von hoch oben → Fallschirm */
    const y0 = o.y; o.vy += WALK_CFG.g * dt; o.y += o.vy * dt; const hit = o.plats.find(q => { const sy = walkSY(q, o.x); return o.x >= q.x1 - 4 && o.x <= q.x2 + 4 && sy >= y0 - 1 && sy <= o.y + 1; });
    if (hit) { const bk = walkLandFx(o, hit, o.vy); if (bk > 0 && hit.mat === 'gummi' && o.vy > WALK_MAT_CFG.gummiMin) { o.y = walkSY(hit, o.x); o.vy = -o.vy * bk; o.land = ts; walkPuff(o, o.x, o.y - 2, 4, ['#ffffff', '#c9b8e8']); return; } o.fallChk = 0; o.plat = hit; o.off0 = clamp(o.x - hit.x1, 0, hit.w); o.y = walkSY(hit, o.x); o.st = 'stand'; o.land = ts; o.idleUntil = ts + 500; walkPuff(o, o.x, o.y - 2, 5, ['#ffffff', '#c9b8e8']); } else if (o.y > innerHeight + 60) walkPoof(o);
    return;
  }
  const pl = o.plat; if (!pl) { o.st = 'fall'; o.vy = 0; o.act = null; return; }
  if (pl.y < o.top - 2 || pl.y > (o.bot || innerHeight) + 2) return walkPoof(o, pick(o.plats.filter(q => q.key !== pl.key))); // Fläche weggescrollt → Zauber-Hüpfer
  if (pl.mod && pl.key !== 'fenster' && o.sheetR && (pl.y < o.sheetR.top + 30 || pl.y > o.sheetR.bottom - 4)) { const f = walkPlat(o, 'fenster'); return f ? walkJump(o, f, ts, .5, 30) : walkPoof(o); }   // v3.243: im Fenster weggescrollt → auf die Fensterkante
  if (o.pyKey !== pl.key) { o.pyKey = pl.key; o.py = null; } // neue Fläche: kein „Festhalten“ wegen des Sprungs
  if (!o.pilot && o.py != null && Math.abs(pl.y - o.py) > WALK_CFG.holdPx && o.st !== 'walk' && (!o.act || ['sit', 'look', 'gaze', 'read', 'count', 'whistle', 'scratch', 'stretch'].includes(o.act.n))) walkAct(o, 'hold', ts); // schnell gescrollt → festhalten
  o.py = pl.y;
  if (walkMotion(o, w, ts)) return;   // v3.258: Schwung des Handys (robuster als Spielzeug)
  if (!o.slide && o.st === 'stand' && !o.act && !(typeof _cz !== 'undefined' && _cz) && w.phase === 'out') { const tl = walkTilt(); if (tl) { o.slide = tl * (pl.mat === 'eis' ? 90 : 38); o.tiltT = ts; } }   // v3.257: Handy neigen (Pose dreht sich über o.slide mit)
  if (o.slide) { // v3.240: nach dem Wurf rutscht es noch ein Stück weiter – ist es schnell genug, rutscht es über die Kante und fällt
    const lo2 = Math.min(o.m * .6, pl.w / 2), hi2 = Math.max(pl.w - o.m * .6, pl.w / 2); o.off0 += o.slide * dt; o.slide *= 1 - Math.min(1, dt * (pl.mat === 'eis' ? WALK_MAT_CFG.iceDecay : WALK_CFG.slideDecay)); o.y = pl.y; o.st = 'stand';
    if ((o.off0 < lo2 || o.off0 > hi2) && Math.abs(o.slide) > WALK_CFG.slideFall) { o.x = pl.x1 + o.off0; o.vx = o.slide * .8; o.vy = 0; o.slide = 0; o.plat = null; o.st = 'fling'; o.bn = 0; o.tb = 0; return; }
    if (Math.abs(o.slide) < (pl.mat === 'eis' ? 8 : 18)) o.slide = 0; o.off0 = clamp(o.off0, lo2, hi2); o.x = pl.x1 + o.off0; if (pl.arc) o.y = walkSY(pl, o.x); return; }
  // v3.265: Federndes Einschwingverhalten nach Landung (inspiriert von Zerstörungs-Physik spring mode)
  if (o.settle) { const k = 18, d = 4.5; const e = (ts - o.settle.t0) / 1000 / o.settle.dur;
    if (e < 1) { o.settle.vx += (-(o.settle.tx) * k - o.settle.vx * d) * dt; o.settle.vy += (-(o.settle.ty) * k - o.settle.vy * d) * dt;
      o.settle.tx += o.settle.vx * dt; o.settle.ty += o.settle.vy * dt;
    } else { o.settle = null; } }
  o.off0 = clamp(o.off0, Math.min(o.m * .6, pl.w / 2), Math.max(pl.w - o.m * .6, pl.w / 2)); o.y = pl.y; o.st = 'stand';
  if (o.tx != null) {
    const dir = Math.sign(o.tx - o.off0) || 1, dist = Math.abs(o.tx - o.off0); o.st = 'walk';
    if (o.dir !== dir) { o.dir = dir; o.wv = 0; o.turnUntil = ts + WALK_CFG.turnMs; }   // v3.243: erst umdrehen, dann loslaufen
    if (walkBusy() && !o.after && !o.afterAct && !o.afterExtra && o.st === 'walk' && dist > 4) o.tx = o.off0 + dir * Math.min(dist, (o.wv || 0) * (o.wv || 0) / (2 * WALK_CFG.decel) + 2);   // v3.243: du arbeitest → sanft anhalten
    if (ts >= (o.turnUntil || 0)) { const vmax = WALK_CFG.speed * (typeof restlessOn === 'function' && restlessOn() ? RESTLESS.walk : 1), want = Math.max(10, Math.min(vmax, Math.sqrt(2 * WALK_CFG.decel * dist)));
      o.wv = clamp((o.wv || 0) + clamp(want - (o.wv || 0), -WALK_CFG.decel * dt, WALK_CFG.accel * dt), 0, vmax); o.off0 += dir * Math.min(dist, o.wv * dt); }   // anlaufen, vor dem Ziel abbremsen
    if (Math.abs(o.tx - o.off0) < 2) { o.off0 = o.tx; o.tx = null; o.st = 'stand'; o.idleUntil = ts + 200; o.wv = 0;
      if (pl.mat === 'eis' && !o.after && !o.afterAct && !o.afterExtra && Math.abs(dir) > 0) { o.slide = dir * WALK_MAT_CFG.iceSlide; o.idleUntil = ts + 900; walkSnd('swoosh'); } /* v3.241: Eis – rutscht beim Bremsen noch ein Stück */
      if (o.after) { const q = walkPlat(o, o.after), rp = o.afterRope; o.after = null; o.afterRope = false; if (q) { if (rp) walkRope(o, q, ts); else walkJump(o, q, ts); } }
      else if (o.afterAct) { const a = o.afterAct; walkAct(o, a, ts); } }
  } else if (o.act) { if (ts - o.act.t0 > o.act.dur * 1000) { o.act = null; o.bf = null; o.idleUntil = ts + (200 + Math.random() * 500) / (typeof restlessK === 'function' ? restlessK() : 1); } }
  else if (ts >= o.idleUntil) { o.idleUntil = ts + 250; if (!o.pilot || w.phase !== 'out') walkThink(o, w, p, ts); }   /* v3.291: Battle Controller offen (o.pilot) → keine Eigenbewegung, nur der Controller steuert; der Heimweg am Ende läuft weiter */
  o.x = pl.x1 + o.off0; if (pl.arc) o.y = walkSY(pl, o.x);   // v3.242: auf dem Ei der Rundung folgen
  walkPress(o, o.st !== 'jump' && pl.el.matches('button,.btn,.act,.xpbtn') ? pl.el : null);
}
function walkCoil(c, x, y, h, w, b) { // Feder (Zickzack) – Füße bei y, Höhe h
  const n = 5, seg = h / n; c.fillStyle = '#1a1030'; c.fillRect(Math.round(x - w / 2 - b), Math.round(y - b), Math.round(w + 2 * b), b * 2);
  for (let i = 0; i < n; i++) { const yy = y - b - seg * (i + 1), dir = i % 2 ? -1 : 1; for (let j = 0; j <= 4; j++) { const px = x + dir * (-w / 2 + w * j / 4), py = yy + seg * (1 - j / 4); c.fillStyle = '#1a1030'; c.fillRect(Math.round(px) - 1, Math.round(py) - 1, b + 2, b + 2); c.fillStyle = j % 2 ? '#c0c0d8' : '#ffffff'; c.fillRect(Math.round(px), Math.round(py), b, b); } }
  c.fillStyle = '#ff5ca8'; c.fillRect(Math.round(x - w / 2), Math.round(y - h - b), Math.round(w), b * 2); // Trittplatte
}
/* v3.258: Galaxie-Fallschirm (FX_ART.fallschirm) einmal laden */
let _chuteImg = null;
function walkChuteImg() { if (typeof FX_ART === 'undefined' || !FX_ART.fallschirm) return null; if (!_chuteImg) { _chuteImg = new Image(); _chuteImg.src = FX_ART.fallschirm; } return _chuteImg.complete && _chuteImg.naturalWidth ? _chuteImg : null; }
function walkSpringChuteDraw(c, o, ts, b, x, y) {
  if (o.st === 'spring' && o.spr) { const t = (ts - o.spr.t0) / 1000, c2 = Math.min(1, t / .4), H2 = Math.round((1 - c2 * .5) * 12 * o.k); walkCoil(c, x, Math.round(o.y), H2, o.m * 1.2, b); }
  if (o.st === 'jump' && o.j && o.j.spring) { const S2 = o.j.spring, e = (ts - S2.t0) / 1000; if (e < .7) { const H2 = Math.round(12 * o.k * (1 + Math.sin(e * 28) * .35 * (1 - e / .7))); c.save(); c.globalAlpha = Math.min(1, (.7 - e) * 4); walkCoil(c, S2.x, S2.y, H2, o.m * 1.2, b); c.restore(); } else if (!S2.p) { S2.p = 1; walkPuff(o, S2.x, S2.y - 6, 6, ['#ffffff', '#c0c0d8']); } }
  const C = o.ch, out = o.chuteOut;
  if ((o.st === 'chute' && C) || (out && ts - out.t0 < 500)) { // Fallschirm: rund-gestreifter Schirm, Leinen zu den Händen; nach der Landung fällt er in sich zusammen
    const t = C ? (ts - C.t0) / 1000 : 0, open = C ? Math.min(1, Math.max(0, (t - .12) / .3)) : 1, fold = out && !C ? Math.min(1, (ts - out.t0) / 500) : 0;
    const cx = C ? x : out.x, top = (C ? y : out.y) - o.hh - 14 * o.k * (1 - fold * .7), Rw = Math.round(o.m * 2.6 * (.25 + .75 * open) * (1 - fold * .5)), Rh = Math.round(Rw * .55 * (1 - fold * .6)), cols = ['#ff5ca8', '#ffffff', '#5ce1e6', '#ffffff', '#ffd23f', '#ffffff'];
    if (Rw > 2) { c.save(); c.globalAlpha = 1 - fold; const sway = C ? Math.sin(t * 2.6) * .12 : 0; c.translate(cx, top); c.rotate(sway);
      const hy2 = o.hh * .55 + 14 * o.k * (1 - fold * .7); [[-Rw * .98, Rh * .3], [-Rw * .4, Rh * .32], [Rw * .4, Rh * .32], [Rw * .98, Rh * .3]].forEach(([sx, sy], i) => { const hx2 = (i < 2 ? -1 : 1) * o.m * .55; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + hx2) / 2 + (i < 2 ? -2 : 2), (sy + hy2) / 2, hx2, hy2); c.strokeStyle = 'rgba(26,16,48,.8)'; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(235,225,255,.9)'; c.lineWidth = .9; c.stroke(); });   /* v3.258: Leinen von den Schirm-Spitzen zu den Händen (leicht durchhängend) */
      const im = walkChuteImg();
      if (im) { const ih = 2 * Rw * im.height / im.width * (1 - fold * .5); c.imageSmoothingEnabled = true; c.drawImage(im, -Rw * 1.08, -ih * .8, Rw * 2.16, ih); }   // v3.258: Galaxie-Schirm (Andis Grafik)
      else { for (let i = 0; i < 6; i++) { const a0 = Math.PI + i * Math.PI / 6, a1 = a0 + Math.PI / 6; c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, 0); c.ellipse(0, 0, Rw, Rh, 0, a0, a1); c.closePath(); c.fill(); }
        c.strokeStyle = '#1a1030'; c.lineWidth = Math.max(1.5, b * .75); c.beginPath(); c.ellipse(0, 0, Rw, Rh, 0, Math.PI, 2 * Math.PI); c.closePath(); c.stroke(); c.fillStyle = '#1a1030'; c.fillRect(-1, -Rh - b, 2, b); }
      c.restore(); }
  }
}
function walkPose(o, p, ts) {
  const a = o.act, t = a ? (ts - a.t0) / 1000 : 0, k = o.k, ps = { mood: petMood(p), squash: 0, armsUp: false, step: false, turn: 0, dx: 0, dy: 0, bub: a ? a.bub : null, prop: null, clipY: null };
  const ld = ts - (o.land || -9e3); if (ld < 90) ps.squash = 2; else if (ld < 220) ps.squash = 1;   // v3.243: weich abfedern (tief, dann halb)
  if (_wk && _wk.pr && ts - _wk.pr.t0 > 160 && ['stand', 'walk'].includes(o.st)) ps.squash = 1; // Finger drückt: kurz in die Knie
  if (o.st === 'held') { ps.armsUp = Math.floor(ts / 170) % 2 === 0; ps.mood = 'surprised'; ps.dx = Math.round(o.lean * 2 * k); ps.turn = o.lean > .4 ? 1 : o.lean < -.4 ? -1 : 0; ps.step = Math.floor(ts / 120) % 2 === 0; }
  else if (o.st === 'bubble' && typeof walkBubblePose === 'function') Object.assign(ps, walkBubblePose(o, ts));   // v3.264: nur kleine Mimik/Gestik
  else if (o.st === 'fling') { ps.armsUp = true; ps.mood = 'surprised'; ps.turn = o.vx > 120 ? 1 : o.vx < -120 ? -1 : 0; }
  else if (o.slide) { ps.mood = 'surprised'; ps.turn = o.slide > 0 ? 1 : -1; ps.squash = 1; ps.step = Math.floor(ts / 90) % 2 === 0; ps.dx = Math.round(Math.sign(o.slide) * k); }
  else if (o.st === 'jump') { if (o.j && ts < o.j.t0) { ps.squash = 2; ps.turn = o.dir || 0; } else { ps.armsUp = true; ps.mood = 'happy'; ps.turn = o.dir || 0; } } /* v3.243: Hocke vor dem Absprung, Blick zum Ziel */ else if (o.st === 'fall') { ps.armsUp = true; ps.mood = 'surprised'; }
  else if (o.st === 'walk') { const turning = ts < (o.turnUntil || 0); ps.step = !turning && Math.floor(ts / Math.max(90, 260 - (o.wv || 0) * 2.6)) % 2 === 0; ps.turn = o.dir || 0; }   // v3.243: Schrittfrequenz folgt dem Tempo
  else if (o.st === 'golf' && o.golf) { const G = o.golf, t = (ts - G.t0) / 1000; ps.bub = null; ps.prop = 'club';
    if (G.ph === 'walk') { ps.step = Math.floor(ts / 140) % 2 === 0; ps.turn = o.dir || 0; ps.dy = -Math.round(Math.abs(Math.sin(ts / 140)) * k * .5); }
    else if (G.ph === 'aim') { ps.turn = G.dir; ps.club = Math.sin(t * 7) * .25; ps.mood = 'surprised'; }
    else if (G.ph === 'swing') { ps.turn = G.dir; ps.club = t < .15 ? -1.1 : .9; ps.armsUp = t < .15; }
    else if (G.ph === 'fly') { ps.turn = G.dir; ps.club = .9; ps.mood = 'happy'; }
    else if (G.ph === 'sink' || G.ph === 'close') { ps.mood = 'happy'; ps.armsUp = Math.floor(t * 6) % 2 === 0; ps.dy = -Math.round(Math.abs(Math.sin(t * 7)) * 3 * k); ps.bub = 'heart'; ps.prop = null; }
    else ps.turn = 0; }
  else if (o.st === 'chaos' && typeof czPose === 'function') Object.assign(ps, czPose(o, ts, ps) || {});
  else if (o.st === 'spring' && o.spr) { const t = (ts - o.spr.t0) / 1000, c2 = Math.min(1, t / .4); ps.squash = c2 > .3 ? 2 : 1; ps.mood = 'happy'; ps.dy = -Math.round((1 - c2 * .5) * 12 * k); ps.bub = null; }
  else if (o.st === 'chute' && o.ch) { const t = (ts - o.ch.t0) / 1000; ps.armsUp = true; ps.mood = t < .25 ? 'surprised' : 'happy'; ps.turn = Math.sin(t * 2.6) > 0 ? 1 : -1; ps.step = Math.floor(t * 3) % 2 === 0; ps.bub = t > .8 && t < 1.6 ? 'note' : null; }
  else if (o.st === 'rope') { const r = o.rope, t = (ts - r.t0) / 1000; ps.turn = r.side; ps.armsUp = t < r.T1 ? Math.floor(t * 8) % 2 === 0 : true; ps.mood = t < r.T1 + .35 ? 'surprised' : 'happy'; if (t > r.T1 + .35) ps.step = Math.floor(t * 7) % 2 === 0; else if (t > r.T1) ps.squash = 1; ps.bub = null; }
  else if (a) {
    const n = a.n;
    if ((typeof WALK_EXTRA !== 'undefined' && WALK_EXTRA[n])) { if (WALK_EXTRA[n].pose) Object.assign(ps, WALK_EXTRA[n].pose(o, t, a, ts, ps) || {}); } /* v3.224 */
    else if (n === 'look') ps.turn = t < .5 ? 0 : t < 1.2 ? -1 : t < 1.9 ? 1 : 0;
    else if (n === 'wave') { ps.mood = 'happy'; ps.armsUp = Math.floor(t * 5) % 2 === 0; }
    else if (n === 'yawn') { ps.mood = 'yawn'; ps.armsUp = t > 1; }
    else if (n === 'sit') { ps.squash = 2; ps.step = Math.floor(t * 2.2) % 2 === 0; }
    else if (n === 'edge') { ps.squash = 2; ps.step = Math.floor(t * 2.6) % 2 === 0; ps.turn = o.edgeSide || 0; ps.dx = Math.round((o.edgeSide || 0) * o.m * .45); ps.dy = 2 * k; ps.bub = t > 2 && t < 3.4 ? 'note' : null; }
    else if (n === 'nap') { ps.squash = 3; ps.mood = 'sleep'; ps.dy = Math.round(Math.sin(t * 2) * 1); }
    else if (n === 'coffee') { ps.prop = 'cup'; ps.mood = t > a.dur - 1.2 ? 'happy' : ps.mood; ps.dx = t > a.dur - 1.2 ? Math.round(Math.sin(t * 40)) : 0; }
    else if (n === 'dance') { ps.mood = 'happy'; ps.dx = Math.round(Math.sin(t * 5) * 2 * k); ps.armsUp = Math.floor(t * 4) % 2 === 0; ps.step = Math.floor(t * 4) % 2 === 0; }
    else if (n === 'hop' || n === 'cheer') { const h = Math.abs(Math.sin(t * Math.PI * 2.2)); ps.dy = -Math.round(h * (n === 'cheer' ? 12 : 9) * k / 2); ps.armsUp = h > .2 || n === 'cheer'; ps.mood = 'happy'; }
    else if (n === 'stretch') { ps.armsUp = t > .3 && t < 1.9; ps.dy = ps.armsUp ? -k : 0; ps.mood = t > 1.9 ? 'happy' : ps.mood; }
    else if (n === 'scratch') { ps.armsUp = Math.floor(t * 9) % 2 === 0; ps.turn = a.side; ps.dx = Math.floor(t * 9) % 2 ? 1 : 0; }
    else if (n === 'whistle') { ps.mood = 'happy'; ps.dx = Math.round(Math.sin(t * 3) * k); ps.turn = Math.sin(t * 1.5) > 0 ? 1 : -1; }
    else if (n === 'butterfly') { if (!o.bf) o.bf = { t: 0 }; const bx = Math.sin(o.bf.t * 1.3) * o.m * 2.2, ph = Math.max(0, 1 - t / .8); ps.turn = bx < -2 ? -1 : bx > 2 ? 1 : 0; ps.mood = 'happy'; ps.prop = 'fly'; ps.bfx = bx; ps.bfy = -o.hh - 8 * k + Math.cos(o.bf.t * 2.1) * 6 * k - ph * 30; ps.armsUp = t > a.dur - 1 && Math.floor(t * 6) % 2 === 0; }
    else if (n === 'gaze') { ps.turn = a.side; ps.mood = t > 2.2 ? 'happy' : ps.mood; }
    else if (n === 'count') { ps.mood = 'happy'; ps.armsUp = Math.floor(t * 3) % 2 === 0; ps.turn = 0; }
    else if (n === 'read') { ps.turn = 0; ps.dy = t < 1.5 ? k : 0; ps.mood = t > 1.5 ? 'happy' : ps.mood; }
    else if (n === 'hide') { // hinter die Tab-Leiste abtauchen, rausspitzen, wieder hoch
      const sink = t < .5 ? t / .5 : t < 1.4 ? 1 : t < 2.6 ? .62 : t < 3.4 ? .62 : Math.max(0, 1 - (t - 3.4) / .4) * .62;
      ps.dy = Math.round(sink * (o.hh + 4)); ps.clipY = o.y; ps.turn = t > 1.6 && t < 3.4 ? (Math.floor(t * 1.4) % 2 ? 1 : -1) : 0; ps.mood = t > 3.4 ? 'happy' : ps.mood; ps.bub = null;
    }
    else if (n === 'hold') { ps.armsUp = true; ps.mood = 'surprised'; ps.squash = 1; }
    else if (n === 'scene') { ps.scene = true; ps.bub = null; }
    else if (n === 'zap' && o.zap) { const Z = WALK_ZAP_T; ps.turn = o.zap.dir; ps.bub = t > Z.see && t < Z.aim ? 'excl' : t > Z.boom + .3 ? 'heart' : null;
      ps.mood = t < Z.aim ? 'surprised' : t < Z.boom ? ps.mood : 'happy'; if (t >= Z.aim && t < Z.boom + .1) ps.dx = -o.zap.dir * (t > Z.fire ? 2 : 0);
      if (t > Z.boom + .25) { const h = Math.abs(Math.sin((t - Z.boom) * Math.PI * 2.4)); ps.dy = -Math.round(h * 5 * k); ps.armsUp = h > .2; } }
  }
  if (o.st === 'stand' && !a && !o.slide && ld > 300) { const k2 = Math.max(1, Math.round(o.k * .5)), ph = ts / 1000 + (o.x % 7);   // v3.243: im Stand leben – atmen, Gewicht verlagern, kurz umschauen
    if (Math.sin(ph * 4.2) > .55) ps.dy = -k2; const sh = Math.floor(ph / 4.3) % 4; if (sh === 1) ps.dx = k2; else if (sh === 3) ps.dx = -k2; if (Math.floor(ph) % 9 === 0) ps.turn = Math.floor(ph / 9) % 2 ? 1 : -1; }
  ps.blink = (ts / 1000) % 3.4 < .12 && ps.mood !== 'sleep'; return ps;
}
function walkDraw(o, w, p, ts) {
  const c = o.ctx, k = o.k, b = Math.max(2, k); c.clearRect(0, 0, o.cv.width, o.cv.height); if (o.hidden) return;
  const ps = walkPose(o, p, ts); c.imageSmoothingEnabled = false;
  const cos = ps.costume || null; if (o._cos && !cos) walkPuff(o, o.x, o.y - o.hh / 2, 14, ['#ffffff', '#d8d0c4', '#c9b8e8']); o._cos = cos; /* v3.224: Kostüm nur während der Animation; beim Abbruch kurze Staubwolke */
  const key = [ps.mood, ps.squash, +ps.armsUp, +ps.step, +ps.blink, ps.turn, FRAME >> 2, cos || ''].join('|');
  if (key !== o.sprKey) { o.sprKey = key; const oc = o.off.getContext('2d'); oc.clearRect(0, 0, W, H); const g = speciesGeo(p.stage, p.line); drawPetCached(oc, p.line, p.stage, { mood: ps.mood, shiny: p.shiny, blink: ps.blink, frame: FRAME, squash: ps.squash, armsUp: ps.armsUp, step: ps.step, look: p.look, turn: ps.turn }, cos ? Object.assign({}, p.equip, {costume: cos}) : p.equip, 40, GROUND - g.bottom); }
  const x = Math.round(o.x + ps.dx), y = Math.round(o.y + ps.dy);
  if (!['jump', 'fall', 'rope', 'chute', 'held', 'fling', 'chaos', 'portal', 'suck', 'bubble'].includes(o.st) && ps.clipY == null) { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(Math.round(x - o.m * .7), Math.round(o.y - 1), Math.round(o.m * 1.4), 2); }
  if ((o.st === 'held' || o.st === 'fling') && !o.modal) { // v3.240: Schatten auf der Fläche darunter zeigt, wo es landen würde
    const gq = o.plats.filter(q => o.x >= q.x1 - 4 && o.x <= q.x2 + 4 && q.y >= o.y - 2).sort((a, b) => a.y - b.y)[0];
    if (gq) { const dd = Math.max(0, Math.min(1, (gq.y - o.y) / 260)); c.fillStyle = `rgba(0,0,0,${(.3 - dd * .18).toFixed(2)})`; const sw = Math.round(o.m * (1.5 - dd * .6)); c.fillRect(Math.round(o.x - sw / 2), Math.round(gq.y - 1), sw, 2); } }
  let sc = null; if (ps.scene) { try { sc = walkSceneFrame(o, p, o.act, ts); } catch (e) { logErr('65:scene:' + (o.act && o.act.h), e); o.act = null; } }
  if (typeof czDraw === 'function' && typeof _cz !== 'undefined' && _cz) czDraw(c, o, ts, b, x, y, ps, 'under'); // v3.257: Wasserfilm/Ranken liegen UNTER dem Pixelmonster
  c.save(); if (ps.clipY != null) { c.beginPath(); c.rect(0, 0, o.cv.width, Math.round(ps.clipY)); c.clip(); }
  const ks = k * (ps.sc || 1); /* v3.224: ps.sc = näher an der Scheibe (größer) */
  if (ps.under && o.act && (typeof WALK_EXTRA !== 'undefined' && WALK_EXTRA[o.act.n])) WALK_EXTRA[o.act.n].under(c, o, (ts - o.act.t0) / 1000, ts, b, x, y, ps);
  walkPortalOverlay(c, o, ts);   // v3.257: echtes Portal liegt hinter dem Pixelmonster (es kommt heraus / wird hineingezogen)
  if (o.st === 'chaos' && typeof czPetFilter === 'function') { const pf = czPetFilter(); if (pf) c.filter = pf; }   // v3.257: Farbsauger färbt das Pixelmonster ein
  if (o.shock && typeof walkShockFilter === 'function') { const sf = walkShockFilter(o, ts); if (sf) c.filter = sf; if (walkShockOn(o, ts) && (ts - o.shock) < SHOCK_CFG.outMs * .55) c.translate(rint(-3, 3), rint(-2, 2)); }   // v3.262: Stromschlag (Ladekabel)
  if (!ps.hidePet && o.st !== 'portal' && !walkPortalSuckDraw(c, o, ts, sc || o.off, ks)) { const pk = ks * walkPortalPopScale(o, ts); c.drawImage(sc || o.off, Math.round(x - 40 * pk), Math.round(y + (o.settle ? o.settle.ty : 0) - GROUND * pk), W * pk, H * pk); } c.restore(); if (o.shock && typeof walkShockDraw === 'function') walkShockDraw(c, o, ts, x, y);
  walkSpringChuteDraw(c, o, ts, b, x, y);
  if (o.st === 'golf' && o.golf) walkGolfDraw(c, o, ts, b);
  if (o.zap) walkZapDraw(c, o, ts, b, x, y);
  if (typeof czDraw === 'function' && typeof _cz !== 'undefined' && _cz) czDraw(c, o, ts, b, x, y, ps, 'over');   // v3.242 Zerstörung: Werkzeuge, Strahlen, Feuer, Tropfen (v3.257: über dem Pixelmonster)
  if (o.act && (typeof WALK_EXTRA !== 'undefined' && WALK_EXTRA[o.act.n]) && WALK_EXTRA[o.act.n].draw) { try { WALK_EXTRA[o.act.n].draw(c, o, (ts - o.act.t0) / 1000, ts, b, x, y, ps); } catch (e) { logErr('65x:' + o.act.n, e); o.act = null; } } /* v3.224 */
  if (typeof raBoomDraw === 'function' && o.boom) raBoomDraw(c, o, ts);
  if (o.ball) { const s2 = Math.max(1, Math.round(2 * b * (o.ball.s ?? 1))); c.fillStyle = '#1a1030'; c.fillRect(Math.round(o.ball.x) - s2 / 2 + 1, Math.round(o.ball.y) - s2 + 1, s2, s2); c.fillStyle = '#ffffff'; c.fillRect(Math.round(o.ball.x) - s2 / 2, Math.round(o.ball.y) - s2, s2, s2); }
  if (ps.prop === 'club') { // Golfschläger an der Hand, schwingt um die Hand
    const d = (o.golf && o.golf.dir) || ps.turn || 1, hx = x + d * o.m * .55, hy = y - o.hh * .45, ang = (ps.club || 0) * d, L = o.hh * .7, ex = hx + Math.sin(ang) * L * d * .9 + d * 2, ey = hy + Math.cos(ang) * L;
    const n = Math.max(1, Math.ceil(Math.hypot(ex - hx, ey - hy) / b)); c.fillStyle = '#c0c0d8'; for (let i = 0; i <= n; i++) c.fillRect(Math.round(hx + (ex - hx) * i / n), Math.round(hy + (ey - hy) * i / n), b, b);
    c.fillStyle = '#3a3a4a'; c.fillRect(Math.round(ex) - (d < 0 ? 2 * b : 0), Math.round(ey), 3 * b, b * 1.5);
  }
  if (o.st === 'rope' && o.rope) { // Seil von der Hand zum Haken, Haken fliegt erst im Bogen hoch
    const r = o.rope, t = (ts - r.t0) / 1000, hx0 = x + r.side * o.m * .5, hy0 = y - o.hh * .75; let hx = r.ax, hy = r.ay;
    if (t < r.T1) { const e = t / r.T1; hx = hx0 + (r.ax - hx0) * e; hy = hy0 + (r.ay - hy0) * e - Math.sin(e * Math.PI) * 30; }
    const n = Math.max(1, Math.ceil(Math.hypot(hx - hx0, hy - hy0) / b)); c.fillStyle = '#c8a060';
    for (let i = 0; i <= n; i++) { const e = i / n, sag = t < r.T1 + .35 ? Math.sin(e * Math.PI) * 4 : 0; c.fillRect(Math.round(hx0 + (hx - hx0) * e), Math.round(hy0 + (hy - hy0) * e + sag), b, b); }
    c.fillStyle = '#1a1030'; c.fillRect(Math.round(hx) - 2 * b, Math.round(hy) - 2 * b, 5 * b, 2 * b);
    c.fillStyle = '#c0c0d8'; c.fillRect(Math.round(hx) - 2 * b, Math.round(hy) - 2 * b, b, 2 * b); c.fillRect(Math.round(hx) + 2 * b, Math.round(hy) - 2 * b, b, 2 * b); c.fillRect(Math.round(hx) - b, Math.round(hy) - b, 3 * b, b); c.fillRect(Math.round(hx), Math.round(hy) - 3 * b, b, 2 * b);
  }
  if (ps.prop === 'cup') { const cx = x + o.m, cy = y - 7 * k; c.fillStyle = '#f6f6f6'; c.fillRect(cx, cy, 4 * b, 3 * b); c.fillStyle = '#6b3e1f'; c.fillRect(cx, cy, 4 * b, b); c.fillStyle = '#f6f6f6'; c.fillRect(cx + 4 * b, cy + b, b, b); c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 3; i++) c.fillRect(cx + b + Math.round(Math.sin(ts / 260 + i) * b), cy - (i + 1) * 2 * b - Math.round((ts / 90 + i * 3) % 4), b, b); }
  if (ps.prop === 'fly') { const fx0 = Math.round(x + ps.bfx), fy0 = Math.round(o.y + ps.bfy), up = Math.floor(ts / 120) % 2; c.fillStyle = '#ff8fc7'; c.fillRect(fx0 - 2 * b, fy0 - (up ? b : 0), b * 2, b * (up ? 2 : 1)); c.fillStyle = '#ffe14f'; c.fillRect(fx0 + b, fy0 - (up ? b : 0), b * 2, b * (up ? 2 : 1)); c.fillStyle = '#1a1030'; c.fillRect(fx0, fy0 - b, b, b * 2); }
  if (ps.bub && WALK_BUB[ps.bub]) { const bx = x + o.m * .4, by = y - o.hh - 7 * b - Math.round(Math.sin(ts / 300) * b); WALK_BUB[ps.bub].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') { c.fillStyle = '#1a1030'; c.fillRect(bx + i * b + 1, by + j * b + 1, b, b); c.fillStyle = WALK_BUBC[ps.bub]; c.fillRect(bx + i * b, by + j * b, b, b); } })); }
  if (typeof walkCrumbDraw === 'function') walkCrumbDraw(c, o, ts, b);   // v3.241 Krümel (Physik in 65-welt-knabbern.js)
  o.fx.forEach(q => { c.globalAlpha = Math.min(1, q.life * 2); c.fillStyle = q.c; c.fillRect(Math.round(q.x), Math.round(q.y), b, b); }); c.globalAlpha = 1;
}
/* v3.187: Erfolge + Hilfe für den Ausflug */
ACHIEVEMENTS.push(['door1', 'Durch den Port', 'Erster Ausflug durch den Magischen Port', s => (s.stats.walks || 0) >= 1],
  ['door10', 'Weltenbummler', '10 Ausflüge durch den Magischen Port', s => (s.stats.walks || 0) >= 10],
  ['golf1', 'Einlochen!', 'Dein Pixelmonster hat draußen eine Runde Golf gespielt', s => (s.stats.golf || 0) >= 1],
  ['rope10', 'Kletterass', '10× mit Seil und Haken hochgezogen', s => (s.stats.ropes || 0) >= 10],
  ['zap1', 'Pixel-Laser', 'Dein Pixelmonster hat draußen einen Gegner weggepustet', s => (s.stats.zaps || 0) >= 1]);
FAQ.push(['Was ist der Magische Port?', 'Knopf „Port“ unter dem Display (ab dem zweiten Pixel-Update): Dein Pixelmonster öffnet einen Funken-Port im Display und läuft 10 Minuten (mit Ausdauer bis zu 70 Minuten, siehe Training) frei durch die App – auf Panels, Knöpfen, Fenstern, mit Seil und Haken, Alltagsszenen und manchmal einer Runde Golf. Es fängt keine Berührung ab: Du kannst alles ganz normal bedienen, auf dem Quest-Reiter bleibt es stumm. Hochnehmen: Finger etwa eine halbe Sekunde ruhig auf die Figur halten, dann hängt sie an deinem Finger – ziehen, loslassen zum Absetzen oder wischen zum Werfen. Zurückrufen: Schild oder Port im Display doppelt antippen (einmal tippen fragt nach) – oder warten, bis das Schild grün und voll ist. Ausblenden: Einstellungen → „Magischer Port“.']);
