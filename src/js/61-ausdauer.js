/* ================= AUSDAUER (v3.359, Sammelauftrag B2 + Andi 06.12.) =================
   Ausdauer 0–100 bestimmt, wie lange das Pixelmon draußen (Magischer Port) bleiben kann: 10 Minuten + 0,6 Minuten je Punkt,
   also bis zu 70 Minuten. Von Andi bestätigt:
     - jede erledigte Fitness-Quest (Kategorie fit): +2, höchstens 3 am Tag
     - jede andere erledigte Quest: +0,5, höchstens 4 am Tag (+2)
     - Wochenziel: STAM_WEEK Quests in einer Woche (ab Montag) → einmal +5
     - Kraftzirkel oder Yoga im Training: +1, einmal am Tag
     - ein Tag ganz ohne Quest: −1
   Die Ausdauer wird jedes Mal aus dem Verlauf NEU BERECHNET (h.rew[Tag].n der Quests, S.stamina.tr = Trainingstage). Dadurch zählt
   eine Quest nur einmal am Tag, und zurückgenommene Haken ziehen die Punkte automatisch wieder ab – nichts lässt sich ausnutzen. */
const STAM_DAYS = 150, STAM_WEEK = 15, STAM_MIN = 0.6;
let _stamMemo = null;
function stamState() { if (!S.stamina || typeof S.stamina !== 'object') S.stamina = {v: 0, day: '', done: [], last: ''}; if (!Array.isArray(S.stamina.tr)) S.stamina.tr = []; return S.stamina; }
/* Ausdauer heute (0–100), gemerkt bis sich Tag, Quest-Zähler oder Trainingstage ändern */
function stamCalc() {
  const st = stamState(), today = dkey(), key = today + '|' + ((S.stats && S.stats.totalDone) || 0) + '|' + st.tr.length + '|' + (S.habits || []).length;
  if (_stamMemo && _stamMemo.key === key) return _stamMemo.v;
  const start0 = kAdd(today, -STAM_DAYS), created = S.created ? fmtD(new Date(+S.created)) : start0, start = created > start0 ? created : start0;
  const tr = new Set(st.tr), H = (S.habits || []).filter(h => h && h.rew);
  let v = 0, wk = '', wkN = 0, wkDone = false;
  for (let d = start; d <= today; d = kAdd(d, 1)) {
    const w = typeof mnWeek === 'function' ? mnWeek(d) : d; if (w !== wk) { wk = w; wkN = 0; wkDone = false; }
    let fit = 0, other = 0; H.forEach(h => { const R = h.rew[d]; if (!R || !(R.n > 0)) return; if (h.cat === 'fit') fit++; else other++; });
    const n = fit + other; wkN += n;
    v += Math.min(3, fit) * 2 + Math.min(4, other) * .5 + (tr.has(d) ? 1 : 0);
    if (!wkDone && wkN >= STAM_WEEK) { wkDone = true; v += 5; }
    if (!n && d < today) v -= 1;
    v = clamp(v, 0, 100);
  }
  v = Math.round(v * 10) / 10; st.v = v; st.day = today;
  _stamMemo = {key, v}; return v;
}
const stamMinutes = () => Math.round(stamCalc() * STAM_MIN);
const stamWalkMs = () => (typeof WALK_CFG !== 'undefined' ? WALK_CFG.dur : 600000) + stamMinutes() * 60000;
function stamTrainDone() { const st = stamState(), k = dkey(); if (!st.tr.includes(k)) { st.tr.push(k); if (st.tr.length > STAM_DAYS + 10) st.tr = st.tr.slice(-STAM_DAYS); } }
/* Diese Woche: erledigte Quests (für den Hinweis auf das Wochenziel) */
function stamWeekCount() { const w = mnWeek(), today = dkey(); let n = 0; (S.habits || []).forEach(h => { if (!h || !h.rew) return; for (let d = w; d <= today; d = kAdd(d, 1)) if (h.rew[d] && h.rew[d].n > 0) n++; }); return n; }
/* Anzeige: Balken + Zahl. Vor dem Port kein Wort über draußen (wie in der Kampfschule). */
function stamHtml() {
  const v = stamCalc(), port = typeof storyUnlocked === 'function' && storyUnlocked('port'), wn = stamWeekCount();
  return `<div class="stambox"><span class="stamlbl"><b>AUSDAUER</b><em>${Math.round(v)}/100</em></span><span class="stambar"><i style="width:${v}%"></i></span>`
    + `<small>${port ? `Draußen bis zu <b>${10 + stamMinutes()} Minuten</b>. ` : ''}Steigt mit Fitness-Quests, allen erledigten Quests und dem Wochenziel (${Math.min(wn, STAM_WEEK)}/${STAM_WEEK}).</small></div>`;
}
