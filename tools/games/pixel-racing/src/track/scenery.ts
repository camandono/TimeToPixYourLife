import * as THREE from 'three';
import { Track } from './track';
import { CIRCUIT_CENTER, POND, POND_LEVEL, pondRadius } from './terrain';
import { rng } from '../core/math';
import { createAsset } from '../world/assetLibrary';
import { bake, Baked, mat4, place } from '../world/bake';
import { kenneyAll } from '../world/kenney';
import type { Instance } from '../render/chunks';

// Die Welt rund um den „Pixelwald-Ring“ im Pixelmon-Universum – bewusst übertrieben und jenseits aller Physik:
//  · Riesenpilze, Zuckerwatte-, Kristall- und Zauberbäume aus der Asset-Bibliothek, dazu ein Wald aus Kenney-Bäumen
//  · schwebende Inseln mit Wasserfällen, die nach OBEN fließen
//  · Geisterschiffe, die über den Himmel segeln
//  · riesige Würfeltier-Pixelmon, die dem Rennen zuschauen, und hüpfende Mini-Fans an der Strecke
//  · der „Sternensee“ im Innenfeld, Piratenbucht, Pixelmon-Lager, Pilz-Kathedrale, Glühwürmchen
// Leistung: alles Wiederholte wird gebacken (bake.ts) und instanziert; nur wenige Einzelstücke bewegen sich.

export interface Scenery {
  group: THREE.Group;
  update(time: number, excitement: number): void;
}

const uTime = { value: 0 };
const uExcite = { value: 0 };

/** Instanzen hüpfen (Fans): Phase aus der Instanz-Position, Höhe wächst mit der Spannung des Rennens. */
function hopify(src: THREE.Material) {
  const m = src.clone();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.uniforms.uExcite = uExcite;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uExcite;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3][0] * 1.7 + instanceMatrix[3][2] * 0.9;
        transformed.y += max(0.0, sin(uTime * (5.0 + 3.0 * uExcite) + ph)) * (0.08 + 0.35 * uExcite);
      #endif`,
    );
  };
  return m;
}

/** Wind für Kronen und Pilzhüte (sanftes Wiegen, nur oberhalb von 1 m im Modellraum). */
function windify(src: THREE.Material, strength = 0.05) {
  const m = src.clone();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
      #else
        vec3 ip = vec3(0.0);
      #endif
      float hh = max(0.0, transformed.y - 1.0);
      float sw = sin(uTime * 1.3 + ip.x * 0.07 + ip.z * 0.05);
      transformed.x += sw * ${strength.toFixed(3)} * hh;
      transformed.z += sw * ${(strength * 0.6).toFixed(3)} * hh;`,
    );
  };
  return m;
}

const withMats = (b: Baked, f: (m: THREE.Material) => THREE.Material): Baked => ({ box: b.box, parts: b.parts.map((p) => ({ geo: p.geo, mat: f(p.mat) })) });

/** Einzelstück als normale Meshes (je Material eins) – für Dinge, die sich als Ganzes bewegen. */
function meshes(b: Baked, name: string) {
  const g = new THREE.Group();
  g.name = name;
  for (const p of b.parts) {
    const m = new THREE.Mesh(p.geo, p.mat);
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

/** Asset aus der Bibliothek: statischer Teil gebacken, drehende Teile (Windmühlenflügel, Karussell) als eigene Drehpunkte. */
function hero(id: string) {
  const src = createAsset(id, { castShadow: false });
  const spinning: THREE.Object3D[] = [];
  src.traverse((o) => {
    const a = o.userData.animation;
    if (a === 'rotateY' || a === 'rotateZ') spinning.push(o);
  });
  const isSpin = (o: THREE.Object3D) => spinning.includes(o);
  const out = meshes(bake(src, isSpin), id);
  src.updateMatrixWorld(true);
  for (const s of spinning) {
    const pivot = new THREE.Group();
    s.matrixWorld.decompose(pivot.position, pivot.quaternion, pivot.scale);
    const b = bake(s);
    for (const p of b.parts) pivot.add(new THREE.Mesh(p.geo, p.mat)); // bake() liefert die Teile schon im Raum von s
    pivot.userData.animation = s.userData.animation;
    pivot.userData.speed = s.userData.speed;
    out.add(pivot);
  }
  return out;
}

// ------------------------------------------------------------------ Hilfen
function distTo(track: Track) {
  const N = track.N;
  return (x: number, z: number) => {
    let best = Infinity;
    for (let i = 0; i < N; i += 2) {
      const d = (track.px[i] - x) ** 2 + (track.pz[i] - z) ** 2;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  };
}

function inPond(x: number, z: number, pad = 0) {
  const d = Math.hypot(x - POND.x, z - POND.z);
  return d < pondRadius(Math.atan2(z - POND.z, x - POND.x)) + pad;
}

export async function buildScenery(track: Track, heightAt: (x: number, z: number) => number, quality: 'low' | 'medium' | 'high'): Promise<Scenery> {
  const group = new THREE.Group();
  group.name = 'scenery';
  const rand = rng(2026);
  const dist = distTo(track);
  const taken: { x: number; z: number; r: number }[] = [];
  const free = (x: number, z: number, r: number, trackGap = 16) => {
    if (dist(x, z) < trackGap + r) return false;
    if (inPond(x, z, r + 2)) return false;
    for (const t of taken) if ((t.x - x) ** 2 + (t.z - z) ** 2 < (t.r + r) ** 2) return false;
    return true;
  };
  const claim = (x: number, z: number, r: number) => taken.push({ x, z, r });
  /** Sucht in einer Spirale den nächsten freien Platz um (x, z). */
  const spot = (x: number, z: number, r: number, gap = 16) => {
    for (let k = 0; k < 60; k++) {
      const a = k * 2.4;
      const d = k * 3;
      const px = x + Math.cos(a) * d;
      const pz = z + Math.sin(a) * d;
      if (free(px, pz, r, gap)) {
        claim(px, pz, r);
        return { x: px, z: pz };
      }
    }
    return null;
  };
  const faceCenter = (x: number, z: number) => Math.atan2(CIRCUIT_CENTER.x - x, CIRCUIT_CENTER.z - z);
  const faceTrack = (x: number, z: number) => {
    let bi = 0;
    let bd = Infinity;
    for (let i = 0; i < track.N; i += 2) {
      const d = (track.px[i] - x) ** 2 + (track.pz[i] - z) ** 2;
      if (d < bd) {
        bd = d;
        bi = i;
      }
    }
    return Math.atan2(track.px[bi] - x, track.pz[bi] - z);
  };
  const updaters: ((t: number, dt: number) => void)[] = [];
  const animRoots: THREE.Object3D[] = [];
  // Einzelstücke, die sich nicht bewegen, landen hier und werden am Ende zu wenigen Meshes verschmolzen (je Material eins)
  const statics = new THREE.Group();
  group.add(statics);

  // --------------------------------------------------- Modelle laden (parallel)
  const [nature, forest, pirate, pets] = await Promise.all([
    kenneyAll('nature', ['tree_oak', 'tree_fat', 'tree_cone', 'tree_detailed', 'tree_blocks', 'tree_palmTall', 'tree_oak_fall', 'tree_fat_fall', 'tree_blocks_fall', 'tree_cone_dark', 'mushroom_redTall', 'mushroom_redGroup', 'mushroom_tanTall', 'flower_purpleA', 'flower_redA', 'flower_yellowA', 'plant_bushLarge', 'rock_tallA', 'rock_tallE', 'stone_tallB', 'cliff_large_rock', 'statue_obelisk', 'statue_ring', 'statue_head', 'statue_column', 'crop_pumpkin', 'lily_large', 'tent_detailedOpen', 'campfire_stones', 'log_large']),
    kenneyAll('forest', ['tree-high', 'tree', 'tent', 'flag', 'platform', 'bridge', 'rocks-high', 'building-structure', 'building-roof', 'stones', 'target']),
    kenneyAll('pirate', ['ship-ghost', 'ship-pirate-large', 'ship-pirate-medium', 'ship-wreck', 'tower-complete-large', 'tower-complete-small', 'tower-watch', 'castle-gate', 'flag-pirate-high', 'flag-high-pennant', 'palm-detailed-bend', 'palm-detailed-straight', 'barrel', 'chest', 'cannon', 'crate', 'rocks-a', 'boat-row-small', 'structure-platform-dock']),
    kenneyAll('pets', ['animal-fox', 'animal-bunny', 'animal-cat', 'animal-panda', 'animal-penguin', 'animal-lion', 'animal-elephant', 'animal-giraffe', 'animal-koala', 'animal-chick', 'animal-pig', 'animal-tiger', 'animal-dog', 'animal-monkey', 'animal-parrot', 'animal-deer']),
  ]);
  const has = (o: Record<string, Baked>, ...k: string[]) => k.filter((n) => o[n]);

  // ------------------------------------------------ Bibliotheks-Flora (instanziert)
  const LIB_FLORA: [string, number, number][] = [
    // id, Anzahl, Radius (Platzbedarf)
    ['flora-mushroom-pink', 7, 7],
    ['flora-mushroom-violet', 5, 8],
    ['flora-mushroom-cyan', 7, 6],
    ['flora-mushroom-orange', 6, 5],
    ['flora-cotton-candy-tree', 10, 4],
    ['flora-crystal-tree', 8, 5],
    ['flora-rainbow-palm', 8, 4],
    ['flora-arcane-tree', 5, 6],
    ['flora-giant-bloom', 10, 3],
    ['flora-key-flower', 6, 2],
    ['flora-fairy-tree', 3, 9],
  ];
  const lowQ = quality === 'low';
  for (const [id, n0, r] of LIB_FLORA) {
    const b = withMats(bake(createAsset(id, { castShadow: false })), (m) => windify(m, 0.025));
    const items: Instance[] = [];
    const n = Math.round(n0 * (lowQ ? 0.7 : 1.1));
    for (let k = 0; k < n * 6 && items.length < n; k++) {
      const a = rand() * Math.PI * 2;
      const d = 30 + rand() * 170;
      const x = CIRCUIT_CENTER.x + Math.cos(a) * d * 1.25;
      const z = CIRCUIT_CENTER.z + Math.sin(a) * d;
      if (!free(x, z, r, 14)) continue;
      claim(x, z, r);
      const s = 0.8 + rand() * 0.6;
      items.push({ matrix: mat4(x, heightAt(x, z) - 0.2, z, rand() * 6.28, s) });
    }
    for (const m of place(b, items, id, { cell: 400 })) group.add(m);
  }

  // ---------------------------------------------------------- Kenney-Wald
  // Bäume sind 1–2 m groß gebaut: hier werden sie zu 10–30 m hohen Riesen. Nah: bunte Mischung, fern: dichter Wald.
  {
    const near = has(nature, 'tree_oak', 'tree_fat', 'tree_detailed', 'tree_blocks', 'tree_oak_fall', 'tree_fat_fall', 'tree_blocks_fall', 'tree_palmTall', 'mushroom_redTall', 'mushroom_tanTall');
    const lists: Record<string, Instance[]> = {};
    near.forEach((n) => (lists[n] = []));
    const total = lowQ ? 160 : 260;
    for (let k = 0; k < total * 5 && near.length; k++) {
      const a = rand() * Math.PI * 2;
      const d = 40 + rand() * 260;
      const x = CIRCUIT_CENTER.x + Math.cos(a) * d * 1.3;
      const z = CIRCUIT_CENTER.z + Math.sin(a) * d;
      if (!free(x, z, 3, 13)) continue;
      claim(x, z, 2.5);
      const n = near[Math.floor(rand() * near.length)];
      const mush = n.startsWith('mushroom');
      const s = (mush ? 6 : 9) + rand() * (mush ? 8 : 12);
      lists[n].push({ matrix: mat4(x, heightAt(x, z) - 0.2, z, rand() * 6.28, s) });
      if (Object.values(lists).reduce((a2, l) => a2 + l.length, 0) >= total) break;
    }
    for (const n of near) for (const m of place(withMats(nature[n], (mm) => windify(mm, 0.01)), lists[n], 'tree:' + n, { cell: 400 })) group.add(m);
    // ferner Ring: dunkle Kegel-Bäume, sehr groß, wenige Zellen
    const far = has(nature, 'tree_cone', 'tree_cone_dark');
    for (const n of far) {
      const items: Instance[] = [];
      for (let k = 0; k < (lowQ ? 120 : 200); k++) {
        const a = rand() * Math.PI * 2;
        const d = 330 + rand() * 260;
        const x = CIRCUIT_CENTER.x + Math.cos(a) * d * 1.2;
        const z = CIRCUIT_CENTER.z + Math.sin(a) * d;
        items.push({ matrix: mat4(x, heightAt(x, z) - 1, z, rand() * 6.28, 22 + rand() * 26) });
      }
      for (const m of place(nature[n], items, 'farforest:' + n, { cell: 2000 })) group.add(m);
    }
    // Blumenwiesen und Büsche nah an der Strecke (klein, viele, ohne Schatten)
    const tiny = has(nature, 'flower_purpleA', 'flower_redA', 'flower_yellowA', 'plant_bushLarge', 'mushroom_redGroup', 'crop_pumpkin');
    for (const n of tiny) {
      const items: Instance[] = [];
      for (let k = 0; k < (lowQ ? 70 : 120); k++) {
        const a = rand() * Math.PI * 2;
        const d = 10 + rand() * 180;
        const x = CIRCUIT_CENTER.x + Math.cos(a) * d * 1.3;
        const z = CIRCUIT_CENTER.z + Math.sin(a) * d;
        if (dist(x, z) < 12 || inPond(x, z, 1)) continue;
        items.push({ matrix: mat4(x, heightAt(x, z) - 0.05, z, rand() * 6.28, 2.5 + rand() * 3) });
      }
      for (const m of place(nature[n], items, 'tiny:' + n, { cell: 400 })) group.add(m);
    }
    // Felsnadeln und Statuen weiter draußen
    const rocks = has(nature, 'rock_tallA', 'rock_tallE', 'stone_tallB', 'statue_obelisk', 'statue_column');
    for (const n of rocks) {
      const items: Instance[] = [];
      for (let k = 0; k < 18; k++) {
        const a = rand() * Math.PI * 2;
        const d = 120 + rand() * 220;
        const x = CIRCUIT_CENTER.x + Math.cos(a) * d * 1.3;
        const z = CIRCUIT_CENTER.z + Math.sin(a) * d;
        if (!free(x, z, 6, 20)) continue;
        claim(x, z, 6);
        items.push({ matrix: mat4(x, heightAt(x, z) - 0.5, z, rand() * 6.28, 10 + rand() * 18, (rand() - 0.5) * 0.25, (rand() - 0.5) * 0.25) });
      }
      for (const m of place(nature[n], items, 'rock:' + n, { cell: 2000 })) group.add(m);
    }
  }

  // ------------------------------------------------- Sternensee (Innenfeld)
  {
    const pts: THREE.Vector2[] = [];
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      const r = pondRadius(a) * 1.02;
      pts.push(new THREE.Vector2(POND.x + Math.cos(a) * r, -(POND.z + Math.sin(a) * r)));
    }
    const geo = new THREE.ShapeGeometry(new THREE.Shape(pts), 1);
    geo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color: 0x5ce1ff, emissive: 0x3a6aff, emissiveIntensity: 0.8, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.9 }),
    );
    water.position.y = POND_LEVEL + 0.85;
    water.name = 'starlake';
    group.add(water);
    updaters.push((t) => ((water.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.7 + 0.25 * Math.sin(t * 1.6)));
    if (nature.lily_large) {
      const items: Instance[] = [];
      for (let k = 0; k < 14; k++) {
        const a = rand() * Math.PI * 2;
        const r = pondRadius(a) * (0.2 + rand() * 0.65);
        items.push({ matrix: mat4(POND.x + Math.cos(a) * r, water.position.y + 0.02, POND.z + Math.sin(a) * r, rand() * 6.28, 3 + rand() * 2) });
      }
      for (const m of place(nature.lily_large, items, 'lily')) group.add(m);
    }
    claim(POND.x, POND.z, POND.r * 1.1);
    // Piratenbucht am Ufer: Wrack, Steg, Ruderboot, Fässer, Truhen, Palmen
    const shore = (a: number, out: number) => {
      const r = pondRadius(a) + out;
      return { x: POND.x + Math.cos(a) * r, z: POND.z + Math.sin(a) * r };
    };
    const put = (b: Baked | undefined, a: number, out: number, s: number, y = 0) => {
      if (!b) return;
      const p = shore(a, out);
      const m = meshes(b, 'bay');
      m.position.set(p.x, (y ? water.position.y + y : heightAt(p.x, p.z)) - 0.1, p.z);
      m.rotation.y = -a + Math.PI / 2;
      m.scale.setScalar(s);
      statics.add(m);
    };
    put(pirate['ship-wreck'], 0.6, -6, 1.3, -0.6);
    put(pirate['structure-platform-dock'], 2.3, -1.5, 2.4, 0.1);
    put(pirate['boat-row-small'], 2.6, -5, 2.2, 0.05);
    const props = has(pirate, 'barrel', 'chest', 'crate', 'cannon');
    for (const n of props) {
      const items: Instance[] = [];
      for (let k = 0; k < 6; k++) {
        const a = 1.6 + rand() * 2.4;
        const p = shore(a, 2 + rand() * 6);
        if (dist(p.x, p.z) < 12) continue;
        items.push({ matrix: mat4(p.x, heightAt(p.x, p.z), p.z, rand() * 6.28, 1.6 + rand()) });
      }
      for (const m of place(pirate[n], items, 'bay:' + n)) group.add(m);
    }
    for (const n of has(pirate, 'palm-detailed-bend', 'palm-detailed-straight')) {
      const items: Instance[] = [];
      for (let k = 0; k < 7; k++) {
        const a = rand() * Math.PI * 2;
        const p = shore(a, 3 + rand() * 5);
        if (dist(p.x, p.z) < 13) continue;
        items.push({ matrix: mat4(p.x, heightAt(p.x, p.z), p.z, rand() * 6.28, 2.2 + rand() * 1.2) });
      }
      for (const m of place(withMats(pirate[n], (mm) => windify(mm, 0.02)), items, 'palm')) group.add(m);
    }
  }

  // ---------------------------------------------- Bauten (Einzelstücke, Innen- und Außenfeld)
  const BUILD: [string, number, number, number, number][] = [
    // id, x, z, Skalierung, Platzbedarf
    ['setpiece-mushroom-cathedral', 10, -30, 1, 22],
    ['building-teapot-tower', -70, 0, 1.2, 9],
    ['building-spore-windmill', 95, -20, 1.3, 8],
    ['building-crystal-carousel', -10, 30, 1.2, 7],
    ['building-castle-ruin', 175, -10, 1.6, 10],
    ['building-candy-observatory', -150, 40, 1.4, 7],
    ['building-sleeping-giant', 70, 130, 1.1, 14],
    ['building-moon-lantern-tree', -140, -70, 1.2, 7],
    ['building-candy-arch', 130, -130, 1.6, 6],
    ['building-giant-key', -60, 130, 1.6, 5],
    ['building-mushroom-house', -45, 40, 1.2, 5],
    ['building-mushroom-house', 25, 45, 1.1, 5],
    ['building-mushroom-house', 95, 50, 1.2, 5],
    ['setpiece-candy-swamp', 150, 110, 2, 8],
    ['setpiece-snail-curve', -135, -10, 2, 6],
    ['figure-knobble-troll', 60, -70, 3, 4],
    ['figure-candy-golem', -85, -55, 3, 4],
    ['figure-teakettle-toad', 135, 5, 3, 4],
    ['figure-crystal-snail', -20, -65, 3, 4],
    ['figure-moon-bear', 40, 15, 3, 4],
    ['figure-plush-mole', -95, 100, 3, 4],
    ['figure-root-wight', 165, -60, 3, 4],
  ];
  for (const [id, x0, z0, s, r] of BUILD) {
    const p = spot(x0, z0, r * s * 0.7, 13);
    if (!p) continue;
    const h = hero(id);
    h.position.set(p.x, heightAt(p.x, p.z) - 0.15, p.z);
    h.rotation.y = faceTrack(p.x, p.z);
    h.scale.setScalar(s);
    statics.add(h);
    animRoots.push(h);
  }

  // --------------------------------------------------- Pixelmon-Lager (früher Boxengasse)
  {
    const camp: [Baked | undefined, number, number, number][] = [
      [forest.tent, -40, 52, 4],
      [forest.tent, -28, 50, 4],
      [nature.tent_detailedOpen, -10, 53, 4],
      [nature.campfire_stones, -22, 58, 4],
      [forest.flag, -50, 50, 5],
      [forest.flag, 6, 50, 5],
      [forest.target, 14, 56, 4],
      [forest['building-structure'], -60, 56, 3],
    ];
    for (const [b, x, z, s] of camp) {
      if (!b || dist(x, z) < 12) continue;
      const m = meshes(b, 'camp');
      m.position.set(x, heightAt(x, z) - 0.05, z);
      m.rotation.y = faceTrack(x, z);
      m.scale.setScalar(s);
      statics.add(m);
    }
  }

  // ------------------------------------------------ Tribünen mit Plüsch-Fans am Start
  {
    const stand = bake(createAsset('setpiece-plush-grandstand', { castShadow: false }));
    const items: Instance[] = [];
    for (let x = -40; x <= 40; x += 26) {
      const z = 101;
      if (dist(x, z) < 15) continue;
      items.push({ matrix: mat4(x, heightAt(x, z) - 0.2, z, Math.PI, 2.2) });
    }
    for (const m of place(withMats(stand, hopify), items, 'grandstand', { cell: 2000 })) group.add(m);
  }

  // -------------------------------------------- Würfeltier-Fans entlang der Strecke (hüpfen)
  {
    const petNames = Object.keys(pets);
    const lists: Record<string, Instance[]> = {};
    petNames.forEach((n) => (lists[n] = []));
    for (let s = 20; s < track.length && petNames.length; s += lowQ ? 14 : 9) {
      const i = track.indexAt(s);
      for (const side of [1, -1] as const) {
        if (rand() < 0.45) continue;
        const w = (side > 0 ? track.wallL[i] : track.wallR[i]) + 2.5 + rand() * 6;
        const x = track.px[i] + track.nx[i] * w * side;
        const z = track.pz[i] + track.nz[i] * w * side;
        if (inPond(x, z, 1)) continue;
        const n = petNames[Math.floor(rand() * petNames.length)];
        lists[n].push({ matrix: mat4(x, heightAt(x, z), z, Math.atan2(track.px[i] - x, track.pz[i] - z) + (rand() - 0.5) * 0.6, 1.3 + rand() * 0.6) });
      }
    }
    for (const n of petNames) for (const m of place(withMats(pets[n], hopify), lists[n], 'fans:' + n, { cell: 400 })) group.add(m);

    // Riesen-Pixelmon am Horizont: hundert Meter hoch, schauen dem Rennen zu
    const giants = has(pets, 'animal-panda', 'animal-fox', 'animal-elephant', 'animal-penguin', 'animal-lion', 'animal-bunny', 'animal-giraffe');
    giants.forEach((n, k) => {
      const a = (k / giants.length) * Math.PI * 2 + 0.4;
      const x = CIRCUIT_CENTER.x + Math.cos(a) * 470;
      const z = CIRCUIT_CENTER.z + Math.sin(a) * 400;
      const g = meshes(pets[n], 'giant:' + n);
      const s = 45 + (k % 3) * 12;
      g.scale.setScalar(s);
      g.position.set(x, heightAt(x, z) - 4, z);
      g.rotation.y = faceCenter(x, z);
      group.add(g);
      const y0 = g.position.y;
      const ph = k * 1.3;
      updaters.push((t) => {
        g.position.y = y0 + Math.max(0, Math.sin(t * 0.9 + ph)) * 6 * (0.4 + uExcite.value);
        g.rotation.z = Math.sin(t * 0.5 + ph) * 0.04;
      });
    });
  }

  // ----------------------------------------- Schwebende Inseln mit Wasserfällen nach oben
  {
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x8a6ad8, roughness: 0.85, flatShading: true, emissive: 0x2a1050, emissiveIntensity: 0.3 });
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x7df0b0, roughness: 0.8, flatShading: true });
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x9ffcff, emissive: 0x3fd8ff, emissiveIntensity: 1.2, roughness: 0.1, flatShading: true });
    const fallMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uTime },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader:
        'uniform float uTime; varying vec2 vUv; void main(){ float s = fract(vUv.y * 9.0 - uTime * 1.4 + sin(vUv.x * 25.0) * 0.15); float a = smoothstep(0.0,0.3,s) * smoothstep(1.0,0.6,s); a *= 0.18 + 0.32 * smoothstep(0.0,0.15,vUv.y) * smoothstep(1.0,0.85,vUv.y); gl_FragColor = vec4(mix(vec3(0.4,0.9,1.0), vec3(1.0,0.7,1.0), vUv.y), a); }',
    });
    const topPicks = [nature.tree_oak, nature.tree_fat_fall, nature.mushroom_redTall, nature.tree_blocks, forest['tree-high'], pirate['palm-detailed-bend']].filter(Boolean) as Baked[];
    const N = lowQ ? 7 : 11;
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2 + rand() * 0.4;
      const d = 110 + rand() * 170;
      const x = CIRCUIT_CENTER.x + Math.cos(a) * d * 1.3;
      const z = CIRCUIT_CENTER.z + Math.sin(a) * d;
      const R = 9 + rand() * 12;
      const y = 35 + rand() * 55;
      const isl = new THREE.Group();
      isl.name = 'island';
      const cone = new THREE.ConeGeometry(R, R * 1.8, 7, 3);
      cone.rotateX(Math.PI);
      const pos = cone.getAttribute('position');
      for (let v = 0; v < pos.count; v++) {
        const j = 1 + (Math.sin(v * 12.9898) * 43758.5453 % 1) * 0.25;
        pos.setXYZ(v, pos.getX(v) * j, pos.getY(v), pos.getZ(v) * j);
      }
      cone.computeVertexNormals();
      const rock = new THREE.Mesh(cone, rockMat);
      rock.position.y = -R * 0.9;
      isl.add(rock);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.02, R, 1.2, 7), grassMat);
      top.position.y = 0.2;
      isl.add(top);
      for (let c = 0; c < 3; c++) {
        const cr = new THREE.Mesh(new THREE.OctahedronGeometry(1.5 + rand() * 2, 0), crystalMat);
        cr.position.set((rand() - 0.5) * R, -R * (0.6 + rand() * 0.8), (rand() - 0.5) * R);
        cr.scale.y = 2;
        isl.add(cr);
      }
      for (let t = 0; t < 3 && topPicks.length; t++) {
        const b = topPicks[Math.floor(rand() * topPicks.length)];
        const m = meshes(b, 'isltree');
        m.position.set((rand() - 0.5) * R * 1.1, 0.7, (rand() - 0.5) * R * 1.1);
        m.scale.setScalar(4 + rand() * 4);
        m.rotation.y = rand() * 6.28;
        isl.add(m);
      }
      // Insel als EIN Bausatz (Fels, Gras, Kristalle, Bäume → je Material ein Mesh)
      const islB = meshes(bake(isl), 'island');
      islB.position.set(x, y, z);
      group.add(islB);
      const ph = rand() * 6.28;
      updaters.push((t2) => {
        islB.position.y = y + Math.sin(t2 * 0.35 + ph) * 2.2;
        islB.rotation.y = Math.sin(t2 * 0.1 + ph) * 0.2;
      });
      // jede zweite Insel saugt einen Wasserfall vom Boden nach oben
      if (k % 2 === 0) {
        const gy = heightAt(x, z);
        const hgt = y - R * 1.6 - gy;
        if (hgt > 5) {
          const fall = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.08, R * 0.16, hgt, 8, 1, true), fallMat);
          fall.position.set(x, gy + hgt / 2, z);
          fall.name = 'upfall';
          group.add(fall);
        }
      }
    }
  }

  // ------------------------------------------- Geisterschiffe und Piratenburg am Himmel/Horizont
  {
    const ships = [pirate['ship-ghost'], pirate['ship-pirate-large'], pirate['ship-ghost'], pirate['ship-pirate-medium']].filter(Boolean) as Baked[];
    ships.forEach((b, k) => {
      const g = meshes(b, 'skyship');
      g.scale.setScalar(4 + (k % 2) * 2);
      group.add(g);
      const R = 220 + k * 70;
      const y = 60 + k * 18;
      const sp = (k % 2 ? -1 : 1) * (0.035 - k * 0.004);
      const ph = k * 1.7;
      updaters.push((t) => {
        const a = ph + t * sp;
        g.position.set(CIRCUIT_CENTER.x + Math.cos(a) * R, y + Math.sin(t * 0.6 + ph) * 4, CIRCUIT_CENTER.z + Math.sin(a) * R * 0.85);
        g.rotation.y = -a + (sp > 0 ? Math.PI : 0);
        g.rotation.z = Math.sin(t * 0.8 + ph) * 0.08;
      });
    });
    // Piratenburg der Bosse auf dem Hügel im Norden
    const castle: [Baked | undefined, number, number, number][] = [
      [pirate['tower-complete-large'], 280, -330, 9],
      [pirate['tower-complete-small'], 330, -300, 9],
      [pirate['tower-watch'], 230, -310, 9],
      [pirate['castle-gate'], 290, -290, 9],
      [pirate['flag-pirate-high'], 300, -320, 12],
      [forest['rocks-high'], -360, 250, 20],
      [nature.statue_head, -300, -260, 40],
      [nature.statue_ring, 380, 160, 30],
    ];
    for (const [b, x, z, s] of castle) {
      if (!b) continue;
      const m = meshes(b, 'landmark');
      m.position.set(x, heightAt(x, z) - 2, z);
      m.rotation.y = faceCenter(x, z);
      m.scale.setScalar(s);
      statics.add(m);
    }
  }

  // ------------------------------------------------------ Glühwürmchen (ein Zeichenaufruf)
  {
    const n = lowQ ? 260 : 420;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * 220;
      const x = CIRCUIT_CENTER.x + Math.cos(a) * d * 1.3;
      const z = CIRCUIT_CENTER.z + Math.sin(a) * d;
      pos[k * 3] = x;
      pos[k * 3 + 1] = heightAt(x, z) + 1 + rand() * 14;
      pos[k * 3 + 2] = z;
      seed[k] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    const pts = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime },
        vertexShader:
          'attribute float seed; uniform float uTime; varying float vA; varying vec3 vC; void main(){ vec3 p = position; p.x += sin(uTime*0.7 + seed*40.0)*2.0; p.y += sin(uTime*1.1 + seed*20.0)*1.2; p.z += cos(uTime*0.6 + seed*30.0)*2.0; vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = clamp(60.0 / -mv.z, 1.0, 3.0); vA = 0.5 + 0.5*sin(uTime*3.0 + seed*50.0); vC = mix(vec3(1.0,0.95,0.5), mix(vec3(0.5,1.0,0.95), vec3(1.0,0.6,0.95), step(0.5, fract(seed*7.0))), step(0.4, seed)); }',
        fragmentShader: 'varying float vA; varying vec3 vC; void main(){ gl_FragColor = vec4(vC, vA); }',
      }),
    );
    pts.frustumCulled = false;
    pts.name = 'fireflies';
    group.add(pts);
  }

  // ------------------------------------------- Einzelstücke verschmelzen (wenige Zeichenaufrufe)
  {
    const pivots: THREE.Object3D[] = [];
    statics.traverse((o) => {
      if (o.userData.animation === 'rotateY' || o.userData.animation === 'rotateZ') pivots.push(o);
    });
    statics.updateMatrixWorld(true);
    for (const pv of pivots) group.attach(pv); // Drehteile behalten ihre Lage, bleiben aber eigene Objekte
    const merged = bake(statics);
    group.remove(statics);
    for (const p of merged.parts) {
      const m = new THREE.Mesh(p.geo, p.mat);
      m.name = 'statics';
      m.receiveShadow = true;
      group.add(m);
    }
    animRoots.length = 0;
    animRoots.push(...pivots);
  }

  // ----------------------------------------------------------------- Takt
  let last = 0;
  const animated: THREE.Object3D[] = [];
  animated.push(...animRoots);
  return {
    group,
    update(time: number, excitement: number) {
      const dt = Math.min(0.1, Math.max(0, time - last));
      last = time;
      uTime.value = time;
      uExcite.value += (excitement - uExcite.value) * Math.min(1, dt * 2);
      for (const f of updaters) f(time, dt);
      for (const o of animated) {
        if (o.userData.animation === 'rotateZ') o.rotation.z += dt * (o.userData.speed ?? 0.3);
        else o.rotation.y += dt * (o.userData.speed ?? 0.3);
      }
    },
  };
}
