// Magische Tür / Leben draußen (v3.177) – läuft ohne jsdom (Quelltext + reine Rechen-Funktionen in einer VM).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'src/js/65-welt-ausflug.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'src/css/65-welt-ausflug.css'), 'utf8');
const grant = fs.readFileSync(path.join(root, 'src/js/70-patches-v2.60-v2.83.js'), 'utf8');

function load() {
  const ctx = { ACHIEVEMENTS: [], FAQ: [], setInterval() {}, hooks: { after() {}, before() {} }, Math, Object, Array, JSON, performance: { now: () => 0 }, sfx() {},
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), rint: (a, b) => a, pick: a => a[0], S: { ui: { tab: 'pet' } }, innerWidth: 400, innerHeight: 800 };
  vm.createContext(ctx); vm.runInContext(src + '\n;this.walkBump = walkBump; this.walkGrabHit = walkGrabHit; this.walkThrowVel = walkThrowVel; this.WALK_ACTS = WALK_ACTS; this.WALK_SPOTS = WALK_SPOTS; this.WALK_SCENES = WALK_SCENES; this.WALK_CFG = WALK_CFG; this.walkGolfHoles = walkGolfHoles; this.walkZapSpot = walkZapSpot; this.walkAmbKind = walkAmbKind; this.WALK_DEV_NAMES = WALK_DEV_NAMES; this.walkHit = walkHit; this.walkSpot = walkSpot; this.walkPathOk = walkPathOk;', ctx);
  return ctx;
}

test('Draußen laufen nur erlaubte Beschäftigungen (feste Liste, keine großen Effekte)', () => {
  const { WALK_ACTS } = load();
  const ids = Object.keys(WALK_ACTS);
  ['walk', 'sit', 'edge', 'nap', 'coffee', 'gaze', 'count', 'read', 'hide', 'cheer', 'hold', 'scene', 'golf'].forEach(n => assert.ok(ids.includes(n), n + ' fehlt'));
  ['gewitter', 'wurm', 'illuminati', 'aurora', 'chickens', 'polaroid', 'bsod', 'storm'].forEach(n => assert.ok(!ids.some(i => i.includes(n)), n + ' darf draußen nicht laufen'));
  assert.equal(WALK_ACTS.cheer.w, 0, 'Jubel nur als Reaktion, nicht zufällig');
  assert.equal(WALK_ACTS.hold.w, 0, 'Festhalten nur beim Scrollen');
});

test('Stehpunkte haben einen Typ; Tabu-Bereiche schützen Eingaben und Abhak-Knöpfe', () => {
  const { WALK_SPOTS } = load();
  WALK_SPOTS.forEach(([sel, typ]) => assert.ok(['boden', 'sockel', 'aussicht', 'versteck'].includes(typ), sel));
  const tabu = src.match(/const WALK_TABU = '([^']+)'/)[1];
  ['input', 'textarea', '.qchk', '.counter', '#mx'].forEach(s => assert.ok(tabu.includes(s), s + ' muss tabu sein'));
});

test('walkSpot findet einen freien Platz neben einem Tabu-Bereich, walkHit erkennt Überdeckung', () => {
  const { walkHit, walkSpot, walkPathOk } = load();
  const o = { m: 10, hh: 30, tabu: [{ x1: 140, x2: 180, y1: 70, y2: 110 }] }; // Haken knapp über der Fläche
  const q = { x1: 0, x2: 300, y: 100, w: 300 };
  assert.equal(walkHit(o, q, 160), true);
  assert.equal(walkHit(o, q, 40), false);
  const off = walkSpot(o, q, 160); assert.ok(off != null && !walkHit(o, q, off), 'freier Platz erwartet');
  assert.equal(walkPathOk(o, q, 40, 260), false, 'Weg quer durch den Haken ist gesperrt');
  assert.equal(walkPathOk(o, q, 20, 100), true);
  const tiny = { x1: 0, x2: 30, y: 100, w: 30 }; o.tabu = [{ x1: -10, x2: 50, y1: 60, y2: 120 }];
  assert.equal(walkSpot(o, tiny, 15), null, 'kein Platz → null');
});

test('Figur fängt keine Berührung ab und jubelt beim Abhaken', () => {
  assert.match(css, /#walkcv\{[^}]*pointer-events:none/);
  // v3.239: Ausnahme nur fürs Hochnehmen – abgefangen wird NUR, solange das Pixelmonster am Finger hängt (w.gr) bzw. 450 ms danach (noClickUntil)
  assert.match(src, /w\.onClick = e => \{ if \(performance\.now\(\) < \(w\.noClickUntil \|\| 0\)\)/, 'Klick nur kurz nach dem Loslassen schlucken');
  assert.match(src, /addEventListener\('pointerdown', w\.onDown, \{ capture: true, passive: true \}\)/);
  const blockers = src.split('\n').filter(l => /preventDefault|stopPropagation/.test(l));
  blockers.forEach(l => assert.match(l, /w\.gr|w\.pr|noClickUntil/, 'draußen nur blockieren, wenn gerade gehalten wird: ' + l.slice(0, 80)));
  assert.match(grant, /typeof walkCheer === 'function'\) walkCheer\(\)/);
  assert.match(src, /function walkQuiet\(\)[^\n]*'quests'/, 'Ruhezone: Quest-Reiter stumm');
});

test('Alltagsszenen draußen: nur Szenen, die um die Figur bleiben; Fallen/Fenster beendet sie', () => {
  const { WALK_SCENES, WALK_ACTS } = load();
  assert.ok(WALK_ACTS.scene && WALK_ACTS.scene.w > 0, 'Szenen sind draußen erlaubt');
  ['breakfast', 'coffee', 'cooking', 'fitness'].forEach(h => assert.ok(WALK_SCENES.includes(h), h));
  ['sleep', 'dance', 'rain', 'gaming'].forEach(h => assert.ok(!WALK_SCENES.includes(h), h + ' färbt das ganze Display → nur im Zimmer'));
  assert.match(src, /o\.act = null; if \(!o\.fallChk\)/, 'beim Fallen endet die Szene (v3.231: danach Fallschirm-Prüfung)');
  assert.match(src, /if \(modal && !was\) \{ o\.act = null;/, 'Fenster beendet die Szene');
});

test('Fenster trägt die Figur mit; Enterhaken für zu hohe Ebenen', () => {
  const { WALK_CFG } = load();
  assert.match(src, /function walkModalTick\(o, ts\)/);
  assert.match(src, /r\.top <= o\.y \+ 1\) \{ \/\/ Kante erreicht → mitfahren/);
  assert.ok(WALK_CFG.ropeUp > WALK_CFG.jumpUp, 'Seil reicht höher als ein Sprung');
  assert.match(src, /rope: true/); assert.match(src, /if \(c\.r\.rope\) return walkRopeGo/);
});

test('Golf: 5 Löcher – 4 Randbereiche (jeder einmal) + eins mittig, mit Abstand, zufällige Reihenfolge', () => {
  const { walkGolfHoles, WALK_CFG } = load();
  const seqs = new Set();
  for (const [w, h] of [[393, 852], [360, 740], [430, 932], [800, 1200]]) for (let seed = 1; seed < 40; seed++) {
    let x = seed; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647;
    const top = 80, bot = h - 120, H = bot - top, L = walkGolfHoles(w, h, top, bot, rnd);
    assert.equal(L.length, 5);
    const zone = q => (q.x < w / 2 ? 'L' : 'R') + (q.y < top + H / 2 ? 'O' : 'U');
    assert.equal(new Set(L.slice(0, 4).map(zone)).size, 4, 'jeder Randbereich genau einmal');
    L.slice(0, 4).forEach(q => assert.ok(Math.abs(q.x - w / 2) > w * .15 && Math.abs(q.y - (top + H / 2)) > H * .15, 'Randlöcher liegen außen'));
    const c = L[4]; assert.ok(Math.abs(c.x - w / 2) <= w * .13 && Math.abs(c.y - (top + H / 2)) <= H * .11, 'letztes Loch ungefähr mittig');
    L.forEach(q => assert.ok(q.x >= 40 && q.x <= w - 40 && q.y >= top && q.y <= bot, 'im Bild'));
    for (let i = 1; i < 5; i++) assert.ok(Math.hypot(L[i].x - L[i - 1].x, L[i].y - L[i - 1].y) >= WALK_CFG.golfMinDist - 1, 'Abstand zum vorigen Loch');
    seqs.add(L.slice(0, 4).map(zone).join());
  }
  assert.ok(seqs.size > 5, 'Reihenfolge ist zufällig, kein festes Muster');
});

test('Golf ist eine Beschäftigung draußen und stört nicht; DEV-Reiter „Draußen“', () => {
  const { WALK_ACTS, WALK_DEV_NAMES } = load();
  assert.ok(WALK_ACTS.golf && WALK_ACTS.golf.w > 0);
  assert.match(src, /if \(modal && !was && o\.st === 'golf'\) walkGolfEnd/, 'Fenster beendet Golf');
  assert.match(src, /if \(w\.o\.st === 'golf'\) walkGolfEnd\(w\.o, false\)/, 'Heimweg beendet Golf');
  ['golf', 'rope', 'hide', 'edge', 'cheer'].forEach(n => assert.ok(WALK_DEV_NAMES[n], n + ' im DEV-Reiter'));
  const menu = fs.readFileSync(path.join(root, 'src/js/95-dev-pixel-menu.js'), 'utf8');
  assert.match(menu, /draussen: '🌀 Draußen'/); assert.match(menu, /data-dpwalk/); assert.match(menu, /walkDevStop\(\)/);
});

test('v3.185: Heimweg ohne Zauber-Teleport (Seil mit größerer Reichweite, sonst Bogensprung); Tür zeigt das Innenleben', () => {
  const back = src.slice(src.indexOf('function walkBackThink'), src.indexOf('/* ---------- Alltagsszenen draußen'));
  assert.ok(!/walkPoof\(o, near\)/.test(back), 'kein Teleport mehr auf das Gerät');
  assert.match(back, /WALK_CFG\.ropeUpHome/); assert.match(back, /return walkJump\(o, null, ts, clamp\(dist \/ 520/);
  assert.match(back, /if \(o\.st !== 'suck'\) return walkPortalLeave\(o, ts\);/, 'v3.257: Heimweg durchs Magische Tor');
});

test('Gegner-Alarm (v3.195): Platz frei, weit genug weg, abbrechbar, im DEV-Reiter', () => {
  const { WALK_ACTS, WALK_DEV_NAMES, WALK_CFG, walkZapSpot } = load();
  assert.ok(WALK_ACTS.zap && WALK_ACTS.zap.w > 0 && WALK_ACTS.zap.dur > 2);
  assert.ok(WALK_DEV_NAMES.zap, 'zap im DEV-Reiter');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tabu = [{ x1: 0, x2: 393, y1: 300, y2: 420 }];
  for (let i = 0; i < 50; i++) {
    const at = walkZapSpot(393, 852, 120, 700, 200, 650, rnd, tabu); assert.ok(at, 'Platz gefunden');
    assert.ok(Math.hypot(at.x - 200, at.y - 650) >= WALK_CFG.zapMinDist, 'Abstand zur Figur');
    assert.ok(at.y >= 120 && at.y <= 700 && at.x >= 40 && at.x <= 353, 'im Bild');
    assert.ok(!(at.y > 274 && at.y < 446), 'nicht auf Tabu');
  }
  assert.equal(walkZapSpot(393, 852, 120, 700, 200, 400, rnd, [{ x1: -50, x2: 450, y1: 0, y2: 900 }]), null, 'alles Tabu → kein Platz');
  assert.match(src, /if \(!A \|\| A\.n !== 'zap'\) \{ o\.zap = null; return; \}/, 'Abbruch (Fenster/Fallen) räumt Gegner weg');
  assert.match(src, /n === 'zap'\) \{ if \(!o\.modal && !walkQuiet\(\)/, 'nicht in der Ruhezone und nicht auf Fenstern');
});

test('Umgebungsgeräusche draußen (v3.197): Wetter und Tageszeit, Ruhezone still', () => {
  const { walkAmbKind } = load();
  assert.equal(walkAmbKind(14, 'rain'), 'amb-rain'); assert.equal(walkAmbKind(3, 'thunder'), 'amb-rain');
  assert.equal(walkAmbKind(10, 'wind'), 'amb-wind');
  assert.equal(walkAmbKind(9, null), 'amb-bird'); assert.equal(walkAmbKind(9, 'sun'), 'amb-bird');
  assert.equal(walkAmbKind(23, null), 'amb-cricket'); assert.equal(walkAmbKind(21, 'partly'), 'amb-cricket');
  assert.match(src, /if \(o\.modal \|\| walkQuiet\(\) \|\| \(o\.act && o\.act\.n === 'zap'\)\) return;/, 'still in Ruhezone, auf Fenstern, beim Laser');
  const audio = fs.readFileSync(path.join(root, 'src/js/31-audio.js'), 'utf8');
  ['amb-bird', 'amb-cricket', 'amb-wind', 'amb-rain'].forEach(n => { assert.ok(audio.includes(`case '${n}'`), n); assert.match(audio, new RegExp(`'${n}': \\.[23]`), n + ' leise'); });
});

test('Hochnehmen (v3.239): Treffer-Zone, Wurfgeschwindigkeit, Verdrahtung', () => {
  const { walkGrabHit, walkThrowVel, WALK_CFG } = load();
  const o = { x: 200, y: 400, m: 10, hh: 30, hidden: false };
  assert.equal(walkGrabHit(o, 200, 380), true, 'Mitte des Körpers');
  assert.equal(walkGrabHit(o, 200 + 10 + WALK_CFG.grabPad, 400), true, 'Fingerpolster rechts');
  assert.equal(walkGrabHit(o, 260, 380), false, 'weit daneben');
  assert.equal(walkGrabHit(o, 200, 300), false, 'weit darüber');
  assert.equal(walkGrabHit({ ...o, hidden: true }, 200, 380), false, 'versteckt = nicht greifbar');
  assert.ok(WALK_CFG.grabMs >= 300 && WALK_CFG.grabMs <= 500, 'lang genug gegen Versehen, nicht zu lang');
  const z = walkThrowVel([{ x: 100, y: 100, t: 0 }, { x: 101, y: 100, t: 100 }], 100); assert.ok(z.vx === 0 && z.vy === 0, 'langsam = absetzen');
  const v = walkThrowVel([{ x: 100, y: 300, t: 0 }, { x: 160, y: 300, t: 100 }], 100);
  assert.ok(Math.abs(v.vx - 600) < 1 && v.vy === 0, 'schnell nach rechts = Wurf');
  const f = walkThrowVel([{ x: 0, y: 0, t: 0 }, { x: 900, y: 0, t: 100 }], 100);
  assert.ok(Math.hypot(f.vx, f.vy) <= WALK_CFG.throwMax + .01, 'Tempo ist begrenzt');
  const old = walkThrowVel([{ x: 0, y: 0, t: 0 }, { x: 900, y: 0, t: 10 }], 500); assert.ok(old.vx === 0 && old.vy === 0, 'alte Messpunkte zählen nicht');
  assert.match(src, /touchmove', w\.onTouch, \{ capture: true, passive: false \}/, 'Scrollen beim Halten sperren');
  assert.match(src, /if \(o\.st === 'held'\)[\s\S]*if \(o\.st === 'fling'\)[\s\S]*if \(o\.st === 'jump'\)/, 'held/fling vor den anderen Zuständen');
  assert.match(src, /function walkModalTick\(o, ts\) \{\s*if \(o\.st === 'held' \|\| o\.st === 'fling' \|\| o\.st === 'bubble'\) return;/, 'Fenster-Logik lässt Hand/Flug/Blase in Ruhe');
});

test('Mehr Elemente & Physik (v3.240): neue Stehpunkte, Hindernisse, Abprallen, Rutschen', () => {
  const { WALK_SPOTS, WALK_CFG, walkBump } = load();
  const sels = WALK_SPOTS.map(x => x[0]);
  ['#view .shopit', '#view .stcard', '#view .gamecard', '#view .item', '#view .catsec', '#view .chip', '#view .pill'].forEach(n => assert.ok(sels.includes(n), n + ' fehlt'));
  // seitlich gegen ein Eingabefeld: zurück abprallen
  const o = { x: 95, y: 200, m: 10, hh: 30, vx: 300, vy: 0, tabu: [{ x1: 100, x2: 200, y1: 150, y2: 230 }] };
  walkBump(o); assert.ok(o.vx < 0, 'prallt nach links ab'); assert.ok(o.x + o.m <= 100.01, 'steckt nicht mehr im Hindernis');
  // von oben aufs Hindernis: nach oben weggedrückt und seitlich abgleitend
  const u = { x: 130, y: 160, m: 10, hh: 30, vx: 0, vy: 400, tabu: [{ x1: 100, x2: 200, y1: 150, y2: 230 }] };
  walkBump(u); assert.ok(u.vy < 0 && Math.abs(u.vx) > 0, 'federt weg und rutscht seitlich');
  // frei: nichts passiert
  const f = { x: 20, y: 100, m: 10, hh: 30, vx: 50, vy: 10, tabu: [{ x1: 100, x2: 200, y1: 150, y2: 230 }] };
  walkBump(f); assert.ok(f.vx === 50 && f.vy === 10 && f.x === 20, 'ohne Berührung unverändert');
  assert.ok(WALK_CFG.bounceK > 0 && WALK_CFG.bounceK < .6 && WALK_CFG.slideFall > WALK_CFG.slideMin, 'sinnvolle Physik-Werte');
  assert.match(src, /if \(o\.slide && o\.st !== 'stand'\) o\.slide = 0;/, 'Rutschen endet bei anderem Zustand');
});
