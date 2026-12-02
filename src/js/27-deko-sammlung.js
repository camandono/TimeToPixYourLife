/* ================= DEKO-SAMMLUNG + SHOP-ORDNUNG (v3.210) =================
   Wunsch von Andi: deutlich mehr, liebevoll gestaltete Deko – „über das hinaus gedacht, was wir haben“.
   36 neue Deko-Stücke (12 Wand, 12 Boden, 12 Decke). Viele sind LEBENDIG (nur Optik, keine Spielwerte):
     Tageszeit  – Kuckucksuhr ruft zur vollen Stunde, Katze schläft nachts, Leuchtsterne/Laterne/Kamin/Kürbis leuchten nachts
     Jahreszeit – Jahreszeiten-Bäumchen und Türkranz wechseln mit dem Monat (Blüten, Sommer, Herbstlaub, Schnee)
     Wetter     – Wetterhäuschen: bei Sonne kommt die Sonnenfigur, bei Regen die mit Schirm (wxKind)
     Fortschritt– Messlatte markiert die Stufe deines Pixelmonsters, Pokalbrett zeigt deine Arena-Trophäen (bis 5)
   Ordnung im Shop: Deko nach THEMEN statt Wand/Boden/Decke (DECO_THEMES, Feld th), Spielzeug und Spezial mit Untergruppen
   (Feld sg), fünf neue Getränke. Gezeichnet wird über DECO_DRAW (24-item-art-extra.js) – diese Datei kommt danach.
   Neue Deko: Eintrag in DECO_NEW (id, Name, Preis, Platz, Thema, Text) + Zeichnung in DECO_DRAW_NEW. Test: tests/items.test.js */
const DECO_THEMES = [['gemuet', 'Gemütlich'], ['natur', 'Natur & Tiere'], ['spiel', 'Spiel & Technik'], ['kunst', 'Musik & Kunst'], ['kosmos', 'Weltall & Magie'], ['feste', 'Feste & Jahreszeiten']];
const DECO_THEME_OF = {
  gemuet: ['d_kissen', 'd_buecher', 'd_lampe', 'd_sitzsack', 'd_uhr', 'd_kalender', 'd_regal', 'd_deckenlampe', 'd_lichterkette', 'd_pinnwand'],
  natur: ['d_pflanze', 'd_kaktus', 'd_bonsai', 'd_aquarium', 'd_katzenbaum', 'd_haenge', 'd_wolke'],
  spiel: ['d_arcade', 'd_tv', 'd_neon', 'd_disco', 'd_ventilator', 'd_miniroboter', 'd_wimpel', 'd_ufoposter'],
  kunst: ['d_poster', 'd_bild', 'd_gitarre', 'd_mobile'],
  kosmos: ['d_globus', 'd_teleskop', 'd_planeten', 'd_mondfenster', 'd_kristallader', 'd_kristalldruse', 'd_zauberspiegel', 'd_zauberkessel', 'd_quallenglas', 'd_traumfaenger', 'd_drachenwappen', 'd_schatztruhe', 'd_pilzlampe'],
  feste: ['d_spinnennetz', 'd_lampions']
};
const DECO_NEW = [
  // Wand
  ['d_kuckucksuhr', 'Kuckucksuhr', 160, 'wand', 'gemuet', 'Zur vollen Stunde schaut der Kuckuck raus.'],
  ['d_wetterhaus', 'Wetterhäuschen', 150, 'wand', 'natur', 'Bei Sonne kommt Sonni raus, bei Regen Schirmi.'],
  ['d_messlatte', 'Messlatte', 90, 'wand', 'gemuet', 'Der Stern zeigt, wie groß dein Pixelmonster schon ist.'],
  ['d_pokalbrett', 'Pokalbrett', 180, 'wand', 'spiel', 'Für jede Arena-Trophäe ein Pokal (bis zu fünf).'],
  ['d_fotowand', 'Fotoleine', 120, 'wand', 'kunst', 'Drei Sofortbilder an einer Wäscheleine.'],
  ['d_schallplatten', 'Schallplatten', 110, 'wand', 'kunst', 'Die Lieblingsplatte dreht sich.'],
  ['d_weltkarte', 'Weltkarte', 130, 'wand', 'kosmos', 'Mit blinkenden Reise-Pins.'],
  ['d_aquarell', 'Aquarell „Abendrot“', 140, 'wand', 'kunst', 'Selbst gemalt. Ehrlich.'],
  ['d_kraeuterregal', 'Kräuterregal', 120, 'wand', 'natur', 'Basilikum, Minze, Schnittlauch.'],
  ['d_leuchtsterne', 'Leuchtsterne', 100, 'wand', 'kosmos', 'Nachts leuchten sie, tagsüber tun sie unschuldig.'],
  ['d_dartscheibe', 'Dartscheibe', 90, 'wand', 'spiel', 'Ab und zu fliegt ein Pfeil.'],
  ['d_tuerkranz', 'Jahreszeiten-Kranz', 140, 'wand', 'feste', 'Blüten, Sonnenblumen, Herbstlaub oder Stechpalme – je nach Monat.'],
  // Boden
  ['d_jahresbaum', 'Jahreszeiten-Bäumchen', 220, 'boden', 'natur', 'Blüht im Frühling, lässt im Herbst die Blätter fallen.'],
  ['d_schlafkatze', 'Kissen-Katze', 160, 'boden', 'natur', 'Nachts schläft sie, tagsüber wedelt sie mit dem Schwanz.'],
  ['d_kamin', 'Mini-Kamin', 260, 'boden', 'gemuet', 'Knistert gemütlich – nachts besonders.'],
  ['d_plattenspieler', 'Plattenspieler', 180, 'boden', 'kunst', 'Dreht sich, Noten schweben.'],
  ['d_staffelei', 'Staffelei', 140, 'boden', 'kunst', 'Ein Bild in Arbeit.'],
  ['d_monstera', 'Monstera', 120, 'boden', 'natur', 'Riesige Blätter, null Pflegeaufwand.'],
  ['d_flipper', 'Flipper', 280, 'boden', 'spiel', 'Blinkt, klingelt (leise) und die Kugel saust.'],
  ['d_rakete', 'Raketenmodell', 190, 'boden', 'kosmos', '3 … 2 … 1 … bleibt stehen.'],
  ['d_zauberbuch', 'Zauberbuch-Pult', 200, 'boden', 'kosmos', 'Die Runen schweben aus den Seiten.'],
  ['d_kuerbis', 'Kürbislaterne', 90, 'boden', 'feste', 'Grinst – nachts leuchtend.'],
  ['d_geschenke', 'Geschenkestapel', 110, 'boden', 'feste', 'Ein Deckel hüpft. Was da wohl drin ist?'],
  ['d_hanteln', 'Hanteln & Matte', 120, 'boden', 'spiel', 'Für Muskeln aus Pixeln.'],
  // Decke
  ['d_sternmobile', 'Sternen-Mobile', 150, 'decke', 'kosmos', 'Fünf Sterne, die sanft funkeln.'],
  ['d_papierflieger', 'Papierflieger', 70, 'decke', 'kunst', 'Drei Flieger am Faden.'],
  ['d_kronleuchter', 'Kronleuchter', 240, 'decke', 'gemuet', 'Echte Kerzen (aus Pixeln).'],
  ['d_vogelkaefig', 'Vogelkäfig', 180, 'decke', 'natur', 'Piepmatz hüpft auf der Stange.'],
  ['d_ballons', 'Luftballons', 60, 'decke', 'feste', 'Wippen fröhlich an der Decke.'],
  ['d_schneeflocken', 'Papier-Schneeflocken', 90, 'decke', 'feste', 'Drehen sich langsam im Luftzug.'],
  ['d_kraeuterbund', 'Kräuterbund', 70, 'decke', 'natur', 'Trocknet und duftet.'],
  ['d_nordlicht', 'Nordlicht-Lampe', 210, 'decke', 'kosmos', 'Ein Polarlicht unter der Decke.'],
  ['d_windspiel', 'Windspiel', 90, 'decke', 'kunst', 'Klingt, wenn keiner hinhört.'],
  ['d_fledermaus', 'Fledermaus', 70, 'decke', 'feste', 'Hängt kopfüber. Nachts flattert sie.'],
  ['d_luftschiff', 'Luftschiff', 200, 'decke', 'spiel', 'Kreuzt einmal quer durchs Zimmer.'],
  ['d_laterne', 'Hängelaterne', 110, 'decke', 'gemuet', 'Warmes Licht für dunkle Abende.']
];

/* ---------- Helfer für lebendige Deko ---------- */
const decoSeason = () => { const m = new Date().getMonth(); return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter'; };
const decoWx = () => { try { return typeof wxKind === 'function' ? wxKind() : null; } catch (e) { return null; } };
const decoStage = () => (typeof S !== 'undefined' && S && S.pet && !S.pet.dead ? S.pet.stage || 0 : 0);
const decoTrophies = () => (typeof S !== 'undefined' && S && Array.isArray(S.trophies) ? S.trophies.length : 0);

const DECO_DRAW_NEW = {
  /* ===== WAND ===== */
  d_kuckucksuhr: (b, f) => { const x = 26; polyFill(b, [[x, 16], [x + 6, 11], [x + 12, 16]], '#7a4a2a'); b.rect(x + 1, 16, 11, 11, '#a0623a'); b.rect(x + 1, 16, 11, 1, '#c98a4a'); b.ell(x + 6, 22, 3, 3, '#fff3d6');
    b.set(x + 6, 22, OUT); b.line(x + 6, 22, x + 6, 20, OUT); b.line(x + 6, 22, x + 8, 22, OUT); const sw = Math.round(Math.sin(f / 4) * 2); b.line(x + 6, 27, x + 6 + sw, 32, '#ffcf3f'); b.ell(x + 6 + sw, 33, 1.5, 1.5, '#ffcf3f');
    b.rect(x + 3, 27, 1, 4, '#3a3a4a'); b.rect(x + 9, 27, 1, 3, '#3a3a4a'); b.ell(x + 3, 31, 1, 1.4, '#c98a4a'); b.ell(x + 9, 30, 1, 1.4, '#c98a4a');
    const out = new Date().getMinutes() < 1 || f % 160 < 12; b.rect(x + 5, 17, 3, 2, '#1a1030'); if (out) { b.ell(x + 6, 15, 2, 1.5, '#ffe14f'); b.set(x + 4, 15, '#ff8a00'); b.set(x + 7, 14, OUT); } },
  d_wetterhaus: (b, f) => { const x = 22, k = decoWx(), rain = ['rain', 'drizzle', 'storm', 'thunder'].includes(k); polyFill(b, [[x, 18], [x + 8, 11], [x + 16, 18]], '#c83c4a'); b.rect(x + 1, 18, 15, 10, '#fff3d6'); b.rect(x + 1, 27, 15, 1, '#8a5a2a');
    b.rect(x + 3, 21, 4, 6, '#3a2a1a'); b.rect(x + 10, 21, 4, 6, '#3a2a1a'); const bob = f % 20 < 10 ? 0 : 1;
    if (rain) { b.ell(x + 12, 22 + bob, 1.5, 1.5, '#ffd8b0'); b.rect(x + 11, 24 + bob, 3, 3, '#3fa9ff'); polyFill(b, [[x + 9, 21 + bob], [x + 12, 18 + bob], [x + 15, 21 + bob]], '#58d26b'); b.set(x + 12, 22 + bob, OUT); }
    else { b.ell(x + 5, 22 + bob, 1.5, 1.5, '#ffd8b0'); b.rect(x + 4, 24 + bob, 3, 3, '#ff5ca8'); b.set(x + 5, 22 + bob, OUT); [[x + 2, 19], [x + 8, 19]].forEach(([sx, sy]) => b.set(sx, sy + bob, '#ffe14f')); } },
  d_messlatte: (b, f) => { const x = 74; b.rect(x, 14, 3, 42, '#f4e2b8'); b.rect(x, 14, 1, 42, '#d9b88a'); for (let y = 16; y < 56; y += 4) b.rect(x + 1, y, y % 8 === 0 ? 2 : 1, 1, '#8a5a2a');
    const st = decoStage(); if (st > 0) { const y = 54 - Math.round(st * 3.8); b.rect(x - 2, y, 2, 1, '#ff3d6d'); b.set(x - 3, y, f % 16 < 8 ? '#ffe14f' : '#ffffff'); b.set(x - 3, y - 1, '#ffe14f'); b.set(x - 3, y + 1, '#ffe14f'); b.set(x - 4, y, '#ffe14f'); } },
  d_pokalbrett: (b, f) => { const x = 24, n = Math.min(5, decoTrophies()); b.rect(x, 24, 26, 2, '#8a5a2a'); b.rect(x, 24, 26, 1, '#c98a4a'); b.rect(x + 2, 26, 1, 2, '#6a4020'); b.rect(x + 23, 26, 1, 2, '#6a4020');
    for (let i = 0; i < 5; i++) { const cx = x + 3 + i * 5; if (i < n) { b.rect(cx, 22, 3, 2, '#c99a20'); b.rect(cx - 1, 18, 5, 4, '#ffcf3f'); b.set(cx - 2, 19, '#ffcf3f'); b.set(cx + 4, 19, '#ffcf3f'); b.set(cx, 19, '#fff3b0'); if ((f + i * 7) % 40 < 3) b.set(cx + 2, 17, '#ffffff'); }
      else { b.set(cx, 23, '#c9b8a0'); b.set(cx + 2, 23, '#c9b8a0'); b.set(cx + 1, 21, '#c9b8a0'); } } },
  d_fotowand: (b, f) => { const x0 = 22, x1 = 52; for (let x = x0; x <= x1; x++) b.set(x, 13 + Math.round(Math.sin((x - x0) / (x1 - x0) * Math.PI) * 2), '#8a8aa0');
    [[25, '#7ad3ff', '#3fb950'], [34, '#ffb0d0', '#ff5ca8'], [43, '#ffe08a', '#ff8a00']].forEach(([x, sky, gr], i) => { const sw = Math.round(Math.sin(f / 7 + i) * .6), y = 15; b.rect(x + sw, y, 7, 9, '#ffffff'); b.rect(x + 1 + sw, y + 1, 5, 5, sky); b.rect(x + 1 + sw, y + 4, 5, 2, gr); b.rect(x + 3 + sw, y - 2, 1, 2, '#c98a4a'); if (i === 1) b.ell(x + 3 + sw, y + 3, 1, 1, '#ffffff'); }); },
  d_schallplatten: (b, f) => { [[28, 18, false], [40, 20, true]].forEach(([x, y, spin]) => { b.ell(x, y, 5, 5, '#1a1a24'); b.ell(x, y, 4, 4, '#2a2a36'); b.ell(x, y, 1.5, 1.5, spin ? '#ff5ca8' : '#ffcf3f'); b.set(x, y, '#1a1a24');
    const a = spin ? f / 3 : .8; b.set(x + Math.round(Math.cos(a) * 3), y + Math.round(Math.sin(a) * 3), '#5a5a6a'); b.set(x + Math.round(Math.cos(a + .3) * 3), y + Math.round(Math.sin(a + .3) * 3), '#5a5a6a'); }); },
  d_weltkarte: (b, f) => { const x = 24, y = 12; b.rect(x, y, 26, 15, '#c98a4a'); b.rect(x + 1, y + 1, 24, 13, '#7ad3ff');
    [[x + 3, y + 3, 6, 4], [x + 5, y + 7, 3, 5], [x + 12, y + 3, 4, 3], [x + 12, y + 6, 4, 6], [x + 17, y + 3, 7, 4], [x + 20, y + 9, 3, 3]].forEach(([a, c, w, h]) => b.rect(a, c, w, h, '#58d26b'));
    [[x + 6, y + 4], [x + 14, y + 8], [x + 21, y + 5]].forEach(([px, py], i) => b.set(px, py, (f + i * 5) % 15 < 7 ? '#ff3d3d' : '#ffffff')); },
  d_aquarell: (b) => { const x = 26, y = 12; b.rect(x, y, 22, 15, '#e8c78a'); b.rect(x + 1, y + 1, 20, 13, '#ff8a5c'); b.rect(x + 1, y + 1, 20, 3, '#9b6bff'); b.rect(x + 1, y + 4, 20, 3, '#ff5ca8'); b.ell(x + 14, y + 10, 3, 3, '#ffe14f');
    b.rect(x + 1, y + 10, 20, 4, '#5a3fd9'); for (let i = 0; i < 20; i += 3) b.set(x + 1 + i, y + 10, '#7a5af0'); b.rect(x + 4, y + 7, 1, 3, '#2a1a4a'); b.ell(x + 4, y + 6, 2, 1.5, '#2a1a4a'); },
  d_kraeuterregal: (b, f) => { const x = 22; b.rect(x, 26, 26, 2, '#8a5a2a'); b.rect(x, 26, 26, 1, '#c98a4a');
    [[x + 2, '#3fb950', 4], [x + 11, '#7ad36a', 5], [x + 20, '#2e8a2a', 3]].forEach(([px, c, h], i) => { b.rect(px, 22, 5, 4, '#c96a3a'); b.rect(px, 22, 5, 1, '#e08a5a'); for (let j = 0; j < 5; j++) b.rect(px + j, 22 - h + ((j + i) % 2) - Math.round(Math.sin(f / 8 + j) * .5), 1, h - ((j + i) % 2), j % 2 ? c : '#2e8a2a'); }); },
  d_leuchtsterne: (b, f, night) => { [[24, 13, 1], [31, 17, 0], [38, 12, 1], [45, 18, 0], [52, 14, 1], [35, 23, 0]].forEach(([x, y, big], i) => { const c = night ? ((f + i * 3) % 12 < 9 ? '#d8ff8a' : '#ffffff') : '#e8e2cf';
    b.set(x, y, c); b.set(x - 1, y, c); b.set(x + 1, y, c); b.set(x, y - 1, c); b.set(x, y + 1, c); if (big) { b.set(x - 2, y, c); b.set(x + 2, y, c); b.set(x, y - 2, c); b.set(x, y + 2, c); } }); },
  d_dartscheibe: (b, f) => { const x = 36, y = 19; b.ell(x, y, 6, 6, '#1a1a24'); b.ell(x, y, 5, 5, '#ff3d3d'); b.ell(x, y, 3.6, 3.6, '#fff3d6'); b.ell(x, y, 2.2, 2.2, '#3fb950'); b.ell(x, y, 1, 1, '#ff3d3d');
    const t = f % 60; if (t > 20) { const dx = t < 24 ? (24 - t) * 3 : 0; b.line(x + 1 + dx, y - 1, x + 4 + dx, y - 3, '#3a3a4a'); b.set(x + 5 + dx, y - 4, '#3fa9ff'); b.set(x + 4 + dx, y - 4, '#3fa9ff'); } },
  d_tuerkranz: (b, f) => { const x = 36, y = 19, s = decoSeason(); const ring = { spring: ['#7ad36a', '#4aa84a'], summer: ['#3fb950', '#2e8a2a'], autumn: ['#c96a3a', '#8a4a2a'], winter: ['#2e6a3a', '#1e4a2a'] }[s];
    for (let yy = -7; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) { const d = Math.hypot(xx, yy); if (d >= 3.6 && d <= 6.6) b.set(x + xx, y + yy, (xx + yy) % 3 === 0 ? ring[1] : ring[0]); }
    const deco = { spring: ['#ffb0d0', '#ffffff', '#ffe14f'], summer: ['#ffe14f', '#ff8a00', '#ffffff'], autumn: ['#ff8a00', '#e83a3a', '#ffcf3f'], winter: ['#e83a3a', '#ffffff', '#e83a3a'] }[s];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + .3, px = x + Math.round(Math.cos(a) * 5.2), py = y + Math.round(Math.sin(a) * 5.2), c = deco[i % 3]; b.set(px, py, c); if (s !== 'winter' || i % 3 === 0) { b.set(px + 1, py, c); b.set(px, py + 1, c); } }
    b.rect(x - 2, y + 5, 5, 2, '#ff3d6d'); b.set(x, y + 5, '#c92f58'); b.set(x - 3, y + 7, '#ff3d6d'); b.set(x + 3, y + 7, '#ff3d6d'); b.set(x - 2, y + 8, '#ff3d6d'); b.set(x + 2, y + 8, '#ff3d6d');
    if (s === 'autumn' && f % 40 < 20) b.set(x + 5, y + 8 + Math.floor((f % 20) / 4), '#ff8a00'); if (s === 'winter' && f % 30 < 15) b.set(x - 6 + (f % 12), y - 8 + Math.floor((f % 15) / 3), '#ffffff'); },

  /* ===== BODEN ===== */
  d_jahresbaum: (b, f) => { const x = 62, s = decoSeason(); b.rect(x - 4, 50, 9, 6, '#c96a3a'); b.rect(x - 5, 49, 11, 2, '#a8542a'); b.rect(x, 40, 2, 9, '#6a4a2a'); b.set(x - 1, 43, '#6a4a2a'); b.set(x + 2, 42, '#6a4a2a');
    const crown = { spring: '#7ad36a', summer: '#3fb950', autumn: '#e8a020', winter: '#5a4a3a' }[s]; if (s !== 'winter') { b.ellS(x + 1, 36, 7, 6, crown, s === 'autumn' ? '#c96a3a' : '#2e8a2a', s === 'autumn' ? '#ffcf3f' : '#a8f0a0'); }
    else { b.line(x + 1, 40, x - 4, 33, '#5a4a3a'); b.line(x + 1, 40, x + 6, 32, '#5a4a3a'); b.line(x + 1, 38, x + 1, 31, '#5a4a3a'); [[x - 4, 32], [x + 6, 31], [x + 1, 30], [x - 2, 35], [x + 4, 34]].forEach(([a, c]) => b.set(a, c, '#ffffff')); b.rect(x - 5, 48, 11, 1, '#ffffff'); }
    if (s === 'spring') [[x - 3, 33], [x + 3, 35], [x, 31], [x + 5, 38], [x - 4, 38]].forEach(([a, c], i) => b.set(a, c, (f + i) % 20 < 14 ? '#ffb0d0' : '#ffffff'));
    if (s === 'summer') [[x - 2, 36], [x + 4, 34]].forEach(([a, c]) => b.set(a, c, '#ff3d3d'));
    if (s === 'autumn') for (let i = 0; i < 2; i++) { const t = (f + i * 23) % 46, lx = x - 4 + i * 8 + Math.round(Math.sin(t / 4) * 2), ly = 40 + Math.floor(t / 3); if (ly < 56) b.set(lx, ly, i ? '#ff8a00' : '#e83a3a'); }
    if (s === 'winter') { const t = f % 30; b.set(x - 6 + (t % 13), 26 + Math.floor(t / 2), '#ffffff'); } },
  d_schlafkatze: (b, f, night) => { const x = 50; b.ellS(x, 53, 8, 3, '#9b6bff', '#6b3fd0', '#c9a8ff'); b.ellS(x, 50, 6, 3.5, '#ff9a3d', '#c96a1a', '#ffc07a'); b.ellS(x + 5, 49, 3, 2.6, '#ff9a3d', '#c96a1a', '#ffc07a');
    b.tri(x + 4, 46, 1, 2, '#ff9a3d', 'up'); b.tri(x + 7, 46, 1, 2, '#ff9a3d', 'up'); for (let i = 0; i < 3; i++) b.set(x - 3 + i * 2, 48, '#c96a1a');
    const sleep = night; if (sleep) { b.rect(x + 4, 49, 2, 1, OUT); b.rect(x + 7, 49, 1, 1, OUT); const z = Math.floor(f / 8) % 3; b.set(x + 9 + z, 44 - z * 2, '#b8b8ff'); b.set(x + 10 + z, 44 - z * 2, '#b8b8ff'); }
    else { const bl = f % 50 < 3; b.set(x + 4, 49, bl ? OUT : '#3fb950'); b.set(x + 7, 49, bl ? OUT : '#3fb950'); }
    const tw = sleep ? 0 : Math.round(Math.sin(f / 3) * 2); b.line(x - 6, 51, x - 9, 49 + tw, '#ff9a3d'); b.set(x - 9, 48 + tw, '#c96a1a'); b.set(x + 6, 50, '#ff8fc7'); },
  d_kamin: (b, f, night) => { const x = 2; b.rect(x, 40, 20, 16, '#a85a3a'); for (let yy = 41; yy < 56; yy += 3) for (let xx = x + ((yy / 3) % 2 ? 1 : 3); xx < x + 19; xx += 4) b.rect(xx, yy, 3, 2, '#c06a48');
    b.rect(x - 1, 38, 22, 2, '#5a3a2a'); b.rect(x + 4, 45, 12, 11, '#1a1010'); b.rect(x + 5, 53, 10, 2, '#6a4a2a');
    const fl = ['#ffe14f', '#ff8a00', '#ff3d3d']; for (let i = 0; i < 5; i++) { const h = 3 + ((f + i * 3) % 5), cx = x + 6 + i * 2; for (let j = 0; j < h; j++) b.set(cx + (j > 2 && (f + i) % 2 ? 1 : 0), 52 - j, fl[Math.min(2, Math.floor(j / 2))]); }
    if (night) for (let i = 0; i < 3; i++) b.set(x + 6 + ((f * 3 + i * 5) % 9), 46 - ((f + i * 4) % 6), '#ffcf3f'); b.ell(x + 10, 37, 2, 1, '#ffcf3f'); b.set(x + 16, 36, '#3fb950'); b.set(x + 16, 37, '#c96a3a'); },
  d_plattenspieler: (b, f) => { const x = 2; b.rect(x, 50, 16, 6, '#8a5a2a'); b.rect(x, 49, 16, 1, '#c98a4a'); b.ell(x + 7, 49, 6, 1.6, '#1a1a24'); b.ell(x + 7, 49, 1.6, .8, '#ff5ca8');
    const a = f / 2; b.set(x + 7 + Math.round(Math.cos(a) * 4), 49, '#5a5a6a'); b.line(x + 14, 47, x + 10, 49, '#c9c9d9'); b.set(x + 14, 47, '#3a3a4a');
    for (let i = 0; i < 2; i++) { const t = (f + i * 14) % 28, nx = x + 9 + Math.round(Math.sin(t / 4) * 3), ny = 46 - t; if (ny > 30) { b.set(nx, ny, '#5ce1e6'); b.set(nx + 1, ny - 1, '#5ce1e6'); b.set(nx + 1, ny - 2, '#5ce1e6'); b.set(nx, ny + 1, '#5ce1e6'); } } },
  d_staffelei: (b, f) => { const x = 4; b.line(x + 2, 56, x + 6, 36, '#8a5a2a'); b.line(x + 12, 56, x + 8, 36, '#8a5a2a'); b.line(x + 7, 56, x + 7, 44, '#6a4020'); b.rect(x + 1, 46, 13, 1, '#6a4020');
    b.rect(x, 36, 15, 10, '#ffffff'); b.rect(x + 1, 37, 13, 8, '#bfe8ff'); b.rect(x + 1, 42, 13, 3, '#7ad36a'); b.ell(x + 10, 39, 1.5, 1.5, '#ffe14f'); b.ell(x + 5, 41, 2, 2, '#ff9a3d'); b.set(x + 4, 41, OUT); b.set(x + 6, 41, OUT);
    const p = f % 40 < 20; b.line(x + 16, 46, x + 13 + (p ? 0 : 1), 41 - (p ? 0 : 1), '#c98a4a'); b.set(x + 13 + (p ? 0 : 1), 40 - (p ? 0 : 1), '#ff5ca8'); },
  d_monstera: (b, f) => { const x = 66; b.rect(x - 4, 50, 9, 6, '#f4f0e8'); b.rect(x - 4, 50, 9, 1, '#d9d4c8'); b.rect(x - 4, 53, 9, 1, '#3fa9ff');
    [[-6, 38, -1], [6, 36, 1], [0, 33, 0], [-4, 44, -1], [5, 43, 1]].forEach(([dx, dy, d], i) => { const sw = Math.round(Math.sin(f / 9 + i) * .6); b.line(x, 49, x + Math.round(dx * .6), dy + 3, '#2e8a2a'); b.ellS(x + dx + sw, dy, 4, 3, '#3fb950', '#2e8a2a', '#7ad36a'); if (d !== 0) { b.set(x + dx + sw + d * 2, dy, '#2e8a2a'); b.set(x + dx + sw + d * 3, dy - 1, '#2e8a2a'); } else b.set(x + dx + sw, dy - 1, '#2e8a2a'); }); },
  d_flipper: (b, f) => { const x = 2; b.rect(x + 1, 47, 2, 9, '#3a3a4a'); b.rect(x + 16, 47, 2, 9, '#3a3a4a'); polyFill(b, [[x, 40], [x + 19, 38], [x + 19, 47], [x, 48]], '#3a1a6a'); b.rect(x + 13, 26, 6, 13, '#2a1050');
    b.rect(x + 14, 27, 4, 8, ['#ff2ea8', '#2efff0', '#ffe14f'][Math.floor(f / 5) % 3]); [[x + 4, 42], [x + 8, 41], [x + 12, 42]].forEach(([a, c], i) => b.ell(a, c, 1.2, 1.2, (f + i * 2) % 6 < 3 ? '#ffe14f' : '#ff5ca8'));
    const t = f % 24, bx = x + 2 + Math.abs(12 - t), by = 43 + Math.round(Math.sin(t / 3) * 1.5); b.set(bx, by, '#ffffff'); b.rect(x + 4, 46, 3, 1, '#c9c9d9'); b.rect(x + 10, 46, 3, 1, '#c9c9d9'); },
  d_rakete: (b, f) => { const x = 66; polyFill(b, [[x, 30], [x + 4, 36], [x + 4, 50], [x - 4, 50], [x - 4, 36]], '#f4f0f8'); b.rect(x - 4, 44, 9, 2, '#e83a3a'); b.ell(x, 40, 2, 2, '#3fa9ff'); b.set(x - 1, 39, '#bfe8ff');
    polyFill(b, [[x - 4, 46], [x - 7, 52], [x - 4, 50]], '#e83a3a'); polyFill(b, [[x + 4, 46], [x + 7, 52], [x + 4, 50]], '#e83a3a'); b.tri(x, 30, 1, 3, '#e83a3a', 'up'); b.rect(x - 6, 54, 13, 2, '#8a8aa0'); b.rect(x - 2, 51, 5, 3, '#5a5a6a');
    if (f % 30 < 6) { b.set(x, 54, '#ffe14f'); b.set(x - 1, 55, '#ff8a00'); b.set(x + 1, 55, '#ff8a00'); } },
  d_zauberbuch: (b, f) => { const x = 6; b.rect(x + 5, 47, 3, 9, '#6a4020'); b.rect(x + 1, 55, 11, 1, '#6a4020'); polyFill(b, [[x - 2, 45], [x + 15, 45], [x + 13, 48], [x, 48]], '#5a2a7a');
    polyFill(b, [[x - 1, 38], [x + 6, 40], [x + 6, 45], [x - 1, 44]], '#fff3d6'); polyFill(b, [[x + 7, 40], [x + 14, 38], [x + 14, 44], [x + 7, 45]], '#fff3d6'); b.rect(x + 6, 40, 1, 5, '#c9b8a0');
    b.line(x - 1, 44, x + 6, 45, '#7a3a9a'); b.line(x + 7, 45, x + 14, 44, '#7a3a9a'); [[x + 1, 41], [x + 1, 43], [x + 9, 41], [x + 9, 43]].forEach(([a, c]) => b.line(a, c, a + 3, c, '#a89a8a'));
    b.set(x + 11, 42, f % 10 < 5 ? '#ff5ca8' : '#c9a8ff'); b.set(x + 3, 42, f % 10 < 5 ? '#5ce1e6' : '#ffe14f');
    for (let i = 0; i < 3; i++) { const t = (f + i * 9) % 27, rx = x + 3 + i * 4 + Math.round(Math.sin(t / 3)), ry = 37 - t / 2; if (ry > 26) { const c = ['#c9a8ff', '#5ce1e6', '#ffe14f'][i]; b.set(rx, Math.round(ry), c); b.set(rx + 1, Math.round(ry) - 1, c); b.set(rx - 1, Math.round(ry) - 1, c); } } },
  d_kuerbis: (b, f, night) => { const x = 46; b.ellS(x, 51, 7, 5, '#ff8a00', '#c95a00', '#ffb04f'); b.line(x - 3, 47, x - 3, 55, '#c95a00'); b.line(x + 3, 47, x + 3, 55, '#c95a00'); b.rect(x - 1, 44, 2, 3, '#3fb950');
    const glow = night ? (f % 6 < 3 ? '#ffe14f' : '#ffcf3f') : '#3a1a10'; b.tri(x - 3, 49, 1, 2, glow, 'up'); b.tri(x + 3, 49, 1, 2, glow, 'up'); b.rect(x - 4, 53, 9, 1, glow); b.set(x - 2, 52, glow); b.set(x, 52, glow); b.set(x + 2, 52, glow); },
  d_geschenke: (b, f) => { const x = 46; b.rect(x - 8, 48, 10, 8, '#ff5ca8'); b.rect(x - 4, 48, 2, 8, '#ffe14f'); b.rect(x + 2, 50, 8, 6, '#3fa9ff'); b.rect(x + 5, 50, 2, 6, '#ffffff'); b.rect(x - 5, 41, 8, 7, '#58d26b'); b.rect(x - 2, 41, 2, 7, '#ff3d3d');
    const hop = f % 40 < 4 ? -2 : 0; b.rect(x - 6, 40 + hop, 10, 2, '#3fb950'); b.ell(x - 1, 39 + hop, 2, 1, '#ff3d3d'); b.set(x - 4, 38 + hop, '#ff3d3d'); b.set(x + 2, 38 + hop, '#ff3d3d'); b.rect(x - 9, 47, 12, 1, '#c92f78'); },
  d_hanteln: (b, f) => { const x = 40; b.rect(x - 10, 54, 22, 2, '#5ce1e6'); b.rect(x - 10, 54, 22, 1, '#9af0f4'); const lift = f % 50 < 25 ? 0 : 0;
    [[x - 6, 52], [x + 6, 52]].forEach(([cx, cy]) => { b.rect(cx - 3, cy + lift, 7, 1, '#8a8aa0'); b.rect(cx - 4, cy - 1 + lift, 2, 3, '#3a3a4a'); b.rect(cx + 3, cy - 1 + lift, 2, 3, '#3a3a4a'); });
    b.rect(x + 8, 44, 3, 8, '#ff5ca8'); b.rect(x + 8, 44, 3, 1, '#ff9fd2'); b.rect(x + 7, 43, 5, 1, '#3a3a4a'); },

  /* ===== DECKE ===== */
  d_sternmobile: (b, f) => { b.rect(30, 9, 1, 2, '#9a9aaa'); b.line(22, 11, 38, 11, '#c9c9d9');
    [[23, 4], [27, 7], [31, 5], [35, 8], [38, 4]].forEach(([x, l], i) => { const sw = Math.round(Math.sin(f / 6 + i) * .7); b.rect(x, 12, 1, l, '#c9c9d9'); const y = 12 + l + 1, c = (f + i * 4) % 14 < 10 ? '#ffe14f' : '#ffffff';
      b.set(x + sw, y, c); b.set(x - 1 + sw, y, c); b.set(x + 1 + sw, y, c); b.set(x + sw, y - 1, c); b.set(x + sw, y + 1, c); }); },
  d_papierflieger: (b, f) => { [[44, 5], [52, 9], [60, 6]].forEach(([x, l], i) => { const sw = Math.round(Math.sin(f / 7 + i * 2) * 2); b.rect(x, 9, 1, l, '#c9c9d9'); const y = 9 + l + 1;
    polyFill(b, [[x - 3 + sw, y], [x + 4 + sw, y + 1], [x - 3 + sw, y + 2]], ['#ffffff', '#bfe8ff', '#ffe08a'][i]); b.line(x - 3 + sw, y + 1, x + 3 + sw, y + 1, '#9a9aaa'); }); },
  d_kronleuchter: (b, f, night) => { const x = 40; b.rect(x, 9, 1, 3, '#c99a20'); b.ell(x, 13, 2, 1, '#ffcf3f'); b.line(x - 7, 16, x + 7, 16, '#ffcf3f'); b.line(x - 7, 16, x - 2, 13, '#c99a20'); b.line(x + 7, 16, x + 2, 13, '#c99a20');
    [x - 7, x - 3, x + 3, x + 7].forEach((cx, i) => { b.rect(cx, 14, 1, 2, '#fff3d6'); b.set(cx, 13 - ((f + i) % 3 === 0 ? 1 : 0), (f + i) % 4 < 2 ? '#ffe14f' : '#ff8a00'); if (night) b.set(cx + 1, 12, '#fff3b0'); });
    for (let i = -6; i <= 6; i += 3) b.set(x + i, 18 + (Math.abs(i) % 2), '#bfe8ff'); },
  d_vogelkaefig: (b, f) => { const x = 64; b.rect(x, 9, 1, 3, '#c99a20'); b.ell(x, 13, 1, 1, '#c99a20'); for (let i = -5; i <= 5; i += 2) b.line(x, 14, x + i, 19, '#c99a20'); for (let i = -5; i <= 5; i += 2) b.rect(x + i, 19, 1, 9, '#c99a20');
    b.rect(x - 6, 28, 13, 1, '#a07a10'); b.rect(x - 4, 24, 9, 1, '#8a5a2a'); const hop = f % 24 < 12 ? 0 : 1, bx = x - 2 + (Math.floor(f / 24) % 2) * 3; b.ell(bx, 22 - hop, 1.6, 1.4, '#ffe14f'); b.set(bx + 1, 22 - hop, '#ff8a00'); b.set(bx, 21 - hop, OUT); },
  d_ballons: (b, f) => { [[20, '#ff3d3d', 6], [26, '#3fa9ff', 9], [32, '#ffe14f', 7], [24, '#58d26b', 12]].forEach(([x, c, l], i) => { const sw = Math.round(Math.sin(f / 8 + i) * 1), y = 9 + l + sw;
    b.ellS(x, y, 2.5, 3, c, c, '#ffffff'); b.set(x, y + 3, c); for (let j = 1; j < 7; j++) b.set(x + Math.round(Math.sin(j + f / 6) * .5), y + 3 + j, '#9a9aaa'); }); },
  d_schneeflocken: (b, f) => { [[44, 5], [52, 8], [60, 4], [68, 7]].forEach(([x, l], i) => { b.rect(x, 9, 1, l, '#c9c9d9'); const y = 9 + l + 3, a = (f / 10 + i) % 2 < 1;
    for (let r = 1; r <= 2; r++) { if (a) { b.set(x + r, y, '#ffffff'); b.set(x - r, y, '#ffffff'); b.set(x, y + r, '#ffffff'); b.set(x, y - r, '#ffffff'); } else { b.set(x + r, y + r, '#ffffff'); b.set(x - r, y - r, '#ffffff'); b.set(x + r, y - r, '#ffffff'); b.set(x - r, y + r, '#ffffff'); } }
    b.set(x, y, '#bfe8ff'); }); },
  d_kraeuterbund: (b, f) => { b.line(14, 10, 30, 10, '#8a5a2a'); [[16, '#7a9a4a'], [21, '#5a8a3a'], [26, '#9a8a5a']].forEach(([x, c], i) => { const sw = Math.round(Math.sin(f / 9 + i) * .5); b.rect(x, 10, 1, 3, '#c98a4a'); b.rect(x - 1, 12, 3, 1, '#e83a3a');
    for (let j = 0; j < 6; j++) { b.set(x + sw - 1 + (j % 3), 13 + j, j % 2 ? c : '#3a6a2a'); } }); },
  d_nordlicht: (b, f) => { b.rect(39, 9, 2, 2, '#3a3a4a'); const cols = ['#58d26b', '#5ce1e6', '#9b6bff', '#ff8fd0'];
    for (let x = 18; x < 62; x++) { const y = 13 + Math.round(Math.sin(x / 5 + f / 8) * 2), c = cols[Math.floor((x + f / 2) / 11) % 4]; b.set(x, y, c); if ((x + f) % 3) b.set(x, y + 1, c); if ((x + f) % 5 === 0) b.set(x, y + 3, c); } },
  d_windspiel: (b, f) => { const x = 66; b.rect(x, 9, 1, 2, '#9a9aaa'); b.ell(x, 12, 4, 1, '#c98a4a'); [[-3, 6], [-1, 8], [1, 7], [3, 5]].forEach(([dx, l], i) => { const sw = Math.round(Math.sin(f / 4 + i * 1.3) * .8); b.rect(x + dx + sw, 13, 1, l, ['#c9c9d9', '#bfe8ff', '#ffe08a', '#c9c9d9'][i]); });
    b.rect(x, 13, 1, 9, '#9a9aaa'); b.ell(x, 23, 1.5, 1, '#5ce1e6'); },
  d_fledermaus: (b, f, night) => { const x = 72, fl = night && f % 8 < 4; b.rect(x, 9, 1, 2, '#3a3a4a'); b.ell(x, 14, 2, 2.5, '#3a2a4a'); b.set(x - 1, 15, '#ff3d3d'); b.set(x + 1, 15, '#ff3d3d'); b.set(x - 1, 17, '#3a2a4a'); b.set(x + 1, 17, '#3a2a4a');
    if (fl) { polyFill(b, [[x - 2, 13], [x - 7, 11], [x - 5, 15]], '#3a2a4a'); polyFill(b, [[x + 2, 13], [x + 7, 11], [x + 5, 15]], '#3a2a4a'); } else { b.rect(x - 3, 12, 1, 4, '#2a1a3a'); b.rect(x + 3, 12, 1, 4, '#2a1a3a'); } },
  d_luftschiff: (b, f) => { const x = 20 + Math.round((Math.sin(f / 40) + 1) * 18), y = 14; b.ellS(x, y, 8, 3, '#ff8fc7', '#c95a8a', '#ffc0e0'); b.rect(x - 3, y + 3, 6, 2, '#8a5a2a'); b.set(x - 2, y + 4, '#bfe8ff'); b.set(x + 1, y + 4, '#bfe8ff');
    polyFill(b, [[x - 8, y], [x - 11, y - 3], [x - 11, y + 3]], '#c95a8a'); b.set(x + 9, y, f % 4 < 2 ? '#ffffff' : '#c9c9d9'); b.line(x - 2, y + 2, x - 3, y + 3, '#3a3a4a'); b.line(x + 2, y + 2, x + 3, y + 3, '#3a3a4a'); },
  d_laterne: (b, f, night) => { const x = 14; b.rect(x, 9, 1, 4, '#3a3a4a'); b.tri(x, 13, 3, 2, '#3a3a4a', 'up'); b.rect(x - 3, 15, 7, 7, '#3a3a4a'); b.rect(x - 2, 16, 5, 5, night ? (f % 6 < 3 ? '#ffe14f' : '#ffcf3f') : '#fff3d6'); b.rect(x, 16, 1, 5, '#3a3a4a'); b.rect(x - 3, 22, 7, 1, '#3a3a4a');
    if (night) [[x - 5, 18], [x + 5, 18], [x, 25]].forEach(([a, c]) => b.set(a, c, '#fff3b0')); }
};

/* ---------- Einbinden ---------- */
DECO_NEW.forEach(([id, name, price, slot, th, desc]) => I({ id, name, price, type: 'deco', slot, th, desc, neu: 1 }));
Object.entries(DECO_THEME_OF).forEach(([th, ids]) => ids.forEach(id => { const it = ITEMS.find(i => i.id === id); if (it) it.th = th; }));
ITEMS.forEach(i => { if (i.type === 'deco' && !i.th) i.th = 'gemuet'; });
Object.assign(DECO_DRAW, DECO_DRAW_NEW);

/* Getränke: fünf neue (Getränke waren mit 9 die kleinste Essens-Gruppe) */
[['apfelschorle', 'Apfelschorle', 9, ['#f4d06a', '#ffe9a0', '#58d26b'], { e: 8, he: 3 }, 'Spritzig und leicht.'],
 ['eistee', 'Pfirsich-Eistee', 11, ['#e8a24a', '#ffcfa0', '#ff8fc7'], { f: 8, e: 6 }, 'Mit klirrenden Eiswürfeln.'],
 ['kokoswasser', 'Kokoswasser', 12, ['#f4f0e8', '#8a5a2a', '#58d26b'], { he: 6, e: 4 }, 'Direkt aus der Nuss.'],
 ['bubbletea', 'Bubble Tea', 14, ['#c9a8ff', '#3a2a1a', '#ff8fc7'], { f: 14, h: 6, w: 1 }, 'Mit Tapioka-Perlen zum Schlürfen.'],
 ['beerenlimo', 'Beeren-Limo', 10, ['#c8357f', '#ff8fc7', '#5a3fd9'], { f: 10, e: 8 }, 'Prickelt nach Waldbeeren.']
].forEach(([id, name, price, c, eff, desc]) => I({ id, name, price, type: 'food', spr: 'drink', c, eff, kind: 'drink', desc, neu: 1 }));

/* Untergruppen für Spielzeug und Spezial (vorher je ~30 Items in einer langen Liste) */
const SHOP_SUB_OF = {
  toy: { draussen: ['ball', 'frisbee', 'drachen', 'skate', 'springseil', 'huepfball', 'springfeder'], kuschel: ['teddy', 'plueschgeist', 'quietscheente', 'kuscheldecke', 'blasen', 'kreisel', 'jojo', 'schneekugel', 'dinofigur'],
    kreativ: ['piano', 'malkasten', 'trommel', 'xylophon', 'puzzle', 'zauberwuerfel', 'kartenspiel'], technik: ['konsole', 'spielrakete', 'miniufo', 'blechroboter', 'kristallkugel', 'leuchtstab', 'spielfernrohr'] },
  special: { heilen: ['medizin', 'vitamin', 'elixier', 'grossheiltrank', 'schaumbad', 'putzfee', 'leichttee'], staerken: ['sattmacher', 'launebombe', 'energiestern', 'traumkissen', 'benimmbuch', 'freundschaftsband', 'tricktrank', 'xptrank', 'xpbonbon'],
    entwicklung: ['bruter', 'evostein', 'phoenix', 'kryo', 'farbtrank', 'wuerfel'], garten: ['wunderduenger', 'samenpaket', 'regenwolke'], spass: ['partykanone', 'gegnerbombe', 'teleportstein', 'muenzsaeckchen'] }
};
Object.entries(SHOP_SUB_OF).forEach(([type, m]) => Object.entries(m).forEach(([sg, ids]) => ids.forEach(id => { const it = ITEMS.find(i => i.id === id && i.type === type); if (it) it.sg = sg; })));
ITEMS.forEach(i => { if ((i.type === 'toy' || i.type === 'special') && !i.sg) i.sg = 'mehr'; });
(() => { const G = id => SHOP_GROUPS.find(g => g.id === id);
  G('deco').sub = DECO_THEMES; G('deco').key = 'th';
  G('toy').sub = [['draussen', 'Draußen & Sport'], ['kuschel', 'Kuscheln & Spielen'], ['kreativ', 'Musik & Kreativ'], ['technik', 'Technik & Weltall'], ['mehr', 'Weiteres']]; G('toy').key = 'sg';
  G('special').sub = [['heilen', 'Heilen & Pflege'], ['staerken', 'Stärken & Bedürfnisse'], ['entwicklung', 'Ei & Entwicklung'], ['garten', 'Garten & Wetter'], ['spass', 'Spaß & Arena'], ['mehr', 'Weiteres']]; G('special').key = 'sg'; })();
ITEMS.forEach(i => { if (!ITEM[i.id]) ITEM[i.id] = i; });
/* Erfolge für Sammler */
ACHIEVEMENTS.push(['deco10', 'Innenarchitekt', '10 Deko-Stücke gesammelt', s => ITEMS.filter(i => i.type === 'deco' && !i.free && s.owned[i.id]).length >= 10],
  ['deco40', 'Traumzimmer', '40 Deko-Stücke gesammelt', s => ITEMS.filter(i => i.type === 'deco' && !i.free && s.owned[i.id]).length >= 40],
  ['decoset', 'Themen-Fan', 'Alle Deko-Stücke eines Themas gesammelt', s => DECO_THEMES.some(([th]) => { const L = ITEMS.filter(i => i.type === 'deco' && !i.free && i.th === th); return L.length && L.every(i => s.owned[i.id]); })]);
