/* v3.366 Welle 7 (G3/G4): Tagebuch blättern und mehrere Bilder je Eintrag.
   G3: Das Buch zeigt eine Woche oder einen Monat auf einmal (statt endloser Liste mit „Ältere Seiten laden“).
       ‹ › blättert, ein Datumsfeld springt direkt hin, Wischen nach links/rechts blättert ebenfalls.
       Ansicht (Woche/Monat) und Position leben nur zur Laufzeit; beim Öffnen steht das Buch auf der neuesten Seite.
   G4: Ein Eintrag hat weiter sein Hauptbild `ph`, dazu optional `phx` = Liste weiterer Foto-Zeitstempel
       (zusammen höchstens DIARY_PH_MAX). Die Bilder liegen wie bisher in S.photos und sind damit in der Sicherung. */
const DIARY_PH_MAX = 4;
const DIARY_SWIPE = 60;   // Mindest-Wischweg in px
let diaryPg = {mode: 'month', at: null};

/* weitere Bilder eines Eintrags (ohne Hauptbild, ohne Doppelte, gedeckelt) */
function diaryPhx(e) {
  if (!e || !Array.isArray(e.phx)) return [];
  return e.phx.filter((t, i, a) => t && t !== e.ph && a.indexOf(t) === i).slice(0, DIARY_PH_MAX - 1);
}

/* mehrere Galerie-Bilder nacheinander einlesen (jedes wird wie bisher verkleinert und gegen den Speicher geprüft) */
function diaryRawPhotos(files, done) {
  const list = [...(files || [])].slice(0, DIARY_PH_MAX), out = [];
  const next = i => {
    if (i >= list.length) { if (list.length > 1 && out.length) toast(out.length === 1 ? '1 Bild ist im Eintrag.' : out.length + ' Bilder sind im Eintrag.'); done(out); return; }
    let fin = false; const go = ph => { if (fin) return; fin = true; if (ph) out.push(ph.t); next(i + 1); };
    try { diaryRawPhoto(list[i], go); } catch (e) { logErr('50ts:raw', e); go(null); }
    /* Bild unlesbar oder Speicher voll: diaryRawPhoto ruft dann done() nicht auf, also nach 8 s weiter */
    setTimeout(() => { if (!fin) { fin = true; next(i + 1); } }, 8000);
  };
  next(0);
}

/* Datumshilfen (Schlüssel YYYY-MM-DD) */
const _dpgMon = k => { const x = fromKey(k); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const _dpgKey = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
const DPG_MN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/* aktuelle Seite: {mode, from, to, label, prev, next} – prev/next zeigen nur auf Seiten mit Einträgen */
function diaryPageRange(days) {
  const mode = diaryPg.mode === 'week' ? 'week' : 'month';
  const at = diaryPg.at || days[0] || dkey();
  let from, to, label;
  if (mode === 'month') {
    const m = at.slice(0, 7), [y, mo] = m.split('-').map(Number);
    from = m + '-01'; to = m + '-' + pad(new Date(y, mo, 0).getDate()); label = DPG_MN[mo - 1] + ' ' + y;
  } else {
    const a = _dpgMon(at), b = new Date(a); b.setDate(a.getDate() + 6);
    from = _dpgKey(a); to = _dpgKey(b); label = `${a.getDate()}.${a.getMonth() + 1}. – ${b.getDate()}.${b.getMonth() + 1}.${b.getFullYear()}`;
  }
  const older = days.find(d => d < from) || null, newer = [...days].reverse().find(d => d > to) || null;
  return {mode, from, to, label, prev: older, next: newer};
}

function diaryPagerHtml(pg) {
  return `<div class="dpager" role="navigation" aria-label="Tagebuch blättern">
    <button class="btn sm dpgbtn" data-dpg="prev" ${pg.prev ? '' : 'disabled'} aria-label="Ältere Seite">‹</button>
    <div class="dpgmid"><b class="dpglbl">${pg.label}</b>
      <div class="dpgtools"><span class="dpgmode"><button data-dpgm="week" class="${pg.mode === 'week' ? 'on' : ''}">Woche</button><button data-dpgm="month" class="${pg.mode === 'month' ? 'on' : ''}">Monat</button></span>
      <label class="dpgjump">Springen<input type="date" id="dpgjump" value="${pg.from}" max="${dkey()}" aria-label="Zu Datum springen"></label></div></div>
    <button class="btn sm dpgbtn" data-dpg="next" ${pg.next ? '' : 'disabled'} aria-label="Neuere Seite">›</button></div>`;
}

/* blättern: dir -1 = älter, +1 = neuer; springt über leere Wochen/Monate hinweg */
function diaryPageGo(dir) {
  try {
    const L = diaryList(), days = [...new Set([...L.map(e => e.d), ...(S.wins || []).map(w => w.d), ...(S.photos || []).filter(p => p.diary).map(p => p.d)])].sort().reverse();
    const pg = diaryPageRange(days), to = dir < 0 ? pg.prev : pg.next; if (!to) return false;
    diaryPg.at = to; sfx('sel'); moodModal(); return true;
  } catch (e) { logErr('50ts:go', e); return false; }
}

function diaryPagerBind(body) {
  if (!body) return;
  body.querySelectorAll('[data-dpg]').forEach(b => b.onclick = () => diaryPageGo(b.dataset.dpg === 'prev' ? -1 : 1));
  body.querySelectorAll('[data-dpgm]').forEach(b => b.onclick = () => { diaryPg.mode = b.dataset.dpgm; sfx('sel'); moodModal(); });
  const j = body.querySelector('#dpgjump'); if (j) j.onchange = () => { if (/^\d{4}-\d\d-\d\d$/.test(j.value)) { diaryPg.at = j.value; moodModal(); } };
  const pb = body.querySelector('#dpgbody'); if (!pb) return;
  let sx = 0, sy = 0, on = false;
  pb.addEventListener('touchstart', ev => { const t = ev.touches[0]; if (!t) return; sx = t.clientX; sy = t.clientY; on = true; }, {passive: true});
  pb.addEventListener('touchend', ev => {
    if (!on) return; on = false; const t = ev.changedTouches[0]; if (!t) return;
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) >= DIARY_SWIPE && Math.abs(dx) > Math.abs(dy) * 1.5) diaryPageGo(dx > 0 ? -1 : 1);   // nach rechts wischen = ältere Seite (wie ein Buch)
  }, {passive: true});
}

/* G2: Ist das Tagebuch (Buch oder Schreibseite) gerade offen? Dann keine Sprechblasen, keine Geräusche,
   und screenCovered() meldet „verdeckt“ – Abläufe, die sichtbar sein wollen, warten. */
function diaryOpen() {
  try { return typeof document !== 'undefined' && !!document.querySelector('#mod .sheet.dfull'); } catch (e) { logErr('50ts:open', e); return false; }
}
