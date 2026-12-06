/* ================= PIXEL-UPDATE (v3.184 · Konzept A, Schritt 1: Logik, Fenster, Virus-Flackern) =================
   Das GERÄT (Ei bzw. Konsole) braucht während der Entwicklung 5 Updates. Das Pixelmonster hilft nur beim Brennen.
   - Fällig: sobald das Pixelmonster Stufe 2/4/6/8/9 erreicht und das Gerät noch nicht so weit ist (immer nur das nächste).
   - Programmcode sammelt man von Anfang an (Vorrat): Quest leicht 1 · mittel 2 · schwer/episch 3 Zeilen, Gegner widerstanden 1,
     Boss besiegt 5. Rückgängig gemachte Quests ziehen ihre Zeilen wieder ab. Brennen verbraucht den Bedarf, der Rest bleibt.
   - Leerer Datenträger: seit v3.325 immer eine 5¼″-Diskette für den Retro-PC (vorher Pixel-Kassette/Mini-Diskette). Preis steigt je Version.
   - Seit v3.325 (Etappe S3): Brennen und Installieren laufen als Szene am Retro-PC (69-retro-pc-updater.js, Programm „Updater“).
     Die LCD-Animationen unten bleiben nur als Rückfall, wenn der Updater fehlt (z. B. in Einzeltests).
   - Schonfrist 3 Tage (ruht bei Pixelmon-Pause). Danach: Virus = nur Optik – dauerhaftes, maßvolles Flackern im LCD
     (FW_VIRUS_CFG, höchstens 3 Wechsel/s, sanft bei „Bewegung reduzieren“). Das Pixelmonster bemerkt es selten.
   - Schritt 2 (v3.186): Brenn-Animation im LCD (fw-burn), Einstecken außen am Gehäuse (Kassette von oben / Diskette von der Seite),
     Installationsbildschirm im LCD (fw-install: eigene Pixel-Hügel, Wolken, Lade-Balken). Abbruch = nichts verloren.
   - Schritt 3 (v3.187): Feld im Shop → Gerät (fwShopHtml), Bereich „Gerät“ im Rucksack (fwBagHtml), Erfolge, FAQ.
   Spielstand: S.fw = { ver, due, dueAt, code, blank, ready, virusSince, said } · Migration v2 schenkt bestehenden Spielständen
   die Updates passend zur Stufe. Doku: docs/13-konzept-naechste-features.md (A). */
/* v3.323: STORY-TABELLE – die EINZIGE Quelle für Stufen, Programmcode, Preis und Freischaltung der Updates (docs/26-story-konzept.md, §4).
   Ein Zwischenupdate ist eine Zeile mehr: ver fortlaufend, stage aufsteigend. unlock = Schlüssel für storyUnlocked() (66-saga.js),
   show = Fenster nach der Installation, teaser = Vorschau im Update-Feld, os = Pixel-OS-Version danach, fails = Update scheitert (Kapitel 2, Trojaner – Szene ab S4). */
const STORY_STEPS = [
  { ver: 1, stage: 2, need: 10, price: 80,  name: 'Schoner', os: '1.0', unlock: 'saver', minDay: 3,  scene: 'upd_saver',  show: 'saverUnlockShow', teaser: 'BILDSCHIRMSCHONER' },
  { ver: 2, stage: 4, need: 20, price: 120, name: 'Trojaner', os: '1.0', unlock: 'port', minDay: 12,  scene: 'upd_trojan', show: 'portalUnlockShow', fails: true },
  { ver: 3, stage: 6, need: 30, price: 130, name: 'PXY',     os: '3.0', unlock: 'pxy', minDay: 35,    scene: 'upd_pxy',    teaser: 'PXY' },
  { ver: 4, stage: 8, need: 40, price: 150, name: '3DPX',    os: '4.0', unlock: 'dpx', minDay: 70,    scene: 'upd_dpx',    teaser: '3DPX' },
  { ver: 5, stage: 9, need: 50, price: 170, name: 'Finale',  os: '5.0', unlock: 'finale', minDay: 90, scene: 'upd_finale' }
];
const FW_STAGES = STORY_STEPS.map(s => s.stage);         // Update n wird fällig bei Stufe FW_STAGES[n-1]
const FW_NEED = STORY_STEPS.map(s => s.need);            // Codezeilen je Update
const FW_PRICE = STORY_STEPS.map(s => s.price);          // leerer Datenträger je Update
const FW_OS0 = '0.9';                                    // Pixel OS vor dem ersten Update
/* Vorschau im Update-Feld: was das nächste Update freischaltet. Update 2 (Trojaner) und das Finale bleiben eine Überraschung (kein teaser). */
const fwTeaser = n => { const st = STORY_STEPS[n - 1]; return st && st.teaser ? `<p class="fwl fwteaser">&gt; Update ${n} schaltet frei: ✦ ${st.teaser} ✦</p>` : ''; };
const fwOsTag = ver => { const st = STORY_STEPS[ver - 1]; return fwOs(ver) + (st && st.fails ? ' · BESCHÄDIGT' : ''); };   // v3.326: nach dem Fehl-Update (Kapitel 2)
/* v3.342 (Andi, Audit-Vorschlag 1): Update n wird erst fällig, wenn die Stufe erreicht ist UND seit dem ersten Start
   mindestens minDay Tage vergangen sind (Tag 1 = Tag des ersten Starts, S.created). Die Entwicklung des Pixelmons bleibt unverändert.
   Ohne S.created (sehr alte Stände) oder im Entwicklermodus gibt es keine Wartezeit. */
function fwPlayDay() { const c = +((typeof S !== 'undefined' && S && S.created) || 0); return c > 0 ? kDays(fmtD(new Date(c)), dkey()) + 1 : Infinity; }
function fwWaitDays(n) { const st = STORY_STEPS[n - 1]; if (!st || !st.minDay || (typeof S !== 'undefined' && S && S.dev)) return 0; const d = fwPlayDay(); return d === Infinity ? 0 : Math.max(0, st.minDay - d); }
const fwOs = ver => { const st = STORY_STEPS[Math.min(ver, STORY_STEPS.length) - 1]; return st ? st.os : FW_OS0; };
const FW_GRACE_MS = 3 * 86400000;                        // Schonfrist
const FW_CODE = { E: 1, D: 1, C: 2, B: 3, A: 3, S: 3, resist: 1, foe_win: 5 };
const FW_VIRUS_CFG = { scan: .1, glitchEvery: [4000, 8000], glitchLen: [150, 400], shimmerMs: 400, sayPerDay: 2 };
const FW_BTN = { x: 1, y: 10, w: 11, h: 11 };            // Symbol im Zimmer (unter der Menüleiste, links)

function fwState() { if (!S.fw) S.fw = { ver: 0, due: 0, dueAt: 0, code: 0, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0 }; return S.fw; }
const fwMedium = () => ({ n: 'Diskette', a: 'die Diskette', k: 'floppy' });   // v3.325: Updates laufen am Retro-PC – immer eine 5¼″-Diskette (Laufwerk A/B), egal ob Ei oder Konsole
const fwVirus = () => { const F = fwState(); return !!(F.due && F.virusSince); };
const fwFmt = ms => { const h = Math.ceil(Math.max(0, ms) / 3600000), d = Math.floor(h / 24), r = h % 24; return d ? `${d} Tag${d > 1 ? 'en' : ''}${r ? ' und ' + r + ' Std.' : ''}` : `${h} Std.`; };
const fwLeft = () => { const F = fwState(); return F.due ? Math.max(0, F.dueAt + FW_GRACE_MS - now()) : 0; };

/* ---------- Programmcode aus Ereignissen (Aufruf in track(), 30-state.js) ---------- */
function fwOnEvent(k, data) {
  try {
    const F = fwState(); if (F.ver >= FW_STAGES.length) return; let n = 0;
    if (k === 'quest' && !(data && data.redo)) n = FW_CODE[(data && data.rank) || 'C'] || 1;
    else if (k === 'quest_undo') n = -(FW_CODE[(data && data.rank) || 'C'] || 1);
    else if (k === 'resist') n = FW_CODE.resist;
    else if (k === 'foe_win') n = FW_CODE.foe_win;
    if (n) F.code = Math.max(0, (F.code || 0) + n);
  } catch (e) { logErr('66:code', e); }
}

/* ---------- Fälligkeit, Schonfrist, Virus (alle 30 s und beim Start) ---------- */
let _fwLast = 0;
function fwTick() {
  try {
    if (!S || !S.settings) return; const F = fwState(), p = S.pet, t = now(), dt = _fwLast ? t - _fwLast : 0; _fwLast = t;
    if (F.due && S.petPause && dt > 0 && dt < 3600000) F.dueAt += dt;          // Pause: Schonfrist ruht
    const n = F.ver + 1;
    if (!F.due && n <= FW_STAGES.length && p && !p.dead && p.stage >= FW_STAGES[n - 1] && !fwWaitDays(n)) {
      F.due = n; F.dueAt = t; F.virusSince = 0; track('fw_due', { n }); save();
      if (S.ui && S.ui.tab === 'pet') setTimeout(() => petSay([pick(['Hm … mein System ist veraltet. Update?', 'Pling! Ein Pixel-Update ist da. Hilfst du mir?', 'Mein Gerät will ein Update. Tipp mal oben links!']), 'look'], true), 800);
    }
    if (F.due && !F.virusSince && t > F.dueAt + FW_GRACE_MS) { F.virusSince = t; track('virus_on', { n: F.due }); save(); }
    if (fwVirus() && S.ui && S.ui.tab === 'pet' && p && !p.dead && !p.sleeping && Math.random() < .05) { // bemerkt es selten
      const dk = dkey(); F.said = F.said || {}; if ((F.said[dk] || 0) < FW_VIRUS_CFG.sayPerDay && petSay([pick(['Mein Bild flimmert so … Update?', 'Bzzzt … ich glaub, ich hab einen Virus.', 'Kannst du mir beim Update helfen? Es kribbelt im Display.']), 'look'])) { F.said = { [dk]: (F.said[dk] || 0) + 1 }; save(); }
    }
    fwWormTick(F);
    if (typeof trojanTick === 'function') trojanTick();   // v3.326: Besuche des Trojaners (66-trojaner.js)
    if (typeof buildTick === 'function') buildTick();     // v3.334: Build-Log am Sonntag ab 18 Uhr (66-build-log.js)
  } catch (e) { logErr('66:tick', e); }
}
/* v3.198: Update verschlafen → der Virus-Wurm (99-dev-pixel-xfx-wurm.js) frisst sich EINMAL je Version durch Gerät und App.
   Danach bleibt nur das maßvolle Flackern bis zum Update. Wartet, bis der Pixel-Reiter offen ist und nichts Wichtigeres läuft. */
const FW_WORM_LINE = ['Das war der Virus! Wir brauchen ganz schnell das Update!', 'Uff … der Virus hat sich durchgefressen. Update, bitte!', 'Ein Wurm! Im Gerät! Ich will das Update!'];
function fwWormTick(F) {
  if (!fwVirus() || (F.wormN || 0) === F.due || typeof PFX_DEFS === 'undefined' || !PFX_DEFS.wurm) return;
  if (!(typeof pfxCanRun === 'function' && pfxCanRun()) || document.querySelector('#mod') || (typeof _pfx !== 'undefined' && _pfx && _pfx.source !== 'game')) return;
  if (typeof vrMay === 'function' && !vrMay('update')) return;
  if (!pfxStart('wurm', { source: 'game' })) return;
  F.wormN = F.due; if (typeof _pfx !== 'undefined' && _pfx) _pfx.line = pick(FW_WORM_LINE); if (typeof _life !== 'undefined' && _life) _life.lane = 3;
  track('virus_worm', { n: F.due }); save();
}
setInterval(fwTick, 30000);
hooks.after('boot', () => setTimeout(fwTick, 1500));

/* ---------- Kaufen, Brennen, Einstecken (Schritt 1: ohne große Animationen) ---------- */
function fwBuy() {
  const F = fwState(), price = FW_PRICE[F.due - 1], M = fwMedium(); if (!F.due || F.blank || F.ready) return;
  if (S.coins < price) { sfx('no'); return toast(`Dafür fehlen dir ${price - S.coins} Münzen.`); }
  S.coins -= price; F.blank = true; track('fw_buy', { n: F.due, price }); sfx('buy'); save(); renderTop(); toast(`Leere ${M.n} gekauft.`);   // v3.325: der Aufrufer zeichnet neu (Updater oder Shop)
}
function fwBurn() {
  const F = fwState(), need = FW_NEED[F.due - 1]; if (!F.due || !F.blank || F.ready || F.code < need || _fwAnim) return;
  if (typeof updBurnScene === 'function' && updBurnScene()) return;            // v3.325: Brennen am Retro-PC (69-retro-pc-updater.js)
  closeModal(); if (S.ui.tab !== 'pet') { S.ui.tab = 'pet'; renderView(); }
  if (!fwFxStart('burn')) fwBurnDone();                                       // ohne Animation (z. B. schläft gerade): sofort
}
function fwBurnDone() {
  const F = fwState(), need = FW_NEED[F.due - 1]; if (!F.due || !F.blank || F.ready || F.code < need) return;
  F.code -= need; F.blank = false; F.ready = F.due; track('fw_burn', { n: F.due }); sfx('quest'); save();
  toast(`${esc((S.pet && S.pet.name) || 'Dein Pixelmonster')} hat den Code gebrannt – jetzt einlegen und installieren!`); if (S.pet && !S.pet.dead) petSay(['Fertig gebrannt! Jetzt einlegen und installieren.', 'happy'], true);
}
function fwInstall() {
  const F = fwState(); if (!F.ready || _fwAnim) return;
  if (typeof updInstallScene === 'function' && updInstallScene()) return;      // v3.325: Einlegen + Installer am Retro-PC
  closeModal(); if (S.ui.tab !== 'pet') { S.ui.tab = 'pet'; renderView(); }
  if (!(typeof pfxCanRun === 'function' && pfxCanRun())) return fwInstallDone();
  if (typeof _say !== 'undefined') { _say.until = 0; try { showBubble(); } catch (e) { logErr('66:bub', e); } } // Sprechblase weg, sonst liegt sie über dem Installationsbildschirm
  _fwAnim = { kind: 'insert' }; fwInsertFx(() => { _fwAnim = null; if (!fwFxStart('install')) fwInstallDone(); });
}
function fwInstallDone(viaRpc) {   // viaRpc (v3.325): der Updater zeigt die Freischaltung selbst – gibt den Story-Schritt zurück
  const F = fwState(); if (!F.ready) return null; const n = F.ready, wasVirus = !!F.virusSince;
  F.ver = n; F.ready = 0; F.due = 0; F.dueAt = 0; F.virusSince = 0; track('fw_install', { n, virus: wasVirus ? 1 : 0 }); if (wasVirus) track('virus_off', { n });
  const st = S.stats; st.fwInstalls = (st.fwInstalls || 0) + 1; if (wasVirus) st.fwCured = (st.fwCured || 0) + 1; else st.fwClean = (st.fwClean || 0) + 1; if (typeof checkAch === 'function') checkAch();
  const step = typeof sagaOnInstall === 'function' ? sagaOnInstall(n) : STORY_STEPS[n - 1];   // v3.323: Kapitel + Freischaltung aus der Story-Tabelle
  const failed = !!(step && step.fails);   // v3.326: Update 2 scheitert (Trojaner) – zählt trotzdem als erledigt, sonst bliebe es ewig fällig
  sfx(failed ? 'no' : 'evolve'); save(); closeModal(); toast(failed ? `Update ${n} fehlgeschlagen – aber ein Magischer Port ist offen!` : `Update ${n} installiert · Pixel OS ${fwOs(n)}${wasVirus ? ' – das Flackern ist weg!' : ''}`, 3500);
  if (S.pet && !S.pet.dead) { anim = { type: 'happy', t0: now() }; setTimeout(() => petSay([failed ? 'Huch! Was war das für ein Pferd?' : 'Ahh, viel besser! Danke fürs Update!', failed ? 'look' : 'happy'], true), 900); }
  const show = !viaRpc && step && step.show && globalThis[step.show]; if (typeof show === 'function') setTimeout(show, 4200);   // Update 1 → Schoner, Update 2 → Magischer Port
  _fwLast = 0; setTimeout(fwTick, 400); renderView(); return step;
}

/* ---------- Fenster ---------- */
/* v3.325: Das Update-Fenster ist jetzt das Programm „Updater“ am Retro-PC (69-retro-pc-updater.js). fwModal bleibt der eine
   Einstieg (Symbol im Zimmer, Shop, Rucksack, Knopf „Update“ im Pixel-Reiter). */
function fwModal() { return typeof updOpen === 'function' ? updOpen() : null; }

/* ---------- Zimmer (LCD): Symbol + Virus-Flackern (Aufruf aus render(), 34-lcd.js) ---------- */
const FW_GLYPH = { floppy: ['#########', '#.......#', '#...#...#', '#..#.#..#', '#...#...#', '#..###..#', '#########'], cart: ['#########', '#.......#', '#.#####.#', '#.#####.#', '#.......#', '##.#.#.##', '#########'], disk: ['########.', '#..###..#', '#..###..#', '#.......#', '#.#####.#', '#.#####.#', '#########'] };
function fwShowBtn() { const F = fwState(); return !!(F.due || F.ready); }
function fwLcdDraw(ctx) {
  try {
    const F = fwState(); if (typeof _pfx !== 'undefined' && _pfx) return;
    if (fwVirus()) fwVirusDraw(ctx);
    if (typeof trojanLcdDraw === 'function') trojanLcdDraw(ctx);   // v3.326: Trojaner galoppiert durchs Display (eigene Flacker-Variante)
    if (!fwShowBtn()) return; const b = FW_BTN, pal = LCD_MODE, blink = FRAME % 10 < 6;
    const col = pal ? LCD_PAL[0] : F.ready ? '#3fbf55' : F.virusSince ? (blink ? '#ff3d3d' : '#7a1020') : (blink ? '#ffcf3f' : '#a87a00');
    R(ctx, b.x, b.y, b.w, b.h, pal ? LCD_PAL[3] : '#f6f1ff'); R(ctx, b.x, b.y, b.w, 1, pal ? LCD_PAL[1] : '#c9b8e8'); R(ctx, b.x, b.y + b.h - 1, b.w, 1, pal ? LCD_PAL[1] : '#c9b8e8'); R(ctx, b.x, b.y, 1, b.h, pal ? LCD_PAL[1] : '#c9b8e8'); R(ctx, b.x + b.w - 1, b.y, 1, b.h, pal ? LCD_PAL[1] : '#c9b8e8');
    FW_GLYPH[fwMedium().k].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') P(ctx, b.x + 1 + i, b.y + 2 + j, col); }));
  } catch (e) { logErr('66:lcd', e); }
}
let _fwGlitch = { next: 0, until: 0, seed: 1 };
function fwVirusDraw(ctx) { // dauerhaftes, maßvolles Flackern: Scanlinien (wandern höchstens 2,5×/s) + alle 4–8 s ein kurzer Störer
  const C = FW_VIRUS_CFG, t = performance.now(), red = typeof pfxReduced === 'function' && pfxReduced(), ph = Math.floor(t / C.shimmerMs) % 2;
  ctx.save(); ctx.globalAlpha = C.scan; ctx.fillStyle = '#000'; for (let y = 9 + (red ? 0 : ph); y < H; y += 2) ctx.fillRect(0, y, W, 1); ctx.restore();
  if (!_fwGlitch.next) _fwGlitch.next = t + rint(C.glitchEvery[0], C.glitchEvery[1]);
  if (t >= _fwGlitch.next) { _fwGlitch.until = t + rint(C.glitchLen[0], C.glitchLen[1]); _fwGlitch.next = t + rint(C.glitchEvery[0], C.glitchEvery[1]); _fwGlitch.seed = Math.floor(Math.random() * 1e6); }
  if (t < _fwGlitch.until) {
    let s = _fwGlitch.seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if (red) { ctx.save(); ctx.globalAlpha = .12; ctx.fillStyle = '#000'; ctx.fillRect(0, 9, W, H - 9); ctx.restore(); return; }
    for (let k = 0; k < 2; k++) { const y = 10 + Math.floor(rnd() * (H - 16)), h = 2 + Math.floor(rnd() * 4), dx = (rnd() < .5 ? -1 : 1) * (2 + Math.floor(rnd() * 4));
      try { ctx.drawImage(ctx.canvas, 0, y, W, h, dx * (ctx.canvas.width / W), y, W, h); } catch (e) { logErr('66:glitch', e); }
      ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = rnd() < .5 ? '#ff3da8' : '#3fe0ff'; ctx.fillRect(0, y, W, h); ctx.restore(); }
    for (let k = 0; k < 14; k++) P(ctx, Math.floor(rnd() * W), 10 + Math.floor(rnd() * (H - 11)), rnd() < .5 ? '#ffffff' : '#1a1030');
  }
}
/* Tipp aufs Symbol öffnet das Fenster (Hook in onLcdDown) */
function fwLcdTap(pt) {
  if (!fwShowBtn() || S.walk) return false; const b = FW_BTN;
  if (pt.x >= b.x - 2 && pt.x <= b.x + b.w + 2 && pt.y >= b.y - 2 && pt.y <= b.y + b.h + 2) { sfx('sel'); fwModal(); return true; }
  return false;
}
/* DEV-Pult: schneller testen */
function fwDev(a) {
  const F = fwState();
  if (a === 'due') { F.due = Math.min(F.ver + 1, FW_STAGES.length); F.dueAt = now(); F.virusSince = 0; toast(`DEV: Update ${F.due}.0 fällig.`); }
  else if (a === 'code') { F.code += 10; toast(`DEV: Code ${F.code}.`); }
  else if (a === 'virus') { if (!F.due) { F.due = Math.min(F.ver + 1, FW_STAGES.length); } F.dueAt = now() - FW_GRACE_MS - 1000; F.virusSince = now(); toast('DEV: Virus aktiv.'); }
  else if (a === 'off') { F.virusSince = 0; F.dueAt = now(); toast('DEV: Virus aus (Schonfrist neu).'); }
  else if (a === 'glitch') { if (!fwVirus()) return toast('Erst Virus einschalten.'); _fwGlitch.next = performance.now(); toast('DEV: Störstreifen jetzt.'); }
  else if (a === 'burnfx') { if (!F.due) F.due = Math.min(F.ver + 1, FW_STAGES.length), F.dueAt = now(); F.code = Math.max(F.code, FW_NEED[F.due - 1]); F.blank = true; F.ready = 0; save(); return fwBurn(); }
  else if (a === 'insfx') { if (!F.due) F.due = Math.min(F.ver + 1, FW_STAGES.length), F.dueAt = now(); F.ready = F.due; save(); return fwInstall(); }
  else if (a === 'worm') { if (!fwVirus()) return toast('Erst Virus einschalten.'); F.wormN = 0; save(); fwWormTick(F); if (!_pfx || _pfx.id !== 'wurm') toast('Wurm startet, sobald der Pixel-Reiter frei ist.'); return; }
  else if (a === 'trojan') { if (typeof trojanRun !== 'function') return; if (!trojanHere()) { sagaState().trojan = true; sagaState().flags.trojanAt = now(); } S.ui.tab = 'pet'; renderView(); return trojanRun(); }   // v3.326
  else if (a === 'reset') { S.fw = null; fwState(); toast('DEV: Gerät auf v0.0 zurückgesetzt.'); }
  save(); renderView();
}

/* ================= Schritt 2 (v3.186): Animationen ================= */
let _fwAnim = null; // { kind: 'burn' | 'insert' | 'install', done }
function fwFxReg() { // Pixel-FX erst registrieren, wenn 99-dev-pixel-fx.js geladen ist (diese Datei kommt vorher)
  if (typeof PFX_DEFS === 'undefined' || PFX_DEFS['fw-burn']) return;
  const add = { '-': ['...', '...', '###', '...', '...'], ':': ['...', '.#.', '...', '.#.', '...'], '%': ['#.#', '..#', '.#.', '#..', '#.#'], ' ': ['...', '...', '...', '...', '...'] };
  Object.keys(add).forEach(k => { if (!PFX_GLYPH[k]) PFX_GLYPH[k] = add[k]; });
  PFX_DEFS['fw-burn'] = { dur: 8.4, pose: fwBurnPose, back: fwBurnBack, front: fwBurnFront, cleanup() { fwFxEnd('burn'); } };
  PFX_DEFS['fw-install'] = { dur: 7.6, pose: () => ({ dy: 0 }), top: fwInstallTop, cleanup() { fwFxEnd('install'); } };
}
function fwFxStart(kind) {
  fwFxReg(); const p = S.pet; if (!p || p.dead || !(typeof pfxCanRun === 'function' && pfxCanRun())) return false;
  if (typeof vrHigher === 'function' && vrHigher('update', ['window', 'intro', 'bubble'])) return false; // v3.189 Vorrang-Regel: nie über Entwicklung/DEV-Test
  if (typeof _pfx !== 'undefined' && _pfx) pfxEnd('interrupt');
  _fwAnim = { kind, done: false }; if (!pfxStart('fw-' + kind, { source: 'game' })) { _fwAnim = null; return false; }
  if (typeof _life !== 'undefined' && _life) _life.lane = 3; // Vorrang vor dem Pixelmon-Leben
  return true;
}
function fwFxEnd(kind) {
  const A = _fwAnim; if (!A || A.kind !== kind) return; _fwAnim = null;
  if (!A.done) return toast(kind === 'burn' ? 'Brennen unterbrochen – nichts verloren, einfach nochmal.' : 'Installation unterbrochen – einfach nochmal einstecken.');
  if (kind === 'burn') fwBurnDone(); else fwInstallDone();
}
const fwMed = (c, x, y, kind) => { // kleiner Datenträger im LCD (5×4)
  if (kind === 'cart') { pfxRect(c, x, y, 5, 4, 'S'); pfxRect(c, x + 1, y + 1, 3, 2, 'w'); pfxRect(c, x, y + 3, 5, 1, 'k'); }
  else { pfxRect(c, x, y, 5, 4, 'b'); pfxRect(c, x + 1, y, 3, 2, 'c'); pfxPx(c, x + 3, y, 'k'); pfxRect(c, x + 1, y + 3, 3, 1, 'w'); }
};
function fwBurnPose(t) {
  if (t < 3.5) { const k = pfxTick(t, 8) % 2; return { armL: k ? .35 : .15, armR: k ? .15 : .35, gazeX: -1, mouth: 'smile', nod: 1 }; } // tippt, schaut zum Monitor
  if (t < 4.2) return { armR: .8, gazeX: 1, mouth: 'o' };                                                                          // steckt in den Brenner
  if (t < 6.8) return { gazeX: 1, mouth: 'smile', nod: pfxTick(t, 3) % 2 };                                                         // wartet
  return { armR: 1, armL: .3, mouth: 'wide', mouthOpen: 1, cheek: 1, dy: t < 7.4 ? -1 : 0 };                                        // hält es hoch
}
function fwBurnRoom(c, t) { // v3.194 eigene Technik-Werkstatt statt Zimmer (kein Holz): Platine an der Wand, Metallboden, Lampe, Kabel
  const red = typeof pfxReduced === 'function' && pfxReduced(), fy = GROUND - 2;
  pfxRect(c, 0, 9, W, fy - 9, '#141b38');                                                                               // Wand
  pfxRect(c, 0, 9, W, 2, '#0c1128'); pfxDither(c, 0, 11, W, 4, '#0c1128', 2);
  [[6, 14, 18], [24, 20, 30], [52, 13, 22], [64, 24, 14]].forEach(([x, y, l]) => { pfxRect(c, x, y, l, 1, '#243366'); pfxRect(c, x + l - 1, y, 1, 6, '#243366'); pfxPx(c, x, y, '#3a52a0'); pfxPx(c, x + l - 1, y + 6, '#3a52a0'); }); // Leiterbahnen
  for (let k = 0; k < 5; k++) { const x = 8 + k * 15, y = 31 + (k % 2) * 4, on = red ? k % 2 : (pfxTick(t, 3 + k) + k) % 3 === 0; pfxPx(c, x, y, on ? (k % 2 ? '#4cff8a' : '#ff5ab0') : '#2a3560'); } // Status-Lämpchen
  pfxRect(c, 33, 9, 14, 1, '#2a3560'); pfxRect(c, 38, 10, 4, 2, '#3a4578'); pfxRect(c, 37, 12, 6, 1, '#ffe27a');           // Deckenlampe
  pfxDither(c, 26, 13, 28, fy - 13, '#2a3a74', 1);                                                                        // Lichtkegel
  pfxRect(c, 0, fy, W, H - fy, '#262b44');                                                                                // Metallboden
  pfxRect(c, 0, fy, W, 1, '#3d4570'); for (let x = 3; x < W; x += 10) pfxRect(c, x, fy + 1, 1, H - fy - 1, '#1c2036');
  for (let x = 6; x < W; x += 10) pfxPx(c, x, fy + 3, '#4a5385');                                                        // Nieten
  pfxRect(c, 0, H - 3, W, 1, '#1a6a3a'); pfxRect(c, 0, H - 2, W, 1, '#c94a8a');                                              // Kabel am Boden
}
function fwBurnBack(c, t, a) { // Werkstatt + Monitor links mit grünem Code
  if (t < .3) pfxDither(c, 0, 9, W, H - 9, '#141b38', 1 + Math.floor(t * 10)); else if (t > 8.1) pfxDither(c, 0, 9, W, H - 9, '#141b38', Math.max(1, 3 - Math.floor((t - 8.1) * 10))); else fwBurnRoom(c, t); // weicher Übergang
  const mx = Math.max(1, a.left - 16), my = Math.max(11, a.top - 2);
  pfxRect(c, mx - 1, my - 1, 15, 12, '#4a5690'); pfxRect(c, mx, my, 13, 10, 'k'); pfxRect(c, mx + 1, my + 1, 11, 8, '#0a1a10'); pfxRect(c, mx + 5, my + 10, 3, 2, 'k'); pfxRect(c, mx + 3, my + 12, 7, 1, 'k');
  const sc = pfxTick(t, 6), rnd = pfxRng(7);
  for (let l = 0; l < 4; l++) { const r2 = pfxRng((sc + l) * 13 + 3), len = 2 + Math.floor(r2() * 8); if (t <= 6.8 && (t < 3.6 || l < 3)) pfxRect(c, mx + 2 + (l % 2), my + 2 + l * 2, len, 1, l === 3 && pfxAlt(t, 4) ? 'G' : 'g'); }
  if (t > 6.8) pfxText(c, 'OK', mx + 3, my + 3, 'G', null); void rnd;
}
function fwBurnFront(c, t, a) {
  const kind = fwMedium().k, kw = clamp(a.g.brx * 2, 10, 16), kx = Math.round(a.ox - kw / 2), ky = a.feet - 2;
  if (t < 4.2) { pfxRect(c, kx, ky, kw, 3, 'k'); pfxRect(c, kx + 1, ky + 1, kw - 2, 1, 'S'); const hot = pfxTick(t, 8) % (kw - 2); if (t < 3.5) pfxPx(c, kx + 1 + hot, ky + 1, 'w'); } // Mini-Tastatur
  const bx = Math.min(79 - 10, a.right + 3), by = a.feet - 7;                                                                          // Brenner rechts
  pfxRect(c, bx, by, 10, 7, 'k'); pfxRect(c, bx + 1, by + 1, 8, 5, 'S'); pfxRect(c, bx + 2, by + 2, 6, 1, 'k');
  const prog = clamp((t - 4.2) / 2.6, 0, 1); pfxPx(c, bx + 8, by + 4, t < 4.2 ? 'S' : prog < 1 ? (pfxAlt(t, 6) ? 'r' : 'k') : 'g');
  if (t >= 4.2) { pfxRect(c, bx + 1, by + 7, 8, 2, 'k'); pfxRect(c, bx + 2, by + 8, Math.round(6 * prog), 1, 'g'); }                 // Fortschritt
  if (t >= 3.5 && t < 4.2) { const h = pfxHand(a, 1, .8), e = (t - 3.5) / .7; fwMed(c, Math.round(h.x + (bx + 3 - h.x) * e), Math.round(h.y + (by - 3 - h.y) * e), kind); }
  else if (t >= 4.2 && t < 6.8) fwMed(c, bx + 3, by - 1 - (pfxAlt(t, 2) ? 0 : 0), kind);
  else if (t >= 6.8) { const h = pfxHand(a, 1, 1); fwMed(c, h.x - 2, h.y - 6, kind); if (t > 7.3 && t < 7.9) { pfxPx(c, h.x - 4, h.y - 7, 'w'); pfxPx(c, h.x - 6, h.y - 8, 'c'); pfxPx(c, h.x - 5, h.y - 5, 'w'); } } // hochhalten + pusten
  if (t > 8.2 && _fwAnim) _fwAnim.done = true;
}
/* Installationsbildschirm (über allem im LCD): eigene Pixel-Landschaft – Anspielung, kein Nachbau eines bekannten Bildes, kein Fremd-Logo */
function fwInstallTop(c, t) {
  const n = fwState().ready || 1, red = typeof pfxReduced === 'function' && pfxReduced();
  ['#2f78d8', '#3f8ae6', '#5aa2f0', '#7cbaf6', '#a2d2fb'].forEach((col, i) => pfxRect(c, 0, i * 8, W, 8, col));                        // Himmel
  for (let k = 0; k < 3; k++) { const cx = Math.round((k * 31 + t * (3 + k)) % (W + 24)) - 12, cy = 6 + k * 7; pfxRect(c, cx, cy, 12, 3, 'w'); pfxRect(c, cx + 2, cy - 2, 6, 2, 'w'); pfxRect(c, cx + 7, cy - 1, 4, 1, 'w'); } // Wolken
  for (let x = 0; x < W; x++) { const y1 = Math.round(40 + Math.sin(x / 13 + .6) * 4), y2 = Math.round(47 + Math.sin(x / 9 + 2.2) * 3);  // zwei Hügel
    pfxRect(c, x, y1, 1, H - y1, '#3f9a2a'); pfxRect(c, x, y2, 1, H - y2, '#62c43c'); if (x % 7 === 0) pfxPx(c, x, y2 + 2, '#8ae25a'); }
  if (t < 6.2) {
    const tw = pfxText(c, 'PIXEL OS', 0, -20, 'k', null); pfxText(c, 'PIXEL OS', Math.round((W - tw) / 2), 12, '#1a1030', '#ffffff');
    const vs = 'UPDATE ' + n + '.0', vw = pfxText(c, vs, 0, -20, 'k', null); pfxText(c, vs, Math.round((W - vw) / 2), 19, '#ff8fd0', '#1a1030');
    const bx = 18, by = 29, bw = 44; pfxRect(c, bx - 1, by - 1, bw + 2, 7, '#ffffff'); pfxRect(c, bx, by, bw, 5, '#1a1030');
    if (t < 2.6) { const p = red ? 10 : Math.floor(t * 30) % (bw + 12) - 12; for (let k = 0; k < 3; k++) { const x = bx + p + k * 4; if (x >= bx && x + 3 <= bx + bw) pfxRect(c, x, by + 1, 3, 3, '#3fa9ff'); } } // drei wandernde Blöcke
    else { const pr = clamp((t - 2.6) / 3.2, 0, 1); pfxRect(c, bx + 1, by + 1, Math.round((bw - 2) * pr), 3, '#3fbf55');
      const lines = ['KUSCHEL-TREIBER', 'PIXEL POLIEREN', fwState().virusSince ? 'VIRUS ENTFERNEN' : 'FARBEN AUFFRISCHEN', 'NICHT AUSSCHALTEN'], L = lines[Math.min(3, Math.floor((t - 2.6) / .8))];
      const lw = pfxText(c, L, 0, -20, 'k', null); pfxText(c, L, Math.round((W - lw) / 2), 37, '#1a1030', '#ffffff');
      const ps = Math.round(pr * 100) + '%', pw = pfxText(c, ps, 0, -20, 'k', null); pfxText(c, ps, Math.round((W - pw) / 2), 56, '#1a1030', '#ffffff'); }
  } else if (t < 6.9) { pfxDither(c, 0, 0, W, H, 'k', Math.min(3, 1 + Math.floor((t - 6.2) * 5)), 0); const nw = pfxText(c, 'NEUSTART', 0, -20, 'k', null); pfxText(c, 'NEUSTART', Math.round((W - nw) / 2), 29, '#ffffff', null); }
  else { pfxRect(c, 0, 0, W, H, '#000000'); if (!red && t > 7.15 && t < 7.3) pfxRect(c, 0, 0, W, H, '#ffffff'); }
  if (t > 7.4 && _fwAnim) _fwAnim.done = true;
}
/* Einstecken außen am Gehäuse: Kassette fliegt von oben in den Schacht (Konsole), Diskette von rechts in den Schlitz (Ei) */
function fwInsertFx(done) {
  const dv = document.querySelector('#view .device'); if (!dv) return done();
  const r = dv.getBoundingClientRect(), kind = fwMedium().k, red = typeof pfxReduced === 'function' && pfxReduced();
  const cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d;
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:75;image-rendering:pixelated'; document.body.appendChild(cv);
  const c = cv.getContext('2d'); c.scale(d, d); c.imageSmoothingEnabled = false;
  const k = Math.max(3, Math.round(r.width / 70)), sw = (kind === 'cart' ? 14 : 11) * k, sh = (kind === 'cart' ? 12 : 11) * k;
  const end = kind === 'cart' ? { x: r.left + r.width / 2 - sw / 2, y: r.top - sh * .35, clipY: r.top + 2 } : { x: r.right - sw * .3, y: r.top + r.height * .5 - sh / 2, clipX: r.right - 2 };
  const start = kind === 'cart' ? { x: end.x, y: Math.max(-sh, r.top - sh * 3.2) } : { x: innerWidth + 10, y: end.y - 40 };
  const art = kind === 'cart'
    ? ['..............', '.############.', '.#wwwwwwwwww#.', '.#wppppppppw#.', '.#wppppppppw#.', '.#wwwwwwwwww#.', '.#ssssssssss#.', '.#ssssssssss#.', '.#s#s#s#s#ss#.', '.############.', '..#.#.#.#.#...', '..............']
    : ['###########', '#bbbcccbbb#', '#bbbcckbbb#', '#bbbcccbbb#', '#bbbbbbbbb#', '#bwwwwwwwb#', '#bwkkkkkwb#', '#bwwwwwwwb#', '#bwkkkkkwb#', '#bwwwwwwwb#', '###########'];
  const col = { '#': '#1a1030', w: '#f6f6f6', p: '#ff8fd0', s: '#a8a8bc', b: '#2a5fd0', c: '#c9c9d9', k: '#1a1030' };
  const T = red ? 400 : 1150, t0 = performance.now();
  const frame = now2 => {
    const e = Math.min(1, (now2 - t0) / T), ee = e < .7 ? (e / .7) : 1, ins = e < .7 ? 0 : (e - .7) / .3; c.clearRect(0, 0, innerWidth, innerHeight);
    let x = start.x + (end.x - start.x) * ee, y = start.y + (end.y - start.y) * ee - Math.sin(ee * Math.PI) * 40;
    if (kind === 'cart') y += ins * sh * .6; else x -= ins * sw * .6;
    c.save(); c.beginPath(); if (kind === 'cart') c.rect(0, 0, innerWidth, end.clipY); else c.rect(0, 0, end.clipX, innerHeight); c.clip();
    art.forEach((row, j) => [...row].forEach((ch, i) => { if (col[ch]) { c.fillStyle = col[ch]; c.fillRect(Math.round(x + i * k), Math.round(y + j * k), k, k); } })); c.restore();
    if (e < 1) return requestAnimationFrame(frame);
    cv.remove(); sfx('clink'); if (!red) { dv.classList.add('fwshake'); setTimeout(() => dv.classList.remove('fwshake'), 380); } setTimeout(done, red ? 50 : 420);
  };
  sfx('swoosh'); requestAnimationFrame(frame);
}

/* ================= Schritt 3 (v3.187): Shop, Rucksack, Erfolge, Hilfe ================= */
const FW_ART = {
  floppy: ['############', '#kkkkkkkkkk#', '#kwwwwwwwwk#', '#kwppppppwk#', '#kwwwwwwwwk#', '#kkkkkkkkkk#', '#kkkkwwkkkk#', '#kkkwkkwkkk#', '#kkkkwwkkkk#', '#kkkkkkkkkk#', '#kkkkkcckkk#', '############'],   /* v3.325: 5¼″-Diskette (Etikett, Nabe, Leseschlitz) */
  cart: ['..............', '.############.', '.#wwwwwwwwww#.', '.#wppppppppw#.', '.#wppppppppw#.', '.#wwwwwwwwww#.', '.#ssssssssss#.', '.#ssssssssss#.', '.#s#s#s#s#ss#.', '.############.', '..#.#.#.#.#...', '..............'],
  disk: ['###########', '#bbbcccbbb#', '#bbbcckbbb#', '#bbbcccbbb#', '#bbbbbbbbb#', '#bwwwwwwwb#', '#bwkkkkkwb#', '#bwwwwwwwb#', '#bwkkkkkwb#', '#bwwwwwwwb#', '###########'],
  col: { '#': '#1a1030', w: '#f6f6f6', p: '#ff8fd0', s: '#a8a8bc', b: '#2a5fd0', c: '#c9c9d9', k: '#1a1030', g: '#3fbf55' }
};
const _fwIcons = {};
function fwIcon(kind, burned) { // Pixel-Icon des Datenträgers als Bild (gebrannt = grünes Etikett)
  const key = kind + (burned ? 1 : 0); if (_fwIcons[key]) return _fwIcons[key];
  const art = FW_ART[kind], k = 3, cv = document.createElement('canvas'); cv.width = art[0].length * k; cv.height = art.length * k; const c = cv.getContext('2d');
  art.forEach((row, j) => [...row].forEach((ch, i) => { let col = FW_ART.col[ch]; if (burned && (ch === 'p' || (kind === 'disk' && ch === 'w' && j > 4))) col = FW_ART.col.g; if (kind === 'floppy' && ch === 'p' && !burned) col = FW_ART.col.c; if (col) { c.fillStyle = col; c.fillRect(i * k, j * k, k, k); } }));
  return (_fwIcons[key] = cv.toDataURL());
}
function fwShopHtml() { // eigenes Feld im Shop-Bereich „Gerät“ (kein normales Item – zählt nicht zur Sammlung)
  const F = fwState(), M = fwMedium(), n = F.due, price = n ? FW_PRICE[n - 1] : 0, next = FW_STAGES[F.ver];
  let body;
  if (F.ver >= FW_STAGES.length) body = `<p class="fwl">&gt; Alle ${FW_STAGES.length} Updates installiert.</p><p class="fwl ok">&gt; Pixel OS ist topaktuell ✓</p>`;
  else if (!n) body = `<p class="fwl">&gt; Kein Update fällig.</p><p class="fwl">&gt; Nächstes bei Stufe ${next} (${esc(STAGE_NAMES[next] || '')})${fwWaitDays(F.ver + 1) ? ` · frühestens in ${fwWaitDays(F.ver + 1)} Tag${fwWaitDays(F.ver + 1) > 1 ? 'en' : ''}` : ''}</p><p class="fwl">&gt; Code im Vorrat: <b>${F.code}</b> Zeilen<i class="fwcur">_</i></p>${fwTeaser(F.ver + 1)}`; /* v3.257: als Terminal lesbar statt lila auf Holz */
  else if (F.ready) body = `<p>${M.n} mit Update ${n}.0 ist gebrannt.</p><button class="btn ok" id="fwshopgo">Einstecken &amp; installieren</button>`;
  else if (F.blank) body = `<p>Leere ${M.n} liegt im Rucksack. Code: ${Math.min(F.code, FW_NEED[n - 1])}/${FW_NEED[n - 1]} Zeilen.</p><button class="btn ok" id="fwshopgo">Zum Update</button>`;
  else body = `<p>Für Update ${n}.0 brauchst du eine leere ${M.n}.</p><button class="btn pri" id="fwshopbuy" ${S.coins < price ? 'disabled' : ''}>Kaufen (${price})</button>`;
  return `<div class="panel fwshop"><h3><span>PIXEL-UPDATE</span><span class="pill fwver">Pixel OS ${fwOs(F.ver)}</span></h3><div class="row" style="gap:10px;align-items:center"><img class="fwico" alt="" src="${fwIcon(M.k, !!F.ready)}"><div class="grow">${body}</div></div></div>`;
}
function fwShopBind(root) {
  const b = (root || document).querySelector('#fwshopbuy'), g = (root || document).querySelector('#fwshopgo');
  if (b) b.onclick = () => { fwBuy(); renderView(); }; if (g) g.onclick = () => fwModal();
}
function fwBagHtml() { // Bereich „Gerät“ im Rucksack
  const F = fwState(), M = fwMedium(); if (!F.blank && !F.ready) return '';
  const n = F.ready || F.due, t = F.ready ? `${M.n} · Update ${n}.0 (gebrannt)` : `Leere ${M.n}`, d = F.ready ? 'Antippen: einstecken und installieren' : `Für Update ${n}.0 – ${S.pet ? esc(S.pet.name || 'dein Pixelmonster') : 'dein Pixelmonster'} brennt den Code darauf`;
  return `<h4 class="sub">Gerät</h4><div class="baglist"><button class="bagit" id="fwbag"><img class="fwico" alt="" src="${fwIcon(M.k, !!F.ready)}" width="34"><span class="grow"><b>${t}</b><small>${d}</small></span><i>›</i></button></div>`;
}
ACHIEVEMENTS.push(['fw1', 'Erstes Update', 'Ein Pixel-Update selbst installiert', s => (s.stats.fwInstalls || 0) >= 1],
  ['fw5', 'Topaktuell', 'Gerät auf Pixel OS 5.0 gebracht', s => !!(s.fw && s.fw.ver >= 5 && (s.stats.fwInstalls || 0) >= 1)],
  ['fwclean', 'Virenfrei', 'Ein Update installiert, bevor ein Virus kam', s => (s.stats.fwClean || 0) >= 1],
  ['fwcure', 'Antivirus', 'Einen Virus mit einem Update besiegt', s => (s.stats.fwCured || 0) >= 1]);
FAQ.push(['Was ist das Pixel-Update und woher kommt der Virus?', `Dein Gerät (Ei oder Konsole) braucht ${FW_STAGES.length} Updates, fällig bei Stufe ${FW_STAGES.slice(0, -1).join(', ')} und ${FW_STAGES[FW_STAGES.length - 1]}. Update 1 bringt den Bildschirmschoner, Update 3 die PXY, Update 4 3DPX – und Update 2 hat eine Überraschung. Oben links im Zimmer blinkt dann eine Diskette, und unter UPDATE-FUNKTIONEN erscheint der Knopf „Update“. Beides öffnet den Retro-PC im Programm „Updater“. Du brauchst Programmcode – den sammelst du automatisch mit Quests (leicht 1, mittel 2, schwer 3 Zeilen, Gegner widerstanden 1, Boss besiegt 5) – und eine leere 5¼″-Diskette (Updater oder Gerät & Design → Pixel-Update). Dein Pixelmonster tippt den Code und brennt ihn, du legst die Diskette ein, und die PIXEL-VM installiert das Update. Szenen, die du schon gesehen hast, findest du im Retro-PC unter „Wiedergabe“. Nach 3 Tagen ohne Update flackert das Display (Virus) – das ist nur Optik und verschwindet mit dem Update. Die Pause hält die Frist an.`]);
