/* ================= GERÄT & DESIGN (v3.348, Sammelauftrag Welle 1) =================
   Vorher in 74-patches-v3.33-v3.50.js (v3.38). Seit v3.348 ist der Shop ein reiner Shop – alles, was das Gerät betrifft, steht hier:
   - Gehäuse, Display, Display-Hintergrund + direkt darunter „Eigene Fotos“ (F2), Gehäusemuster, Außen-Hintergrund
   - Sticker: Bekleben, eigene Sticker, Sammlung mit klappbaren Kategorien (F4, F6) – je Gerät eigene Gestaltung (Ei, Konsole, PXY; F7)
   - Pixel-Update (Datenträger kaufen/einstecken) ganz unten (F3)
   Klappbare Bereiche (dsFold) klappen an Ort und Stelle, ohne das Fenster neu aufzubauen – nichts springt (F5, Regel 4.1).
   Auswahl (Gehäuse, Display, Hintergrund, Muster) markiert ebenfalls nur um und frischt die Vorschau auf.
   Übernommen wird erst mit „Speichern“, „Abbrechen“ stellt zurück. Wer in ein Unterfenster wechselt (Sticker kaufen, Foto, Update),
   übernimmt vorher den Entwurf – danach geht es zurück an dieselbe Stelle. */

/** Klappbarer Bereich: key merkt sich die Wahl (40-klappen.js, gilt für den Tag), defOpen = Standard. Antippen klappt an Ort und Stelle. */
function dsFold(key, title, inner, defOpen, sub = '') {
  const open = foldGet('ds_' + key, defOpen);
  return `<section class="dsfold ${open ? 'open' : ''}" data-dsfk="${esc(key)}"><button type="button" class="dsfh" data-dsfold="${esc(key)}" aria-expanded="${open ? 'true' : 'false'}"><b>${title}</b>${sub ? `<small>${esc(sub)}</small>` : ''}<em aria-hidden="true"></em></button><div class="dsfb"${open ? '' : ' hidden'}>${inner}</div></section>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-dsfold]'); if (!b) return; const sec = b.closest('.dsfold'); if (!sec) return;
  const open = !sec.classList.contains('open'); sec.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
  const bd = sec.querySelector(':scope > .dsfb'); if (bd) bd.hidden = !open; foldSet('ds_' + b.dataset.dsfold, open); sfx('sel');
});

/* F2: eigene Foto-Hintergründe verwalten – Auswahl geschieht oben im Raster „Display-Hintergrund“ (dort stehen die Fotos mit drin) */
function dsPbgHtml() {
  const L = pbgList();
  return `<div class="dspbg"><div class="dspbgh"><b>Eigene Fotos</b><small>${L.length}/${PBG_MAX} · Foto machen oder wählen → Pixel-Look</small>${L.length < PBG_MAX ? '<button type="button" class="btn sm ok" data-dspbgadd="1">+ Foto</button>' : ''}</div>
    ${L.length ? `<div class="dspbgl">${L.map(b => `<span class="dspbgit"><img src="${b.img}" alt=""><small>${esc(b.name)}</small><button type="button" class="pbgx" data-dspbgdel="${b.id}" aria-label="${esc(b.name)} löschen">×</button></span>`).join('')}</div>` : ''}</div>`;
}

function designSheet(openSec) {
  const st = S.settings; const orig = {frame: st.frame || 'egg', shellBy: Object.assign({}, st.shellBy), lcdBy: Object.assign({}, st.lcdBy), bg: st.bg, sky: st.petSky, shellPrintBy: Object.assign({}, st.shellPrintBy), shellPrintStrongBy: Object.assign({}, st.shellPrintStrongBy), pxyShell: st.pxyShell, pxyBg: st.pxyBg}; let saved = false; let dsView = typeof pxyModeOn === 'function' && pxyModeOn() ? 'pxy' : 'dev';
  if (openSec) foldSet('ds_' + openSec, true);
  const own = t => ITEMS.filter(i => i.type === t && (S.owned[i.id] || i.price === 0));
  const apply = () => { try { renderView(); } catch (e) { logErr('84ds:apply', e); } };
  /* Entwurf übernehmen, bevor ein anderes Fenster aufgeht (sonst setzt das Schließen alles zurück) */
  const commit = () => { saved = true; track('design', {frame: st.frame}); save(); };
  const draw = () => {
    const shells = own('shell'), lcds = own('lcd'), bgs = [...own('bg'), ...pbgList().map(b => ITEM[b.id]).filter(Boolean)];
    const grid = (arr, cur, key) => `<div class="dsgrid">${arr.map(i => `<button type="button" class="dsit ${cur === i.id ? 'on' : ''}" data-ds="${key}" data-id="${i.id}" aria-pressed="${cur === i.id ? 'true' : 'false'}">${key === 'bg' && i.id.startsWith('bgf_') ? `<img src="${(pbgList().find(b => b.id === i.id) || {}).img}" alt="">` : icItem(i.id, 30)}<span>${esc(i.name)}</span></button>`).join('')}</div>`;
    const sh0 = document.querySelector('#modalRoot .sheet'), sy = sh0 ? sh0.scrollTop : 0; const old = document.querySelector('#view #devprev, #modalRoot #devprev'); if (old) old.id = 'devprev0';
    /* v3.344 (Andi): ab Update 3 dritter Knopf „PXY“ – Gehäuse und Hintergründe im PXY-Stil (67-pxy-design.js) */
    const pxOk = typeof pxyUnlocked === 'function' && pxyUnlocked(), pxV = pxOk && dsView === 'pxy'; const fn = st.frame === 'console' ? 'Konsole' : 'Ei';
    const segH = `<div class="field"><label>Gerät</label><div class="seg dsframe${pxOk ? ' dsf3' : ''}"><button data-dsf="egg" class="${!pxV && st.frame !== 'console' ? 'on' : ''}">Ei</button><button data-dsf="console" class="${!pxV && st.frame === 'console' ? 'on' : ''}">Konsole</button>${pxOk ? `<button data-dsf="pxy" class="${pxV ? 'on' : ''}">PXY</button>` : ''}</div></div>`;
    const stkF = pxV ? 'PXY' : fn, stkN = (stkState()[pxV ? 'pxy' : stkFrame() === 'pxy' ? 'pxy' : st.frame === 'console' ? 'console' : 'egg'] || []).length;
    const stkSec = dsFold('stk', 'Sticker', `<div class="dslinks"><button type="button" id="dsstk"><b>Sticker bekleben</b><small>${esc(stkF)} · ${stkN}/${stkMax()} beklebt · speichert dein Design</small></button><button type="button" id="dsshop"><b>Mehr im Shop</b><small>Gehäuse, Displays, Hintergründe</small></button></div>${typeof stkShopHtml === 'function' ? stkShopHtml() : ''}`, openSec === 'stk', `${stkVisible().filter(s => stkState().own[s.id]).length} gesammelt`);
    const fwSec = typeof fwShopHtml === 'function' ? dsFold('fw', 'Pixel-Update', fwShopHtml().replace('<div class="panel fwshop">', '<div class="fwshop dsfw">'), openSec === 'fw' || !!(fwState().due && !fwState().ready), 'Pixel OS ' + fwOs(fwState().ver)) : '';
    const footH = `<div class="row dsfoot" style="gap:8px"><button class="btn" id="dsno">Abbrechen</button><button class="btn ok grow" id="dsok">Speichern</button></div>`;
    const prCur = st.shellPrint === 'auto' ? shellPrintAuto('auto', st.shell) : (st.shellPrint || 'none');
    const tile = (k, n, th) => `<button type="button" class="dspt ${prCur === k ? 'on' : ''}" data-dsp="${k}" aria-pressed="${prCur === k ? 'true' : 'false'}" aria-label="Gehäusemuster ${esc(n)}"><i style="${th ? `background-image:${shellPrintTheme(th).replace(/"/g, "'")}` : ''}">${th ? '' : '⊘'}</i><span>${esc(n)}</span></button>`;
    const printH = `<div class="dsptgrid">${tile('none', 'Ohne', '')}${Object.entries(SHELL_THEMES).map(([k, v]) => tile(k, v.n, k)).join('')}</div>
        <div class="field mt dspk"${prCur === 'none' ? ' hidden' : ''}><label>Wie kräftig?</label><div class="seg">${[['', 'Zart'], ['1', 'Deutlich']].map(([k, n]) => `<button class="${(st.shellPrintStrong ? '1' : '') === k ? 'on' : ''}" data-dspk="${k}">${n}</button>`).join('')}</div></div>`;
    const bgName = (ITEM[st.bg] || {}).name || '';
    const devH = `<div class="devprev dsprev" id="devprev"></div><p class="hint" style="margin-top:0">Übernommen wird erst mit <b>Speichern</b>.</p>${segH}
      ${dsFold('shell', `Gehäuse <small class="muted">(nur ${fn})</small>`, grid(shells, st.shell, 'shell'), openSec ? openSec === 'shell' : true, '')}
      ${dsFold('lcd', `Display <small class="muted">(nur ${fn})</small>`, grid(lcds, st.lcd, 'lcd'), openSec === 'lcd', '')}
      ${dsFold('bg', `Display-Hintergrund <small class="muted">(für beide)</small>`, grid(bgs, st.bg, 'bg') + dsPbgHtml(), openSec === 'bg', bgName)}
      ${dsFold('print', `Gehäusemuster <small class="muted">(nur ${fn})</small>`, printH, openSec === 'print', '')}
      ${dsFold('sky', 'Außen-Hintergrund <small class="muted">(rund ums Gerät)</small>', `<div class="dssky">${pskySettingsHtml().replace('<label>Hintergrund Pixel-Ansicht</label>', '')}</div>`, openSec === 'sky', '')}
      ${stkSec}${fwSec}${footH}`;
    const body = openModal('Gerät & Design', pxV ? pxyDesignHtml(segH) + stkSec + fwSec + footH : devH, () => { if (!saved) { st.frame = orig.frame; st.shellBy = orig.shellBy; st.lcdBy = orig.lcdBy; st.bg = orig.bg; st.petSky = orig.sky; st.shellPrintBy = orig.shellPrintBy; st.shellPrintStrongBy = orig.shellPrintStrongBy; st.pxyShell = orig.pxyShell; st.pxyBg = orig.pxyBg; if (typeof pxyLookApply === 'function') pxyLookApply(); try { installFrameLooks(); } catch (e) { logErr('84ds:close', e); } apply(); } const o2 = document.getElementById('devprev0'); if (o2) o2.id = 'devprev'; });
    body.closest('.sheet').classList.add('dssheet');
    const prev = () => { const dp = $('#devprev', body); if (dp) devicePreview(dp); };
    prev(); { const sh1 = body.closest('.sheet'); if (sh1 && sy) sh1.scrollTop = sy; }
    if (openSec && !sy) { const sec = body.querySelector(`[data-dsfk="${openSec}"]`); if (sec) setTimeout(() => { try { const sh = body.closest('.sheet'), r = sec.getBoundingClientRect(), r0 = sh.getBoundingClientRect(), pv = body.querySelector('.dsprev'); sh.scrollTop += r.top - r0.top - (pv && getComputedStyle(pv).position === 'sticky' ? pv.offsetHeight : 0) - 8; } catch (e) { logErr('84ds:scroll', e); } }, 30); }
    /* Auswahl an Ort und Stelle markieren, nicht neu aufbauen (F5: nichts springt) */
    const mark = (sel, on) => body.querySelectorAll(sel).forEach(x => { const v = on(x); x.classList.toggle('on', v); if (x.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', v ? 'true' : 'false'); });
    body.querySelectorAll('[data-dsf]').forEach(b => b.onclick = () => { if (b.dataset.dsf === 'pxy') dsView = 'pxy'; else { dsView = 'dev'; st.frame = b.dataset.dsf; } sfx('sel'); apply(); draw(); });
    if (pxV) pxyDesignBind(body, draw);
    body.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { const k = b.dataset.ds; st[k] = b.dataset.id; sfx('sel'); apply(); mark(`[data-ds="${k}"]`, x => x.dataset.id === st[k]); if (k === 'bg') { const s2 = body.querySelector('[data-dsfk="bg"] .dsfh small'); if (s2) s2.textContent = (ITEM[st.bg] || {}).name || ''; } prev(); });
    body.querySelectorAll('[data-dsp]').forEach(b => b.onclick = () => { st.shellPrint = b.dataset.dsp; sfx('sel'); apply(); mark('[data-dsp]', x => x.dataset.dsp === st.shellPrint); const pk = body.querySelector('.dspk'); if (pk) pk.hidden = st.shellPrint === 'none'; prev(); });
    body.querySelectorAll('[data-dspk]').forEach(b => b.onclick = () => { st.shellPrintStrong = !!b.dataset.dspk; sfx('sel'); apply(); mark('[data-dspk]', x => (x.dataset.dspk === '1') === !!st.shellPrintStrong); prev(); }); /* v3.251: Muster zart/deutlich */
    $('#dsno', body).onclick = () => closeModal();
    $('#dsok', body).onclick = () => { commit(); closeModal(); toast('Design gespeichert.'); };
    $('#dsstk', body).onclick = () => { commit(); closeModal(); toast('Design gespeichert.'); setTimeout(() => stkEditStart(), 80); }; /* v3.263: Design wird vor dem Bekleben übernommen */
    $('#dsshop', body).onclick = () => { commit(); closeModal(); S.ui.tab = 'shop'; S.ui.shopGrp = 'device'; save(); renderNav(); renderView(); window.scrollTo(0, 0); };
    { const g = $('#stkgo', body); if (g) g.onclick = () => $('#dsstk', body).click(); }
    /* Unterfenster: Sticker kaufen, eigene Sticker, eigene Fotos, Pixel-Update – vorher übernehmen, danach hierher zurück */
    body.addEventListener('click', e => { const t = e.target.closest ? e.target : null; if (!t) return;
      const sb = t.closest('[data-stkbuy]'); if (sb) { e.stopPropagation(); commit(); stkDetail(sb.dataset.stkbuy, 'design'); return; }
      if (t.closest('[data-osadd]')) { e.stopPropagation(); commit(); window._osFromDesign = true; ownStkEditor(); return; }
      const od = t.closest('[data-osdel]'); if (od) { e.stopPropagation(); if (!od.dataset.sure) return sureBox(od, 'Diesen eigenen Sticker löschen? Er verschwindet auch von deinen Geräten.', 'Ja, löschen'); commit(); ownStkDelete(od.dataset.osdel); designSheet('stk'); return; }
      if (t.closest('[data-dspbgadd]')) { e.stopPropagation(); commit(); pbgEditor(null, 'design'); return; }
      const pd = t.closest('[data-dspbgdel]'); if (pd) { e.stopPropagation(); if (!pd.dataset.sure) return sureBox(pd, 'Diesen Foto-Hintergrund löschen?', 'Ja, löschen'); commit(); pbgDelete(pd.dataset.dspbgdel, 'design'); return; }
      if (t.closest('#fwshopbuy')) { e.stopPropagation(); commit(); fwBuy(); designSheet('fw'); return; }
      if (t.closest('#fwshopgo')) { e.stopPropagation(); commit(); closeModal(); fwModal(); return; }
    });
  };
  // st.shellBy/lcdBy sind Objekte – für die Vorschau Kopien bearbeiten, damit Abbrechen sauber zurücksetzt
  st.shellBy = Object.assign({}, st.shellBy); st.lcdBy = Object.assign({}, st.lcdBy); st.shellPrintBy = Object.assign({}, st.shellPrintBy); st.shellPrintStrongBy = Object.assign({}, st.shellPrintStrongBy); try { installFrameLooks(); } catch (e) { logErr('84ds:init', e); } draw();
}
