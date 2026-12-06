/* ================= ERZIEHEN: BENIMM-MOMENTE (v3.92) & KAMPFSCHULE (v3.355, 61-kampfschule.js) ================= */
// --- Benimm-Momente: 3 Alltagssituationen pro Tag, du entscheidest, wie du reagierst ---
const DISC_ACTS = {lob: ['Loben', '#58d26b'], erm: ['Ermahnen', '#ff5c5c'], abl: ['Ablenken', '#5ce1e6'], ign: ['Ignorieren', '#b8a8e0'], tro: ['Trösten', '#ff8fc7']};
/* v3.354 (Sammelauftrag A1): Alltag-Momente für Erwachsene – augenzwinkernd, strikt jugendfrei. Ersetzt die 18 kindlichen Momente. */
const MANNERS = [
  {id: 'kalender', spr: 'clock', t: '{n} antwortet auf jede Bitte mit „Laut meinem Kalender passt mir das nicht“.', a: 'erm', o: ['erm', 'lob', 'ign'], why: 'Grenzen setzen ist okay. Termine erfinden nicht.'},
  {id: 'wlan', spr: 'excl', t: '{n} hat heimlich das WLAN-Passwort in „PixelmonIstDerBoss“ geändert.', a: 'erm', o: ['erm', 'lob', 'ign'], why: 'Respekt für die Technik, aber Admin bist immer noch du.'},
  {id: 'pflanze', spr: 'carrot', t: '{n} hat zum ersten Mal ohne Erinnerung die Pflanze gegossen.', a: 'lob', o: ['lob', 'ign', 'abl'], why: 'Erwachsensein beginnt bei Zimmerpflanzen. Unbedingt loben.'},
  {id: 'kissen2', spr: 'chair', t: '{n} sortiert seit 40 Minuten die Sofakissen um, statt aufzuräumen.', a: 'abl', o: ['abl', 'lob', 'erm'], why: 'Klassisches Aufschieben. Eine kleine echte Aufgabe hilft mehr als Schimpfen.'},
  {id: 'kuehlschrank', spr: 'burger', t: '{n} sitzt vor dem Kühlschrank und wartet, dass er sich von selbst füllt.', a: 'tro', o: ['tro', 'erm', 'lob'], why: 'Montag. Kennen wir alle. Erst trösten, dann gemeinsam einkaufen.'},
  {id: 'reden', spr: 'heart', t: '{n} hat die Nachricht „Wir müssen reden“ bekommen und versteckt sich unter der Decke.', a: 'tro', o: ['tro', 'erm', 'ign'], why: 'Meistens geht es nur um den Abwasch. Trotzdem: erst trösten.'},
  {id: 'gruppenchat', spr: 'people', t: '{n} schickt um 23 Uhr 14 Sprachnachrichten in den Familien-Chat.', a: 'ign', o: ['ign', 'erm', 'lob'], why: 'Wer dafür Aufmerksamkeit bekommt, schickt morgen 28. Freundlich ignorieren.'},
  {id: 'schublade', spr: 'bag', t: '{n} hat die Krimskrams-Schublade aufgeräumt. Freiwillig.', a: 'lob', o: ['lob', 'ign', 'erm'], why: 'Ein Wunder. So etwas muss man feiern, sonst passiert es nie wieder.'},
  {id: 'snooze', spr: 'moon', t: '{n} drückt zum siebten Mal auf Schlummern.', a: 'abl', o: ['abl', 'erm', 'tro'], why: 'Licht an, Lieblingsmusik an: Ablenken wirkt besser als jede Predigt.'},
  {id: 'ausrede', spr: 'book', t: '{n} sagt, es kann heute nicht helfen, es ist „mental schon im Wochenende“.', a: 'erm', o: ['erm', 'lob', 'tro'], why: 'Kreative Ausrede, aber ruhig und klar dranbleiben.'},
  {id: 'pfand', spr: 'coin', t: '{n} hat endlich die Pfandflaschen weggebracht. Alle 63.', a: 'lob', o: ['lob', 'ign', 'abl'], why: 'Das ist praktisch ein Sparplan. Loben!'},
  {id: 'steuer', spr: 'book', t: '{n} hat den Brief vom Amt gesehen und starrt seitdem die Wand an.', a: 'tro', o: ['tro', 'erm', 'abl'], why: 'Papierkram macht allen Angst. Trösten, dann Schritt für Schritt.'},
  {id: 'paket', spr: 'house', t: '{n} rennt bei jedem Motorgeräusch zur Tür, weil vielleicht ein Paket kommt.', a: 'ign', o: ['ign', 'erm', 'lob'], why: 'Vorfreude ist schön, aber Aufmerksamkeit dafür macht es nur hibbeliger.'},
  {id: 'pizza', spr: 'burger', t: '{n} bestellt Pizza auf deinen Namen. Mit extra Käse.', a: 'erm', o: ['erm', 'lob', 'ign'], why: 'Geschmack hat es. Ein klares Nein trotzdem.'},
  {id: 'socke', spr: 'sponge', t: '{n} hat eine verschollene Socke wiedergefunden. Das Paar ist komplett.', a: 'lob', o: ['lob', 'ign', 'erm'], why: 'Historischer Moment. Lob ist Pflicht.'},
  {id: 'smalltalk', spr: 'people', t: '{n} hat beim Nachbarn höflich Smalltalk übers Wetter gemacht. Zwei volle Minuten.', a: 'lob', o: ['lob', 'ign', 'tro'], why: 'Soziale Höchstleistung. Gebührend loben.'},
  {id: 'fernbedienung', spr: 'lamp', t: '{n} hat die Fernbedienung versteckt, damit keiner den Sender wechselt.', a: 'abl', o: ['abl', 'erm', 'ign'], why: 'Ein Spiel anbieten lenkt um, dann kommt die Fernbedienung von allein wieder.'},
  {id: 'diaet', spr: 'carrot', t: '{n} wollte ab Montag gesund essen. Es ist Montag, 10:15 Uhr, und der Keks ist weg.', a: 'tro', o: ['tro', 'erm', 'lob'], why: 'Vorsätze sind schwer. Trösten statt Schimpfen, morgen ist auch ein Tag.'},
  {id: 'meeting', spr: 'clock', t: '{n} macht in deinem Video-Call Grimassen im Hintergrund.', a: 'ign', o: ['ign', 'erm', 'abl'], why: 'Es will Publikum. Ohne Reaktion wird es schnell langweilig.'},
  {id: 'geburtstag', spr: 'heart', t: '{n} hat an Omas Geburtstag gedacht. Ohne Erinnerung im Handy.', a: 'lob', o: ['lob', 'ign', 'abl'], why: 'Das schaffen nicht mal alle Erwachsenen. Riesen-Lob!'},
  {id: 'abwasch', spr: 'sponge', t: '{n} lässt den Topf „nur kurz einweichen“. Seit drei Tagen.', a: 'erm', o: ['erm', 'tro', 'ign'], why: 'Einweichen ist keine Lebenseinstellung. Freundlich, aber deutlich.'},
  {id: 'sport', spr: 'trophy', t: '{n} war beim Sport, obwohl es draußen regnet.', a: 'lob', o: ['lob', 'ign', 'tro'], why: 'Disziplin wie ein Profi. Genau das verdient Lob.'},
  {id: 'verloren2', spr: 'trophy', t: '{n} hat beim Spieleabend verloren und behauptet, die Würfel sind kaputt.', a: 'tro', o: ['tro', 'erm', 'abl'], why: 'Verlieren tut weh. Erst trösten, dann eine Revanche anbieten.'},
  {id: 'update', spr: 'lamp', t: '{n} will ein Update installieren. Mitten im Film.', a: 'abl', o: ['abl', 'erm', 'ign'], why: 'Später erinnern und erst mal Popcorn reichen.'},
];
function mannersToday(p) {
  const k = dkey(); p.manners = p.manners || {}; if (p.manners.day !== k) p.manners = {day: k, done: [], ok: p.manners.ok || 0, total: p.manners.total || 0};
  if (p.manners.live && !MANNERS.some(m => m.id === p.manners.live)) p.manners.live = null; /* v3.354: Moment aus der alten Liste */
  let h = 0; for (const c of k + (p.id || p.name || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const L = MANNERS.slice(), pickd = []; while (pickd.length < 3 && L.length) { h = (h * 1103515245 + 12345) >>> 0; pickd.push(L.splice(h % L.length, 1)[0]); }
  return pickd;
}
function mannersHtml() {
  const p = S.pet; const M = mannersToday(p), D = p.manners.done; const live = p.manners.live && M.find(m => m.id === p.manners.live && !D.some(d => d.id === m.id)); const cur = live || M.find(m => !D.some(d => d.id === m.id));
  const pips = M.map(m => { const d = D.find(x => x.id === m.id); return `<i class="${d ? (d.ok ? 'ok' : 'no') : ''}"></i>`; }).join('');
  const last = D.length ? D[D.length - 1] : null, lm = last && MANNERS.find(m => m.id === last.id);
  const res = last && lm && p.manners.show ? `<div class="mnres ${last.ok ? 'ok' : 'no'}"><b>${last.ok ? '✓ Gut gemacht!' : `Hmm – besser wäre: ${DISC_ACTS[lm.a][0]}`}</b><p>${esc(lm.why)}</p>${last.ok ? '<small>Disziplin +8 · Bindung +1</small>' : '<small>Disziplin +1 – nächstes Mal klappt’s.</small>'}</div>` : '';
  const nm = esc(p.name || 'Dein Pixelmonster');
  const shown = p.manners.show ? lm : cur;
  return `<div class="mnhead"><b class="px">ERZIEHEN IM ALLTAG</b><span class="mnpips">${pips}</span></div>
    ${shown ? `<div class="mnscene"><canvas id="mncv" width="80" height="44"></canvas>${live && !p.manners.show ? '<span class="mnlive">GERADE EBEN</span>' : ''}</div>` : ''}${res}
    ${cur && !p.manners.show ? `<div class="mncard"><span class="mnic">${ic(cur.spr, ['#ffd23f', '#ff8a00', '#ffffff'], 40, 1)}</span><p>${esc(cur.t).replace('{n}', `<b>${nm}</b>`)}</p></div><div class="mnopts">${cur.o.map(a => `<button class="mnopt" data-mn="${cur.id}|${a}" style="--mc:${DISC_ACTS[a][1]}">${DISC_ACTS[a][0]}</button>`).join('')}</div>`
      : cur ? '<button class="btn pri mt" id="mnnext" style="width:100%">Nächster Moment ▸</button>'
      : `<div class="mndone">${ic('star', ['#ffd23f', '#ffd23f', '#ffd23f'], 30, 1)}<p><b>Für heute alles erzogen!</b><br>${D.filter(d => d.ok).length} von ${M.length} richtig. Morgen warten neue Momente.</p></div>`}${mannersHist(p)}`;
}
/* v3.282 (Andi): „Erziehen im Alltag“ – die Momente passieren nebenbei: Das Pixelmonster macht ab und zu Unfug (oder etwas Tolles),
   das Achtung-Symbol erscheint, und im Fenster läuft die Szene als kleine Animation. Unten: letzte Situationen + Disziplin-Verlauf. */
const MN_GOOD = new Set(MANNERS.filter(m => m.a === 'lob').map(m => m.id)); /* v3.354: gute Momente = die mit Lob als Antwort */
let _mnRaf = 0;
function mannersScene(cv, m, res) {
  cancelAnimationFrame(_mnRaf); if (!cv || !m) return; const p = S.pet, ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const good = MN_GOOD.has(m.id), t0 = now();
  const step = () => { if (!cv.isConnected) return; const t = now() - t0, f = Math.floor(t / 140), old = LCD_MODE; LCD_MODE = false;
    try { drawBG(ctx, S.settings.bg, f, false); ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(0, 0, 80, 44);
      const g = speciesGeo(Math.min(p.stage, 4), p.line), mood = res ? (res.ok ? 'happy' : 'idle') : good ? 'happy' : f % 6 < 3 ? 'happy' : 'idle';
      const hop = res && res.ok ? -Math.abs(Math.round(Math.sin(t / 160) * 3)) : !good && !res ? -(f % 4 < 2 ? 1 : 0) : 0, px = 30 + (!good && !res ? Math.round(Math.sin(t / 300) * 3) : 0);
      drawPetCached(ctx, p.line, Math.min(p.stage, 4), {mood, shiny: p.shiny, frame: f, armsUp: (res && res.ok) || (!good && f % 4 < 2), step: !res && f % 2 === 0, look: p.look}, p.equip, px, 40 - g.bottom + hop);
      drawSpr(ctx, m.spr, 52, 26 + (!good && !res && f % 4 < 2 ? -1 : 0), ['#ffd23f', '#ff8a00', '#ffffff']);
      if (!good && !res && f % 3 === 0) stxt(ctx, '!', 46, 14, '#ff3d6e');
      if (res && res.ok) for (let i = 0; i < 3; i++) drawMiniHeart(ctx, 18 + i * 12, Math.round(12 - ((t / 40 + i * 9) % 12)));
      if (res && !res.ok && f % 6 < 4) stxt(ctx, '?', px + 8, 8, '#c9c9d9');
    } catch (e) { logErr('mn:scene', e); }
    LCD_MODE = old; _mnRaf = requestAnimationFrame(step); };
  step();
}
function mannersHist(p) {
  const days = [...Array(7)].map((_, i) => kAdd(dkey(), i - 6)), cnt = {}; (S.events || []).forEach(e => { if (e.k === 'disc' && e.kind === 'manners' && days.includes(e.d)) { const c = cnt[e.d] || (cnt[e.d] = [0, 0]); c[e.ok ? 0 : 1]++; } });
  const bars = days.map(d => { const c = cnt[d] || [0, 0]; return `<span class="mnday" title="${deDate(d)}"><i class="ok" style="height:${c[0] * 9}px"></i><i class="no" style="height:${c[1] * 9}px"></i><small>${['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(d + 'T12:00').getDay()]}</small></span>`; }).join('');
  const last = (S.events || []).filter(e => e.k === 'disc' && e.kind === 'manners').slice(-4).reverse().map(e => { const m = MANNERS.find(x => x.id === e.m); return m ? `<li class="${e.ok ? 'ok' : 'no'}">${e.ok ? '✓' : '✗'} ${esc(m.t.replace('{n}', p.name || 'Es'))}</li>` : ''; }).join('');
  return `<div class="mnhist"><b class="px">DIE LETZTEN 7 TAGE</b><div class="mnbars">${bars}</div>${last ? `<ul class="mnlast">${last}</ul>` : '<p class="muted">Noch keine Situationen erlebt.</p>'}</div>`;
}
/* Alltags-Moment auslösen: höchstens alle paar Minuten, nur auf dem Pixel-Reiter, wach, ohne Fenster, nicht im Fokus/Pause/Ausflug */
function mannersLiveTick() {
  try {
    const p = S && S.pet; if (!p || p.dead || p.stage === 0 || p.sleeping || S.focus || S.petPause || S.trip || document.hidden || S.ui.tab !== 'pet' || document.getElementById('mod')) return;
    const M = mannersToday(p); if (p.manners.live || p.manners.show) return; const open = M.filter(m => !p.manners.done.some(d => d.id === m.id)); if (!open.length) return;
    if (now() - (p.manners.liveAt || 0) < 8 * 6e4 || Math.random() > .25) return;
    const m = open[0]; p.manners.live = m.id; p.manners.liveAt = now(); anim = {type: MN_GOOD.has(m.id) ? 'happy' : 'laugh', t0: now(), idle: true}; sfx('sel');
    toast(`${esc(m.t.replace('{n}', p.name || 'Dein Pixelmonster'))} <b>→ Erziehen</b>`, 4200); save(); renderView();
  } catch (e) { logErr('mn:live', e); }
}
if (typeof setInterval === 'function') setInterval(mannersLiveTick, 60000);
function mannersAnswer(mid, a) {
  const p = S.pet; mannersToday(p); const m = MANNERS.find(x => x.id === mid); if (!m || p.manners.done.some(d => d.id === mid)) return;
  const ok = a === m.a; p.manners.done.push({id: mid, a, ok}); p.manners.total++; if (p.manners.live === mid) p.manners.live = null; if (ok) p.manners.ok++; p.manners.show = true;
  if (ok) { p.st.discipline = clamp(p.st.discipline + 8, 0, 100); careXP(1); sfx('ok'); anim = {type: 'happy', t0: now()}; } else { p.st.discipline = clamp(p.st.discipline + 1, 0, 100); sfx('no'); }
  if (p.manners.done.length === 3 && p.manners.done.every(d => d.ok)) { addCoins(10); setTimeout(() => toast('🌟 Alle 3 Benimm-Momente richtig! +10 Münzen'), 400); }
  track('disc', {kind: 'manners', m: mid, ok: ok ? 1 : 0}); save(); discRender();
}
function discMeter() { const p = S.pet, el = $('#discmeter'); if (!el || !p) return; const v = Math.round(p.st.discipline); el.innerHTML = `<span class="dmlbl"><b>DISZIPLIN</b><em>${v}/100</em></span><span class="dmseg">${Array.from({length: 10}, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''} ${i >= 7 ? 'gold' : ''}"></i>`).join('')}</span><small>${v >= 75 ? '★ Ab 75: +10 % XP – aktiv!' : `Ab 75 gibt es +10 % XP · noch ${75 - v}`}</small>`; }
function discRender() {
  const box = $('#discbody'); if (!box) return; const tab = S.ui.discTab || 'tricks';
  document.querySelectorAll('[data-dtab]').forEach(b => b.classList.toggle('on', b.dataset.dtab === tab)); discMeter();
  if (tab === 'manners') { _ks = null; box.innerHTML = mannersHtml(); hydrate(box);
    { const pm = S.pet.manners, D = pm.done, lastD = D[D.length - 1], M = mannersToday(S.pet), cur = (pm.live && M.find(m => m.id === pm.live)) || M.find(m => !D.some(d => d.id === m.id)); mannersScene($('#mncv', box), pm.show && lastD ? MANNERS.find(m => m.id === lastD.id) : cur, pm.show ? lastD : null); }
    box.querySelectorAll('[data-mn]').forEach(b => b.onclick = () => { const [m, a] = b.dataset.mn.split('|'); mannersAnswer(m, a); });
    const nx = $('#mnnext', box); if (nx) nx.onclick = () => { S.pet.manners.show = false; sfx('sel'); discRender(); };
    return; }
  ksRender(box);
}
function discModal() {
  if (!needAlive()) return; const p = S.pet; atkState(p); mannersToday(p); _kk = null;
  S.ui.discTab = p.manners && p.manners.live ? 'manners' : 'tricks'; /* v3.354 (A4): Kampfschule zuerst, wartender Alltags-Moment hat Vorrang */ /* v3.282: wartender Alltags-Moment zuerst */
  const body = openModal('Erziehen', `
    ${p.fakeCall ? `<div class="banner" style="background:#ffe8a8;margin:0 0 10px"><span class="duebic">${ic('excl', ['#ffd23f'], 26, 1)}</span><div class="grow"><b class="px" style="font-size:9px">ES QUENGELT!</b><br>Es ruft – aber eigentlich fehlt ihm nichts.</div><button class="btn sm bad" id="scold">Ermahnen</button></div>` : ''}
    <div class="discmeter" id="discmeter"></div>
    <div class="qgseg discseg"><button data-dtab="tricks">Kampfschule</button><button data-dtab="manners">Alltag</button></div>
    <div id="discbody"></div>`, () => { _ks = null; _kk = null; });
  const sc = $('#scold', body); if (sc) sc.onclick = () => discipline('scold');
  body.querySelectorAll('[data-dtab]').forEach(b => b.onclick = () => { S.ui.discTab = b.dataset.dtab; sfx('sel'); discRender(); });
  discRender();
}

// v3.355: Wer Attacken gelernt hat, zeigt auf dem Hauptbildschirm ab und zu eine kleine Kampfpose
function trickIdlePool(p) { const n = p ? atkLearned(p).length : 0; return n ? (n >= 6 ? ['spinjump', 'hop', 'stretch'] : ['spinjump']) : []; }
/* ================= KUSCHELN & TRAINING ================= */
// Kuscheln: mit dem Finger über das Pixelmonster streicheln – Kopf kraulen, Bauch kitzeln, die geheime Kitzelstelle finden.
let _cud = null;

/* v3.72: Kuschel-Modi + Tageslimit (5 Runden). Jeder Modus hat eigene Wirkung, Tipps, Sprüche und Effekte. */
const CUD_MAX = 5;
const CUD_MODES = {
  streicheln: {n: 'Streicheln', ic: '🤚', d: 'Wie bisher: Rate die Tagesform. Ausgewogen.', pref: null, fun: 1, bond: 1, en: 0, fx: 'heart', done: 'Ausgewogenes Kuscheln'},
  kraulen: {n: 'Kraulen', ic: '😌', d: 'Kopf kraulen, ganz sanft. Viel Bindung, etwas weniger Laune.', pref: {zone: 'kopf', speed: 'sanft', t: 'will am Kopf gekrault werden – ganz sanft und langsam.'}, fun: .8, bond: 1.5, en: 0, fx: 'heart', mood: 'sleep',
    txt: {kopf: ['Aaah, genau da … 😌', 'Prrrr … mach weiter', 'Mhhh, so kraulig …'], seite: ['Schön, aber lieber am Kopf', 'Ganz nett …'], bauch: ['Nicht der Bauch – der Kopf! 😅', 'Hmm, lieber oben …'], spot: ['🤣 Hihi, die Kitzelstelle!']}, done: 'Ruhiges Kraulen'},
  spielerisch: {n: 'Spielerisch', ic: '🤪', d: 'Bauch kitzeln, schnell! Viel Laune, kostet aber Energie (braucht 20).', pref: {zone: 'bauch', speed: 'schnell', t: 'will toben – Bauch kitzeln, ruhig schnell!'}, fun: 1.5, bond: .8, en: -8, fx: 'star', tint: 'rgba(255,230,120,.22)', mood: 'happy', need: 20,
    txt: {bauch: ['Hihihi! 😆', 'Nochmal! Schneller!', 'Aufhören … nein, weiter! 🤣'], kopf: ['Hey, meine Frisur! 😝', 'Nicht kraulen – kitzeln!'], seite: ['Hihi, die Seite!', 'Mehr Action!'], spot: ['🤣 DIE KITZELSTELLE! Hahaha!']}, done: 'Wildes Herumtoben'},
  einkuscheln: {n: 'Einkuscheln', ic: '🌙', d: 'Ganz ruhig an die Seite kuscheln. Beruhigt – am Abend gibt es extra Energie.', pref: {zone: 'seite', speed: 'sanft', t: 'will sich einkuscheln – ruhig an der Seite streicheln.'}, fun: 1, bond: 1.2, en: 6, eve: 8, fx: 'z', tint: 'rgba(80,60,160,.30)', mood: 'sleep',
    txt: {seite: ['Kuschelig … so warm 🥰', '*schmiegt sich an*', 'Zzz … schön …'], kopf: ['Mhhh … 💤', 'Gleich schlaf ich ein …'], bauch: ['Ganz ruhig … ', 'Mhm, gemütlich'], spot: ['Hihi … *wird kurz wach*']}, done: 'Gemütliches Einkuscheln'},
};
/* v3.282: geheime Lieblingsstelle des Tages (Kopf, Bauch, Seite oder Füße) – gleich für den ganzen Tag, einmal gefunden bleibt der Hinweis */
const CUD_FAVN = {kopf: 'am Kopf', bauch: 'am Bauch', seite: 'an der Seite', fuss: 'an den Füßen'};
function cudFavToday(p) {
  const d = dkey(); if (!p.cudFav || p.cudFav.d !== d) { let h = 0; for (const ch of d + (p.name || '') + (p.line || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; p.cudFav = {d, z: ['kopf', 'bauch', 'seite', 'fuss'][h % 4], side: h & 16 ? 1 : -1, found: false}; }
  return p.cudFav;
}
function cuddleModal() {
  const p = S.pet; if (!needAlive() || asleepBlock()) return;
  if (p.cudDay !== dkey()) { p.cudDay = dkey(); p.cudN = 0; p.cudModes = []; }
  const n = p.cudN || 0;
  if (n >= CUD_MAX) {
    const body = openModal('Kuschel-Zeit 💕', `<div class="center">${icPet(p, 96, 'sleep')}<p class="bigtxt">${esc(p.name)} ist satt gekuschelt 💤</p><p>${CUD_MAX}/${CUD_MAX} Kuschel-Runden heute – mehr verträgt es nicht. Morgen geht es weiter!</p><p class="muted">Tipp: Füttern, Spielen oder Training geht trotzdem.</p></div>`);
    return body;
  }
  const hearts = '♥'.repeat(n) + '♡'.repeat(CUD_MAX - n); const used = p.cudModes || [];
  const body = openModal('Kuschel-Zeit 💕', `<p class="hint" style="margin-top:0">Wie möchtest du ${esc(p.name)} heute kuscheln? <b>Runden heute: ${hearts} (${n}/${CUD_MAX})</b></p>
    ${Object.keys(CUD_MODES).map(id => { const M = CUD_MODES[id], low = M.need && (p.st.energy || 0) < M.need; return `<button class="gamecard" data-cm="${id}" ${low ? 'disabled style="opacity:.55"' : ''}><span style="font-size:30px">${M.ic}</span><div><b class="px" style="font-size:9px">${M.n.toUpperCase()}</b>${used.includes(id) ? '' : ' <small>· neu heute: +1 Bindung</small>'}<br><small>${low ? 'Zu müde dafür – erst ausruhen.' : M.d}</small></div></button>`; }).join('')}`);
  body.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { if (b.disabled) return; sfx('sel'); cuddleRun(b.dataset.cm); });
  return body;
}
function cuddleRun(mid) {
  const p = S.pet; if (!needAlive() || asleepBlock()) return; const MD = CUD_MODES[mid] || CUD_MODES.streicheln;
  const body = openModal('Kuschel-Zeit 💕', `<p class="hint" style="margin-top:0">${MD.ic} <b>${MD.n}</b> – ${MD.pref ? esc(p.name) + ' ' + MD.pref.t : 'Streichel ' + esc(p.name) + ' mit dem Finger: Kopf kraulen, Bauch kitzeln … irgendwo versteckt sich eine geheime Kitzelstelle!'}</p>
    ${cudFavToday(p).found ? `<p class="hint" style="margin:0 0 6px">Heute liebt ${esc(p.name)} es besonders ${CUD_FAVN[cudFavToday(p).z]}.</p>` : '<p class="hint" style="margin:0 0 6px">Irgendwo versteckt sich heute die Lieblingsstelle – finde sie!</p>'}
    <div class="cudwrap big"><canvas id="cudcv" width="80" height="64"></canvas><div class="cudtag" id="cudtag"></div></div>
    <div class="cudmeter"><span>💗</span><i><i id="cudbar"></i></i><b id="cudpct">0 %</b></div>
    <div class="trmsg" id="cudmsg">Leg los – je mehr du streichelst, desto glücklicher wird es.</div>`, () => { if (_cud) _cud.stop = true; _cud = null; });
  const cv = $('#cudcv', body); const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const g = speciesGeo(p.stage, p.line);
  const ox = 40, oy = 58 - g.bottom;
  /* v3.282 (Andi): Pixelmonster groß im Bild (Zoom aufs Pixelmonster), Füße als eigene Stelle, eine geheime LIEBLINGSSTELLE pro Tag,
     am Ende ein kleiner Moment (einschlafen, Küsschen oder Freudensprung). Zeiger-Koordinaten werden in Welt-Koordinaten umgerechnet. */
  const cy0 = oy + (g.top + g.bottom) / 2, ZK = clamp(46 / Math.max(10, g.bottom - g.top), 1.6, 3.2), toW = q => ({x: ox + (q.x - 40) / ZK, y: cy0 + (q.y - 34) / ZK});
  const fav = cudFavToday(p), sg = fav.side, spot = fav.z === 'kopf' ? {x: ox + sg * Math.max(0, g.rx - 3), y: oy + g.top + 2} : fav.z === 'fuss' ? {x: ox + sg * Math.max(1, g.brx - 2), y: oy + g.bottom - 1} : fav.z === 'seite' ? {x: ox + sg * (g.brx - 1), y: oy + Math.round(g.bry * .3)} : {x: ox + sg, y: oy + Math.round(g.bry * .35)};
  const C0 = _cud = {mode: mid, pref: MD.pref || cudPref(p), good: 0, moves: 0, love: 0, fx: [], last: null, zone: '', zoneT: 0, found: false, giggle: 0, purr: 0, done: false, t0: now()};
  const zoneOf = (x, y) => { if (Math.abs(x - ox) > Math.max(g.rx, g.brx) + 3 || y < oy + g.top - 2 || y > oy + g.bottom + 1) return ''; if (Math.hypot(x - spot.x, y - spot.y) < 2.6) return 'spot'; if (y > oy + g.bottom - 3) return 'fuss'; if (y < oy + g.eyeY + 2) return 'kopf'; if (Math.abs(x - ox) > g.brx - 1) return 'seite'; return 'bauch'; };
  const TXT = Object.assign({fuss: ['Hihi, die Füße! *zappel*', 'Nicht die Zehen! 🤭', 'Zappel-zappel!', 'Kitzelig da unten!']}, MD.txt || {kopf: ['Kopf kraulen … mhhh 😌', 'Genau da! ✨', 'Prrrr … prrrr …'], bauch: ['Hihi, der Bauch! 😆', 'Das kitzelt!', 'Mehr Bauchkraulen!'], seite: ['Kuschelig 🥰', 'Schön warm …'], spot: ['🤣 DIE KITZELSTELLE! Hahaha!']});
  if (!TXT.fuss) TXT.fuss = ['Hihi, die Füße!'];
  const pos = e => { const r = cv.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return {x: (t.clientX - r.left) / r.width * 80, y: (t.clientY - r.top) / r.height * 64}; };
  const move = e => { if (C0.done) return; const q = pos(e), w = toW(q); const z = zoneOf(w.x, w.y); if (z && typeof psnd === 'function' && now() - (C0._snd || 0) > 1500) { C0._snd = now(); psnd('cuddle'); } if (C0.last && z) { const d = Math.hypot(q.x - C0.last.x, q.y - C0.last.y); if (d > .4) { C0.love = Math.min(100, C0.love + d * (z === 'spot' ? 1.4 : z === 'kopf' ? .9 : .75) * cudFeel(C0, z, d)); if (Math.random() < .25) C0.fx.push({x: q.x, y: q.y, t: 0, k: z === 'spot' ? 'ha' : (MD.fx || 'heart')}); if (z !== C0.zone) { C0.zone = z; C0.zoneT = now(); const m = $('#cudmsg'); if (m) m.innerHTML = pick(TXT[z]); if (z === 'spot' && !C0.found) { C0.found = true; C0.giggle = now(); sfx('fanfare'); if (m) m.innerHTML = `<b>LIEBLINGSSTELLE GEFUNDEN!</b> ${esc(p.name)} liebt es heute ${CUD_FAVN[fav.z]} 🥰`; if (!fav.found) { fav.found = true; save(); } } else sfx('pet'); } if (z === 'kopf') C0.purr = now(); if (z === 'fuss') C0.wiggle = now(); } }
    C0.last = q; e.preventDefault && e.cancelable && e.preventDefault(); };
  const up = () => { C0.last = null; };
  cv.addEventListener('touchstart', e => { C0.last = pos(e); }, {passive: true}); cv.addEventListener('touchmove', move, {passive: false}); cv.addEventListener('touchend', up);
  cv.addEventListener('mousedown', e => { C0.last = pos(e); }); cv.addEventListener('mousemove', e => { if (e.buttons) move(e); });
  { const upW = () => { if (!cv.isConnected) { window.removeEventListener('mouseup', upW); return; } up(); }; window.addEventListener('mouseup', upW); }   // v3.322: meldet sich ab, sobald das Kuschel-Fenster zu ist (vorher blieb pro Kuscheln ein Listener hängen)
  const finish = () => { C0.done = true; if (p.cudDay !== dkey()) { p.cudDay = dkey(); p.cudN = 0; p.cudModes = []; } p.cudN = (p.cudN || 0) + 1; const first = !(p.cudModes || (p.cudModes = [])).includes(mid); if (first) p.cudModes.push(mid); const rew = true;
    const L = cudLevel(C0); const kk = upgUse('kuschelkissen') ? 1.5 : 1; const fun = Math.round(L.fun * MD.fun * kk), bond = Math.max(1, Math.round((L.bond + (C0.found ? 2 : 0)) * MD.bond * kk)) + (first ? 1 : 0); const hr = new Date().getHours(), en = MD.en > 0 && (hr >= 18 || hr < 5) ? MD.en + (MD.eve || 0) : MD.en;
    p.st.fun = clamp(p.st.fun + fun, 0, 100); if (en) p.st.energy = clamp((p.st.energy || 0) + en, 0, 100); if (rew) { careXP(L.lv >= 4 ? 3 : 2); addBond(bond); } if (S.hard[dkey()]) markMini('m4');
    S.stats.cuddleBest = Math.max(S.stats.cuddleBest || 0, L.lv); S.stats.cuddleLegend = (S.stats.cuddleLegend || 0) + (L.lv === 5 ? 1 : 0); track('pet', {cuddle: 1, level: L.lv, name: L.n, mode: mid});
    const m = $('#cudmsg'); if (m) m.innerHTML = `<b>${L.n}!</b> ${'♥'.repeat(L.lv)}<br>Laune +${fun} · Bindung +${bond}${en ? ` · Energie ${en > 0 ? '+' : ''}${en}` : ''}${C0.found ? ' · Kitzelstelle gefunden!' : ''}<br><small>${L.say}</small><br><small>${MD.done}${first ? ' · Neuer Modus heute: +1 Bindung' : ''} · Runde ${p.cudN}/${CUD_MAX}${p.cudN >= CUD_MAX ? ' – jetzt ist es satt gekuschelt 💤' : ''}</small>`;
    sfx(L.lv >= 4 ? 'fanfare' : 'chest'); save(); if (L.lv === 5) for (let k = 0; k < 14; k++) C0.fx.push({x: 10 + Math.random() * 60, y: 10 + Math.random() * 44, t: -k, k: 'heart'});
    C0.mom = {k: (p.st.energy || 0) < 35 || mid === 'einkuscheln' ? 'schlaf' : pick(['kuss', 'sprung', 'kuss', 'schlaf']), t0: now()}; { const mm = $('#cudmsg'); if (mm) mm.innerHTML = `<b>${{schlaf: esc(p.name) + ' schläft selig ein …', kuss: esc(p.name) + ' gibt dir ein Küsschen!', sprung: esc(p.name) + ' springt dir vor Freude entgegen!'}[C0.mom.k]}</b><br>` + mm.innerHTML; }
    anim = {type: C0.found || L.lv >= 4 ? 'laugh' : 'happy', t0: now(), idle: true}; setTimeout(() => { if (_cud === C0) { closeModal(); renderView(); } }, 4200); };
  const draw = () => {
    if (C0.stop || !cv.isConnected) return; const t = now(); const f = Math.floor(t / 120); const old = LCD_MODE; LCD_MODE = false;
    drawBG(ctx, S.settings.bg, f, false); ctx.fillStyle = MD.tint || 'rgba(255,200,230,.25)'; ctx.fillRect(0, 0, 80, 64);
    const gig = C0.giggle && t - C0.giggle < 2500; const purr = t - C0.purr < 400; let dx = 0, dy = 0, rot = 0;
    if (gig) { dx = Math.round(Math.sin(t / 40)); rot = Math.sin(t / 90) * .12; } else if (purr) dx = Math.round(Math.sin(t / 60) * .6); else dy = Math.round(Math.sin(t / 500));
    const wig = C0.wiggle && t - C0.wiggle < 600; if (wig && !gig) { dx = Math.round(Math.sin(t / 30) * 1.2); rot = Math.sin(t / 50) * .06; }
    const mo = C0.mom, mt = mo ? (t - mo.t0) / 1000 : 0; let zk = ZK, jy = 0; if (mo && mo.k === 'sprung') { const e = Math.min(1, mt / .5); jy = -Math.sin(Math.min(1, mt / .7) * Math.PI) * 6; zk = ZK * (1 + .35 * e); }
    let mood = gig ? 'happy' : C0.zone && t - C0.zoneT < 1500 ? (MD.mood || (C0.zone === 'kopf' ? 'sleep' : 'happy')) : C0.done ? 'happy' : 'idle'; if (mo && mo.k === 'schlaf' && mt > .6) mood = 'sleep';
    const cy = cy0; ctx.save(); ctx.translate(40, 34); ctx.scale(zk, zk); ctx.translate(-ox, -cy0 + jy); ctx.save(); ctx.translate(ox + dx, cy + dy); ctx.rotate(rot);
    drawPetCached(ctx, p.line, p.stage, {mood, shiny: p.shiny, blink: false, frame: f, squash: purr && f % 4 < 2 ? 1 : 0, armsUp: gig || C0.done, step: false, look: p.look}, p.equip, 0, oy - cy); ctx.restore();
    if (C0.love > 30) for (const sg of [-1, 1]) { P(ctx, ox + sg * (g.eyeX + 2), oy + g.eyeY + 3, '#ff6a9a'); P(ctx, ox + sg * (g.eyeX + 3), oy + g.eyeY + 3, '#ff6a9a'); }
    if (purr && f % 6 < 3) stxt(ctx, '~', ox + g.rx + 2, oy + g.top + 2, '#ff8fc7');
    if (mo && mo.k === 'schlaf' && mt > .6 && f % 8 < 5) stxt(ctx, 'z', ox + g.rx + 1, oy + g.top - 1 - (f % 8), '#b9a8ff');
    if (C0.found && !C0.done && f % 10 < 6) drawMiniHeart(ctx, Math.round(spot.x - 2), Math.round(spot.y - 6));
    ctx.restore();
    if (mo && mo.k === 'kuss' && mt < 2.2) { const sc = Math.min(1, mt / .4); for (let i = 0; i < 3; i++) drawMiniHeart(ctx, 37 + Math.round(Math.sin(i * 2.1 + mt * 3) * 10 * sc), Math.round(30 - mt * 8 - i * 6)); if (mt > .3) stxt(ctx, 'MWAH!', 28, 8, '#ff3d6e'); }
    C0.fx = C0.fx.filter(o => (o.t += 1) < 26); C0.fx.forEach(o => { const yy = o.y - o.t * .6; if (o.k === 'heart') drawMiniHeart(ctx, Math.round(o.x - 2), Math.round(yy)); else if (o.k === 'z') { const zx = Math.round(o.x), zy = Math.round(yy); [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]].forEach(([a, b]) => P(ctx, zx + a, zy + b, '#b9a8ff')); } else stxt(ctx, o.k === 'star' ? '+' : '!', Math.round(o.x), Math.round(yy), '#ffcf3f'); });
    if (C0.done) for (let i = 0; i < 6; i++) drawMiniHeart(ctx, (i * 13 + 4) % 76, Math.round((t / 30 + i * 11) % 64));
    LCD_MODE = old;
    const pc = Math.round(C0.love); const bar = $('#cudbar'), pt = $('#cudpct'); if (bar) bar.style.width = pc + '%'; if (pt) pt.textContent = pc + ' %';
    if (!C0.done && C0.love >= 100) finish();
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

// Training: drei Übungen mit Rhythmus-Leiste – im richtigen Moment tippen!
const EXERCISES = {
  hantel: {n: 'Hanteln', ic: '', spr: 'dumbbell', c: ['#5a5a6a', '#2a2a3a'], d: 'Tippe, wenn der Zeiger im grünen Feld ist – dein Pixelmonster stemmt die Hantel.'},
  seil: {n: 'Seilspringen', ic: '', spr: 'yoyo', c: ['#c0392b', '#ffcf3f'], d: 'Tippe, wenn das Seil unten ist – sonst stolpert es!'},
  yoga: {n: 'Yoga', ic: '', spr: 'moon', c: ['#9b6bff', '#ffe14f'], d: 'Halte den Knopf gedrückt, während der Kreis wächst – loslassen, wenn er schrumpft. Ruhig atmen …'},
};
let _tr = null;
function trainModal() {
  const p = S.pet; if (!needAlive() || asleepBlock()) return;
  if (p.st.energy < 15) return toast('Zu müde zum Trainieren. Erst ausruhen!');
  openModal('Training 💪', `<p class="hint" style="margin-top:0">Wähle eine Übung. Training senkt das Gewicht, stärkt die Disziplin und macht hungrig.</p>
    <div class="exgrid">${Object.entries(EXERCISES).map(([id, e]) => `<button class="exbtn" data-ex="${id}"><span>${ic(e.spr, e.c, 34)}</span><b>${e.n}</b><small>${e.d}</small></button>`).join('')}</div>`, () => { if (_tr) _tr.stop = true; _tr = null; });
  document.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => trainRun(b.dataset.ex));
}
function trainRun(ex) {
  const p = S.pet; const E = EXERCISES[ex]; const REPS = ex === 'yoga' ? 4 : 8;
  const body = openModal(`${E.ic} ${E.n}`, `<div class="trstage"><canvas id="trcv2" width="80" height="56"></canvas></div>
    ${ex === 'yoga' ? '' : '<div class="rbar"><i class="rzone" id="rzone"></i><i class="rptr" id="rptr"></i></div>'}
    <div class="trmsg" id="trm2">${E.d}</div><button class="btn pri bigbtn mt" id="trtap">${ex === 'yoga' ? 'GEDRÜCKT HALTEN' : 'JETZT!'}</button><p class="hint center" id="trcount">Wiederholung 0 von ${REPS}</p>`, () => { if (_tr) _tr.stop = true; _tr = null; });
  const cv = $('#trcv2', body); const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const g = speciesGeo(p.stage, p.line);
  const T = _tr = {ex, good: 0, miss: 0, rep: 0, ptr: 0, dir: 1, zone: [.4, .6], speed: .012, act: 0, actOk: true, hold: false, breath: 0, inhale: true, stop: false, done: false};
  const msg = h => { const m = $('#trm2'); if (m) m.innerHTML = h; };
  const count = () => { const c = $('#trcount'); if (c) c.innerHTML = `<span class="trpips">${Array.from({length: REPS}, (_, i) => `<i class="${i < T.rep ? (T.hist && T.hist[i] ? 'ok' : 'no') : ''}"></i>`).join('')}</span>Wiederholung ${Math.min(T.rep, REPS)} von ${REPS}${T.good ? ` · davon ${T.good} perfekt` : ''}`; };
  const newZone = () => { const w = Math.max(.12, .22 - T.rep * .012); const a = rnd(.1, .9 - w); T.zone = [a, a + w]; const z = $('#rzone'); if (z) { z.style.left = a * 100 + '%'; z.style.width = w * 100 + '%'; } };
  if (ex !== 'yoga') newZone();
  const rep = ok => { (T.hist = T.hist || []).push(ok); T.rep++; if (ok) T.good++; else T.miss++; T.act = now(); T.actOk = ok; sfx(ok ? 'ok' : 'no'); msg(ok ? pick(['💪 Perfekt!', '🔥 Stark!', '✨ Saubere Wiederholung!', '😤 Weiter so!']) : pick(['😵 Daneben!', '🙈 Hoppla …', '😅 Nochmal!'])); count(); if (ex !== 'yoga') newZone(); T.speed = Math.min(.03, T.speed + .0015); if (T.rep >= REPS) finish(); };
  const tapBtn = $('#trtap', body);
  if (ex === 'yoga') {
    const down = e => { e.preventDefault(); T.hold = true; }, upH = () => { T.hold = false; };
    tapBtn.addEventListener('pointerdown', down); tapBtn.addEventListener('pointerup', upH); tapBtn.addEventListener('pointerleave', upH);
  } else tapBtn.onclick = () => { if (T.done || now() - T.act < 250) return; const inZone = T.ptr >= T.zone[0] && T.ptr <= T.zone[1]; if (ex === 'seil') { const ph = (T.ptr * 4) % 1; rep(inZone); void ph; } else rep(inZone); };
  const finish = () => { T.done = true; const perfect = T.good; p.st.energy = clamp(p.st.energy - (upgUse('trainingsmatte') ? 8 : 12), 0, 100); p.st.hunger = clamp(p.st.hunger - 6, 0, 100); p.weight = Math.max(baseWeight(p.stage) - 2, p.weight - 1);
    p.st.discipline = clamp(p.st.discipline + 2 + Math.floor(perfect / 2), 0, 100); if (p.trainDay !== dkey()) { p.trainDay = dkey(); p.trainN = 0; } const xp = p.trainN++ < 3 ? playXP(3 + Math.floor(perfect / 2)) : 0; if (perfect >= REPS - 1) p.traits.fit = (p.traits.fit || 0) + 3; addBond(1);
    track('train', {ex, good: perfect, reps: REPS}); save(); sfx(perfect >= REPS - 1 ? 'fanfare' : 'chest');
    msg(`🏅 <b>${E.n} geschafft!</b> ${perfect} von ${REPS} perfekt · Disziplin +${2 + Math.floor(perfect / 2)}${xp ? ` · +${xp} XP` : ''}${perfect >= REPS - 1 ? ' · Stärke +3 💪' : ''}`); tapBtn.textContent = 'Fertig'; tapBtn.onclick = () => { closeModal(); anim = {type: 'train', t0: now()}; renderView(); };
  };
  const draw = () => {
    if (T.stop || !cv.isConnected) return; const t = now(), f = Math.floor(t / 120); const old = LCD_MODE; LCD_MODE = false;
    // Fitnessraum
    R(ctx, 0, 0, 80, 56, '#ffe8c8'); for (let x = 0; x < 80; x += 8) R(ctx, x, 0, 4, 40, '#ffdcb0'); R(ctx, 0, 40, 80, 16, '#c98a54'); for (let x = 0; x < 80; x += 10) R(ctx, x, 40, 1, 16, '#a86a3a'); R(ctx, 18, 46, 44, 4, '#5a8adf'); R(ctx, 18, 46, 44, 1, '#7aa8ff');
    R(ctx, 4, 8, 14, 10, '#ffffff'); R(ctx, 5, 9, 12, 8, '#3fa9ff'); stxt(ctx, '+', 9, 11, '#ffffff'); R(ctx, 64, 10, 10, 14, '#c0392b'); R(ctx, 66, 8, 6, 2, '#1a1030');
    const sinceA = t - T.act; let dy = 0, armsUp = false, mood = 'idle', squash = 0, rot = 0;
    if (ex === 'hantel') { const lift = sinceA < 500 && T.actOk; armsUp = lift || (f % 10 < 1); mood = lift ? 'happy' : T.act && !T.actOk && sinceA < 600 ? 'sad' : 'idle'; squash = lift && sinceA < 150 ? 1 : 0; }
    if (ex === 'seil') { const jump = sinceA < 450 && T.actOk; dy = jump ? -Math.round(Math.sin(sinceA / 450 * Math.PI) * 8) : 0; mood = T.act && !T.actOk && sinceA < 600 ? 'sad' : 'happy'; if (T.act && !T.actOk && sinceA < 600) rot = .4; }
    if (ex === 'yoga') { mood = 'sleep'; armsUp = T.hold; dy = -Math.round(T.breath * 3); }
    const ox = 40, oy = 47 - g.bottom + dy; const cy = oy + (g.top + g.bottom) / 2; const top = Math.max(1, oy + g.top); const oyy = oy + (top - (oy + g.top));
    ctx.save(); ctx.translate(ox, cy + (oyy - oy)); ctx.rotate(rot); drawPetCached(ctx, p.line, p.stage, {mood, shiny: p.shiny, blink: false, frame: f, squash, armsUp, step: false, look: p.look}, {head: p.equip.head, face: p.equip.face, neck: p.equip.neck}, 0, oy - cy); ctx.restore();
    if (ex === 'hantel') { const hy = (armsUp ? oyy + g.top - 3 : oyy + g.armY + 2); const hw = Math.max(g.brx, g.rx) + 6; R(ctx, ox - hw, hy, hw * 2, 1, '#5a5a6a'); for (const sg of [-1, 1]) { R(ctx, ox + sg * hw - (sg < 0 ? 2 : 0), hy - 3, 3, 7, '#2a2a3a'); R(ctx, ox + sg * hw - (sg < 0 ? 2 : 0), hy - 3, 3, 1, '#6a6a80'); } }
    if (ex === 'seil') { const ph = (t / 700) % 1; const hw = Math.max(g.brx, g.rx) + 8; const ry = oyy + g.armY; const below = ph < .5; const ay = below ? 47 + Math.round(Math.sin(ph * 2 * Math.PI) * 2) : oyy + g.top - 4 - Math.round(Math.sin((ph - .5) * 2 * Math.PI) * 3);
      for (let i = 0; i <= 60; i++) { const u = i / 60; const x = ox - hw + u * hw * 2; const y = ry + (ay - ry) * Math.sin(u * Math.PI); P(ctx, x, y, '#c0392b'); P(ctx, x, y + 1, '#8a1a2a'); } for (const sg of [-1, 1]) { R(ctx, ox + sg * hw - 1, ry - 1, 3, 4, '#ffcf3f'); R(ctx, ox + sg * hw - 1, ry - 1, 3, 1, '#1a1030'); } T.ptr = below ? .5 + (.5 - Math.abs(ph - .25) * 2) * .0 : 0; T.zone = [.3, .7]; T.ptr = below && ph > .15 && ph < .35 ? .5 : 0; }
    if (ex === 'yoga') { T.breath = clamp(T.breath + (T.hold ? .012 : -.012), 0, 1); const R0 = 4 + T.breath * 10; for (let a = 0; a < Math.PI * 2; a += .15) P(ctx, 66 + Math.cos(a) * R0 / 2, 16 + Math.sin(a) * R0 / 2, T.inhale ? '#58d26b' : '#3fa9ff');
      if (T.inhale && T.breath >= .98) { T.inhale = false; sfx('sel'); msg('Und jetzt langsam loslassen … ausatmen 🌬️'); } if (!T.inhale && T.breath <= .02) { T.inhale = true; rep(true); if (!T.done) msg('Einatmen … gedrückt halten 🌿'); } }
    if (T.act && sinceA < 600) stxt(ctx, T.actOk ? '+' : 'x', ox + g.rx + 3, oyy + g.top - 2 - Math.round(sinceA / 80), T.actOk ? '#58d26b' : '#ff3d3d');
    if (T.done) for (let i = 0; i < 12; i++) P(ctx, (i * 29 + 5) % 80, ((t / 25) * (1 + i % 3) + i * 9) % 56, ['#ffcf3f', '#ff5ca8', '#58d26b'][i % 3]);
    LCD_MODE = old;
    if (ex === 'hantel' && !T.done) { T.ptr += T.speed * T.dir; if (T.ptr > 1) { T.ptr = 1; T.dir = -1; } if (T.ptr < 0) { T.ptr = 0; T.dir = 1; } const pt = $('#rptr'); if (pt) pt.style.left = (T.ptr * 100) + '%'; }
    if (ex === 'seil' && !T.done) { const pt = $('#rptr'); const ph = (t / 700) % 1; if (pt) pt.style.left = (ph * 100) + '%'; const z = $('#rzone'); if (z) { z.style.left = '15%'; z.style.width = '20%'; } }
    requestAnimationFrame(draw);
  };
  if (ex === 'seil') { tapBtn.onclick = () => { if (T.done || now() - T.act < 300) return; const ph = (now() / 700) % 1; rep(ph > .13 && ph < .37); }; }
  count(); requestAnimationFrame(draw);
}

FAQ.push(['Wie oft kann ich kuscheln und was sind die Modi?', 'Pro Tag sind 5 Kuschel-Runden möglich – danach ist dein Pixelmonster satt gekuschelt und möchte bis morgen Ruhe. Es gibt 4 Modi: Streicheln (ausgewogen, Tagesform erraten), Kraulen (sanft am Kopf, viel Bindung), Spielerisch (Bauch kitzeln, viel Laune, kostet Energie) und Einkuscheln (ruhig an der Seite, gibt Energie – abends besonders viel). Ein Modus, den du heute zum ersten Mal nutzt, gibt +1 Bindung extra.']);
