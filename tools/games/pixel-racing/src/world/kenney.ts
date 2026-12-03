import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { bake, Baked } from './bake';
import { gameContext } from '../pxy/context';

// Lädt Kenney-Modelle (CC0, Ordner assets/<pack>/…glb) und macht daraus Bausätze (bake.ts).
// Jedes Paket teilt sich eine Farbpalette (Textures/colormap.png) – die bekommt „Nearest“-Filter für den Pixel-Look.
// Fehlt eine Datei (z. B. in Tests ohne Webserver), wird sie still übersprungen: die Welt baut sich trotzdem.

const loader = new GLTFLoader();
const cache = new Map<string, Promise<Baked | null>>();
const sharedMats = new Map<string, THREE.Material>();

function url(path: string) {
  const api = gameContext();
  return api ? api.asset(path) : 'assets/' + path;
}

/** Ein Material je Paket+Name, damit gleiche Paletten zu einem Zeichenaufruf verschmelzen. */
function unify(pack: string, root: THREE.Object3D) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const src = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
    const key = pack + ':' + (src.name || 'mat') + ':' + (src.color ? src.color.getHexString() : '');
    let mat = sharedMats.get(key) as THREE.MeshStandardMaterial | undefined;
    if (!mat) {
      mat = src;
      if (mat.map) {
        mat.map.magFilter = THREE.NearestFilter;
        mat.map.minFilter = THREE.NearestMipmapNearestFilter;
        mat.map.needsUpdate = true;
      }
      mat.roughness = Math.max(mat.roughness ?? 1, 0.7);
      mat.metalness = 0;
      sharedMats.set(key, mat);
    }
    m.material = mat;
  });
}

export function kenney(pack: string, name: string): Promise<Baked | null> {
  const key = pack + '/' + name;
  let p = cache.get(key);
  if (!p) {
    p = loader
      .loadAsync(url(`${pack}/${name}.glb`))
      .then((gltf) => {
        unify(pack, gltf.scene);
        const b = bake(gltf.scene);
        return b.parts.length ? b : null;
      })
      .catch(() => null);
    cache.set(key, p);
  }
  return p;
}

/** Lädt mehrere Modelle eines Pakets parallel; Ergebnis nach Name (fehlende fehlen einfach). */
export async function kenneyAll(pack: string, names: string[]) {
  const out: Record<string, Baked> = {};
  const res = await Promise.all(names.map((n) => kenney(pack, n)));
  names.forEach((n, i) => {
    const b = res[i];
    if (b) out[n] = b;
  });
  return out;
}

/** Ungebackenes Original (für animierte Einzelstücke wie Würfeltiere oder Schiffe). */
export async function kenneyScene(pack: string, name: string): Promise<THREE.Group | null> {
  try {
    const gltf = await loader.loadAsync(url(`${pack}/${name}.glb`));
    unify(pack, gltf.scene);
    return gltf.scene;
  } catch {
    return null;
  }
}
