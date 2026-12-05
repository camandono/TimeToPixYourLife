/* ================= ARENA-RUNDENKAMPF: DATEN (Update 5) =================
 * Reine Daten, keine Logik (die steht in 45-arena-rundenkampf.js). Alles hier ist erweiterbar:
 *  - RK_STATUS     : Statusveränderungen (Dauer in Runden, Wirkung wird in rkTick/rkMods ausgewertet)
 *  - RK_MOVES      : Fähigkeiten pro Monster-Rasse (LINES-Schlüssel), freigeschaltet über die Stufe (p.stage)
 *  - RK_BOSS       : Kampfset je Gegner-Aussehen (FOES[].look), 4 Fähigkeiten: 1+2 immer, 3 ab 66 % HP, 4 ab 33 % HP
 *  - RK_TOY_RACE   : Spielzeug, das zu einer Rasse passt (Wirkung verdoppelt)
 *  - RK_ELEMENTAL  : Elementare Schwächen/Widerstände je Rasse (v3.314+)
 * Animationen (anim): messer, energie, blitz, feuer, bombe, wasser = vorhandene Zerstörungs-Animationen (czKnife, czBeam …);
 *                     schlag, heil, aura, gift, wirr, schwach = neue kleine Kampf-Effekte (btlFx in 45-arena-rundenkampf.js).
 * Fähigkeits-Format: {id, name, anim, type:'dmg'|'heal'|'sup', pow, stage, cd, fx:[…], desc, line?, elem?}
 *   pow  = Schadensstärke (dmg) oder Heilung in % der Max-HP (heal) · cd = Abklingzeit in Runden · stage = nötige Stufe
 *   fx   = ['f:poison:70:3' (Gegner, Status, Chance %, Runden), 's:regen:100:3' (selbst), 's:cleanse' (negative Status weg)]
 *   elem = Element für Schwächen: fire, water, grass, electric, ghost, crystal, normal, poison, dark, ground
 */
const RK_STATUS = {
  poison:  {n: 'Vergiftung',                  ab: 'GIFT', col: '#9b5cff', bad: 1, dot: .06},
  burn:    {n: 'Verbrennung',                 ab: 'GLUT', col: '#ff7a1a', bad: 1, dot: .05, out: .9},
  slow:    {n: 'Verlangsamung',               ab: 'SLOW', col: '#6aa8ff', bad: 1, fail: .35},
  atkdown: {n: 'Angriffsschwächung',          ab: 'ATK-', col: '#ff6a6a', bad: 1, out: .7},
  defdown: {n: 'Verteidigungsschwächung',     ab: 'DEF-', col: '#ffb14f', bad: 1, inn: 1.3},
  confuse: {n: 'Verwirrung',                  ab: 'WIRR', col: '#ffe14f', bad: 1, self: .35},
  debuff:  {n: 'Temporäre Schwächung',        ab: 'SCHW', col: '#c9a0c9', bad: 1, out: .8, inn: 1.2},
  daze:    {n: 'Abgelenkt (setzt aus)',       ab: 'ZZZ',  col: '#bfe8ff', bad: 1, skip: 1},
  regen:   {n: 'Regeneration',                ab: 'REG',  col: '#5dff8a', heal: .07},
  buff:    {n: 'Temporäre Verstärkung',       ab: 'STK+', col: '#ffd23f', out: 1.3, inn: .8},
  dodge:   {n: 'Ausweichen',                  ab: 'AUSW', col: '#7ae0ff', dodge: .45}
};
const RK_BAD = Object.keys(RK_STATUS).filter(k => RK_STATUS[k].bad);

/* Kurzschreibweise: M(id, name, anim, type, pow, stage, cd, fx, desc, elem?) */
const RK_MOVES = {};
function rkM(line, a) { (RK_MOVES[line] = RK_MOVES[line] || []).push({id: line + '_' + a[0], name: a[1], anim: a[2], type: a[3], pow: a[4], stage: a[5], cd: a[6], fx: a[7] || [], desc: a[8], line, elem: a[9] || null}); }
/* Alle Rassen: der Grundangriff */
RK_MOVES._all = [{id: 'rempler', name: 'Pixel-Rempler', anim: 'schlag', type: 'dmg', pow: 9, stage: 1, cd: 0, fx: [], desc: 'Ein ehrlicher Rempler. Immer bereit.', elem: 'normal'}];
[
 ['glut', [
  ['funken', 'Funkenspucken', 'feuer', 'dmg', 11, 1, 0, ['f:burn:25:2'], 'Kleine Flammen – manchmal brennt es nach.', 'fire'],
  ['kralle', 'Krallenhieb', 'messer', 'dmg', 14, 2, 0, [], 'Scharfe Drachenkrallen.', 'normal'],
  ['glutatem', 'Glutatem', 'feuer', 'dmg', 17, 3, 2, ['f:burn:65:3'], 'Heißer Atem, setzt den Gegner in Brand.', 'fire'],
  ['waerme', 'Wärmende Glut', 'heil', 'heal', 22, 4, 5, ['s:regen:100:3'], 'Heilt und wärmt von innen (Regeneration).', 'fire'],
  ['zorn', 'Drachenzorn', 'bombe', 'dmg', 27, 7, 3, ['f:defdown:55:3'], 'Wuchtige Feuerexplosion, die den Schutz bricht.', 'fire']]],
 ['welle', [
  ['strahl', 'Wasserstrahl', 'wasser', 'dmg', 11, 1, 0, [], 'Ein kräftiger Strahl.', 'water'],
  ['nessel', 'Nesselfaden', 'blitz', 'dmg', 13, 2, 0, ['f:slow:50:2'], 'Zuckt durch den Gegner und bremst ihn.', 'water'],
  ['leucht', 'Leuchtschock', 'blitz', 'dmg', 15, 3, 2, ['f:confuse:45:2'], 'Grelles Licht – der Gegner sieht Sterne.', 'electric'],
  ['gezeiten', 'Heilende Gezeiten', 'heil', 'heal', 24, 4, 5, ['s:cleanse'], 'Heilt und spült schlechte Zustände weg.', 'water'],
  ['flut', 'Flutwelle', 'wasser', 'dmg', 26, 7, 3, ['f:slow:65:3'], 'Eine riesige Welle zieht den Gegner mit.', 'water']]],
 ['spross', [
  ['spore', 'Sporenwolke', 'gift', 'dmg', 8, 1, 0, ['f:poison:70:3'], 'Giftige Sporen.', 'poison'],
  ['hut', 'Hutstoß', 'schlag', 'dmg', 13, 2, 0, [], 'Ein Kopfstoß mit dem Pilzhut.', 'grass'],
  ['moos', 'Moosverband', 'heil', 'heal', 20, 3, 5, ['s:regen:100:3'], 'Weiches Moos heilt langsam weiter.', 'grass'],
  ['muede', 'Müdigkeitssporen', 'schwach', 'sup', 0, 5, 3, ['f:atkdown:90:3', 'f:slow:50:3'], 'Der Gegner wird schlapp und langsam.', 'grass'],
  ['pilzdonner', 'Pilzdonner', 'bombe', 'dmg', 25, 8, 3, ['f:poison:80:3'], 'Eine Sporenexplosion.', 'grass']]],
 ['funke', [
  ['antenne', 'Antennenblitz', 'blitz', 'dmg', 12, 1, 0, [], 'Ein Funke von den Antennen.', 'electric'],
  ['wirbel', 'Gedankenwirbel', 'wirr', 'sup', 0, 2, 3, ['f:confuse:85:3'], 'Bringt den Gegner durcheinander.', 'electric'],
  ['heilstrahl', 'Heilstrahl', 'heil', 'heal', 22, 3, 5, ['s:cleanse'], 'Außerirdische Medizin.', 'crystal'],
  ['ufo', 'UFO-Strahl', 'energie', 'dmg', 18, 5, 2, ['f:defdown:45:3'], 'Ein Traktorstrahl, der Panzerung löst.', 'electric'],
  ['nova', 'Supernova', 'energie', 'dmg', 29, 8, 3, [], 'Gewaltige Energiewelle aus dem All.', 'electric']]],
 ['schatten', [
  ['griff', 'Spukgriff', 'schlag', 'dmg', 11, 1, 0, [], 'Eine kalte Geisterhand.', 'ghost'],
  ['schreck', 'Schreckgesicht', 'schwach', 'sup', 0, 2, 3, ['f:atkdown:85:3'], 'Buh! Der Gegner traut sich weniger.', 'ghost'],
  ['irrlicht', 'Irrlicht-Tanz', 'wirr', 'dmg', 8, 3, 2, ['f:confuse:60:2'], 'Tanzende Lichter verwirren.', 'ghost'],
  ['seele', 'Seelenatem', 'heil', 'heal', 18, 5, 4, ['s:dodge:100:2'], 'Heilt und macht schwer zu treffen.', 'ghost'],
  ['geister', 'Geisterwelle', 'energie', 'dmg', 25, 7, 3, ['f:slow:60:3'], 'Eine kalte Welle bremst den Gegner.', 'ghost']]],
 ['kristall', [
  ['splitter', 'Splitterwurf', 'messer', 'dmg', 12, 1, 0, [], 'Scharfe Kristallsplitter.', 'crystal'],
  ['panzer', 'Kristallpanzer', 'aura', 'sup', 0, 2, 4, ['s:buff:100:4'], 'Stärker und härter für vier Runden.', 'crystal'],
  ['licht', 'Lichtbrechung', 'energie', 'dmg', 15, 3, 2, ['f:confuse:35:2'], 'Gebrochenes Licht blendet.', 'crystal'],
  ['kern', 'Kernleuchten', 'heil', 'heal', 20, 4, 5, ['s:regen:100:3'], 'Der leuchtende Kern heilt.', 'crystal'],
  ['regen', 'Edelsteinregen', 'messer', 'dmg', 23, 6, 3, ['f:defdown:50:3'], 'Ein Schauer aus Edelsteinen.', 'crystal']]],
 ['elefant', [
  ['ruessel', 'Rüsselschlag', 'schlag', 'dmg', 12, 1, 0, [], 'Ein kräftiger Schwung.', 'normal'],
  ['dusche', 'Wasserdusche', 'wasser', 'dmg', 10, 2, 0, ['f:atkdown:35:2'], 'Kalte Dusche dämpft den Mut.', 'water'],
  ['spritzer', 'Erfrischender Spritzer', 'heil', 'heal', 24, 3, 5, ['s:cleanse'], 'Heilt und erfrischt.', 'water'],
  ['trampeln', 'Trampeln', 'bombe', 'dmg', 20, 4, 2, ['f:slow:50:2'], 'Der Boden bebt.', 'ground'],
  ['gedaechtnis', 'Elefantengedächtnis', 'aura', 'sup', 0, 5, 4, ['s:buff:100:4'], 'Erinnert sich an alle Siege.', 'normal'],
  ['mammut', 'Mammutsturm', 'bombe', 'dmg', 28, 8, 3, ['f:defdown:50:3'], 'Ein Ansturm wie eine Lawine.', 'ground']]],
 ['baum', [
  ['ast', 'Ast-Hieb', 'schlag', 'dmg', 11, 1, 0, [], 'Ein Schlag mit dem Ast.', 'grass'],
  ['wurzel', 'Wurzelfessel', 'schwach', 'dmg', 7, 2, 2, ['f:slow:85:3'], 'Wurzeln halten den Gegner fest.', 'grass'],
  ['blaetter', 'Blätterregen', 'messer', 'dmg', 14, 3, 0, [], 'Scharfe Blätter wirbeln.', 'grass'],
  ['photo', 'Photosynthese', 'heil', 'heal', 26, 4, 5, ['s:regen:100:3'], 'Tankt Sonne und heilt.', 'grass'],
  ['rinde', 'Rindenpanzer', 'aura', 'sup', 0, 5, 4, ['s:buff:100:4'], 'Harte Rinde schützt.', 'ground'],
  ['waldzorn', 'Waldzorn', 'blitz', 'dmg', 27, 8, 3, ['f:daze:40:1'], 'Der ganze Wald schlägt zurück.', 'grass']]],
 ['fuchs', [
  ['mondkratzer', 'Mondkratzer', 'messer', 'dmg', 12, 1, 0, [], 'Schnelle Krallen im Mondlicht.', 'dark'],
  ['mondlicht', 'Mondlicht', 'heil', 'heal', 20, 3, 5, ['s:cleanse'], 'Sanftes Licht heilt.', 'ghost'],
  ['trugbild', 'Trugbild', 'wirr', 'sup', 0, 2, 3, ['f:confuse:85:2', 's:dodge:100:2'], 'Zwei Füchse – welcher ist echt?', 'dark'],
  ['sternschnuppe', 'Sternschnuppe', 'blitz', 'dmg', 19, 5, 2, [], 'Ein Funkenregen vom Himmel.', 'electric'],
  ['vollmond', 'Vollmond-Heulen', 'aura', 'sup', 0, 7, 5, ['s:buff:100:4', 's:regen:100:3'], 'Stärkt und heilt langsam.', 'ghost'],
  ['finsternis', 'Mondfinsternis', 'energie', 'dmg', 28, 9, 3, ['f:atkdown:70:3'], 'Das Licht erlischt.', 'dark']]],
 ['robo', [
  ['laser', 'Laserschuss', 'energie', 'dmg', 13, 1, 0, [], 'Präziser Strahl.', 'electric'],
  ['schraube', 'Schraubenwurf', 'messer', 'dmg', 12, 2, 0, [], 'Rotierende Schrauben.', 'normal'],
  ['repair', 'Reparaturmodus', 'heil', 'heal', 25, 3, 5, ['s:cleanse'], 'Selbstreparatur: heilt und entfernt Fehler.', 'crystal'],
  ['hack', 'Störsignal', 'schwach', 'sup', 0, 4, 3, ['f:slow:75:3', 'f:defdown:50:3'], 'Stört die Steuerung des Gegners.', 'electric'],
  ['overdrive', 'Overdrive', 'aura', 'sup', 0, 5, 4, ['s:buff:100:4'], 'Mehr Leistung für vier Runden.', 'normal'],
  ['kanone', 'Mega-Kanone', 'energie', 'dmg', 30, 8, 3, [], 'Volle Ladung.', 'electric']]],
 ['dino', [
  ['biss', 'Urzeit-Biss', 'schlag', 'dmg', 14, 1, 0, [], 'Ein ordentlicher Biss.', 'ground'],
  ['bruell', 'Urzeit-Gebrüll', 'schwach', 'sup', 0, 2, 3, ['f:atkdown:85:3'], 'Das Gebrüll lässt den Gegner zittern.', 'ground'],
  ['schwanz', 'Schwanzschlag', 'schlag', 'dmg', 15, 3, 1, ['f:defdown:40:2'], 'Wuchtig und aus dem Nichts.', 'ground'],
  ['snack', 'Saurier-Snack', 'heil', 'heal', 24, 4, 5, ['s:regen:100:2'], 'Fressrausch heilt.', 'grass'],
  ['meteor', 'Meteoritenschauer', 'bombe', 'dmg', 28, 7, 3, ['f:burn:70:3'], 'Das Ende der Dinos – diesmal für den Gegner.', 'fire']]],
 ['haufen', [
  ['matsch', 'Matschwurf', 'schlag', 'dmg', 10, 1, 0, ['f:poison:35:2'], 'Klatsch! Und es stinkt.', 'poison'],
  ['stink', 'Stinkwolke', 'gift', 'dmg', 6, 2, 2, ['f:poison:90:3'], 'Unerträglich.', 'poison'],
  ['panzer', 'Schleim-Panzer', 'aura', 'sup', 0, 3, 4, ['s:buff:100:4'], 'Rutschig und robust.', 'poison'],
  ['kompost', 'Kompost-Kur', 'heil', 'heal', 22, 4, 5, ['s:regen:100:3'], 'Aus Mist wird neue Kraft.', 'grass'],
  ['lawine', 'Müllawine', 'bombe', 'dmg', 24, 6, 3, ['f:poison:75:3'], 'Eine Lawine aus dem Haufen.', 'poison']]]
].forEach(([line, list]) => list.forEach(a => rkM(line, a)));

/* Gegner-Sets nach Aussehen: [Name, Anim, Stärke, Effekte]  (Index 0-1 immer, 2 ab 66 %, 3 ab 33 % HP) */
const RK_BOSS = {
  smoke:  [['Qualmstoß', 'feuer', 9, []], ['Hustenanfall', 'gift', 6, ['f:poison:80:3']], ['Teerlunge', 'bombe', 14, ['f:atkdown:50:3']], ['Kettenraucher-Wut', 'feuer', 20, ['s:buff:100:3', 'f:burn:60:3']]],
  weed:   [['Nebelschwaden', 'gift', 6, ['f:confuse:70:2']], ['Trägheitsdunst', 'schwach', 0, ['f:slow:85:3']], ['Dauerrausch', 'wirr', 8, ['f:daze:40:1']], ['Total entspannt', 'heil', 18, ['s:regen:100:3']]],
  bottle: [['Flaschenwurf', 'schlag', 10, []], ['Rausch-Gebräu', 'gift', 6, ['f:confuse:75:3']], ['Kater-Schlag', 'bombe', 15, ['f:defdown:50:3']], ['Absturz', 'bombe', 24, ['s:buff:100:3']]],
  vape:   [['Dampfwolke', 'gift', 7, ['f:slow:50:2']], ['Aroma-Nebel', 'wirr', 6, ['f:confuse:65:2']], ['Mega-Wolke', 'energie', 15, ['f:atkdown:55:3']], ['Dampfwalze', 'bombe', 22, ['s:buff:100:3']]],
  can:    [['Koffein-Kick', 'blitz', 10, ['s:dodge:60:2']], ['Zitterattacke', 'blitz', 8, ['f:confuse:55:2']], ['Crash-Welle', 'energie', 15, ['f:slow:55:3']], ['Overdose', 'blitz', 22, ['s:buff:100:3']]],
  slot:   [['Einarmiger Schlag', 'schlag', 11, []], ['Glückssträhne', 'aura', 0, ['s:buff:100:3']], ['Jackpot-Salve', 'bombe', 16, ['f:defdown:50:3']], ['Alles auf Rot', 'blitz', 26, ['f:daze:35:1']]],
  candy:  [['Zuckerwurf', 'schlag', 9, []], ['Klebrige Fäden', 'schwach', 5, ['f:slow:80:3']], ['Zuckerschock', 'bombe', 14, ['f:confuse:50:2']], ['Heißhunger', 'heil', 20, ['s:regen:100:3', 's:buff:100:3']]],
  film:   [['Grelle Bilder', 'blitz', 9, ['f:confuse:55:2']], ['Verführerischer Blick', 'wirr', 6, ['f:daze:50:1']], ['Flimmerfeuer', 'energie', 15, ['f:atkdown:50:3']], ['Dauerschleife', 'wirr', 12, ['f:confuse:80:3', 's:buff:100:3']]],
  hund:   [['Knurren', 'schwach', 5, ['f:atkdown:75:3']], ['Biss der Faulheit', 'schlag', 11, []], ['Ausreden-Regen', 'wirr', 8, ['f:slow:60:3']], ['Heute nicht!', 'heil', 20, ['s:regen:100:3', 's:buff:100:3']]],
  phone:  [['Benachrichtigung', 'blitz', 8, ['f:daze:35:1']], ['Endlos-Feed', 'wirr', 7, ['f:confuse:70:3']], ['Blaulicht', 'energie', 14, ['f:atkdown:55:3']], ['Akku-Schock', 'blitz', 22, ['s:buff:100:3']]],
  social: [['Selfie-Blitz', 'blitz', 9, ['f:confuse:50:2']], ['Like-Welle', 'aura', 0, ['s:buff:100:3']], ['Shitstorm', 'bombe', 15, ['f:defdown:55:3']], ['Viral gehen', 'energie', 24, ['s:regen:100:3']]],
  golem:  [['Morgen-Schlag', 'schlag', 12, []], ['Steinerne Ausrede', 'aura', 0, ['s:buff:100:4']], ['Frist-Lawine', 'bombe', 16, ['f:slow:55:3']], ['Letzter Drücker', 'bombe', 26, ['f:defdown:60:3']]],
  oni:    [['Keulenhieb', 'schlag', 12, []], ['Schnäppchen-Fluch', 'schwach', 5, ['f:debuff:80:3']], ['Rabatt-Rausch', 'wirr', 8, ['f:confuse:60:2']], ['Kaufrausch', 'bombe', 25, ['s:buff:100:3']]],
  slime:  [['Fettspritzer', 'gift', 8, ['f:slow:50:2']], ['Schleimwurf', 'schlag', 10, []], ['Kalorienbombe', 'bombe', 15, ['f:defdown:50:3']], ['Fressflut', 'heil', 20, ['s:regen:100:3']]],
  couch:  [['Kissenschlag', 'schlag', 10, []], ['Sofa-Sog', 'schwach', 4, ['f:slow:85:3']], ['Fernbedienungs-Blitz', 'blitz', 13, ['f:daze:35:1']], ['Tiefes Versinken', 'heil', 20, ['s:regen:100:3', 's:buff:100:3']]],
  shadow: [['Kalte Hand', 'schlag', 10, []], ['Isolations-Dunkel', 'schwach', 5, ['f:atkdown:80:3']], ['Stille Leere', 'energie', 14, ['f:slow:55:3']], ['Schatten-Umarmung', 'bombe', 23, ['f:debuff:70:3']]],
  owl:    [['Nachtflug', 'schlag', 10, ['s:dodge:55:2']], ['Müde-Ruf', 'schwach', 4, ['f:slow:80:3']], ['Sternen-Blick', 'wirr', 8, ['f:confuse:65:2']], ['Wachbleib-Fluch', 'energie', 22, ['f:atkdown:60:3']]],
  kraken: [['Tentakelhieb', 'schlag', 11, []], ['Tintenwolke', 'gift', 6, ['f:confuse:70:2']], ['Krempel-Wirbel', 'messer', 15, ['f:defdown:50:3']], ['Chaos-Strudel', 'wasser', 24, ['f:slow:60:3', 's:buff:100:3']]],
  blob:   [['Blob-Stoß', 'schlag', 10, []], ['Ideen-Klebe', 'schwach', 5, ['f:slow:80:3']], ['Leere Leinwand', 'wirr', 8, ['f:confuse:70:2']], ['Totale Blockade', 'bombe', 22, ['f:daze:40:1', 's:buff:100:3']]]
};
RK_BOSS._default = [['Rempler', 'schlag', 10, []], ['Wutausbruch', 'bombe', 14, ['f:defdown:40:2']], ['Druckwelle', 'energie', 17, ['f:atkdown:50:3']], ['Letztes Aufbäumen', 'bombe', 23, ['s:buff:100:3']]];

/* Spielzeug passend zur Rasse: doppelte Wirkung */
const RK_TOY_RACE = {dinofigur: 'dino', blechroboter: 'robo', plueschgeist: 'schatten', kristallkugel: 'kristall', miniufo: 'funke', spielrakete: 'funke', schneekugel: 'welle', quietscheente: 'welle', kuscheldecke: 'haufen', leuchtstab: 'glut'};

/* ================= ELEMENTARE SCHWÄCHEN / WIDERSTÄNDE (v3.314+) =================
 * Jede Rasse hat ein Hauptelement. Moves können ein elem haben.
 * Schwäche: 1.5× Schaden · Widerstand: 0.6× Schaden · Immunität: 0×
 * Quest-Kategorien mappen auf Elemente: fit→fire, health→water, food→grass, mind→electric,
 *   crea→ghost, learn→crystal, social→normal, home→ground, dark/poison: keine direkte Kategorie
 */
const RK_ELEM = {
  fire:  {weak: ['water', 'ground', 'crystal'], res: ['fire', 'grass', 'crystal'], imm: []},
  water: {weak: ['electric', 'grass'],            res: ['fire', 'water', 'ice'],    imm: []},
  grass: {weak: ['fire', 'ice', 'poison'],        res: ['water', 'electric', 'ground'], imm: []},
  electric: {weak: ['ground'],                    res: ['electric', 'flying'],      imm: ['ground']},
  ghost: {weak: ['dark', 'ghost'],                res: ['poison', 'bug'],           imm: ['normal']},
  crystal: {weak: ['fire', 'ground'],             res: ['water', 'electric', 'crystal'], imm: []},
  normal: {weak: ['fighting'],                    res: [],                          imm: ['ghost']},
  poison: {weak: ['ground', 'psychic'],           res: ['grass', 'fighting', 'poison'], imm: []},
  dark:   {weak: ['fighting', 'bug', 'fairy'],    res: ['ghost', 'dark'],           imm: ['psychic']},
  ground: {weak: ['water', 'grass', 'ice'],       res: ['poison', 'rock'],          imm: ['electric']}
};
const RK_LINE_ELEM = {
  glut: 'fire', welle: 'water', spross: 'grass', funke: 'electric',
  schatten: 'ghost', kristall: 'crystal', fuchs: 'dark', robo: 'normal',
  dino: 'ground', haufen: 'poison'
};
const RK_LOOK_ELEM = {
  smoke: 'fire', weed: 'poison', bottle: 'poison', vape: 'poison', can: 'electric', slot: 'dark',
  candy: 'ground', film: 'dark', hund: 'normal', phone: 'electric', social: 'dark', golem: 'ground',
  oni: 'dark', slime: 'poison', couch: 'normal', shadow: 'ghost', owl: 'ghost', kraken: 'water', blob: 'normal'
};
const RK_CAT_ELEM = {fit: 'fire', health: 'water', food: 'grass', mind: 'electric', crea: 'ghost', learn: 'crystal', social: 'normal', home: 'ground'};
function rkFoeElem(foe) {
  if (foe.line && RK_LINE_ELEM[foe.line]) return RK_LINE_ELEM[foe.line];
  if (foe.look && RK_LOOK_ELEM[foe.look]) return RK_LOOK_ELEM[foe.look];
  return 'normal';
}
function rkElemMult(atkElem, defElem) {
  if (!atkElem || !defElem) return 1;
  const def = RK_ELEM[defElem]; if (!def) return 1;
  if (def.imm.includes(atkElem)) return 0;
  if (def.weak.includes(atkElem)) return 1.5;
  if (def.res.includes(atkElem)) return 0.6;
  return 1;
}

/* Spielzeug, das im Kampf einen eigenen Effekt hat (sonst wird er aus eff abgeleitet, siehe rkItemFx) */
const RK_TOY_FX = {
  ball: ['f:daze:55:1'], jojo: ['f:confuse:55:2'], kreisel: ['f:confuse:50:2', 'f:defdown:40:2'], konsole: ['s:buff:100:3'], puzzle: ['s:buff:100:3'],
  teddy: ['h:12', 's:regen:100:3'], blasen: ['f:atkdown:70:3'], drachen: ['s:dodge:100:2'], skate: ['s:dodge:100:3'], piano: ['s:regen:100:3', 's:buff:100:2'],
  malkasten: ['f:debuff:70:3'], frisbee: ['s:dodge:100:2'], springfeder: ['f:slow:70:3'], plueschgeist: ['h:12', 's:regen:100:3'], kuscheldecke: ['h:10', 's:regen:100:3'],
  trommel: ['s:buff:100:3', 'f:confuse:35:2'], blechroboter: ['f:atkdown:65:3'], schneekugel: ['f:daze:50:1'], springseil: ['s:dodge:100:2', 'h:6'], huepfball: ['s:dodge:100:3']
};
/* Spezial-Items (Medizin) mit echter Kampfwirkung: h = Heilung in % der Max-HP, d = direkter Schaden am Gegner */
const RK_SPECIAL_FX = {
  medizin: ['h:30', 's:cleanse'], vitamin: ['h:15', 's:buff:100:3'], elixier: ['h:100', 's:cleanse'], grossheiltrank: ['h:60', 's:cleanse'],
  energiestern: ['h:10', 's:regen:100:4'], traumkissen: ['h:15', 's:regen:100:3'], gegnerbombe: ['d:25'], partykanone: ['f:confuse:80:3', 'f:daze:40:1'],
  freundschaftsband: ['s:buff:100:4', 'h:8']
};
