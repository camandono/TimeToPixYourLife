/* ================= EXTRA-SPEICHER (IndexedDB) – v3.107 =================
   Ereignisse (`_ev`) und Fotos (`_ph`) liegen nicht mehr in localStorage (~5 MB), sondern in IndexedDB.
   Der Kern des Spielstands bleibt in localStorage, weil load() beim Start synchron liest.

   XMODE (pro Sitzung):
     'ls'   = alles wie früher in localStorage (IndexedDB fehlt/geht nicht, oder die Migration steht noch aus)
     'idb'  = Ereignisse/Fotos liegen in IndexedDB (Marker KEY+'_idb' = '1' in localStorage)
     'hold' = IndexedDB war markiert, ließ sich aber nicht lesen → Ereignisse/Fotos werden in dieser Sitzung NICHT
              geschrieben, damit nichts Gutes mit einem leeren Stand überschrieben wird.
   Sicherheitskopie (v3.108): im 'idb'-Modus wird alle 30 Min. (nur nach Änderungen) eine Kopie von `_ev`/`_ph` unter `_ev_prev`/`_ph_prev`
   abgelegt. Fehlt beim Start ein Hauptwert (z. B. vom System geleert), wird die Kopie geladen (XNOTE = 'prev').
   Sicherheitsregel der Migration: Erst in IndexedDB schreiben, zurücklesen und vergleichen – erst dann den Marker setzen
   und die localStorage-Kopien löschen. */
const IDB_NAME = 'pixelyou', IDB_STORE = 'kv';
let XMODE = 'ls', XNOTE = ''; // XNOTE: '' · 'prev' = Ereignisse/Fotos stammen aus der Sicherheitskopie
const XMEM = {}; // beim Start aus IndexedDB gelesene Werte, z. B. XMEM['_ev']
let _idbP = null;
function idbOpen() {
  if (_idbP) return _idbP;
  _idbP = new Promise((res, rej) => {
    try {
      if (typeof indexedDB === 'undefined' || !indexedDB) return rej(new Error('IndexedDB fehlt'));
      const rq = indexedDB.open(IDB_NAME, 1);
      rq.onupgradeneeded = () => { try { if (!rq.result.objectStoreNames.contains(IDB_STORE)) rq.result.createObjectStore(IDB_STORE); } catch (e) { logErr('idb:upgrade', e); } };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error || new Error('IndexedDB konnte nicht geöffnet werden'));
      rq.onblocked = () => rej(new Error('IndexedDB blockiert'));
    } catch (e) { rej(e); }
  });
  _idbP.catch(() => { _idbP = null; }); // beim nächsten Versuch neu öffnen
  return _idbP;
}
function idbGet(key) {
  return idbOpen().then(db => new Promise((res, rej) => {
    const rq = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(key);
    rq.onsuccess = () => res(rq.result === undefined ? null : rq.result); rq.onerror = () => rej(rq.error);
  }));
}
function idbPut(key, value) { // erst fertig, wenn die Transaktion wirklich abgeschlossen ist
  return idbOpen().then(db => new Promise((res, rej) => {
    const tx = db.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).put(value, key);
    tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error('Schreiben abgebrochen'));
  }));
}
function idbDel(key) {
  return idbOpen().then(db => new Promise((res, rej) => {
    const tx = db.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).delete(key);
    tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error || new Error('Löschen abgebrochen'));
  }));
}
/* Höher aufgelöste Fotos nur, wenn genug Platz da ist (IndexedDB). Im kleinen localStorage (~5 MB) bleibt es bei den alten, kleinen Größen. */
const hiResPhotos = () => XMODE === 'idb';
const extraInIdb = () => { try { return localStorage.getItem(KEY + '_idb') === '1'; } catch (e) { return false; } };
const idbAvailable = () => { try { return typeof indexedDB !== 'undefined' && !!indexedDB; } catch (e) { return false; } };

/* Vor load(): Liegen Ereignisse/Fotos in IndexedDB, hier in den Speicher holen (readExtra nutzt XMEM). Läuft nie in eine Sackgasse. */
async function preloadExtras() {
  XMODE = 'ls'; XNOTE = ''; for (const k of Object.keys(XMEM)) delete XMEM[k];
  if (!extraInIdb()) return XMODE; // alter Stand oder noch nicht migriert: localStorage
  if (!idbAvailable()) { XMODE = 'hold'; logErr('idb:preload', 'IndexedDB markiert, aber nicht verfügbar'); return XMODE; }
  try {
    const arr = v => Array.isArray(v) ? v : null; // etwas, das keine Liste ist, zählt als fehlend
    const [ev, ph, evp, php] = (await Promise.all([idbGet(KEY + '_ev'), idbGet(KEY + '_ph'), idbGet(KEY + '_ev_prev'), idbGet(KEY + '_ph_prev')])).map(arr);
    XMODE = 'idb'; XNOTE = '';
    [['_ev', evp], ['_ph', php]].forEach(([x, pv]) => { if ((x === '_ev' ? ev : ph) === null && pv !== null) { XMEM[x] = pv; XNOTE = 'prev'; logErr('idb:preload', x + ' fehlte – Sicherheitskopie geladen'); } });
    [['_ev', ev], ['_ph', ph]].forEach(([x, v]) => { if (v === null) return; XMEM[x] = v; try { localStorage.removeItem(KEY + x); } catch (e) { logErr('idb:leftover', e); } }); // liegengebliebene alte Kopien freigeben
  } catch (e) { logErr('idb:preload', e); XMODE = 'hold'; }
  return XMODE;
}
function extraSnapshot(ev, ph) { // Fingerabdruck für den Vergleich vor/nach dem Schreiben (Anzahl, letzter Zeitstempel, Textlänge)
  const n = a => Array.isArray(a) ? a.length : -1, t = a => Array.isArray(a) && a.length ? a[a.length - 1].t : 0, L = a => JSON.stringify(a || []).length;
  return [n(ev), n(ph), t(ev), t(ph), L(ev), L(ph)].join('|');
}

/* Einmalige Migration localStorage → IndexedDB. Nur wenn beides sauber gelesen wurde und nach dem Schreiben identisch zurückkommt. */
let _migBusy = false;
async function migrateExtras() {
  if (_migBusy || XMODE !== 'ls' || !S || !idbAvailable() || extraInIdb()) return false;
  _migBusy = true;
  try {
    const key = KEY; // Profil könnte währenddessen wechseln
    const ev = Array.isArray(S.events) ? S.events : [], ph = Array.isArray(S.photos) ? S.photos : [];
    const want = extraSnapshot(ev, ph);
    await idbPut(key + '_ev', ev); await idbPut(key + '_ph', ph);
    const [ev2, ph2] = await Promise.all([idbGet(key + '_ev'), idbGet(key + '_ph')]);
    if (extraSnapshot(ev2, ph2) !== want) throw new Error('Kontrolle nach dem Schreiben stimmt nicht');
    if (key !== KEY) throw new Error('Profil wurde gewechselt');
    localStorage.setItem(key + '_idb', '1'); // ab hier gilt IndexedDB
    XMODE = 'idb';
    ['_ev', '_ph'].forEach(x => { try { localStorage.removeItem(key + x); } catch (e) { logErr('idb:cleanup', e); } });
    _savedEv = -1; _evDirty = true; _savedPh = ''; saveNow(); // alles, was seit dem Start der Migration dazukam, sofort mitschreiben
    return true;
  } catch (e) { logErr('idb:migrate', e); return false; }
  finally { _migBusy = false; }
}

/* Schreiben der Extras – von saveNow() aufgerufen. Gibt true zurück, wenn der Aufruf übernommen wurde (Ergebnis kommt asynchron). */
let _xQueue = Promise.resolve(), _xFailAt = 0, _xDirtyPrev = false, _xPrevBusy = false;
/* Sicherheitskopie von Ereignissen/Fotos (aus dem bereits geschriebenen Stand, höchstens alle 30 Min., nur nach Änderungen).
   Wird am Ende von saveNow() im 'idb'-Modus aufgerufen.
   v3.313+: Rotation – behält die letzten 5 Versionen mit Zeitstempeln in IndexedDB. */
const EXTRA_BACKUP_ROTATION_MAX = 5;
function rotateExtraPrev() {
  if (XMODE !== 'idb' || _xPrevBusy) return;
  const key = KEY; let t0 = 0; try { t0 = +localStorage.getItem(key + '_xprevat') || 0; } catch (e) { logErr('idb:prevat', e); }
  if (t0 && (!_xDirtyPrev || now() - t0 < 30 * 6e4)) return;
  _xPrevBusy = true; _xDirtyPrev = false;
  _xQueue = _xQueue.then(async () => {
    const nowMs = now();
    // Bestehende Rotation laden
    let rotation = [];
    try { rotation = await idbGet(key + '_rotation'); } catch (e) { rotation = []; }
    if (!Array.isArray(rotation)) rotation = [];
    // Aktuelle Daten holen und zur Rotation hinzufügen
    for (const x of ['_ev', '_ph']) {
      const v = await idbGet(key + x);
      if (Array.isArray(v)) {
        rotation.unshift({ suffix: x, data: v, at: nowMs });
      }
    }
    // Auf Maximum beschränken
    if (rotation.length > EXTRA_BACKUP_ROTATION_MAX) rotation = rotation.slice(0, EXTRA_BACKUP_ROTATION_MAX);
    // Speichern
    await idbPut(key + '_rotation', rotation);
    // Kompatibilität: _prev = neueste Version
    for (const x of ['_ev', '_ph']) {
      const v = await idbGet(key + x);
      if (Array.isArray(v)) await idbPut(key + x + '_prev', v);
    }
    localStorage.setItem(key + '_xprevat', String(nowMs));
  }).catch(e => { _xDirtyPrev = true; logErr('idb:prev', e); }).then(() => { _xPrevBusy = false; });
}

/* Liste aller rotierten Extras-Backups für die UI */
async function listExtraBackups() {
  if (XMODE !== 'idb') return [];
  try { const r = await idbGet(KEY + '_rotation'); return Array.isArray(r) ? r : []; } catch (e) { return []; }
}

/* Bestimmtes Extras-Backup aus der Rotation laden */
async function loadExtraBackup(index) {
  if (XMODE !== 'idb') return null;
  const rotation = await listExtraBackups();
  if (index < 0 || index >= rotation.length) return null;
  return rotation[index];
}
function writeExtraIdb(suffix, value, onOk) {
  const key = KEY + suffix;
  _xQueue = _xQueue.then(() => idbPut(key, value)).then(() => { _xDirtyPrev = true; if (onOk) onOk(); }).catch(e => {
    logErr('idb:write' + suffix, e);
    // Zurückfallen: signatur zurücksetzen, damit der nächste saveNow() es erneut versucht
    if (suffix === '_ev') { _savedEv = -1; _evDirty = true; } else _savedPh = '';
    if (now() - _xFailAt > 6e4) { _xFailAt = now(); try { toast('Speichern von Fotos/Ereignissen hakt – bitte kurz warten oder Backup machen.'); } catch (x) { logErr('idb:toast', x); } }
  });
}
function clearExtras(key) { // für Zurücksetzen: Ereignisse/Fotos leeren (der IndexedDB-Marker bleibt, sonst passen Ort und Marker nicht mehr zusammen)
  ['_ev', '_ph'].forEach(x => { try { localStorage.removeItem(key + x); } catch (e) { logErr('idb:clear', e); } delete XMEM[x]; });
  try { localStorage.removeItem(key + '_xprevat'); } catch (e) { logErr('idb:clear', e); }
  if (idbAvailable()) _xQueue = _xQueue.then(() => Promise.all(['_ev', '_ph', '_ev_prev', '_ph_prev'].map(x => idbDel(key + x)))).catch(e => logErr('idb:clear', e));
}
/* Profil kopieren (Testprofil) – beide Speicherorte berücksichtigen. */
async function copyExtras(from, to) {
  try { localStorage.removeItem(to + '_xprevat'); if (idbAvailable()) await Promise.all([idbDel(to + '_ev_prev'), idbDel(to + '_ph_prev')]); } catch (e) { logErr('idb:copy', e); } // alte Kopien des Ziels passen nicht mehr
  const inIdb = (() => { try { return localStorage.getItem(from + '_idb') === '1'; } catch (e) { return false; } })();
  if (!inIdb) { ['_ev', '_ph'].forEach(x => { const v = localStorage.getItem(from + x); if (v === null) localStorage.removeItem(to + x); else localStorage.setItem(to + x, v); }); localStorage.removeItem(to + '_idb'); if (idbAvailable()) { try { await Promise.all([idbDel(to + '_ev'), idbDel(to + '_ph')]); } catch (e) { logErr('idb:copy', e); } } return; }
  const [ev, ph] = await Promise.all([idbGet(from + '_ev'), idbGet(from + '_ph')]);
  await idbPut(to + '_ev', ev || []); await idbPut(to + '_ph', ph || []);
  ['_ev', '_ph'].forEach(x => localStorage.removeItem(to + x)); localStorage.setItem(to + '_idb', '1');
}
/* Zahlen für die Anzeige „Speicher & Sicherung“ (Einstellungen). Nur Lesen, ändert nichts. */
async function storageReport() {
  const num = k => { try { return +localStorage.getItem(KEY + k) || 0; } catch (e) { return 0; } };
  const r = {mode: XMODE, idbOk: idbAvailable(), events: (S.events || []).length, photos: (S.photos || []).length, photoMB: (S.photos || []).reduce((a, p) => a + ((p && p.img) || '').length, 0) / 1e6,
    quota: 0, usage: 0, persisted: null, prevCore: num('_prevat'), prevExtra: num('_xprevat'), file: (S.backup && S.backup.last) || 0};
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); r.quota = e.quota || 0; r.usage = e.usage || 0; } } catch (e) { logErr('idb:estimate', e); }
  try { if (navigator.storage && navigator.storage.persisted) r.persisted = await navigator.storage.persisted(); } catch (e) { logErr('idb:persisted', e); }
  return r;
}
/* Bitte das System, den Speicher nicht von sich aus aufzuräumen */
async function askPersist() { try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { logErr('idb:persist', e); } }

/* Nach dem Start: einmalig migrieren, Speicher als „dauerhaft“ anfragen, bei gesperrtem Modus warnen */
let _holdWarned = false;
hooks.after('boot', () => {
  if (XMODE === 'hold' && !_holdWarned) { _holdWarned = true; setTimeout(() => toast('⚠️ Fotos und Verlauf konnten nicht geladen werden. Damit nichts verloren geht, werden sie in dieser Sitzung nicht überschrieben. App neu starten – hilft das nicht, ein Backup einspielen.', 12000), 1500); }
  if (XMODE === 'ls' && idbAvailable() && !extraInIdb()) setTimeout(() => { migrateExtras(); }, 2500);
  if (XNOTE === 'prev') { XNOTE = ''; setTimeout(() => toast('⚠️ Fotos und Verlauf waren nicht mehr da. Die automatische Sicherung wurde geladen – die letzten Minuten können fehlen.', 10000), 1500); }
  askPersist();
});
