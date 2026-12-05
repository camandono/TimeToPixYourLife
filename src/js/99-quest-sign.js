/* ================= v3.143: Steuerkreuz ↓ = „Was steht an?“ =================
   ↓ drücken: Das Pixelmonster hält ein Pixel-Schild mit dem Symbol der nächsten offenen Quest und der Zahl der offenen Quests
   hoch, die Sprechblase nennt den Namen. Solange das Schild oben ist (7 s, jede Taste verlängert):
     ↓ nochmal = zu dieser Quest im Quest-Fenster springen (v3.157: hakt NICHT mehr ab) · ◀ ▶ = durch die offenen Quests blättern.
   Nichts mehr offen → Schild mit Haken. Reihenfolge: überfällig/heute fällig → heute geplant → Frist später → ohne Termin,
   dann Tageszeit (morgens/mittags/abends) und Favoriten. Gezeichnet im LCD-Raster als Pixel-FX (`quest-sign`, Quelle „game“). */
const QSIGN_MS = 7000;
let _qsign = null; // {ids, i, until, done}
function qsOpen(h, k = dkey()) {
  if (!h || h.archived) return false;
  if (h.type === 'once') return !h.doneDate && !(h.snooze && h.snooze > k);
  return !isRest(k) && isSched(h, k) && !doneOn(h, k);
}
function qsOpenList(k = dkey()) {
  const pri = h => h.due ? (kDays(k, h.due) <= 0 ? 0 : 2) : h.type === 'once' ? 3 : 1;
  const fav = h => (typeof favOf === 'function' && favOf(h)) ? 1 : 0;
  return (S.habits || []).filter(h => qsOpen(h, k)).sort((a, b) => (pri(a) - pri(b)) || ((a.due || '') < (b.due || '') ? -1 : (a.due || '') > (b.due || '') ? 1 : 0) || (todRank(a) - todRank(b)) || (fav(b) - fav(a)));
}
const qsSide = () => (S.pet && S.pet.x > 40 ? -1 : 1); // Schild auf der Seite mit mehr Platz
const qsActive = () => !!(_qsign && _qsign.until > now());
function qsCur() { return _qsign && !_qsign.done ? S.habits.find(h => h.id === _qsign.ids[_qsign.i]) : null; }
let _qsText = ''; // v3.163: zuletzt vom Quest-Schild gesprochener Satz – damit er beim Verlassen wieder verschwindet
function qsSay(text, ms = QSIGN_MS) { _qsText = text; _say.text = text; _say.until = now() + ms; _say.lastAny = now(); try { showBubble(); } catch (e) { logErr('qsign:bubble', e); } } // auch bei ausgeschalteter Plapper-Einstellung: der Nutzer hat gefragt
function qsProgress(h) { if (h.type !== 'count') return ''; const v = (h.log || {})[dkey()] || 0; return h.target ? ` ${v}/${h.target}${h.unit ? ' ' + h.unit : ''}` : v ? ` (${v}×)` : ''; }
function qsShow() {
  const L = _qsign, n = L.ids.length;
  if (L.done) qsSay(S.habits.some(h => !h.archived && h.type !== 'once' && isSched(h, dkey())) ? 'Alles erledigt für heute! ✨' : 'Heute steht nichts an. Chillen! 😎', 3500);
  else { const h = qsCur(); qsSay(`„${h.name}“${qsProgress(h)}${n > 1 ? ` (${L.i + 1}/${n})` : ''} · ↓ zur Quest${n > 1 ? ' · ◀ ▶ blättern' : ''}`); }
  if (typeof pfxEnd === 'function' && _pfx && _pfx.id === 'quest-sign') pfxEnd('restart');
  if (typeof pfxStart === 'function' && pfxCanRun() && !(typeof devAnyAnimationActive === 'function' && devAnyAnimationActive())) { anim = null; pfxStart('quest-sign', {source: 'game'}); }
}
function qsStop() {
  _qsign = null; if (typeof pfxEnd === 'function' && _pfx && _pfx.id === 'quest-sign') pfxEnd('done');
  // v3.163: Die Sprechblase des Schilds (mit „◀ ▶ blättern“) darf nicht stehen bleiben, wenn das Schild weg ist – sonst sieht man sie
  // beim Zurückkehren in den Pixel-Reiter noch, aber ohne Funktion. Nur der eigene Satz wird entfernt, andere Sprüche bleiben.
  if (_qsText && _say.text === _qsText) { _say.until = 0; _say.text = ''; try { showBubble(); } catch (e) { logErr('qsign:stop', e); } }
  _qsText = '';
}
// Taste ↓ im Pixel-Reiter
function questSignPress() {
  if (qsActive() && !_qsign.done) {
    const h = qsCur(); if (!h || !qsOpen(h)) { _qsign = null; return questSignPress(); }
    qsGoto(h); // v3.157: zur Quest springen statt abhaken – abgehakt wird im Quest-Fenster
    return;
  }
  const ids = qsOpenList().map(h => h.id);
  _qsign = {ids, i: 0, until: now() + (ids.length ? QSIGN_MS : 3500), done: !ids.length};
  sfx('sel'); qsShow();
}
// Zur Quest im Quest-Fenster: Reiter öffnen, Kategorie aufklappen, hinscrollen, kurz aufleuchten. Filter nur zurücksetzen, wenn sie die Quest verstecken.
function qsGoto(h) {
  qsStop(); if ($('#mod')) closeModal();
  const show = () => {
    if (S.ui.tab !== 'quests') { resetTransientUI('quests'); S.ui.tab = 'quests'; try { _tabMem._restore = null; } catch (e) { logErr('qsign:tab', e); } renderNav(); renderTop(); }
    foldSet('q_' + h.cat, true); // NACH resetTransientUI – das klappt sonst alle Kategorien wieder zu
    renderView(); return document.querySelector(`#view [data-hid="${h.id}"]`);
  };
  let el = show(); if (!el) { S.ui.questCat = 'all'; S.ui.questProj = ''; el = show(); }
  save(); if (!el) return;
  try { el.scrollIntoView({block: 'center', behavior: (typeof pfxReduced === 'function' && pfxReduced().uiTrans) ? 'auto' : 'smooth'}); } catch (e) { logErr('qsign:scroll', e); }
  el.classList.remove('qjump'); void el.offsetWidth; el.classList.add('qjump'); sfx('sel');
  // Die Ansicht wird kurz danach evtl. noch einmal neu gebaut (Kopfzeile, Hinweise) – Markierung dann auf die neue Karte übertragen
  const card = () => document.querySelector(`#view [data-hid="${h.id}"]`);
  [80, 400, 900].forEach(ms => setTimeout(() => { const e = card(); if (e && !e.classList.contains('qjump')) e.classList.add('qjump'); }, ms));
  setTimeout(() => { const e = card(); if (e) e.classList.remove('qjump'); }, 2400);
}
// ◀ ▶ blättern, solange das Schild oben ist (true = Taste verbraucht)
function questSignBrowse(d) {
  if (!qsActive() || _qsign.done || _qsign.ids.length < 2) return false;
  const n = _qsign.ids.length; _qsign.i = (_qsign.i + d + n) % n; _qsign.until = now() + QSIGN_MS; sfx('sel'); qsShow(); return true;
}

/* Pixel-Schild: Holzrahmen, helles Brett, links das Kategorie-Symbol, rechts die Zahl offener Quests (bzw. ein Haken) */
Object.assign(PFX_DEFS, {
  'quest-sign': {
    dur: QSIGN_MS / 1000, sound: null,
    pose(t) { const s = qsSide(), bob = pfxTick(t, 3) % 2; return { mood: 'happy', armL: s < 0 ? 0.6 : 0, armR: s > 0 ? 0.6 : 0, turn: s, dy: t > 0.15 && bob ? -1 : 0 }; },
    face(t) { return { mouth: 'smile', mouthOpen: 1, gazeX: qsSide(), cheek: 1 }; },
    back: pfxBackShadow,
    front(c, t, a) {
      const L = _qsign; if (!L) return;
      // Schild seitlich in der Hand (nicht über dem Kopf – dort sitzt die Sprechblase), Seite mit mehr Platz
      const sd = qsSide(), w = 23, h = 13, x = clamp(sd > 0 ? a.right + 2 : a.left - w - 2, 1, W - w - 1), up = t < 0.15 ? Math.round((0.15 - t) * 40) : 0;
      const y = clamp(a.hand - h - 1, 11, GROUND - h - 5) + up, sx = clamp(sd > 0 ? Math.max(x + 3, a.right + 2) : Math.min(x + w - 4, a.left - 2), x + 2, x + w - 3);
      pfxRect(c, sx, y + h, 1, Math.max(2, Math.min(GROUND - y - h - 1, a.hand - y - h + 3)), 'n');           // Stiel bis zur Hand
      pfxRect(c, x, y, w, h, 'k'); pfxRect(c, x + 1, y + 1, w - 2, h - 2, 'n'); pfxRect(c, x + 2, y + 2, w - 4, h - 4, 'Y');
      if (L.done) { [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]].forEach(([dx, dy]) => { pfxPx(c, x + 7 + dx, y + 3 + dy, 'g'); pfxPx(c, x + 7 + dx, y + 4 + dy, 'g'); }); return; }
      const hb = qsCur(); if (!hb) return; const cat = CAT[hb.cat] || CATS[0];
      try { drawSpr(c, cat.icon, x + 2, y + 2, [cat.col, shade(cat.col, -.3), cat.col]); } catch (e) { pfxRect(c, x + 3, y + 3, 7, 7, 'u'); }
      const n = L.ids.length; pfxText(c, n > 9 ? '9' : String(n), x + 15, y + 4, n >= 5 ? 'r' : 'k', null);
      if (pfxTick(t, 4) % 2) pfxPx(c, x + w - 3, y + 2, 'w');                                         // kleines Funkeln
    }
  }
});
FAQ.push(['Was macht die Taste ↓ am Steuerkreuz?', 'Sie zeigt, was heute noch ansteht: Dein Pixelmonster hält ein Schild mit dem Symbol der nächsten offenen Quest und der Zahl aller offenen Quests hoch, der Name steht in der Sprechblase. Drückst du ↓ gleich nochmal, springst du zu dieser Quest im Quest-Fenster (dort kannst du sie abhaken). Mit ◀ ▶ blätterst du durch die offenen Quests, solange das Schild oben ist. Ist alles erledigt, zeigt das Schild einen Haken.']);
