/* ================= ITEMS ================= */
// Seltenheit: C gewöhnlich · R selten · E episch · L legendär (nur Beute)
const RAR = {C:{n:'Gewöhnlich', c:'#a8a0b8', b:.02}, R:{n:'Selten', c:'#3ba7ff', b:.04}, E:{n:'Episch', c:'#b26bff', b:.07}, L:{n:'Legendär', c:'#ffb800', b:.12}};
const ITEMS = [];
function I(o) { ITEMS.push(o); }
// Essen
[
 ['reis','Reisbällchen',0,'onigiri',['#fff','#1f5f2a'],{h:22},'meal','Gratis Grundnahrung. Macht satt.',1],
 ['bonbon','Bonbon',0,'candy',['#ff8fc7','#ff5ca8'],{f:10,h:3,w:1},'snack','Gratis Nascherei. Macht Laune – aber nicht zu viele!',1],
 ['apfel','Apfel',8,'apple',['#ff3d3d','#3fb950'],{h:14,he:3},'meal','Gesund und knackig.'],
 ['karotte','Karotte',6,'carrot',['#ff8a00','#3fb950'],{h:10,he:4},'meal','Gut für die Augen.'],
 ['trauben','Trauben',8,'grapes',['#9b6bff','#3fb950'],{h:10,he:4},'meal','Kleine Vitaminbomben.'],
 ['melone','Melone',12,'melon',['#ff4d6d','#3fb950'],{h:18,f:8},'meal','Saftig und erfrischend.'],
 ['burger','Burger',15,'burger',['#e8a24a','#3fb950','#7a3b12'],{h:38,w:2},'meal','Macht pappsatt.'],
 ['pizza','Pizza',18,'pizza',['#f2c14e','#ff5a36','#a01010'],{h:40,f:5,w:2},'meal','Mit extra Käse.'],
 ['sushi','Sushi',20,'sushi',['#ff8a5c','#fff'],{h:32,he:5},'meal','Frischer Lachs.'],
 ['ramen','Ramen',22,'bowl',['#e05a2a','#f7d58b','#ddd'],{h:48,f:5},'meal','Heiße Nudelsuppe.'],
 ['curry','Curry',24,'bowl',['#5a3fd9','#e8a21a','#ddd'],{h:52,he:3},'meal','Schön würzig.'],
 ['fisch','Gegrillter Fisch',14,'fish',['#7ab8ff','#fff'],{h:28,he:4},'meal','Omega-3-Power.'],
 ['steak','Fleischkeule',25,'meat',['#fff','#a0522d'],{h:55,e:5,w:2},'meal','Für große Pixelmonster.'],
 ['taco','Taco',17,'taco',['#f2c14e','#3fb950','#ff3d3d'],{h:38},'meal','Knusper-Knusper.'],
 ['teigtasche','Teigtaschen',19,'bun',['#f4ecd8'],{h:40},'meal','Gedämpft und fluffig.'],
 ['bento','Bento-Box',30,'bento',['#ff5ca8','#3fb950','#ffcf3f'],{h:60,he:5,f:5},'meal','Das perfekte Menü.'],
 ['donut','Donut',10,'donut',['#e8a24a','#ff8fc7'],{f:15,h:5,w:2},'snack','Mit Streuseln.'],
 ['kuchen','Torte',16,'cake',['#fff3d6','#ff8fc7','#ff3d3d'],{f:25,h:8,w:3},'snack','Für besondere Tage.'],
 ['eis','Eis',12,'icecream',['#e8a24a','#7ae0ff'],{f:20,h:4,w:1},'snack','Blaubeer-Geschmack.'],
 ['keks','Keks',6,'cookie',['#d9a05b','#5a3418'],{f:10,h:4,w:1},'snack','Schoko-Stückchen.'],
 ['popcorn','Popcorn',9,'popcorn',['#ff3d3d','#fff','#fff3b0'],{f:12,h:8},'snack','Für Filmabende.'],
 ['milch','Milch',8,'drink',['#fff','#7ab8ff','#ff5ca8'],{h:8,he:3},'drink','Für starke Knochen.'],
 ['saft','Orangensaft',9,'drink',['#ff8a00','#ffcf3f','#3fb950'],{e:10,he:2},'drink','Vitamin C.'],
 ['tee','Kräutertee',7,'drink',['#c9a87a','#7a5a2a','#ddd'],{he:5,e:5},'drink','Beruhigt.'],
 ['power','Power-Drink',15,'drink',['#58d26b','#c8ff3f','#ff5ca8'],{e:30},'drink','Volle Energie!'],
].forEach(([id,name,price,spr,c,eff,kind,desc,free]) => I({id,name,price,type:'food',spr,c,eff,kind,desc,free:!!free}));
// Spielzeug
[
 ['ball','Fußball',40,'fussball',['#1a1030'],{f:20},'Kicken, dribbeln, Tor!'], /* v3.257: Fußball statt rotem Ball (ID bleibt „ball“) */
 ['jojo','Jo-Jo',60,'yoyo',['#3fa9ff','#ff5ca8'],{f:25},'Auf und ab und auf und ab.'],
 ['kreisel','Kreisel',50,'top',['#ffcf3f','#ff5ca8'],{f:20,d:3},'Dreht sich ewig.'],
 ['konsole','Mini-Konsole',150,'gamer',['#c9c9d9','#9bbc0f','#ff5ca8'],{f:40,e:-5},'Ein Handheld im Handheld!'],
 ['puzzle','Puzzle',80,'puzzle',['#3fa9ff'],{f:22,d:6},'Trainiert das Pixelmonster-Hirn.'],
 ['teddy','Teddy',90,'teddy',['#c98a4a'],{f:30},'Zum Kuscheln, tröstet bei Traurigkeit.'],
 ['blasen','Seifenblasen',70,'bubbles',['#7ae0ff'],{f:22},'Plopp, plopp, plopp.'],
 ['drachen','Flugdrache',110,'kite',['#ff5ca8','#ffcf3f','#3fa9ff'],{f:30,e:-5},'Fliegt hoch am Himmel.'],
 ['skate','Skateboard',160,'skate',['#ff6b3d','#ffcf3f'],{f:35,e:-10},'Kickflip!'],
 ['piano','Mini-Keyboard',140,'piano',['#9b6bff'],{f:30,d:4},'Macht Musik.'],
 ['malkasten','Malkasten',100,'palette',['#e8c78a','#ff3d3d','#3fa9ff','#3fb950'],{f:28},'Kunst kommt von Können.'],
].forEach(([id,name,price,spr,c,eff,desc]) => I({id,name,price,type:'toy',spr,c,eff,desc}));
// Outfit: [id,name,preis,slot,beschreibung,farbe,seltenheit]
const ACC = [
 ['schleife','Schleife',50,'head','Süß ist Pflicht.','#ff3d6d','C'],
 ['blume','Blume',40,'head','Duftet nach Frühling.','#ff8fc7','C'],
 ['partyhut','Partyhut',60,'head','Jeder Tag ist ein Fest.','#ff5ca8','C'],
 ['cap','Basecap',80,'head','Schirm nach vorn. Oder hinten.','#3fa9ff','C'],
 ['kochmuetze','Kochmütze',120,'head','Chef de Cuisine.','#ffffff','R'],
 ['propeller','Propellermütze',130,'head','Dreht sich wirklich.','#3fb950','R'],
 ['katzenohren','Katzenohren',140,'head','Miau!','#ff9a3d','R'],
 ['kopfhoerer','Kopfhörer',150,'head','Für Chiptune-Beats.','#2a2a2a','R'],
 ['teufel','Teufelshörner',160,'head','Ein bisschen frech.','#e02020','R'],
 ['piratenhut','Piratenhut',180,'head','Arrr!','#2a2a2a','R'],
 ['zylinder','Zylinder',200,'head','Sehr vornehm.','#1a1a1a','E'],
 ['zauberhut','Zauberhut',220,'head','Abrakadabra!','#5a3fd9','E'],
 ['wikinger','Wikingerhelm',260,'head','Mit Hörnern, natürlich.','#b0b0c0','E'],
 ['heiligenschein','Heiligenschein',350,'head','Engelsgleich.','#ffe14f','E'],
 ['krone','Krone',400,'head','Für wahre Pixelmonster-Royals.','#ffcf3f','E'],
 ['brille','Brille',70,'face','Sieht schlau aus.','#2a2a2a','C'],
 ['schnurrbart','Schnurrbart',80,'face','Très chic.','#4a2a10','C'],
 ['augenklappe','Augenklappe',90,'face','Passt zum Piratenhut.','#111111','C'],
 ['sonnenbrille','Sonnenbrille',110,'face','Cool bleiben.','#111111','R'],
 ['monokel','Monokel',150,'face','Hochwohlgeboren.','#ffcf3f','R'],
 ['herzbrille','Herzbrille',160,'face','Verliebt ins Leben.','#ff3d6d','R'],
 ['coolebrille','Coole Brille',250,'face','Deal with it.','#111111','E'],
 ['laetzchen','Lätzchen',30,'neck','Für kleckernde Babys.','#ffffff','C'],
 ['bandana','Bandana',50,'neck','Für Abenteuer.','#ff6b3d','C'],
 ['schal','Schal',60,'neck','Kuschelig warm.','#3fa9ff','C'],
 ['fliege','Fliege',70,'neck','Für Gala-Abende.','#e02020','C'],
 ['kette','Perlenkette',120,'neck','Elegant.','#ffffff','R'],
 ['medaille','Medaille',200,'neck','Champion!','#ffcf3f','R'],
 ['goldkette','Goldkette',300,'neck','Bling bling.','#ffcf3f','E'],
 ['rucksack','Rucksack',100,'back','Für Ausflüge.','#3fb950','C'],
 ['umhang','Helden-Umhang',180,'back','Bereit für Heldentaten.','#e02020','R'],
 ['fledermaus','Fledermausflügel',250,'back','Nachtaktiv.','#3a2a5a','R'],
 ['engel','Engelsflügel',320,'back','Federleicht.','#ffffff','E'],
 ['jetpack','Jetpack',400,'back','Wusch!','#9a9aaa','E'],
 ['koenigsmantel','Königsmantel',450,'back','Purpur mit Hermelin.','#9b2bd9','E'],
 ['hantel','Mini-Hantel',70,'hold','Trainiert mit dir.','#6a6a7a','C'],
 ['holzschwert','Holzschwert',90,'hold','Für tapfere Pixelmonster.','#c08a4a','C'],
 ['pinsel','Pinsel',80,'hold','Für kleine Künstler.','#ff5ca8','C'],
 ['buch','Zauberbuch',140,'hold','Voller Wissen.','#5a3fd9','R'],
 ['schild','Schuppenschild',180,'hold','Hält jeden Boss auf.','#2563eb','R'],
 ['gitarre','Gitarre',200,'hold','Rock on!','#e8742a','R'],
 ['zauberstab','Sternenstab',240,'hold','Funkelt magisch.','#ffe14f','E'],
 ['aura_schnee','Schneeflocken',100,'aura','Leise rieselt der Pixel-Schnee.','#e0f2fe','C'],
 ['aura_sterne','Sternenstaub',150,'aura','Glitzer überall.','#ffe14f','R'],
 ['aura_blueten','Blütenregen',150,'aura','Rosa Blüten tanzen.','#ff9ccc','R'],
 ['aura_funken','Feuerfunken',150,'aura','Es knistert.','#ff7a1a','R'],
 ['aura_herzen','Herzregen',300,'aura','Liebe liegt in der Luft.','#ff2e88','E'],
 // Legendär – nur als Beute
 ['sternenkrone','Sternenkrone',0,'head','Nur für echte Legenden. Gibt es nur als Beute.','#ffe14f','L'],
 ['regenbogenschal','Regenbogenschal',0,'neck','Alle Farben auf einmal. Nur als Beute.','#ff3d3d','L'],
 ['galaxieumhang','Galaxie-Umhang',0,'back','Ein Stück Universum. Nur als Beute.','#1e1b6b','L'],
 ['kristallklinge','Kristallklinge',0,'hold','Schneidet durch jede Ausrede. Nur als Beute.','#7df9ff','L'],
 ['aura_galaxie','Kosmischer Wirbel',0,'aura','Sterne kreisen um dich. Nur als Beute.','#a855f7','L'],
];
ACC.forEach(([id,name,price,slot,desc,col,rar]) => I({id,name,price,type:slot,desc,col,rar,loot:rar === 'L'}));
// Hintergründe
const BGS = [
 ['bg_zimmer','Kinderzimmer',0,'Gemütlich – dein Start-Zuhause.'],
 ['bg_wiese','Blumenwiese',0,'Sonne, Gras und Schmetterlinge.'],
 ['bg_wald','Zauberwald',0,'Hohe Bäume, Pilze und Glühwürmchen.'],
 ['bg_strand','Strand',0,'Meer, Sand und Palme.'],
 ['bg_dojo','Dojo',120,'Hier wird trainiert.'],
 ['bg_cafe','Café',140,'Kaffee und Kuchen.'],
 ['bg_berge','Berge',160,'Gipfelglück.'],
 ['bg_spielplatz','Spielplatz',150,'Rutsche und Schaukel.'],
 ['bg_bibliothek','Bibliothek',180,'Ganz viele Bücher.'],
 ['bg_wueste','Wüste',180,'Kakteen und Sonne satt.'],
 ['bg_stadt','Neon-Stadt',200,'Nachts in der Pixel-City.'],
 ['bg_unterwasser','Unterwasser',220,'Blubb blubb.'],
 ['bg_wolken','Wolkenland',240,'Über den Wolken.'],
 ['bg_weltall','Weltall',250,'Sterne, Planeten und ein Ufo.'],
 ['bg_burg','Burg',260,'Mit Turm und Fahne.'],
 ['bg_vulkan','Vulkan',280,'Heiß, heißer, Vulkan.'],
 ['bg_polar','Polarlicht',300,'Tanzende Lichter am Himmel.'],
 ['bg_arcade','Spielhalle',300,'Blinkende Automaten.'],
];
BGS.forEach(([id,name,price,desc]) => I({id,name,price,type:'bg',desc,free:price === 0}));
// Gehäuse
const SHELLS = [
 ['sh_lila','Lila Glanz',0,['#c9a8ff','#9b6bff','#6d3fd9'],false],
 ['sh_mint','Minz-Grün',0,['#b8ffe0','#4fd9a8','#1f9a72'],false],
 ['sh_rosa','Bubblegum-Rosa',0,['#ffd0e8','#ff7ab8','#d43f86'],false],
 ['sh_gelb','Zitronengelb',0,['#fff3a8','#ffd23f','#c99700'],false],
 ['sh_blau','Ozeanblau',100,['#bfe2ff','#3fa9ff','#1a6cc2'],false],
 ['sh_grau','Retro-Grau',120,['#e8e6e0','#c4c0b8','#8a867e'],false],
 ['sh_schwarz','Mitternacht',150,['#6a6a80','#2a2a3a','#0a0a14'],false],
 ['sh_clear','Durchsichtig (90er!)',250,['#ffffff','#b9a8ff','#7a68d9'],true],
 ['sh_gold','Gold-Edition',600,['#fff2b0','#ffcf3f','#b38600'],false],
];
SHELLS.forEach(([id,name,price,cols,clear]) => I({id,name,price,type:'shell',cols,clear,desc:'Gehäusefarbe für dein Gerät.',free:price === 0}));
// Deko fürs Zimmer: Wand, Boden, Decke
[
 ['d_poster','Retro-Poster',60,'wand','Ein Poster deines Lieblings-Pixelspiels.'],
 ['d_uhr','Wanduhr',80,'wand','Tickt wirklich.'],
 ['d_bild','Gemälde',120,'wand','Kunst im Goldrahmen.'],
 ['d_wimpel','Wimpelkette',50,'wand','Bunte Fähnchen.'],
 ['d_regal','Wandregal',140,'wand','Mit Pflanze und Pokal.'],
 ['d_pflanze','Topfpflanze',40,'boden','Grün tut gut.'],
 ['d_kaktus','Kaktus',50,'boden','Pflegeleicht.'],
 ['d_lampe','Stehlampe',90,'boden','Leuchtet nachts.'],
 ['d_sitzsack','Sitzsack',110,'boden','Zum Reinfallen.'],
 ['d_aquarium','Aquarium',180,'boden','Mit kleinem Pixel-Fisch.'],
 ['d_katzenbaum','Katzenbaum',200,'boden','Inklusive Mini-Katze!'],
 ['d_arcade','Mini-Arcade',260,'boden','Blinkt und piept.'],
 ['d_lichterkette','Lichterkette',70,'decke','Gemütliches Blinken.'],
 ['d_mobile','Sternen-Mobile',90,'decke','Dreht sich sanft.'],
 ['d_haenge','Hängepflanze',80,'decke','Rankt von oben.'],
 ['d_disco','Discokugel',220,'decke','Party!'],
 // Gratis zum Start
 ['d_kalender','Wandkalender',0,'wand','Damit du keinen Tag verpasst.'],
 ['d_kissen','Bodenkissen',0,'boden','Weich und lila.'],
 ['d_buecher','Bücherstapel',0,'boden','Wissen stapelt sich.'],
 ['d_deckenlampe','Deckenlampe',0,'decke','Schlicht und gemütlich.'],
 // Neu im Shop
 ['d_neon','Neon-Herz',150,'wand','Pulsiert in Pink.'],
 ['d_gitarre','Wandgitarre',130,'wand','Für die nächste Pixel-Rockband.'],
 ['d_pinnwand','Pinnwand',70,'wand','Zettel, Fotos, Pläne.'],
 ['d_tv','Röhren-TV',190,'boden','Flimmert wie früher.'],
 ['d_bonsai','Bonsai',160,'boden','Geduld in Baumform.'],
 ['d_globus','Globus',120,'boden','Dreht sich langsam.'],
 ['d_ventilator','Deckenventilator',140,'decke','Surrt und dreht.'],
 ['d_wolke','Wolkenlampe',170,'decke','Leuchtet nachts, nieselt manchmal.'],
].forEach(([id,name,price,slot,desc]) => I({id,name,price,type:'deco',slot,desc,free:price === 0}));
// Gekochte Gerichte (nur durch Kochen)
[
 ['k_eintopf','Pixelmonster-Eintopf','bowl',['#c96a3a','#e8a24a','#ddd'],{h:70,he:10},'meal','Herzhaft gekocht aus zwei Mahlzeiten.'],
 ['k_pfanne','Süß-Sauer-Pfanne','bowl',['#ff5ca8','#ffcf3f','#ddd'],{h:55,f:15},'meal','Mahlzeit trifft Nascherei.'],
 ['k_smoothie','Power-Smoothie','drink',['#ff8fc7','#c8ff3f','#ff5ca8'],{h:20,e:25,he:10},'drink','Gemixt mit einem Getränk.'],
 ['k_dessert','Mega-Dessert','cake',['#fff3d6','#9b6bff','#ff3d3d'],{f:45,h:10,w:3},'snack','Zwei Süßigkeiten in einer.'],
].forEach(([id,name,spr,c,eff,kind,desc]) => I({id,name,price:0,type:'food',spr,c,eff,kind,desc,cooked:true}));
// Display-Paletten (dunkel -> hell)
const LCDS = [
 ['lcd_farbe','Farb-Display',0,['#2a1a4a','#6d5a9a','#cfc3ea','#f6f1ff'],'Volle Farben.'],
 ['lcd_klassik','Klassik-Grün',0,['#0f380f','#306230','#8bac0f','#9bbc0f'],'Das Original-Gefühl der 90er.'],
 ['lcd_grau','Taschenrechner-Grau',80,['#1e1e1e','#545454','#a8a8a0','#d0d0c4'],'Wie ein echtes altes LCD.'],
 ['lcd_pastell','Pastell-Lila',100,['#2b1d3a','#6b4d8a','#c3a6e0','#efe3fb'],'Sanft und verträumt.'],
 ['lcd_bernstein','Bernstein',120,['#2a1200','#7a3d00','#d98a1a','#ffc65a'],'Warmes Glühen.'],
 ['lcd_eis','Eisblau',120,['#06213a','#1d5a8a','#6fb6e0','#d4f1ff'],'Kühl wie Gletscher.'],
 ['lcd_kirsch','Kirschblüte',150,['#3a0a1e','#8a2a52','#ef8fb5','#ffe6f0'],'Rosarot.'],
 ['lcd_neon','Nacht-Neon',200,['#0a0014','#3a0a6a','#ff2ea8','#2efff0'],'Cyber-Look.'],
];
LCDS.forEach(([id,name,price,pal,desc]) => I({id,name,price,type:'lcd',pal,desc,free:price === 0}));
// Upgrades
[
 ['schlauch','Gartenschlauch',250,'hose',['#3fb950','#c9c9d9','#7ae0ff'],'Spritzt Wasser statt Schwamm – badet viel schneller.','clean'],
 ['hochdruck','Hochdruckreiniger',600,'washer',['#ffcf3f','#3a3a3a','#7ae0ff'],'Der Turbo unter den Badegeräten. Riesiger Strahl.','clean','schlauch'],
 ['seife','Seifenschaum-Plus',120,'sponge',['#ffcf3f','#7ae0ff'],'Mehr Schaum, mehr Glanz: +15 Hygiene beim Baden.','clean'],
 ['schaufel','Gold-Schaufel',150,'shovel',['#ffcf3f','#8a5a2a'],'Ein Tipp räumt alle Häufchen in der Nähe weg.','klo'],
 ['spuelung','Turbo-Spülung',300,'toilet',['#cfd8ff'],'Eine Welle spült alle Häufchen auf einmal weg.','klo'],
 ['klotraining','Klo-Training',350,'toilet',['#ffd0e8'],'Dein Pixelmonster macht 40 % seltener aufs Display.','klo'],
 ['roboter','Putz-Roboter',900,'robot',['#c9c9d9','#3fa9ff','#ff3d3d'],'Räumt alle 2 Std. automatisch Häufchen weg.','klo'],
 ['napf','Großer Napf',200,'bigbowl',['#3fa9ff','#ffcf3f'],'Essen wirkt 20 % stärker.','pflege'],
 ['automat','Futterautomat',700,'feeder',['#ff8fc7','#c9c9d9','#ffcf3f'],'Füttert automatisch, wenn der Hunger groß wird (max. 3×/Tag).','pflege'],
 ['nachtlicht','Nachtlicht',200,'lamp',['#9b6bff','#ffcf3f','#ffe14f'],'Macht zur Schlafenszeit automatisch das Licht aus.','pflege'],
 ['sessel','Massage-Sessel',400,'chair',['#ff5ca8'],'Energie lädt im Schlaf 50 % schneller.','pflege'],
 ['erstehilfe','Erste-Hilfe-Set',250,'aid',['#ff3d3d'],'Halbiert das Risiko, krank zu werden.','pflege'],
 ['klee','Glücksklee',500,'clover',['#3fb950'],'+15 % Münzen aus Quests.','bonus'],
 ['xpkristall','XP-Kristall',800,'crystal',['#5ce1e6'],'+10 % XP für dein Pixelmonster.','bonus'],
 ['farbeimer','Farbeimer',350,'bucket',['#ff5ca8','#5ce1e6','#ffcf3f'],'Färbe Accessoires, Spielzeug und Gehäuse in Wunschfarben um. Einmal kaufen, für immer nutzen.','werkzeug'],
].forEach(([id,name,price,spr,c,desc,grp,req]) => I({id,name,price,type:'upg',spr,c,desc,grp,req}));
// Spezial
[
 ['medizin','Medizin-Trank',30,'potion',['#ff5ca8','#fff','#c9c9d9'],'Heilt Krankheit sofort, +30 Gesundheit.'],
 ['vitamin','Vitamin-Kapsel',40,'capsule',['#ffcf3f','#fff','#ff8a00'],'+15 Gesundheit, schützt 12 Std. vor Krankheit.'],
 ['elixier','Super-Elixier',120,'potion',['#5ce1e6','#fff','#ffcf3f'],'Alle Bedürfnisse auf voll.'],
 ['kryo','Kryo-Kapsel',150,'capsule',['#7ae0ff','#fff','#3fa9ff'],'Friert dein Pixelmonster 24 Std. ein – für Urlaub oder harte Tage.'],
 ['xptrank','Doppel-XP-Trank',80,'potion',['#9b6bff','#fff','#ffcf3f'],'1 Std. doppelte XP.'],
 ['bruter','Schnell-Brüter',60,'egg',['#fff3d6','#ff8fc7'],'Lässt ein Ei sofort schlüpfen.'],
 ['wuerfel','Glückstruhe',90,'chest',['#c98a4a','#ffcf3f','#ff3d3d'],'Eine Extra-Truhe mit Zufallsbeute.'],
 ['phoenix','Phönix-Feder',500,'feather',['#ff6b3d'],'Belebt ein Pixelmonster auf dem Friedhof gratis wieder.'],
 ['evostein','Evolutions-Stein',1000,'crystal',['#ff5ca8'],'+600 XP auf einen Schlag.'],
].forEach(([id,name,price,spr,c,desc]) => I({id,name,price,type:'special',spr,c,desc}));
// Events
const EVENTS = [
 {id:'valentine', name:'Herzfest', from:'02-07', to:'02-14', col:'#ff4fb0'},
 {id:'fruehling', name:'Frühlingsfest', from:'03-20', to:'04-20', col:'#ff8fc7'},
 {id:'sommer', name:'Sommerfest', from:'06-20', to:'08-31', col:'#ffcf3f'},
 {id:'grusel', name:'Gruselfest', from:'10-15', to:'11-30', col:'#ff8a00'},
 {id:'winter', name:'Winterfest', from:'12-01', to:'12-26', col:'#7ae0ff'},
 {id:'neujahr', name:'Neujahr', from:'12-27', to:'01-07', col:'#ffe600'},
];
[
 ['wintermuetze','Wintermütze',90,'head','winter','Mit Bommel!','#e02020'],
 ['geweih','Rentier-Geweih',140,'head','winter','Rudolph lässt grüßen.','#8a5a2a'],
 ['winterschal','Ringel-Schal',70,'neck','winter','Rot-weiß gestreift.','#e02020'],
 ['bg_schnee','Schneeland',200,'bg','winter','Schneemann inklusive.'],
 ['lebkuchen','Lebkuchen',14,'food','winter','Würzig-süß.'],
 ['punsch','Kinderpunsch',12,'food','winter','Wärmt von innen.'],
 ['hasenohren','Hasenohren',120,'head','fruehling','Hoppel hoppel.','#ffffff'],
 ['bg_kirsch','Kirschblüten',220,'bg','fruehling','Rosa Blütenregen.'],
 ['strohhut','Strohhut',90,'head','sommer','Gegen Sonnenstich.','#e8c78a'],
 ['bg_insel','Trauminsel',220,'bg','sommer','Urlaub pur.'],
 ['kuerbishut','Kürbis-Hut',120,'head','grusel','Gruselig gut.','#ff8a00'],
 ['bg_kuerbis','Kürbisfeld',200,'bg','grusel','Bei Vollmond.'],
 ['gruselbonbon','Grusel-Bonbon',10,'food','grusel','Schmeckt nach Spinnweben.'],
 ['herzbrille2','Liebesbrille',150,'face','valentine','Rosarot gucken.','#ff4fb0'],
 ['partykrone','Party-Krone',180,'head','neujahr','Prost Neujahr!','#ffe600'],
].forEach(([id,name,price,type,ev,desc,col]) => {
  const o = {id,name,price,type,ev,desc,col,rar:'E'};
  if (id === 'lebkuchen') Object.assign(o, {spr:'ginger', c:['#c98a4a'], eff:{h:15,f:12}, kind:'snack'});
  if (id === 'punsch') Object.assign(o, {spr:'drink', c:['#ff3d3d','#c92020','#ffcf3f'], eff:{f:10,e:10}, kind:'drink'});
  if (id === 'gruselbonbon') Object.assign(o, {spr:'candy', c:['#3fb950','#9b6bff'], eff:{f:15,h:3}, kind:'snack'});
  I(o);
});
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const ACC_SLOTS = ['head','face','neck','back','hold','aura'];
const SLOT_NAMES = {head:'Kopf', face:'Gesicht', neck:'Hals', back:'Rücken', hold:'In der Hand', aura:'Aura'};
const SHOP_GROUPS = [
 {id:'food',  n:'Essen',      sub:[['meal','Mahlzeiten'],['snack','Snacks'],['drink','Getränke']]},
 {id:'toy',   n:'Spielzeug'},
 {id:'outfit',n:'Outfit',     sub:ACC_SLOTS.map(s => [s, SLOT_NAMES[s]])},
 {id:'bg',    n:'Zuhause'},
 {id:'deco',  n:'Deko',       sub:[['wand','Wand'],['boden','Boden'],['decke','Decke']]},
 {id:'device',n:'Gerät',      sub:[['shell','Gehäuse'],['lcd','Display']]},
 /* v3.348 (Andi, F4): Sticker stehen in Gerät & Design (84-geraet-design.js) */
 {id:'upg',   n:'Upgrades',   sub:[['quest','Quests'],['clean','Baden'],['klo','Klo'],['pflege','Pflege'],['garten','Garten'],['bonus','Boni'],['extra','Extras'],['werkzeug','Werkzeug']]}, /* v3.249: Garten fehlte (Upgrades waren unsichtbar), Werkzeug, Quests, Extras neu */
 {id:'special',n:'Spezial'},
 {id:'reward',n:'Belohnungen'},
 {id:'event', n:'Event'},
];

