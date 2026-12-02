/* ================= PIXEL-ART-HINTERGRÜNDE (v3.155) =================
 * 16 gemalte 80×64-Szenen. Pixeldaten: 25-bg-pixelart-data.js (GENERIERT aus assets-src/backgrounds/*.png
 * mit scripts/import-backgrounds.py). Diese Datei enthält alles, was man von Hand ändert:
 *   - Name, Preis, free (von Anfang an verfügbar) und die Szenenbeschreibung je Hintergrund,
 *   - Registrierung als Shop-/Besitz-Item (type 'bg'),
 *   - die Zeichenfunktion (statisch, wird einmal je Farbmodus in ein Canvas gerendert).
 *
 * Preis ändern / Hintergrund verschenken: nur `price` bzw. `free` unten ändern – sonst nichts.
 *   free: true  → Preis 0, bei Neustart und für bestehende Spielstände sofort im Besitz, NICHT im Shop.
 *   free: false → erscheint im Shop (Reiter Hintergründe) und kostet `price` Münzen.
 *
 * Szenenbeschreibung (`scene` = was zu sehen ist, `layout` = wo es sitzt, ungefähre Koordinaten im 80×64-Raster,
 * x von links, y von oben; `ground` = Boden-/Sandkante ca. y; `mood` = 'tag' | 'nacht'):
 * Wichtig bei späteren Anpassungen (Deko, Pixelmon-Standplatz, Effekte, neue Animationen):
 *   - Obere 8 Zeilen (y 0–8) deckt die Menüleiste des Displays ab – dort keine wichtigen Motive platzieren.
 *   - Das Pixelmon steht auf GROUND = 56; alle Szenen haben dort Boden (Gras/Sand/Schnee/Mondstaub).
 *   - Himmel ist in der Mitte (x ca. 25–55) bewusst leer, Motive sitzen an den Rändern → Pixelmon bleibt frei.
 *   - Die Bilder sind statisch (keine Animation); Nachtszenen (mood 'nacht') bekommen zusätzlich das normale Nacht-Overlay.
 *   - Quellbilder (1280×1024, 5:4) liegen unverändert in assets-src/backgrounds/, Gesamtbeschreibung dort in bildbeschreibungen.txt. */
const BG_PX_SET = [
  // ---- von Anfang an frei (5) ----
  {id: 'bg_px_mondnacht', name: 'Mondnacht', price: 0, free: true, mood: 'nacht', ground: 54,
    desc: 'Sichelmond, Sterne und ein kleines Haus mit Licht.',
    scene: 'Mondnacht – Dunkelvioletter Sternenhimmel, Sichelmond, sanfte Hügel und ein kleines Häuschen am Rand.',
    layout: 'Sichelmond oben links (x 5–22, y 2–22), gelbe Sternchen verteilt; violette Hügel am Horizont (y 46–53); Häuschen mit beleuchtetem Fenster rechts (x 62–80, y 33–53); Gras ab y 54.'},
  {id: 'bg_px_windmuehlenhuegel', name: 'Windmühlenhügel', price: 0, free: true, mood: 'tag', ground: 50,
    desc: 'Grüne Hügel, eine kleine Windmühle und weiter Himmel.',
    scene: 'Windmühlenhügel – Grüne Hügel, kleine Windmühle, Zaun und weiter blauer Himmel.',
    layout: 'Wolken oben (x 8–28 und 55–72, y 6–20); Hügelkette y 37–50; weißer Zaun links (x 0–25, y 39–48); Windmühle rechts (x 58–70, y 22–42); Gras ab y 50.'},
  {id: 'bg_px_bauernhof', name: 'Bauernhof', price: 0, free: true, mood: 'tag', ground: 46,
    desc: 'Rote Scheune, Silo und Heuballen auf grüner Wiese.',
    scene: 'Bauernhof – Rote Scheune, Silo, Heuballen und grüne Wiese.',
    layout: 'Rote Scheune ganz links (x 0–22, y 22–46), Silo daneben (x 24–34, y 15–46), kleiner Zaun (x 36–48); Heuballen rechts (x 66–80, y 35–46); eine Wolke oben rechts (x 58–72, y 5–13); Gras ab y 46 (große freie Wiese).'},
  {id: 'bg_px_regenbogenhimmel', name: 'Regenbogenhimmel', price: 0, free: true, mood: 'tag', ground: 46,
    desc: 'Ein bunter Regenbogen über weichen Wolken.',
    scene: 'Regenbogenhimmel – Bunter Regenbogen, Wolken und ein ruhiger lavendelfarbener Boden.',
    layout: 'Regenbogen-Bogen rechts oben (x 48–80, y 0–44); Wolkenbänke links (x 0–20, y 28–44) und rechts unter dem Regenbogen (x 42–80, y 34–44); zwei gelbe Sterne links oben; lavendelfarbener Boden ab y 46.'},
  {id: 'bg_px_blumenzaun', name: 'Blumenzaun', price: 0, free: true, mood: 'tag', ground: 47,
    desc: 'Bunte Hortensien, Büsche und ein weißer Gartenzaun.',
    scene: 'Blumenzaun – Bunte Blumen, Büsche und weißer Gartenzaun vor hellem Himmel.',
    layout: 'Blaue und lila Blütenbüsche links (x 0–22, y 25–47); weißer Gartenzaun rechts (x 60–80, y 30–47); runde Büsche dazwischen (y 38–47); Wolken oben (x 12–26 und 60–78, y 5–15); Gras ab y 47, kleine Blümchen am unteren Rand.'},

  // ---- im Shop (11) ----
  {id: 'bg_px_sonnige_wiese', name: 'Sonnige Wiese', price: 100, free: false, mood: 'tag', ground: 54,
    desc: 'Obstbaum, Zaun und Sonnenblumen unter blauem Himmel.',
    scene: 'Sonnige Wiese – Obstbaum, Zaun, Sonnenblumen und kleine Blumen vor blauem Himmel.',
    layout: 'Obstbaum links (x 0–20, y 18–54) mit Holzzaun davor (x 8–24); zwei Sonnenblumen rechts (x 58–78, y 34–54); Wolken oben links (x 5–26, y 8–18) und rechts (x 60–76, y 4–14); Gras ab y 54 mit Gänseblümchen.'},
  {id: 'bg_px_waldlichtung', name: 'Waldlichtung', price: 120, free: false, mood: 'tag', ground: 50,
    desc: 'Ein großer Baum, Büsche und Pilze – ganz ruhig.',
    scene: 'Waldlichtung – Großer Baum, Büsche, Pilze und ruhige grüne Wiese.',
    layout: 'Großer Laubbaum rechts (x 55–80, y 8–50); kleiner Baum und roter Fliegenpilz links (x 0–14, y 20–50); Büsche am Stamm; Mitte offen; Gras ab y 50.'},
  {id: 'bg_px_goldener_herbst', name: 'Goldener Herbst', price: 140, free: false, mood: 'tag', ground: 54,
    desc: 'Oranges Laub, fallende Blätter und warmer Sandboden.',
    scene: 'Goldener Herbst – Oranger Baum, fallende Blätter, Zaun und warmer Sandboden.',
    layout: 'Oranger Laubbaum links (x 0–38, y 8–55); einzelne Blätter fallen rechts (x 50–78, y 5–35); Holzzaun rechts (x 62–80, y 45–54); creme-farbener Himmel; warmer Sandboden ab y 54 mit Laubhäufchen.'},
  {id: 'bg_px_felsige_huegel', name: 'Felsige Hügel', price: 160, free: false, mood: 'tag', ground: 48,
    desc: 'Violette Felsen, Büsche und eine grüne Ebene.',
    scene: 'Felsige Hügel – Violette Felsformationen, kleine Büsche und grüne Ebene.',
    layout: 'Große violette Felsformation rechts (x 54–80, y 8–48); kleiner Felsen mit Moos links (x 0–10, y 33–48); Büsche (y 40–48); Wolken oben links und rechts; Gras ab y 48.'},
  {id: 'bg_px_tropischer_strand', name: 'Tropenstrand', price: 160, free: false, mood: 'tag', ground: 53,
    desc: 'Palme, Meer, Sand, Muschel und Seestern.',
    scene: 'Tropischer Strand – Palmen, Meer, Sand, Muschel und Seestern.',
    layout: 'Palme rechts (x 52–80, y 2–53); Wolken links oben (x 0–25, y 5–32); Meer als Band y 42–52 mit weißen Wellenstrichen; Sandstrand ab y 53 mit Muschel (x 8–20, y 56–61) und Seestern (x 66–76, y 56–62).'},
  {id: 'bg_px_kirschblueten_garten', name: 'Sakura-Garten', price: 180, free: false, mood: 'tag', ground: 46,
    desc: 'Rosa Blütenbaum, fallende Blütenblätter und Blumen.',
    scene: 'Kirschblütengarten – Rosa Blütenbaum, fallende Blütenblätter und Blumen am Wiesenrand.',
    layout: 'Rosa Blütenbaum links (x 0–30, y 4–50); fallende Blütenblätter in der Mitte/rechts (x 38–76, y 15–35), eine rosa Wolke rechts oben; Blumen am Wiesenrand (links x 2–14, rechts x 66–80, y 55–62); Gras ab y 46.'},
  {id: 'bg_px_wuestenlandschaft', name: 'Wüstenlandschaft', price: 180, free: false, mood: 'tag', ground: 47,
    desc: 'Kakteen, Sonne, Felsen und warmer Sand.',
    scene: 'Wüstenlandschaft – Kakteen, Sonne, Felsen und warme Sandflächen.',
    layout: 'Sonne oben Mitte-rechts (x 48–62, y 4–18); großer Kaktus links (x 0–18, y 30–55); Tafelberg/Felsen rechts hinten (x 52–80, y 20–45); kleiner Kaktus rechts vorn (x 60–76, y 48–58); Sand ab y 47.'},
  {id: 'bg_px_schneelandschaft', name: 'Schneelandschaft', price: 200, free: false, mood: 'tag', ground: 52,
    desc: 'Schneeflocken, Tannen und ein freundlicher Schneemann.',
    scene: 'Schneelandschaft – Schneeflocken, Tannen, Schneemann und heller Schnee.',
    layout: 'Verschneite Tanne links (x 0–18, y 25–52); Schneemann mit Hut und Schal rechts (x 62–78, y 30–52); Schneeflocken verteilt über den Himmel (y 8–40); heller Schnee ab y 52 mit blauen Schattenflecken.'},
  {id: 'bg_px_unterwasserwelt', name: 'Unterwasserwelt', price: 220, free: false, mood: 'tag', ground: 47,
    desc: 'Blaues Wasser, Luftblasen, Algen und Korallen.',
    scene: 'Unterwasserwelt – Blaues Wasser, Luftblasen, Wasserpflanzen und Korallen über sandigem Meeresboden.',
    layout: 'Hohe grüne Algen links (x 0–14, y 20–47); rosa Koralle rechts (x 56–72, y 32–47); Luftblasen oben (x 20–62, y 5–30); Seestern im Sand (x 36–46, y 55–60); Sandboden ab y 47.'},
  {id: 'bg_px_weltraum', name: 'Weltraum', price: 240, free: false, mood: 'nacht', ground: 50,
    desc: 'Ringplanet, Sterne, eine kleine Rakete und Mondboden.',
    scene: 'Weltraum – Ringplanet, Sterne, kleine Rakete und violetter Mondboden.',
    layout: 'Ringplanet oben links (x 4–24, y 8–22); Sterne und Kreuz-Funkeln verteilt; kleine Rakete rechts (x 66–80, y 30–55); dunkle Hügel y 46–52; violetter Mondboden ab y 50 mit Kratern.'},
  {id: 'bg_px_geisterstunde', name: 'Geisterstunde', price: 260, free: false, mood: 'nacht', ground: 47,
    desc: 'Dunkle Silhouetten von Baum und Haus mit leuchtenden Fenstern.',
    scene: 'Geisterstunde – Dunkle Silhouetten von Baum und Haus vor violettem Nachthimmel mit leuchtenden Fenstern.',
    layout: 'Kahler Baum links (x 0–25, y 8–45); Spukhaus mit Türmchen und leuchtenden Fenstern rechts (x 60–80, y 12–47); Zaun davor (x 52–68, y 38–47); violetter Verlauf-Himmel, Boden ab y 47 dunkel-lila.'},
];

// Registrierung: wie alle anderen Hintergründe als Item vom Typ 'bg' (Shop, Aussehen-Editor, Besitz).
// v3.157: Namenszusatz „HD“ (detailreiche Pixel-Art, ohne Animation) – unterscheidet sie von den klassischen, animierten Hintergründen.
// Die ID bleibt bg_px_… (Spielstände unverändert); im Katalog bleiben sie in derselben Kategorie, nur sortiert (bgGridHtml).
BG_PX_SET.forEach(b => {
  const o = {id: b.id, name: b.name + ' HD', hd: true, price: b.free ? 0 : b.price, type: 'bg', desc: b.desc, free: !!b.free, neu: b.free ? 0 : 1, scene: b.scene, layout: b.layout, mood: b.mood, ground: b.ground};
  I(o); ITEM[b.id] = o;
});
/* Ordnung innerhalb der Kategorie „Hintergrund“ (überall gleich: Shop, Aussehen-Fenster, Album, Schlüpfen):
   erst die klassischen (animiert), dann die HD-Bilder – getrennt durch eine dezente Zwischenzeile, KEINE eigene Kategorie.
   sorter: Sortierung innerhalb jeder Gruppe (z. B. die Shop-Sortierung sortItems); Standard: gratis zuerst, dann nach Preis. */
function bgIsHd(i) { return !!(i && (i.hd || /^bg_px_/.test(i.id))); }
function bgOrder(list, sorter) {
  const sort = sorter || (a => a.slice().sort((x, y) => (x.price || 0) - (y.price || 0)));
  return { classic: sort(list.filter(i => !bgIsHd(i))), hd: sort(list.filter(bgIsHd)) };
}
function bgHdCard(card, i) { // Kachel: Name ohne „ HD“ (passt sonst nicht), dafür ein HD-Abzeichen in der Ecke (wie der grüne Haken)
  const html = card(Object.assign({}, i, { name: String(i.name).replace(/ HD$/, '') }));
  return html.replace(/<\/(button|div)>\s*$/, '<span class="hdtag" title="HD · detailreiche Pixel-Art">HD</span></$1>');
}
function bgGridHtml(list, card, sorter) {
  const g = bgOrder(list, sorter);
  return g.classic.map(card).join('') + (g.classic.length && g.hd.length ? '<div class="bgsep" role="separator"><span>HD · detailreiche Pixel-Art</span></div>' : '') + g.hd.map(i => bgHdCard(card, i)).join('');
}
// Gratis-Hintergründe als Besitz-Objekt (für defaultState und die Migration bestehender Spielstände)
function bgPxFreeOwned() { const o = {}; BG_PX_SET.forEach(b => { if (b.free) o[b.id] = true; }); return o; }

// Zeichnen: Daten (Palette + Zeilen) → Canvas, einmal je Farbmodus gecacht (LCD-Paletten färben über C() um)
const BG_PX_ALPHA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const _bgPxCache = {};
function bgPxCanvas(id) {
  const key = id + (LCD_MODE && LCD_PAL ? '|' + LCD_PAL.join() : '');
  if (_bgPxCache[key]) return _bgPxCache[key];
  const d = BG_PX_DATA[id]; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  if (!d) { R(c, 0, 0, W, H, '#3a2a6a'); return _bgPxCache[key] = cv; }
  const pal = d.pal.split(',');
  d.rows.forEach((row, y) => { for (let x = 0; x < W; x++) { const hex = pal[BG_PX_ALPHA.indexOf(row[x])]; if (hex) { c.fillStyle = C(hex); c.fillRect(x, y, 1, 1); } } });
  return _bgPxCache[key] = cv;
}
BG_PX_SET.forEach(b => { BG_DRAW[b.id] = ctx => { ctx.imageSmoothingEnabled = false; ctx.drawImage(bgPxCanvas(b.id), 0, 0); }; });
