import * as THREE from 'three';
import { fbm, rng, valueNoise } from '../core/math';

// Alle Texturen entstehen zur Laufzeit auf einem Canvas (Pixel-Schrift „Press Start 2P“ kommt aus der App).

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  return { c, ctx };
}

function toTexture(c: HTMLCanvasElement, opts: { repeat?: boolean; srgb?: boolean; aniso?: number } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  t.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = opts.aniso ?? 8;
  t.needsUpdate = true;
  return t;
}

/** Converts a height field (0..1) into a tangent-space normal map. */
function heightToNormal(height: Float32Array, w: number, h: number, strength: number) {
  const { c, ctx } = canvas(w, h);
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = height[y * w + ((x - 1 + w) % w)];
      const r = height[y * w + ((x + 1) % w)];
      const u = height[((y - 1 + h) % h) * w + x];
      const d = height[((y + 1) % h) * w + x];
      let nx = (l - r) * strength;
      let ny = (u - d) * strength;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;
      const i = (y * w + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255;
      img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return toTexture(c, { repeat: true, srgb: false });
}

const cache = new Map<string, unknown>();
function cached<T>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

export interface PBRSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

/** Fine-grained race asphalt with aggregate speckles, tileable. */
export function asphalt(): PBRSet {
  return cached('asphalt', () => {
    const S = 512;
    const { c, ctx } = canvas(S, S);
    const rough = canvas(S, S);
    const img = ctx.createImageData(S, S);
    const rimg = rough.ctx.createImageData(S, S);
    const height = new Float32Array(S * S);
    const rand = rng(1337);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        // tileable noise via wrapping coordinates on a torus-like sampling
        const nx = x / S;
        const ny = y / S;
        const n1 = tileNoise(nx, ny, 8);
        const n2 = tileNoise(nx, ny, 32);
        const n3 = tileNoise(nx, ny, 96);
        const speck = rand();
        let v = 0.2 + n1 * 0.05 + n2 * 0.05 + n3 * 0.08;
        let hgt = n3 * 0.5 + n2 * 0.3;
        if (speck > 0.93) {
          v += 0.12 * rand();
          hgt += 0.5;
        } else if (speck < 0.05) {
          v -= 0.07;
          hgt -= 0.3;
        }
        const i = (y * S + x) * 4;
        // Sternen-Asphalt: tiefes Violett mit funkelnden Splittern (Türkis, Rosa, Gold)
        const g = Math.max(0, Math.min(1, v * 1.35));
        img.data[i] = g * 255 * 0.62;
        img.data[i + 1] = g * 255 * 0.4;
        img.data[i + 2] = g * 255 * 1.05;
        img.data[i + 3] = 255;
        if (speck > 0.996) {
          const pal = [[120, 255, 240], [255, 140, 220], [255, 230, 120]][Math.floor(rand() * 3)];
          img.data[i] = pal[0];
          img.data[i + 1] = pal[1];
          img.data[i + 2] = pal[2];
        }
        height[y * S + x] = hgt;
        const r = 0.78 + (speck > 0.93 ? -0.25 : 0) + n2 * 0.1;
        rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = Math.min(255, r * 255);
        rimg.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    rough.ctx.putImageData(rimg, 0, 0);
    return {
      map: toTexture(c, { repeat: true }),
      normalMap: heightToNormal(height, S, S, 2.2),
      roughnessMap: toTexture(rough.c, { repeat: true, srgb: false }),
    };
  });
}

function tileNoise(x: number, y: number, period: number) {
  // Bilinear blend of 4 shifted samples to make value noise tile at `period`.
  const a = valueNoise(x * period, y * period);
  const b = valueNoise((x - 1) * period, y * period);
  const c = valueNoise(x * period, (y - 1) * period);
  const d = valueNoise((x - 1) * period, (y - 1) * period);
  return a * (1 - x) * (1 - y) + b * x * (1 - y) + c * (1 - x) * y + d * x * y;
}

/** Tileable grass detail — multiplied with terrain vertex colours. */
export function grassDetail(): THREE.Texture {
  return cached('grass', () => {
    const S = 512;
    const { c, ctx } = canvas(S, S);
    const img = ctx.createImageData(S, S);
    const rand = rng(99);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const nx = x / S;
        const ny = y / S;
        const n = tileNoise(nx, ny, 16) * 0.5 + tileNoise(nx, ny, 64) * 0.5;
        const blade = rand();
        let v = 0.78 + n * 0.3 + (blade - 0.5) * 0.22;
        const i = (y * S + x) * 4;
        v = Math.max(0, Math.min(1.2, v));
        img.data[i] = Math.min(255, v * 205);
        img.data[i + 1] = Math.min(255, v * 225);
        img.data[i + 2] = Math.min(255, v * 190);
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return toTexture(c, { repeat: true });
  });
}


/** Red/white kerb stripes; v runs along the track. */
export function kerb(): THREE.Texture {
  return cached('kerb', () => {
    // Regenbogen-Randstein: sechs Farbfelder entlang der Strecke
    const { c, ctx } = canvas(64, 256);
    ['#ff4d6d', '#ff9f3f', '#ffe14f', '#58d26b', '#5ce1e6', '#9b6bff'].forEach((col, k) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, (k * 256) / 6, 64, 256 / 6 + 1);
    });
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, 0, 10, 256);
    // grime
    const img = ctx.getImageData(0, 0, 64, 256);
    const rand = rng(5);
    for (let i = 0; i < img.data.length; i += 4) {
      const k = 0.88 + rand() * 0.12;
      img.data[i] *= k;
      img.data[i + 1] *= k;
      img.data[i + 2] *= k;
    }
    ctx.putImageData(img, 0, 0);
    return toTexture(c, { repeat: true });
  });
}

export function checker(cols = 12, rows = 2): THREE.Texture {
  return cached(`checker${cols}x${rows}`, () => {
    const cw = 32;
    const { c, ctx } = canvas(cols * cw, rows * cw);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#111' : '#f5f5f5';
        ctx.fillRect(x * cw, y * cw, cw, cw);
      }
    const t = toTexture(c);
    t.magFilter = THREE.NearestFilter;
    return t;
  });
}




export function banner(text: string, bg: string, fg: string, accent?: string, w = 1024, h = 128): THREE.Texture {
  return cached(`banner:${text}:${bg}:${fg}:${accent}:${w}`, () => {
    const { c, ctx } = canvas(w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (accent) {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(h * 0.9, 0);
      ctx.lineTo(h * 0.55, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0);
      ctx.lineTo(w - h * 0.55, 0);
      ctx.lineTo(w - h * 0.9, h);
      ctx.lineTo(w, h);
      ctx.fill();
    }
    ctx.fillStyle = fg;
    ctx.font = `${Math.round(h * 0.42)}px "Press Start 2P", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + h * 0.04);
    return toTexture(c);
  });
}

/** Soft round particle sprite. */
export function softDot(): THREE.Texture {
  return cached('softdot', () => {
    const S = 64;
    const { c, ctx } = canvas(S, S);
    const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.4, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    return toTexture(c);
  });
}

/** Wispy smoke puff sprite. */
export function smokePuff(): THREE.Texture {
  return cached('smoke', () => {
    const S = 128;
    const { c, ctx } = canvas(S, S);
    const img = ctx.createImageData(S, S);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const dx = x / S - 0.5;
        const dy = y / S - 0.5;
        const r = Math.hypot(dx, dy) * 2;
        const n = fbm(x / 22, y / 22, 4);
        const a = Math.max(0, 1 - r) ** 1.6 * (0.55 + n * 0.9);
        const i = (y * S + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = Math.min(255, a * 255);
      }
    ctx.putImageData(img, 0, 0);
    return toTexture(c);
  });
}

/** Chain-link catch fence (alpha tested). */
export function fence(): THREE.Texture {
  return cached('fence', () => {
    const S = 128;
    const { c, ctx } = canvas(S, S);
    ctx.clearRect(0, 0, S, S);
    ctx.strokeStyle = 'rgba(200,205,210,1)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(S, S);
    ctx.moveTo(S, 0);
    ctx.lineTo(0, S);
    ctx.stroke();
    const t = toTexture(c, { repeat: true });
    return t;
  });
}

/** Soft dark band used for the rubbered-in racing line. */
export function rubberBand(): THREE.Texture {
  return cached('rubber', () => {
    const W = 64;
    const H = 256;
    const { c, ctx } = canvas(W, H);
    const img = ctx.createImageData(W, H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const u = x / (W - 1);
        const edge = Math.sin(u * Math.PI) ** 1.5;
        const n = valueNoise(x / 6, y / 10) * 0.5 + valueNoise(x / 2, y / 3) * 0.5;
        const a = edge * (0.55 + n * 0.45);
        const i = (y * W + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 10;
        img.data[i + 3] = a * 255;
      }
    ctx.putImageData(img, 0, 0);
    return toTexture(c, { repeat: true });
  });
}




/** Aufgemalte Schrift auf der Strecke (z. B. „PIXELMON“). */
export function paintedText(text: string, w = 512, h = 128): THREE.Texture {
  return cached(`paint:${text}:${w}x${h}`, () => {
    const { c, ctx } = canvas(w, h);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,240,255,0.92)';
    ctx.font = `${Math.round(h * 0.5)}px "Press Start 2P", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2);
    return toTexture(c);
  });
}
