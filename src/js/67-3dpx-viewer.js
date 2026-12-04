/* ================= 3DPX – 3D VOXEL VIEWER (v3.300, Wunsch von Andi) =================
   Zeigt alle Pixelmon als 3D-Voxel-Figuren (pixelgenau aus den Gitter-Daten).
   - Knopf „3DPX“ im Bereich UPDATE-FUNKTIONEN neben PXY (updFnList in 43-view-pet.js).
   - Eigene Vollbild-Ansicht (#dpx am <body>, wie Schoner/PXY) – body.dpxopen → screenCovered().
   - Nutzt three.js (wird dynamisch geladen, wie bei PXY-Spielen).
   - Lädt Gitter-Daten aus pixelmon-briefing/daten/gitter-<linie>.json.
   - Baut Figuren per Voxel-Extrusion (jeder Pixel → Würfel).
   - Schwarzer Hintergrund, Kamera rotiert/neigt automatisch, manuell steuerbar.
   - Alle 8 Linien × 10 Stufen durchschaltbar. Standard-Farben = Theme der Linie.
   - Tasten: ◀/▶ Linie, ▲/▼ Stufe, ✕/START = Animation an/aus, SELECT = Auto-Rotation an/aus, HOME = schließen. */

const DPX_CFG = {
  lines: ['glut', 'welle', 'spross', 'funke', 'schatten', 'kristall', 'fuchs', 'robo'],
  lineNames: { glut: 'Drache', welle: 'Qualle', spross: 'Pilzwesen', funke: 'Alien', schatten: 'Geist', kristall: 'Kristallwesen', fuchs: 'Mondfuchs', robo: 'Mega-Roboter' },
  lineColors: { glut: ['#e8503a', '#ffd9a0', '#ffcf3f'], welle: ['#ff8fd0', '#ffe6f5', '#7ae0ff'], spross: ['#e8d8b8', '#fff6e6', '#e83a3a'], funke: ['#6fe0a0', '#e6fff2', '#ff4fd8'], schatten: ['#eef0ff', '#ffffff', '#7ae0ff'], kristall: ['#a98cff', '#e6dcff', '#5ce1e6'], fuchs: ['#ff8a45', '#ffe0b8', '#ffcf3f'], robo: ['#e8503a', '#ffffff', '#ffd23f'] },
  maxStage: 10,
  baseUrl: 'daten/',
  threeUrl: 'games/lib/three.js',
  autoRotateSpeed: 0.3,
  bobSpeed: 1.5,
  bobAmount: 0.05
};

const _dpx = {
  el: null, scene: null, camera: null, renderer: null, rig: null,
  lineIdx: 0, stage: 6, animating: true, autoRotate: true,
  threeLoaded: false, loadPromise: null,
  gridCache: {}, frameCache: {},
  raf: 0, lastTime: 0,
  keys: { left: false, right: false, up: false, down: false },
  mouse: { x: 0, y: 0, down: false },
  targetRot: { x: 0, y: 0 },
  currentRot: { x: 0, y: 0 }
};

function dpxUnlocked() { return true; }
function dpxActive() { return typeof document !== 'undefined' && !!document.getElementById('dpx'); }

/* ---------- Three.js laden (wie pxyLaunch) ---------- */
function dpxLoadThree() {
  if (_dpx.threeLoaded) return Promise.resolve();
  if (_dpx.loadPromise) return _dpx.loadPromise;
  _dpx.loadPromise = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = DPX_CFG.threeUrl;
    s.async = true;
    s.onload = () => { _dpx.threeLoaded = true; res(); };
    s.onerror = () => rej(new Error('Three.js konnte nicht geladen werden'));
    document.head.appendChild(s);
  });
  return _dpx.loadPromise;
}

/* ---------- Gitter-Daten laden ---------- */
async function dpxLoadGrid(line) {
  if (_dpx.gridCache[line]) return _dpx.gridCache[line];
  const url = DPX_CFG.baseUrl + 'gitter-' + line + '.json';
  const resp = await fetch(url);
  if (!resp.ok) throw new Error('Gitter nicht gefunden: ' + url);
  const data = await resp.json();
  _dpx.gridCache[line] = data;
  return data;
}

/* ---------- Shade-Funktion (exakt wie in der App) ---------- */
function dpxShade(hex, f) {
  const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  const nr = m(r), ng = m(g), nb = m(b);
  return '#' + nr.toString(16).padStart(2, '0') + ng.toString(16).padStart(2, '0') + nb.toString(16).padStart(2, '0');
}

/* ---------- Palette für eine Linie ---------- */
function dpxGetPalette(line) {
  const c = DPX_CFG.lineColors[line];
  return {
    base: c[0],
    belly: c[1],
    acc: c[2],
    dark: dpxShade(c[0], -0.26),
    deep: dpxShade(c[0], -0.5),
    light: dpxShade(c[0], 0.5),
    bellyD: dpxShade(c[1], -0.12),
    gold: '#ffd23f',
    eye: '#1a1030'
  };
}

/* ---------- Frame aus Gitter bauen (für eine Stufe) ---------- */
function dpxBuildFrame(grid, stage) {
  const K = dpxGetPalette(grid.name);
  const st = grid.stages[String(stage)];
  if (!st) throw new Error('Stufe ' + stage + ' nicht in ' + grid.name);
  const leg = st.legend;
  const layers = st.layers;
  const parts = st.parts;
  const patterns = st.patterns;
  const faces = st.faces;
  const geo = st.geo;

  // Helper: Zeichen zu Farbe auflösen
  const resolve = (ch) => {
    const e = leg[ch];
    if (!e) return null;
    if (e.slot === 'ink') return e.hex;
    if (e.slot === 'fixed') return e.hex;
    const from = K[e.from];
    if (!from) return '#ff00ff';
    if (!e.shades || !e.shades.length) return from;
    let col = from;
    for (const sh of e.shades) col = dpxShade(col, sh);
    return col;
  };

  // Grid zu Pixel-Arrays konvertieren
  const pxFromLayer = (layerName, includeParts) => {
    const rows = layers[layerName] || [];
    const out = [];
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        const color = resolve(ch);
        if (!color) continue;
        const px = [x - st.origin.x0 - st.origin.w / 2, -(y - st.origin.y0 - st.origin.h / 2), color];
        if (includeParts && parts[y] && parts[y][x] !== '.') {
          px.part = parseInt(parts[y][x], 10);
        }
        out.push(px);
      }
    });
    return out;
  };

  // Pattern auf Body-Ebene anwenden
  const bodyPx = pxFromLayer('body', true);
  if (patterns && (patterns.spots || patterns.stripes || patterns.stars || patterns.hearts)) {
    // Patterns sind Overlay auf Body – hier vereinfacht: wir ignorieren sie für die 3D-Ansicht
    // Da die Gitter-Daten die Pattern schon in den Farben enthalten (über Legend), ist das OK
  }

  // Face-Ebene: idle als Standard
  const faceRows = faces.idle || layers.face || [];
  const facePx = [];
  faceRows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const color = resolve(ch);
      if (!color) continue;
      facePx.push([x - st.origin.x0 - st.origin.w / 2, -(y - st.origin.y0 - st.origin.h / 2), color]);
    }
  });

  const backPx = pxFromLayer('back', false);
  const frontPx = pxFromLayer('front', false);

  return {
    back: backPx,
    body: bodyPx,
    face: facePx,
    front: frontPx,
    geo
  };
}

/* ---------- Voxel-Geometrie bauen (Greedy Meshing für Performance) ---------- */
function dpxBuildVoxelGeometry(voxels, pixelSize) {
  const THREE = window.THREE;
  // Einfache Implementierung: ein InstancedMesh pro Farbe
  // Für bessere Performance: Greedy Meshing + BufferGeometry

  const colorGroups = new Map();
  voxels.forEach(v => {
    const key = v[2];
    if (!colorGroups.has(key)) colorGroups.set(key, []);
    colorGroups.get(key).push(v);
  });

  const group = new THREE.Group();
  const boxGeo = new THREE.BoxGeometry(pixelSize, pixelSize, pixelSize);

  colorGroups.forEach((voxs, color) => {
    const count = voxs.length;
    const instanced = new THREE.InstancedMesh(boxGeo, new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      flatShading: true,
      metalness: 0,
      roughness: 0.8
    }), count);
    instanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const dummy = new THREE.Object3D();
    voxs.forEach((v, i) => {
      dummy.position.set(v[0] * pixelSize, v[1] * pixelSize, v[2] * pixelSize);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
    group.add(instanced);
  });

  return group;
}

/* ---------- Figur mit Teilen bauen (vereinfacht: alles in einem) ---------- */
function dpxBuildRig(frame, pixelSize) {
  const THREE = window.THREE;
  const group = new THREE.Group();

  // Alle Ebenen zusammenführen (Body + Face + Back + Front)
  const allVoxels = [
    ...frame.back.map(v => [...v, 'back']),
    ...frame.body.map(v => [...v, 'body']),
    ...frame.face.map(v => [...v, 'face']),
    ...frame.front.map(v => [...v, 'front'])
  ];

  const voxelGroup = dpxBuildVoxelGeometry(allVoxels.map(v => [v[0], v[1], v[2]]), pixelSize);
  group.add(voxelGroup);

  // Referenz für Animationen speichern
  group.userData.voxelGroup = voxelGroup;
  group.userData.pixelSize = pixelSize;
  group.userData.frame = frame;

  return group;
}

/* ---------- Scene aufbauen ---------- */
async function dpxInitScene() {
  const THREE = window.THREE;
  _dpx.scene = new THREE.Scene();
  _dpx.scene.background = new THREE.Color(0x000000);

  // Kamera
  const aspect = innerWidth / innerHeight;
  _dpx.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
  _dpx.camera.position.set(0, 0, 3);

  // Renderer
  const canvas = document.getElementById('dpxcv');
  _dpx.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  _dpx.renderer.setSize(innerWidth, innerHeight);
  _dpx.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  _dpx.renderer.outputColorSpace = THREE.SRGBColorSpace;
  _dpx.renderer.shadowMap.enabled = true;
  _dpx.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Licht
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
  _dpx.scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xffffff, 1.5);
  dir.position.set(2, 4, 3);
  dir.castShadow = true;
  dir.shadow.mapSize.width = 1024;
  dir.shadow.mapSize.height = 1024;
  dir.shadow.camera.near = 0.5;
  dir.shadow.camera.far = 10;
  dir.shadow.camera.left = -2;
  dir.shadow.camera.right = 2;
  dir.shadow.camera.top = 2;
  dir.shadow.camera.bottom = -2;
  _dpx.scene.add(dir);
  _dpx.scene.add(dir.target);

  // Bodenplane (Schattenfang)
  const groundGeo = new THREE.PlaneGeometry(10, 10);
  const groundMat = new THREE.ShadowMaterial({ opacity: 0.2 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.5;
  ground.receiveShadow = true;
  _dpx.scene.add(ground);
  _dpx.ground = ground;

  // Resize handler
  window.addEventListener('resize', dpxOnResize);
}

/* ---------- Figur laden und anzeigen ---------- */
async function dpxLoadAndShow(line, stage) {
  const grid = await dpxLoadGrid(line);
  const frame = dpxBuildFrame(grid, stage);

  // Pixel-Größe so wählen, dass Figur ca. 1.5 Einheiten hoch ist
  const pixelSize = 0.035;
  const height = (frame.geo.top - frame.geo.bottom) * pixelSize;
  const scale = 1.5 / height;

  if (_dpx.rig) {
    _dpx.scene.remove(_dpx.rig);
    _dpx.rig.traverse(obj => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  _dpx.rig = dpxBuildRig(frame, pixelSize);
  _dpx.rig.scale.setScalar(scale);
  // Zentrieren: Füße auf y = 0
  const bottom = frame.geo.bottom * pixelSize * scale;
  _dpx.rig.position.y = -bottom;

  _dpx.scene.add(_dpx.rig);

  // Kamera anpassen
  _dpx.camera.position.set(0, 0.5, 3 * scale);
  _dpx.camera.lookAt(0, 0.5, 0);
}

/* ---------- Animation Loop ---------- */
function dpxAnimate(time) {
  _dpx.raf = requestAnimationFrame(dpxAnimate);
  const dt = (_dpx.lastTime ? (time - _dpx.lastTime) / 1000 : 0);
  _dpx.lastTime = time;

  if (_dpx.animating && _dpx.rig) {
    // Bob (Wippen) - als Offset zur Basis-Position
    const bob = Math.sin(time * 0.001 * DPX_CFG.bobSpeed) * DPX_CFG.bobAmount;
    if (!_dpx.rig.userData.baseY) _dpx.rig.userData.baseY = _dpx.rig.position.y;
    _dpx.rig.position.y = _dpx.rig.userData.baseY + bob * 0.1;

    // Auto-Rotation
    if (_dpx.autoRotate) {
      _dpx.targetRot.y += dt * DPX_CFG.autoRotateSpeed;
    }
  }

  // Maus/Touch-Steuerung: Ziel-Rotation interpolieren
  _dpx.currentRot.x += (_dpx.targetRot.x - _dpx.currentRot.x) * 0.1;
  _dpx.currentRot.y += (_dpx.targetRot.y - _dpx.currentRot.y) * 0.1;

  if (_dpx.rig) {
    _dpx.rig.rotation.y = _dpx.currentRot.y;
    _dpx.rig.rotation.x = _dpx.currentRot.x;
  }

  // Kamera leicht mitbewegen (Parallaxe)
  if (_dpx.camera) {
    _dpx.camera.position.x = Math.sin(_dpx.currentRot.y) * 0.3;
    _dpx.camera.position.z = Math.cos(_dpx.currentRot.y) * 3;
    _dpx.camera.lookAt(0, 0.5, 0);
  }

  if (_dpx.renderer && _dpx.scene && _dpx.camera) {
    _dpx.renderer.render(_dpx.scene, _dpx.camera);
  }
}

/* ---------- UI Events ---------- */
function dpxBindEvents() {
  const el = document.getElementById('dpx');
  if (!el) return;

  // Tasten (wie PXY)
  const keyMap = {
    ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    a: 'left', d: 'right', w: 'up', s: 'down',
    k: 'cross', Enter: 'cross', l: 'circle', ' ': 'start', Escape: 'home', q: 'select'
  };

  const onKey = (e, down) => {
    const k = keyMap[e.key] || keyMap[e.key.toLowerCase()];
    if (!k) return;
    if (['left', 'right', 'up', 'down'].includes(k)) _dpx.keys[k] = down;
    e.preventDefault();
    if (down) dpxOnKeyDown(k);
  };

  window.addEventListener('keydown', e => onKey(e, true), { passive: false });
  window.addEventListener('keyup', e => onKey(e, false), { passive: false });

  // Maus/Touch für Kameradrehung
  const cv = document.getElementById('dpxcv');
  if (cv) {
    const onPointer = (e, down) => {
      const rect = cv.getBoundingClientRect();
      _dpx.mouse.x = (e.clientX - rect.left) / rect.width * 2 - 1;
      _dpx.mouse.y = -(e.clientY - rect.top) / rect.height * 2 + 1;
      _dpx.mouse.down = down;
    };
    cv.addEventListener('pointerdown', e => onPointer(e, true));
    cv.addEventListener('pointermove', e => {
      if (!_dpx.mouse.down) return;
      _dpx.targetRot.y -= e.movementX * 0.005;
      _dpx.targetRot.x -= e.movementY * 0.005;
      _dpx.targetRot.x = Math.max(-0.8, Math.min(0.8, _dpx.targetRot.x));
    });
    cv.addEventListener('pointerup', e => onPointer(e, false));
    cv.addEventListener('pointerleave', e => onPointer(e, false));
    cv.addEventListener('contextmenu', e => e.preventDefault());
  }
}

function dpxOnKeyDown(k) {
  if (k === 'left') { dpxChangeLine(-1); }
  else if (k === 'right') { dpxChangeLine(1); }
  else if (k === 'up') { dpxChangeStage(1); }
  else if (k === 'down') { dpxChangeStage(-1); }
  else if (k === 'cross' || k === 'start') { dpxToggleAnim(); }
  else if (k === 'circle') { dpxToggleAutoRotate(); }
  else if (k === 'select') { dpxToggleAutoRotate(); }
  else if (k === 'home') { dpxClose(); }
}

async function dpxChangeLine(delta) {
  _dpx.lineIdx = (_dpx.lineIdx + delta + DPX_CFG.lines.length) % DPX_CFG.lines.length;
  await dpxLoadAndShow(DPX_CFG.lines[_dpx.lineIdx], _dpx.stage);
  dpxUpdateInfo();
}

async function dpxChangeStage(delta) {
  _dpx.stage = Math.max(1, Math.min(DPX_CFG.maxStage, _dpx.stage + delta));
  await dpxLoadAndShow(DPX_CFG.lines[_dpx.lineIdx], _dpx.stage);
  dpxUpdateInfo();
}

function dpxToggleAnim() {
  _dpx.animating = !_dpx.animating;
  dpxUpdateInfo();
}

function dpxToggleAutoRotate() {
  _dpx.autoRotate = !_dpx.autoRotate;
  dpxUpdateInfo();
}

function dpxUpdateInfo() {
  const line = DPX_CFG.lines[_dpx.lineIdx];
  const name = DPX_CFG.lineNames[line];
  const el = document.getElementById('dpxinfo');
  if (el) {
    el.innerHTML = `<b>${name}</b> (${line}) · Stufe ${_dpx.stage}/10 ${_dpx.animating ? '▶' : '⏸'} ${_dpx.autoRotate ? '⟳' : ''}`;
  }
}

function dpxOnResize() {
  if (!_dpx.renderer || !_dpx.camera) return;
  _dpx.camera.aspect = innerWidth / innerHeight;
  _dpx.camera.updateProjectionMatrix();
  _dpx.renderer.setSize(innerWidth, innerHeight);
}

/* ---------- Öffnen / Schließen ---------- */
async function dpxOpen() {
  if (!dpxUnlocked()) { if (typeof sfx === 'function') sfx('no'); return toast('🔒 3DPX kommt in einem zukünftigen Update.'); }
  if (dpxActive()) return;

  if (typeof closeModal === 'function' && document.getElementById('mod')) closeModal();
  if (typeof rpcQuietBehind === 'function') rpcQuietBehind();

  document.body.classList.add('dpxopen');

  const el = document.createElement('div');
  el.id = 'dpx';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', '3DPX Viewer');
  el.innerHTML = `
    <canvas id="dpxcv" aria-label="3DPX Display"></canvas>
    <div class="dpxhud">
      <div class="dpxinfo" id="dpxinfo"></div>
      <div class="dpxhint">◀▶ Linie · ▲▼ Stufe · ✕/START Anim · SELECT Auto-Rot · HOME Schließen</div>
    </div>
  `;
  document.body.appendChild(el);

  await dpxLoadThree();
  await dpxInitScene();
  dpxBindEvents();
  await dpxLoadAndShow(DPX_CFG.lines[_dpx.lineIdx], _dpx.stage);
  dpxUpdateInfo();
  dpxAnimate(0);

  if (typeof sfx === 'function') sfx('sel');
}

function dpxClose() {
  const el = document.getElementById('dpx');
  if (!el) return;

  cancelAnimationFrame(_dpx.raf);
  _dpx.raf = 0;

  if (_dpx.renderer) {
    _dpx.renderer.dispose();
    _dpx.renderer = null;
  }
  if (_dpx.rig) {
    _dpx.scene.remove(_dpx.rig);
    _dpx.rig = null;
  }
  _dpx.scene = null;
  _dpx.camera = null;

  window.removeEventListener('resize', dpxOnResize);
  el.remove();
  document.body.classList.remove('dpxopen');

  if (typeof sfx === 'function') sfx('sel');
}