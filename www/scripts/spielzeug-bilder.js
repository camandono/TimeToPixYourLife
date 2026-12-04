#!/usr/bin/env node
/* Erzeugt src/js/65-welt-spielzeug-art.js aus assets/toys/*.svg (v3.257, Spielzeug-Grafiken von Andi).
   Die SVGs werden leicht verdichtet und als data-URL eingebettet (keine Netzwerk-Zugriffe, offline). Aufruf: node scripts/spielzeug-bilder.js */
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'assets', 'toys'), out = path.join(__dirname, '..', 'src', 'js', '65-welt-spielzeug-art.js');
const man = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const L = man.map(m => {
  if (!m.svg) { /* v3.257: Bild-Vorlage als PNG (z. B. Fußball von Andi) – klein vorskaliert, als base64 eingebettet */
    const b = fs.readFileSync(path.join(dir, m.png)); if (b.length > 60000) throw new Error('PNG zu groß: ' + m.png);
    return `  ${JSON.stringify(m.id)}: ${JSON.stringify('data:image/png;base64,' + b.toString('base64'))}`;
  }
  let s = fs.readFileSync(path.join(dir, m.svg), 'utf8');
  if (/<script|onload=|foreignObject|href="http/i.test(s)) throw new Error('Unsicheres SVG: ' + m.svg);
  s = s.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
  return `  ${JSON.stringify(m.id)}: ${JSON.stringify('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%22/g, "'"))}`;
});
const fxDir = path.join(__dirname, '..', 'assets', 'fx');   // v3.258: Effekt-Grafiken (z. B. Fallschirm) – kleine PNGs
const FX = fs.existsSync(fxDir) ? fs.readdirSync(fxDir).filter(f => /\.png$/.test(f)).sort().map(f => { const b = fs.readFileSync(path.join(fxDir, f)); if (b.length > 60000) throw new Error('PNG zu groß: ' + f); return `  ${JSON.stringify(f.replace(/\.png$/, ''))}: ${JSON.stringify('data:image/png;base64,' + b.toString('base64'))}`; }) : [];
fs.writeFileSync(out, `/* ================= SPIELZEUG-GRAFIKEN DRAUSSEN (v3.257) =================
   Erzeugt von scripts/spielzeug-bilder.js aus assets/toys/*.svg – NICHT von Hand bearbeiten.
   Genutzt von otRealDraw (65-welt-spielzeug.js): gefangenes Spielzeug draußen wird mit diesen Bildern gezeichnet
   (außer es ist umgefärbt – dann bleibt die gezeichnete Fassung, damit die Wunschfarbe stimmt). */
const OT_ART = {
${L.join(',\n')}
};
/* Effekt-Grafiken aus assets/fx (v3.258): fallschirm = Galaxie-Schirm von Andi (Leinen zeichnet walkSpringChuteDraw selbst) */
const FX_ART = {
${FX.join(',\n')}
};
`);
console.log(man.length + ' Grafiken, ' + Math.round(fs.statSync(out).size / 1024) + ' KB');
