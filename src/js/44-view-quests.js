/* v3.306: Zähler-Breite fest nach dem Ziel reserviert (Schrift stufenweise kleiner) – die Quest-Karte wird beim Hochzählen nicht mehr höher */
function cntFix(v, target) {
  const d = String(Math.max(+v || 0, +target || 0)).length, len = target ? d * 2 + 1 : Math.max(4, d), fs = len <= 7 ? 9 : len <= 9 ? 8 : len <= 11 ? 7 : 6, w = Math.ceil(len * fs + 4);
  return `font-size:${fs}px;width:${w}px;min-width:${w}px;white-space:nowrap`;
}
/* v3.329 (Q1): Filter und Sortierung der Quest-Liste – EINE Quelle für die Pixel- und die Clean-Ansicht (gleiche Quests, gleiche Reihenfolge). */
function questFilter(k = dkey()) {
  return x => (S.ui.questCat === 'archive' ? !!x.archived : !x.archived) && (S.ui.questCat === 'all' || S.ui.questCat === 'archive' || S.ui.questCat === x.cat || (S.ui.questCat === 'open' && isSched(x, k) && !doneOn(x, k)) || (S.ui.questCat === 'done' && !x.archived && doneOn(x, k)) || (S.ui.questCat === 'fav' && favOf(x)) || (S.ui.questCat === 'due' && x.type === 'once' && x.due && !x.doneDate && !x.archived)) && (!S.ui.questProj || x.project === S.ui.questProj);
}
function questSort(k = dkey(), mode = 'cat') { // 'cat' | 'list' | 'proj' (v3.330)
  if (mode === 'list') return (a, b) => (isSched(b, k) - isSched(a, k)) || (doneOn(a, k) - doneOn(b, k)) || (todRank(a) - todRank(b)) || (!!favOf(b) - !!favOf(a));
  const cat = (a, b) => (isSched(b, k) - isSched(a, k)) || (doneOn(a, k) - doneOn(b, k)) || (!!favOf(b) - !!favOf(a)) || (todRank(a) - todRank(b));
  return mode === 'proj' ? (a, b) => cat(a, b) || (a.cat || '').localeCompare(b.cat || '') : cat;
}
/* ================= VIEW: QUESTS ================= */
function viewQuests() {
  const k = dkey(), d = fromKey(k); const hard = !!S.hard[k]; const low = lowEnergy();
  if (S.ui.questCat === 'archive' && !S.habits.some(x => x.archived)) S.ui.questCat = 'all'; // v3.159: Archiv leer → zurück zu ALLE
  const today = S.habits.filter(h => isSched(h, k)); const doneN = today.filter(h => doneOn(h, k)).length;
  const pct = today.length ? Math.round(doneN / today.length * 100) : 0;
  const qhs = !today.length ? 'none' : pct === 100 ? 'done' : pct >= 75 ? 'q3' : pct >= 50 ? 'q2' : pct > 0 ? 'q1' : 'q0';
  const qhTxt = (hard ? {none: 'Heute ist alles in Ordnung – ruh dich aus.', q0: 'Ein kleiner Schritt reicht heute.', q1: 'Jeder Schritt zählt – gut so.', q2: 'Das ist heute richtig viel – stark!', q3: 'Fast geschafft – du schlägst dich toll.', done: 'Alles geschafft, trotz schwerem Tag. Stark!'} : {none: 'Heute nichts geplant', q0: 'Auf geht’s – die erste Quest wartet!', q1: 'Guter Start, weiter so!', q2: 'Mehr als die Hälfte geschafft!', q3: 'Fast geschafft – nur noch ein Stück!', done: 'Alle Quests erledigt – stark!'})[qhs];
  const qhEx = (() => { const ex = S.habits.filter(h => !isSched(h, k) && doneOn(h, k)).length; return ex ? ` · +${ex} extra` : ''; })();
  const qhNew = qhs === 'done' && S.ui.qDoneK !== k; if (qhNew) S.ui.qDoneK = k;
  // v3.257 Kopf: längste laufende Serie und heute verdiente XP aus Quests (Quittungen h.rew)
  const qhStreak = S.habits.filter(x => !x.archived).reduce((m, x) => Math.max(m, streakOf(x)), 0);
  const qhXp = S.habits.reduce((a, x) => a + (((x.rew || {})[k] || {}).list || []).reduce((s2, r) => s2 + (+r.xp || 0), 0), 0);
  let h = tutor('quests') + `${hard ? `<div class="hardban"><div class="hbsky"><i class="hbmoon"></i><i class="hbcl c1"></i><i class="hbcl c2"></i><i class="hbcl c3"></i><i class="hbst s1"></i><i class="hbst s2"></i><i class="hbst s3"></i><i class="hbst s4"></i></div><div class="hbbody"><span class="hbtag">SCHONMODUS</span><b class="hbtitle">Heute darfst du es ruhig angehen.</b><p>Jeder kleine Schritt zählt. Kein schlechtes Gewissen.</p><div class="hbchips"><span>🔥 Serien geschützt</span><span>🪶 Mini-Quests +5 XP</span><span>🐾 Halbe Pflege</span></div><button class="hbend" id="hardend">Schonmodus beenden</button></div></div>` : ''}<div class="panel qhead qhud ${qhs} ${hard ? 'hardm' : ''} ${qhNew ? 'fresh' : ''}">${qhs === 'done' && qhNew ? '<div class="qconf">' + Array.from({length: 14}, (_, i) => `<i style="--i:${i}"></i>`).join('') + '</div>' : ''}
      <div class="qhlcd">${qhs === 'done' ? `<span class="qhtrophy">${ic('trophy', ['#c77a1a', '#ffd23f', '#ffd23f'], 36, 1)}</span>` : `<b>${doneN}</b><span>von ${today.length}</span>`}</div>
      <div class="qhmid"><b class="qhday">${qhs === 'done' ? 'ALLES GESCHAFFT!' : 'HEUTE · ' + WD[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.'}</b><div class="qhseg">${(() => { const n = Math.min(Math.max(today.length, 1), 16), f = today.length ? Math.round(doneN / today.length * n) : 0; return Array.from({length: n}, (_, i) => `<i class="${i < f ? 'on' : ''}"></i>`).join(''); })()}</div><small class="qhcnt">${qhs === 'done' ? `${doneN} von ${today.length} erledigt${qhEx}` : `${qhTxt}${qhEx}`}</small>${qhStreak || qhXp ? `<div class="qhchips">${qhStreak ? `<span>🔥 ${qhStreak} ${qhStreak === 1 ? 'Tag' : 'Tage'} Serie</span>` : ''}${qhXp ? `<span>+${qhXp} XP heute</span>` : ''}</div>` : ''}</div>
      <div class="qhbtns"><button class="qhbtn qhnew" id="addq" data-tip="Neue Quest anlegen" aria-label="Neue Quest">${ic('plus', ['#ffffff'], 24, 1)}</button><button class="qhbtn qhfav" id="favq" data-tip="Favoriten: gespeicherte Quest-Vorlagen wieder hinzufügen" aria-label="Favoriten">${ic('star', ['#ffffff', '#ffffff', '#ffffff'], 26, 1)}${favList().length ? `<i class="favn">${favList().length}</i>` : ''}</button></div>
    <div class="qquick qhtools">
      <button class="qq" id="focusq" data-tip="Fokus-Timer: konzentriert arbeiten – dein Pixelmonster lernt mit" style="--tc:#8a5cf0"><i class="qqi">${ic('clock', ['#ffffff'], 30, 1)}</i><b>Fokus</b><small>Timer</small></button>
      <button class="qq" id="winq" data-tip="Kleiner Sieg: etwas eintragen, das nicht auf der Liste stand" style="--tc:#ffd23f"><i class="qqi">${ic('trophy', ['#c77a1a', '#ffd23f', '#ffd23f'], 30, 1)}</i><b>Sieg</b><small>+4 XP</small></button>
      <button class="qq" id="calq" data-tip="Kalender: geplante und erledigte Quests jedes Tages" style="--tc:#ff9a1f"><i class="qqi">${ic('calendar', ['#ffffff', '#ff6fae', '#ffd23f'], 30, 1)}</i><b>Kalender</b><small>Rückblick</small></button>
      <button class="qq qqhard ${hard ? 'on' : ''}" id="hardday" data-tip="${hard ? 'Schonmodus ist AN: Mini-Quests zählen, Serien geschützt, halbe Pflege. Tippen zum Beenden.' : 'Schwerer Tag: heute wenig Kraft? Mini-Quests zählen, Serien bleiben geschützt.'}" style="--tc:#ff8fc7"><i class="qqi">${ic('moon', [hard ? '#7b5cd6' : '#ffe9a8'], 30, 1)}</i><b>${hard ? 'Schonmodus' : 'Ruhetag'}</b><small>${hard ? 'läuft' : 'Schonmodus'}</small></button></div></div>
    ${low || S.settings.rest ? `<div class="qnote">${low ? `${batt('low', true)} Wenig Energie heute: Mini-Versionen zählen voll + 50 % Mut-Bonus.` : ''}${S.settings.rest ? ' Ruhemodus aktiv – deine Serien sind geschützt.' : ''}</div>` : ''}`;
  let miniHtml = '', winsHtml = '';
  { const done = S.mini[k] || []; const ML = allMini(); const open = hard || S.ui.miniOpen; const edit = S.ui.miniEdit;
    miniHtml = `<div class="catsec qxsec minisec ${hard ? 'hard' : ''}" style="--cc:#5ce1e6"><button class="cathead" id="minifold"><span class="qxic">${ic('feather', ['#5ce1e6', '#1a1030'], 24)}</span><span class="grow"><b>MINI-QUESTS</b><small>${hard ? 'Heute zählt jeder kleine Schritt' : 'Kleine Schritte für zwischendurch · +5 XP'}</small></span><span class="cprog"><span class="cpips">${ML.slice(0, 8).map((m, i) => `<i class="${i < done.length ? 'on' : ''}"></i>`).join('')}</span><b>${done.length}/${ML.length}</b></span>${hard ? '' : `<em>${open ? '▾' : '▸'}</em>`}</button>
    ${open ? `<div class="catbody"><div class="minigrid">${ML.map(m => { const on = done.includes(m.id); return `<button class="minic ${on ? 'on' : ''}" data-mini="${m.id}"><i>${on ? '✓' : ''}</i><span>${esc(m.name)}</span>${edit ? `<em data-minidel="${m.id}" title="Entfernen">✕</em>` : ''}</button>`; }).join('')}</div><div class="row mt" style="gap:6px"><input id="miniin" placeholder="Eigene Mini-Quest, z. B. Fenster öffnen" maxlength="40"><button class="btn sm pri" id="miniadd">+</button></div><button class="btn sm mt" id="miniedit">${edit ? '✓ Fertig' : '✎ Liste bearbeiten'}</button></div>` : ''}</div>`; }
  const wins = S.wins.filter(w => w.d === k); const oldW = S.wins.length - wins.length;
  winsHtml = `<div class="catsec qxsec winsec" style="--cc:#ffd23f"><div class="cathead"><span class="qxic">${ic('trophy', ['#ffd23f', '#ff8a00'], 24)}</span><span class="grow"><b>KLEINE SIEGE HEUTE</b><small>Was nicht auf der Liste stand, zählt trotzdem · +4 XP</small></span><span class="winn">${wins.length}</span></div><div class="catbody">
    ${wins.length ? `<div class="winwall">${wins.map(w => `<div class="winb"><span class="ws">★</span><span>${esc(w.t)}</span></div>`).join('')}</div>` : '<div class="winempty"><span>✨</span><p>Heute noch kein Sieg notiert.<br><small>Wäsche gewaschen? Anruf erledigt? Das zählt!</small></p></div>'}
    <div class="row mt" style="gap:6px"><button class="btn sm pri grow" id="winq2">★ Sieg eintragen</button>${oldW ? `<button class="btn sm" id="winarch">Archiv (${oldW})</button>` : ''}</div></div></div>`;
  if (hard) h += miniHtml;
  h += dueStrip();
  h += `<div class="qfilter qtool"><div class="chips qfchips">${projList(true).length ? `<button class="chip pjfilt ${S.ui.questProj ? 'on' : ''}" id="pjfilt" style="${S.ui.questProj ? `--pc:${projCol(S.ui.questProj)}` : ''}">${S.ui.questProj ? esc(S.ui.questProj) + ' ✕' : 'PROJEKT ▾'}</button>` : ''}<button class="chip ${S.ui.questCat === 'all' ? 'on' : ''}" data-qc="all">ALLE</button><button class="chip ${S.ui.questCat === 'open' ? 'on' : ''}" data-qc="open">OFFEN</button><button class="chip ${S.ui.questCat === 'done' ? 'on' : ''}" data-qc="done" data-tip="Nur Quests, die du heute erledigt hast">ERLEDIGT</button>${dueItems().some(x => x.kind === 'q') ? `<button class="chip qdchip ${S.ui.questCat === 'due' ? 'on' : ''}" data-qc="due" data-tip="Nur einmalige Quests mit Frist, dringendste zuerst">FRISTEN<i class="qdn">${dueItems().filter(x => x.kind === 'q').length}</i></button>` : ''}${S.habits.some(x => favOf(x)) ? `<button class="chip ${S.ui.questCat === 'fav' ? 'on' : ''}" data-qc="fav" data-tip="Nur Quests, die du als Favorit gespeichert hast">FAVORITEN</button>` : ''}${CATS.filter(c => S.habits.some(x => x.cat === c.id)).map(c => `<button class="chip ${S.ui.questCat === c.id ? 'on' : ''}" data-qc="${c.id}" style="--cc:${c.col}">${c.short.toUpperCase()}</button>`).join('')}${S.habits.some(x => x.archived) ? `<button class="chip ${S.ui.questCat === 'archive' ? 'on' : ''}" data-qc="archive" data-tip="Quests, die du weggelegt hast – ohne sie zu löschen">📦 ARCHIV<i class="qdn">${S.habits.filter(x => x.archived).length}</i></button>` : ''}</div>${projList(true).length ? `<div class="qgrp"><div class="qgseg"><button data-qg="cat" class="${!S.ui.qGroup || S.ui.qGroup === 'cat' ? 'on' : ''}">Kategorien</button><button data-qg="list" class="${S.ui.qGroup === 'list' ? 'on' : ''}">Liste</button><button data-qg="proj" class="${S.ui.qGroup === 'proj' ? 'on' : ''}">Projekte</button></div><button class="qpjbtn" id="projman" data-tip="Neues Projekt anlegen oder Projekte verwalten">${ic('plus', ['#ffffff'], 14, 1)}<span>PROJEKT</span></button></div>` : `<div class="qgrp"><div class="qgseg"><button data-qg="cat" class="${S.ui.qGroup !== 'list' ? 'on' : ''}">Kategorien</button><button data-qg="list" class="${S.ui.qGroup === 'list' ? 'on' : ''}">Liste</button></div><button class="qpjbtn" id="projman" data-tip="Projekte bündeln Quests über Kategorien hinweg">${ic('plus', ['#ffffff'], 14, 1)}<span>PROJEKT</span></button></div>`}</div>`;
  if (S.ui.questProj && !projList(true).includes(S.ui.questProj)) S.ui.questProj = '';
  if (!S.habits.length) h += `<div class="panel qboard"><div class="qbcork"><span class="qbnote" style="--r:-4deg"><i></i>Wasser trinken</span><span class="qbnote n2" style="--r:3deg"><i></i>10 Min. lesen</span><span class="qbnote n3" style="--r:-2deg"><i></i>Spaziergang</span>${S.pet && S.pet.stage > 0 && !S.pet.dead ? `<span class="qbpet">${icPet(S.pet, 56, 'happy')}</span>` : ''}</div><b class="px">DEIN QUEST-BRETT</b><p>Noch hängt hier nichts. Such dir ein paar kleine Quests aus – jede abgehakte macht dein Pixelmonster stärker.</p><button class="btn pri" id="addq2">Quests auswählen</button></div>`; // v3.201 thematisch statt leerem Kasten
  const p = S.pet;
  const qf = questFilter(k); // v3.329: gemeinsam mit der Clean-Ansicht (44-view-quests-clean.js)
  const arch = S.ui.questCat === 'archive';
  const byProj = !arch && S.ui.qGroup === 'proj' && projList(true).length;
  if (arch) h += viewQuestsArchive();
  if (S.ui.questCat === 'done') { const dn0 = S.habits.filter(x => CAT[x.cat] && qf(x)).length; if (!dn0) h += `<div class="banner"><div class="grow">Noch nichts abgehakt. Der erste Haken ist der schwerste!</div></div>`; }
  if (byProj) h += viewQuestsByProject(k, qf);
  if (!byProj && !arch && S.ui.qGroup === 'list') { // v3.29: alle Quests als eine Liste – schnell durchgehen und abhaken
    let hs = S.habits.filter(x => CAT[x.cat] && qf(x)).filter(x => x.type !== 'once' || !x.doneDate || x.doneDate === k);
    hs.sort(questSort(k, 'list'));
    const dn = hs.filter(x => doneOn(x, k)).length;
    h += hs.length ? `<div class="catsec qflat" style="--cc:#7a5cd0"><div class="cathead"><span class="grow"><b>Alle Quests</b><small>sortiert: fällig zuerst, Erledigtes unten</small></span><span class="cprog"><b>${dn}/${hs.length}</b></span></div><div class="catbody">${hs.map(qRow).join('')}</div></div>` : '<p class="muted center">Keine Quests in diesem Filter.</p>';
  }
  // v3.257 Klapp-Konzept: viele Quests → nur die erste Kategorie mit offenen Quests aufgeklappt
  const qVis = S.habits.filter(x => CAT[x.cat] && qf(x) && (x.type !== 'once' || !x.doneDate || x.doneDate === k));
  const qMany = qVis.length > FOLD_MANY_Q, qFirstOpen = (CATS.find(c => qVis.some(x => x.cat === c.id && isSched(x, k) && !doneOn(x, k))) || {}).id;
  if (!byProj && !arch && S.ui.qGroup !== 'list') CATS.forEach(c => {
    let hs = S.habits.filter(x => x.cat === c.id && qf(x)); if (!hs.length) return;
    hs = hs.filter(x => x.type !== 'once' || !x.doneDate || x.doneDate === k);
    hs.sort(questSort(k, 'cat'));
    const openQ = hs.filter(x => isSched(x, k) && !doneOn(x, k));
    const folded = !foldGet('q_' + c.id, qMany ? c.id === qFirstOpen : openQ.length > 0); const dn = hs.filter(x => doneOn(x, k)).length; // v3.257: Klapp-Konzept (40-klappen.js)
    const catSum = folded ? `<span class="catsum">${openQ.length ? `${openQ.length} offen · als Nächstes: ${esc(openQ[0].name)}` : dn ? '✓ für heute erledigt' : 'heute nichts geplant'}</span>` : '';
    h += `<div class="catsec" style="--cc:${c.col}"><button class="cathead" data-fold="${c.id}" data-folded="${folded ? 1 : 0}">${catIc(c, 24)}<span class="grow"><b>${c.name}</b><small>trainiert ${c.trait}${p && p.stage > 0 ? ' · Lv ' + traitLv(p.traits[c.id]) : ''}</small></span><span class="cprog"><span class="cpips">${hs.slice(0, 8).map((_, i) => `<i class="${i < dn ? 'on' : ''}"></i>`).join('')}</span><b>${dn}/${hs.length}</b></span><em>${folded ? '▸' : '▾'}</em>${catSum}</button>${folded ? '' : `<div class="catbody">${hs.map(qRow).join('')}</div>`}</div>`;
  });
  if (!hard) h += miniHtml; h += winsHtml;
  return '<div class="qneu">' + h + '</div>'; // v3.257: neues Aussehen (73-quests-neu.css)
}
// v3.159: Archiv – weggelegte Quests (h.archived = Tag des Archivierens). Logik: schedRule() meldet archivierte Quests nie als fällig.
function viewQuestsArchive() {
  const L = S.habits.filter(x => x.archived && CAT[x.cat]).sort((a, b) => String(b.archived).localeCompare(String(a.archived)));
  const row = x => `<div class="item q qcard qarch" data-aid="${x.id}" style="--cc:${(CAT[x.cat] || {}).col || '#888'}"><div class="grow" data-edit="${x.id}"><b class="qn">${esc(x.name)}</b><div class="qmeta">${rankBadge(x.rank || 'C')}${qPlan(x)}${x.project ? `<span class="qpj">📁 ${esc(x.project)}</span>` : ''}</div><div class="qsub"><span>📦 ${/^\d{4}-\d{2}-\d{2}$/.test(String(x.archived)) ? 'archiviert am ' + deDate(x.archived) : 'archiviert'}</span>${x.best ? `<span class="qbest">Rekord ${x.best}</span>` : ''}</div></div><button class="btn sm ok" data-unarch="${x.id}">Zurückholen</button></div>`;
  return `<div class="catsec qflat" style="--cc:#7a5cd0"><div class="cathead"><span class="grow"><b>📦 Archiv</b><small>Stehen nicht mehr an und reißen keine Serie – Zurückholen jederzeit</small></span><span class="cprog"><b>${L.length}</b></span></div><div class="catbody">${L.map(row).join('')}</div></div>`;
}
function archiveHabit(id, on) {
  const h = S.habits.find(x => x.id === id); if (!h) return;
  if (on) h.archived = dkey(); else delete h.archived;
  sfx(on ? 'sel' : 'ok'); afterChange();
  toast(on ? `📦 <b>${esc(h.name)}</b> archiviert. <span class="undo" onclick="archiveHabit('${h.id}', false)">⏶ Rückgängig</span>` : `↩ <b>${esc(h.name)}</b> ist wieder bei den Quests.`, on ? 8000 : undefined);
}
function qPlan(h) {
  if (h.type === 'once') return `<span class="qty once" title="Einmalig">📌 Einmalig${h.due ? ` · bis ${deDate(h.due)}` : ''}</span>`;
  const d = repLabel(h);
  if (h.type === 'count') return `<span class="qty cnt" title="Zählen">🔢 ${h.target ? `Ziel ${h.target}${h.unit ? ' ' + esc(h.unit) : ''}` : 'Zählen'} · ${d}</span>`;
  return `<span class="qty rep" title="Regelmäßig">🔁 ${d}</span>`;
}
function qWeek(h) {
  const k = dkey(); let s = ''; for (let i = 6; i >= 0; i--) { const d = kAdd(k, -i); const created = fmtD(new Date(h.created)); let c = 'na', t = 'nicht geplant';
    if (d < created) { c = 'pre'; t = 'noch nicht angelegt'; } else if (isSched(h, d)) { if (doneOn(h, d)) { c = 'ok'; t = 'erledigt'; } else if (i === 0) { c = 'open'; t = 'heute offen'; } else if (S.hard[d] || isRest(d)) { c = 'soft'; t = 'geschützt'; } else { c = 'miss'; t = 'verpasst'; } }
    s += `<i class="wd ${c} ${i === 0 ? 'td' : ''}" title="${WD[fromKey(d).getDay()]}: ${t}"></i>`; }
  return `<span class="qweek" aria-label="Letzte 7 Tage">${s}</span>`;
}
/* v3.256 Schutz vor Überforderung: Wer sehr viele tägliche Quests anlegt, bekommt EINMAL pro Woche einen freundlichen Hinweis
   (Hinweis statt Strafe – Belohnungen bleiben gleich). Ab QUEST_LOAD_HINT geplanten Quests am Tag. */
const QUEST_LOAD_HINT = 12;
function questLoadHint() {
  const k = dkey(), n = S.habits.filter(h => !h.archived && h.type !== 'once' && isSched(h, k)).length; if (n < QUEST_LOAD_HINT) return false;
  if (S.ui.loadHintAt && kDays(S.ui.loadHintAt, k) < 7) return false; S.ui.loadHintAt = k;
  setTimeout(() => toast(`💡 Du hast jetzt <b>${n} Quests</b> für heute. Weniger, dafür regelmäßig, bringt mehr als viele halbe Tage – selten Gemachtes lässt sich an einzelne Wochentage legen oder archivieren.`, 7000), 900);
  return true;
}
function qRow(h) {
  const k = dkey(), sch = isSched(h, k), done = doneOn(h, k), st = streakOf(h), low = lowEnergy();
  let rw = null; try { rw = questRewardPreview(h); } catch (e) { logErr('44:vorschau', e); }
  const top = `${rankBadge(h.rank || 'C')}${qPlan(h)}${h.type === 'once' && h.due && !done ? dueChip(h.due) : ''}${h.project ? `<span class="qpj">📁 ${esc(h.project)}</span>` : ''}${todTag(h)}${h.remind ? `<span class="qrem">🔔 ${h.remind}</span>` : ''}`;
  const ckN = h.checklist && h.checklist.length ? h.checklist.filter((c, i) => ckDone(h, i)).length : 0;
  const bot = h.type === 'once' ? (h.checklist && h.checklist.length ? `<div class="qsub"><span>☑ ${ckN}/${h.checklist.length} Punkte</span></div>` : '')
    : `<div class="qsub">${qWeek(h)}<span class="qst ${st ? 'on' : ''}">${st ? streakBonusTxt(st) : '🔥 0'}</span>${!done && sch && rw ? `<span class="qrew" title="Das bringt Abhaken jetzt (Rang ${esc(h.rank || 'C')}${rw.pct ? ', Serie +' + rw.pct + ' %' : ''})">+${rw.xp} XP · +${rw.coins} M</span>` : ''}${h.checklist && h.checklist.length ? `<span>☑ ${ckN}/${h.checklist.length}</span>` : ''}${(h.best || 0) > st ? `<span class="qbest">Rekord ${h.best}</span>` : ''}</div>`;
  const meta = `${h.desc ? `<div class="qdesc">${esc(h.desc)}</div>` : ''}<div class="qmeta">${top}</div>${bot}`;
  const miniTxt = low && h.mini ? `<div class="mini">Mini: ${esc(h.mini)}</div>` : '';
  const cl = h.checklist && h.checklist.length ? `<div class="cklist">${h.checklist.map((c, i) => { const d = ckDone(h, i); return `<button class="${d ? 'on' : ''}" data-ck="${h.id}|${i}">${d ? '☑' : '☐'} ${esc(c.t)}</button>`; }).join('')}</div>` : '';
  if (h.type === 'count') { const v = (h.log || {})[k] || 0; return `<div class="item q qcard ${done ? 'done' : ''} ${sch ? '' : 'free'}" data-hid="${h.id}" style="--cc:${(CAT[h.cat] || {}).col || '#888'}"><div class="grow" data-edit="${h.id}"><b class="qn">${esc(h.name)}</b>${favOf(h) ? '<span class="qfav" title="Favorit">⭐</span>' : ''}${!sch ? ` <span class="muted">· ${freeTxt(h)}</span>` : ''}${meta}${miniTxt}</div><div class="counter"><button data-dec="${h.id}">−</button><b class="px cnt" style="${cntFix(v, h.target)}">${h.target ? v + '/' + h.target : v}</b><button data-inc="${h.id}">+</button></div></div>`; }
  return `<div class="item q qcard ${done ? 'done' : ''} ${sch ? '' : 'free'}" data-hid="${h.id}" style="--cc:${(CAT[h.cat] || {}).col || '#888'}"><div class="grow" data-edit="${h.id}"><b class="qn">${esc(h.name)}</b>${favOf(h) ? '<span class="qfav" title="Favorit">⭐</span>' : ''}${!sch ? ` <span class="muted">· ${freeTxt(h)}</span>` : ''}${meta}${miniTxt}${cl}</div><button class="chk qchk ${done ? 'on' : ''}" data-q="${h.id}" aria-label="${done ? 'Erledigt – antippen zum Zurücknehmen' : 'Abhaken' + (rw ? ` – bringt ${rw.xp} XP und ${rw.coins} Münzen` : '')}">${done ? '✓' : ''}</button></div>`;
}
function bindQuests() {
  const on = (sel, f) => document.querySelectorAll(sel).forEach(b => b.onclick = e => { e.stopPropagation(); f(b); });
  on('#addq', () => habitModal()); on('#favq', () => favModal()); on('#addq2', () => starterQuests()); on('#focusq', focusModal); on('#winq', winModal); on('#winq2', winModal); on('#winarch', winArchive); on('#calq', () => calModal());
  on('[data-q]', b => toggleHabit(b.dataset.q)); on('[data-inc]', b => incHabit(b.dataset.inc, 1)); on('[data-dec]', b => incHabit(b.dataset.dec, -1));
  on('[data-edit]', b => habitModal(b.dataset.edit)); on('[data-unarch]', b => archiveHabit(b.dataset.unarch, false)); on('[data-mini]', b => markMini(b.dataset.mini));
  on('#minifold', () => { if (lowEnergy() || S.hard[dkey()]) return; S.ui.miniOpen = !S.ui.miniOpen; save(); renderView(); });
  on('#miniedit', () => { S.ui.miniEdit = !S.ui.miniEdit; renderView(); });
  on('#miniadd', () => { const v = ($('#miniin').value || '').trim(); if (!v) return; S.customMini = S.customMini || []; S.customMini.push({id: 'c' + uid(), name: v.slice(0, 40)}); track('mini_new', {name: v}); sfx('ok'); save(); renderView(); });
  on('[data-minidel]', b => { const id = b.dataset.minidel; if (id.startsWith('c')) S.customMini = (S.customMini || []).filter(m => m.id !== id); else { S.miniHidden = S.miniHidden || []; S.miniHidden.push(id); } track('mini_del', {name: miniName(id)}); save(); renderView(); }); on('[data-ck]', b => { const [id, i] = b.dataset.ck.split('|'); toggleCheckItem(id, +i); });
  on('[data-qc]', b => { S.ui.questCat = b.dataset.qc; save(); renderView(); }); on('[data-qp]', b => { S.ui.questProj = S.ui.questProj === b.dataset.qp ? '' : b.dataset.qp; sfx('sel'); save(); renderView(); }); on('#projman', () => projModal()); on('#projq', () => projModal()); on('[data-qg]', b => { S.ui.qGroup = b.dataset.qg; sfx('sel'); save(); renderView(); if (b.dataset.qg === 'proj') tutor('proj'); }); on('[data-pjd]', b => projDetail(b.dataset.pjd)); on('[data-pjnew]', b => habitModal(null, {project: b.dataset.pjnew, cat: S.habits.find(x => x.project === b.dataset.pjnew)?.cat || 'fit'})); on('[data-fold]', b => { foldSet('q_' + b.dataset.fold, b.dataset.folded === '1'); sfx('sel'); renderView(); }); /* v3.257: Zustand nur für heute (40-klappen.js) */
  on('#hardday', hardModal); on('#hardend', hardModal); on('#qcfilt', () => { S.ui.qcPanel = !S.ui.qcPanel; sfx('sel'); renderView(); }); /* v3.330: Filterfeld der Clean-Ansicht */
  bindQuestSwipe();
}
function winArchive() {
  const by = {}; S.wins.filter(w => w.d !== dkey()).forEach(w => (by[w.d] = by[w.d] || []).push(w)); const ds = Object.keys(by).sort().reverse();
  const _wa = openModal('Sieges-Archiv', `<p class="muted">${S.wins.length} kleine Siege insgesamt. Jeder steht auch im Kalender beim jeweiligen Tag.</p>${ds.map(d => `<div class="panel" style="margin:0 0 8px"><h3>${deDate(d)}</h3>${by[d].map(w => `<div class="item">★ ${esc(w.t)}</div>`).join('')}</div>`).join('')}`); readable(_wa);
}
function winModal() {
  const body = openModal('Kleiner Sieg', `<p>Was hast du heute geschafft, das nicht auf deiner Liste stand? Jeder Sieg zählt.</p><div class="field"><input id="wint" placeholder="z. B. Wäsche gewaschen, Anruf erledigt"></div><button class="btn pri" id="winok">Eintragen</button>`); modalGuard({});
  $('#winok', body).onclick = () => { const t = $('#wint').value.trim(); if (!t) return; S.wins.push({d: dkey(), t, ts: now()}); const n = S.wins.filter(w => w.d === dkey()).length; if (n <= 5) { gainXP(4); addCoins(2); } track('win', {name: t}); sfx('ok'); closeModal(); afterChange(); toast('Kleiner Sieg notiert!'); };
}
/* v3.212: ruhiger Fenster-Kopf für Quest-Fenster (kein Bild, keine Animation – nur ein getöntes Feld mit Symbol und einem Satz) */
const qIntro = (icon, cols, title, text, col = '#7a5cd0') => `<div class="qintro" style="--qi:${col}"><span class="qintroic">${ic(icon, cols, 26, 1)}</span><span><b>${title}</b><small>${text}</small></span></div>`;
/* v3.349 (J8): eine Zeile im Checklisten-Editor (Pixel- und Clean-Fenster) */
function ckEditRow(t) { return `<div class="ckrow"><i class="ckdot" aria-hidden="true"></i><input class="ckin" maxlength="60" value="${esc(t)}" aria-label="Checklisten-Punkt"><button type="button" class="ckdel" aria-label="Punkt entfernen"><span aria-hidden="true">×</span></button></div>`; }
function habitModal(id, preset, onDone) {
  let moreOpen = false;
  const ex = id ? S.habits.find(h => h.id === id) : null;
  const h = ex ? JSON.parse(JSON.stringify(ex)) : Object.assign({id: uid(), name: '', cat: ['all', 'open', 'done', 'fav', 'due', 'archive'].includes(S.ui.questCat) ? 'fit' : S.ui.questCat, type: 'check', rank: 'C', mini: '', target: 0, unit: '', step: 1, days: [], due: '', checklist: [], created: now(), log: {}}, preset || {});
  /* v3.221: Entwurf – angefangene Quest überlebt Schließen, Zurück-Taste und Neustart */
  const _qdk = ex ? 'quest:' + ex.id : 'quest:new'; const _qF = ['name', 'desc', 'cat', 'type', 'rank', 'mini', 'target', 'unit', 'step', 'days', 'rep', 'due', 'checklist', 'remind', 'tod', 'project'];
  const _qSig = o => JSON.stringify(_qF.map(f => o[f] ?? ''));
  const _q0 = _qSig(h); let _qRest = null;
  if (!preset && typeof draftGet === 'function') { const dr = draftGet(_qdk); if (dr && dr.v && (!ex || dr.v.id === ex.id)) { _qF.forEach(f => { if (f in dr.v) h[f] = dr.v[f]; }); if (!CAT[h.cat]) h.cat = CATS[0].id; _qRest = dr; } }
  const draw = () => {
    const c = CAT[h.cat];
    const body = openModal(ex ? 'Quest bearbeiten' : 'Neue Quest', `
      ${_qRest ? draftBar(_qRest.t, ex ? 'Deine ungespeicherten Änderungen' : `Angefangene Quest${_qRest.v.name ? ' „' + esc(_qRest.v.name) + '“' : ''}`) : ''}
      ${!ex ? qIntro('plus', ['#ffffff'], 'Neue Quest', 'Name, wie oft, Kategorie – mehr braucht es nicht. Alles andere ist freiwillig.', c.col) : ''}
      ${!ex ? `<div class="qfromrow">${favList().length ? '<button class="qfromfav" id="hfromfav" type="button">★ Aus Favoriten</button>' : ''}<button class="qfromfav qfromstd" id="hfromstd" type="button">☰ Aus Standard-Quests</button></div>` : ''}
      ${ex ? skipBox(ex) : ''}
      <div class="field"><label>Name</label><input id="hn" value="${esc(h.name)}" placeholder="z. B. 10 Min spazieren"></div>
      <div class="field qsugg ${ex ? 'qsex' : ''}"><label>Vorschläge für ${c.short}</label><div class="chips">${(PRESETS[h.cat] || []).map((p, i) => `<button class="chip" data-pre="${i}">${esc(p.t)}</button>`).join('')}</div></div>
      <div class="field"><label>Art</label><div class="seg">${[['check', 'Regelmäßig'], ['count', 'Zählen ±'], ['once', 'Einmalig']].map(([v, n]) => `<button data-ht="${v}" class="${h.type === v ? 'on' : ''}">${n}</button>`).join('')}</div><div class="hint" style="margin:3px 0 0">${{check: 'Kommt regelmäßig wieder – täglich, an Wochentagen, X-mal pro Woche, alle X Tage, monatlich oder jährlich.', count: 'So oft du willst mit + zählen (z. B. Gläser Wasser). Optional mit Tagesziel.', once: 'Einmal erledigen – optional mit Datum und Checkliste.'}[h.type]}</div></div>
      ${h.type !== 'once' ? repField(h) : ''}
      ${h.type === 'count' ? `<div class="row"><div class="field grow"><label>Tagesziel (0 = ohne)</label><input id="htg" type="number" min="0" value="${h.target || 0}"></div><div class="field grow"><label>Einheit</label><input id="hu" value="${esc(h.unit || '')}" placeholder="z. B. Gläser"></div><div class="field" style="width:80px"><label>Schritt</label><input id="hst" type="number" min="1" value="${h.step || 1}"></div></div>` : ''}
      ${h.type === 'once' ? `<div class="field"><label>Fällig am (optional)</label><input id="hdue" type="date" value="${h.due || ''}"></div>` : ''}
      <div class="field"><label>Kategorie <span class="muted">→ trainiert ${c.trait}</span></label><div class="catgrid">${CATS.map(x => `<button data-hc="${x.id}" class="${h.cat === x.id ? 'on' : ''}" style="--cc:${x.col}">${qcOn() ? pxCatIcon(x, 20) : catIc(x, 20)}<span>${x.short}</span></button>`).join('')}<button class="catnew" id="hcnew"><b>＋</b><span>Neue</span></button></div>${S.ui.newCat ? newCatForm() : catColRow(h.cat)}</div>
      <div class="field"><label>Rang (Schwierigkeit)</label><div class="seg">${Object.keys(RANKS).map(r => `<button data-hr="${r}" class="${h.rank === r ? 'on' : ''}">${r}<br><small>+${RANKS[r].xp} XP</small></button>`).join('')}</div><div class="hint" style="margin:3px 0 0">E = ${RANKS.E.n} … S = ${RANKS.S.n}. Schwerer = mehr XP, Münzen und Schaden.</div></div>
      ${(() => { const on = ex ? !!favOf(h) : !!h._fav; return `<button type="button" class="favrow ${on ? 'on' : ''}" id="hfav"><span class="favst">${on ? '★' : '☆'}</span><span class="grow"><b>${on ? 'Ist ein Favorit' : 'Als Favorit merken'}</b><small>Favoriten sind Vorlagen: Mit einem Tipp legst du diese Quest später wieder an.${ex && on ? ' Änderungen übernimmt der Favorit beim Speichern.' : ''}</small></span><i class="tgl ${on ? 'on' : ''}"></i></button>${ex && on ? '<input type="checkbox" id="hfavupd" checked hidden>' : ''}`; })()}
      ${(() => { const n = [h.desc, h.mini, h.project, h.remind, h.tod && h.tod !== 'any' ? h.tod : '', (h.checklist || []).length].filter(Boolean).length; return `<button type="button" class="qmorebtn ${moreOpen ? 'on' : ''}" id="hmore"><span class="grow">Mehr Optionen<small>Beschreibung, Mini-Version, Erinnerung, Tageszeit, Checkliste, Projekt</small></span>${n ? `<i class="qmn">${n}</i>` : ''}<em>▾</em></button>`; })()}
      <div class="qmore ${moreOpen ? 'on' : ''}">
      <div class="field"><label>Beschreibung (optional)</label><textarea id="hdesc" maxlength="160" rows="2" placeholder="z. B. Einmal um den Block, ohne Handy">${esc(h.desc || '')}</textarea><div class="hint" style="margin:3px 0 0">Was genau gehört dazu? Steht klein unter der Quest.</div></div>
      <div class="field"><label>Mini-Version für schwere Tage (optional)</label><input id="hmini" value="${esc(h.mini || '')}" placeholder="z. B. 5 Min statt 30"></div>
      <div class="field"><label>Erinnerung um (optional)</label><div class="row" style="gap:6px"><input id="hrem" type="time" value="${h.remind || ''}" style="flex:1"><button class="btn sm" id="hremx" type="button">Keine</button></div><div class="hint">Nur an geplanten Tagen – und nur, wenn die Quest noch offen ist.</div></div>
      ${h.type !== 'once' ? todField(h) : ''}
      <div class="field ckfield"><label for="hckin">Checkliste <span class="muted">(optional)${h.type === 'once' ? '' : ' – Haken werden jeden Tag zurückgesetzt'}</span></label><div class="ckedit" id="hcl">${(h.checklist || []).map(x => ckEditRow(x.t)).join('')}</div><div class="ckaddrow"><input id="hckin" maxlength="60" placeholder="${(h.checklist || []).length ? 'Weiterer Punkt' : 'Erster Punkt, z. B. Aufwärmen'}" enterkeyhint="enter" aria-label="Neuer Checklisten-Punkt"><button type="button" class="btn sm ckadd" id="hckadd" aria-label="Punkt hinzufügen">+ Punkt</button></div></div>
      ${projPicker(h.project)}
      </div>
      ${btnRow(`<button class="btn ok" id="hsave">Speichern</button>${ex ? `<button class="btn" id="harch">${ex.archived ? '↩ Zurückholen' : 'Archivieren'}</button><button class="btn bad" id="hdel">Löschen</button>` : ''}`)}`, onDone); readable(body);
    body.classList.add('qform'); qcModalMark(body); // v3.212 · v3.344: im Clean-Modus im Clean-Stil ruhige Gestaltung (Abschnitte als helle Karten)
    { const mb = $('#hmore', body); if (mb) mb.onclick = () => { moreOpen = !moreOpen; const q = body.querySelector('.qmore'); if (q) q.classList.toggle('on', moreOpen); mb.classList.toggle('on', moreOpen); sfx('sel'); if (moreOpen) setTimeout(() => mb.scrollIntoView({block: 'start', behavior: 'smooth'}), 30); }; }
    const sync = () => { syncRepField(h); h.name = $('#hn').value; if ($('#hdesc')) h.desc = $('#hdesc').value.trim().slice(0, 160); if ($('#hproj') && $('#hproj').value.trim()) h.project = $('#hproj').value.trim().replace(/\s+/g, ' '); h.mini = $('#hmini').value; if ($('#hrem')) h.remind = $('#hrem').value || ''; if ($('#htg')) h.target = Math.max(0, +$('#htg').value || 0); if ($('#hu')) h.unit = $('#hu').value; if ($('#hst')) h.step = Math.max(1, +$('#hst').value || 1); if ($('#hdue')) h.due = $('#hdue').value; if ($('#hcl')) { const old = h.checklist || [], L = [...$('#hcl').querySelectorAll('.ckin')].map(i => i.value), pend = $('#hckin') ? $('#hckin').value : ''; if (pend.trim()) L.push(pend); h.checklist = L.map(t => t.trim()).filter(Boolean).map(t => ({t, done: (old.find(o => o.t === t) || {}).done || false})); } };
    { const qDirty = () => { try { sync(); } catch (e) { logErr('q:sync', e); } return _qSig(h) !== _q0 && (!!ex || !!String(h.name || '').trim() || !!String(h.desc || '').trim() || (h.checklist || []).length > 0); };
      const qKeep = () => { if (qDirty()) draftSave(_qdk, h, h.name || 'Neue Quest'); else draftDrop(_qdk); };
      modalGuard({keep: qKeep, dirty: qDirty}); body.addEventListener('input', () => { clearTimeout(body._qk); body._qk = setTimeout(qKeep, 700); });
      if (_qRest) _draftTossFn = () => { draftDrop(_qdk); closeModal(); habitModal(id, preset, onDone); }; }
    body.querySelectorAll('[data-hc]').forEach(b => b.onclick = () => { sync(); h.cat = b.dataset.hc; draw(); });
    bindRepField(body, h, sync, draw);
    { const sk = $('#hskip', body); if (sk) sk.onclick = () => { const was = sk.classList.contains('on'); closeModal(); if (was) unskipToday(ex.id); else skipToday(ex.id); }; }
    body.querySelectorAll('[data-tod]').forEach(b => b.onclick = () => { sync(); h.tod = b.dataset.tod; sfx('sel'); draw(); });
    body.querySelectorAll('[data-hpj]').forEach(b => b.onclick = () => { sync(); h.project = b.dataset.hpj; if ($('#hproj')) $('#hproj').value = ''; sfx('sel'); draw(); });
    { const nb = $('#hcnew', body); if (nb) nb.onclick = () => { sync(); S.ui.newCat = S.ui.newCat ? null : {col: NEWCAT_COLS[0], icon: NEWCAT_ICONS[0]}; draw(); setTimeout(() => { const f = $('#ncname'); if (f) { f.focus(); f.scrollIntoView({block: 'center', behavior: 'smooth'}); } }, 60); }; }
    body.querySelectorAll('[data-ccol]').forEach(b => b.onclick = () => { sync(); setCatColor(h.cat, b.dataset.ccol); sfx('sel'); draw(); });
    { const cd = $('#ccdel', body); if (cd) cd.onclick = () => { if (!cd.dataset.sure) return sureBox(cd, `Kategorie „${esc(CAT[h.cat].short)}“ löschen? Du kannst sie später wiederherstellen.`, 'Ja, löschen'); sync(); const cid = h.cat; const nm = CAT[cid] && CAT[cid].name; const catBackup = CAT[cid] ? {name: nm, short: CAT[cid].short, trait: CAT[cid].trait, col: CAT[cid].col, icon: CAT[cid].icon, custom: CAT[cid].custom} : null; deleteCustomCat(cid); if (!CATS.some(x => x.id === cid)) { h.cat = (ex && (S.habits.find(x => x.id === ex.id) || {}).cat) || CATS[0].id; undoRegister('cat', {catId: cid, catName: nm || cid}, 'Kategorie gelöscht'); toast(`Kategorie ${esc(nm)} gelöscht. <span class="undo" onclick="undoLast()">⏶ Rückgängig</span>`, 8000); } draw(); }; }
    if (S.ui.newCat) { const N = S.ui.newCat; const keep = () => { N.name = $('#ncname').value; N.trait = $('#nctrait').value; };
      body.querySelectorAll('[data-ncc]').forEach(b => b.onclick = () => { sync(); keep(); N.col = b.dataset.ncc; draw(); });
      body.querySelectorAll('[data-nci]').forEach(b => b.onclick = () => { sync(); keep(); N.icon = b.dataset.nci; draw(); });
      $('#ncno', body).onclick = () => { sync(); S.ui.newCat = null; draw(); };
      $('#ncok', body).onclick = () => { sync(); keep(); const name = (N.name || '').trim(); if (!name) return toast('Gib der Kategorie einen Namen.'); if (CATS.some(c => c.name.toLowerCase() === name.toLowerCase() || c.short.toLowerCase() === name.toLowerCase())) return toast('Diese Kategorie gibt es schon.');
        const c = addCustomCat(name, (N.trait || '').trim() || name, N.col, N.icon); h.cat = c.id; S.ui.newCat = null; sfx('ok'); toast(`✨ Kategorie <b>${esc(c.name)}</b> erstellt – trainiert ${esc(c.trait)}.`); draw(); }; }
    body.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { sync(); const p = PRESETS[h.cat][+b.dataset.pre]; h.name = p.t; h.rank = p.r; h.mini = p.mini || ''; h.type = p.type || 'check'; h.days = p.days || []; h.target = p.target || 0; h.unit = p.unit || ''; h.step = p.step || 1; draw(); });
    body.querySelectorAll('[data-ht]').forEach(b => b.onclick = () => { sync(); h.type = b.dataset.ht; draw(); });
    body.querySelectorAll('[data-hr]').forEach(b => b.onclick = () => { sync(); h.rank = b.dataset.hr; draw(); });
    body.querySelectorAll('[data-hd]').forEach(b => b.onclick = () => { sync(); const x = +b.dataset.hd; h.days = h.days.includes(x) ? h.days.filter(y => y !== x) : [...h.days, x]; draw(); });
    { const x = $('#hremx'); if (x) x.onclick = () => { $('#hrem').value = ''; }; }
    /* v3.349 (Andi, J8): Checkliste als eine Zeile je Punkt + Hinzufügen-Zeile statt eines Textfelds. Ändert nur das DOM (kein Neuaufbau, kein Springen). */
    { const box = $('#hcl', body), inp = $('#hckin', body); if (box && inp) {
      const add = () => { const t = inp.value.trim(); if (!t) return inp.focus(); box.insertAdjacentHTML('beforeend', ckEditRow(t)); inp.value = ''; inp.placeholder = 'Weiterer Punkt'; sfx('sel'); inp.focus(); };
      $('#hckadd', body).onclick = add; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(); } };
      box.onclick = e => { const d = e.target.closest('.ckdel'); if (!d) return; const r = d.closest('.ckrow'); if (r) { r.remove(); sfx('sel'); } };
    } }
    { const fb = $('#hfav'); if (fb) fb.onclick = () => { sync(); if (ex) { if (!h.name.trim()) return toast('Gib der Quest erst einen Namen.'); const on = favToggle(ex); Object.assign(h, {favId: ex.favId}); sfx(on ? 'ok' : 'sel'); toast(on ? '⭐ Als Favorit gespeichert.' : 'Favorit entfernt.'); } else { h._fav = !h._fav; sfx('sel'); } draw(); };
      const ff = $('#hfromfav'); if (ff) ff.onclick = () => favModal(true);
      const fs = $('#hfromstd'); if (fs) fs.onclick = () => { sync(); sfx('sel'); stdQuestPick(h.cat, p => habitModal(null, p, onDone), () => habitModal(null, Object.assign({}, h), onDone)); }; }
    $('#hsave').onclick = () => { sync(); if (h.remind && !S.settings.notif.on) { S.settings.notif.on = true; askNotifPermission(); }
      { const wantFav = h._fav; delete h._fav; if (h.name.trim()) { if (!ex && wantFav) { const f = favFromHabit(h); favList().push(f); h.favId = f.fid; } else if (ex) { const f = favOf(ex); const up = $('#hfavupd'); if (f && up && up.checked) { const nf = favFromHabit(h); Object.assign(f, nf, {fid: f.fid, saved: now()}); h.favId = f.fid; } } } } if (!h.name.trim()) return toast('Gib der Quest einen Namen.'); if (ex) Object.assign(ex, h); else S.habits.push(h); draftDrop(_qdk); closeModal(); sfx('ok'); afterChange(); if (!ex) questLoadHint(); };
    if (ex) $('#harch').onclick = () => { closeModal(); archiveHabit(id, !ex.archived); };
    if (ex) $('#hdel').onclick = () => { const db = $('#hdel'); const nDone = Object.keys(ex.log || {}).filter(d => doneOn(ex, d)).length + (ex.doneDate ? 1 : 0);
      if (!delAsk(db, {name: ex.name, attached: [nDone ? nDone + '× erledigt' : '', ex.best ? 'Rekord-Serie ' + ex.best : '', streakOf(ex) ? 'laufende Serie ' + streakOf(ex) : '', (ex.checklist || []).length ? 'Checkliste' : '', ex.project ? 'Projekt „' + ex.project + '“' : '']})) return;
      { const o = S.habits.find(x => x.id === id); if (o) revokeHabitToday(o); } const habit = JSON.parse(JSON.stringify(S.habits.find(x => x.id === id) || ex)); S.habitTrash = (S.habitTrash || []).concat(S.habits.filter(x => x.id === id)).slice(-60); S.habits = S.habits.filter(x => x.id !== id); draftDrop(_qdk);
      const tid = trashPut('quest', habit.name, habit, nDone ? nDone + '× erledigt' : ''); closeModal(); afterChange(); toast(`Quest „${esc(ex.name)}“ liegt im Papierkorb. ${trashUndoLink(tid)}`, 8000); };
  };
  draw();
}
/* v3.242 (Wunsch von Andi): Im „Neue Quest“-Fenster klein die Standard-Quests aus der Start-Auswahl (PRESETS) anbieten.
   Kompakt: Kategorie-Leiste oben, darunter die Vorlagen dieser Kategorie als Liste; ein Tipp füllt das Neue-Quest-Fenster aus
   (Name, Kategorie, Rang, Art, Mini-Version …) – gespeichert wird erst dort. Schon vorhandene Quests sind mit ✓ markiert.
   onPick(preset) öffnet das Formular mit der Vorlage, onBack() kehrt ohne Auswahl zurück. */
function stdQuestPreset(cat, p) { return { name: p.t, cat, type: p.type || 'check', rank: p.r, mini: p.mini || '', target: p.target || 0, unit: p.unit || '', step: p.step || 1, days: p.days || [] }; }
function stdQuestPick(cat0, onPick, onBack) {
  const cats = CATS.filter(c => PRESETS[c.id] && PRESETS[c.id].length); if (!cats.length) return onBack && onBack();
  let cat = cats.some(c => c.id === cat0) ? cat0 : cats[0].id; const have = new Set(S.habits.filter(h => !h.archived).map(h => h.name.trim().toLowerCase()));
  const draw = () => {
    const c = CAT[cat], list = PRESETS[cat] || [];
    const body = openModal('Standard-Quests', `<p class="muted" style="margin:0 0 8px">Tipp auf eine Vorlage – sie landet im Neue-Quest-Fenster, dort kannst du noch alles anpassen.</p>
      <div class="sqmini-cats">${cats.map(x => `<button type="button" class="chip ${x.id === cat ? 'on' : ''}" data-sqc="${x.id}" style="--cc:${x.col}">${catIc(x, 16)} ${esc(x.short)}</button>`).join('')}</div>
      <div class="sqmini-list">${list.map((p, i) => { const got = have.has(String(p.t).trim().toLowerCase()); return `<button type="button" class="sqmini ${got ? 'got' : ''}" data-sqp="${i}" style="--cc:${c.col}"><span class="grow">${esc(p.t)}${p.mini ? `<small>Mini: ${esc(p.mini)}</small>` : ''}</span><i>${got ? '✓ schon da' : 'Rang ' + esc(p.r || 'C')}</i></button>`; }).join('')}</div>
      ${btnRow('<button class="btn" id="sqback" type="button">Zurück</button>')}`); readable(body);
    body.querySelectorAll('[data-sqc]').forEach(b => b.onclick = () => { cat = b.dataset.sqc; sfx('sel'); draw(); });
    body.querySelectorAll('[data-sqp]').forEach(b => b.onclick = () => { const p = (PRESETS[cat] || [])[+b.dataset.sqp]; if (!p) return; sfx('ok'); closeModal(); onPick(stdQuestPreset(cat, p)); });
    $('#sqback', body).onclick = () => { sfx('sel'); closeModal(); if (onBack) onBack(); };
  };
  draw();
}
/* v3.349 (Andi, H3): Zwei Ebenen statt langer Klappliste – erst ein 3×3-Raster der Kategorien, dann die 8 Vorlagen
   der gewählten Kategorie mit „Zurück“. Das Fenster wird nur EINMAL geöffnet; beim Ebenenwechsel tauscht nur der Inhalt
   (kein Neuaufbau, kein Springen). Auswahl bleibt über beide Ebenen erhalten. Kein Scrollen auf 360×740. */
function starterQuests(fromOnboarding) {
  const sel = new Set(); const have = new Set(S.habits.map(h => h.name)); let cat = null;
  const cats = CATS.filter(c => PRESETS[c.id]);
  const nIn = cid => PRESETS[cid].filter((q, i) => sel.has(cid + i)).length;
  const okTxt = () => sel.size ? sel.size + (sel.size === 1 ? ' Quest übernehmen' : ' Quests übernehmen') : (fromOnboarding ? 'Später – überspringen' : 'Schließen');
  const sub = p => p.mini ? 'Mini: ' + esc(p.mini) : (p.type === 'count' ? 'Zählen' : p.type === 'once' ? 'Einmalig' : p.days ? p.days.map(x => WD[x]).join(' ') : 'täglich');
  const body = openModal('Quests auswählen', `<div id="sqin"></div>
    <div class="obfoot sqfoot"><button class="btn" id="sqnew" type="button">＋ Eigene Quest</button><button class="btn pri grow" id="sqok" type="button">${okTxt()}</button></div>`, fromOnboarding ? obOnClose('quests') : null);
  body.closest('.sheet').classList.add('obsheet', 'sqsheet');
  const box = $('#sqin', body);
  const grid = () => `<p class="obintro">Tippe eine Kategorie an. Jede trainiert eine Eigenschaft deines Pixelmonsters.</p>
    <div class="sqgrid">${cats.map(c => { const n = nIn(c.id); return `<button class="sqcat" type="button" data-sqcat="${c.id}" style="--cc:${c.col}">${catIc(c, 26)}<b>${esc(c.short)}</b><small>${esc(c.trait)}</small><span class="sqn${n ? '' : ' off'}">${n}</span></button>`; }).join('')}</div>`;
  const list = cid => { const c = CAT[cid]; return `<div class="sqhead" style="--cc:${c.col}"><button class="btn sqback" type="button" id="sqback" aria-label="Zurück zu den Kategorien">‹ Zurück</button>${catIc(c, 22)}<span class="grow"><b>${esc(c.name)}</b><small>trainiert ${esc(c.trait)}</small></span></div>
    <div class="sqlist">${PRESETS[cid].map((p, i) => { const k = cid + i, on = sel.has(k), dup = have.has(p.t); return `<button class="pickrow sqrow ${on ? 'on' : ''} ${dup ? 'have' : ''}" type="button" data-pk="${k}" ${dup ? 'disabled' : ''}><span class="chk ${on ? 'on' : ''}">${on ? '✓' : ''}</span><span class="grow"><b>${esc(p.t)}</b><small>${dup ? 'Schon angelegt' : sub(p)}</small></span>${rankBadge(p.r)}</button>`; }).join('')}</div>`; };
  const draw = () => {
    box.innerHTML = cat ? list(cat) : grid(); hydrate(box);
    box.querySelectorAll('[data-sqcat]').forEach(b => b.onclick = () => { cat = b.dataset.sqcat; sfx('sel'); draw(); });
    const bk = $('#sqback', box); if (bk) bk.onclick = () => { cat = null; sfx('sel'); draw(); };
    box.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const k = b.dataset.pk, on = !sel.has(k); if (on) sel.add(k); else sel.delete(k); sfx('sel');
      b.classList.toggle('on', on); const ck = b.querySelector('.chk'); if (ck) { ck.classList.toggle('on', on); ck.textContent = on ? '✓' : ''; }
      $('#sqok', body).textContent = okTxt(); });
  };
  const commit = () => sel.forEach(k => { const c = k.replace(/\d+$/, ''), i = +k.slice(c.length); const p = PRESETS[c][i]; S.habits.push({id: uid(), name: p.t, cat: c, type: p.type || 'check', rank: p.r, mini: p.mini || '', target: p.target || 0, unit: p.unit || '', step: p.step || 1, days: p.days || [], due: '', checklist: [], created: now(), log: {}}); });
  $('#sqok', body).onclick = () => {
    commit();
    closeModal(); save(); if (fromOnboarding) obNext('quests'); else afterChange();   // v3.275: Erststart → Gegner (feste Reihenfolge)
  };
  // Eigene Quest: schon angehakte Vorlagen werden übernommen, dann öffnet das normale „Neue Quest“-Fenster.
  $('#sqnew', body).onclick = () => {
    commit(); sel.clear(); save(); sfx('sel');
    if (fromOnboarding) habitModal(null, null, () => obNext('quests'));
    else { afterChange(); habitModal(); }
  };
  draw();
}

