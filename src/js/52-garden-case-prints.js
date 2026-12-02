/* ================= PIXEL-GARTEN ================= */
// Jede erledigte Quest gießt alle Beete (+1, einmal pro Quest und Tag). Dazu einmal täglich die Gießkanne.
const PLANTS = {
  karotte: {n: 'Karotte', days: 1, water: 3, price: 10, col: '#ff8a00', out: {item: 'karotte', n: 3}, d: 'Schnell und zuverlässig.'},
  sonne: {n: 'Sonnenblume', days: 2, water: 4, price: 20, col: '#ffd23f', out: {coins: 45, fun: 15}, d: 'Macht gute Laune und bringt Münzen.'},
  traube: {n: 'Weinrebe', days: 2, water: 5, price: 18, col: '#9b6bff', out: {item: 'trauben', n: 3}, d: 'Süße Trauben zum Naschen.'},
  apfel: {n: 'Apfelbäumchen', days: 3, water: 6, price: 25, col: '#ff3d3d', out: {item: 'apfel', n: 4}, d: 'Ein kleiner Baum voller Äpfel.'},
  melone: {n: 'Melone', days: 3, water: 6, price: 30, col: '#3fb950', out: {item: 'melone', n: 2}, d: 'Riesig und saftig.'},
  kuerbis: {n: 'Kürbis', days: 4, water: 8, price: 40, col: '#ff7a1a', out: {coins: 95}, d: 'Lohnt sich – wenn du dranbleibst.'},
  erdbeere: {n: 'Erdbeeren', days: 2, water: 4, price: 16, col: '#ff3d5a', out: {item: 'erdbeere', n: 4}, d: 'Niedrige Büsche voller roter Beeren.'}, // v3.141
  kraeuter: {n: 'Kräuterbeet', days: 1, water: 3, price: 12, col: '#ffffff', out: {item: 'tee', n: 3}, d: 'Minze & Kamille – wird zu Kräutertee.'},
  banane: {n: 'Bananenstaude', days: 3, water: 6, price: 24, col: '#ffe14f', out: {item: 'banane', n: 4}, d: 'Wächst hoch hinaus, Energie zum Naschen.'},
  gluehpilz: {n: 'Glühpilze', days: 3, water: 5, price: 28, col: '#2fb8a8', out: {item: 'pilzsuppe', n: 1, coins: 30}, d: 'Leuchten nachts türkis. Ergibt Glühpilz-Suppe und Münzen.'},
  wunder: {n: 'Wunderbohne', days: 5, water: 10, price: 0, col: '#5ce1e6', out: {coins: 120, loot: 'rare'}, d: 'Nicht kaufbar. Fällt selten bei Quests ab.'},
};
const BED_PRICE = [0, 0, 150, 300];
function gardenState() {
  const G = S.garden = S.garden || {beds: [null, null, null, null], open: 2, seeds: {karotte: 3, sonne: 1}, can: '', wq: {}};
  if (!G.wq) G.wq = {}; return G;
}
function plantProg(b) {
  const P = PLANTS[b.seed]; const tF = Math.min(1, (now() - b.planted) / (P.days * 864e5 * (has('gaertnerhandschuhe') ? 0.75 : 1))); const wF = Math.min(1, b.water / P.water);
  const wilted = !(tF >= 1 && wF >= 1) && now() - (b.last || b.planted) > 72 * 36e5;
  return {tF, wF, p: Math.min(tF, wF), ready: tF >= 1 && wF >= 1, wilted};
}
function gardenWater(n, src) {
  const G = gardenState(); let any = false;
  G.beds.forEach(b => { if (!b) return; const P = PLANTS[b.seed]; if (b.water < P.water) { b.water = Math.min(P.water, b.water + n); any = true; } b.last = now(); });
  return any;
}
// Hook: wird bei jeder erledigten Quest aufgerufen
function gardenOnQuest(h) {
  const G = gardenState(); const key = dkey() + ':' + h.id; if (G.wq[key]) return; G.wq[key] = 1;
  Object.keys(G.wq).forEach(k => { if (!k.startsWith(dkey())) delete G.wq[k]; });
  const watered = gardenWater(upgUse('regentonne') ? 2 : 1, 'quest');
  if (Math.random() < 0.08) { G.seeds.wunder = (G.seeds.wunder || 0) + 1; questFollow('toast', () => toast('✨ Seltener Fund: eine Wunderbohne für deinen Garten!')); }
  else if (Math.random() < 0.12) { const k = pick(['karotte', 'sonne', 'traube']); G.seeds[k] = (G.seeds[k] || 0) + 1; }
  return watered;
}
function drawPlant(cv, b) {
  const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 32, 32);
  const R = (a, b2, w, h, c) => { x.fillStyle = c; x.fillRect(a, b2, w, h); }; const P2 = (a, b2, c) => R(a, b2, 1, 1, c);
  R(0, 22, 32, 10, '#7a4a2a'); R(0, 22, 32, 2, '#9a6a3a'); for (let i = 0; i < 8; i++) R((i * 7 + 3) % 31, 25 + (i % 3) * 2, 1, 1, '#5a3420');
  if (!b) { // v3.246: leeres Beet = Himmel, Saatfurchen, Schaufel (statt grauem Kasten)
    R(0, 0, 32, 22, '#d6f1ff'); R(0, 14, 32, 8, '#e8f8ff'); R(4, 5, 7, 2, '#ffffff'); R(5, 4, 4, 1, '#ffffff'); R(21, 8, 6, 2, '#ffffff');
    for (let k = 0; k < 4; k++) { R(3 + k * 7, 23, 5, 1, '#5a3420'); P2(5 + k * 7, 22, '#9a6a3a'); }
    R(23, 12, 1, 8, '#8a5427'); R(21, 19, 5, 4, '#b8c4d0'); R(21, 19, 5, 1, '#e6edf3'); return; }
  const P = PLANTS[b.seed], pr = plantProg(b); const st = pr.ready ? 4 : pr.p >= .66 ? 3 : pr.p >= .33 ? 2 : pr.p > 0.02 ? 1 : 0;
  const G1 = pr.wilted ? '#8a7a3a' : '#3fb950', G2 = pr.wilted ? '#6a5a2a' : '#2e8a2a', F = pr.wilted ? '#8a6a4a' : P.col;
  if (st === 0) { R(14, 20, 4, 2, '#9a6a3a'); R(15, 19, 2, 1, '#c9a46a'); return; }
  if (st === 1) { R(15, 17, 2, 5, G2); R(12, 16, 3, 2, G1); R(17, 15, 3, 2, G1); return; }
  if (st === 2) { R(15, 11, 2, 11, G2); R(11, 13, 4, 2, G1); R(17, 10, 4, 2, G1); R(12, 17, 3, 2, G1); R(17, 16, 3, 2, G1); return; }
  const big = st === 4;
  switch (b.seed) {
    case 'karotte': [10, 15, 20].forEach(cx => { R(cx, 12, 2, 10, G1); R(cx - 2, 13, 2, 3, G2); R(cx + 2, 12, 2, 3, G2); if (big) { R(cx - 1, 20, 4, 3, F); R(cx, 23, 2, 2, F); } }); break;
    case 'sonne': R(15, 8, 2, 14, G2); R(11, 15, 4, 2, G1); R(17, 12, 4, 2, G1); if (big) { R(11, 2, 10, 8, F); R(13, 0, 6, 12, F); R(14, 4, 4, 4, '#7a4a2a'); } else R(14, 5, 4, 4, '#a8d96a'); break;
    case 'traube': R(6, 6, 20, 2, '#8a5a2a'); R(8, 8, 2, 14, '#8a5a2a'); R(22, 8, 2, 14, '#8a5a2a'); R(10, 8, 12, 3, G1); if (big) [[12, 11], [18, 11]].forEach(([a, c]) => { R(a, c, 4, 2, F); R(a + 1, c + 2, 3, 2, F); R(a + 1, c + 4, 2, 2, F); }); else R(13, 12, 6, 2, '#a8d96a'); break;
    case 'apfel': R(14, 12, 4, 10, '#6a4a2a'); R(7, 3, 18, 10, G1); R(9, 1, 14, 3, G1); R(8, 10, 16, 2, G2); if (big) [[10, 5], [19, 4], [15, 8], [21, 9], [11, 10]].forEach(([a, c]) => R(a, c, 2, 2, F)); break;
    case 'melone': R(4, 19, 24, 2, G2); R(6, 16, 3, 3, G1); R(23, 15, 3, 3, G1); if (big) { R(10, 14, 12, 8, F); R(11, 13, 10, 1, F); R(12, 15, 2, 6, '#2e8a2a'); R(17, 15, 2, 6, '#2e8a2a'); } else R(13, 17, 5, 4, '#7ad36a'); break;
    case 'kuerbis': R(4, 19, 24, 2, G2); R(20, 13, 3, 3, G1); if (big) { R(9, 13, 14, 9, F); R(8, 15, 16, 6, F); R(15, 11, 2, 3, G2); R(12, 14, 1, 7, '#d95a10'); R(19, 14, 1, 7, '#d95a10'); } else R(12, 16, 7, 5, '#a8d96a'); break;
    case 'erdbeere': R(5, 17, 22, 5, G1); R(7, 15, 6, 2, G2); R(18, 14, 7, 3, G2); R(12, 13, 5, 3, G1); if (big) [[7, 19], [12, 16], [17, 19], [22, 17], [25, 20]].forEach(([a, c]) => { R(a, c, 2, 2, F); P2(a, c - 1, '#3fb950'); }); else [[9, 18], [20, 17]].forEach(([a, c]) => R(a, c, 1, 1, '#ffffff')); break;
    case 'kraeuter': [6, 11, 16, 21, 26].forEach((cx, i) => { const h = 6 + (i % 3) * 2; R(cx, 22 - h, 1, h, G2); R(cx - 1, 22 - h + 1, 1, 2, G1); R(cx + 1, 22 - h + 3, 1, 2, G1); if (big) R(cx, 21 - h, 1, 1, i % 2 ? F : '#ffe14f'); }); break;
    case 'banane': R(15, 6, 3, 16, '#8a6a3a'); R(6, 4, 9, 3, G1); R(18, 3, 9, 3, G1); R(4, 7, 4, 2, G2); R(25, 6, 4, 2, G2); R(10, 9, 5, 2, G2); if (big) { R(18, 9, 2, 6, F); R(20, 10, 2, 6, F); R(22, 11, 2, 5, F); R(18, 15, 6, 1, '#c99700'); } break;
    case 'gluehpilz': [[9, 6], [17, 8], [23, 5]].forEach(([cx, r], i) => { const h = big ? r : Math.round(r * 0.6); R(cx - 1, 22 - h, 2, h, '#e8dcc0'); R(cx - 3, 21 - h, 7, 2, F); R(cx - 2, 20 - h, 5, 1, F); if (big && Math.floor(now() / 500 + i) % 2) R(cx, 20 - h, 1, 1, '#bff7ff'); }); break;
    case 'wunder': R(15, big ? 0 : 6, 2, big ? 22 : 16, '#2e8a2a'); for (let y = big ? 2 : 8; y < 21; y += 4) { R(11, y, 4, 2, G1); R(17, y + 2, 4, 2, G1); } if (big) { R(14, 0, 4, 3, F); [[6, 4], [25, 8], [8, 14], [24, 17]].forEach(([a, c]) => { R(a, c, 1, 1, '#ffffff'); R(a - 1, c, 3, 1, F); R(a, c - 1, 1, 3, F); }); } break;
  }
  if (big && Math.floor(now() / 400) % 2) R(27, 2, 2, 2, '#ffffff');
}
function gardenModal() {
  const G = gardenState(); const k = dkey(); const canOk = G.can !== k;
  const bed = (b, i) => {
    if (i >= G.open) return `<div class="gbed locked"><canvas width="32" height="32" data-gcv="${i}"></canvas><b>🔒 Beet ${i + 1}</b><button class="btn sm" data-gbuy="${i}" ${S.coins < BED_PRICE[i] || i !== G.open ? 'disabled' : ''}>${BED_PRICE[i]} M</button></div>`;
    if (!b) return `<div class="gbed gempty"><canvas width="32" height="32" data-gcv="${i}"></canvas><b>Leeres Beet</b><button class="btn sm pri" data-gplant="${i}">Pflanzen</button></div>`;
    const P = PLANTS[b.seed], pr = plantProg(b); const left = Math.max(0, b.planted + P.days * 864e5 - now()); const hrs = Math.ceil(left / 36e5);
    return `<div class="gbed ${pr.ready ? 'ready' : ''} ${pr.wilted ? 'wilt' : ''}"><canvas width="32" height="32" data-gcv="${i}"></canvas><b>${P.n}</b>
      <div class="gbars"><span title="Wasser">💧<i><i style="width:${Math.round(pr.wF * 100)}%;background:#3fa9ff"></i></i></span><span title="Zeit">⏳<i><i style="width:${Math.round(pr.tF * 100)}%;background:#ffd23f"></i></i></span></div>
      <small>${pr.ready ? '✨ Erntereif!' : pr.wilted ? '🥀 Durstig – gießen!' : `${b.water}/${P.water} 💧 · ${hrs > 24 ? Math.ceil(hrs / 24) + ' Tg.' : hrs + ' Std.'}`}</small>
      ${pr.ready ? `<button class="btn sm warn" data-gharv="${i}">Ernten</button>` : ''}</div>`;
  };
  const seedList = Object.entries(PLANTS).filter(([id]) => G.seeds[id] || PLANTS[id].price);
  const body = openModal('🌱 Pixel-Garten', `<p class="hint" style="margin-top:0">Jede erledigte Quest gießt deinen Garten. Was du pflegst, wächst – im echten Leben und hier.</p>
    <div class="ggrid">${G.beds.map(bed).join('')}</div>
    <button class="btn ${canOk ? 'pri' : ''} bigbtn mt" id="gcan" ${canOk ? '' : 'disabled'}>🚿 ${canOk ? 'Gießkanne (1× täglich)' : 'Heute schon gegossen'}</button>
    <h4 class="sub">Samen <span class="muted" style="font-weight:normal">· antippen zum Pflanzen</span></h4><div class="gseeds">${seedList.map(([id, P]) => { const n = G.seeds[id] || 0; return `<div class="gseed ${n ? 'has' : 'none'}" data-gseedrow="${id}"><canvas width="32" height="32" data-gseedcv="${id}"></canvas><div class="grow"><b>${P.n}</b> <span class="gcount ${n ? '' : 'zero'}">${n ? '×' + n + ' im Beutel' : 'keine da'}</span><br><small>${P.days} ${P.days === 1 ? 'Tag' : 'Tage'} · ${P.water}× gießen · ${P.out.item ? ITEM[P.out.item].name + ' ×' + P.out.n : P.out.coins + ' Münzen'}${P.out.loot ? ' + seltene Beute' : ''}</small></div>${P.price ? `<button class="gbuybtn" data-gseed="${id}" ${S.coins < P.price ? 'disabled' : ''}><small>🛒 KAUFEN</small><b>${P.price} M</b></button>` : ''}</div>`; }).join('')}</div>
    <div id="gpick"></div>`);
  body.querySelectorAll('[data-gcv]').forEach(cv => drawPlant(cv, G.beds[+cv.dataset.gcv] && +cv.dataset.gcv < G.open ? G.beds[+cv.dataset.gcv] : null));
  body.querySelectorAll('[data-gseedcv]').forEach(cv => drawPlant(cv, {seed: cv.dataset.gseedcv, planted: 0, water: 99, last: now()}));
  $('#gcan', body).onclick = () => { if (G.can === k) return; G.can = k; const w = gardenWater(1, 'can'); track('garden', {act: 'water'}); sfx('water'); save(); toast(w ? '💧 Alle Beete gegossen!' : 'Gegossen – aber gerade wächst nichts, das Wasser braucht.'); gardenModal(); };
  body.querySelectorAll('[data-gbuy]').forEach(b => b.onclick = () => { const i = +b.dataset.gbuy; if (S.coins < BED_PRICE[i]) return toast('Nicht genug Münzen.'); S.coins -= BED_PRICE[i]; G.open = i + 1; track('garden', {act: 'bed'}); sfx('coin'); save(); renderTop(); gardenModal(); });
  body.querySelectorAll('[data-gseed]').forEach(b => b.onclick = () => { const id = b.dataset.gseed, P = PLANTS[id]; if (S.coins < P.price) return toast('Nicht genug Münzen.'); S.coins -= P.price; G.seeds[id] = (G.seeds[id] || 0) + 1; track('buy', {name: P.n + '-Samen', price: P.price}); sfx('coin'); save(); renderTop(); toast(`🛒 1× ${P.n}-Samen gekauft (−${P.price} Münzen)`); gardenModal(); });
  const sow = (id, i) => { G.seeds[id]--; G.beds[i] = {seed: id, planted: now(), water: 0, last: now()}; track('garden', {act: 'plant', name: PLANTS[id].n}); sfx('pluck'); save(); toast(`🌱 ${PLANTS[id].n} in Beet ${i + 1} gepflanzt!`); gardenModal(); };
  body.querySelectorAll('[data-gseedrow]').forEach(r => r.onclick = e => { if (e.target.closest('[data-gseed]')) return; const id = r.dataset.gseedrow, P = PLANTS[id];
    if (!(G.seeds[id] > 0)) { sfx('no'); const bb = r.querySelector('[data-gseed]'); if (bb) { bb.classList.remove('nudge'); void bb.offsetWidth; bb.classList.add('nudge'); } return toast(P.price ? (S.coins < P.price ? `Keine ${P.n}-Samen – und für ${P.price} Münzen reicht es gerade nicht.` : `Keine ${P.n}-Samen mehr. Tipp rechts auf <b>🛒 KAUFEN</b>, um welche zu kaufen.`) : `Keine ${P.n}-Samen mehr – die gibt es nur bei der Ernte zurück.`); }
    const free = G.beds.findIndex((b, i) => !b && i < G.open); if (free < 0) { sfx('no'); return toast('Alle Beete sind belegt – ernte erst oder schalte ein neues Beet frei.'); }
    sow(id, free); });
  body.querySelectorAll('[data-gplant]').forEach(b => b.onclick = () => { const i = +b.dataset.gplant; const have = Object.entries(PLANTS).filter(([id]) => G.seeds[id] > 0); const out = $('#gpick');
    out.innerHTML = `<div class="stcard mt"><div class="sthead"><div><b>Was pflanzen in Beet ${i + 1}?</b></div></div>${have.length ? have.map(([id, P]) => `<button class="wadd" data-gsow="${id}" data-bed="${i}"><b>${P.n} (×${G.seeds[id]})</b><small>${P.d}</small></button>`).join('') : '<p class="muted">Du hast keine Samen. Unten bei „Samen“ kannst du mit <b>🛒 KAUFEN</b> welche kaufen.</p>'}</div>`;
    out.querySelectorAll('[data-gsow]').forEach(x => x.onclick = () => sow(x.dataset.gsow, i));
    out.scrollIntoView({behavior: 'smooth', block: 'center'}); });
  body.querySelectorAll('[data-gharv]').forEach(b => b.onclick = () => { const i = +b.dataset.gharv; const bd = G.beds[i]; if (!bd || !plantProg(bd).ready) return; const P = PLANTS[bd.seed]; const o = P.out; let got = [];
    if (o.item) { S.inv[o.item] = (S.inv[o.item] || 0) + o.n; got.push(`${ITEM[o.item].name} ×${o.n}`); }
    if (o.coins) { addCoins(o.coins); got.push(`${o.coins} Münzen`); }
    if (o.loot) { const l = randomLoot(o.loot); if (l) got.push(l); }
    const p = S.pet; if (p && p.stage > 0 && !p.dead) { gainXP(5); p.st.fun = Math.min(100, p.st.fun + (o.fun || 5)); }
    if (upgUse('samenglueck') || Math.random() < 0.5) { G.seeds[bd.seed === 'wunder' ? 'karotte' : bd.seed] = (G.seeds[bd.seed === 'wunder' ? 'karotte' : bd.seed] || 0) + 1; got.push('1 Samen zurück'); }
    G.beds[i] = null; S.stats.harvests = (S.stats.harvests || 0) + 1; track('harvest', {name: P.n}); sfx('fanfare'); save(); renderTop(); toast(`🌾 Ernte: ${got.join(' · ')}`, 3500); gardenModal(); });
  // Erntereife Pflanzen funkeln
  clearInterval(window._gT); window._gT = setInterval(() => { if (!$('.ggrid')) return clearInterval(window._gT); document.querySelectorAll('[data-gcv]').forEach(cv => { const i = +cv.dataset.gcv; if (i < G.open && G.beds[i]) drawPlant(cv, G.beds[i]); }); }, 400);
}
const gardenReady = () => { const G = gardenState(); return G.beds.filter((b, i) => b && i < G.open && plantProg(b).ready).length; };

/* ================= GEHÄUSE-DRUCKE (Pixel-Muster je Gehäuse) ================= */
// Jedes Gehäuse hat ein eigenes Motiv-Thema. Kachel 140×140, zwei Töne (hell + dunkel), verschiedene Größen und Drehungen.
const SP = {
  star: (x, y, r, rot = 0) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90 + rot) * Math.PI / 180, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}Z"/>`; },
  spark: (x, y, r) => `<path d="M${x} ${y - r}Q${x + r * .15} ${y - r * .15} ${x + r} ${y}Q${x + r * .15} ${y + r * .15} ${x} ${y + r}Q${x - r * .15} ${y + r * .15} ${x - r} ${y}Q${x - r * .15} ${y - r * .15} ${x} ${y - r}Z"/>`,
  heart: (x, y, s) => `<path d="M${x} ${y + s * .9}C${x - s * 1.4} ${y - s * .1} ${x - s * .7} ${y - s * 1.2} ${x} ${y - s * .4}C${x + s * .7} ${y - s * 1.2} ${x + s * 1.4} ${y - s * .1} ${x} ${y + s * .9}Z"/>`,
  moon: (x, y, r) => `<path d="M${x} ${y - r}A${r} ${r} 0 1 0 ${x} ${y + r}A${r * .72} ${r} 0 1 1 ${x} ${y - r}Z"/>`,
  planet: (x, y, r, dark) => `<circle cx="${x}" cy="${y}" r="${r}"/><ellipse cx="${x}" cy="${y}" rx="${r * 1.9}" ry="${r * .55}" fill="none" stroke="${dark}" stroke-width="${Math.max(1.5, r * .22)}" transform="rotate(-20 ${x} ${y})"/>`,
  rocket: (x, y, s, dark) => `<g transform="translate(${x} ${y}) rotate(35) scale(${s})"><path d="M0-10C4-6 4 2 3 6H-3C-4 2-4-6 0-10Z"/><path d="M-3 2L-6 7H-3ZM3 2L6 7H3Z" fill="${dark}"/><circle cy="-3" r="1.6" fill="${dark}"/></g>`,
  flower: (x, y, r, dark) => `<g>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * r * .62).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * r * .62).toFixed(1)}" r="${(r * .46).toFixed(1)}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${(r * .34).toFixed(1)}" fill="${dark}"/></g>`,
  leaf: (x, y, s, rot) => `<path transform="rotate(${rot} ${x} ${y})" d="M${x} ${y - s}C${x + s * .7} ${y - s * .4} ${x + s * .7} ${y + s * .4} ${x} ${y + s}C${x - s * .7} ${y + s * .4} ${x - s * .7} ${y - s * .4} ${x} ${y - s}Z"/>`,
  bug: (x, y, r, dark) => `<circle cx="${x}" cy="${y}" r="${r}"/><path d="M${x} ${y - r}V${y + r}" stroke="${dark}" stroke-width="1.2"/><circle cx="${x - r * .45}" cy="${y - r * .2}" r="${r * .2}" fill="${dark}"/><circle cx="${x + r * .45}" cy="${y + r * .3}" r="${r * .2}" fill="${dark}"/><circle cx="${x}" cy="${y - r * 1.05}" r="${r * .38}" fill="${dark}"/>`,
  candy: (x, y, r, dark, rot = 0) => `<g transform="rotate(${rot} ${x} ${y})"><circle cx="${x}" cy="${y}" r="${r}"/><path d="M${x - r} ${y}L${x - r * 2} ${y - r * .8}V${y + r * .8}ZM${x + r} ${y}L${x + r * 2} ${y - r * .8}V${y + r * .8}Z"/><path d="M${x - r * .5} ${y - r * .75}Q${x} ${y} ${x - r * .3} ${y + r * .8}" stroke="${dark}" stroke-width="1.3" fill="none"/></g>`,
  donut: (x, y, r, dark) => `<circle cx="${x}" cy="${y}" r="${r * .72}" fill="none" stroke="currentColor" stroke-width="${r * .56}"/>${[20, 110, 200, 290].map(a => `<rect x="${(x + Math.cos(a * Math.PI / 180) * r * .72 - 1).toFixed(1)}" y="${(y + Math.sin(a * Math.PI / 180) * r * .72 - .5).toFixed(1)}" width="2.4" height="1.2" fill="${dark}" transform="rotate(${a} ${(x + Math.cos(a * Math.PI / 180) * r * .72).toFixed(1)} ${(y + Math.sin(a * Math.PI / 180) * r * .72).toFixed(1)})"/>`).join('')}`,
  cupcake: (x, y, s, dark) => `<path d="M${x - s} ${y}H${x + s}L${x + s * .7} ${y + s * 1.2}H${x - s * .7}Z" fill="${dark}"/><path d="M${x - s * 1.1} ${y}C${x - s * 1.2} ${y - s * 1.1} ${x - s * .2} ${y - s * 1.3} ${x} ${y - s * 1.5}C${x + s * .2} ${y - s * 1.3} ${x + s * 1.2} ${y - s * 1.1} ${x + s * 1.1} ${y}Z"/><circle cx="${x}" cy="${y - s * 1.6}" r="${s * .3}" fill="${dark}"/>`,
  sun: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r * .55}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="${(x - 1.2).toFixed(1)}" y="${(y - r).toFixed(1)}" width="2.4" height="${(r * .3).toFixed(1)}" rx="1.2" transform="rotate(${a} ${x} ${y})"/>`).join('')}`,
  cloud: (x, y, s) => `<path d="M${x - s * 1.4} ${y + s * .5}H${x + s * 1.4}A${s * .55} ${s * .55} 0 0 0 ${x + s * 1.1} ${y - s * .4}A${s * .8} ${s * .8} 0 0 0 ${x - s * .1} ${y - s * .7}A${s * .65} ${s * .65} 0 0 0 ${x - s * 1.2} ${y - s * .1}A${s * .4} ${s * .4} 0 0 0 ${x - s * 1.4} ${y + s * .5}Z"/>`,
  bolt: (x, y, s) => `<path d="M${x + s * .3} ${y - s}L${x - s * .6} ${y + s * .15}H${x - s * .05}L${x - s * .35} ${y + s}L${x + s * .6} ${y - s * .2}H${x + s * .05}Z"/>`,
  smile: (x, y, r, dark) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x - r * .35}" cy="${y - r * .25}" r="${r * .13}" fill="${dark}"/><circle cx="${x + r * .35}" cy="${y - r * .25}" r="${r * .13}" fill="${dark}"/><path d="M${x - r * .45} ${y + r * .15}Q${x} ${y + r * .65} ${x + r * .45} ${y + r * .15}" stroke="${dark}" stroke-width="${r * .14}" fill="none"/>`,
  note: (x, y, s) => `<path d="M${x + s * .4} ${y - s * 1.3}V${y + s * .5}A${s * .55} ${s * .42} -20 1 1 ${x + s * .1} ${y}V${y - s * .9}L${x + s * 1.2} ${y - s * 1.2}V${y - s * .7}L${x + s * .4} ${y - s * .5}Z"/>`,
  fish: (x, y, s, dark) => `<path d="M${x - s} ${y}C${x - s * .4} ${y - s * .8} ${x + s * .6} ${y - s * .6} ${x + s} ${y}C${x + s * .6} ${y + s * .6} ${x - s * .4} ${y + s * .8} ${x - s} ${y}ZM${x + s * .9} ${y}L${x + s * 1.6} ${y - s * .6}V${y + s * .6}Z"/><circle cx="${x - s * .45}" cy="${y - s * .1}" r="${s * .14}" fill="${dark}"/>`,
  bubble: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .22}"/>`,
  wave: (x, y, w) => `<path d="M${x} ${y}q${w / 4} -${w / 5} ${w / 2} 0t${w / 2} 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  gem: (x, y, s, dark) => `<path d="M${x - s} ${y - s * .3}L${x - s * .5} ${y - s}H${x + s * .5}L${x + s} ${y - s * .3}L${x} ${y + s}Z"/><path d="M${x - s} ${y - s * .3}H${x + s}M${x - s * .5} ${y - s}L${x} ${y + s}L${x + s * .5} ${y - s}" stroke="${dark}" stroke-width="1" fill="none"/>`,
  crown: (x, y, s, dark) => `<path d="M${x - s} ${y + s * .6}V${y - s * .4}L${x - s * .5} ${y + s * .1}L${x} ${y - s * .8}L${x + s * .5} ${y + s * .1}L${x + s} ${y - s * .4}V${y + s * .6}Z"/><circle cx="${x}" cy="${y + s * .2}" r="${s * .18}" fill="${dark}"/>`,
  pixel: (x, y, s, dark) => { const m = ['0110', '1111', '1011', '1111', '1001']; let o = ''; m.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') o += `<rect x="${x + i * s}" y="${y + j * s}" width="${s}" height="${s}"/>`; })); return o + `<rect x="${x + s}" y="${y + s}" width="${s * .6}" height="${s * .6}" fill="${dark}"/><rect x="${x + s * 2.4}" y="${y + s}" width="${s * .6}" height="${s * .6}" fill="${dark}"/>`; },
  dot: (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`,
  swirl: (x, y, r) => `<path d="M${x} ${y}m0 0a${r * .2} ${r * .2} 0 1 1 ${r * .4} 0a${r * .4} ${r * .4} 0 1 1 -${r * .8} 0a${r * .6} ${r * .6} 0 1 1 ${r * 1.2} 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
};
// Themen: Liste aus [Motiv, x, y, Größe, Extra, Ton(0 = hell, 1 = dunkel)]
const SHELL_THEMES = {
  space: {n: 'Weltall', m: [['planet', 24, 26, 8], ['star', 70, 18, 7, 10], ['moon', 112, 40, 9], ['rocket', 52, 70, 1.6], ['spark', 100, 88, 6], ['star', 18, 92, 5, 30, 1], ['planet', 120, 118, 6], ['dot', 88, 60, 2], ['dot', 40, 112, 2.5, 0, 1], ['spark', 64, 126, 4, 0, 1], ['star', 132, 72, 4], ['dot', 8, 54, 1.8], ['moon', 78, 104, 5, 0, 1]]},
  garden: {n: 'Garten', m: [['flower', 22, 24, 10], ['leaf', 58, 16, 7, 30, 1], ['bug', 96, 28, 6], ['flower', 124, 70, 8], ['leaf', 70, 60, 8, -40], ['flower', 36, 84, 7], ['leaf', 104, 104, 7, 60, 1], ['bug', 20, 124, 5], ['flower', 76, 120, 9], ['dot', 52, 44, 2], ['dot', 128, 18, 2, 0, 1], ['spark', 100, 64, 4]]},
  sweets: {n: 'Süßes', m: [['candy', 24, 22, 6, 0, 0, -20], ['donut', 84, 24, 10], ['heart', 124, 52, 6], ['cupcake', 40, 80, 8], ['heart', 18, 112, 5, 0, 1], ['candy', 96, 92, 5, 0, 0, 30], ['donut', 128, 124, 7], ['heart', 70, 52, 4], ['dot', 64, 120, 2.5], ['dot', 110, 10, 2, 0, 1], ['spark', 8, 64, 4]]},
  sunny: {n: 'Sonnig', m: [['sun', 24, 24, 13], ['cloud', 88, 24, 9], ['bolt', 128, 60, 9], ['smile', 60, 72, 9], ['cloud', 22, 98, 7], ['sun', 108, 112, 9], ['bolt', 60, 124, 6, 0, 1], ['dot', 46, 40, 2], ['smile', 130, 18, 5, 0, 1], ['spark', 90, 76, 4]]},
  ocean: {n: 'Ozean', m: [['fish', 26, 24, 8], ['bubble', 72, 16, 5], ['wave', 92, 44, 28], ['fish', 104, 78, 6], ['bubble', 40, 66, 7], ['wave', 10, 100, 26], ['bubble', 124, 120, 4], ['fish', 66, 116, 7], ['dot', 128, 30, 2], ['bubble', 14, 50, 3]]},
  retro: {n: 'Retro', m: [['pixel', 14, 14, 3], ['note', 76, 26, 8], ['swirl', 116, 22, 12], ['pixel', 92, 72, 2.6], ['note', 30, 82, 6], ['bolt', 64, 68, 6, 0, 1], ['swirl', 26, 124, 9], ['pixel', 112, 108, 2.2], ['dot', 56, 112, 2], ['note', 128, 64, 5, 0, 1]]},
  night: {n: 'Nacht', m: [['moon', 24, 26, 10], ['star', 70, 14, 5, 15], ['spark', 106, 34, 7], ['star', 46, 72, 6, 0, 1], ['cloud', 104, 84, 9], ['star', 16, 104, 4], ['spark', 70, 118, 5], ['dot', 128, 124, 2], ['dot', 88, 54, 1.8], ['star', 130, 66, 4, 40]]},
  royal: {n: 'Royal', m: [['crown', 24, 26, 9], ['gem', 78, 22, 7], ['spark', 118, 30, 6], ['gem', 48, 76, 6, 0, 1], ['crown', 108, 84, 7], ['spark', 18, 106, 5], ['gem', 76, 120, 6], ['dot', 130, 120, 2], ['star', 136, 62, 4]]},
  clear: {n: 'Klar', m: [['bubble', 24, 24, 7], ['spark', 76, 20, 6], ['bubble', 116, 56, 9], ['dot', 52, 66, 2.5], ['spark', 28, 100, 5], ['bubble', 90, 110, 6], ['dot', 130, 12, 2]]},
};
const SHELL_THEME_OF = {sh_lila: 'space', sh_mint: 'garden', sh_rosa: 'sweets', sh_gelb: 'sunny', sh_blau: 'ocean', sh_grau: 'retro', sh_schwarz: 'night', sh_clear: 'clear', sh_gold: 'royal'};
const _printCache = {};
function shellPrint(shellId) {
  /* v3.220: Muster ist eine Option (Standard: aus = neutrales Gehäuse). S.settings.shellPrint: 'none' | 'auto' (passend zum Gehäuse) | Themen-Schlüssel */
  const pick = (typeof S !== 'undefined' && S && S.settings && S.settings.shellPrint) || 'none'; if (pick === 'none' || (pick !== 'auto' && !SHELL_THEMES[pick])) return 'none';
  const th = shellPrintAuto(pick, shellId); return shellPrintTheme(th);
}
/** v3.257: welches Thema „Passend“ für ein Gehäuse ergibt */
function shellPrintAuto(pick, shellId) { return pick !== 'auto' ? pick : SHELL_THEME_OF[shellId] || (typeof SHELL_THEME_OF_NEW !== 'undefined' && SHELL_THEME_OF_NEW[shellId]) || 'space'; }
/** v3.257: Muster eines Themas als CSS-Hintergrund – auch für die Vorschau-Kacheln in „Gerät & Design“ */
function shellPrintTheme(th) {
  if (!SHELL_THEMES[th]) return 'none'; if (_printCache[th]) return _printCache[th];
  const light = '#ffffff', dark = 'rgba(30,10,60,.55)';
  const body = SHELL_THEMES[th].m.map(([k, x, y, s, a = 0, tone = 0, rot]) => { const col = tone ? dark : light; const f = SP[k]; const inner = ['planet', 'rocket', 'flower', 'bug', 'donut', 'cupcake', 'smile', 'fish', 'gem', 'crown', 'pixel'].includes(k) ? f(x, y, s, tone ? light : 'rgba(30,10,60,.45)') : k === 'candy' ? f(x, y, s, tone ? light : 'rgba(30,10,60,.45)', rot || 0) : k === 'leaf' ? f(x, y, s, a) : k === 'star' ? f(x, y, s, a) : f(x, y, s); return `<g fill="${col}" color="${col}">${inner}</g>`; }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140">${body}</svg>`;
  return (_printCache[th] = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
}

