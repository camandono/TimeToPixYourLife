#!/usr/bin/env python3
"""
Pixel You – Hintergrund-Import (Pixel-Art-Set, v3.155)

Liest die Original-PNGs aus assets-src/backgrounds/ (1280x1024, 5:4) und schreibt
src/js/25-bg-pixelart-data.js (ein indizierter 80x64-Pixelblock je Hintergrund).

  pip install pillow
  python3 scripts/import-backgrounds.py          # danach: node scripts/build.js

Ablauf je Bild: Flächen-Mittelwert (BOX) auf 80x64 -> per Octree auf PAL_SIZE Farben quantisiert
(ohne Dithering). Octree statt Median-Cut, weil es kleine, kräftige Farbtupfer (Koralle, Pilz, Blumen) behält.
Neue Bilder: PNG in assets-src/backgrounds/ legen, in SET unten eintragen (Dateiname -> ID),
danach Metadaten (Name, Preis, free, Szene) in src/js/26-bg-pixelart.js ergänzen.
"""
import os, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(ROOT, 'assets-src', 'backgrounds')
OUT = os.path.join(ROOT, 'src', 'js', '25-bg-pixelart-data.js')
W, H, PAL_SIZE = 80, 64, 62
ALPHA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'  # 1 Zeichen je Palettenindex (max. 62 Farben)

# Dateiname (ohne .png) -> Hintergrund-ID. Reihenfolge = Reihenfolge in der Datei.
SET = [
    ('01_sonnige_wiese', 'bg_px_sonnige_wiese'),
    ('02_mondnacht', 'bg_px_mondnacht'),
    ('03_tropischer_strand', 'bg_px_tropischer_strand'),
    ('04_goldener_herbst', 'bg_px_goldener_herbst'),
    ('05_schneelandschaft', 'bg_px_schneelandschaft'),
    ('06_weltraum', 'bg_px_weltraum'),
    ('07_windmuehlenhuegel', 'bg_px_windmuehlenhuegel'),
    ('08_waldlichtung', 'bg_px_waldlichtung'),
    ('09_bauernhof', 'bg_px_bauernhof'),
    ('10_unterwasserwelt', 'bg_px_unterwasserwelt'),
    ('11_regenbogenhimmel', 'bg_px_regenbogenhimmel'),
    ('12_felsige_huegel', 'bg_px_felsige_huegel'),
    ('13_kirschblueten_garten', 'bg_px_kirschblueten_garten'),
    ('14_geisterstunde', 'bg_px_geisterstunde'),
    ('15_wuestenlandschaft', 'bg_px_wuestenlandschaft'),
    ('16_blumenzaun', 'bg_px_blumenzaun'),
]

def convert(path):
    im = Image.open(path).convert('RGB').resize((W, H), Image.BOX)
    q = im.quantize(colors=PAL_SIZE, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    pal = q.getpalette()[:PAL_SIZE * 3]
    raw = q.tobytes()
    used = sorted(set(raw))
    remap = {old: i for i, old in enumerate(used)}
    colors = ['#%02x%02x%02x' % tuple(pal[o * 3:o * 3 + 3]) for o in used]
    px = list(raw)
    rows = [''.join(ALPHA[remap[px[y * W + x]]] for x in range(W)) for y in range(H)]
    return colors, rows

def main():
    out = ['/* GENERIERT von scripts/import-backgrounds.py – nicht von Hand ändern!\n'
           ' * Pixel-Art-Hintergrund-Set (v3.155): je Hintergrund eine Palette (pal) und 64 Zeilen à 80 Zeichen (rows).\n'
           ' * Zeichen = Palettenindex ("0-9a-zA-Z"). Metadaten/Szenenbeschreibung: 26-bg-pixelart.js */\n'
           'const BG_PX_DATA = {\n']
    for name, bid in SET:
        p = os.path.join(SRC, name + '.png')
        if not os.path.exists(p):
            sys.exit('Fehlt: ' + p)
        colors, rows = convert(p)
        out.append("  %s: {pal: '%s',\n    rows: [\n%s\n    ]},\n" % (bid, ','.join(colors), ',\n'.join("      '%s'" % r for r in rows)))
        print('✔', bid, len(colors), 'Farben')
    out.append('};\n')
    with open(OUT, 'w', encoding='utf8') as f:
        f.write(''.join(out))
    print('→', os.path.relpath(OUT, ROOT), '%d KB' % (os.path.getsize(OUT) // 1024))

main()
