/* ================= TAGEBUCH-SPERRE (Fingerabdruck / Gesicht / Geräte-PIN) ================= */
let _dUnl = 0, _bioAvail = null;
const bioPlugin = () => capP('NativeBiometric');
async function bioCheck() { const B = bioPlugin(); if (!B || !isNativeApp()) return (_bioAvail = false); try { const r = await B.isAvailable({useFallback: true}); _bioAvail = !!(r && r.isAvailable); } catch (e) { _bioAvail = false; } return _bioAvail; }
/* v3.267: Tagebuch-Sperre wahlweise mit Passwort (statt Fingerabdruck/Gesicht/Geräte-PIN). S.settings.diaryLockMode: 'bio' (Standard) | 'pw';
   gespeichert wird nur ein Hash (PBKDF2-SHA-256, zufälliges Salz) in S.settings.diaryPw = {salt, hash}. Passwort-Sperre geht auch im Browser. */
const diaryPwSet = () => !!(S.settings.diaryPw && S.settings.diaryPw.hash);
const diaryMode = () => S.settings.diaryLockMode === 'pw' && diaryPwSet() ? 'pw' : 'bio';
const diaryLockOn = () => S.settings.diaryLock !== false && (diaryMode() === 'pw' || (isNativeApp() && !!bioPlugin() && _bioAvail !== false));
async function diaryPwHash(pw, saltHex) {
  const enc = new TextEncoder(), salt = Uint8Array.from(saltHex.match(/../g).map(h => parseInt(h, 16)));
  const base = await crypto.subtle.importKey('raw', enc.encode(String(pw).normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 150000}, base, 256);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function diaryPwStore(pw) { const salt = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); S.settings.diaryPw = {salt, hash: await diaryPwHash(pw, salt)}; S.settings.diaryLockMode = 'pw'; save(); }
async function diaryPwCheck(pw) { const P = S.settings.diaryPw; return !!(P && P.hash && (await diaryPwHash(pw, P.salt)) === P.hash); }
/* Passwort-Fenster. Löst auf (resolve), wenn richtig; lehnt ab (reject), wenn abgebrochen. */
function diaryPwAsk(reason) {
  return new Promise((res, rej) => { let fails = 0, done = false;
    const body = openModal('🔒 Passwort', `<p>${esc(reason || 'Tagebuch öffnen')}</p><div class="field"><label>Passwort</label><input id="dpwin" type="password" autocomplete="off" autofocus></div><div id="dpwerr" class="hint" style="color:#ff6b6b;min-height:1.2em"></div><div class="row" style="gap:8px"><button class="btn" id="dpwno">Abbrechen</button><button class="btn ok grow" id="dpwok">Entsperren</button></div>`, () => { if (!done) { done = true; rej(new Error('cancel')); } });
    const inp = $('#dpwin', body); setTimeout(() => { try { inp.focus(); } catch (e) { logErr('63:dpwf', e); } }, 150);
    const go = async () => { const v = inp.value; if (!v) return; let ok = false; try { ok = await diaryPwCheck(v); } catch (e) { logErr('63:dpw', e); }
      if (ok) { done = true; closeModal(); res(); return; }
      fails++; inp.value = ''; sfx('no'); $('#dpwerr', body).textContent = 'Falsches Passwort.'; if (fails >= 2) firewallFail('Tagebuch (Passwort)', new Error('Falsches Passwort')); };
    $('#dpwok', body).onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; $('#dpwno', body).onclick = () => closeModal(); });
}
/* Passwort neu festlegen (zweimal eingeben). Löst auf, wenn gespeichert. */
function diaryPwSetup() {
  return new Promise(res => { let saved = false;
    const body = openModal('🔑 Tagebuch-Passwort', `<p>Wähle ein Passwort für dein Tagebuch. Vergisst du es, kommst du nicht mehr hinein – ein Zurücksetzen gibt es bewusst nicht.</p><div class="field"><label>Neues Passwort (mind. 4 Zeichen)</label><input id="dpw1" type="password" autocomplete="new-password"></div><div class="field"><label>Noch einmal</label><input id="dpw2" type="password" autocomplete="new-password"></div><div id="dpwerr" class="hint" style="color:#ff6b6b;min-height:1.2em"></div><div class="row" style="gap:8px"><button class="btn" id="dpwno">Abbrechen</button><button class="btn ok grow" id="dpwok">Speichern</button></div>`, () => { if (!saved) res(false); });
    $('#dpwno', body).onclick = () => closeModal();
    $('#dpwok', body).onclick = async () => { const a = $('#dpw1', body).value, b = $('#dpw2', body).value, er = $('#dpwerr', body);
      if (a.length < 4) { er.textContent = 'Mindestens 4 Zeichen.'; return; } if (a !== b) { er.textContent = 'Die beiden Eingaben passen nicht zusammen.'; return; }
      try { await diaryPwStore(a); saved = true; closeModal(); sfx('ok'); res(true); } catch (e) { logErr('63:dpwset', e); er.textContent = 'Hier ist das Speichern eines Passworts nicht möglich.'; } }; });
}
async function diaryVerify(reason) { if (diaryMode() === 'pw') return diaryPwAsk(reason); return bioVerify(reason); }
const diaryUnlocked = () => !diaryLockOn() || now() < _dUnl;
async function bioVerify(reason) { const B = bioPlugin(); await B.verifyIdentity({reason, title: 'Pixel You', subtitle: reason, description: 'Mit Fingerabdruck entsperren', useFallback: true, maxAttempts: 2}); } /* v3.238: 2 Fehlversuche, dann Firewall-Alarm (69-firewall.js) */
// true = darf sofort öffnen; sonst wird entsperrt und danach fn() aufgerufen
function diaryOk(fn) {
  if (diaryUnlocked()) return true;
  (async () => { if (_bioAvail === null) await bioCheck(); if (!diaryLockOn()) { fn(); return; }
    try { await diaryVerify('Tagebuch öffnen'); _dUnl = now() + 5 * 60000; sfx('ok'); firewallOwnerNote(); fn(); } catch (e) { firewallFail('Tagebuch', e); toast('🔒 Das Tagebuch bleibt verschlossen.'); } })();
  return false;
}
let _mUnl = 0;
const moneyLockOn = () => S.settings.moneyLock !== false && isNativeApp() && !!bioPlugin() && _bioAvail !== false;
function moneyOk(fn) {
  if (now() < _mUnl) { _mUnl = now() + 5 * 60000; return true; }
  if (!(S.settings.moneyLock !== false && isNativeApp() && !!bioPlugin() && _bioAvail !== false)) return true;
  (async () => { if (_bioAvail === null) await bioCheck(); if (!moneyLockOn()) { fn(); return; } try { await bioVerify('Finanzen öffnen'); _mUnl = now() + 5 * 60000; sfx('ok'); firewallOwnerNote(); fn(); } catch (e) { firewallFail('Finanzen', e); toast('🔒 Deine Finanzen bleiben verschlossen.'); } })();
  return false;
}
let _pUnl = 0;
const photoLockOn = () => S.settings.photoLock !== false && isNativeApp() && !!bioPlugin() && _bioAvail !== false;
function photoOk(fn) {
  if (now() < _pUnl) { _pUnl = now() + 5 * 60000; return true; }
  if (!(S.settings.photoLock !== false && isNativeApp() && !!bioPlugin() && _bioAvail !== false)) return true;
  (async () => { if (_bioAvail === null) await bioCheck(); if (!photoLockOn()) { fn(); return; } try { await bioVerify('Fotoalbum öffnen'); _pUnl = now() + 5 * 60000; sfx('ok'); firewallOwnerNote(); fn(); } catch (e) { firewallFail('Fotoalbum', e); toast('🔒 Dein Fotoalbum bleibt verschlossen.'); } })();
  return false;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { _dUnl = 0; _mUnl = 0; _pUnl = 0; } });
try { const CA3 = capP('App'); if (CA3) CA3.addListener('pause', () => { _dUnl = 0; _mUnl = 0; _pUnl = 0; }); } catch (e) { logErr('63:32', e); }
setTimeout(() => { bioCheck(); }, 1500);
// ---- Finanzen: Jahres-Auswertung + Export aller Kontoauszüge ----
let monExpRange = 'year';
const eurPlain = n => (Math.round((+n || 0) * 100) / 100).toFixed(2).replace('.', ',');
function moneyRangeEntries(range, yy, mk) { const L = S.money.slice().sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); return range === 'month' ? L.filter(e => e.d.startsWith(mk)) : range === 'year' ? L.filter(e => e.d.startsWith(String(yy))) : L; }
function moneyExportHTML(yy, mk) {
  const yE = S.money.filter(e => e.d.startsWith(String(yy))); const sum = (L, t) => L.filter(e => e.t === t).reduce((a, e) => a + e.a, 0);
  const inc = sum(yE, 'in'), out = sum(yE, 'out');
  const months = Array.from({length: 12}, (_, i) => { const k = `${yy}-${pad(i + 1)}`; const L = yE.filter(e => e.d.startsWith(k)); return {i, n: L.length, inc: sum(L, 'in'), out: sum(L, 'out')}; });
  const mx = Math.max(1, ...months.map(m => Math.max(m.inc, m.out)));
  const cats = {}; yE.filter(e => e.t === 'out').forEach(e => { cats[e.c || 'Sonstiges'] = (cats[e.c || 'Sonstiges'] || 0) + e.a; }); const top = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 6); const tmx = top.length ? top[0][1] : 1;
  const actM = months.filter(m => m.n); const avgOut = actM.length ? out / actM.length : 0; const quote = inc ? Math.round((inc - out) / inc * 100) : 0;
  const yrs = [...new Set(S.money.map(e => +e.d.slice(0, 4)))].sort(); const allN = S.money.length;
  return `<div class="row" style="justify-content:space-between"><button class="btn sm" id="myprev">◀</button><b class="px" style="font-size:9px">JAHR ${yy}</b><button class="btn sm" id="mynext">▶</button></div>
   <div class="kpis mt"><div><b style="color:#1f8a2a">+${fmtEUR(inc)}</b><small>Einnahmen</small></div><div><b style="color:#c92020">−${fmtEUR(out)}</b><small>Ausgaben</small></div><div><b>${fmtEUR(inc - out)}</b><small>Bilanz</small></div></div>
   <div class="kpis mt"><div><b>${fmtEUR(avgOut)}</b><small>Ø Ausgabe/Mon.</small></div><div><b>${quote}%</b><small>Sparquote</small></div><div><b>${yE.length}</b><small>Buchungen</small></div></div>
   <div class="panel" style="margin:10px 0"><h3>MONATE</h3>${months.map(m => `<div class="mexrow"><span class="mexm">${MONTHS[m.i].slice(0, 3)}</span><span class="mexbars"><i style="width:${m.inc / mx * 100}%;background:#58d26b"></i><i style="width:${m.out / mx * 100}%;background:#ff5c7a"></i></span><b class="mexv" style="color:${m.inc - m.out < 0 ? '#c92020' : '#1f8a2a'}">${m.n ? (m.inc - m.out >= 0 ? '+' : '−') + fmtEUR(Math.abs(m.inc - m.out)) : '–'}</b></div>`).join('')}<p class="hint">Grün = Einnahmen, Rot = Ausgaben, rechts die Bilanz.</p></div>
   ${top.length ? `<div class="panel" style="margin:0 0 10px"><h3>GRÖSSTE AUSGABEN</h3>${top.map(([c, v]) => `<div class="mexrow"><span class="mexc">${esc(c)}</span><span class="mexbars"><i style="width:${v / tmx * 100}%;background:#9b6bff"></i></span><b class="mexv">${fmtEUR(v)}</b></div>`).join('')}</div>` : ''}
   <div class="panel" style="margin:0 0 10px"><h3>EXPORT</h3><p class="hint">Alle Kontoauszüge als Datei – zum Teilen, Speichern oder für Excel.</p>
    <div class="seg" id="mexr">${[['month', 'Monat'], ['year', 'Jahr ' + yy], ['all', 'Alles']].map(([k, n]) => `<button data-mexr="${k}" class="${monExpRange === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <p class="muted" id="mexinfo" style="margin:6px 0"></p>
    <button class="btn pri" id="mexcsv">📊 Tabelle für Excel (CSV)</button>
    <button class="btn mt" id="mextxt">🧾 Kontoauszüge (Text)</button>
    <button class="btn mt" id="mexjson">💾 Rohdaten (JSON)</button>
    <p class="hint">${allN} Buchungen insgesamt${yrs.length ? ` · ${yrs[0]}–${yrs[yrs.length - 1]}` : ''}. „Monat“ nimmt den Monat aus dem Reiter Einträge (${MONTHS[+mk.slice(5) - 1]} ${mk.slice(0, 4)}).</p></div>`;
}
function moneyCSV(L) {
  const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const rows = [['Datum', 'Typ', 'Kategorie', 'Notiz', 'Betrag (EUR)', 'Fixkosten'].map(q).join(';')];
  L.forEach(e => rows.push([deDate(e.d), e.t === 'in' ? 'Einnahme' : 'Ausgabe', e.c || '', e.n || '', (e.t === 'out' ? '-' : '') + eurPlain(e.a), e.fixed ? 'ja' : ''].map(q).join(';')));
  const inc = L.filter(e => e.t === 'in').reduce((a, e) => a + e.a, 0), out = L.filter(e => e.t === 'out').reduce((a, e) => a + e.a, 0);
  rows.push(''); rows.push([q('Summe Einnahmen'), '', '', '', q(eurPlain(inc))].join(';')); rows.push([q('Summe Ausgaben'), '', '', '', q('-' + eurPlain(out))].join(';')); rows.push([q('Bilanz'), '', '', '', q(eurPlain(inc - out))].join(';'));
  return '﻿' + rows.join('\r\n');
}
function moneyStatements(L) {
  const byM = {}; L.forEach(e => (byM[e.d.slice(0, 7)] = byM[e.d.slice(0, 7)] || []).push(e)); let saldo = 0; const line = '='.repeat(44), thin = '-'.repeat(44);
  const out = [`PIXEL YOU · KONTOAUSZÜGE`, `Erstellt am ${deDate(dkey())}`, ''];
  Object.keys(byM).sort().forEach(k => { const E = byM[k]; const [y, m] = k.split('-'); const start = saldo;
    out.push(line, `KONTOAUSZUG ${MONTHS[+m - 1].toUpperCase()} ${y}`, line, `Übertrag:`.padEnd(30) + eurPlain(start).padStart(14), thin);
    E.forEach(e => { saldo += e.t === 'in' ? e.a : -e.a; const txt = `${e.d.slice(8)}.${m}. ${(e.c || '') + (e.n ? ' · ' + e.n : '')}${e.fixed ? ' (fix)' : ''}`; out.push(txt.slice(0, 30).padEnd(30) + ((e.t === 'in' ? '+' : '-') + eurPlain(e.a)).padStart(14)); });
    const inc = E.filter(e => e.t === 'in').reduce((a, e) => a + e.a, 0), ou = E.filter(e => e.t === 'out').reduce((a, e) => a + e.a, 0);
    out.push(thin, 'Einnahmen:'.padEnd(30) + ('+' + eurPlain(inc)).padStart(14), 'Ausgaben:'.padEnd(30) + ('-' + eurPlain(ou)).padStart(14), 'Bilanz Monat:'.padEnd(30) + eurPlain(inc - ou).padStart(14), 'Neuer Saldo:'.padEnd(30) + eurPlain(saldo).padStart(14), ''); });
  if (!L.length) out.push('Keine Buchungen in diesem Zeitraum.');
  return out.join('\r\n');
}
async function shareTextFile(name, txt, mime, title) {
  const FS = capP('Filesystem'), SH = capP('Share');
  if (FS && SH) { try { await FS.writeFile({path: name, data: txt, directory: 'CACHE', encoding: 'utf8'}); const {uri} = await FS.getUri({path: name, directory: 'CACHE'}); await SH.share({title, text: title, files: [uri], dialogTitle: 'Speichern oder teilen …'}); return true; } catch (e) { if (/cancel/i.test((e && e.message) || '')) return false; } }
  let framed = false; try { framed = window.top !== window; } catch (e) { framed = true; }
  if (framed) { try { await navigator.clipboard.writeText(txt); toast('Vorschau-Modus: Export in die Zwischenablage kopiert. In der Handy-App wird eine Datei erstellt.'); } catch (e) { toast('Datei-Export gibt es in der Handy-App.'); } return false; }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], {type: mime + ';charset=utf-8'})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('📄 Datei <b>' + esc(name) + '</b> wird gespeichert.'); return true; }
  catch (e) { try { await navigator.clipboard.writeText(txt); toast('Als Text in die Zwischenablage kopiert.'); } catch (e2) { toast('Export klappt hier gerade nicht.'); } return false; }
}
function bindMoneyExport(body, yy, mk) {
  const info = () => { const L = moneyRangeEntries(monExpRange, yy, mk); const el = $('#mexinfo', body); if (el) el.textContent = `${L.length} ${L.length === 1 ? 'Buchung' : 'Buchungen'} im gewählten Zeitraum`; return L; }; info();
  body.querySelectorAll('[data-mexr]').forEach(b => b.onclick = () => { monExpRange = b.dataset.mexr; body.querySelectorAll('[data-mexr]').forEach(x => x.classList.toggle('on', x === b)); sfx('sel'); info(); });
  const tag = () => monExpRange === 'month' ? mk : monExpRange === 'year' ? String(yy) : 'alle';
  const go = (kind) => { const L = info(); if (!L.length) return toast('Keine Buchungen in diesem Zeitraum.');
    if (kind === 'csv') shareTextFile(`PixelYou-Finanzen-${tag()}.csv`, moneyCSV(L), 'text/csv', 'Pixel You Finanzen ' + tag());
    else if (kind === 'txt') shareTextFile(`PixelYou-Kontoauszuege-${tag()}.txt`, moneyStatements(L), 'text/plain', 'Pixel You Kontoauszüge ' + tag());
    else shareTextFile(`PixelYou-Finanzen-${tag()}.json`, JSON.stringify({exportiert: new Date().toISOString(), buchungen: L, fixkosten: S.fixed}, null, 2), 'application/json', 'Pixel You Finanzen ' + tag());
    track('money_export', {n: L.length}); };
  const on = (s, f) => { const e = $(s, body); if (e) e.onclick = f; };
  on('#mexcsv', () => go('csv')); on('#mextxt', () => go('txt')); on('#mexjson', () => go('json'));
  on('#myprev', () => { monMonth = (yy - 1) + monMonth.slice(4); moneyModal('exp'); }); on('#mynext', () => { monMonth = (yy + 1) + monMonth.slice(4); moneyModal('exp'); });
}
// ---- Wetter: echtes Wetter (Open-Meteo, ohne Konto) wird im Display nachgespielt ----
const WX = {
  sun:     {n: 'Sonnig', i: '☀️'},
  hot:     {n: 'Heiß', i: '🥵'},
  partly:  {n: 'Leicht bewölkt', i: '🌤️'},
  cloudy:  {n: 'Bewölkt', i: '☁️'},
  fog:     {n: 'Nebel', i: '🌫️'},
  drizzle: {n: 'Nieselregen', i: '🌦️'},
  rain:    {n: 'Regen', i: '🌧️'},
  storm:   {n: 'Starkregen', i: '🌧️'},
  thunder: {n: 'Gewitter', i: '⛈️'},
  snow:    {n: 'Schnee', i: '🌨️'},
  blizzard:{n: 'Schneesturm', i: '❄️'},
  wind:    {n: 'Stürmisch', i: '💨'},
  night:   {n: 'Klare Nacht', i: '🌙'}
};
const wxCfg = () => { S.weather = S.weather || {on: true}; return S.weather; }; // v3.206: standardmäßig an – wirkt, sobald ein Ort gewählt ist (z. B. im Profil)
/* v3.206: Stadt suchen und als Wetter-Ort setzen (Profil beim Start, ohne eigenes Wetter-Fenster). Elemente: #<id>, #<id>s (Suchen), #<id>res */
function wxCityBind(body, id) {
  const inp = $('#' + id, body), btn = $('#' + id + 's', body), out = $('#' + id + 'res', body); if (!inp || !btn || !out) return;
  const go = async () => { const q = inp.value.trim(); if (q.length < 2) return; out.innerHTML = '<p class="muted">Suche …</p>';
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=4&language=de&format=json`); const d = await r.json(); const L = d.results || [];
      out.innerHTML = L.length ? L.map((x, i) => `<button type="button" class="wadd" data-wci="${i}"><b>${esc(x.name)}</b><small>${esc([x.admin1, x.country].filter(Boolean).join(', '))}</small></button>`).join('') : '<p class="muted">Nichts gefunden.</p>';
      out.querySelectorAll('[data-wci]').forEach(b => b.onclick = () => { const x = L[+b.dataset.wci], w = wxCfg(); Object.assign(w, {on: true, lat: +(+x.latitude).toFixed(3), lon: +(+x.longitude).toFixed(3), place: x.name, at: 0, code: null}); _wxLastKind = null; save(); sfx('ok');
        inp.value = x.name; out.innerHTML = `<p class="hint">✓ Wetter für <b>${esc(x.name)}</b> ist an.</p>`; track('wx_city', {}); wxFetch(true); });
    } catch (e) { out.innerHTML = '<p class="muted">Keine Verbindung – geht auch später unter Einstellungen → Wetter.</p>'; } };
  btn.onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
}
function wxKindOf(code, temp, isDay, wind) {
  let k = code === 0 || code === 1 ? (isDay ? (temp >= 28 ? 'hot' : 'sun') : 'night') : code === 2 ? 'partly' : code === 3 ? 'cloudy' : code === 45 || code === 48 ? 'fog'
    : code >= 51 && code <= 57 ? 'drizzle' : [61, 63, 66, 80, 81].includes(code) ? 'rain' : [65, 67, 82].includes(code) ? 'storm' : code >= 95 ? 'thunder'
    : [75, 86].includes(code) ? 'blizzard' : (code >= 71 && code <= 77) || code === 85 ? 'snow' : 'partly';
  if (wind >= 45 && ['sun', 'partly', 'cloudy', 'night'].includes(k)) k = 'wind';
  return k;
}
function wxKind() { // aktuelles Wetter (oder Test-Wetter aus dem Entwicklermenü)
  if (S.ui && S.ui.wxForce) return S.ui.wxForce;
  const w = wxCfg(); if (!w.on || w.code == null || now() - (w.at || 0) > 6 * 36e5) return null;
  return wxKindOf(w.code, w.temp, w.isDay, w.wind || 0);
}
const wxTemp = () => { const w = wxCfg(); return S.ui && S.ui.wxForce ? ({hot: 31, snow: -2, blizzard: -6, sun: 22}[S.ui.wxForce] ?? 12) : w.temp; };
let _wxBusy = false, _wxLastKind = null;
async function wxFetch(force) {
  const w = wxCfg(); if (!w.on || w.lat == null || _wxBusy) return; if (!force && now() - (w.at || 0) < 15 * 60000) return;
  _wxBusy = true;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${w.lat}&longitude=${w.lon}&current=temperature_2m,weather_code,is_day,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=1&timezone=auto`);
    if (!r.ok) throw new Error('HTTP ' + r.status); const d = await r.json(); const c = d.current || {};
    Object.assign(w, {code: c.weather_code, temp: Math.round(c.temperature_2m), isDay: !!c.is_day, wind: Math.round(c.wind_speed_10m || 0), at: now(), err: '',
      tmax: d.daily ? Math.round(d.daily.temperature_2m_max[0]) : null, tmin: d.daily ? Math.round(d.daily.temperature_2m_min[0]) : null, pop: d.daily ? d.daily.precipitation_probability_max[0] : null});
    save(); wxReact(); if (S.ui.tab === 'pet') { const ch = $('#wxchip'); if (ch) ch.outerHTML = wxChip(); bindWxChip(); }
  } catch (e) { w.err = 'Wetter gerade nicht erreichbar'; if (force) toast('🌧️ Wetter konnte nicht geladen werden – bist du online?'); }
  _wxBusy = false;
}
const WX_SAY = {
  sun: ['Sonne! Ich tank mal Pixel-Vitamin D ☀️', 'Perfektes Wetter für eine Quest draußen!'], hot: ['Puh … ich schmelze gleich 🥵', 'Eis! Ich brauch Eis!', 'Trink genug Wasser, ja?'],
  partly: ['Ein paar Wolken – sieht aus wie Zuckerwatte.'], cloudy: ['Grau heute … wir machen es uns bunt!'], fog: ['Huch, wo ist die Welt hin? 🌫️', 'Nebel … gruselig-gemütlich.'],
  drizzle: ['Es nieselt … ich hol den Schirm.'], rain: ['Es regnet! Gut, dass ich einen Schirm hab ☔', 'Plitsch platsch!'], storm: ['Was für ein Regen! Lieber drinnen bleiben.'],
  thunder: ['WAH! Hast du den Donner gehört?! ⛈️', 'Ich versteck mich kurz …'], snow: ['SCHNEE! ❄️ Schneeballschlacht?', 'Brrr, Mütze auf!'], blizzard: ['Schneesturm! Kakao-Zeit ☕'],
  wind: ['Uiii, mich weht’s gleich weg! 💨'], night: ['Klare Nacht – siehst du die Sterne?']
};
/* v3.248: mehr Wetter-Sprüche – je Wetterlage mehrere, ohne Emojis */
Object.entries({
  sun: ['Die Sonne kitzelt mein Display.', 'Sonnenschein macht gute Laune. Merkt man, oder?', 'Heute leuchten die Pixel von allein.'],
  hot: ['Ich bin schon ganz weich vor Hitze.', 'Schatten suchen, Wasser trinken, langsam machen.', 'So heiß, mein Gehäuse schwitzt.'],
  partly: ['Sonne und Wolken spielen Verstecken.', 'Halb Sonne, halb Wolke. Ganz gut.', 'Ein bisschen von allem heute.'],
  cloudy: ['Wolkentag. Ideal für Gemütlichkeit.', 'Der Himmel hat heute eine Decke an.', 'Grau draußen, bunt hier drin.'],
  fog: ['Ich seh kaum meine eigenen Füße.', 'Der Nebel macht alles so still.'],
  drizzle: ['Nur ein bisschen Nieselregen. Kaum der Rede wert.', 'Es tröpfelt so vor sich hin.'],
  rain: ['Regentropfen trommeln aufs Dach. Hörst du?', 'Bei Regen sind Quests drinnen doppelt gemütlich.', 'Ich mag den Geruch nach Regen.'],
  storm: ['Draußen tobt es. Wir bleiben schön drinnen.', 'Halt dich fest, es stürmt!'],
  thunder: ['Das Gewitter ist laut. Ich bin mutig. Also fast.', 'Zähl mit mir bis zum nächsten Donner …'],
  snow: ['Alles weiß draußen. Wie ein frisches Blatt Papier.', 'Ich fang Schneeflocken mit der Zunge. Also virtuell.', 'Schnee macht alles so ruhig.'],
  blizzard: ['Bei dem Wetter bleibt man am besten unter der Decke.', 'Draußen ist Schneechaos. Hier ist es warm.'],
  wind: ['Halt deinen Hut fest!', 'Der Wind pfeift ein Lied. Ein schiefes.', 'Ich lehn mich in den Wind. Hui!'],
  night: ['Der Mond schaut rein. Hallo Mond!', 'Nachts ist der Himmel am schönsten.', 'Die Sterne funkeln wie kleine Pixel.']
}).forEach(([k, v]) => { WX_SAY[k] = (WX_SAY[k] || []).concat(v); });
function wxReact() { const k = wxKind(); if (!k || k === _wxLastKind) return; const first = _wxLastKind === null; _wxLastKind = k; if ((k === 'snow' || k === 'blizzard') && typeof lifeSoon === 'function') lifeSoon('weather_cold', 9000); if (k === 'storm' && typeof lifeSoon === 'function') lifeSoon('weather_storm', 9000); if (k === 'thunder' && typeof lifeSoon === 'function') lifeSoon('loud_event', 6000); /* v3.205 */ if (typeof petSay === 'function' && WX_SAY[k]) setTimeout(() => petSay(sayPick('wx_' + k, WX_SAY[k]), !first), first ? 6000 : 1500); }
// Zeichnen – hinten (Himmel/Licht) und vorne (Niederschlag)
const _wxDrops = Array.from({length: 60}, (_, i) => ({x: (i * 37) % 96, y: (i * 23) % 64, s: 1 + (i % 3)}));
let _wxFlash = 0, _wxSnowH = 0;
function weatherBack(ctx) {
  const k = wxKind(); if (!k) return; const f = FRAME;
  const tint = {cloudy: 'rgba(60,60,80,.16)', fog: 'rgba(220,220,235,.12)', drizzle: 'rgba(40,50,80,.16)', rain: 'rgba(30,40,80,.30)', storm: 'rgba(20,25,60,.40)', thunder: 'rgba(15,15,45,.45)', snow: 'rgba(120,140,190,.18)', blizzard: 'rgba(210,220,255,.22)', hot: 'rgba(255,160,40,.12)'}[k];
  if (tint && !LCD_MODE) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
  if (k === 'sun' || k === 'hot') { const sx = 70, sy = 15; for (let a = 0; a < 8; a++) { const ang = a / 8 * 6.283 + f / 20; const r = 6 + (f + a) % 2; P(ctx, sx + Math.round(Math.cos(ang) * r), sy + Math.round(Math.sin(ang) * r), '#ffcf3f'); }
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) P(ctx, sx + x, sy + y, x + y < -2 ? '#fff6a8' : '#ffe14f'); }
  if (k === 'night') for (let i = 0; i < 6; i++) if ((f + i * 5) % 18 < 14) P(ctx, (i * 23 + 7) % W, 11 + (i * 7) % 14, '#ffffff');
  const clouds = {partly: 2, cloudy: 4, drizzle: 3, rain: 4, storm: 5, thunder: 5, snow: 3, blizzard: 4, wind: 3}[k] || 0;
  for (let i = 0; i < clouds; i++) { const cx = Math.round((i * 31 + f * (k === 'wind' ? 1.2 : .25) * (1 + i % 2)) % (W + 30)) - 15, cy = 11 + (i * 5) % 9; const dark = ['storm', 'thunder', 'rain'].includes(k);
    const col = dark ? '#7a7f96' : '#f2f4fa', sh = dark ? '#5b5f74' : '#c9cfe0';
    R(ctx, cx, cy + 2, 14, 3, col); R(ctx, cx + 2, cy, 6, 3, col); R(ctx, cx + 7, cy - 1, 5, 3, col); R(ctx, cx + 1, cy + 4, 12, 1, sh); R(ctx, cx - 1, cy + 3, 1, 2, sh); R(ctx, cx + 14, cy + 3, 1, 2, sh); }
  if (k === 'fog') for (let b = 0; b < 4; b++) { const y = 22 + b * 9, off = Math.round(Math.sin(f / 15 + b) * 6); ctx.fillStyle = LCD_MODE ? C('#c9c9d9') : 'rgba(235,238,248,.38)'; if (LCD_MODE) ctx.globalAlpha = .35; ctx.fillRect(off - 6, y, W + 12, 3); ctx.globalAlpha = 1; }
}
function weatherFront(ctx, p) {
  const k = wxKind(); if (!k) return; const f = FRAME;
  const pp = p && p.stage > 0 && !p.dead && typeof petPos === 'function' ? petPos() : null; const awake = pp && !(p.sleeping || p.lightOff);
  const rainy = ['drizzle', 'rain', 'storm', 'thunder'].includes(k), snowy = k === 'snow' || k === 'blizzard';
  if (rainy) { const n = {drizzle: 14, rain: 34, storm: 52, thunder: 46}[k]; const len = k === 'drizzle' ? 2 : 4; const slant = k === 'storm' || k === 'thunder' ? 2 : 1;
    for (let i = 0; i < n; i++) { const d = _wxDrops[i]; const y = (d.y + f * (3 + d.s)) % 70 - 6; const x = (d.x - Math.round(y / 4) * slant + 96) % 96 - 8;
      if (awake && Math.abs(x - pp.x) <= 8 && y > pp.y + pp.g.top - 9 && y < GROUND) continue; // unterm Schirm bleibt's trocken
      for (let j = 0; j < len; j++) P(ctx, x - Math.floor(j / 2) * (slant - 1), y + j, j === 0 ? '#cfe8ff' : '#3b7fd9'); if (y > GROUND - 3 && y < GROUND + 1 && i % 3 === 0) { P(ctx, x - 1, GROUND - 1, '#bfe2ff'); P(ctx, x + 1, GROUND - 1, '#bfe2ff'); } }
    for (let i = 0; i < 3; i++) { const px = 8 + i * 27, r = (f + i * 4) % 8; if (r < 5) { P(ctx, px - r, GROUND + 2, '#7ab8ff'); P(ctx, px + r, GROUND + 2, '#7ab8ff'); } R(ctx, px - 4, GROUND + 3, 9, 1, '#5d9be0'); }
    if (awake) drawUmbrella(ctx, pp.x, pp.y + pp.g.top - 3); }
  if (snowy) { const n = k === 'blizzard' ? 50 : 26; const drift = k === 'blizzard' ? 2 : 0;
    for (let i = 0; i < n; i++) { const d = _wxDrops[i]; const y = (d.y + Math.floor(f * (d.s * .5 + .4))) % 66 - 2; const x = ((d.x + Math.round(Math.sin((f + i * 9) / 6) * 2) - Math.round(y / 3) * drift) % 90 + 90) % 90 - 5; P(ctx, x, y + 1, '#8fa6d6'); P(ctx, x, y, '#ffffff'); if (d.s === 3) { P(ctx, x + 1, y, '#ffffff'); P(ctx, x + 1, y + 1, '#8fa6d6'); } }
    _wxSnowH = Math.min(3, _wxSnowH + .004); const sh = Math.floor(_wxSnowH); if (sh) { R(ctx, 0, GROUND + 1 - sh + 1, W, sh, '#ffffff'); for (let x = 0; x < W; x += 5) P(ctx, x, GROUND + 1 - sh, '#ffffff'); }
    if (awake && p.stage >= 2) drawBeanie(ctx, pp.x, pp.y + pp.g.top); }
  else _wxSnowH = Math.max(0, _wxSnowH - .02);
  if (k === 'thunder') { if (_wxFlash <= 0 && f % 70 === 13 && Math.random() < .7) { _wxFlash = 3; setTimeout(() => { try { psnd('thunder', 'weather'); } catch (e) { logErr('63:181', e); } }, 700); }
    if (_wxFlash > 0) { _wxFlash--; if (!LCD_MODE) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, 0, W, H); } let x = 20 + (f % 40), y = 9; while (y < 34) { P(ctx, x, y, '#fff6a8'); P(ctx, x + 1, y, '#ffe14f'); y++; if (y % 4 === 0) x += (y % 8 ? 2 : -1); } } }
  if (k === 'wind') for (let i = 0; i < 6; i++) { const x = (i * 29 + f * 3) % (W + 20) - 10, y = 16 + (i * 7) % 34; R(ctx, x, y, 5, 1, '#e8f0ff'); if (i % 2) { P(ctx, x + 7, y - 1, '#58d26b'); P(ctx, x + 8, y - 1, '#3fa34a'); } }
  if (k === 'hot') { for (let i = 0; i < 4; i++) { const y = 20 + i * 8, o = Math.round(Math.sin(f / 3 + i) * 2); if ((f + i) % 6 < 4) R(ctx, 6 + i * 17 + o, y, 3, 1, '#ffd08a'); }
    if (awake && f % 20 < 14) { const sx = pp.x + pp.g.rx + 1, sy = pp.y + pp.g.top + 4 + (f % 20 >> 2); P(ctx, sx, sy, '#7ad3ff'); P(ctx, sx, sy + 1, '#7ad3ff'); P(ctx, sx - 1, sy + 1, '#bfe8ff'); } }
}
function drawUmbrella(ctx, x, top) { // kleiner Pixel-Regenschirm
  const ty = top - 6, cols = ['#ff5ca8', '#ffe14f'];
  for (let r = 0; r < 4; r++) { const w = [3, 6, 8, 9][r]; for (let k = -w; k <= w; k++) P(ctx, x + k, ty + r, cols[Math.floor((k + 9) / 3) % 2]); }
  P(ctx, x, ty - 1, '#1a1030'); for (let k = -9; k <= 9; k += 3) P(ctx, x + k, ty + 4, '#c8357f');
  for (let y = ty + 4; y < top + 4; y++) P(ctx, x + 5, y, '#3a2a4a'); P(ctx, x + 4, top + 4, '#3a2a4a');
}
function drawBeanie(ctx, x, top) { // Wintermütze bei Schnee
  for (let r = 0; r < 3; r++) { const w = [3, 5, 6][r]; for (let k = -w; k <= w; k++) P(ctx, x + k, top - 3 + r, r === 2 ? '#ffffff' : (k + 9) % 3 ? '#3fa9ff' : '#ff5ca8'); }
  P(ctx, x, top - 5, '#ffffff'); P(ctx, x - 1, top - 4, '#ffffff'); P(ctx, x + 1, top - 4, '#ffffff');
}
// Chip auf dem Pixelmonster-Reiter
function wxChip() { const w = wxCfg(); const k = wxKind(); const px = typeof pxLook === 'function' && pxLook(), I = (n, e) => px ? pxIcon(n, 18) : e;   /* v3.351 (L2): im PXY-Modus Linien-Symbole */
  if (!w.on && !(S.ui && S.ui.wxForce)) return `<button class="wxchip off" id="wxchip" aria-label="Wetter einrichten"><span>${I('rain', '🌦️')}</span><small>AUS</small></button>`;
  if (!k) return `<button class="wxchip" id="wxchip"><span>${I('hourglass', '⏳')}</span><small>${w.err ? 'OFFLINE' : 'LÄDT'}</small></button>`;
  const t = wxTemp(); return `<button class="wxchip" id="wxchip" aria-label="Wetter: ${WX[k].n}"><span>${I(PXI_WX[k] || 'sun', WX[k].i)}</span><b>${t != null ? t + '°' : '–'}</b></button>`; }
function bindWxChip() { const c = $('#wxchip'); if (c) c.onclick = () => { sfx('sel'); weatherModal(); }; }
function weatherModal() {
  const w = wxCfg(); const k = wxKind();
  const status = !w.on ? '<p class="muted">Aus. Wenn du es einschaltest, spielt dein Display das echte Wetter nach: Regen, Schnee, Nebel, Gewitter, Hitze …</p>'
    : w.lat == null ? '<p class="muted">Noch kein Ort gewählt.</p>'
    : k ? `<div class="wxnow"><span class="wxbig">${WX[k].i}</span><div><b>${WX[k].n} · ${wxTemp()}°C</b><small>${esc(w.place || 'Dein Standort')}${w.tmax != null ? ` · heute ${w.tmin}° bis ${w.tmax}°` : ''}${w.pop != null ? ` · Regen ${w.pop}%` : ''}<br>Stand ${new Date(w.at).toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'})} Uhr${S.ui.wxForce ? ' · TEST-WETTER aktiv' : ''}</small></div></div>`
    : `<p class="muted">${w.err ? esc(w.err) : 'Wetter wird geladen …'}</p>`;
  const body = openModal('Wetter', `<div class="panel" style="margin:0 0 10px"><h3>ECHTES WETTER</h3>
    <button class="switchrow ${w.on ? 'on' : ''}" id="wxon"><span class="sw"><i></i></span><span class="grow"><b>WETTER IM DISPLAY</b><small>Regnet es draußen, regnet es auch bei deinem Pixelmonster.</small></span></button>
    ${status}${w.on ? `<button class="btn sm mt" id="wxref">↻ Jetzt aktualisieren</button>` : ''}</div>
   <div class="panel" style="margin:0 0 10px"><h3>ORT</h3>
    <button class="btn pri" id="wxgps">📍 Meinen Standort verwenden</button>
    <div class="row mt" style="gap:6px"><input id="wxq" placeholder="oder Stadt suchen, z. B. Köln" style="flex:1;min-width:0"><button class="btn" id="wxs">Suchen</button></div>
    <div id="wxres"></div>
    <p class="hint">Wetterdaten von Open-Meteo (kostenlos, ohne Konto). Es wird nur der ungefähre Ort abgefragt, sonst nichts.</p></div>
   <div class="panel" style="margin:0"><h3>SO SIEHT’S AUS</h3><p class="hint">☀️ Sonne mit Strahlen · 🥵 Hitze-Flimmern & Schweißtropfen · ☁️ Wolken ziehen vorbei · 🌫️ Nebelschwaden · 🌧️ Regen mit Pfützen und Schirm · ⛈️ Blitz & Donner · 🌨️ Schnee bleibt liegen, Mütze auf · 💨 Blätter fliegen · 🌙 Sterne in klaren Nächten</p></div>`);
  readable(body);
  const setPlace = (lat, lon, place) => { Object.assign(w, {on: true, lat: +(+lat).toFixed(3), lon: +(+lon).toFixed(3), place, at: 0, code: null}); _wxLastKind = null; save(); sfx('ok'); toast(`📍 Wetter für <b>${esc(place)}</b> aktiviert.`); wxFetch(true).then(() => { if ($('#wxon')) weatherModal(); renderView(); }); weatherModal(); };
  $('#wxon', body).onclick = () => { if (!w.on && w.lat == null) { toast('Wähl zuerst deinen Ort aus.'); $('#wxq', body).focus(); return; } w.on = !w.on; _wxLastKind = null; save(); if (w.on) wxFetch(true); weatherModal(); renderView(); };
  const rf = $('#wxref', body); if (rf) rf.onclick = () => { sfx('sel'); wxFetch(true).then(() => { if ($('#wxon')) weatherModal(); }); };
  $('#wxgps', body).onclick = async () => { const b = $('#wxgps', body); if (b.disabled) return; b.disabled = true; // v3.161: geoGet() – Plugin, Zeitgrenze, kein Doppelklick
    toast('📍 Standort wird abgefragt …'); const r = await geoGet(); if (b.isConnected) b.disabled = false;
    if (r.ok) { permState().loc = 'ok'; setPlace(r.lat, r.lon, 'Mein Standort'); } else toast(geoMsg(r)); };
  const search = async () => { const q = $('#wxq', body).value.trim(); if (q.length < 2) return; const out = $('#wxres', body); out.innerHTML = '<p class="muted">Suche …</p>';
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=de&format=json`); const d = await r.json(); const L = d.results || [];
      out.innerHTML = L.length ? L.map((x, i) => `<button class="wadd" data-wxi="${i}"><b>${esc(x.name)}</b><small>${esc([x.admin1, x.country].filter(Boolean).join(', '))}</small></button>`).join('') : '<p class="muted">Nichts gefunden.</p>';
      out.querySelectorAll('[data-wxi]').forEach(b => b.onclick = () => { const x = L[+b.dataset.wxi]; setPlace(x.latitude, x.longitude, x.name); });
    } catch (e) { out.innerHTML = '<p class="muted">Keine Verbindung – bist du online?</p>'; } };
  $('#wxs', body).onclick = search; $('#wxq', body).onkeydown = e => { if (e.key === 'Enter') search(); };
}
// regelmäßig aktualisieren
setInterval(() => { if (!document.hidden) wxFetch(false); }, 5 * 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) wxFetch(false); });
setTimeout(() => { wxFetch(false); setTimeout(wxReact, 4000); }, 3000);
// ---- Morgenruhe: nach dem Aufwachen erst mal ohne Handy in den Tag ----
const morningMins = () => S.settings.morningMin || 60;
function morningEnd(d) { // Ende der Morgenruhe, falls d gerade drin liegt – sonst 0
  if (S.settings.morningCalm === false) return 0; const t = d.getTime();
  for (const back of [0, 1]) { const X = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back); const {b, w} = sleepWin(X); const start = X.getTime() + (b < 720 ? 1440 + b : b) * 60000; const wakeT = start + ((w - b + 1440) % 1440 || 1440) * 60000; const end = wakeT + morningMins() * 60000; if (t >= wakeT && t < end) return end; }
  return 0;
}
const morningAt = d => morningEnd(d) > 0;
let _mornShown = false;
const MORN_TXT = [
  'Guten Morgen! ☀️ Leg das Handy ruhig erst mal weg – ich komm allein zurecht.',
  'Starte erst mal in Ruhe in den Tag: Wasser trinken, Fenster auf, durchatmen. Ich warte hier!',
  'Psst … ich räkel mich noch. Kümmer dich später um mich, ich bin nicht böse 😊',
  'Morgen! Erst du, dann ich. Frühstück, Zähneputzen, Sonne tanken – wir sehen uns gleich!',
  'Ich hab gut geschlafen! Jetzt bist du dran mit dem Wachwerden – ohne Bildschirm 📵'
];
function morningCheck(force) {
  const p = S.pet; if (!force && (!p || p.dead || p.stage === 0 || _mornShown || S.ui.mornSkip === dkey() || S.petPause)) return;
  const end = force ? now() + morningMins() * 60000 : morningEnd(new Date()); if (!end) return;
  if (document.querySelector('#mornov')) return; _mornShown = true;
  const left = Math.max(1, Math.round((end - now()) / 60000)); const baby = p && p.stage <= 2;
  const say = baby ? '*gähn* … Ba-ba! Mi-mi … 💤' : pick(MORN_TXT);
  const ov = document.createElement('div'); ov.id = 'mornov'; ov.className = 'mornov';
  ov.innerHTML = `<div class="mornsky"><i class="msun"></i>${Array.from({length: 6}, (_, i) => `<i class="mcl" style="left:${i * 19 - 6}%;top:${18 + (i % 3) * 9}%;animation-delay:${-i * 3}s"></i>`).join('')}</div>
   <div class="mornbox"><div class="morntag">☀️ MORGENRUHE</div><div class="mornbub">${esc(say)}</div><div class="mornpet">${p ? icPet(p, 110) : ''}</div>
    ${baby ? `<p class="mornsub">${esc(p.name || 'Dein Pixelmonster')} ist noch ganz klein und will damit sagen: Leg das Handy weg, es kommt allein zurecht.</p>` : ''}
    <p class="mornsub">Noch <b>${left} Min.</b> kommt ${esc(p && p.name || 'dein Pixelmonster')} allein zurecht – seine Bedürfnisse sinken so lange nicht.</p>
    <button class="btn pri" id="mornaway">📵 Okay, Handy weg</button>
    <button class="btn mt" id="mornquest">✅ Ich will Quests abhaken</button>
    <button class="btn sm mt" id="mornin">Kurz reinschauen</button>
    <button class="mornskip" id="mornskip">Heute nicht mehr zeigen</button></div>`;
  document.body.appendChild(ov); document.body.classList.add('mopen'); try { hydrate(ov); } catch (e) { logErr('63:266', e); } try { sfx('ok'); } catch (e) { logErr('63:266', e); }
  const close = () => { ov.classList.add('out'); setTimeout(() => { ov.remove(); document.body.classList.toggle('mopen', !!document.querySelector('#modalRoot .modal')); }, 250); };
  ov.querySelector('#mornaway').onclick = async () => { close(); toast('☀️ Schönen Start in den Tag! Bis später.'); const A = capP('App'); if (A && A.minimizeApp) { try { await A.minimizeApp(); } catch (e) { logErr('63:268', e); } } };
  ov.querySelector('#mornquest').onclick = () => { close(); S.ui.mornSkip = dkey(); S.ui.tab = 'quests'; save(); renderNav(); renderView(); window.scrollTo(0, 0); };
  ov.querySelector('#mornin').onclick = () => { close(); };
  ov.querySelector('#mornskip').onclick = () => { close(); S.ui.mornSkip = dkey(); save(); toast('Okay – morgen früh wieder.'); };
  track('morning', {});
}
document.addEventListener('visibilitychange', () => { if (document.hidden) _mornShown = false; else setTimeout(() => morningCheck(), 600); });
setTimeout(() => morningCheck(), 1800);
// ---- Friedhof & Hotel als kleine Pixelszenen ----
function petSprite(g, size, mood) { try { return monsterThumb(g.line, Math.max(1, g.stage), g.shiny, size, mood || 'happy', g.equip, g.look); } catch (e) { return null; } }
function sceneCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.className = 'pxscene'; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
const _fill = (x, col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
function sceneHit(c, rects, cb) { c.onclick = e => { const r = c.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width * c.width, py = (e.clientY - r.top) / r.height * c.height; const i = rects.findIndex(q => px >= q[0] && px < q[0] + q[2] && py >= q[1] && py < q[1] + q[3]); if (i >= 0) cb(i); }; }
function flashRow(el) { if (!el) return; el.scrollIntoView({behavior: 'smooth', block: 'center'}); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); sfx('sel'); }
function graveScene(graves) { // graves: [{g, i}]
  const n = Math.min(6, graves.length), W2 = 120, H2 = 76; const [c, x] = sceneCanvas(W2, H2);
  _fill(x, '#1b1040', 0, 0, W2, H2); _fill(x, '#24164f', 0, 30, W2, 20);
  for (let i = 0; i < 22; i++) _fill(x, i % 4 ? '#ffffff' : '#ffe14f', (i * 37 + 11) % W2, (i * 13 + 3) % 34, 1, 1);
  for (let y = -5; y <= 5; y++) for (let k = -5; k <= 5; k++) if (k * k + y * y <= 26 && (k + 2) * (k + 2) + (y - 1) * (y - 1) > 22) _fill(x, '#fff6a8', 100 + k, 12 + y, 1, 1);
  for (let k = 0; k < W2; k++) { const hy = 50 + Math.round(Math.sin(k / 14) * 3); _fill(x, '#2f6b3a', k, hy, 1, H2 - hy); _fill(x, '#3d8a4a', k, hy, 1, 1); }
  for (let k = 2; k < W2; k += 6) { _fill(x, '#4a3a5a', k, 44, 1, 10); } _fill(x, '#4a3a5a', 0, 46, W2, 1);
  const rects = []; const gap = W2 / (n + 1);
  graves.slice(0, n).forEach(({g}, j) => { const cx = Math.round(gap * (j + 1)), base = 66 - (j % 2) * 3, w = 18, h = 24, l = cx - w / 2, t = base - h;
    _fill(x, '#1a1030', l - 1, t + 3, w + 2, h - 2); _fill(x, '#1a1030', l + 2, t - 1, w - 4, 4);
    _fill(x, '#9a9ab0', l, t + 3, w, h - 3); _fill(x, '#9a9ab0', l + 3, t, w - 6, 4); _fill(x, '#b8b8cc', l + 1, t + 3, 2, h - 4); _fill(x, '#76768c', l + w - 2, t + 3, 1, h - 4);
    const sp = petSprite(g, 40, 'sleep'); if (sp) { x.globalAlpha = .85; const k = Math.min(12 / sp.width, 11 / sp.height); x.drawImage(sp, Math.round(cx - sp.width * k / 2), t + 3, Math.round(sp.width * k), Math.round(sp.height * k)); x.globalAlpha = 1; }
    const nm = String(g.name || '?').toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9 ]/g, '').slice(0, 4); pxText(x, nm, Math.round(cx - pxW(nm) / 2), t + 16, '#1a1030');
    _fill(x, '#58d26b', l - 2, base, 3, 1); _fill(x, '#ff8fc7', l + w, base - 1, 1, 1); rects.push([l - 1, t - 1, w + 2, h + 2]); });
  [[18, 40], [60, 34], [92, 46]].forEach(([a, b]) => { _fill(x, '#ffe14f', a, b, 1, 1); x.globalAlpha = .35; _fill(x, '#ffe14f', a - 1, b - 1, 3, 3); x.globalAlpha = 1; });
  if (!n) pxText(x, 'NIEMAND HIER', 36, 28, '#a996cf');
  return [c, rects];
}
function hotelScene(hotel) {
  const n = hotel.length, floors = Math.max(2, Math.ceil(n / 3)), W2 = 120, H2 = 22 + floors * 20 + 30; const [c, x] = sceneCanvas(W2, H2);
  _fill(x, '#ffb36b', 0, 0, W2, H2); _fill(x, '#ffcf8f', 0, 0, W2, 10); _fill(x, '#ffe14f', 8, 6, 8, 8); _fill(x, '#fff6a8', 9, 7, 3, 3);
  [[78, 8], [96, 14]].forEach(([a, b]) => { _fill(x, '#ffffff', a, b, 12, 3); _fill(x, '#ffffff', a + 3, b - 2, 6, 2); });
  const bx = 22, bw = 76, by = 16, bh = floors * 20 + 22;
  _fill(x, '#1a1030', bx - 1, by - 1, bw + 2, bh + 2); _fill(x, '#c8357f', bx, by, bw, bh); _fill(x, '#e0559a', bx, by, bw, 2); _fill(x, '#a52a6a', bx + bw - 3, by, 3, bh);
  _fill(x, '#1a1030', bx + 18, by - 9, 40, 9); pxText(x, 'HOTEL', bx + 22, by - 7, '#ffe14f'); _fill(x, '#ffe14f', bx + 45, by - 6, 1, 1); _fill(x, '#ffe14f', bx + 49, by - 6, 1, 1); _fill(x, '#ffe14f', bx + 53, by - 6, 1, 1);
  const rects = [];
  for (let f = 0; f < floors; f++) for (let k = 0; k < 3; k++) { const idx = f * 3 + k, wx = bx + 6 + k * 24, wy = by + 6 + f * 20, ww = 18, wh = 14; const h = hotel[idx];
    _fill(x, '#1a1030', wx - 1, wy - 1, ww + 2, wh + 2); _fill(x, h ? '#ffe9a8' : '#5ce1e6', wx, wy, ww, wh);
    if (h) { const sp = petSprite(h, 40, 'happy'); if (sp) { const k2 = Math.min(14 / sp.width, 14 / sp.height); const w = Math.round(sp.width * k2), hh = Math.round(sp.height * k2); x.save(); x.beginPath(); x.rect(wx, wy, ww, wh); x.clip(); x.drawImage(sp, Math.round(wx + (ww - w) / 2), wy + wh - hh + 3, w, hh); x.restore(); }
      _fill(x, '#9b6bff', wx, wy, 3, wh); _fill(x, '#9b6bff', wx + ww - 3, wy, 3, wh); rects[idx] = [wx - 1, wy - 1, ww + 2, wh + 2]; }
    else { _fill(x, '#ffffff', wx + 2, wy + 2, 3, 2); _fill(x, '#ff8fc7', wx, wy, ww / 2 - 1, wh); _fill(x, '#ff8fc7', wx + ww / 2 + 1, wy, ww / 2 - 1, wh); _fill(x, '#e0559a', wx + ww / 2 - 2, wy, 1, wh); _fill(x, '#e0559a', wx + ww / 2 + 1, wy, 1, wh); }
    _fill(x, '#1a1030', wx - 2, wy + wh + 1, ww + 4, 1); }
  const dy = by + bh - 12; _fill(x, '#1a1030', bx + 31, dy - 1, 14, 13); _fill(x, '#5a2fb0', bx + 32, dy, 12, 12); _fill(x, '#ffe14f', bx + 41, dy + 6, 1, 1);
  _fill(x, '#7a7a8a', 0, by + bh, W2, H2 - by - bh); _fill(x, '#9a9aaa', 0, by + bh, W2, 1); _fill(x, '#ff5ca8', bx + 26, by + bh, 24, 2);
  return [c, rects.map(r => r || [-9, -9, 0, 0])];
}
// ---- Entwickler-Zeitreise: echter Tageswechsel mit Protokoll ----
function devSnap() { const p = S.pet; return {t: Date.now(), day: dkey(), coins: S.coins, pet: p ? {name: p.name, stage: p.stage, xp: p.xp, dead: p.dead, sick: p.sick, poops: (p.poops || []).length, st: Object.assign({}, p.st), bday: p.bdayY, age: petAge(p)} : null,
  streaks: S.habits.filter(h => !h.archived && h.type !== 'once').map(h => [h.name, streakOf(h)]), money: S.money.length, open: S.habits.filter(h => isSched(h, dkey()) && !doneOn(h, dkey())).length, foes: S.foes.filter(f => !f.defeated).map(f => [f.name, f.hp]), wins: S.wins.filter(w => w.d === dkey()).length}; }
function devTimeTravel(kind) {
  if (kind === 'ttreset') { try { localStorage.removeItem('pixelyou_devoff'); } catch (e) { logErr('63:322', e); } saveNow(); toast('Zurück in der echten Zeit …'); setTimeout(() => location.reload(), 400); return; }
  if (kind === 'ttdone') S.habits.filter(h => isSched(h, dkey()) && !doneOn(h, dkey())).forEach(h => { try { toggleHabit(h.id); } catch (e) { logErr('63:323', e); } });
  const n = new Date(); let target;
  if (kind === 'tt1' || kind === 'ttdone') target = n.getTime() + 864e5;
  else if (kind === 'tt3') target = n.getTime() + 3 * 864e5;
  else if (kind === 'ttmonth') target = new Date(n.getFullYear(), n.getMonth() + 1, 1, 9, 0).getTime();
  else { const X = new Date(n.getFullYear(), n.getMonth(), n.getDate()); const {b, w} = sleepWin(X); const start = X.getTime() + (b < 720 ? 1440 + b : b) * 60000; target = start + ((w - b + 1440) % 1440 || 1440) * 60000 + 5 * 60000; if (target < n.getTime()) target += 864e5; }
  try { sessionStorage.setItem('pixelyou_ttlog', JSON.stringify({kind, before: devSnap()})); localStorage.setItem('pixelyou_devoff', String(DEV_OFF + (target - n.getTime()))); } catch (e) { return toast('Zeitreise geht hier nicht.'); }
  S.lastActive = now(); saveNow(); closeModal(); toast('⏭ Zeitreise … die App startet neu.'); setTimeout(() => location.reload(), 500);
}
function devTravelReport() {
  let L; try { L = JSON.parse(sessionStorage.getItem('pixelyou_ttlog') || 'null'); sessionStorage.removeItem('pixelyou_ttlog'); } catch (e) { return; } if (!L) return;
  const a = L.before, b = devSnap(); const rows = []; const add = (k, v, warn) => rows.push(`<tr class="${warn ? 'warn' : ''}"><td>${k}</td><td>${v}</td></tr>`);
  add('Datum', `${deDate(a.day)} → <b>${deDate(b.day)}</b>`);
  if (a.pet && b.pet) { const P = a.pet, Q = b.pet;
    ['hunger', 'fun', 'hygiene', 'energy', 'health'].forEach(k => add({hunger: 'Hunger', fun: 'Laune', hygiene: 'Hygiene', energy: 'Energie', health: 'Gesundheit'}[k], `${Math.round(P.st[k])} → <b>${Math.round(Q.st[k])}</b>`, Q.st[k] < 25));
    if (Q.dead && !P.dead) add('⚠️ Pixelmonster', 'ist gestorben', true); if (Q.sick && !P.sick) add('Krank', 'ja – Medizin geben', true);
    add('Häufchen', `${P.poops} → ${Q.poops}`, Q.poops >= 3); if (Q.stage !== P.stage) add('Entwicklung', `Stufe ${P.stage} → <b>${Q.stage}</b>`); add('Alter', `${P.age} → ${Q.age} Tage`); if (Q.bday !== P.bday) add('🎂 Geburtstag', 'wurde gefeiert'); }
  add('Münzen', `${a.coins} → <b>${b.coins}</b>`);
  const broken = a.streaks.filter(([n, s]) => s > 0 && (b.streaks.find(x => x[0] === n) || [0, 0])[1] < s && (b.streaks.find(x => x[0] === n) || [0, 0])[1] === 0).map(x => x[0]);
  add('Serien', broken.length ? `gerissen: ${broken.map(esc).join(', ')}` : 'alle gehalten', broken.length);
  add('Quests heute offen', `<b>${b.open}</b> (neu für den Tag)`); add('Kleine Siege heute', `${b.wins} (gestrige stehen im Archiv)`);
  if (b.money > a.money) add('Finanzen', `${b.money - a.money} Fixkosten-Buchung(en) eingetragen`);
  b.foes.forEach(([n, hp]) => { const o = a.foes.find(f => f[0] === n); if (o && o[1] !== hp) add('Gegner ' + esc(n), `${o[1]} → ${hp} HP`); });
  setTimeout(() => { const body = openModal('Zeitreise-Protokoll', `<p class="muted">Was beim Sprung passiert ist (${{tt1: '+1 Tag', ttdone: 'alles erledigt, +1 Tag', tt3: '+3 Tage', ttmonth: 'Monatswechsel', ttmorn: 'Morgen früh'}[L.kind] || L.kind}):</p><table class="hbt ttlog">${rows.join('')}</table><p class="hint">Morgenruhe, Geburtstag & Co. erscheinen von selbst, wenn sie fällig sind. Zurück zur echten Zeit: Entwicklermenü → Zeitreise.</p>`); readable(body); }, 2500);
}
function devClock() { if (!DEV_OFF) return; const el = document.createElement('button'); el.className = 'devclock'; const upd = () => { el.textContent = '⏱ DEV ' + new Date().toLocaleString('de-DE', {weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'}); }; upd(); setInterval(upd, 30000); el.onclick = () => { if (confirm('Zurück zur echten Zeit?')) devTimeTravel('ttreset'); }; document.body.appendChild(el); }
setTimeout(() => { devClock(); devTravelReport(); }, 800);
