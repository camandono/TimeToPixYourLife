/* ================= RENDER: TOP + NAV ================= */
let logoTaps = 0, logoT = 0;
function renderTop() {
  const p = S.pet; const sub = p ? (p.dead ? 'R.I.P. ' + esc(p.name) : p.stage === 0 ? 'Ein Ei …' : esc(p.name || LINES[p.line].name) + ' · ' + STAGE_NAMES[p.stage]) : 'Time to Pix Your Life';
  const dotCol = _online ? '#3fb950' : '#ff3d3d';
  const tb = $('#topbar'); const th = `<div class="logo" id="logo">PIXEL YOU${S.dev ? ' <span class="pill" style="background:#ffcf3f;color:#000">DEV</span>' : ''}<small>${sub}</small></div><div class="row" style="gap:8px;align-items:center"><button class="onlinebtn" id="onlinebtn" aria-label="${_online ? 'Online' : 'Offline'} – was heißt das?"><span class="onlinedot" style="width:8px;height:8px;border-radius:50%;display:inline-block;flex:0 0 auto;background:${dotCol};box-shadow:0 0 4px ${dotCol}"></span></button><button class="mutebtn" id="mutebtn" aria-label="${soundModeLabel()} – tippen zum Wechseln">${soundModeIcon()}</button><button class="coins coinsbtn" id="coinsbtn" aria-label="${S.coins} Münzen – was heißt das?"><span class="coin"></span>${S.coins}</button></div>`;
  if (tb.innerHTML === th && tb._ok) return; tb.innerHTML = th; tb._ok = true;
  $('#onlinebtn').onclick = e => { e.stopPropagation(); topTip('online'); };
  $('#coinsbtn').onclick = e => { e.stopPropagation(); topTip('coins'); };
  const open = document.getElementById('onlinetip'); if (open) topTip(open.dataset.kind, true); // Status/Münzen haben sich geändert, während der Hinweis offen ist → Text auffrischen
  $('#mutebtn').onclick = () => soundModeNext();   /* v3.282 (Andi): drei Stufen wie am Handy: Ton an → nur Vibration → ganz still */
  $('#logo').onclick = () => { if (now() - logoT > 2000) logoTaps = 0; logoT = now(); if (++logoTaps >= 7) { logoTaps = 0; if (S.ui.tab !== 'more' || IS_RELEASE) return; devProfileSwitch(!inDevProfile()); } }; // v3.209: Entwicklermodus nur im Reiter „Mehr“ ein- UND ausschaltbar
}
/* v3.161: Kleine Hinweise in der Kopfleiste – Online-Punkt (grün/rot) und Münzen: wofür sie stehen. Antippen = auf/zu, schließt nach 6 s oder beim Tippen daneben. */
let _onlineTipT = 0;
function topTipHtml(kind) {
  if (kind === 'coins') {
    const k = typeof dkey === 'function' ? dkey() : '', today = (S.habits || []).reduce((n, h) => n + ((h.rew && h.rew[k] && h.rew[k].coins) || 0), 0);
    return `<b><span class="coin"></span>${S.coins} Münzen</b><span>Deine Spielwährung. Du verdienst sie mit Quests, Serien, dem Schrittziel, Arena-Siegen und Schatztruhen.</span><small>Ausgeben im Shop: Essen, Spielzeug, Outfits, Hintergründe, Sticker, Upgrades.${today > 0 ? ` Heute mit Quests verdient: +${today}.` : ''}</small>`;
  }
  const w = typeof wxCfg === 'function' ? wxCfg() : {}, mins = w.at ? Math.max(0, Math.round((now() - w.at) / 60000)) : null;
  const wx = w.on && w.lat != null ? (mins == null ? 'Wetter: noch nicht geladen.' : `Wetter zuletzt geladen ${mins < 1 ? 'gerade eben' : mins < 60 ? 'vor ' + mins + ' Min.' : 'vor ' + Math.round(mins / 60) + ' Std.'}.`) : '';
  return _online
    ? `<b><i class="otdot on"></i>Online</b><span>Dein Handy hat Internet. Wetter und Ortssuche werden geladen.</span><small>Quests, Pixelmonster und Speichern laufen ohnehin ohne Internet.${wx ? ' ' + wx : ''}</small>`
    : `<b><i class="otdot off"></i>Offline</b><span>Gerade keine Internetverbindung.</span><small>Alles läuft normal weiter und wird gespeichert – nur das Wetter bleibt auf dem letzten Stand und die Ortssuche geht nicht.${wx ? ' ' + wx : ''}</small>`;
}
function topTip(kind, refresh) {
  let el = document.getElementById('onlinetip');
  if (el && !refresh && el.dataset.kind === kind) { el.remove(); return; }
  const btn = $(kind === 'coins' ? '#coinsbtn' : '#onlinebtn'); if (!btn) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'onlinetip'; el.className = 'onlinetip'; el.setAttribute('role', 'status'); el.onclick = () => el.remove(); document.body.appendChild(el); }
  el.dataset.kind = kind; el.innerHTML = topTipHtml(kind);
  const r = btn.getBoundingClientRect(), wd = Math.min(260, innerWidth - 16);
  el.style.width = wd + 'px'; el.style.top = Math.round(r.bottom + 8) + 'px'; el.style.left = Math.round(Math.max(8, Math.min(innerWidth - wd - 8, r.left + r.width / 2 - wd / 2))) + 'px';
  el.style.setProperty('--ax', Math.round(r.left + r.width / 2 - parseFloat(el.style.left)) + 'px');
  clearTimeout(_onlineTipT); _onlineTipT = setTimeout(() => { const x = document.getElementById('onlinetip'); if (x) x.remove(); }, 6000);
  if (!refresh) sfx('sel');
}
const onlineTip = refresh => topTip('online', refresh);
document.addEventListener('pointerdown', e => { const x = document.getElementById('onlinetip'); if (x && !e.target.closest('#onlinetip, #onlinebtn, #coinsbtn')) x.remove(); }, true);
window.addEventListener('scroll', () => { const x = document.getElementById('onlinetip'); if (x) x.remove(); }, {passive: true});
const TABS = [['pet', 'Pixel', 'nav_pet', ['#a27bff', '#7448e0', '#ff8fc7']], ['quests', 'Quests', 'nav_quests', ['#fff3d6', '#e3c48e', '#c98a54', '#58d26b']], ['arena', 'Arena', 'nav_arena', ['#ff6b6b', '#c83c4a', '#eef0ff', '#ffcf3f']], ['shop', 'Shop', 'nav_shop', ['#ff6bb5', '#c8357f', '#ffcf3f']], ['more', 'Mehr', 'nav_more', ['#5ce1e6', '#2a9fb0']]];
// Konzept: Einstellungen (Gehäuse, Bedürfnisse eingeklappt, Sortierung, Statistik-Zeitraum) bleiben.
// Flüchtige Navigation (Filter, aufgeklappte Kategorien, Shop-Bereich, Menü-Auswahl, Modi) startet beim Betreten eines Reiters frisch.
function togglePetPause() {
  const p = S.pet;
  if (S.petPause) { const d = Math.max(0, Math.round((now() - S.petPause.since) / 864e5)); if (p) p.lastTick = now(); track('pause', {on: 0, days: d}); S.petPause = null; sfx('ok'); toast(`Willkommen zurück! ${esc((p && p.name) || 'Dein Pixelmonster')} ist wieder wach.`); if (p) anim = {type: 'stretch', t0: now(), idle: true}; }
  else { simulate(); S.petPause = {since: now()}; track('pause', {on: 1}); sfx('sel'); toast('Pixelmonster pausiert. Bedürfnisse frieren ein – deine Quests laufen normal weiter.', 3500); }
  saveNow(); scheduleNotifs(); bgMusic(); renderView();
}
const shopLocked = () => !S.pet || (S.pet.stage === 0 && !S.pet.dead);
function renderNav() {
  if (typeof pxyModeSync === 'function') pxyModeSync();   // v3.336: body.pxymode (PXY-Stil der Hauptreiter, CD-Leiste)
  const nd = needs(S.pet).length; const newShop = ITEMS.some(i => S.owned[i.id] && S.seen[i.id] === false); const qOpen = S.habits.filter(h => isSched(h) && !doneOn(h, dkey())).length;
  const shopLock = shopLocked(); if (shopLock && S.ui.tab === 'shop') S.ui.tab = 'pet';
  $('#nav').innerHTML = TABS.map(([id, n, spr, c]) => `<button data-tab="${id}" class="${S.ui.tab === id ? 'on' : ''}${id === 'shop' && shopLock ? ' navlock' : ''}" style="position:relative">${id === 'shop' && shopLock ? '<span class="navlk">🔒</span>' : ''}${ic(spr, c, 26)}${n}${id === 'pet' && nd ? '<span class="dot"></span>' : ''}${id === 'quests' && typeof dueWorst === 'function' && dueWorst() ? `<span class="dot ddot dc-${dueState(dueWorst().w)}" title="Frist naht">!</span>` : ''}${id === 'quests' && qOpen ? `<span class="dot num">${qOpen}</span>` : ''}${id === 'more' && (newShop || (typeof storyNew === 'function' && storyNew())) ? '<span class="dot"></span>' : ''}</button>`).join('');
  hydrate($('#nav')); $('#nav').querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.tab === 'shop' && shopLocked()) { sfx('no'); return toast('🥚 Der Shop öffnet, sobald dein Pixelmonster geschlüpft ist. Eins nach dem anderen!'); } if (b.dataset.tab !== S.ui.tab) resetTransientUI(b.dataset.tab); S.ui.tab = b.dataset.tab; if (mode !== 'normal') { mode = 'normal'; cleanState = null; } sfx('sel'); save(); renderNav(); renderView(); window.scrollTo(0, 0); if (S.settings.music && AC) bgMusic(); });
}
let _versionNewsShown = false;
function checkVersionNews() {
  if (_versionNewsShown) return; _versionNewsShown = true;
  const seen = S.settings && S.settings.seenVersion;
  if (seen === APP_VERSION) return;
  const body = openModal('Was ist neu in v' + APP_VERSION + '?', `<p>Pixel You wurde aktualisiert. Hier sind die wichtigsten Neuerungen:</p><ul style="text-align:left;margin:4px 0 8px 18px"><li><b>Du siehst, was du bekommst:</b> Jede offene Quest zeigt jetzt „+XP · +M“ – genau das bringt das Abhaken (mit Serien-Bonus).</li><li><b>Faire Münzen:</b> Das Freundschafts-Geschenk ist auf 60 Münzen gedeckelt, Minispiele bringen höchstens 40 Münzen am Tag (Spaß und Laune unbegrenzt). Quests bleiben die wichtigste Quelle.</li><li><b>Besser lesbar:</b> kräftigere Knopf-Farben, größere Tippflächen für kleine Knöpfe, „Animationen entfernen“ aus den Android-Bedienungshilfen wird beachtet.</li><li><b>Backups mit Passwort:</b> Unter Einstellungen → Backup kannst du deine Sicherungen jetzt verschlüsseln (AES-256). Das automatische Backup läuft weiter ohne Nachfrage – nur zum Wiederherstellen brauchst du dein Passwort oder den Wiederherstellungsschlüssel. Alte, unverschlüsselte Dateien kannst du danach aufräumen.</li><li><b>Urlaubsschutz:</b> Bist du bis zu 7 Tage weg, ist dein Pixelmonster danach höchstens geschwächt – nicht mehr nur 2 Tage. Die ganze Zeit wird jetzt sauber auf einmal nachgerechnet.</li><li><b>Privatsphäre:</b> Solange Tagebuch, Geld, Fotos oder Backup offen sind, zeigt Android im App-Umschalter keine Vorschau. Im Widget kannst du die Quest-Namen verbergen.</li><li><b>Sicherheit &amp; Stabilität:</b> Kaputte oder fremde Backup-Dateien werden strenger geprüft, ungültige Zahlen im Spielstand repariert, das Fehlerprotokoll enthält keine Zitate aus deinen Texten mehr.</li></ul><p class="muted">Alle Details unter Mehr → Hilfe & FAQ.</p><button class="btn pri bigbtn mt" id="vok">Verstanden!</button>`);
  S.settings = S.settings || {}; S.settings.seenVersion = APP_VERSION; save();
  $('#vok', body).onclick = () => closeModal();
}
/* v3.289: Nach einem Tipp (z. B. Quest abhaken) baut renderView die Ansicht neu auf. Sortiert sich die Liste um oder ändert sich die Höhe darüber,
   sprang bisher alles. Jetzt: das angetippte Element wird am Neuaufbau wiedererkannt (data-hid / id / data-Attribut) und bleibt an seiner Bildschirm-Stelle. */
let _vTap = null;
if (typeof document !== 'undefined') document.addEventListener('pointerdown', e => { const t = e.target && e.target.closest && e.target.closest('#view [data-hid], #view [data-q], #view [data-inc], #view [data-dec], #view [data-ck], #view [id], #view [data-id]'); _vTap = t ? { el: t, t: Date.now() } : null; }, { capture: true, passive: true });
function viewAnchorSel(el) { const g = n => el.getAttribute(n); const own = ['data-hid', 'data-q', 'data-inc', 'data-dec', 'data-ck', 'data-id', 'id'].find(n => g(n)); if (!own) return null;
  const card = own.startsWith('data-') && el.closest ? el.closest('[data-hid]') : null; if (card && card.dataset.hid) return `[data-hid="${CSS.escape(card.dataset.hid)}"]`;
  return `[${own}="${CSS.escape(g(own))}"]`; }
function viewAnchorGet(v) { try { const T = _vTap; if (!T || Date.now() - T.t > 2500 || !T.el.isConnected || !v.contains(T.el)) return null; /* v3.305 (Andi): Quests, Filter „ALLE“ – das Bild bleibt stabil, wo man gerade dran war. Die abgehakte Quest rutscht nach unten, die Ansicht folgt ihr NICHT;
     verankert wird an der Filterleiste (ändert sich oben etwas, bleibt sie trotzdem an ihrer Stelle). */
  if (S.ui.tab === 'quests' && S.ui.questCat === 'all' && T.el.closest('[data-hid], [data-q], [data-inc], [data-dec], [data-ck]')) { const fb = v.querySelector('.qfilter'); return fb ? { sel: '.qfilter', y: fb.getBoundingClientRect().top } : null; }
  const sel = viewAnchorSel(T.el); if (!sel) return null;
  const host = v.querySelector(sel); if (!host) return null; return { sel, y: host.getBoundingClientRect().top }; } catch (e) { logErr('42:anchor', e); return null; } }
function viewAnchorKeep(v, A) { if (!A) return; try { const el = v.querySelector(A.sel); if (!el) return; const dy = el.getBoundingClientRect().top - A.y; if (Math.abs(dy) > 1) window.scrollTo(0, window.scrollY + dy); } catch (e) { logErr('42:anchorkeep', e); } }
/* v3.367 (Welle 8, K1): Regelmäßiges Auffrischen der Pixel-Ansicht (slowTick) baut nur neu, wenn sich etwas geändert hat.
   Gemessen: etwa jede Minute wurde das ganze Gerät neu gebaut, obwohl das HTML gleich war – dabei starteten alle Puls-/Blink-Animationen
   neu (sichtbares Zucken) und Bilder wurden neu eingesetzt. */
function renderViewSoft() {
  try { const v = $('#view'); if (S.ui.tab === 'pet' && v && v.dataset.tab === 'pet' && v._petHtml && !(typeof playOn === 'function' && playOn()) && v._petHtml === viewPet()) { renderNav(); return false; } }
  catch (e) { logErr('42:soft', e); }
  renderView(); return true;
}
function renderView() {
  const _sttip = document.getElementById('sttip'); if (_sttip) _sttip.style.display = 'none'; document.querySelectorAll('.tipbub').forEach(el => el.remove());
  const v = $('#view');
  if (typeof playOn === 'function' && playOn()) return playRender(v);   // v3.276: Spielwiese ersetzt solange die Ansicht
  document.body.classList.toggle('focuslock', !!S.focus);
  if (!['all', 'open', 'done', 'fav', 'due', 'archive'].includes(S.ui.questCat) && !CATS.some(c => c.id === S.ui.questCat)) S.ui.questCat = 'all';
  if (!v) return; const t = S.ui.tab; if (S.pet && S.pet.traits !== S.traits) linkTraits();
  // waagerechte Scroll-Positionen (Chips, Unterreiter …) merken und nach dem Neuaufbau zurücksetzen
  const hs = v.dataset.tab === t ? hsGrab(v) : [];
  // neu in einem Puffer aufbauen und Icons vorzeichnen, dann in einem Rutsch tauschen (kein leerer Zwischenzustand)
  const sy = window.scrollY, sameTab = v.dataset.tab === t; v.style.minHeight = v.offsetHeight + 'px';
  const anc = sameTab ? viewAnchorGet(v) : null;   // v3.289: angetipptes Element merken (Abhaken: Liste sortiert um, Element bleibt unter dem Finger)
  const nv = document.createElement('div'); nv.innerHTML = (t === 'pet' ? (v._petHtml = viewPet()) : t === 'quests' ? (qcOn() ? viewQuestsClean() : viewQuests()) : t === 'arena' ? viewArena() : t === 'shop' ? `<div class="shopv">${viewShop()}</div>` : viewMore());
  hydrate(nv); v.replaceChildren(...nv.childNodes); v.dataset.tab = t;
  bindView(t); renderNav(); v.style.minHeight = ''; if (sameTab) { window.scrollTo(0, sy); viewAnchorKeep(v, anc); }

  try { if (stkEditing) { if (S.ui.tab !== 'pet') { stkEditing = false; stkToolbar(); } else { stkBind(); stkToolbar(); } } } catch (e) { logErr('42:40', e); }
  if (hs.length) hsPut($('#view'), hs);
  const r = _tabMem._restore; if (r && r.tab === S.ui.tab) { _tabMem._restore = null; setTimeout(() => window.scrollTo(0, r.y), 0); }
  try { discoBtnSync(); } catch (e) { logErr('42:discoBtn', e); }
  try { focusLockMarks(); } catch (e) { logErr('42:focusLock', e); }
  try { pixelBanners(); } catch (e) { logErr('42:banners', e); }
  try { toyBtnSync(); } catch (e) { logErr('42:toyBtn', e); }
  checkVersionNews();
}

/* ===== v3.282: Ton-Knopf oben mit drei Stufen (Ton an · nur Vibration · lautlos) – Einstellungen → Klang hat beide Schalter einzeln ===== */
const soundMode = () => !S.settings.mute ? 'an' : S.settings.vib !== false ? 'vib' : 'still';
function soundModeLabel() { return {an: 'Ton an', vib: 'Nur Vibration', still: 'Lautlos'}[soundMode()]; }
function soundModeIcon() { return {an: '🔊', vib: '📳', still: '🔇'}[soundMode()]; }
function soundModeNext() {
  const m = soundMode(); if (m === 'an') { S.settings.mute = true; S.settings.vib = true; } else if (m === 'vib') { S.settings.mute = true; S.settings.vib = false; } else { S.settings.mute = false; S.settings.vib = true; }
  audio(); applyVol(); if (S.settings.mute) stopMusic(); else { bgMusic(); sfx('sel'); }
  if (soundMode() === 'vib') try { navigator.vibrate && navigator.vibrate(30); } catch (e) { logErr('42:vib', e); }
  save(); renderTop(); toast({an: 'Ton an', vib: 'Nur Vibration – kein Ton', still: 'Lautlos – kein Ton, keine Vibration'}[soundMode()]);
}
FAQ.push(['Wie schalte ich Ton und Vibration aus?', 'Oben rechts das Ton-Symbol antippen – es wechselt in drei Stufen: 🔊 Ton an → 📳 nur Vibration (kein Ton) → 🔇 lautlos (kein Ton, keine Vibration). Einzeln einstellen kannst du beides unter Einstellungen → Klang („Alles stumm“ und „Vibration“). Erinnerungen von Android folgen weiter den Handy-Einstellungen.']);
