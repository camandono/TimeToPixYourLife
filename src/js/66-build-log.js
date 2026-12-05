/* ================= BUILD-LOG: Wochenbericht (v3.334, Ideen-Runde 1 · D3.2) =================
   docs/26-story-konzept.md §6.3. Jeden Sonntag ab 18:00 (oder beim ersten Öffnen danach) entsteht EIN Bericht für Mo–So
   aus den vorhandenen Quest-Daten (weekStats). Anzeige: Logbuch (sagaLog 'build') und ruhige Hinweiskarte auf dem
   Retro-PC-Desktop. Nie als Popup; während Snake, Fokus oder Intro wird nichts erzeugt (später nachgeholt).
   Gespeichert in S.saga.flags (buildWeek = Montag der zuletzt berichteten Woche, buildLast = Bericht, buildSeen). */
const BUILD_HOUR = 18;
const BUILD_OK = 80, BUILD_PART = 50;   // Prozent der geplanten Tage vollständig erledigt
const BUILD_END = {
  ok: ['Saubere Woche. {name} kompiliert vor Stolz.', 'Alle Module grün. So darf es weitergehen.', 'Build bestanden. Der Retro-PC summt zufrieden.'],
  part: ['Läuft. Ein paar Module fehlen noch, nächste Woche wird es runder.', 'Mehr als die Hälfte steht. Das ist ein solides Fundament.', 'Teilweise fertig heißt: es geht voran.'],
  warn: ['Jeder Build zählt. Montag startet ein frischer Durchlauf.', 'Neue Woche, neuer Compiler-Lauf. Ein kleiner Schritt reicht für den Anfang.', 'Warnungen sind nur Hinweise. Du bist trotzdem dabeigeblieben.'],
  maint: ['Wartungsfenster: Ausruhen gehört zum System. Gut, dass du auf dich achtest.', 'Geplante Wartung. Danach läuft alles wieder rund.']
};
/* Sonntag 18:00 der zuletzt fälligen Woche → Montag dieser Woche (Schlüssel 'YYYY-MM-DD'), sonst null */
function buildDueMon(t = Date.now()) {
  const d = new Date(t), sun = new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay(), BUILD_HOUR, 0, 0, 0);
  if (t < sun.getTime()) sun.setDate(sun.getDate() - 7);
  return fmtD(new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() - 6));
}
function buildReport(mon) {
  const W = weekStats(mon), sun = kAdd(mon, 6), prot = d => !!(S.hard[d] || (typeof isRest === 'function' && isRest(d)));
  const plan = W.rows.filter(r => r.s > 0), full = plan.filter(r => r.n >= r.s).length;
  const missed = plan.filter(r => r.n < r.s && !prot(r.d)).length;
  const overdue = S.habits.filter(h => h.type === 'once' && h.due && h.due <= sun && !h.doneDate && !h.archived).length;
  const warn = missed + overdue, pct = plan.length ? Math.round(full / plan.length * 100) : 100, soft = W.days.some(prot);
  let cls = pct >= BUILD_OK ? 'ok' : pct >= BUILD_PART ? 'part' : 'warn'; if (cls !== 'ok' && soft) cls = 'maint';
  const title = {ok: 'BUILD ERFOLGREICH', part: 'BUILD TEILWEISE', warn: 'BUILD MIT WARNUNGEN', maint: 'WARTUNGSFENSTER'}[cls];
  const dd = k => { const x = fromKey(k); return x.getDate() + '.' + (x.getMonth() + 1) + '.'; };
  const line = `Woche ${dd(mon)}–${dd(sun)}: ${full}/7 Tage${cls === 'maint' ? '' : ` · ${warn} ${warn === 1 ? 'Warnung' : 'Warnungen'}`}`;
  const nm = String((S.pet && !S.pet.dead && S.pet.stage > 0 && S.pet.name) || 'Dein Pixelmonster').slice(0, 24);
  const end = pick(BUILD_END[cls]).replace('{name}', nm);
  return {mon, cls, title, line, end, full, warn, pct, at: now()};
}
function buildQuiet() { return (typeof snkActive === 'function' && snkActive()) || !!S.focus || (typeof introActive === 'function' && introActive()); }
function buildTick(t = Date.now()) {
  try {
    const G = sagaState(); if (!G.introDone || !S.habits || !S.habits.length || buildQuiet()) return null;
    const mon = buildDueMon(t); if (G.flags.buildWeek && G.flags.buildWeek >= mon) return null;
    const first = Math.min(...S.habits.map(h => +h.created || Infinity)); if (!(first < fromKey(kAdd(mon, 7)).getTime())) return null;   // Woche vor dem ersten Quest: kein Bericht
    const R = buildReport(mon); G.flags.buildWeek = mon; G.flags.buildLast = R; G.flags.buildSeen = 0;
    sagaLog('build', {txt: `${R.title} · ${R.line}. ${R.end}`}); track('build_log', {cls: R.cls, pct: R.pct}); save();
    return R;
  } catch (e) { logErr('build:tick', e); return null; }
}
function buildLast() { const G = sagaState(), R = G.flags && G.flags.buildLast; return R && typeof R === 'object' && R.title ? R : null; }
/* ruhige Hinweiskarte auf dem Retro-PC-Desktop, bis das Logbuch einmal geöffnet wurde */
function buildDeskCard() {
  const R = buildLast(), G = sagaState(); if (!R || G.flags.buildSeen) return '';
  const short = `${R.full}/7 Tage${R.cls === 'maint' ? '' : ` · ${R.warn} ${R.warn === 1 ? 'Warnung' : 'Warnungen'}`}`;
  return `<button type="button" class="rbuild ${esc(R.cls)}" data-app="log" aria-label="${esc(R.title)}, ${esc(short)}. Im Logbuch lesen"><b>${esc(R.title)}</b><span>${esc(short)} ›</span></button>`;
}
function buildSeen() { const G = sagaState(); if (buildLast() && !G.flags.buildSeen) { G.flags.buildSeen = 1; save(); } }
