/* ================= VIEW: ARENA ================= */
function viewArena() {
  creditAddicts();
  const addicts = S.foes.filter(f => f.addict), habitsF = S.foes.filter(f => !f.addict);
  let h = tutor('arena') + `<div class="panel arenahead"><div class="grow"><b class="px" style="font-size:11px">ARENA</b><br><span class="muted">Schlechte Gewohnheiten werden zu Gegnern. Quests und Widerstand sind deine Waffen.</span></div><button class="btn bad sos" id="sos">SOS</button></div>` + arenaRing();
  const sec = (cc, icon, title, sub, right, body, cls) => `<div class="catsec arsec ${cls || ''}" style="--cc:${cc}"><div class="cathead"><span class="qxic">${icon}</span><span class="grow"><b>${title}</b><small>${sub}</small></span>${right || ''}</div><div class="catbody">${body}</div></div>`;
  const addB = addicts.length ? addicts.map(f => { const tot = addictTotal(f), run = Math.max(0, kDays(f.runStart, dkey())), tg = addictTarget(f), prevT = (f.tier || 0) ? ADDICT_TIERS[Math.min(f.tier - 1, ADDICT_TIERS.length - 1)] : 0; const saved = (f.cost || 0) * tot; const best = Math.max(f.bestRun || 0, run);
    return `<div class="foecard adcard" data-foe-open="${f.id}"><div class="fstage">${icFoe(f.look, 64)}</div><div class="grow"><b>${esc(f.name)}</b><div class="adrun"><span class="adn">${run}</span><span>${run === 1 ? 'Tag' : 'Tage'} frei</span>${run && run >= best ? '<span class="adrec">REKORD</span>' : ''}</div><div class="xpbar adbar"><b style="width:${Math.round(clamp((tot - prevT) / (tg - prevT), 0, 1) * 100)}%"></b></div><small>Gesamt ${tot} · Rekord ${best} · nächste Stufe ${tg}${saved ? ' · ' + fmtEUR(saved) + ' gespart' : ''}${f.perDay ? ' · ' + Math.round(f.perDay * tot) + ' ' + esc(f.unit) + ' vermieden' : ''}</small></div></div>`; }).join('') : arWanted(true, 'Rauchen, Alkohol, Zucker, Vapen, Energy-Drinks, Glücksspiel … Wähle nur, was zu dir passt – auch gar nichts ist okay.');
  h += sec('#58d26b', ic('chainbreak', ['#c9f2c2', '#58d26b', '#ffd23f'], 26), 'SUCHT-MONSTER', 'Jeder Tag ohne zählt automatisch', '<button class="btn sm" data-addfoe="addict">＋</button>', addB, 'adsec');
  const habB = habitsF.length ? `<div class="foegrid">${habitsF.map(f => { const c = CAT[f.cat]; const hit = f.lastHit === dkey(); const pct = Math.round(f.hp / f.maxHp * 100);
    return `<div class="foetile ${f.defeated ? 'won' : ''}" style="--fc:${c ? c.col : '#888'}"><div data-foe-open="${f.id}"><div class="fstage">${icFoe(f.look, 72, f.defeated)}</div><b>${esc(f.name)}${f.lvl > 1 ? ' <span class="flv">Lv.' + f.lvl + '</span>' : ''}</b><small>${c ? c.short + '-Quests machen Extraschaden' : ''}</small>${foeTactic(f)}<div class="hpbar"><b style="width:${pct}%" class="${pct < 30 ? 'low' : ''}"></b><span>${f.defeated ? 'BESIEGT!' : f.hp + ' / ' + f.maxHp + ' HP'}</span></div></div>${f.defeated ? `<button class="btn sm sec" data-rematch="${f.id}">Revanche (stärker)</button>` : `<div class="row" style="gap:4px"><button class="btn sm ok grow resbtn ${hit ? 'hit' : ''}" data-resist="${f.id}" data-tip="${hit ? 'Heute widerstanden. Verklickt? Nochmal tippen nimmt es zurück.' : 'Heute widerstanden? Tippen = Schaden am Gegner.'}">${hit ? '✓ HEUTE <i>↩</i>' : 'WIDERSTANDEN!'}</button><button class="btn sm bad" data-relapse="${f.id}">Rückfall</button></div>`}</div>`; }).join('')}</div>` : arWanted(false, 'Couch-Troll, Doomscroll-Dämon, Aufschieb-Golem … Lege Gegner an für Dinge, die du weniger machen willst.');
  h += sec('#ff3d6e', ic('sword', ['#c9c9d9', '#ff3d6e', '#ffd23f'], 26), 'GEWOHNHEITS-BOSS', '„Widerstanden!“ geht 1× pro Tag', '<button class="btn sm" data-addfoe="habit">＋</button>', habB, 'fosec');
  if (S.trophies.length) h += sec('#ffd23f', ic('trophy', ['#ffd23f', '#ffd23f', '#ffcf3f'], 26), 'TROPHÄEN', S.trophies.length + (S.trophies.length === 1 ? ' Sieg' : ' Siege') + ' in der Arena', '', `<div class="trshelf">${S.trophies.slice().reverse().map(t => `<div class="trph">${ic('trophy', ['#c9c9d9', '#c9c9d9', '#ffcf3f'], 30)}<b>${esc(t.name)}</b><small>${deDate(t.d)}</small></div>`).join('')}</div>`, 'trsec');
  return h;
}
/* v3.201: leere Arena-Bereiche zeigen eine „Gesucht“-Wand mit echten Gegnern (antippen = anlegen) statt nur Text */
function arWanted(addict, txt) {
  const L = FOES.filter(f => !!f.addict === addict && !(addict ? false : f.id === 'hund')).slice(0, addict ? 3 : 6);
  return `<div class="arwanted">${L.map((f, i) => `<button class="arposter" data-addfoe="${addict ? 'addict' : 'habit'}" style="--r:${[-3, 2, -1, 3, -2, 1][i % 6]}deg"><small>GESUCHT</small>${icFoe(f.look, 48)}<b>${esc(f.name)}</b></button>`).join('')}</div><p class="muted arempty">${txt}</p>`;
}
function bindArena() {
  const on = (sel, f) => document.querySelectorAll(sel).forEach(b => b.onclick = e => { e.stopPropagation(); f(b); });
  on('#sos', () => sosStart()); on('[data-addfoe]', b => addFoeModal(b.dataset.addfoe)); on('[data-resist]', b => resistFoe(b.dataset.resist)); on('[data-relapse]', b => relapseFoe(b.dataset.relapse));
  on('[data-foe-open]', b => foeModal(b.dataset.foeOpen));
  on('[data-rematch]', b => { const f = S.foes.find(x => x.id === b.dataset.rematch); f.lvl = (f.lvl || 1) + 1; f.maxHp = Math.round(f.maxHp * 1.4); f.hp = f.maxHp; f.defeated = false; sfx('boss'); save(); renderView(); });
}
let foeRAF = 0;
function foeModal(id) {
  const f = S.foes.find(x => x.id === id); if (!f) return; const c = CAT[f.cat];
  const info = f.addict ? `<p>Frei seit <b>${deDate(f.runStart)}</b> · ${Math.max(0, kDays(f.runStart, dkey()))} Tage<br>Gesamt clean: ${addictTotal(f)} Tage · Ausrutscher: ${(f.slips || []).length}${f.cost ? '<br>Gespart: ' + fmtEUR(f.cost * addictTotal(f)) : ''}</p>` : `<p>HP ${f.hp}/${f.maxHp}${c ? ` · <b>${c.name}</b>-Quests machen Extraschaden` : ''}.<br>Widerstanden: ${S.events.filter(e => e.k === 'resist' && e.foe === f.name).length}× · Rückfälle: ${S.events.filter(e => e.k === 'relapse' && e.foe === f.name).length}×</p>`;
  const btns = f.addict ? `<button class="btn bad" id="fslip">Ausrutscher eintragen</button><button class="btn bad sos sossm" id="fsos" data-tip="Akuter Drang? Hier gibt’s Hilfe.">SOS</button>` : f.defeated ? '' : `<button class="btn ok" id="fres" ${f.lastHit === dkey() ? 'disabled' : ''}>${f.lastHit === dkey() ? 'Heute schon widerstanden' : 'WIDERSTANDEN!'}</button><button class="btn bad" id="frel">Rückfall</button>`;
  const body = openModal(esc(f.name), `<div class="center"><canvas width="320" height="256" id="arena" class="arenacv"></canvas><p class="muted">${esc(f.d || '')}</p>${f.why ? `<p class="foewhy">„${esc(f.why)}“</p>` : ''}${info}${btnRow(btns + '<button class="btn bad" id="fdel">Löschen</button>')}</div>`, () => { cancelAnimationFrame(foeRAF); bgMusic(); });
  playMusic('battle'); let fr = 0; const loop = () => { fr++; const cv = $('#arena'); if (!cv) return; drawFoeScene(cv, f, Math.floor(fr / 8), {hit: foeHitUntil > now(), heal: foeHealUntil > now()}); foeRAF = requestAnimationFrame(loop); }; loop();
  const on = (s, fn) => { const e = $(s, body); if (e) e.onclick = fn; };
  on('#fres', () => { resistFoe(f.id); const b = $('#fres'); if (b) { b.disabled = true; b.textContent = 'Heute schon widerstanden'; } });
  on('#frel', () => relapseFoe(f.id)); on('#fslip', () => slipModal(f)); on('#fsos', () => sosStart(f.id));
  on('#fdel', () => { const b = $('#fdel'); /* v3.221: Lösch-Frage nennt, was dranhängt · Papierkorb statt 8-Sekunden-Rückgängig */
    const att = f.addict ? [addictTotal(f) ? addictTotal(f) + ' Tage clean' : '', f.bestRun ? 'Rekord ' + f.bestRun + ' Tage' : '', (f.slips || []).length ? (f.slips || []).length + ' Ausrutscher' : '', f.cost ? 'Spar-Rechnung' : ''] : [f.defeated ? 'besiegt' : `HP ${f.hp}/${f.maxHp}`, f.maxHp - f.hp > 0 ? (f.maxHp - f.hp) + ' Schaden verursacht' : '', f.lvl ? 'Stufe ' + f.lvl : '', f.why ? 'dein Grund' : ''];
    if (!delAsk(b, {name: f.name, attached: att})) return;
    const foe = JSON.parse(JSON.stringify(f)); S.foes = S.foes.filter(x => x.id !== f.id); const tid = trashPut('foe', foe.name, foe, f.addict ? addictTotal(f) + ' Tage clean' : (f.defeated ? 'besiegt' : `HP ${f.hp}/${f.maxHp}`)); closeModal(); afterChange(); toast(`„${esc(f.name)}“ liegt im Papierkorb. ${trashUndoLink(tid)}`, 8000); });
}
const FOE_POWER = [['leicht', 'Leicht', .7], ['normal', 'Normal', 1], ['zaeh', 'Zäh', 1.6]]; // v3.218 Stärke eines Gewohnheits-Bosses
function addFoeModal(kind, fromOnboarding) {
  const list = FOES.filter(f => kind === 'addict' ? f.addict : !f.addict); let selId = null;
  const looks = [...new Set(FOES.map(f => f.look))];
  const draw = () => {
    const pre = FOE[selId]; const haveIds = new Set(S.foes.map(f => f.fid));
    const body = openModal(kind === 'addict' ? 'Sucht-Monster anlegen' : 'Gewohnheits-Boss anlegen', `<div class="foehero ${kind}"><span class="foeheroic">${ic(kind === 'addict' ? 'chainbreak' : 'sword', kind === 'addict' ? ['#c9f2c2', '#58d26b', '#ffd23f'] : ['#c9c9d9', '#ff3d6e', '#ffd23f'], 30, 1)}</span><span><b>${kind === 'addict' ? 'BEFREIUNGS-ARENA' : 'BOSS-ARENA'}</b><small>${kind === 'addict' ? 'Wähle, wovon du frei werden willst. Ab dem Start zählt jeder Tag ohne automatisch.' : 'Was willst du weniger machen? Wähle einen Gegner oder erstelle einen eigenen.'}</small></span></div>
      <div class="foepick posters">${list.map((f, i) => `<button data-fp="${f.id}" class="${selId === f.id ? 'on' : ''} ${haveIds.has(f.id) ? 'have' : ''}" style="--r:${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg" ${haveIds.has(f.id) ? 'disabled' : ''}><small class="fpwant">${haveIds.has(f.id) ? 'SCHON IM RING' : 'GESUCHT'}</small>${icFoe(f.look, 56)}<b>${esc(f.name)}</b><small>${esc(f.d)}</small></button>`).join('')}<button data-fp="custom" class="${selId === 'custom' ? 'on' : ''}" style="--r:1deg"><small class="fpwant">EIGENER</small>${ic('help', ['#ffcf3f'], 56)}<b>Eigener Gegner</b><small>Selbst gestalten</small></button></div>
      ${selId ? `<div class="panel foebrief" style="margin:10px 0 0"><div class="fbhead">${selId === 'custom' ? ic('help', ['#ffcf3f'], 40) : icFoe(pre.look, 40)}<span><small>STECKBRIEF</small><b>${selId === 'custom' ? 'Eigener Gegner' : esc(pre.name)}</b></span></div>
        <div class="field"><label>Name</label><input id="fn" maxlength="30" value="${selId === 'custom' ? '' : esc(pre.name)}" placeholder="${kind === 'addict' ? 'z. B. Snus-Schlange' : 'z. B. Serien-Zombie'}"></div>
        ${selId === 'custom' ? `<div class="field"><label>Aussehen</label><div class="foepick small">${looks.map(l => `<button data-fl="${l}">${icFoe(l, 40)}</button>`).join('')}</div></div>` : ''}
        <div class="field"><label>Dein Grund <small class="muted">(optional – erinnert dich später daran, warum)</small></label><input id="fwhy" maxlength="80" placeholder="${kind === 'addict' ? 'z. B. Für meine Gesundheit und mehr Geld für Urlaub' : 'z. B. Mehr Zeit für Dinge, die mir wichtig sind'}"></div>
        ${kind === 'addict' ? `<div class="field"><label>Einheit</label><input id="fu" value="${esc(pre ? pre.unit : '')}" placeholder="z. B. Zigaretten"></div><div class="fpair"><div class="field"><label>Pro Tag vorher (ca.)</label><input id="fpd" type="number" min="0" value="10"></div><div class="field"><label>Kosten pro Tag (€)</label><input id="fc" type="number" min="0" step="0.5" value="5"></div></div><div class="field"><label>Frei seit</label><input id="fstart" type="date" value="${dkey()}"></div>`
          : `<div class="field"><label>Welche Quest-Kategorie hilft dagegen? (Extraschaden)</label><div class="catgrid">${CATS.map(x => `<button data-fcat="${x.id}" class="${(pre && pre.cat === x.id) ? 'on' : ''}" style="--cc:${x.col}">${catIc(x, 20)}<span>${x.short}</span></button>`).join('')}</div></div>
            <div class="field"><label>Stärke</label><div class="seg">${FOE_POWER.map(([v, n, m]) => `<button data-fpow="${v}" class="${v === 'normal' ? 'on' : ''}">${n}<br><small>${Math.round((pre ? pre.hp : 150) * m)} HP</small></button>`).join('')}</div><div class="hint" style="margin:3px 0 0">Zäher = länger kämpfen, aber mehr Ehre beim Sieg.</div></div>`}
        <button class="btn pri" id="fok">Kampf beginnen!</button></div>` : ''}
      ${fromOnboarding ? `<div class="sticky-foot"><button class="btn" id="fskip">Zurück</button></div>` : ''}`); readable(body);
    if (typeof modalGuard === 'function') modalGuard({}); /* v3.221: Eingaben nicht aus Versehen verwerfen */
    let look = pre ? pre.look : 'blob', cat = pre ? pre.cat : 'mind', pow = 'normal';
    body.querySelectorAll('[data-fpow]').forEach(b => b.onclick = () => { pow = b.dataset.fpow; sfx('sel'); body.querySelectorAll('[data-fpow]').forEach(x => x.classList.toggle('on', x === b)); });
    body.querySelectorAll('[data-fp]').forEach(b => b.onclick = () => { selId = b.dataset.fp; sfx('sel'); draw(); });
    body.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => { look = b.dataset.fl; body.querySelectorAll('[data-fl]').forEach(x => x.classList.toggle('on', x === b)); });
    body.querySelectorAll('[data-fcat]').forEach(b => b.onclick = () => { cat = b.dataset.fcat; body.querySelectorAll('[data-fcat]').forEach(x => x.classList.toggle('on', x === b)); });
    const ok = $('#fok', body); if (ok) ok.onclick = () => {
      if (selId !== 'custom' && S.foes.some(x => x.fid === selId)) { toast('Diesen Gegner hast du schon.'); return; }
      const name = ($('#fn').value.trim() || (selId === 'custom' ? 'Namenloser Gegner' : pre.name)).slice(0, 30), why = ($('#fwhy') ? $('#fwhy').value.trim() : '').slice(0, 80);
      const f = {id: uid(), fid: selId === 'custom' ? 'custom' : selId, name, look, addict: kind === 'addict', d: pre ? pre.d : '', created: now(), lvl: 1}; if (why) f.why = why;
      if (f.addict) Object.assign(f, {unit: $('#fu').value || 'Einheiten', perDay: numIn($('#fpd').value), cost: numIn($('#fc').value), runStart: $('#fstart').value || dkey(), credited: dkey(), cleanPast: 0, tier: 0, slips: [], bestRun: 0});
      else { const hp = Math.round((pre ? pre.hp : 150) * ((FOE_POWER.find(x => x[0] === pow) || [0, 0, 1])[2])); Object.assign(f, {cat, maxHp: hp, hp, defeated: false, lastHit: ''}); }
      while (f.addict && addictTotal(f) >= addictTarget(f)) f.tier++;
      S.foes.push(f); track('foe_add', {foe: f.name}); sfx('boss'); save();
      if (fromOnboarding) { toast(`${esc(f.name)} hinzugefügt!`); starterFoes(); } else { closeModal(); afterChange(); toast(`${esc(f.name)} wartet jetzt in der Arena.`); }
    };
    const sk = $('#fskip', body); if (sk) sk.onclick = () => starterFoes();
  };
  draw();
}
function slipModal(f) {
  const body = openModal('Ausrutscher', `<p>Das passiert. Wirklich. Du bist nicht gescheitert – du bist mittendrin.</p><p class="muted">Die aktuelle Serie startet neu, deine gesammelten Clean-Tage bleiben erhalten. Dein Pixelmonster wird nicht bestraft.</p><div class="field"><label>Wann?</label><input id="sd" type="date" value="${dkey()}"></div><div class="field"><label>Auslöser? (optional)</label><input id="sn" placeholder="z. B. Stress, Party, Langeweile"></div><button class="btn pri" id="sok">Eintragen & weitermachen</button>`);
  $('#sok', body).onclick = () => { const d = $('#sd').value || dkey(); f.bestRun = Math.max(f.bestRun || 0, kDays(f.runStart, d)); f.cleanPast = (f.cleanPast || 0) + Math.max(0, kDays(f.runStart, d)); f.runStart = d; f.credited = dkey(); f.slips = f.slips || []; f.slips.push({d, note: $('#sn').value}); S.stats.relapses++; track('slip', {foe: f.name, note: $('#sn').value}); closeModal(); toast('Neuer Start. Du schaffst das.'); afterChange(); };
}
let sosTimer = 0;

