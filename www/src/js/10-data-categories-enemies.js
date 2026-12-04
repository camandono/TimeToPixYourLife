/* ================= KATEGORIEN & EIGENSCHAFTEN ================= */
const CATS = [
  {id:'fit',    name:'Fitness & Bewegung',   short:'Fitness',   col:'#1fb6f0', icon:'dumbbell', trait:'Stärke',    tk:'STR', desc:'Sport, Spaziergänge, Dehnen'},
  {id:'health', name:'Gesundheit & Schlaf',  short:'Gesundheit',col:'#ff6fae', icon:'heart',    trait:'Vitalität', tk:'VIT', desc:'Schlaf, Pausen, Körperpflege'},
  {id:'food',   name:'Ernährung & Trinken',  short:'Ernährung', col:'#4cc93a', icon:'apple',    trait:'Ausdauer',  tk:'AUS', desc:'Wasser, Obst, selbst kochen'},
  {id:'mind',   name:'Geist & Achtsamkeit',  short:'Geist',     col:'#8a5cf0', icon:'moon',     trait:'Weisheit',  tk:'WEI', desc:'Meditation, Tagebuch, Handy-Pause'},
  {id:'crea',   name:'Kreativität & Hobbys', short:'Kreativ',   col:'#ff9a1f', icon:'brush',    trait:'Fantasie',  tk:'FAN', desc:'Zeichnen, Musik, Basteln, Projekte'},
  {id:'learn',  name:'Lernen & Arbeit',      short:'Lernen',    col:'#2f6fe8', icon:'book',     trait:'Intellekt', tk:'INT', desc:'Lesen, Kurse, Fokus-Arbeit'},
  {id:'money',  name:'Finanzen',             short:'Finanzen',  col:'#e8c21a', icon:'coin',     trait:'Weitsicht', tk:'WTS', desc:'Sparen, Haushaltsbuch, Budget'},
  {id:'social', name:'Soziales & Familie',   short:'Soziales',  col:'#18b8a8', icon:'people',   trait:'Empathie',  tk:'EMP', desc:'Anrufen, Treffen, Helfen'},
  {id:'home',   name:'Haushalt & Ordnung',   short:'Haushalt',  col:'#9a6a42', icon:'house',    trait:'Ordnung',   tk:'ORD', desc:'Aufräumen, Wäsche, Abwasch'},
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const RANKS = {E:{xp:5,c:3,dmg:5,n:'ganz leicht'}, D:{xp:10,c:6,dmg:8,n:'leicht'}, C:{xp:15,c:9,dmg:12,n:'mittel'}, B:{xp:25,c:15,dmg:18,n:'schwer'}, A:{xp:40,c:24,dmg:25,n:'sehr schwer'}, S:{xp:60,c:36,dmg:35,n:'episch'}};
const traitLv = x => 1 + Math.floor(Math.sqrt((x || 0) / 10));
const traitNext = x => { const l = traitLv(x); return {cur: 10 * (l - 1) * (l - 1), nx: 10 * l * l}; };

// [Titel, Rang, Mini-Version, Optionen]
const QP = (t, r, mini, o = {}) => Object.assign({t, r, mini}, o);
const PRESETS = {
  fit:   [QP('Spazieren gehen','D','5 Min an die frische Luft'), QP('30 Min Training','C','5 Min bewegen'), QP('Treppe statt Aufzug','E','',{type:'count'}), QP('Schritte sammeln','C','2000 Schritte',{type:'count',target:8000,unit:'Schritte',step:1000}), QP('Dehnen / Yoga','D','2 Min dehnen'), QP('Krafttraining','B','10 Liegestütze',{days:[1,3,5]}), QP('Joggen','B','5 Min locker laufen',{days:[2,4,6]}), QP('Fahrrad statt Auto','C','')],
  health:[QP('Vor 23:30 ins Bett','C','Handy 15 Min vorm Schlafen weg'), QP('Duschen & Zähne putzen','E','Zähne putzen'), QP('Bildschirmpause','E','1 Min Augen schließen'), QP('Vitamine nehmen','E',''), QP('Mittagsschlaf / Pause','D','5 Min hinlegen'), QP('Arzttermin erledigen','B','Termin anfragen',{type:'once'}), QP('8 Std schlafen','C',''), QP('Hautpflege','E','')],
  food:  [QP('Wasser trinken','E','1 Glas Wasser',{type:'count',target:8,unit:'Gläser',step:1}), QP('Obst oder Gemüse essen','E','Ein Stück Obst'), QP('Selbst kochen','C','Brot schmieren zählt'), QP('Wasser statt Softdrink','E','',{type:'count'}), QP('Kein Fast Food','D',''), QP('Gesundes Frühstück','D','Etwas Kleines essen'), QP('Eine richtige Mahlzeit','E',''), QP('Meal Prep','B','Eine Portion vorkochen',{days:[0]})],
  mind:  [QP('5 Min meditieren','D','3 tiefe Atemzüge'), QP('Tagebuch schreiben','D','Einen Satz schreiben'), QP('3 Dinge, für die ich dankbar bin','E','Eine Sache'), QP('1 Std handyfrei','C','15 Min handyfrei'), QP('Ohne Handy einschlafen','C',''), QP('Spaziergang ohne Kopfhörer','D',''), QP('Etwas Neues ausprobieren','B','',{days:[6]}), QP('Atemübung','E','')],
  crea:  [QP('15 Min zeichnen','D','Ein Kritzel'), QP('Musik machen','C','5 Min klimpern'), QP('Etwas basteln','C',''), QP('Kreativ schreiben','C','Drei Sätze'), QP('Foto-Spaziergang','D','Ein schönes Foto'), QP('Am Herzensprojekt arbeiten','B','10 Min dran'), QP('Neues Rezept testen','C','',{days:[6,0]}), QP('Song lernen','B','')],
  learn: [QP('1 Std fokussiert arbeiten','B','15 Min anfangen'), QP('20 Seiten lesen','C','2 Seiten'), QP('Sprache üben','D','5 Vokabeln'), QP('Aufgaben für morgen notieren','E','Eine Aufgabe notieren'), QP('Posteingang aufräumen','D','5 Mails',{days:[1,2,3,4,5]}), QP('Online-Kurs Lektion','C',''), QP('Doku / Podcast zum Lernen','D',''), QP('Bewerbung / Projekt fertig','A','Einen Absatz',{type:'once'})],
  money: [QP('Ausgaben eintragen','D','Eine Ausgabe eintragen'), QP('Kontostand checken','E','',{days:[1]}), QP('Kein Impulskauf heute','C','Einen Kauf 24 Std verschieben'), QP('Etwas zur Seite legen','C','1 € sparen',{days:[1]}), QP('Abos prüfen','B','',{type:'once'}), QP('Budget planen','C','',{days:[0]}), QP('Selbst Kaffee machen','E',''), QP('Rechnung bezahlen','D','',{type:'once'})],
  social:[QP('Familie oder Freunde kontaktieren','D','Kurze Nachricht schreiben'), QP('Jemanden zum Lachen bringen','E','',{type:'count'}), QP('Jemandem etwas Gutes tun','D','Ein Kompliment'), QP('Zeit mit Familie/Freunden','C','10 Min telefonieren',{days:[6,0]}), QP('Freunde treffen','B','',{days:[5,6]}), QP('Geburtstag gratulieren','E','',{type:'once'}), QP('Zuhören ohne Handy','D',''), QP('Neue Leute kennenlernen','A','')],
  home:  [QP('10 Min aufräumen','D','Eine Fläche frei machen'), QP('Abwasch erledigen','D','5 Teile spülen'), QP('Wäsche machen','C','',{days:[3,6]}), QP('Bett machen','E',''), QP('Müll rausbringen','E','',{days:[1,4]}), QP('Staubsaugen','C','Ein Zimmer',{days:[6]}), QP('Pflanzen gießen','E','',{days:[1,4]}), QP('Großputz','A','Ein Bereich',{type:'once'})],
};

const MINI_QUESTS = [
  {id:'m1', name:'Ein Glas Wasser trinken'}, {id:'m2', name:'5 Minuten frische Luft'}, {id:'m3', name:'3 tiefe Atemzüge'},
  {id:'m4', name:'Dein Pixelmonster einmal streicheln'}, {id:'m5', name:'Etwas Kleines essen'}, {id:'m6', name:'Einer Person kurz schreiben'},
];
const SOS_TIPS = ['Trink langsam ein großes Glas Wasser.','Geh kurz raus oder öffne das Fenster.','Mach 10 Kniebeugen – jetzt sofort!','Kau einen Kaugummi oder iss etwas Knackiges.','Schreib einer Person eine Nachricht.','Wasch dir das Gesicht mit kaltem Wasser.','Atme mit dem Kreis: ein … und aus …','Das Verlangen ist wie eine Welle. Sie kommt – und sie geht wieder.','Denk an dein gespartes Geld. Was kaufst du dir davon?','{name} glaubt an dich!'];
const OUT_CATS = ['Wohnen & Miete','Lebensmittel','Rauchen & Co.','Transport','Handy & Internet','Versicherungen','Abos & Streaming','Freizeit & Gaming','Kleidung','Gesundheit','Schulden & Raten','Sonstiges'];
const IN_CATS = ['Lohn / Gehalt','Nebenjob','Staatliche Leistungen','Geschenk','Sonstiges'];

/* ================= GEGNER (Arena) ================= */
// addict: Sucht-Monster (Clean-Tage) · sonst Gewohnheits-Boss mit HP
const FOES = [
  {id:'smoke', name:'Rauch-Dämon',       look:'smoke',  addict:true, unit:'Zigaretten', d:'Rauchen aufhören'},
  {id:'weed',  name:'Weed-Nebelgeist',   look:'weed',   addict:true, unit:'Joints',     d:'Kiffen aufhören'},
  {id:'alc',   name:'Flaschengeist',     look:'bottle', addict:true, unit:'Drinks',     d:'Weniger / kein Alkohol'},
  {id:'vape',  name:'Dampf-Phantom',     look:'vape',   addict:true, unit:'Züge',       d:'Vapen aufhören'},
  {id:'energy',name:'Koffein-Kobold',    look:'can',    addict:true, unit:'Dosen',      d:'Keine Energy-Drinks'},
  {id:'gamble',name:'Zocker-Automat',    look:'slot',   addict:true, unit:'Einsätze',   d:'Kein Glücksspiel & Wetten'},
  {id:'candy', name:'Zucker-Monster',    look:'candy',  addict:true, unit:'Süßigkeiten', d:'Zucker weglassen'},
  {id:'film',  name:'Schmuddelfilm-Schleicher', look:'film', addict:true, unit:'Filme', d:'Weniger Schmuddelfilme & Rotlicht-Clips'},
  {id:'hund',  name:'Innerer Schweinehund', look:'hund', cat:'fit',    hp:150, d:'Trotzdem machen, auch ohne Lust'},
  {id:'phone', name:'Doomscroll-Dämon',  look:'phone',  cat:'mind',   hp:150, d:'Weniger am Handy hängen'},
  {id:'social',name:'Follower-Fürst',    look:'social', cat:'mind',   hp:200, d:'Weniger Social Media, Likes & Selfies'},
  {id:'golem', name:'Aufschieb-Golem',   look:'golem',  cat:'learn',  hp:200, d:'Nicht mehr aufschieben'},
  {id:'oni',   name:'Impulskauf-Oni',    look:'oni',    cat:'money',  hp:150, d:'Weniger Spontankäufe'},
  {id:'slime', name:'Fastfood-Schleim',  look:'slime',  cat:'food',   hp:150, d:'Weniger Fastfood'},
  {id:'couch', name:'Couch-Troll',       look:'couch',  cat:'fit',    hp:150, d:'Weniger rumliegen'},
  {id:'shadow',name:'Einsamkeits-Schatten',look:'shadow',cat:'social',hp:150, d:'Mehr unter Leute'},
  {id:'owl',   name:'Nachteulen-Geist',  look:'owl',    cat:'health', hp:150, d:'Früher schlafen gehen'},
  {id:'chaos', name:'Chaos-Krake',       look:'kraken', cat:'home',   hp:150, d:'Weniger Unordnung'},
  {id:'block', name:'Blockade-Blob',     look:'blob',   cat:'crea',   hp:150, d:'Kreative Blockaden lösen'},
];
const FOE = Object.fromEntries(FOES.map(f => [f.id, f]));
const ADDICT_TIERS = [7, 30, 90, 180, 365];

