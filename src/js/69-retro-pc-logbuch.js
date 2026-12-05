/* ================= RETRO-PC: LOGBUCH (v3.333, Ideen-Runde 1 · D1.3) =================
   docs/26-story-konzept.md §6.3. Programm „Logbuch“ auf dem Retro-PC-Desktop zeigt LOGBUCH.TXT = S.saga.log.
   Einträge schreibt sagaLog (66-saga.js) aus festen Katalogen; hier wird nur gelesen. Ruhig: kein Popup, kein Ton.
   Lädt VOR 69-retro-pc.js – oben keine Konstanten von dort benutzen (TDZ). */
const LOG_HORSES = 12;
const LOG_MARK = {intro: '*', upd: '*', trojan_in: '!', port: '*', pxy_on: '*', dpx: '*', finale: '*', horse_all: '*', trojan: '~', trojan_say: '~', horse: '+', build: '#'};
function logStamp(t) { const d = new Date(+t || 0), p = n => String(n).padStart(2, '0'); return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)} ${p(d.getHours())}:${p(d.getMinutes())}`; }
function logHorseN() { const G = sagaState(); return Math.min(LOG_HORSES, new Set((G.horses || []).map(h => h && h.id)).size); }
function logEntries() { const G = sagaState(); return (Array.isArray(G.log) ? G.log : []).filter(e => e && typeof e.txt === 'string').slice().sort((a, b) => (+b.t || 0) - (+a.t || 0)); }
function logRender(scr) {
  scr = scr || document.getElementById('rpcscr'); if (!scr) return; if (typeof buildSeen === 'function') buildSeen();
  const G = sagaState(), L = logEntries(), hn = logHorseN(), bl = typeof buildLast === 'function' ? buildLast() : null;
  const head = `<span class="rhdr">PX> TYPE LOGBUCH.TXT</span><p class="loginfo">${L.length} ${L.length === 1 ? 'Eintrag' : 'Einträge'}${G.trojan || hn ? ` · HOLZPFERDE ${hn}/${LOG_HORSES}` : ''}</p>`;
  const card = bl ? `<div class="logbuild ${esc(bl.cls)}"><b>${esc(bl.title)}</b><span>${esc(bl.line)}</span><small>${esc(bl.end)}</small></div>` : '';
  const rows = L.length ? L.map(e => `<div class="logrow lk-${esc(String(e.k || '').replace(/[^a-z_]/g, ''))}"><span class="logt">${logStamp(e.t)}</span><span class="logm">${esc(LOG_MARK[e.k] || '>')}</span><span class="logx">${esc(e.txt)}</span></div>`).join('')
    : '<p class="logempty">LOGBUCH.TXT ist leer. Hier landet, was am Rechner passiert.</p>';
  scr.innerHTML = `<div class="logm-wrap">${head}${card}<div class="loglist" role="log" aria-label="Logbuch, neueste zuerst">${rows}</div></div>`;
}
