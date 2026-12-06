/* ================= ZERSTÖRUNG: SHOP-WURF UND SPIELZEUG-ZIEL (v3.360, Sammelauftrag C1/C2) =================
   C1 „shopwurf“: Ist das Pixelmon draußen und der Shop-Reiter offen, greift es sich Artikel aus dem Shop.
     - Spielzeug (ITEM.type 'toy') wirft es RICHTIG hinaus: es liegt danach wie zugeworfenes Spielzeug draußen (S.outToys mit tmp:1).
       Es gehört dir dadurch nicht und kostet nichts. Beim Verlassen des Shop-Reiters oder wenn der Ausflug endet, verschwindet es
       wieder mit einer Wolke (czShopToySweep). Liegt dasselbe Spielzeug schon draußen oder sind schon OT_MAX draußen, wird nur das Bild
       geworfen – so geht nie ein echtes Spielzeug verloren.
     - Alle anderen Artikel: nur das Bild fliegt heraus (wie „Bilder klauen“, czYank). Aufräumen holt es zurück.
   C2 „spielzeugkick“: Spielzeug, das draußen liegt, ist ein Ziel. Das Pixelmon hüpft hin und zertrümmert es: Splitter in den Farben
     des Spielzeugs, das Spielzeug ist 2,4 s weg (q.brk) und taucht dann funkelnd und heil wieder auf. Nichts geht verloren. */
const CZ_TOY_BACK = 2400;
const czShopToyKeep = () => typeof walkOut === 'function' && walkOut() && S.ui && S.ui.tab === 'shop';
function czShopToySweep() {
  try { if (!(S.outToys || []).some(t => t.tmp) || czShopToyKeep()) return;
    _ot.items.filter(q => { const t = (S.outToys || []).find(z => z.id === q.id); return t && t.tmp; }).forEach(q => { for (let i = 0; i < 8; i++) _otPuff.push({ x: q.x, y: q.y - 10, vx: (Math.random() - .5) * 140, vy: -Math.random() * 100, life: .55, c: i % 2 ? '#ffffff' : '#c9b8e8' }); });
    otEnsure(); if (typeof toyBtnSync === 'function') toyBtnSync(); } catch (e) { logErr('cz:shoptoy', e); }
}
function czShopCards() { if (!S.ui || S.ui.tab !== 'shop') return []; return [...document.querySelectorAll('#view .shopit[data-item]')].filter(el => { const r = el.getBoundingClientRect(); return r.width > 20 && r.bottom > 60 && r.top < innerHeight - 60 && ITEM[el.dataset.item]; }); }
function czShopToyOut(C, el, o) {
  const id = el.dataset.item, it = ITEM[id], ic = czIconOf(el); if (!ic) return false;
  if (!it || it.type !== 'toy' || typeof outToyAdd !== 'function' || outToys().some(t => t.id === id) || outToysN() >= OT_MAX) { czYank(C, ic, o); return true; }
  const r = ic.getBoundingClientRect(), rec = czRec(ic); if (!rec) return false;
  rec.poly = [{ x: 0, y: 0, e: null }, { x: 0, y: 0, e: null }, { x: 0, y: 0, e: null }]; ic.style.clipPath = 'polygon(0 0,0 0,0 0)';   // Bild weg aus dem Shop, Aufräumen holt es zurück
  const x = r.left + r.width / 2, y = r.top + r.height / 2, dir = x < innerWidth / 2 ? 1 : -1;
  outToyAdd(id, x, y, dir * czR(160, 320), -czR(420, 620)); const t = outToys().find(z => z.id === id); if (t) { t.tmp = 1; save(); }
  walkSnd('swoosh', true); czDust(C, x, y, 6); return true;
}
CZ_DO.shopwurf = { dur: 6,
  start(C) { const L = czShopCards().filter(el => !C.recs.has(el) && czIconOf(el)); return L.length ? czSeqStart(C, L, 3) : null; },
  step(C, A, o, t) { o.cz.pose = { mood: 'happy', armsUp: !A.at && t > .3, squash: A.at ? 1 : 0, turn: Math.sin(t * 7) > 0 ? 1 : -1 };
    return czSeqStep(C, A, o, t, el => czShopToyOut(C, el, o)); } };
function czToyTargets() { const top = ((document.getElementById('topbar') || {}).offsetHeight || 48) + 10; return (typeof _ot !== 'undefined' ? _ot.items : []).filter(q => q.cv && q.cv.isConnected && !(q.brk && performance.now() < q.brk) && q.y > top && q.y < innerHeight - 20); }
function czToyBreak(C, q) {
  const k = typeof otK === 'function' ? otK() : 3, cols = [otCol(q.id, 0, '#ff5a36'), otCol(q.id, 1, '#ffffff'), '#ffe14f'];
  for (let i = 0; i < 14; i++) _otPuff.push({ x: q.x + (Math.random() - .5) * 6 * k, y: q.y - 5 * k, vx: (Math.random() - .5) * 320, vy: -120 - Math.random() * 260, life: .7 + Math.random() * .4, c: cols[i % 3] });
  q.brk = performance.now() + CZ_TOY_BACK; q.realT0 = q.brk; q.vx = 0; q.vy = 0;   // realT0 = Funkeln beim Wiederkommen
  walkSnd('crunch', true); czDust(C, q.x, q.y - 5 * k, 6); S.stats.toySmash = (S.stats.toySmash || 0) + 1;
}
CZ_DO.spielzeugkick = { dur: 4.2,
  start(C) { const L = czToyTargets(); if (!L.length) return null; const q = L.slice().sort((a, b) => Math.hypot(a.x - C.o.x, a.y - C.o.y) - Math.hypot(b.x - C.o.x, b.y - C.o.y))[0]; return { q, at: 0, hit: false }; },
  step(C, A, o, t) {
    if (!A.at) { A.at = t + (czHop(o, A.q.x - 18 * (A.q.x > o.x ? 1 : -1), A.q.y - 6, performance.now()), (o.cz.mv ? o.cz.mv.T : .5)) + .15; }
    if (!A.hit && t >= A.at) { A.hit = true; if (A.q.cv && A.q.cv.isConnected) czToyBreak(C, A.q); }
    o.cz.pose = { mood: A.hit ? 'happy' : 'angry', armsUp: !A.hit, squash: A.hit && t < A.at + .2 ? 2 : 0, turn: A.q.x > o.x ? 1 : -1, bub: A.hit && t > A.at + .8 ? 'note' : null };
    return A.hit && t > A.at + 1.2; } };
CZ_ACTS.push('shopwurf', 'spielzeugkick');
Object.assign(CZ_NAMES, { shopwurf: ['', 'Shop-Wurf: Artikel aus dem Shop hinauswerfen'], spielzeugkick: ['', 'Spielzeug-Kick: Spielzeug draußen zertrümmern (kommt heil zurück)'] });
