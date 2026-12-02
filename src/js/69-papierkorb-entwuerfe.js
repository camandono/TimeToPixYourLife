/* ================= PAPIERKORB, ENTWÜRFE & FENSTER-SCHUTZ (v3.221) =================
   Nichts Angefangenes und nichts mit Statistik soll aus Versehen verloren gehen.

   1. PAPIERKORB  S.trash = [{id, kind, label, t, data, info}] · 30 Tage, danach automatisch weg
      trashPut(kind, label, data, info) → id   ·  trashRestore(id)  ·  trashModal()  ·  delAsk(btn, {...})
      Arten in TRASH_KINDS (Name, Symbol, Wiederherstellen). Neue Art: Eintrag in TRASH_KINDS + beim Löschen trashPut().
   2. ENTWÜRFE   S.drafts = {key: {t, v, label}} · 14 Tage
      draftSave(key, v, label) · draftGet(key) · draftDrop(key)  –  Tagebuch („diary:…“), Quest („quest:new“, „quest:<id>“)
   3. FENSTER-SCHUTZ  (X, Tipp daneben, Kopf nach unten wischen, Zurück-Taste → modalDismiss() statt closeModal())
      modalParentSet(fn)  Unterfenster (z. B. Foto im Tagebuch): Schließen führt zurück ins Formular statt alles zu schließen
      modalGuard({keep, dirty})  Formular: keep() sichert den Entwurf (dann wird ohne Frage geschlossen),
                                  ohne keep fragt eine Leiste „Eingaben verwerfen?“, sobald etwas eingetippt wurde.
      Beide gelten nur für das Fenster mit genau diesem Titel – öffnet sich ein anderes Fenster, sind sie hinfällig. */

const TRASH_DAYS = 30, DRAFT_DAYS = 14;
const trashList = () => (S.trash = Array.isArray(S.trash) ? S.trash : []);
function trashPurge() { const lim = now() - TRASH_DAYS * 864e5; const L = trashList(); const keep = L.filter(x => x && x.t > lim && TRASH_KINDS[x.kind]); if (keep.length !== L.length) { S.trash = keep; save(); } return S.trash; }
function trashPut(kind, label, data, info) {
  const e = {id: 'tr_' + uid(), kind, label: String(label || '').slice(0, 60), t: now(), data: JSON.parse(JSON.stringify(data)), info: info || ''};
  trashList().unshift(e); if (S.trash.length > 200) S.trash.length = 200; track('trash_put', {kind, name: e.label}); save(); return e.id;
}
const trashDaysLeft = e => Math.max(0, Math.ceil((e.t + TRASH_DAYS * 864e5 - now()) / 864e5));
/* Wiederherstellen je Art: gibt false zurück, wenn es nicht (mehr) geht – dann bleibt der Eintrag im Papierkorb */
const TRASH_KINDS = {
  quest: {n: 'Quest', ic: 'checklist', restore: d => { if (S.habits.some(h => h.id === d.id)) return 'schon da'; S.habitTrash = (S.habitTrash || []).filter(h => h.id !== d.id); if (!CAT[d.cat]) d.cat = CATS[0].id; S.habits.push(d); return true; }},
  foe: {n: 'Gegner', ic: 'sword', restore: d => { if (S.foes.some(f => f.id === d.id)) return 'schon da'; S.foes.push(d); return true; }},
  diary: {n: 'Tagebucheintrag', ic: 'book', restore: d => { S.diary = S.diary || []; if (S.diary.some(e => e.id === d.id)) return 'schon da'; S.diary.push(d); return true; }},
  note: {n: 'Notiz', ic: 'book', restore: d => { S.notes = S.notes || []; if (S.notes.some(e => e.id === d.id)) return 'schon da'; S.notes.unshift(d); return true; }},
  fav: {n: 'Quest-Vorlage', ic: 'star', restore: d => { if (favList().some(f => f.fid === d.fid)) return 'schon da'; favList().push(d); return true; }},
  reward: {n: 'Belohnung', ic: 'gift', restore: d => { S.rewards = S.rewards || []; if (S.rewards.some(r => r.id === d.id)) return 'schon da'; S.rewards.push(d); return true; }},
  money: {n: 'Haushaltsbuch-Eintrag', ic: 'coin', restore: d => { S.money = S.money || []; if (S.money.some(e => e.id === d.id)) return 'schon da'; S.money.push(d); return true; }},
  fixed: {n: 'Fixkosten', ic: 'coin', restore: d => { S.fixed = S.fixed || []; if (S.fixed.some(e => e.id === d.id)) return 'schon da'; S.fixed.push(d); return true; }},
  goal: {n: 'Sparziel', ic: 'coin', restore: d => { S.goals = S.goals || []; if (S.goals.some(e => e.id === d.id)) return 'schon da'; S.goals.push(d); return true; }},
  photo: {n: 'Foto', ic: 'camera', restore: d => { S.photos = S.photos || []; if (S.photos.some(p => p.t === d.t && p.img === d.img)) return 'schon da'; S.photos.push(d); S.photos.sort((a, b) => (a.t || 0) - (b.t || 0)); return true; }},
  pbg: {n: 'Foto-Hintergrund', ic: 'camera', restore: d => { const L = pbgList(); if (L.some(x => x.id === d.id)) return 'schon da'; L.push(d); pbgRegister(); try { _itemIconCache.clear(); } catch (e) { logErr('trash:pbg', e); } return true; }},
  ownstk: {n: 'Eigener Sticker', ic: 'star', restore: d => { S.ownStk = S.ownStk || []; if (S.ownStk.some(x => x.id === d.id)) return 'schon da'; if (S.ownStk.length >= OWNSTK_MAX) return 'voll'; S.ownStk.push(d); ownStkRegister(); return true; }},
  project: {n: 'Projekt', ic: 'suitcase', restore: d => { S.projects = S.projects || {}; if (S.projects[d.name] && !S.projects[d.name].doneAt) return 'schon da'; S.projects[d.name] = d.meta; return true; }},
  sos: {n: 'SOS-Grund', ic: 'heart', restore: d => { S.sosReasons = S.sosReasons || []; S.sosReasons.push(d.t); return true; }},
};
function trashRestore(id, quiet) {
  const L = trashList(), i = L.findIndex(x => x.id === id); if (i < 0) { if (!quiet) toast('Nicht mehr im Papierkorb.'); return false; }
  const e = L[i], K = TRASH_KINDS[e.kind]; let r; try { r = K.restore(JSON.parse(JSON.stringify(e.data))); } catch (er) { logErr('trash:restore', er); r = false; }
  if (r !== true) { if (!quiet) toast(r === 'schon da' ? 'Ist schon wieder da.' : r === 'voll' ? 'Kein Platz mehr – erst einen anderen löschen.' : 'Wiederherstellen hat nicht geklappt.'); if (r === 'schon da') { L.splice(i, 1); save(); } return false; }
  L.splice(i, 1); track('trash_restore', {kind: e.kind, name: e.label}); sfx('ok'); afterChange(); if (!quiet) toast(`↺ <b>${esc(e.label)}</b> ist wieder da.`); return true;
}
/* Lösch-Frage mit Hinweis, was daran hängt. Zweiter Tipp auf denselben Knopf (btn.dataset.sure) führt onYes aus. */
function delAsk(btn, o) {
  if (btn.dataset.sure) { delete btn.dataset.sure; return true; }
  const att = (o.attached || []).filter(Boolean);
  sureBox(btn, `<b>${esc(o.name)}</b> löschen?${att.length ? `<span class="delatt">Daran hängt: ${att.map(esc).join(' · ')}</span>` : ''}<span class="delbin">🗑 Landet ${TRASH_DAYS} Tage im Papierkorb (Mehr → Papierkorb) und lässt sich mit allem wiederherstellen.</span>`, o.ok || 'Ja, löschen');
  return false;
}
const trashUndoLink = id => `<span class="undo" onclick="trashRestore('${id}')">↺ Rückgängig</span>`;
function trashModal(fromData) {
  const L = trashPurge(); const vis = L.filter(e => !(e.kind === 'quest' && S.habits.some(h => h.id === e.data.id)));
  const by = {}; vis.forEach(e => (by[e.kind] = by[e.kind] || []).push(e));
  const body = openModal('Papierkorb', `${typeof qIntro === 'function' ? qIntro('bucket', ['#ffffff', '#c9c2dc', '#ffffff'], 'Nichts ist sofort weg', `Gelöschtes bleibt ${TRASH_DAYS} Tage hier – mit allen Statistiken. Danach verschwindet es von selbst.`, '#7a6a90') : ''}${fromData ? '<button class="btn sm" id="trback" style="margin-bottom:10px">‹ Daten</button>' : ''}
    ${vis.length ? Object.keys(by).map(k => `<h4 class="sub">${esc(TRASH_KINDS[k].n)} <small class="muted">${by[k].length}</small></h4>` + by[k].map(e => `<div class="item trrow"><div class="grow"><b>${esc(e.label)}</b><small class="muted">gelöscht ${deDate(fmtD(new Date(e.t)))}${e.info ? ' · ' + esc(e.info) : ''} · noch ${trashDaysLeft(e)} ${trashDaysLeft(e) === 1 ? 'Tag' : 'Tage'}</small></div><button class="btn sm ok" data-trr="${e.id}">↺ Zurück</button><button class="btn sm bad" data-trx="${e.id}" aria-label="Endgültig löschen">✕</button></div>`).join('')).join('')
      + `<button class="btn bad mt" id="trall" style="width:100%">Papierkorb leeren</button>` : '<div class="trempty"><span>🗑</span><p>Der Papierkorb ist leer.</p></div>'}`); readable(body);
  { const bb = $('#trback', body); if (bb) bb.onclick = () => dataModal(); }
  body.querySelectorAll('[data-trr]').forEach(b => b.onclick = () => { trashRestore(b.dataset.trr); trashModal(fromData); });
  body.querySelectorAll('[data-trx]').forEach(b => b.onclick = () => { if (!b.dataset.sure) return sureBox(b, '<b>Endgültig löschen?</b> Das lässt sich danach nicht mehr rückgängig machen.', 'Endgültig löschen'); S.trash = trashList().filter(x => x.id !== b.dataset.trx); save(); sfx('sel'); trashModal(fromData); });
  const all = $('#trall', body); if (all) all.onclick = () => { if (!all.dataset.sure) return sureBox(all, `<b>Alle ${vis.length} Einträge endgültig löschen?</b> Das lässt sich nicht rückgängig machen.`, 'Alles endgültig löschen'); S.trash = []; track('trash_empty', {}); save(); trashModal(fromData); };
}

/* ---------- Entwürfe ---------- */
const draftAll = () => (S.drafts = (S.drafts && typeof S.drafts === 'object') ? S.drafts : {});
function draftSave(key, v, label) { draftAll()[key] = {t: now(), v: JSON.parse(JSON.stringify(v)), label: String(label || '').slice(0, 60)}; save(); }
function draftGet(key) { const d = draftAll()[key]; if (!d) return null; if (now() - d.t > DRAFT_DAYS * 864e5) { delete S.drafts[key]; save(); return null; } return d; }
function draftDrop(key) { if (draftAll()[key]) { delete S.drafts[key]; save(); } }
const draftWhen = t => { const k = fmtD(new Date(t)), d = new Date(t), hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); return (k === fmtD(new Date()) ? 'heute' : deDate(k)) + ' ' + hm; };
const draftBar = (t, txt) => `<div class="draftbar"><span class="grow"><b>Entwurf wieder da</b><small>${txt} · gesichert ${draftWhen(t)}</small></span><button type="button" class="btn sm" id="drafttoss">Verwerfen</button></div>`;

/* ---------- Fenster-Schutz ---------- */
let _modParent = null, _modGuard = null;
function modalParentSet(fn) { _modParent = {fn, title: modalTitle}; }
function modalGuard(o) { const old = _modGuard && _modGuard.title === modalTitle ? _modGuard : null; _modGuard = Object.assign({title: modalTitle, typed: old ? old.typed : false}, o); }
const _mActive = x => !!(x && x.title === modalTitle && document.getElementById('mod'));
document.addEventListener('input', e => { if (e.isTrusted && _mActive(_modGuard) && e.target.closest && e.target.closest('#mbody')) _modGuard.typed = true; }, true);
/* Wischen nach unten: Bleibt das Fenster offen (Rückweg ins Formular oder Frage „verwerfen?“), darf es nicht wegrutschen */
function modalDismissWouldStay() { if (_mActive(_modParent)) return true; if (!_mActive(_modGuard)) return false; const g = _modGuard; const dirty = g.dirty ? !!g.dirty() : g.typed; return dirty && !g.keep; }
function modalDismiss() {
  if (_mActive(_modParent)) { const p = _modParent; _modParent = null; sfx('sel'); try { p.fn(); } catch (e) { logErr('modal:parent', e); closeModal(); } return; }
  if (_mActive(_modGuard)) { const g = _modGuard; const dirty = g.dirty ? !!g.dirty() : g.typed;
    if (dirty && g.keep) { try { g.keep(); } catch (e) { logErr('modal:keep', e); } _modGuard = null; closeModal(); toast('💾 Entwurf gesichert – beim nächsten Öffnen machst du weiter.', 3200); return; }
    if (dirty) { const sh = $('#mod .sheet'); if (sh && !sh.querySelector('.mguard')) { const bar = document.createElement('div'); bar.className = 'mguard';
        bar.innerHTML = `<p><b>Ungespeicherte Eingaben</b><small>Schließen ohne Speichern verwirft, was du eingetragen hast.</small></p><div class="row" style="gap:8px"><button class="btn sm grow" type="button">Weiter bearbeiten</button><button class="btn sm bad" type="button">Verwerfen</button></div>`;
        sh.appendChild(bar); sfx('sel'); const [go, tos] = bar.querySelectorAll('button'); go.onclick = () => bar.remove(); tos.onclick = () => { _modGuard = null; closeModal(); }; }
      return; } }
  closeModal();
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#drafttoss'); if (!b) return; const bar = b.closest('.draftbar'); if (_draftTossFn) { const f = _draftTossFn; _draftTossFn = null; f(); } else if (bar) bar.remove(); });
let _draftTossFn = null;
setTimeout(() => { try { trashPurge(); } catch (e) { logErr('trash:purge', e); } }, 4000);

/* ===== v3.282 (Andi: „Sicherheit geht vor – alles speichern, auch beim Minimieren“) =====
   Gespeichert wurde nur verzögert (save() → 250 ms). Android friert die WebView beim Minimieren oft vorher ein → die letzte
   Änderung (z. B. eine neue Notiz) war nach dem Neustart weg. Jetzt: beim Minimieren/Verlassen sofort alles schreiben
   (offenes Fenster sichert vorher seinen Entwurf), zusätzlich alle 30 s eine Sicherheits-Speicherung. */
function flushAll(why) {
  try { if (_mActive(_modGuard) && typeof _modGuard.keep === 'function') _modGuard.keep(); } catch (e) { logErr('flush:keep:' + why, e); }
  try { if (typeof S !== 'undefined' && S) saveNow(); } catch (e) { logErr('flush:save:' + why, e); }
}
if (typeof document !== 'undefined' && typeof window !== 'undefined' && typeof setInterval === 'function') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushAll('hidden'); });
  ['pagehide', 'beforeunload', 'freeze'].forEach(t => (t === 'freeze' ? document : window).addEventListener(t, () => flushAll(t)));
  setInterval(() => flushAll('takt'), 30000);
  try { const CA = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if (CA && CA.addListener) { CA.addListener('pause', () => flushAll('pause')); CA.addListener('appStateChange', st => { if (st && !st.isActive) flushAll('state'); }); } } catch (e) { logErr('flush:cap', e); }
}
