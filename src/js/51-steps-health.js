/* ================= SCHRITTZÄHLER (Health Connect) ================= */
// In der APK über @capgo/capacitor-health (Health Connect). Im Browser: manuell eintragen.
const healthPlugin = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Health;
function stepsCfg() { S.steps = S.steps || {}; const C = S.stepsCfg || (S.stepsCfg = {}); for (const [k, v] of Object.entries({goal: 8000, on: false, status: '', last: 0, rew: '', quest: ''})) if (C[k] === undefined) C[k] = v; if (!Array.isArray(C.quests)) C.quests = C.quest ? [C.quest] : []; return C; } // immer dasselbe Objekt – sonst gehen Ergebnisse verloren
const stepsToday = () => (S.steps || {})[dkey()] || 0;
const fmtN = n => Math.round(n).toLocaleString('de-DE');
let stepSyncing = false;
// Schritte pro Tag lesen. Neuere Plugin-Versionen haben queryAggregated, die eingebaute nur readSamples.
// Bei readSamples zählen mehrere Quellen (Handy + Uhr) doppelt – deshalb pro Tag die stärkste Quelle nehmen.
async function readStepDays(H, nDays) {
  const out = {}; const end = new Date(); const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - (nDays - 1));
  if (typeof H.queryAggregated === 'function') {
    try { const r = await H.queryAggregated({dataType: 'steps', startDate: start.toISOString(), endDate: end.toISOString(), bucket: 'day', aggregation: 'sum'}); (r && r.samples || []).forEach(s => { out[fmtD(new Date(s.startDate))] = Math.round(s.value || 0); }); return out; } catch (e) { logErr('51:13', e); }
  }
  for (let i = 0; i < nDays; i++) { // Tag für Tag, damit das Limit pro Abfrage nicht greift
    const a = new Date(start); a.setDate(start.getDate() + i); const b = new Date(a); b.setDate(a.getDate() + 1); if (a > end) break;
    const r = await H.readSamples({dataType: 'steps', startDate: a.toISOString(), endDate: (b > end ? end : b).toISOString(), limit: 10000});
    const bySrc = {}; (r && r.samples || []).forEach(s => { const k = s.sourceId || s.sourceName || s.platformId || 'x'; bySrc[k] = (bySrc[k] || 0) + (+s.value || 0); });
    const v = Math.round(Math.max(0, ...Object.values(bySrc))); if (v || i === nDays - 1) out[fmtD(a)] = v;
  }
  return out;
}
async function syncSteps(ask) {
  const C = stepsCfg(); const H = healthPlugin(); if (!H) { C.status = 'web'; return false; } if (stepSyncing) return false; stepSyncing = true;
  try {
    const av = await H.isAvailable(); C.diag = 'Verfügbar: ' + JSON.stringify(av); if (!av || !av.available) { C.status = 'unavailable'; C.reason = (av && av.reason) || ''; save(); return false; }
    if (ask === true) { const r = await H.requestAuthorization({read: ['steps'], write: []}); C.diag += ' · Antwort: ' + JSON.stringify(r); if (!((r && r.readAuthorized) || []).includes('steps')) { C.status = 'denied'; C.on = false; save(); return false; } C.on = true; }
    if (ask === 'manual') C.on = true;
    if (!C.on) return false;
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - 29);
    const days = await readStepDays(H, C.last ? 7 : 30); Object.entries(days).forEach(([d, v]) => { S.steps[d] = v; });
    C.last = now(); C.status = 'ok'; checkStepGoal(); save(); updateStepChip(); return true;
  } catch (e) { C.status = 'error'; C.reason = String(e && e.message || e); C.diag = (C.diag || '') + ' · Fehler: ' + C.reason; if (ask === 'manual') C.on = false; save(); return false; } finally { stepSyncing = false; }
}
function checkStepGoal() {
  const C = stepsCfg(); const d = dkey(); const n = stepsToday(); if (n < C.goal || C.rew === d) return; C.rew = d;
  const p = S.pet; const dbl = upgUse('schrittmedaille') ? 2 : 1; addCoins(10 * dbl); if (p && p.stage > 0 && !p.dead) { gainXP(15 * dbl); p.traits.fit = (p.traits.fit || 0) + 15; p.st.fun = Math.min(100, p.st.fun + 10); if (!anim) anim = {type: 'spinjump', t0: now(), idle: true}; }
  const auto = C.quests.map(id => S.habits.find(x => x.id === id)).filter(h => h && isSched(h, d) && !doneOn(h, d)); auto.forEach(h => { if (h.target) { h.log = h.log || {}; h.log[d] = Math.max(h.log[d] || 0, h.target); grantHabit(h); afterChange(); } else toggleHabit(h.id); }); if (auto.length) setTimeout(() => toast(`✓ Automatisch abgehakt: ${auto.map(h => esc(h.name)).join(', ')}`, 3500), 600);
  track('steps_goal', {steps: n}); sfx('fanfare'); toast(`👣 Schrittziel geschafft! ${fmtN(n)} Schritte · +10 Münzen${p && p.stage > 0 ? ', +15 XP Stärke' : ''}`, 3500); save(); renderTop();
}
function stepChip() {
  const C = stepsCfg(); const n = stepsToday(); const pr = Math.min(1, n / C.goal);
  const sub = C.on ? '' : healthPlugin() ? 'verbinden' : 'eintragen';
  return `<button class="stepchip ${n >= C.goal ? 'done' : ''}" id="stepchip" aria-label="Schritte"><span class="sci">${typeof pxLook === 'function' && pxLook() ? pxIcon('steps', 18) : '👣'}</span><span class="scv"><b>${n ? fmtN(n) : sub ? '+' : '0'}</b><small>${n ? Math.round(pr * 100) + '%' : 'SCHRITTE'}</small></span><i class="scb"><i style="width:${Math.round(pr * 100)}%"></i></i></button>`;
}
function updateStepChip() { const el = $('#stepchip'); if (!el) return; el.outerHTML = stepChip(); const n = $('#stepchip'); if (n) n.onclick = stepsModal; }
function stepsModal() {
  const C = stepsCfg(); const H = healthPlugin(); const k = dkey(); const n = stepsToday();
  const days = Array.from({length: 14}, (_, i) => kAdd(k, i - 13)); const vals = days.map(d => S.steps[d] || 0);
  const wk = days.slice(-7).map(d => S.steps[d] || 0); const avg = wk.reduce((a, b) => a + b, 0) / 7; const hit = days.filter(d => (S.steps[d] || 0) >= C.goal).length;
  const allQ = S.habits.filter(h => h.type !== 'once').sort((a, b) => (b.cat === 'fit') - (a.cat === 'fit') || (b.cat === 'health') - (a.cat === 'health'));
  const status = !H ? `<div class="ins" style="border-color:#ffcf3f">Hier in der Browser-Version kann ich Health Connect nicht erreichen – trag deine Schritte unten ein. In der <b>App (APK)</b> werden sie automatisch übernommen.</div>`
    : C.status === 'ok' && C.on ? `<div class="ins">✓ Mit <b>Health Connect</b> verbunden · zuletzt aktualisiert ${new Date(C.last).toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'})}</div>`
    : C.status === 'denied' ? `<div class="ins" style="border-color:#ff3d3d"><b>Health Connect hat den Zugriff nicht erlaubt.</b><br>So geht’s von Hand: <b>„Health Connect öffnen“</b> → App-Berechtigungen → <b>Pixel You</b> → „Schritte“ erlauben. Danach hier <b>„Ich habe es erlaubt“</b> tippen.</div>`
    : C.status === 'unavailable' ? `<div class="ins" style="border-color:#ff3d3d">Health Connect ist auf diesem Handy nicht verfügbar${C.reason ? ' (' + esc(C.reason) + ')' : ''}. Ab Android 14 ist es eingebaut, sonst im Play Store „Health Connect“ installieren.</div>`
    : C.status === 'error' ? `<div class="ins" style="border-color:#ff3d3d">Fehler beim Lesen: ${esc(C.reason || '')}</div>` : `<div class="ins" style="border-color:#3fa9ff">Verbinde Pixel You mit <b>Health Connect</b>. Die App liest nur deine Schritte – nichts wird gespeichert außer der Tagessumme auf deinem Handy.</div>`;
  const body = openModal('👣 Schrittzähler', `${status}
    <div class="stephero"><b>${fmtN(n)}</b><small>Schritte heute · Ziel ${fmtN(C.goal)}</small><div class="xpbar"><b style="width:${Math.min(100, n / C.goal * 100)}%"></b></div></div>
    ${H ? `<div class="row wrap" style="gap:6px">${C.on ? '<button class="btn pri grow" id="stsync">↻ Jetzt aktualisieren</button>' : '<button class="btn pri grow" id="stcon">Mit Health Connect verbinden</button>'}<button class="btn" id="sthc">Health Connect öffnen</button>${!C.on && C.status ? '<button class="btn" id="stman2">Ich habe es erlaubt</button>' : ''}</div>${C.diag ? `<details class="mt"><summary class="muted" style="font-size:13px">Technische Details (für Fehlersuche)</summary><code style="font-size:11px;word-break:break-all">${esc(C.diag)}</code></details>` : ''}` : ''}
    ${!C.on ? `<div class="field mt"><label>Schritte heute eintragen</label><div class="row" style="gap:6px"><input id="stman" type="number" inputmode="numeric" min="0" placeholder="z. B. 6500" value="${n || ''}"><button class="btn" id="stmanok">OK</button></div></div>` : ''}
    <div class="kgrid mt">${[['Ø 7 Tage', fmtN(avg)], ['Ziel erreicht', hit + ' / 14 T'], ['Rekord', fmtN(Math.max(0, ...Object.values(S.steps)))]].map(([a, b]) => `<div class="kt"><small>${a}</small><b>${b}</b></div>`).join('')}</div>
    ${vals.some(v => v > 0) ? `<div class="stcard mt"><div class="sthead"><div><b>Letzte 14 Tage</b><small>grün = Ziel erreicht</small></div></div>${cvs('st_steps', 140)}</div>` : '<div class="stcard mt stempty"><b>Noch keine Schritte</b><small>Sobald Schritte da sind (Health Connect oder oben eintragen), erscheint hier der Verlauf der letzten 14 Tage.</small></div>'}
    <div class="field"><label>Tagesziel</label><div class="chips wrapchips">${[5000, 6000, 8000, 10000, 12000, 15000].map(g => `<button class="chip ${C.goal === g ? 'on' : ''}" data-stg="${g}">${fmtN(g)}</button>`).join('')}</div></div>
    <div class="field"><label>Diese Quests automatisch abhaken, wenn das Ziel erreicht ist <small class="muted">(mehrere möglich)</small></label>${allQ.length ? `<div class="stqlist">${allQ.map(h => `<button class="stq ${C.quests.includes(h.id) ? 'on' : ''}" data-stq="${h.id}"><span class="chk ${C.quests.includes(h.id) ? 'on' : ''}">${C.quests.includes(h.id) ? '✓' : ''}</span>${catIc(CAT[h.cat], 18)}<span class="grow">${esc(h.name)}</span></button>`).join('')}</div>` : '<p class="muted">Noch keine Quests angelegt.</p>'}</div>
    <p class="hint">Ziel geschafft = +10 Münzen, +15 XP für Stärke und ein Freudensprung deines Pixelmonsters (einmal pro Tag).</p>`); readable(body);
  requestAnimationFrame(() => { if (!$('#st_steps')) return; stBars($('#st_steps'), days.map(dShort), vals, {colors: vals.map(v => v >= C.goal ? '#2f9e44' : ST_ACC), vfmt: v => fmtN(v) + ' Schritte', yfmt: v => v >= 1000 ? Math.round(v / 1000) + 'k' : v}); stTipBind(body); });
  const on = (s, f) => { const el = $(s, body); if (el) el.onclick = f; };
  on('#stcon', async () => { const ok = await syncSteps(true); stepsModal(); const sh = $('#modalRoot .sheet'); if (sh) sh.scrollTop = 0; toast(ok ? 'Verbunden! Deine Schritte werden übernommen.' : 'Noch keine Verbindung – Hinweis oben im Fenster.'); renderView(); });
  on('#stsync', async () => { await syncSteps(false); stepsModal(); });
  on('#stman2', async () => { const ok = await syncSteps('manual'); toast(ok ? 'Klappt! Schritte werden übernommen.' : 'Noch kein Zugriff – bitte in Health Connect „Schritte“ für Pixel You erlauben.'); stepsModal(); renderView(); });
  on('#sthc', async () => { try { await healthPlugin().openHealthConnectSettings(); } catch (e) { toast('Health Connect ließ sich nicht öffnen.'); } });
  on('#stmanok', () => { const v = Math.max(0, Math.round(+$('#stman').value || 0)); S.steps[k] = v; track('steps', {steps: v}); checkStepGoal(); save(); toast('Schritte eingetragen.'); stepsModal(); updateStepChip(); });
  body.querySelectorAll('[data-stg]').forEach(b => b.onclick = () => { C.goal = +b.dataset.stg; save(); checkStepGoal(); stepsModal(); updateStepChip(); });
  body.querySelectorAll('[data-stq]').forEach(b => b.onclick = () => { const id = b.dataset.stq; C.quests = C.quests.includes(id) ? C.quests.filter(x => x !== id) : [...C.quests, id]; const on = C.quests.includes(id); b.classList.toggle('on', on); const ck = b.querySelector('.chk'); ck.classList.toggle('on', on); ck.textContent = on ? '✓' : ''; sfx('sel'); save(); });
}
// Automatisch aktualisieren: beim Start, beim Zurückkehren in die App und alle 5 Minuten
let _stepT = 0;
function stepTick() { const C = stepsCfg(); if (C.on && healthPlugin() && now() - _stepT > 5 * 60000) { _stepT = now(); syncSteps(false); } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { _stepT = 0; stepTick(); } });

