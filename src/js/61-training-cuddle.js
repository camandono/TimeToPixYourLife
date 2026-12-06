/* ================= ERZIEHEN: BENIMM-MOMENTE (v3.92) & KAMPFSCHULE (v3.355, 61-kampfschule.js) ================= */
// --- Alltag (v3.357, Andi): EIN Moment pro Woche an einem zufälligen Tag – ganz nebenbei. Jeder Moment hat drei eigene Antworten. ---
/* v3.354 (Sammelauftrag A1): Momente für Erwachsene – augenzwinkernd, strikt jugendfrei.
   v3.357 (Andi: „Auswahlmöglichkeiten undurchdacht“): statt der fünf gleichen Knöpfe (Loben, Ermahnen …) drei Antworten, die zur Szene passen,
   je mit eigener Reaktion. g = schöner Moment (Szene fröhlich), o[].ok = die gute Antwort, why = Erklärung danach. */
const MANNERS = [
  {id: 'kalender', spr: 'clock', g: 0, t: '{n} antwortet auf jede Bitte mit „Laut meinem Kalender passt mir das nicht“.', o: [{t: 'Freundlich, aber klar: Die Ausrede zieht nicht.', ok: 1, r: '{n} seufzt, klappt den Kalender zu und hilft doch.'}, {t: 'Du trägst ihm einen Termin ein: „Jetzt helfen“.', ok: 0, r: '{n} verschiebt den Termin auf nächstes Jahr.'}, {t: 'Du nickst und machst es selbst.', ok: 0, r: '{n} plant gleich noch drei Ausreden für morgen.'}], why: 'Grenzen setzen ist okay. Termine erfinden nicht.'},
  {id: 'wlan', spr: 'excl', g: 0, t: '{n} hat heimlich das WLAN-Passwort in „PixelmonIstDerBoss“ geändert.', o: [{t: 'Du änderst es zurück und erklärst, wer hier Admin ist.', ok: 1, r: '{n} schaut beeindruckt. Respekt vor der Technik!'}, {t: 'Du lobst die Hacker-Skills.', ok: 0, r: 'Das neue Passwort heißt jetzt „DuKommstHierNichtRein“.'}, {t: 'Du lebst einfach ohne Internet.', ok: 0, r: 'Nach zehn Minuten hältst du es nicht mehr aus.'}], why: 'Respekt für die Technik, aber Admin bist immer noch du.'},
  {id: 'pflanze', spr: 'carrot', g: 1, t: '{n} hat zum ersten Mal ohne Erinnerung die Pflanze gegossen.', o: [{t: 'Ein großes Lob – und der Pflanze auch.', ok: 1, r: '{n} strahlt und gießt gleich noch den Kaktus.'}, {t: 'Du sagst nichts, ist ja selbstverständlich.', ok: 0, r: '{n} vergisst es nächste Woche prompt wieder.'}, {t: 'Du erklärst, dass es eigentlich zu viel Wasser war.', ok: 0, r: '{n} lässt die Gießkanne ab jetzt lieber stehen.'}], why: 'Erwachsensein beginnt bei Zimmerpflanzen. Unbedingt loben.'},
  {id: 'kissen2', spr: 'chair', g: 0, t: '{n} sortiert seit 40 Minuten die Sofakissen um, statt aufzuräumen.', o: [{t: 'Du gibst ihm eine kleine, echte Aufgabe: „Erst die Tassen.“', ok: 1, r: 'Drei Tassen später ist {n} richtig in Fahrt.'}, {t: 'Du hilfst beim Kissen-Sortieren.', ok: 0, r: 'Jetzt seid ihr zu zweit am Aufschieben.'}, {t: 'Du schimpfst über die Unordnung.', ok: 0, r: '{n} baut aus den Kissen eine Festung und versteckt sich.'}], why: 'Klassisches Aufschieben. Eine kleine echte Aufgabe hilft mehr als Schimpfen.'},
  {id: 'kuehlschrank', spr: 'burger', g: 0, t: '{n} sitzt vor dem Kühlschrank und wartet, dass er sich von selbst füllt.', o: [{t: 'Du setzt dich dazu und schreibst mit ihm einen Einkaufszettel.', ok: 1, r: '{n} kritzelt fröhlich „Pizza“ und „Gemüse (vielleicht)“ drauf.'}, {t: 'Du erklärst, wie Kühlschränke funktionieren.', ok: 0, r: '{n} wartet trotzdem weiter. Man weiß ja nie.'}, {t: 'Du bestellst Essen.', ok: 0, r: 'Lecker, aber morgen sitzt es wieder da.'}], why: 'Montag. Kennen wir alle. Trösten und gemeinsam planen hilft.'},
  {id: 'reden', spr: 'heart', g: 0, t: '{n} hat die Nachricht „Wir müssen reden“ bekommen und versteckt sich unter der Decke.', o: [{t: 'Du setzt dich dazu und sagst, dass es bestimmt nur halb so wild ist.', ok: 1, r: 'Es ging nur um den Abwasch. {n} atmet auf.'}, {t: 'Du ziehst die Decke weg: „Stell dich nicht so an.“', ok: 0, r: '{n} zieht sich eine zweite Decke drüber.'}, {t: 'Du antwortest einfach mit einem Daumen-hoch.', ok: 0, r: 'Jetzt wollen ALLE mit ihm reden.'}], why: 'Meistens geht es nur um den Abwasch. Trotzdem: erst trösten.'},
  {id: 'gruppenchat', spr: 'people', g: 0, t: '{n} schickt um 23 Uhr 14 Sprachnachrichten in den Familien-Chat.', o: [{t: 'Du stellst das Handy stumm und reagierst nicht.', ok: 1, r: 'Ohne Publikum hört {n} nach der 15. auf.'}, {t: 'Du antwortest mit einer 20-Minuten-Sprachnachricht.', ok: 0, r: 'Der Chat explodiert. Oma ist auch wach.'}, {t: 'Du schickst ein Herzchen.', ok: 0, r: 'Jetzt kommen noch 14 Nachrichten als Dank.'}], why: 'Wer dafür Aufmerksamkeit bekommt, schickt morgen 28. Freundlich ignorieren.'},
  {id: 'schublade', spr: 'bag', g: 1, t: '{n} hat die Krimskrams-Schublade aufgeräumt. Freiwillig.', o: [{t: 'Du feierst das mit einem kleinen Tänzchen.', ok: 1, r: '{n} räumt aus Übermut gleich noch die zweite auf.'}, {t: 'Du fragst, wo jetzt der Flaschenöffner ist.', ok: 0, r: '{n} weiß es auch nicht mehr. Die Freude ist dahin.'}, {t: 'Du kippst aus Versehen alles wieder aus.', ok: 0, r: '{n} starrt dich wortlos an.'}], why: 'Ein Wunder. So etwas muss man feiern, sonst passiert es nie wieder.'},
  {id: 'snooze', spr: 'moon', g: 0, t: '{n} drückt zum siebten Mal auf Schlummern.', o: [{t: 'Licht an, Lieblingslied an.', ok: 1, r: '{n} tanzt schlaftrunken ins Bad.'}, {t: 'Du hältst eine Rede über Schlafhygiene.', ok: 0, r: '{n} ist bei Punkt drei wieder eingeschlafen.'}, {t: 'Du drückst einfach mit auf Schlummern.', ok: 0, r: 'Ihr wacht beide zum Mittagessen auf.'}], why: 'Ablenken mit etwas Schönem wirkt besser als jede Predigt.'},
  {id: 'ausrede', spr: 'book', g: 0, t: '{n} sagt, es kann heute nicht helfen, es ist „mental schon im Wochenende“.', o: [{t: 'Du sagst ruhig: „Körperlich bist du aber noch hier.“', ok: 1, r: '{n} lacht und packt mit an.'}, {t: 'Du schickst es schon mal ins Wochenende.', ok: 0, r: 'Jetzt ist es auch nächste Woche mental im Wochenende.'}, {t: 'Du jammerst, dass du auch müde bist.', ok: 0, r: 'Ihr liegt beide auf dem Sofa. Nichts passiert.'}], why: 'Kreative Ausrede, aber ruhig und klar dranbleiben.'},
  {id: 'pfand', spr: 'coin', g: 1, t: '{n} hat endlich die Pfandflaschen weggebracht. Alle 63.', o: [{t: 'Du lobst den neuen Sparplan.', ok: 1, r: '{n} rechnet stolz vor: 15 Münzen und 12 Cent!'}, {t: 'Du fragst, warum das so lange gedauert hat.', ok: 0, r: '{n} sammelt ab jetzt wieder heimlich unter der Spüle.'}, {t: 'Du sagst nichts.', ok: 0, r: '{n} stellt die leere Tasche demonstrativ vor dich.'}], why: 'Das ist praktisch ein Sparplan. Loben!'},
  {id: 'steuer', spr: 'book', g: 0, t: '{n} hat den Brief vom Amt gesehen und starrt seitdem die Wand an.', o: [{t: 'Du setzt dich dazu: „Wir machen das Schritt für Schritt.“', ok: 1, r: 'Nach einer Tasse Tee ist der Brief nur noch halb so gruselig.'}, {t: 'Du sagst, das ist doch ganz einfach.', ok: 0, r: '{n} versteckt den Brief im Gefrierfach.'}, {t: 'Du legst den Brief ungeöffnet in eine Schublade.', ok: 0, r: 'Die Schublade wird immer voller. Und gruseliger.'}], why: 'Papierkram macht allen Angst. Erst trösten, dann gemeinsam anfangen.'},
  {id: 'paket', spr: 'house', g: 0, t: '{n} rennt bei jedem Motorgeräusch zur Tür, weil vielleicht ein Paket kommt.', o: [{t: 'Du machst einfach weiter und lässt es rennen.', ok: 1, r: 'Nach dem fünften Fehlalarm gibt {n} auf und spielt.'}, {t: 'Du rennst jedes Mal mit.', ok: 0, r: 'Jetzt rennt ihr beide. Der Nachbar winkt verwirrt.'}, {t: 'Du schimpfst über das Gerenne.', ok: 0, r: '{n} rennt jetzt nur noch leiser.'}], why: 'Vorfreude ist schön, aber Aufmerksamkeit dafür macht es nur hibbeliger.'},
  {id: 'pizza', spr: 'burger', g: 0, t: '{n} bestellt Pizza auf deinen Namen. Mit extra Käse.', o: [{t: 'Du sagst ein klares Nein und stornierst.', ok: 1, r: '{n} schmollt kurz und isst dann brav die Reste von gestern.'}, {t: 'Du lobst den guten Geschmack.', ok: 0, r: 'Morgen kommen drei Pizzen.'}, {t: 'Du isst die Pizza einfach mit.', ok: 0, r: 'Lecker. Aber nächste Woche kommt Sushi.'}], why: 'Geschmack hat es. Ein klares Nein trotzdem.'},
  {id: 'socke', spr: 'sponge', g: 1, t: '{n} hat eine verschollene Socke wiedergefunden. Das Paar ist komplett.', o: [{t: 'Du rufst einen Feiertag aus.', ok: 1, r: '{n} trägt die Socke wie einen Pokal herum.'}, {t: 'Du sagst: „Ist doch nur eine Socke.“', ok: 0, r: '{n} versteckt sie wieder. Aus Protest.'}, {t: 'Du wirfst beide versehentlich weg.', ok: 0, r: 'Das Drama ist unbeschreiblich.'}], why: 'Historischer Moment. Lob ist Pflicht.'},
  {id: 'smalltalk', spr: 'people', g: 1, t: '{n} hat beim Nachbarn höflich Smalltalk übers Wetter gemacht. Zwei volle Minuten.', o: [{t: 'Du lobst es für die soziale Höchstleistung.', ok: 1, r: '{n} plant schon das nächste Gespräch: über Regen.'}, {t: 'Du fragst, warum es nicht länger war.', ok: 0, r: '{n} versteckt sich ab jetzt im Treppenhaus.'}, {t: 'Du erzählst, wie peinlich dein letzter Smalltalk war.', ok: 0, r: 'Ihr seid jetzt beide verunsichert.'}], why: 'Soziale Höchstleistung. Gebührend loben.'},
  {id: 'fernbedienung', spr: 'lamp', g: 0, t: '{n} hat die Fernbedienung versteckt, damit keiner den Sender wechselt.', o: [{t: 'Du schlägst ein Spiel vor, bei dem man sie suchen muss.', ok: 1, r: '{n} ruft „heiß, heißer!“ und rückt sie freiwillig raus.'}, {t: 'Du durchsuchst schimpfend die Wohnung.', ok: 0, r: 'Die Fernbedienung bleibt verschollen. Für immer.'}, {t: 'Du kaufst eine neue.', ok: 0, r: '{n} versteckt jetzt beide.'}], why: 'Ein Spiel anbieten lenkt um, dann kommt die Fernbedienung von allein wieder.'},
  {id: 'diaet', spr: 'carrot', g: 0, t: '{n} wollte ab Montag gesund essen. Es ist Montag, 10:15 Uhr, und der Keks ist weg.', o: [{t: 'Du sagst: „Ein Keks ist kein Weltuntergang.“', ok: 1, r: '{n} isst erleichtert einen Apfel zum Mittag.'}, {t: 'Du hältst einen Vortrag über Zucker.', ok: 0, r: '{n} isst aus Trotz noch zwei Kekse.'}, {t: 'Du isst auch einen Keks.', ok: 0, r: 'Die Dose ist leer. Ab nächstem Montag dann.'}], why: 'Vorsätze sind schwer. Trösten statt Schimpfen, morgen ist auch ein Tag.'},
  {id: 'meeting', spr: 'clock', g: 0, t: '{n} macht in deinem Video-Call Grimassen im Hintergrund.', o: [{t: 'Du ignorierst es und machst ernst weiter.', ok: 1, r: 'Ohne Lacher wird es {n} schnell langweilig.'}, {t: 'Du lachst laut los.', ok: 0, r: 'Jetzt grimassieren auch deine Kollegen.'}, {t: 'Du schimpfst mitten im Meeting.', ok: 0, r: 'Dein Chef fragt, mit wem du redest.'}], why: 'Es will Publikum. Ohne Reaktion wird es schnell langweilig.'},
  {id: 'geburtstag', spr: 'heart', g: 1, t: '{n} hat an Omas Geburtstag gedacht. Ohne Erinnerung im Handy.', o: [{t: 'Du lobst es überschwänglich.', ok: 1, r: 'Oma ist gerührt, {n} auch.'}, {t: 'Du fragst, ob es ein Geschenk hat.', ok: 0, r: 'Hat es nicht. Die Stimmung ist dahin.'}, {t: 'Du gibst zu, dass du es vergessen hättest.', ok: 0, r: '{n} schaut dich enttäuscht an.'}], why: 'Das schaffen nicht mal alle Erwachsenen. Riesen-Lob!'},
  {id: 'abwasch', spr: 'sponge', g: 0, t: '{n} lässt den Topf „nur kurz einweichen“. Seit drei Tagen.', o: [{t: 'Du sagst freundlich, aber deutlich: „Heute noch.“', ok: 1, r: '{n} schrubbt. Darunter kommt sogar wieder Metall zum Vorschein.'}, {t: 'Du weichst ihn noch einen Tag länger ein.', ok: 0, r: 'Im Topf wächst jetzt etwas. Es winkt.'}, {t: 'Du spülst ihn selbst ab.', ok: 0, r: '{n} lernt: Einweichen funktioniert!'}], why: 'Einweichen ist keine Lebenseinstellung. Freundlich, aber deutlich.'},
  {id: 'sport', spr: 'trophy', g: 1, t: '{n} war beim Sport, obwohl es draußen regnet.', o: [{t: 'Du lobst die Disziplin wie bei einem Profi.', ok: 1, r: '{n} lässt seine Muskeln spielen. Beide.'}, {t: 'Du fragst, warum es so nass ist.', ok: 0, r: '{n} geht nächstes Mal lieber nicht.'}, {t: 'Du sagst, bei Regen hätte es auch zuhause bleiben können.', ok: 0, r: '{n} nimmt das Angebot dankend an. Für immer.'}], why: 'Disziplin wie ein Profi. Genau das verdient Lob.'},
  {id: 'verloren2', spr: 'trophy', g: 0, t: '{n} hat beim Spieleabend verloren und behauptet, die Würfel sind kaputt.', o: [{t: 'Du tröstest es und bietest eine Revanche an.', ok: 1, r: 'In der Revanche gewinnt {n}. Die Würfel sind plötzlich wieder heil.'}, {t: 'Du sagst, dass es einfach schlecht gespielt hat.', ok: 0, r: '{n} versteckt alle Würfel im Haus.'}, {t: 'Du schenkst ihm den Sieg.', ok: 0, r: '{n} glaubt jetzt, es sei unschlagbar.'}], why: 'Verlieren tut weh. Erst trösten, dann eine Revanche anbieten.'},
  {id: 'update', spr: 'lamp', g: 0, t: '{n} will ein Update installieren. Mitten im Film.', o: [{t: 'Du reichst ihm das Popcorn und sagst: „Nach dem Abspann.“', ok: 1, r: '{n} ist abgelenkt und schaut gebannt mit.'}, {t: 'Du lässt es machen.', ok: 0, r: 'Noch 2 Stunden und 47 Minuten. Der Film ist vorbei.'}, {t: 'Du ziehst den Stecker.', ok: 0, r: 'Jetzt startet das Gerät gar nicht mehr.'}], why: 'Später erinnern und erst mal Popcorn reichen.'},
];
const mnWeek = (k = dkey()) => kAdd(k, -((new Date(k + 'T12:00').getDay() + 6) % 7));   // Montag der Woche
function mnHash(str) { let h = 7; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
/* Moment der Woche: fester Tag (Mo–So) und fester Moment je Woche und Pixelmon; die letzten 8 kommen nicht gleich wieder. */
function mannersWeek(p) {
  const wk = mnWeek(); let M = p.manners;
  if (!M || typeof M !== 'object' || M.wk !== wk) {
    const old = M && typeof M === 'object' ? M : {}, recent = Array.isArray(old.recent) ? old.recent.slice(-8) : [], h = mnHash(wk + (p.id || p.name || ''));
    const pool = MANNERS.filter(m => !recent.includes(m.id)), L = pool.length ? pool : MANNERS, m = L[h % L.length];
    M = p.manners = {wk, id: m.id, day: kAdd(wk, (h >>> 5) % 7), res: null, live: null, liveAt: 0, ok: old.ok || 0, total: old.total || 0, recent: recent.concat(m.id)};
  }
  if (M.live && M.live !== M.id) M.live = null;
  return MANNERS.find(m => m.id === M.id) || MANNERS[0];
}
const mannersDue = p => { const M = p.manners; return !!M && !M.res && dkey() >= M.day; };
function mnOpts(m, wk) { const h = mnHash(wk + m.id); const o = m.o.map((x, i) => Object.assign({i}, x)); for (let i = o.length - 1; i > 0; i--) { const j = (h >>> i) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; }
function mannersHtml() {
  const p = S.pet, m = mannersWeek(p), M = p.manners, nm = esc(p.name || 'Dein Pixelmonster'), due = mannersDue(p), res = M.res;
  const head = `<div class="mnhead"><b class="px">ALLTAG</b><span class="mnwk">einmal pro Woche</span></div>`;
  if (!due && !res) return head + `<div class="mnwait">${ic('clock', ['#ffd23f', '#ff8a00', '#ffffff'], 32, 1)}<p>Diese Woche passiert noch etwas. Wann genau, weiß nur <b>${nm}</b>.</p></div>${mannersHist(p)}`;
  const scene = `<div class="mnscene"><canvas id="mncv" width="80" height="44"></canvas>${M.live && !res ? '<span class="mnlive">GERADE EBEN</span>' : ''}</div>`;
  if (res) { const o = m.o[res.i] || m.o[0], good = m.o.find(x => x.ok);
    return head + scene + `<div class="mnres ${res.ok ? 'ok' : 'no'}"><b>${res.ok ? 'Gut gemacht!' : 'Hmm, nicht ganz.'}</b><p>${esc(o.r.replace('{n}', p.name || 'Es'))}</p>${res.ok ? '' : `<p class="mnbetter">Besser wäre: ${esc(good.t)}</p>`}<small>${esc(m.why)}</small><small>${res.ok ? 'Disziplin +8 · +10 Münzen' : 'Disziplin +1'} · Nächste Woche wartet ein neuer Moment.</small></div>${mannersHist(p)}`; }
  return head + scene + `<div class="mncard"><span class="mnic">${ic(m.spr, ['#ffd23f', '#ff8a00', '#ffffff'], 40, 1)}</span><p>${esc(m.t).replace('{n}', `<b>${nm}</b>`)}</p></div>`
    + `<div class="mnopts mnopts3">${mnOpts(m, M.wk).map(o => `<button class="mnopt" data-mn="${m.id}|${o.i}">${esc(o.t)}</button>`).join('')}</div>${mannersHist(p)}`;
}
let _mnRaf = 0;
function mannersScene(cv, m, res) {
  cancelAnimationFrame(_mnRaf); if (!cv || !m) return; const p = S.pet, ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const good = !!m.g, t0 = now();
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
  const last = (S.events || []).filter(e => e.k === 'disc' && e.kind === 'manners').slice(-5).reverse().map(e => { const m = MANNERS.find(x => x.id === e.m); return m ? `<li class="${e.ok ? 'ok' : 'no'}">${e.ok ? '✓' : '✗'} ${esc(m.t.replace('{n}', p.name || 'Es'))}</li>` : ''; }).join('');
  return last ? `<div class="mnhist"><b class="px">LETZTE MOMENTE</b><ul class="mnlast">${last}</ul></div>` : '';
}
/* Moment auslösen: ab seinem Tag genau einmal, nur auf dem Pixel-Reiter, wach, ohne Fenster, nicht im Fokus/Pause/Ausflug */
function mannersLiveTick() {
  try {
    const p = S && S.pet; if (!p || p.dead || p.stage === 0 || p.sleeping || S.focus || S.petPause || S.trip || document.hidden || S.ui.tab !== 'pet' || document.getElementById('mod')) return;
    const m = mannersWeek(p), M = p.manners; if (!mannersDue(p) || M.live || M.liveAt) return;
    if (Math.random() > .25) return;
    M.live = m.id; M.liveAt = now(); anim = {type: m.g ? 'happy' : 'laugh', t0: now(), idle: true}; sfx('sel');
    toast(`${esc(m.t.replace('{n}', p.name || 'Dein Pixelmonster'))} <b>→ Dojo</b>`, 4200); save(); renderView();
  } catch (e) { logErr('mn:live', e); }
}
if (typeof setInterval === 'function') setInterval(mannersLiveTick, 60000);
function mannersAnswer(mid, i) {
  const p = S.pet, m = mannersWeek(p), M = p.manners; if (m.id !== mid || M.res || !mannersDue(p)) return; const o = m.o[+i]; if (!o) return;
  const ok = !!o.ok; M.res = {i: +i, ok}; M.total++; M.live = null; if (ok) M.ok++;
  if (ok) { p.st.discipline = clamp(p.st.discipline + 8, 0, 100); addCoins(10); careXP(1); sfx('ok'); anim = {type: 'happy', t0: now()}; } else { p.st.discipline = clamp(p.st.discipline + 1, 0, 100); sfx('no'); }
  track('disc', {kind: 'manners', m: mid, ok: ok ? 1 : 0}); save(); discRender();
}
function discMeter() { const p = S.pet, el = $('#discmeter'); if (!el || !p) return; const v = Math.round(p.st.discipline); el.innerHTML = `<span class="dmlbl"><b>DISZIPLIN</b><em>${v}/100</em></span><span class="dmseg">${Array.from({length: 10}, (_, i) => `<i class="${i < Math.round(v / 10) ? 'on' : ''} ${i >= 7 ? 'gold' : ''}"></i>`).join('')}</span><small>${v >= 75 ? '★ Ab 75: +10 % XP – aktiv!' : `Ab 75 gibt es +10 % XP · noch ${75 - v}`}</small>`; }
function discRender() {
  const box = $('#discbody'); if (!box) return; const tab = S.ui.discTab || 'tricks';
  document.querySelectorAll('[data-dtab]').forEach(b => b.classList.toggle('on', b.dataset.dtab === tab)); discMeter();
  if (tab === 'manners') { _ks = null; box.innerHTML = mannersHtml(); hydrate(box);
    { const p = S.pet, m = mannersWeek(p); mannersScene($('#mncv', box), m, p.manners.res); }
    box.querySelectorAll('[data-mn]').forEach(b => b.onclick = () => { const [m, i] = b.dataset.mn.split('|'); mannersAnswer(m, i); });
    return; }
  ksRender(box);
}
function discModal() {
  if (!needAlive()) return; const p = S.pet; atkState(p); mannersWeek(p); _kk = null;
  S.ui.discTab = p.manners && p.manners.live ? 'manners' : 'tricks'; /* v3.354 (A4): Kampfschule zuerst, wartender Alltags-Moment hat Vorrang */ /* v3.282: wartender Alltags-Moment zuerst */
  const body = openModal('Dojo', `   /* v3.357 (Andi): „Erziehen“ heißt jetzt Dojo */
    ${p.fakeCall ? `<div class="banner" style="background:#ffe8a8;margin:0 0 10px"><span class="duebic">${ic('excl', ['#ffd23f'], 26, 1)}</span><div class="grow"><b class="px" style="font-size:9px">ES QUENGELT!</b><br>Es ruft – aber eigentlich fehlt ihm nichts.</div><button class="btn sm bad" id="scold">Ermahnen</button></div>` : ''}
    <div class="discmeter" id="discmeter"></div>
    <div class="qgseg discseg"><button data-dtab="tricks">Attacken lernen</button><button data-dtab="manners">Alltag</button></div>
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

// Training (v3.359, Sammelauftrag B1 + Andi): Ausdauertraining. Hanteln und Seilspringen sind EIN Spiel, der Kraftzirkel:
// abwechselnd je zwei Hantel- und zwei Seil-Takte, Treffer in Folge bauen eine Combo auf, alle 5 Treffer wird es schneller. Dazu Yoga.
// Beides gibt einmal am Tag +1 Ausdauer (61-ausdauer.js). Alte Rekorde von Hanteln/Seil zählen für den Kraftzirkel (gleiche Statistik 'train').
const EXERCISES = {
  kraft: {n: 'Kraftzirkel', spr: 'dumbbell', c: ['#5a5a6a', '#2a2a3a'], d: 'Hantel: tippen, wenn der Zeiger im grünen Feld ist. Seil: tippen, wenn das Seil unten ist. Treffer in Folge machen es schneller.'},
  yoga: {n: 'Yoga', spr: 'moon', c: ['#9b6bff', '#ffe14f'], d: 'Halte den Knopf gedrückt, während der Kreis wächst, und lass los, wenn er schrumpft. Ruhig atmen.'},
};
const KZ_REPS = 12;
const kzMode = i => Math.floor(i / 2) % 2 ? 'seil' : 'hantel';
let _tr = null;
function trainModal() {
  const p = S.pet; if (!needAlive() || asleepBlock()) return;
  if (p.st.energy < 15) return toast('Zu müde zum Trainieren. Erst ausruhen!');
  openModal('Training', `${stamHtml()}<p class="hint" style="margin-top:8px">Wähle eine Übung. Training senkt das Gewicht, stärkt die Disziplin und macht hungrig. Einmal am Tag gibt es +1 Ausdauer.</p>
    <div class="exgrid">${Object.entries(EXERCISES).map(([id, e]) => `<button class="exbtn" data-ex="${id}"><span>${ic(e.spr, e.c, 34)}</span><b>${e.n}</b><small>${e.d}</small></button>`).join('')}</div>`, () => { if (_tr) _tr.stop = true; _tr = null; });
  document.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => trainRun(b.dataset.ex));
}
function trainRun(ex) {
  const p = S.pet; const E = EXERCISES[ex] || EXERCISES.kraft; ex = EXERCISES[ex] ? ex : 'kraft'; const REPS = ex === 'yoga' ? 4 : KZ_REPS;
  const body = openModal(E.n, `<div class="trstage"><canvas id="trcv2" width="80" height="56"></canvas><span class="kzcombo" id="kzcombo"></span></div>
    ${ex === 'yoga' ? '' : '<div class="rbar"><i class="rzone" id="rzone"></i><i class="rptr" id="rptr"></i></div>'}
    <div class="trmsg" id="trm2">${E.d}</div><button class="btn pri bigbtn mt" id="trtap">${ex === 'yoga' ? 'GEDRÜCKT HALTEN' : 'JETZT!'}</button><p class="hint center" id="trcount">Wiederholung 0 von ${REPS}</p>`, () => { if (_tr) _tr.stop = true; _tr = null; });
  const cv = $('#trcv2', body); const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const g = speciesGeo(p.stage, p.line);
  const T = _tr = {ex, good: 0, miss: 0, rep: 0, combo: 0, best: 0, ptr: 0, dir: 1, zone: [.4, .6], speed: .012, act: 0, actOk: true, hold: false, breath: 0, inhale: true, stop: false, done: false, t0: now(), ph0: now()};
  const mode = () => ex === 'yoga' ? 'yoga' : kzMode(T.rep), tempo = () => 1 + .15 * Math.floor(T.combo / 5), period = () => 700 / tempo();
  const msg = h => { const m = $('#trm2'); if (m) m.innerHTML = h; };
  const count = () => { const c = $('#trcount'); if (c) c.innerHTML = `<span class="trpips">${Array.from({length: REPS}, (_, i) => `<i class="${i < T.rep ? (T.hist && T.hist[i] ? 'ok' : 'no') : ''}"></i>`).join('')}</span>Wiederholung ${Math.min(T.rep, REPS)} von ${REPS}${T.good ? ` · davon ${T.good} perfekt` : ''}`;
    const k = $('#kzcombo'); if (k) { k.textContent = T.combo >= 2 ? `COMBO ${T.combo}` : ''; k.classList.toggle('hot', T.combo >= 5); } };
  const newZone = () => { const w = Math.max(.12, .22 - T.rep * .01); const a = rnd(.1, .9 - w); T.zone = [a, a + w]; const z = $('#rzone'); if (z) { z.style.left = a * 100 + '%'; z.style.width = w * 100 + '%'; } };
  const setMode = () => { if (ex === 'yoga') return; const m = mode(), z = $('#rzone'); if (m === 'hantel') newZone(); else if (z) { z.style.left = '13%'; z.style.width = '24%'; } };
  setMode();
  const rep = ok => { (T.hist = T.hist || []).push(ok); const before = mode(); T.rep++; if (ok) { T.good++; T.combo++; T.best = Math.max(T.best, T.combo); } else { T.miss++; T.combo = 0; } T.act = now(); T.actOk = ok; sfx(ok ? 'ok' : 'no');
    msg(ok ? pick(['Perfekt!', 'Stark!', 'Saubere Wiederholung!', 'Weiter so!']) + (T.combo && T.combo % 5 === 0 ? ' <b>Schneller!</b>' : '') : pick(['Daneben!', 'Hoppla …', 'Nochmal!'])); count();
    if (T.rep >= REPS) return finish(); if (ex !== 'yoga') { setMode(); if (mode() !== before) msg(mode() === 'seil' ? '<b>Seil!</b> Tippen, wenn das Seil unten ist.' : '<b>Hantel!</b> Tippen im grünen Feld.'); } };
  const tapBtn = $('#trtap', body);
  if (ex === 'yoga') {
    const down = e => { e.preventDefault(); T.hold = true; }, upH = () => { T.hold = false; };
    tapBtn.addEventListener('pointerdown', down); tapBtn.addEventListener('pointerup', upH); tapBtn.addEventListener('pointerleave', upH);
  } else tapBtn.onclick = () => { if (T.done || now() - T.act < 250) return;
    if (mode() === 'seil') { const ph = ((now() - T.ph0) / period()) % 1; rep(ph > .13 && ph < .37); }
    else rep(T.ptr >= T.zone[0] && T.ptr <= T.zone[1]); };
  const finish = () => { T.done = true; const perfect = T.good; p.st.energy = clamp(p.st.energy - (upgUse('trainingsmatte') ? 8 : 12), 0, 100); p.st.hunger = clamp(p.st.hunger - 6, 0, 100); p.weight = Math.max(baseWeight(p.stage) - 2, p.weight - 1);
    p.st.discipline = clamp(p.st.discipline + 2 + Math.floor(perfect / 2), 0, 100); if (p.trainDay !== dkey()) { p.trainDay = dkey(); p.trainN = 0; } const xp = p.trainN++ < 3 ? playXP(3 + Math.floor(perfect / 2)) : 0; if (perfect >= REPS - 1) p.traits.fit = (p.traits.fit || 0) + 3; addBond(1);
    const st0 = stamState(), first = !st0.tr.includes(dkey()); stamTrainDone();
    track('train', {ex, good: perfect, reps: REPS, combo: T.best}); save(); sfx(perfect >= REPS - 1 ? 'fanfare' : 'chest');
    msg(`<b>${E.n} geschafft!</b> ${perfect} von ${REPS} perfekt${T.best >= 3 ? ` · beste Combo ${T.best}` : ''} · Disziplin +${2 + Math.floor(perfect / 2)}${xp ? ` · +${xp} XP` : ''}${perfect >= REPS - 1 ? ' · Stärke +3' : ''}${first ? ' · Ausdauer +1' : ''}`); tapBtn.textContent = 'Fertig'; tapBtn.onclick = () => { closeModal(); anim = {type: 'train', t0: now()}; renderView(); };
  };
  const draw = () => {
    if (T.stop || !cv.isConnected) return; const t = now(), f = Math.floor(t / 120); const old = LCD_MODE; LCD_MODE = false; const md = T.done ? (ex === 'yoga' ? 'yoga' : kzMode(Math.max(0, T.rep - 1))) : mode();
    // Fitnessraum
    R(ctx, 0, 0, 80, 56, '#ffe8c8'); for (let x = 0; x < 80; x += 8) R(ctx, x, 0, 4, 40, '#ffdcb0'); R(ctx, 0, 40, 80, 16, '#c98a54'); for (let x = 0; x < 80; x += 10) R(ctx, x, 40, 1, 16, '#a86a3a'); R(ctx, 18, 46, 44, 4, '#5a8adf'); R(ctx, 18, 46, 44, 1, '#7aa8ff');
    R(ctx, 4, 8, 14, 10, '#ffffff'); R(ctx, 5, 9, 12, 8, '#3fa9ff'); stxt(ctx, '+', 9, 11, '#ffffff'); R(ctx, 64, 10, 10, 14, '#c0392b'); R(ctx, 66, 8, 6, 2, '#1a1030');
    const sinceA = t - T.act; let dy = 0, armsUp = false, mood = 'idle', squash = 0, rot = 0;
    if (md === 'hantel') { const lift = sinceA < 500 && T.actOk; armsUp = lift || (f % 10 < 1); mood = lift ? 'happy' : T.act && !T.actOk && sinceA < 600 ? 'sad' : 'idle'; squash = lift && sinceA < 150 ? 1 : 0; }
    if (md === 'seil') { const jump = sinceA < 450 && T.actOk; dy = jump ? -Math.round(Math.sin(sinceA / 450 * Math.PI) * 8) : 0; mood = T.act && !T.actOk && sinceA < 600 ? 'sad' : 'happy'; if (T.act && !T.actOk && sinceA < 600) rot = .4; }
    if (md === 'yoga') { mood = 'sleep'; armsUp = T.hold; dy = -Math.round(T.breath * 3); }
    const ox = 40, oy = 47 - g.bottom + dy; const cy = oy + (g.top + g.bottom) / 2; const top = Math.max(1, oy + g.top); const oyy = oy + (top - (oy + g.top));
    ctx.save(); ctx.translate(ox, cy + (oyy - oy)); ctx.rotate(rot); drawPetCached(ctx, p.line, p.stage, {mood, shiny: p.shiny, blink: false, frame: f, squash, armsUp, step: false, look: p.look}, {head: p.equip.head, face: p.equip.face, neck: p.equip.neck}, 0, oy - cy); ctx.restore();
    if (md === 'hantel') { const hy = (armsUp ? oyy + g.top - 3 : oyy + g.armY + 2); const hw = Math.max(g.brx, g.rx) + 6; R(ctx, ox - hw, hy, hw * 2, 1, '#5a5a6a'); for (const sg of [-1, 1]) { R(ctx, ox + sg * hw - (sg < 0 ? 2 : 0), hy - 3, 3, 7, '#2a2a3a'); R(ctx, ox + sg * hw - (sg < 0 ? 2 : 0), hy - 3, 3, 1, '#6a6a80'); } }
    if (md === 'seil') { const ph = ((t - T.ph0) / period()) % 1; const hw = Math.max(g.brx, g.rx) + 8; const ry = oyy + g.armY; const below = ph < .5; const ay = below ? 47 + Math.round(Math.sin(ph * 2 * Math.PI) * 2) : oyy + g.top - 4 - Math.round(Math.sin((ph - .5) * 2 * Math.PI) * 3);
      for (let i = 0; i <= 60; i++) { const u = i / 60; const x = ox - hw + u * hw * 2; const y = ry + (ay - ry) * Math.sin(u * Math.PI); P(ctx, x, y, '#c0392b'); P(ctx, x, y + 1, '#8a1a2a'); } for (const sg of [-1, 1]) { R(ctx, ox + sg * hw - 1, ry - 1, 3, 4, '#ffcf3f'); R(ctx, ox + sg * hw - 1, ry - 1, 3, 1, '#1a1030'); } }
    if (md === 'yoga') { T.breath = clamp(T.breath + (T.hold ? .012 : -.012), 0, 1); const R0 = 4 + T.breath * 10; for (let a = 0; a < Math.PI * 2; a += .15) P(ctx, 66 + Math.cos(a) * R0 / 2, 16 + Math.sin(a) * R0 / 2, T.inhale ? '#58d26b' : '#3fa9ff');
      if (!T.done && T.inhale && T.breath >= .98) { T.inhale = false; sfx('sel'); msg('Und jetzt langsam loslassen … ausatmen.'); } if (!T.done && !T.inhale && T.breath <= .02) { T.inhale = true; rep(true); if (!T.done) msg('Einatmen … gedrückt halten.'); } }
    if (T.act && sinceA < 600) stxt(ctx, T.actOk ? '+' : 'x', ox + g.rx + 3, oyy + g.top - 2 - Math.round(sinceA / 80), T.actOk ? '#58d26b' : '#ff3d3d');
    if (T.done) for (let i = 0; i < 12; i++) P(ctx, (i * 29 + 5) % 80, ((t / 25) * (1 + i % 3) + i * 9) % 56, ['#ffcf3f', '#ff5ca8', '#58d26b'][i % 3]);
    LCD_MODE = old;
    if (md === 'hantel' && !T.done) { T.ptr += T.speed * tempo() * T.dir; if (T.ptr > 1) { T.ptr = 1; T.dir = -1; } if (T.ptr < 0) { T.ptr = 0; T.dir = 1; } const pt = $('#rptr'); if (pt) pt.style.left = (T.ptr * 100) + '%'; }
    if (md === 'seil' && !T.done) { const pt = $('#rptr'); const ph = ((t - T.ph0) / period()) % 1; if (pt) pt.style.left = (ph * 100) + '%'; }
    requestAnimationFrame(draw);
  };
  count(); requestAnimationFrame(draw);
}

FAQ.push(['Wie oft kann ich kuscheln und was sind die Modi?', 'Pro Tag sind 5 Kuschel-Runden möglich – danach ist dein Pixelmonster satt gekuschelt und möchte bis morgen Ruhe. Es gibt 4 Modi: Streicheln (ausgewogen, Tagesform erraten), Kraulen (sanft am Kopf, viel Bindung), Spielerisch (Bauch kitzeln, viel Laune, kostet Energie) und Einkuscheln (ruhig an der Seite, gibt Energie – abends besonders viel). Ein Modus, den du heute zum ersten Mal nutzt, gibt +1 Bindung extra.']);
