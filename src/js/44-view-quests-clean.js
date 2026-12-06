/* ================= VIEW: QUESTS im Clean-Design (v3.329, Etappe Q1) =================
   docs/26-story-konzept.md §6.1 · docs/17-quests.md §6.
   Nur das AUSSEHEN ist neu: Filter und Reihenfolge kommen aus questFilter/questSort (44-view-quests.js), Abhaken/Zählen
   aus toggleHabit/incHabit (über bindQuests, gleiche data-Attribute). Keine Bilder, keine Sprites, keine Pixelschrift,
   keine Emojis – nur Systemschrift, Flächen und gezeichnete Linien-Symbole (inline SVG).
   Schalter: S.settings.questDesign ('pixel' Standard | 'clean'), Einstellungen → Gerät „Quest-Ansicht“ (v3.332) und DEV-Pult.
   Weiche: genau eine Stelle in renderView (42-render-shell.js) und das Reiter-Symbol in renderNav. */
const QC_BG = '#f6f7fb';          // Seitenfläche der Clean-Ansicht (Kontrast-Bezug)
const QC_ACC_DEF = '#4b5bd6';     // Akzent ohne Pixelmon
const QC_MIN_CONTRAST = 4.5;
const qcOn = () => !!(S.settings && S.settings.questDesign === 'clean');

/* ---- Farbe: Akzent = Linie des Pixelmons, automatisch abgedunkelt bis Kontrast ≥ 4,5 : 1 ---- */
function qcRgb(hex) { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim()); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function qcHex(rgb) { return '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function qcLum(hex) { const c = qcRgb(hex); if (!c) return 1; const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }
function qcContrast(a, b) { const x = qcLum(a), y = qcLum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
function qcAccentOf(hex, bg = QC_BG) {
  let c = qcRgb(hex) || qcRgb(QC_ACC_DEF);
  for (let i = 0; i < 40 && qcContrast(qcHex(c), bg) < QC_MIN_CONTRAST; i++) c = c.map(v => v * .92);
  return qcHex(c);
}
function qcAccent() { const p = S.pet, L = p && typeof LINES !== 'undefined' && LINES[p.line]; return qcAccentOf(L ? L.base : QC_ACC_DEF); }

/* ---- Linien-Symbole (24er Raster, Strich = currentColor) ---- */
const QC_ICONS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.3 2.6-5 3.4-8.4 1.9 1.3 2.6 3 2.6 4.6 1-.6 1.8-1.8 2-3.2 2 1.6 4 4 4 7 0 3.2-2.4 5.6-6 5.6z"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  folder: '<path d="M3.5 7.5a2 2 0 012-2h4l2 2h7a2 2 0 012 2v8a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/>',
  box: '<path d="M4 8h16v11a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 19zM3 4.5h18V8H3zM10 12h4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  undo: '<path d="M9 7L5 11l4 4"/><path d="M5 11h9a5 5 0 010 10h-2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5v1.5A3 3 0 008 10.5M16 6h3v1.5a3 3 0 01-3 3M12 13v4M8.5 20h7M10 17h4"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  feather: '<path d="M19 5c-6 0-11 4-11 10v4M8 15c4 0 8-2 10-6M5 19l3-4"/>',
  pencil: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  sun: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6"/>',
  quests: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5M8.5 10.5l1.5 1.5 3-3M8.5 16.5l1.5 1.5 3-3M15 11h1.5M15 17h1.5"/>',
};
function qcIcon(name, size = 20, cls = '') { return `<svg class="qc-ic ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${QC_ICONS[name] || ''}</svg>`; }

/* ---- sanftes Abhaken-Feedback: zuletzt angetippter Haken pulsiert einmal ---- */
let _qcPop = null;
if (typeof document !== 'undefined') document.addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('.qc [data-q], .qc [data-inc]'); if (b) _qcPop = {id: b.dataset.q || b.dataset.inc, t: Date.now()}; }, {capture: true, passive: true});
/* Q4 Zugänglichkeit: Wer per Tastatur/Screenreader (click.detail 0) etwas auslöst, bleibt nach dem Neuaufbau auf demselben Knopf. */
let _qcFocus = null;
const QC_FOCUS_ATTR = ['data-q', 'data-inc', 'data-dec', 'data-ck', 'data-mini', 'data-fold', 'data-qc', 'data-qg', 'data-qp', 'id'];
if (typeof document !== 'undefined') document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('.qc button'); if (!b || e.detail !== 0) return; const a = QC_FOCUS_ATTR.find(n => b.hasAttribute(n)); if (!a) return; const g = b.closest('.qc-group'), fb = g && g.querySelector('[data-fold]');
  _qcFocus = {sel: `.qc button[${a}="${CSS.escape(b.getAttribute(a))}"]`, alt: fb && fb !== b ? `.qc button[data-fold="${CSS.escape(fb.dataset.fold)}"]` : '', t: Date.now()}; }, true); // alt: Gruppe klappt nach dem letzten Haken zu
function qcFocusBack() { const F = _qcFocus; if (!F || Date.now() - F.t > 1500) return; setTimeout(() => { try { const el = document.querySelector(F.sel) || (F.alt && document.querySelector(F.alt)); if (el && (document.activeElement === document.body || !document.activeElement || !document.activeElement.isConnected)) el.focus({preventScroll: true}); } catch (e) { logErr('44c:fokus', e); } }, 0); }
function qcPopFor(id) { if (!_qcPop || _qcPop.id !== id || Date.now() - _qcPop.t > 1500) return false; _qcPop = null; return true; }

/* ---- Datenmodell: dieselben Quests in derselben Reihenfolge wie die Pixel-Ansicht ---- */
function qcGroups(k = dkey()) {
  const qf = questFilter(k), vis = x => x.type !== 'once' || !x.doneDate || x.doneDate === k;
  if (S.ui.questCat === 'archive') { const L = S.habits.filter(x => x.archived && CAT[x.cat]).sort((a, b) => String(b.archived).localeCompare(String(a.archived))); return L.length ? [{id: 'archive', kind: 'archive', name: 'Archiv', col: '', list: L}] : []; }
  if (S.ui.qGroup === 'proj' && projList(true).length) { // wie viewQuestsByProject (71-patches-v2.80.js)
    const names = projList(true).filter(n => !S.ui.questProj || n === S.ui.questProj), G = names.map(n => [n, S.habits.filter(x => x.project === n)]);
    if (!S.ui.questProj) G.push(['', S.habits.filter(x => !x.project)]);
    return G.map(([n, all]) => { const list = all.filter(qf).filter(vis).sort(questSort(k, 'proj')); if (!list.length && (n === '' || S.ui.questCat !== 'all')) return null;
      const fk = 'p:' + n, folded = !foldGet('q_' + fk, !(list.length > 0 && !list.some(x => isSched(x, k) && !doneOn(x, k))));
      return {id: fk, kind: 'proj', proj: n, name: n || 'Ohne Projekt', col: n ? projCol(n) : '#8a80a0', list, folded}; }).filter(Boolean);
  }
  if (S.ui.qGroup === 'list') { const hs = S.habits.filter(x => CAT[x.cat] && qf(x)).filter(vis).sort(questSort(k, 'list')); return hs.length ? [{id: 'list', kind: 'list', name: 'Alle Quests', col: '', list: hs}] : []; }
  const qVis = S.habits.filter(x => CAT[x.cat] && qf(x) && vis(x)), many = qVis.length > FOLD_MANY_Q, first = (CATS.find(c => qVis.some(x => x.cat === c.id && isSched(x, k) && !doneOn(x, k))) || {}).id;
  return CATS.map(c => { const list = S.habits.filter(x => x.cat === c.id && qf(x)).filter(vis).sort(questSort(k, 'cat')); if (!list.length) return null;
    const open = list.filter(x => isSched(x, k) && !doneOn(x, k)); // Einklapp-Regel wie die Pixel-Ansicht (40-klappen.js)
    return {id: c.id, kind: 'cat', name: c.name, col: c.col, list, folded: !foldGet('q_' + c.id, many ? c.id === first : open.length > 0)}; }).filter(Boolean);
}
const QC_FILTER_NAMES = {all: 'Alle', open: 'Offen', done: 'Erledigt', due: 'Fristen', fav: 'Favoriten', archive: 'Archiv'};
function qcFilterName(id) { return QC_FILTER_NAMES[id] || (CAT[id] || {}).short || (CAT[id] || {}).name || id; }
function qcPill(attr, val, label, on, extra = '') { return `<button class="qc-pill ${on ? 'on' : ''}" ${attr}="${esc(val)}" aria-pressed="${on}">${extra}<span>${esc(label)}</span></button>`; }
function qcFilterHtml() {
  const qc = S.ui.questCat, base = ['all', 'open', 'done'].includes(qc), P = projList(true), panel = !!S.ui.qcPanel;
  const dueN = dueItems().filter(x => x.kind === 'q').length, favAny = S.habits.some(x => favOf(x)), archN = S.habits.filter(x => x.archived).length;
  const extraN = (base ? 0 : 1) + (S.ui.questProj ? 1 : 0);
  let h = `<div class="qc-filter"><div class="qc-seg" role="group" aria-label="Quests anzeigen">${['all', 'open', 'done'].map(id => `<button data-qc="${id}" class="${qc === id ? 'on' : ''}" aria-pressed="${qc === id}">${QC_FILTER_NAMES[id]}</button>`).join('')}</div>
    <button class="qc-fbtn ${panel ? 'on' : ''}" id="qcfilt" aria-expanded="${panel}">${qcIcon('sliders', 18)}<span>Filter</span>${extraN ? `<em class="qc-badge">${extraN}</em>` : ''}</button></div>`;
  if (!base || S.ui.questProj) h += `<div class="qc-active">${!base ? `<button class="qc-pill on" data-qc="all" aria-label="Filter ${esc(qcFilterName(qc))} entfernen"><span>${esc(qcFilterName(qc))}</span>${qcIcon('x', 14)}</button>` : ''}${S.ui.questProj ? `<button class="qc-pill on" data-qp="${esc(S.ui.questProj)}" style="--qc-cat:${projCol(S.ui.questProj)}" aria-label="Projekt-Filter entfernen"><i class="qc-dot"></i><span>${esc(S.ui.questProj)}</span>${qcIcon('x', 14)}</button>` : ''}</div>`;
  if (panel) {
    const show = [dueN ? qcPill('data-qc', 'due', `Fristen (${dueN})`, qc === 'due') : '', favAny ? qcPill('data-qc', 'fav', 'Favoriten', qc === 'fav') : '',
      ...CATS.filter(c => S.habits.some(x => x.cat === c.id)).map(c => `<button class="qc-pill ${qc === c.id ? 'on' : ''}" data-qc="${c.id}" style="--qc-cat:${c.col}" aria-pressed="${qc === c.id}"><i class="qc-dot"></i><span>${esc(c.short || c.name)}</span></button>`),
      archN ? qcPill('data-qc', 'archive', `Archiv (${archN})`, qc === 'archive') : ''].join('');
    const grp = S.ui.qGroup === 'list' ? 'list' : S.ui.qGroup === 'proj' && P.length ? 'proj' : 'cat';
    h += `<div class="qc-panel"><div class="qc-prow"><b>Anzeigen</b><div class="qc-pills">${show}</div></div>
      ${P.length ? `<div class="qc-prow"><b>Projekt</b><div class="qc-pills">${P.map(n => `<button class="qc-pill ${S.ui.questProj === n ? 'on' : ''}" data-qp="${esc(n)}" style="--qc-cat:${projCol(n)}" aria-pressed="${S.ui.questProj === n}"><i class="qc-dot"></i><span>${esc(n)}</span></button>`).join('')}</div></div>` : ''}
      <div class="qc-prow"><b>Gruppieren</b><div class="qc-seg qc-seg-s">${[['cat', 'Kategorien'], ['list', 'Liste'], ...(P.length ? [['proj', 'Projekte']] : [])].map(([id, t]) => `<button data-qg="${id}" class="${grp === id ? 'on' : ''}" aria-pressed="${grp === id}">${t}</button>`).join('')}</div></div>
      <button class="qc-link" id="projman">${qcIcon('folder', 16)}<span>${P.length ? 'Projekte verwalten' : 'Projekt anlegen'}</span></button></div>`;
  }
  return h;
}
function qcDueHtml() {
  const W = dueWorst(); if (!W) return ''; const {A, w} = W, st = dueState(w), x = A[0];
  return `<button class="qc-duebar qc-due-${st}" data-qc="${dueItems().some(y => y.kind === 'q') ? 'due' : 'all'}">${qcIcon('clock', 20)}<span class="qc-dtx"><b>${w < 0 ? 'Frist abgelaufen' : w === 0 ? 'Heute fällig' : 'Frist naht'}</b><small>${x.kind === 'p' ? 'Projekt ' : ''}${esc(x.name)} · ${dueText(x.d)}${A.length > 1 ? ` · +${A.length - 1} weitere` : ''}</small></span>${qcIcon('chev', 18)}</button>`;
}
function qcProjSub(n, list, k) {
  const m = projMeta(n), P = projProgress(n), bits = [];
  if (m && m.goal) bits.push(m.goal);
  if (P.tasks.length) bits.push(`${P.tDone} von ${P.tasks.length} Aufgaben`);
  if (m && m.due && !m.doneAt) bits.push(dueText(kDays(k, m.due)));
  return bits.join(' · ');
}
/* v3.350 (Andi, J1/J9): Kategorie-Köpfe mit Symbol-Kachel in Kategoriefarbe – Linien-Symbole wie im PXY-Modus bei „Charakter“
   (Clean zeigt nie Pixel-Grafik, darum auch ohne PXY dieselben modernen Symbole) */
function qcCatIc(g) { const c = g.kind === 'cat' && CAT[g.id]; if (!c) return '<i class="qc-dot"></i>'; return `<i class="qc-gic" aria-hidden="true">${pxCatIcon(c, 18)}</i>`; }
function qcGroupHtml(g, k) {
  const gd = g.list.filter(x => doneOn(x, k)).length, open = g.list.filter(x => isSched(x, k) && !doneOn(x, k));
  if (g.kind === 'archive') return `<section class="qc-group qc-arch"><h3 class="qc-gh">${qcIcon('box', 16)}<span>Archiv</span><small>${g.list.length}</small></h3><p class="qc-note">Archivierte Quests stehen nicht mehr an und reißen keine Serie.</p><div class="qc-list">${g.list.map(x => qcArchRow(x)).join('')}</div></section>`;
  const foldable = g.kind === 'cat' || g.kind === 'proj', sum = g.folded ? (open.length ? `${open.length} offen · als Nächstes: ${esc(open[0].name)}` : gd ? 'Für heute erledigt' : 'Heute nichts geplant') : '';
  const sub = g.kind === 'proj' && g.proj ? qcProjSub(g.proj, g.list, k) : '';
  const head = foldable
    ? `<button class="qc-gh qc-ghb" data-fold="${esc(g.id)}" data-folded="${g.folded ? 1 : 0}" aria-expanded="${!g.folded}">${qcIcon('chev', 16, 'qc-chev')}${qcCatIc(g)}<span class="qc-gn">${esc(g.name)}${sub ? `<small>${esc(sub)}</small>` : ''}${sum ? `<small class="qc-sum">${sum}</small>` : ''}</span><small>${gd} von ${g.list.length}</small></button>`
    : `<h3 class="qc-gh"><i class="qc-dot"></i><span>${esc(g.name)}</span><small>${gd} von ${g.list.length}</small></h3>`;
  const body = g.folded ? '' : `<div class="qc-list">${g.list.length ? g.list.map(x => qcRow(x, k)).join('') : '<p class="qc-note">Keine Quests im aktuellen Filter.</p>'}${g.kind === 'proj' && g.proj ? `<div class="qc-prj"><button class="qc-link" data-pjnew="${esc(g.proj)}">${qcIcon('plus', 16)}<span>Quest in „${esc(g.proj)}“</span></button><button class="qc-link" data-pjd="${esc(g.proj)}">${qcIcon('folder', 16)}<span>Projekt-Details</span></button></div>` : ''}</div>`;
  return `<section class="qc-group ${g.folded ? 'qc-folded' : ''}" style="--qc-cat:${g.col || 'var(--qc-acc)'}">${head}${body}</section>`;
}
function qcArchRow(x) {
  const col = (CAT[x.cat] || {}).col || '#9aa0b4', when = /^\d{4}-\d{2}-\d{2}$/.test(String(x.archived)) ? 'archiviert am ' + deDate(x.archived) : 'archiviert';
  return `<div class="qc-card qc-archc" data-aid="${x.id}" style="--qc-cat:${col}"><button class="qc-body" data-edit="${x.id}" aria-label="${esc(x.name)}: Details"><b class="qc-name">${esc(x.name)}</b><span class="qc-info"><i class="qc-dot"></i>${esc(when)}${x.best ? ' · Rekord ' + (+x.best || 0) : ''}</span></button><button class="qc-btn qc-sm" data-unarch="${x.id}">${qcIcon('undo', 16)}<span>Zurückholen</span></button></div>`;
}
function qcMotto(n, dn, hard) {
  if (hard) return !n ? 'Heute ist alles in Ordnung. Ruh dich aus.' : dn >= n ? 'Alles geschafft, trotz schwerem Tag.' : dn ? 'Jeder Schritt zählt. Gut so.' : 'Ein kleiner Schritt reicht heute.';
  if (!n) return 'Für heute ist nichts geplant.';
  if (dn >= n) return 'Alles erledigt. Schön gemacht.';
  const r = dn / n; return r === 0 ? 'Ein erster Haken reicht für den Anfang.' : r < .5 ? 'Guter Start. Eins nach dem anderen.' : r < .75 ? 'Mehr als die Hälfte ist geschafft.' : 'Fast geschafft.';
}
function qcInfo(h, k, sch) {
  const c = CAT[h.cat] || {}, bits = [], done = x => doneOn(x, k);
  if (!sch) bits.push(freeTxt(h));
  else if (h.type === 'once') bits.push('Einmalig');
  else bits.push(repLabel(h));
  if (h.type === 'count') { const v = (h.log || {})[k] || 0; bits.push(h.target ? `${v} von ${h.target}${h.unit ? ' ' + h.unit : ''}` : `${v}${h.unit ? ' ' + h.unit : ''}`); }
  if (h.project && S.ui.qGroup !== 'proj') bits.push(h.project); else if (c.short || c.name) bits.push(c.short || c.name);
  let due = ''; if (h.type === 'once' && h.due && !done(h)) { const dd = kDays(k, h.due); due = `<span class="qc-due qc-due-${dueState(dd)}">${esc(dueText(dd))}</span>`; }
  return (due ? due + ' · ' : '') + bits.map(esc).join(' · ');
}
function qcRow(h, k) {
  const sch = isSched(h, k), done = doneOn(h, k), st = h.type === 'once' ? 0 : streakOf(h), pop = qcPopFor(h.id), col = (CAT[h.cat] || {}).col || '#9aa0b4';
  const name = esc(h.name), cnt = h.type === 'count';
  const chk = cnt
    ? `<button class="qc-chk qc-cnt ${done ? 'on' : ''} ${pop ? 'qc-pop' : ''}" data-inc="${h.id}" aria-label="${name}: eins dazuzählen">${qcIcon(done ? 'check' : 'plus', 22)}</button>`
    : `<button class="qc-chk ${done ? 'on' : ''} ${pop ? 'qc-pop' : ''}" data-q="${h.id}" aria-pressed="${done}" aria-label="${name}: ${done ? 'erledigt, antippen zum Zurücknehmen' : 'abhaken'}">${qcIcon('check', 22)}</button>`;
  const side = `${cnt ? `<button class="qc-dec" data-dec="${h.id}" aria-label="${name}: eins abziehen">${qcIcon('minus', 18)}</button>` : ''}${st ? `<span class="qc-streak" title="Serie: ${st} ${st === 1 ? 'Tag' : 'Tage'}">${qcIcon('flame', 16)}<b>${st}</b></span>` : ''}`;
  const CL = h.checklist && h.checklist.length ? h.checklist : null, ckN = CL ? CL.filter((c, i) => ckDone(h, i)).length : 0;
  const mini = lowEnergy() && h.mini && !done ? `<span class="qc-mini">Mini-Version: ${esc(h.mini)}</span>` : '';
  const ck = CL ? `<div class="qc-ck" aria-label="Checkliste ${ckN} von ${CL.length}">${CL.map((c, i) => { const d = ckDone(h, i); return `<button class="qc-cki ${d ? 'on' : ''}" data-ck="${h.id}|${i}" aria-pressed="${d}"><i class="qc-ckb">${d ? qcIcon('check', 14) : ''}</i><span>${esc(c.t)}</span></button>`; }).join('')}</div>` : '';
  return `<div class="qc-card ${done ? 'qc-done' : ''} ${sch ? '' : 'qc-free'} ${ck ? 'qc-hasck' : ''}" data-hid="${h.id}" style="--qc-cat:${col}"><div class="qc-row">${chk}<button class="qc-body" data-edit="${h.id}" aria-label="${name}: Details"><b class="qc-name">${name}${favOf(h) ? `<span class="qc-fav" title="Favorit" aria-label="Favorit">${qcIcon('star', 14)}</span>` : ''}</b><span class="qc-info"><i class="qc-dot"></i>${qcInfo(h, k, sch)}${CL ? ` · ${ckN} von ${CL.length} Punkten` : ''}</span>${mini}</button>${side ? `<span class="qc-side">${side}</span>` : ''}</div>${ck}</div>`;
}
function viewQuestsClean() {
  const k = dkey(), d = fromKey(k);
  if (S.ui.questCat === 'archive' && !S.habits.some(x => x.archived)) S.ui.questCat = 'all';
  const today = S.habits.filter(h => isSched(h, k)), dn = today.filter(h => doneOn(h, k)).length, n = today.length;
  const pct = n ? Math.round(dn / n * 100) : 0, favN = favList().length, hard = !!S.hard[k], low = lowEnergy();
  let date = ''; try { date = d.toLocaleDateString('de-DE', {weekday: 'long', day: 'numeric', month: 'long'}); } catch (e) { logErr('44c:datum', e); date = WD[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.'; }
  let h = `<header class="qc-head">
    <div class="qc-title"><h2>Heute</h2><span class="qc-date">${esc(date)}</span></div>
    <div class="qc-ring" style="--qc-p:${pct}" role="img" aria-label="${dn} von ${n} Quests erledigt"><span><b>${dn}</b><small>von ${n}</small></span></div>
    <p class="qc-motto">${qcMotto(n, dn, hard)}</p>
    <div class="qc-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <div class="qc-actions"><button class="qc-btn qc-pri" id="addq">${qcIcon('plus', 18)}<span>Neue Quest</span></button><button class="qc-btn qc-favb" id="favq">${qcIcon('star', 18)}<span>Favoriten</span>${favN ? `<em class="qc-badge">${favN}</em>` : ''}</button><button class="qc-btn qc-projb" id="projq" aria-label="${projList(true).length ? 'Projekte verwalten' : 'Projekt anlegen'}">${qcIcon('folder', 18)}<span>Projekte</span></button></div>
    <div class="qc-quick">
      <button class="qc-qb" id="focusq">${qcIcon('clock', 22)}<span>Fokus</span></button>
      <button class="qc-qb" id="winq">${qcIcon('trophy', 22)}<span>Sieg</span></button>
      <button class="qc-qb" id="calq">${qcIcon('cal', 22)}<span>Kalender</span></button>
      <button class="qc-qb ${hard ? 'on' : ''}" id="hardday" aria-pressed="${hard}" aria-label="${hard ? 'Schonmodus ist an, antippen zum Beenden' : 'Ruhetag: Schonmodus für heute'}">${qcIcon('moon', 22)}<span>Ruhetag</span></button>
    </div>
  </header>`;
  if (hard) h += `<section class="qc-hard"><b>Schonmodus ist an</b><p>Heute darfst du es ruhig angehen. Jeder kleine Schritt zählt, kein schlechtes Gewissen.</p><ul><li>Serien geschützt</li><li>Mini-Quests +5 XP</li><li>Halbe Pflege</li></ul><button class="qc-link" id="hardend">Schonmodus beenden</button></section>`;
  if (low || S.settings.rest) h += `<p class="qc-info-card">${low ? 'Wenig Energie heute: Mini-Versionen zählen voll und bringen 50 % Mut-Bonus.' : ''}${low && S.settings.rest ? ' ' : ''}${S.settings.rest ? 'Ruhemodus aktiv: deine Serien sind geschützt.' : ''}</p>`;
  if (hard) h += qcMiniHtml(k, true);
  if (!S.habits.length) {
    h += `<section class="qc-empty"><b>Noch keine Quests</b><p>Leg ein paar kleine Gewohnheiten an. Jede erledigte Quest macht dein Pixelmonster stärker.</p><button class="qc-btn qc-pri" id="addq2">Quests auswählen</button></section>`;
  } else {
    if (S.ui.questProj && !projList(true).includes(S.ui.questProj)) S.ui.questProj = '';
    h += qcDueHtml() + qcFilterHtml();
    const G = qcGroups(k);
    h += G.length ? G.map(g => qcGroupHtml(g, k)).join('')
      : `<p class="qc-none">${S.ui.questCat === 'done' ? 'Noch nichts abgehakt. Der erste Haken ist der schwerste.' : 'Keine Quests in dieser Auswahl.'}</p>`;
  }
  if (!hard) h += qcMiniHtml(k, false);
  h += qcWinsHtml(k);
  qcFocusBack();
  return `<div class="qc" style="--qc-acc:${qcAccent()}">${h}</div>`;
}
/* Q3: Mini-Quests (gleiche Knöpfe wie die Pixel-Ansicht: #minifold, data-mini, #miniin/#miniadd, #miniedit, data-minidel) */
function qcMiniHtml(k, hard) {
  const done = S.mini[k] || [], ML = allMini(), open = hard || S.ui.miniOpen, edit = S.ui.miniEdit;
  return `<section class="qc-sec qc-minis ${hard ? 'qc-top' : ''}"><button class="qc-sh" id="minifold" aria-expanded="${!!open}">${qcIcon('feather', 20)}<span class="qc-gn">Mini-Quests<small>${hard ? 'Heute zählt jeder kleine Schritt' : 'Kleine Schritte für zwischendurch · +5 XP'}</small></span><small>${done.length} von ${ML.length}</small>${hard ? '' : qcIcon('chev', 16, 'qc-chev' + (open ? ' qc-open' : ''))}</button>
    ${open ? `<div class="qc-minigrid">${ML.map(m => { const on = done.includes(m.id); return `<span class="qc-miniw"><button class="qc-minib ${on ? 'on' : ''}" data-mini="${esc(m.id)}" aria-pressed="${on}"><i class="qc-ckb">${on ? qcIcon('check', 14) : ''}</i><span>${esc(m.name)}</span></button>${edit ? `<button class="qc-minidel" data-minidel="${esc(m.id)}" aria-label="${esc(m.name)} entfernen">${qcIcon('x', 16)}</button>` : ''}</span>`; }).join('')}</div>
    <div class="qc-inrow"><input id="miniin" class="qc-input" placeholder="Eigene Mini-Quest" maxlength="40" aria-label="Eigene Mini-Quest"><button class="qc-btn qc-pri qc-sq" id="miniadd" aria-label="Hinzufügen">${qcIcon('plus', 18)}</button></div>
    <button class="qc-link" id="miniedit">${qcIcon(edit ? 'check' : 'pencil', 16)}<span>${edit ? 'Fertig' : 'Liste bearbeiten'}</span></button>` : ''}</section>`;
}
/* Q3: Kleine Siege (#winq2, #winarch → winModal/winArchive) */
function qcWinsHtml(k) {
  const wins = S.wins.filter(w => w.d === k), oldW = S.wins.length - wins.length;
  return `<section class="qc-sec qc-wins"><div class="qc-sh">${qcIcon('trophy', 20)}<span class="qc-gn">Kleine Siege heute<small>Was nicht auf der Liste stand, zählt trotzdem · +4 XP</small></span><small>${wins.length}</small></div>
    ${wins.length ? `<ul class="qc-winl">${wins.map(w => `<li>${esc(w.t)}</li>`).join('')}</ul>` : '<p class="qc-note">Heute noch kein Sieg notiert. Wäsche gewaschen? Anruf erledigt? Das zählt.</p>'}
    <div class="qc-inrow"><button class="qc-btn qc-pri" id="winq2">${qcIcon('plus', 18)}<span>Sieg eintragen</span></button>${oldW ? `<button class="qc-btn" id="winarch">Archiv (${oldW})</button>` : ''}</div></section>`;
}
/* Schalter Pixel ⇄ Clean (Einstellungen und DEV-Pult) */
function qcToggle(on) { S.settings.questDesign = (on === undefined ? !qcOn() : on) ? 'clean' : 'pixel'; save(); if (S.ui.tab === 'quests') renderView(); else renderNav(); return S.settings.questDesign; }

/* v3.344 (Andi): Fenster „Neue Quest“/„Quest bearbeiten“, „Favoriten“ und „Favorit“ im Clean-Stil, solange die Clean-Ansicht an ist.
   Markiert das Fenster (.sheet.qcm, Stil in 44-quests-clean.css) und gibt ihm die Akzentfarbe. openModal nimmt die Marke beim
   Inhaltswechsel wieder weg (40-ui-helpers.js), andere Fenster bleiben unverändert. */
function qcModalMark(body) {
  const sh = body && body.closest && body.closest('.sheet'); if (!sh) return;
  sh.classList.toggle('qcm', qcOn()); if (qcOn()) { try { sh.style.setProperty('--qc-acc', qcAccent()); } catch (e) { logErr('44c:mark', e); } }
}
