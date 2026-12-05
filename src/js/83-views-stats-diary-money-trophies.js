/* ================= STATISTIK & VERLAUF ================= */
function evDetail(e) {
  const c = e.cat && CAT[e.cat]; const parts = [];
  if (e.name) parts.push('„' + esc(e.name) + '“'); if (c) parts.push(c.short); if (e.rank) parts.push('Rang ' + e.rank); if (e.xp) parts.push('+' + e.xp + ' XP'); if (e.coins) parts.push('+' + e.coins + ' M');
  if (e.item) parts.push(esc((ITEM[e.item] || {}).name || e.item)); if (e.foe) parts.push(esc(e.foe)); if (e.dmg) parts.push('−' + e.dmg + ' HP'); if (e.clean) parts.push(e.clean + ' Clean-Tage'); if (e.cause) parts.push(esc(e.cause)); if (e.stage) parts.push('Stufe ' + e.stage);
  if (e.energy) parts.push('Energie: ' + ({low: 'wenig', normal: 'normal', high: 'volle Power'}[e.energy])); if (e.mood) parts.push('Stimmung: ' + esc(e.mood)); if (e.amount) parts.push((e.t2 === 'in' ? '+' : '−') + fmtEUR(e.amount)); if (e.min) parts.push(e.min + ' Min'); if (e.score !== undefined) parts.push(e.score + ' Punkte'); if (e.cost) parts.push(e.cost + ' M'); if (e.why) parts.push(esc(e.why)); if (e.low) parts.push('Mut-Bonus');
  return parts.length ? '<span class="muted">· ' + parts.join(' · ') + '</span>' : '';
}
function csvEsc(v) { v = String(v ?? ''); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function eventsCSV() { const keys = ['name', 'cat', 'proj', 'rank', 'xp', 'coins', 'item', 'foe', 'dmg', 'energy', 'mood', 'amount', 'min', 'score', 'cause', 'stage']; return ['Datum;Uhrzeit;Typ;Bereich;' + keys.join(';'), ...S.events.map(e => { const t = new Date(e.t); return [e.d, pad(t.getHours()) + ':' + pad(t.getMinutes()), EV_NAMES[e.k] || e.k, EV_GROUP(e.k), ...keys.map(k => k === 'cat' && e.cat ? CAT[e.cat].short : e[k])].map(csvEsc).join(';'); })].join('\n'); }
function dailyCSV() {
  const days = [...new Set(S.events.map(e => e.d))].sort();
  return ['Datum;Quests;XP;Münzen;Pflege-Aktionen;Minispiele;Widerstanden;Stimmung;Energie;Ausgaben €;Einnahmen €', ...days.map(d => { const de = S.events.filter(e => e.d === d); const m = S.moods[d], c = S.checkin[d]; const mo = S.money.filter(x => x.d === d);
    return [d, questEvents().filter(e => e.d === d).length, de.reduce((a, e) => a + (e.xp || 0), 0), de.reduce((a, e) => a + (e.coins || 0), 0), de.filter(e => EV_GROUP(e.k) === 'Pflege').length, de.filter(e => e.k === 'game').length, de.filter(e => e.k === 'resist').length, m ? MOODS[m.m][0] : '', c ? c.energy : '', mo.filter(x => x.t === 'out').reduce((a, x) => a + x.a, 0).toFixed(2).replace('.', ','), mo.filter(x => x.t === 'in').reduce((a, x) => a + x.a, 0).toFixed(2).replace('.', ',')].map(csvEsc).join(';'); })].join('\n');
}

/* ================= KALENDER ================= */

/* ================= TAGEBUCH ================= */
/* ================= GELD ================= */
let monMonth = null;
function fixedApply(manual) { // Fixkosten in den laufenden Monat übernehmen (automatisch oder per Knopf)
  S.fixed = S.fixed || []; S.fixedApplied = S.fixedApplied || {}; const cm = dkey().slice(0, 7); if (!S.fixed.length || S.fixedApplied[cm]) return 0; if (!manual && S.fixedAuto === false) return 0;
  S.fixed.forEach(f => { S.money.push({id: uid(), d: cm + '-01', a: f.a, t: f.t, c: f.c, n: f.n, fixed: true, fid: f.id}); }); S.fixedApplied[cm] = true; track('money', {fixed: S.fixed.length});
  save(); if (!manual) setTimeout(() => toast(`📌 Fixkosten für ${['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][+cm.slice(5) - 1]} automatisch eingetragen.`), 1200); else { sfx('coin'); toast('Fixkosten übernommen.'); } return S.fixed.length;
}
/* v3.256: Sparziel-Bonus nur für echte Ziele – vorher ließ sich mit „Ziel 1 €, 1 € einzahlen“ beliebig oft +50 Münzen holen.
   Bedingungen: Ziel mindestens GOAL_MIN €, nicht am selben Tag angelegt (alte Ziele ohne Datum zählen als alt), höchstens ein Bonus pro Tag. */
const GOAL_BONUS = 50, GOAL_MIN = 20;
function goalBonusOk(g) { const k = dkey(); return +g.t >= GOAL_MIN && (!g.c || g.c < k) && S.goalBonusDay !== k; }
function moneyModal(tab = 'log') {
  if (!moneyOk(() => moneyModal(tab))) return;
  fixedApply();
  if (!monMonth) monMonth = dkey().slice(0, 7); const mk = monMonth; const [yy, mm] = mk.split('-').map(Number);
  const monthE = S.money.filter(e => e.d.startsWith(mk)); const out = monthE.filter(e => e.t === 'out').reduce((a, e) => a + e.a, 0), inc = monthE.filter(e => e.t === 'in').reduce((a, e) => a + e.a, 0);
  const addictSaved = S.foes.filter(f => f.addict && f.cost).reduce((a, f) => a + f.cost * addictTotal(f), 0);
  let h = `<div class="seg" style="margin-bottom:10px">${[['log', 'Einträge'], ['fixed', 'Fix'], ['budget', 'Budget'], ['hort', 'Hort'], ['exp', 'Export']].map(([id, n]) => `<button data-mt="${id}" class="${tab === id ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (tab === 'log' || tab === 'budget') h += `<div class="row" style="justify-content:space-between"><button class="btn sm" id="mprev">◀</button><b class="px" style="font-size:9px">${MONTHS[mm - 1]} ${yy}</b><button class="btn sm" id="mnext">▶</button></div><div class="kpis mt"><div><b style="color:#c92020">−${fmtEUR(out)}</b><small>Ausgaben</small></div><div><b style="color:#1f8a2a">+${fmtEUR(inc)}</b><small>Einnahmen</small></div><div><b>${fmtEUR(inc - out)}</b><small>Bilanz</small></div></div>`;
  if (tab === 'log') h += `<div class="panel" style="margin:10px 0"><div class="seg" id="mtype"><button data-mty="out" class="on">Ausgabe</button><button data-mty="in">Einnahme</button></div><div class="row"><div class="field grow"><label>Betrag €</label><input id="ma" inputmode="decimal"></div><div class="field grow"><label>Kategorie</label><select id="mc">${OUT_CATS.map(c => `<option>${c}</option>`).join('')}</select></div></div><div class="field"><label>Notiz</label><input id="mn" placeholder="z. B. Rewe"></div><button class="btn pri" id="madd">Eintragen</button>
     ${(() => { const freq = {}; S.money.forEach(e => { const key = e.t + '|' + e.c + '|' + e.a + '|' + (e.n || ''); freq[key] = (freq[key] || 0) + 1; }); const top = Object.entries(freq).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 4); return top.length ? `<div class="chips mt" style="flex-wrap:wrap">${top.map(([key]) => { const [t, c, a, n] = key.split('|'); return `<button class="chip" data-mrep="${esc(key)}">${t === 'out' ? '−' : '+'}${fmtEUR(+a)} ${esc(n || c)}</button>`; }).join('')}</div>` : ''; })()}</div>
     ${monthE.slice().reverse().map(e => `<div class="item"><span>${e.d.slice(8)}.</span><span class="grow">${esc(e.c || '')}${e.n ? ' · ' + esc(e.n) : ''}${e.fixed ? ' <span class="tag">fix</span>' : ''}</span><b style="color:${e.t === 'out' ? '#c92020' : '#1f8a2a'}">${e.t === 'out' ? '−' : '+'}${fmtEUR(e.a)}</b><button class="btn sm" data-mdel="${e.id}">X</button></div>`).join('') || '<p class="muted">Noch keine Einträge in diesem Monat.</p>'}`;
  if (tab === 'fixed') { const cm = dkey().slice(0, 7), done = S.fixedApplied[cm], auto = S.fixedAuto !== false;
    h += `<button class="switchrow ${auto ? 'on' : ''}" id="fauto"><span class="sw"><i></i></span><span class="grow"><b>JEDEN MONAT AUTOMATISCH</b><small>${auto ? 'Am Monatsanfang werden alle Fixkosten von selbst eingetragen.' : 'Aus – du übernimmst sie selbst mit dem Knopf unten.'}</small></span></button>
     <p class="hint">Einmal eintragen – danach nur noch den Betrag ändern, wenn sich etwas ändert (z. B. Strom-Abschlag). Eine Änderung gilt auch für den laufenden Monat.</p>${S.fixed.map(f => `<div class="item fixrow"><span class="grow">${esc(f.n)}<br><small class="muted">${esc(f.c)} · ${f.t === 'out' ? 'Ausgabe' : 'Einnahme'}</small></span><span class="famtw"><input class="famt" inputmode="decimal" data-fa="${f.id}" value="${f.a % 1 ? f.a.toFixed(2).replace('.', ',') : f.a}"><small>€</small></span><button class="btn sm" data-fdel="${f.id}">X</button></div>`).join('') || '<p class="muted">Noch keine Fixkosten.</p>'}
     ${S.fixed.length ? `<button class="btn sec mt" id="fapply" ${done ? 'disabled' : ''}>${done ? '✓ Diesen Monat schon übernommen' : 'Jetzt in diesen Monat übernehmen'}</button>` : ''}
     <div class="panel" style="margin:10px 0 0"><div class="row"><div class="field grow"><label>Name</label><input id="fn" placeholder="z. B. Miete"></div><div class="field" style="width:100px"><label>Betrag €</label><input id="fa" inputmode="decimal"></div></div><div class="row"><select id="ft" style="width:120px"><option value="out">Ausgabe</option><option value="in">Einnahme</option></select><select id="fc">${[...OUT_CATS, ...IN_CATS].map(c => `<option>${c}</option>`).join('')}</select></div><button class="btn pri mt" id="fadd">+ Fixkosten</button></div>`; }
  if (tab === 'budget') { const by = {}; monthE.filter(e => e.t === 'out').forEach(e => by[e.c || 'Sonstiges'] = (by[e.c || 'Sonstiges'] || 0) + e.a);
    h += `<p class="hint">Lege pro Kategorie ein Monatsbudget fest.</p>${OUT_CATS.map(c => { const b = S.budgets[c] || 0, sp = by[c] || 0; if (!b && !sp) return ''; const r = b ? sp / b : 0; return `<div class="budget"><div class="row"><span class="grow">${c}</span><span>${fmtEUR(sp)}${b ? ' / ' + fmtEUR(b) : ''}</span></div><div class="tb"><b style="width:${Math.min(100, r * 100)}%;background:${r > 1 ? '#ff3d3d' : r > .8 ? '#ffcf3f' : '#3fbf55'}"></b></div></div>`; }).join('')}
     <div class="panel" style="margin:10px 0 0"><div class="row"><select id="bc">${OUT_CATS.map(c => `<option>${c}</option>`).join('')}</select><input id="ba" inputmode="decimal" placeholder="€ / Monat" style="width:110px"></div><button class="btn pri mt" id="bsave">Budget festlegen</button></div>`; }
  if (tab === 'hort') h += `<p class="hint">Sparziele als Schatzhort. Jede Einzahlung lässt den Schatz wachsen.</p>${addictSaved ? `<div class="banner" style="margin:0 0 10px">${ic('coin', ['#fff', '#fff', '#ffcf3f'], 36)}<div>Durch Suchtfrei-Tage gespart: <b>${fmtEUR(addictSaved)}</b></div></div>` : ''}${S.goals.map(g => `<div class="panel" style="margin:0 0 8px"><h3><span>${esc(g.n)}</span><button class="btn sm" data-gdel="${g.id}">X</button></h3><div class="row">${ic('chest', ['#c98a4a', '#ffcf3f', '#ff3d3d'], 40)}<div class="grow"><div class="xpbar"><b style="width:${Math.min(100, g.s / g.t * 100)}%"></b></div>${fmtEUR(g.s)} von ${fmtEUR(g.t)} · ${Math.round(g.s / g.t * 100)} %</div></div>${btnRow(`<input inputmode="decimal" placeholder="€" style="width:90px" id="gin_${g.id}"><button class="btn sm ok" data-gin="${g.id}">+ Einzahlen</button>`)}</div>`).join('')}<div class="row"><div class="field grow"><label>Neues Sparziel</label><input id="gn" placeholder="z. B. Neues Handy"></div><div class="field" style="width:110px"><label>Betrag €</label><input id="gt" inputmode="decimal"></div></div><button class="btn pri" id="gadd">+ Sparziel</button>`;
  if (tab === 'exp') h += moneyExportHTML(yy, mk);
  const body = openModal('Geld & Schatzhort', h); readable(body);
  if (tab === 'exp') bindMoneyExport(body, yy, mk);
  const on = (s, f) => { const e = $(s, body); if (e) e.onclick = f; };
  body.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => moneyModal(b.dataset.mt));
  on('#mprev', () => { const d = new Date(yy, mm - 2, 1); monMonth = fmtD(d).slice(0, 7); moneyModal(tab); }); on('#mnext', () => { const d = new Date(yy, mm, 1); monMonth = fmtD(d).slice(0, 7); moneyModal(tab); });
  let mty = 'out'; body.querySelectorAll('[data-mty]').forEach(b => b.onclick = () => { mty = b.dataset.mty; body.querySelectorAll('[data-mty]').forEach(x => x.classList.toggle('on', x === b)); $('#mc').innerHTML = (mty === 'out' ? OUT_CATS : IN_CATS).map(c => `<option>${c}</option>`).join(''); });
  const addMoney = (t, a, c, n, fixed) => { const d = mk === dkey().slice(0, 7) ? dkey() : mk + '-01'; S.money.push({id: uid(), d, a, t, c, n, fixed}); track('money', {amount: a, t2: t, name: n || c}); if (S.money.filter(e => e.d === dkey()).length === 1) { gainXP(3); addCoins(3); } };
  on('#madd', () => { const a = numIn($('#ma').value); if (!a) return toast('Betrag fehlt.'); addMoney(mty, a, $('#mc').value, $('#mn').value); sfx('coin'); checkAch(); save(); moneyModal('log'); });
  body.querySelectorAll('[data-mrep]').forEach(b => b.onclick = () => { const [t, c, a, n] = b.dataset.mrep.split('|'); addMoney(t, +a, c, n); sfx('coin'); save(); moneyModal('log'); });
  body.querySelectorAll('[data-mdel]').forEach(b => b.onclick = () => { if (!b.dataset.sure) return sureBox(b, 'Diesen Eintrag löschen? Er landet im Papierkorb.', 'Löschen'); const m = S.money.find(e => e.id === b.dataset.mdel); if (m) trashPut('money', (m.n || m.c || 'Eintrag') + ' · ' + fmtEUR(m.a || 0), m, m.d ? deDate(m.d) : ''); S.money = S.money.filter(e => e.id !== b.dataset.mdel); save(); moneyModal('log'); });
  on('#fadd', () => { const n = $('#fn').value.trim(), a = numIn($('#fa').value); if (!n || !a) return toast('Name und Betrag angeben.'); S.fixed.push({id: uid(), n, a, t: $('#ft').value, c: $('#fc').value}); save(); moneyModal('fixed'); });
  body.querySelectorAll('[data-fdel]').forEach(b => b.onclick = () => { const x = S.fixed.find(y => y.id === b.dataset.fdel); if (!x) return; if (!b.dataset.sure) return sureBox(b, `Fixkosten <b>${esc(x.n)}</b> löschen? Sie landen im Papierkorb.`, 'Ja, löschen'); trashPut('fixed', x.n, x, x.c || ''); S.fixed = S.fixed.filter(y => y.id !== x.id); save(); moneyModal('fixed'); });
  on('#fapply', () => { fixedApply(true); moneyModal('log'); });
  on('#fauto', () => { S.fixedAuto = S.fixedAuto === false; sfx('sel'); if (S.fixedAuto) fixedApply(); save(); moneyModal('fixed'); });
  body.querySelectorAll('[data-fa]').forEach(inp => inp.onchange = () => { const f = S.fixed.find(x => x.id === inp.dataset.fa); const a = numIn(inp.value); if (!f || !a) { toast('Bitte einen Betrag eingeben.'); return; } const old = f.a; f.a = a; const cm = dkey().slice(0, 7);
    const e = S.money.find(x => x.fixed && x.d.slice(0, 7) === cm && (x.fid === f.id || (!x.fid && x.n === f.n && x.a === old))); if (e) e.a = a; save(); toast(`${esc(f.n)}: ${fmtEUR(a)} – gilt ab sofort${e ? ' (auch diesen Monat)' : ''}.`); });
  on('#bsave', () => { const a = numIn($('#ba').value); const c = $('#bc').value; if (a) S.budgets[c] = a; else delete S.budgets[c]; save(); moneyModal('budget'); });
  on('#gadd', () => { const n = $('#gn').value.trim(), t = numIn($('#gt').value); if (!n || !t) return toast('Name und Betrag angeben.'); S.goals.push({id: uid(), n, t, s: 0, c: dkey()}); save(); moneyModal('hort'); });
  body.querySelectorAll('[data-gin]').forEach(b => b.onclick = () => { const g = S.goals.find(x => x.id === b.dataset.gin); const v = numIn($('#gin_' + g.id).value); if (!v) return; g.s += v; track('goal', {name: g.n, amount: v}); sfx('coin'); if (g.s >= g.t && !g.done) { g.done = true; if (goalBonusOk(g)) { S.goalBonusDay = dkey(); addCoins(GOAL_BONUS); toast(`<b>SPARZIEL ERREICHT!</b> +${GOAL_BONUS} Münzen`); } else toast('<b>SPARZIEL ERREICHT!</b> Glückwunsch!'); sfx('chest'); } save(); moneyModal('hort'); });
  body.querySelectorAll('[data-gdel]').forEach(b => b.onclick = () => { const g = S.goals.find(x => x.id === b.dataset.gdel); if (!g) return; if (!b.dataset.sure) return sureBox(b, `Sparziel <b>${esc(g.n || g.name || '')}</b> löschen? Es landet mit seinem Stand im Papierkorb.`, 'Ja, löschen'); trashPut('goal', g.n || g.name || 'Sparziel', g); S.goals = S.goals.filter(x => x.id !== g.id); save(); moneyModal('hort'); });
  { const mb = $('#mbody'); if (mb) mb.classList.add('moneyw'); }   // v3.318: vorher Wrapper in 74-patches
}

/* ================= ERFOLGE, STORY, RECAP, HOTEL, FRIEDHOF ================= */
function checkAch() { ACHIEVEMENTS.forEach(([id, n, d, f]) => { if (!S.ach[id]) { let ok = false; try { ok = f(S); } catch (e) { logErr('83:71', e); } if (ok) { S.ach[id] = dkey(); addCoins(25); track('ach', {name: n}); setTimeout(() => { sfx('chest'); toast(`<b>ERFOLG!</b> ${n} · +25 Münzen`, 3200); }, 700); } } }); }
function achModal() { achHall(); }
function storyModal() { storyBook(); }
function recapModal() { weekReview(true); } // früherer Wochen-Recap ist jetzt Teil des Wochenrückblicks
function hotelModal() {
  if (S.trip && S.pet && !S.pet.dead) { sfx('no'); return toast(`✈️ ${esc(S.pet.name || 'Dein Pixelmonster')} ist gerade auf Ausflug – das geht wieder, wenn es zurück ist.`); }
  const p = S.pet;
  const body = openModal('Pixelmonster-Hotel', `<div class="scenebox" id="hotscene"></div><p class="hint">Im Hotel ist die Zeit eingefroren – Pixelmonster hier werden nicht hungrig. Tipp aufs Fenster oder tausch unten.</p>${S.hotel.map((h, i) => `<div class="grave" id="hrow${i}">${icPet(h, 56)}<div class="grow"><b>${esc(h.name)}</b><br>${STAGE_NAMES[h.stage]} · ${LINES[h.line].elem}</div><button class="btn sm ok" data-swap="${i}">Tauschen</button></div>`).join('') || '<p class="muted">Das Hotel ist leer.</p>'}
   ${p && !p.dead && p.stage > 0 ? `<button class="btn sec mt" id="checkin">${esc(p.name)} einchecken & neues Ei holen (50 M)</button>` : ''}`);
  { const [c, rects] = hotelScene(S.hotel); $('#hotscene', body).appendChild(c); sceneHit(c, rects, i => flashRow($('#hrow' + i, body))); }
  body.querySelectorAll('[data-swap]').forEach(b => b.onclick = () => { const i = +b.dataset.swap; const other = S.hotel[i]; if (p && !p.dead && p.stage > 0) S.hotel[i] = p; else S.hotel.splice(i, 1); other.lastTick = now(); S.pet = other; sfx('ok'); save(); closeModal(); S.ui.tab = 'pet'; renderTop(); renderView(); });
  const ci = $('#checkin', body); if (ci) ci.onclick = () => { if (S.coins < 50) return toast('50 Münzen nötig.'); S.coins -= 50; S.hotel.push(p); S.pet = null; closeModal(); eggModal(); };
}
function graveyardModal() {
  const cost = g => 50 + g.stage * 40;
  const body = openModal('Friedhof', `<div class="scenebox night" id="gravescene"></div><p class="hint">Hier ruhen deine Pixelmonster. Tipp auf einen Grabstein. Für Münzen oder eine Phönix-Feder kannst du sie zurückholen – dein aktuelles Pixelmonster zieht dann ins Hotel.</p>${S.graves.slice().reverse().map((g, ri) => { const i = S.graves.length - 1 - ri; return `<div class="grave" id="grow${i}">${ic('grave', ['#b0b0c0', '#3fb950'], 40)}${icPet(g, 48, 'sad')}<div class="grow"><b>${esc(g.name)}</b><br><span class="muted">${STAGE_NAMES[g.stage]} · ${esc(g.cause)} · ${new Date(g.died).toLocaleDateString('de-DE')}</span></div><div style="display:flex;flex-direction:column;gap:4px"><button class="btn sm ok" data-rev="${i}">${cost(g)} M</button>${S.inv.phoenix ? `<button class="btn sm warn" data-revf="${i}">Feder</button>` : ''}</div></div>`; }).join('') || '<p class="muted">Noch niemand. Möge es so bleiben.</p>'}`);
  const revive = (i, feather) => {
    const g = S.graves[i]; const c = cost(g);
    if (feather) S.inv.phoenix--; else { if (S.coins < c) { sfx('no'); return toast('Nicht genug Münzen.'); } S.coins -= c; }
    S.graves.splice(i, 1); const cur = S.pet; if (cur && !cur.dead && cur.stage > 0) S.hotel.push(cur);
    Object.assign(g, {dead: false, cause: '', sick: false, poops: [], dirt: [], lastTick: now(), frozenUntil: 0, fakeCall: false}); g.st = {hunger: 60, fun: 60, hygiene: 80, energy: 70, health: 60, discipline: g.st ? g.st.discipline : 20};
    S.pet = g; S.stats.revives++; track('revive', {pet: g.name}); sfx('evolve'); toast(`<b>${esc(g.name)}</b> ist zurück!`); checkAch(); save(); closeModal(); S.ui.tab = 'pet'; renderTop(); renderView(); bgMusic();
  };
  { const list = S.graves.map((g, i) => ({g, i})).reverse(); const [c, rects] = graveScene(list); $('#gravescene', body).appendChild(c); sceneHit(c, rects, j => flashRow($('#grow' + list[j].i, body))); }
  body.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => revive(+b.dataset.rev, false)); body.querySelectorAll('[data-revf]').forEach(b => b.onclick = () => revive(+b.dataset.revf, true));
}
// helpModal: siehe p5t.js

