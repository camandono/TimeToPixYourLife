// ---- Hilfe: FAQ nach Themen + komplettes Handbuch ----
const tbl = (head, rows) => `<table class="hbt"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
function handbook() {
  const rk = Object.entries(RANKS).map(([k, r]) => [`<b>${k}</b>`, r.n, r.xp, r.c, r.dmg]);
  const sx = STAGE_NAMES.map((n, i) => [i, n, i === 0 ? 'Schlüpft nach 5 Min.' : fmtN(STAGE_XP[i])]);
  return [
    ['🥚', 'Erste Schritte', `<p>Du startest mit einem Ei. Es schlüpft nach etwa 5 Minuten; Tippen auf das Display beschleunigt das. Danach wächst dein Pixelmonster durch das, was du im echten Leben erledigst.</p>
      <p><b>Die Reiter unten:</b> <b>Pixel</b> (dein Pixelmonster, Pflege, Entwicklung), <b>Quests</b> (Gewohnheiten und Aufgaben), <b>Arena</b> (Gewohnheits-Boss), <b>Shop</b> (öffnet nach dem Schlüpfen) und <b>Mehr</b> (Statistik, Kalender, Tagebuch, Geld, Einstellungen …).</p>
      <p>Oben auf dem Pixel-Reiter: links Schritte und Wetter, rechts der Umschalter zwischen Ei- und Konsolen-Ansicht.</p><p><b>Tipp:</b> Viele Knöpfe zeigen eine Beschreibung, wenn du sie etwa eine halbe Sekunde gedrückt hältst (am PC: Maus drüber).</p><p><b>Zwei Welten:</b> Alles rund ums Spiel ist im Pixelstil. Daten und Einstellungen (Statistik, Geld, Tagebuch, Kalender, Hilfe …) sind bewusst schlicht und gut lesbar gestaltet.</p>`],
    ['📁', 'Projekte, Favoriten & Quest-Infos', `<p><b>Projekte</b> bündeln Quests quer zu den Kategorien – z. B. „Umzug“ mit Aufgaben aus Haushalt, Geld und Fitness. Anlegen über <b>📁 Projekte</b> im Quests-Reiter oder direkt im Quest-Fenster. Mit <b>Nach Projekt</b> siehst du deine Quests als Projekt-Ordner – mit Ziel, Fortschritt der Aufgaben und Frist; ⋯ öffnet das Projekt (Ziel, Frist, Farbe, Statistik, neue Quest hinzufügen, abschließen). Abgeschlossene Projekte lassen sich wieder öffnen. In der Statistik gibt es den Reiter <b>Projekte</b> mit Quote, erledigten Quests und XP je Projekt; der CSV-Export enthält das Projekt.</p>
      <p><b>Favoriten:</b> Filter <b>⭐ FAVORITEN</b> zeigt nur deine Favoriten, und in jeder Kategorie stehen sie weiter oben. Im ⭐-Fenster tippst du auf eine Vorlage, um sie hinzuzufügen, zu <b>bearbeiten, zu kopieren</b> (mit neuem Namen) oder zu <b>löschen</b>.</p>
      <p><b>Beschreibung:</b> Im Quest-Fenster kannst du unter dem Namen kurz festhalten, was genau dazugehört (bis 160 Zeichen). Sie steht klein unter der Quest, in der Statistik, in Favoriten, Projekten, im Export und in der Erinnerung.</p>
      <p><b>Quest-Kacheln</b> zeigen: Rang, Art (🔁 regelmäßig mit Tagen, 🔢 zählen mit Ziel, 📌 einmalig mit Frist), Projekt, Tageszeit, Erinnerung – und darunter die letzten 7 Tage als Kästchen (grün = erledigt, rot = verpasst, blau = geschützt), Serie und Rekord.</p>`],
    ['✨', 'Sticker', `<p>Im Shop oben (oder unter Mehr → Sticker) kaufst du Sticker in vier Seltenheiten: Gewöhnlich, Selten, Episch und Holo (schimmert). Mit <b>Bekleben</b> kommst du auf dein Gerät: Sticker unten aus der Leiste antippen oder aufs Gehäuse ziehen, verschieben, mit den Griffen drehen und vergrößern, mit ✕ entfernen. Ei und Konsole haben jeweils ihre eigene Gestaltung (bis zu 12 Sticker, mit dem Upgrade Sticker-Album-Deluxe 20). Aufs Display klebt nichts – das bleibt frei für dein Pixelmonster.</p><p>Im Album siehst du die <b>Sammelsets</b>: ein komplettes Set bringt einen Erfolg und Bonus-Münzen. Belohnungs-Sticker gibt es nicht zu kaufen – die bekommst du für eine 7-Tage-Serie, 100 Quests oder 25 Erfolge.</p>`],
    ['📖', 'Story', `<p>Unter <b>Mehr → Story</b> schreibt dein Pixelmonster sein eigenes Buch – jede Art hat ihre eigene Geschichte. Mit jeder Entwicklungsstufe wird ein Kapitel freigeschaltet, mit Erinnerungsbild, Datum, Tag und deiner Stimmung. Dazwischen erscheinen Episoden für echte Meilensteine (erster Sieg, 30 Tage frei, Geburtstag …). Neue Seiten zeigt ein roter Punkt bei Mehr. Schlüpft ein neues Ei, wandert das alte Buch ins Regal.</p>`],
    ['🐾', 'Haustiere vom Ausflug', `<p>Nach jedem Ausflug kommt für <b>24 Stunden</b> ein kleines Haustier mit – je Ziel ein anderes: Häschen (Blumenwiese), Krabbe (Strand), Igel (Zauberwald), Murmeltier (Berge), Neon-Katze (Neon-Stadt), Schildkröte (Unterwasser), Ritter-Mops (Burg), Pinguin-Küken (Polarlicht), Lava-Salamander (Vulkan) und Sternenschleim (Weltall). Es läuft neben deinem Pixelmonster herum, rutscht beim Neigen mit, hüpft beim Schütteln und schickt ab und zu ein Herz. Ein neuer Ausflug bringt ein neues Haustier.</p>`],
    ['🎭', 'Kostüme', `<p>Im Shop unter <b>Outfit → Kostüme</b> gibt es Ganzkörper-Kostüme (Roboter, Teddy, Clown, Pinguin, T-Rex, Topfpflanze, Kosmo-Chaos). Anziehen unter <b>Aussehen & Outfit</b>. Ein Kostüm ersetzt den ganzen Look – Accessoires werden dabei abgelegt und umgekehrt.</p>`],
    ['🌌', 'Hintergrund', `<p>Unter <b>Einstellungen → Gerät & Display</b> wählst du den Hintergrund der Pixel-Ansicht: Standard, Sterne, Wetter (folgt Uhrzeit und echtem Wetter – Regen, Schnee, Nebel, Gewitter), Synthwave oder Ozean.</p>`],
    ['🕐', 'Tageszeiten, Comeback & Wochenrückblick', `<p><b>Tageszeit:</b> Beim Bearbeiten einer Quest kannst du ☀️ Morgens, 🌤 Tagsüber oder 🌙 Abends wählen (ohne Wahl gilt die Uhrzeit der Erinnerung). Innerhalb jeder Kategorie wird danach sortiert. Der Filter <b>ERLEDIGT</b> zeigt alle Quests, die du heute schon abgehakt hast.</p>
      <p><b>Comeback:</b> Warst du mindestens einen ganzen Tag weg, zeigt die App eine kurze Zusammenfassung: wie es deinem Pixelmonster geht und wie viele Serien gerissen sind (Details per Antippen). Ab 3 Tagen gibt es 30 Münzen Willkommensgruß.</p>
      <p><b>🃏 Serien-Joker:</b> Einmal pro Woche kannst du bis zu 2 verpasste Tage nachträglich als „Schweren Tag“ markieren – deine Serien bleiben dann erhalten.</p>
      <p><b>📊 Wochenrückblick:</b> Sonntags ab 18 Uhr öffnet er sich einmal von selbst; jederzeit unter Mehr → Wochenrückblick. Er zeigt Quote (mit Vergleich zur Vorwoche), erledigte Quests, XP pro Tag, perfekte Tage, beste Serie und deine fleißigste Quest.</p>`],
    ['✅', 'Quests, Ränge und Serien', `<p>Jede Quest hat einen <b>Rang</b>, der festlegt, was sie bringt:</p>${tbl(['Rang', 'Schwierigkeit', 'XP', 'Münzen', 'Schaden'], rk)}
      <p><b>Serien-Bonus:</b> Multiplikator = 1 + Serie × 2 % (höchstens +20 % ab 10 Tagen). An Tagen mit wenig Energie kommen +50 % dazu. Finanz-Quests geben +30 % Münzen, der <i>Glücksklee</i> +15 %.</p>
      <p><b>Enthaken und wieder abhaken</b> am selben Tag gibt nur zurück, was beim Enthaken abgezogen wurde – keine doppelten Belohnungen.</p>
      <p><b>Serien</b> zählen geplante Tage in Folge. Schwere Tage und Ruhetage unterbrechen keine Serie. Bei 7, 14, 30, 60 und 100 Tagen gibt es eine Schatztruhe.</p>
      <p><b>Quests-Reiter:</b> Oben siehst du den Tagesfortschritt, ＋ für eine neue Quest und ⭐ für Favoriten. Darunter die Schnellleiste (Fokus, Sieg, Kalender, Schwerer Tag) und die Filterleiste, die beim Scrollen oben kleben bleibt. Abgehakt wird rechts; offene Quests stehen oben, erledigte darunter.</p><p><b>Mini-Quests</b> sind winzige Schritte für schwere Tage – sie stehen unten und rutschen an schweren Tagen nach oben. <b>Kleine Siege</b> trägst du ein, wenn du etwas geschafft hast, das nicht auf der Liste stand: die ersten 5 pro Tag bringen je 4 XP und 2 Münzen. Sie gelten nur für den Tag – frühere findest du im Sieges-Archiv und im Kalender.</p>`],
    ['⭐', 'XP und Entwicklung', `<p>XP lassen dein Pixelmonster wachsen. Diese Gesamt-XP braucht jede Stufe:</p>${tbl(['Stufe', 'Name', 'XP gesamt'], sx)}
      <p><b>XP-Multiplikator:</b> Ausrüstung je nach Seltenheit (Gewöhnlich +2 %, Selten +4 %, Episch +7 %, Legendär +12 %, zusammen höchstens +30 %), XP-Kristall +10 %, Disziplin ab 75 +10 %. Alles zusammen höchstens +50 %. Ein XP-Boost verdoppelt danach noch einmal.</p>
      <p><b>Glanz-Form:</b> Ab Stufe 3 wird dein Pixelmonster bei einer Entwicklung mit 35 % Chance glänzend – aber nur, wenn seit der letzten Entwicklung kein Pflegefehler passiert ist.</p>
      <p><b>Die Kacheln im Entwicklungs-Block:</b> Tage alt · Quests (seit dem Schlüpfen dieses Pixelmonsters) · XP heute mit Ø der letzten 7 Tage · Tage bis zur nächsten Stufe (fehlende XP ÷ dein Ø pro Tag) · Quote 7 Tage (erledigt ÷ geplant, ohne heute) · Liebling (Kategorie mit den meisten Quests) · Beste Serie (längste laufende Serie).</p><p>Das Alter zählt in Tagen. Einmal im Jahr feiert ihr Geburtstag (Partyhut, Konfetti, 50 Münzen pro Jahr).</p>`],
    ['🍣', 'Bedürfnisse und Pflege', `<p>Die Werte gehen von 0 bis 100. So viel sinkt pro Stunde:</p>${tbl(['', 'Wach', 'Im Schlaf'], [['Hunger', '−6', '−2'], ['Laune', '−5', '−1'], ['Hygiene', '−3', '−1'], ['Energie', '−4', '+12 (Massage-Sessel +18)']])}
      <p>Etwa alle 3 Stunden kommt ein Häufchen (mit <i>Klo-Training</i> alle 5), jedes kostet 1,5 Hygiene pro Stunde. Brennt nachts das Licht, sinkt die Laune um 2 pro Stunde und es zählt als Pflegefehler.</p>
      <p><b>Langsamer:</b> Schonmodus ×0,5, schwerer Tag ×0,5, Ruhemodus ×0,4. In der <b>Morgenruhe</b> nach dem Aufwachen und auf Ausflügen sinkt gar nichts.</p>
      <p><b>Gesundheit</b> sinkt pro Stunde: −6 bei Hunger 0, −3 bei Hygiene unter 5, −4 wenn krank, −2 ab 3 Häufchen, −2 bei Energie 0. Ist alles in Ordnung, steigt sie um 2.</p>
      <p><b>Krank</b> werden kann es bei 2+ Häufchen, Hygiene unter 25 oder Übergewicht – dann hilft Medizin. <b>Schonfrist (Urlaubsschutz):</b> Öffnest du die App bis zu 7 Tage nicht, ist es danach höchstens ganz schwach (Gesundheit bleibt bei 5) – erst nach mehr als einer Woche ohne dich kann es sterben. Ist es schwach, blinkt das Display rot und ein <b>❤ RETTEN</b>-Knopf erscheint: ein Tipp, und es ist satt, sauber und gesund. Der <b>🆘 Rettungs-Alarm</b> meldet sich, wenn du 36 Stunden nicht da warst. Für Urlaub gibt es die Pixelmonster-Pause. Bei Gesundheit 0 stirbt es und kommt auf den Friedhof. Zurückholen kostet 50 + 40 × Stufe Münzen oder eine Phönix-Feder.</p>`],
    ['💪', 'Charakter und Eigenschaften', `<p>Jede Quest-Kategorie trainiert eine Eigenschaft: ${CATS.map(c => `${c.short} → <b>${c.trait}</b>`).join(', ')}.</p>
      <p>Punkte = XP-Wert des Rangs. Level = 1 + Wurzel(Punkte ÷ 10), abgerundet – Level 2 ab 10, Level 3 ab 40, Level 4 ab 90 Punkten. Das Eigenschafts-Level erhöht deinen Schaden in der Arena.</p>`],
    ['⚔️', 'Arena und Gegner', `<p>Gewohnheits-Boss stehen für etwas, das du ändern willst. Jede Quest derselben Kategorie trifft: <b>Schaden = Rang-Schaden + Eigenschafts-Level</b>.</p>
      <p>Besiegt bringt ein Gegner XP = halbe Lebenspunkte, Münzen = ein Drittel der Lebenspunkte und Beute. Gegner stehen untereinander, du kannst mehrere gleichzeitig bekämpfen.</p>
      <p><b>Sucht-Monster</b> zählen saubere Tage. Ein Ausrutscher heilt den Gegner um 10 – Rekorde bleiben erhalten.</p>`],
    ['🪙', 'Münzen, Shop und Upgrades', `<p>Münzen (M) bekommst du für Quests, Siege, Schrittziele, Ausflüge, Gegner und Truhen. Der Shop öffnet, sobald dein Pixelmonster geschlüpft ist.</p>
      <p>Seltenheiten: Gewöhnlich, Selten, Episch, Legendär – seltene Ausrüstung bringt mehr XP-Bonus. Upgrades wirken dauerhaft (z. B. Reisekoffer, Fokus-Lampe, Klo-Training). Unter <i>Echte Belohnungen</i> legst du eigene Belohnungen fürs echte Leben an.</p>`],
    ['✈️', 'Erleben: Ausflug, Garten, Fotos', `<p><b>Ausflug:</b> einmal am Tag (mit Reisekoffer zweimal), kostet 15 Energie. Belohnung: 10 + Minuten ÷ 3 Münzen (Reisekoffer ×1,5), +20 Laune, XP = Minuten ÷ 6, dazu Souvenirs und eine Postkarte. Unterwegs braucht dein Pixelmonster keine Pflege. Vorzeitig zurückholen geht jederzeit – dann ohne Belohnung, und der Ausflug des Tages ist verbraucht.</p>
      <p><b>Garten:</b> Samen kaufen, pflanzen, gießen, ernten – Quests helfen beim Wachsen. <b>Fotos:</b> Schnappschuss vom Pixelmonster oder Selfie mit der Kamera im Pixel-Rahmen.</p>`],
    ['⏱️', 'Fokus-Timer und Spiele', `<p>Beim Fokus-Timer lernt dein Pixelmonster mit. XP = Minuten ÷ 3, höchstens 40 XP pro Tag (mit Fokus-Lampe 60).</p><p>Spiele wie Snake bringen Laune und ein paar Münzen; Rekorde werden gespeichert.</p>`],
    ['📡', 'Schritte, Health Connect, Wetter', `<p><b>Schritte</b> trägst du ein oder holst sie über Health Connect. Das Tagesziel bringt +10 Münzen und +15 XP Stärke.</p>
      <p><b>Wetter</b> kommt von Open-Meteo (kostenlos, ohne Konto) für deinen Ort und wird alle 15 Minuten und beim Öffnen der App aktualisiert. Es gibt 13 Wetterlagen von Sonne bis Gewitter. Einstellen unter Einstellungen → Sensoren & Daten.</p>`],
    ['📊', 'Statistik, Kalender, Tagebuch, Geld', `<p><b>Statistik</b> zeigt Quests, Serien, Eigenschaften und mehr über Zeiträume. Der <b>Kalender</b> zeigt jeden Tag mit Quests, Siegen und Tagebuch.</p>
      <p><b>Geld & Schatzhort:</b> Einnahmen, Ausgaben, Fixkosten (werden jeden Monat übernommen), Budgets, Sparziele. Unter <i>Export</i> gibt es die Jahres-Auswertung und Kontoauszüge als Excel-Tabelle (CSV), Text oder JSON.</p>`],
    ['😴', 'Schlaf, Morgenruhe, Pause', `<p>Nach deinem Schlafrhythmus geht dein Pixelmonster schlafen und wacht auf – unter der Woche und am Wochenende getrennt einstellbar.</p>
      <p><b>Morgenruhe:</b> 30, 60 oder 90 Minuten nach dem Aufwachen erinnert es dich, das Handy wegzulegen. So lange sinken die Bedürfnisse nicht.</p>
      <p><b>Pause:</b> Für Urlaub oder Krankheit friert die Pixelmonster-Pause alles ein.</p>`],
    ['⭐', 'Favoriten', `<p>Im Quest-Fenster speicherst du eine Quest mit <b>☆ Als Favorit speichern</b> als Vorlage – mit allen Einstellungen inklusive Erinnerungszeit, aber ohne Fortschritt. Über ⭐ im Quests-Reiter siehst du alle Favoriten nach Kategorie: <b>✓ aktiv</b>, <b>+ Dazu</b> oder <b>↺ Zurück</b> (holt eine gelöschte Quest mit alter Statistik zurück). Mehrere auf einmal markieren geht auch.</p>`],
    ['🔔', 'Erinnerungen', `<p>Unter Einstellungen → Erinnerungen, in vier Gruppen. <b>Quests:</b> tägliche Erinnerung (zeigt offene Quests, entfällt wenn alles erledigt), Abend-Check, eigene Uhrzeit pro Quest (🔔 im Quest-Fenster), Serien-Retter (ab 3 Tagen Serie), Wochenrückblick sonntags. <b>Pixelmonster:</b> Bedürfnis-Alarme, Guten Morgen, Gute Nacht, Zurück vom Ausflug. <b>Alltag:</b> Trinken, Bewegung, Tagebuch, Haushaltsbuch, Arena. <b>Ruhe:</b> nachts nicht stören, Wochenende entspannt.</p><p>„Test senden“ zeigt, wie eine Erinnerung aussieht; „Nächste anzeigen“ listet die nächsten acht.</p>`],
    ['🔊', 'Klang, Musik und Geräusche', `<p>Hintergrundmusik ist standardmäßig aus; Disco-Musik läuft unabhängig davon. Unter Einstellungen → Klang, Musik &amp; Geräusche gibt es einen eigenen Lautstärkeregler und 12 einzeln schaltbare Geräusche (Essen, Trinken, Häufchen, Fliegen, Baden, Schnarchen, Aufwachen, Krank, Kuscheln, Schütteln, Laufen, Wetter) – jeweils mit ▶ zum Anhören. Dauer-Geräusche laufen leise und nur auf dem Pixel-Reiter.</p><p><b>Ton-Symbol oben rechts</b> (drei Stufen): 🔊 Ton an → 📳 nur Vibration → 🔇 lautlos (auch keine Vibration). Die Vibration lässt sich zusätzlich unter Einstellungen → Klang einzeln abschalten.</p>`],
    ['📱', 'Handy: Schütteln, Neigen, Berechtigungen', `<p><b>Schütteln</b> wirbelt dein Pixelmonster herum, <b>Neigen</b> lässt es zur Seite rutschen. Beim ersten Start fragt die App alle Freigaben gesammelt ab (Benachrichtigungen, Schritte, Standort für das Wetter, Kamera, Fingerabdruck) – einzeln änderbar unter Einstellungen → Sensoren & Daten → Alle Berechtigungen.</p>`],
    ['🔒', 'Datenschutz, Backup, Widget', `<p>Alle Daten bleiben auf deinem Handy. Tagebuch, Finanzen und Fotoalbum lassen sich mit Fingerabdruck schützen; nach dem Entsperren bleiben sie 5 Minuten offen oder bis du die App verlässt.</p>
      <p><b>Backup:</b> automatisch sichern und wiederherstellen unter Einstellungen → Backup. <b>Widget:</b> lange auf den Startbildschirm drücken → Widgets → Pixel You. Es aktualisiert sich, wenn du die App verlässt, um Mitternacht und regelmäßig zwischendurch.</p>`]
  ];
}
const FAQ_TOPICS = [['🚀', 'Start und Grundlagen', /wächst|sterben|Bedürfnisse|putze|bade|Was macht mein|ein paar Tage|Knopf|blinkt/i], ['✅', 'Quests und Gegner', /Quest|Gegner|A\/B\/C|Suchtfrei|Sucht-Monster|Gewohnheits-Boss|Mini|schwerer|SOS|Favorit|Joker|Wochenrückblick|Tageszeit|XP|Perfekte|Projekt|Arena/i], ['🎒', 'Items und Erleben', /Seltenheit|Ausflüge|Ausflug|Kochen|Fotos/i], ['🔊', 'Klang, Wetter und Handy', /Geräusch|Wetter|Musik/i], ['🔒', 'Daten, Schutz und Widget', /Tagebuch|Daten|Widget|sichere/i]];
let helpTab = 'faq', helpQ = '';
function helpModal() {
  const q = helpQ.trim().toLowerCase(); const hit = s => !q || s.toLowerCase().includes(q);
  let h = `<div class="seg htabs"><button data-ht="faq" class="${helpTab === 'faq' ? 'on' : ''}">❓ FAQ</button><button data-ht="hb" class="${helpTab === 'hb' ? 'on' : ''}">📖 Handbuch</button></div>
    <input id="hq" class="hsearch" placeholder="Suchen, z. B. XP oder Ausflug" value="${esc(helpQ)}">`;
  if (helpTab === 'faq') { const used = new Set(); let any = false;
    FAQ_TOPICS.concat([['💡', 'Sonstiges', /./]]).forEach(([i, t, re]) => { const L = FAQ.map((f, k) => [f, k]).filter(([[qq]], k) => !used.has(k) && re.test(qq)); L.forEach(([, k]) => used.add(k)); const V = L.filter(([[qq, a]]) => hit(qq + ' ' + a)); if (!V.length) return; any = true;
      h += `<h4 class="htopic">${i} ${t}</h4>` + V.map(([[qq, a]]) => `<details class="faq" ${q ? 'open' : ''}><summary>${esc(qq)}</summary><p>${esc(a)}</p></details>`).join(''); });
    if (!any) h += '<p class="muted">Nichts gefunden – schau mal ins Handbuch.</p>';
  } else { const HB = handbook().filter(([, t, x]) => hit(t + ' ' + x.replace(/<[^>]+>/g, ' ')));
    h += HB.length ? HB.map(([i, t, x], n) => `<details class="hbch" ${q ? 'open' : ''}><summary><span class="hbn">${n + 1}</span>${i} ${t}</summary><div class="hbbody">${x}</div></details>`).join('') : '<p class="muted">Nichts gefunden.</p>'; }
  h += `<button class="btn mt" id="tutreset">Einführungen wieder zeigen</button>`;
  const body = openModal('Hilfe & Handbuch', h); readable(body);
  body.querySelectorAll('[data-ht]').forEach(b => b.onclick = () => { helpTab = b.dataset.ht; sfx('sel'); helpModal(); });
  const inp = $('#hq', body); let tm; inp.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { helpQ = inp.value; const pos = inp.selectionStart; helpModal(); const n = $('#hq'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 250); };
  $('#tutreset', body).onclick = () => { S.tut = {}; save(); closeModal(); renderView(); toast('Einführungen werden wieder angezeigt.'); };
}
// ---- v3.161: Standort zuverlässig holen ----
// Vorher: navigator.geolocation im WebView. Auf manchen Handys (z. B. Xiaomi) liefert der WebView-Standortdienst nie eine Position →
// das Fenster hing („…“ bzw. „Standort wird abgefragt …“ ohne Ende), dazu konnten zwei Abfragen gleichzeitig laufen.
// Jetzt: in der Handy-App das Capacitor-Plugin Geolocation (Google-Standortdienst, eigener Android-Dialog), sonst der Browser-Weg –
// IMMER mit eigener Zeitgrenze, nie zwei Abfragen gleichzeitig. Ergebnis: {ok, lat, lon} oder {ok:false, why:'denied'|'timeout'|'off'|'none'}.
const GEO_TIMEOUT = 20000;
const geoPlugin = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Geolocation;
let _geoBusy = null;
function geoWithin(p, ms) { return Promise.race([p, new Promise(res => setTimeout(() => res({ok: false, why: 'timeout'}), ms))]); }
async function geoPermission(ask) { // 'granted' | 'denied' | 'prompt' | 'none'
  const G = isNativeApp() ? geoPlugin() : null;
  if (G && G.checkPermissions) {
    try {
      let r = await G.checkPermissions(); const st = x => x && (x.coarseLocation === 'granted' || x.location === 'granted') ? 'granted' : x && (x.coarseLocation === 'denied' && x.location === 'denied') ? 'denied' : 'prompt';
      if (st(r) !== 'granted' && ask && G.requestPermissions) r = await G.requestPermissions({permissions: ['coarseLocation']});
      return st(r);
    } catch (e) { logErr('geo:perm', e); return /disabled|location services/i.test(String(e && e.message)) ? 'off' : 'denied'; }
  }
  if (!navigator.geolocation) return 'none';
  if (!ask && navigator.permissions && navigator.permissions.query) { try { const r = await navigator.permissions.query({name: 'geolocation'}); return r.state; } catch (e) { logErr('geo:query', e); } }
  return 'prompt';
}
function geoGet() {
  if (_geoBusy) return _geoBusy; // läuft schon → dieselbe Abfrage abwarten statt eine zweite zu starten
  _geoBusy = (async () => {
    const perm = await geoWithin(geoPermission(true), 60000); // Dialog: der Nutzer darf sich Zeit lassen
    if (perm && perm.ok === false) return perm;
    if (perm === 'denied') return {ok: false, why: 'denied'};
    if (perm === 'none') return {ok: false, why: 'none'};
    if (perm === 'off') return {ok: false, why: 'off'};
    const G = isNativeApp() ? geoPlugin() : null;
    const get = G && G.getCurrentPosition
      ? G.getCurrentPosition({enableHighAccuracy: false, timeout: GEO_TIMEOUT - 2000, maximumAge: 36e5}).then(p => ({ok: true, lat: p.coords.latitude, lon: p.coords.longitude}), e => { logErr('geo:get', e); return {ok: false, why: /denied|permission/i.test(String(e && e.message)) ? 'denied' : /disabled|location services/i.test(String(e && e.message)) ? 'off' : 'timeout'}; })
      : new Promise(res => navigator.geolocation.getCurrentPosition(p => res({ok: true, lat: p.coords.latitude, lon: p.coords.longitude}), e => res({ok: false, why: e && e.code === 1 ? 'denied' : 'timeout'}), {enableHighAccuracy: false, timeout: GEO_TIMEOUT - 2000, maximumAge: 36e5}));
    return geoWithin(get, GEO_TIMEOUT);
  })().catch(e => { logErr('geo:get2', e); return {ok: false, why: 'timeout'}; }).finally(() => { setTimeout(() => { _geoBusy = null; }, 0); });
  return _geoBusy;
}
const GEO_MSG = {denied: 'Standort nicht erlaubt – in den Android-Einstellungen der App erlauben oder einfach deine Stadt suchen.', off: 'Standort ist am Handy ausgeschaltet – einschalten oder einfach deine Stadt suchen.', timeout: 'Kein Standort gefunden – such einfach deine Stadt.', none: 'Standort ist hier nicht verfügbar – such einfach deine Stadt.'};
function geoMsg(r) { return GEO_MSG[r && r.why] || GEO_MSG.timeout; }

// ---- Berechtigungen: einmal gesammelt am Anfang, später einzeln ----
/* v3.349 (Andi, H2): sachlich wie eine System-Einstellung – Linien-Symbole (obIcon, 86-…) statt Emojis, kurze Zeilen, alles auf einer Seite */
const PERMS = [
  ['notif', 'bellring', 'Benachrichtigungen', 'Erinnerungen an Quests und dein Pixelmonster', '#7a5cff'],
  ['steps', 'steps', 'Schritte (Health Connect)', 'Schrittziel bringt Münzen und XP', '#1faa6b'],
  ['loc', 'pin', 'Ungefährer Standort', 'Nur fürs Wetter im Display, wird nicht gespeichert', '#ff7a3d'],
  ['cam', 'camera', 'Kamera', 'Fotos und Selfies mit deinem Pixelmonster', '#18a8b8'],
  ['bio', 'finger', 'Fingerabdruck / Gesicht', 'Schützt Tagebuch, Finanzen und Fotos', '#ff4f8b']
];
const permState = () => (S.perm = S.perm || {});
let silentLoc = false; // v3.161: stiller Abgleich zeigt keine Fehlermeldungen
async function permRequest(id) {
  const P = permState(); let ok = false;
  try {
    if (id === 'notif') { ok = await askNotifPermission(); if (ok) { notifCfg().on = true; try { scheduleNotifs(); } catch (e) { logErr('64:92', e); } } }
    else if (id === 'steps') { await syncSteps(true); const C = stepsCfg(); ok = C.status !== 'denied' && C.status !== 'unavailable' && C.status !== 'error'; if (ok) { C.on = true; try { await syncSteps(); } catch (e) { logErr('64:93', e); } } }
    else if (id === 'loc') { // v3.161: über geoGet() (Plugin + Zeitgrenze). Erlaubt, aber noch kein Signal = trotzdem erlaubt (Wetter per Stadtsuche)
      const r = await geoGet(); const w = wxCfg();
      if (r.ok) { w.on = true; if (w.lat == null || w.place === 'Mein Standort') Object.assign(w, {lat: +(+r.lat).toFixed(3), lon: +(+r.lon).toFixed(3), place: 'Mein Standort', at: 0}); ok = true; wxFetch(true).catch(e => logErr('64:loc', e)); }
      else { ok = r.why === 'timeout' && (await geoPermission(false)) === 'granted'; if (!silentLoc) toast(geoMsg(r)); }
    }
    else if (id === 'cam') { const s = await navigator.mediaDevices.getUserMedia({video: true, audio: false}); s.getTracks().forEach(t => t.stop()); ok = true; }
    else if (id === 'bio') { if (!isNativeApp() || !bioPlugin()) ok = false; else { await bioCheck(); if (_bioAvail === false) ok = false; else { await bioVerify('Fingerabdruck testen'); ok = true; const st = S.settings; ['diaryLock', 'moneyLock', 'photoLock'].forEach(k => { if (st[k] === undefined) st[k] = true; }); } } }
  } catch (e) { ok = false; }
  P[id] = ok ? 'ok' : 'no'; save(); try { renderTop(); renderView(); } catch (e) { logErr('64:98', e); } return ok;
}
function permModal(first, after) {   // after (v3.275): Erststart – danach weiter · v3.349 (Andi, H2): kompakt, eine Seite, professionell
  const P = permState(); const native = isNativeApp(); const n = PERMS.filter(([id]) => P[id] === 'ok').length, all = n === PERMS.length;
  const st = id => P[id] === 'ok' ? '<span class="obok">Erlaubt</span>' : `<button type="button" class="btn sm obask" data-perm="${id}">${P[id] === 'no' ? 'Nochmal' : 'Erlauben'}</button>`;
  const body = openModal(first ? 'Einrichten' : 'Berechtigungen', `<p class="obintro">${first ? 'Pixel You braucht ein paar Freigaben. Erlaube alle auf einmal oder einzeln – ändern kannst du alles unter <b>Einstellungen → Sensoren &amp; Daten</b>.' : 'Jede Freigabe einzeln erteilen oder erneut anfragen. Ganz entziehen geht in den Android-Einstellungen der App.'}</p>
    <div class="oblist">${PERMS.map(([id, icn, nm, d, c]) => `<div class="obrow ps-${P[id] || 'open'}"><span class="obic" style="--obc:${c}">${obIcon(icn, c)}</span><span class="obtx"><b>${nm}</b><small>${d}</small></span>${st(id)}</div>`).join('')}</div>
    ${native ? '' : '<p class="obnote">Im Browser gehen nicht alle Freigaben – in der Handy-App schon.</p>'}
    <div class="obfoot2"><div class="permprog" role="progressbar" aria-valuemin="0" aria-valuemax="${PERMS.length}" aria-valuenow="${n}"><i style="width:${Math.round(n / PERMS.length * 100)}%"></i></div><p class="permcnt">${n} von ${PERMS.length} erlaubt</p>
    <div class="obfoot">${all ? '' : `<button class="btn" id="permlater">${first ? 'Später' : 'Schließen'}</button>`}<button class="btn ${all ? 'ok' : 'pri'} grow" id="${all ? 'permlater' : 'permall'}">${all ? 'Fertig – weiter' : 'Alle erlauben'}</button></div></div>`, () => { S.permAsked = true; S.permAskedV = 2; save(); if (after) after(); });
  body.closest('.sheet').classList.add('obsheet', 'obpro'); readable(body);
  body.querySelectorAll('[data-perm]').forEach(b => b.onclick = async () => { b.disabled = true; b.textContent = '…'; const ok = await permRequest(b.dataset.perm); sfx(ok ? 'ok' : 'no'); if ($('#permlater')) permModal(first, after); });
  const pall = $('#permall', body); if (pall) pall.onclick = async () => { const btn = $('#permall', body); btn.disabled = true; for (const [id] of PERMS) { if (permState()[id] === 'ok') continue; btn.textContent = PERMS.find(x => x[0] === id)[2] + ' …'; await permRequest(id); } sfx('ok'); const k = PERMS.filter(([id]) => permState()[id] === 'ok').length; toast(`${k} von ${PERMS.length} Freigaben erteilt.`); if ($('#permlater') || $('#permall')) permModal(first, after); };
  $('#permlater', body).onclick = () => closeModal();
}
function permAutoAsk() { // beim ersten Start (nur Handy-App), sobald nichts anderes offen ist
  if (!isNativeApp()) return; const P0 = permState(); const missing = PERMS.some(([id]) => P0[id] !== 'ok');
  if (S.permAsked && (S.permAskedV === 2 || !missing)) return;
  const run = () => { if (S.permAsked && S.permAskedV === 2) return; if (!S.pet || (S.ui && S.ui.obStep)) return popupLater('perm', run, 2); permModal(true); };   // v3.275: im Erststart fragt der Schritt „perms“ // v3.167: über die Warteschlange (nach der Einführung, vor Tipps und Profil)
  popupLater('perm', run, 2);
}
setTimeout(permAutoAsk, 4000);

// Stiller Abgleich: Wurde eine Freigabe außerhalb der App erteilt (Android-Einstellungen), Funktion automatisch einschalten
let _permSyncing = false;
async function permSilentSync() {
  if (!isNativeApp() || _permSyncing) return; _permSyncing = true; const P = permState(); const on = [];
  try {
    if (P.notif !== 'ok' && typeof LN === 'function' && LN() && LN().checkPermissions) { try { const r = await LN().checkPermissions(); if (r && r.display === 'granted') { P.notif = 'ok'; notifCfg().on = true; try { scheduleNotifs(); } catch (e) { logErr('64:123', e); } on.push('Benachrichtigungen'); } } catch (e) { logErr('64:123', e); } }
    if (P.loc !== 'ok' && !_geoBusy) { try { if ((await geoPermission(false)) === 'granted') { silentLoc = true; const ok = await permRequest('loc').finally(() => { silentLoc = false; }); if (ok) on.push('Wetter'); } } catch (e) { logErr('64:124', e); } } // v3.161: Plugin statt navigator.permissions, nie parallel zur laufenden Abfrage
    const H = typeof healthPlugin === 'function' ? healthPlugin() : null;
    if (P.steps !== 'ok' && H) { try { let ok = false;
      if (typeof H.checkAuthorization === 'function') { const r = await H.checkAuthorization({read: ['steps'], write: []}); ok = !!(r && ((r.readAuthorized || []).includes('steps') || r.granted === true)); }
      else if (typeof H.readSamples === 'function') { const e = new Date(), a = new Date(e.getTime() - 36e5); await H.readSamples({dataType: 'steps', startDate: a.toISOString(), endDate: e.toISOString(), limit: 1}); ok = true; }
      if (ok) { const C = stepsCfg(); C.on = true; C.status = ''; P.steps = 'ok'; try { await syncSteps(); } catch (e) { logErr('64:129', e); } on.push('Schritte'); } } catch (e) { logErr('64:129', e); } }
  } finally { _permSyncing = false; }
  if (on.length) { save(); try { renderTop(); renderView(); } catch (e) { logErr('64:131', e); } toast(`✅ Freigabe erkannt – ${on.join(', ')} ${on.length === 1 ? 'ist' : 'sind'} jetzt an.`); }
}
setTimeout(() => { try { permSilentSync(); } catch (e) { logErr('64:133', e); } }, 2500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(() => { try { permSilentSync(); } catch (e) { logErr('64:134', e); } }, 800); });
// ---- Quest-Favoriten: persönliche Vorlagen-Bibliothek ----
const FAV_KEYS = ['name', 'cat', 'type', 'rank', 'mini', 'target', 'unit', 'step', 'days', 'remind', 'checklist', 'project', 'tod', 'desc'];
const favKey = o => String(o.name || '').trim().toLowerCase() + '|' + o.cat;
const favList = () => (S.favs = S.favs || []);
function favFromHabit(h) { const f = {fid: uid(), saved: now()}; FAV_KEYS.forEach(k => { f[k] = k === 'checklist' ? (h.checklist || []).map(c => ({t: c.t, done: false})) : JSON.parse(JSON.stringify(h[k] ?? (k === 'days' ? [] : ''))); }); return f; }
const favOf = h => favList().find(f => (h.favId && f.fid === h.favId) || favKey(f) === favKey(h));
const habitByFav = f => S.habits.find(h => h.favId === f.fid || favKey(h) === favKey(f));
function favToggle(h) { const ex = favOf(h); if (ex) { S.favs = favList().filter(f => f !== ex); h.favId = ''; save(); return false; } const f = favFromHabit(h); favList().push(f); h.favId = f.fid; save(); return true; }
function favAdd(f) { // Gelöschte Quest mit gleichem Namen? Dann mit alter Statistik zurückholen
  const tr = (S.habitTrash || []).findIndex(h => favKey(h) === favKey(f));
  let h; if (tr >= 0) { h = S.habitTrash.splice(tr, 1)[0]; FAV_KEYS.forEach(k => { if (k !== 'checklist') h[k] = JSON.parse(JSON.stringify(f[k] ?? h[k])); }); }
  else { h = {id: uid(), name: '', cat: 'fit', type: 'check', rank: 'C', mini: '', target: 0, unit: '', step: 1, days: [], due: '', checklist: [], created: now(), log: {}}; FAV_KEYS.forEach(k => { if (f[k] !== undefined) h[k] = JSON.parse(JSON.stringify(f[k])); }); }
  if (!CAT[h.cat]) h.cat = 'fit'; h.favId = f.fid; S.habits.push(h); track('fav_add', {name: h.name, back: tr >= 0 ? 1 : 0}); return tr >= 0;
}
let favSel = new Set();
// ---- Tooltips: lange drücken (Handy) oder Maus drüber (PC) zeigt die Beschreibung ----
(() => {
  let bub = null, timer = 0, longFired = false, tipEl = null;
  const hide = () => { clearTimeout(timer); if (bub) { bub.remove(); bub = null; } tipEl = null; };
  const show = el => { hide(); const t = el.dataset.tip; if (!t) return; tipEl = el; bub = document.createElement('div'); bub.className = 'tipbub'; bub.textContent = t; document.body.appendChild(bub);
    const r = el.getBoundingClientRect(), b = bub.getBoundingClientRect(); let x = r.left + r.width / 2 - b.width / 2; x = Math.max(8, Math.min(window.innerWidth - b.width - 8, x)); let y = r.top - b.height - 10; if (y < 8) y = r.bottom + 10;
    bub.style.left = x + 'px'; bub.style.top = y + 'px'; bub.style.setProperty('--ax', (r.left + r.width / 2 - x) + 'px'); };
  document.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('[data-tip]'); longFired = false; if (!el) return hide(); clearTimeout(timer); timer = setTimeout(() => { longFired = true; show(el); try { if (navigator.vibrate && S.settings.vib) navigator.vibrate(15); } catch (x) { logErr('64:175', x); } }, 450); }, true);
  ['pointerup', 'pointercancel', 'scroll'].forEach(ev => document.addEventListener(ev, () => { clearTimeout(timer); if (bub && ev !== 'pointerup') hide(); if (bub && ev === 'pointerup') setTimeout(hide, 1800); }, true));
  document.addEventListener('click', e => { if (longFired && e.target.closest && e.target.closest('[data-tip]')) { e.stopPropagation(); e.preventDefault(); longFired = false; } }, true);
  document.addEventListener('mouseover', e => { if (e.pointerType === 'touch') return; const el = e.target.closest && e.target.closest('[data-tip]'); if (el && el !== tipEl && matchMedia('(hover:hover)').matches) show(el); else if (!el && tipEl) hide(); });
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('[data-tip]')) e.preventDefault(); });
})();
// ---- Pixelmonster-Geräusche: alles live im 8-Bit-Stil erzeugt (keine Audiodateien) ----
const PSND = [
  ['eat', '🍣', 'Essen', 'Schmatzen und kleines Rülpsen'], ['drink', '🥤', 'Trinken', 'Gluckerndes Schlürfen'], ['poop', '💩', 'Häufchen', 'Leises Plopp'],
  ['flies', '🪰', 'Fliegen', 'Summen, solange ein Häufchen liegt'], ['clean', '🧽', 'Baden', 'Schrubben, Plätschern, Bling'], ['snore', '😴', 'Schnarchen', 'Leise im Schlaf'],
  ['wake', '🥱', 'Aufwachen', 'Gähnen und Strecken'], ['sick', '🤧', 'Krank', 'Niesen und Husten'], ['cuddle', '💕', 'Kuscheln', 'Schnurren und Kichern'],
  ['shake', '🌀', 'Schütteln', 'Uiii, Plumps und Vogelzwitschern'], ['steps', '👣', 'Laufen', 'Kleine Tapsgeräusche'], ['weather', '🌧️', 'Wetter', 'Regenprasseln und Donnergrollen'],
  ['needs', '😩', 'Bedürfnisse', 'Magenknurren, Seufzen, Gähnen – wenn etwas fehlt'], ['egg', '🥚', 'Ei', 'Klopfen von innen, Knistern kurz vor dem Schlüpfen'] // v3.181
];
const psCfg = () => { const s = S.settings; if (!s.psnd) s.psnd = {on: true}; PSND.forEach(([k]) => { if (s.psnd[k] === undefined) s.psnd[k] = true; }); if (s.pvol == null) s.pvol = 0.7; return s.psnd; };
let _pgain = null;
const PS_LEVEL = { growl: .7, sigh: .7, hiccup: .7, knock: .8, crackle: .7, step: .55, fly: .6, snore: .6, scrub: .65, eat: .7, drink: .7, poop: .7, rain: .7, purr: .75, giggle: .75, chirp: .7 }; // v3.180: häufige Geräusche leiser (chilliger)
let _psLevel = 1;
function pgain() { if (!audio() || !AC) return null; if (!_pgain) { _pgain = AC.createGain(); _pgain.connect(master); } _pgain.gain.value = S.settings.mute ? 0 : Math.min(1.5, 0.9 * (S.settings.pvol ?? 0.7) * (window._psBoost || 1) * _psLevel); return _pgain; }
const psOk = (k, force) => { const c = psCfg(); if (document.hidden) return false; return force || (c.on && c[k] && !S.settings.mute); };   // v3.242: Bildschirm aus = still, auch bei force
function nz(t0, d, v, ftype = 'lowpass', f = 900, q = 1, f2 = 0) { // gefiltertes Rauschen
  const g0 = pgain(); if (!g0) return; const t = AC.currentTime + Math.max(0, t0); const n = Math.max(1, Math.floor(AC.sampleRate * d)); const b = AC.createBuffer(1, n, AC.sampleRate); const ch = b.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  const src = AC.createBufferSource(); src.buffer = b; const bq = AC.createBiquadFilter(); bq.type = ftype; bq.frequency.setValueAtTime(f, t); if (f2) bq.frequency.linearRampToValueAtTime(f2, t + d); bq.Q.value = q; const a = AC.createGain();
  a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v, t + Math.min(0.02, d / 4)); a.gain.exponentialRampToValueAtTime(0.001, t + d); src.connect(bq); bq.connect(a); a.connect(g0); src.start(t); src.stop(t + d + 0.02);
}
const pt = (f, d, type, t0, v, slide, vib) => { const g0 = pgain(); if (g0) tone(f, d, type, t0, g0, v, slide, vib); };
const PS = {
  eat: () => { for (let i = 0; i < 4; i++) { const t = i * 0.26; nz(t, 0.09, 0.35, 'bandpass', 700 + Math.random() * 300, 2); pt(150 + Math.random() * 40, 0.06, 'square', t + 0.02, 0.10); nz(t + 0.12, 0.05, 0.18, 'highpass', 2500, 1); }
    if (Math.random() < 0.4) PS.burp(1.25); },
  burp: (t0 = 0) => { pt(170, 0.32, 'sawtooth', t0, 0.22, -80, 1); nz(t0, 0.3, 0.12, 'lowpass', 400, 1); },
  drink: () => { for (let i = 0; i < 6; i++) { const t = i * 0.15; pt(300 + Math.random() * 250, 0.07, 'sine', t, 0.25, 500); } nz(0, 0.9, 0.06, 'bandpass', 1500, 3); PS.ahh && PS.ahh(1.0); },
  ahh: t0 => pt(520, 0.25, 'triangle', t0, 0.15, -160),
  poop: () => { pt(320, 0.12, 'sine', 0, 0.35, -250); nz(0.02, 0.08, 0.10, 'lowpass', 500); },
  fly: () => { const g0 = pgain(); if (!g0) return; const t = AC.currentTime, d = 1.6 + Math.random(); const o = AC.createOscillator(), l = AC.createOscillator(), lg = AC.createGain(), a = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 190 + Math.random() * 60; l.frequency.value = 9 + Math.random() * 6; lg.gain.value = 25; l.connect(lg); lg.connect(o.frequency);
    const bq = AC.createBiquadFilter(); bq.type = 'bandpass'; bq.frequency.value = 900; bq.Q.value = 1.5; a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(0.05, t + 0.3); a.gain.setValueAtTime(0.05, t + d - 0.4); a.gain.exponentialRampToValueAtTime(0.0005, t + d); o.connect(bq); bq.connect(a); a.connect(g0); o.start(t); l.start(t); o.stop(t + d + 0.05); l.stop(t + d + 0.05); },
  scrub: () => { for (let i = 0; i < 3; i++) nz(i * 0.09, 0.07, 0.22, 'bandpass', 1800 + i * 300, 2.5); },
  clean: () => { PS.scrub(); for (let i = 0; i < 3; i++) setTimeout(PS.scrub, 300 * (i + 1)); nz(1.2, 0.6, 0.18, 'lowpass', 2500, 1, 600); pt(1568, 0.12, 'square', 1.8, 0.12); pt(2093, 0.25, 'square', 1.92, 0.12); },
  splash: () => nz(0, 0.45, 0.2, 'lowpass', 3000, 1, 500),
  bling: () => { pt(1568, 0.1, 'square', 0, 0.12); pt(2093, 0.22, 'square', 0.1, 0.12); },
  snore: () => { nz(0, 1.1, 0.10, 'lowpass', 300, 4, 520); pt(85, 0.9, 'sawtooth', 0.05, 0.05, 15, 1); nz(1.5, 0.9, 0.06, 'lowpass', 700, 2, 250); },
  wake: () => { pt(330, 0.7, 'triangle', 0, 0.2, 200, 1); pt(530, 0.5, 'triangle', 0.7, 0.18, -280, 1); pt(880, 0.06, 'square', 1.35, 0.08); pt(1320, 0.08, 'square', 1.42, 0.08); },
  sneeze: () => { nz(0, 0.45, 0.10, 'bandpass', 600, 2, 2200); pt(600, 0.4, 'sine', 0, 0.08, 500); nz(0.5, 0.16, 0.35, 'highpass', 1500, 0.7); pt(900, 0.1, 'square', 0.5, 0.1, -500); },
  cough: () => { for (let i = 0; i < 2; i++) { nz(i * 0.28, 0.14, 0.3, 'bandpass', 500, 1.5); pt(140, 0.1, 'square', i * 0.28, 0.08, -40); } },
  sick: () => (Math.random() < 0.55 ? PS.sneeze() : PS.cough()),
  purr: () => { const g0 = pgain(); if (!g0) return; const t = AC.currentTime, d = 1.3; const o = AC.createOscillator(), am = AC.createOscillator(), ag = AC.createGain(), a = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = 70; am.frequency.value = 24; ag.gain.value = 0.05; am.connect(ag); ag.connect(a.gain);
    const bq = AC.createBiquadFilter(); bq.type = 'lowpass'; bq.frequency.value = 500; a.gain.setValueAtTime(0.06, t); a.gain.setValueAtTime(0.06, t + d - 0.3); a.gain.linearRampToValueAtTime(0, t + d); o.connect(bq); bq.connect(a); a.connect(g0); o.start(t); am.start(t); o.stop(t + d); am.stop(t + d); },
  giggle: () => { for (let i = 0; i < 5; i++) pt(i % 2 ? 880 : 1046, 0.07, 'p25', i * 0.09, 0.12, i % 2 ? 60 : -60); },
  cuddle: () => (Math.random() < 0.55 ? PS.purr() : PS.giggle()),
  uiii: () => pt(420, 1.4, 'triangle', 0, 0.2, 900, 1),
  thump: () => { pt(130, 0.25, 'sine', 0, 0.5, -90); nz(0, 0.25, 0.25, 'lowpass', 400); },
  chirp: () => { for (let i = 0; i < 3; i++) pt(2200 + Math.random() * 900, 0.06, 'sine', i * 0.11, 0.08, 700); },
  shake: () => { PS.uiii(); setTimeout(() => psOk('shake') && PS.thump(), 1700); [2100, 2900, 3700, 4500].forEach(ms => setTimeout(() => psOk('shake') && PS.chirp(), ms)); },
  step: () => { pt(220 + Math.random() * 60, 0.03, 'square', 0, 0.06, -60); nz(0, 0.03, 0.05, 'lowpass', 600); },
  rain: () => { for (let i = 0; i < 8; i++) nz(i * 0.12 + Math.random() * 0.05, 0.03, 0.06 + Math.random() * 0.05, 'highpass', 3000 + Math.random() * 2000, 1); nz(0, 1.1, 0.03, 'bandpass', 2500, 0.5); },
  thunder: () => { nz(0, 2.4, 0.4, 'lowpass', 220, 1, 70); pt(55, 1.8, 'sine', 0.1, 0.15, -20); },
  weather: () => PS.rain(),
  // v3.181: Bedürfnisse + Ei (leise, weich)
  growl: () => { const v = .7 + Math.random() * .6; nz(0, 0.9 * v, 0.09, 'lowpass', 180, 6, 90); pt(70 + Math.random() * 15, 0.7 * v, 'sawtooth', 0.05, 0.05, -15, 1); nz(0.6 * v, 0.4, 0.06, 'lowpass', 260, 5, 120); },
  sigh: () => { nz(0, 0.8, 0.07, 'bandpass', 900, 1.2, 400); pt(420, 0.7, 'triangle', 0.05, 0.08, -200); },
  hiccup: () => { pt(700, 0.05, 'square', 0, 0.12, 300); nz(0, 0.04, 0.1, 'highpass', 1500); },
  knock: () => { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { pt(180 + Math.random() * 30, 0.05, 'triangle', i * 0.14, 0.3, -60); nz(i * 0.14, 0.03, 0.12, 'lowpass', 700); } },
  crackle: () => { for (let i = 0; i < 7; i++) nz(i * 0.07 + Math.random() * 0.04, 0.025, 0.12 + Math.random() * 0.1, 'highpass', 2500 + Math.random() * 2000, 1); },
  needs: () => PS.growl(), egg: () => PS.knock()
};
function psnd(name, key, force) { try { const k = key || name; if (!psOk(k, force) || !PS[name]) return; if (!force && typeof soundQuiet === 'function' && soundQuiet()) return; /* v3.180 Ruhezone: keine Pixelmonster-Geräusche */ if (!force && ['fly', 'snore', 'sick', 'rain', 'step'].includes(name) && typeof lifeQuiet === 'function' && lifeQuiet()) return; _psLevel = PS_LEVEL[name] ?? 1; try { PS[name](); } finally { _psLevel = 1; } _sndLast = Date.now(); } catch (e) { logErr('64:229', e); } }
// Dauer-Geräusche: Fliegen, Schnarchen, Krank, Regen – nur auf dem Pixel-Reiter, leise und mit Pausen
let _psT = 0;
setInterval(() => { try {
  const p = S.pet; if (!p || p.dead || p.stage === 0 || document.hidden || S.ui.tab !== 'pet' || $('#mod') || S.trip || mode !== 'normal') return; _psT++;
  if (p.poops && p.poops.length && _psT % 3 === 0 && Math.random() < 0.6) psnd('fly', 'flies');
  if (p.sleeping && !p.awakeUntil || (p.sleeping && p.awakeUntil < now())) { if (_psT % 2 === 0) psnd('snore'); }
  else if (p.sick && Math.random() < 0.18) psnd('sick');
  const wk = typeof wxKind === 'function' ? wxKind() : null; if (wk && ['drizzle', 'rain', 'storm', 'thunder'].includes(wk) && Math.random() < (wk === 'drizzle' ? 0.3 : 0.7)) psnd('rain', 'weather');
} catch (e) { logErr('64:238', e); } }, 3200);
// Laufen: Tapser, wenn sich das Pixelmonster bewegt
let _psLastX = null, _psStepT = 0;
function psStepCheck(p) { if (!p || p.x == null) return; const dx = _psLastX == null ? 0 : Math.abs(p.x - _psLastX); _psLastX = p.x; if (dx >= 0.5 && now() - _psStepT > 260 && !p.sleeping) { _psStepT = now(); psnd('step', 'steps'); } }
const PS_DEMO = {flies: 'fly', snore: 'snore', sick: 'sneeze', weather: 'rain', steps: 'step'};
// ---- Entwickler: Sound-Labor ----
function soundLab() {
  const all = [['eat', 'Schmatzen'], ['burp', 'Rülpsen'], ['drink', 'Schlürfen'], ['poop', 'Plopp'], ['fly', 'Fliege'], ['scrub', 'Schrubben'], ['splash', 'Platsch'], ['bling', 'Bling'], ['clean', 'Baden komplett'], ['snore', 'Schnarchen'], ['wake', 'Gähnen'], ['sneeze', 'Niesen'], ['cough', 'Husten'], ['purr', 'Schnurren'], ['giggle', 'Kichern'], ['uiii', 'Uiii'], ['thump', 'Plumps'], ['chirp', 'Vögelchen'], ['shake', 'Schütteln komplett'], ['step', 'Tapsen'], ['rain', 'Regen'], ['thunder', 'Donner']];
  const L = S.ui.slab = S.ui.slab || {f: 440, d: 0.3, w: 'square', sl: 0, vib: 0, nz: 0, nf: 1200, rep: 1, gap: 0.15};
  const body = openModal('🎛️ Sound-Labor', `<p class="muted">Alle Pixelmonster-Geräusche zum Anhören – und unten ein kleiner Synthesizer zum Selbst-Basteln.</p>
    <div class="labgrid">${all.map(([k, n]) => `<button class="btn sm" data-lab="${k}">▶ ${n}</button>`).join('')}</div>
    <h4 class="ngrp">EIGENER SOUND</h4>
    ${[['f', 'Tonhöhe (Hz)', 40, 2400, 10], ['d', 'Länge (s)', 0.03, 2, 0.01], ['sl', 'Rutschen (Hz)', -1500, 1500, 10], ['nz', 'Rauschen', 0, 0.6, 0.02], ['nf', 'Rausch-Filter (Hz)', 100, 6000, 50], ['rep', 'Wiederholungen', 1, 8, 1], ['gap', 'Abstand (s)', 0.03, 0.6, 0.01]].map(([k, n, a, b, st]) => `<div class="labrow"><label>${n} <b id="lv_${k}">${L[k]}</b></label><input type="range" min="${a}" max="${b}" step="${st}" data-lk="${k}" value="${L[k]}"></div>`).join('')}
    <div class="seg" id="labw">${['square', 'p25', 'p12', 'triangle', 'sine', 'sawtooth'].map(w => `<button data-lw="${w}" class="${L.w === w ? 'on' : ''}">${{square: '▢ Rechteck', p25: '25 %', p12: '12 %', triangle: '△ Dreieck', sine: '∿ Sinus', sawtooth: '⩘ Säge'}[w]}</button>`).join('')}</div>
    <div class="row mt" style="gap:6px"><button class="btn pri" id="labplay">▶ Abspielen</button><label class="favupd"><input type="checkbox" id="labvib" ${L.vib ? 'checked' : ''}> Vibrato</label></div>
    <p class="hint">Gefällt dir ein Sound? Schick mir die Werte (Tonhöhe, Länge …), dann baue ich ihn als Geräusch ein.</p>`);
  readable(body); audio();
  body.querySelectorAll('[data-lab]').forEach(b => b.onclick = () => psnd(b.dataset.lab, null, true));
  body.querySelectorAll('[data-lk]').forEach(r => r.oninput = () => { L[r.dataset.lk] = +r.value; $('#lv_' + r.dataset.lk, body).textContent = r.value; });
  body.querySelectorAll('[data-lw]').forEach(b => b.onclick = () => { L.w = b.dataset.lw; body.querySelectorAll('[data-lw]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#labvib', body).onchange = e => { L.vib = e.target.checked ? 1 : 0; };
  $('#labplay', body).onclick = () => { audio(); for (let i = 0; i < L.rep; i++) { const t = i * (L.d + L.gap); pt(L.f, L.d, L.w, t, 0.25, L.sl, L.vib); if (L.nz > 0) nz(t, L.d, L.nz, 'lowpass', L.nf); } };
}

