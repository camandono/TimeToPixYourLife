import * as THREE from 'three';

// Pixel-Renderer für das PXY-Display.
// Die Szene wird in eine kleine Zeichenfläche gerendert (Standard 240 × 136 = genau ½ Display), dann in EINEM Schritt:
// ACES-Tonung → sRGB → Farbsättigung → Posterize auf wenige Stufen → geordnetes 4×4-Dithering (Bayer) → Pixel-Vignette.
// Das Ergebnis landet 1:1 auf der Leinwand; die PXY zieht sie per CSS ganzzahlig auf (image-rendering: pixelated).
// Wenig Pixel = Retro-Look UND wenig Last (Akku, Wärme). Keine Kantenglättung, kein Bloom.

export type PixelMode = 'pixel' | 'fein';
export const PIXEL_RES: Record<PixelMode, [number, number]> = { pixel: [240, 136], fein: [480, 272] };

const RetroShader = {
  uniforms: {
    tScene: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2(240, 136) },
    uLevels: { value: 7 },
    uSat: { value: 1.25 },
    uExposure: { value: 1.0 },
    uFlash: { value: 0 },
    uSpeed: { value: 0 },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tScene;
    uniform vec2 uRes;
    uniform float uLevels, uSat, uExposure, uFlash, uSpeed, uTime;
    varying vec2 vUv;
    vec3 aces(vec3 x) { x *= uExposure; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    float bayer(vec2 p) {
      vec2 q = mod(floor(p), 4.0);
      int i = int(q.x + q.y * 4.0);
      int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
      return (float(m[i]) + 0.5) / 16.0 - 0.5;
    }
    void main() {
      vec2 px = floor(vUv * uRes);
      vec2 uv = (px + 0.5) / uRes;
      vec2 d = uv - vec2(0.5, 0.55);
      // Tempo: Streifen nach außen (in Pixelschritten)
      float s = uSpeed * 0.035 * smoothstep(0.2, 0.75, length(d));
      vec3 col = texture2D(tScene, uv).rgb;
      if (s > 0.001) { col = (col + texture2D(tScene, uv - d * s).rgb + texture2D(tScene, uv - d * s * 2.0).rgb) / 3.0; }
      col = toSRGB(aces(col));
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = clamp(mix(vec3(l), col, uSat), 0.0, 1.0);
      col = floor(col * uLevels + 0.5 + bayer(px) * 0.6) / uLevels;
      float v = smoothstep(0.98, 0.45, length(d * vec2(1.0, 1.3)));
      col *= mix(0.72, 1.0, v);
      col = mix(col, vec3(1.0), uFlash);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`,
};

export class PxyRenderer {
  renderer: THREE.WebGLRenderer;
  canvas: HTMLCanvasElement;
  private rt: THREE.WebGLRenderTarget;
  private quad: THREE.Mesh;
  private postScene = new THREE.Scene();
  private postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private mat: THREE.ShaderMaterial;
  mode: PixelMode = 'pixel';
  /** Für Partikel-Größen (Bildschirmhöhe in Pixeln). */
  height = 136;
  shadowSize = 1024;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'pxr-canvas';
    Object.assign(this.canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', imageRendering: 'pixelated', display: 'block' });
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: 'default', stencil: false, alpha: false });
    const r = this.renderer;
    r.setPixelRatio(1);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.BasicShadowMap; // harte Schatten passen zum Pixel-Look und sind billig
    r.outputColorSpace = THREE.LinearSRGBColorSpace; // Umrechnung macht der Retro-Shader
    this.rt = new THREE.WebGLRenderTarget(240, 136, { type: THREE.HalfFloatType, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, depthBuffer: true });
    this.mat = new THREE.ShaderMaterial({ ...RetroShader, uniforms: THREE.UniformsUtils.clone(RetroShader.uniforms), depthTest: false, depthWrite: false });
    this.mat.uniforms.tScene.value = this.rt.texture;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    this.quad.frustumCulled = false;
    this.postScene.add(this.quad);
    this.setMode('pixel');
  }

  setMode(m: PixelMode) {
    this.mode = m;
    const [w, h] = PIXEL_RES[m];
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.rt.setSize(w, h);
    this.mat.uniforms.uRes.value.set(w, h);
    this.mat.uniforms.uLevels.value = m === 'pixel' ? 10 : 16;
  }

  setSpeedFx(speed01: number) {
    this.mat.uniforms.uSpeed.value = speed01;
  }
  flash(v: number) {
    this.mat.uniforms.uFlash.value = v;
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera, dt: number) {
    const [w, h] = PIXEL_RES[this.mode];
    if (camera.aspect !== w / h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    this.mat.uniforms.uTime.value += dt;
    const r = this.renderer;
    r.setRenderTarget(this.rt);
    r.render(scene, camera);
    r.setRenderTarget(null);
    r.render(this.postScene, this.postCam);
  }

  dispose() {
    this.rt.dispose();
    this.mat.dispose();
    this.quad.geometry.dispose();
    this.renderer.dispose();
    try {
      this.renderer.forceContextLoss();
    } catch {
      /* egal */
    }
    this.canvas.remove();
  }
}
