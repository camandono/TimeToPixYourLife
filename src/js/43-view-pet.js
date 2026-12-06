/* ================= VIEW: MONSTER ================= */
function shellVars() { const it = ITEM[S.settings.shell] || ITEM.sh_lila; const t = S.tint[it.id]; const cols = t ? [shade(t, .5), t, shade(t, -.35)] : it.cols; return {style: `--shellHi:${cols[0]};--shell:${cols[1]};--shell2:${cols[2]};${shellContrast(cols[1])}`, clear: it.clear, id: it.id}; }
/* v3.249: Knöpfe und Schriftzug mit gutem Kontrast zum Gehäuse – gelbe Ei-Knöpfe auf Gelb werden lila, pinke Konsolen-Knöpfe auf Rot/Rosa werden gelb, heller Schriftzug auf dunklem Gehäuse */
/* v3.251: Gehäuse-Effekte (67-geraet.css) brauchen nur die id (data-shell); Geisterweiß leuchtet nachts stärker */
function shellNight() { try { return typeof bgPhase === 'function' && bgPhase().ph === 'nacht'; } catch (e) { return false; } }
function shellHsl(hex) { const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return null; const n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; } const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; const lin = c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); return {h, s, l, lum: .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b)}; }
function shellContrast(main) { const c = shellHsl(main); if (!c) return ''; const v = [];
  if (c.s > .35 && c.h >= 32 && c.h <= 72) v.push('--btnE:#9b6bff', '--btnE2:#5a32b0', '--btnT:#fff');
  if (c.s > .35 && (c.h >= 315 || c.h <= 18)) v.push('--btnK:#ffd23f', '--btnK2:#c99700', '--btnKT:#1a1030');
  if (c.lum < .2) v.push('--brandC:#efeaff', '--brandS:#ff9ad5');
  return v.join(';'); }
const NEED_INFO = {
  Hunger: 'Sinkt mit der Zeit. Füttern füllt ihn wieder auf – Obst und Gemüse sind gesünder als Snacks.',
  Laune: 'Spielen, Kuscheln, Minispiele, Ausflüge und Disco machen gute Laune. Langeweile senkt sie.',
  Hygiene: 'Häufchen und Schmutz senken sie. Mit Baden und Klo wird dein Pixelmonster wieder sauber.',
  Energie: 'Sinkt tagsüber und lädt sich im Schlaf wieder auf. Ab 70 % lässt es sich wecken.',
  Gesundheit: 'Leidet, wenn dein Pixelmonster hungrig, schmutzig oder krank ist. Ist es krank, hilft Medizin.',
  Disziplin: 'Steigt im Dojo (Attacken lernen, Alltag). Ab 75 % gibt es 10 % mehr XP.',
};
let _ndHide = 0;
function bindNeedTips() {
  const tip = $('#needtip'); if (!tip) return; const rows = [...document.querySelectorAll('[data-nd]')]; let cur = '';
  const show = n => { if (!n || n === cur) return; cur = n; rows.forEach(r => r.classList.toggle('ndon', r.dataset.nd === n)); tip.innerHTML = `<b>${n}</b>${NEED_INFO[n] || ''}`; tip.classList.add('on'); clearTimeout(_ndHide); };
  const at = (x, y) => { const el = document.elementFromPoint(x, y); const r = el && el.closest && el.closest('[data-nd]'); if (r) show(r.dataset.nd); };
  rows.forEach(r => { r.addEventListener('click', () => show(r.dataset.nd)); r.addEventListener('mouseenter', () => show(r.dataset.nd)); r.addEventListener('touchstart', e => { const t = e.touches[0]; at(t.clientX, t.clientY); }, {passive: true}); r.addEventListener('touchmove', e => { const t = e.touches[0]; at(t.clientX, t.clientY); }, {passive: true}); });
}
function drawTraitRadar() { const CATS = usedCats();
  const cv = $('#traitradar'); const p = S.pet; if (!cv || !p) return; const ctx = cv.getContext('2d'); const Wd = cv.width, Hd = cv.height, cx = Wd / 2, cy = Hd / 2 + 6, R0 = 84;
  ctx.clearRect(0, 0, Wd, Hd); const n = CATS.length; const vals = CATS.map(c => traitLv(p.traits[c.id] || 0)); const mx = Math.max(5, ...vals);
  const pt = (i, r) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  for (let k = 1; k <= 4; k++) { ctx.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = pt(i, R0 * k / 4); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.strokeStyle = k === 4 ? '#1a1030' : '#d9cbf3'; ctx.lineWidth = k === 4 ? 2 : 1; ctx.stroke(); }
  for (let i = 0; i < n; i++) { const [x, y] = pt(i, R0); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.strokeStyle = '#e6dcf6'; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.beginPath(); vals.forEach((v, i) => { const [x, y] = pt(i, R0 * Math.max(.06, v / mx)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = 'rgba(155,107,255,.35)'; ctx.fill(); ctx.strokeStyle = '#7a4ad0'; ctx.lineWidth = 3; ctx.stroke();
  vals.forEach((v, i) => { const [x, y] = pt(i, R0 * Math.max(.06, v / mx)); ctx.fillStyle = CATS[i].col; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.strokeStyle = '#1a1030'; ctx.lineWidth = 2; ctx.strokeRect(x - 4, y - 4, 8, 8); });
  ctx.font = '700 12px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  CATS.forEach((c, i) => { const [x, y] = pt(i, R0 + 24); ctx.fillStyle = c.col; ctx.fillText(c.trait, x, y - 7); ctx.fillStyle = '#1a1030'; ctx.fillText('Lv ' + vals[i], x, y + 8); });
}
function deviceMarkup(frame, sv, shellId, lcdInner, stkF) { /* v3.348: stkF = Sticker-Gestaltung (egg/console/pxy); Standard: die des aktiven Geräts (im PXY-Modus die PXY) */ return `<div class="device ${frame === 'console' ? 'console' : ''} ${sv.clear ? 'clear' : ''} ${S.settings.shellPrintStrong ? 'pstrong' : ''}" style="${sv.style}" data-shell="${esc(sv.id || shellId || '')}" data-night="${shellNight() ? 1 : 0}"><div class="shellfx"></div><div class="chain eggonly"><i></i></div><div class="shellprint" style='background-image:${shellPrint(shellId)}'></div><div class="gloss"></div><div class="pwr consoleonly">◂ OFF · ON ▸</div>
   <div class="brand eggonly">PIXEL YOU</div>${stkLayer(stkF || (typeof stkFrame === "function" ? stkFrame() : frame), !stkF && typeof stkEditing !== "undefined" && stkEditing)}
   <div class="bezel"><div class="cstripe consoleonly"><b></b><span>PIXEL MATRIX · 8-BIT SOUND</span><b></b></div><div class="ledrow consoleonly"><i class="led"></i><span>POWER</span></div>${lcdInner}<div class="glass"></div></div>
   <div class="brand consoleonly">PIXEL YOU <span style="font-size:6px">POCKET</span></div>
   <div class="dpad"><i class="h"></i><i class="v"></i><button class="dp up" data-dp="up" aria-label="Hoch: Menü"></button><button class="dp left" data-dp="left" aria-label="Links"></button><button class="dp right" data-dp="right" aria-label="Rechts"></button><button class="dp down" data-dp="down" aria-label="Runter: Was steht an? (nochmal = abhaken)"></button></div><div class="grill"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="ssbtns consoleonly"><button class="ssb" data-ss="select" aria-label="Select: Ausraster"><i></i><span>SELECT</span></button><button class="ssb" data-ss="start" aria-label="Start: Disco"><i></i><span>START</span></button></div><div class="abwell consoleonly"></div>
   <div class="dbtns"><button class="dbtn" data-db="A">A</button><button class="dbtn" data-db="B"><span class="eggonly">B</span><span class="consoleonly">A</span></button><button class="dbtn" data-db="C"><span class="eggonly">C</span><span class="consoleonly">B</span></button></div></div>`; }
function devTiles(p, nx) {
  const k = dkey(); const born = fmtD(new Date(p.born)); const XD = S.xpDay || {};
  const questXp = d => S.habits.reduce((a, h) => a + ((h.rew && h.rew[d] && h.rew[d].xp) || 0), 0);
  const xpOn = d => Math.max(XD[d] || 0, questXp(d));
  const QE = questEvents().filter(e => e.d >= born && !e.redo); const done = QE.length;
  let plan7 = 0, done7 = 0; for (let i = 1; i <= 7; i++) { const d = kAdd(k, -i); if (d < born) break; S.habits.filter(h => !h.archived && h.type !== 'once' && isSched(h, d)).forEach(h => { plan7++; if (doneOn(h, d)) done7++; }); }
  const q7 = plan7 ? Math.round(done7 / plan7 * 100) : null;
  const cc = {}; QE.forEach(e => { if (e.cat) cc[e.cat] = (cc[e.cat] || 0) + 1; }); const favId = Object.keys(cc).sort((a, b) => cc[b] - cc[a])[0]; const fav = favId && CAT[favId];
  const today = xpOn(k); let sum7 = 0; for (let i = 1; i <= 7; i++) sum7 += xpOn(kAdd(k, -i)); const avg = (sum7 + today) / 7;
  const eta = !nx ? '★' : avg > 0 ? Math.max(1, Math.ceil((nx - p.xp) / avg)) : '–';
  let best = null; S.habits.filter(h => !h.archived && h.type !== 'once').forEach(h => { const st = streakOf(h); if (!best || st > best.st) best = {st, h}; });
  const pxL = pxLook();   // v3.345: im PXY-Modus moderne Linien-Symbole (67-pxy-design.js)
  const T = (cls, spr, cols, val, lbl, sub) => `<div class="dtile ${cls}" data-dinfo="${cls}" tabindex="0"><span class="dti">${pxL ? pxIcon(spr, 22, cols[0]) : ic(spr, cols, 22)}</span><b class="dtv">${val}</b><span class="dtl">${lbl}</span>${sub ? `<small class="dts">${sub}</small>` : ''}</div>`;
  return `<div class="dtiles">
    ${T('t1', 'cake', ['#ff8fc7', '#fff6e0', '#ff5ca8'], fmtN(petAge(p)), petAge(p) === 1 ? 'TAG ALT' : 'TAGE ALT', '')}
    ${T('t2', 'check', ['#58d26b'], fmtN(done), 'QUESTS', 'mit ' + esc(p.name || 'ihm'))}
    ${T('t3', 'star', ['#ffd23f', '#ff9f3f'], '+' + fmtN(today), 'XP HEUTE', avg ? 'Ø ' + fmtN(Math.round(avg)) + ' / Tag' : '')}
    ${T('t4', 'clock', ['#5ce1e6'], nx ? (eta === '–' ? '–' : '~' + eta) : 'MAX', nx ? (eta === 1 ? 'TAG BIS LV ' + (p.stage + 1) : 'TAGE BIS LV ' + (p.stage + 1)) : 'STUFE', nx ? (eta === '–' ? 'mehr Quests' : 'dein Tempo') : 'Legende!')}
    ${T('t6', 'chart', ['#9b6bff'], q7 == null ? '–' : q7 + '%', 'QUOTE 7 TAGE', q7 == null ? 'noch zu früh' : `${done7} von ${plan7}`)}
    ${fav ? `<div class="dtile t7" data-dinfo="t7" tabindex="0" style="--tc:${fav.col}"><span class="dti">${pxL ? pxCatIcon(fav, 22) : catIc(fav, 22)}</span><b class="dtv dtcat">${esc(fav.short)}</b><span class="dtl">LIEBLING</span><small class="dts">${cc[favId]} Quests</small></div>` : `<div class="dtile t7" data-dinfo="t7" tabindex="0"><span class="dti">${pxL ? pxIcon('heart', 22, '#ff5ca8') : ic('heart', ['#ff5ca8'], 22)}</span><b class="dtv">–</b><span class="dtl">LIEBLING</span><small class="dts">noch offen</small></div>`}
    ${best ? `<div class="dtile t5 wide" data-dinfo="t5" tabindex="0"><span class="dti">${pxL ? pxIcon('flame', 22, '#ff8a3d') : '🔥'}</span><div class="grow"><span class="dtl">BESTE SERIE</span><b class="dtv">${best.st} ${best.st === 1 ? 'Tag' : 'Tage'}</b><small class="dts">${esc(best.h.name)}</small></div><div class="dtflames">${Array.from({length: 7}, (_, i) => `<i class="${i < Math.min(7, best.st) ? 'on' : ''}"></i>`).join('')}</div></div>` : ''}
  </div>`;
}
function viewPet() {
  const p = S.pet; const sv = shellVars(); const frame = S.settings.frame;
  let h = tutor('pet') + `<div class="devtop ${frame !== 'console' ? 'eggtop' : 'contop'}">${stepChip()}${wxChip()}<span class="dtsp"></span><div class="framesw" role="group" aria-label="Gehäuse"><button data-frame="egg" class="${frame !== 'console' ? 'on' : ''}" aria-label="Ei-Ansicht" title="Ei">🥚</button><button data-frame="console" class="${frame === 'console' ? 'on' : ''}" aria-label="Konsolen-Ansicht" title="Konsole">🎮</button></div></div><div class="devwrap">${deviceMarkup(frame, sv, S.settings.shell, `<div class="lcdbox${p && p.weak && !p.dead ? ' weak' : ''}" id="lcdslot"></div>`)}</div>`;
  if (!p) return h + `<div class="panel center"><h3>NOCH KEIN EI</h3><p>Such dir ein Ei aus – daraus schlüpft dein Pixel-Monster.</p><button class="btn pri bigbtn" id="pickegg">🥚 Ei aussuchen</button></div>`;
  if (mode === 'clean') h += `<div class="panel cleanpanel"><i class="bub b1"></i><i class="bub b2"></i><i class="bub b3"></i><h3>BADEN <span class="pill">${cleanState.tool === 'schwamm' ? 'SCHWAMM' : cleanState.tool === 'schlauch' ? 'SCHLAUCH' : 'HOCHDRUCK'}</span></h3><div>Zieh mit dem Finger über dein Pixelmonster, bis aller Schmutz weg ist.</div><div class="xpbar"><b id="cleanbar" style="width:${Math.round(cleanState.prog * 100)}%"></b></div>${btnRow('<button class="btn" id="cancelmode">Abbrechen</button>' + (has('schlauch') ? '' : '<span class="hint">Mit dem Gartenschlauch aus dem Shop geht es schneller.</span>'))}</div>`;
  if (mode === 'poop') h += `<div class="panel poopanel"><h3>KLO-DIENST</h3><div>${has('schaufel') && !window._noShovel ? 'Ein Tipp mit der Gold-Schaufel räumt alles in der Nähe weg.' : 'Tipp jedes Häufchen zweimal an, um es wegzuräumen. Mit der Gold-Schaufel geht’s schneller.'}</div>${btnRow((has('spuelung') ? '<button class="btn sec" id="flush">Turbo-Spülung!</button>' : '') + '<button class="btn" id="cancelmode">Fertig</button>')}</div>`;
  if (p.dead) return h + `<div class="panel center"><h3>R.I.P.</h3><p><b>${esc(p.name)}</b> ist an <b>${esc(p.cause)}</b> gestorben.<br>Stufe ${p.stage} (${STAGE_NAMES[p.stage]}), ${Math.max(1, daysBetween(new Date(p.born), new Date(p.died)) + 1)} Tage alt.</p><p class="muted">Deine Quests und Statistiken bleiben. Im Friedhof kannst du es später wiederbeleben.</p><button class="btn pri" id="newegg">Abschied nehmen & neues Ei</button></div>`;
  if (p.stage === 0) { const left = Math.max(0, Math.ceil((p.hatchAt - now()) / 1000)); h += `<div class="panel center"><h3>EIN EI!</h3><p>Es schlüpft in <b id="eggleft">${eggLeftTxt(left)}</b><br><small class="muted">Tipp aufs Ei oder drück die Tasten am Gerät, um es zu wärmen – das beschleunigt das Schlüpfen.</small></p><div class="tipbox">💡 Nutze die Zeit und trag schon mal deine Ziele und Gewohnheiten ein!<div class="row mt" style="gap:6px;justify-content:center"><button class="btn sm pri" id="eggq">Quests eintragen</button><button class="btn sm" id="eggf">Gewohnheits-Boss anlegen</button></div></div>${S.inv.bruter ? '<button class="btn sec" id="usebruter">Schnell-Brüter benutzen</button>' : ''}</div>`; }
  if (p.stage > 0 && typeof pxyModeOn === 'function' && pxyModeOn()) h += pxyModeBar();   // v3.345 (Andi): eigener, aufklappbarer Bereich · v3.361 (Andi): direkt unter der Konsole, vor den Hinweisen
  h += weakBanner(p) + banners();
  if (p.stage > 0 && !p.name) h += `<div class="banner" id="namebanner" style="background:#ffe0ef">${icPet(p, 36)}<div class="grow"><b class="px" style="font-size:9px">NAME FEHLT</b><br>Gib deinem Pixelmonster einen Namen!</div><button class="btn sm pri">LOS</button></div>`;
  if (p.stage > 0) {
    const st = p.st; const nd = needs(p);
    const nf = !S.ui.needsOpen; // standardmäßig eingeklappt
    h += `<div class="panel needpanel ${nd.length ? 'needbad' : 'needok'}"><button class="foldhead" id="needsfold">${secHead('BEDÜRFNISSE', nf ? '' : 'Das braucht dein Pixelmonster jetzt', `${nd.length ? `<span class="nstat bad"><i></i>${nd.length} offen</span>` : '<span class="nstat ok"><i></i>alles ok</span>'}<em class="fold">${nf ? '▸' : '▾'}</em>`)}</button>${nf ? `<div class="needmini">${[['Hunger', st.hunger, '#ff8a00'], ['Laune', st.fun, '#ff5ca8'], ['Hygiene', st.hygiene, '#2ec8c8'], ['Energie', st.energy, '#f2b400'], ['Gesundh.', st.health, '#3fbf55'], ['Diszipl.', st.discipline, '#9b6bff']].map(([n, v, c]) => `<span style="--c:${c}" data-v="${Math.round(v)}"><i><b style="height:${Math.max(6, Math.round(v))}%"></b></i><small>${n}</small></span>`).join('')}</div>` : `<div class="stats">
      ${[['Hunger', st.hunger, '#ff8a00'], ['Laune', st.fun, '#ff5ca8'], ['Hygiene', st.hygiene, '#2ec8c8'], ['Energie', st.energy, '#f2b400'], ['Gesundheit', st.health, '#3fbf55'], ['Disziplin', st.discipline, '#9b6bff']].map(([n, v, c]) => `<div class="stat" data-nd="${n}"><div class="lbl"><span>${n}</span><span class="muted">${Math.round(v)}</span></div>${bars(v, c)}</div>`).join('')}<div class="needtip" id="needtip"><b>💡 Tipp</b>Tippe auf ein Bedürfnis oder fahr mit dem Finger darüber.</div>
    </div>`}`;
    /* v3.351 (Andi, K2): Pflege-Symbole nach ihrem sichtbaren Inhalt zentrieren (ic(..., 1) → data-ctr) – z. B. die Glühbirne saß 1 Pixel links */
    const acts = [['feed', 'Füttern', 'sushi', ['#ff8a5c', '#f6f6f6']], ['play', 'Spielen', 'fussball', ['#1a1030']], ['clean', 'Baden', 'schwamm', ['#ffd23f', '#d9a800', '#3fb950']], ['poop', 'Klo', 'poop', ['#8a5a2a']], ['med', 'Medizin', 'syringe', ['#c9c9d9', '#c9c9d9', '#ff5ca8']],
      ['light', 'Licht', 'bulb', ['#c9c9d9', '#c9c9d9', p.lightOff ? '#555' : '#ffe14f']], ['pet', 'Kuscheln', 'heart', ['#ff3d6d']], ['disc', 'Dojo', 'gi', ['#f6f4ee', '#2a2238', '#ffd23f', '#cfc8d8']], ['train', 'Training', 'dumbbell', ['#c9c9d9', '#ff6b3d']], ['wardrobe', 'Outfit', 'tshirt', ['#9b6bff', '#ffcf3f']]];
    h += `<div class="actions mt">${acts.map(([id, n, spr, c]) => `<button class="act arc ${nd.includes(id) ? 'hot' : ''}" data-act="${id}" style="--ac:${({feed: '#ff8a3d', play: '#3fa9ff', clean: '#2ec8c8', poop: '#b07a3a', med: '#ff3d5a', light: '#ffd23f', cuddle: '#ff5ca8', disc: '#9b6bff', train: '#58d26b', look: '#c67bff', portal: '#ff8a00'})[id] || '#9b6bff'}">${ic(spr, c, 28, 1)}<span>${n}</span></button>`).join('')}</div>${updFnHtml()}</div>`;   /* v3.258: Update-Funktionen eigener, einklappbarer Bereich */
    h += erlebenPanel(p);
    const L = LINES[p.line]; const nx = p.stage < 10 ? STAGE_XP[p.stage + 1] : null; const pr = nx ? Math.max(0, Math.min(1, (p.xp - STAGE_XP[p.stage]) / (nx - STAGE_XP[p.stage]))) : 1; const age = daysBetween(new Date(p.born), new Date()) + 1; const bl = Math.floor((p.bond || 0) / 50);
    const rb = ['#ff4d6d', '#ff9f3f', '#ffe14f', '#58d26b', '#5ce1e6', '#9b6bff']; const segs = 24, on = Math.round(pr * segs);
    h += `<div class="panel devpanel">${secHead('ENTWICKLUNG', 'Wächst durch Quests (XP)', `<span class="pill lvpill">LV ${p.stage}</span>`)}
      <div class="row" style="justify-content:space-between;gap:8px"><b class="devname">${esc(p.name || L.name)} ${p.shiny ? '<span class="pill" style="background:#ffcf3f;color:#000">GLANZ</span>' : ''}</b><span class="muted">${STAGE_NAMES[p.stage]} · ${L.elem} · Gen. ${p.gen}</span></div>
      <div class="stagedots" data-dinfo="stage" tabindex="0">${Array.from({length: 10}, (_, i) => `<i class="${i < p.stage ? 'on' : ''}${i === p.stage - 1 ? ' cur' : ''}" style="--c:${rb[i % 6]}"></i>`).join('')}</div>
      <div class="devrow"><div class="grow"><div class="rbbar" data-dinfo="xp" tabindex="0">${Array.from({length: segs}, (_, i) => `<i style="${i < on ? `background:${rb[Math.floor(i / 4) % 6]}` : ''}"></i>`).join('')}</div>
        ${pxLook() ? `<div class="pxdig" data-dinfo="dig" tabindex="0"><span><small>XP</small><b>${String(Math.round(p.xp)).padStart(5, '0')}</b></span><span><small>ZIEL</small><b>${nx ? String(nx).padStart(5, '0') : 'MAX'}</b></span><span><small>FORTSCHRITT</small><b>${String(Math.round(pr * 100)).padStart(3, '0')}%</b></span></div>` : ''}
        <div class="hint">${nx ? `<b>${fmtN(p.xp)}</b> / ${fmtN(nx)} XP · noch ${fmtN(nx - p.xp)} bis ${STAGE_NAMES[p.stage + 1]}` : 'Maximale Stufe – eine echte Legende!'}${p.frozenUntil > now() ? ' · eingefroren' : ''}${p.sick ? ' · krank' : ''}${p.sleeping ? ' · schläft' : ''}</div></div>
        ${nx ? `<div class="nextsil" title="Nächste Form" data-dinfo="next" tabindex="0"><canvas id="nextsil" width="48" height="48"></canvas><span>?</span><small>NÄCHSTE<br>FORM</small></div>` : ''}</div>
      ${devTiles(p, nx)}<p class="dinfo" id="dinfo" aria-live="polite">${DEV_INFO_HINT}</p></div>`;
    if (nx) setTimeout(() => { const c = $('#nextsil'); if (!c) return; try { const src = monsterThumb(p.line, p.stage + 1, false, 46, 'idle'); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 48, 48); const k = Math.min(46 / src.width, 46 / src.height); const w = src.width * k, hh = src.height * k; x.drawImage(src, (48 - w) / 2, 48 - hh, w, hh); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#2a1a4a'; x.fillRect(0, 0, 48, 48); x.globalCompositeOperation = 'source-over'; } catch (e) { logErr('43:86', e); } }, 0);
    const extras = `<div class="charstats"><span data-ct="power" title="Gesamtstärke: Stufe × 100 + 40 pro Eigenschafts-Level + 60 pro angelegtem Accessoire. Zählt in der Arena.">${pxLook() ? pxIcon('bolt', 16) : '⚡'} Power <b>${petPower(p)}</b></span><span data-ct="bond" title="Wächst durch Kuscheln, Pflege und gemeinsame Zeit. Alle 50 Punkte steigt die Freundschaft um eine Stufe.">${pxLook() ? pxIcon('heart', 16) : '♥'} Freundschaft <b>${bl}</b></span><span data-ct="xpb" title="Extra-XP für jede Quest durch seltene Accessoires (je nach Seltenheit, höchstens +30 %).">${pxLook() ? pxIcon('star', 16) : '★'} XP-Bonus <b>+${Math.round(gearBonus() * 100)}%</b></span></div>`;
    h += `<div class="panel charpanel">${secHead('CHARAKTER', S.ui.traitRadar ? 'Netzdiagramm deiner Eigenschaften' : 'Wachsen durch deine Quests', `<button class="viewsw" id="traitsw" title="Ansicht wechseln">${S.ui.traitRadar ? '☰' : '✳︎'}</button>`)}${S.ui.traitRadar ? `<div class="radarwrap"><canvas id="traitradar" width="320" height="280"></canvas></div>` : usedCats().map(c => { const x = p.traits[c.id] || 0, lv = traitLv(x), {cur, nx} = traitNext(x); return `<div class="trait" data-trait="${c.id}" style="--cc:${c.col}"><span class="tic">${pxLook() ? pxCatIcon(c, 22) : catIc(c, 22)}</span><span class="tn">${c.trait}<small>${c.short}</small></span><div class="tb"><b style="width:${Math.round((x - cur) / (nx - cur) * 100)}%;background:${c.col}"></b><i style="--p:${Math.round((x - cur) / (nx - cur) * 100)}"></i></div><span class="tl">LV ${pxLook() ? String(lv).padStart(2, '0') : lv}</span></div>`; }).join('')}${extras}</div>`;
    setTimeout(drawTraitRadar, 0);
  }
  return h;
}
function banners() {
  let h = ''; const k = dkey();
  if (S.petPause) h += `<div class="banner" style="background:#d0e8ff"><span style="font-size:26px">⏸</span><div class="grow"><b class="px" style="font-size:9px">MONSTER PAUSIERT</b><br>Nichts sinkt, nichts stirbt – Quests zählen weiter.</div><button class="btn sm" id="pausesw">Beenden</button></div>`;
  if (S.settings.rest) h += `<div class="banner" style="background:#c8f0c8"><div class="grow"><b class="px" style="font-size:9px">RUHEMODUS AKTIV</b><br>Deine Serien sind pausiert, dein Pixelmonster braucht weniger.</div><button class="btn sm" id="restoff">Beenden</button></div>`;
  if (!S.checkin[k] && S.checkinSkip !== k && S.pet && S.pet.stage > 0) h += `<div class="banner" id="checkinbanner" style="background:#e8dcff"><span class="moodemo" style="font-size:30px">🙂</span><div class="grow"><b class="px" style="font-size:9px">CHECK-IN</b><br>Wie geht’s dir heute?</div><button class="btn sm pri">LOS</button><button class="btn sm" id="ciskip" title="Heute nicht mehr fragen">✕</button></div>`;
  if (S.chestDay !== k) h += `<div class="banner" id="chestbanner">${icItem('wuerfel', 36)}<div class="grow"><b class="px" style="font-size:9px">GLÜCKSTRUHE</b><br>Deine tägliche Truhe wartet!</div><button class="btn sm warn">ÖFFNEN</button></div>`;
  h += dueBanner();
  if (S.focus) h += `<div class="banner" id="focusbanner">${ic('clock', ['#fff'], 36)}<div class="grow"><b class="px" style="font-size:9px">FOKUS LÄUFT</b><br><span id="focusleft">${fmtLeft(S.focus.start + S.focus.dur * 6e4 - now())}</span></div></div>`;
  return h;
}
function fmtLeft(ms) { ms = Math.max(0, ms); const m = Math.floor(ms / 6e4), s = Math.floor(ms % 6e4 / 1000); return pad(m) + ':' + pad(s); }
function updateCleanBar() { const b = $('#cleanbar'); if (b && cleanState) b.style.width = Math.round(cleanState.prog * 100) + '%'; }
function doAction(id) {
  audio(); if (S.petPause && !['light', 'saver', 'dpx'].includes(id)) { sfx('no'); return toast('Dein Pixelmonster ist pausiert. Beende die Pause oben, um es zu pflegen.'); }
  switch (id) {
    case 'feed': return feedModal(); case 'play': return gamesModal(); case 'clean': return startClean(); case 'poop': return startPoop();
    case 'med': return medModal(); case 'light': return toggleLight(); case 'pet': return cuddleModal(); case 'disc': return discModal();
    case 'wardrobe': return lookModal(); case 'pxos': return rpcModal(); case 'upd': return fwModal(); case 'portal': return S.walk ? walkModal() : walkStart(); case 'saver': return saverModal(); case 'pxy': return typeof pxyModeOn === 'function' && !pxyModeOn() ? pxyModeSet(true) : pxyOpen(); case 'pxyend': return typeof pxyModeExit === 'function' ? pxyModeExit() : pxyModeSet(false);   /* v3.352 (L1): mit Herunterfahr-Animation */ case 'pxyroom': return pxyRoomToggle(); case 'dpx': return dpxOpen(); case 'train': return trainModal(); case 'stats': return petInfoModal();
  }
}
function bindView(t) {
  const on = (sel, f) => document.querySelectorAll(sel).forEach(b => b.onclick = e => f(b, e));
  if (t === 'pet') {
    const slot = $('#lcdslot'); if (slot) { slot.appendChild(lcd); if (typeof snkAttach === 'function') snkAttach(slot); } mountBsod(); if (typeof pxyRoomMount === 'function') pxyRoomMount(); try { showBubble(); } catch (e) { logErr('43:116', e); }
    on('[data-act]', b => doAction(b.dataset.act)); on('[data-pxyfold]', () => { foldSet('pxybar', !foldGet('pxybar', true)); sfx('sel'); renderView(); }); on('[data-updfn]', () => { foldSet('updfn', !foldGet('updfn', !!S.walk)); sfx('sel'); renderView(); });
    if (typeof devPultRefresh === 'function') devPultRefresh(); // DEV-Testpult: v3.185 schwebendes Fenster (95-dev-pixel-menu.js)
    on('[data-dp]', b => { audio(); const k = b.dataset.dp; if (typeof snkKey === 'function' && snkKey(k)) return; const p = S.pet; if (p && p.stage === 0 && !p.dead) { onLcdDown({x: 40, y: 40}); return; }
      if (k === 'up') { menuSel = (menuSel + 1) % MENU.length; sfx('sel'); return; }
      if (!p || p.stage === 0 || p.dead || mode !== 'normal' || p.sleeping || p.lightOff) { sfx('sel'); return; }
      const g = speciesGeo(p.stage, p.line); p.ctrlUntil = now() + 5000;
      if ((k === 'left' || k === 'right') && questSignBrowse(k === 'left' ? -1 : 1)) return; // v3.143: blättern, solange das Quest-Schild oben ist
      if (k === 'left' || k === 'right') { const d = k === 'left' ? -1 : 1; p.vx = d; p.x = clamp(p.x + d * 3, g.brx + 5, (p.poops.length ? 54 : 76) - g.brx - 2); sfx('sel'); }
      if (k === 'down') questSignPress(); // v3.143: „Was steht an?“ (vorher nur Ducken)
    });
    on('[data-db]', b => { audio(); const k = b.dataset.db; if (typeof snkActive === 'function' && snkActive()) return; if (typeof lifeSoon === 'function' && Math.random() < .06) lifeSoon('button_press', 1200); /* v3.205 selten: hüpft beim Knopfdruck */ if (S.pet && S.pet.stage === 0 && !S.pet.dead) { onLcdDown({x: 40, y: 40}); return; } if (S.pet && (S.pet.sleeping || S.pet.lightOff) && k !== 'C' && menuSel < 0) { tryWake(); return; } if (k === 'A') { menuSel = (menuSel + 1) % MENU.length; sfx('sel'); } else if (k === 'B') { if (menuSel < 0 || !S.pet) { if (!S.pet || S.pet.stage === 0) onLcdDown({x: 40, y: 40}); return; } sfx('ok'); doAction(MENU[menuSel].id); } else { menuSel = -1; if (mode !== 'normal') { mode = 'normal'; cleanState = null; renderView(); } sfx('sel'); } });
    on('#cancelmode', () => { mode = 'normal'; cleanState = null; renderView(); }); on('#flush', flush); on('#newegg', buryAndNewEgg); on('#rescue', rescuePet);
    on('[data-ss]', b => { audio(); if (typeof snkActive === 'function' && snkActive()) return; const p = S.pet; if (!p || p.stage === 0 || p.dead) return sfx('sel'); if (S.petPause || p.sleeping || p.lightOff) { sfx('no'); return toast('Pssst … dein Pixelmonster schläft gerade.'); }
      if (b.dataset.ss === 'select') { anim = {type: 'rage', t0: now(), idle: true}; let n = 0; const iv = setInterval(() => { if (++n > 14 || !anim || anim.type !== 'rage') return clearInterval(iv); tone(300 + Math.random() * 900, .06, 'p25', 0, sfxGain, .2, (Math.random() - .5) * 600); }, 280); if (S.settings.vib && navigator.vibrate) try { navigator.vibrate([60, 40, 60, 40, 120]); } catch (e) { logErr('43:128', e); } track('rage', {}); if (Math.random() < .3) toast(pick(['AAAAAHHH!!! 🤪', 'Zu viel Zucker?!', 'Dein Pixelmonster dreht völlig durch!', 'WUSCHWUSCHWUSCH!'])); }
      else discoNext(); });
    on('#stepchip', stepsModal); bindWxChip(); on('#pickegg', () => eggModal(!S.onboard)); on('#eggq', () => { S.ui.tab = 'quests'; renderNav(); renderView(); window.scrollTo(0, 0); habitModal(); }); on('#eggf', () => { S.ui.tab = 'arena'; renderNav(); renderView(); window.scrollTo(0, 0); });
    on('[data-frame]', b => { const f = b.dataset.frame; if (S.settings.frame === f) return; S.settings.frame = f; sfx('sel'); save();
      // ohne Neuaufbau: nur Klassen umschalten, das Display läuft einfach weiter
      const dv = document.querySelector('.device'); if (dv) { dv.classList.toggle('console', f === 'console'); const sv2 = shellVars(); dv.setAttribute('style', sv2.style); dv.classList.toggle('clear', !!sv2.clear); dv.dataset.shell = sv2.id || ''; dv.classList.toggle('pstrong', !!S.settings.shellPrintStrong); const spr = dv.querySelector('.shellprint'); if (spr) spr.style.backgroundImage = shellPrint(sv2.id); /* v3.282: Gehäusemuster gehört zum Gerät – beim Umschalten mitwechseln */ } const sl = dv && dv.querySelector('.stklayer'); if (sl && typeof stkLayer === 'function') sl.outerHTML = stkLayer(f, typeof stkEditing !== 'undefined' && stkEditing && false);
      document.querySelectorAll('[data-frame]').forEach(x => x.classList.toggle('on', x.dataset.frame === f)); });
    on('#pausesw', () => togglePetPause());
    on('#traitsw', () => { S.ui.traitRadar = !S.ui.traitRadar; sfx('sel'); save(); renderView(); });
    on('#needsfold', () => { S.ui.needsOpen = !S.ui.needsOpen; sfx('sel'); save(); renderView(); });
    bindNeedTips();
    on('[data-xp]', b => erlebenAction(b.dataset.xp)); document.querySelectorAll('.gardic').forEach(cv => drawPlant(cv, {seed: 'sonne', planted: 0, water: 99, last: now()})); on('[data-trait]', b => traitModal(b.dataset.trait)); on('#namebanner', nameModal);
    on('#usebruter', () => { S.inv.bruter--; S.pet.hatchAt = now(); hatch(); renderView(); });
  }
  on('#chestbanner', () => openChest(false)); on('#focusbanner', focusModal); on('#duebanner', () => dueGo()); on('#duex', (b, e) => { if (e) e.stopPropagation(); const W = dueWorst(); S.ui.dueHide = W ? W.key : ''; sfx('sel'); save(); renderView(); toast('Ausgeblendet. Im Quests-Reiter bleibt die Frist markiert.'); }); on('#checkinbanner', (b, e) => { if (e && e.target && e.target.closest('#ciskip')) { S.checkinSkip = dkey(); saveNow(); renderView(); return; } checkinModal(); }); on('#restoff', () => { S.settings.rest = false; track('rest', {on: 0}); save(); renderView(); });
  if (t === 'quests') bindQuests();
  if (t === 'arena') bindArena();
  if (t === 'shop') bindShop();
  if (t === 'more') { on('[data-more]', b => MORE[b.dataset.more][2]()); on('[data-devoff]', b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Wirklich ausschalten?'; return; } devProfileSwitch(false); }); /* v3.209 */ bindNewItems(document.getElementById('view')); }
}

/* ================= MODALS: PFLEGE ================= */
function feedModal() {
  if (!needAlive()) return;
  const foods = ITEMS.filter(i => i.type === 'food' && (i.free || S.inv[i.id] > 0));
  const grp = [['meal', 'Mahlzeiten'], ['snack', 'Snacks'], ['drink', 'Getränke']];
  const body = openModal('Füttern', grp.map(([k, n]) => { const l = foods.filter(i => i.kind === k); return l.length ? `<h4 class="sub">${n}</h4><div class="grid3">${l.map(i => `<button class="shopit" data-feed="${i.id}">${icItem(i.id)}<span class="nm">${esc(i.name)}</span><span class="pr">${i.free ? 'GRATIS' : '×' + S.inv[i.id]}</span></button>`).join('')}</div>` : ''; }).join('') + `<p class="hint">Mehr Essen gibt es im Shop.</p>`);
  body.querySelectorAll('[data-feed]').forEach(b => b.onclick = () => feed(b.dataset.feed));
}
function medModal() {
  if (!needAlive()) return; const p = S.pet; const meds = ['medizin', 'vitamin', 'elixier'].filter(id => S.inv[id] > 0);
  const body = openModal('Medizin', `<p>${p.sick ? 'Dein Pixelmonster ist krank. Die Grund-Spritze braucht 2 Dosen.' : 'Dein Pixelmonster ist gesund.'}</p><div class="grid3"><button class="shopit" data-med="basic">${ic('syringe', ['#c9c9d9', '#c9c9d9', '#ff5ca8'], 52)}<span class="nm">Spritze</span><span class="pr">GRATIS</span></button>${meds.map(id => `<button class="shopit" data-med="${id}">${icItem(id)}<span class="nm">${esc(ITEM[id].name)}</span><span class="pr">×${S.inv[id]}</span></button>`).join('')}</div>`);
  body.querySelectorAll('[data-med]').forEach(b => b.onclick = () => medicine(b.dataset.med));
}
function petInfoModal() {
  const p = S.pet; if (!p) return; if (p.stage === 0) return toast('Noch ein Ei!');
  openModal('Status', `<div class="row">${icPet(p, 90)}<div><b class="px" style="font-size:10px">${esc(p.name)}</b><br>${STAGE_NAMES[p.stage]} · ${LINES[p.line].elem}<br>Alter: ${ageTxt(p)}${petYears(p) ? ` (${petYears(p)} ${petYears(p) === 1 ? 'Jahr' : 'Jahre'})` : ''} · 🎂 ${new Date(p.born).toLocaleDateString('de-DE', {day: 'numeric', month: 'long'})}<br>Gewicht: ${p.weight} kg (ideal ${baseWeight(p.stage)})<br>Pflegefehler: ${p.care}<br>Generation: ${p.gen}</div></div>`);
}
function gamesModal() {
  if (!needAlive()) return; const p = S.pet;
  const card = (id, title, desc, spr, cols, extra = '') => `<button class="gamecard" data-game="${id}">${ic(spr, cols, 48)}<div class="grow"><b class="px" style="font-size:9px">${title}</b><br>${desc}${extra}</div></button>`;
  const toys = ITEMS.filter(i => i.type === 'toy' && S.owned[i.id]);
  const body = openModal('Spielen', `<p class="muted">Energie: ${Math.round(p.st.energy)} · Jedes Minispiel kostet 10 Energie. · Medaillen: ${gkMedalTotal().have} von ${gkMedalTotal().max}</p>${gkDailyHtml()}
   ${card('catch', 'PIXEL-REGEN', 'Fang mit deinem Pixelmonster das Essen vom Himmel. Weich Häufchen und Steinen aus!', 'apple', ['#ff3d3d', '#3fb950'], gkCardInfo('catch'))}
   ${card('bridge', 'STICK BRIDGE', 'Halte gedrückt, bis der Stock lang genug ist, und lass los: Dein Pixelmonster läuft mit Rucksack über die Brücke. Roter Punkt = perfekt!', 'bridge', ['#8a5a2a', '#e0a85a', '#3fb950'], gkCardInfo('bridge'))}
   ${card('snake', 'PIXEL-SNAKE', 'Snake direkt auf dem Display von Ei oder Konsole: wischen oder Steuerkreuz, Snacks futtern, wachsen – und nicht in den eigenen Schwanz beißen!', 'apple', ['#58d26b', '#3fb950'], gkCardInfo('snake'))}
    ${card('slice', 'PIXEL-SCHNITT', 'Wische durch fliegendes Futter, aber Vorsicht vor Bomben! Mehrere auf einmal = Combo.', 'sword', ['#c9c9d9', '#ff3d6e', '#ffd23f'], gkCardInfo('slice'))}
    ${card('doodle', 'PIXEL-HOPSER', 'Neige dein Handy und hüpfe von Wolke zu Wolke, immer höher bis ins Weltall!', 'star', ['#ffd23f', '#ffe14f', '#fff'], gkCardInfo('doodle'))}
   <div class="minigames"><button class="gamecard mg" data-mg="coin"><canvas class="mgcoin" width="40" height="40"></canvas><b class="px">MÜNZWURF</b><small>Kopf oder Zahl?</small></button><button class="gamecard mg" data-mg="dice"><canvas class="mgdice" width="21" height="21"></canvas><b class="px">WÜRFELN</b><small>1 oder 2 Würfel</small></button></div>
   <h4 class="sub">Spielzeug</h4>${toys.length ? `<div class="grid3">${toys.map(i => { const cd = (p.toyCd[i.id] || 0) > now(); return `<button class="shopit" data-toy="${i.id}" style="${cd ? 'opacity:.5' : ''}">${icItem(i.id)}<span class="nm">${esc(i.name)}</span><span class="pr">${cd ? 'PAUSE' : '+' + i.eff.f + ' LAUNE'}</span></button>`; }).join('')}</div>` : '<p class="muted">Noch kein Spielzeug – schau im Shop.</p>'}`);
  body.querySelectorAll('[data-game]').forEach(b => { if (b.dataset.game === gkDaily().id) b.classList.add('gtoday'); b.onclick = () => startGame(b.dataset.game); }); body.querySelectorAll('[data-mg]').forEach(b => b.onclick = () => { sfx('sel'); b.dataset.mg === 'coin' ? coinModal() : diceModal(); }); { const mc = body.querySelector('.mgcoin'); if (mc) { const x = mc.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(coinFace('k'), 0, 0); } } { const dc = body.querySelector('canvas.mgdice'); if (dc) drawPixelDie(dc.getContext('2d')); }
  body.querySelectorAll('[data-toy]').forEach(b => b.onclick = () => useToy(b.dataset.toy));
}
/* v3.213: Check-in-Kopf – kleine Szene je Energie (Nacht/Tag/Sonne) mit dem Pixelmonster */
const CI_TXT = { none: ['Hallo!', 'Wie geht es dir heute?'], low: ['Gemütlich heute', 'Langsam ist auch ein Tempo. Mini-Quests zählen voll.'], normal: ['Ein ganz normaler Tag', 'Schritt für Schritt – du schaffst das.'], high: ['Volle Power!', 'Heute rockst du deine Quests.'] };
function ciHero(en) { const p = S.pet, k = en || 'none', ok = p && p.stage > 0 && !p.dead, t = CI_TXT[k];
  return `<div class="cihero"><i class="cisky"></i>${ok ? `<span class="cipet">${icPet(p, 56, k === 'low' ? 'sleep' : k === 'high' ? 'happy' : 'idle')}</span>` : ''}<span class="citxt"><b>${t[0]}</b><small>${t[1]}</small></span></div>`; }
function checkinModal() {
  const k = dkey(); const cur = S.checkin[k] || {}; let en = cur.energy, mo = cur.mood;
  const body = openModal('Check-in', `<div class="ciwrap ci-${en || 'none'}" id="ciwrap">${ciHero(en)}<p>Wie viel Energie hast du heute?</p><div class="battpick">${Object.entries(ENERGY).map(([v, [n]]) => `<button data-en="${v}" class="${en === v ? 'on' : ''}">${batt(v)}<span>${n}</span></button>`).join('')}</div><p class="hint">Bei wenig Energie zählen die Mini-Versionen deiner Quests – plus 50 % Mut-Bonus.</p>
    <p class="mt">Und wie ist deine Stimmung?</p><div class="moodpick">${MOODS.map(([n, c, e], i) => `<button data-mo="${i}" class="${mo === i ? 'on' : ''}"><span>${e}</span>${n}</button>`).join('')}</div>
    <div class="field"><label>Notiz (optional)</label><textarea id="cinote" rows="2" placeholder="Was war heute los? Was hat dir gutgetan?">${esc(((S.diary || []).find(e => e.d === k && e.kind === 'checkin') || {}).text || '')}</textarea><small class="muted">Landet als Eintrag in deinem Tagebuch.</small></div><button class="btn pri" id="cisave">Speichern</button></div>`);
  body.querySelectorAll('[data-en]').forEach(b => b.onclick = () => { en = b.dataset.en; sfx('sel'); body.querySelectorAll('[data-en]').forEach(x => x.classList.toggle('on', x === b)); const w = $('#ciwrap', body); if (w) { w.className = 'ciwrap ci-' + en; const hd = w.querySelector('.cihero'); if (hd) { hd.outerHTML = ciHero(en); hydrate(w); } } }); // v3.213: Fenster-Thema je Energie
  body.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { mo = +b.dataset.mo; sfx('sel'); body.querySelectorAll('[data-mo]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#cisave', body).onclick = () => { if (!en) return toast('Wähle dein Energielevel.'); if (typeof lifeSoon === 'function') lifeSoon('confirmed', 500); /* v3.205 */ const first = !S.checkin[k]; S.checkin[k] = {energy: en, mood: mo}; if (mo !== undefined) S.moods[k] = {m: mo, note: ''}; { const note = $('#cinote').value.trim(); const L = diaryList(); const ex = L.find(e => e.d === k && e.kind === 'checkin'); if (note || ex) { if (ex) Object.assign(ex, {m: mo ?? ex.m, e: en, text: note}); else L.push({id: uid(), t: now(), d: k, m: mo ?? null, e: en, text: note, tags: [], grat: [], kind: 'checkin', pet: petComment(mo)}); } } track('checkin', {energy: en, mood: mo !== undefined ? MOODS[mo][0] : ''}); if (first) { gainXP(3); addCoins(3); } saveNow(); if (en === 'low') toast('Okay – heute zählen kleine Schritte doppelt. Sei lieb zu dir.', 3500); else sfx('ok'); checkAch(); save(); closeModal(); renderView(); };
}
const MOODS = [['Super', '#58d26b', '😄'], ['Gut', '#a8e06a', '🙂'], ['Okay', '#ffcf3f', '😐'], ['Mies', '#ff8a00', '😕'], ['Schlimm', '#ff3d3d', '😞']];
const ENERGY = {low: ['Wenig', 1], normal: ['Normal', 2], high: ['Volle Power', 3]};
function batt(level, sm) { const n = ENERGY[level] ? ENERGY[level][1] : 0; return `<span class="batt ${level || ''} ${sm ? 'sm' : ''}"><span class="bb">${[1, 2, 3].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span><span class="tip"></span></span>`; }


/* v3.258 (Andi): Funktionen aus den Pixel-Updates (bisher der Magische Port) stehen NICHT zwischen den Bedürfnissen, sondern darunter
   in einem eigenen, einklappbaren Bereich – getrennt durch eine feine Linie. Standard: zu (die Bedürfnisse bleiben wie gewohnt).
   Klappzustand wie bei Quests/Shop nur für den laufenden Tag (40-klappen.js). */
function updFnList() { const L = [['pxos', 'PX-OS', 'retropc', ['#d8cfb4', '#3fdc6a', '#efe8d4'], '#3fdc6a']]; if (typeof fwShowBtn === 'function' && fwShowBtn()) L.unshift(['upd', 'Update', 'floppy', ['#3a3550', '#f6f1ff', '#ffcf3f'], '#ffcf3f']);   /* v3.325: Update bereit → Updater am Retro-PC */ /* v3.345 (Andi): Reihenfolge wie die Story – PX-OS, Schoner, Port, PXY, 3DPX */ if (typeof saverUnlocked === 'function' && saverUnlocked()) L.push(['saver', 'Schoner', 'saver', ['#7ad7ff', '#1a1030', '#ffe14f'], '#3fa9ff']); if (typeof portalOn === 'function' && portalOn()) L.push(['portal', S.walk ? 'Port zu' : 'Port', 'portal', ['#ff8a00', '#2a0f4a', '#ffe14f'], '#ff8a00']); if (typeof pxyUnlocked === 'function' && pxyUnlocked()) L.push(['pxy', 'PXY', 'pxy', ['#1c1e24', '#3f6fd8', '#8f96a3'], '#5b8cff']); if (typeof storyUnlocked === 'function' && storyUnlocked('dpx')) L.push(['dpx', '3DPX', 'dpx', ['#1a1030', '#9a6bff', '#5a3aa8'], '#9a6bff']); return L; }   /* v3.265: Schoner (Update 2.0) neben dem Port; v3.296: PXY-Konsole daneben (67-pxy-konsole.js); 5. Eintrag = Akzentfarbe */
function updFnHtml() { const L = updFnList(); if (!L.length) return ''; const open = foldGet('updfn', !!S.walk);
  return `<div class="updfn"><button type="button" class="updfnhead" data-updfn="1" aria-expanded="${open}"><span>✦ UPDATE-FUNKTIONEN</span>${L[0][0] === 'upd' ? '<b class="updfndue">UPDATE BEREIT</b>' : ''}<em>${L.length}</em><i>${open ? '▾' : '▸'}</i></button>${open ? `<div class="actions mt updfnrow">${L.map(([id, n, spr, c, ac]) => `<button class="act arc" data-act="${id}" style="--ac:${ac || '#ff8a00'}">${ic(spr, c, 28, 1)}<span>${n}</span></button>`).join('')}</div>` : ''}</div>`; }

/* v3.351 (Andi, K3): Reiter „Entwicklung“ bleibt ohne Aktions-Knöpfe – Antippen einer Anzeige erklärt sie in der Infozeile darunter.
   Die Zeile hat immer dieselbe Höhe (kein Springen); erneutes Antippen oder Tippen daneben setzt den Hinweis zurück. */
const DEV_INFO_HINT = 'Tippe auf eine Anzeige – hier steht, was sie bedeutet.';
const DEV_INFO = {
  stage: ['Stufen', 'Jeder Punkt ist eine Entwicklungsstufe. Der helle Punkt zeigt, wo dein Pixelmonster gerade steht.'],
  xp: ['XP-Leiste', 'Füllt sich mit jeder erledigten Quest. Ist sie voll, entwickelt sich dein Pixelmonster zur nächsten Stufe.'],
  dig: ['Digitale Anzeige', 'XP gesammelt, XP-Ziel der nächsten Stufe und wie viel Prozent des Wegs geschafft sind.'],
  next: ['Nächste Form', 'Der Schatten zeigt, wie dein Pixelmonster nach der nächsten Entwicklung ungefähr aussieht.'],
  t1: ['Alter', 'So viele Tage begleitet dich dein Pixelmonster schon.'],
  t2: ['Quests', 'Alle Quests, die du zusammen mit diesem Pixelmonster erledigt hast.'],
  t3: ['XP heute', 'XP aus den heutigen Quests. Darunter dein Schnitt der letzten 7 Tage.'],
  t4: ['Bis zur nächsten Stufe', 'Geschätzte Tage bis zur nächsten Entwicklung, berechnet aus deinem Tempo der letzten Woche.'],
  t6: ['Quote 7 Tage', 'Anteil der geplanten Quests, die du in den letzten 7 Tagen geschafft hast.'],
  t7: ['Lieblings-Kategorie', 'Die Kategorie, in der du die meisten Quests erledigt hast. Sie prägt dein Pixelmonster am stärksten.'],
  t5: ['Beste Serie', 'Deine längste laufende Serie: so viele Tage am Stück hast du diese Quest geschafft.']
};
document.addEventListener('click', e => {
  try {
    const box = document.getElementById('dinfo'); if (!box) return;
    const t = e.target.closest && e.target.closest('#view .devpanel [data-dinfo]'); const cur = document.querySelector('#view .devpanel .dsel');
    if (cur) cur.classList.remove('dsel');
    if (!t || t === cur) { box.textContent = DEV_INFO_HINT; box.classList.remove('on'); return; }
    const I = DEV_INFO[t.dataset.dinfo]; if (!I) return;
    t.classList.add('dsel'); box.innerHTML = `<b>${esc(I[0])}:</b> ${esc(I[1])}`; box.classList.add('on'); sfx('sel');
  } catch (err) { logErr('43:dinfo', err); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#view .devpanel [data-dinfo]')) { e.preventDefault(); e.target.click(); } });
