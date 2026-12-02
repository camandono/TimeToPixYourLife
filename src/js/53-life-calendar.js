/* ================= LEBENS-KALENDER (Quests + Tagebuch + Stimmung + Schritte + Arena) ================= */
const CAL_LENSES = [['quests', '✅ Quests'], ['mood', '🙂 Stimmung'], ['energy', '🔋 Energie'], ['steps', '👣 Schritte'], ['arena', '⚔️ Arena'], ['diary', '📖 Tagebuch']];
let calMonth3 = null;
function calDayInfo(dk) {
  const k = dkey(); const future = dk > k;
  const sch = S.habits.filter(h => (h.type !== 'once' && isSched(h, dk) && fmtD(new Date(h.created)) <= dk) || (h.type === 'once' && (h.due === dk || h.doneDate === dk)));
  const done = future ? 0 : sch.filter(h => h.type === 'once' ? h.doneDate === dk : doneOn(h, dk)).length;
  const ev = S.events.filter(e => e.d === dk);
  return {future, sch, done, ev, mood: S.moods[dk], energy: (S.checkin[dk] || {}).energy, steps: (S.steps || {})[dk] || 0, hard: !!S.hard[dk], rest: isRest(dk),
    diary: (S.diary || []).filter(e => e.d === dk), wins: (S.wins || []).filter(w => w.d === dk), mini: (S.mini || {})[dk] || [],
    resist: ev.filter(e => e.k === 'resist').length, relapse: ev.filter(e => e.k === 'relapse').length, photos: (S.photos || []).filter(p => p.d === dk)};
}
function calModal(dayKey) {
  const k = dkey(); if (!calMonth3) calMonth3 = (dayKey || k).slice(0, 7); const lens = S.ui.calLens || 'quests';
  const [y, m] = calMonth3.split('-').map(Number); const first = new Date(y, m - 1, 1); const off = (first.getDay() + 6) % 7; const n = new Date(y, m, 0).getDate(); const goal = stepsCfg().goal;
  const colorFor = (I) => {
    if (I.future) return '#f6f1ff';
    switch (lens) {
      case 'quests': { if (I.hard || I.rest) return '#c9b8ff'; const r = I.sch.length ? I.done / I.sch.length : I.done ? 1 : 0; return r === 0 ? '#ffffff' : r < .34 ? '#c8f0c8' : r < .67 ? '#7ad97a' : '#2a9a3a'; }
      case 'mood': return I.mood ? MOODS[I.mood.m][1] : '#ffffff';
      case 'energy': return I.energy === 'low' ? '#ff8a8a' : I.energy === 'normal' ? '#ffd43b' : I.energy === 'high' ? '#51cf66' : '#ffffff';
      case 'steps': { if (!I.steps) return '#ffffff'; const r = I.steps / goal; return r >= 1 ? '#2a9a3a' : r >= .66 ? '#7ad97a' : r >= .33 ? '#c8f0c8' : '#eef8ee'; }
      case 'arena': return I.relapse ? '#ff8a8a' : I.resist ? '#7ad97a' : '#ffffff';
      case 'diary': return I.diary.length >= 2 ? '#7a4fd9' : I.diary.length ? '#c9b8ff' : '#ffffff';
    }
  };
  let cells = '<b>Mo</b><b>Di</b><b>Mi</b><b>Do</b><b>Fr</b><b>Sa</b><b>So</b>' + '<i class="empty"></i>'.repeat(off);
  for (let d = 1; d <= n; d++) {
    const dk = `${y}-${pad(m)}-${pad(d)}`; const I = calDayInfo(dk); const bg = colorFor(I); const darkBg = ['#2a9a3a', '#7a4fd9'].includes(bg);
    const marks = I.future ? (I.sch.length ? `<span class="cn">${I.sch.length}</span>` : '') : [I.diary.length ? '📖' : '', I.hard ? '🌧' : '', I.wins.length ? '★' : '', I.steps >= goal ? '👣' : ''].filter(Boolean).slice(0, 2).join('');
    cells += `<i data-cd="${dk}" class="${dk === k ? 'today' : ''} ${dk === dayKey ? 'sel' : ''}" style="background:${bg};${darkBg ? 'color:#fff' : ''}">${d}${!I.future && I.mood && lens !== 'mood' ? `<span class="cm">${MOODS[I.mood.m][2]}</span>` : ''}${marks ? (I.future ? marks : `<span class="cmk">${marks}</span>`) : ''}${I.sch.some(h => h.type === 'once' && h.due === dk) ? '<em class="due"></em>' : ''}</i>`;
  }
  const legend = {quests: [['#ffffff', 'nichts'], ['#c8f0c8', 'etwas'], ['#7ad97a', 'viel'], ['#2a9a3a', 'fast alles'], ['#c9b8ff', 'schwerer Tag/Ruhetag']], mood: MOODS.map(x => [x[1], x[2] + ' ' + x[0]]), energy: [['#ff8a8a', 'Wenig'], ['#ffd43b', 'Normal'], ['#51cf66', 'Volle Power']], steps: [['#c8f0c8', '< ⅔ Ziel'], ['#7ad97a', '≥ ⅔'], ['#2a9a3a', 'Ziel erreicht']], arena: [['#7ad97a', 'widerstanden'], ['#ff8a8a', 'Rückfall']], diary: [['#c9b8ff', '1 Eintrag'], ['#7a4fd9', '2+ Einträge']]}[lens];
  // Monats-Zusammenfassung
  const days = Array.from({length: n}, (_, i) => `${y}-${pad(m)}-${pad(i + 1)}`).filter(d => d <= k); const infos = days.map(calDayInfo);
  const sum = {q: infos.reduce((a, I) => a + I.done, 0), dia: infos.reduce((a, I) => a + I.diary.length, 0), hard: infos.filter(I => I.hard).length, steps: infos.reduce((a, I) => a + I.steps, 0), res: infos.reduce((a, I) => a + I.resist, 0), wins: infos.reduce((a, I) => a + I.wins.length, 0)};
  // Tages-Detail
  const dk = dayKey || k; const I = calDayInfo(dk); const dd = fromKey(dk);
  const chip = (t) => `<span class="cchip">${t}</span>`;
  const detail = `<div class="panel" id="caldetail" style="margin:10px 0 0"><b class="px" style="font-size:9px">${['SONNTAG', 'MONTAG', 'DIENSTAG', 'MITTWOCH', 'DONNERSTAG', 'FREITAG', 'SAMSTAG'][dd.getDay()]}, ${deDate(dk)}${dk === k ? ' · HEUTE' : ''}</b>
    ${I.future ? '' : `<div class="cchips mt">${[I.mood ? chip(MOODS[I.mood.m][2] + ' ' + MOODS[I.mood.m][0]) : '', I.energy ? chip('🔋 ' + ENERGY[I.energy][0]) : '', I.sch.length || I.done ? chip(`✅ ${I.done}/${I.sch.length} Quests`) : '', I.steps ? chip(`👣 ${fmtN(I.steps)}`) : '', I.hard ? chip('🌧 Schwerer Tag') : '', I.rest ? chip('😴 Ruhetag') : '', I.mini.length ? chip(`🔹 ${I.mini.length} Mini`) : '', I.resist ? chip(`⚔️ ${I.resist}× widerstanden`) : '', I.relapse ? chip(`💥 ${I.relapse}× Rückfall`) : ''].join('') || '<span class="muted">Keine Daten an diesem Tag.</span>'}</div>`}
    <h4 class="sub">${I.future ? 'Geplante Quests' : 'Quests'}</h4>${I.sch.length ? I.sch.map(h => { const c = CAT[h.cat]; const ok = !I.future && (h.type === 'once' ? h.doneDate === dk : doneOn(h, dk)); return `<div class="calq" style="--cc:${c.col}"><span class="chk ${ok ? 'on' : ''}" style="width:24px;height:24px;font-size:9px">${ok ? '✓' : I.future ? '' : '–'}</span><span class="grow">${esc(h.name)}<br><small class="muted">${c.short} · ${h.type === 'once' ? 'einmalig' + (h.due ? ', fällig' : '') : h.days && h.days.length ? h.days.map(x => WD[x]).join(' ') : 'täglich'}</small></span>${rankBadge(h.rank || 'C')}</div>`; }).join('') : '<p class="muted">Keine Quests geplant.</p>'}
    ${I.mini.length ? `<h4 class="sub">Mini-Quests</h4>${I.mini.map(id => `<div class="logrow">🔹 ${esc(miniName(id))}</div>`).join('')}` : ''}
    ${I.wins.length ? `<h4 class="sub">Kleine Siege</h4>${I.wins.map(w => `<div class="logrow">★ ${esc(w.t)}</div>`).join('')}` : ''}
    ${!I.future ? `<h4 class="sub">Tagebuch</h4>${!diaryUnlocked() && I.diary.length ? `<button class="btn" id="calunlock" data-day="${dk}">🔒 ${I.diary.length} ${I.diary.length === 1 ? 'Eintrag' : 'Einträge'} – mit ${diaryMode() === 'pw' ? 'Passwort' : 'Fingerabdruck'} öffnen</button>` : I.diary.length ? I.diary.sort((a, b) => a.t - b.t).map(e => diaryCard(e, true)).join('') : '<p class="muted">Kein Eintrag.</p>'}<button class="btn sm" id="caldiary">✎ Eintrag für ${dk === k ? 'heute' : deDate(dk)}</button>` : ''}
    ${I.photos.length ? `<h4 class="sub">Fotos</h4><div class="row wrap" style="gap:6px">${I.photos.map(p => `<img src="${p.img}" class="dphoto sm">`).join('')}</div>` : ''}
    ${!I.future && I.ev.length ? `<details class="mt"><summary class="muted">Alle ${I.ev.length} Protokoll-Einträge</summary>${I.ev.map(e => `<div class="logrow"><span class="lt">${pad(new Date(e.t).getHours())}:${pad(new Date(e.t).getMinutes())}</span><span class="grow"><b>${EV_NAMES[e.k] || e.k}</b> ${evDetail(e)}</span></div>`).join('')}</details>` : ''}</div>`;
  const body = openModal('📅 Lebens-Kalender', `<div class="chips wrapchips">${CAL_LENSES.map(([id, nm]) => `<button class="chip ${lens === id ? 'on' : ''}" data-lens="${id}">${nm}</button>`).join('')}</div>
    <div class="row mt" style="justify-content:space-between"><button class="btn sm" id="cprev">◀</button><b class="px" style="font-size:10px">${MONTHS[m - 1]} ${y}</b><button class="btn sm" id="cnext">▶</button></div>
    <div class="cal2 mt">${cells}</div>
    <div class="stleg">${legend.map(([c, t]) => `<span><i style="background:${c};border:1px solid #0003"></i>${t}</span>`).join('')}</div>
    <p class="hint" style="margin:4px 0">Symbole: 📖 Tagebuch · 🌧 schwerer Tag · ★ kleiner Sieg · 👣 Schrittziel · Zahl = geplante Quests · roter Punkt = fällig</p>
    <div class="kgrid">${[['Quests', sum.q], ['Tagebuch', sum.dia], ['Schwere Tage', sum.hard], ['Schritte', fmtN(sum.steps)], ['Widerstanden', sum.res], ['Kl. Siege', sum.wins]].map(([a, b]) => `<div class="kt"><small>${a}</small><b>${b}</b></div>`).join('')}</div>
    ${detail}`);
  readable(body); hydrate(body);
  body.querySelectorAll('[data-lens]').forEach(b => b.onclick = () => { S.ui.calLens = b.dataset.lens; sfx('sel'); save(); calModal(dayKey); });
  $('#cprev', body).onclick = () => { const d = new Date(y, m - 2, 1); calMonth3 = fmtD(d).slice(0, 7); calModal(); };
  $('#cnext', body).onclick = () => { const d = new Date(y, m, 1); calMonth3 = fmtD(d).slice(0, 7); calModal(); };
  body.querySelectorAll('[data-cd]').forEach(b => b.onclick = () => { calModal(b.dataset.cd); const el = $('#caldetail'); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); });
  const cdia = $('#caldiary', body); if (cdia) cdia.onclick = () => diaryEditor(null, dk);
  bindDiaryCards(body);
}

document.addEventListener('click', e => { const u = e.target.closest && e.target.closest('#calunlock'); if (!u) return; const d = u.dataset.day; if (diaryOk(() => calModal(d))) calModal(d); });
