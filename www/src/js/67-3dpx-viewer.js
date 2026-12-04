/* v3.301 – 3DPX: Vollbild-3D-Ansicht aller 12 Pixelmon-Linien (Knopf „3DPX“ bei den Bedürfnissen, `updFnList` in 43-view-pet.js).
   Schwarzer Hintergrund, Drehen mit dem Finger (Trägheit), Zwei-Finger-Zoom, Tasten: Linie ‹ ›, Stufe − +, Auto-Drehen, Blick zurücksetzen.
   three.js kommt lazy aus games/lib/three.js (wie bei PXY); die Figuren sind die Bauteile aus pixelmonDrivers.ts (Typen entfernt, in dpxMakeDriver gekapselt). */
const DPX_LINES = [['glut', 'DRACHE'], ['welle', 'QUALLE'], ['spross', 'PILZWESEN'], ['funke', 'ALIEN'], ['schatten', 'GEIST'], ['kristall', 'KRISTALLWESEN'], ['fuchs', 'MONDFUCHS'], ['robo', 'MEGA-ROBOTER'], ['elefant', 'ELEFANT'], ['baum', 'BAUMWESEN'], ['dino', 'DINO'], ['haufen', 'HÄUFCHEN']];
const DPX_COL = { glut: ['#e8503a', '#ffd9a0', '#ffcf3f'], welle: ['#ff8fd0', '#ffe6f5', '#7ae0ff'], spross: ['#e8d8b8', '#fff6e6', '#e83a3a'], funke: ['#6fe0a0', '#e6fff2', '#ff4fd8'],
  schatten: ['#6b4a9e', '#8c70c4', '#7ae0ff'], kristall: ['#a98cff', '#e6dcff', '#5ce1e6'], fuchs: ['#ff9a4a', '#fff3e0', '#7ae0ff'], robo: ['#e8403a', '#f4f6fa', '#ffd23f'],
  elefant: ['#8a9ab8', '#c9d4e6', '#ff9ac0'], baum: ['#5ac84a', '#e8c89a', '#ff8fc7'], dino: ['#3fb8a0', '#fff0b8', '#ff8a3d'], haufen: ['#8a5a2e', '#c9955a', '#7ae04a'] };
const _dpx = { lib: null, drv: null, st: null };

function dpxMakeDriver(THREE) {
  const NEUTRAL_PALETTE                  = {
    base: 0xd9d9de,
    belly: 0xf4f4f6,
    accent: 0xa8a8b0,
  };

  const INK = 0x1a1030;
  const LINES                          = [
    'glut',
    'welle',
    'spross',
    'funke',
    'schatten',
    'kristall',
    'fuchs',
    'robo',
    'elefant',
    'baum',
    'dino',
    'haufen',
  ];

  const materialCache = new Map                                    ();

  function clampByte(value        )         {
    return Math.max(0, Math.min(255, Math.round(value)));
  }

  function shade(color        , amount        )         {
    const r = (color >> 16) & 255;
    const g = (color >> 8) & 255;
    const b = color & 255;

    const shift = (channel        )         =>
      amount < 0
        ? clampByte(channel * (1 + amount))
        : clampByte(channel + (255 - channel) * amount);

    return (shift(r) << 16) | (shift(g) << 8) | shift(b);
  }

  function parseHex(value        )         {
    let hex = value.trim().replace(/^#/, '');

    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((part) => part + part)
        .join('');
    }

    if (!/^[0-9a-fA-F]{6}$/.test(hex)) {
      throw new Error(`Ungültige Farbe: "${value}"`);
    }

    return Number.parseInt(hex, 16);
  }

  function paletteFromHex(
    base        ,
    belly         ,
    accent         ,
    eye         ,
  )                  {
    const baseColor = parseHex(base);

    return {
      base: baseColor,
      belly: belly ? parseHex(belly) : shade(baseColor, 0.58),
      accent: accent ? parseHex(accent) : shade(baseColor, -0.34),
      eye: eye ? parseHex(eye) : undefined,
    };
  }

  function colorForSlot(
    slot              ,
    palette                 ,
  )         {
    switch (slot) {
      case 'base':
        return palette.base;
      case 'belly':
        return palette.belly;
      case 'accent':
        return palette.accent;
      case 'dark':
        return shade(palette.base, -0.26);
      case 'ink':
        return INK;
      case 'glow':
        return palette.eye ?? palette.accent;
    }
  }

  function materialFor(
    slot              ,
    palette                 ,
  )                             {
    const color = colorForSlot(slot, palette);
    const key = `${slot}:${color}`;

    const cached = materialCache.get(key);
    if (cached) return cached;

    const glowing = slot === 'glow';
    const material = new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: glowing ? 0.28 : 0.72,
      metalness: 0,
      emissive: glowing ? color : 0x000000,
      emissiveIntensity: glowing ? 1.25 : 0,
    });

    material.name = `pixelmon-${slot}-${color.toString(16)}`;
    materialCache.set(key, material);
    return material;
  }

  function createGroup(name        )              {
    const result = new THREE.Group();
    result.name = name;
    return result;
  }

  function createMesh(
    name        ,
    slot              ,
    geometry                      ,
    palette                 ,
  )             {
    const result = new THREE.Mesh(geometry, materialFor(slot, palette));
    result.name = name;
    result.userData.slot = slot;
    result.castShadow = true;
    result.receiveShadow = true;
    return result;
  }

  function place                          (
    object   ,
    x        ,
    y        ,
    z        ,
  )    {
    object.position.set(x, y, z);
    return object;
  }

  function scale                          (
    object   ,
    x        ,
    y        ,
    z        ,
  )    {
    object.scale.set(x, y, z);
    return object;
  }

  function rotate                          (
    object   ,
    x        ,
    y        ,
    z        ,
  )    {
    object.rotation.set(x, y, z);
    return object;
  }

  function box(
    name        ,
    slot              ,
    palette                 ,
    width        ,
    height        ,
    depth        ,
  )             {
    return createMesh(
      name,
      slot,
      new THREE.BoxGeometry(width, height, depth),
      palette,
    );
  }

  function sphere(
    name        ,
    slot              ,
    palette                 ,
    radius = 0.5,
    widthSegments = 10,
    heightSegments = 7,
  )             {
    return createMesh(
      name,
      slot,
      new THREE.SphereGeometry(
        radius,
        widthSegments,
        heightSegments,
      ),
      palette,
    );
  }

  function cylinder(
    name        ,
    slot              ,
    palette                 ,
    topRadius        ,
    bottomRadius        ,
    height        ,
    segments = 8,
  )             {
    return createMesh(
      name,
      slot,
      new THREE.CylinderGeometry(
        topRadius,
        bottomRadius,
        height,
        segments,
        1,
        false,
      ),
      palette,
    );
  }

  function cone(
    name        ,
    slot              ,
    palette                 ,
    radius        ,
    height        ,
    segments = 6,
  )             {
    return createMesh(
      name,
      slot,
      new THREE.ConeGeometry(radius, height, segments),
      palette,
    );
  }

  function torus(
    name        ,
    slot              ,
    palette                 ,
    radius        ,
    tube        ,
    arc = Math.PI * 2,
  )             {
    return createMesh(
      name,
      slot,
      new THREE.TorusGeometry(radius, tube, 5, 14, arc),
      palette,
    );
  }

  function octahedron(
    name        ,
    slot              ,
    palette                 ,
    radius        ,
  )             {
    return createMesh(
      name,
      slot,
      new THREE.OctahedronGeometry(radius, 0),
      palette,
    );
  }

  function faceSlot(
    head                ,
    x        ,
    y        ,
    z        ,
  )       {
    const result = new THREE.Object3D();
    result.name = 'face-slot';
    result.position.set(x, y, z);
    head.add(result);
  }

  function eye(
    parent                ,
    palette                 ,
    name        ,
    x        ,
    y        ,
    z        ,
    width        ,
    height        ,
    glowing = false,
  )       {
    const main = scale(
      sphere(
        name,
        glowing ? 'glow' : 'ink',
        palette,
        0.5,
        8,
        6,
      ),
      width,
      height,
      0.025,
    );

    main.position.set(x, y, z);
    parent.add(main);

    const glint = scale(
      sphere(`${name}-glint`, 'belly', palette, 0.5, 6, 4),
      width * 0.25,
      height * 0.25,
      0.012,
    );

    glint.position.set(
      x - width * 0.18,
      y + height * 0.2,
      z + 0.018,
    );
    parent.add(glint);
  }

  function cheek(
    parent                ,
    palette                 ,
    x        ,
    y        ,
    z        ,
  )       {
    parent.add(
      place(
        scale(
          sphere('cheek', 'accent', palette, 0.5, 7, 5),
          0.045,
          0.025,
          0.014,
        ),
        x,
        y,
        z,
      ),
    );
  }

  function arm(
    palette                 ,
    name                          ,
    side        ,
    shoulderX        ,
    shoulderY        ,
    shoulderZ        ,
    length        ,
    slot               = 'base',
    handSlot               = 'belly',
  )              {
    const result = createGroup(name);
    result.position.set(
      side * shoulderX,
      shoulderY,
      shoulderZ,
    );
    result.rotation.set(-0.72, 0, side * -0.18);

    const upper = place(
      cylinder('upper-arm', slot, palette, 0.035, 0.045, length, 7),
      0,
      -length * 0.48,
      0,
    );

    const hand = place(
      scale(
        sphere('hand', handSlot, palette, 0.5, 8, 6),
        0.085,
        0.07,
        0.075,
      ),
      0,
      -length,
      0,
    );

    result.add(upper, hand);
    return result;
  }

  function foot(
    palette                 ,
    side        ,
    x        ,
    y        ,
    z        ,
    slot              ,
  )             {
    return place(
      scale(
        sphere(
          side < 0 ? 'foot-left' : 'foot-right',
          slot,
          palette,
          0.5,
          9,
          6,
        ),
        0.095,
        0.065,
        0.13,
      ),
      side * x,
      y,
      z,
    );
  }

  function triangularWing(
    palette                 ,
    name        ,
    side        ,
  )              {
    const result = createGroup(name);

    const bone = rotate(
      cylinder('wing-bone', 'dark', palette, 0.016, 0.022, 0.31, 6),
      0,
      0,
      side * -0.78,
    );

    const upper = rotate(
      scale(
        cone('wing-upper', 'dark', palette, 0.5, 1, 3),
        0.15,
        0.25,
        0.035,
      ),
      0,
      0,
      side * -0.92,
    );

    upper.position.set(side * 0.09, -0.08, 0);

    const lower = rotate(
      scale(
        cone('wing-lower', 'dark', palette, 0.5, 1, 3),
        0.12,
        0.2,
        0.03,
      ),
      0,
      0,
      side * -0.45,
    );

    lower.position.set(side * 0.12, -0.19, 0);

    result.add(bone, upper, lower);
    return result;
  }

  // ===== Gemeinsame Bausteine (Chibi: runder Körper, großer aufsitzender Kopf) =====

  // Ellipsoid mit Maßen (Breite, Höhe, Tiefe) in Metern
  function blob(
    name        ,
    slot              ,
    palette                 ,
    w        ,
    h        ,
    d        ,
    x = 0,
    y = 0,
    z = 0,
    seg = 12,
    rows = 8,
  )             {
    return place(scale(sphere(name, slot, palette, 0.5, seg, rows), w, h, d), x, y, z);
  }

  // Halbkugel (Hut, Glocke), Maße = fertige Breite/Höhe/Tiefe
  function dome(
    name        ,
    slot              ,
    palette                 ,
    w        ,
    h        ,
    d        ,
    x = 0,
    y = 0,
    z = 0,
    seg = 14,
  )             {
    const mesh = createMesh(
      name,
      slot,
      new THREE.SphereGeometry(0.5, seg, 7, 0, Math.PI * 2, 0, Math.PI / 2),
      palette,
    );
    return place(scale(mesh, w, h * 2, d), x, y, z);
  }

  // Kopf-Gruppe mit rundem Schädel
  function makeHead(
    palette                 ,
    y        ,
    w        ,
    h        ,
    d        ,
    slot               = 'base',
  )              {
    const head = createGroup('head');
    head.position.set(0, y, 0);
    head.add(blob('head-shell', slot, palette, w, h, d, 0, 0, 0, 14, 9));
    return head;
  }

  // Höhe der Kopfoberfläche (z) an Stelle (x, y) – damit Augen aufliegen
  function surfaceZ(w        , h        , d        , x        , y        )         {
    const t = 1 - (x / (w / 2)) ** 2 - (y / (h / 2)) ** 2;
    return (d / 2) * Math.sqrt(Math.max(0.04, t));
  }

                       
               
               
               
               
                 
                  
                   
 

  // Gesicht aus eigenen Teilen (Augen, Mund, Wangen) + face-slot
  function face(
    head             ,
    palette                 ,
    w        ,
    h        ,
    d        ,
    o             ,
  )       {
    const ez = surfaceZ(w, h, d, o.eyeX, o.eyeY) + 0.004;
    eye(head, palette, 'eye-left', o.eyeX, o.eyeY, ez, o.eyeW, o.eyeH, o.glow);
    eye(head, palette, 'eye-right', -o.eyeX, o.eyeY, ez, o.eyeW, o.eyeH, o.glow);

    if (o.mouthY !== undefined) {
      const mz = surfaceZ(w, h, d, 0, o.mouthY) + 0.004;
      head.add(
        place(scale(sphere('mouth', 'ink', palette, 0.5, 6, 4), 0.06, 0.028, 0.02), 0, o.mouthY, mz),
      );
      if (o.cheeks) {
        const cx = o.eyeX + 0.075;
        const cy = o.mouthY + 0.03;
        const cz = surfaceZ(w, h, d, cx, cy) + 0.002;
        cheek(head, palette, cx, cy, cz);
        cheek(head, palette, -cx, cy, cz);
      }
    }

    faceSlot(head, 0, o.eyeY, surfaceZ(w, h, d, 0, o.eyeY) + 0.01);
  }

  // Zwei Füße
  function feet(
    root             ,
    palette                 ,
    x        ,
    z        ,
    slot              ,
  )       {
    root.add(foot(palette, 1, x, 0.06, z, slot), foot(palette, -1, x, 0.06, z, slot));
  }

  // Zwei Arme, direkt an der Körperflanke
  function arms(
    root             ,
    palette                 ,
    x        ,
    y        ,
    length        ,
    slot              ,
    handSlot              ,
  )       {
    root.add(
      arm(palette, 'arm-left', 1, x, y, 0.07, length, slot, handSlot),
      arm(palette, 'arm-right', -1, x, y, 0.07, length, slot, handSlot),
    );
  }

  // ===== Glut (Drache) =====
  function buildGlut(palette                 )              {
    const root = createGroup('pixelmon-glut');

    root.add(blob('body', 'base', palette, 0.58, 0.48, 0.46, 0, 0.3, 0));
    [0.43, 0.35, 0.27, 0.19].forEach((y, i) => {
      root.add(blob(`belly-plate-${i}`, 'belly', palette, 0.33 - i * 0.015, 0.065, 0.12, 0, y, 0.19, 10, 6));
    });
    feet(root, palette, 0.15, 0.13, 'base');
    arms(root, palette, 0.28, 0.38, 0.14, 'base', 'belly');

    // Fledermausflügel am Rücken
    for (const side of [-1, 1]         ) {
      const wing = triangularWing(palette, side < 0 ? 'wing-right' : 'wing-left', side);
      wing.position.set(side * 0.22, 0.46, -0.14);
      wing.rotation.y = side * 0.5;
      wing.scale.setScalar(1.15);
      root.add(wing);
    }

    // Schwanz mit Flamme
    const tail = place(rotate(cone('tail', 'base', palette, 0.1, 0.34, 7), -1.2, 0, 0), 0, 0.22, -0.36);
    root.add(tail);
    root.add(place(rotate(cone('flame', 'glow', palette, 0.09, 0.22, 6), -0.5, 0, 0), 0, 0.46, -0.52));

    const head = makeHead(palette, 0.68, 0.58, 0.5, 0.5);
    face(head, palette, 0.58, 0.5, 0.5, { eyeX: 0.13, eyeY: 0.0, eyeW: 0.085, eyeH: 0.1, mouthY: -0.13, cheeks: true });
    head.add(blob('snout', 'belly', palette, 0.22, 0.12, 0.1, 0, -0.085, surfaceZ(0.58, 0.5, 0.5, 0, -0.085) - 0.02, 10, 6));
    for (const side of [-1, 1]         ) {
      head.add(
        place(rotate(cone('horn', 'accent', palette, 0.05, 0.2, 6), -0.15, 0, side * -0.35), side * 0.17, 0.3, -0.02),
      );
    }
    root.add(head);
    return root;
  }

  // ===== Welle (Qualle) =====
  function buildWelle(palette                 )              {
    const root = createGroup('pixelmon-welle');

    // Glocke ist der Kopf
    const head = makeHead(palette, 0.68, 0.64, 0.5, 0.56);
    face(head, palette, 0.64, 0.5, 0.56, { eyeX: 0.14, eyeY: -0.04, eyeW: 0.085, eyeH: 0.11, mouthY: -0.14, cheeks: true });

    // Sternkern auf der Glocke
    const star = place(
      rotate(scale(octahedron('core-star', 'accent', palette, 0.09), 1, 1.25, 0.5), 0, 0, 0),
      0,
      0.13,
      surfaceZ(0.64, 0.5, 0.56, 0, 0.13),
    );
    head.add(star);

    // Rüschenrand
    const rim = place(rotate(torus('rim', 'belly', palette, 0.29, 0.04), Math.PI / 2, 0, 0), 0, -0.22, 0);
    head.add(rim);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      head.add(blob(`frill-${i}`, 'belly', palette, 0.09, 0.06, 0.09, Math.cos(a) * 0.29, -0.24, Math.sin(a) * 0.26, 6, 4));
    }
    // Leuchtpunkte
    [[-0.2, 0.18, 0.2], [0.22, 0.1, 0.2], [0.05, 0.22, -0.1]].forEach(([x, y, z], i) => {
      head.add(blob(`glow-dot-${i}`, 'glow', palette, 0.04, 0.04, 0.04, x, y, z, 6, 4));
    });
    root.add(head);

    // Neun Tentakel + zwei lange Mundarme
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const len = 0.26 + (i % 3) * 0.06;
      const t = cylinder(`tentacle-${i}`, 'belly', palette, 0.026, 0.042, len, 6);
      t.position.set(Math.cos(a) * 0.24, 0.46 - len / 2, Math.sin(a) * 0.2);
      t.rotation.z = Math.cos(a) * 0.12;
      root.add(t);
      root.add(blob(`tentacle-tip-${i}`, 'accent', palette, 0.035, 0.035, 0.035, Math.cos(a) * 0.24, 0.46 - len, Math.sin(a) * 0.2, 6, 4));
    }
    for (const side of [-1, 1]         ) {
      const oral = createGroup(side < 0 ? 'arm-right' : 'arm-left');
      oral.position.set(side * 0.07, 0, 0.1);
      oral.add(
        place(cylinder('oral-arm', 'base', palette, 0.03, 0.05, 0.42, 6), 0, 0.25, 0),
        blob('oral-arm-tip', 'belly', palette, 0.08, 0.06, 0.08, 0, 0.04, 0, 7, 5),
      );
      root.add(oral);
    }
    return root;
  }

  // ===== Spross (Pilzwesen) =====
  function buildSpross(palette                 )              {
    const root = createGroup('pixelmon-spross');

    root.add(blob('body', 'base', palette, 0.46, 0.44, 0.38, 0, 0.26, 0));
    root.add(blob('belly', 'belly', palette, 0.3, 0.3, 0.16, 0, 0.25, 0.15, 10, 6));
    root.add(blob('moss-patch-a', 'dark', palette, 0.1, 0.06, 0.06, 0.12, 0.12, 0.17, 6, 4));
    root.add(blob('moss-patch-b', 'dark', palette, 0.08, 0.05, 0.05, -0.14, 0.34, 0.15, 6, 4));
    feet(root, palette, 0.13, 0.12, 'belly');
    arms(root, palette, 0.25, 0.36, 0.14, 'base', 'dark');

    const head = makeHead(palette, 0.55, 0.5, 0.38, 0.44);
    face(head, palette, 0.5, 0.38, 0.44, { eyeX: 0.11, eyeY: -0.03, eyeW: 0.075, eyeH: 0.1, mouthY: -0.12, cheeks: true });

    // Hut: Halbkugel, darunter Lamellenring
    head.add(dome('cap', 'accent', palette, 0.62, 0.28, 0.58, 0, 0.09, 0, 16));
    head.add(place(cylinder('gills', 'dark', palette, 0.3, 0.3, 0.025, 16), 0, 0.09, 0));
    [[0.0, 0.33, 0.1], [-0.2, 0.25, 0.1], [0.2, 0.22, 0.14], [0.1, 0.26, -0.18], [-0.12, 0.3, -0.12]].forEach(([x, y, z], i) => {
      head.add(blob(`cap-spot-${i}`, 'belly', palette, 0.1, 0.045, 0.1, x, y, z, 8, 5));
    });
    root.add(head);
    return root;
  }

  // ===== Funke (Alien) =====
  function buildFunke(palette                 )              {
    const root = createGroup('pixelmon-funke');

    root.add(blob('body', 'base', palette, 0.34, 0.38, 0.28, 0, 0.25, 0));
    root.add(blob('belly', 'belly', palette, 0.2, 0.22, 0.1, 0, 0.24, 0.1, 8, 5));
    root.add(box('chest-stripe', 'accent', palette, 0.07, 0.03, 0.02));
    root.children[root.children.length - 1].position.set(0, 0.27, 0.15);
    feet(root, palette, 0.1, 0.1, 'base');
    arms(root, palette, 0.19, 0.34, 0.12, 'base', 'belly');

    const head = makeHead(palette, 0.66, 0.6, 0.54, 0.52);
    face(head, palette, 0.6, 0.54, 0.52, { eyeX: 0.13, eyeY: -0.03, eyeW: 0.12, eyeH: 0.15, mouthY: -0.16 });

    // Glashelm-Rand als heller Ring
    head.add(place(rotate(torus('helmet-ring', 'belly', palette, 0.3, 0.022), Math.PI / 2 - 0.25, 0, 0), 0, 0.02, 0));
    // Antennen mit Kugeln
    for (const side of [-1, 1]         ) {
      const stalk = place(rotate(cylinder('antenna', 'dark', palette, 0.018, 0.026, 0.2, 6), 0, 0, side * -0.4), side * 0.19, 0.38, 0);
      head.add(stalk);
      head.add(blob('antenna-ball', 'belly', palette, 0.11, 0.11, 0.11, side * 0.26, 0.46, 0, 8, 6));
    }
    head.add(blob('brow-spot', 'accent', palette, 0.07, 0.04, 0.02, 0, 0.14, surfaceZ(0.6, 0.54, 0.52, 0, 0.14), 6, 4));
    root.add(head);
    return root;
  }

  // ===== Schatten (Geist im Kapuzen-Umhang) =====
  function buildSchatten(palette                 )              {
    const root = createGroup('pixelmon-schatten');

    root.add(place(cylinder('cloak', 'base', palette, 0.17, 0.3, 0.6, 12), 0, 0.32, 0));
    root.add(place(cylinder('cloak-hem', 'dark', palette, 0.3, 0.31, 0.05, 12), 0, 0.045, 0));
    // Ausgefranste Zipfel
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      root.add(
        place(rotate(cone(`fringe-${i}`, 'dark', palette, 0.04, 0.1, 4), Math.PI, 0, 0), Math.cos(a) * 0.29, 0.0, Math.sin(a) * 0.29),
      );
    }
    // Ärmel-Stummel
    for (const side of [-1, 1]         ) {
      root.add(blob(side < 0 ? 'arm-right' : 'arm-left', 'dark', palette, 0.11, 0.15, 0.11, side * 0.25, 0.33, 0.05, 8, 6));
    }
    // Irrlichter auf dem Umhang
    [[-0.1, 0.25, 0.2], [0.12, 0.17, 0.22], [0.0, 0.4, 0.14]].forEach(([x, y, z], i) => {
      root.add(blob(`wisp-${i}`, 'glow', palette, 0.04, 0.04, 0.04, x, y, z, 6, 4));
    });

    const head = makeHead(palette, 0.68, 0.54, 0.5, 0.5);
    head.add(place(rotate(cone('hood-tip', 'base', palette, 0.17, 0.26, 8), -0.3, 0, 0), 0, 0.33, -0.05));
    // Gesicht-Loch und leuchtende Augen
    const hz = surfaceZ(0.54, 0.5, 0.5, 0, -0.02);
    head.add(blob('face-hole', 'ink', palette, 0.34, 0.3, 0.1, 0, -0.02, hz - 0.03, 12, 8));
    const ez = surfaceZ(0.54, 0.5, 0.5, 0.08, -0.02) + 0.014;
    eye(head, palette, 'eye-left', 0.08, -0.02, ez, 0.075, 0.095, true);
    eye(head, palette, 'eye-right', -0.08, -0.02, ez, 0.075, 0.095, true);
    faceSlot(head, 0, -0.02, hz + 0.01);
    root.add(head);
    return root;
  }

  // ===== Kristall (Kristallwesen) =====
  function buildKristall(palette                 )              {
    const root = createGroup('pixelmon-kristall');

    root.add(blob('body', 'base', palette, 0.54, 0.46, 0.4, 0, 0.27, 0, 8, 6));
    root.add(blob('belly', 'belly', palette, 0.32, 0.3, 0.12, 0, 0.25, 0.15, 7, 5));
    // leuchtender Kern in der Brust
    root.add(place(scale(octahedron('core', 'glow', palette, 0.09), 1, 1.5, 0.8), 0, 0.28, 0.2));
    feet(root, palette, 0.14, 0.12, 'dark');
    arms(root, palette, 0.28, 0.36, 0.13, 'base', 'dark');

    const head = makeHead(palette, 0.67, 0.5, 0.44, 0.46);
    face(head, palette, 0.5, 0.44, 0.46, { eyeX: 0.11, eyeY: -0.04, eyeW: 0.07, eyeH: 0.09, mouthY: -0.13, cheeks: true });

    // Kristall-Helm aus Facetten
    head.add(place(cone('helm-center', 'belly', palette, 0.08, 0.24, 5), 0, 0.34, -0.02));
    [-1, 1].forEach((side, i) => {
      head.add(place(rotate(cone(`helm-side-${i}`, 'accent', palette, 0.065, 0.2, 5), 0, 0, side * -0.55), side * 0.14, 0.29, -0.02));
      head.add(place(rotate(cone(`helm-back-${i}`, 'belly', palette, 0.06, 0.2, 5), -0.5, 0, side * -0.9), side * 0.2, 0.22, -0.1));
    });
    head.add(place(cone('helm-front', 'accent', palette, 0.06, 0.2, 5), 0, 0.3, 0.1));
    head.add(place(scale(octahedron('brow-facet', 'belly', palette, 0.07), 1, 1.3, 0.6), 0, 0.15, surfaceZ(0.5, 0.44, 0.46, 0, 0.15)));
    root.add(head);
    return root;
  }

  // ===== Fuchs (Mondfuchs) =====
  function buildFuchs(palette                 )              {
    const root = createGroup('pixelmon-fuchs');

    root.add(blob('body', 'base', palette, 0.54, 0.46, 0.44, 0, 0.3, 0));
    root.add(blob('belly', 'belly', palette, 0.34, 0.34, 0.2, 0, 0.28, 0.15, 10, 6));
    feet(root, palette, 0.14, 0.13, 'dark');
    arms(root, palette, 0.27, 0.38, 0.14, 'base', 'belly');

    // Buschiger Schwanz mit heller Spitze
    root.add(
      blob('tail-base', 'base', palette, 0.24, 0.26, 0.24, 0.17, 0.2, -0.26, 9, 6),
      blob('tail-mid', 'base', palette, 0.3, 0.36, 0.3, 0.26, 0.38, -0.3, 10, 7),
      blob('tail-tip', 'belly', palette, 0.24, 0.24, 0.22, 0.29, 0.6, -0.3, 9, 6),
    );

    const head = makeHead(palette, 0.66, 0.6, 0.5, 0.5);
    face(head, palette, 0.6, 0.5, 0.5, { eyeX: 0.14, eyeY: 0.0, eyeW: 0.085, eyeH: 0.105, mouthY: -0.15, cheeks: true });
    const mz = surfaceZ(0.6, 0.5, 0.5, 0, -0.1);
    head.add(blob('muzzle', 'belly', palette, 0.26, 0.17, 0.12, 0, -0.1, mz - 0.03, 10, 6));
    head.add(blob('nose', 'ink', palette, 0.05, 0.035, 0.03, 0, -0.07, mz + 0.035, 6, 4));
    // Wangenfell
    for (const side of [-1, 1]         ) {
      head.add(place(rotate(cone('cheek-fur', 'base', palette, 0.06, 0.13, 4), 0, 0, side * -Math.PI / 2), side * 0.3, -0.07, 0.05));
      head.add(place(rotate(cone('ear', 'base', palette, 0.12, 0.28, 4), 0, 0, side * -0.28), side * 0.2, 0.34, -0.02));
      head.add(place(rotate(cone('ear-inner', 'belly', palette, 0.075, 0.19, 4), 0, 0, side * -0.28), side * 0.2, 0.31, 0.03));
    }
    // Mondsichel an der Stirn
    head.add(place(rotate(torus('moon', 'accent', palette, 0.055, 0.014, Math.PI * 1.4), 0, 0, 0.9), 0, 0.17, surfaceZ(0.6, 0.5, 0.5, 0, 0.17)));
    root.add(head);
    return root;
  }

  // ===== Robo (Mega-Roboter) =====
  function buildRobo(palette                 )              {
    const root = createGroup('pixelmon-robo');

    root.add(place(cylinder('torso', 'base', palette, 0.27, 0.19, 0.38, 8), 0, 0.3, 0));
    root.add(place(cylinder('belt', 'accent', palette, 0.195, 0.2, 0.05, 8), 0, 0.12, 0));
    const emblem = place(cylinder('chest-emblem', 'belly', palette, 0.09, 0.09, 0.025, 10), 0, 0.34, 0.205);
    emblem.rotation.x = Math.PI / 2;
    root.add(emblem);
    root.add(
      place(rotate(box('chest-bolt-top', 'accent', palette, 0.035, 0.075, 0.018), 0, 0, -0.3), 0.015, 0.355, 0.222),
      place(rotate(box('chest-bolt-bottom', 'accent', palette, 0.035, 0.075, 0.018), 0, 0, -0.3), -0.015, 0.31, 0.222),
    );
    // Beine und Stiefel
    for (const side of [-1, 1]         ) {
      root.add(place(cylinder('leg', 'dark', palette, 0.06, 0.07, 0.1, 7), side * 0.1, 0.09, 0.03));
    }
    feet(root, palette, 0.1, 0.1, 'accent');
    // Schulterplatten
    for (const side of [-1, 1]         ) {
      root.add(blob('shoulder', 'belly', palette, 0.22, 0.17, 0.2, side * 0.27, 0.45, 0, 10, 7));
    }
    arms(root, palette, 0.27, 0.4, 0.14, 'base', 'accent');

    const head = makeHead(palette, 0.7, 0.52, 0.46, 0.46);
    head.add(blob('visor', 'ink', palette, 0.36, 0.15, 0.1, 0, -0.01, 0.185, 12, 6));
    for (const side of [-1, 1]         ) {
      head.add(place(blob(side < 0 ? 'visor-eye-right' : 'visor-eye-left', 'glow', palette, 0.09, 0.05, 0.03), side * 0.09, -0.01, 0.228));
      head.add(place(rotate(box('v-crest', 'accent', palette, 0.04, 0.17, 0.05), 0, 0, side * -0.5), side * 0.1, 0.27, 0));
      head.add(place(rotate(cylinder('ear-cap', 'belly', palette, 0.07, 0.07, 0.05, 8), 0, 0, Math.PI / 2), side * 0.26, -0.01, 0));
    }
    head.add(blob('crest-center', 'accent', palette, 0.06, 0.06, 0.06, 0, 0.2, 0.02, 7, 5));
    faceSlot(head, 0, -0.01, 0.235);
    root.add(head);
    return root;
  }

  // ===== Elefant (Steppe) =====
  function buildElefant(palette) {
    const root = createGroup('pixelmon-elefant');

    root.add(blob('body', 'base', palette, 0.6, 0.48, 0.46, 0, 0.3, 0));
    root.add(blob('belly', 'belly', palette, 0.36, 0.3, 0.14, 0, 0.26, 0.17, 10, 6));
    feet(root, palette, 0.16, 0.12, 'dark');
    arms(root, palette, 0.3, 0.38, 0.13, 'base', 'dark');
    // Schwänzchen mit Quaste
    root.add(place(rotate(cone('tail', 'dark', palette, 0.035, 0.2, 6), 2.5, 0, 0), 0, 0.26, -0.3));
    root.add(blob('tail-tuft', 'accent', palette, 0.07, 0.07, 0.07, 0, 0.17, -0.39, 6, 4));

    const head = makeHead(palette, 0.68, 0.58, 0.52, 0.5);
    face(head, palette, 0.58, 0.52, 0.5, { eyeX: 0.15, eyeY: 0.06, eyeW: 0.07, eyeH: 0.09 });
    // riesige Schlappohren mit rosa Innenseite
    for (const side of [-1, 1]) {
      head.add(place(rotate(blob('ear', 'base', palette, 0.06, 0.4, 0.34, 0, 0, 0, 10, 7), 0, side * 0.35, side * 0.12), side * 0.34, 0.03, -0.02));
      head.add(place(rotate(blob('ear-inner', 'accent', palette, 0.03, 0.28, 0.23, 0, 0, 0, 9, 6), 0, side * 0.35, side * 0.12), side * 0.315, 0.03, -0.01));
    }
    // Rüssel: vier Glieder, vorn eingerollt
    const tz = surfaceZ(0.58, 0.52, 0.5, 0, -0.05);
    head.add(
      blob('trunk-1', 'base', palette, 0.15, 0.17, 0.14, 0, -0.07, tz + 0.01, 9, 6),
      blob('trunk-2', 'base', palette, 0.13, 0.17, 0.13, 0, -0.2, tz + 0.05, 9, 6),
      blob('trunk-3', 'base', palette, 0.11, 0.16, 0.11, 0, -0.32, tz + 0.09, 9, 6),
      blob('trunk-tip', 'dark', palette, 0.1, 0.07, 0.1, 0, -0.4, tz + 0.14, 8, 5),
    );
    // Stoßzähne
    for (const side of [-1, 1]) {
      head.add(place(rotate(cone('tusk', 'belly', palette, 0.03, 0.17, 6), -1.0, 0, side * -0.28), side * 0.1, -0.17, tz + 0.02));
    }
    root.add(head);
    return root;
  }

  // ===== Baum (Baumwesen) =====
  function buildBaum(palette) {
    const root = createGroup('pixelmon-baum');

    // Stamm-Körper aus Holz (belly), Wurzelfüße
    root.add(place(cylinder('trunk', 'belly', palette, 0.2, 0.27, 0.44, 10), 0, 0.26, 0));
    root.add(place(cylinder('trunk-rings', 'dark', palette, 0.205, 0.215, 0.035, 10), 0, 0.15, 0));
    for (const side of [-1, 1]) {
      root.add(place(rotate(cone('root', 'dark', palette, 0.07, 0.2, 5), 0, 0, side * -1.35), side * 0.25, 0.05, 0.04));
      root.add(place(rotate(cone('root-back', 'dark', palette, 0.06, 0.18, 5), 1.35, 0, side * -0.4), side * 0.1, 0.05, -0.24));
    }
    arms(root, palette, 0.23, 0.36, 0.12, 'belly', 'base');
    // Äste mit Blättern
    for (const side of [-1, 1]) {
      root.add(place(rotate(cone('branch', 'dark', palette, 0.035, 0.22, 5), 0, 0, side * -1.1), side * 0.27, 0.5, 0));
      root.add(blob('branch-leaf', 'base', palette, 0.15, 0.1, 0.12, side * 0.38, 0.56, 0, 7, 5));
    }

    // Kopf = Baumkrone aus Laubkugeln, Gesicht in der Mitte
    const head = createGroup('head');
    head.position.set(0, 0.66, 0);
    head.add(blob('head-shell', 'belly', palette, 0.5, 0.42, 0.44, 0, -0.04, 0, 12, 8));
    face(head, palette, 0.5, 0.42, 0.44, { eyeX: 0.11, eyeY: -0.04, eyeW: 0.07, eyeH: 0.09, mouthY: -0.14, cheeks: true });
    head.add(
      blob('crown-main', 'base', palette, 0.62, 0.3, 0.58, 0, 0.2, -0.03, 12, 7),
      blob('crown-left', 'base', palette, 0.28, 0.26, 0.3, -0.22, 0.15, 0.0, 9, 6),
      blob('crown-right', 'base', palette, 0.28, 0.26, 0.3, 0.22, 0.15, 0.0, 9, 6),
      blob('crown-top', 'dark', palette, 0.34, 0.2, 0.32, 0.02, 0.36, -0.04, 9, 6),
    );
    // Blüten / Früchte in der Krone
    [[-0.2, 0.3, 0.12], [0.18, 0.33, 0.1], [0.0, 0.2, 0.26], [0.24, 0.17, 0.2]].forEach(([x, y, z], i) => {
      head.add(blob(`blossom-${i}`, 'accent', palette, 0.07, 0.07, 0.07, x, y, z, 7, 5));
    });
    root.add(head);
    return root;
  }

  // ===== Dino (Urzeit) =====
  function buildDino(palette) {
    const root = createGroup('pixelmon-dino');

    root.add(blob('body', 'base', palette, 0.56, 0.5, 0.44, 0, 0.3, 0));
    for (let i = 0; i < 4; i++) {
      root.add(blob(`belly-stripe-${i}`, 'belly', palette, 0.32 - i * 0.015, 0.06, 0.12, 0, 0.45 - i * 0.075, 0.18, 10, 6));
    }
    feet(root, palette, 0.15, 0.13, 'dark');
    arms(root, palette, 0.28, 0.36, 0.1, 'base', 'belly'); // kurze T-Rex-Ärmchen

    // Dicker Schwanz, läuft spitz aus
    root.add(
      blob('tail-base', 'base', palette, 0.26, 0.26, 0.3, 0, 0.2, -0.28, 9, 6),
      place(rotate(cone('tail-mid', 'base', palette, 0.12, 0.34, 7), -1.45, 0, 0), 0, 0.2, -0.5),
      place(rotate(cone('tail-tip', 'belly', palette, 0.045, 0.14, 5), -1.45, 0, 0), 0, 0.2, -0.7),
    );
    // Rückenplatten
    [[0.54, -0.1, 0.17], [0.47, -0.2, 0.15], [0.37, -0.27, 0.13], [0.27, -0.34, 0.12], [0.2, -0.43, 0.1]].forEach(([y, z, h], i) => {
      root.add(place(rotate(cone(`plate-${i}`, 'accent', palette, h * 0.5, h * 1.5, 4), -0.4, Math.PI / 4, 0), 0, y + h * 0.3, z));
    });

    const head = makeHead(palette, 0.68, 0.6, 0.52, 0.5);
    face(head, palette, 0.6, 0.52, 0.5, { eyeX: 0.15, eyeY: 0.05, eyeW: 0.075, eyeH: 0.1, mouthY: -0.17, cheeks: true });
    const mz = surfaceZ(0.6, 0.52, 0.5, 0, -0.1);
    head.add(blob('snout', 'belly', palette, 0.3, 0.17, 0.13, 0, -0.1, mz - 0.025, 10, 6));
    for (const side of [-1, 1]) {
      head.add(blob('nostril', 'ink', palette, 0.03, 0.025, 0.02, side * 0.05, -0.05, mz + 0.04, 5, 4));
      head.add(place(rotate(cone('horn', 'belly', palette, 0.04, 0.14, 5), -0.2, 0, side * -0.4), side * 0.15, 0.29, 0.02));
    }
    // Nackenfächer
    const frill = place(scale(sphere('frill', 'accent', palette, 0.5, 12, 8), 0.62, 0.5, 0.06), 0, 0.06, -0.24);
    head.add(frill);
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * (0.1 + 0.2 * k);
      head.add(place(rotate(cone('frill-spike', 'belly', palette, 0.035, 0.12, 4), 0, 0, a - Math.PI / 2), Math.cos(a) * 0.32, 0.06 + Math.sin(a) * 0.27, -0.24));
    }
    root.add(head);
    return root;
  }

  // ===== Häufchen (Kompost) =====
  function buildHaufen(palette) {
    const root = createGroup('pixelmon-haufen');

    // Drei Soft-Eis-Etagen + Locke
    root.add(blob('tier-bottom', 'base', palette, 0.7, 0.26, 0.58, 0, 0.14, 0, 14, 7));
    root.add(blob('tier-mid-shade', 'dark', palette, 0.5, 0.06, 0.42, 0, 0.29, 0, 12, 5));
    root.add(blob('tier-top', 'base', palette, 0.34, 0.2, 0.3, 0, 0.5, -0.02, 12, 6));
    root.add(blob('swirl', 'base', palette, 0.2, 0.14, 0.18, 0, 0.62, -0.02, 10, 6));
    root.add(place(cone('swirl-tip', 'base', palette, 0.07, 0.16, 7), 0.02, 0.76, -0.02));

    // Gesicht auf der unteren Etage
    const head = createGroup('head');
    head.position.set(0, 0.2, 0);
    head.add(blob('face-patch', 'belly', palette, 0.44, 0.2, 0.2, 0, -0.02, 0.2, 10, 6));
    face(head, palette, 0.7, 0.3, 0.58, { eyeX: 0.13, eyeY: 0.04, eyeW: 0.075, eyeH: 0.095, mouthY: -0.08, cheeks: true });
    root.add(head);

    // Keimling mit Blüte auf der Spitze
    root.add(place(cylinder('sprout-stem', 'accent', palette, 0.012, 0.016, 0.14, 5), 0.02, 0.88, -0.02));
    for (const side of [-1, 1]) {
      root.add(place(rotate(blob('sprout-leaf', 'accent', palette, 0.13, 0.04, 0.07, 0, 0, 0, 7, 4), 0, 0, side * 0.45), 0.02 + side * 0.07, 0.94, -0.02));
    }
    // Mistkäfer-Freund und Fliege als Schmuck
    root.add(blob('beetle', 'ink', palette, 0.1, 0.07, 0.12, 0.28, 0.32, 0.2, 7, 5));
    root.add(place(rotate(cone('bow-left', 'accent', palette, 0.05, 0.1, 4), 0, 0, Math.PI / 2), -0.045, 0.37, 0.15));
    root.add(place(rotate(cone('bow-right', 'accent', palette, 0.05, 0.1, 4), 0, 0, -Math.PI / 2), 0.045, 0.37, 0.15));
    arms(root, palette, 0.33, 0.24, 0.1, 'base', 'belly');
    return root;
  }

  const BUILDERS         
               
                                           
    = {
    glut: buildGlut,
    welle: buildWelle,
    spross: buildSpross,
    funke: buildFunke,
    schatten: buildSchatten,
    kristall: buildKristall,
    fuchs: buildFuchs,
    robo: buildRobo,
    elefant: buildElefant,
    baum: buildBaum,
    dino: buildDino,
    haufen: buildHaufen,
  };

  // Auf Cockpit-Höhe begrenzen (Kopfoberkante höchstens 1,0 m)
  const MAX_HEIGHT = 1.0;

  function fitHeight(root             )       {
    const bounds = new THREE.Box3().setFromObject(root);
    const height = bounds.max.y - bounds.min.y;
    if (height > MAX_HEIGHT) root.scale.multiplyScalar(MAX_HEIGHT / height);
  }

  function applyStageScale(
    root             ,
    stage                    ,
  )       {
    if (stage === undefined || stage === 6) return;

    const safeStage = Math.max(1, Math.min(10, Math.round(stage)));
    const factor = THREE.MathUtils.lerp(
      0.82,
      1.1,
      (safeStage - 1) / 9,
    );

    root.scale.multiplyScalar(factor);
    root.userData.stageScale = factor;
  }

  function buildPixelmonDriver(
    line              ,
    palette                  = NEUTRAL_PALETTE,
    options                        = {},
  )              {
    const builder = BUILDERS[line];

    if (!builder) {
      throw new Error(`Unbekannte Pixelmon-Linie: "${String(line)}"`);
    }

    const result = builder(palette);
    fitHeight(result);
    result.userData.pixelmonLine = line;
    result.userData.stage = options.stage ?? 6;
    result.userData.palette = { ...palette };

    applyStageScale(result, options.stage);
    return result;
  }

  function retintPixelmon(
    root                ,
    palette                 ,
  )       {
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      const slot = object.userData.slot                            ;
      if (!slot) return;

      object.material = materialFor(slot, palette);
    });

    root.userData.palette = { ...palette };
  }

  function buildPixelmonLineup(
    palette                  = NEUTRAL_PALETTE,
  )              {
    const result = createGroup('pixelmon-lineup');

    LINES.forEach((line, index) => {
      const driver = buildPixelmonDriver(line, palette, { stage: 6 });
      driver.position.x = (index - (LINES.length - 1) / 2) * 1.2;
      result.add(driver);
    });

    return result;
  }

  function disposePixelmonDriver(root                )       {
    root.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
      }
    });

    root.removeFromParent();
  }

  function disposePixelmonMaterials()       {
    for (const material of materialCache.values()) {
      material.dispose();
    }

    materialCache.clear();
  }
  return { buildPixelmonDriver, paletteFromHex };
}
function dpxActive() { return !!document.getElementById('dpx'); }
function dpxLoad() {
  if (!_dpx.lib) _dpx.lib = pxyScript(PXY_GAME_BASE + 'lib/three.js').then(() => { const T = window.PXY_LIB && window.PXY_LIB.three; if (!T) throw new Error('three fehlt'); _dpx.drv = dpxMakeDriver(T); return T; }).catch(e => { _dpx.lib = null; throw e; });
  return _dpx.lib;
}
function dpxPd(m) { if (m.size < 2) return 0; const a = [...m.values()]; return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
function dpxFree(m) { m.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(x => x.dispose()); }); }
async function dpxOpen() {
  if (dpxActive()) return;
  if (typeof closeModal === 'function' && document.getElementById('mod')) closeModal();
  if (typeof track === 'function') track('dpx_open');
  document.body.classList.add('dpxopen');
  if (typeof rpcQuietBehind === 'function') rpcQuietBehind();
  if (typeof saverSysBars === 'function') saverSysBars(true);
  const el = document.createElement('div'); el.id = 'dpx'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '3DPX');
  el.innerHTML = '<canvas></canvas><div class="dpxmsg">3D wird geladen …</div><button class="dpxb dpxx" data-a="x" aria-label="Schließen">✕</button>';
  el.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'x') return dpxClose(); if (_dpx.st) _dpx.st.act(b.dataset.a, b); if (typeof sfx === 'function') sfx('sel'); });
  document.body.appendChild(el);
  let T; try { T = await dpxLoad(); } catch (e) { logErr('dpx:lib', e); const m = el.querySelector('.dpxmsg'); if (m) m.textContent = '3D konnte nicht geladen werden.'; return; }
  if (dpxActive()) dpxStart(el, T);
}
function dpxStart(el, T) {
  const D = _dpx.drv, cv = el.querySelector('canvas'), DEF = { yaw: .6, pitch: .14, dist: 2.4 };
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true }); r.setClearColor(0x000000, 1);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .05, 40), piv = new T.Group(); sc.add(piv);
  sc.add(new T.HemisphereLight(0xffffff, 0x554477, 1.5));
  const d1 = new T.DirectionalLight(0xffffff, 2.2); d1.position.set(1.5, 2.5, 3); sc.add(d1);
  const d2 = new T.DirectionalLight(0x88aaff, .9); d2.position.set(-3, 1, -3); sc.add(d2);
  const k0 = DPX_LINES.findIndex(l => typeof S === 'object' && S && S.pet && l[0] === S.pet.line);
  const st = _dpx.st = { i: Math.max(0, k0), stage: 6, yaw: DEF.yaw, pitch: DEF.pitch, dist: DEF.dist, vy: .55, spin: true, model: null, ptr: new Map(), pd: 0, raf: 0, off: [], r };
  el.querySelector('.dpxmsg').remove();
  el.insertAdjacentHTML('beforeend', '<div class="dpxhd"><b class="dpxnm"></b><span class="dpxsub"></span></div><div class="dpxhint">Ziehen = drehen · Zwei Finger = zoomen</div>'
    + '<div class="dpxbar"><button class="dpxb" data-a="prev" aria-label="Vorherige Linie">‹</button><button class="dpxb" data-a="next" aria-label="Nächste Linie">›</button><i class="dpxsep"></i>'
    + '<button class="dpxb" data-a="dn" aria-label="Stufe niedriger">−</button><button class="dpxb" data-a="up" aria-label="Stufe höher">+</button><i class="dpxsep"></i>'
    + '<button class="dpxb on" data-a="spin" aria-label="Automatisch drehen">⟳</button><button class="dpxb" data-a="reset" aria-label="Blick zurücksetzen">◎</button></div>');
  const build = () => {
    if (st.model) { piv.remove(st.model); dpxFree(st.model); }
    const [key, name] = DPX_LINES[st.i], c = DPX_COL[key];
    const m = D.buildPixelmonDriver(key, D.paletteFromHex(c[0], c[1], c[2]), { stage: st.stage });
    const b = new T.Box3().setFromObject(m), sz = b.getSize(new T.Vector3()); m.position.sub(b.getCenter(new T.Vector3()));
    piv.add(m); st.model = m; st.sz = sz;
    el.style.setProperty('--ac', c[2]); el.querySelector('.dpxnm').textContent = name; el.querySelector('.dpxsub').textContent = 'STUFE ' + st.stage + ' / 10  ·  ' + (st.i + 1) + ' / 8';
  };
  st.act = (a, b) => {
    if (a === 'prev' || a === 'next') { st.i = (st.i + (a === 'next' ? 1 : DPX_LINES.length - 1)) % DPX_LINES.length; build(); }
    else if (a === 'up' || a === 'dn') { st.stage = Math.max(1, Math.min(10, st.stage + (a === 'up' ? 1 : -1))); build(); }
    else if (a === 'spin') { st.spin = !st.spin; b.classList.toggle('on', st.spin); }
    else if (a === 'reset') { st.yaw = DEF.yaw; st.pitch = DEF.pitch; st.dist = DEF.dist; st.vy = st.spin ? .55 : 0; }
  };
  const sz0 = () => st.sz || { x: 1, y: 1 };
  const fit = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const on = (t, n, f, o) => { t.addEventListener(n, f, o); st.off.push(() => t.removeEventListener(n, f, o)); };
  on(window, 'resize', fit);
  on(document, 'keydown', e => { if (e.key === 'Escape') dpxClose(); else if (e.key === 'ArrowRight') st.act('next'); else if (e.key === 'ArrowLeft') st.act('prev'); });
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { logErr('dpx:cap', x); } st.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.pd = dpxPd(st.ptr); st.vy = 0; });
  cv.addEventListener('pointermove', e => {
    const p = st.ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (st.ptr.size >= 2) { const d = dpxPd(st.ptr); if (st.pd && d) st.dist = Math.max(.9, Math.min(4.5, st.dist * st.pd / d)); st.pd = d; return; }
    st.yaw += dx * .011; st.pitch = Math.max(-1.1, Math.min(1.1, st.pitch + dy * .008)); st.vy = Math.max(-6, Math.min(6, dx * .55));
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => cv.addEventListener(n, e => { st.ptr.delete(e.pointerId); st.pd = dpxPd(st.ptr); }));
  cv.addEventListener('wheel', e => { e.preventDefault(); st.dist = Math.max(.9, Math.min(4.5, st.dist * (1 + e.deltaY * .001))); }, { passive: false });
  let last = performance.now();
  const tick = t => {
    st.raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!st.ptr.size) { st.yaw += st.vy * dt; st.vy += ((st.spin ? .55 : 0) - st.vy) * Math.min(1, dt * 1.6); }
    piv.rotation.set(st.pitch, st.yaw, 0); cam.position.set(0, 0, st.dist * Math.max(.8, sz0().y * .8, sz0().x * .8 / cam.aspect)); cam.lookAt(0, 0, 0); r.render(sc, cam);
  };
  build(); fit(); st.raf = requestAnimationFrame(tick);
}
function dpxClose() {
  const el = document.getElementById('dpx'), st = _dpx.st; _dpx.st = null;
  if (st) { cancelAnimationFrame(st.raf); st.off.splice(0).forEach(f => f()); if (st.model) dpxFree(st.model); try { st.r.dispose(); st.r.forceContextLoss(); } catch (e) { logErr('dpx:free', e); } }
  if (el) el.remove();
  document.body.classList.remove('dpxopen');
  if (typeof saverSysBars === 'function') saverSysBars(false);
}
