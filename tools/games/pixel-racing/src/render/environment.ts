import * as THREE from 'three';
import type { TimeOfDay } from '../core/settings';

// Fantasiehimmel des Pixelmon-Universums: eigener Shader statt Physik-Himmel.
// Farbverlauf, zwei Monde, funkelnde Sterne, Polarlicht-Bänder und ein Planetenring.
// Daraus wird eine Umgebungs-Lichtkarte gebacken; eine „Mondsonne“ wirft die Schatten.

interface Mood {
  name: string;
  top: number;
  mid: number;
  low: number;
  aurora: number; // Stärke 0..1
  auroraA: number;
  auroraB: number;
  stars: number; // Sichtbarkeit 0..1
  elevation: number;
  azimuth: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  fog: number;
  fogDensity: number;
  exposure: number;
}

/** Die vier Tageszeiten heißen im Spiel anders (siehe pxy-main.ts), die Schlüssel bleiben für die Einstellungen gleich. */
const MOODS: Record<TimeOfDay, Mood> = {
  morning: { name: 'Bonbon-Morgen', top: 0x5b7bff, mid: 0xff9ad5, low: 0xffe3a8, aurora: 0.25, auroraA: 0x7dffd8, auroraB: 0xffb2f0, stars: 0.25, elevation: 22, azimuth: 70, sunColor: 0xffe0f0, sunIntensity: 2.6, hemiSky: 0xffc8ef, hemiGround: 0x6a4fa8, hemiIntensity: 0.9, fog: 0xffbfe6, fogDensity: 0.00088, exposure: 0.95 },
  noon: { name: 'Zauberhimmel', top: 0x2f6bff, mid: 0x6fe6ff, low: 0xd8fff4, aurora: 0.15, auroraA: 0xfff07a, auroraB: 0xff7ad9, stars: 0.08, elevation: 58, azimuth: 20, sunColor: 0xfff6e0, sunIntensity: 2.9, hemiSky: 0xbff3ff, hemiGround: 0x5a7a3a, hemiIntensity: 0.95, fog: 0xbaf2ff, fogDensity: 0.00066, exposure: 0.9 },
  afternoon: { name: 'Sternendämmerung', top: 0x160a4a, mid: 0x7a3cff, low: 0xff7ac8, aurora: 0.9, auroraA: 0x45ffc0, auroraB: 0xc77dff, stars: 0.85, elevation: 34, azimuth: 322, sunColor: 0xffd2f4, sunIntensity: 2.4, hemiSky: 0xb69bff, hemiGround: 0x3a1f6a, hemiIntensity: 1.1, fog: 0x8f5ad8, fogDensity: 0.00083, exposure: 1.0 },
  golden: { name: 'Glutnacht', top: 0x0a0624, mid: 0x5a1a7a, low: 0xff8a3d, aurora: 0.7, auroraA: 0xff5ca8, auroraB: 0xffd23f, stars: 1, elevation: 12, azimuth: 250, sunColor: 0xffa860, sunIntensity: 2.2, hemiSky: 0x8a6bdf, hemiGround: 0x3a1a2a, hemiIntensity: 1.0, fog: 0x6a2a6a, fogDensity: 0.00099, exposure: 1.05 },
};
export const moodName = (t: TimeOfDay) => MOODS[t].name;

const SKY_VS = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const SKY_FS = /* glsl */ `
uniform vec3 uTop, uMid, uLow, uAurA, uAurB, uSun;
uniform float uTime, uAurora, uStars;
varying vec3 vDir;
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
vec3 moon(vec3 d, vec3 c, float r, vec3 col, vec3 dark) {
  float a = acos(clamp(dot(d, c), -1.0, 1.0));
  float disc = smoothstep(r, r * 0.92, a);
  vec3 cc = cross(c, vec3(0, 1, 0)); float crater = n2((d.xz + d.y) * 60.0);
  vec3 body = mix(col, dark, 0.25 + 0.35 * crater);
  float glow = exp(-a * 9.0) * 0.6;
  return body * disc + col * glow;
}
void main() {
  vec3 d = normalize(vDir);
  float y = d.y;
  vec3 c = y > 0.0 ? mix(uMid, uTop, pow(smoothstep(0.0, 0.75, y), 0.8)) : mix(uMid, uLow, smoothstep(0.0, -0.25, y));
  c = mix(c, uLow, exp(-abs(y) * 9.0) * 0.6);
  // Sterne (in Zellen, funkeln)
  vec2 sp = vec2(atan(d.z, d.x) * 60.0, asin(clamp(y, -1.0, 1.0)) * 60.0);
  vec2 cell = floor(sp); float hs = h21(cell);
  float star = step(0.965, hs) * smoothstep(0.32, 0.0, length(fract(sp) - 0.5));
  star *= 0.55 + 0.45 * sin(uTime * (1.5 + hs * 4.0) + hs * 40.0);
  c += vec3(1.0, 0.95, 1.0) * star * uStars * smoothstep(0.02, 0.25, y);
  // Polarlicht: wehende Vorhänge
  float az = atan(d.z, d.x);
  float band = sin(az * 3.0 + uTime * 0.12 + n2(vec2(az * 4.0, uTime * 0.05)) * 2.5);
  float curtain = smoothstep(0.12, 0.3, y) * smoothstep(0.75, 0.35, y) * (0.5 + 0.5 * band);
  float rays = n2(vec2(az * 40.0, uTime * 0.3)) * 0.6 + 0.4;
  c += mix(uAurA, uAurB, 0.5 + 0.5 * sin(az * 2.0 + uTime * 0.2)) * curtain * rays * uAurora * 0.55;
  // Monde: großer rosa Mond bei der Sonne, kleiner türkiser gegenüber
  c += moon(d, normalize(uSun + vec3(0.0, 0.25, 0.0)), 0.13, vec3(1.0, 0.8, 0.95), vec3(0.75, 0.45, 0.8));
  c += moon(d, normalize(vec3(-uSun.x, 0.35, -uSun.z)), 0.06, vec3(0.6, 1.0, 0.95), vec3(0.3, 0.6, 0.7));
  // Planetenring (schräges Band)
  float ring = abs(dot(d, normalize(vec3(0.25, 1.0, 0.6))));
  c += vec3(1.0, 0.85, 0.6) * smoothstep(0.03, 0.0, abs(ring - 0.42)) * 0.25 * smoothstep(-0.05, 0.1, y);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

function skyMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VS,
    fragmentShader: SKY_FS,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color() },
      uMid: { value: new THREE.Color() },
      uLow: { value: new THREE.Color() },
      uAurA: { value: new THREE.Color() },
      uAurB: { value: new THREE.Color() },
      uSun: { value: new THREE.Vector3(0, 1, 0) },
      uTime: { value: 0 },
      uAurora: { value: 0 },
      uStars: { value: 0 },
    },
  });
}

export class Environment {
  sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), skyMaterial());
  sun = new THREE.DirectionalLight(0xffffff, 3);
  hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.5);
  sunDir = new THREE.Vector3();
  fog = new THREE.FogExp2(0xcccccc, 0.001);
  preset!: Mood;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private shadowSize = 2048;

  constructor(private renderer: THREE.WebGLRenderer, private scene: THREE.Scene) {
    this.sky.scale.setScalar(5000);
    this.sky.name = 'sky';
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -1;
    scene.add(this.sky);
    this.sun.castShadow = true;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.035;
    const cam = this.sun.shadow.camera;
    cam.left = -36;
    cam.right = 36;
    cam.top = 36;
    cam.bottom = -36;
    cam.near = 1;
    cam.far = 260;
    scene.add(this.sun, this.sun.target, this.hemi);
    scene.fog = this.fog;
    this.pmrem = new THREE.PMREMGenerator(renderer);
  }

  setShadowQuality(size: number) {
    if (size === this.shadowSize && this.sun.shadow.map) return;
    this.shadowSize = size;
    this.sun.shadow.mapSize.set(size, size);
    this.sun.shadow.map?.dispose();
    this.sun.shadow.map = null as unknown as THREE.WebGLRenderTarget;
  }

  apply(tod: TimeOfDay) {
    const p = MOODS[tod] || MOODS.afternoon;
    this.preset = p;
    const phi = THREE.MathUtils.degToRad(90 - p.elevation);
    const theta = THREE.MathUtils.degToRad(p.azimuth);
    this.sunDir.setFromSphericalCoords(1, phi, theta);
    const u = (this.sky.material as THREE.ShaderMaterial).uniforms;
    u.uTop.value.setHex(p.top);
    u.uMid.value.setHex(p.mid);
    u.uLow.value.setHex(p.low);
    u.uAurA.value.setHex(p.auroraA);
    u.uAurB.value.setHex(p.auroraB);
    u.uAurora.value = p.aurora;
    u.uStars.value = p.stars;
    u.uSun.value.copy(this.sunDir);
    this.sun.color.setHex(p.sunColor);
    this.sun.intensity = p.sunIntensity;
    this.hemi.color.setHex(p.hemiSky);
    this.hemi.groundColor.setHex(p.hemiGround);
    this.hemi.intensity = p.hemiIntensity;
    this.fog.color.setHex(p.fog);
    this.fog.density = p.fogDensity;
    this.renderer.toneMappingExposure = p.exposure;
    this.bakeEnvironment();
  }

  /** Der Himmel allein als Lichtquelle für glänzende Flächen (Kristalle, Karts). */
  bakeEnvironment() {
    const envScene = new THREE.Scene();
    const sky2 = new THREE.Mesh(this.sky.geometry, (this.sky.material as THREE.ShaderMaterial).clone());
    sky2.scale.setScalar(100);
    envScene.add(sky2);
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(90, 24).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(this.preset.hemiGround).multiplyScalar(0.7) }),
    );
    ground.position.y = -2;
    envScene.add(ground);
    this.envRT?.dispose();
    this.envRT = this.pmrem.fromScene(envScene, 0.03, 0.1, 400);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.8;
    (sky2.material as THREE.Material).dispose();
    ground.geometry.dispose();
  }

  /** Schattenausschnitt folgt dem Geschehen (auf Texel gerastet, damit nichts flimmert). */
  follow(focus: THREE.Vector3) {
    const d = 120;
    const cam = this.sun.shadow.camera;
    const texel = (cam.right - cam.left) / this.shadowSize;
    const lightDir = this.sunDir;
    const up = Math.abs(lightDir.y) > 0.99 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(up, lightDir).normalize();
    const up2 = new THREE.Vector3().crossVectors(lightDir, right).normalize();
    const a = Math.round(focus.dot(right) / texel) * texel;
    const b = Math.round(focus.dot(up2) / texel) * texel;
    const c = focus.dot(lightDir);
    const snapped = right.multiplyScalar(a).add(up2.multiplyScalar(b)).add(lightDir.clone().multiplyScalar(c));
    this.sun.target.position.copy(snapped);
    this.sun.position.copy(snapped).addScaledVector(this.sunDir, d);
    this.sun.target.updateMatrixWorld();
    this.sky.position.set(focus.x, 0, focus.z);
  }

  update(time: number) {
    (this.sky.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
  }
}
