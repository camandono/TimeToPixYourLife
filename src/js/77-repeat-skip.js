/* ===== v3.91: Flexible Wiederholung (X× pro Woche, alle X Tage, monatlich, jährlich) & Überspringen / Verschieben =====
   h.rep  = {m:'days'} (Standard, nutzt h.days) · {m:'week', n} · {m:'every', n} · {m:'month', d} · {m:'year', md:'MM-DD'}
   h.skip = ['YYYY-MM-DD', …]   wiederkehrende Quest an diesem Tag übersprungen – zählt nicht als verpasst
   h.snooze = 'YYYY-MM-DD'       einmalige Quest erst ab diesem Tag wieder offen                                    */
const REP_MODES = [['days', 'Wochentage'], ['week', 'X× pro Woche'], ['every', 'Alle X Tage'], ['month', 'Monatlich'], ['year', 'Jährlich']];
const repOf = h => (h && h.rep && h.rep.m) ? h.rep : {m: 'days'};
const isSkipped = (h, k) => !!(h.skip && h.skip.includes(k));
const weekStartK = k => kAdd(k, -((fromKey(k).getDay() + 6) % 7));
const dimOf = k => { const d = fromKey(k); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
// erledigte Tage in der Woche von k (Mo–So), ohne k selbst, nur bis heute
function weekDoneCount(h, k, upto = dkey()) { let c = 0; const ws = weekStartK(k); for (let i = 0; i < 7; i++) { const d = kAdd(ws, i); if (d > upto) break; if (d !== k && doneOn(h, d)) c++; } return c; }
function weekInfo(h, k = dkey()) { const n = Math.max(1, +repOf(h).n || 1); const ws = weekStartK(k); let c = 0; for (let i = 0; i < 7; i++) { const d = kAdd(ws, i); if (d > k) break; if (doneOn(h, d)) c++; } return {n, c, left: Math.max(0, n - c), daysLeft: 7 - kDays(ws, k)}; }
function monthDueK(h, k) { const d = fromKey(k), want = Math.min(Math.max(1, +repOf(h).d || 1), dimOf(k)); return fmtD(new Date(d.getFullYear(), d.getMonth(), want)); }
function yearDueK(h, k) { const y = fromKey(k).getFullYear(); let [m, d] = String(repOf(h).md || '01-01').split('-').map(Number); m = clamp(m || 1, 1, 12); const dim = new Date(y, m, 0).getDate(); return fmtD(new Date(y, m - 1, Math.min(d || 1, dim))); }
function doneBetween(h, a, b) { for (let d = a; d < b; d = kAdd(d, 1)) if (doneOn(h, d)) return true; return false; } // [a, b)

function schedRule(h, k) {
  if (h.archived) return false; // v3.159: Archivierte Quests stehen nie an
  if (h.type === 'once') return h.doneDate ? h.doneDate === k : !(h.snooze && h.snooze > k);
  if (doneOn(h, k)) return true;
  if (isSkipped(h, k)) return false;
  const r = repOf(h), today = dkey();
  switch (r.m) {
    case 'week': { const n = Math.max(1, +r.n || 1); if (weekDoneCount(h, k, k < today ? kAdd(weekStartK(k), 6) : today) >= n) return false;
      return k >= today || fromKey(k).getDay() === 0; } // vergangene Tage zählen erst am Sonntag als verpasst
    case 'every': { const n = clamp(+r.n || 2, 2, 60); for (let i = 1; i < n; i++) if (doneOn(h, kAdd(k, -i))) return false; return true; }
    case 'month': { const due = monthDueK(h, k); return k >= due && !doneBetween(h, due, k); }
    case 'year': { const due = yearDueK(h, k); return k >= due && !doneBetween(h, due, k); }
    default: return !h.days || !h.days.length || h.days.includes(fromKey(k).getDay());
  }
}

// nächster geplanter Tag ab morgen (für „frei“-Hinweis)
function nextDueK(h, from = dkey()) { for (let i = 1; i <= 400; i++) { const k = kAdd(from, i); if (schedRule(h, k)) return k; } return null; }
function whenTxt(k) { const d = kDays(dkey(), k); return d === 1 ? 'morgen' : d === 2 ? 'übermorgen' : d < 7 ? 'am ' + WD[fromKey(k).getDay()] : 'am ' + deDate(k).slice(0, 6); }
function freeTxt(h) {
  const k = dkey();
  if (h.type === 'once') return h.snooze && h.snooze > k ? `verschoben auf ${whenTxt(h.snooze)}` : 'heute frei';
  if (isSkipped(h, k)) return 'heute übersprungen';
  const r = repOf(h);
  if (r.m === 'week') return 'Wochenziel erreicht';
  if (r.m === 'days') return 'heute frei';
  const nx = nextDueK(h); return nx ? `wieder ${whenTxt(nx)}` : 'heute frei';
}
function repLabel(h) {
  const r = repOf(h);
  if (r.m === 'week') { const w = weekInfo(h); return `${w.n}× pro Woche · ${w.c}/${w.n}`; }
  if (r.m === 'every') return `Alle ${clamp(+r.n || 2, 2, 60)} Tage`;
  if (r.m === 'month') return `Monatlich am ${Math.max(1, +r.d || 1)}.`;
  if (r.m === 'year') { const [m, d] = String(r.md || '01-01').split('-').map(Number); return `Jährlich am ${d}.${m}.`; }
  return h.days && h.days.length && h.days.length < 7 ? h.days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(x => WD[x]).join(' ') : 'Täglich';
}

// --- Quest-Fenster: „Wie oft?“ ---
function repField(h) {
  const r = repOf(h);
  const body = r.m === 'week' ? `<div class="repnum"><button type="button" data-rpn="-1">−</button><b>${Math.max(1, +r.n || 3)}×</b><button type="button" data-rpn="1">+</button><span>pro Woche, an beliebigen Tagen</span></div><div class="hint">Erledigt zählt Mo–So. Ist das Ziel erreicht, ist die Quest für den Rest der Woche frei. Verpasst ist sie erst, wenn die Woche ohne Ziel endet.</div>`
    : r.m === 'every' ? `<div class="repnum"><button type="button" data-rpn="-1">−</button><b>${clamp(+r.n || 2, 2, 60)}</b><button type="button" data-rpn="1">+</button><span>Tage nach dem letzten Erledigen</span></div><div class="hint">Erledigst du sie später, verschiebt sich der nächste Termin mit. Z. B. Pflanzen gießen.</div>`
    : r.m === 'month' ? `<div class="repnum"><button type="button" data-rpn="-1">−</button><b>${Math.max(1, +r.d || 1)}.</b><button type="button" data-rpn="1">+</button><span>des Monats</span></div><div class="hint">Ab diesem Tag offen, bis du sie erledigst. Gibt es den Tag nicht (z. B. 31.), gilt der letzte des Monats.</div>`
    : r.m === 'year' ? `<div class="row" style="gap:6px;align-items:center"><input id="hrepmd" type="date" value="${new Date().getFullYear()}-${r.md || fmtD(new Date()).slice(5)}" style="flex:1"></div><div class="hint">Nur Tag und Monat zählen. Ab dann offen, bis du sie erledigst.</div>`
    : `<div class="row wrap">${[1, 2, 3, 4, 5, 6, 0].map(x => `<button class="chip ${h.days.includes(x) ? 'on' : ''}" data-hd="${x}" type="button">${WD[x]}</button>`).join('')}</div><div class="hint">Nichts gewählt = täglich.</div>`;
  return `<div class="field repfield"><label>Wie oft?</label><div class="repseg">${REP_MODES.map(([v, n]) => `<button type="button" data-rpm="${v}" class="${r.m === v ? 'on' : ''}">${n}</button>`).join('')}</div>${body}</div>`;
}
function bindRepField(body, h, sync, draw) {
  body.querySelectorAll('[data-rpm]').forEach(b => b.onclick = () => { sync(); const m = b.dataset.rpm; const o = repOf(h);
    h.rep = m === 'days' ? {m} : m === 'week' ? {m, n: o.m === 'week' ? o.n : 3} : m === 'every' ? {m, n: o.m === 'every' ? o.n : 3} : m === 'month' ? {m, d: o.m === 'month' ? o.d : new Date().getDate()} : {m, md: o.md || fmtD(new Date()).slice(5)};
    sfx('sel'); draw(); });
  body.querySelectorAll('[data-rpn]').forEach(b => b.onclick = () => { sync(); const r = repOf(h), d = +b.dataset.rpn;
    if (r.m === 'week') r.n = clamp((+r.n || 3) + d, 1, 7); else if (r.m === 'every') r.n = clamp((+r.n || 2) + d, 2, 60); else if (r.m === 'month') r.d = clamp((+r.d || 1) + d, 1, 31);
    h.rep = Object.assign({}, r); sfx('sel'); draw(); });
}
function syncRepField(h) { const i = $('#hrepmd'); if (i && i.value) h.rep = {m: 'year', md: i.value.slice(5)}; }

// --- Überspringen / Verschieben ---
function skipToday(id) {
  const h = S.habits.find(x => x.id === id); if (!h) return; const k = dkey();
  if (h.type === 'once') { if (h.doneDate) return; h.snooze = kAdd(k, 1); track('quest_snooze', {hid: h.id, name: h.name}); sfx('sel'); afterChange(); toast(`⏭ <b>${esc(h.name)}</b> auf morgen verschoben.`); return; }
  if (doneOn(h, k)) return toast('Schon erledigt – nichts zu überspringen.');
  h.skip = (h.skip || []).filter(d => kDays(d, k) <= 60); if (!h.skip.includes(k)) h.skip.push(k);
  track('quest_skip', {hid: h.id, name: h.name}); sfx('sel'); afterChange(); toast(`⏭ <b>${esc(h.name)}</b> heute übersprungen.<br><small>Deine Serie bleibt. Rückgängig im Quest-Fenster.</small>`);
}
function unskipToday(id) {
  const h = S.habits.find(x => x.id === id); if (!h) return; const k = dkey();
  if (h.type === 'once') delete h.snooze; else h.skip = (h.skip || []).filter(d => d !== k);
  sfx('sel'); afterChange(); toast('Wieder für heute eingeplant.');
}
function skipBox(h) {
  if (!h || !S.habits.some(x => x.id === h.id)) return '';
  const k = dkey(), once = h.type === 'once';
  if (once && h.doneDate) return '';
  const skipped = once ? !!(h.snooze && h.snooze > k) : isSkipped(h, k);
  if (!once && !skipped && (doneOn(h, k) || !schedRule(h, k))) return '';
  return `<button type="button" class="skipbox ${skipped ? 'on' : ''}" id="hskip"><span class="grow"><b>${skipped ? (once ? 'Verschiebung aufheben' : 'Doch heute machen') : once ? 'Auf morgen schieben' : 'Heute überspringen'}</b><small>${skipped ? (once ? `Ist gerade verschoben auf ${whenTxt(h.snooze)}.` : 'Heute ist sie übersprungen.') : once ? 'Verschwindet für heute aus „Offen“. Eine Frist bleibt, wie sie ist.' : 'Zählt nicht als verpasst – deine Serie bleibt.'}</small></span><em>⏭</em></button>`;
}

// --- Wischen nach links auf einer Quest-Karte = überspringen / verschieben ---
function bindQuestSwipe(root = document) {
  root.querySelectorAll('.qcard[data-hid], .qc-card[data-hid]').forEach(card => { // v3.331: auch Clean-Karten
    if (card._sw) return; card._sw = 1; let x0 = 0, y0 = 0, dx = 0, on = false, lock = '';
    card.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; x0 = e.clientX; y0 = e.clientY; dx = 0; on = true; lock = ''; }, {passive: true});
    card.addEventListener('pointermove', e => { if (!on) return; const mx = e.clientX - x0, my = e.clientY - y0;
      if (!lock) { if (Math.abs(mx) > 12 && Math.abs(mx) > Math.abs(my) * 1.5) lock = 'x'; else if (Math.abs(my) > 10) { lock = 'y'; on = false; return; } }
      if (lock === 'x') { dx = Math.min(0, mx); card.style.transform = `translateX(${dx}px)`; card.classList.toggle('swiping', dx < -70); } }, {passive: true});
    const end = () => { if (!on) return; on = false; if (lock !== 'x') return; const go = dx < -70; card.style.transition = 'transform .15s'; card.style.transform = ''; setTimeout(() => { card.style.transition = ''; card.classList.remove('swiping'); }, 160);   /* v3.289: Tipp oder Hochscrollen fasst die Karte nicht mehr an */
      if (lock === 'x') { card._noclick = true; setTimeout(() => card._noclick = false, 250); } if (go) skipToday(card.dataset.hid); };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', () => { on = false; card.style.transform = ''; card.classList.remove('swiping'); });
    card.addEventListener('click', e => { if (card._noclick) { e.stopPropagation(); e.preventDefault(); } }, true);
  });
}
