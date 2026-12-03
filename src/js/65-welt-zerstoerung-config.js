/* ================= ZERSTÖRUNG: KONFIG & KONSTANTEN (v3.274 modular) =================
   Zahlen, Listen und reine Helfer ohne Zustand. Aus 65-welt-zerstoerung.js (v3.271) und -schaden.js (v3.259) unverändert übernommen.
   Neu: Material-Tabelle CZ_MAT + czMatCfg (Material-Reaktionen, genutzt in -parts.js und im Orchestrator). */
const CZ_CFG = { idleMs: 45000, maxMs: 4 * 60000, maxEls: 50, restoreMs: 1300, rewindMaxMs: 90000, rewindMaxN: 60, fireMax: 8, partMax: 600, miniGap: 3 * 60000, tickBudgetMs: 12 };   // v3.288: tickBudgetMs für Performance-Monitoring
/* v3.258 WILD: Zerstörung übertreibt komplett – startet nach 6 s Ruhe, hört nicht auf, kaum Pausen, doppelte Aktionen, größere Explosionen */
const CZ_WILD = { idleMs: 6000, maxEls: 120, fireMax: 20, partMax: 1500, pause: [80, 250], boomK: 1.8, double: .65 };
const czWild = () => typeof wildOn === 'function' && wildOn();
const CZ_SEL = ['#view .btn', '#view .chip', '#view .qcard', '#view .tool', '#view .shopit', '#view .item', '#view .stcard', '#view .gamecard', '#view .banner', '#view .pill', '#view .bigbtn', '#view .panel', '#view .catsec', '#nav button', '.device',
  '#view .mt', '#view .mhq-t', '#view .fsec', '#view .fhead', '#view .chipgrid', '#view button',
  '#view .xpbar', '#view .stagedots', '#view .nextsil', '#view .trait', '#view .stat', '#view .stats', '#view .radarwrap', '#view .dtile', '#view .nstat', '#view .tipbox', '#view .needmini', '#view .lvpill', '#view .ringwrap',
  '#topbar .logo', '#topbar button', '#nav'];   // v3.293: die Tab-Leiste selbst (Trennung zu den Kassetten) – erst dran, wenn ihre Kassetten (#nav button) größtenteils kaputt sind (Ebenen-Logik)   // v3.291: Kopfleiste (Logo, Online-Punkt, Ton, Münzen) ist wieder Ziel   // v3.291: Arena-Ring (Bosse) ist Ziel – sonst wurde er nie angegriffen und die Bosse erwachten nie   // v3.282 (Andi): auch Anzeigen im Pixel-Reiter (Charakter, Entwicklung) – nicht klickbar, aber zerstörbar   // v3.278: Kategorie-Leiste (Shop „PIXEL-SHOP“: Chips → Leiste → helles Panel)   // v3.276: Mehr-Kacheln, Hauptquartier, Shop-Regal + Leiste, jeder sichtbare Knopf
const CZ_SKIP = 'input, select, textarea, .chk, .qchk, #mx, [contenteditable="true"], .playbar, .playbar *';   // v3.276: nie Ziel (Bedienelemente zum Abhaken/Tippen)
// v3.291: Kopfleiste ist wieder Ziel (Andi: „wird manchmal vernachlässigt“). Sonderregeln für #topbar: czTargets (Bereichs-/Mindestgröße), czRec (r.inTop), czTick (kein Culling), czPickNear/czPickTarget (Nähe-Bonus, Fairness).
const CZ_ACTS = ['bilder', 'buchstaben', 'messer', 'schraube', 'bombe', 'energie', 'feuer', 'wasser', 'farbe', 'ranke', 'blitz', 'magie', 'kritzel', 'laser', 'bomber', 'wirbel', 'plasma', 'freeze', 'blackhole', 'wut', 'splitter',
  'kratzer', 'funken', 'wohlfuehl', 'pixelstaub', 'mini_bombe', 'sanft'];   // v3.288: +5 leichte Aktionen (kratzer, funken, wohlfuehl, pixelstaub, mini_bombe, sanft)
const CZ_NAMES = { bilder: ['🖼️', 'Bilder klauen: Icons fliegen aus den Knöpfen'], buchstaben: ['🔤', 'Buchstabensalat: Beschriftungen durcheinander'], messer: ['🔪', 'Messer: durchschneiden'], schraube: ['🪛', 'Schraube lösen'], bombe: ['💣', 'Kleine Bombe'], energie: ['🔵', 'Energiewelle'], feuer: ['🔥', 'Feuerball werfen'], wasser: ['💧', 'Wasser verteilen'],
  farbe: ['🎨', 'Farbe klauen'], ranke: ['🌿', 'Ranken wachsen'], blitz: ['⚡', 'Blitz-Kette'], magie: ['✨', 'Schwerelos'], kritzel: ['🖍️', 'Graffiti'], laser: ['🗡️', 'Laserschwert-Riss'], bomber: ['✈️', 'Flieger: Bomben abwerfen'], wirbel: ['🌪️', 'Wirbelsturm'],
  plasma: ['☢️', 'Plasma-Korruption: Kettenblitze fressen sich durch alles'], freeze: ['❄️', 'Tiefgefrier-Schlag: alles wird spröde und zerspringt'], blackhole: ['🕳️', 'Schwarzes Loch: alles wird hineingesogen und zerquetscht'],
  wut: ['💢', 'Wut-Aura: alles windelweich prügeln'], splitter: ['💎', 'Splitter-Hagel: alles zerspringt in tausende scharfe Scherben'],
  kratzer: ['🐾', 'Kratzer: kleine Kratzspuren, kaum Schaden'], funken: ['✨', 'Funkenregen: leuchtende Partikel, kein Bruch'], wohlfuehl: ['💚', 'Wohlfühl-Welle: heilt leicht, beruhigt'], pixelstaub: ['🌟', 'Pixelstaub: feiner Sternenstaub, dekorativ'], mini_bombe: ['🎇', 'Mini-Bombe: kleiner Knall, wenige Splitter'], sanft: ['🍃', 'Sanfter Wind: Elemente wiegen sich nur'] };
const CZ_SAY = ['Mir ist langweilig …', 'Du bist weg? Dann bau ich um!', 'Nur ein kleines bisschen kaputt machen …', 'Das sieht ohne Knopf besser aus.', 'Ups. Das war ich nicht.', 'Hallo? Jemand da?', 'Zeit für Chaos!', 'Keiner guckt? Perfekt.', 'Ich renovier hier mal ein bisschen.', 'Wer nicht spielt, kriegt Chaos.', 'Ich teste nur, ob alles stabil ist. Ist es nicht.', 'Ein bisschen Unordnung macht das Leben bunt.', 'Das räum ich gleich wieder auf. Vielleicht.', 'Achtung, Baustelle!', 'Ich hab Langeweile, die Knöpfe haben Pech.'];
const czE = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const czR = (a, b) => a + Math.random() * (b - a);
const CZ_DMG = { pieceMax: 48, minArea: 260, depth: [3, 5], hotMs: 3600, dissolveArea: 80, fadeArea: 900, fadeAfter: 7000, partsMax: 300 };   // v3.288: pieceMax 56→48, partsMax 420→300 für Performance; v3.282: fadeArea/fadeAfter – kleine liegende Teile verschwinden nach und nach; partsMax – Obergrenze Partikel (Handy-Leistung)   // v3.270: dissolveArea (px²) fehlte – der Vergleich in czWorld war immer falsch

/* v3.274 MATERIAL-REAKTIONEN der Zerstörung. Das Material eines Elements kommt aus czMaterial (65-welt-zerstoerung-physik.js:
   Kunststoff, Karte, Glas, Metall – dort auch Gewicht, Abprall und Reibung, CZ_MTL). Hier steht, wie es auf Angriffe reagiert:
     shatterK  Faktor für die Zahl der Bruchstücke beim Zertrümmern (Glas viele, Metall wenige)
     crack     Chance, dass ein kalter Schnitt das Teil weiter springen lässt (zweiter Riss quer durch die Schnittmitte)
     spark     Funken entlang der Schnittkante (Metall sprüht, Glas glitzert)
     fray      Fasern/Staub an der Schnittkante (Pappe franst aus)
     fireHp    Feuer: so viele Wassertropfen braucht es zum Löschen (Pappe brennt zäh, Metall glüht nur kurz)
   CZ_MAT_ACT überschreibt einzelne Werte für eine bestimmte Aktion (z. B. Laser auf Metall: viele Funken).
   Neue Reaktion: Wert hier eintragen und in czSlice/czShatter/czIgnite auswerten – die Aktionen selbst bleiben unverändert. */
const CZ_MAT = {
  plastic: { shatterK: 1,   crack: 0,   spark: 0, sparkCol: ['#ffe14f', '#ffffff'], fray: 0, fireHp: 9 },
  card:    { shatterK: 1.2, crack: 0,   spark: 0, sparkCol: ['#ffe14f', '#ffffff'], fray: 5, frayCol: ['#c8a878', '#e8d8b8'], fireHp: 12 },
  glass:   { shatterK: 1.6, crack: .45, spark: 3, sparkCol: ['#ffffff', '#cfefff'], fray: 0, fireHp: 5 },
  metal:   { shatterK: .6,  crack: 0,   spark: 7, sparkCol: ['#ffcf3f', '#ff8a00', '#ffffff'], fray: 0, fireHp: 3 }
};
const CZ_MAT_ACT = {
  laser: { metal: { spark: 12 }, glass: { crack: .7 } },
  freeze: { glass: { crack: .9, shatterK: 2 }, plastic: { crack: .3 } },
  splitter: { glass: { shatterK: 2.2 } },
  blitz: { metal: { spark: 10 } },
  plasma: { metal: { spark: 10 } }
};
/* Reaktions-Werte für ein Material (Name oder Element), optional für eine Aktion. Unbekanntes → Kunststoff. */
function czMatCfg(mat, act) {
  let k = typeof mat === 'string' ? mat : (mat && typeof czMaterial === 'function' ? czMaterial(mat) : 'plastic'); if (!CZ_MAT[k]) k = 'plastic';
  const base = CZ_MAT[k];
  const o = act && CZ_MAT_ACT[act] && CZ_MAT_ACT[act][k];
  return o ? Object.assign({ mat: k }, base, o) : Object.assign({ mat: k }, base);
}
