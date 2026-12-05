/* ==========================================================================
   DEV Pixel-FX · 🪱 VIRUS-WURM (v3.157, Idee des Nutzers – docs/99-todo.md Abschnitt 6) · v3.169: vier Ebenen
   Ein Wurm frisst sich durch vier Welten – und der Stil wechselt mit der Welt:
     EBENE 1  0,8–4,6 s   PIXELWELT (im LCD, Pixel-FX): Pixel-Wurm frisst Löcher in Hintergrund, Boden und Deko, Glitch-Funken; das Pixelmon flüchtet
              4,6–5,5 s   das ganze LCD (inkl. Menüleiste) flackert immer stärker (Bildstörung) · 5,5 s Bildschirm AUS
              5,9 s–Ende  komplett dunkel: der Bildschirm BLEIBT AUS, man sieht nur die ängstlichen Augen des Pixelmons (blinzeln, zittern) und das zerbrochene Glas · 6,9 s DURCHBRUCH durchs Glas; erst nach SCHNAPP/dunkel (39,9 s) ist das LCD wieder an und alles heil
     ÜBERGANG 6,9–8,6 s   Pixel wird real: Pixelwürfel und Glasscherben fliegen heraus, der Wurm ist ab jetzt der reale, schattierte Wurm
     EBENE 2  7–14,6 s    GEHÄUSE (real, Gehäuse-FX-Toolkit 99-dev-pixel-shellfx.js): glänzender, schattierter Wurm kriecht über Rahmen, LED,
                          Knöpfe und Steuerkreuz und beißt hinein (Bissspuren, Risse, Krümel, Funken, Wackeln)
     UMSCHAUEN 14,6–17,6  richtet sich auf, schaut links/rechts, „?“, entdeckt die App: „!“
     SPRUNG   17,6–19 s   duckt sich wie eine Feder und springt von der Konsole auf den App-Bildschirm (wird größer = näher an der Kamera,
                          die Konsole rückt gedimmt in den Hintergrund), Landung mit Stoßring und Staub
     EBENE 3  19–32,4 s   APP: kriecht ruhig in sanften Kurven von Ziel zu Ziel (jedes Ziel genau einmal, Mindestabstand, kein Hin und Her).
                          Je Ziel eine andere Methode, nie dieselbe zweimal hintereinander: anbeißen (echtes Loch per Maske), wegschnippen
                          (Button fällt), verschlucken (Beule im Körper), Säure (Schleim, zischt), Schwanzpeitsche, würgen, Kaugummi-Ziehen,
                          Buchstaben fressen, Virus-Glitch, Bildschirmrisse
     EBENE 4  32,4–37,3 s STILLE: hört auf, schaut zu uns · KLOPFEN: tok … tok … tok gegen UNSER Glas (Risse wachsen) · 37,3 s DURCHBRUCH: Scherben
     AUFFRESSEN 37,5–40,6 s  das Maul wächst über den ganzen Bildschirm – SCHNAPP → dunkel (≈ 1 s) → App blendet ein, alles ist heil
   Regeln: Spielstand bleibt unberührt; App-Schäden sind nur optisch (inline-Styles rotate/translate/scale/mask/filter, im cleanup + beim Schnappen
   zurückgesetzt); Esc/■/Tab-Wechsel räumt alles weg (shxStop + pfxWurmRestore); „Bewegung reduzieren“: kein Wackeln, kein Zoom/Ramm-Stoß,
   weniger Teilchen, Maul blendet nur ein.
   v3.160: eigener Weg fürs EI (Rahmen → Knöpfe → Eiboden → Flanke, alle Punkte per shxInside in der runden Form) · Comic-Laute, angebissene Knöpfe
   sitzen schief, Schleimtropfen + Pfützen, Rülpser, wachsende Glasrisse, Bildstörungs-Streifen in der Pixelwelt.
   Katalog: 98-dev-pixel-content.js (runner 'pfx', handler 'wurm'), Sounds: LIFE_META['wurm'] in 99-pixel-life.js.
   ========================================================================== */
const PFX_WURM = { dur: 40.6, emerge: 0.8, eatEnd: 4.6, off: 5.5, eyes: 5.9, brk: 6.9, shell: 7.0, look: 14.6, leap: 17.6, land: 19.0, app: 19.0, stare: 32.4, knock: 34.8, bite: 37.3, maw: 37.5, snap: 38.9, dark: 39.9, back: 40.6 };
const PFX_WURM_KNOCKS = [0, .95, 1.8]; // Sekunden nach P.knock: tok … tok … TOK
const PFX_WURM_PATH = [[3, 58], [14, 44], [28, 50], [22, 27], [40, 16], [58, 26], [50, 47], [68, 42], [75, 20], [40, 33]]; // LCD-Pixel, endet in der Mitte
const PFX_WURM_SAY = [[1.2, 'Was ist DAS denn?! 🪱'], [3.4, 'Hey! Das ist mein Zuhause!'], [4.0, 'Er frisst ALLES!'], [7.6, 'Er ist RAUS!'], [10.8, 'Nicht die Knöpfe!'], [15.6, 'Wo will der denn jetzt hin …?'], [19.8, 'Jetzt frisst er die App! 😱'], [33.4, 'Er … schaut uns an?!'], [36.9, 'NEIN! Nicht das Glas!']];
const PFX_WURM_GLITCH = ['#ff3df0', '#3dfff0', '#fff13d', '#7cff4a'];
const PFX_WURM_PREF = { button: ['bite', 'shove', 'swallow', 'acid', 'swat'], nav: ['shove', 'swallow', 'bite', 'acid'], title: ['stretch', 'wrap', 'eat', 'acid'], text: ['eat', 'swat', 'glitch', 'stretch'], panel: ['crack', 'glitch', 'acid', 'swat'] }; // je Elementart die passenden Methoden

/* v3.169: Eingaben sperren, solange der Wurm läuft: kein Scrollen, kein Antippen von Konsole/Menü/App (sonst ändert sich die Ansicht unter dem Wurm → Fehler).
   Erlaubt bleiben nur Esc und der ■-Stopp im DEV-Pult. Die Filter hängen im Capture-Modus am Fenster, kommen also vor jedem Handler der App. Danach: alles wie vorher. */
const PFX_WURM_LOCK_EV = ['click', 'dblclick', 'auxclick', 'contextmenu', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'touchmove', 'wheel', 'dragstart', 'selectstart'];
function pfxWurmLock(A) {
  if (A.unlock) return; const de = document.documentElement, b = document.body, y = window.scrollY || 0, old = [de.style.overflow, b.style.overflow];
  const allow = e => !!(e.target && e.target.closest && e.target.closest('[data-dpdo="stop"]'));
  const stop = e => { if (allow(e)) return; if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); };
  const key = e => { if (e.key === 'Escape') return; if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); };
  de.style.overflow = 'hidden'; b.style.overflow = 'hidden';
  PFX_WURM_LOCK_EV.forEach(n => window.addEventListener(n, stop, { passive: false, capture: true })); window.addEventListener('keydown', key, true); window.addEventListener('keyup', key, true);
  A.unlock = () => { PFX_WURM_LOCK_EV.forEach(n => window.removeEventListener(n, stop, true)); window.removeEventListener('keydown', key, true); window.removeEventListener('keyup', key, true); de.style.overflow = old[0]; b.style.overflow = old[1]; try { window.scrollTo(0, y); } catch (e) { logErr('wurm:scroll', e); } A.unlock = null; };
}
function pfxWurmUnlock(A) { if (A && A.unlock) A.unlock(); }
function pfxWurmState() {
  const st = _pfx; if (!st) return null;
  if (!st.wurm) { st.wurm = { eaten: new Set(), prog: 0, said: 0, trail: [], bites: [], wp: -1, chew: 0, dom: [], letters: [], words: [], drops: [], nextDrop: 0, burped: false, healed: false, shakeUntil: 0, shakeAmp: 2.4, lastBite: 0, pet: S.pet && S.pet.x > 40 ? 1 : -1,
    hp: null, sc: 1, crouch: 0, open: 0, lookV: null, look2: null, route: null, landed: false, brkFx: false, leapFrom: null, bulge: null, shot: null, knocked: [false, false, false], bitten: false,
    parts: [], phys: [], slimes: [], swats: [], glitches: [], cracks: [], gcracks: [], dir: [1, 0], appShaken: false }; pfxWurmLock(st.wurm); }
  return st.wurm;
}
const pfxWurmEase = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
function pfxWurmKey(K, t) { // Schlüsselbilder [[zeit, wert], …] mit weichem Übergang
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * pfxWurmEase((t - a[0]) / Math.max(1e-6, b[0] - a[0])); }
  return K[K.length - 1][1];
}
function pfxWurmSfx(n) { try { if (typeof sfx === 'function') sfx(n); } catch (e) { logErr('wurm:sfx', e); } }
function pfxWurmShake(A, t, dur, amp) { if (t + dur > A.shakeUntil || amp > A.shakeAmp) { A.shakeUntil = Math.max(A.shakeUntil, t + dur); A.shakeAmp = amp; } }
function pfxWurmScale(t) { // Größe des Wurms = Nähe zur Kamera: 1,35 in der App, kommt näher, Ramm-Stöße beim Klopfen, beim Biss riesig
  const P = PFX_WURM; if (pfxReduced()) return t < P.stare ? 1.35 : 2.4;
  const K = [[P.land - .05, 1.35], [P.stare, 1.35], [P.stare + 1.7, 2.4]];
  PFX_WURM_KNOCKS.forEach((d, i) => { const t0 = P.knock + d; K.push([t0 - .3, 2.4], [t0 - .04, i === 2 ? 1.8 : 1.95], [t0 + .05, [3.0, 3.05, 3.25][i]], [t0 + .45, i === 2 ? 2.5 : 2.4]); });
  K.push([P.bite - .25, 2.5], [P.bite - .08, 2.0], [P.bite + .12, 3.7]);
  return pfxWurmKey(K, t);
}
/* Punkt auf einer Polylinie bei Anteil u (0…1) */
function pfxWurmAlong(P, u) {
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let s = clamp(u, 0, 1) * tot; for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, s / L[i]) : 0; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k, i]; } s -= L[i]; }
  return [P[0][0], P[0][1], 0];
}

function pfxWurmEat(A, u) { // Löcher entlang des Weges bis u
  for (let v = A.prog; v <= u; v += 0.003) { const [x, y] = pfxWurmAlong(PFX_WURM_PATH, v); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5) { const xx = Math.round(x + dx), yy = Math.round(y + dy); if (xx >= 0 && xx < W && yy > PFX_TOP && yy < H) A.eaten.add(xx + ',' + yy); } }
  A.prog = Math.max(A.prog, u);
}
function pfxWurmHoles(c, t, A) {
  if (A.healed) return;
  const alive = t < PFX_WURM.brk; // v3.169: nach dem Durchbruch geht der Bildschirm wieder normal an – nur Glasloch und Risse bleiben, keine schwarzen Löcher mehr
  if (alive) for (const k of A.eaten) { const [x, y] = k.split(',').map(Number); pfxPx(c, x, y, '#0b0614'); }
  if (alive) for (const k of A.eaten) { const [x, y] = k.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const n = (x + dx) + ',' + (y + dy); if (!A.eaten.has(n) && y + dy > PFX_TOP && y + dy < H && x + dx >= 0 && x + dx < W) pfxPx(c, x + dx, y + dy, '#6a2a8a'); }); }
  if (!pfxReduced() && t > PFX_WURM.emerge && t < PFX_WURM.brk && pfxTick(t, 10) % 9 === 0) { const tk = pfxTick(t, 10); for (let i = 0; i < 2; i++) { const y = PFX_TOP + 4 + ((tk * 23 + i * 17) % (H - PFX_TOP - 8)); for (let x = (tk + i) % 3; x < W; x += 3) pfxPx(c, x, y, PFX_WURM_GLITCH[(x + i) % 4]); } } // v3.160: Bildstörung, während er frisst
  if (alive && !pfxReduced() && A.eaten.size) { const arr = [...A.eaten], tk = pfxTick(t, 12); for (let i = 0; i < 6; i++) { const [x, y] = arr[(tk * 31 + i * 97) % arr.length].split(',').map(Number); pfxPx(c, x, y, PFX_WURM_GLITCH[(tk + i) % 4]); } }
  if (t >= PFX_WURM.brk) { // Loch in der Scheibe (Pixelseite): dunkle Öffnung mit gezacktem hellem Rand
    for (let dy = -7; dy <= 7; dy++) for (let dx = -9; dx <= 9; dx++) { const d = (dx * dx) / 81 + (dy * dy) / 49, j = ((dx * 7 + dy * 13) & 3) * 0.06; const x = 40 + dx, y = 33 + dy; if (y <= PFX_TOP || y >= H) continue; if (d < 0.75 + j) pfxPx(c, x, y, '#05030a'); else if (d < 1 + j) pfxPx(c, x, y, (dx + dy) & 1 ? 'w' : 'c'); }
  }
}
function pfxWurmPixel(c, t, A) { // Pixel-Wurm (Kopf + 7 Glieder), ab 6,2 s groß zur Scheibe gedreht
  const P = PFX_WURM;
  if (t < P.eatEnd) {
    const u = clamp((t - P.emerge) / (P.eatEnd - P.emerge), 0, 1); pfxWurmEat(A, u);
    for (let i = 7; i >= 1; i--) { const [x, y] = pfxWurmAlong(PFX_WURM_PATH, Math.max(0, u - i * 0.011)), X = Math.round(x), Y = Math.round(y); if (Y - 1 <= PFX_TOP) continue; pfxRect(c, X - 1, Y - 1, 3, 3, '#1b4d12'); pfxRect(c, X - 1, Y - 1, 2, 2, i % 2 ? '#7be04a' : '#4fb52f'); }
    const [x, y] = pfxWurmAlong(PFX_WURM_PATH, u), X = Math.round(x), Y = Math.round(y);
    if (Y - 2 > PFX_TOP) { pfxRect(c, X - 2, Y - 2, 4, 4, '#1b4d12'); pfxRect(c, X - 2, Y - 2, 3, 3, '#9cff5a'); pfxPx(c, X - 1, Y - 2, 'w'); pfxPx(c, X, Y - 2, 'k'); if (pfxTick(t, 8) % 2) pfxPx(c, X, Y, 'r'); }
    return;
  }
  // ab eatEnd: Flackern, Aus, Augen im Dunkeln → pfxWurmBlack (oberste Ebene, auch über der Menüleiste)
}

/* v3.169: Nach dem Fressen flackert das ganze LCD (inkl. Menüleiste), geht aus und BLEIBT aus bis zum Schluss – man sieht nur noch die Augen des Pixelmons.
   Läuft als oberste LCD-Ebene (def.top → pfxTopLayer), also NACH Menüleiste, Upgrades, Spielzeug und Besucher. */
function pfxWurmBlack(c, t, A) {
  const P = PFX_WURM; if (t < P.eatEnd || t >= P.dark) return; // aus bleibt der Bildschirm bis zum Schluss (Schnapp → dunkel → alles heil)
  const red = typeof pfxReduced === 'function' && pfxReduced(), tk = pfxTick(t, 18), rnd = pfxRng(tk * 17 + 3), black = (x, y, w, h) => pfxRect(c, x, y, w, h, '#000000');
  if (t < P.off) { // Flackern: erst einzelne Störbänder, dann immer öfter ganze Bilder schwarz
    const k = (t - P.eatEnd) / (P.off - P.eatEnd);
    if (red && (red.all || red.particles)) { c.save(); c.fillStyle = `rgba(0,0,0,${(k * .9).toFixed(3)})`; c.fillRect(0, 0, W, H); c.restore(); return; }
    if (rnd() < .12 + .8 * k * k) { black(0, 0, W, H); if (rnd() < .5) pfxRect(c, 0, Math.floor(rnd() * H), W, 1, PFX_WURM_GLITCH[Math.floor(rnd() * 4)]); return; }
    const n = 2 + Math.round(k * 5); for (let i = 0; i < n; i++) { const y = Math.floor(rnd() * H), h = 1 + Math.floor(rnd() * (3 + k * 6)); black(0, y, W, h); if (rnd() < .6) pfxRect(c, Math.floor(rnd() * W), y, 6 + Math.floor(rnd() * 30), 1, PFX_WURM_GLITCH[Math.floor(rnd() * 4)]); }
    return;
  }
  black(0, 0, W, H); // komplett aus – auch die Menüleiste
  const E = A && A.eyes; if (!E || t < P.eyes) return;
  const big = E.tier !== 's', w = big ? 3 : 2, blink = (t - P.eyes) % 2.7 > .3 && (t - P.eyes) % 2.7 < .42, tr = red ? 0 : (tk % 5 === 0 ? 1 : 0), // Augen zittern ängstlich
    gx = Math.sin(t * .9) > .35 ? 1 : Math.sin(t * .9) < -.35 ? -1 : 0; // Pupillen wandern ängstlich hin und her
  [E.l, E.r].forEach(x => { const X = Math.round(x) - (big ? 1 : 0) + tr, Y = Math.round(E.y) - (big ? 1 : 0);
    if (blink) { pfxRect(c, X, Y + (big ? 1 : 0), w, 1, '#ffffff'); return; }
    pfxRect(c, X, Y, w, w, '#ffffff'); pfxRect(c, X + (gx > 0 ? w - 1 : gx < 0 ? 0 : (big ? 1 : 0)), Y + (big ? 1 : 0), 1, 1, '#120a18'); }); // bleibt so bis zum Schluss
}

/* ---------- 2–5) reale Welt (Gehäuse-FX-Canvas) ---------- */
function pfxWurmRel(g, x, y) { return [(x - g.r.left) / g.sc, (y - g.r.top) / g.sc]; }       // Viewport → gerätebezogen (scrollfest)
function pfxWurmAbs(g, p) { return [g.r.left + p[0] * g.sc, g.r.top + p[1] * g.sc]; }
function pfxWurmHole(g) { const l = g.lcd; return l ? [l.left + l.width / 2, l.top + l.height * (33 / 64)] : [g.r.left + g.r.width / 2, g.r.top + g.r.height * .3]; }
function pfxWurmShellPts(g) { // Weg über das Gehäuse – je Geräteform eigener Weg, alle Punkte liegen IN der gerundeten Form (shxInside)
  const h = g.hot, P = [pfxWurmHole(g)], K = ['hole'], add = (p, k) => { if (p) { P.push(p); K.push(k); } }, pad = 16 * g.sc;
  if (g.cons) { // Konsole: Rahmen oben rechts → LED → Knöpfe → Steuerkreuz → Lautsprecher → Ecke unten rechts
    ['bzTR', 'led', 'btn1', 'btn0', 'dpadC', 'grill'].forEach(k => add(h[k], k));
    add([g.r.right - 26 * g.sc, g.r.bottom - 22 * g.sc], 'end');
  } else { // v3.160 Ei: Rahmen oben rechts → rechte Rahmenseite → Knöpfe von rechts nach links → Eiboden → linke Flanke → Rahmen oben links (keine LED, kein Steuerkreuz)
    add(h.bzTR, 'bzTR'); add(h.bzR, 'bzR');
    Object.keys(h).filter(k => /^btn\d+$/.test(k)).sort((a, b) => h[b][0] - h[a][0]).forEach(k => add(h[k], k));
    add([g.r.left + g.r.width * .5, g.r.bottom - g.r.height * .07], 'bottom');
    add([g.r.left + g.r.width * .07, g.r.top + g.r.height * .6], 'side');
    add(h.bzTL, 'bzTL');
  }
  const out = P.map((p, i) => i ? shxInside(g, p[0], p[1], pad) : p); out.keys = K; return out;
}
const PFX_WURM_WORDS = ['KNUSPER!', 'MAMPF!', 'CRUNCH!', 'HAPS!', 'NOM NOM!'];
function pfxWurmWord(A, g, x, y, txt, col, big) { A.words.push({ p: pfxWurmRel(g, x, y), txt, big: big || 1, col: col || '#ffe14f', t0: _pfx ? (performance.now() - _pfx.t0) / 1000 : 0, rot: ((A.words.length * 37) % 9 - 4) * .05 }); if (A.words.length > 8) A.words.shift(); }
function pfxWurmDrool(st, A, g, head, t, dt) { // v3.160: Schleimtropfen fallen vom Maul und bleiben als Pfützen liegen (bis alles heil ist)
  if (head && t >= A.nextDrop && A.drops.length < 40) { A.nextDrop = t + .32 + st.rnd() * .3; const r = pfxWurmRel(g, head[0], head[1] + 8 * g.sc); A.drops.push({ x: r[0], y: r[1], y0: r[1], v: 0, fall: 14 + st.rnd() * 30, land: false, s: .7 + st.rnd() * .6 }); }
  let splats = 0; A.drops.forEach(d => { if (d.land) return; d.v += 520 * dt; d.y += d.v * dt; if (d.y - d.y0 >= d.fall) { d.y = d.y0 + d.fall; d.land = true; splats++; } });
  if (splats && !(typeof pfxReduced === 'function' && pfxReduced().particles) && st.rnd() < .35 && typeof sfx === 'function') sfx('splat');
}
function pfxWurmDrawSlime(ctx, g, A) {
  A.drops.forEach(d => { const [x, y] = pfxWurmAbs(g, [d.x, d.y]), s = d.s * g.sc;
    if (d.land) { ctx.fillStyle = 'rgba(70,170,40,.78)'; ctx.beginPath(); ctx.ellipse(x, y, 7 * s, 3 * s, 0, 0, 6.29); ctx.fill(); ctx.beginPath(); ctx.arc(x - 6 * s, y - 1 * s, 1.6 * s, 0, 6.29); ctx.arc(x + 7 * s, y + 1 * s, 1.3 * s, 0, 6.29); ctx.fill(); ctx.fillStyle = 'rgba(220,255,180,.7)'; ctx.beginPath(); ctx.ellipse(x - 2 * s, y - 1 * s, 2.2 * s, .9 * s, 0, 0, 6.29); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(90,200,50,.9)'; ctx.beginPath(); ctx.moveTo(x, y - 5 * s); ctx.quadraticCurveTo(x + 3 * s, y, x, y + 2.5 * s); ctx.quadraticCurveTo(x - 3 * s, y, x, y - 5 * s); ctx.fill(); ctx.fillStyle = 'rgba(230,255,200,.8)'; ctx.fillRect(x - .8 * s, y - 1.5 * s, .9 * s, .9 * s); }
  });
}
function pfxWurmDrawWords(ctx, g, A, t) { // Comic-Laute: ploppen auf (Überschwinger), schweben hoch, verblassen
  A.words = A.words.filter(w => t - w.t0 < 1.1);
  A.words.forEach(w => { const k = t - w.t0, pop = k < .12 ? k / .12 * 1.3 : k < .22 ? 1.3 - (k - .12) * 3 : 1, a = k > .75 ? Math.max(0, 1 - (k - .75) / .35) : 1, [x, y] = pfxWurmAbs(g, w.p), fs = Math.round(17 * g.sc * (w.big || 1));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y - 18 * g.sc - k * 16 * g.sc); ctx.rotate(w.rot); ctx.scale(pop, pop); ctx.font = `900 ${fs}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5 * g.sc; ctx.strokeStyle = '#1a1030'; ctx.strokeText(w.txt, 0, 0); ctx.fillStyle = w.col; ctx.fillText(w.txt, 0, 0); ctx.restore(); });
}
function pfxWurmBite(st, A, g, x, y, size, anchor) { // Bissspur + Krümel + Ruck
  const rnd = pfxRng(A.bites.length * 17 + 5); A.bites.push(Object.assign({ p: pfxWurmRel(g, x, y), r: size, rot: rnd() * 6.28, seed: A.bites.length * 31 + 7 }, anchor || {}));
  shxSparks(st, x, y, 14, { speed: [60, 220], life: [.4, .9], size: [1.2, 2.4], gravity: 900, ang: -Math.PI / 2, spread: Math.PI * 1.6 });
  if (A.bites.length % 2) shxSmoke(st, x, y, { r: 6, a: .3, life: 1 }); A.shakeUntil = st.t + .18;
}
function pfxWurmDrawBite(ctx, x, y, r, rot, seed, sc) { // Halbmond-Biss mit Zahnabdrücken, dunkler Innenraum, heller Bruchrand
  const rnd = pfxRng(seed), R = r * sc, n = 9; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i <= n; i++) { const a = Math.PI * (i / n) - Math.PI, rr = R * (i % 2 ? .78 : 1) * (.92 + rnd() * .16); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * .8); }
  ctx.quadraticCurveTo(0, R * .35, -R, 0); ctx.closePath();
  const gr = ctx.createRadialGradient(0, -R * .2, R * .1, 0, 0, R); gr.addColorStop(0, 'rgba(8,4,12,.95)'); gr.addColorStop(1, 'rgba(40,20,50,.85)'); ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,255,.55)'; ctx.lineWidth = 1.2 * sc; ctx.stroke();
  ctx.strokeStyle = 'rgba(10,5,15,.6)'; ctx.lineWidth = 1 * sc; for (let i = 0; i < 3; i++) { const a = -Math.PI * (.2 + rnd() * .6); ctx.beginPath(); ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R * .8); ctx.lineTo(Math.cos(a) * R * (1.5 + rnd() * .6), Math.sin(a) * R * (1.3 + rnd() * .5)); ctx.stroke(); } // Haarrisse
  ctx.restore();
}
function pfxWurmTrailPts(A, g, spacing) { // Glieder entlang der Kriechspur (gerätebezogen gespeichert → scrollfest)
  const T = A.trail, out = []; if (!T.length) return out; let acc = 0, need = 0;
  for (let i = T.length - 1; i >= 0 && out.length < 16; i--) { if (i < T.length - 1) acc += Math.hypot(T[i + 1][0] - T[i][0], T[i + 1][1] - T[i][1]); if (acc >= need) { out.push(pfxWurmAbs(g, T[i])); need += spacing; } }
  return out;
}
function pfxWurmMaw(ctx, t, g, A) { // dreht sich zu uns – Maul wächst über den ganzen Bildschirm – SCHNAPP – dunkel
  const P = PFX_WURM, W2 = innerWidth, H2 = innerHeight, cx = W2 / 2, cy = H2 * .45, full = Math.hypot(W2, H2) * .62, red = typeof pfxReduced === 'function' && pfxReduced();
  if (t >= P.snap) { const a = t < P.dark ? 1 : clamp(1 - (t - P.dark) / (P.back - P.dark), 0, 1); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`; ctx.fillRect(0, 0, W2, H2); } return; }
  const u = (red && (red.all || red.particles)) ? 1 : clamp((t - P.maw) / (P.snap - P.maw - .12), 0, 1), e = u * u * (3 - 2 * u), R = 28 * g.sc + (full - 28 * g.sc) * e;
  const fade = (red && (red.all || red.particles)) ? clamp((t - P.maw) / .3, 0, 1) : 1; ctx.save(); ctx.globalAlpha = fade;
  const skin = ctx.createRadialGradient(cx - R * .3, cy - R * .4, R * .2, cx, cy, R * 1.5); skin.addColorStop(0, '#c8ff8a'); skin.addColorStop(.6, '#4fb02e'); skin.addColorStop(1, '#123a0c');
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(cx, cy, R * 1.45, 0, 6.29); ctx.fill();
  const thr = ctx.createRadialGradient(cx, cy + R * .1, 0, cx, cy, R); thr.addColorStop(0, '#1a0006'); thr.addColorStop(.55, '#6a0c22'); thr.addColorStop(1, '#c2304e');
  const close = t > P.snap - .12 ? clamp((t - (P.snap - .12)) / .12, 0, 1) : 0, ry = R * (1 - close);
  ctx.fillStyle = thr; ctx.beginPath(); ctx.ellipse(cx, cy, R, Math.max(1, ry), 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e04a6a'; ctx.beginPath(); ctx.ellipse(cx, cy - ry * .78, R * .09, R * .16 * (1 - close), 0, 0, 6.29); ctx.fill(); // Zäpfchen
  const n = 14; ctx.fillStyle = '#fffbe8'; ctx.strokeStyle = 'rgba(80,60,40,.4)'; ctx.lineWidth = 1;
  for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + .1, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * ry, tw = R * .16, tl = R * .3; ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(-tw / 2, 0); ctx.lineTo(tw / 2, 0); ctx.lineTo(0, tl); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

/* ---------- Ebene 3: App-Ziele sammeln, Route planen, Methoden verteilen ---------- */
function pfxWurmCollect(g) { // sichtbare App-Elemente außerhalb der Konsole (keine Inline-Elemente: rotate/scale/translate wirken nur auf Blockboxen)
  const out = [], seen = new Set();
  const add = (sel, kind, w0, w1, h0, h1, minTxt) => document.querySelectorAll(sel).forEach(el => {
    if (seen.has(el) || !el.isConnected || g.dv.contains(el) || el.closest('#mod,#modalRoot,#toasts,.shxov')) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || cs.display === 'inline') return;
    const r = el.getBoundingClientRect();
    if (r.width < w0 || r.width > w1 || r.height < h0 || r.height > h1 || r.top < 6 || r.bottom > innerHeight - 6 || r.left < 0 || r.right > innerWidth) return;
    if (minTxt && (el.textContent || '').trim().length < minTxt) return;
    seen.add(el); out.push({ el, kind, r0: r });
  });
  add('nav button', 'nav', 24, 200, 24, 120); add('button, .btn, .chip', 'button', 24, 360, 18, 120); add('.logo, h1, h2, h3', 'title', 40, 360, 10, 80, 3);
  add('p, label, .muted, .lbl, .stat, b, strong', 'text', 40, 360, 10, 90, 4); add('.panel', 'panel', 120, innerWidth, 40, 260);
  return out;
}
function pfxWurmEdge(r, from, off) { // Anlaufpunkt vor dem Element auf der Seite, von der der Wurm kommt
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, hw = r.width / 2 + 1, hh = r.height / 2 + 1, sx = (from[0] - cx) / hw, sy = (from[1] - cy) / hh; let x, y;
  if (Math.abs(sx) > Math.abs(sy)) { x = cx + (sx < 0 ? -1 : 1) * (hw + off); y = cy; } else { x = clamp(from[0], r.left + 8, r.right - 8); y = cy + (sy < 0 ? -1 : 1) * (hh + off); }
  return [clamp(x, 14, innerWidth - 14), clamp(y, 14, innerHeight - 14)];
}
function pfxWurmPlan(st, g, from) { // zusammenhängende Route (nächster Nachbar, nicht zurück nach oben), jedes Ziel einmal, Mindestabstand, je Ziel eine andere Methode
  const cand = pfxWurmCollect(g), route = [], used = new Set(), hit = (a, b, m) => a.left < b.right + m && a.right > b.left - m && a.top < b.bottom + m && a.bottom > b.top - m;
  let cur = from, prev = null;
  while (route.length < 5) {
    let best = null, bc = 1e9;
    for (const c of cand) {
      if (route.includes(c) || route.some(o => hit(o.r0, c.r0, 10))) continue;
      const dx = c.r0.left + c.r0.width / 2 - cur[0], dy = c.r0.top + c.r0.height / 2 - cur[1];
      const cost = Math.hypot(dx, dy) + (dy < -30 ? 140 : 0) + (prev && prev.kind === c.kind ? 70 : 0) + (c.kind === 'panel' ? 40 : 0);
      if (cost < bc) { bc = cost; best = c; }
    }
    if (!best) break;
    route.push(best); cur = [best.r0.left + best.r0.width / 2, best.r0.top + best.r0.height / 2]; prev = best;
  }
  let last = null, f2 = from;
  route.forEach(tg => {
    const pref = PFX_WURM_PREF[tg.kind], s = Math.floor(st.rnd() * pref.length), list = pref.slice(s).concat(pref.slice(0, s));
    tg.m = list.find(m => !used.has(m) && m !== last) || list.find(m => m !== last) || list[0]; used.add(tg.m); last = tg.m; tg.f = {}; tg.s = {};
    tg.ap = pfxWurmEdge(tg.r0, f2, 14 * g.sc); f2 = tg.ap;
  });
  return route;
}

/* ---------- optischer Schaden an echten App-Elementen (merkt sich die alten Werte, cleanup + Schnapp setzen alles zurück) ---------- */
/* v3.185 flüssiger: Stil-Änderungen eines Bildes werden gesammelt und erst NACH allen Messungen (Mikroaufgabe am Ende des
   Animationsbilds) geschrieben – gleiche Werte gar nicht. Vorher wechselten Schreiben und getBoundingClientRect() ab, und der
   Browser musste das Layout pro Bild mehrfach neu rechnen (Ruckeln in der App-Phase). Bewegte Elemente bekommen eine eigene Ebene. */
const PFX_WURM_MOVE = { translate: 1, rotate: 1, scale: 1, transform: 1 };
function pfxWurmDom(A, el, props) {
  let rec = A.dom.find(d => d.el === el); if (!rec) { rec = { el, old: {} }; A.dom.push(rec); }
  for (const k in props) if (!(k in rec.old)) rec.old[k] = el.style[k];
  if (!('willChange' in rec.old) && Object.keys(props).some(k => PFX_WURM_MOVE[k])) { rec.old.willChange = el.style.willChange; props = Object.assign({ willChange: 'transform' }, props); }
  const q = A.wq || (A.wq = new Map()); q.set(el, Object.assign(q.get(el) || {}, props));
  if (!A.wqOn) { A.wqOn = 1; queueMicrotask(() => pfxWurmFlush(A)); }
}
function pfxWurmFlush(A) {
  A.wqOn = 0; const q = A.wq; if (!q) return; A.wq = null;
  q.forEach((p, el) => { for (const k in p) if (el.style[k] !== p[k]) el.style[k] = p[k]; });
}
function pfxWurmRestore(A) { if (!A) return; A.wq = null; A.dom.forEach(d => { try { Object.assign(d.el.style, d.old); } catch (e) { logErr('wurm:restore', e); } }); A.dom = []; A.phys = []; }
function pfxWurmLetters(st, A, el, t, n, x, y) { // Buchstaben aus dem Text, die herunterfallen
  const cs = getComputedStyle(el), txt = (el.textContent || '').replace(/\s+/g, '').slice(0, 24) || '#', fs = parseFloat(cs.fontSize) || 16;
  for (let j = 0; j < n && A.letters.length < 60; j++) A.letters.push({ ch: txt[Math.floor(st.rnd() * txt.length)], x, y, vx: (st.rnd() - .5) * 110, vy: -90 - st.rnd() * 90, rot: 0, vr: (st.rnd() - .5) * 7, col: cs.color, fs, t0: t });
}
function pfxWurmPhys(A, dt) { // Methode „wegschnippen“: Button rutscht, fällt, prallt ab und bleibt schief liegen (Nav-Knopf fällt aus dem Bild)
  A.phys.forEach(p => {
    if (p.done || !p.el.isConnected) return;
    p.vy += 1900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.off) { if (p.y >= p.floor) p.done = true; }
    else if (p.y >= p.floor) { p.y = p.floor; if (p.vy > 140) { p.vy *= -.34; p.vx *= .6; p.vr *= .5; } else { p.vy = 0; p.vx = 0; p.vr = 0; p.done = true; } }
    pfxWurmDom(A, p.el, { translate: `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`, rotate: p.rot.toFixed(3) + 'rad', transition: 'none' });
  });
}
function pfxWurmParts(A, dt) { A.parts = A.parts.filter(p => { p.age += dt; if (p.age >= p.life) return false; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.s += (p.ds || 0) * dt; return true; }); }
function pfxWurmDrawParts(ctx, A, sc) {
  A.parts.forEach(p => {
    const a = 1 - Math.pow(p.age / p.life, 2.2), s = p.s * sc; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.max(0, a);
    if (p.k === 'cube') { ctx.fillStyle = p.col; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-s / 2, -s / 2, s, s * .3); ctx.strokeStyle = 'rgba(10,30,5,.8)'; ctx.lineWidth = 1; ctx.strokeRect(-s / 2 + .5, -s / 2 + .5, s - 1, s - 1); }
    else { ctx.beginPath(); ctx.moveTo(-s * .5, s * .4); ctx.lineTo(s * .1 + p.sk * s * .2, -s * .6); ctx.lineTo(s * .55, s * .35); ctx.closePath(); ctx.fillStyle = 'rgba(210,235,255,.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.2 * sc; ctx.stroke(); }
    ctx.restore();
  });
}
function pfxWurmSpawn(st, A, kind, n, x, y, o) { // Pixelwürfel (Übergang Pixel → real) und Glasscherben
  const cnt = pfxReduced() ? Math.ceil(n / 5) : n;
  for (let i = 0; i < cnt && A.parts.length < 110; i++) {
    const a = st.rnd() * 6.283, sp = (o.speed[0] + st.rnd() * (o.speed[1] - o.speed[0])) * st.g.sc, ox = o.spread ? (st.rnd() - .5) * o.spread : 0, oy = o.spread ? (st.rnd() - .5) * o.spread : 0;
    A.parts.push({ k: kind, x: x + ox, y: y + oy, vx: o.out ? (ox / (o.spread || 1)) * sp * 1.6 + Math.cos(a) * sp * .4 : Math.cos(a) * sp, vy: o.out ? (oy / (o.spread || 1)) * sp * 1.6 + Math.sin(a) * sp * .4 : Math.sin(a) * sp - (o.up || 0), g: o.gravity == null ? 700 : o.gravity, rot: st.rnd() * 6.283, vr: (st.rnd() - .5) * 9, s: o.size[0] + st.rnd() * (o.size[1] - o.size[0]), ds: o.grow || 0, life: o.life[0] + st.rnd() * (o.life[1] - o.life[0]), age: 0, col: PFX_WURM_CUBE[Math.floor(st.rnd() * PFX_WURM_CUBE.length)], sk: st.rnd() - .5 });
  }
}
const PFX_WURM_CUBE = ['#9cff5a', '#7be04a', '#4fb52f', '#1b4d12', '#ff3df0', '#3dfff0'];
function pfxWurmDrawCracks(ctx, list, t, sc) { // Spinnennetz-Risse: wachsen in 0,28 s, bleiben stehen
  list.forEach(c => {
    const e = 1 - Math.pow(1 - clamp((t - c.t0) / .28, 0, 1), 3), rnd = pfxRng(c.seed), n = 7 + Math.round(c.sev * 4), L = (50 + c.sev * 110) * sc * e, rays = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (rnd() - .5) * .5, len = L * (.55 + rnd() * .6), seg = 4 + Math.floor(rnd() * 3), p = [[0, 0]]; let x = 0, y = 0; for (let j = 1; j <= seg; j++) { const aa = a + (rnd() - .5) * .45; x += Math.cos(aa) * len / seg; y += Math.sin(aa) * len / seg; p.push([x, y]); } rays.push(p); }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const stroke = (col, w, dx, dy) => { ctx.strokeStyle = col; ctx.lineWidth = w; rays.forEach(p => { ctx.beginPath(); ctx.moveTo(c.x + dx, c.y + dy); p.forEach((q, j) => { if (j) ctx.lineTo(c.x + q[0] + dx, c.y + q[1] + dy); }); ctx.stroke(); }); };
    stroke('rgba(0,0,0,.45)', 2.2 * sc, 1, 1.5); stroke('rgba(235,248,255,.85)', 1.1 * sc, 0, 0);
    ctx.strokeStyle = 'rgba(235,248,255,.6)'; ctx.lineWidth = .9 * sc;
    for (let ring = 1; ring <= 2; ring++) { ctx.beginPath(); rays.forEach((p, i) => { const q = p[Math.min(p.length - 1, ring + 1)]; if (i) ctx.lineTo(c.x + q[0], c.y + q[1]); else ctx.moveTo(c.x + q[0], c.y + q[1]); }); ctx.closePath(); ctx.stroke(); }
    const R = 10 * sc * (1 + c.sev), gr = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, R * 2); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(c.x - R * 2, c.y - R * 2, R * 4, R * 4);
    ctx.restore();
  });
}
function pfxWurmDrawSlimeCover(ctx, A, g, t) { // Säure: grüner Glibber auf dem Element, Tropfen laufen herunter
  A.slimes.forEach(s => {
    if (!s.el.isConnected) return; const r = s.el.getBoundingClientRect(), k = t - s.t0, u = g.sc, h = r.height * .62 * pfxWurmEase(k / .5); if (h < 1) return;
    ctx.save(); ctx.fillStyle = 'rgba(80,190,40,.62)'; ctx.beginPath(); ctx.moveTo(r.left, r.top); ctx.lineTo(r.right, r.top); ctx.lineTo(r.right, r.top + h * .6);
    const n = 6; for (let i = n; i >= 0; i--) ctx.lineTo(r.left + r.width * i / n, r.top + h * (i % 2 ? 1 : .7)); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(225,255,190,.55)'; ctx.beginPath(); ctx.ellipse(r.left + r.width * .3, r.top + h * .25, r.width * .12, Math.max(1, h * .07), 0, 0, 6.29); ctx.fill();
    const m = clamp(Math.floor(r.width / 18), 3, 7); ctx.fillStyle = 'rgba(90,200,50,.85)';
    for (let i = 0; i < m; i++) { const x = r.left + r.width * (i + .5) / m + Math.sin(i * 7.3) * 4, len = Math.min(46 * u, Math.max(0, k - .3 - i * .09) * 26 * u); if (len < 1) continue; ctx.fillRect(x - 1.6 * u, r.top + h * .75, 3.2 * u, len); ctx.beginPath(); ctx.arc(x, r.top + h * .75 + len, 3 * u, 0, 6.29); ctx.fill(); }
    ctx.restore();
  });
}
function pfxWurmDrawFx(ctx, A, g, t) { // Spuckklumpen, Peitschen-Schlieren, Glitch-Streifen
  const u = g.sc;
  if (A.shot && !A.shot.done) { const s = A.shot, k = clamp((t - s.t0) / s.dur, 0, 1), x = s.a[0] + (s.b[0] - s.a[0]) * k, y = s.a[1] + (s.b[1] - s.a[1]) * k - Math.sin(k * Math.PI) * 14 * u;
    ctx.fillStyle = 'rgba(90,200,50,.9)'; ctx.beginPath(); ctx.arc(x, y, 5.5 * u, 0, 6.29); ctx.fill(); ctx.fillStyle = 'rgba(90,200,50,.45)'; ctx.beginPath(); ctx.arc(x - (s.b[0] - s.a[0]) * .08, y - (s.b[1] - s.a[1]) * .08, 3.6 * u, 0, 6.29); ctx.fill(); ctx.fillStyle = 'rgba(230,255,200,.85)'; ctx.fillRect(x - 2 * u, y - 2.5 * u, 1.8 * u, 1.8 * u); }
  A.swats = A.swats.filter(s => t - s.t0 < .4); A.swats.forEach(s => { const k = (t - s.t0) / .4; ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(255,250,200,${(.85 * (1 - k)).toFixed(3)})`; ctx.lineWidth = 11 * u * (1 - k); ctx.beginPath(); ctx.moveTo(s.a[0], s.a[1]); ctx.quadraticCurveTo((s.a[0] + s.b[0]) / 2, Math.min(s.a[1], s.b[1]) - 26 * u, s.b[0], s.b[1]); ctx.stroke(); ctx.restore(); });
  A.glitches = A.glitches.filter(gl => t < gl.until && gl.el.isConnected);
  A.glitches.forEach(gl => { const r = gl.el.getBoundingClientRect(), tk = pfxTick(t, 16), rnd = pfxRng(tk * 13 + 5); for (let i = 0; i < 6; i++) { const y = r.top + rnd() * r.height, h = (1.5 + rnd() * 4) * u, dx = (rnd() - .5) * 18 * u; ctx.fillStyle = PFX_WURM_GLITCH[Math.floor(rnd() * 4)] + '99'; ctx.fillRect(r.left + dx, y, r.width * (.3 + rnd() * .7), h); } });
}

/* ---------- realistischer Wurm (mit Aufrichten, Lidern, Beule, Frontalansicht) und Pixelversion für den Übergang ---------- */
function pfxWurmBody(ctx, pts0, sc, look, open, tilt, o) {
  if (!pts0.length) return; o = o || {}; const N = pts0.length, cr = 1 + .14 * (o.crouch || 0);
  const pts = pts0.map((p, i) => (i < 4 && o.rear) ? [p[0], p[1] - o.rear * (4 - i) / 4 * 16 * sc] : p);
  const rad = i => (i ? 11 - i * .4 : 13.5) * sc * cr * (o.bulge != null ? 1 + .5 * Math.exp(-Math.pow((i / Math.max(1, N - 1) - o.bulge) * 5.5, 2)) : 1);
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.22)'; pts.forEach((p, i) => { const r = (11 - i * .4) * sc; ctx.beginPath(); ctx.ellipse(p[0] + 4 * sc, p[1] + 7 * sc, r, r * .6, 0, 0, 6.29); ctx.fill(); }); ctx.restore();
  for (let i = N - 1; i >= 0; i--) {
    const [x, y] = pts[i], r = rad(i), gr = ctx.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r);
    gr.addColorStop(0, i ? '#d4ff9a' : '#e2ffb0'); gr.addColorStop(.45, i % 2 ? '#5fc43a' : '#4fb02e'); gr.addColorStop(1, '#173f0e');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
    if (i && i % 2 === 0) { ctx.strokeStyle = 'rgba(20,60,10,.55)'; ctx.lineWidth = 1.4 * sc; ctx.beginPath(); ctx.arc(x, y, r * .82, 0, 6.29); ctx.stroke(); }
  }
  const [hx, hy] = pts[0]; let dir = N > 1 ? Math.atan2(hy - pts[1][1], hx - pts[1][0]) : 0;
  if (o.front) { let d = Math.PI / 2 - dir; d = Math.atan2(Math.sin(d), Math.cos(d)); dir += d * o.front; } // dreht den Kopf zu uns (Augen nebeneinander, Maul unten)
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt || 0); ctx.scale(1.4, 1.4);
  const ex = Math.cos(dir), ey = Math.sin(dir), px = look ? look[0] : ex * 2.2 * sc, py = look ? look[1] : ey * 2.2 * sc, er = (o.wide ? 3.9 : 3.2) * sc;
  [-1, 1].forEach(s => {
    const cx = (-ey * s * 4.2 + ex * 2.5) * sc, cy = (ex * s * 4.2 + ey * 2.5 - 3) * sc;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, er, 0, 6.29); ctx.fill(); ctx.fillStyle = '#120a18'; ctx.beginPath(); ctx.arc(cx + px * .5, cy + py * .5, 1.6 * sc, 0, 6.29); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(cx + px * .5 - .9 * sc, cy + py * .5 - 1 * sc, .9 * sc, .9 * sc);
    if (o.lid) { ctx.save(); ctx.beginPath(); ctx.rect(cx - er - 1, cy - er - 1, er * 2 + 2, (er * 2 + 2) * o.lid); ctx.clip(); ctx.fillStyle = '#5fc43a'; ctx.beginPath(); ctx.arc(cx, cy, er + .4 * sc, 0, 6.29); ctx.fill(); ctx.restore(); }
  });
  const mo = open * 4.5 * sc, mx = ex * 6 * sc, my = ey * 6 * sc + 2 * sc, mw = 4.2 * sc * (1 + (o.front || 0) * open * .6); ctx.fillStyle = '#3a0612'; ctx.beginPath(); ctx.ellipse(mx, my, mw, Math.max(.8 * sc, mo), o.front > .5 ? 0 : dir, 0, 6.29); ctx.fill();
  if (open > .3) { ctx.fillStyle = '#fff'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(mx + i * 2.2 * sc - sc, my - mo * .6); ctx.lineTo(mx + i * 2.2 * sc + sc, my - mo * .6); ctx.lineTo(mx + i * 2.2 * sc, my - mo * .1); ctx.fill(); } }
  ctx.restore();
}
function pfxWurmLookPose(A, g, t) { // Umschauen: aufrichten, links, rechts + „?“, zur Konsolenkante, „!“ – entdeckt die App
  const P = PFX_WURM, u = clamp((t - P.look) / (P.leap - P.look), 0, 1), s = g.sc, l2 = A.look2 || [2 * s, 2 * s];
  const L = { rear: pfxWurmKey([[0, 0], [.12, 1], [.86, 1], [1, .3]], u), look: [0, 0], tilt: 0, q: '', open: .1, wide: 0 };
  if (u < .12) L.look = [-1.5 * s, 0];
  else if (u < .34) { L.look = [-3.2 * s, -.8 * s]; L.tilt = -.2; }
  else if (u < .56) { L.look = [3.2 * s, -.8 * s]; L.tilt = .2; L.q = '?'; }
  else if (u < .76) { L.look = [2.4 * s, 2.2 * s]; L.tilt = .1; L.q = '?'; }
  else if (u < .88) { L.look = l2; L.q = '!'; L.wide = 1; L.open = .3; }
  else { L.look = l2; L.open = .7; }
  return L;
}

/* ---------- Ebene 3: zehn Zerstörungsmethoden (je Ziel eine, nie dieselbe zweimal hintereinander) ----------
   Rückgabe: [Ziel-x, Ziel-y, Tempo (1 = gemächlich), Maulöffnung]. ka = Fortschritt der Aktion 0…1. Alles nur optisch und per pfxWurmDom rücksetzbar. */
function pfxWurmAct(st, A, g, tg, ka, t, dt) {
  const u = g.sc, el = tg.el, r = tg.r0, c = [r.left + r.width / 2, r.top + r.height / 2], ap = tg.ap, w0 = r.width, hz0 = Math.abs(ap[0] - c[0]) / (w0 / 2 + 1) > Math.abs(ap[1] - c[1]) / (r.height / 2 + 1);
  let ox = ap[0] - c[0], oy = ap[1] - c[1]; const ol = Math.hypot(ox, oy) || 1; ox /= ol; oy /= ol;
  const at = d => [ap[0] - ox * d * u, ap[1] - oy * d * u], once = (k, cond, fn) => { if (cond && !tg.f[k]) { tg.f[k] = 1; fn(); } }, R = (p, v, o) => [p[0], p[1], v, o == null ? .3 : o];
  const dom = p => pfxWurmDom(A, el, p), word = (txt, col, big) => pfxWurmWord(A, g, c[0], r.top, txt, col, big), sg = tg.s.sg || (tg.s.sg = st.rnd() < .5 ? -1 : 1);
  const side = hz0 ? r.height : r.width;
  switch (tg.m) {
    case 'bite': { // 1 Anbeißen: echtes Loch per Maske (zwei Bisse an verschiedenen Stellen)
      const hole = () => {
        const hx = A.hp[0], hy = A.hp[1], fx = clamp((hx - r.left) / r.width, 0, 1), fy = clamp((hy - r.top) / r.height, 0, 1), hs = tg.s.holes || (tg.s.holes = []);
        hs.push({ fx, fy, R: clamp(Math.min(r.width, r.height) * (hs.length ? .62 : .5), 8, 22) });
        const lay = h => { const sx = h.fx > .5 ? -.07 : .07, sy = h.fy > .5 ? -.14 : .14; return [`radial-gradient(circle at ${(h.fx * 100).toFixed(1)}% ${(h.fy * 100).toFixed(1)}%, transparent ${h.R.toFixed(1)}px, #000 ${(h.R + .6).toFixed(1)}px)`, `radial-gradient(circle at ${((h.fx + sx) * 100).toFixed(1)}% ${((h.fy + sy) * 100).toFixed(1)}%, transparent ${(h.R * .55).toFixed(1)}px, #000 ${(h.R * .55 + .6).toFixed(1)}px)`]; };
        const img = hs.flatMap(lay).join(', '); dom({ webkitMaskImage: img, maskImage: img, webkitMaskComposite: 'source-in', maskComposite: 'intersect' });
        pfxWurmBite(st, A, g, hx, hy, 8 + hs.length, { el, fx, fy }); pfxWurmWord(A, g, hx, hy, PFX_WURM_WORDS[(hs.length + 1) % PFX_WURM_WORDS.length], '#ffe14f'); pfxWurmSfx('crunch');
        if (hs.length === 1) dom({ transformOrigin: '20% 80%', rotate: '-5deg', transition: 'rotate .25s' });
      };
      if (ka < .26) return R(at(-16), .5, .25 + .2 * Math.abs(Math.sin(ka * 40)));
      if (ka < .5) { once('b1', ka >= .36, hole); return R(at(8), 2.6, .9); }
      if (ka < .64) return R(at(-10), .8, .4);
      if (ka < .88) { const p = at(8); p[0] += -oy * side * .3 * sg; p[1] += ox * side * .3 * sg; once('b2', ka >= .78, hole); return R(p, 2.4, .9); }
      return R(at(-12), .8, .3);
    }
    case 'shove': { // 2 Wegschnippen: Stups mit dem Kopf, der Button rutscht, fällt und bleibt schief liegen
      if (ka < .3) return R(at(-26), .5, .3);
      if (ka < .52) {
        once('hit', ka >= .42, () => {
          const nav = tg.kind === 'nav', vx = -ox * 240 + (st.rnd() - .5) * 140, vy = -oy * 240 - 160;
          A.phys.push({ el, x: 0, y: 0, vx, vy, rot: 0, vr: (vx >= 0 ? 1 : -1) * (2 + st.rnd() * 2), off: nav, floor: nav ? innerHeight - r.top + 140 : clamp(innerHeight - 70 - r.bottom, 24, 190) });
          pfxWurmSfx('hit'); pfxWurmShake(A, t, .2, 2.2); shxSparks(st, A.hp[0], A.hp[1], 10, { speed: [60, 220], life: [.3, .7], gravity: 900 }); word('RUMMS!', '#ff8fd0');
        });
        return R(at(10), 3, .9);
      }
      return R(at(-30), .7, .3);
    }
    case 'swallow': { // 3 Verschlucken: Beule wandert durch den Körper, hinten kommen Krümel heraus
      if (ka < .24) return R(at(-18), .6, .3);
      if (ka < .5) { once('gulp', ka >= .42, () => { dom({ transition: 'scale .22s ease-in, opacity .22s ease-in', scale: '.15', opacity: '0' }); A.bulge = { t0: t, done: false }; pfxWurmSfx('eat'); word('SCHLUCK!', '#9cff5a'); }); return R(c, 2.2, 1); }
      return R(at(-22), .8, .3);
    }
    case 'acid': { // 4 Säure: spuckt Glibber, das Element zischt, sackt ein und tropft
      if (ka < .3) return R(at(-34), .5, .2);
      if (ka < .5) { once('spit', ka >= .34, () => { A.shot = { a: [A.hp[0], A.hp[1]], b: c.slice(), t0: t, dur: .3, done: false, tg }; pfxWurmWord(A, g, A.hp[0], A.hp[1], 'PTUI!', '#9cff5a'); pfxWurmSfx('splat'); }); return R(at(-24), .6, 1); }
      return R(at(-28), .5, .3);
    }
    case 'swat': { // 5 Schwanzpeitsche: Ausholen, durchziehen, Schockwelle – Text wackelt, Buchstaben fliegen
      const hz = r.width >= r.height, S0 = hz ? [r.left - 22 * u, c[1] - 16 * u] : [c[0] - 22 * u, r.top - 22 * u], S1 = hz ? [r.right + 22 * u, c[1] + 4 * u] : [c[0] + 22 * u, r.bottom + 14 * u];
      if (tg.s.shakeUntil && t < tg.s.shakeUntil && !(typeof pfxReduced === 'function' && pfxReduced().screenShake)) dom({ translate: `${Math.round(Math.sin(t * 60) * 3 * (tg.s.shakeUntil - t) / .45)}px 3px` });
      if (ka < .3) return R(S0, 1, .3);
      if (ka < .56) {
        once('hit', ka >= .42, () => {
          tg.s.shakeUntil = t + .45; shxRing(st, c[0], c[1], { r: 150, w: 4 }); pfxWurmSfx('hit'); pfxWurmShake(A, t, .3, 2.6); pfxWurmLetters(st, A, el, t, 5, c[0], c[1]);
          A.swats.push({ t0: t, a: S0, b: S1 }); word('PATSCH!', '#ff8fd0'); dom({ transformOrigin: '50% 100%', rotate: '4deg', transition: 'rotate .2s' });
        });
        return R(S1, 4.5, 1);
      }
      once('endsh', tg.s.shakeUntil && t >= tg.s.shakeUntil, () => dom({ translate: '0px 3px' }));
      return R(at(-22), .7, .3);
    }
    case 'wrap': { // 6 Würgen: schlängelt sich einmal ganz um das Element und drückt zu
      const rx = r.width / 2 + 20 * u, ry = r.height / 2 + 16 * u, a0 = Math.atan2((ap[1] - c[1]) / ry, (ap[0] - c[0]) / rx), pt = a => [c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry];
      if (ka < .18) return R(pt(a0), 1, .3);
      if (ka < .7) return R(pt(a0 + 6.283 * pfxWurmEase((ka - .18) / .52)), 3.2, .5);
      if (ka < .88) { once('squeeze', ka >= .72, () => { dom({ transition: 'scale .2s ease-in', scale: '.8 1.14' }); pfxWurmSfx('crack'); word('KNACK!', '#ff8fd0'); pfxWurmShake(A, t, .2, 2.4); shxSparks(st, c[0], c[1], 12, { speed: [60, 200], life: [.3, .7], gravity: 800 }); }); return R(pt(a0 + 6.283), .4, .1); }
      once('release', true, () => dom({ transition: 'scale .45s cubic-bezier(.2,2.4,.4,1), rotate .3s', scale: '.95 1.04', rotate: '-1.6deg' }));
      return R(at(-26), 1.5, .3);
    }
    case 'stretch': { // 7 Kaugummi: beißt in das Ende, zieht es lang und lässt los – schnappt mit Nachwippen zurück
      const grab = [r.right + 8 * u, c[1]];
      if (ka < .24) return R(grab, 1.2, .3);
      if (ka < .64) {
        once('grab', true, () => { dom({ transformOrigin: '0% 50%', transition: 'none' }); pfxWurmSfx('stretch'); word('ZIEH!', '#ffe14f'); });
        const pull = pfxWurmEase((ka - .24) / .4) * (.7 * w0 + 30 * u), s = Math.max(0, (A.hp[0] - grab[0]) / w0);
        dom({ scale: `${(1 + s).toFixed(2)} ${(1 - s * .22).toFixed(2)}` }); return R([grab[0] + pull, grab[1] - 3 * u], 2.5, .7);
      }
      once('release', true, () => { dom({ transition: 'scale .55s cubic-bezier(.2,2.6,.4,1)', scale: '1.03 .94' }); pfxWurmSfx('boing'); word('PLOPP!', '#ffe14f'); });
      return R(grab, 3, .3);
    }
    case 'eat': { // 8 Buchstaben fressen: von rechts nach links, hinten bleibt nur ein Stummel
      const xe = r.left + .12 * w0;
      if (ka < .2) return R([r.right + 10 * u, c[1]], 1.2, .3);
      const p = clamp((A.hp[0] - r.left) / w0, .04, 1) * 100, lg = `linear-gradient(to right, #000 ${p.toFixed(0)}%, transparent ${p.toFixed(0)}%)`;
      if (ka < .86) {
        dom({ webkitMaskImage: lg, maskImage: lg });
        if (t - (tg.s.lc || 0) > .11) { tg.s.lc = t; pfxWurmLetters(st, A, el, t, 1, A.hp[0], A.hp[1]); }
        if (t - (tg.s.cs || 0) > .3) { tg.s.cs = t; pfxWurmSfx('crunch'); }
        const k2 = pfxWurmEase((ka - .2) / .66); return R([r.right + (xe - r.right) * k2 - 4 * u, c[1] - 2 * u], 2.4, .5 + .4 * Math.abs(Math.sin(t * 14)));
      }
      return R([xe - 8 * u, c[1]], .5, .3);
    }
    case 'glitch': { // 9 Virus-Glitch: RGB-Versatz, Zittern, Störstreifen – danach bleibt das Element „infiziert“
      if (ka < .22) return R(at(-16), .7, .3);
      if (ka < .84) {
        once('start', true, () => { pfxWurmSfx('zap'); word('VIRUS!', '#3dfff0'); A.glitches.push({ el, until: t + (.84 - ka) * 1.4 }); });
        if (!(typeof pfxReduced === 'function' && pfxReduced().particles)) { const rr = pfxRng(pfxTick(t, 12) * 7 + 3); dom({ translate: `${((rr() * 2 - 1) * 3.5).toFixed(1)}px 0px`, filter: `drop-shadow(${(rr() * 4 - 2).toFixed(1)}px 0 #ff3df0) drop-shadow(${(rr() * 4 - 2).toFixed(1)}px 0 #3dfff0)`, transition: 'none' }); }
        const p = at(-4); return R([p[0] + Math.sin(t * 9) * 3 * u, p[1]], 1, .5);
      }
      once('end', true, () => dom({ translate: '', filter: 'drop-shadow(1.5px 0 #ff3df0) drop-shadow(-1.5px 0 #3dfff0) saturate(1.4)' }));
      return R(at(-14), .8, .3);
    }
    case 'crack': { // 10 Bildschirmrisse: Rammstoß, Spinnennetz-Riss im Display – zweiter Stoß an anderer Stelle
      const hit = i => {
        const x = clamp(A.hp[0] - ox * 16 * u, r.left, r.right), y = clamp(A.hp[1] - oy * 16 * u, r.top, r.bottom);
        A.cracks.push({ x, y, t0: t, sev: i ? .5 : .8, seed: 40 + Math.floor(st.rnd() * 1000) }); pfxWurmSfx('crack'); pfxWurmShake(A, t, .25, 3); pfxWurmWord(A, g, x, y, i ? 'KLIRR!' : 'KRACH!', '#fff');
        shxSparks(st, x, y, 12, { speed: [60, 220], life: [.3, .7], gravity: 900 }); if (!i) dom({ rotate: '.7deg', transition: 'rotate .12s', filter: 'brightness(.88)' });
      };
      if (ka < .26) return R(at(-30), .5, .3);
      if (ka < .46) { once('h1', ka >= .36, () => hit(0)); return R(at(6), 3.2, 1); }
      if (ka < .64) return R(at(-20), 1, .4);
      if (ka < .86) { const p = at(6); p[0] += -oy * r.width * .3 * sg; p[1] += ox * r.width * .3 * sg; once('h2', ka >= .76, () => hit(1)); return R(p, 3, 1); }
      return R(at(-22), .8, .3);
    }
  }
  return R(at(-14), 1, .3);
}
function pfxWurmAcidHit(st, A, g, tg, t) {
  const r = tg.r0; pfxWurmDom(A, tg.el, { transformOrigin: '50% 0%', transition: 'scale 1.4s cubic-bezier(.2,.7,.3,1), filter .3s', filter: 'hue-rotate(75deg) saturate(1.7) brightness(.92)', scale: '1 .8' });
  A.slimes.push({ el: tg.el, t0: t }); tg.s.steam = t + 1.3; pfxWurmSfx('sizzle'); shxSparks(st, r.left + r.width / 2, r.top + 4, 8, { speed: [40, 160], life: [.3, .6], gravity: 700 });
}

/* ---------- Bewegung: der Kopf gleitet weich zum Ziel (nie ein Sprung), mit sanfter S-Kurve ---------- */
function pfxWurmSeek(A, to, v, dt, u, t, wig) {
  const dx = to[0] - A.hp[0], dy = to[1] - A.hp[1], d = Math.hypot(dx, dy);
  if (d > .01) { const step = Math.min(v * 200 * u * dt, d * 7 * dt); A.hp[0] += dx / d * step; A.hp[1] += dy / d * step; A.dir = [dx / d, dy / d]; A.spd = step / Math.max(dt, 1e-3); } else A.spd = 0;
  const sl = Math.sin(t * 3.4) * 5 * u * clamp((A.spd || 0) / (70 * u), 0, 1) * wig;
  return [A.hp[0] - A.dir[1] * sl, A.hp[1] + A.dir[0] * sl];
}

/* ---------- Phasen ---------- */
function pfxWurmBreakFx(st, A, g, t) { // Durchbruch durchs Glas: Pixelwürfel + Scherben fliegen heraus
  const [hx, hy] = pfxWurmHole(g);
  pfxWurmSpawn(st, A, 'cube', 38, hx, hy, { speed: [120, 420], up: 160, size: [3, 7], life: [.9, 1.6], gravity: 760 });
  pfxWurmSpawn(st, A, 'shard', 20, hx, hy, { speed: [90, 300], up: 120, size: [10, 24], life: [1, 1.7], gravity: 900, spread: 40 * g.sc });
  shxFlash(st, hx, hy, { r: 260, a: .9, dur: .3, col: [210, 255, 200] }); shxRing(st, hx, hy, { r: 180, w: 4 }); pfxWurmShake(A, t, .3, 4);
  shxSparks(st, hx, hy, 24, { speed: [120, 420], life: [.4, 1], gravity: 900 });
}
function pfxWurmShell(st, A, g, t) { // Ebene 2: über das Gehäuse
  const P = PFX_WURM, pts = pfxWurmShellPts(g), u = clamp((t - P.shell) / (P.look - P.shell - .3), 0, 1), [x, y, seg] = pfxWurmAlong(pts, u);
  if (seg + 1 > A.wp && u > 0) {
    A.wp = seg + 1;
    if (seg > 0) {
      pfxWurmBite(st, A, g, pts[seg][0], pts[seg][1], 17); pfxWurmWord(A, g, pts[seg][0], pts[seg][1], PFX_WURM_WORDS[seg % PFX_WURM_WORDS.length]);
      const key = pts.keys[seg], bi = /^btn(\d+)$/.exec(key || ''); if (bi && g.btnEls[+bi[1]]) pfxWurmDom(A, g.btnEls[+bi[1]], { rotate: (seg % 2 ? 14 : -14) + 'deg', translate: '0 2px', transition: 'rotate .15s, translate .15s' }); // angebissener Knopf sitzt schief
    }
  }
  if (t - A.lastBite > .45) { A.lastBite = t; pfxWurmBite(st, A, g, x + (Math.sin(t * 5) * 6) * g.sc, y + 4 * g.sc, 8 + (A.bites.length % 3) * 2); }
  if (g.hot.led && Math.hypot(x - g.hot.led[0], y - g.hot.led[1]) < 20 * g.sc) shxSparks(st, g.hot.led[0], g.hot.led[1], 2, { speed: [80, 260], life: [.2, .5] });
  return [x, y];
}
function pfxWurmLook(st, A, g, t) { // Umschauen: Route für Ebene 3 planen, damit der Blick am Ende schon zur App geht
  const P = PFX_WURM;
  if (!A.route) {
    A.route = pfxWurmPlan(st, g, A.hp); const tg = A.route[0], to = tg ? [tg.r0.left + tg.r0.width / 2, tg.r0.top + tg.r0.height / 2] : [innerWidth / 2, innerHeight * .6], dx = to[0] - A.hp[0], dy = to[1] - A.hp[1], d = Math.hypot(dx, dy) || 1;
    A.look2 = [dx / d * 3.2 * g.sc, dy / d * 3.2 * g.sc];
  }
  if (!A.burped && t >= P.look + .5) { A.burped = true; pfxWurmWord(A, g, A.hp[0] + 20 * g.sc, A.hp[1] - 10 * g.sc, 'BÖRPS!', '#9cff5a'); for (let i = 0; i < 3; i++) shxSmoke(st, A.hp[0] + 10 * g.sc, A.hp[1] - 6 * g.sc, { r: 7, a: .28, life: 1.2, vx: 20 + i * 12 }); } // satt – Rülpser
  return A.hp;
}
function pfxWurmLeap(st, A, g, t) { // Sprung: Körper staucht sich zusammen (Feder), springt im Bogen von der Konsole auf die App und wird dabei größer
  const P = PFX_WURM, tc = .6, S = A.leapFrom || (A.leapFrom = A.hp.slice()), Ld = A.route && A.route[0] ? A.route[0].ap : [innerWidth / 2, innerHeight * .55];
  if (t < P.leap + tc) { A.crouch = pfxWurmEase((t - P.leap) / tc); A.sc = 1; return A.hp; }
  const f = clamp((t - P.leap - tc) / (P.land - P.leap - tc), 0, 1), arc = (typeof pfxReduced === 'function' && pfxReduced().particles) ? 0 : Math.max(60 * g.sc, Math.hypot(Ld[0] - S[0], Ld[1] - S[1]) * .35);
  A.crouch = Math.max(0, 1 - f * 4); A.sc = 1 + .35 * pfxWurmEase(f); A.hp = [S[0] + (Ld[0] - S[0]) * f, S[1] + (Ld[1] - S[1]) * f - 4 * f * (1 - f) * arc]; A.airT = f;
  return A.hp;
}
function pfxWurmLandFx(st, A, g, t) { // Landung auf dem App-Bildschirm
  const [x, y] = A.hp; shxRing(st, x, y, { r: 220, w: 5 }); shxFlash(st, x, y, { r: 150, a: .5, dur: .2, col: [230, 255, 210] }); shxSparks(st, x, y, 16, { speed: [80, 300], life: [.3, .8], gravity: 900 });
  for (let i = 0; i < 4; i++) shxSmoke(st, x + (i - 1.5) * 14 * g.sc, y + 8 * g.sc, { r: 8, a: .3, life: 1.1, vx: (i - 1.5) * 24 });
  pfxWurmShake(A, t, .4, 4.5); pfxWurmSfx('hit'); pfxWurmWord(A, g, x, y - 12 * g.sc, 'PLUMPS!', '#9cff5a');
}
function pfxWurmApp(st, A, g, t, dt) { // Ebene 3: ruhig von Ziel zu Ziel – Anlauf (36 %), Aktion (52 %), Kauen (12 %)
  const P = PFX_WURM, u = g.sc, L = A.route || [], n = L.length, slot = n ? Math.min(3, (P.stare - P.app) / n) : 1, e = t - P.app;
  if (!A.landed) { A.landed = true; A.crouch = 0; pfxWurmLandFx(st, A, g, t); }
  A.sc = pfxWurmScale(t);
  if (A.shot && !A.shot.done && t >= A.shot.t0 + A.shot.dur) { A.shot.done = true; pfxWurmAcidHit(st, A, g, A.shot.tg, t); }
  if (A.bulge && !A.bulge.done && t >= A.bulge.t0 + .9) { A.bulge.done = true; const T = pfxWurmTrailPts(A, g, 11 * u * A.sc), q = T[T.length - 1]; if (q) { shxSparks(st, q[0], q[1], 14, { speed: [60, 220], life: [.4, .9], size: [1.2, 2.4], gravity: 900 }); pfxWurmWord(A, g, q[0], q[1], 'KRÜMEL!', '#ffe14f'); } }
  L.forEach(tg => { if (tg.s.steam && t < tg.s.steam && t >= (tg.s.nextSteam || 0)) { tg.s.nextSteam = t + .13; shxSmoke(st, tg.r0.left + tg.r0.width * (.2 + st.rnd() * .6), tg.r0.top, { r: 5, a: .28, life: .9, up: 30 }); } }); // Säure dampft
  const i = n ? Math.min(n - 1, Math.floor(e / slot)) : -1, over = n === 0 || e >= n * slot;
  let to = A.hp, v = 1, open = .12 + .08 * Math.sin(t * 2), wig = 1;
  if (i >= 0 && !over && L[i].el.isConnected) {
    const tg = L[i], k = (e - i * slot) / slot;
    if (k < .36) { const d = Math.hypot(tg.ap[0] - A.hp[0], tg.ap[1] - A.hp[1]), need = d / Math.max(.2, (.36 - k) * slot); to = tg.ap; v = clamp(need * 1.35 / (200 * u), .6, 4); open = .25 + .12 * Math.sin(t * 8); A.lookV = [tg.r0.left + tg.r0.width / 2 - A.hp[0], tg.r0.top + tg.r0.height / 2 - A.hp[1]]; }
    else if (k < .88) { const r = pfxWurmAct(st, A, g, tg, (k - .36) / .52, t, dt); to = [r[0], r[1]]; v = r[2]; open = r[3]; wig = 0; }
    else { v = .5; open = .35 + .3 * Math.sin(t * 12); wig = .3; if (!tg.f.chew) { tg.f.chew = 1; pfxWurmWord(A, g, A.hp[0] + 14 * u, A.hp[1] - 6 * u, 'MAMPF!', '#ffe14f'); pfxWurmSfx('crunch'); } }
  }
  if (A.lookV) { const d = Math.hypot(A.lookV[0], A.lookV[1]) || 1; A.lookV = [A.lookV[0] / d * 3.2 * u, A.lookV[1] / d * 3.2 * u]; }
  A.open = open; return pfxWurmSeek(A, to, v, dt, u, t, wig);
}
function pfxWurmKnock(st, A, g, i, cx, cy, t) { // Ebene 4: tok … tok … TOK gegen unser Glas
  const u = g.sc, off = [[-26, -18], [34, 22], [-6, 30]][i], s = A.sc || 2.4;
  A.gcracks.push({ x: cx + off[0] * u, y: cy + off[1] * u, t0: t, sev: [.6, .95, 1.5][i], seed: 17 + i * 31 });
  shxRing(st, cx, cy, { r: 200 + i * 60, w: 4 + i }); shxFlash(st, cx, cy, { r: 160 + i * 40, a: .22 + i * .1, dur: .16, col: [235, 245, 255] }); pfxWurmShake(A, t, .3, [2, 3, 5][i]);
  pfxWurmSfx(i < 2 ? 'hit' : 'crack'); pfxWurmWord(A, g, cx, cy - 56 * u * s, ['TOK!', 'TOK!!', 'TOK!!!'][i], '#ffffff', 2.2 + i * .4);
}
function pfxWurmGlassBreak(st, A, g, cx, cy, t) { // der letzte Biss: unser Glas zerspringt, Scherben fliegen auf uns zu
  const u = g.sc, R = Math.min(innerWidth, innerHeight) * .5;
  pfxWurmSpawn(st, A, 'shard', 46, cx, cy, { speed: [160, 520], size: [14, 36], grow: 150, life: [1, 1.6], gravity: 260, spread: R, out: true });
  A.gcracks.push({ x: cx, y: cy, t0: t, sev: 2.6, seed: 91 });
  shxFlash(st, cx, cy, { r: Math.hypot(innerWidth, innerHeight) * .6, a: .95, dur: .35, col: [255, 255, 255] }); shxRing(st, cx, cy, { r: 420, w: 7, dur: .6 });
  shxSparks(st, cx, cy, 30, { speed: [200, 700], life: [.5, 1.1], gravity: 500 }); pfxWurmShake(A, t, .6, 9); pfxWurmSfx('shatter'); void u;
}
function pfxWurmGlass(st, A, g, t, dt) { // Ebene 4: Stille, schaut zu uns, klopft, beißt durch
  const P = PFX_WURM, u = g.sc, cx = innerWidth / 2, cy = innerHeight * .45; A.sc = pfxWurmScale(t);
  const h = pfxWurmSeek(A, [cx, cy], t < P.stare + 1.6 ? 1.6 : 1.2, dt, u, t, t < P.stare + 1.2 ? 1 : 0);
  A.open = pfxWurmKey([[P.stare, 0], [P.bite - .35, 0], [P.bite - .05, 1]], t);
  PFX_WURM_KNOCKS.forEach((d, i) => { if (!A.knocked[i] && t >= P.knock + d) { A.knocked[i] = true; pfxWurmKnock(st, A, g, i, cx, cy, t); } });
  if (!A.bitten && t >= P.bite) { A.bitten = true; pfxWurmGlassBreak(st, A, g, cx, cy, t); }
  return h;
}

PFX_DEFS['wurm'] = {
  dur: PFX_WURM.dur, line: 'Was … war das?! 😵', endAnim: 'look',
  pose(t) {
    const P = PFX_WURM, A = _pfx && _pfx.wurm, s = A ? A.pet : 1, tr = pfxTick(t, 14) % 2;
    if (t < P.emerge) return {};
    if (t < P.brk) return { mood: 'surprised', dx: Math.round(s * 14 * clamp((t - P.emerge) / .6, 0, 1)), dy: tr ? -1 : 0, armL: 1, armR: 1 };         // flüchtet zur Seite, zittert
    if (t < P.stare) return { mood: 'surprised', dx: s * 14, squash: 1, nod: 1 };                                                                         // versteckt sich
    if (t < P.snap) return { mood: 'surprised', dx: s * 14, armL: 1.2, armR: 1.2 };
    return { dx: Math.round(s * 14 * clamp(1 - (t - P.dark) / .6, 0, 1)) };
  },
  face(t) {
    const P = PFX_WURM; if (t < P.emerge) return {};
    if (t < P.brk) return { mouth: 'o', mouthOpen: 2, gazeX: -(_pfx && _pfx.wurm ? _pfx.wurm.pet : 1) };
    if (t < P.land) return { mouth: 'o', mouthOpen: 1, lid: .4, gazeY: -1 };
    if (t < P.stare) return { mouth: 'o', mouthOpen: 2, lid: .2, gazeY: -1 };
    if (t < P.snap) return { mouth: 'o', mouthOpen: 3 };
    return { mouth: 'flat', lid: .5 };
  },
  back: pfxBackShadow,
  top(c, t) { pfxWurmBlack(c, t, _pfx && _pfx.wurm); },
  front(c, t, a) {
    const st = _pfx, A = pfxWurmState(); if (!st || !A) return; const P = PFX_WURM;
    while (A.said < PFX_WURM_SAY.length && t >= PFX_WURM_SAY[A.said][0]) { petSay([PFX_WURM_SAY[A.said][1], null], true); A.said++; }
    A.eyes = { l: a.eyeL, r: a.eyeR, y: a.eye, tier: a.tier }; // Augenposition des Pixelmons (für den Blackout)
    pfxWurmHoles(c, t, A); pfxWurmPixel(c, t, A);
    if (t >= P.brk && t < P.brk + .3 && !(typeof pfxReduced === 'function' && pfxReduced().particles)) pfxDither(c, 0, PFX_TOP, W, H - PFX_TOP, 'w', t < P.brk + .1 ? 2 : 1); // Glas splittert: kurzer Blitz
    if (t >= P.brk && !st.shx && typeof shxStart === 'function') { st.shx = shxStart(st, { frame: pfxWurmFrame, under: pfxWurmUnder }); st.shx.measureMs = 150; st.shx.dprMax = 1.5; } // v3.185: Gehäuse nur alle 150 ms vermessen (Scrollen ist gesperrt)
  },
  cleanup(st) { if (st.shx) shxStop(st.shx); pfxWurmRestore(st.wurm); pfxWurmUnlock(st.wurm); }
};

function pfxWurmFrame(st, g, t, dt) { // Logik je Bild (Gehäuse-Canvas): Kopfposition je Ebene, Bisse, Ziele, Wackeln
  if (t >= PFX_WURM.stare && st.dprMax !== 1) st.dprMax = 1; // v3.185: Finale (großer Wurm, Vollbild-Maul, weiche Verläufe) mit Pixeldichte 1 – sieht gleich aus, kostet ~halb so viel
  const A = _pfx && _pfx.wurm; if (!A) return; const P = PFX_WURM;
  if (!A.brkFx && t >= P.brk) { A.brkFx = true; pfxWurmBreakFx(st, A, g, t); }
  let head = null;
  if (t < P.look) head = pfxWurmShell(st, A, g, t);                    // Ebene 2: Gehäuse (+ Übergang Pixel → real)
  else {
    if (!A.hp) { const T = A.trail; A.hp = T.length ? pfxWurmAbs(g, T[T.length - 1]) : [innerWidth / 2, innerHeight / 2]; }
    if (t < P.leap) head = pfxWurmLook(st, A, g, t);                  // Umschauen
    else if (t < P.land) head = pfxWurmLeap(st, A, g, t);             // Sprung Konsole → App
    else if (t < P.stare) { try { head = pfxWurmApp(st, A, g, t, dt); } catch (e) { logErr('wurm:app', e); head = A.hp; } } // Ebene 3: App (ein Fehler bricht die Animation nicht ab)
    else head = pfxWurmGlass(st, A, g, t, dt);                        // Ebene 4: Stille, Klopfen, Durchbruch
  }
  if (head) { const rel = pfxWurmRel(g, head[0], head[1]), T = A.trail, last = T[T.length - 1]; if (!last || Math.hypot(rel[0] - last[0], rel[1] - last[1]) > .4) { T.push(rel); if (T.length > 600) T.shift(); } }
  if ((t >= P.shell + .3 && t < P.look) || (t >= P.land && t < P.stare)) pfxWurmDrool(st, A, g, head, t, dt); else pfxWurmDrool(st, A, g, null, t, dt);
  A.letters = A.letters.filter(L => t - L.t0 < 2.5); A.letters.forEach(L => { L.vy += 900 * dt; L.x += L.vx * dt; L.y += L.vy * dt; L.rot += L.vr * dt; });
  pfxWurmPhys(A, dt); pfxWurmParts(A, dt);
  const shaking = !(typeof pfxReduced === 'function' && pfxReduced().screenShake) && t < A.shakeUntil; st.shake = shaking ? A.shakeAmp : 0; // Konsole wackelt …
  if (t >= P.land - .1 && !A.healed) { const ap = document.getElementById('app'); if (ap && (shaking || A.appShaken)) { A.appShaken = shaking; pfxWurmDom(A, ap, { translate: shaking ? `${((Math.sin(t * 71) + Math.sin(t * 43 + 1.3) * .7) * A.shakeAmp * .5).toFixed(2)}px ${((Math.sin(t * 59 + .4) + Math.sin(t * 97) * .5) * A.shakeAmp * .5).toFixed(2)}px` : '' }); } } // … ab der Landung die ganze App
  if (t >= P.snap && !A.healed) { A.healed = true; pfxWurmRestore(A); A.bites = []; A.letters = []; A.words = []; A.drops = []; A.eaten.clear(); A.parts = []; A.slimes = []; A.swats = []; A.glitches = []; A.cracks = []; A.gcracks = []; A.shot = null; A.bulge = null; st.sp = []; st.sm = []; } // im Dunkeln ist alles wieder heil
}

function pfxWurmUnder(ctx, g, t) { // Zeichnung (reale Welt): Glasloch, Bisse, App-Schäden, Wurm, „?“ / „!“, Scherben, Risse, Buchstaben, Maul
  const A = _pfx && _pfx.wurm; if (!A) return; const P = PFX_WURM, W2 = innerWidth, H2 = innerHeight, u = g.sc;
  if (!A.healed) {
    const [hx, hy] = pfxWurmHole(g), R = 13 * g.sc; // Glasloch mit Splittern und Rissen
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1 * g.sc; const rnd = pfxRng(77);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd() * .4, l = (30 + rnd() * 50) * g.sc * clamp((t - P.brk) / 1.4, .35, 1); /* v3.160: Risse wachsen langsam */ ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * R, hy + Math.sin(a) * R * .8); ctx.lineTo(hx + Math.cos(a + .1) * l * .5, hy + Math.sin(a + .1) * l * .4); ctx.lineTo(hx + Math.cos(a) * l, hy + Math.sin(a) * l * .7); ctx.stroke(); }
    ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.28, rr = R * (i % 2 ? .78 : 1.05); ctx.lineTo(hx + Math.cos(a) * rr, hy + Math.sin(a) * rr * .8); } ctx.closePath(); ctx.fillStyle = '#06030a'; ctx.fill(); ctx.strokeStyle = 'rgba(220,240,255,.85)'; ctx.lineWidth = 1.5 * g.sc; ctx.stroke(); ctx.restore();
    A.bites.forEach(b => { let x, y; if (b.el) { if (!b.el.isConnected) return; const r = b.el.getBoundingClientRect(); x = r.left + r.width * b.fx; y = r.top + r.height * b.fy; } else [x, y] = pfxWurmAbs(g, b.p); pfxWurmDrawBite(ctx, x, y, b.r, b.rot, b.seed, g.sc); });
    // Konsole rückt in den Hintergrund (gedimmt), sobald der Wurm in der App ist
    const dim = t < P.land - .2 ? 0 : clamp((t - (P.land - .2)) / .6, 0, 1) * .26 + pfxWurmEase((t - P.stare) / 2) * .14; // v3.169: sanfter gedimmt, das LCD soll nicht „schwarz“ wirken
    if (dim > .01) { ctx.save(); ctx.beginPath(); shxRR(ctx, g.r.left, g.r.top, g.r.width, g.r.height, g.rad); ctx.fillStyle = `rgba(8,4,16,${dim.toFixed(3)})`; ctx.fill(); ctx.restore(); }
    pfxWurmDrawSlimeCover(ctx, A, g, t); pfxWurmDrawCracks(ctx, A.cracks, t, u); pfxWurmDrawFx(ctx, A, g, t); pfxWurmDrawSlime(ctx, g, A);
    if (t >= P.stare) { // v3.185: Vignette einmal vorgemalt, danach nur mit Deckkraft darübergelegt (vorher jedes Bild ein bildschirmfüllender Verlauf)
      const va = pfxWurmEase((t - P.stare) / 1.8) * .5, key = W2 + 'x' + H2;
      if (!A.vig || A.vig.key !== key) { const cv = document.createElement('canvas'); cv.width = Math.ceil(W2 / 2); cv.height = Math.ceil(H2 / 2); const c2 = cv.getContext('2d'), cx = cv.width / 2, cy = cv.height * .45;
        const gr = c2.createRadialGradient(cx, cy, Math.min(cv.width, cv.height) * .22, cx, cy, Math.hypot(cv.width, cv.height) * .6); gr.addColorStop(0, 'rgba(0,0,10,0)'); gr.addColorStop(1, 'rgba(0,0,10,1)'); c2.fillStyle = gr; c2.fillRect(0, 0, cv.width, cv.height); A.vig = { key, cv }; }
      if (va > .005) { ctx.save(); ctx.globalAlpha = va; ctx.drawImage(A.vig.cv, 0, 0, W2, H2); ctx.restore(); }
    }
  }
  if (t < P.maw) { // Wurm selbst
    const ph = t < P.look ? 0 : t < P.leap ? 1 : t < P.land ? 2 : t < P.stare ? 3 : 4, s2 = u * (A.sc || 1), cr = A.crouch || 0, pts = pfxWurmTrailPts(A, g, 11 * s2 * (1 - .42 * cr));
    let look = null, tilt = 0, open = 0, q = '', rear = 0; const o = { crouch: cr };
    if (ph === 0) open = (Math.sin(t * 14) * .5 + .5) * .8;
    else if (ph === 1) { const L = pfxWurmLookPose(A, g, t); look = L.look; tilt = L.tilt; open = L.open; q = L.q; o.rear = rear = L.rear; o.wide = L.wide; }
    else if (ph === 2) { look = A.look2; open = t < P.leap + .6 ? .15 : .9; }
    else if (ph === 3) { look = A.lookV; open = A.open; if (A.bulge && t - A.bulge.t0 < .95) o.bulge = (t - A.bulge.t0) / .9; }
    else { look = [Math.sin(t * .9) * 1.1 * u, Math.cos(t * .7) * .6 * u]; open = A.open; o.front = pfxWurmEase((t - P.stare) / .9); o.lid = [33.3, 34.1].some(b => Math.abs(t - b) < .07) ? 1 : 0; }
    if (ph === 2 && A.leapFrom && A.route && A.route[0] && A.airT != null) { // Schatten unter dem springenden Wurm
      const S = A.leapFrom, Ld = A.route[0].ap, f = A.airT, x = S[0] + (Ld[0] - S[0]) * f, y = S[1] + (Ld[1] - S[1]) * f + 14 * u, h = 4 * f * (1 - f);
      ctx.save(); ctx.fillStyle = `rgba(0,0,0,${(.28 * (1 - h * .8)).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(x, y, 14 * u * (1 - h * .4), 5 * u, 0, 0, 6.29); ctx.fill(); ctx.restore();
    }
    const body = () => pfxWurmBody(ctx, pts, s2, look, open, tilt, o);
    body();
    if (q && pts[0]) { const [x, y] = pts[0], bob = Math.sin(t * 4) * 3 * u, yy = y - rear * 16 * u - 22 * u + bob; ctx.save(); ctx.font = `900 ${Math.round(30 * u)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 5 * u; ctx.strokeStyle = '#1a1030'; ctx.fillStyle = q === '!' ? '#ff6a4f' : '#ffe14f'; ctx.strokeText(q, x + 14 * u, yy); ctx.fillText(q, x + 14 * u, yy); ctx.restore(); }
  }
  if (!A.healed) { pfxWurmDrawParts(ctx, A, u); pfxWurmDrawCracks(ctx, A.gcracks, t, u); } // Würfel/Scherben und die Risse in UNSEREM Glas liegen vor dem Wurm
  pfxWurmDrawWords(ctx, g, A, t);
  A.letters.forEach(L => { ctx.save(); ctx.translate(L.x, L.y); ctx.rotate(L.rot); ctx.font = `800 ${L.fs}px system-ui, sans-serif`; ctx.fillStyle = L.col; ctx.textAlign = 'center'; ctx.fillText(L.ch, 0, 0); ctx.restore(); });
  if (t >= P.maw) pfxWurmMaw(ctx, t, g, A);
}
