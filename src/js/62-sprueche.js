/* ================= SPRÜCHE: MEHR AUSWAHL, GEDÄCHTNIS, GESPRÄCHIGKEIT (v3.248) ================= */
// Ergänzt die Sprüche aus 62-speech-daily-scenes.js (SAY, SAY_LINE, BABBLE) und bringt neue Anlässe dazu.
// Regeln für neue Sprüche: keine Emojis (Pixelwelt), kurz genug für die Blase, nie belehrend.
// Platzhalter: {name} = Name aus dem Profil (solche Sprüche fallen weg, wenn kein Name da ist oder die Ansprache aus ist),
//              {pet}  = Name des Pixelmonsters.
// sayPick merkt sich je Topf die zuletzt gesagten Sprüche (S.sayMem) – derselbe Satz kommt erst wieder, wenn der Topf weitgehend durch ist.

const SAY_MORE = {
  hunger: [['Ich hab gerade an einen Keks gedacht. Jetzt ist der Bauch beleidigt.', 'grumble'], ['Mein Magen spielt Schlagzeug. Ganz laut.', 'grumble'], ['Essen wäre jetzt eine sehr gute Quest.', 'look'], ['Ich würde sogar Gemüse essen. So hungrig bin ich.', 'look'],
    ['Riechst du das? Nein? Ich auch nicht. Deshalb hab ich ja Hunger.', 'look'], ['Mein Bauch sagt: Fütterungszeit!', 'hop'], ['{name}, nur ein kleiner Happen? Biiitte?', 'look']],
  fun: [['Ich hab gerade mit meinem Schatten Fangen gespielt. Er hat gewonnen.', 'look'], ['Langeweile-Level: über 9000. Gefühlt.', 'look'], ['Ein Minispiel? Nur eine Runde?', 'hop'], ['Ich hab mir selbst einen Witz erzählt. Kannte ich schon.', 'laugh'],
    ['Wenn mir noch langweiliger wird, fang ich an, Pixel umzusortieren.', 'look'], ['Spielzeit! Bitte! Ich bin ganz brav!', 'hop'], ['{name}, spielst du was mit mir?', 'wave']],
  hygiene: [['Ich glaub, ich hab einen Krümel-Umhang.', 'look'], ['Waschen wäre jetzt gar nicht so schlecht …', 'look'], ['Mein Glanz ist irgendwie weg.', 'look'], ['Ein Bad und ich bin wie neu, versprochen.', 'hop'], ['Selbst der Staub findet mich zu staubig.', 'sneeze']],
  energy: [['Meine Batterie blinkt rot.', 'yawn'], ['Ich schlaf gleich im Stehen ein …', 'yawn'], ['Nur fünf Minuten … oder fünfzig …', 'yawn'], ['Ich bin im Energiesparmodus.', 'yawn'], ['Licht aus wäre jetzt ein Traum.', 'yawn']],
  sick: [['Ich bin ganz heiß und kalt gleichzeitig …', 'grumble'], ['Mein Kopf brummt wie ein alter Lüfter.', 'grumble'], ['Ein bisschen Medizin und viel Ruhe, dann geht es wieder.', 'look'], ['Bleibst du ein bisschen bei mir?', 'look']],
  poop: [['Das riecht verdächtig nach Aufräumen.', 'look'], ['Da drüben ist ein kleines Problem. Ein braunes.', 'look'], ['Ich hab da was hinterlassen. Ein Geschenk. Irgendwie.', 'look'], ['Wegmachen? Bitte? Ich guck auch weg.', 'look']],
  quest: [['Erledigt! Ich mach einen Haken in die Luft.', 'hop'], ['Das war stark. Richtig stark.', 'wave'], ['Quest geschafft, Pixel glücklich.', 'spinjump'], ['Noch so eine und ich brauch eine größere Krone.', 'spinjump'], ['Das gibt Erfahrungspunkte! Ich spür es im Bauch.', 'hop'],
    ['Du machst das, ich jubel. Teamwork!', 'dance'], ['Einfach gemacht. So geht das.', 'wave'], ['Ich hab mitgezählt. Das war eine gute.', 'look'], ['High five! Also … so in etwa.', 'wave'], ['Gut gemacht, {name}!', 'hop'], ['Level-Up-Gefühl! Auch wenn es noch keins ist.', 'spinjump'], ['Schritt für Schritt, Quest für Quest.', 'hop']],
  questFirst: [['Die erste Quest des Tages! Der Anfang ist gemacht.', 'spinjump'], ['Erste Quest geschafft! Jetzt läuft es.', 'hop'], ['Der Tag hat offiziell begonnen. Mit einem Haken!', 'wave'], ['Eins! Der schwerste Schritt ist immer der erste.', 'hop'], ['Guter Start, {name}!', 'wave']],
  questLate: [['So spät noch fleißig? Respekt.', 'yawn'], ['Kurz vor Mitternacht noch eine Quest. Du bist ein Nachtfalke.', 'look'], ['Geschafft! Und jetzt ab ins Bett, ja?', 'yawn'], ['Späte Quests zählen genauso. Gut gemacht.', 'wave']],
  questEarly: [['So früh schon eine Quest! Die Sonne ist neidisch.', 'stretch'], ['Frühaufsteher-Bonus! Also gefühlt.', 'spinjump'], ['Noch vor dem Frühstück? Wow.', 'hop'], ['Der frühe Vogel fängt die Quest.', 'wave']],
  allDone: [['Alles abgehakt! Ich mach eine Ehrenrunde.', 'spinjump'], ['Liste leer, Herz voll.', 'dance'], ['Der Tag ist durchgespielt! Hundert Prozent!', 'dance'], ['Alle Quests geschafft. Ich bin sprachlos. Fast.', 'spinjump'], ['{name}, du hast heute alles geschafft!', 'dance']],
  back: [['Da bist du! Ich hab extra nicht ohne dich gespielt.', 'wave'], ['Endlich! Ich hab schon Löcher in die Luft gestarrt.', 'hop'], ['Willkommen zurück im Pixel-Hauptquartier!', 'wave'], ['Hey {name}! Schön, dich zu sehen.', 'wave'], ['Ich hab gehört, wie du gekommen bist. Also, gespürt.', 'hop']],
  morning: [['Morgen! Was steht heute auf der Liste?', 'stretch'], ['Guten Morgen! Ich hab schon wach geübt.', 'stretch'], ['Ein neuer Tag, ganz frisch ausgepackt.', 'wave'], ['Kaffee für dich, Pixelsaft für mich.', 'stretch'], ['Guten Morgen, {name}! Bereit?', 'wave'], ['Hast du gut geschlafen? Ich hab von Quests geträumt.', 'stretch']],
  evening: [['Der Abend ist zum Runterkommen da.', 'stretch'], ['Feierabend? Den hast du dir verdient.', 'wave'], ['Bald wird es dunkel. Ich mag die Ruhe.', 'look'], ['Heute war viel los. Oder? Erzähl mal.', 'look'], ['Gemütlich machen, {name}?', 'yawn']],
  friday: [['Freitag! Die Woche ist fast durchgespielt.', 'dance'], ['Freitagsgefühl aktiviert.', 'spinjump'], ['Noch ein bisschen, dann ist Wochenende!', 'hop']],
  monday: [['Montag. Ich hab mir extra Mut eingepackt.', 'stretch'], ['Neue Woche, leere Liste, alles möglich.', 'wave'], ['Montage sind wie Bosse. Klein machen und besiegen.', 'hop']],
  wednesday: [['Mittwoch! Bergfest! Die Hälfte ist geschafft.', 'spinjump'], ['Halbzeit der Woche. Weiter so!', 'hop'], ['Mittwoch ist der Gipfel. Ab jetzt geht es bergab. Im guten Sinn.', 'wave']],
  tap: [['Huch! Du hast mich erwischt.', 'laugh'], ['Ich bin ganz Ohr. Also, ganz Pixel.', 'look'], ['Nicht so doll, ich bin aus Pixeln!', 'laugh'], ['Noch einmal und ich kicher.', 'laugh'], ['Ja? Was gibt es?', 'look'], ['Du da! Ich mag dich.', 'wave'], ['Pling! Treffer!', 'hop'], ['Hallo {name}!', 'wave'], ['Kitzelangriff erkannt!', 'laugh'], ['Ich wackel extra für dich.', 'dance']],
  random: [['Ich hab beschlossen, heute besonders flauschig zu sein.', 'spinjump'], ['Manchmal starre ich einfach ins Display. Das ist meine Meditation.', 'look'], ['Ich glaube, ich bin heute ein bisschen gewachsen. Innerlich.', 'stretch'], ['Wenn ich groß bin, will ich einen eigenen Speicherstand.', 'look'],
    ['Ich hab den Boden poliert. Mit meinem Bauch.', 'laugh'], ['Weißt du, was ich mag? Dich. Und Kekse. In der Reihenfolge.', 'hop'], ['Ich hab mir einen Plan gemacht: Erst wackeln, dann schauen.', 'dance'], ['Ein Pixel allein ist klein. Viele Pixel sind ich.', 'look'],
    ['Ich hab gerade ganz laut nachgedacht. Hast du es gehört?', 'look'], ['Ich hab einen Lieblingspixel. Verrat ich aber nicht.', 'laugh'], ['Ich glaub, im Gehäuse wohnt ein Echo. Hallo? Hallo …', 'look'], ['Ich bin sehr gut darin, nichts zu tun. Profi-Niveau.', 'stretch'],
    ['Wenn ich hüpfe, hüpft die Welt kurz mit.', 'hop'], ['Hab ich dir schon gesagt, dass du das gut machst?', 'wave'], ['Ich übe meinen Siegertanz. Für später.', 'dance'], ['Ich hab mal nachgezählt: Ich bin genau richtig groß.', 'look'],
    ['Pause ist auch eine Leistung. Merk dir das.', 'stretch'], ['Kleine Schritte sind auch Schritte.', 'wave'], ['Mein Lieblingsgeräusch? Das Häkchen-Pling.', 'hop'], ['Ich hab einen Plan B. Und einen Plan C. Plan A ist kuscheln.', 'laugh']],
  wearing: [['Mein Outfit sitzt heute perfekt.', 'spinjump'], ['Ich fühl mich so stylisch, ich könnte auf ein Cover.', 'spinjump'], ['Sieht man, dass ich mich schick gemacht hab?', 'wave']],
  weekend: [['Wochenende! Ausschlafen ist auch eine Quest.', 'stretch'], ['Heute machen wir alles ein bisschen langsamer.', 'stretch'], ['Wochenend-Modus: an.', 'dance'], ['Was machen wir heute Schönes?', 'look']],
  afternoon: [['Zeit für eine kleine Pause zwischendurch?', 'stretch'], ['Nachmittag! Der beste Moment für eine Mini-Quest.', 'hop'], ['Kurz strecken, dann weiter.', 'stretch'], ['Ich hab gerade ein Sonnenbad im Display genommen.', 'look']],
  night: [['Die Pixel schlafen schon. Fast alle.', 'yawn'], ['Nachts ist es so still hier drin.', 'look'], ['Gute Nacht wäre jetzt eine gute Idee.', 'yawn'], ['Ich bleib wach, bis du schläfst. Versprochen.', 'yawn']],
  foe: [['Der Boss schaut schon nervös. Zu Recht.', 'hop'], ['Jede Quest ist ein Treffer gegen den Boss.', 'wave'], ['Ich hab den Gegner im Blick. Er mich auch. Unheimlich.', 'look'], ['Zusammen machen wir den platt. Ganz sicher.', 'hop']],
  streak: [['Unsere Serie ist länger als mein Schwanz. Viel länger.', 'spinjump'], ['Tag für Tag dabei. Das ist echte Ausdauer.', 'hop'], ['Nicht abreißen lassen, ja? Ich glaub an dich.', 'wave'], ['Serien sind wie Ketten aus Gold.', 'spinjump']],
  low: [['Heute machen wir es klein und gemütlich.', 'wave'], ['Weniger ist heute mehr.', 'stretch'], ['Du musst heute gar nichts beweisen.', 'wave'], ['Eine Sache reicht. Wirklich.', 'hop']],
  lunch: [['Mittagspause? Ich teil mein Pixelbrot.', 'look'], ['Hast du schon was gegessen?', 'look'], ['Mittagszeit! Kurz durchatmen.', 'stretch'], ['Halbzeit am Tag. Wie läuft es?', 'wave']],
  openOne: [['Nur noch eine Quest! Dann ist alles geschafft.', 'hop'], ['Eine noch! Ich halt dir die Daumen.', 'wave'], ['Eine einzige Quest steht noch. Die schaffst du.', 'hop'], ['Fast fertig, {name}! Nur noch eine.', 'spinjump']],
  openMany: [['Viel auf der Liste heute. Fang mit der kleinsten an.', 'look'], ['Eins nach dem anderen. Nicht alles auf einmal.', 'wave'], ['Große Liste? Wir zerlegen sie in kleine Happen.', 'hop'], ['Heute ist ein Tag für einen Plan. Welche zuerst?', 'look']],
  noneYet: [['Noch keine Quest heute? Eine kleine geht immer.', 'look'], ['Wie wäre es mit der leichtesten Quest zuerst?', 'wave'], ['Ich wart schon ganz gespannt auf den ersten Haken.', 'look'], ['Noch ist Zeit. Ganz in Ruhe.', 'stretch']],
  happy: [['Mir geht es richtig gut. Danke, dass du dich kümmerst.', 'dance'], ['Satt, sauber, ausgeschlafen und gut gelaunt. Perfekt.', 'spinjump'], ['Ich bin so zufrieden, ich könnte schnurren.', 'hop'], ['Alles im grünen Bereich!', 'wave']],
  wise: [['Weißt du, früher war ich nur ein Ei. Und jetzt schau mich an.', 'look'], ['Ich hab schon viel gesehen. Und viele Quests.', 'look'], ['Groß werden geht langsam. Genau wie gute Gewohnheiten.', 'wave'], ['Ein kleiner Schritt jeden Tag ist mehr als ein großer einmal.', 'look'], ['Wir sind ein gutes Team geworden.', 'wave']],
  small: [['Ich bin noch klein, aber ich wachse jeden Tag!', 'hop'], ['Wenn ich groß bin, werd ich so stark wie du.', 'spinjump'], ['Ist die Welt eigentlich immer so groß?', 'look'], ['Ich lern noch. Aber schnell!', 'hop']],
  name: [['Weißt du, {name}, ich bin froh, dass es dich gibt.', 'wave'], ['{name}! Ich hab deinen Namen geübt. Klingt gut, oder?', 'hop'], ['Na, {name}, was machen wir heute?', 'look'], ['{name} und {pet}. Klingt nach einem Team.', 'spinjump'], ['Hey {name}, denk an eine kleine Pause.', 'stretch']],
  rare: [['Psst … ich hab ein Geheimnis: Ich kann rückwärts blinzeln.', 'look'], ['Gerade ist mir ein Pixel runtergefallen. Hab ihn wieder drangesteckt.', 'laugh'], ['Ich hab im Gehäuse einen versteckten Raum gefunden. Er war leer. Leider.', 'look'], ['Heute ist ein seltener Tag. Ich spür so was.', 'spinjump'], ['Ich bin ein seltener Spruch. Du hast mich gefunden!', 'dance']],
  advent: [['Adventszeit! Ich hab schon ein Lichtlein angemacht.', 'wave'], ['Riecht es hier nach Plätzchen? Ich hoff es.', 'look'], ['Jeden Tag ein Türchen, jeden Tag eine Quest.', 'hop'], ['Es wird gemütlich draußen. Und hier drin auch.', 'stretch']],
  xmas: [['Frohe Weihnachten! Ich hab dir ein Pixel-Geschenk gemacht. Es ist unsichtbar.', 'dance'], ['Weihnachten! Heute darf alles ein bisschen langsamer gehen.', 'stretch'], ['Ich hab mir gewünscht, dass du eine schöne Zeit hast.', 'wave']],
  newyear: [['Bald ein neues Jahr! Neue Quests, neues Glück.', 'spinjump'], ['Gute Vorsätze? Wir machen kleine draus.', 'wave'], ['Prosit Neujahr! Mit Pixelsaft.', 'dance']],
  winter: [['Draußen ist es kalt. Hier drin bleibt es warm.', 'look'], ['Im Winter kuschel ich mich gern ins Display.', 'stretch'], ['Kurze Tage, lange Nächte. Gut für Gemütlichkeit.', 'yawn']],
  spring: [['Frühling! Alles fängt wieder an zu wachsen. Ich auch.', 'stretch'], ['Riechst du das? Frühling!', 'look'], ['Die Tage werden länger. Mehr Zeit für Quests.', 'hop']],
  summer: [['Sommer! Denk ans Trinken, ja?', 'look'], ['Es ist so warm, ich bin ein Pixel-Pudding.', 'yawn'], ['Lange helle Abende. Herrlich.', 'stretch']],
  autumn: [['Herbst. Die Blätter fallen, die Quests bleiben.', 'look'], ['Herbstzeit ist Kuschelzeit.', 'stretch'], ['Draußen wird es bunt. Und windig.', 'look']],
};
Object.keys(SAY_MORE).forEach(k => { SAY[k] = (SAY[k] || []).concat(SAY_MORE[k]); });

const SAY_LINE_MORE = {
  glut: [['Mein Schwanz glüht heute besonders hell.', 'spinjump'], ['Ich hab beim Niesen fast den Teppich angezündet.', 'sneeze'], ['Drachen sind nicht gefährlich. Nur warm.', 'wave'], ['Ich wärm dir die Hände, wenn du magst.', 'hop'], ['Eines Tages flieg ich. Ganz bestimmt.', 'look'], ['Feuer frei! … war nur ein kleines Wölkchen.', 'laugh']],
  welle: [['Ich schweb heute auf Wolke sieben.', 'look'], ['Meine Glocke leuchtet, wenn ich mich freue. Jetzt gerade!', 'spinjump'], ['Im Meer gibt es keine Termine. Nur Strömungen.', 'look'], ['Blubb. Das heißt: Ich hab dich lieb.', 'hop'], ['Ich bin zu 98 Prozent Wasser und zu 2 Prozent Glitzer.', 'laugh'], ['Wellenrauschen hilft beim Konzentrieren.', 'look']],
  spross: [['Ich glaub, ich bin über Nacht gewachsen. Pilze machen das so.', 'stretch'], ['Moos ist mein Lieblingsteppich.', 'look'], ['Mein Hut ist neu gepunktet.', 'spinjump'], ['Ich wurzel mich kurz ein. Nur ein bisschen.', 'stretch'], ['Im Wald ist es ruhig. Hier auch, wenn du willst.', 'look'], ['Regen? Für mich ist das Wellness.', 'hop']],
  funke: [['Meine Antennen empfangen gute Laune.', 'spinjump'], ['Das Mutterschiff fragt, ob du genug Wasser trinkst.', 'look'], ['Auf der Erde ist alles so … pixelig. Ich mag das.', 'look'], ['Ich hab ein Signal gesendet: Mein Mensch ist super.', 'wave'], ['Bieep. Übersetzt: Weiter so!', 'hop'], ['Ich hab drei Augen und alle schauen auf dich.', 'laugh']],
  schatten: [['Ich bin heute besonders durchsichtig. Das ist Stil.', 'spinjump'], ['Buh! … war nur ein Probe-Buh.', 'laugh'], ['Geister mögen Ruhe. Und Gesellschaft. Beides.', 'look'], ['Ich schwebe, also bin ich.', 'look'], ['Nachts leuchte ich ein bisschen. Für dich.', 'wave'], ['Ich spuk hier nur ein wenig rum. Ganz harmlos.', 'hop']],
  kristall: [['Ich hab heute meine Kanten poliert.', 'spinjump'], ['Ein Kristall wächst langsam. Aber er bleibt.', 'look'], ['Mein Kern leuchtet, wenn du eine Quest schaffst.', 'hop'], ['Ich bin hart im Nehmen und weich im Herzen.', 'wave'], ['Licht fällt rein, Regenbogen kommt raus.', 'look'], ['Klirr. Das war ein Freudensprung.', 'hop']],
};
Object.keys(SAY_LINE_MORE).forEach(k => { SAY_LINE[k] = (SAY_LINE[k] || []).concat(SAY_LINE_MORE[k]); });

const SAY_SHAKE = [['Hui! Alles dreht sich … 💫', null], ['Waaah! Wer hat das Erdbeben bestellt?!', null], ['Ich seh Vögelchen … so viele Vögelchen 🐦', null], ['Nochmal! … Nein, doch nicht. 😵‍💫', null], ['Mein Kopf ist eine Waschmaschine.', null],
  ['Oben ist unten und unten ist … wo?', null], ['Achterbahn ohne Ticket!', null], ['Ich glaub, mein Bauch ist noch woanders.', null], ['Erdbebenstufe: Pixel-Wackelpudding.', null], ['Warn mich das nächste Mal vor!', null], ['Das war wild. Aber nicht nochmal. Okay, vielleicht.', null]];
BABBLE.push('Pa-pa-pa!', 'Ooh!', 'Bubu!', 'Nana?', 'Hiii!', 'Dü-dü!', 'Mimimi', 'Brrrr!', 'Ja-ja!', 'Wa?', 'Pfff!', 'Ei-ei!');

/* ---------- v3.252: Sprüche-Buch (Upgrade, 46-upgrades.js) – Witze und Zocker-Sprüche ---------- */
SAY.witz = [['Was macht ein Pixel im Fitnessstudio? Er trainiert seine Auflösung.', 'laugh'], ['Warum sind Geister schlechte Lügner? Man sieht direkt durch sie durch.', 'laugh'],
  ['Wie nennt man einen Bumerang, der nicht zurückkommt? Stock.', 'laugh'], ['Treffen sich zwei Pixel. Sagt der eine: Wir sollten uns öfter sehen. Höhere Auflösung!', 'laugh'],
  ['Ich wollte einen Witz über Zeit erzählen. Aber dafür ist es noch zu früh.', 'laugh'], ['Was ist grün und klopft an die Tür? Ein Klopfsalat.', 'laugh'],
  ['Warum hat der Computer Hunger? Er hat nur Bytes gegessen.', 'laugh'], ['Ich kenne einen Witz über Ufos. Der ist aber nicht von dieser Welt.', 'laugh']];
SAY.gamer = [['Speicherpunkt erreicht. Gut gemacht!', 'spinjump'], ['Heute im Koop-Modus: du und ich.', 'wave'], ['Achievement freigeschaltet: Pixelmon gefüttert! … also bald, hoffentlich.', 'look'],
  ['Mein Ping zu dir ist super. Null Lag.', 'hop'], ['Ich hab noch drei Leben. Glaub ich.', 'look'], ['Respawn in drei, zwei, eins … ach nee, ich bin ja noch da.', 'laugh'],
  ['Wer braucht Cheats, wenn er dich hat?', 'wave'], ['Endboss Alltag? Den schaffen wir mit Teamwork.', 'hop']];

/* ---------- v3.253: Reaktion auf neue Sticker ({stk} = Name) ---------- */
SAY.sticker = [['Oh, {stk}! Der steht uns richtig gut.', 'spinjump'], ['Neuer Sticker! {stk} ist mein neuer Lieblingsplatz.', 'hop'], ['{stk}? Sieht super aus!', 'wave'],
  ['Jetzt ist unser Gerät noch schöner. Danke für {stk}!', 'dance'], ['Ich hab {stk} gleich mal angestarrt. Gefällt mir.', 'look'], ['Sticker-Profi am Werk! {stk} sitzt perfekt.', 'spinjump']];

/* ---------- v3.253: Sprüche je Hintergrund-Thema ---------- */
const BG_THEME = {
  strand: ['bg_strand', 'bg_insel', 'bg_px_tropischer_strand', 'bg_sonnenuntergang', 'bg_leuchtturm'], wald: ['bg_wald', 'bg_pilzwald', 'bg_px_waldlichtung'],
  wiese: ['bg_wiese', 'bg_px_sonnige_wiese', 'bg_px_blumenzaun', 'bg_px_windmuehlenhuegel', 'bg_px_bauernhof', 'bg_spielplatz', 'bg_gewaechshaus'],
  winter: ['bg_schnee', 'bg_polar', 'bg_winterdorf', 'bg_px_schneelandschaft'], weltall: ['bg_weltall', 'bg_mondbasis', 'bg_raumschiff', 'bg_schwarzesloch', 'bg_px_weltraum'],
  wasser: ['bg_unterwasser', 'bg_korallen', 'bg_tiefsee', 'bg_px_unterwasserwelt'], stadt: ['bg_stadt', 'bg_arcade', 'bg_jahrmarkt', 'bg_bahnhof'],
  grusel: ['bg_spukschloss', 'bg_kuerbis', 'bg_px_geisterstunde', 'bg_burg'], zuhause: ['bg_zimmer', 'bg_retrozimmer', 'bg_advent', 'bg_kueche', 'bg_cafe'],
  berge: ['bg_berge', 'bg_px_felsige_huegel', 'bg_vulkan', 'bg_kristallhoehle', 'bg_drachenhort'], wueste: ['bg_wueste', 'bg_px_wuestenlandschaft'],
  bluete: ['bg_kirsch', 'bg_kirschblueten', 'bg_px_kirschblueten_garten'], herbst: ['bg_herbstpark', 'bg_px_goldener_herbst'], himmel: ['bg_wolken', 'bg_regenbogeninsel', 'bg_px_regenbogenhimmel'],
  werkstatt: ['bg_werkstatt', 'bg_dojo', 'bg_bibliothek'],
};
function bgTheme(id) { for (const [k, L] of Object.entries(BG_THEME)) if (L.includes(id)) return k; return null; }
SAY.bgt_strand = [['Der Sand ist so schön warm.', 'stretch'], ['Hörst du die Wellen? Rausch … rausch …', 'look'], ['Ich bau gleich eine Sandburg. Eine kleine.', 'hop']];
SAY.bgt_wald = [['Im Wald riecht alles nach Moos.', 'look'], ['Hat da gerade ein Eichhörnchen geguckt?', 'look'], ['Bäume sind die besten Zuhörer.', 'stretch']];
SAY.bgt_wiese = [['Die Blumen kitzeln an den Füßen.', 'laugh'], ['Ich zähl die Schmetterlinge. Einer, zwei …', 'look'], ['Frische Luft macht frische Laune.', 'stretch']];
SAY.bgt_winter = [['Brrr, hier ist es frisch!', 'sneeze'], ['Soll ich einen Schneepixel rollen?', 'hop'], ['Ich hinterlasse Fußspuren im Schnee.', 'look']];
SAY.bgt_weltall = [['Schwerelos! Fast.', 'spinjump'], ['Ich wink mal der Erde. Hallo!', 'wave'], ['So viele Sterne, so viele Möglichkeiten.', 'look']];
SAY.bgt_wasser = [['Blubb. Hier unten ist es ruhig.', 'look'], ['Ein Fisch hat mich angeguckt. Ich hab zurückgeguckt.', 'look'], ['Ich halte die Luft an. Also, virtuell.', 'hop']];
SAY.bgt_stadt = [['Die Stadt schläft nie. Ich manchmal schon.', 'yawn'], ['So viele Lichter!', 'look'], ['Hier ist immer was los.', 'hop']];
SAY.bgt_grusel = [['Huuuh … war das ein Geräusch?', 'look'], ['Ich bin nicht ängstlich. Nur vorsichtig.', 'look'], ['Gruselig gemütlich hier.', 'laugh']];
SAY.bgt_zuhause = [['Zuhause ist es doch am schönsten.', 'stretch'], ['Ich mag unsere kleine Bude.', 'wave'], ['Gemütlich hier, oder?', 'stretch']];
SAY.bgt_berge = [['Von hier oben sieht alles so klein aus.', 'look'], ['Gipfelstürmer-Pixel meldet sich!', 'spinjump'], ['Die Luft ist hier so klar.', 'stretch']];
SAY.bgt_wueste = [['Wasser! Ich brauch Wasser! … Spaß.', 'laugh'], ['Ein Kaktus hat mir zugewinkt.', 'wave'], ['Heiß hier. Richtig heiß.', 'yawn']];
SAY.bgt_bluete = [['Überall Blüten! Ich fang eine.', 'hop'], ['Rosa ist eindeutig meine Farbe.', 'spinjump'], ['Das ist der schönste Ort zum Nachdenken.', 'look']];
SAY.bgt_herbst = [['Das Laub raschelt so schön.', 'look'], ['Ich spring gleich in den Blätterhaufen!', 'hop'], ['Herbstfarben sind die besten.', 'stretch']];
SAY.bgt_himmel = [['Über den Wolken ist alles leicht.', 'spinjump'], ['Ich hab einen Regenbogen angefasst. Fast.', 'look'], ['Hier oben träumt es sich gut.', 'yawn']];
SAY.bgt_werkstatt = [['Hier wird geschraubt, gelernt und trainiert.', 'hop'], ['Werkzeug bereit, Laune bereit.', 'wave'], ['In der Werkstatt ist immer was zu tun.', 'look']];

/* ---------- Gesprächigkeit und Ansprache ---------- */
const TALK_LVL = {
  wenig:  { label: 'Wenig – nur Wichtiges',    gap: 120000, every: .5,  p: .35 },
  normal: { label: 'Normal',                   gap: 45000,  every: 1,   p: .55 },
  viel:   { label: 'Viel – plaudert gern',     gap: 25000,  every: 1.8, p: .8 },
};
function talkLvl() { return TALK_LVL[S.settings && S.settings.talkLvl] || TALK_LVL.normal; }
const talkNameOn = () => !!(S.profile && S.profile.name && String(S.profile.name).trim() && S.settings.talkName !== false);

/* ---------- Auswahl mit Gedächtnis ---------- */
const sayTxt = e => Array.isArray(e) ? e[0] : e;
const SAY_MEM_MAX = 12;
function sayFill(t) {
  if (typeof t !== 'string') return t;
  const nm = talkNameOn() ? String(S.profile.name).trim() : 'du', pn = S.pet && S.pet.name ? S.pet.name : 'ich';
  return t.replace(/\{name\}/g, nm).replace(/\{pet\}/g, pn);
}
function sayPick(key, L) {
  const nm = talkNameOn();
  const c = (L || []).filter(e => typeof sayTxt(e) === 'string' && (nm || !/\{name\}/.test(sayTxt(e))));
  if (!c.length) return null;
  if (!S.sayMem || typeof S.sayMem !== 'object') S.sayMem = {};
  const mem = Array.isArray(S.sayMem[key]) ? S.sayMem[key].filter(x => typeof x === 'string') : [];
  const id = e => sayTxt(e).slice(0, 28);
  const fresh = c.filter(e => !mem.includes(id(e)));
  const e = pick(fresh.length ? fresh : c);
  mem.push(id(e)); const keep = Math.max(1, Math.min(SAY_MEM_MAX, Math.floor(c.length * .7))); while (mem.length > keep) mem.shift();
  S.sayMem[key] = mem;
  return e;
}

/* ---------- Neue Anlässe für randomTalk ---------- */
function sayOpenCount() {
  const k = dkey(); let open = 0, done = 0;
  (S.habits || []).forEach(x => { if (x.archived || !isSched(x, k)) return; if (doneOn(x, k)) done++; else open++; });
  return { open, done };
}
function sayContexts(pool, p, h, wd) {
  try {
    const d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    if (h >= 11 && h < 14) pool.push('lunch');
    if (wd === 3) pool.push('wednesday');
    if (m === 12 && day >= 24 && day <= 26) pool.push('xmas', 'xmas');
    else if (m === 12 && day < 24) pool.push('advent');
    if ((m === 12 && day === 31) || (m === 1 && day === 1)) pool.push('newyear', 'newyear');
    pool.push(m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn');
    const { open, done } = sayOpenCount();
    if (open === 1) pool.push('openOne', 'openOne'); else if (open >= 4 && h >= 10) pool.push('openMany');
    if (!done && open && h >= 15) pool.push('noneYet');
    const st = p.st || {}; if (['hunger', 'fun', 'hygiene', 'energy'].every(x => (st[x] || 0) > 75) && !p.sick) pool.push('happy');
    if (p.stage >= 7) pool.push('wise'); else if (p.stage <= 4) pool.push('small');
    if (talkNameOn()) pool.push('name');
    { const th = S.settings && bgTheme(S.settings.bg); if (th && SAY['bgt_' + th]) pool.push('bgt_' + th); } /* v3.253: Ort */
    if (typeof has === 'function' && has('spruchbuch')) pool.push('witz', 'gamer'); /* v3.252: Sprüche-Buch */
    if (Math.random() < .04) pool.push('rare');
  } catch (e) { logErr('sprueche:ctx', e); }
}
// Quest-Spruch passend zum Moment: erste des Tages, sehr früh oder sehr spät
function sayQuestKey() {
  try {
    const h = new Date().getHours(), { done } = sayOpenCount();
    if (done === 1 && Math.random() < .7) return 'questFirst';
    if ((h >= 22 || h < 4) && Math.random() < .6) return 'questLate';
    if (h >= 4 && h < 8 && Math.random() < .6) return 'questEarly';
  } catch (e) { logErr('sprueche:qk', e); }
  return 'quest';
}
