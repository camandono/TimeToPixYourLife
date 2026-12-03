import * as THREE from 'three';
import { buildAnimalDriver, createAsset, DriverType } from '../world/assetLibrary';
import { bake } from '../world/bake';
import { clamp } from '../core/math';
import { DIM } from './kartSpecs';

// Kostüm-Karts des Pixelmon-Universums.
// Kart und Tierkostüm kommen aus der Asset-Bibliothek; das Kostüm hat vorne eine RUNDE ÖFFNUNG,
// aus der das Gesicht des Pixelmon schaut (dein Pixelmonster bzw. die Gegner/Bosse aus der App).
// Für flüssige Bilder wird alles Einfarbige zu wenigen Meshes verschmolzen (bake.ts).

export interface KartLivery {
  name: string;
  code: string;
  number: number;
  accent: number;
  accent2: number;
  helmet: string;
  helmet2: string;
  /** Asset-Bibliothek: Kart-Bauart (kart-*) und Tierkostüm. */
  kart: string;
  animal: DriverType;
  /** Gesicht für die Kostüm-Öffnung (Pixel-Bild); null = gezeichnetes Ersatzgesicht. */
  face?: (size: number) => HTMLCanvasElement | null;
  boss?: boolean;
}

/** Ersatz-Fahrerfeld, wenn die App keine Gegner liefert (Namen im Pixelmon-Stil). */
export const LIVERIES: KartLivery[] = [
  { name: 'Pixelmonster', code: 'DU', number: 1, accent: 0xff5ca8, accent2: 0x1a1030, helmet: '#ff5ca8', helmet2: '#1a1030', kart: 'kart-rainbow-glider', animal: 'fox' },
  { name: 'Glutzahn', code: 'GLU', number: 7, accent: 0xff8a3d, accent2: 0x2b1200, helmet: '#ff8a3d', helmet2: '#ffe14f', kart: 'kart-spore-fox', animal: 'fox' },
  { name: 'Blubbqualle', code: 'BLU', number: 22, accent: 0x5ce1e6, accent2: 0x0a2a40, helmet: '#5ce1e6', helmet2: '#ffffff', kart: 'kart-star-otter', animal: 'otter' },
  { name: 'Sporio', code: 'SPO', number: 11, accent: 0x58d26b, accent2: 0x0b3b25, helmet: '#58d26b', helmet2: '#ff5ca8', kart: 'kart-moss-badger', animal: 'badger' },
  { name: 'Kristallo', code: 'KRI', number: 4, accent: 0x9ffcff, accent2: 0x1c0836, helmet: '#9ffcff', helmet2: '#9b6bff', kart: 'kart-crystal-stag', animal: 'stag' },
  { name: 'Wattewolke', code: 'WAT', number: 31, accent: 0xffc8ef, accent2: 0x3a0a1f, helmet: '#ffc8ef', helmet2: '#ffffff', kart: 'kart-cotton-lamb', animal: 'lamb' },
  { name: 'Mondbrumm', code: 'MON', number: 16, accent: 0x9b6bff, accent2: 0x1a1030, helmet: '#9b6bff', helmet2: '#ffe14f', kart: 'kart-moon-bear', animal: 'bear' },
  { name: 'Zapplix', code: 'ZAP', number: 9, accent: 0xffe14f, accent2: 0x111111, helmet: '#ffe14f', helmet2: '#111111', kart: 'kart-pixel-bug', animal: 'mouse' },
];

/** Weitere Bauarten/Kostüme für Gegner aus der App (werden der Reihe nach vergeben). */
export const KART_POOL = ['kart-spore-fox', 'kart-star-otter', 'kart-candy', 'kart-crystal-stag', 'kart-grin-maw', 'kart-rainbow-glider', 'kart-teacup', 'kart-moon-lantern', 'kart-clockwork-bot', 'kart-turbo-fin', 'kart-prism-shard', 'kart-treasure'];
export const ANIMAL_POOL: DriverType[] = ['fox', 'otter', 'lynx', 'owl', 'stag', 'beaver', 'mouse', 'ram', 'lamb', 'badger', 'bear', 'dragon'];

export interface KartVisualState {
  steerAngle: number; // Radwinkel vorne, + = links
  speed: number; // m/s vorwärts
  throttle: number;
  brake: number;
  latG: number;
  longG: number;
  pitch: number;
  roll: number;
  rpm: number;
  onKerb?: number;
}

export type KartDetail = 'showroom' | 'race' | 'ghost';

const VISOR = new Set(['dark-visor', 'visor-highlight', 'visor-eye-left', 'visor-eye-right']);

/** Gezeichnetes Ersatzgesicht (Pixel), falls kein Bild aus der App kommt. */
function fallbackFace(col: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const x = c.getContext('2d')!;
  x.fillStyle = col;
  x.fillRect(0, 0, 16, 16);
  x.fillStyle = '#1a1030';
  x.fillRect(4, 5, 2, 3);
  x.fillRect(10, 5, 2, 3);
  x.fillRect(5, 11, 6, 1);
  x.fillRect(4, 10, 1, 1);
  x.fillRect(11, 10, 1, 1);
  x.fillStyle = '#ffffff';
  x.fillRect(4, 5, 1, 1);
  x.fillRect(10, 5, 1, 1);
  return c;
}

const faceCache = new Map<string, THREE.Texture>();
function faceTexture(l: KartLivery) {
  const key = l.code + ':' + l.name;
  let t = faceCache.get(key);
  if (t) return t;
  let cnv: HTMLCanvasElement | null = null;
  try {
    cnv = l.face ? l.face(64) : null;
  } catch {
    cnv = null;
  }
  // Gesicht auf hellen Grund setzen und etwas heranzoomen (Vorschaubilder haben Rand und Transparenz)
  const out = document.createElement('canvas');
  out.width = out.height = 48;
  const g = out.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.fillStyle = new THREE.Color(l.helmet).lerp(new THREE.Color(0xffffff), 0.75).getStyle();
  g.fillRect(0, 0, 48, 48);
  if (cnv) g.drawImage(cnv, cnv.width * 0.12, cnv.height * 0.08, cnv.width * 0.76, cnv.height * 0.76, 0, 0, 48, 48);
  else g.drawImage(fallbackFace(l.helmet), 0, 0, 48, 48);
  t = new THREE.CanvasTexture(out);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  faceCache.set(key, t);
  return t;
}

const GHOST = new THREE.MeshStandardMaterial({ color: 0x7fd4ff, emissive: 0x2a7fff, emissiveIntensity: 0.6, transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.4 });

export class KartModel {
  root = new THREE.Group(); // Lage in der Welt
  body = new THREE.Group(); // Nicken/Rollen
  driver = new THREE.Group();
  head = new THREE.Group();
  livery: KartLivery;
  detail: KartDetail;
  private wobble = 0;

  constructor(livery: KartLivery, detail: KartDetail = 'race', withDriver = true) {
    this.livery = livery;
    this.detail = detail;
    this.root.name = `kart-${livery.code}`;
    this.root.add(this.body);

    // ---- Kart (ohne den mitgelieferten Fahrer)
    const kart = createAsset(livery.kart, { castShadow: false });
    const socket = kart.getObjectByName('driver-socket');
    socket?.clear();
    const sp = socket ? socket.position.clone() : new THREE.Vector3(0, 0.25, -0.13);
    this.addBaked(this.body, bake(kart), detail !== 'ghost');

    // ---- Tierkostüm mit Gesichtsöffnung
    if (withDriver) {
      const d = buildAnimalDriver(livery.animal);
      const visor: THREE.Object3D[] = [];
      d.traverse((o) => VISOR.has(o.name) && visor.push(o));
      visor.forEach((o) => o.removeFromParent());
      this.addBaked(this.driver, bake(d), detail !== 'ghost');
      // Öffnung: dunkler Rand, Polster-Ring in Kostümfarbe, darin das Pixelmon-Gesicht
      const hy = 0.655;
      const hz = 0.272;
      const ringCol = new THREE.Color(livery.helmet);
      const rim = new THREE.Mesh(new THREE.CircleGeometry(0.215, 20), new THREE.MeshBasicMaterial({ color: 0x1a1030 }));
      rim.position.set(0, hy, hz);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 20), new THREE.MeshStandardMaterial({ color: ringCol.clone().lerp(new THREE.Color(0xffffff), 0.45), roughness: 0.8 }));
      ring.position.set(0, hy, hz + 0.03);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.19, 20), new THREE.MeshBasicMaterial({ map: faceTexture(livery) }));
      face.position.set(0, hy, hz + 0.02);
      this.head.add(rim, face, ring);
      if (livery.boss) {
        // Bosse tragen eine goldene Zackenkrone
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 6, 1, true), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffa000, emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.3, side: THREE.DoubleSide }));
        crown.position.set(0, 0.98, 0);
        for (let k = 0; k < 6; k++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 4), crown.material);
          const a = (k / 6) * Math.PI * 2;
          spike.position.set(Math.cos(a) * 0.16, 1.1, Math.sin(a) * 0.16);
          this.head.add(spike);
        }
        this.head.add(crown);
      }
      this.driver.add(this.head);
      this.driver.position.copy(sp);
      this.driver.scale.setScalar(1.12); // große Köpfe = besser zu erkennen auf dem kleinen Display
      this.body.add(this.driver);
    }
    if (livery.boss) this.root.scale.setScalar(1.12);
    if (detail === 'ghost') this.applyGhost();
    this.root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = detail !== 'ghost';
    });
  }

  private addBaked(parent: THREE.Object3D, b: ReturnType<typeof bake>, receive: boolean) {
    for (const p of b.parts) {
      const m = new THREE.Mesh(p.geo, p.mat);
      m.receiveShadow = receive && this.detail === 'showroom';
      parent.add(m);
    }
  }

  private applyGhost() {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.material = GHOST;
        m.castShadow = false;
        m.receiveShadow = false;
      }
    });
  }

  setCockpitView(on: boolean) {
    this.driver.visible = !on;
  }

  update(s: KartVisualState, dt: number) {
    this.wobble += dt * (8 + Math.abs(s.speed) * 0.6);
    const kerb = (s.onKerb ?? 0) * Math.sin(this.wobble * 3.3) * 0.01;
    this.body.rotation.set(s.pitch - s.longG * 0.01, 0, s.roll + s.latG * 0.02 + kerb, 'YXZ');
    // Kostüm lehnt sich in die Kurve, der Kopf wippt ein bisschen nach
    this.driver.rotation.z = clamp(s.latG * 0.08, -0.25, 0.25);
    this.driver.rotation.x = clamp(-s.longG * 0.03, -0.15, 0.15);
    this.head.position.y = Math.sin(this.wobble) * 0.008 * (0.3 + s.throttle);
  }

  /** Augenhöhe für die Cockpit-Kamera (Kart-Koordinaten). */
  eyeLocal(out: THREE.Vector3) {
    return out.set(0, 0.95, -0.2);
  }

  dispose() {
    this.root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
  }
}

/** Ungefähre Maße (für Kollisionen/Kameras weiterhin aus kartSpecs). */
export const KART_LENGTH = DIM.length;
