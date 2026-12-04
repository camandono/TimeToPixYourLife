// Prozedurale Pixelmonster-Asset-Bibliothek (Karts, Kostüm-Fahrer, Flora, Figuren, Bauten, Barrieren, Setpieces).
// Unverändert übernommen; Spiel-Code greift nur über createAsset()/buildAnimalDriver() darauf zu.
import * as THREE from 'three';

/**
 * Pixelmonster procedural asset library.
 *
 * Coordinate system:
 * +X = left
 * +Y = up
 * +Z = forward
 *
 * Kart reference dimensions:
 * 1.820 m length
 * 1.160 m width
 * 0.670 m chassis height
 * 1.045 m wheelbase
 * 0.254 m front tyre diameter
 * 0.280 m rear tyre diameter
 */

export type AssetCategory =
  | 'kart'
  | 'driver'
  | 'flora'
  | 'figure'
  | 'building'
  | 'barrier'
  | 'setpiece';

export interface AssetDefinition {
  id: string;
  name: string;
  category: AssetCategory;
  description: string;
  nominalHeight?: number;
  builder: () => THREE.Group;
}

export interface AssetBuildOptions {
  scale?: number;
  position?: THREE.Vector3 | [number, number, number];
  rotationY?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  name?: string;
}

export interface KartDimensions {
  length: number;
  width: number;
  height: number;
  wheelbase: number;
  frontTyreRadius: number;
  frontTyreWidth: number;
  rearTyreRadius: number;
  rearTyreWidth: number;
  frontTrackHalf: number;
  rearTrackHalf: number;
}

export const KART_DIMENSIONS: Readonly<KartDimensions> = {
  length: 1.82,
  width: 1.16,
  height: 0.67,
  wheelbase: 1.045,
  frontTyreRadius: 0.127,
  frontTyreWidth: 0.114,
  rearTyreRadius: 0.14,
  rearTyreWidth: 0.18,
  frontTrackHalf: 0.465,
  rearTrackHalf: 0.49,
};

const C = {
  ink: 0x20172b,
  black: 0x121117,
  pink: 0xff4fa3,
  rose: 0xd9367c,
  cyan: 0x24dbe5,
  blue: 0x3798ff,
  violet: 0x7435e8,
  deepViolet: 0x38206f,
  yellow: 0xffd335,
  orange: 0xff7626,
  cream: 0xfff2d0,
  white: 0xfffbef,
  green: 0x52cb66,
  leaf: 0x237c50,
  moss: 0x365d39,
  wood: 0x704020,
  bark: 0x53331c,
  chocolate: 0x5a3016,
  stone: 0x81798d,
  silver: 0xb7bdc9,
  gold: 0xffc02e,
  teal: 0x1f9e8f,
  rubber: 0x15131a,
  redFrame: 0xc3121c,
};

const materialCache = new Map<string, THREE.Material>();

interface MaterialOptions {
  roughness?: number;
  metalness?: number;
  emissive?: number;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  flatShading?: boolean;
  side?: THREE.Side;
}

function material(color: number, options: MaterialOptions = {}) {
  const key = JSON.stringify([color, options]);
  const cached = materialCache.get(key);

  if (cached) return cached;

  const result = new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.66,
    metalness: options.metalness ?? 0,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    flatShading: options.flatShading ?? true,
    side: options.side ?? THREE.FrontSide,
  });

  materialCache.set(key, result);
  return result;
}

const M = {
  ink: material(C.ink, { roughness: 0.75 }),
  black: material(C.black, { roughness: 0.78 }),
  pink: material(C.pink, { roughness: 0.42 }),
  rose: material(C.rose),
  cyan: material(C.cyan, { roughness: 0.36 }),
  blue: material(C.blue),
  violet: material(C.violet),
  deepViolet: material(C.deepViolet),
  yellow: material(C.yellow, { roughness: 0.35, metalness: 0.12 }),
  orange: material(C.orange),
  cream: material(C.cream),
  white: material(C.white),
  green: material(C.green),
  leaf: material(C.leaf),
  moss: material(C.moss, { roughness: 0.95 }),
  wood: material(C.wood, { roughness: 0.92 }),
  bark: material(C.bark, { roughness: 0.97 }),
  chocolate: material(C.chocolate),
  stone: material(C.stone, { roughness: 0.96 }),
  silver: material(C.silver, { roughness: 0.28, metalness: 0.76 }),
  gold: material(C.gold, { roughness: 0.3, metalness: 0.7 }),
  teal: material(C.teal),
  rubber: material(C.rubber, { roughness: 0.92 }),
  frame: material(C.redFrame, { roughness: 0.3, metalness: 0.08 }),
  glass: material(C.cyan, {
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
  }),
  glowCyan: material(C.cyan, {
    roughness: 0.2,
    emissive: C.cyan,
    emissiveIntensity: 2,
  }),
  glowPink: material(C.pink, {
    roughness: 0.2,
    emissive: C.pink,
    emissiveIntensity: 1.9,
  }),
  glowYellow: material(C.yellow, {
    roughness: 0.2,
    emissive: C.yellow,
    emissiveIntensity: 1.8,
  }),
  glowViolet: material(C.violet, {
    roughness: 0.2,
    emissive: C.violet,
    emissiveIntensity: 1.8,
  }),
};

const RAINBOW = [
  M.pink,
  M.orange,
  M.yellow,
  M.green,
  M.cyan,
  M.violet,
];

function group(name: string) {
  const result = new THREE.Group();
  result.name = name;
  return result;
}

function mesh(
  geometry: THREE.BufferGeometry,
  meshMaterial: THREE.Material,
  name: string,
  position: [number, number, number] = [0, 0, 0],
) {
  const result = new THREE.Mesh(geometry, meshMaterial);
  result.name = name;
  result.position.set(...position);
  result.castShadow = true;
  result.receiveShadow = true;
  return result;
}

function box(
  name: string,
  size: [number, number, number],
  meshMaterial: THREE.Material,
  position: [number, number, number],
) {
  return mesh(
    new THREE.BoxGeometry(size[0], size[1], size[2]),
    meshMaterial,
    name,
    position,
  );
}

function sphere(
  name: string,
  radius: number,
  meshMaterial: THREE.Material,
  position: [number, number, number],
  scale: [number, number, number] = [1, 1, 1],
  segments = 12,
) {
  const result = mesh(
    new THREE.SphereGeometry(
      radius,
      segments,
      Math.max(6, Math.floor(segments / 2)),
    ),
    meshMaterial,
    name,
    position,
  );

  result.scale.set(...scale);
  return result;
}

function cylinder(
  name: string,
  topRadius: number,
  bottomRadius: number,
  height: number,
  meshMaterial: THREE.Material,
  position: [number, number, number],
  segments = 10,
) {
  return mesh(
    new THREE.CylinderGeometry(
      topRadius,
      bottomRadius,
      height,
      segments,
    ),
    meshMaterial,
    name,
    position,
  );
}

function cone(
  name: string,
  radius: number,
  height: number,
  meshMaterial: THREE.Material,
  position: [number, number, number],
  segments = 8,
) {
  return mesh(
    new THREE.ConeGeometry(radius, height, segments),
    meshMaterial,
    name,
    position,
  );
}

function torus(
  name: string,
  radius: number,
  tubeRadius: number,
  meshMaterial: THREE.Material,
  position: [number, number, number],
  segments = 14,
  arc = Math.PI * 2,
) {
  return mesh(
    new THREE.TorusGeometry(
      radius,
      tubeRadius,
      8,
      segments,
      arc,
    ),
    meshMaterial,
    name,
    position,
  );
}

function addCrystal(
  parent: THREE.Object3D,
  position: [number, number, number],
  scale = 1,
  meshMaterial: THREE.Material = M.glowCyan,
) {
  const result = mesh(
    new THREE.OctahedronGeometry(0.16 * scale, 0),
    meshMaterial,
    'crystal',
    position,
  );

  result.scale.set(0.72, 1.7, 0.72);
  parent.add(result);
  return result;
}

function addPixelCluster(
  parent: THREE.Object3D,
  origin: [number, number, number],
  count: number,
  materials: THREE.Material[],
  spread = 0.22,
) {
  for (let i = 0; i < count; i += 1) {
    const size = 0.035 + (i % 3) * 0.012;
    const pixel = box(
      'pixel-spark',
      [size, size, size],
      materials[i % materials.length],
      [
        origin[0] + Math.sin(i * 3.7) * spread,
        origin[1] + (((i * 7) % 11) / 11) * spread,
        origin[2] + Math.cos(i * 2.9) * spread,
      ],
    );

    pixel.rotation.set(i * 0.2, i * 0.5, 0);
    pixel.userData.animation = 'float';
    pixel.userData.phase = i * 0.73;
    parent.add(pixel);
  }
}

function addVisorEyes(
  parent: THREE.Object3D,
  y: number,
  z: number,
  distance = 0.11,
  scale = 1,
  eyeMaterial: THREE.Material = M.glowYellow,
) {
  parent.add(
    box(
      'visor-eye-left',
      [0.09 * scale, 0.025 * scale, 0.012],
      eyeMaterial,
      [-distance, y, z],
    ),
    box(
      'visor-eye-right',
      [0.09 * scale, 0.025 * scale, 0.012],
      eyeMaterial,
      [distance, y, z],
    ),
  );
}

function addTinyFlower(
  parent: THREE.Object3D,
  position: [number, number, number],
  color: THREE.Material,
  scale = 1,
) {
  const flower = group('tiny-flower');
  flower.position.set(...position);

  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2;
    flower.add(
      sphere(
        'petal',
        0.025 * scale,
        color,
        [
          Math.cos(angle) * 0.035 * scale,
          Math.sin(angle) * 0.035 * scale,
          0,
        ],
        [1.2, 0.7, 0.5],
        7,
      ),
    );
  }

  flower.add(
    sphere(
      'flower-centre',
      0.018 * scale,
      M.glowYellow,
      [0, 0, 0.012],
      [1, 1, 0.5],
      7,
    ),
  );

  parent.add(flower);
}

function addStitches(
  parent: THREE.Object3D,
  y: number,
  z: number,
  width: number,
  count: number,
  meshMaterial: THREE.Material = M.ink,
) {
  for (let i = 0; i < count; i += 1) {
    const x = -width / 2 + (width * i) / Math.max(1, count - 1);
    const stitch = box(
      'costume-stitch',
      [0.012, 0.035, 0.008],
      meshMaterial,
      [x, y, z],
    );
    stitch.rotation.z = i % 2 === 0 ? 0.22 : -0.22;
    parent.add(stitch);
  }
}

function addRivets(
  parent: THREE.Object3D,
  positions: Array<[number, number, number]>,
  meshMaterial: THREE.Material = M.silver,
  radius = 0.012,
) {
  for (const position of positions) {
    parent.add(
      sphere('rivet', radius, meshMaterial, position, [1, 1, 0.65], 7),
    );
  }
}

/* ------------------------------------------------------------------ */
/* Kart construction                                                   */
/* ------------------------------------------------------------------ */

function makeWheel(
  name: string,
  radius: number,
  width: number,
  position: [number, number, number],
  hubMaterial: THREE.Material,
  rear = false,
) {
  const result = group(name);

  const tyre = cylinder(
    'tyre',
    radius,
    radius,
    width,
    M.rubber,
    [0, 0, 0],
    18,
  );
  tyre.rotation.z = Math.PI / 2;

  const rim = cylinder(
    'rim',
    radius * 0.52,
    radius * 0.52,
    width + 0.012,
    M.silver,
    [0, 0, 0],
    14,
  );
  rim.rotation.z = Math.PI / 2;

  const hub = cylinder(
    'wheel-hub',
    radius * 0.18,
    radius * 0.18,
    width + 0.026,
    hubMaterial,
    [0, 0, 0],
    10,
  );
  hub.rotation.z = Math.PI / 2;

  result.add(tyre, rim, hub);

  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const bolt = cylinder(
      'wheel-bolt',
      0.009,
      0.009,
      0.018,
      M.ink,
      [
        width * 0.54,
        Math.cos(angle) * radius * 0.31,
        Math.sin(angle) * radius * 0.31,
      ],
      6,
    );
    bolt.rotation.z = Math.PI / 2;
    result.add(bolt);
  }

  if (rear) {
    const disc = cylinder(
      'brake-disc',
      radius * 0.34,
      radius * 0.34,
      0.012,
      M.silver,
      [-width * 0.58, 0, 0],
      18,
    );
    disc.rotation.z = Math.PI / 2;
    result.add(disc);

    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      result.add(
        sphere(
          'disc-vent',
          0.007,
          M.ink,
          [
            -width * 0.59,
            Math.cos(angle) * radius * 0.24,
            Math.sin(angle) * radius * 0.24,
          ],
          [0.55, 1, 1],
          6,
        ),
      );
    }
  }

  result.position.set(...position);
  return result;
}

function addKartNumberPlate(
  parent: THREE.Object3D,
  number: number,
  side: -1 | 1,
  accent: THREE.Material,
) {
  const plate = group('number-plate');
  plate.position.set(side * 0.49, 0.38, 0.02);
  plate.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;

  plate.add(
    box('plate', [0.18, 0.16, 0.012], M.white, [0, 0, 0]),
  );

  const bars = String(number)
    .split('')
    .slice(0, 2);

  bars.forEach((digit, digitIndex) => {
    const value = Number(digit);
    const offset = bars.length === 1 ? 0 : digitIndex === 0 ? -0.045 : 0.045;

    for (let segment = 0; segment < 5; segment += 1) {
      if ((value + segment) % 3 !== 0) {
        plate.add(
          box(
            'pixel-number-segment',
            [0.025, 0.025, 0.016],
            accent,
            [
              offset + ((segment % 2) - 0.5) * 0.025,
              0.045 - Math.floor(segment / 2) * 0.035,
              0.012,
            ],
          ),
        );
      }
    }
  });

  parent.add(plate);
}

function buildKartFrame(
  bodyMaterial: THREE.Material,
  accentMaterial: THREE.Material,
  number = 7,
) {
  const kart = group('pixelmonster-kart');
  kart.userData.dimensions = { ...KART_DIMENSIONS };

  const leftRail = cylinder(
    'frame-main-left',
    0.018,
    0.018,
    1.35,
    M.frame,
    [-0.31, 0.13, 0],
    8,
  );
  leftRail.rotation.x = Math.PI / 2;

  const rightRail = cylinder(
    'frame-main-right',
    0.018,
    0.018,
    1.35,
    M.frame,
    [0.31, 0.13, 0],
    8,
  );
  rightRail.rotation.x = Math.PI / 2;

  kart.add(leftRail, rightRail);

  for (const z of [-0.49, -0.1, 0.48]) {
    const cross = cylinder(
      'frame-crossmember',
      0.018,
      0.018,
      0.64,
      M.frame,
      [0, 0.13, z],
      8,
    );
    cross.rotation.z = Math.PI / 2;
    kart.add(cross);
  }

  for (const side of [-1, 1]) {
    const nerf = cylinder(
      'side-nerf-bar',
      0.013,
      0.013,
      0.78,
      M.frame,
      [side * 0.44, 0.16, 0.03],
      8,
    );
    nerf.rotation.x = Math.PI / 2;
    kart.add(nerf);

    const seatBrace = cylinder(
      'seat-brace',
      0.012,
      0.012,
      0.48,
      M.frame,
      [side * 0.2, 0.31, -0.36],
      8,
    );
    seatBrace.rotation.x = -0.38;
    kart.add(seatBrace);
  }

  kart.add(
    box('floor-pan', [0.64, 0.035, 1.12], M.ink, [0, 0.16, 0.05]),
    sphere(
      'nose-fairing',
      0.39,
      bodyMaterial,
      [0, 0.29, 0.68],
      [1.25, 0.43, 0.83],
      18,
    ),
    sphere(
      'left-side-pod',
      0.34,
      bodyMaterial,
      [0.43, 0.3, 0.05],
      [0.55, 0.48, 1.18],
      16,
    ),
    sphere(
      'right-side-pod',
      0.34,
      bodyMaterial,
      [-0.43, 0.3, 0.05],
      [0.55, 0.48, 1.18],
      16,
    ),
    sphere(
      'seat-back',
      0.35,
      M.ink,
      [0, 0.45, -0.25],
      [0.8, 1.05, 0.35],
      16,
    ),
    box(
      'front-bumper',
      [1.06, 0.07, 0.08],
      M.silver,
      [0, 0.16, 0.87],
    ),
    box(
      'rear-bumper',
      [1.08, 0.08, 0.08],
      M.silver,
      [0, 0.2, -0.83],
    ),
  );

  for (let i = 0; i < 12; i += 1) {
    const side = i < 6 ? -1 : 1;
    const index = i % 6;

    kart.add(
      box(
        'body-pixel-inlay',
        [0.055, 0.035, 0.08],
        index % 2 === 0 ? accentMaterial : M.yellow,
        [
          side * (0.46 + index * 0.005),
          0.35 + (index % 3) * 0.045,
          0.34 - index * 0.14,
        ],
      ),
    );
  }

  const steeringWheel = torus(
    'steering-wheel',
    0.13,
    0.025,
    M.ink,
    [0, 0.62, 0.21],
    18,
  );
  steeringWheel.rotation.x = Math.PI / 2.7;

  const steeringColumn = cylinder(
    'steering-column',
    0.018,
    0.018,
    0.47,
    M.silver,
    [0, 0.45, 0.34],
    8,
  );
  steeringColumn.rotation.x = -0.48;

  const steeringFrameLeft = cylinder(
    'steering-frame-left',
    0.012,
    0.012,
    0.5,
    M.frame,
    [-0.09, 0.32, 0.39],
    8,
  );
  steeringFrameLeft.rotation.x = -0.42;
  steeringFrameLeft.rotation.z = 0.18;

  const steeringFrameRight = steeringFrameLeft.clone();
  steeringFrameRight.name = 'steering-frame-right';
  steeringFrameRight.position.x = 0.09;
  steeringFrameRight.rotation.z = -0.18;

  kart.add(
    steeringWheel,
    steeringColumn,
    steeringFrameLeft,
    steeringFrameRight,
  );

  kart.add(
    box(
      'throttle-pedal',
      [0.1, 0.025, 0.16],
      M.silver,
      [-0.13, 0.22, 0.48],
    ),
    box(
      'brake-pedal',
      [0.1, 0.025, 0.16],
      M.silver,
      [0.13, 0.22, 0.48],
    ),
    box(
      'pedal-slide-rail',
      [0.36, 0.025, 0.04],
      M.silver,
      [0, 0.18, 0.51],
    ),
    box(
      'pedal-lock-lever',
      [0.035, 0.09, 0.025],
      accentMaterial,
      [0.24, 0.23, 0.46],
    ),
  );

  const engine = cylinder(
    'engine-cylinder',
    0.18,
    0.2,
    0.32,
    M.ink,
    [0.38, 0.36, -0.32],
    14,
  );

  kart.add(
    engine,
    box(
      'engine-head',
      [0.29, 0.22, 0.28],
      M.silver,
      [0.37, 0.48, -0.31],
    ),
    cylinder(
      'fuel-tank',
      0.13,
      0.15,
      0.26,
      M.cream,
      [0.27, 0.48, -0.04],
      12,
    ),
    box(
      'ballast-box',
      [0.24, 0.11, 0.28],
      M.black,
      [-0.23, 0.22, -0.03],
    ),
    box(
      'seat-hand-guard',
      [0.055, 0.3, 0.36],
      M.ink,
      [-0.28, 0.42, -0.36],
    ),
  );

  const exhaust = cylinder(
    'exhaust',
    0.035,
    0.05,
    0.5,
    M.silver,
    [-0.37, 0.33, -0.45],
    9,
  );
  exhaust.rotation.x = Math.PI / 2;

  const drivePulley = cylinder(
    'drive-pulley',
    0.09,
    0.09,
    0.035,
    M.silver,
    [0.43, 0.22, -0.31],
    14,
  );
  drivePulley.rotation.z = Math.PI / 2;

  const axlePulley = cylinder(
    'axle-pulley',
    0.15,
    0.15,
    0.04,
    M.silver,
    [0.43, 0.22, -0.53],
    16,
  );
  axlePulley.rotation.z = Math.PI / 2;

  const belt = torus(
    'drive-belt',
    0.17,
    0.024,
    M.rubber,
    [0.45, 0.22, -0.42],
    18,
  );
  belt.rotation.y = Math.PI / 2;
  belt.scale.set(0.72, 1, 1.1);

  const tensioner = cylinder(
    'belt-tensioner',
    0.045,
    0.045,
    0.04,
    accentMaterial,
    [0.46, 0.35, -0.43],
    12,
  );
  tensioner.rotation.z = Math.PI / 2;

  kart.add(
    exhaust,
    drivePulley,
    axlePulley,
    belt,
    tensioner,
  );

  const rearAxle = cylinder(
    'rear-axle',
    0.022,
    0.022,
    1.05,
    M.silver,
    [0, 0.14, -KART_DIMENSIONS.wheelbase / 2],
    12,
  );
  rearAxle.rotation.z = Math.PI / 2;
  kart.add(rearAxle);

  kart.add(
    makeWheel(
      'front-left-wheel',
      KART_DIMENSIONS.frontTyreRadius,
      KART_DIMENSIONS.frontTyreWidth,
      [
        -KART_DIMENSIONS.frontTrackHalf,
        KART_DIMENSIONS.frontTyreRadius,
        KART_DIMENSIONS.wheelbase / 2,
      ],
      accentMaterial,
    ),
    makeWheel(
      'front-right-wheel',
      KART_DIMENSIONS.frontTyreRadius,
      KART_DIMENSIONS.frontTyreWidth,
      [
        KART_DIMENSIONS.frontTrackHalf,
        KART_DIMENSIONS.frontTyreRadius,
        KART_DIMENSIONS.wheelbase / 2,
      ],
      accentMaterial,
    ),
    makeWheel(
      'rear-left-wheel',
      KART_DIMENSIONS.rearTyreRadius,
      KART_DIMENSIONS.rearTyreWidth,
      [
        -KART_DIMENSIONS.rearTrackHalf,
        KART_DIMENSIONS.rearTyreRadius,
        -KART_DIMENSIONS.wheelbase / 2,
      ],
      accentMaterial,
      true,
    ),
    makeWheel(
      'rear-right-wheel',
      KART_DIMENSIONS.rearTyreRadius,
      KART_DIMENSIONS.rearTyreWidth,
      [
        KART_DIMENSIONS.rearTrackHalf,
        KART_DIMENSIONS.rearTyreRadius,
        -KART_DIMENSIONS.wheelbase / 2,
      ],
      accentMaterial,
      true,
    ),
  );

  addKartNumberPlate(kart, number, -1, accentMaterial);
  addKartNumberPlate(kart, number, 1, accentMaterial);

  addRivets(kart, [
    [-0.28, 0.47, 0.54],
    [0.28, 0.47, 0.54],
    [-0.48, 0.35, 0.25],
    [0.48, 0.35, 0.25],
    [-0.48, 0.35, -0.25],
    [0.48, 0.35, -0.25],
  ]);

  const driverSocket = new THREE.Object3D();
  driverSocket.name = 'driver-socket';
  driverSocket.position.set(0, 0.25, -0.13);
  kart.add(driverSocket);

  return kart;
}

/* ------------------------------------------------------------------ */
/* Drivers                                                             */
/* ------------------------------------------------------------------ */

type DriverType =
  | 'fox'
  | 'dragon'
  | 'stag'
  | 'lynx'
  | 'badger'
  | 'ram'
  | 'otter'
  | 'lamb'
  | 'owl'
  | 'beaver'
  | 'mouse'
  | 'bear';

interface DriverProfile {
  body: THREE.Material;
  belly: THREE.Material;
  ear:
    | 'point'
    | 'horn'
    | 'leaf'
    | 'tuft'
    | 'round'
    | 'large'
    | 'curl'
    | 'none';
  tail:
    | 'striped'
    | 'spotted'
    | 'paddle'
    | 'flat'
    | 'puff'
    | 'thin'
    | 'none';
  crest:
    | 'spikes'
    | 'antlers'
    | 'moss'
    | 'wool'
    | 'feathers'
    | 'star'
    | 'none';
  wings?: boolean;
}

const DRIVER_PROFILES: Record<DriverType, DriverProfile> = {
  fox: {
    body: M.orange,
    belly: M.cream,
    ear: 'point',
    tail: 'striped',
    crest: 'none',
  },
  dragon: {
    body: M.violet,
    belly: M.pink,
    ear: 'horn',
    tail: 'none',
    crest: 'spikes',
    wings: true,
  },
  stag: {
    body: M.cyan,
    belly: M.white,
    ear: 'leaf',
    tail: 'none',
    crest: 'antlers',
  },
  lynx: {
    body: M.teal,
    belly: M.cream,
    ear: 'tuft',
    tail: 'spotted',
    crest: 'none',
  },
  badger: {
    body: M.moss,
    belly: M.white,
    ear: 'round',
    tail: 'none',
    crest: 'moss',
  },
  ram: {
    body: M.silver,
    belly: M.cream,
    ear: 'curl',
    tail: 'none',
    crest: 'none',
  },
  otter: {
    body: M.blue,
    belly: M.cream,
    ear: 'round',
    tail: 'paddle',
    crest: 'none',
  },
  lamb: {
    body: M.white,
    belly: M.pink,
    ear: 'round',
    tail: 'puff',
    crest: 'wool',
  },
  owl: {
    body: M.violet,
    belly: M.gold,
    ear: 'tuft',
    tail: 'none',
    crest: 'feathers',
    wings: true,
  },
  beaver: {
    body: M.wood,
    belly: M.cream,
    ear: 'round',
    tail: 'flat',
    crest: 'none',
  },
  mouse: {
    body: M.rose,
    belly: M.white,
    ear: 'large',
    tail: 'thin',
    crest: 'none',
  },
  bear: {
    body: M.deepViolet,
    belly: M.cream,
    ear: 'round',
    tail: 'none',
    crest: 'star',
  },
};

export function buildAnimalDriver(type: DriverType) {
  const profile = DRIVER_PROFILES[type];
  const driver = group(`${type}-costume-driver`);
  driver.userData.driverType = type;

  driver.add(
    sphere(
      'padded-body',
      0.22,
      profile.body,
      [0, 0.3, 0],
      [1.05, 1.12, 0.82],
      15,
    ),
    sphere(
      'belly-panel',
      0.16,
      profile.belly,
      [0, 0.29, 0.135],
      [0.75, 1, 0.22],
      12,
    ),
  );

  addStitches(driver, 0.3, 0.174, 0.18, 6, M.ink);

  for (const side of [-1, 1]) {
    const arm = cylinder(
      'plush-arm',
      0.07,
      0.085,
      0.3,
      profile.body,
      [side * 0.22, 0.34, 0.11],
      9,
    );
    arm.rotation.z = side * 0.7;
    arm.rotation.x = -0.35;

    const leg = cylinder(
      'short-leg',
      0.085,
      0.1,
      0.25,
      profile.body,
      [side * 0.12, 0.12, 0.06],
      9,
    );
    leg.rotation.x = Math.PI / 2.8;

    driver.add(
      arm,
      leg,
      sphere(
        'paw',
        0.085,
        profile.belly,
        [side * 0.315, 0.25, 0.2],
        [1.1, 0.85, 1],
        10,
      ),
      sphere(
        'foot-paw',
        0.11,
        profile.belly,
        [side * 0.13, 0.08, 0.2],
        [0.9, 0.7, 1.25],
        10,
      ),
    );

    for (let claw = 0; claw < 3; claw += 1) {
      driver.add(
        box(
          'soft-claw',
          [0.012, 0.02, 0.035],
          M.ink,
          [
            side * 0.13 + (claw - 1) * 0.025,
            0.07,
            0.305,
          ],
        ),
      );
    }
  }

  driver.add(
    sphere(
      'oversized-costume-helmet',
      0.31,
      profile.body,
      [0, 0.65, 0],
      [1, 0.96, 0.9],
      18,
    ),
    box(
      'dark-visor',
      [0.42, 0.13, 0.045],
      M.ink,
      [0, 0.66, 0.278],
    ),
    box(
      'visor-highlight',
      [0.3, 0.018, 0.01],
      M.glass,
      [-0.035, 0.708, 0.305],
    ),
  );

  addVisorEyes(driver, 0.67, 0.306);
  addRivets(driver, [
    [-0.22, 0.67, 0.24],
    [0.22, 0.67, 0.24],
  ], M.silver, 0.009);

  for (const side of [-1, 1]) {
    if (profile.ear === 'point') {
      const ear = cone(
        'fox-ear',
        0.13,
        0.36,
        profile.body,
        [side * 0.19, 0.96, 0],
        5,
      );
      ear.rotation.z = side * -0.16;

      const inner = cone(
        'ear-inner',
        0.065,
        0.22,
        M.pink,
        [side * 0.19, 0.97, 0.035],
        5,
      );
      inner.rotation.z = side * -0.16;

      driver.add(ear, inner);
    }

    if (profile.ear === 'horn') {
      const horn = cone(
        'dragon-horn',
        0.075,
        0.3,
        M.yellow,
        [side * 0.21, 0.91, 0],
        8,
      );
      horn.rotation.z = side * -0.38;
      driver.add(horn);
    }

    if (profile.ear === 'leaf') {
      driver.add(
        sphere(
          'deer-ear',
          0.11,
          profile.belly,
          [side * 0.29, 0.84, 0],
          [1.3, 0.55, 0.7],
          10,
        ),
      );
    }

    if (profile.ear === 'tuft') {
      const ear = cone(
        'lynx-ear',
        0.07,
        0.4,
        profile.body,
        [side * 0.17, 0.98, 0],
        4,
      );
      ear.rotation.z = side * -0.1;
      driver.add(
        ear,
        cone(
          'ear-tuft',
          0.03,
          0.14,
          M.ink,
          [side * 0.17, 1.2, 0],
          4,
        ),
      );
    }

    if (profile.ear === 'round') {
      driver.add(
        sphere(
          'round-ear',
          0.1,
          profile.body,
          [side * 0.25, 0.86, 0],
          [1, 1, 0.6],
          10,
        ),
      );
    }

    if (profile.ear === 'large') {
      driver.add(
        sphere(
          'large-mouse-ear',
          0.17,
          profile.body,
          [side * 0.26, 0.88, -0.02],
          [1, 1, 0.45],
          12,
        ),
        sphere(
          'mouse-ear-inner',
          0.1,
          profile.belly,
          [side * 0.26, 0.88, 0.04],
          [1, 1, 0.4],
          10,
        ),
      );
    }

    if (profile.ear === 'curl') {
      driver.add(
        torus(
          'ram-horn',
          0.1,
          0.04,
          M.gold,
          [side * 0.27, 0.78, 0],
          12,
        ),
      );
    }
  }

  if (profile.tail !== 'none') {
    const tail = group(`${profile.tail}-tail`);

    if (profile.tail === 'striped') {
      for (let i = 0; i < 6; i += 1) {
        tail.add(
          sphere(
            'tail-segment',
            0.105,
            i === 5
              ? profile.belly
              : i % 2 === 0
                ? M.rose
                : profile.body,
            [0, 0.1 + i * 0.08, 0],
            [1, 1.1, 1],
            10,
          ),
        );
      }
    }

    if (profile.tail === 'spotted') {
      for (let i = 0; i < 5; i += 1) {
        tail.add(
          sphere(
            'tail-segment',
            0.08,
            i % 2 === 0 ? profile.belly : profile.body,
            [0, 0.1 + i * 0.07, 0],
            [1, 1.1, 1],
            9,
          ),
        );
      }
    }

    if (profile.tail === 'paddle') {
      tail.add(
        box(
          'otter-paddle-tail',
          [0.1, 0.4, 0.05],
          profile.body,
          [0, 0.2, 0],
        ),
      );
    }

    if (profile.tail === 'flat') {
      tail.add(
        box(
          'beaver-tail',
          [0.22, 0.06, 0.3],
          M.chocolate,
          [0, 0.1, -0.1],
        ),
      );

      for (let i = -1; i <= 1; i += 1) {
        const line = box(
          'tail-texture-line',
          [0.18, 0.008, 0.014],
          M.ink,
          [0, 0.13 + i * 0.05, 0.06],
        );
        line.rotation.z = i * 0.25;
        tail.add(line);
      }
    }

    if (profile.tail === 'puff') {
      tail.add(
        sphere('wool-tail', 0.14, M.white, [0, 0.12, 0], [1, 1, 1], 10),
      );
    }

    if (profile.tail === 'thin') {
      const thinTail = cylinder(
        'mouse-tail',
        0.02,
        0.02,
        0.4,
        M.rose,
        [0, 0.2, 0],
        6,
      );
      thinTail.rotation.x = 0.6;
      tail.add(thinTail);
    }

    tail.position.set(-0.23, 0.18, -0.18);
    tail.rotation.z = 0.6;
    driver.add(tail);
  }

  if (profile.crest === 'spikes') {
    for (let i = 0; i < 5; i += 1) {
      driver.add(
        cone(
          'dragon-back-spike',
          0.055,
          0.15,
          M.yellow,
          [0, 0.63 - i * 0.1, -0.21],
          5,
        ),
      );
    }
  }

  if (profile.crest === 'antlers') {
    for (const side of [-1, 1]) {
      const antler = group('crystal-antler');
      const stem = cylinder(
        'antler-stem',
        0.025,
        0.035,
        0.42,
        M.glowCyan,
        [side * 0.2, 0.99, 0],
        6,
      );
      stem.rotation.z = side * -0.35;
      antler.add(stem);
      addCrystal(antler, [side * 0.3, 1.12, 0], 0.5, M.glowCyan);
      addCrystal(antler, [side * 0.13, 1.15, 0], 0.4, M.glowPink);
      driver.add(antler);
    }
  }

  if (profile.crest === 'moss') {
    addPixelCluster(driver, [0, 0.82, 0], 7, [M.green, M.leaf], 0.22);
    addTinyFlower(driver, [-0.1, 0.91, 0.04], M.pink, 0.9);
    addTinyFlower(driver, [0.13, 0.87, 0.03], M.cyan, 0.7);
  }

  if (profile.crest === 'wool') {
    for (let i = 0; i < 9; i += 1) {
      const angle = (i / 9) * Math.PI * 2;
      driver.add(
        sphere(
          'wool-curl',
          0.08,
          M.white,
          [
            Math.cos(angle) * 0.28,
            0.82 + Math.sin(angle * 2) * 0.03,
            Math.sin(angle) * 0.2,
          ],
          [1, 1, 1],
          8,
        ),
      );
    }
  }

  if (profile.crest === 'feathers') {
    for (let i = 0; i < 3; i += 1) {
      const feather = cone(
        'owl-feather',
        0.04,
        0.16,
        M.gold,
        [(i - 1) * 0.08, 0.9, 0],
        4,
      );
      feather.rotation.z = (i - 1) * 0.18;
      driver.add(feather);
    }
  }

  if (profile.crest === 'star') {
    const star = mesh(
      new THREE.OctahedronGeometry(0.07, 0),
      M.glowYellow,
      'helmet-star',
      [0, 0.96, 0],
    );
    star.scale.set(1, 1.35, 0.5);
    driver.add(star);
  }

  if (profile.wings) {
    for (const side of [-1, 1]) {
      const wing = cone(
        'costume-wing',
        0.17,
        0.42,
        type === 'dragon' ? M.pink : M.gold,
        [side * 0.28, 0.39, -0.1],
        3,
      );
      wing.rotation.z = side * 1.05;
      driver.add(wing);
    }
  }

  if (type === 'beaver') {
    driver.add(
      box('visor-tooth-left', [0.07, 0.09, 0.025], M.white, [-0.04, 0.57, 0.3]),
      box('visor-tooth-right', [0.07, 0.09, 0.025], M.white, [0.04, 0.57, 0.3]),
    );
  }

  if (type === 'owl') {
    driver.add(
      torus('left-eye-frame', 0.1, 0.018, M.gold, [-0.11, 0.67, 0.305], 12),
      torus('right-eye-frame', 0.1, 0.018, M.gold, [0.11, 0.67, 0.305], 12),
    );
  }

  addPixelCluster(driver, [0, 0.78, 0.24], 6, [M.glowYellow, M.glowPink], 0.18);
  return driver;
}

function attachDriver(kart: THREE.Group, type: DriverType) {
  const socket = kart.getObjectByName('driver-socket');

  if (!socket) {
    throw new Error('Kart does not contain a driver-socket.');
  }

  const driver = buildAnimalDriver(type);
  driver.rotation.y = Math.PI;
  socket.add(driver);
  return kart;
}

/* ------------------------------------------------------------------ */
/* Kart variants                                                       */
/* ------------------------------------------------------------------ */

function buildSporeFoxKart() {
  const kart = buildKartFrame(M.green, M.pink, 13);

  kart.add(
    sphere(
      'mushroom-nose-cap',
      0.34,
      M.pink,
      [0, 0.52, 0.69],
      [0.95, 0.3, 0.8],
      16,
    ),
  );

  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2;
    kart.add(
      sphere(
        'cap-spot',
        0.035 + (i % 2) * 0.01,
        i % 3 === 0 ? M.glowCyan : M.cream,
        [
          Math.cos(angle) * 0.19,
          0.615,
          0.69 + Math.sin(angle) * 0.15,
        ],
        [1, 0.45, 1],
        8,
      ),
    );
  }

  for (const side of [-1, 1]) {
    const leaf = cone(
      'leaf-fin',
      0.14,
      0.38,
      M.leaf,
      [side * 0.42, 0.49, -0.28],
      4,
    );
    leaf.rotation.z = side * 0.9;
    kart.add(leaf);

    addTinyFlower(
      kart,
      [side * 0.47, 0.47, -0.05],
      side > 0 ? M.cyan : M.yellow,
      1.2,
    );
  }

  addPixelCluster(kart, [0, 0.5, -0.68], 16, [M.glowCyan, M.glowPink], 0.38);
  return attachDriver(kart, 'fox');
}

function buildEmberDragonKart() {
  const kart = buildKartFrame(M.violet, M.orange, 8);

  kart.add(
    sphere(
      'dragon-nose',
      0.28,
      M.orange,
      [0, 0.47, 0.7],
      [1.1, 0.75, 1],
      16,
    ),
  );

  for (let i = 0; i < 7; i += 1) {
    const tooth = cone(
      'dragon-tooth',
      0.028,
      0.1 + (i % 2) * 0.025,
      M.cream,
      [(i - 3) * 0.07, 0.35, 0.94],
      5,
    );
    tooth.rotation.x = Math.PI;
    kart.add(tooth);
  }

  for (const side of [-1, 1]) {
    const wing = cone(
      'kart-dragon-wing',
      0.28,
      0.68,
      M.pink,
      [side * 0.54, 0.56, -0.28],
      3,
    );
    wing.rotation.z = side * 1.13;
    kart.add(wing);

    const horn = cone(
      'nose-horn',
      0.055,
      0.28,
      M.yellow,
      [side * 0.2, 0.66, 0.78],
      7,
    );
    horn.rotation.x = -0.25;
    kart.add(horn);
  }

  for (let i = 0; i < 5; i += 1) {
    kart.add(
      cone(
        'rear-flame-spike',
        0.045,
        0.17,
        i % 2 === 0 ? M.glowYellow : M.glowPink,
        [(i - 2) * 0.1, 0.48, -0.78],
        5,
      ),
    );
  }

  return attachDriver(kart, 'dragon');
}

function buildCrystalStagKart() {
  const kart = buildKartFrame(M.cyan, M.deepViolet, 22);

  for (let i = 0; i < 11; i += 1) {
    addCrystal(
      kart,
      [
        (i - 5) * 0.085,
        0.45 + (i % 3) * 0.06,
        -0.72 + i * 0.025,
      ],
      0.42 + (i % 3) * 0.15,
      i % 2 === 0 ? M.glowCyan : M.glowPink,
    );
  }

  for (const side of [-1, 1]) {
    const guard = cylinder(
      'antler-bumper-guard',
      0.018,
      0.026,
      0.65,
      M.glowCyan,
      [side * 0.38, 0.54, 0.55],
      6,
    );
    guard.rotation.z = side * 0.55;
    guard.rotation.x = 0.3;
    kart.add(guard);
    addCrystal(kart, [side * 0.55, 0.78, 0.52], 0.65, M.glowCyan);
  }

  return attachDriver(kart, 'stag');
}

function buildRainbowGliderKart() {
  const kart = buildKartFrame(M.pink, M.cyan, 6);

  for (let i = 0; i < 6; i += 1) {
    kart.add(
      box(
        'rainbow-body-stripe',
        [0.085, 0.032, 1.08],
        RAINBOW[i],
        [(-2.5 + i) * 0.09, 0.47, -0.05],
      ),
    );
  }

  for (const wheelName of [
    'front-left-wheel',
    'front-right-wheel',
    'rear-left-wheel',
    'rear-right-wheel',
  ]) {
    const wheel = kart.getObjectByName(wheelName);
    if (!wheel) continue;

    RAINBOW.forEach((stripeMaterial, index) => {
      const stripe = torus(
        'rainbow-tyre-stripe',
        wheelName.includes('rear') ? 0.142 : 0.129,
        0.006,
        stripeMaterial,
        [0, 0, 0],
        18,
      );
      stripe.rotation.y = Math.PI / 2;
      stripe.position.x = -0.035 + index * 0.014;
      wheel.add(stripe);
    });
  }

  kart.add(
    torus('rainbow-arc', 0.31, 0.025, M.glowCyan, [0, 0.69, -0.58], 18, Math.PI),
  );

  return attachDriver(kart, 'lynx');
}

function buildCottonLambKart() {
  const kart = buildKartFrame(M.white, M.pink, 9);

  for (let i = 0; i < 11; i += 1) {
    const angle = (i / 11) * Math.PI * 2;
    kart.add(
      sphere(
        'cotton-puff',
        0.17 + (i % 3) * 0.025,
        i % 3 === 0 ? M.glowPink : i % 2 === 0 ? M.white : M.pink,
        [
          Math.cos(angle) * 0.42,
          0.45 + (i % 2) * 0.04,
          0.05 + Math.sin(angle) * 0.5,
        ],
        [1, 0.8, 1],
        11,
      ),
    );
  }

  for (const side of [-1, 1]) {
    kart.add(
      torus(
        'spiral-horn-fender',
        0.1,
        0.025,
        M.gold,
        [side * 0.46, 0.51, 0.43],
        12,
      ),
    );
  }

  return attachDriver(kart, 'lamb');
}

function buildMossBadgerKart() {
  const kart = buildKartFrame(M.moss, M.gold, 31);

  for (let i = 0; i < 4; i += 1) {
    kart.add(
      torus(
        'forest-rune',
        0.09 + i * 0.03,
        0.014,
        i % 2 === 0 ? M.glowCyan : M.glowYellow,
        [0, 0.5, -0.61],
        14,
      ),
    );
  }

  addPixelCluster(kart, [0, 0.52, -0.1], 13, [M.green, M.leaf], 0.32);

  for (let i = 0; i < 8; i += 1) {
    addTinyFlower(
      kart,
      [
        -0.38 + (i % 4) * 0.25,
        0.47 + (i % 2) * 0.03,
        -0.45 + Math.floor(i / 4) * 0.38,
      ],
      i % 2 === 0 ? M.pink : M.cyan,
      0.8,
    );
  }

  return attachDriver(kart, 'badger');
}

function buildClockworkBotKart() {
  const kart = buildKartFrame(M.cyan, M.orange, 4);

  kart.add(
    box('robot-face', [0.5, 0.3, 0.3], M.cyan, [0, 0.6, 0.5]),
    torus('wind-up-key', 0.15, 0.04, M.gold, [0, 0.68, -0.78], 14),
  );

  addVisorEyes(kart, 0.62, 0.66, 0.1, 1.4, M.glowCyan);

  const key = kart.getObjectByName('wind-up-key');
  if (key) key.rotation.y = Math.PI / 2;

  for (const side of [-1, 1]) {
    kart.add(
      torus(
        'clockwork-gear',
        0.12,
        0.035,
        M.gold,
        [side * 0.44, 0.45, -0.54],
        10,
      ),
    );
  }

  return attachDriver(kart, 'beaver');
}

function buildTreasureKart() {
  const kart = buildKartFrame(M.wood, M.gold, 17);

  kart.add(
    box('treasure-chest', [0.7, 0.4, 0.9], M.wood, [0, 0.42, -0.05]),
    box('chest-band', [0.74, 0.08, 0.94], M.gold, [0, 0.52, -0.05]),
    box('chest-lock', [0.1, 0.12, 0.05], M.gold, [0, 0.42, 0.42]),
  );

  addRivets(kart, [
    [-0.31, 0.52, 0.38],
    [0.31, 0.52, 0.38],
    [-0.31, 0.52, -0.48],
    [0.31, 0.52, -0.48],
  ], M.gold, 0.025);

  addPixelCluster(kart, [0, 0.6, -0.05], 12, [M.glowYellow, M.gold], 0.3);
  return attachDriver(kart, 'badger');
}

function buildKnightJoustKart() {
  const kart = buildKartFrame(M.stone, M.pink, 11);

  const lance = cylinder(
    'jousting-lance',
    0.03,
    0.06,
    1.5,
    M.wood,
    [0.42, 0.5, 0.4],
    8,
  );
  lance.rotation.x = Math.PI / 2;

  const tip = cone(
    'lance-tip',
    0.07,
    0.24,
    M.silver,
    [0.42, 0.5, 1.2],
    8,
  );
  tip.rotation.x = -Math.PI / 2;

  kart.add(
    lance,
    tip,
    box('side-shield', [0.08, 0.4, 0.34], M.pink, [-0.46, 0.5, 0.1]),
    cone('helmet-plume', 0.06, 0.35, M.glowPink, [0, 0.82, -0.15], 5),
  );

  addRivets(kart, [
    [-0.505, 0.62, 0.22],
    [-0.505, 0.38, 0.22],
    [-0.505, 0.62, -0.02],
    [-0.505, 0.38, -0.02],
  ], M.gold);

  return attachDriver(kart, 'ram');
}

function buildGrinMawKart() {
  const kart = buildKartFrame(M.green, M.pink, 19);

  kart.add(
    sphere('monster-eye-left', 0.13, M.white, [-0.26, 0.52, 0.4], [1, 1, 1], 12),
    sphere('monster-eye-right', 0.13, M.white, [0.26, 0.52, 0.4], [1, 1, 1], 12),
    sphere('monster-pupil-left', 0.06, M.ink, [-0.26, 0.52, 0.5], [1, 1, 0.7], 10),
    sphere('monster-pupil-right', 0.06, M.ink, [0.26, 0.52, 0.5], [1, 1, 0.7], 10),
  );

  for (let i = 0; i < 7; i += 1) {
    const tooth = cone(
      'monster-tooth',
      0.04,
      0.12,
      M.white,
      [(i - 3) * 0.1, 0.28 + (i % 2) * 0.025, 0.72],
      5,
    );
    tooth.rotation.x = Math.PI;
    kart.add(tooth);
  }

  for (const side of [-1, 1]) {
    kart.add(
      sphere(
        'monster-cheek',
        0.09,
        M.glowPink,
        [side * 0.32, 0.34, 0.73],
        [1.2, 0.7, 0.5],
        10,
      ),
    );
  }

  return attachDriver(kart, 'lynx');
}

function buildPrismShardKart() {
  const kart = buildKartFrame(M.violet, M.cyan, 25);

  for (let i = 0; i < 9; i += 1) {
    addCrystal(
      kart,
      [
        (i - 4) * 0.13,
        0.5 + (i % 2) * 0.2,
        -0.4 + i * 0.09,
      ],
      0.65 + (i % 3) * 0.18,
      i % 2 === 0 ? M.glowCyan : M.glowViolet,
    );
  }

  for (const side of [-1, 1]) {
    const prismFin = mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      side > 0 ? M.glowPink : M.glowCyan,
      'prism-side-fin',
      [side * 0.5, 0.48, 0.08],
    );
    prismFin.scale.set(0.45, 1, 1.8);
    kart.add(prismFin);
  }

  return attachDriver(kart, 'stag');
}

function buildMoonLanternKart() {
  const kart = buildKartFrame(M.deepViolet, M.gold, 12);

  kart.add(
    cylinder('lantern-frame', 0.32, 0.4, 0.6, M.deepViolet, [0, 0.55, 0], 10),
    cylinder('lantern-light', 0.26, 0.32, 0.46, M.glowYellow, [0, 0.55, 0], 10),
    torus('lantern-handle', 0.3, 0.03, M.gold, [0, 0.88, 0], 18, Math.PI),
  );

  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    kart.add(
      box(
        'lantern-cutout',
        [0.05, 0.18, 0.02],
        M.glowCyan,
        [
          Math.cos(angle) * 0.29,
          0.55,
          Math.sin(angle) * 0.29,
        ],
      ),
    );
  }

  return attachDriver(kart, 'owl');
}

function buildFireflyCarriageKart() {
  const kart = buildKartFrame(M.violet, M.gold, 16);

  for (const x of [-0.4, 0.4]) {
    for (const z of [-0.4, 0.4]) {
      kart.add(
        sphere('firefly-lamp', 0.08, M.glowYellow, [x, 0.62, z], [1, 1, 1], 10),
      );
    }
  }

  kart.add(
    torus('carriage-roof', 0.44, 0.06, M.gold, [0, 0.9, 0.1], 18, Math.PI),
  );

  addPixelCluster(kart, [0, 0.72, -0.1], 15, [M.glowYellow, M.glowCyan], 0.48);
  return attachDriver(kart, 'owl');
}

function buildPixelBugKart() {
  const kart = buildKartFrame(M.green, M.cyan, 3);

  for (let i = 0; i < 12; i += 1) {
    kart.add(
      box(
        'voxel-shell',
        [0.18, 0.18, 0.18],
        i % 3 === 0 ? M.glowCyan : i % 2 === 0 ? M.green : M.cyan,
        [
          ((i % 3) - 1) * 0.22,
          0.49 + Math.floor(i / 9) * 0.18,
          -0.42 + Math.floor((i % 9) / 3) * 0.28,
        ],
      ),
    );
  }

  for (const side of [-1, 1]) {
    kart.add(
      cylinder(
        'bug-antenna',
        0.012,
        0.018,
        0.35,
        M.ink,
        [side * 0.18, 0.72, 0.56],
        6,
      ),
      sphere(
        'antenna-light',
        0.04,
        side > 0 ? M.glowPink : M.glowYellow,
        [side * 0.18, 0.9, 0.56],
        [1, 1, 1],
        7,
      ),
    );
  }

  return attachDriver(kart, 'beaver');
}

function buildTurboFinKart() {
  const kart = buildKartFrame(M.cyan, M.ink, 1);

  kart.add(
    box('giant-rear-wing', [1.3, 0.08, 0.25], M.cyan, [0, 0.82, -0.6]),
    box('wing-support-left', [0.06, 0.4, 0.06], M.ink, [-0.38, 0.6, -0.59]),
    box('wing-support-right', [0.06, 0.4, 0.06], M.ink, [0.38, 0.6, -0.59]),
  );

  for (const side of [-1, 1]) {
    kart.add(
      cone(
        'turbo-exhaust-flame',
        0.06,
        0.35,
        side > 0 ? M.glowCyan : M.glowPink,
        [side * 0.28, 0.29, -0.98],
        8,
      ),
    );
  }

  addRivets(kart, [
    [-0.55, 0.82, -0.48],
    [0.55, 0.82, -0.48],
    [-0.55, 0.82, -0.72],
    [0.55, 0.82, -0.72],
  ]);

  return attachDriver(kart, 'otter');
}

function buildTeacupKart() {
  const kart = buildKartFrame(M.white, M.cyan, 5);

  kart.add(
    cylinder('teacup-body', 0.4, 0.3, 0.5, M.white, [0, 0.5, -0.05], 16),
    torus('teacup-handle', 0.18, 0.04, M.white, [-0.5, 0.5, -0.05], 16),
    cylinder('tea-surface', 0.36, 0.28, 0.1, M.wood, [0, 0.72, -0.05], 16),
  );

  const handle = kart.getObjectByName('teacup-handle');
  if (handle) handle.rotation.y = Math.PI / 2;

  for (let i = 0; i < 10; i += 1) {
    addTinyFlower(
      kart,
      [
        Math.cos((i / 10) * Math.PI * 2) * 0.32,
        0.55,
        -0.05 + Math.sin((i / 10) * Math.PI * 2) * 0.32,
      ],
      i % 2 === 0 ? M.pink : M.cyan,
      0.7,
    );
  }

  addPixelCluster(kart, [0, 0.76, -0.05], 8, [M.white, M.glowCyan], 0.18);
  return attachDriver(kart, 'mouse');
}

function buildStarOtterKart() {
  const kart = buildKartFrame(M.blue, M.gold, 27);

  for (let i = 0; i < 7; i += 1) {
    const star = mesh(
      new THREE.OctahedronGeometry(0.05 + (i % 2) * 0.018, 0),
      i % 2 === 0 ? M.glowYellow : M.glowCyan,
      'star-inlay',
      [(i - 3) * 0.12, 0.5, -0.62 + (i % 2) * 0.04],
    );
    star.scale.set(1, 1.3, 0.4);
    kart.add(star);
  }

  for (const side of [-1, 1]) {
    const wave = torus(
      'water-wave-fin',
      0.16,
      0.022,
      M.glowCyan,
      [side * 0.45, 0.47, 0.05],
      14,
      Math.PI,
    );
    wave.rotation.y = side * Math.PI / 2;
    kart.add(wave);
  }

  addPixelCluster(kart, [0, 0.5, -0.72], 13, [M.glowCyan, M.glowYellow], 0.32);
  return attachDriver(kart, 'otter');
}

function buildMoonBearKart() {
  const kart = buildKartFrame(M.deepViolet, M.cream, 10);

  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2;
    kart.add(
      sphere(
        'bear-cloud-fluff',
        0.2 + (i % 2) * 0.025,
        i % 3 === 0 ? M.glowViolet : M.deepViolet,
        [
          Math.cos(angle) * 0.4,
          0.44 + (i % 2) * 0.03,
          0.05 + Math.sin(angle) * 0.45,
        ],
        [1, 0.85, 1],
        11,
      ),
    );
  }

  kart.add(
    sphere('moon-bear-nose', 0.08, M.glowYellow, [0, 0.5, 0.5], [1, 0.8, 0.7], 9),
    torus('crescent-ornament', 0.16, 0.035, M.gold, [0, 0.68, 0.62], 16, Math.PI * 1.55),
  );

  return attachDriver(kart, 'bear');
}

function buildCandyKart() {
  const kart = buildKartFrame(M.pink, M.yellow, 24);

  for (let i = 0; i < 8; i += 1) {
    kart.add(
      sphere(
        'wrapped-candy',
        0.09,
        RAINBOW[i % RAINBOW.length],
        [(i - 3.5) * 0.12, 0.49 + (i % 2) * 0.04, -0.5 + (i % 3) * 0.25],
        [1.25, 0.8, 0.8],
        9,
      ),
    );
  }

  for (const side of [-1, 1]) {
    const candyPole = cylinder(
      'candy-cane-fin',
      0.025,
      0.025,
      0.48,
      side > 0 ? M.white : M.pink,
      [side * 0.47, 0.52, -0.25],
      8,
    );
    candyPole.rotation.z = side * 0.55;
    kart.add(candyPole);

    for (let i = 0; i < 5; i += 1) {
      kart.add(
        torus(
          'candy-cane-stripe',
          0.032,
          0.008,
          side > 0 ? M.pink : M.white,
          [side * (0.47 + i * 0.012), 0.39 + i * 0.06, -0.25],
          8,
        ),
      );
    }
  }

  return attachDriver(kart, 'mouse');
}

function buildWoodCrystalKart() {
  const kart = buildKartFrame(M.wood, M.gold, 14);

  for (const side of [-1, 1]) {
    kart.add(
      box(
        'carved-wood-side-rail',
        [0.08, 0.16, 0.82],
        M.bark,
        [side * 0.46, 0.43, -0.02],
      ),
    );

    for (let i = 0; i < 4; i += 1) {
      addCrystal(
        kart,
        [side * 0.49, 0.52 + (i % 2) * 0.07, -0.36 + i * 0.23],
        0.38,
        i % 2 === 0 ? M.glowCyan : M.glowPink,
      );
    }
  }

  kart.add(
    torus('golden-vine-left', 0.19, 0.02, M.gold, [-0.18, 0.49, 0.62], 14, Math.PI),
    torus('golden-vine-right', 0.19, 0.02, M.gold, [0.18, 0.49, 0.62], 14, Math.PI),
  );

  return attachDriver(kart, 'stag');
}

function buildClassicRetroKart() {
  const kart = buildKartFrame(M.white, M.rose, 2);

  kart.add(
    box('retro-nose-stripe', [0.16, 0.025, 0.62], M.rose, [0, 0.47, 0.57]),
    box('retro-side-stripe-left', [0.025, 0.08, 0.72], M.yellow, [-0.49, 0.38, 0.04]),
    box('retro-side-stripe-right', [0.025, 0.08, 0.72], M.yellow, [0.49, 0.38, 0.04]),
  );

  for (const side of [-1, 1]) {
    kart.add(
      sphere(
        'retro-headlight',
        0.055,
        M.glowYellow,
        [side * 0.22, 0.42, 0.82],
        [1, 0.8, 0.5],
        10,
      ),
    );
  }

  return attachDriver(kart, 'fox');
}

/* ------------------------------------------------------------------ */
/* Flora                                                               */
/* ------------------------------------------------------------------ */

function buildGiantMushroom(
  height: number,
  capMaterial: THREE.Material,
  glowMaterial: THREE.Material,
) {
  const result = group('giant-mushroom');
  result.userData.nominalHeight = height;

  const stemHeight = height * 0.72;
  const stem = cylinder(
    'twisted-stem',
    height * 0.11,
    height * 0.17,
    stemHeight,
    M.cream,
    [0, stemHeight / 2, 0],
    14,
  );
  stem.scale.x = 0.82;
  result.add(stem);

  for (let i = 0; i < 10; i += 1) {
    const band = torus(
      'stem-growth-ring',
      height * (0.092 + i * 0.0018),
      height * 0.008,
      i % 3 === 0 ? M.violet : i % 2 === 0 ? M.wood : M.bark,
      [0, height * (0.07 + i * 0.057), 0],
      16,
    );
    band.rotation.x = Math.PI / 2;
    band.scale.z = 0.82;
    result.add(band);
  }

  result.add(
    sphere(
      'enormous-cap',
      height * 0.3,
      capMaterial,
      [0, height * 0.76, 0],
      [1.35, 0.37, 1.15],
      18,
    ),
  );

  for (let i = 0; i < 22; i += 1) {
    const angle = (i / 22) * Math.PI * 2;
    const radius = height * (0.1 + (i % 4) * 0.042);

    result.add(
      sphere(
        'cap-jewel',
        height * (0.018 + (i % 3) * 0.004),
        i % 4 === 0 ? glowMaterial : i % 3 === 0 ? M.gold : M.cream,
        [
          Math.cos(angle) * radius,
          height * (0.852 + (i % 2) * 0.012),
          Math.sin(angle) * radius * 0.83,
        ],
        [1, 0.35, 1],
        8,
      ),
    );
  }

  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2;
    const gill = cylinder(
      'hanging-glow-gill',
      height * 0.007,
      height * 0.011,
      height * (0.16 + (i % 4) * 0.035),
      i % 2 === 0 ? M.glowCyan : M.glowPink,
      [
        Math.cos(angle) * height * 0.19,
        height * 0.66,
        Math.sin(angle) * height * 0.16,
      ],
      6,
    );
    gill.rotation.z = Math.sin(angle) * 0.13;
    result.add(gill);
  }

  for (let i = 0; i < 12; i += 1) {
    addTinyFlower(
      result,
      [
        Math.sin(i * 2.3) * height * 0.11,
        height * (0.08 + (i % 5) * 0.055),
        Math.cos(i * 1.7) * height * 0.08,
      ],
      i % 2 === 0 ? M.pink : M.cyan,
      height * 0.12,
    );
  }

  addPixelCluster(
    result,
    [0, height * 0.9, 0],
    26,
    [M.glowCyan, M.glowPink, M.glowYellow],
    height * 0.34,
  );

  return result;
}

function buildGiantTree(height: number) {
  const result = group('giant-fantasy-tree');
  result.userData.nominalHeight = height;

  const trunk = cylinder(
    'tree-trunk',
    height * 0.05,
    height * 0.1,
    height * 0.5,
    M.bark,
    [0, height * 0.25, 0],
    12,
  );
  trunk.rotation.z = 0.035;
  result.add(trunk);

  const crowns: Array<[number, number, number, number, THREE.Material]> = [
    [-0.28, 0.68, 0, 0.26, M.green],
    [0, 0.78, 0, 0.3, M.leaf],
    [0.3, 0.7, 0.05, 0.25, M.green],
    [0, 0.6, -0.2, 0.22, M.moss],
    [-0.22, 0.82, -0.12, 0.18, M.leaf],
  ];

  for (const [x, y, z, radius, crownMaterial] of crowns) {
    result.add(
      sphere(
        'tree-crown',
        height * radius,
        crownMaterial,
        [x * height, y * height, z * height],
        [1.3, 0.9, 1.2],
        16,
      ),
    );
  }

  result.add(
    box(
      'tiny-tree-door',
      [height * 0.04, height * 0.08, height * 0.012],
      M.violet,
      [0, height * 0.06, height * 0.052],
    ),
    sphere(
      'door-knob',
      height * 0.004,
      M.gold,
      [height * 0.012, height * 0.06, height * 0.06],
      [1, 1, 0.6],
      7,
    ),
  );

  for (let i = 0; i < 16; i += 1) {
    addTinyFlower(
      result,
      [
        Math.sin(i * 2.1) * height * 0.09,
        height * (0.02 + (i % 4) * 0.035),
        Math.cos(i * 1.6) * height * 0.07,
      ],
      i % 2 === 0 ? M.pink : M.cyan,
      height * 0.1,
    );
  }

  addPixelCluster(
    result,
    [0, height * 0.72, 0],
    22,
    [M.glowYellow, M.glowCyan],
    height * 0.22,
  );

  return result;
}

function buildArcaneTree() {
  const result = group('arcane-glow-tree');
  result.add(
    cylinder('arcane-trunk', 0.4, 0.8, 7, M.violet, [0, 3.5, 0], 10),
  );

  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2;
    const orb = sphere(
      'arcane-orb',
      0.75 + (i % 3) * 0.13,
      i % 2 === 0 ? M.glowCyan : M.glowViolet,
      [
        Math.cos(angle) * 1.45,
        6 + (i % 4) * 0.58,
        Math.sin(angle) * 1.45,
      ],
      [1, 1, 1],
      12,
    );
    orb.userData.animation = 'pulse';
    orb.userData.phase = i * 0.5;
    result.add(orb);
  }

  addPixelCluster(result, [0, 8, 0], 24, [M.glowCyan, M.glowViolet], 2.4);
  return result;
}

function buildRainbowPalm() {
  const result = group('rainbow-palm');
  result.add(
    cylinder('palm-trunk', 0.2, 0.35, 6, M.wood, [0, 3, 0], 9),
  );

  for (let i = 0; i < 10; i += 1) {
    const frond = box(
      'rainbow-frond',
      [0.4, 0.1, 2.4],
      RAINBOW[i % RAINBOW.length],
      [0, 5.6, 0],
    );
    frond.rotation.y = (i / 10) * Math.PI * 2;
    frond.rotation.x = 0.4 + (i % 2) * 0.08;
    frond.translateZ(-1);
    result.add(frond);
  }

  for (let i = 0; i < 5; i += 1) {
    result.add(
      sphere(
        'glow-fruit',
        0.18,
        i % 2 === 0 ? M.glowPink : M.glowYellow,
        [
          Math.cos((i / 5) * Math.PI * 2) * 0.45,
          5.5,
          Math.sin((i / 5) * Math.PI * 2) * 0.45,
        ],
        [1, 1, 1],
        9,
      ),
    );
  }

  return result;
}

function buildCottonCandyTree() {
  const result = group('cotton-candy-tree');
  result.add(
    cylinder('candy-trunk', 0.18, 0.3, 4, M.cream, [0, 2, 0], 8),
  );

  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    result.add(
      sphere(
        'cotton-crown',
        0.75 + (i % 3) * 0.12,
        i % 2 === 0 ? M.pink : M.cyan,
        [
          Math.cos(angle) * 0.95,
          4 + (i % 4) * 0.34,
          Math.sin(angle) * 0.95,
        ],
        [1.2, 0.9, 1.2],
        12,
      ),
    );
  }

  addPixelCluster(result, [0, 5, 0], 18, [M.glowPink, M.glowCyan], 1.5);
  return result;
}

function buildCrystalTree() {
  const result = group('crystal-tree');
  result.add(
    cylinder('crystal-tree-trunk', 0.3, 0.5, 5, M.stone, [0, 2.5, 0], 8),
  );

  for (let i = 0; i < 15; i += 1) {
    const angle = (i / 15) * Math.PI * 2;
    addCrystal(
      result,
      [
        Math.cos(angle) * (1.15 + (i % 3) * 0.18),
        4 + (i % 5) * 0.62,
        Math.sin(angle) * (1.15 + (i % 3) * 0.18),
      ],
      1.5 + (i % 4) * 0.28,
      i % 2 === 0 ? M.glowCyan : M.glowPink,
    );
  }

  return result;
}

function buildGiantEyeBloom() {
  const result = group('giant-eye-bloom');
  result.add(
    cylinder('flower-stem', 0.12, 0.18, 3.6, M.leaf, [0, 1.8, 0], 9),
  );

  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    const petal = sphere(
      'giant-petal',
      0.7,
      i % 2 === 0 ? M.pink : M.violet,
      [
        Math.cos(angle) * 0.9,
        3.8 + Math.sin(angle) * 0.9,
        0,
      ],
      [1.3, 0.48, 0.3],
      12,
    );
    petal.rotation.z = angle;
    result.add(petal);
  }

  result.add(
    sphere('eye-centre', 0.5, M.glowYellow, [0, 3.8, 0.06], [1, 1, 0.5], 14),
    sphere('eye-pupil', 0.2, M.ink, [0, 3.85, 0.5], [1, 1.2, 0.5], 12),
    sphere('eye-highlight', 0.05, M.white, [-0.06, 3.94, 0.59], [1, 1, 0.5], 8),
  );

  return result;
}

function buildKeyFlower() {
  const result = group('key-flower');
  result.add(
    cylinder('key-flower-stem', 0.08, 0.12, 2.4, M.green, [0, 1.2, 0], 8),
  );

  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    result.add(
      sphere(
        'key-flower-petal',
        0.4,
        i % 2 === 0 ? M.cyan : M.pink,
        [
          Math.cos(angle) * 0.5,
          2.6,
          Math.sin(angle) * 0.5,
        ],
        [1, 0.5, 1],
        10,
      ),
    );
  }

  result.add(
    cylinder('gold-key-stem', 0.05, 0.05, 0.8, M.gold, [0, 3.1, 0], 8),
    torus('gold-key-bow', 0.16, 0.04, M.gold, [0, 3.55, 0], 12),
    box('gold-key-bit', [0.18, 0.1, 0.05], M.gold, [0.09, 2.74, 0]),
  );

  return result;
}

function buildFantasyBush() {
  const result = group('fantasy-bush');

  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    result.add(
      sphere(
        'bush-lobe',
        0.43 + (i % 2) * 0.05,
        i % 2 === 0 ? M.green : M.leaf,
        [
          Math.cos(angle) * 0.35,
          0.42 + (i % 3) * 0.13,
          Math.sin(angle) * 0.35,
        ],
        [1, 0.95, 1],
        11,
      ),
    );

    addTinyFlower(
      result,
      [
        Math.cos(angle) * 0.55,
        0.69 + (i % 2) * 0.08,
        Math.sin(angle) * 0.55,
      ],
      i % 2 === 0 ? M.pink : M.yellow,
      2,
    );
  }

  return result;
}

function buildMagicVine() {
  const result = group('magic-vine');

  for (let i = 0; i < 14; i += 1) {
    result.add(
      sphere(
        'vine-segment',
        0.14,
        i % 3 === 0 ? M.moss : M.green,
        [
          Math.sin(i * 0.65) * 0.3,
          3.6 - i * 0.27,
          Math.cos(i * 0.4) * 0.08,
        ],
        [0.75, 1.35, 0.75],
        10,
      ),
    );

    if (i % 3 === 0) {
      result.add(
        sphere(
          'vine-light',
          0.13,
          i % 2 === 0 ? M.glowCyan : M.glowViolet,
          [
            Math.sin(i * 0.65) * 0.3 + 0.18,
            3.6 - i * 0.27,
            0,
          ],
          [1, 1, 1],
          9,
        ),
      );
    }
  }

  return result;
}

function buildGlowShroomFamily() {
  const result = group('glow-shroom-family');

  for (let i = 0; i < 7; i += 1) {
    const x = (i - 3) * 0.22;
    const height = 0.3 + (i % 4) * 0.15;

    result.add(
      cylinder(
        'small-mushroom-stem',
        0.045,
        0.065,
        height,
        M.white,
        [x, height / 2, (i % 2) * 0.18],
        7,
      ),
      sphere(
        'small-glow-cap',
        0.16 + (i % 2) * 0.025,
        i % 2 === 0 ? M.glowCyan : M.glowViolet,
        [x, height, (i % 2) * 0.18],
        [1, 0.4, 1],
        9,
      ),
    );
  }

  addPixelCluster(result, [0, 0.55, 0], 8, [M.glowCyan, M.glowViolet], 0.65);
  return result;
}

function buildTinyPlant() {
  const result = group('tiny-fantasy-plant');

  result.add(
    sphere('plant-base', 0.15, M.green, [0, 0.12, 0], [1, 1, 1], 10),
    sphere('left-leaf', 0.18, M.cyan, [-0.14, 0.27, 0], [0.55, 1.3, 0.4], 10),
    sphere('right-leaf', 0.18, M.pink, [0.14, 0.27, 0], [0.55, 1.3, 0.4], 10),
    sphere('plant-bud', 0.12, M.glowYellow, [0, 0.45, 0], [1, 1, 1], 9),
  );

  addVisorEyes(result, 0.16, 0.13, 0.045, 0.45, M.ink);
  return result;
}

/* ------------------------------------------------------------------ */
/* Globular figures                                                    */
/* ------------------------------------------------------------------ */

function buildBlobFigure(
  name: string,
  bodyMaterial: THREE.Material,
  bellyMaterial: THREE.Material,
  scale = 1,
) {
  const result = group(name);

  result.add(
    sphere('blob-body', 0.5 * scale, bodyMaterial, [0, 0.5 * scale, 0], [1.1, 1, 0.95], 15),
    sphere('blob-belly', 0.3 * scale, bellyMaterial, [0, 0.42 * scale, 0.26 * scale], [0.9, 1, 0.4], 12),
    sphere('blob-head', 0.34 * scale, bodyMaterial, [0, 1.02 * scale, 0], [1.1, 1, 0.95], 15),
  );

  for (const side of [-1, 1]) {
    result.add(
      sphere('blob-foot', 0.16 * scale, bodyMaterial, [side * 0.28 * scale, 0.1 * scale, 0.1 * scale], [1, 0.7, 1.2], 10),
      sphere('blob-arm', 0.1 * scale, bodyMaterial, [side * 0.42 * scale, 0.5 * scale, 0.05 * scale], [1, 1.2, 1], 9),
      sphere('blob-eye-white', 0.09 * scale, M.white, [side * 0.13 * scale, 1.06 * scale, 0.27 * scale], [1, 1, 0.7], 9),
      sphere('blob-pupil', 0.045 * scale, M.ink, [side * 0.13 * scale, 1.06 * scale, 0.33 * scale], [1, 1, 0.6], 8),
    );
  }

  addStitches(result, 0.42 * scale, 0.39 * scale, 0.24 * scale, 5, M.ink);
  return result;
}

function buildKnobbleTroll() {
  const result = buildBlobFigure('knobble-troll', M.moss, M.cream, 1.6);
  addPixelCluster(result, [0, 2.4, 0], 14, [M.green, M.pink], 0.5);
  result.add(
    sphere('glowing-nose', 0.12, M.glowPink, [0, 1.6, 0.5], [1, 0.8, 0.8], 9),
  );

  for (let i = 0; i < 7; i += 1) {
    result.add(
      sphere(
        'mushroom-wart',
        0.07 + (i % 2) * 0.025,
        i % 2 === 0 ? M.pink : M.cyan,
        [
          Math.sin(i * 2.2) * 0.55,
          1.1 + (i % 3) * 0.3,
          -0.35,
        ],
        [1, 0.55, 1],
        8,
      ),
    );
  }

  return result;
}

function buildSporeOgreBaby() {
  const result = buildBlobFigure('spore-ogre-baby', M.violet, M.cream, 1.2);
  const head = result.getObjectByName('blob-head');
  if (head) head.scale.set(1.5, 1.4, 1.4);

  result.add(
    sphere('ogre-tooth-left', 0.07, M.white, [-0.09, 1.08, 0.43], [0.7, 1.3, 0.5], 8),
    sphere('ogre-tooth-right', 0.07, M.white, [0.09, 1.08, 0.43], [0.7, 1.3, 0.5], 8),
  );

  addPixelCluster(result, [0, 1.9, 0], 10, [M.glowCyan, M.glowPink], 0.4);
  return result;
}

function buildCandyGolem() {
  const result = group('candy-golem');

  result.add(
    box('golem-torso', [1, 1.2, 0.8], M.rose, [0, 1.1, 0]),
    box('golem-head', [0.7, 0.6, 0.7], M.pink, [0, 2, 0]),
  );

  for (const side of [-1, 1]) {
    result.add(
      cylinder('candy-arm', 0.15, 0.15, 0.9, side > 0 ? M.white : M.pink, [side * 0.7, 1.1, 0], 8),
      box('golem-leg', [0.3, 0.5, 0.3], M.chocolate, [side * 0.3, 0.25, 0]),
    );
  }

  addVisorEyes(result, 2.05, 0.36, 0.15, 1.6, M.glowYellow);

  for (let i = 0; i < 6; i += 1) {
    const crack = box(
      'sugar-crack',
      [0.46, 0.035, 0.82],
      i % 2 === 0 ? M.cream : M.yellow,
      [0, 0.48 + i * 0.31, 0],
    );
    crack.rotation.z = i % 2 === 0 ? 0.18 : -0.2;
    result.add(crack);
  }

  return result;
}

function buildTeakettleToad() {
  const result = buildBlobFigure('teakettle-toad', M.green, M.cream, 1.3);

  const spout = cylinder(
    'kettle-spout',
    0.08,
    0.12,
    0.5,
    M.silver,
    [0.5, 1.3, 0.3],
    8,
  );
  spout.rotation.z = -0.8;

  result.add(
    spout,
    torus('kettle-handle', 0.25, 0.05, M.silver, [0, 2.1, 0], 14, Math.PI),
    sphere('pressure-valve', 0.08, M.gold, [-0.35, 1.75, 0], [1, 1, 1], 8),
  );

  addPixelCluster(result, [0.62, 1.5, 0.4], 8, [M.white, M.glowCyan], 0.24);
  return result;
}

function buildRootWight() {
  const result = buildBlobFigure('root-wight', M.bark, M.moss, 1.1);

  for (const side of [-1, 1]) {
    const root = cone(
      'root-foot',
      0.08,
      0.4,
      M.bark,
      [side * 0.3, 0.05, 0],
      5,
    );
    root.rotation.z = side * 0.35;
    result.add(root);
  }

  result.add(
    cone('lantern-hat', 0.3, 0.5, M.violet, [0, 1.5, 0], 8),
    sphere('hat-light', 0.12, M.glowYellow, [0, 1.8, 0], [1, 1, 1], 9),
  );

  addTinyFlower(result, [-0.28, 1.3, 0.05], M.pink, 1.8);
  return result;
}

function buildCrystalSnail() {
  const result = group('crystal-snail');

  result.add(
    sphere('snail-body', 0.4, M.teal, [0, 0.4, 0.5], [1.4, 0.8, 1.2], 14),
  );

  const shell = torus('crystal-shell', 0.6, 0.35, M.glass, [0, 0.7, -0.2], 18);
  shell.rotation.x = Math.PI / 2;
  result.add(shell);

  for (let i = 0; i < 7; i += 1) {
    addCrystal(
      result,
      [
        Math.sin(i * 1.3) * 0.3,
        0.62 + i * 0.08,
        -0.2 + Math.cos(i) * 0.15,
      ],
      0.45 + i * 0.08,
      i % 2 === 0 ? M.glowCyan : M.glowPink,
    );
  }

  for (const side of [-1, 1]) {
    result.add(
      cylinder('eye-stalk', 0.03, 0.03, 0.3, M.teal, [side * 0.15, 0.75, 0.8], 6),
      sphere('snail-eye', 0.07, M.white, [side * 0.15, 0.9, 0.8], [1, 1, 1], 8),
      sphere('snail-pupil', 0.03, M.ink, [side * 0.15, 0.91, 0.86], [1, 1, 0.7], 7),
    );
  }

  addPixelCluster(result, [0, 0.08, 0.15], 12, [M.glowCyan, M.glowPink], 0.85);
  return result;
}

function buildPlushMole() {
  const result = buildBlobFigure('plush-mole', M.deepViolet, M.pink, 1.1);

  for (const side of [-1, 1]) {
    result.add(
      box('shovel-paw', [0.2, 0.08, 0.3], M.silver, [side * 0.45, 0.4, 0.2]),
    );
  }

  const snout = cylinder(
    'mole-snout',
    0.1,
    0.14,
    0.2,
    M.pink,
    [0, 1, 0.3],
    8,
  );
  snout.rotation.x = Math.PI / 2;

  result.add(
    snout,
    torus('star-glasses-left', 0.12, 0.03, M.gold, [-0.13, 1.06, 0.28], 12),
    torus('star-glasses-right', 0.12, 0.03, M.gold, [0.13, 1.06, 0.28], 12),
  );

  return result;
}

function buildMoonBearFigure() {
  const result = buildBlobFigure('sleeping-moon-bear', M.deepViolet, M.cream, 1.4);

  for (const childName of [
    'blob-eye-white',
    'blob-pupil',
  ]) {
    result.traverse((object) => {
      if (object.name === childName) object.visible = false;
    });
  }

  for (const side of [-1, 1]) {
    result.add(
      sphere('bear-ear', 0.14, M.deepViolet, [side * 0.3, 1.6, 0], [1, 1, 0.8], 10),
      torus('sleeping-eye', 0.09, 0.02, M.ink, [side * 0.13, 1.48, 0.39], 10, Math.PI),
    );
  }

  result.add(
    sphere('moon-bear-nose', 0.1, M.glowYellow, [0, 1.45, 0.45], [1, 0.8, 0.7], 9),
    torus('crescent-pillow', 0.42, 0.12, M.cream, [0.5, 0.35, 0.05], 18, Math.PI * 1.5),
  );

  addPixelCluster(result, [0.45, 1.9, 0], 7, [M.glowYellow, M.glowCyan], 0.35);
  return result;
}

function buildClockworkBeetle() {
  const result = group('clockwork-beetle');

  result.add(
    sphere('beetle-shell', 0.6, M.orange, [0, 0.6, 0], [1.2, 0.8, 1.4], 16),
    box('shell-seam', [0.03, 0.9, 1.6], M.ink, [0, 0.7, 0]),
    torus('beetle-key', 0.2, 0.05, M.gold, [0, 0.8, -0.9], 14),
  );

  const key = result.getObjectByName('beetle-key');
  if (key) key.rotation.y = Math.PI / 2;

  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i += 1) {
      const leg = cylinder(
        'beetle-leg',
        0.03,
        0.03,
        0.3,
        M.ink,
        [side * 0.5, 0.3, (i - 1) * 0.4],
        6,
      );
      leg.rotation.z = side * 0.7;
      result.add(leg);
    }

    result.add(
      torus(
        'side-gear',
        0.15,
        0.035,
        M.gold,
        [side * 0.52, 0.57, -0.12],
        10,
      ),
    );
  }

  addVisorEyes(result, 0.7, 0.78, 0.12, 1.4, M.glowCyan);
  return result;
}

function buildSignumKobold() {
  const result = group('signum-kobold');

  result.add(
    box('kobold-shield-body', [0.7, 1.2, 0.1], M.pink, [0, 0.9, 0]),
    box('kobold-shield-border', [0.76, 1.26, 0.06], M.gold, [0, 0.9, -0.02]),
    sphere('original-symbol', 0.2, M.cyan, [0, 1.1, 0.08], [1, 1.4, 0.3], 8),
  );

  for (const side of [-1, 1]) {
    result.add(
      box('kobold-boot', [0.15, 0.2, 0.25], M.ink, [side * 0.2, 0.1, 0.1]),
      sphere('kobold-eye', 0.055, M.glowYellow, [side * 0.13, 0.78, 0.08], [1, 1, 0.6], 8),
    );
  }

  result.add(
    cylinder('kobold-spear', 0.03, 0.03, 1.4, M.wood, [0.42, 0.9, 0], 6),
    cone('kobold-spear-tip', 0.06, 0.2, M.silver, [0.42, 1.65, 0], 7),
  );

  addRivets(result, [
    [-0.31, 1.43, 0.05],
    [0.31, 1.43, 0.05],
    [-0.31, 0.37, 0.05],
    [0.31, 0.37, 0.05],
  ], M.gold, 0.025);

  return result;
}

function buildMiniMushroomFamily() {
  const result = group('mini-mushroom-family');

  for (let i = 0; i < 7; i += 1) {
    const x = (i - 3) * 0.36;
    const height = 0.28 + (i % 4) * 0.17;
    const member = group('mini-mushroom-person');

    member.add(
      cylinder('body-stem', 0.1, 0.14, height, M.cream, [0, height / 2, 0], 8),
      sphere(
        'character-cap',
        0.22,
        i % 3 === 0 ? M.cyan : i % 2 === 0 ? M.pink : M.violet,
        [0, height, 0],
        [1, 0.6, 1],
        10,
      ),
    );

    addVisorEyes(member, height * 0.7, 0.15, 0.06, 0.6, M.ink);

    member.position.set(
      x,
      0,
      Math.sin(i * 1.8) * 0.16,
    );
    member.rotation.y = Math.sin(i) * 0.2;
    result.add(member);
  }

  return result;
}

function buildGiggleStoneMask() {
  const result = group('giggle-stone-mask');

  result.add(
    sphere('mask-stone', 0.7, M.stone, [0, 0.7, 0], [1, 1.1, 0.9], 16),
    sphere('mask-eye-left', 0.12, M.ink, [-0.22, 0.85, 0.6], [1, 0.7, 0.5], 10),
    sphere('mask-eye-right', 0.12, M.ink, [0.22, 0.85, 0.6], [1, 0.7, 0.5], 10),
  );

  const mouth = torus(
    'laughing-mouth',
    0.2,
    0.06,
    M.ink,
    [0, 0.55, 0.6],
    12,
    Math.PI,
  );
  mouth.rotation.z = Math.PI;
  result.add(mouth);

  for (let i = 0; i < 5; i += 1) {
    result.add(
      box(
        'square-tooth',
        [0.06, 0.07, 0.025],
        M.white,
        [(i - 2) * 0.075, 0.48, 0.65],
      ),
    );
  }

  addPixelCluster(result, [0, 1.3, 0], 8, [M.green, M.glowYellow], 0.3);
  return result;
}

function buildBonbonBlob() {
  const result = buildBlobFigure('bonbon-blob', M.pink, M.yellow, 1.15);

  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    result.add(
      sphere(
        'bonbon-spot',
        0.06,
        RAINBOW[i % RAINBOW.length],
        [
          Math.cos(angle) * 0.46,
          0.55 + (i % 3) * 0.16,
          Math.sin(angle) * 0.3,
        ],
        [1, 1, 0.6],
        8,
      ),
    );
  }

  result.add(
    torus('candy-collar', 0.35, 0.06, M.white, [0, 0.89, 0], 16),
  );
  return result;
}

/* ------------------------------------------------------------------ */
/* Buildings                                                           */
/* ------------------------------------------------------------------ */

function buildMushroomBridge() {
  const result = group('mushroom-bridge');

  const left = buildGiantMushroom(14, M.pink, M.glowCyan);
  left.position.x = -4;

  const right = buildGiantMushroom(14, M.violet, M.glowPink);
  right.position.x = 4;

  result.add(left, right);
  result.add(
    box('bridge-span', [9, 0.6, 2], M.cream, [0, 10, 0]),
  );

  for (let i = 0; i < 11; i += 1) {
    result.add(
      box(
        'bridge-plank',
        [0.72, 0.1, 2.05],
        i % 2 === 0 ? M.wood : M.bark,
        [(i - 5) * 0.78, 10.34, 0],
      ),
    );
  }

  for (const side of [-1, 1]) {
    result.add(
      cylinder('bridge-post', 0.08, 0.1, 1.1, M.wood, [side * 4.1, 10.8, -0.85], 8),
      cylinder('bridge-post', 0.08, 0.1, 1.1, M.wood, [side * 4.1, 10.8, 0.85], 8),
    );
  }

  addPixelCluster(result, [0, 10.7, 0], 20, [M.glowCyan, M.glowPink], 4.2);
  return result;
}

function buildTeapotTower() {
  const result = group('teapot-tower');

  for (let i = 0; i < 4; i += 1) {
    result.add(
      cylinder(
        'porcelain-level',
        1.4 - i * 0.25,
        1.6 - i * 0.25,
        3,
        i % 2 === 0 ? M.white : M.cream,
        [Math.sin(i) * 0.4, 1.5 + i * 2.8, 0],
        16,
      ),
      torus(
        'tower-decoration-ring',
        1.3 - i * 0.25,
        0.1,
        i % 2 === 0 ? M.cyan : M.pink,
        [Math.sin(i) * 0.4, 3 + i * 2.8, 0],
        18,
      ),
    );
  }

  const spout = cylinder(
    'tower-spout',
    0.3,
    0.5,
    3,
    M.white,
    [2, 6, 0],
    12,
  );
  spout.rotation.z = -0.7;

  result.add(
    spout,
    cone('tower-roof', 1, 1.5, M.cyan, [Math.sin(4) * 0.4, 12.5, 0], 12),
    torus('teapot-handle', 1.45, 0.18, M.gold, [-1.2, 7, 0], 18, Math.PI),
  );

  for (let level = 0; level < 4; level += 1) {
    result.add(
      sphere(
        'glowing-window',
        0.22,
        level % 2 === 0 ? M.glowYellow : M.glowCyan,
        [Math.sin(level) * 0.4, 1.8 + level * 2.8, 1.45 - level * 0.22],
        [1, 1, 0.4],
        10,
      ),
    );
  }

  addPixelCluster(result, [2.5, 7, 0], 16, [M.white, M.glowCyan], 1.5);
  return result;
}

function buildSporeWindmill() {
  const result = group('spore-windmill');

  result.add(
    cylinder('windmill-body', 1.2, 1.8, 8, M.stone, [0, 4, 0], 12),
    cone('leaf-roof', 2, 2, M.leaf, [0, 9, 0], 10),
  );

  const blades = group('windmill-blades');
  blades.position.set(0, 7, 1.5);
  blades.userData.animation = 'rotateZ';
  blades.userData.speed = 0.35;

  for (let i = 0; i < 4; i += 1) {
    const arm = group('windmill-arm');
    arm.rotation.z = (i / 4) * Math.PI * 2;

    const blade = box(
      'leaf-blade',
      [0.4, 4, 0.1],
      i % 2 === 0 ? M.green : M.cyan,
      [0, 2, 0],
    );

    for (let pixel = 0; pixel < 5; pixel += 1) {
      arm.add(
        box(
          'blade-pixel',
          [0.14, 0.14, 0.13],
          pixel % 2 === 0 ? M.glowCyan : M.yellow,
          [0, 0.7 + pixel * 0.62, 0],
        ),
      );
    }

    arm.add(blade);
    blades.add(arm);
  }

  result.add(blades);
  addPixelCluster(result, [0, 7, 2], 18, [M.glowCyan, M.glowYellow], 1.2);
  return result;
}

function buildRootTunnel() {
  const result = group('root-maw-tunnel');

  for (let i = 0; i < 10; i += 1) {
    const root = torus(
      'root-arch',
      3.5,
      0.4 + (i % 3) * 0.06,
      i % 2 === 0 ? M.bark : M.wood,
      [0, 0, (i - 5) * 0.6],
      12,
      Math.PI,
    );
    root.scale.set(1, 1 + Math.sin(i) * 0.1, 1);
    result.add(root);
  }

  for (let i = 0; i < 7; i += 1) {
    result.add(
      cone(
        'soft-wood-tooth',
        0.28,
        0.9 + (i % 2) * 0.18,
        M.cream,
        [(i - 3) * 0.88, 3.45, 0.38],
        7,
      ),
    );
  }

  for (let i = 0; i < 12; i += 1) {
    const mushroom = buildGlowShroomFamily();
    mushroom.scale.setScalar(0.45 + (i % 3) * 0.1);
    mushroom.position.set(
      -3.1 + (i % 6) * 1.2,
      0,
      i < 6 ? -2.6 : 2.6,
    );
    result.add(mushroom);
  }

  return result;
}

function buildCrystalCarousel() {
  const result = group('crystal-carousel');

  result.add(
    cylinder('carousel-pole', 0.3, 0.3, 7, M.silver, [0, 3.5, 0], 12),
    cone('carousel-top', 3, 2, M.violet, [0, 7.5, 0], 12),
    torus('carousel-rim', 2.75, 0.13, M.gold, [0, 6.85, 0], 24),
  );

  const rotatingRing = group('carousel-rotating-ring');
  rotatingRing.userData.animation = 'rotateY';
  rotatingRing.userData.speed = 0.25;

  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    addCrystal(
      rotatingRing,
      [Math.cos(angle) * 2.5, 4, Math.sin(angle) * 2.5],
      2.4,
      i % 2 === 0 ? M.glowCyan : M.glowPink,
    );

    rotatingRing.add(
      cylinder(
        'hanging-chain',
        0.025,
        0.025,
        2,
        M.gold,
        [Math.cos(angle) * 2.5, 5.3, Math.sin(angle) * 2.5],
        6,
      ),
    );
  }

  result.add(rotatingRing);
  return result;
}

function buildSleepingTreeGiant() {
  const result = buildGiantTree(22);
  result.name = 'sleeping-tree-giant';

  result.add(
    torus('sleeping-eye-left', 1, 0.16, M.ink, [-1.5, 8, 3.5], 14, Math.PI),
    torus('sleeping-eye-right', 1, 0.16, M.ink, [1.5, 8, 3.5], 14, Math.PI),
    sphere('tree-nose', 0.65, M.wood, [0, 6.8, 4], [1, 1.2, 0.8], 12),
  );

  const arm = cylinder(
    'tree-bridge-arm',
    0.8,
    1,
    8,
    M.bark,
    [6, 5, 0],
    10,
  );
  arm.rotation.z = -0.4;
  result.add(arm);

  addPixelCluster(result, [0, 10, 4], 18, [M.glowYellow, M.glowCyan], 2);
  return result;
}

function buildCandyArch() {
  const result = group('candy-rock-arch');

  const arch = torus(
    'rock-arch',
    3,
    1,
    M.stone,
    [0, 0, 0],
    20,
    Math.PI,
  );
  result.add(arch);

  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 9) * Math.PI;
    const stripe = box(
      'icing-vein',
      [0.55, 0.18, 2.2],
      RAINBOW[i % RAINBOW.length],
      [Math.cos(angle) * 3, Math.sin(angle) * 3, 0],
    );
    stripe.rotation.z = -angle;
    result.add(stripe);
  }

  for (const side of [-1, 1]) {
    result.add(
      cylinder('lollipop-stick', 0.1, 0.1, 1, M.white, [side * 3, 1, 0], 8),
      sphere(
        'lollipop-head',
        0.34,
        side > 0 ? M.pink : M.cyan,
        [side * 3, 1.65, 0],
        [1, 1, 0.45],
        12,
      ),
    );
  }

  return result;
}

function buildMoonLanternTree() {
  const result = buildGiantTree(12);
  result.name = 'moon-lantern-tree';

  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const lantern = sphere(
      'lantern-fruit',
      0.32 + (i % 2) * 0.06,
      i % 3 === 0 ? M.glowCyan : M.glowYellow,
      [
        Math.cos(angle) * 3,
        7 + (i % 4) * 0.55,
        Math.sin(angle) * 3,
      ],
      [1, 1.2, 1],
      10,
    );
    lantern.userData.animation = 'pulse';
    lantern.userData.phase = i * 0.45;
    result.add(lantern);
  }

  return result;
}

function buildMushroomHouse() {
  const result = group('mushroom-house');

  result.add(
    cylinder('house-stem', 1, 1.3, 3, M.cream, [0, 1.5, 0], 14),
    sphere('house-cap', 2.2, M.pink, [0, 4, 0], [1.3, 0.6, 1.3], 18),
  );

  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    result.add(
      sphere(
        'roof-spot',
        0.2 + (i % 2) * 0.05,
        i % 3 === 0 ? M.glowCyan : M.white,
        [
          Math.cos(angle) * 1.5,
          4.3 + (i % 2) * 0.12,
          Math.sin(angle) * 1.5,
        ],
        [1, 0.5, 1],
        8,
      ),
    );
  }

  result.add(
    box('house-door', [0.8, 1.4, 0.2], M.wood, [0, 0.9, 1.1]),
    torus('door-frame', 0.46, 0.1, M.gold, [0, 1.45, 1.18], 14, Math.PI),
    sphere('window-left', 0.3, M.glowYellow, [-0.6, 2, 0.9], [1, 1, 0.4], 10),
    sphere('window-right', 0.3, M.glowCyan, [0.6, 2, 0.9], [1, 1, 0.4], 10),
  );

  addTinyFlower(result, [-0.7, 0.2, 1.1], M.cyan, 3);
  addTinyFlower(result, [0.75, 0.25, 1], M.yellow, 2.5);
  return result;
}

function buildFloatingClock() {
  const result = group('floating-clock');

  const clockFace = cylinder(
    'clock-face',
    1.5,
    1.5,
    0.4,
    M.cream,
    [0, 4, 0],
    28,
  );
  clockFace.rotation.x = Math.PI / 2;

  const rim = torus(
    'clock-rim',
    1.5,
    0.15,
    M.gold,
    [0, 4, 0],
    28,
  );
  rim.rotation.x = Math.PI / 2;

  result.add(clockFace, rim);

  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    result.add(
      box(
        'clock-marker',
        [0.06, 0.2, 0.05],
        i % 3 === 0 ? M.violet : M.ink,
        [
          Math.sin(angle) * 1.18,
          4 + Math.cos(angle) * 1.18,
          0.24,
        ],
      ),
    );
  }

  const minuteHand = box('minute-hand', [0.1, 1, 0.1], M.ink, [0, 4.45, 0.25]);
  const hourHand = box('hour-hand', [0.08, 0.7, 0.1], M.ink, [0.28, 4.18, 0.25]);
  hourHand.rotation.z = 1.2;
  result.add(minuteHand, hourHand);

  addPixelCluster(result, [0, 4, 0], 16, [M.glowYellow, M.glowCyan], 1.8);
  return result;
}

function buildGiantKey() {
  const result = group('giant-golden-key');

  result.add(
    cylinder('key-shaft', 0.3, 0.3, 5, M.gold, [0, 2.5, 0], 12),
    torus('key-bow', 1, 0.3, M.gold, [0, 5.5, 0], 20),
  );

  for (let i = 0; i < 3; i += 1) {
    result.add(
      box('key-bit', [0.8, 0.6, 0.3], M.gold, [0.5, 0.5 + i * 0.6, 0]),
    );
  }

  for (let i = 0; i < 8; i += 1) {
    addCrystal(
      result,
      [
        Math.cos((i / 8) * Math.PI * 2) * 0.9,
        5.5 + Math.sin((i / 8) * Math.PI * 2) * 0.9,
        0,
      ],
      0.35,
      i % 2 === 0 ? M.glowCyan : M.glowPink,
    );
  }

  return result;
}

function buildFloatingDoor() {
  const result = group('floating-door');

  result.add(
    box('door-frame', [2, 4, 0.4], M.wood, [0, 2.5, 0]),
    box('door-panel', [1.6, 3.4, 0.2], M.violet, [0, 2.4, 0.12]),
    sphere('door-knob', 0.15, M.gold, [0.6, 2.4, 0.25], [1, 1, 0.7], 10),
  );

  for (let y = 1; y <= 3; y += 1) {
    result.add(
      box(
        'door-panel-inlay',
        [1.15, 0.55, 0.04],
        y % 2 === 0 ? M.cyan : M.pink,
        [0, y * 0.85, 0.25],
      ),
    );
  }

  addPixelCluster(result, [0, 2.4, 0.3], 16, [M.glowCyan, M.glowPink], 1.2);
  return result;
}

function buildCastleRuin() {
  const result = group('enchanted-castle-ruin');

  for (const side of [-1, 1]) {
    result.add(
      cylinder('ruin-tower', 1.1, 1.3, 6.5, M.stone, [side * 2.2, 3.25, 0], 10),
      cone('tower-roof', 1.45, 2, side > 0 ? M.violet : M.cyan, [side * 2.2, 7.4, 0], 10),
    );

    for (let floor = 0; floor < 3; floor += 1) {
      result.add(
        torus(
          'arched-window',
          0.28,
          0.07,
          M.glowYellow,
          [side * 2.2, 1.8 + floor * 1.6, 1.12],
          12,
          Math.PI,
        ),
      );
    }
  }

  result.add(
    box('ruin-wall', [3.2, 4.5, 0.7], M.stone, [0, 2.25, 0]),
    torus('castle-gate', 1.1, 0.32, M.wood, [0, 1.25, 0.45], 16, Math.PI),
  );

  addPixelCluster(result, [0, 6.5, 0], 18, [M.glowViolet, M.glowCyan], 2.5);
  return result;
}

function buildCandyObservatory() {
  const result = group('candy-observatory');

  result.add(
    cylinder('observatory-base', 1.7, 2, 4, M.pink, [0, 2, 0], 14),
    sphere('observatory-dome', 1.8, M.glass, [0, 4.2, 0], [1, 0.65, 1], 18),
  );

  const telescope = cylinder(
    'candy-telescope',
    0.4,
    0.55,
    3,
    M.cyan,
    [0.8, 5.2, 0],
    12,
  );
  telescope.rotation.z = -0.75;

  result.add(
    telescope,
    torus('dome-ring', 1.75, 0.12, M.gold, [0, 4.2, 0], 20),
  );

  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2;
    result.add(
      sphere(
        'candy-bulb',
        0.15,
        RAINBOW[i % RAINBOW.length],
        [
          Math.cos(angle) * 1.55,
          3.7,
          Math.sin(angle) * 1.55,
        ],
        [1, 1, 1],
        8,
      ),
    );
  }

  return result;
}

/* ------------------------------------------------------------------ */
/* Barriers                                                            */
/* ------------------------------------------------------------------ */

function buildMossBellyWall() {
  const result = group('moss-belly-wall');

  for (let i = 0; i < 6; i += 1) {
    const x = (i - 2.5) * 0.82;
    result.add(
      sphere('round-stone-block', 0.48, M.stone, [x, 0.48, 0], [1, 0.9, 0.9], 12),
      sphere('moss-belly', 0.36, M.moss, [x, 0.72, 0], [1, 0.6, 1], 10),
      sphere('wall-eye-left', 0.065, M.white, [x - 0.13, 0.49, 0.43], [1, 1, 0.6], 8),
      sphere('wall-eye-right', 0.065, M.white, [x + 0.13, 0.49, 0.43], [1, 1, 0.6], 8),
      sphere('wall-pupil-left', 0.03, M.ink, [x - 0.13, 0.49, 0.47], [1, 1, 0.6], 7),
      sphere('wall-pupil-right', 0.03, M.ink, [x + 0.13, 0.49, 0.47], [1, 1, 0.6], 7),
    );

    if (i % 2 === 0) {
      addTinyFlower(result, [x + 0.1, 0.9, 0.08], M.pink, 1.6);
    }
  }

  return result;
}

function buildMushroomCushionFence() {
  const result = group('mushroom-cushion-fence');

  for (let i = 0; i < 8; i += 1) {
    const x = (i - 3.5) * 0.58;
    const height = 0.5 + (i % 2) * 0.15;

    result.add(
      cylinder('cushion-stem', 0.1, 0.14, height, M.cream, [x, height / 2, 0], 8),
      sphere(
        'cushion-cap',
        0.3,
        i % 3 === 0 ? M.cyan : i % 2 === 0 ? M.pink : M.violet,
        [x, height, 0],
        [1, 0.5, 1],
        11,
      ),
    );

    for (let spot = 0; spot < 3; spot += 1) {
      result.add(
        sphere(
          'cushion-spot',
          0.045,
          M.white,
          [
            x + Math.cos(spot * 2.1) * 0.16,
            height + 0.1,
            Math.sin(spot * 2.1) * 0.16,
          ],
          [1, 0.4, 1],
          7,
        ),
      );
    }
  }

  result.add(
    cylinder('fence-rope', 0.02, 0.02, 4.3, M.wood, [0, 0.36, 0.08], 6),
  );
  const rope = result.getObjectByName('fence-rope');
  if (rope) rope.rotation.z = Math.PI / 2;

  return result;
}

function buildCrystalToothEdge() {
  const result = group('crystal-tooth-edge');
  result.add(
    box('crystal-base', [4, 0.2, 0.5], M.stone, [0, 0.1, 0]),
  );

  for (let i = 0; i < 11; i += 1) {
    addCrystal(
      result,
      [(i - 5) * 0.38, 0.4 + (i % 3) * 0.12, Math.sin(i) * 0.08],
      0.9 + (i % 3) * 0.3,
      i % 2 === 0 ? M.glowCyan : M.glowPink,
    );
  }

  addRivets(result, [
    [-1.85, 0.21, 0.2],
    [1.85, 0.21, 0.2],
    [-1.85, 0.21, -0.2],
    [1.85, 0.21, -0.2],
  ], M.gold, 0.03);

  return result;
}

function buildCandyChainFence() {
  const result = group('candy-chain-fence');

  for (const x of [-1.8, 0, 1.8]) {
    result.add(
      cylinder('candy-post', 0.08, 0.1, 1.2, M.wood, [x, 0.6, 0], 8),
      sphere('post-cap', 0.12, M.pink, [x, 1.22, 0], [1, 1, 1], 9),
    );

    for (let stripe = 0; stripe < 4; stripe += 1) {
      result.add(
        torus('post-stripe', 0.095, 0.015, M.white, [x, 0.25 + stripe * 0.25, 0], 10),
      );
    }
  }

  for (let i = 0; i < 11; i += 1) {
    result.add(
      sphere(
        'chain-candy',
        0.14,
        RAINBOW[i % RAINBOW.length],
        [(i - 5) * 0.36, 0.85 + Math.sin(i) * 0.1, 0],
        [1.1, 1, 1],
        9,
      ),
    );
  }

  return result;
}

function buildRainbowFence() {
  const result = group('rainbow-fence');

  for (const x of [-1.9, 0, 1.9]) {
    result.add(
      box('rainbow-post', [0.16, 1.1, 0.16], M.white, [x, 0.55, 0]),
    );
  }

  RAINBOW.forEach((stripeMaterial, index) => {
    result.add(
      box(
        'rainbow-rail',
        [4, 0.11, 0.12],
        stripeMaterial,
        [0, 0.28 + index * 0.13, 0],
      ),
    );
  });

  for (let i = 0; i < 4; i += 1) {
    const star = mesh(
      new THREE.OctahedronGeometry(0.09, 0),
      M.glowYellow,
      'fence-star',
      [-1.5 + i * 1, 1.22, 0],
    );
    star.scale.set(1, 1.4, 0.4);
    result.add(star);
  }

  return result;
}

function buildRootKnotWall() {
  const result = group('root-knot-wall');

  for (let i = 0; i < 7; i += 1) {
    const x = (i - 3) * 0.64;
    const root = cylinder(
      'root-strand',
      0.1,
      0.14,
      1.3,
      i % 2 === 0 ? M.bark : M.wood,
      [x, 0.65, Math.sin(i) * 0.2],
      7,
    );
    root.rotation.z = Math.sin(i) * 0.3;
    result.add(root, sphere('root-knot', 0.18, M.wood, [x, 0.9, 0], [1, 1, 1], 9));

    if (i % 2 === 0) {
      result.add(
        sphere('root-glow-bud', 0.07, M.glowCyan, [x + 0.1, 1.18, 0.05], [1, 1, 1], 7),
      );
    }
  }

  return result;
}

function buildSleepStoneRow() {
  const result = group('sleep-stone-row');

  for (let i = 0; i < 6; i += 1) {
    const x = (i - 2.5) * 0.8;
    result.add(
      sphere('sleep-stone', 0.4, M.stone, [x, 0.4, 0], [1, 0.85, 1], 12),
    );

    for (const side of [-1, 1]) {
      const eye = torus(
        'closed-eye',
        0.08,
        0.02,
        M.ink,
        [x + side * 0.12, 0.45, 0.36],
        10,
        Math.PI,
      );
      eye.rotation.z = Math.PI;
      result.add(eye);
    }

    if (i % 2 === 1) {
      result.add(
        sphere('stone-moss-patch', 0.2, M.moss, [x - 0.1, 0.68, -0.05], [1, 0.5, 1], 8),
      );
    }
  }

  return result;
}

function buildClassicWoodFence() {
  const result = group('classic-wood-fence');

  for (const x of [-1.75, 0, 1.75]) {
    result.add(
      box('fence-post', [0.18, 1.2, 0.18], M.wood, [x, 0.6, 0]),
      cone('post-cap', 0.14, 0.18, M.bark, [x, 1.28, 0], 4),
    );
  }

  result.add(
    box('top-rail', [4, 0.16, 0.15], M.wood, [0, 0.85, 0]),
    box('bottom-rail', [4, 0.16, 0.15], M.wood, [0, 0.42, 0]),
  );

  addRivets(result, [
    [-1.2, 0.85, 0.09],
    [0.6, 0.85, 0.09],
    [-0.6, 0.42, 0.09],
    [1.2, 0.42, 0.09],
  ], M.ink, 0.018);

  addTinyFlower(result, [-1.3, 0.12, 0.2], M.pink, 2);
  addTinyFlower(result, [1.1, 0.14, 0.18], M.cyan, 1.8);
  return result;
}

function buildMedievalStoneWall() {
  const result = group('medieval-stone-wall');

  result.add(
    box('wall-body', [4, 0.78, 0.52], M.stone, [0, 0.39, 0]),
    box('wall-moss-top', [4, 0.12, 0.56], M.moss, [0, 0.81, 0]),
  );

  for (let i = 0; i < 7; i += 1) {
    result.add(
      box('battlement', [0.36, 0.32, 0.56], M.stone, [-1.8 + i * 0.6, 1.02, 0]),
    );
  }

  for (let i = 0; i < 9; i += 1) {
    result.add(
      box(
        'stone-brick-line',
        [0.32, 0.02, 0.02],
        M.ink,
        [-1.7 + (i % 5) * 0.8 + (i > 4 ? 0.4 : 0), 0.25 + (i > 4 ? 0.3 : 0), 0.27],
      ),
    );
  }

  return result;
}

/* ------------------------------------------------------------------ */
/* Setpieces                                                           */
/* ------------------------------------------------------------------ */

function buildMushroomCathedral() {
  const result = group('mushroom-cathedral');

  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const mushroom = buildGiantMushroom(
      16 + (i % 2) * 4,
      i % 2 === 0 ? M.pink : M.violet,
      i % 2 === 0 ? M.glowCyan : M.glowPink,
    );
    mushroom.position.set(Math.cos(angle) * 8, 0, Math.sin(angle) * 8);
    mushroom.rotation.y = angle;
    result.add(mushroom);
  }

  for (let i = 0; i < 6; i += 1) {
    const family = buildGlowShroomFamily();
    family.scale.setScalar(1.6);
    family.position.set(Math.cos(i * 1.05) * 4.5, 0, Math.sin(i * 1.05) * 4.5);
    result.add(family);
  }

  return result;
}

function buildPlushGrandstand() {
  const result = group('plush-grandstand');

  for (let row = 0; row < 3; row += 1) {
    result.add(
      box('grandstand-step', [9.5, 1.2, 1.6], row % 2 === 0 ? M.wood : M.bark, [0, row * 1.2 - 0.6 + 0.6, -row * 1.5]),
    );

    for (let i = 0; i < 7; i += 1) {
      const fan = buildBlobFigure(
        'plush-fan',
        RAINBOW[(i + row) % RAINBOW.length],
        M.cream,
        0.7,
      );
      fan.position.set((i - 3) * 1.2, row * 1.2 + 0.6, -row * 1.5);
      fan.rotation.y = Math.sin(i + row) * 0.3;

      if ((i + row) % 3 === 0) {
        fan.add(
          box('fan-flag', [0.3, 0.2, 0.02], RAINBOW[(i + 2) % RAINBOW.length], [0.45, 1.3, 0]),
          cylinder('flag-pole', 0.015, 0.015, 0.5, M.wood, [0.32, 1.1, 0], 5),
        );
      }

      result.add(fan);
    }
  }

  return result;
}

function buildSnailCurve() {
  const result = group('crystal-snail-curve');

  for (let i = 0; i < 5; i += 1) {
    const snail = buildCrystalSnail();
    snail.scale.setScalar(1.8 + (i % 2) * 0.4);
    snail.position.set(Math.cos(i * 0.7) * 5.5, 0, Math.sin(i * 0.7) * 5.5);
    snail.rotation.y = -i * 0.7 + Math.PI / 2;
    result.add(snail);
  }

  const edge = buildCrystalToothEdge();
  edge.position.set(0, 0, -3);
  result.add(edge);

  return result;
}

function buildRootMaw() {
  const result = buildRootTunnel();
  result.name = 'root-maw-setpiece';

  for (let i = 0; i < 6; i += 1) {
    const vine = buildMagicVine();
    vine.position.set((i - 2.5) * 1.1, 0.4, Math.sin(i) * 0.6);
    vine.scale.setScalar(0.8);
    result.add(vine);
  }

  const wight = buildRootWight();
  wight.position.set(4.2, 0, 1.5);
  wight.rotation.y = -0.8;
  result.add(wight);

  return result;
}

function buildCandySwamp() {
  const result = group('candy-swamp');

  for (let i = 0; i < 11; i += 1) {
    result.add(
      sphere(
        'sticky-puddle',
        1 + (i % 3) * 0.5,
        RAINBOW[i % RAINBOW.length],
        [Math.sin(i * 2) * 5, 0.05, Math.cos(i * 3) * 4],
        [1, 0.1, 1],
        14,
      ),
      cylinder('lollipop-reed', 0.06, 0.06, 1.5, M.pink, [Math.sin(i) * 4, 0.75, Math.cos(i) * 3], 6),
      sphere('reed-candy', 0.18, RAINBOW[(i + 3) % RAINBOW.length], [Math.sin(i) * 4, 1.55, Math.cos(i) * 3], [1, 1, 0.5], 9),
    );
  }

  for (let i = 0; i < 4; i += 1) {
    const golem = buildCandyGolem();
    golem.scale.setScalar(0.5);
    golem.position.set(-4 + i * 2.7, 0, 3.5);
    result.add(golem);
  }

  addPixelCluster(result, [0, 0.8, 0], 24, [M.glowPink, M.glowYellow], 4);
  return result;
}

function buildArenaOverview() {
  const result = group('arena-overview');

  const bigMushroom = buildGiantMushroom(16, M.violet, M.glowPink);
  bigMushroom.position.set(-8, 0, -6);
  result.add(bigMushroom);

  const smallMushroom = buildGiantMushroom(12, M.pink, M.glowCyan);
  smallMushroom.position.set(7, 0, -7);
  result.add(smallMushroom);

  const tree = buildGiantTree(20);
  tree.position.set(10, 0, 4);
  result.add(tree);

  const karts: Array<[() => THREE.Group, number, number, number]> = [
    [buildSporeFoxKart, -2, 2, 0.2],
    [buildEmberDragonKart, 1, 3, -0.3],
    [buildCrystalStagKart, 3.5, 1.5, -0.6],
  ];

  for (const [builder, x, z, rotation] of karts) {
    const kart = builder();
    kart.position.set(x, 0, z);
    kart.rotation.y = rotation;
    result.add(kart);
  }

  const troll = buildKnobbleTroll();
  troll.position.set(-6, 0, 3);
  result.add(troll);

  const house = buildMushroomHouse();
  house.position.set(6, 0, 2);
  result.add(house);

  const fence = buildRainbowFence();
  fence.position.set(0, 0, -2);
  result.add(fence);

  return result;
}

/* ------------------------------------------------------------------ */
/* Registry                                                            */
/* ------------------------------------------------------------------ */

const define = (
  id: string,
  name: string,
  category: AssetCategory,
  description: string,
  builder: () => THREE.Group,
  nominalHeight?: number,
): AssetDefinition => ({ id, name, category, description, builder, nominalHeight });

export const ASSET_REGISTRY: AssetDefinition[] = [
  // Karts (20)
  define('kart-spore-fox', 'Sporenfuchs', 'kart', 'Pilzkart mit Blattfinnen, Blüten und Fuchsfahrer.', buildSporeFoxKart),
  define('kart-ember-dragon', 'Glutdrache', 'kart', 'Drachenkiefer, Flügel, Flammenzacken.', buildEmberDragonKart),
  define('kart-crystal-stag', 'Kristallhirsch', 'kart', 'Leuchtendes Geweih und Kristallkarosserie.', buildCrystalStagKart),
  define('kart-rainbow-glider', 'Regenbogengleiter', 'kart', 'Farbstreifen und Regenbogenreifen.', buildRainbowGliderKart),
  define('kart-cotton-lamb', 'Zuckerwatte', 'kart', 'Wolkiger Körper mit Spiralhorn-Kotflügeln.', buildCottonLambKart),
  define('kart-moss-badger', 'Moosdachs', 'kart', 'Waldkart mit Runen und Blüten.', buildMossBadgerKart),
  define('kart-clockwork-bot', 'Uhrwerk-Bot', 'kart', 'Roboterkart mit Aufziehschlüssel und Zahnrädern.', buildClockworkBotKart),
  define('kart-treasure', 'Schatztruhe', 'kart', 'Goldbeschlagene Truhe auf Rädern.', buildTreasureKart),
  define('kart-knight-joust', 'Ritterlanze', 'kart', 'Lanze, Schild, Helmbusch.', buildKnightJoustKart),
  define('kart-grin-maw', 'Grinsemaul', 'kart', 'Monsterkart mit Augen, Zähnen und Wangen.', buildGrinMawKart),
  define('kart-prism-shard', 'Prismasplitter', 'kart', 'Kristallkart mit Prismenfinnen.', buildPrismShardKart),
  define('kart-moon-lantern', 'Mondlaterne', 'kart', 'Laternenkörper mit Lichtschlitzen.', buildMoonLanternKart),
  define('kart-firefly-carriage', 'Glühkutsche', 'kart', 'Kutsche mit vier Laternen.', buildFireflyCarriageKart),
  define('kart-pixel-bug', 'Pixelkäfer', 'kart', 'Voxelpanzer mit Leuchtfühlern.', buildPixelBugKart),
  define('kart-turbo-fin', 'Turbofinne', 'kart', 'Retro-Rennwagen mit Riesenheckflügel.', buildTurboFinKart),
  define('kart-teacup', 'Teetassen-Kart', 'kart', 'Porzellantasse mit Blütenkranz.', buildTeacupKart),
  define('kart-star-otter', 'Sternenotter', 'kart', 'Wasserkart mit Sterneninlays und Wellenfinnen.', buildStarOtterKart),
  define('kart-moon-bear', 'Mondbär', 'kart', 'Weiches Bärenkart mit Halbmond.', buildMoonBearKart),
  define('kart-candy', 'Bonbon-Kart', 'kart', 'Bonbons und Zuckerstangenfinnen.', buildCandyKart),
  define('kart-wood-crystal', 'Holz-Gold-Kristall', 'kart', 'Geschnitzte Seitenleisten, Goldranken, Kristalle.', buildWoodCrystalKart),
  define('kart-classic-retro', 'Klassisches Retro-Kart', 'kart', 'Schlichte Basisvariante mit Streifen und Scheinwerfern.', buildClassicRetroKart),

  // Drivers (12)
  ...(Object.keys(DRIVER_PROFILES) as DriverType[]).map((type) =>
    define(`driver-${type}`, `Fahrer: ${type}`, 'driver', 'Tierkostüm-Fahrer mit übergroßem Helm, Nähten und Visieraugen.', () => buildAnimalDriver(type), 1.2),
  ),

  // Flora (16)
  define('flora-fairy-tree', 'Märchenbaum 18 m', 'flora', 'Riesenbaum mit Türchen, Knauf und Bodenblüten.', () => buildGiantTree(18), 18),
  define('flora-oak-giant', 'Uralteiche 24 m', 'flora', 'Monumentaler Baum als Landmarke.', () => buildGiantTree(24), 24),
  define('flora-mushroom-pink', 'Pinkpilz 15 m', 'flora', 'Sporenkappe mit Juwelen und Lamellen.', () => buildGiantMushroom(15, M.pink, M.glowCyan), 15),
  define('flora-mushroom-violet', 'Violettpilz 19 m', 'flora', 'Hero-Pilz über der Strecke.', () => buildGiantMushroom(19, M.violet, M.glowPink), 19),
  define('flora-mushroom-cyan', 'Zyanpilz 12 m', 'flora', 'Mittelgroßer Pilz.', () => buildGiantMushroom(12, M.cyan, M.glowYellow), 12),
  define('flora-mushroom-orange', 'Glutpilz 10 m', 'flora', 'Warmfarbener Waldpilz.', () => buildGiantMushroom(10, M.orange, M.glowPink), 10),
  define('flora-arcane-tree', 'Zauberbaum 14 m', 'flora', 'Pulsierende Energiekugeln.', buildArcaneTree, 14),
  define('flora-rainbow-palm', 'Regenbogenpalme 9 m', 'flora', 'Farbwedel und Leuchtfrüchte.', buildRainbowPalm, 9),
  define('flora-cotton-candy-tree', 'Zuckerwattebaum 8 m', 'flora', 'Flauschkronen.', buildCottonCandyTree, 8),
  define('flora-crystal-tree', 'Kristallbaum 11 m', 'flora', 'Leuchtende Kristalläste.', buildCrystalTree, 11),
  define('flora-giant-bloom', 'Riesenblume 6 m', 'flora', 'Augenblume mit Glanzlicht.', buildGiantEyeBloom, 6),
  define('flora-key-flower', 'Schlüsselblume 4 m', 'flora', 'Goldener Schlüsselstempel.', buildKeyFlower, 4),
  define('flora-fantasy-bush', 'Fantasiebusch', 'flora', 'Knubbelbusch mit Blüten.', buildFantasyBush, 1.4),
  define('flora-magic-vine', 'Leuchtranke', 'flora', 'Hängende Ranke mit Glühpunkten.', buildMagicVine, 3.6),
  define('flora-glow-shrooms', 'Leuchtpilz-Gruppe', 'flora', 'Pilzfamilie am Boden.', buildGlowShroomFamily, 0.8),
  define('flora-tiny-plant', 'Mini-Pflanze', 'flora', 'Dekopflanze mit Gesicht.', buildTinyPlant, 0.5),

  // Figures (13)
  define('figure-knobble-troll', 'Knubbel-Troll', 'figure', 'Moosrücken, Pilzwarzen, Leuchtnase.', buildKnobbleTroll, 2.6),
  define('figure-spore-ogre', 'Sporen-Ogerbaby', 'figure', 'Großer Kopf, Zähnchen, Sporenblasen.', buildSporeOgreBaby, 2),
  define('figure-candy-golem', 'Bonbon-Golem', 'figure', 'Blockiger Süßigkeitenkörper mit Rissen.', buildCandyGolem, 2.3),
  define('figure-teakettle-toad', 'Teekessel-Kröte', 'figure', 'Kesselbauch, Tülle, Ventil.', buildTeakettleToad, 2.2),
  define('figure-root-wight', 'Wurzelwicht', 'figure', 'Wurzelbeine und Laternenhut.', buildRootWight, 1.9),
  define('figure-crystal-snail', 'Kristall-Schnecke', 'figure', 'Kristallhaus, Augenstiele, Leuchtspur.', buildCrystalSnail, 1.2),
  define('figure-plush-mole', 'Plüsch-Maulwurf', 'figure', 'Schaufelpfoten und Sternbrille.', buildPlushMole, 1.5),
  define('figure-moon-bear', 'Mondbärchen', 'figure', 'Schlafender Bär mit Halbmondkissen.', buildMoonBearFigure, 2),
  define('figure-clockwork-beetle', 'Uhrwerk-Käfer', 'figure', 'Schlüssel, Zahnräder, Leuchtaugen.', buildClockworkBeetle, 1.1),
  define('figure-signum-kobold', 'Signum-Kobold', 'figure', 'Schildkörper mit eigenem Symbol.', buildSignumKobold, 1.7),
  define('figure-mushroom-family', 'Mini-Pilzfamilie', 'figure', 'Sieben Pilzwesen.', buildMiniMushroomFamily, 0.8),
  define('figure-giggle-mask', 'Kicher-Steinmaske', 'figure', 'Lachender Stein mit Zähnen.', buildGiggleStoneMask, 1.5),
  define('figure-bonbon-blob', 'Bonbon-Blob', 'figure', 'Gepunkteter Süßigkeitenblob.', buildBonbonBlob, 1.6),

  // Buildings (14)
  define('building-mushroom-bridge', 'Pilz-Brücke 20 m', 'building', 'Pilzkappen tragen eine Plankenbrücke.', buildMushroomBridge, 20),
  define('building-teapot-tower', 'Teekannen-Turm 14 m', 'building', 'Schiefer Porzellanturm mit Henkel.', buildTeapotTower, 14),
  define('building-spore-windmill', 'Sporen-Windmühle 12 m', 'building', 'Drehende Blätterflügel.', buildSporeWindmill, 12),
  define('building-root-tunnel', 'Wurzelbogen-Tunnel 8 m', 'building', 'Wurzelmaul mit Pilzen.', buildRootTunnel, 8),
  define('building-crystal-carousel', 'Kristall-Karussell 8 m', 'building', 'Drehende Kristalle an Ketten.', buildCrystalCarousel, 8),
  define('building-sleeping-giant', 'Schlafender Baumriese 22 m', 'building', 'Baum mit Gesicht, Arm als Brücke.', buildSleepingTreeGiant, 22),
  define('building-candy-arch', 'Bonbon-Felsentor 7 m', 'building', 'Felsen mit Zuckergussadern.', buildCandyArch, 7),
  define('building-moon-lantern-tree', 'Mondlaternen-Baum 12 m', 'building', 'Pulsierende Laternenfrüchte.', buildMoonLanternTree, 12),
  define('building-mushroom-house', 'Pilzhaus 6 m', 'building', 'Bewohnbares Pilzhäuschen.', buildMushroomHouse, 6),
  define('building-floating-clock', 'Schwebende Uhr 5 m', 'building', 'Uhrwerk mit Markern.', buildFloatingClock, 5.5),
  define('building-giant-key', 'Riesenschlüssel 6 m', 'building', 'Goldener Schlüssel mit Kristallen.', buildGiantKey, 6.5),
  define('building-floating-door', 'Schwebende Tür 5 m', 'building', 'Freistehende magische Tür.', buildFloatingDoor, 5),
  define('building-castle-ruin', 'Verwunschene Burgruine 9 m', 'building', 'Zwei Türme, Tor, leuchtende Fenster.', buildCastleRuin, 9),
  define('building-candy-observatory', 'Bonbon-Observatorium 7 m', 'building', 'Glaskuppel mit Teleskop.', buildCandyObservatory, 7),

  // Barriers (9)
  define('barrier-moss-belly-wall', 'Moosbauch-Mauer', 'barrier', 'Runde Steinblöcke mit Augen.', buildMossBellyWall, 1),
  define('barrier-mushroom-fence', 'Pilzpolster-Zaun', 'barrier', 'Weiche Pilzkappen mit Seil.', buildMushroomCushionFence, 0.9),
  define('barrier-crystal-teeth', 'Kristallzahn-Kante', 'barrier', 'Leuchtende Kristallzähne.', buildCrystalToothEdge, 1),
  define('barrier-candy-chain', 'Bonbonketten-Zaun', 'barrier', 'Bonbons an Seilen.', buildCandyChainFence, 1.3),
  define('barrier-rainbow-fence', 'Regenbogenzaun', 'barrier', 'Sechs Farbriegel mit Sternen.', buildRainbowFence, 1.3),
  define('barrier-root-knot-wall', 'Wurzelknubbel-Wand', 'barrier', 'Verschlungene Wurzeln.', buildRootKnotWall, 1.3),
  define('barrier-sleep-stones', 'Schlafstein-Reihe', 'barrier', 'Steine mit geschlossenen Augen.', buildSleepStoneRow, 0.8),
  define('barrier-wood-classic', 'Klassischer Holzzaun', 'barrier', 'Lattenzaun mit Blüten.', buildClassicWoodFence, 1.3),
  define('barrier-stone-medieval', 'Mittelalterliche Mauer', 'barrier', 'Zinnenmauer mit Moos.', buildMedievalStoneWall, 1.2),

  // Setpieces (6)
  define('setpiece-mushroom-cathedral', 'Pilz-Kathedrale', 'setpiece', 'Acht Riesenpilze im Kreis.', buildMushroomCathedral, 20),
  define('setpiece-plush-grandstand', 'Plüsch-Tribüne', 'setpiece', 'Globige Fans mit Fähnchen.', buildPlushGrandstand, 4),
  define('setpiece-snail-curve', 'Kristall-Schnecken-Kurve', 'setpiece', 'Riesenschnecken und Kristallkante.', buildSnailCurve, 3),
  define('setpiece-root-maw', 'Wurzelmaul-Tunnel', 'setpiece', 'Tunnel mit Ranken und Wurzelwicht.', buildRootMaw, 8),
  define('setpiece-candy-swamp', 'Bonbon-Sumpf', 'setpiece', 'Pfützen, Lollipop-Schilf, Golems.', buildCandySwamp, 2),
  define('setpiece-arena-overview', 'Komplettszene', 'setpiece', 'Karts, Flora, Figuren, Bauten.', buildArenaOverview, 20),
];

const REGISTRY_MAP = new Map(ASSET_REGISTRY.map((asset) => [asset.id, asset]));

export function listAssets(category?: AssetCategory) {
  return category
    ? ASSET_REGISTRY.filter((asset) => asset.category === category)
    : [...ASSET_REGISTRY];
}

export function getAssetDefinition(id: string) {
  return REGISTRY_MAP.get(id);
}

export function createAsset(id: string, options: AssetBuildOptions = {}) {
  const definition = REGISTRY_MAP.get(id);

  if (!definition) {
    throw new Error(`Unknown asset id: ${id}`);
  }

  const object = definition.builder();
  object.userData.assetId = id;
  object.userData.category = definition.category;

  if (options.name) object.name = options.name;
  if (options.scale) object.scale.setScalar(options.scale);
  if (options.rotationY) object.rotation.y = options.rotationY;

  if (options.position) {
    if (Array.isArray(options.position)) {
      object.position.set(...options.position);
    } else {
      object.position.copy(options.position);
    }
  }

  const castShadow = options.castShadow ?? true;
  const receiveShadow = options.receiveShadow ?? true;

  object.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = castShadow;
      child.receiveShadow = receiveShadow;
    }
  });

  return object;
}

export function createKartWithDriver(kartId: string, driverType: DriverType) {
  const kart = createAsset(kartId);
  const socket = kart.getObjectByName('driver-socket');

  if (socket) {
    socket.clear();
    const driver = buildAnimalDriver(driverType);
    driver.rotation.y = Math.PI;
    socket.add(driver);
  }

  return kart;
}

/**
 * Advances procedural animations (floating pixel sparks, pulsing orbs,
 * rotating windmills and carousels). Call once per frame.
 */
export function updateAssetAnimations(root: THREE.Object3D, elapsed: number, delta: number) {
  root.traverse((object) => {
    const animation = object.userData.animation as string | undefined;
    if (!animation) return;

    const phase = (object.userData.phase as number | undefined) ?? 0;

    switch (animation) {
      case 'float':
        object.rotation.y += delta * 1.2;
        object.position.y += Math.sin(elapsed * 2 + phase) * delta * 0.05;
        break;
      case 'pulse': {
        const pulse = 1 + Math.sin(elapsed * 2.2 + phase) * 0.07;
        object.scale.setScalar(pulse);
        break;
      }
      case 'rotateZ':
        object.rotation.z += delta * ((object.userData.speed as number | undefined) ?? 0.3);
        break;
      case 'rotateY':
        object.rotation.y += delta * ((object.userData.speed as number | undefined) ?? 0.3);
        break;
      default:
        break;
    }
  });
}

/**
 * Releases geometry held by an asset. Materials are shared and cached,
 * so they are intentionally kept alive.
 */
export function disposeAsset(root: THREE.Object3D) {
  root.traverse((object) => {
    const meshObject = object as THREE.Mesh;
    if (meshObject.isMesh && meshObject.geometry) {
      meshObject.geometry.dispose();
    }
  });
  root.removeFromParent();
}

export function disposeSharedMaterials() {
  for (const cached of materialCache.values()) cached.dispose();
  materialCache.clear();
}

export type { DriverType };
