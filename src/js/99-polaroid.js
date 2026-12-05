/* ================= POLAROID (v3.182 · Konzept D + Andis Idee „Mich juckt's“) =================
   Zwei seltene Überraschungen im Pixel-Reiter (höchstens 1× am Tag zusammen, abschaltbar: Einstellungen → „Polaroid-Überraschungen“):
   1) 'polaroid-snap'  – Pixelmon zückt eine Sofortbildkamera, richtet sie auf uns, Blitz über den ganzen Bildschirm.
                         Foto: mit erteilter Kamera-Freigabe (S.perm.cam === 'ok') ein echtes Frontkamera-Bild, sonst ein plumpes
                         Pixel-Strichmännchen (mit kleinen Varianten). Kamera läuft nur kurz und wird sofort wieder ausgeschaltet.
   2) 'polaroid-itch'  – „Du, mich juckt's da hinten … kannst du mal gucken?“ Nur nach „Ja“: Pixelmon dreht sich zur Seite,
                         hält die Kamera hinter sich, Blitz – und reicht uns ein Obst-Foto mit einem Haar (POL_ITCH_IMGS, 56-…).
   Danach: Sofortbild-Karte, entwickelt sich langsam, lässt sich wegwischen (oder: Ins Tagebuch / Wegwerfen). Pixelmon kommentiert.
   Animation läuft als Pixel-FX (PFX_DEFS, source 'game') – nicht im DEV-Katalog; im DEV-Pult als eigene Zeile „Extras“.
   v3.183 Reaktionsfoto: Beim ERSTEN Haar-Bild (S.pol.react) und erteilter Kamera-Freigabe fotografiert die Frontkamera heimlich
   dein Gesicht, während sich das Obst-Foto entwickelt. Danach (weggewischt/weggeworfen/gespeichert) kommt es als zweite Karte.
   Im DEV-Pult jedes Mal (zum Testen). Ohne Freigabe: nichts. Bild bleibt auf dem Gerät, gespeichert nur mit „Ins Tagebuch“.
   Auch DRAUSSEN (Magisches Tor): dieselben PFX-Defs laufen über walkScene() auf der Figur-Fläche (polStartOutside), danach dieselbe Karte.
   Datei heißt 99-…, weil sie PFX_DEFS (99-dev-pixel-fx.js) schon beim Laden braucht. */
const POL_CFG = { chance: .04, itchShare: .35, minFun: 55, hours: [8, 22] };
let _pol = null;   // laufender Ablauf: { kind, cam, shot, flashed, ready, img, cap }

function polOn() { return S.settings.polaroid !== false; }
function polFree() {
  const p = S.pet;
  return !!(p && !p.dead && p.stage > 0 && !p.sleeping && !p.lightOff && S.ui.tab === 'pet' && !S.walk && !_pol && !document.hidden &&
    !document.querySelector('#mod') && !document.getElementById('polov') && !(typeof _pfx !== 'undefined' && _pfx) && !(anim && !anim.idle) &&
    typeof pfxCanRun === 'function' && pfxCanRun());
}
function polFreeOutside() { // draußen: Figur steht ruhig auf einer breiten Fläche, kein Fenster offen
  const w = typeof _wk !== 'undefined' && _wk, o = w && w.o, p = S.pet;
  return !!(S.walk && o && w.phase === 'out' && o.plat && o.st === 'stand' && !o.act && !o.modal && !o.hidden && o.plat.w >= 80 && !_pol && !document.hidden &&
    !document.querySelector('#mod') && !document.getElementById('polov') && p && !p.dead);
}
/* Automatik: jede Minute eine kleine Chance (nur im Pixel-Reiter, tagsüber, gute Laune, 1× pro Tag) → im Schnitt 2–3× pro Woche */
function polTick() {
  try {
    if (!S || !S.pet || !polOn() || (typeof screenCovered === 'function' && screenCovered()) || !(S.walk ? polFreeOutside() : polFree())) return; S.pol = S.pol || {};
    if (typeof vrMay === 'function' && !vrMay('polaroid')) return; // v3.189 Vorrang-Regel: nicht in Einführung, wartende Fenster, Morgenruhe, direkt nach Berührung
    const h = new Date().getHours(); if (S.pol.day === dkey() || h < POL_CFG.hours[0] || h >= POL_CFG.hours[1]) return;
    if ((S.pet.st.fun || 0) < POL_CFG.minFun || Math.random() > POL_CFG.chance) return;
    S.pol.day = dkey(); save();
    if (Math.random() < POL_CFG.itchShare) polItchAsk(); else if (S.walk) polStartOutside('snap'); else polSnap();
  } catch (e) { logErr('57:tick', e); }
}
setInterval(polTick, 60000);

/* ---------- Start ---------- */
function polStart(kind, dev) {
  if (dev) { if (typeof devPultStop === 'function') devPultStop(); if (!(typeof pfxCanRun === 'function' && pfxCanRun())) { toast('Dafür braucht es ein wach geschlüpftes Pixelmonster im Pixel-Reiter.'); return false; } }
  else if (!polFree()) return false;
  _pol = { kind, t0: now(), dev: !!dev };
  if (kind === 'snap' && S.perm && S.perm.cam === 'ok') polCamStart(_pol);
  if (!pfxStart('polaroid-' + kind, { source: 'game' })) { polCamStop(_pol); _pol = null; return false; }
  if (typeof _life !== 'undefined' && _life) _life.lane = 3; // Vorrang vor dem Pixelmon-Leben (Spuren 0–2), sonst überschreibt eine Alltagsgeste das Foto
  S.pol = S.pol || {}; S.pol.n = (S.pol.n || 0) + 1; track('polaroid_shot', { kind, cam: _pol.cam ? 1 : 0 }); save(); return true;
}
function polSnap(dev) { return polStart('snap', dev); }
/* Draußen: Animation auf der Figur (walkScene mit PFX-Def), Ende/Abbruch merkt der Wächter unten */
function polStartOutside(kind, dev) {
  if (!dev && !polFreeOutside()) return false; const w = _wk, o = w && w.o; if (!o || !o.plat) return false;
  _pol = { kind, t0: now(), outside: true, dev: !!dev };
  if (kind === 'snap' && S.perm && S.perm.cam === 'ok') polCamStart(_pol);
  o.tx = null; o.after = null; o.afterAct = null; walkScene(o, 'polaroid-' + kind, performance.now());
  S.pol = S.pol || {}; S.pol.n = (S.pol.n || 0) + 1; track('polaroid_shot', { kind, out: 1, cam: S.perm && S.perm.cam === 'ok' ? 1 : 0 }); save(); return true;
}
setInterval(() => { // Wächter für draußen: Szene vorbei (fertig oder abgebrochen durch Fallen, Fenster, Heimweg) → Karte bzw. aufräumen
  try { const P = _pol; if (!P || !P.outside || P.carded) return; const o = typeof _wk !== 'undefined' && _wk && _wk.o, a = o && o.act;
    if (!a || a.n !== 'scene' || a.h !== 'polaroid-' + P.kind) polAfterPfx(); } catch (e) { logErr('57:out', e); }
}, 250);
/* „Mich juckt's“: erst fragen – nur mit Ja wird fotografiert */
function polItchAsk(dev) {
  if (dev) { if (typeof devPultStop === 'function') devPultStop(); } else if (!(S.walk ? polFreeOutside() : polFree())) return false;
  const p = S.pet; if (!S.walk) anim = { type: 'look', t0: now(), idle: true };
  const lines = ['Du … mich juckt\'s da hinten. Kannst du mal gucken?', 'Psst! Irgendwas kribbelt da hinten. Schaust du mal nach?', 'Ähm … kannst du mal kurz gucken? Da juckt was.'];
  const body = openModal('Kurze Frage', `<div class="center">${icPet(p, 64)}</div><p class="center bigtxt">${esc(pick(lines))}</p>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="polno" style="flex:1">Lieber nicht</button><button class="btn ok" id="polyes" style="flex:1">Ja, zeig her</button></div>`);
  $('#polyes', body).onclick = () => { closeModal(); track('polaroid_itch', { yes: 1 }); setTimeout(() => { const ok = S.walk ? polStartOutsideWhenReady('itch') : polStart('itch', dev); if (!ok) toast('Gerade nicht – vielleicht später.'); }, 250); };
  $('#polno', body).onclick = () => { closeModal(); track('polaroid_itch', { yes: 0 }); if (!S.walk) anim = { type: 'shake', t0: now() }; setTimeout(() => petSay([pick(['Pff. Dann kratz ich halt selbst …', 'Na gut … *kratz kratz*', 'Schon gut, ist auch nicht so wichtig. *kratz*']), null], true), 400); };
  return true;
}

/* Nach dem Frage-Fenster sitzt die Figur draußen evtl. noch auf dem Fenster bzw. fällt – kurz warten, bis sie wieder steht */
function polStartOutsideWhenReady(kind) {
  let n = 0; const tryIt = () => { const o = _wk && _wk.o; if (!S.walk || !o) return; if (o.plat && o.st === 'stand' && !o.modal && o.plat.w >= 60) { o.act = null; polStartOutside(kind, true); return; } if (++n < 30) setTimeout(tryIt, 200); };
  tryIt(); return !!S.walk;
}
/* ---------- Kamera (nur snap, nur mit Freigabe) ---------- */
async function polCamStart(P) {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } }, audio: false });
    if (_pol !== P || P.shot) { stream.getTracks().forEach(t => t.stop()); return; }   // schon vorbei
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.srcObject = stream;
    v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; document.body.appendChild(v);
    await v.play(); P.cam = { stream, v };
  } catch (e) { logErr('57:kamera', e); }
}
function polCamStop(P) { try { if (P && P.cam) { P.cam.stream.getTracks().forEach(t => t.stop()); P.cam.v.remove(); P.cam = null; } } catch (e) { logErr('57:kamstop', e); } }

/* ---------- Bild erzeugen ---------- */
function polShoot(P) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 480; const c = cv.getContext('2d');
  if (P.kind === 'itch') { const keys = Object.keys(POL_ITCH_IMGS).filter(k => k !== (S.pol && S.pol.lastItch)); const k = pick(keys); S.pol.lastItch = k; P.img = POL_ITCH_IMGS[k];
    P.cap = pick(['Und? Siehst du was?', 'Sei ehrlich …', 'Ist das … ein HAAR?!', 'Bitte nicht lachen.']); return; }
  const v = P.cam && P.cam.v;
  if (v && v.videoWidth > 0) { // echtes Foto: mittig quadratisch, gespiegelt (wie ein Selfie), warmer Sofortbild-Stich
    const s = Math.min(v.videoWidth, v.videoHeight); c.save(); c.translate(480, 0); c.scale(-1, 1); c.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, 480, 480); c.restore();
    c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,190,110,.35)'; c.fillRect(0, 0, 480, 480); c.globalCompositeOperation = 'source-over';
    const g = c.createRadialGradient(240, 240, 160, 240, 240, 340); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,0,.35)'); c.fillStyle = g; c.fillRect(0, 0, 480, 480);
    P.cap = pick(['Mein Lieblingsmensch!', 'Erwischt!', 'Schön, dass du da bist.', 'Cheese!']); P.img = cv.toDataURL('image/jpeg', .85);
  } else { polStick(c, P); P.img = cv.toDataURL('image/png'); }
  polCamStop(P);
}
/* Plumpes Pixel-Strichmännchen (60×60, 8-fach vergrößert) – Rückfall ohne Kamera-Freigabe, mit kleinen Varianten */
function polStick(c, P) {
  const s = document.createElement('canvas'); s.width = s.height = 60; const x = s.getContext('2d'), v = rint(0, 4);
  const px = (a, b, col) => { x.fillStyle = col; x.fillRect(a, b, 2, 2); };
  const line = (x0, y0, x1, y1, col = '#1a1030') => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col); };
  x.fillStyle = '#efe3c8'; x.fillRect(0, 0, 60, 60); x.fillStyle = '#d9c7a2'; x.fillRect(0, 46, 60, 14); // Wand + Boden
  const ox = v === 3 ? 12 : 30; // Variante 3: verrutscht, halb aus dem Bild
  for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; px(Math.round(ox + Math.cos(t) * 8), Math.round(18 + Math.sin(t) * 8), '#1a1030'); } // Kopf
  px(ox - 3, 16, '#1a1030'); px(ox + 3, 16, '#1a1030'); line(ox - 3, 21, ox - 1, 23); line(ox - 1, 23, ox + 2, 23); line(ox + 2, 23, ox + 4, 21); // Augen + Lächeln
  if (v === 1) { x.fillStyle = '#1a1030'; x.fillRect(ox - 6, 14, 13, 4); } // Sonnenbrille
  line(ox, 26, ox, 42); line(ox, 30, ox - 10, v === 2 ? 22 : 34); line(ox, 30, ox + 10, 24); line(ox, 42, ox - 7, 54); line(ox, 42, ox + 7, 54); // Körper, winkt
  if (v === 4) { x.fillStyle = '#ffb3a8'; x.beginPath(); x.ellipse(6, 52, 16, 20, -.4, 0, Math.PI * 2); x.fill(); x.fillStyle = '#e8907f'; x.fillRect(4, 40, 6, 3); } // Daumen vor der Linse
  c.imageSmoothingEnabled = false; c.drawImage(s, 0, 0, 480, 480);
  P.cap = ['So sehe ich dich.', 'Du (ungefähr).', 'Ups, verwackelt.', 'Halb drauf. Zählt trotzdem!', 'Mein Daumen sagt Hallo.'][v];
}

/* ---------- Blitz über den ganzen Bildschirm ---------- */
function polFlash() {
  const red = typeof pfxReduced === 'function' && pfxReduced(), reduced = red && (red.all || red.particles), f = document.createElement('div'); f.id = 'polflash'; f.className = 'polflash' + (reduced ? ' soft' : '');
  document.body.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => f.classList.add('go'))); setTimeout(() => f.remove(), 900);
  sfx('shutter'); if (!reduced && S.settings.vib && navigator.vibrate) try { navigator.vibrate(25); } catch (e) { logErr('57:vib', e); }
}

/* ---------- Pixel-FX: Kamera, Blitz, Foto im LCD ---------- */
function polCamDraw(c, x, y, w, flash) { // weiße Sofortbildkamera mit Regenbogen-Streifen; (x,y) = Mitte
  const h = 8, l = Math.round(x - w / 2), t = Math.round(y - h / 2);
  pfxRect(c, l, t, w, h, 'k'); pfxRect(c, l + 1, t + 1, w - 2, h - 2, 'Y'); pfxRect(c, l + 1, t + 1, w - 2, 1, 'w');
  ['r', 'o', 'y', 'g', 'b'].forEach((col, i) => pfxRect(c, l + 2 + i, t + h - 3, 1, 2, col));
  const lx = Math.round(x + 1); pfxRect(c, lx - 2, t + 1, 5, 5, 'k'); pfxRect(c, lx - 1, t + 2, 3, 3, 'S'); pfxPx(c, lx, t + 3, 'c');   // Objektiv
  pfxRect(c, l + w - 4, t + 1, 3, 2, flash ? 'w' : 'y');                                                                                   // Blitz
  if (flash) { pfxRect(c, l + w - 6, t - 2, 7, 1, 'w'); pfxRect(c, l + w - 3, t - 4, 1, 2, 'w'); }
}
function polPhotoDraw(c, x, y, k, dev) { // kleines Sofortbild: weißer Rahmen, Bild entwickelt sich (dunkel → bunt)
  const w = 7, h = 8; pfxRect(c, x - 3, y, w, h, 'k'); pfxRect(c, x - 2, y + 1, w - 2, h - 2, 'w');
  pfxRect(c, x - 1, y + 2, 3, 3, dev < .5 ? 'k' : dev < .9 ? 'S' : (_pol && _pol.kind === 'itch' ? 'o' : 'c'));
}
function polFxTick(t, kind) { // Blitz-Moment und Ende (läuft im Zeichnen mit)
  const P = _pol; if (!P) return; const T = kind === 'itch' ? 2.55 : 2.25;
  if (t >= T && !P.flashed) { P.flashed = 1; try { polShoot(P); } catch (e) { logErr('57:shoot', e); } polFlash(); }
  if (t >= T + .35 && !P.printed) { P.printed = 1; sfx('print'); }
}
PFX_DEFS['polaroid-snap'] = {
  dur: 5.4,
  pose(t) {
    if (t < .8) { const u = Math.min(1, t / .7); return { armR: u * .9, armL: u * .6, mouth: 'smile' }; }
    if (t < 2.25) return { armR: .9, armL: .9, mouth: 'grin', cheek: 1 };                                  // Kamera vor dem Gesicht
    if (t < 2.45) return { armR: .9, armL: .9, squash: 1 };                                                  // Klick
    if (t < 4.0) return { armR: .9, armL: .35, dx: t > 3.0 ? Math.round(Math.sin(t * 30)) : 0, mouth: 'smile', gazeY: 1 }; // Foto kommt raus, wedeln
    return { armR: 1, armL: .2, mouth: 'wide', mouthOpen: 1, cheek: 1, dy: -1 };                            // reicht dir das Foto
  },
  front(c, t, a) {
    polFxTick(t, 'snap'); const w = clamp(a.g.brx * 2 - 2, 11, 16);
    if (t < 2.45 + 1.55) { const u = t < .8 ? Math.min(1, t / .7) : 1, y = Math.round(a.hand + (a.eye - a.hand) * u); polCamDraw(c, a.ox, y, w, t >= 2.25 && t < 2.4); }
    if (t >= 2.5 && t < 4.0) { const out = Math.min(1, (t - 2.5) / .5); pfxRect(c, a.ox - 3, a.eye + 4, 7, Math.round(out * 6), 'w'); }  // Foto schiebt sich raus
    if (t >= 3.0) { const h = pfxHand(a, 1, 1); polPhotoDraw(c, h.x, h.y - 2, 1, (t - 3.0) / 2); }
    if (t > 5.2 && _pol) _pol.ready = 1;
  },
  cleanup() { polAfterPfx(); }
};
PFX_DEFS['polaroid-itch'] = {
  dur: 6.2,
  pose(t) {
    if (t < 1.0) return { turn: Math.min(1, t / .5), armL: .7, mouth: 'o', cheek: 2, cheekCol: 'hot', squash: t > .6 ? 1 : 0 };        // dreht sich zur Seite, Kamera nach hinten
    if (t < 2.55) return { turn: 1, armL: .8, squash: 1, dx: Math.round(Math.sin(t * 9)), gazeX: -1, mouth: 'frown', cheek: 2, cheekCol: 'hot' }; // wackelt, peilt nach hinten
    if (t < 2.75) return { turn: 1, armL: .8, squash: 2 };                                                                                   // Klick
    if (t < 4.2) return { turn: Math.max(0, 1 - (t - 2.75) / .6), armL: .4, armR: .5, mouth: 'o', cheek: 2, cheekCol: 'hot', gazeX: -1 };  // dreht sich verlegen zurück
    return { armR: 1, armL: .2, mouth: 'smile', cheek: 2, cheekCol: 'hot', gazeX: 1, gazeY: 1 };                                         // reicht dir das Foto, schaut weg
  },
  front(c, t, a) {
    polFxTick(t, 'itch');
    if (t < 3.0) { const u = Math.min(1, t / .8), x = Math.round(a.ox - (a.g.brx + 4) * u), y = Math.round(a.feet - 6); polCamDraw(c, x, y, 11, t >= 2.55 && t < 2.7); } // Kamera hinterm Po
    if (t >= 3.0) { const h = pfxHand(a, 1, 1); polPhotoDraw(c, h.x, h.y - 2, 1, (t - 3.0) / 2.4); }
    if (t > 0.3 && t < 2.5 && pfxAlt(t, 3)) pfxText(c, '?', a.right + 2, a.top - 2, 'p');                                                    // Juck-Fragezeichen
    if (t > 6.0 && _pol) _pol.ready = 1;
  },
  cleanup() { polAfterPfx(); }
};
function polAfterPfx() {
  const P = _pol; if (!P || P.carded) return;
  if (P.ready && P.img) { P.carded = 1; return setTimeout(() => polCard(P), 120); } // nur EINE Karte (der Wächter draußen fragt alle 250 ms)
  polCamStop(P); _pol = null; // abgebrochen (Fenster, Reiterwechsel, Schlaf …) – nichts anzeigen
}

/* ---------- Sofortbild-Karte: entwickelt sich, wegwischen oder speichern ---------- */
function polReactWanted(P) { return P.kind === 'itch' && S.perm && S.perm.cam === 'ok' && (P.dev || !(S.pol && S.pol.react)); }
function polReactGrab(P) { // Bild aus der laufenden Frontkamera (gespiegelt, quadratisch, warm) → P.react; Kamera danach aus
  try { const v = P.cam && P.cam.v; if (v && v.videoWidth > 0 && !P.react) { const cv = document.createElement('canvas'); cv.width = cv.height = 480; const c = cv.getContext('2d'), s2 = Math.min(v.videoWidth, v.videoHeight);
    c.translate(480, 0); c.scale(-1, 1); c.drawImage(v, (v.videoWidth - s2) / 2, (v.videoHeight - s2) / 2, s2, s2, 0, 0, 480, 480); c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,190,110,.35)'; c.fillRect(0, 0, 480, 480); P.react = cv.toDataURL('image/jpeg', .85); }
  } catch (e) { logErr('57:react', e); }
  polCamStop(P);
}
function polCard(P) {
  if (document.getElementById('polov')) return;
  if (polReactWanted(P) && !P.cam) { polCamStart(P); P.reactT = setTimeout(() => polReactGrab(P), 2300); } // während sich das Bild entwickelt
  const ov = document.createElement('div'); ov.id = 'polov'; ov.className = 'polov';
  ov.innerHTML = `<div class="polcard" id="polcard" style="--rot:${(Math.random() * 6 - 3).toFixed(1)}deg"><div class="polimg"><img alt="Sofortbild" src="${P.img}"></div><div class="polcap">${esc(P.cap || '')}</div></div>
    <div class="polbtns"><button class="btn bad" id="poltoss">Wegwerfen</button><button class="btn ok" id="polsave">Ins Tagebuch</button></div><p class="polhint">Zum Wegwischen zur Seite ziehen</p>`;
  document.body.appendChild(ov); requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('on')));
  const card = ov.querySelector('#polcard'); let x0 = null, dx = 0, done = false;
  const close = how => { if (done) return; done = true; card.style.transition = 'transform .28s ease-in, opacity .28s'; card.style.transform = `translateX(${how === 'save' ? 0 : (dx < 0 ? -130 : 130)}vw) rotate(${dx < 0 ? -25 : 25}deg)`; if (how === 'save') card.style.transform = 'translateY(-40vh) scale(.4)'; card.style.opacity = '0';
    ov.classList.remove('on'); setTimeout(() => ov.remove(), 300); polDone(P, how); };
  card.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; card.style.transition = 'none'; try { card.setPointerCapture(e.pointerId); } catch (er) { logErr('57:cap', er); } });
  card.addEventListener('pointermove', e => { if (x0 == null || done) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(calc(var(--rot) + ${dx / 12}deg))`; });
  const up = () => { if (x0 == null || done) return; x0 = null; if (Math.abs(dx) > 90) close('swipe'); else { card.style.transition = 'transform .2s'; card.style.transform = ''; } };
  card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
  ov.querySelector('#poltoss').onclick = () => { dx = -1; close('toss'); };
  ov.querySelector('#polsave').onclick = () => close('save');
}
function polDone(P, how) {
  _pol = null; let saved = false;
  if (P.kind === 'itch' && (P.cam || P.reactT)) { clearTimeout(P.reactT); if (!P.react) polReactGrab(P); else polCamStop(P); } // zu schnell weggewischt: jetzt noch knipsen
  if (how === 'save') {
    const ph = { d: dkey(), t: now(), img: P.img, cap: (P.kind === 'itch' ? 'Sofortbild (streng geheim): ' : P.kind === 'react' ? 'Reaktionsfoto: ' : 'Sofortbild von ' + (S.pet.name || 'Pixelmonster') + ': ') + (P.cap || ''), diary: true, polaroid: P.kind };
    S.photos = S.photos || []; S.photos.push(ph); if (S.photos.length > 40) S.photos.shift(); saveNow();
    saved = typeof _savedPh === 'undefined' || !_savedPh || String(_savedPh).split(':')[1] === String(ph.t) || String(_savedPh) === '';
    if (saved) S.stats.polSaved = (S.stats.polSaved || 0) + 1;
    if (!saved) { S.photos.pop(); toast('Der Speicher für Fotos ist voll – lösche alte Fotos im Album.', 4500); } else { sfx('chest'); toast('Sofortbild im Tagebuch gespeichert.'); }
  } else sfx('swoosh');
  track('polaroid_done', { kind: P.kind, how, saved: saved ? 1 : 0 });
  const say = (txt, an, ms) => setTimeout(() => { if (S.pet && !S.pet.dead) petSay([txt, an || null], true); }, ms);
  if (P.kind === 'itch' && P.react) { // zuerst das Reaktionsfoto zeigen, die Haar-Kommentare kommen danach
    S.pol = S.pol || {}; S.pol.react = dkey(); save(); track('polaroid_react', {});
    say('Hehe … und weißt du was?', 'look', 200);
    const R = { kind: 'react', img: P.react, cap: pick(['Dein Gesicht gerade eben.', 'Deine Reaktion. Unbezahlbar.', 'Erwischt beim Gucken!']), after: () => polItchTalk(saved, say, 2600) };
    setTimeout(() => { _pol = R; R.carded = 1; polCard(R); }, 1500); return;
  }
  if (P.kind === 'react') {
    say(saved ? pick(['Das ist mein neues Lieblingsfoto!', 'Ab ins Tagebuch damit – Beweisfoto!']) : pick(['Schade, das war Gold wert.', 'Okay, okay … gelöscht. Vielleicht.']), saved ? 'happy' : 'look', 300);
    if (P.after) P.after(); return;
  }
  if (P.kind === 'itch') return polItchTalk(saved, say, 0);
  if (saved) say(pick(['Ein Foto für die Ewigkeit!', 'Das hänge ich mir an die Wand.', 'Wir sind ein super Team!']), 'happy', 300);
  else say(pick(['Hey! Das war mein bestes Foto …', 'Na gut, nächstes Mal wird\'s schöner.', 'Wegwischen? Frechheit!']), 'look', 300);
}
function polItchTalk(saved, say, d) { // Kommentare nach dem Haar-Foto (d = Verzögerung, z. B. nach dem Reaktionsfoto)
  if (saved) { setTimeout(() => { anim = { type: 'rage', t0: now(), idle: true }; }, d); say('NEIN! Doch nicht ins Tagebuch!!', null, d + 300); say('… na gut. Aber nur, weil du\'s bist.', 'look', d + 4200); }
  else { say(pick(['Und?! Ist da was?', 'Sag schon … ist da was?']), 'look', d + 300); say('Ein HAAR?! … *zupf* … AUA!', 'sneeze', d + 4200); say('Danke. Das bleibt unter uns, ja?', 'wave', d + 8500); }
}
/* v3.187: Erfolg + Hilfe */
ACHIEVEMENTS.push(['pol1', 'Schnappschuss!', 'Ein Sofortbild ins Tagebuch gelegt', s => (s.stats.polSaved || 0) >= 1]);
FAQ.push(['Mein Pixelmonster hat ein Foto gemacht – was war das?', 'Die Polaroid-Überraschung: höchstens einmal am Tag (8–22 Uhr) zückt dein Pixelmonster eine Sofortbildkamera. Mit Kamera-Freigabe ist es ein echtes Foto von dir, sonst ein Strichmännchen. Manchmal juckt es auch … das Foto gibt es dann nur, wenn du „Ja“ sagst. Die Karte kannst du wegwischen oder ins Tagebuch legen. Ausschalten: Einstellungen → „Polaroid-Überraschungen“.']);
