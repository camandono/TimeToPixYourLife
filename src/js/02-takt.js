/* ================= ZENTRALER TAKT (v3.243) =================
   Früher hatte jede Bild-Schleife über der App ihren eigenen requestAnimationFrame (Ausflug-Figur, Spiel-Blase, Spielzeug,
   Reiter-Animation). Jetzt gibt es EINEN Takt mit Abonnenten:
     taktAdd(id, fn)   fn(ts) läuft jedes Bild, bis taktDel(id). Gleiche id = ersetzen (nie doppelt).
     taktDel(id)       abmelden. Ohne Abonnenten läuft gar nichts (keine leere Schleife).
   - Ist die App verborgen (Bildschirm aus, Hintergrund), wird KEIN neues Bild angefordert – der Takt steht komplett still und
     springt beim Zurückkommen wieder an. Abonnenten deckeln ihr dt selbst (wie bisher), es gibt also keinen Sprung.
   - Ein Fehler in einem Abonnenten wird protokolliert und bremst die anderen nicht.
   - taktRect(el): getBoundingClientRect EINMAL pro Bild und Element (Zwischenspeicher je Bild-Nummer) – Figur, Spielzeug und
     Zerstörung messen dieselben Elemente, das spart doppelte Layout-Messungen.
   - Leistungsmesser (DEV): taktStats() → Bildzeit Median/95 %, Abonnenten, Bild-Nummer. Anzeige: taktMeter(true) (DEV-Pult).
   Doku: docs/02-architektur.md („Zentraler Takt“). Test: tests/takt.test.js (ohne jsdom). */
const _takt = { subs: new Map(), raf: 0, n: 0, last: 0, ft: [], meter: null };
function taktAdd(id, fn) { if (typeof fn !== 'function') return; _takt.subs.set(id, fn); taktKick(); }
function taktDel(id) { _takt.subs.delete(id); }
function taktHas(id) { return _takt.subs.has(id); }
function taktKick() {
  if (_takt.raf || !_takt.subs.size || (typeof document !== 'undefined' && document.hidden)) return;
  /* v3.305 (Andi): Vollbild (Retro-PC, Schoner, PXY, 3DPX) verdeckt die App → hinter dem Fenster läuft NICHTS: Ausflug-Figur, Spielzeug, Blase, Reiter-Animation pausieren (alle 300 ms nur ein Blick, ob das Fenster zu ist). */
  if (typeof screenCovered === 'function' && screenCovered()) { _takt.last = 0; _takt.raf = setTimeout(() => { _takt.raf = 0; taktKick(); }, 300); return; }
  _takt.raf = requestAnimationFrame(taktFrame);
}
function taktFrame(ts) {
  _takt.raf = 0; _takt.n++;
  if (_takt.last) { _takt.ft.push(ts - _takt.last); if (_takt.ft.length > 240) _takt.ft.shift(); } _takt.last = ts;
  for (const [id, fn] of [..._takt.subs]) { if (_takt.subs.get(id) !== fn) continue; try { fn(ts); } catch (e) { logErr('takt:' + id, e); } }
  taktKick();
}
const _taktRect = new WeakMap();
function taktRect(el) { const c = _taktRect.get(el); if (c && c.n === _takt.n) return c.r; const r = el.getBoundingClientRect(); _taktRect.set(el, { n: _takt.n, r }); return r; }
function taktStats() {
  const f = _takt.ft.slice().sort((a, b) => a - b), q = p => f.length ? f[Math.min(f.length - 1, Math.floor(f.length * p))] : 0;
  return { subs: [..._takt.subs.keys()], p50: Math.round(q(.5) * 10) / 10, p95: Math.round(q(.95) * 10) / 10, frames: _takt.n };
}
/* DEV: kleiner Leistungsmesser oben links (Bildzeit, Abonnenten, Speicher wenn verfügbar), 2× pro Sekunde */
function taktMeter(on) {
  if (!on) { if (_takt.meter) { clearInterval(_takt.meter.iv); _takt.meter.el.remove(); _takt.meter = null; } return; }
  if (_takt.meter) return; const el = document.createElement('div'); el.id = 'taktmeter'; document.body.appendChild(el);
  const up = () => { const s = taktStats(), mem = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) + ' MB' : '–';
    el.textContent = `Bild ${s.p50}/${s.p95} ms · ${s.subs.length ? s.subs.join(', ') : 'Takt ruht'} · ${mem} · ${document.getElementsByTagName('*').length} Knoten`; };
  up(); _takt.meter = { el, iv: setInterval(up, 500) };
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) { _takt.last = 0; taktKick(); } });
