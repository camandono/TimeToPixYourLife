import * as THREE from 'three';
import { createAsset, DriverType } from '../world/assetLibrary';
import { buildPixelmonRacer } from './pixelmonDrivers';
import { bake } from '../world/bake';
import { clamp } from '../core/math';
import { DIM } from './kartSpecs';

// Karts des Pixelmon-Universums (v3.303).
// Das Kart kommt aus der Asset-Bibliothek; darin sitzt als Fahrer ein 3D-Pixelmon (kart/pixelmonDrivers.ts):
// du mit der Linie deines Pixelmonsters, die Gegner mit den übrigen Linien. Keine Bosse mehr.
// Für flüssige Bilder wird alles Einfarbige zu wenigen Meshes verschmolzen (bake.ts).

export interface KartLivery {
  name: string;
  code: string;
  number: number;
  accent: number;
  accent2: number;
  helmet: string;
  helmet2: string;
  /** Asset-Bibliothek: Kart-Bauart (kart-*); `animal` bleibt nur als Altlast der Liveries. */
  kart: string;
  animal: DriverType;
  /** Pixelmon-Linie des 3D-Fahrers (glut, welle, … haufen) und seine Farben [Grund, Bauch, Akzent]. */
  line?: string;
  cols?: string[];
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

    // ---- Pixelmon als Fahrer (gleiche 3D-Figuren wie in der 3DPX-Ansicht der App)
    if (withDriver) {
      this.addBaked(this.driver, bake(buildPixelmonRacer(livery.line || 'glut', livery.cols)), detail !== 'ghost');
      this.driver.add(this.head);
      this.driver.position.copy(sp);
      this.driver.scale.setScalar(0.95);
      this.body.add(this.driver);
    }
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
