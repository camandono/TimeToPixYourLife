/* ================= NEUE ITEMS (Dez. 2026): je Kategorie 15+ – passend zu Drache, Qualle, Pilz, Alien, Geist, Kristall ================= */
/* v3.171: Spielzeug-Sprites neu gezeichnet: cube, bigball, frisbee, slinky, snowglobe, scope, drum, glowstick (und in 11: puzzle, kite; Leuchtstab-Override in 74) */
Object.assign(SPR, {
  chart: ["..........", "........kk", "........k1", ".....kk.k1", ".....k1.k1", "..kk.k1.k1", "..k1.k1.k1", "..k1.k1.k1", "kkkkkkkkkk", ".........."],
  check: ["..........", "........kk", ".......k1k", "......k1k.", "k....k1k..", "1k..k1k...", "k1kk1k....", ".k11k.....", "..kk......", ".........."],
  weather: ["....kkk...", "..kk111k..", ".k1111111k", "k11111111k", "kkkkkkkkkk", "..2..2..2.", ".2..2..2..", "..2..2..2.", "...3......", ".........."],
  diary: [".kkkkkkkk.", "k1111111kk", "k1111111k2", "k11w1w11k2", "k1w333w1k2", "k11w3w11k2", "k111w111k2", "k1111111k2", "kkkkkkkkk2", ".222222222"],
  strawberry: ["...k2k....", "..k22k....", ".kkkkkkk..", "k1w1111k..", "k11w1w1k..", "k111111k..", ".k1w11k...", ".k1111k...", "..k11k....", "...kk....."],
  banana: [".......kk.", "......k1k.", ".....k11k.", "....k11k..", "..kk11k...", ".k1111k...", "k1111k....", "k111kk....", ".kkkk.....", ".........."],
  pretzel: ["..........", ".kkk..kkk.", "k111kk111k", "k1kk11kk1k", "k1k.11.k1k", "k11k11k11k", ".k111111k.", "..k1kk1k..", "..kk..kk..", ".........."],
  pancake: ["....kk....", "...k22k...", ".kkkkkkkk.", "k11111111k", "kkkkkkkkkk", "k11111111k", "kkkkkkkkkk", "k11111111k", ".kkkkkkkk.", ".........."],
  sandwich: [".kkkkkkkk.", "k11111111k", "kkkkkkkkkk", "k22222222k", "k33333333k", "kkkkkkkkkk", "k11111111k", ".kkkkkkkk.", "..........", ".........."],
  chili: ["......kk..", ".....k2k..", "....kkk...", "...k11k...", "..k111k...", ".k1w11k...", ".k111k....", "k111k.....", "k11k......", ".kk......."],
  jelly: ["..........", "...kkkk...", "..k1w11k..", ".k111111k.", ".k1w1111k.", "k11111111k", "k11111111k", "kkkkkkkkkk", "k22222222k", ".kkkkkkkk."],
  cheese: ["..........", "......kkk.", "....kk111k", "..kk11k11k", ".k11111111", "kkkkkkkkkk", "k1k11k111k", "k111111k1k", "k11k11111k", "kkkkkkkkkk"],
  cotton: ["..kkkk....", ".k1111k...", "k11w111k..", "k111111k..", "k1111w1k..", ".k1111k...", "..kkkk....", "....k.....", "....k.....", "....k....."],
  marsh: ["..........", "..kkkkkk..", ".k111111k.", ".k1k11k1k.", ".k111111k.", ".k11kk11k.", ".k111111k.", "..kkkkkk..", "..........", ".........."],
  chips: ["..kkkkkk..", ".k111111k.", ".k1w2211k.", ".k122221k.", ".k112211k.", ".k111111k.", ".k1w1111k.", ".k111111k.", ".kkkkkkkk.", ".........."],
  orb: ["..........", "...kkkk...", "..k1w11k..", ".k1w1111k.", ".k111111k.", ".k111111k.", "..k1111k..", "..kkkkkk..", ".k222222k.", ".kkkkkkkk."],
  cube: [".kkkkkkkk.", "k11k33k22k", "k11k33k22k", "kkkkkkkkkk", "k44k11kwwk", "k44k11kwwk", "kkkkkkkkkk", "k33k22k44k", "k33k22k44k", ".kkkkkkkk."],
  duck: ["..........", "....kkk...", "...k111k..", "...k1k1k22", "...k1111kk", ".kkk111k..", "k1111111k.", "k1111111k.", ".kkkkkkk..", ".........."],
  rocket: ["....kk....", "...k11k...", "...k1wk...", "...k11k...", "..k1221k..", "..k1221k..", ".kk1111kk.", "k2k1111k2k", "kk.k33k.kk", "....kk...."],
  ufo: ["..........", "...kkkk...", "..k3w33k..", ".kkkkkkkk.", "k11111111k", "k1w1w1w11k", ".kkkkkkkk.", "..k2..2k..", "..........", ".........."],
  dino: ["......kkk.", ".....k111k", ".....k1w1k", ".....k111k", "k...k111k.", "kk.k1111k.", ".k111111k.", "..k1111k..", "..k1k.k1k.", "..kk..kk.."],
  drum: ["kk......kk", "..kk..kk..", "....kk....", ".kkkkkkkk.", "k11111111k", "kkkkkkkkkk", "k2w2222w2k", "k22w22w22k", "k222ww222k", ".kkkkkkkk."],
  frisbee: ["..........", "..........", "..........", "..kkkkkk..", ".k1ww1111k", "k11222211k", "k11222211k", ".k111111k.", "..k2222k..", "...kkkk..."],
  slinky: ["..........", "..kkkkkk..", ".k1w1111k.", "k22222222k", ".k111111k.", "k22222222k", ".k111111k.", "k22222222k", ".k111111k.", "..kkkkkk.."],
  plushghost: ["...kkkk...", "..k1111k..", ".k111111k.", ".k1k11k1k.", ".k111111k.", ".k11kk11k.", ".k111111k.", ".k111111k.", ".k1k1k1k..", "..k.k.k..."],
  snowglobe: ["...kkkk...", "..k1w11k..", ".k1w11w1k.", "k1w1441w1k", "k11444411k", "k22233222k", ".k222222k.", ".kkkkkkkk.", "k33333333k", ".kkkkkkkk."],
  glowstick: [".......kkk", ".w....k221", "......k12k", "w....k1wk.", "....k1wk..", "...k1wk...", "..k1wk...w", ".k21k.....", ".k22k.....", "..kk......"],
  bigball: ["....kk....", "..kkkkkk..", ".k1ww1111k", "k1w111111k", "k11111111k", "k22222222k", "k22222222k", "k11111111k", ".k111111k.", "..kkkkkk.."],
  scope: ["........kk", "......kk33", "..kkkk113w", "kk1113113w", "111113113w", "111113113w", "kkkkkkkk33", "....kk..kk", "...kkkk...", "..k....k.."],
  glove: ["..kk.kk...", ".k1kk1k.k.", ".k1k1k1k1k", ".k1k1k1k1k", ".k111111kk", ".k111111k.", ".k111111k.", ".kkkkkkk..", ".k22222k..", ".kkkkkkk.."],
  barrel: ["..kkkkkk..", ".k222222k.", "k11111111k", "kkkkkkkkkk", "k11111111k", "k11111111k", "kkkkkkkkkk", "k11111111k", ".k111111k.", "..kkkkkk.."],
  seedbag: ["...kkkk...", "..k2222k..", "...kkkk...", ".kk1111kk.", "k11111111k", "k11w2w111k", "k1112w111k", "k11111111k", ".k111111k.", "..kkkkkk.."],
  pillow: ["..........", ".kk....kk.", "k1kkkkkk1k", "k11111111k", "k11w11w11k", "k11111111k", "k11111111k", "k1kkkkkk1k", ".kk....kk.", ".........."],
  mat: ["..........", "..........", "kkkkkkkkkk", "k11111111k", "k12212211k", "k11111111k", "kkkkkkkkkk", "k2......2k", "kk......kk", ".........."],
  magnet: ["kkkk..kkkk", "k22k..k22k", "kwwk..kwwk", "k11k..k11k", "k11k..k11k", "k11kkkk11k", "k11111111k", ".k111111k.", "..kkkkkk..", ".........."],
  fridge: ["kkkkkkkkk.", "k1111111k.", "k111111kk.", "kkkkkkkkk.", "k1111111k.", "k111111kk.", "k1111111k.", "k1111111k.", "kkkkkkkkk.", ".k.....k.."],
  dreamcatcher: ["...kkkk...", "..k1..1k..", ".k1.k.1k..", ".k.k2k.k..", ".k1.k.1k..", "..k1..1k..", "...kkkk...", "..k.k.k...", "..3.3.3...", "..3...3..."],
  hourglass: [".kkkkkkk..", ".k22222k..", "..k111k...", "...k1k....", "....k.....", "...k.k....", "..k.1.k...", ".k11111k..", ".k22222k..", ".kkkkkkk.."],
  gi: ["...kkk...kkk...", ".kk111kwk111kk.", "k11111kwk11111k", "k1111114k11111k", "k11kk1114k1kk1k", "k11k111k111k11k", "kkkk111k111kkkk", "...k111k111k...", "...k2222222k...", "...k2223222k...", "...k11k3k11k...", "...k11k3k11k...", "...k111k111k...", "...kkkk.kkkk..."],   // v3.364 (Andi): Dojo-Symbol appweit – Kampfanzug mit Gürtel (1 Anzug, 2 Gürtel, 3 Knoten, 4 Falte)
  gradcap: ["........k........", "......kk2kk......", "....kk22322kk....", "..kk2w2222322kk..", "kk2ww2222222322kk", "..kk2222222222k3.", "....kk2222222k.3.", "....k1kkkkkk1k.3.", "....k11111111k333", "....k11111111k333", ".....kkkkkkkk..3."],
  whistle: [".........kk....", ".kkkkkkkk11kk..", "k1ww1kk1ww111k.", "k111111111111k.", "k2222221111111k", ".kkkkk11111111k", "......k222222k.", "......k222222k3", ".......kk22kk.3", ".........kk..3."],
  coin2: ["...kkkk...", "..k1111k..", ".k11ww11k.", ".k1w11w1k.", ".k1w1111k.", ".k1w11w1k.", ".k11ww11k.", "..k1111k..", "...kkkk...", ".........."],
  lens: ["..kkkk....", ".k1111k...", "k1w11w1k..", "k11111 k..".replace(' ', '1'), "k11111 k..".replace(' ', '1'), ".k1111k...", "..kkkkk...", "......kk..", ".......kk.", "........kk"],
  bomb: ["......k3..", ".....k.3..", "...kkkk...", "..k1111k..", ".k1w11111k", ".k1111111k", ".k1111111k", "..k11111k.", "...kkkkk..", ".........."],
  book2: [".kkkkkkkk.", "k1111111kk", "k1w2w111k2", "k1111111k2", "k12w2w11k2", "k1111111k2", "k1111111k2", "kkkkkkkkk2", ".222222222", ".........."],
});
const D = (id, name, price, spr, c, eff, kind, desc) => I({id, name, price, type: 'food', spr, c, eff, kind, desc, neu: 1});
D('erdbeere', 'Erdbeere', 7, 'strawberry', ['#ff3d5a', '#3fb950'], {h: 10, he: 4, f: 3}, 'meal', 'Süß und rot – die Königin der Beeren.');
D('banane', 'Banane', 6, 'banana', ['#ffe14f'], {h: 14, e: 6}, 'meal', 'Krumm, gelb, Energie für zwischendurch.');
D('brezel', 'Brezel', 8, 'pretzel', ['#c98a4a'], {h: 12, f: 6}, 'snack', 'Mit grobem Salz.');
D('pfannkuchen', 'Pfannkuchen-Turm', 22, 'pancake', ['#f2c14e', '#ffb3d6'], {h: 38, f: 10, w: 1}, 'meal', 'Drei Etagen, Sirup obendrauf.');
D('spaghetti', 'Spaghetti', 21, 'bowl', ['#ff5a36', '#ffe08a', '#ddd'], {h: 46, f: 4}, 'meal', 'Aufrollen, schlürfen, glücklich sein.');
D('sandwich', 'Club-Sandwich', 16, 'sandwich', ['#f4d9a8', '#3fb950', '#ff6b6b'], {h: 32}, 'meal', 'Drei Schichten Genuss.');
D('drachenchili', 'Drachen-Chili', 26, 'chili', ['#e8202a', '#3fb950'], {h: 28, e: 15, f: 6}, 'meal', 'Feuerscharf! Drachen lieben es, alle anderen schwitzen.');
D('quallengelee', 'Quallen-Gelee', 14, 'jelly', ['#ff8fd0', '#7ae0ff'], {f: 18, h: 6}, 'snack', 'Wabbelt und leuchtet im Dunkeln.');
D('pilzsuppe', 'Glühpilz-Suppe', 24, 'bowl', ['#2fb8a8', '#bff7ff', '#ddd'], {h: 42, he: 10}, 'meal', 'Leuchtet türkis. Schmeckt nach Wald.');
D('sternenfrucht', 'Sternenfrucht', 18, 'star', ['#ffe14f', '#ffcf3f', '#fff3b0'], {f: 14, he: 8, h: 8}, 'snack', 'Fällt nur in klaren Nächten vom Himmel.');
D('mondkaese', 'Mondkäse', 20, 'cheese', ['#ffe08a'], {h: 30, e: 8}, 'meal', 'Frisch vom Mond geschnitten – mit echten Kratern.');
D('kometeneis', 'Kometen-Eis', 16, 'icecream', ['#9b6bff', '#7ae0ff'], {f: 24, h: 4, w: 1}, 'snack', 'Mit Schweif aus Sternenstreuseln.');
D('plasmalimo', 'Plasma-Limo', 14, 'drink', ['#ff4fd8', '#7ae0ff', '#c8ff3f'], {e: 26, f: 8}, 'drink', 'Kribbelt bis in die Antennen.');
D('nebelwatte', 'Nebel-Zuckerwatte', 12, 'cotton', ['#d8c8ff'], {f: 25, h: 3, w: 1}, 'snack', 'Aus echtem Geisternebel gesponnen.');
D('kristallbonbon', 'Kristall-Bonbon', 10, 'candy', ['#7ae0ff', '#a98cff'], {f: 12, he: 5}, 'snack', 'Knackt wie Eis, funkelt wie Diamant.');
D('geistermarsh', 'Geister-Marshmallow', 11, 'marsh', ['#f4f2ff'], {f: 16, h: 5}, 'snack', 'Buh! Und dann ganz weich.');
D('algenchips', 'Algen-Chips', 9, 'chips', ['#3fb950', '#1f7a3a'], {h: 10, he: 4}, 'snack', 'Knusprig aus der Tiefsee.');
D('heisseschoki', 'Heiße Schoki', 10, 'drink', ['#7a4a2a', '#fff3d6', '#ff8fc7'], {f: 12, e: 6}, 'drink', 'Mit Sahnehaube. Wärmt von innen.');

const T = (id, name, price, spr, c, eff, desc) => I({id, name, price, type: 'toy', spr, c, eff, desc, neu: 1});
T('zauberwuerfel', 'Zauberwürfel', 70, 'cube', ['#ff3d3d', '#3fa9ff', '#ffcf3f'], {f: 20, d: 6}, 'Bunt verdreht – wer schafft ihn?');
T('quietscheente', 'Quietsche-Ente', 45, 'duck', ['#ffe14f', '#ff8a00'], {f: 22}, 'Quietsch! Ideal für Quallen.');
T('spielrakete', 'Spielzeug-Rakete', 120, 'rocket', ['#e8e8f0', '#ff3d3d', '#ffcf3f'], {f: 30, e: -6}, '3 … 2 … 1 … Abflug!');
T('miniufo', 'Mini-UFO', 140, 'ufo', ['#9a9aaa', '#ffe14f', '#7ae0ff'], {f: 32, e: -5}, 'Schwebt wirklich. Fast.');
T('blechroboter', 'Blech-Roboter', 110, 'robot', ['#c9c9d9', '#ff3d3d', '#3fa9ff'], {f: 28, d: 3}, 'Piep. Bop. Freund.');
T('dinofigur', 'Dino-Figur', 60, 'dino', ['#3fb950'], {f: 22}, 'Rawr! Ein entfernter Verwandter der Drachen.');
T('trommel', 'Trommel', 90, 'drum', ['#fff3d6', '#e83a3a'], {f: 26, d: 2}, 'Bumm-bumm-tschak.');
T('frisbee', 'Frisbee', 55, 'frisbee', ['#ff5ca8', '#ffcf3f'], {f: 28, e: -8}, 'Fliegt weiter, als man denkt.');
T('springfeder', 'Springfeder', 40, 'slinky', ['#7ae0ff', '#ff8fc7'], {f: 20}, 'Läuft Treppen ganz allein runter.');
T('kristallkugel', 'Kristallkugel', 130, 'orb', ['#a98cff', '#5e3a1e'], {f: 18, d: 5}, 'Zeigt angeblich die Zukunft: lauter erledigte Quests.');
T('plueschgeist', 'Plüsch-Geist', 95, 'plushghost', ['#f4f2ff'], {f: 30}, 'Zum Einschlafen. Tröstet wie ein Teddy.');
T('schneekugel', 'Schneekugel', 65, 'snowglobe', ['#bfe8ff', '#ffffff', '#c98a4a'], {f: 20}, 'Schütteln und staunen.');
T('leuchtstab', 'Leuchtstab', 50, 'glowstick', ['#c8ff3f', '#3a3a4a'], {f: 24}, 'Für Disco-Abende.');
T('huepfball', 'Hüpfball', 85, 'bigball', ['#ff6b3d', '#ffcf3f'], {f: 30, e: -10}, 'Boing, boing, boing!');
T('spielfernrohr', 'Fernrohr', 100, 'scope', ['#c98a4a'], {f: 22, d: 4}, 'Sterne gucken, Aliens winken zurück.');

// Outfits: [id, name, preis, slot, beschreibung, farbe, seltenheit]
[
 ['drachenhoerner', 'Drachenhörner', 140, 'head', 'Gebogen und gefährlich – auch für Nicht-Drachen.', '#fff3d6', 'R'],
 ['pilzkappe', 'Pilzkappe', 90, 'head', 'Rot mit weißen Punkten. Giftig gut.', '#e83a3a', 'C'],
 ['antennen', 'Alien-Antennen', 110, 'head', 'Empfängt Signale vom Mutterschiff.', '#6fe0a0', 'R'],
 ['nachtmuetze', 'Nachtmütze', 60, 'head', 'Mit Bommel. Gähn.', '#5a7bff', 'C'],
 ['kristalldiadem', 'Kristall-Diadem', 280, 'head', 'Drei Kristalle, die nie aufhören zu funkeln.', '#a98cff', 'E'],
 ['quallenhut', 'Quallen-Hütchen', 120, 'head', 'Mit wabbelnden Tentakeln.', '#ff8fd0', 'R'],
 ['raumhelm', 'Raumhelm', 260, 'head', 'Glaskuppel – Sauerstoff inklusive.', '#bfe8ff', 'E'],
 ['sombrero', 'Sombrero', 100, 'head', 'Schatten für das ganze Display.', '#e8c078', 'C'],
 ['cowboyhut', 'Cowboyhut', 110, 'head', 'Yeehaw, Partner.', '#a0623a', 'C'],
 ['beanie', 'Beanie', 55, 'head', 'Gestrickt, gemütlich, cool.', '#ff6b6b', 'C'],
 ['doktorhut', 'Doktorhut', 150, 'head', 'Für alle, die viel gelernt haben.', '#1f1a2e', 'R'],
 ['flammenkrone', 'Flammenkrone', 380, 'head', 'Brennt, aber nur ein bisschen.', '#ff8a00', 'E'],
 ['einhorn', 'Einhorn-Horn', 170, 'head', 'Magisch und regenbogenbunt.', '#fff3b0', 'R'],
 ['minisaturn', 'Mini-Saturn', 240, 'head', 'Ein kleiner Planet kreist um deinen Kopf.', '#ffb84f', 'E'],
 ['blumenkranz', 'Blumenkranz', 75, 'head', 'Frisch von der Wiese.', '#ff8fc7', 'C'],
 ['skibrille', 'Skibrille', 90, 'face', 'Bereit für die Pixel-Piste.', '#ff8a00', 'C'],
 ['nerdbrille', 'Nerd-Brille', 60, 'face', 'Rund und schlau.', '#3a2a1a', 'C'],
 ['sternbrille', 'Sternenbrille', 130, 'face', 'Superstar-Modus an.', '#ffcf3f', 'R'],
 ['vrbrille', 'VR-Brille', 220, 'face', 'Spielt ein Spiel im Spiel im Spiel.', '#2a2a3a', 'E'],
 ['clownnase', 'Clownsnase', 40, 'face', 'Tröt!', '#ff2a2a', 'C'],
 ['sommersprossen', 'Sommersprossen', 35, 'face', 'Viele kleine Sonnenküsse.', '#c97a4a', 'C'],
 ['glitzer', 'Glitzer-Schminke', 80, 'face', 'Funkelt unter den Augen.', '#ff8fd0', 'C'],
 ['drittesauge', 'Drittes Auge', 160, 'face', 'Ein Aufkleber. Oder doch nicht?', '#6fe0a0', 'R'],
 ['maskenball', 'Maskenball-Maske', 140, 'face', 'Geheimnisvoll und elegant.', '#9b2bd9', 'R'],
 ['zauberbart', 'Zauberer-Bart', 180, 'face', 'Lang, weiß und sehr weise.', '#f4f2ff', 'R'],
 ['vampirzaehne', 'Vampirzähne', 70, 'face', 'Perfekt für Geister-Partys.', '#ffffff', 'C'],
 ['pflaster', 'Pflaster', 20, 'face', 'Tapfer gewesen!', '#f2c49a', 'C'],
 ['laservisier', 'Laser-Visier', 300, 'face', 'Scannt jede Ausrede.', '#ff2a4a', 'E'],
 ['taucherbrille', 'Taucherbrille', 110, 'face', 'Mit Schnorchel. Blubb.', '#3fa9ff', 'R'],
 ['kristallmonokel', 'Kristall-Monokel', 260, 'face', 'Sieht alles in Regenbogenfarben.', '#7ae0ff', 'E'],
 ['krawatte', 'Krawatte', 70, 'neck', 'Bereit fürs Meeting.', '#3a5ab0', 'C'],
 ['seidentuch', 'Seidentuch', 80, 'neck', 'Weht elegant im Wind.', '#ffcf3f', 'C'],
 ['lei', 'Blumenkette', 90, 'neck', 'Aloha!', '#ff8fc7', 'C'],
 ['gloeckchen', 'Glöckchen-Halsband', 60, 'neck', 'Bimmelt bei jedem Schritt.', '#e83a3a', 'C'],
 ['stachelband', 'Stachelhalsband', 120, 'neck', 'Ein bisschen Punk.', '#2a2a2a', 'R'],
 ['kristallanhaenger', 'Kristall-Anhänger', 200, 'neck', 'Schimmert in allen Farben.', '#a98cff', 'E'],
 ['muschelkette', 'Muschelkette', 85, 'neck', 'Rauscht leise nach Meer.', '#ffe6d0', 'C'],
 ['pilzamulett', 'Pilz-Amulett', 110, 'neck', 'Bringt Glück im Wald.', '#e83a3a', 'R'],
 ['plasmakragen', 'Plasma-Kragen', 260, 'neck', 'Leuchtet und summt leise.', '#7ae0ff', 'E'],
 ['geisterkette', 'Geisterkette', 150, 'neck', 'Rasselt nachts ganz von allein.', '#9a9aaa', 'R'],
 ['drachenzahn', 'Drachenzahn-Kette', 180, 'neck', 'Ein echter Zahn. Vom Milchgebiss.', '#fff3d6', 'R'],
 ['lebkuchenherz', 'Lebkuchenherz', 75, 'neck', 'Mit Zuckerguss: „Mein Schatz“.', '#c98a4a', 'C'],
 ['rueschenkragen', 'Rüschenkragen', 130, 'neck', 'Wie bei Hofe.', '#ffffff', 'R'],
 ['trillerpfeife', 'Trillerpfeife', 50, 'neck', 'Für den Trainer in dir.', '#c9c9d9', 'C'],
 ['sternenschal', 'Sternenschal', 220, 'neck', 'Gestrickt aus einer klaren Nacht.', '#2a2f6a', 'E'],
 ['drachenfluegel', 'Drachenflügel', 300, 'back', 'Ledrig, mächtig, flatterfähig.', '#c83c4a', 'E'],
 ['schmetterling', 'Schmetterlingsflügel', 200, 'back', 'Bunt gemustert.', '#ff8fd0', 'R'],
 ['feenfluegel', 'Feenflügel', 240, 'back', 'Durchsichtig und schimmernd.', '#bff7ff', 'E'],
 ['panzer', 'Schildkrötenpanzer', 150, 'back', 'Langsam, aber sicher.', '#3fb950', 'R'],
 ['minirakete', 'Mini-Rakete', 280, 'back', 'Mit echtem Raketenfeuer.', '#e8e8f0', 'E'],
 ['kristallfluegel', 'Kristallflügel', 360, 'back', 'Splitter, die im Licht singen.', '#7ae0ff', 'E'],
 ['quallenschleier', 'Quallen-Schleier', 190, 'back', 'Lange, leuchtende Fäden.', '#ff8fd0', 'R'],
 ['pilzrucksack', 'Pilz-Rucksack', 120, 'back', 'Ein Fliegenpilz zum Mitnehmen.', '#e83a3a', 'C'],
 ['geisterschleier', 'Geisterschleier', 210, 'back', 'Weht, auch wenn kein Wind geht.', '#e6e0ff', 'R'],
 ['rueckenschwert', 'Rückenschwert', 170, 'back', 'Für epische Abenteuer.', '#c9c9d9', 'R'],
 ['koecher', 'Köcher', 110, 'back', 'Voller Pfeile mit Federn.', '#a0623a', 'C'],
 ['ufoscheibe', 'UFO-Scheibe', 320, 'back', 'Rotiert und blinkt hinter dir.', '#9a9aaa', 'E'],
 ['regenbogenbogen', 'Regenbogen', 260, 'back', 'Immer gute Laune im Rücken.', '#ff3d3d', 'E'],
 ['luftballons', 'Luftballons', 90, 'back', 'Fast hebt man ab.', '#ff5ca8', 'C'],
 ['kometenschweif', 'Kometenschweif', 340, 'back', 'Hinterlässt eine Spur aus Sternen.', '#7ae0ff', 'E'],
 ['eistuete', 'Eistüte', 40, 'hold', 'Tropft ein bisschen.', '#ff8fc7', 'C'],
 ['riesenlolli', 'Riesenlolli', 55, 'hold', 'Spiralig und bunt.', '#ff5ca8', 'C'],
 ['laterne', 'Laterne', 120, 'hold', 'Leuchtet in dunklen Nächten.', '#ffcf3f', 'R'],
 ['regenschirm', 'Regenschirm', 90, 'hold', 'Für Wolkenland-Tage.', '#3fa9ff', 'C'],
 ['fackel', 'Fackel', 130, 'hold', 'Flackert wirklich.', '#ff8a00', 'R'],
 ['blumenstrauss', 'Blumenstrauß', 70, 'hold', 'Für jemand Besonderen.', '#ff8fc7', 'C'],
 ['strahlenpistole', 'Strahlenpistole', 220, 'hold', 'Piu piu! Nur Konfetti, versprochen.', '#6fe0a0', 'E'],
 ['kristallstab', 'Kristallstab', 260, 'hold', 'Bündelt Licht zu Regenbögen.', '#a98cff', 'E'],
 ['dreizack', 'Dreizack', 240, 'hold', 'Herrscher der sieben Pixel-Meere.', '#ffcf3f', 'E'],
 ['pilzzepter', 'Pilz-Zepter', 160, 'hold', 'Der König des Waldes.', '#e83a3a', 'R'],
 ['geisterkerze', 'Geisterkerze', 140, 'hold', 'Brennt mit blauer Flamme.', '#e6e0ff', 'R'],
 ['mikrofon', 'Mikrofon', 110, 'hold', 'Karaoke-Zeit!', '#3a3a4a', 'C'],
 ['angel', 'Angel', 95, 'hold', 'Heute beißt bestimmt was.', '#a0623a', 'C'],
 ['handfernrohr', 'Handfernrohr', 120, 'hold', 'Land in Sicht!', '#c98a4a', 'R'],
 ['teetasse', 'Teetasse', 50, 'hold', 'Kleiner Finger abgespreizt.', '#ffffff', 'C'],
 ['aura_seifen', 'Seifenblasen-Aura', 120, 'aura', 'Steigen sanft um dich auf.', '#bff7ff', 'C'],
 ['aura_noten', 'Musiknoten', 140, 'aura', 'Du bist pure Musik.', '#ff5ca8', 'R'],
 ['aura_regen', 'Regenwolke', 110, 'aura', 'Eine kleine Wolke folgt dir.', '#7ab8ff', 'C'],
 ['aura_blitz', 'Gewitter', 220, 'aura', 'Es knistert und blitzt.', '#ffe14f', 'E'],
 ['aura_sporen', 'Sporenwolke', 140, 'aura', 'Leuchtende Pilzsporen.', '#c8ff3f', 'R'],
 ['aura_irrlicht', 'Irrlichter', 200, 'aura', 'Kleine blaue Flammen kreisen um dich.', '#7ae0ff', 'E'],
 ['aura_kristall', 'Kristallsplitter', 240, 'aura', 'Funkelnde Splitter im Orbit.', '#a98cff', 'E'],
 ['aura_blasen', 'Tiefsee-Blasen', 120, 'aura', 'Blubb, blubb, blubb.', '#3fa9ff', 'C'],
 ['aura_glueh', 'Glühwürmchen', 150, 'aura', 'Tanzende Lichtpunkte.', '#e8ff7a', 'R'],
 ['aura_konfetti', 'Konfetti', 130, 'aura', 'Jeden Tag Party.', '#ff5ca8', 'R'],
 ['aura_feuer', 'Feuerring', 280, 'aura', 'Ein Ring aus Flammen.', '#ff6b1a', 'E'],
 ['aura_glitch', 'Glitch', 230, 'aura', 'Dein Pixelmonster ist zu stark für dieses Display.', '#2efff0', 'E'],
 ['aura_laub', 'Herbstlaub', 100, 'aura', 'Blätter wirbeln um dich.', '#ff8a00', 'C'],
 ['aura_regenbogen', 'Regenbogen-Spur', 260, 'aura', 'Ein Regenbogen wölbt sich über dir.', '#ff3d3d', 'E'],
 ['aura_planeten', 'Planetenbahn', 320, 'aura', 'Drei kleine Planeten umkreisen dich.', '#ffb84f', 'E'],
].forEach(([id, name, price, slot, desc, col, rar]) => I({id, name, price, type: slot, desc, col, rar, neu: 1}));

[
 ['bg_pilzwald', 'Leuchtpilz-Wald', 220, 'Riesige Pilze, die nachts türkis leuchten.'],
 ['bg_korallen', 'Korallenriff', 240, 'Bunte Korallen und neugierige Fische.'],
 ['bg_mondbasis', 'Mondbasis', 280, 'Krater, Kuppel und die Erde am Horizont.'],
 ['bg_kristallhoehle', 'Kristallhöhle', 300, 'Glitzernde Kristalle wachsen aus den Wänden.'],
 ['bg_spukschloss', 'Spukschloss', 260, 'Vollmond, Fledermäuse und knarzende Türme.'],
 ['bg_drachenhort', 'Drachenhort', 320, 'Berge aus Gold – sehr bequem zum Schlafen.'],
 ['bg_raumschiff', 'Raumschiff-Brücke', 300, 'Blinkende Konsolen, Sterne rasen vorbei.'],
 ['bg_regenbogeninsel', 'Regenbogen-Insel', 260, 'Eine schwebende Insel unter dem Regenbogen.'],
 ['bg_kirschblueten', 'Kirschblütengarten', 200, 'Rosa Blüten rieseln herab.'],
 ['bg_winterdorf', 'Winterdorf', 200, 'Schnee, Hütten und warmes Licht.'],
 ['bg_herbstpark', 'Herbstpark', 160, 'Bunte Blätter und eine Parkbank.'],
 ['bg_jahrmarkt', 'Jahrmarkt', 240, 'Riesenrad und Zuckerwattestand.'],
 ['bg_kueche', 'Küche', 140, 'Hier riecht es nach Pfannkuchen.'],
 ['bg_tiefsee', 'Tiefsee', 280, 'Ganz unten leuchten nur noch die Anglerfische.'],
 ['bg_schwarzesloch', 'Schwarzes Loch', 360, 'Alles dreht sich – sogar die Zeit.'],
 ['bg_sonnenuntergang', 'Sonnenuntergang am See', 180, 'Goldene Stunde, glitzerndes Wasser.'],
].forEach(([id, name, price, desc]) => I({id, name, price, type: 'bg', desc, neu: 1}));

[
 ['sh_drache', 'Drachenschuppe', 220, ['#ffb08a', '#e8503a', '#8a2010'], false, 'sunny'],
 ['sh_qualle', 'Quallen-Pink', 180, ['#ffd6ee', '#ff8fd0', '#c8458f'], false, 'ocean'],
 ['sh_pilz', 'Fliegenpilz', 180, ['#ffb0a8', '#e83a3a', '#9a1a1a'], false, 'garden'],
 ['sh_alien', 'Alien-Glibber', 200, ['#c8ffde', '#6fe0a0', '#2a9a62'], false, 'space'],
 ['sh_geist', 'Geisterweiß', 200, ['#ffffff', '#e6e0ff', '#a89ad9'], true, 'night'],
 ['sh_kristall', 'Amethyst', 260, ['#e6dcff', '#a98cff', '#6a4ad0'], true, 'royal'],
 ['sh_lava', 'Lava', 240, ['#ffd08a', '#ff6b1a', '#a02a00'], false, 'sunny'],
 ['sh_tiefsee', 'Tiefseeblau', 200, ['#7ab8ff', '#1f4fa8', '#0a1f5a'], false, 'ocean'],
 ['sh_wald', 'Waldgrün', 160, ['#b8e8a0', '#4fa83a', '#1f5a1a'], false, 'garden'],
 ['sh_galaxie', 'Galaxie', 400, ['#9b8cff', '#2a2f6a', '#0a0a24'], false, 'space'],
 ['sh_bonbon', 'Bonbon-Mint', 150, ['#e0fff4', '#9ff0d0', '#4fbf9a'], false, 'sweets'],
 ['sh_kirsche', 'Kirschrot', 150, ['#ffb0c0', '#e0204a', '#8a0a2a'], false, 'sweets'],
 ['sh_orange', 'Orange Soda', 150, ['#ffe0b0', '#ff9a2a', '#b85a00'], false, 'sunny'],
 ['sh_silber', 'Silber-Chrom', 300, ['#ffffff', '#c9c9d9', '#7a7a8a'], false, 'retro'],
 ['sh_holo', 'Hologramm', 450, ['#e8fffd', '#9bf0ff', '#ff9bf0'], true, 'clear'],
 ['sh_winter', 'Eisblumen', 260, ['#f4fbff', '#bfe4ff', '#6fa8d9'], false, 'night'], /* v3.251: neue Gehäuse mit eigenem Muster (67-geraet.css) */
 ['sh_arcade', 'Arcade-Neon', 380, ['#9a5ad9', '#3a1a6a', '#12062a'], false, 'retro'],
 ['sh_holz', 'Holz-Retro', 240, ['#f0c890', '#c08a50', '#7a4a20'], false, 'garden'],
 ['sh_camo', 'Pixel-Tarnung', 220, ['#b8d090', '#6a8a4a', '#3a5a2a'], false, 'garden'],
 ['sh_metall', 'Werkstatt-Metall', 320, ['#e8ecf2', '#9aa2ae', '#5a626e'], false, 'retro'],
].forEach(([id, name, price, cols, clear, theme]) => { I({id, name, price, type: 'shell', cols, clear, desc: 'Gehäusefarbe für dein Gerät.', neu: 1}); SHELL_THEME_OF_NEW[id] = theme; });

[
 ['d_kristallader', 'Kristall-Ader', 160, 'wand', 'Kristalle wachsen aus der Wand.'],
 ['d_zauberspiegel', 'Zauberspiegel', 190, 'wand', 'Zeigt manchmal ein anderes Pixelmonster.'],
 ['d_ufoposter', 'UFO-Poster', 80, 'wand', 'I want to believe.'],
 ['d_drachenwappen', 'Drachenwappen', 170, 'wand', 'Familienwappen der Feuerdrachen.'],
 ['d_mondfenster', 'Mondfenster', 140, 'wand', 'Hier ist immer Vollmond.'],
 ['d_pilzlampe', 'Pilzlampe', 110, 'boden', 'Leuchtet sanft rot gepunktet.'],
 ['d_schatztruhe', 'Schatztruhe', 200, 'boden', 'Glitzert verdächtig.'],
 ['d_kristalldruse', 'Kristalldruse', 230, 'boden', 'Ein aufgebrochener Stein voller Amethyst.'],
 ['d_zauberkessel', 'Zauberkessel', 210, 'boden', 'Blubbert grün vor sich hin.'],
 ['d_quallenglas', 'Quallen-Glas', 190, 'boden', 'Eine kleine leuchtende Qualle zum Liebhaben.'],
 ['d_miniroboter', 'Mini-Roboter', 170, 'boden', 'Winkt dir zu.'],
 ['d_teleskop', 'Teleskop', 220, 'boden', 'Für Sternennächte.'],
 ['d_planeten', 'Planeten-Mobile', 160, 'decke', 'Das ganze Sonnensystem über dir.'],
 ['d_spinnennetz', 'Spinnennetz', 60, 'decke', 'Gemütlich gruselig.'],
 ['d_lampions', 'Lampions', 120, 'decke', 'Bunt und warm leuchtend.'],
 ['d_traumfaenger', 'Traumfänger', 130, 'decke', 'Fängt die schlechten Träume.'],
].forEach(([id, name, price, slot, desc]) => I({id, name, price, type: 'deco', slot, desc, neu: 1}));

[
 ['lcd_drache', 'Glut', 140, ['#2a0800', '#8a2010', '#ff7a45', '#ffe2a8'], 'Glüht wie Drachenfeuer.'],
 ['lcd_qualle', 'Biolumineszenz', 160, ['#04101f', '#1f4a8a', '#ff8fd0', '#bff7ff'], 'Leuchtet wie die Tiefsee.'],
 ['lcd_pilz', 'Waldboden', 120, ['#1a1208', '#5a3a1e', '#c9a06a', '#f4ead0'], 'Erdig und warm.'],
 ['lcd_alien', 'Alien-Grün', 160, ['#001a0a', '#0a6a3a', '#6fe0a0', '#e6fff2'], 'Signal empfangen.'],
 ['lcd_geist', 'Geisterstunde', 160, ['#0a0820', '#3a3a7a', '#9a9ad9', '#eef0ff'], 'Blass und unheimlich.'],
 ['lcd_kristall', 'Amethyst', 180, ['#1a0a3a', '#5a3aa8', '#a98cff', '#f0eaff'], 'Edelsteinglanz.'],
 ['lcd_sepia', 'Sepia', 100, ['#2a1a0a', '#6a4a2a', '#c9a07a', '#f4e6d0'], 'Wie ein altes Foto.'],
 ['lcd_minze', 'Minze', 100, ['#0a2a1f', '#2a7a5a', '#8af0c8', '#e6fff6'], 'Frisch!'],
 ['lcd_sonnenuntergang', 'Sonnenuntergang', 140, ['#2a0a2a', '#a02a5a', '#ff9a4a', '#ffe8b0'], 'Goldene Stunde.'],
 ['lcd_ozean', 'Ozean', 120, ['#001020', '#0a4a8a', '#3fa9ff', '#d4f1ff'], 'Wellenrauschen.'],
 ['lcd_lava', 'Lava', 160, ['#1a0000', '#7a0a0a', '#ff5a1a', '#ffd08a'], 'Heiß, heißer, Lava.'],
 ['lcd_wald', 'Moos', 120, ['#0a1a0a', '#2a5a2a', '#7ad97a', '#e6ffe0'], 'Sattes Grün.'],
 ['lcd_bonbon', 'Bonbon', 140, ['#2a0a2a', '#9a2a8a', '#ff9ad5', '#fff0fa'], 'Zuckersüß.'],
 ['lcd_matrix', 'Matrix', 200, ['#000000', '#003a10', '#00c040', '#a0ffa0'], 'Wach auf, Pixelmonster.'],
 ['lcd_gold', 'Gold', 300, ['#1a1000', '#6a4a00', '#ffcf3f', '#fff6d0'], 'Für Legenden.'],
].forEach(([id, name, price, pal, desc]) => I({id, name, price, type: 'lcd', pal, desc, neu: 1}));

[
 ['gaertnerhandschuhe', 'Gärtner-Handschuhe', 300, 'glove', ['#3fb950', '#a0623a'], 'Pflanzen wachsen 25 % schneller.', 'garten'],
 ['regentonne', 'Regentonne', 350, 'barrel', ['#a0623a', '#7ab8ff'], 'Jede Quest gießt deinen Garten doppelt.', 'garten'],
 ['samenglueck', 'Samen-Glück', 280, 'seedbag', ['#e8c078', '#3fb950'], 'Bei jeder Ernte bekommst du sicher einen Samen zurück.', 'garten'],
 ['kuschelkissen', 'Kuschelkissen', 220, 'pillow', ['#ff8fd0'], 'Kuscheln bringt 50 % mehr Laune und Bindung.', 'pflege'],
 ['trainingsmatte', 'Trainingsmatte', 260, 'mat', ['#3fa9ff', '#ffcf3f'], 'Training kostet ein Drittel weniger Energie.', 'pflege'],
 ['traumfaenger', 'Traumfänger', 320, 'dreamcatcher', ['#c98a4a', '#9b6bff', '#ff8fd0'], 'Nickerchen am Tag laden doppelt so viel Energie.', 'pflege'], /* v3.249: nicht mehr dasselbe wie der Massage-Sessel */
 ['kuehlschrank', 'Kühlschrank', 600, 'fridge', ['#e8f0ff'], 'Jeden Tag liegt ein zufälliger Snack im Rucksack.', 'pflege'],
 ['trickpfeife', 'Kampf-Pfeife', 240, 'whistle', ['#c9c9d9', '#8f8fa3', '#5ce1e6'], 'Attacken lernen sich in der Kampfschule schneller.', 'pflege'],
 ['muenzmagnet', 'Münz-Magnet', 700, 'magnet', ['#e83a3a', '#c9c9d9'], '+5 % Münzen aus allen Quellen.', 'bonus'],
 ['gluecksmuenze', 'Glücksmünze', 450, 'coin2', ['#ffcf3f'], 'Die tägliche Glückstruhe enthält 50 % mehr Münzen.', 'bonus'],
 ['schrittmedaille', 'Schritt-Medaille', 300, 'coin2', ['#58d26b'], 'Doppelte Belohnung, wenn du dein Schrittziel schaffst.', 'bonus'],
 ['fokuslampe', 'Fokus-Lampe', 400, 'lamp', ['#5ce1e6', '#ffcf3f', '#ffe14f'], 'Fokus-XP-Limit steigt von 40 auf 60 pro Tag.', 'bonus'],
 ['reisekoffer', 'Reisekoffer', 380, 'suitcase', ['#a0623a', '#ffcf3f'], 'Ausflüge bringen 50 % mehr Münzen – und ein zweiter Ausflug pro Tag ist möglich.', 'bonus'],
 ['sternkarte', 'Sternenkarte', 420, 'book2', ['#2a2f6a', '#ffe14f'], 'Ausflüge dauern 25 % kürzer.', 'bonus'],
 ['zeitkristall', 'Zeit-Kristall', 500, 'hourglass', ['#7ae0ff', '#ffcf3f'], 'Neue Eier schlüpfen doppelt so schnell.', 'bonus'],
].forEach(([id, name, price, spr, c, desc, grp]) => I({id, name, price, type: 'upg', spr, c, desc, grp, neu: 1}));

[
 ['sattmacher', 'Sattmacher-Pille', 45, 'capsule', ['#ff8a00', '#fff', '#ffcf3f'], 'Hunger sofort auf voll.'],
 ['launebombe', 'Gute-Laune-Bombe', 55, 'bomb', ['#ff5ca8', '#3a3a4a', '#ffe14f'], 'Laune auf voll – mit Konfetti-Explosion!'],
 ['schaumbad', 'Schaumbad-Kugel', 40, 'orb', ['#bff7ff', '#ff8fd0'], 'Blitzsauber: Hygiene voll, alle Häufchen weg.'],
 ['energiestern', 'Energie-Stern', 60, 'star', ['#ffe14f', '#ffcf3f', '#fff3b0'], 'Energie auf voll.'],
 ['leichttee', 'Leicht-Tee', 35, 'drink', ['#c9e8a0', '#5a8a3a', '#ddd'], 'Bringt das Gewicht zurück aufs Idealgewicht.'],
 ['benimmbuch', 'Benimm-Buch', 70, 'book2', ['#9b2bd9', '#ffcf3f'], 'Disziplin +40.'],
 ['freundschaftsband', 'Freundschaftsband', 80, 'gift', ['#ff5ca8', '#ffcf3f'], 'Bindung +60 – ihr werdet noch bessere Freunde.'],
 ['wunderduenger', 'Wunder-Dünger', 90, 'potion', ['#3fb950', '#fff', '#a0623a'], 'Alle Pflanzen im Garten sind sofort erntereif.'],
 ['samenpaket', 'Samenpaket', 50, 'seedbag', ['#e8c078', '#3fb950'], '3 zufällige Samen für deinen Garten.'],
 ['teleportstein', 'Teleport-Stein', 70, 'crystal', ['#7ae0ff'], 'Holt dein Pixelmonster sofort vom Ausflug zurück – mit Beute.'],
 ['tricktrank', 'Kampf-Trank', 85, 'potion', ['#ff8fd0', '#fff', '#9b6bff'], 'Alle lernbaren Attacken +25 % Übung.'],
 ['xpbonbon', 'XP-Bonbon', 50, 'candy', ['#5ce1e6', '#9b6bff'], '+150 XP.'],
 ['farbtrank', 'Regenbogen-Trank', 65, 'potion', ['#ff3d3d', '#fff', '#3fa9ff'], 'Gibt deinem Pixelmonster eine zufällige neue Körperfarbe.'],
 ['grossheiltrank', 'Großer Heiltrank', 90, 'potion', ['#e83a3a', '#fff', '#ffcf3f'], 'Heilt jede Krankheit, Gesundheit voll.'],
 ['partykanone', 'Konfetti-Kanone', 45, 'bomb', ['#ffcf3f', '#3a3a4a', '#ff5ca8'], 'Laune +25 und eine spontane Party.'],
 ['traumkissen', 'Traumkissen', 55, 'pillow', ['#9b6bff'], 'Ein Power-Nickerchen: Energie +50.'],
].forEach(([id, name, price, spr, c, desc]) => I({id, name, price, type: 'special', spr, c, desc, neu: 1}));


/* ===== v3.141: neue Items – je Kategorie ein paar, alle mit Wirkung ===== */
Object.assign(SPR, {
  skewer: ["........kk", ".......k3k", "......kk1k", ".....k11kk", "....kk2k..", "...k22kk..", "..kk1k....", ".k11kk....", "k3kk......", "kk........"],
  cinnamon: ["..kkkkk...", ".k11111k..", "k11kkk11k.", "k1k222k1k.", "k1k2k2k1k.", "k1k2kk11k.", "k11k1111k.", ".k111111k.", "..kkkkkk..", ".........."],
  rope: ["..111111..", ".1......1.", "1........1", "1........1", "1........1", "1........1", "k1......1k", "k2k....k2k", "k2k....k2k", "kkk....kkk"],
  cards: ["kkkkk.....", "k222k.....", "k2w2k.....", "k222kkkkk.", "k2w2k212k.", "k222k222k.", "kkkkk121k.", "....k111k.", "....k111k.", "....kkkkk."],
  blanket: ["..........", "..........", "kkkkkkkkkk", "k12121212k", "k21212121k", "kkkkkkkkkk", "k12121212k", "k21212121k", "kkkkkkkkkk", ".........."],
  xylo: ["kkkkkkkkkk", "k1k2k3k1kk", "k1k2k3k1k.", "k1k2k3kkk.", "k1k2kkk...", "k1kkk.....", "kkk.......", "......k...", ".....kwk..", "......k..."],
  stormbomb: ["....kk.3..", "...k..3...", "..kkkkk...", ".k11111k..", "k1w11111k.", "k1111111k.", "k1122111k.", ".k11111k..", "..kkkkk...", ".........."],
  coinbag: ["...kkkk...", "....kk....", "..kk22kk..", ".k111111k.", "k11w1111k.", "k1112211k.", "k1112211k.", "k1111111k.", ".kkkkkkk..", ".........."],
  cloudcan: ["..kkkk....", ".k1111kk..", "k111111k1k", "k1111111kk", ".kkkkkkk..", "..2..2..2.", ".2..2..2..", "..2..2..2.", "..........", ".........."],
});
I({id: 'wasser', name: 'Wasser', price: 0, type: 'food', spr: 'drink', c: ['#bfe8ff', '#7ab8ff', '#ffffff'], eff: {he: 2, e: 3}, kind: 'drink', desc: 'Gratis. Klares Wasser – erfrischt und tut gut.', free: true, neu: 1});
D('gemuesespiess', 'Gemüse-Spieß', 13, 'skewer', ['#ff8a00', '#3fb950', '#a0623a'], {h: 24, he: 8}, 'meal', 'Vom Grill, bunt und gesund.');
D('beerenbowl', 'Beeren-Bowl', 18, 'bowl', ['#9b6bff', '#ff8fc7', '#ddd'], {h: 30, he: 8, f: 5}, 'meal', 'Joghurt, Beeren, Knusperflocken.');
D('zimtschnecke', 'Zimtschnecke', 9, 'cinnamon', ['#d9a05b', '#7a4a2a'], {f: 16, h: 6, w: 1}, 'snack', 'Duftet nach Sonntagmorgen.');
D('mochi', 'Mochi', 10, 'marsh', ['#ffc8e0'], {f: 14, h: 6}, 'snack', 'Weich, rund und ein bisschen klebrig.');
T('springseil', 'Springseil', 55, 'rope', ['#ff5ca8', '#3fa9ff'], {f: 18, he: 6, e: -12}, 'Hüpfen hält fit: gibt auch Gesundheit.');
T('kartenspiel', 'Kartenspiel', 45, 'cards', ['#ffffff', '#e83a3a'], {f: 22, d: 4}, 'Schummeln gilt nicht! Trainiert die Disziplin.');
T('kuscheldecke', 'Kuscheldecke', 75, 'blanket', ['#ff8fc7', '#ffe6f0'], {f: 18, e: 6, b: 3}, 'Gemütlich: gibt Energie statt sie zu kosten – und stärkt eure Bindung.');
T('xylophon', 'Xylophon', 85, 'xylo', ['#ff3d3d', '#ffcf3f', '#3fa9ff'], {f: 24, d: 3}, 'Pling-plong! Musik für kleine Pixel-Ohren.');
[
 ['stirnband', 'Sport-Stirnband', 45, 'head', 'Für Workout-Tage.', '#ff3d3d', 'C'],
 ['feder', 'Haarfeder', 65, 'head', 'Eine einzelne, sehr stolze Feder.', '#3fa9ff', 'C'],
 ['heldenmaske', 'Heldenmaske', 90, 'face', 'Niemand erkennt dich. Wirklich niemand.', '#e83a3a', 'R'],
 ['herzwangen', 'Herz-Wangen', 30, 'face', 'Zwei kleine Herzen auf den Wangen.', '#ff5ca8', 'C'],
 ['halstuch', 'Pfadfinder-Halstuch', 55, 'neck', 'Allzeit bereit!', '#3fb950', 'C'],
 ['orden', 'Verdienstorden', 140, 'neck', 'Für besonders viele erledigte Quests.', '#3fa9ff', 'R'],
 ['surfbrett', 'Surfbrett', 160, 'back', 'Immer bereit für die nächste Welle.', '#5ce1e6', 'R'],
 ['schneckenhaus', 'Schneckenhaus', 110, 'back', 'Langsam ist auch ein Tempo.', '#c98a4a', 'C'],
 ['lupe', 'Lupe', 60, 'hold', 'Für Detektiv-Arbeit an offenen Quests.', '#c98a4a', 'C'],
 ['zuckerwatte', 'Zuckerwatte', 50, 'hold', 'Wolke am Stiel.', '#ff8fd0', 'C'],
 ['aura_schmetterlinge', 'Schmetterlinge', 160, 'aura', 'Bunte Falter flattern um dich herum.', '#ff8fd0', 'R'],
 ['aura_pixelregen', 'Pixel-Code', 220, 'aura', 'Grüne Pixel rieseln wie in einem Hacker-Film.', '#3fff7a', 'E'],
].forEach(([id, name, price, slot, desc, col, rar]) => I({id, name, price, type: slot, desc, col, rar, neu: 1}));
[
 ['gegnerbombe', 'Gewitter-Bombe', 70, 'stormbomb', ['#5a5a7a', '#3a3a4a', '#ffe14f'], 'Arena: 25 Schaden am stärksten aktiven Gegner.'],
 ['muenzsaeckchen', 'Münz-Säckchen', 60, 'coinbag', ['#c98a4a', '#ffcf3f'], 'Die nächsten 3 erledigten Quests geben doppelte Münzen.'],
 ['regenwolke', 'Regenwolke', 30, 'cloudcan', ['#e8eef8', '#7ab8ff'], 'Garten: gießt alle Beete auf einmal voll.'],
 ['putzfee', 'Putzfee-Staub', 45, 'orb', ['#ffe6f8', '#ffcf3f'], 'Räumt das Zimmer auf: Häufchen und Schmutz weg, Spielzeug zurück in die Kiste, Hygiene +20.'],
].forEach(([id, name, price, spr, c, desc]) => I({id, name, price, type: 'special', spr, c, desc, neu: 1}));

// Nachträglich in die Item-Liste übernehmen
ITEMS.forEach(i => { if (!ITEM[i.id]) ITEM[i.id] = i; });

const TINTS = ['#ff3d3d','#ff8a00','#ffcf3f','#58d26b','#2ee6c8','#3fa9ff','#5a3fd9','#9b6bff','#ff5ca8','#ffffff','#9a9aaa','#2a2a2a','#8a5a2a','#ffe14f'];

