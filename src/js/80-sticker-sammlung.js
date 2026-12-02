/* ================= STICKER: SAMMELSETS, BELOHNUNGEN, REAKTIONEN, PIXEL-LOOK (v3.253) ================= */

/* ---------- Sammelsets: komplett = Erfolg (+25 Münzen über checkAch) und einmaliger Set-Bonus ---------- */
const STK_SETS = [
  {id: 'katzen', n: 'Katzenbande', bonus: 150, ids: ['sticker_011', 'sticker_031', 'sticker_037', 'sticker_038', 'sticker_039', 'sticker_043', 'sticker_047', 'sticker_052', 'sticker_054', 'sticker_px_pfote']},
  {id: 'mixtape', n: 'Mixtape', bonus: 120, ids: ['sticker_021', 'sticker_022', 'sticker_023', 'sticker_024', 'sticker_025', 'sticker_065', 'sticker_066', 'sticker_067']},
  {id: 'nacht', n: 'Nachtschicht', bonus: 120, ids: ['sticker_029', 'sticker_030', 'sticker_068', 'sticker_069', 'sticker_070', 'sticker_px_mond', 'sticker_px_geist']},
  {id: 'pixel', n: 'Pixel-Klassiker', bonus: 200, ids: ['sticker_px_pilz', 'sticker_px_kaffee', 'sticker_px_erdbeere', 'sticker_px_pfote', 'sticker_px_rakete', 'sticker_px_controller', 'sticker_px_kaktus', 'sticker_px_geist', 'sticker_px_schneeflocke', 'sticker_px_mond', 'sticker_px_krone']},
  {id: 'snacks', n: 'Snackbar', bonus: 100, ids: ['sticker_042', 'sticker_046', 'sticker_071', 'sticker_072', 'sticker_073', 'sticker_px_erdbeere', 'sticker_px_kaffee']},
  {id: 'retro', n: 'Retro-Ecke', bonus: 120, ids: ['sticker_013', 'sticker_014', 'sticker_026', 'sticker_027', 'sticker_045', 'sticker_058', 'sticker_px_controller']},
  {id: 'holo', n: 'Holo-Schatz', bonus: 300, ids: ['sticker_020', 'sticker_062', 'sticker_063', 'sticker_064']},
];
const stkSetHave = st => { const T = stkState(); return st.ids.filter(id => T.own[id]).length; };
const stkSetDone = id => { const st = STK_SETS.find(x => x.id === id); return !!st && stkSetHave(st) === st.ids.length; };
STK_SETS.forEach(st => ACHIEVEMENTS.push(['stkset_' + st.id, 'Set: ' + st.n, `Alle ${st.ids.length} Sticker des Sets „${st.n}“ gesammelt`, s => typeof stkSetDone === 'function' && stkSetDone(st.id)]));
function stkSetsHtml() {
  return `<div class="stksets"><h4 class="sub">Sammelsets</h4>${STK_SETS.map(st => { const h = stkSetHave(st), n = st.ids.length, done = h === n;
    return `<div class="stkset ${done ? 'done' : ''}"><span class="grow"><b>${esc(st.n)}</b><small>${done ? 'Komplett!' : `${h}/${n} · Bonus ${st.bonus} Münzen`}</small></span><i style="--p:${Math.round(h / n * 100)}%"></i></div>`; }).join('')}</div>`;
}

/* ---------- Belohnungs-Sticker: nur über Erfolge, Serien und Quests ---------- */
const STK_REWARD = {
  streak7: {n: '7-Tage-Serie', ok: () => (S.stats.bestStreak || 0) >= 7 || (S.habits || []).some(h => streakOf(h) >= 7)},
  done100: {n: '100 erledigte Quests', ok: () => (S.stats.totalDone || 0) >= 100},
  ach25: {n: '25 Erfolge', ok: () => Object.keys(S.ach || {}).length >= 25},
};
function stkRewardCheck() {
  try {
    if (!S || !S.stats) return; const T = stkState(); T.setsPaid = T.setsPaid || {};
    STICKERS.filter(s => s.reward && !T.own[s.id]).forEach(s => { const r = STK_REWARD[s.reward]; if (r && r.ok()) { T.own[s.id] = true; save(); toast(`Belohnung: Sticker <b>${esc(s.name)}</b> für ${r.n}!`, 3600); if (typeof sfx === 'function') sfx('chest'); } });
    STK_SETS.forEach(st => { if (!T.setsPaid[st.id] && stkSetHave(st) === st.ids.length) { T.setsPaid[st.id] = dkey(); addCoins(st.bonus, 'stkset'); save(); setTimeout(() => toast(`Set komplett: <b>${esc(st.n)}</b> · +${st.bonus} Münzen`, 3600), 1200); } });
  } catch (e) { logErr('stk:reward', e); }
}
setInterval(stkRewardCheck, 30000); setTimeout(stkRewardCheck, 5000);

/* ---------- Pixel-Look für gezeichnete Sticker (Einstellung, Standard an) ----------
 * Das Bild wird auf ~30 Pixel verkleinert, Farben werden gestuft, Ränder hart – dann scharf vergrößert.
 * Läuft im Hintergrund (Bild laden ist asynchron); bis es fertig ist, wird das Original gezeigt. */
const _stkPixCache = {}; let _stkPixT = 0;
const stkPixelOn = () => !!(S && S.settings && S.settings.stkPixel === true);   // v3.258 (Andi): Standard AUS – Sticker sehen aus wie echte Sticker, Formen (Stern, Herz …) mit glatten Rändern
function stkPixelImg(s, src) {
  if (_stkPixCache[s.id]) return _stkPixCache[s.id];
  if (_stkPixCache[s.id] === undefined && src && typeof Image !== 'undefined') {
    _stkPixCache[s.id] = null; const im = new Image();
    im.onload = () => { try {
      const N = 30, sc = Math.min(N / im.width, N / im.height), w = Math.max(1, Math.round(im.width * sc)), h = Math.max(1, Math.round(im.height * sc));
      const a = document.createElement('canvas'); a.width = w; a.height = h; const c = a.getContext('2d'); c.imageSmoothingEnabled = true; c.drawImage(im, 0, 0, w, h);
      const d = c.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = d.data[i + 3] < 110 ? 0 : 255; for (let j = 0; j < 3; j++) d.data[i + j] = Math.min(255, Math.round(d.data[i + j] / 24) * 24); }
      c.putImageData(d, 0, 0); const Z = 4, b = document.createElement('canvas'); b.width = w * Z; b.height = h * Z; const e = b.getContext('2d'); e.imageSmoothingEnabled = false; e.drawImage(a, 0, 0, w * Z, h * Z);
      _stkPixCache[s.id] = b.toDataURL('image/png'); clearTimeout(_stkPixT); _stkPixT = setTimeout(stkPixelRefresh, 150);
    } catch (e) { _stkPixCache[s.id] = ''; logErr('stk:pix', e); } };
    im.onerror = () => { _stkPixCache[s.id] = ''; }; im.src = src;
  }
  return src;
}
function stkPixelRefresh() { try { const sl = document.querySelector('.device .stklayer'); if (sl && typeof stkLayer === 'function' && !stkEditing) sl.outerHTML = stkLayer(stkFrame(), false); } catch (e) { logErr('stk:pixr', e); } }
setTimeout(() => { try { if (stkPixelOn()) STICKERS.forEach(s => s.img); } catch (e) { logErr('stk:warm', e); } }, 6000);

/* ---------- Reaktion auf neu geklebte Sticker ---------- */
function stkReact(addedIds) {
  try { if (!addedIds.length || typeof petSay !== 'function' || !S.pet || S.pet.stage < 1) return; const s = STK[addedIds[addedIds.length - 1]]; if (!s) return;
    const L = SAY.sticker || []; const e = sayPick('sticker', L); if (!e) return; setTimeout(() => petSay([String(e[0]).replace('{stk}', s.name), e[1]], true), 900); } catch (e) { logErr('stk:react', e); }
}
