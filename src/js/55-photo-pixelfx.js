/* ================= PIXEL-STIL FÜR FOTOS (Tagebuch) =================
   Wandelt ein Foto in Pixelkunst um. Wird vom Tagebuch-Selfie (paintSelfie) und vom
   „Normalen Foto“ (diaryRawPhoto) genutzt. Auswahl merkt sich S.settings.photoFx. */
const PIXFX = [
  ['aus', 'Original', 0],
  ['pix', 'Pixel', 96],
  ['grob', 'Grob', 48],
  ['gb', 'Game Boy', 80],
  ['bunt', 'Bunt 90er', 64]
];
const GB_PAL = [[15, 56, 15], [48, 98, 48], [139, 172, 15], [155, 188, 15]];
const pixFxId = () => { const k = S.settings && S.settings.photoFx; return PIXFX.some(x => x[0] === k) ? k : 'aus'; };

// Farben je Stil anpassen (Bilddaten in place)
function pixFxColors(d, mode) {
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];
    if (mode === 'gb') {
      const l = (r * .299 + g * .587 + b * .114) / 255, c = GB_PAL[Math.min(3, Math.floor(Math.pow(l, 0.9) * 4))];
      r = c[0]; g = c[1]; b = c[2];
    } else if (mode === 'bunt') {
      const m = (r + g + b) / 3; r = m + (r - m) * 1.5; g = m + (g - m) * 1.5; b = m + (b - m) * 1.5; // satter
      const q = v => Math.max(0, Math.min(255, Math.round(Math.max(0, Math.min(255, v)) / 255 * 3) * 85));
      r = q(r); g = q(g); b = q(b);
    } else { // pix / grob: etwas weniger Farbstufen, wirkt wie Pixelart
      const q = v => Math.round(v / 255 * 6) * 42.5;
      r = q(r); g = q(g); b = q(b);
    }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
}

// src (Bild/Canvas) → kleines Pixel-Canvas. Ausschnitt: square=true schneidet quadratisch (Mitte), sonst bleibt das Seitenverhältnis.
function pixFxSmall(src, mode, square) {
  const def = PIXFX.find(x => x[0] === mode); if (!def || !def[2]) return null;
  const sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height; if (!sw || !sh) return null;
  let cx = 0, cy = 0, cw = sw, ch = sh;
  if (square) { const m = Math.min(sw, sh); cx = (sw - m) / 2; cy = (sh - m) / 2; cw = ch = m; }
  const n = def[2], w = cw >= ch ? n : Math.max(8, Math.round(n * cw / ch)), h = cw >= ch ? Math.max(8, Math.round(n * ch / cw)) : n;
  const sm = document.createElement('canvas'); sm.width = w; sm.height = h; const x = sm.getContext('2d', {willReadFrequently: true});
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, cx, cy, cw, ch, 0, 0, w, h);
  const id = x.getImageData(0, 0, w, h); pixFxColors(id.data, mode); x.putImageData(id, 0, 0);
  return sm;
}

// Fertiges, hochskaliertes Pixelbild (für das „Normale Foto“). Gibt null zurück bei „Original“.
function pixFxFull(src, mode, targetLong) {
  const sm = pixFxSmall(src, mode, false); if (!sm) return null;
  const k = Math.max(2, Math.round((targetLong || 960) / Math.max(sm.width, sm.height)));
  const out = document.createElement('canvas'); out.width = sm.width * k; out.height = sm.height * k;
  const x = out.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(sm, 0, 0, out.width, out.height);
  return out;
}

// Auswahl-Kacheln als HTML (id = Container-ID). Klick-Verhalten setzt pixFxBind.
function pixFxPicker(id) {
  const cur = pixFxId();
  return `<div class="pickgrid fxgrid" id="${id}">${PIXFX.map(([k, n]) => `<button type="button" data-fx="${k}" class="${cur === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
}
function pixFxBind(root, id, onPick) {
  const box = root.querySelector('#' + id); if (!box) return;
  box.querySelectorAll('[data-fx]').forEach(b => b.onclick = () => {
    S.settings.photoFx = b.dataset.fx; sfx('sel'); save();
    box.querySelectorAll('[data-fx]').forEach(x => x.classList.toggle('on', x === b));
    if (onPick) onPick(b.dataset.fx);
  });
}
