/* ===== v3.71: Fristen – Hinweise vor, an und nach dem Fälligkeitsdatum (Quests & Projekte) ===== */
// Stufen: ok (mehr als 3 Tage) · soon (1–3 Tage) · today (heute) · over (abgelaufen)
function dueState(d) { return d < 0 ? 'over' : d === 0 ? 'today' : d <= 3 ? 'soon' : 'ok'; }
function dueText(d) { return d < 0 ? `seit ${-d} ${-d === 1 ? 'Tag' : 'Tagen'} überfällig` : d === 0 ? 'heute fällig' : d === 1 ? 'morgen fällig' : `noch ${d} Tage`; }
function dueChip(due) { if (!due) return ''; const d = kDays(dkey(), due), st = dueState(d); return `<span class="dchip dc-${st}">${{over: '🔴', today: '🟠', soon: '🟡', ok: '🟢'}[st]} ${dueText(d)}</span>`; }
// alle offenen Dinge mit Frist, nach Dringlichkeit sortiert
function dueItems() {
  const k = dkey(), L = [];
  (S.habits || []).forEach(h => { if (h.type === 'once' && h.due && !h.doneDate && !h.archived) L.push({kind: 'q', id: h.id, name: h.name, due: h.due, d: kDays(k, h.due)}); });
  Object.entries(S.projects || {}).forEach(([n, m]) => { if (!m || !m.due || m.doneAt) return; const P = projProgress(n); if (P.tasks.length && P.tDone === P.tasks.length && !P.rep.length) return; L.push({kind: 'p', name: n, due: m.due, d: kDays(k, m.due)}); });
  return L.sort((a, b) => a.d - b.d);
}
// Hinweis-Banner (Pixel-Reiter): nur bei abgelaufen, heute oder in den nächsten 3 Tagen – v3.90: wegklickbar
function dueWorst() { const A = dueItems().filter(x => x.d <= 3); return A.length ? {A, w: A[0].d, key: dkey() + ':' + dueState(A[0].d) + ':' + A.length} : null; }
function dueBanner() {
  const W = dueWorst(); if (!W || S.ui.dueHide === W.key) return ''; const {A, w} = W;
  const st = dueState(w), lines = A.slice(0, 3).map(x => `${x.kind === 'p' ? '📁' : '📌'} <b>${esc(x.name)}</b> – ${dueText(x.d)}`).join('<br>');
  return `<div class="banner duebn dc-${st}" id="duebanner"><span class="duebic">${ic('hourglass', ['#ffffff', '', st === 'over' ? '#ff3d3d' : '#ff8a3d'], 30, 1)}</span><div class="grow"><b class="px duebt">${w < 0 ? 'FRIST ABGELAUFEN' : w === 0 ? 'HEUTE FÄLLIG' : 'FRIST NAHT'}</b><div class="duebl">${lines}${A.length > 3 ? `<br><small>+ ${A.length - 3} weitere</small>` : ''}</div></div><button class="btn sm pri">ANSEHEN</button><button class="btn sm" id="duex" title="Ausblenden – kommt erst wieder, wenn es dringender wird" aria-label="Hinweis ausblenden">✕</button></div>`;
}
// Quests-Reiter: kompakte Leiste statt großem Banner – antippen filtert auf Fristen
function dueStrip() {
  const W = dueWorst(); if (!W) return ''; const {A, w} = W, st = dueState(w), x = A[0];
  return `<button class="qdue dc-${st}" data-qc="${dueItems().some(y => y.kind === 'q') ? 'due' : 'all'}"><span class="qdueic">${ic('hourglass', ['#ffffff', '', st === 'over' ? '#ff3d3d' : '#ff8a3d'], 22, 1)}</span><span class="grow"><b>${w < 0 ? 'FRIST ABGELAUFEN' : w === 0 ? 'HEUTE FÄLLIG' : 'FRIST NAHT'}</b><small>${x.kind === 'p' ? 'Projekt ' : ''}${esc(x.name)} · ${dueText(x.d)}${A.length > 1 ? ` · +${A.length - 1}` : ''}</small></span><em>▸</em></button>`;
}
function dueGo() {
  if ($('#mod')) closeModal();
  if (S.ui.tab !== 'quests') { resetTransientUI('quests'); S.ui.tab = 'quests'; try { _tabMem._restore = null; } catch (e) { logErr('76:22', e); } save(); renderNav(); renderTop(); renderView(); window.scrollTo(0, 0); }
}
// Das Pixelmonster erwähnt Fristen – höchstens einmal pro Lage und Tag
function dueSay() {
  if (pixelWorldPaused() || !S || !S.pet || S.pet.stage === 0 || S.pet.dead || S.trip || document.hidden || $('#mod')) return;
  const A = dueItems().filter(x => x.d <= 1); if (!A.length) return;
  const x = A[0], key = dkey() + ':' + dueState(x.d) + ':' + A.length; if (S.dueSaid === key) return;
  const nm = x.name.length > 22 ? x.name.slice(0, 21) + '…' : x.name;
  const txt = x.d < 0 ? pick([`Psst … bei „${nm}“ ist die Frist abgelaufen. Noch nicht zu spät!`, `„${nm}“ wartet schon etwas. Ein kleiner Schritt reicht! ⏰`])
    : x.d === 0 ? pick([`Heute ist „${nm}“ fällig! Du schaffst das. ⏳`, `Kleine Erinnerung: „${nm}“ ist heute dran!`])
    : pick([`Morgen ist „${nm}“ fällig – heute schon ein Stück? ⏳`, `„${nm}“ läuft bald ab. Ich drück dir die Daumen!`]);
  if (petSay(txt)) { S.dueSaid = key; save(); }
}
setTimeout(() => { try { dueSay(); } catch (e) { logErr('76:35', e); } }, 8000); setInterval(() => { try { dueSay(); } catch (e) { logErr('76:35', e); } }, 10 * 6e4);
