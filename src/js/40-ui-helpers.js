/* ================= UI HELPERS ================= */
function toast(msg, ms = 2600) { if (document.body.classList.contains('snakeplay')) return; /* v3.313: keine Meldungen im Snake */ const tw = $('#toasts'); { const hd = document.querySelector('#modalRoot .sheet h2'), tb = hd || document.getElementById('topbar'), r = tb && tb.getBoundingClientRect(); tw.style.top = r && r.height ? Math.round(Math.max(44, r.bottom + 4)) + 'px' : '44px'; } /* v3.207: unter der Kopfleiste, nie darüber · v3.256: bei offenem Fenster unter dessen Kopfzeile (Titel und X bleiben frei) */ while (tw.children.length >= 1) tw.firstChild.remove();   /* v3.266: immer nur EINE Meldung (schnelles Antippen stapelt nicht), nie ganz oben bei der Kamera */ const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = msg; el.onclick = () => el.remove(); tw.appendChild(el); setTimeout(() => el.remove(), ms); } // v3.69: Antippen schließt die Meldung
function ic(name, cols = [], size = 30, ctr = 0) { return `<canvas width="${size}" height="${size}" data-spr="${name}" data-c="${cols.join('|')}"${ctr ? ' data-ctr="1"' : ''}></canvas>`; }
// v3.90: Icon optisch mittig – schneidet leere Ränder des Sprites ab und zentriert den sichtbaren Teil (Maßstab bleibt gleich)
const _trimCache = new Map();
function trimIcon(src) {
  const hit = _trimCache.get(src); if (hit) return hit;
  let r = {cv: src, x: 0, y: 0, w: src.width, h: src.height};
  try { const d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data; let x0 = src.width, y0 = src.height, x1 = -1, y1 = -1;
    for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) if (d[(y * src.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 >= 0) r = {cv: src, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1}; } catch (e) { logErr('40:trim', e); }
  _trimCache.set(src, r); return r;
}
function icItem(id, size = 52) { return `<canvas width="${size}" height="${size}" data-item="${id}"></canvas>`; }
function icMon(line, stage, shiny, size = 48, mood = 'happy', look) { return `<canvas width="${size}" height="${size}" data-mon="${line}|${stage}|${shiny ? 1 : 0}|${mood}" data-look='${look ? esc(JSON.stringify(look)) : ''}'></canvas>`; }
function icPet(p, size = 64, mood = 'happy') { return `<canvas width="${size}" height="${size}" data-pet="${p ? p.id : ''}" data-mood="${mood}"></canvas>`; }
function icFoe(look, size = 48, dead) { return `<canvas width="${size}" height="${size}" data-foe="${look}|${dead ? 1 : 0}"></canvas>`; }
const NEWCAT_COLS = ['#1fb6f0', '#ff6fae', '#4cc93a', '#8a5cf0', '#ff9a1f', '#2f6fe8', '#e8c21a', '#18b8a8', '#9a6a42', '#ff4fd8', '#6fe0a0', '#7a7a9a'];
const NEWCAT_ICONS = ['star', 'heart', 'book', 'coin', 'house', 'people', 'clock', 'camera', 'moon', 'bulb', 'trophy', 'dumbbell', 'smile', 'paintbrush', 'guitar', 'shield', 'wand', 'gear', 'calendar', 'gift'];
function newCatForm() { const N = S.ui.newCat; return `<div class="newcat"><b class="px" style="font-size:9px">NEUE KATEGORIE</b>
  <div class="field"><label>Name</label><input id="ncname" maxlength="18" placeholder="z. B. Musik, Haustier, Garten" value="${esc(N.name || '')}"></div>
  <div class="field"><label>Trainiert die Eigenschaft</label><input id="nctrait" maxlength="14" placeholder="z. B. Rhythmus, Fürsorge" value="${esc(N.trait || '')}"></div>
  <div class="field"><label>Farbe</label><div class="row wrap">${NEWCAT_COLS.map(c => `<button class="swatch ${N.col === c ? 'on' : ''}" data-ncc="${c}" style="background:${c}" aria-label="Farbe ${c}${N.col === c ? ' (gewählt)' : ''}"></button>`).join('')}</div></div>
  <div class="field"><label>Symbol</label><div class="row wrap">${NEWCAT_ICONS.map(i => `<button class="ncicon ${N.icon === i ? 'on' : ''}" data-nci="${i}">${ic(i, [N.col, shade(N.col, -.3), N.col], 22)}</button>`).join('')}</div></div>
  <div class="row" style="gap:6px"><button class="btn pri grow" id="ncok">Kategorie anlegen</button><button class="btn" id="ncno">Abbrechen</button></div></div>`; }
const CAT_DEF_COL = {}; CATS.forEach(c => CAT_DEF_COL[c.id] = c.col);
function setCatColor(id, col) { S.catCols = S.catCols || {}; const c = CAT[id]; if (!c) return; if (col === 'reset') { delete S.catCols[id]; c.col = CAT_DEF_COL[id]; } else { c.col = col; if (c.custom) { const cc = (S.customCats || []).find(x => x.id === id); if (cc) cc.col = col; } else S.catCols[id] = col; } save(); }
function applyCatCols() { Object.entries(S.catCols || {}).forEach(([id, col]) => { if (CAT[id] && /^#[0-9a-f]{3,8}$/i.test(String(col))) CAT[id].col = col; }); /* v3.255: nur echte Farbwerte (landen in style-Attributen) */ CATS.forEach(c => { if (!c.custom && !(S.catCols || {})[c.id]) c.col = CAT_DEF_COL[c.id]; }); }
function addCustomCat(name, trait, col, icon) {
  S.customCats = S.customCats || []; const c = {id: 'cc_' + uid().slice(0, 6), name, short: name.length > 11 ? name.slice(0, 10) + '.' : name, col, icon, trait, tk: trait.slice(0, 3).toUpperCase(), desc: 'Eigene Kategorie', custom: true};
  S.customCats.push(c); registerCustomCats(); [S.pet, ...(S.hotel || [])].filter(Boolean).forEach(p => { p.traits = p.traits || {}; if (p.traits[c.id] == null) p.traits[c.id] = 0; }); track('category', {name}); save(); return c; }
function catIc(c, size = 22) { return ic(c.icon, [c.col, shade(c.col, -.3), c.col], size); }
const _itemIconCache = new Map();
function itemIcon(id) { const it0 = ITEM[id]; const pk = it0 && ACC_SLOTS.includes(it0.type) && S.pet ? S.pet.line + S.pet.stage + JSON.stringify(S.pet.look || {}) : ''; const key = id + '|' + ((S.tint || {})[id] || '') + '|' + pk; if (_itemIconCache.has(key)) return _itemIconCache.get(key); const r = _itemIcon(id); _itemIconCache.set(key, r); return r; }
function _itemIcon(id) {
  const it = ITEM[id]; if (!it) return iconCanvas('help', ['#ccc']);
  if (ACC_SLOTS.includes(it.type)) return accThumb(id);
  if (it.type === 'bg') return bgThumb(id);
  if (it.type === 'deco') return decoThumb(id);
  if (it.type === 'shell') { const cv = document.createElement('canvas'); cv.width = 20; cv.height = 22; const c = cv.getContext('2d'); const old = LCD_MODE; LCD_MODE = false; const cols = S.tint[id] ? [shade(S.tint[id], .5), S.tint[id], shade(S.tint[id], -.35)] : it.cols; const b = new PixBuf(); b.ellS(0, 0, 7, 9, cols[1], cols[2], cols[0]); b.rect(-3, -3, 7, 5, '#9bbc0f'); b.outline(OUT); b.draw(c, 10, 11); LCD_MODE = old; return cv; }
  if (it.type === 'lcd') { const cv = document.createElement('canvas'); cv.width = 20; cv.height = 20; const c = cv.getContext('2d'); it.pal.forEach((col, i) => { c.fillStyle = col; c.fillRect((i % 2) * 10, Math.floor(i / 2) * 10, 10, 10); }); return cv; }
  const cols = (it.type === 'toy' && S.tint[id]) ? [S.tint[id], ...it.c.slice(1)] : it.c;
  return iconCanvas(it.spr, cols || ['#ccc']);
}
function petById(id) { return [S.pet, ...S.hotel, ...S.graves].find(p => p && p.id === id); }
// Lange Namen in Kacheln automatisch verkleinern, bis sie in 2 Zeilen passen (überall in der App)
const _fitCv = document.createElement('canvas').getContext('2d');
function fitNames(root = document) {
  root.querySelectorAll('.shopit .nm, .qfrow b, .dtile .dtv.dtcat').forEach(el => {
    if (!el.isConnected || !el.clientWidth) return; el.style.fontSize = ''; const cs = getComputedStyle(el); let fs = parseFloat(cs.fontSize) || 12; const min = 8;
    const words = el.textContent.split(/\s+|(?<=-)/).filter(Boolean); const avail = el.clientWidth - 4;
    const widest = f => { _fitCv.font = `${cs.fontWeight} ${f}px ${cs.fontFamily}`; return Math.max(...words.map(w => _fitCv.measureText(w).width)); };
    let guard = 16; while (guard-- > 0 && fs > min && (widest(fs) > avail || el.scrollHeight > el.clientHeight + 1)) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
  });
}
function hydrate(root = document) {
  requestAnimationFrame(() => { try { fitNames(root === document ? document : root); } catch (e) { logErr('40:51', e); } });
  root.querySelectorAll('canvas[data-spr],canvas[data-item],canvas[data-mon],canvas[data-pet],canvas[data-foe]').forEach(cv => {
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; ctx.clearRect(0, 0, cv.width, cv.height); let src;
    if (cv.dataset.spr) src = iconCanvas(cv.dataset.spr, cv.dataset.c.split('|').filter(Boolean));
    else if (cv.dataset.item) src = itemIcon(cv.dataset.item);
    else if (cv.dataset.foe) { const [l, d] = cv.dataset.foe.split('|'); src = foeThumb(l, 48, d === '1'); }
    else if (cv.dataset.pet !== undefined) { const p = petById(cv.dataset.pet); if (!p) return; src = monsterThumb(p.line, p.stage, p.shiny, 56, p.dead ? 'sad' : cv.dataset.mood, p.equip, p.look); }
    else { const [l, s, sh, mo] = cv.dataset.mon.split('|'); let look; try { look = cv.dataset.look ? JSON.parse(cv.dataset.look) : undefined; } catch (e) { logErr('40:58', e); } if (cv.dataset.live) _lookLive++; try { src = monsterThumb(l, +s, sh === '1', 56, mo, undefined, look); } finally { if (cv.dataset.live) _lookLive--; } }   /* v3.257: data-live = immer die Live-Form */
    const sc = Math.min(cv.width / src.width, cv.height / src.height);
    if (cv.dataset.ctr) { const t = trimIcon(src), w = t.w * sc, h = t.h * sc; ctx.drawImage(src, t.x, t.y, t.w, t.h, Math.round((cv.width - w) / 2), Math.round((cv.height - h) / 2), w, h); return; }
    const w = src.width * sc, h = src.height * sc;
    ctx.drawImage(src, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
  });
}
let modalOnClose = null;
let modalTitle = null;
/* v3.81: Reine Hinweis- und Belohnungs-Fenster (kurzer Text, keine Knöpfe/Eingaben) schließen mit einem Tipp irgendwohin.
   Geprüft wird beim Tippen, nicht beim Öffnen – Fenster mit Knöpfen, Feldern oder antippbaren Teilen bleiben unberührt. */
const TAPC_DECO = ['spr', 'c', 'item', 'mon', 'look', 'pet', 'mood'];
function modalIsTapClosable(el) {
  if (!el || (el.textContent || '').length > 500) return false;
  if (el.querySelector('button,a,input,select,textarea,label,summary,details,video,audio,[id],[onclick],[contenteditable],[data-tip]')) return false;
  return ![...el.querySelectorAll('*')].some(n => n.onclick || Object.keys(n.dataset || {}).some(k => !TAPC_DECO.includes(k)));
}
function modalTapClose(el) {
  if (!el || el._tapc) return el; el._tapc = true;
  el.addEventListener('click', e => { try { if (String(window.getSelection && window.getSelection()).length) return; if (modalIsTapClosable(el)) closeModal(); } catch (err) { logErr('40:75', err); } });
  el.addEventListener('mouseover', () => { try { el.style.cursor = modalIsTapClosable(el) ? 'pointer' : ''; } catch (err) { logErr('40:76', err); } });
  return el;
}
/* v3.259 (Andi: „das Bild springt, wenn man etwas anklickt“): Baut ein Fenster nach einem Tipp seinen Inhalt neu auf (Einstellung
   umgeschaltet, Auswahl getroffen), bleibt das angetippte Element genau an seiner Stelle auf dem Bildschirm – auch wenn sich darüber
   etwas in der Höhe ändert oder der Titel wechselt. Wiedererkannt wird es an id, data-Attributen oder Text (Signatur), gemessen in Bildschirm-Lage. */
let _mTap = null;
if (typeof document !== 'undefined') document.addEventListener('pointerdown', e => { const t = e.target && e.target.closest && e.target.closest('#modalRoot .sheet button, #modalRoot .sheet [data-k], #modalRoot .sheet label, #modalRoot .sheet input, #modalRoot .sheet select, #modalRoot .sheet [role="button"], #modalRoot .sheet .seg > *, #modalRoot .sheet .pick'); _mTap = t ? { el: t, t: Date.now() } : null; }, { capture: true, passive: true });
function modalSig(el) { if (!el || !el.getAttribute) return ''; const a = [...el.attributes].filter(x => x.name === 'id' || x.name.startsWith('data-') || x.name === 'name' || x.name === 'for' || x.name === 'value').map(x => x.name + '=' + x.value).join('&'); return el.tagName + '|' + a + '|' + (a ? '' : (el.textContent || '').trim().slice(0, 40)); }
function modalAnchorGet(sheet) { const T = _mTap; if (!T || Date.now() - T.t > 2500 || !T.el.isConnected || !sheet.contains(T.el)) return null; const sig = modalSig(T.el); if (!sig) return null;
  const same = [...sheet.querySelectorAll(T.el.tagName)].filter(e => modalSig(e) === sig); return { sig, tag: T.el.tagName, idx: same.indexOf(T.el), y: T.el.getBoundingClientRect().top }; }   // Bildschirm-Lage (das Blatt selbst kann wachsen/schrumpfen)
function modalAnchorKeep(sheet, fresh, A) { if (!A) return; const L = [...fresh.querySelectorAll(A.tag)].filter(e => modalSig(e) === A.sig), el = L[Math.max(0, Math.min(L.length - 1, A.idx))]; if (!el) return;
  let stop = false; const halt = () => { stop = true; ['touchstart', 'wheel', 'pointerdown', 'keydown'].forEach(n => sheet.removeEventListener(n, halt, true)); };   // v3.289: wer scrollt, wird nicht mehr zurückgezogen
  const fix = () => { if (stop) return; const y = el.getBoundingClientRect().top; if (Math.abs(y - A.y) > 1) sheet.scrollTop += y - A.y; };
  fix(); requestAnimationFrame(fix); ['touchstart', 'wheel', 'pointerdown', 'keydown'].forEach(n => sheet.addEventListener(n, halt, {capture: true, passive: true, once: true}));
  [60, 150, 300, 500].forEach(ms => setTimeout(() => { if (el.isConnected) fix(); }, ms)); setTimeout(halt, 600);   // auch nach Nacharbeiten (ausgeblendete Bereiche, Zurück-Knopf, Bilder)
  if (_mTap) _mTap.el = el; }
function openModal(title, html, onClose) {
  const _sttip = document.getElementById('sttip'); if (_sttip) _sttip.style.display = 'none'; document.querySelectorAll('.tipbub').forEach(el => el.remove());
  title = String(title).replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u2600-\u27BF]/gu, '').replace(/\s+/g, ' ').trim(); // keine Emojis in Fenster-Überschriften
  const sheet = $('#modalRoot .sheet');
  if (sheet) {
    // Fenster ist schon offen: nur Inhalt tauschen – keine Animation, kein Flackern
    /* v3.344 (Andi: „Fenster springen beim Antippen“): Lage des angetippten Elements und Scroll-Stand ZUERST messen – vorher wurde
       erst die Klasse „rd“ (lesbare Schrift, andere Zeilenhöhen) entfernt und dann gemessen; danach setzte readable() sie wieder,
       das Fenster sprang um genau diesen Unterschied (z. B. Einstellungen → Schalter). */
    const same = title === modalTitle; const top = sheet.scrollTop, anc = modalAnchorGet(sheet);   // v3.259: angetipptes Element merken
    sheet.classList.remove('rd', 'dsheet', 'qcm', 'dfull'); if (sheet.dataset.nmt !== title) { delete sheet.dataset.nm; delete sheet.dataset.nmt; } const _h2 = sheet.querySelector('h2'); if (_h2) delete _h2.dataset.ic;
    if (!same && modalOnClose) { const f = modalOnClose; modalOnClose = null; f(); }
    modalOnClose = onClose || null; modalTitle = title;
    const body = $('#mbody'); const fresh = document.createElement('div'); fresh.id = 'mbody'; fresh.innerHTML = html; hydrate(fresh);
    sheet.querySelector('h2 span').innerHTML = title; body.replaceWith(fresh);
    sheet.scrollTop = same || anc ? top : 0; modalPolish(sheet, title); modalAnchorKeep(sheet, fresh, anc); return modalTapClose(fresh);
  }
  modalOnClose = onClose || null; modalTitle = title;
  $('#modalRoot').innerHTML = `<div class="modal" id="mod"><div class="sheet"><h2><span>${title}</span><button class="x" id="mx">X</button></h2><div id="mbody">${html}</div></div></div>`;
  $('#mx').onclick = () => (typeof modalDismiss === 'function' ? modalDismiss() : closeModal()); $('#mod').addEventListener('click', e => { if (e.target.id === 'mod') (typeof modalDismiss === 'function' ? modalDismiss() : closeModal()); }); /* v3.221: Schutz für Entwürfe/Unterfenster */
  { // Kopfzeile nach unten wischen = schließen
    const sh = $('#mod .sheet'), hd = sh.querySelector('h2'); let y0 = null, dy = 0;
    hd.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; dy = 0; sh.style.transition = 'none'; }, {passive: true});
    hd.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); sh.style.transform = `translateY(${dy}px)`; }, {passive: true});
    hd.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; sh.style.transition = 'transform .15s'; if (dy > 90) { const keepOpen = typeof modalDismissWouldStay === 'function' && modalDismissWouldStay(); if (keepOpen) { sh.style.transform = ''; (typeof modalDismiss === 'function' ? modalDismiss() : closeModal()); } else { sh.style.transform = 'translateY(100%)'; setTimeout(() => (typeof modalDismiss === 'function' ? modalDismiss() : closeModal()), 140); } } else sh.style.transform = ''; });
  }
  hydrate($('#modalRoot')); modalPolish($('#mod .sheet'), title); return modalTapClose($('#mbody'));
}
/* v3.243 Fenster-Optik (Analyse: ~70 von 86 Fenstern waren schlichte weiße Blätter):
   - Jedes Fenster bekommt seinen BEREICH (data-area) aus dem Titel → Kopfzeile + zarter Hintergrund passend zum Bereich, nur CSS
     (66-fenster-bereiche.css). Fenster mit eigenem Thema (themeSheet → data-nm) und das Tagebuch behalten ihr Aussehen.
   - Knopf-Rollen: Ein rosa Hauptknopf, der etwas BESTÄTIGT (Speichern, Eintragen, Übernehmen …), wird grün (Regel grün = bestätigen).
     Rosa bleibt für „weiter / los / Spaß“. Nur Optik, kein Klick ändert sich. */
const MODAL_AREAS = [['sos', /^SOS|Verlangen|Atmen|Drang/], ['erfolg', /Erfolg|Album|Troph|Lerneinheit|geschafft|Sieges-Archiv/], ['geld', /Geld|Budget|Schatz/],
  ['system', /Einstellung|Gerät|Berechtig|Backup|Firewall|Profil|Hilfe|Entwickler|Sound|Widget|zurücksetzen|Update|Wetter|Erinnerungen|Sensor/],
  ['quest', /Quest|Favorit|Projekt|Frist|Kalender|Ausrutscher|Kleiner Sieg|Papierkorb|Check-in|Schwerer Tag|Fokus|Statistik|Woche|Gegner|Boss|Arena/],
  ['pixel', /Pixel|Magische|Status|Ei\b|geschlüpft|Hotel|Friedhof|Spiel|Würfel|Münz|Links oder|Kurze Frage|Foto|Sticker|Hintergrund|Aussehen|Garten|Schritt|Rucksack|Kuschel|Training|Erziehen|Dojo|Ausflug|Freunde|Story|Willkommen|Medizin|Füttern|Kochen/]];
function modalArea(title) { const t = String(title || ''); const a = MODAL_AREAS.find(([, re]) => re.test(t)); return a ? a[0] : 'info'; }
const MODAL_OK_RE = /^[^A-Za-zÄÖÜäöü0-9]*(Speichern|Eintragen|Übernehmen|Bestätigen|Anlegen|Hinzufügen|Erledigt|Fertig|OK\b|Ja\b|Kochen|Fokus starten|Ei aussuchen|Eintragen & weitermachen|Schonmodus aktivieren|\d+ Quests übernehmen)/i;
function modalPolish(sheet, title) {
  try { if (!sheet) return; sheet.dataset.area = modalArea(title);
    sheet.querySelectorAll('#mbody .btn.pri').forEach(b => { if (MODAL_OK_RE.test(b.textContent || '')) b.classList.add('okrole'); });
  } catch (e) { logErr('40:polish', e); }
}
// Lesefreundliches Layout für daten- und textlastige Fenster (Statistik, Kalender, Tagebuch …)
function readable(body) { const sh = body && body.closest('.sheet'); if (sh) sh.classList.add('rd'); }
// Hintergrund sperren, solange ein Fenster offen ist
{ const mopenSync = () => document.body.classList.toggle('mopen', !!document.querySelector('#modalRoot .modal, #mornov'));
  const mo = new MutationObserver(mopenSync); mo.observe(document.getElementById('modalRoot') || document.body, {childList: true});
  mo.observe(document.body, {childList: true}); } // v3.256: auch #mornov (hängt direkt an body) – Scrollen darf nie gesperrt bleiben, egal wie das Overlay verschwindet
let _modClosedAt = 0; // v3.167: wann das letzte Fenster zuging (für die Pause zwischen automatischen Fenstern)
function closeModal() { _modClosedAt = Date.now(); const _sttip = document.getElementById('sttip'); if (_sttip) _sttip.style.display = 'none'; document.querySelectorAll('.tipbub').forEach(el => el.remove()); if (modalOnClose) { const f = modalOnClose; modalOnClose = null; f(); } modalTitle = null; $('#modalRoot').innerHTML = ''; }
/* v3.166: „Zurück ins Fenster“ nach dem Benutzen – z. B. im Rucksack bleibt man im Rucksack, statt nach jedem Teil hinausgeworfen zu werden.
   Gilt nur für genau dieses offene Fenster (Element-Vergleich): wird es geschlossen, ist die Merkung automatisch hinfällig. */
let _modBack = null;
function modalBackSet(fn) { const m = document.getElementById('mod'); _modBack = m ? {el: m, fn} : null; }
function modalBackActive() { const m = document.getElementById('mod'); return !!(_modBack && m && _modBack.el === m && m.isConnected); }
function modalAfterUse() { if (modalBackActive()) { try { _modBack.fn(); return; } catch (e) { logErr('modal:back', e); } } closeModal(); }

/* ===== v3.167: Automatische Fenster nacheinander (Einführung, Berechtigungen, Profil, Wochenrückblick, Geburtstag …) =====
   Früher hatte jedes Fenster seinen eigenen Zeitschalter – bei einem neuen Charakter liefen sie gleichzeitig, und ein neues Fenster ersetzte
   ein offenes (openModal tauscht den Inhalt und ruft dessen „geschlossen“-Aktion auf → die Einführung/Berechtigung galt als „erledigt“, obwohl niemand sie gelesen hat).
   Jetzt: Wer von selbst aufgehen will, meldet sich mit popupLater(id, fn, prio) an (kleine Zahl = zuerst). Ein gemeinsamer Takt öffnet immer nur EIN Fenster,
   und nur, wenn gerade keins offen ist und das letzte mindestens POPUP_QUIET ms zu ist. Die Start-Einführung (Ei → Quests → Gegner) hat Vorrang:
   S.ui.obStep merkt sich den Schritt (auch über einen App-Neustart) – wird ein Schritt mit X/Wischen weggemacht, kommt er wieder, bis er erledigt oder ausdrücklich übersprungen ist. */
const POPUP_QUIET = 900;
const modalOpenNow = () => !!document.querySelector('#modalRoot .modal, #mornov');
function obSet(step) { if (!S || !S.ui) return; if ((S.ui.obStep || null) === (step || null)) return; if (step) S.ui.obStep = step; else delete S.ui.obStep; save(); }
function popupBusy() { return modalOpenNow() || !!(S && S.ui && S.ui.obStep) || Date.now() - _modClosedAt < POPUP_QUIET; }
const _popQ = [];
function popupLater(id, fn, prio = 5, opt) { const i = _popQ.findIndex(q => q.id === id); if (i >= 0) _popQ.splice(i, 1); _popQ.push({id, fn, prio, fast: !!(opt && opt.fast)}); _popQ.sort((a, b) => a.prio - b.prio); }   /* v3.267: opt.fast = Hilfefenster: kürzere Ruhezeit, wartet nicht auf Tipp-/Scroll-Pause */
/* v3.275 Erststart in fester Reihenfolge (Wunsch von Andi): Willkommen → Ei → Profil → Quests → Gegner → Erinnerungen → Erlaubnisse → Spiel.
   Jeder Schritt ruft beim Schließen obNext(schritt) – egal ob per Knopf oder X (X = überspringen, das Fenster kommt NICHT wieder).
   Nur das Ei ist Pflicht: ohne Ei öffnet obResume das Ei-Fenster erneut. Der Schritt steht in S.ui.obStep (übersteht einen Neustart). */
const OB_STEPS = ['welcome', 'egg', 'profile', 'quests', 'foes', 'reminders', 'perms'];
function obNext(from) {
  if (!S || !S.ui || S.ui.obStep !== from) return false;   // schon weiter (Knopf und Schließen melden sich beide) → nichts doppelt
  if (from !== 'welcome' && from !== 'egg' && !S.pet) { obSet('egg'); return true; }
  let i = OB_STEPS.indexOf(from) + 1; if (OB_STEPS[i] === 'perms' && !(typeof isNativeApp === 'function' && isNativeApp())) i++;   // Freigaben gibt es nur in der Handy-App
  if (i >= OB_STEPS.length) { obSet(null); if (typeof finishOnboarding === 'function') finishOnboarding(); return true; }
  const s = OB_STEPS[i], t0 = Date.now(); obSet(s);
  setTimeout(() => { if (S.ui.obStep === s && !modalOpenNow() && !(_obShown.step === s && _obShown.t >= t0)) obResume(); }, 400);   // nicht noch einmal, wenn der Takt den Schritt schon gezeigt hat (und er evtl. schon weggetippt ist)
  return true;
}
/* Schließen-Aktion für ein Einführungs-Fenster: weiter nur, wenn danach wirklich kein Fenster mehr offen ist (ein Unterfenster wie
   „Gegner anlegen“ oder „Neue Quest“ ersetzt den Inhalt – das ist kein Überspringen). */
const obOnClose = step => () => setTimeout(() => { if (!modalOpenNow()) obNext(step); }, 60);
let _obShown = { step: null, t: 0 };
function obResume() {
  const st = S.ui.obStep; if (!st) return; _obShown = { step: st, t: Date.now() };
  if (st !== 'welcome' && st !== 'egg' && !S.pet) { obSet('egg'); return eggModal(true); }
  if (st === 'welcome') return obWelcome();
  if (st === 'egg') return S.pet ? obNext('egg') : eggModal(true);
  if (st === 'profile') return S.profile ? obNext('profile') : profileModal(true, () => { if (!S.profile) { S.profileAsked = dkey(); save(); } obNext('profile'); });
  if (st === 'quests') return starterQuests(true);
  if (st === 'foes') return starterFoes(true);
  if (st === 'reminders') return askReminders(obOnClose('reminders'));
  if (st === 'perms') return permModal(true, obOnClose('perms'));
  obSet(null);
}
function popupTick() {
  try {
    if (typeof APP_READY === 'undefined' || !APP_READY || !S || !S.ui) return;
    const fast = !!(_popQ[0] && _popQ[0].fast);   // v3.267: Reiter-Hilfe kommt sofort nach dem Wechsel
    if (modalOpenNow() || Date.now() - _modClosedAt < (fast ? 250 : POPUP_QUIET)) return;
    { const b = document.body; if (b && (b.classList.contains('pxyopen') || b.classList.contains('dpxopen') || b.classList.contains('rpcopen') || b.classList.contains('snakeplay'))) return; }   // v3.296: kein Fenster über PXY/Retro-PC (Vollbild) – wartet, bis sie zu sind
    if (!fast && typeof _vrInput !== 'undefined' && Date.now() - _vrInput < 2500) return; // v3.243: nicht mitten ins Tippen/Scrollen – erst kurz Ruhe abwarten
    if (typeof vrActive === 'function' && vrActive().some(a => ['system', 'dev', 'update', 'polaroid'].includes(a.who))) return; // v3.189 Vorrang-Regel: nie mitten in Update, Foto, Entwicklung
    if (S.ui.obStep) { obResume(); return; } // Einführung hat Vorrang vor allem anderen (v3.275: auch vor dem Ei – Willkommen/Ei)
    const q = _popQ.shift(); if (q) q.fn();
  } catch (e) { logErr('popup:tick', e); }
}
setInterval(popupTick, 250);
function bars(v, col) { const n = Math.round(v / 10); let s = ''; for (let i = 0; i < 10; i++) s += `<i class="${i < n ? 'on' : ''}"></i>`; return `<div class="hearts" style="--c:${col}">${s}</div>`; }
function btnRow(btns) { return `<div class="row wrap mt">${btns}</div>`; }
function rankBadge(r) { return `<span class="rank r${r}">${r}</span>`; }
function secHead(title, sub, extra = '') { return `<div class="sechead"><div><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>${extra}</div>`; }
const TUT_TITLE = {pet: 'Dein Pixelmonster', quests: 'Quests', arena: 'Arena', shop: 'Shop', more: 'Mehr', stk: 'Sticker', proj: 'Projekte'};
let _tutKick = 0;
function tutor(tab) { // Einführung als Pop-up (einmal pro Reiter) – kommt über die Warteschlange, nie gleichzeitig mit anderen Fenstern
  if (!S.tut[tab] && TUTOR[tab]) { popupLater('tut:' + tab, () => tutorPopup(tab), 1, {fast: true}); if (!_tutKick) _tutKick = setTimeout(() => { _tutKick = 0; popupTick(); }, 150); } return '';   /* v3.267: vorne in der Warteschlange + sofort anstoßen (vorher Prio 3, erst nach Wochenrückblick/Berechtigungen und 2,5 s Tipp-Pause) */
}
/* ================= UNDO: letzte Löschung rückgängig machen =================
   Nach Quest-, Kategorie-, Tagebuch- oder Gegner-Löschung erscheint ein Toast
   mit „⏶ Rückgängig“. Maximal 3 Einträge, verfällt nach 8 Sekunden. */
let _undoStack = [];

function _undoPurge() {
  const t = now();
  _undoStack = _undoStack.filter(u => t - u.ts < 8000);
}

function undoRegister(kind, payload, title) {
  _undoPurge();
  if (_undoStack.length >= 3) _undoStack.shift();
  _undoStack.push({ kind, payload, title, ts: now() });
}

function undoLast() {
  _undoPurge();
  const u = _undoStack.pop();
  if (!u) return toast('Nichts zum Rückgängig machen.');
  try {
    if (u.kind === 'quest') {
      S.habits = S.habits || [];
      S.habits.push(u.payload.habit);
      save(); afterChange();
      toast(`Quest "${esc(u.payload.habit.name)}" wiederhergestellt.`);
    } else if (u.kind === 'cat') {
      catRestore(u.payload.catId);
      save(); afterChange();
      toast(`Kategorie "${esc(u.payload.catName)}" wiederhergestellt.`);
    } else if (u.kind === 'diary') {
      S.diary = S.diary || [];
      S.diary.push(u.payload.entry);
      save(); afterChange();
      toast('Tagebucheintrag wiederhergestellt.');
    } else if (u.kind === 'foe') {
      S.foes = S.foes || [];
      S.foes.push(u.payload.foe);
      save(); afterChange();
      toast(`Gegner "${esc(u.payload.foe.name)}" wiederhergestellt.`);
    }
    _undoStack = [];
  } catch (e) { logErr('undo', e); toast('Rückgängig nicht möglich.'); }
}

function tutorPopup(tab) {
  const realTab = tab === 'stk' ? 'pet' : tab === 'proj' ? 'quests' : tab; if (S.tut[tab] || $('#mod') || S.ui.tab !== realTab || !S.onboard) return; const p = S.pet; const name = p && p.name ? p.name : 'Pixel';
  const done = () => { if (!S.tut[tab]) { S.tut[tab] = true; save(); } };
  const body = openModal('💡 ' + (TUT_TITLE[tab] || 'Tipp'), `<div class="tutpop">${p && p.stage > 0 ? icPet(p, 72) : icMon('glut', 3, false, 72)}<div class="bubble">${esc(TUTOR[tab].replace('{name}', name))}</div></div><button class="btn pri bigbtn mt" id="tutok">Verstanden!</button><p class="hint center" style="margin-top:8px">Unter Mehr → Hilfe & FAQ kannst du die Tipps wieder einschalten.</p>`, done);
  $('#tutok', body).onclick = () => { done(); closeModal(); };
}

