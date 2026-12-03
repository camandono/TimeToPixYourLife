/* ================= ZERSTÖRUNG: ZIELWAHL & SEMANTISCHE EBENEN (v3.274 modular) =================
   Farbe/Art eines Elements, Kandidaten (czTargets), semantische Ebenen (czSemanticLayer 0–5, czPickTarget), echte Stehflächen
   (czPlatsFor, czSurf) und Form-Cache (czForm). */
/* ---------- Farben lesen: welche „Art“ hat ein Element? ---------- */
function czParseCol(str) { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?/.exec(String(str || '')); if (!m) return null; return { r: +m[1], g: +m[2], b: +m[3], a: m[4] == null ? 1 : +m[4] }; }
function czHsl({ r, g, b }) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; return { h, s, l }; }
function czKindOfHsl(c) { if (!c || c.s < .2 || c.l > .93 || c.l < .08) return 'neutral'; const h = c.h; if (h >= 340 || h < 42) return 'feuer'; if (h < 72) return 'blitz'; if (h < 165) return 'ranke'; if (h < 255) return 'wasser'; return 'magie'; }
function czColorOf(el) {
  try { const cs = getComputedStyle(el); for (const k of ['backgroundColor', 'borderTopColor', 'color']) { const c = czParseCol(cs[k]); if (c && c.a > .3) { const h = czHsl(c); if (h.s >= .2 || k === 'color') return { css: `rgb(${c.r | 0},${c.g | 0},${c.b | 0})`, ...h }; } } } catch (e) { logErr('cz:col', e); }
  return { css: '#c9b8e8', h: 270, s: .4, l: .8 };
}
const czColorKind = el => czKindOfHsl(czColorOf(el));

/* v3.291: Kopfleiste (#topbar) – lag über der Inhaltsgrenze `top` und war deshalb nie Ziel; zu kleine Knöpfe (Ton/Online ~24 px) fielen durch die Mindestgröße */
const czInTop = el => !!(el && el.closest && el.closest('#topbar'));
// Kandidaten: sichtbar, groß genug, nicht im Fenster, nicht verschachtelt mit schon veränderten Elementen
function czTargets(opt = {}) {
  const C = _cz, top = (((document.getElementById('topbar') || {}).offsetHeight) || 48) + 4, bot = innerHeight - 4, out = [];
  const busy = C ? [...C.recs.keys()].concat(C.pieces.map(p => p.src)) : [];
  CZ_SEL.forEach(sel => document.querySelectorAll(sel).forEach(el => {
    if (el.closest('#mod') || el.closest('#czlayer') || out.includes(el) || el.matches(CZ_SKIP)) return; if (opt.noDevice && (el.matches('.device') || el.closest('.device'))) return; if (opt.small && el.matches('.panel,.catsec,.device,#nav')) return;
    const inTop = czInTop(el), r = taktRect(el); if (r.width < (inTop ? 20 : 30) || r.height < (inTop ? 14 : 16) || r.top > bot - 24 || r.left < -4 || r.right > innerWidth + 40) return;   // v3.288: rechte Seite toleranter (+40px) wie unten (+24px) – Elemente, die leicht ragen, sind Ziele
    // Elemente oberhalb des Inhaltsbereichs (topbar, etc.) ausschließen
    if (r.top < top && !inTop) return;   // v3.291: Kopfleiste darf oberhalb der Inhaltsgrenze liegen
    if (opt.free !== false && busy.some(b => b === el || b.contains(el) || (el.contains(b) && !czLayerDone(C, el)))) return; if (opt.notIn && opt.notIn.includes(el)) return;   // v3.276: hintere Ebene frei, wenn die vordere fertig ist
    out.push(el);
  }));
  return out;
}
/* v3.291: Kopfleisten-Elemente zählen für die Auswahl „halb so weit weg“ – das Pixelmonster steht meist unten und hätte sie sonst nie unter den nächsten Zielen */
const czDist = (el, x, y) => { const r = el.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - x, r.top - y) * (czInTop(el) ? .5 : 1); };
const czPickNear = (L, x, y) => L.slice().sort((a, b) => czDist(a, x, y) - czDist(b, x, y));

/* ========================================================================
   SEMANTISCHE EBENEN-ERKENNUNG FÜR ZERSTÖRUNG
   ========================================================================
   Idee: Die UI hat eine klare visuelle Hierarchie (Container → Sections → Items → Blätter).
   Die Zerstörung soll "von innen nach außen" oder "Inhalt vor Container" laufen.
   Wir klassifizieren jedes Element in eine semantische Ebene (Layer 0–4):

   Layer 0 (Hintergrund/Container): .panel, .catsec, #view > div, .device - äußere Kästen
   Layer 1 (Navigation/Tabs): .chipgrid .chip, #nav button - Kategorie-Reiter oben
   Layer 2 (Sections/Gruppen): .shopfold, .fsec, .qcard, .banner, .pill - Bereiche/Boxen
   Layer 3 (Item-Container/Listen): .grid3, .grid2, .chips, .toolrow - Grids/Listen die Items halten
   Layer 4 (Inhalt/Blätter): .shopit, .item, .stcard, .gamecard, .btn, .tool, .bigbtn - eigentliche Inhalte
   Layer 5 (Interaktiv/Atomar): button, a, input, select, textarea, canvas, img - Blätter

   Zerstörungsreihenfolge: Höhere Layer zuerst (5→0), d.h. Blätter vor Containers.
   Innerhalb eines Layers: Nähe zum Pixelmonster, dann z-index, dann DOM-Tiefe.
   ======================================================================== */

// Bestimmt die semantische Ebene eines Elements (0 = Container/Hintergrund, 5 = atomares Blatt)
function czSemanticLayer(el) {
  const cl = el.classList;
  const tag = el.tagName;

  if (cl.contains('logo') && el.closest('#topbar')) return 4;   // v3.291: Kopfleisten-Logo = Inhalt (die Knöpfe daneben sind BUTTON = 5)
  if (cl.contains('fhead')) return 3;   // v3.276: Leiste eines Shop-Regals („Mahlzeiten“) – hinter den Items, vor dem Regalbrett
  // Layer 5: Atomare interaktive Blätter (höchste Priorität für Zerstörung)
  if (['BUTTON','A','INPUT','SELECT','TEXTAREA','CANVAS','IMG','VIDEO','IFRAME'].includes(tag)) return 5;
  if (el.hasAttribute('role') && ['button','link','menuitem','tab','checkbox','switch'].includes(el.getAttribute('role'))) return 5;

  // Layer 4: Inhaltselemente (Items, Karten, Buttons mit Inhalt)
  if (cl.contains('shopit') || cl.contains('item') || cl.contains('stcard') || cl.contains('gamecard') ||
      cl.contains('qcard') || cl.contains('ringwrap') || cl.contains('banner') || cl.contains('pill') || cl.contains('btn') ||
      cl.contains('tool') || cl.contains('bigbtn') || cl.contains('catsec') ||
      ['xpbar', 'stagedots', 'nextsil', 'trait', 'stat', 'dtile', 'nstat', 'tipbox', 'needmini', 'lvpill'].some(k => cl.contains(k))) return 4;   // v3.282: Anzeigen im Pixel-Reiter
  if (cl.contains('stats') || cl.contains('radarwrap')) return 3;

  // Layer 3: Item-Container/Listen (Grids, Listen die Items halten)
  if (cl.contains('grid3') || cl.contains('grid2') || cl.contains('chips') || cl.contains('toolrow') ||
      cl.contains('chipgrid') || cl.contains('stkgrid') || el.id === 'view') return 3;

  // Layer 2: Sections/Gruppen-Boxen (aufklappbare Bereiche, Karten-Container)
  if (cl.contains('shopfold') || cl.contains('fsec') || cl.contains('fbody') ||
      cl.contains('panel') && !cl.contains('shopfold') || // .panel aber nicht .shopfold (das ist Layer 2)
      cl.contains('catsec')) return 2;

  // Layer 1: Navigation/Tabs (Kategorie-Reiter)
  if (cl.contains('chip') && el.closest('.chipgrid') || el.closest('#nav')) return 1;

  // Layer 0: Hintergrund/Haupt-Container
  if (cl.contains('device') || (cl.contains('panel') && el.closest('#view') === el.parentElement)) return 0;

  // Fallback: DOM-Tiefe als Proxy (tiefer = mehr Inhalt)
  let depth = 0, p = el.parentElement;
  while (p && p !== document.body) { depth++; p = p.parentElement; }
  return Math.min(5, Math.max(0, depth - 2));
}

/* v3.276 Ebenen-Wechsel (Andi: „wenn die Buttons oben großteils kaputt sind, kann der Schaden auf den Hintergrund gehen, auf dem die Items
   liegen – die nächste hintere Ebene“). Ein Element, das andere Ziele ENTHÄLT (Regal .fsec, Leiste .fhead, Panel …), ist erst dran, wenn
   seine vordere Ebene „fertig“ ist: mindestens CZ_LAYER.done der enthaltenen Ziele sind beschädigt (Akte, Bruchstück) oder weg.
   Vorher schützt es die Regel „nie verschachtelt“ (czTargets, czRec). Danach darf es selbst geschnitten, verschoben, verbrannt werden.
   Die hinterste Fläche (Seiten-Hintergrund) bekommt nur Ruß und Risse (czBgMark, 65-welt-zerstoerung.js). */
const CZ_LAYER = { done: .7 };
const _czLD = { t: 0, m: new Map() };
const czInner = el => [...el.querySelectorAll(el.id === 'nav' ? 'button' : CZ_SEL.filter(s => s.startsWith('#view ')).map(s => s.slice(6)).join(','))].filter((d, i, a) => d !== el && a.indexOf(d) === i && !d.matches(CZ_SKIP) && !d.closest('#czlayer'));
function czLayerDone(C, el) {
  if (!C || !el) return false; const now = performance.now(); if (now - _czLD.t > 60) { _czLD.t = now; _czLD.m.clear(); } if (_czLD.m.has(el)) return _czLD.m.get(el);
  const top = (((document.getElementById('topbar') || {}).offsetHeight) || 48) + 4, bot = innerHeight - 4;
  const D0 = czInner(el).filter(d => { const r = taktRect(d); return r.width >= 30 && r.height >= 16 && r.bottom > top + 10 && r.top < bot - 10; }), D = D0.filter(d => !D0.some(e => e !== d && e.contains(d)));
  let res = true; if (D.length) { const hit = D.filter(d => C.recs.has(d) || C.pieces.some(p => p.src === d) || [...C.recs.keys()].some(k => k.contains(d))).length; res = hit / D.length >= CZ_LAYER.done; }
  else { res = true; }   // keine sichtbaren Kinder → sofort angreifbar
  _czLD.m.set(el, res); return res;
}
/* Ziel wählen: nur „freigegebene“ Ebenen (vorne immer, hinten erst wenn die vordere fertig ist), dann das nächste zum Pixelmonster.
   v3.276: vorher sortierte czPickNear die Ebenen-Reihenfolge wieder weg (nur Nähe zählte), und C.nextTarget gab immer null zurück.
   v3.288: Inhalte (Layer 4+) sind IMMER im Pool, Container nur wenn ihre Ebene fertig ist – verhindert, dass Panels wie "Bedürfnis" Inhalte blockieren. */
function czPickTarget(C, L, o, preferNear = true) {
  if (!L.length) return null;
  if (C.nextTarget && L.includes(C.nextTarget)) { const t = C.nextTarget; C.nextTarget = null; return t; }   // Finale: gezielt angefordertes Ziel
  const ok = L.filter(el => !el.isConnected || czInner(el).length === 0 || czLayerDone(C, el));
  const content = L.filter(el => czSemanticLayer(el) >= 4);
  const pool = [...new Set([...ok, ...content])];   // v3.288: Container (ok) UND Inhalte (content) – Union, keine Exklusivität
  if (!pool.length) return null;
  /* v3.291 Fairness: Die Kopfleiste (Logo, Online, Ton, Münzen) liegt weit weg vom Pixelmonster und kam deshalb fast nie dran. Ist nach ein paar Angriffen
     noch nichts in der Kopfleiste beschädigt, wird sie mit 35 % Chance bevorzugt (nur normale Sitzungen, nicht der Mini-Chaos). */
  if (!C.mini && C.n >= 2 && Math.random() < .35) {
    const tp = pool.filter(czInTop); if (tp.length && ![...C.recs.keys()].some(czInTop) && !C.pieces.some(p => czInTop(p.src))) return tp[Math.floor(Math.random() * tp.length)];
  }
  /* v3.291 Ebenen-Wertung: Blätter vor Containern, aber weich (kein Dauer-Blockieren wie vor v3.288). Ein Container, dessen vordere Ebene noch nicht fertig ist,
     bekommt einen Malus; höhere Ebene = kleiner Bonus. Vorher zählte bei preferNear nur die Entfernung (die Ebenen-Sortierung galt nur im else-Zweig). */
  const leafOf = el => !el.isConnected || czInner(el).length === 0 || czLayerDone(C, el);
  if (preferNear && o) { const sc = el => czDist(el, o.x, o.y) + (leafOf(el) ? 0 : 220) + (5 - czSemanticLayer(el)) * 20; return pool.slice().sort((a, b) => sc(a) - sc(b))[0]; }
  return pool.slice().sort((a, b) => (czSemanticLayer(b) - czSemanticLayer(a)) || ((leafOf(b) ? 1 : 0) - (leafOf(a) ? 1 : 0)))[0];
}

function czPlatsFor(skip) { // v3.244: echte Stehflächen (mit Element und Ei-Rundung) – dieselben wie beim Pixelmonster draußen, wenn vorhanden
  const o = _wk && _wk.o, src = o && o.plats && o.plats.length && !o.modal ? o.plats : null, L = [];
  if (src) src.forEach(q => { if (q.el && q.el !== skip && q.key !== 'fenster') L.push({ el: q.el, arc: q.arc, x1: q.x1, x2: q.x2, y: q.y }); });
  else CZ_SEL.concat(['#view .panel']).forEach(sel => document.querySelectorAll(sel).forEach(el => { if (el === skip || el.id === 'nav' || el.closest('#czlayer') || el.closest('#mod') || el.closest('.playbar, #btlpad')) return; const r = taktRect(el); if (r.width > 30 && r.top > 40 && r.top < innerHeight) L.push({ el, x1: r.left, x2: r.right, y: r.top }); }));
  return L; }
// Oberfläche einer Fläche an Stelle x, JETZT (folgt Scrollen, Verschieben durch die Zerstörung und der Ei-Rundung)
/* v3.283: Barrier-Fix – ein Element, das größtenteils weggeschnitten (Poly-Fläche < 45 %) oder verbrannt (burn > .85) ist, trägt nichts mehr.
   Wenn ein solches Element "fällt" (Mode drop/hinge → rest), wecke alle darauf liegenden Stücke auf, damit sie neu prüfen (czRestCheck). */
function czSolid(el) {
  const C = _cz; if (!C || !el) return true;
  const r = C.recs.get(el); if (!r) return true;
  if (r.burn > .85 || r.mode === 'drop') { return false; }
  if (r.poly && r.poly.length > 2) { const full = Math.max(1, r.base.width * r.base.height); if (Math.abs(czPolyArea(r.poly)) / full < .45) return false; }
  return true;
}

/* v3.283: Wenn ein Element als Stütze wegfällt (Mode drop/hinge → rest, oder burn > .85), wecke alle ruhenden Stücke auf,
   die darauf lagen, damit czRestCheck sie beim nächsten Tick neu evaluiert (fallen lassen). */
function czWakeRestingOn(C, el) {
  if (!C || !el) return;
  const W = el.getBoundingClientRect();
  C.pieces.forEach(p => {
    if (!p.rest || p.gone || !p.cl.isConnected) return;
    const b = p.cl.getBoundingClientRect();
    // Stück liegt (teilweise) auf diesem Element?
    if (b.right < W.left || b.left > W.right || b.bottom < W.top - 4 || b.top > W.bottom + 4) return;
    p.rest = 0; p.vx = czR(-12, 12); p.vy = 0; p.vr = czR(-.3, .3); p.sleepT = 0; p.liveT = 0; p._wvOk = false; p._wv = null; p.restT0 = 0;
  });
}
function czSurf(q, x) { if (!q.el || !q.el.isConnected || !czSolid(q.el)) return null; const r = taktRect(q.el); if (!r.width || x < r.left - 2 || x > r.right + 2) return null; const P = { y: r.top, arc: q.arc ? Object.assign({}, q.arc, { cx: r.left + r.width / 2 }) : null }; return { y: typeof walkSY === 'function' ? walkSY(P, x) : r.top, x1: r.left, x2: r.right }; }
/* v3.257: Form eines Elements (Ei/Konsole/Panel), je Element und Bild zwischengespeichert */
const _czForm = { ts: 0, m: new Map() };
function czForm(el) { const t = performance.now(); if (t - _czForm.ts > 30) { _czForm.ts = t; _czForm.m.clear(); } if (!_czForm.m.has(el)) _czForm.m.set(el, typeof formOf === 'function' ? formOf(el) : null); return _czForm.m.get(el); }
