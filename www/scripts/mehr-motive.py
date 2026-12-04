# Erzeugt pro Mehr-Kachel ein kleines Pixel-Motiv (SVG als data-URL) aus ASCII-Zeichnungen.
import urllib.parse
M = {
 'settings': ["....##....", "..#.##.#..", ".########.", "..##..##..", "###....###", "###....###", "..##..##..", ".########.", "..#.##.#..", "....##...."],
 'ach': ["#........#", "##########", "#.######.#", "#.######.#", ".########.", "..######..", "....##....", "....##....", "...####...", "..######.."],
 'story': ["####.####.", "#..#.#..#.", "#.##.##.#.", "#..#.#..#.", "#.##.##.#.", "#..#.#..#.", "####.####.", "....#....."],
 'week': ["#.#.#.#.#.#.#", "#.#.#.#.#.#.#"],
 'mood': ["..##..##..", ".########.", "##########", "##########", ".########.", "..######..", "...####...", "....##...."],
 'notes': ["########", "#......#", "#.####.#", "#......#", "#.###..#", "#......#", "#.####.#", "########"],
 'album': ["...###....", "##########", "#........#", "#..####..#", "#.##..##.#", "#.##..##.#", "#..####..#", "##########"],
 'money': ["..####..", ".#....#.", "#..##..#", "#.#..#.#", "#..##..#", "#.#..#.#", ".#....#.", "..####.."],
 'outfit': ["##....##", "########", ".######.", ".######.", ".######.", ".######.", ".######."],
 'room': ["....##....", "...####...", "..######..", ".########.", "##########", ".#......#.", ".#.##.#.#.", ".#.##...#.", ".########."],
 'friends': [".##....##.", "####..####", ".##....##.", "..........", "####..####", "####..####"],
 'inv': ["..####..", ".#....#.", "########", "#......#", "#.####.#", "#......#", "########"],
 'hotel': ["##########", "#.#.#.#.##", "##########", "#.#.#.#.##", "##########", "#.#.##.#.#", "####..####"],
 'grave': ["..####..", ".######.", ".##..##.", ".#....#.", ".##..##.", ".######.", ".######.", "########"],
 'device': ["..######..", ".########.", "##......##", "##......##", "##......##", ".########.", ".#.#..#.#.", "..######.."],
 'profile': ["..####..", ".######.", "##.##.##", "########", "#.####.#", "##....##", ".######.", "..####.."],
 'help': [".######.", "##....##", "......##", "....###.", "...##...", "...##...", "........", "...##..."],
 'retro': ["##########", "#........#", "#.#......#", "#........#", "##########", "...####...", "##########", "#.#.#.#.##"],
 'firewall': ["####.####.", "..........", "##.####.##", "..........", "####.####.", "..........", "##.####.##"],
 'data': ["########.", "#.####.##", "#.####..#", "#.......#", "#.#####.#", "#.#...#.#", "#.#####.#", "#########"],
 'stats': ["........##", "........##", "....##..##", "....##..##", "##..##..##", "##..##..##", "##########"],
}
out = []
for k, rows in M.items():
    w, h = max(len(r) for r in rows), len(rows)
    rects = ''.join(f"<rect x='{x}' y='{y}' width='1' height='1'/>" for y, r in enumerate(rows) for x, c in enumerate(r) if c == '#')
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' shape-rendering='crispEdges' fill='%%COL%%'>{rects}</svg>"
    px = 4  # 4 CSS-Pixel je Motiv-Pixel
    out.append((k, svg, w * px, h * px))
css = ["/* v3.257 Reiter „Mehr“ (Andi: „in Details steckt die Liebe“): jede Kachel bekommt ein eigenes Pixel-Motiv rechts unten",
       "   (Zahnrad bei Einstellungen statt Strahlenkranz, Pokal bei Erfolgen …), alle Kacheln gleich hoch. Erzeugt aus ASCII-Zeichnungen. */",
       ".morepanel .menu{grid-auto-rows:1fr}",
       ".morepanel .menu button.mt{height:88px;min-height:88px;align-items:center;background:#fff!important}",
       ".morepanel .menu button.mt .mtx b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
       ".morepanel .menu button.mt .mtx small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
       ".morepanel .menu button.mt .mtx{padding-right:4px}", ".morepanel .menu button.mt .mtx b{hyphens:none;-webkit-hyphens:none;overflow-wrap:normal;word-break:normal}", ".morepanel .menu button.mt{overflow:hidden}"]
for k, svg, w, h in out:
    # Farbe: Kachelfarbe gemischt – data-URL kann keine CSS-Variable lesen, deshalb Maske + Hintergrundfarbe
    url = "url(\"data:image/svg+xml," + urllib.parse.quote(svg.replace('%%COL%%', '#000'), safe="/:=' <>") + "\")"
    css.append(f".morepanel .menu button.mt-{k}::after{{content:'';position:absolute;right:-3px;bottom:-3px;width:{w}px;height:{h}px;background:var(--mc);opacity:.2;transform:none;border:0;box-shadow:none;-webkit-mask:{url} center/contain no-repeat;mask:{url} center/contain no-repeat;pointer-events:none;z-index:0;image-rendering:pixelated}}")
open(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', 'src', 'css', '74-mehr-kacheln.css'), 'w').write('\n'.join(css) + '\n')
print(len(out), 'Motive')
