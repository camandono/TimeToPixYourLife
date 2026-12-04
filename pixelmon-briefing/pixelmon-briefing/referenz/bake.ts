import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { chunkedInstances, Instance } from '../render/chunks';

// Macht aus einem detailreichen Modell (Asset-Bibliothek oder Kenney-GLB) wenige Zeichenaufrufe:
// einfarbige Teile wandern mit ihrer Farbe als Eckfarbe in einen gemeinsamen Topf (FLAT, leuchtende Teile in GLOW),
// texturierte oder durchsichtige Teile werden je Material verschmolzen (im Koordinatensystem des Modells).
// Diese „Bausätze“ werden dann beliebig oft per InstancedMesh aufgestellt – ein Zeichenaufruf je Material und Zelle.

export interface BakedPart {
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
}
export interface Baked {
  parts: BakedPart[];
  /** Begrenzung im Modellraum (für Bodenabstand, Größe, Kamera-Hindernisse). */
  box: THREE.Box3;
}

const KEEP = ['position', 'normal', 'uv'];

/** Gemeinsame Sammel-Materialien: Farbe steckt in den Ecken (vertex colors) – so wird aus 20 Einzelfarben EIN Zeichenaufruf. */
export const FLAT = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.62, metalness: 0.02, name: 'flat' });
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, name: 'glow' });

/** Einfarbiges, undurchsichtiges Standard-Material ohne Textur? Dann darf es in den Sammeltopf. */
function bucket(m: THREE.Material): THREE.Material | null {
  const sm = m as THREE.MeshStandardMaterial;
  if (!sm.isMeshStandardMaterial || sm.map || sm.transparent || sm.alphaTest > 0 || sm.side === THREE.DoubleSide) return null;
  const glow = sm.emissive && sm.emissiveIntensity > 0.6 && (sm.emissive.r + sm.emissive.g + sm.emissive.b) > 0.3;
  return glow ? GLOW : FLAT;
}

function paint(g: THREE.BufferGeometry, m: THREE.Material) {
  const sm = m as THREE.MeshStandardMaterial;
  const c = sm.color ? sm.color : new THREE.Color(1, 1, 1);
  const n = g.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
}

/** Vereinheitlicht Attribute, damit mergeGeometries alles annimmt (immer ohne Index, mit position/normal/uv). */
function normalise(src: THREE.BufferGeometry, m: THREE.Matrix4) {
  let g = src.index ? src.toNonIndexed() : src.clone();
  for (const k of Object.keys(g.attributes)) if (!KEEP.includes(k) && k !== 'color') g.deleteAttribute(k);
  for (const k of Object.keys(g.morphAttributes)) delete g.morphAttributes[k];
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  if (!g.getAttribute('uv')) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count * 2), 2));
  g.clearGroups();
  g.applyMatrix4(m);
  return g;
}

/** Verschmilzt alle Meshes unter `root` nach Material. `skip` lässt Teilbäume aus (z. B. animierte Teile). */
export function bake(root: THREE.Object3D, skip?: (o: THREE.Object3D) => boolean): Baked {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const tmp = new THREE.Matrix4();
  const visit = (o: THREE.Object3D) => {
    if (o !== root && skip && skip(o)) return;
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && !(mesh as THREE.InstancedMesh).isInstancedMesh && !(mesh as THREE.SkinnedMesh).isSkinnedMesh && mesh.visible) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const mat = mats[0];
      if (mat && mesh.geometry && mesh.geometry.getAttribute('position')) {
        tmp.multiplyMatrices(inv, mesh.matrixWorld);
        const target = bucket(mat) || mat;
        const g = normalise(mesh.geometry, tmp);
        if (target === FLAT || target === GLOW) paint(g, mat);
        else if (g.getAttribute('color')) g.deleteAttribute('color');
        let list = byMat.get(target);
        if (!list) byMat.set(target, (list = []));
        list.push(g);
      }
    }
    for (const c of o.children) visit(c);
  };
  visit(root);
  const parts: BakedPart[] = [];
  const box = new THREE.Box3();
  for (const [mat, list] of byMat) {
    const geo = list.length === 1 ? list[0] : mergeGeometries(list, false);
    if (!geo) continue;
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    box.union(geo.boundingBox!);
    parts.push({ geo, mat });
  }
  return { parts, box };
}

/** Stellt einen Bausatz an vielen Stellen auf (in Zellen gechunkt, damit Kamera- und Schattenculling greifen). */
export function place(b: Baked, items: Instance[], name: string, opts: { cell?: number; shadow?: boolean; receive?: boolean } = {}) {
  const out: THREE.InstancedMesh[] = [];
  if (!items.length) return out;
  const cell = opts.cell ?? 120;
  for (const p of b.parts) {
    // Zelle ≥ 1000 m: alles in EIN InstancedMesh (kein Aufteilen über den Nullpunkt)
    const list = cell >= 1000 ? [single(p.geo, p.mat, items, name)] : chunkedInstances(p.geo, p.mat, items, cell, name);
    for (const inst of list) {
      inst.castShadow = opts.shadow ?? false;
      inst.receiveShadow = opts.receive ?? true;
      out.push(inst);
    }
  }
  return out;
}

function single(geo: THREE.BufferGeometry, mat: THREE.Material, items: Instance[], name: string) {
  const mesh = new THREE.InstancedMesh(geo, mat, items.length);
  items.forEach((it, k) => mesh.setMatrixAt(k, it.matrix));
  mesh.name = name;
  mesh.computeBoundingSphere();
  return mesh;
}

/** Matrix aus Position, Drehung um Y, Skalierung (gleichmäßig) und optionaler Neigung. */
export function mat4(x: number, y: number, z: number, rotY = 0, s = 1, tiltX = 0, tiltZ = 0) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, rotY, tiltZ, 'YXZ'));
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s));
}
