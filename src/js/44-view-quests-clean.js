/* ================= VIEW: QUESTS im Clean-Design (v3.329, Etappe Q1) =================
   docs/26-story-konzept.md §6.1 · docs/17-quests.md §6.
   Nur das AUSSEHEN ist neu: Filter und Reihenfolge kommen aus questFilter/questSort (44-view-quests.js), Abhaken/Zählen
   aus toggleHabit/incHabit (über bindQuests, gleiche data-Attribute). Keine Bilder, keine Sprites, keine Pixelschrift,
   keine Emojis – nur Systemschrift, Flächen und gezeichnete Linien-Symbole (inline SVG).
   Schalter: S.settings.questDesign ('pixel' Standard | 'clean'), bis Q4 nur im Entwicklermodus.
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
  quests: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5M8.5 10.5l1.5 1.5 3-3M8.5 16.5l1.5 1.5 3-3M15 11h1.5M15 17h1.5"/>',
};
function qcIcon(name, size = 20, cls = '') { return `<svg class="qc-ic ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${QC_ICONS[name] || ''}</svg>`; }

/* ---- sanftes Abhaken-Feedback: zuletzt angetippter Haken pulsiert einmal ---- */
let _qcPop = null;
if (typeof document !== 'undefined') document.addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('.qc [data-q], .qc [data-inc]'); if (b) _qcPop = {id: b.dataset.q || b.dataset.inc, t: Date.now()}; }, {capture: true, passive: true});
function qcPopFor(id) { if (!_qcPop || _qcPop.id !== id || Date.now() - _qcPop.t > 1500) return false; _qcPop = null; return true; }

/* ---- Datenmodell: dieselben Quests in derselben Reihenfolge wie die Pixel-Ansicht ---- */
function qcGroups(k = dkey()) {
  const qf = questFilter(k), vis = x => x.type !== 'once' || !x.doneDate || x.doneDate === k;
  if (S.ui.qGroup === 'list') { const hs = S.habits.filter(x => CAT[x.cat] && qf(x)).filter(vis).sort(questSort(k, 'list')); return hs.length ? [{id: 'list', name: 'Alle Quests', col: '', list: hs}] : []; }
  return CATS.map(c => ({id: c.id, name: c.name, col: c.col, list: S.habits.filter(x => x.cat === c.id && qf(x)).filter(vis).sort(questSort(k, 'cat'))})).filter(g => g.list.length);
}
function qcMotto(n, dn) {
  if (!n) return 'Für heute ist nichts geplant.';
  if (dn >= n) return 'Alles erledigt. Schön gemacht.';
  const r = dn / n; return r === 0 ? 'Ein erster Haken reicht für den Anfang.' : r < .5 ? 'Guter Start. Eins nach dem anderen.' : r < .75 ? 'Mehr als die Hälfte ist geschafft.' : 'Fast geschafft.';
}
function qcInfo(h, k, sch) {
  const c = CAT[h.cat] || {}, bits = [], done = x => doneOn(x, k);
  if (!sch) bits.push(freeTxt(h));
  else if (h.type === 'once') bits.push(h.due && !done(h) ? 'Einmalig · ' + dueText(kDays(k, h.due)) : 'Einmalig');
  else bits.push(repLabel(h));
  if (h.type === 'count') { const v = (h.log || {})[k] || 0; bits.push(h.target ? `${v} von ${h.target}${h.unit ? ' ' + h.unit : ''}` : `${v}${h.unit ? ' ' + h.unit : ''}`); }
  if (c.short || c.name) bits.push(c.short || c.name);
  return bits.map(esc).join(' · ');
}
function qcRow(h, k) {
  const sch = isSched(h, k), done = doneOn(h, k), st = h.type === 'once' ? 0 : streakOf(h), pop = qcPopFor(h.id), col = (CAT[h.cat] || {}).col || '#9aa0b4';
  const name = esc(h.name), cnt = h.type === 'count';
  const chk = cnt
    ? `<button class="qc-chk qc-cnt ${done ? 'on' : ''} ${pop ? 'qc-pop' : ''}" data-inc="${h.id}" aria-label="${name}: eins dazuzählen">${qcIcon(done ? 'check' : 'plus', 22)}</button>`
    : `<button class="qc-chk ${done ? 'on' : ''} ${pop ? 'qc-pop' : ''}" data-q="${h.id}" aria-pressed="${done}" aria-label="${name}: ${done ? 'erledigt, antippen zum Zurücknehmen' : 'abhaken'}">${qcIcon('check', 22)}</button>`;
  const side = `${cnt ? `<button class="qc-dec" data-dec="${h.id}" aria-label="${name}: eins abziehen">${qcIcon('minus', 18)}</button>` : ''}${st ? `<span class="qc-streak" title="Serie: ${st} ${st === 1 ? 'Tag' : 'Tage'}">${qcIcon('flame', 16)}<b>${st}</b></span>` : ''}`;
  return `<div class="qc-card ${done ? 'qc-done' : ''} ${sch ? '' : 'qc-free'}" data-hid="${h.id}" style="--qc-cat:${col}">${chk}<button class="qc-body" data-edit="${h.id}" aria-label="${name}: Details"><b class="qc-name">${name}</b><span class="qc-info"><i class="qc-dot"></i>${qcInfo(h, k, sch)}</span></button>${side ? `<span class="qc-side">${side}</span>` : ''}</div>`;
}
function viewQuestsClean() {
  const k = dkey(), d = fromKey(k);
  if (S.ui.questCat === 'archive' && !S.habits.some(x => x.archived)) S.ui.questCat = 'all';
  const today = S.habits.filter(h => isSched(h, k)), dn = today.filter(h => doneOn(h, k)).length, n = today.length;
  const pct = n ? Math.round(dn / n * 100) : 0, favN = favList().length;
  let date = ''; try { date = d.toLocaleDateString('de-DE', {weekday: 'long', day: 'numeric', month: 'long'}); } catch (e) { logErr('44c:datum', e); date = WD[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.'; }
  let h = `<header class="qc-head">
    <div class="qc-title"><h2>Heute</h2><span class="qc-date">${esc(date)}</span></div>
    <div class="qc-ring" style="--qc-p:${pct}" role="img" aria-label="${dn} von ${n} Quests erledigt"><span><b>${dn}</b><small>von ${n}</small></span></div>
    <p class="qc-motto">${qcMotto(n, dn)}</p>
    <div class="qc-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <div class="qc-actions"><button class="qc-btn qc-pri" id="addq">${qcIcon('plus', 18)}<span>Neue Quest</span></button><button class="qc-btn" id="favq">${qcIcon('star', 18)}<span>Favoriten</span>${favN ? `<em class="qc-badge">${favN}</em>` : ''}</button></div>
  </header>`;
  if (!S.habits.length) {
    h += `<section class="qc-empty"><b>Noch keine Quests</b><p>Leg ein paar kleine Gewohnheiten an. Jede erledigte Quest macht dein Pixelmonster stärker.</p><button class="qc-btn qc-pri" id="addq2">Quests auswählen</button></section>`;
  } else {
    const G = qcGroups(k);
    h += G.length ? G.map(g => { const gd = g.list.filter(x => doneOn(x, k)).length; return `<section class="qc-group" style="--qc-cat:${g.col || 'var(--qc-acc)'}"><h3 class="qc-gh"><i class="qc-dot"></i><span>${esc(g.name)}</span><small>${gd} von ${g.list.length}</small></h3><div class="qc-list">${g.list.map(x => qcRow(x, k)).join('')}</div></section>`; }).join('')
      : '<p class="qc-none">Keine Quests in dieser Auswahl.</p>';
  }
  return `<div class="qc" style="--qc-acc:${qcAccent()}">${h}</div>`;
}
/* Entwickler-Schalter (bis Q4): Pixel ⇄ Clean */
function qcToggle(on) { S.settings.questDesign = (on === undefined ? !qcOn() : on) ? 'clean' : 'pixel'; save(); if (S.ui.tab === 'quests') renderView(); else renderNav(); return S.settings.questDesign; }
