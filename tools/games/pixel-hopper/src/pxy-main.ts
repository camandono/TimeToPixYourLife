import * as THREE from 'three';
import type { PxyApi, PxyGameDef, PxyKey } from '../../pixel-racing/src/pxy/api';
import { PxyRenderer, type PixelMode } from '../../pixel-racing/src/render/pxyRenderer';
import { buildPixelmonRacer } from '../../pixel-racing/src/kart/pixelmonDrivers';
import { Hud, type MenuItem } from './hud';
import { sfx, closeAudio } from './sfx';

// PIXEL HOPPER – das zweite Spiel der PXY (Pixelmon-Lauf). Endlos-Läufer in drei Spuren: dein Pixelmonster hüpft über deine Gegner aus der App
// (Gewohnheits-Bosse) und sammelt Pixel-Sterne. Ursprünglich ein eigenes Jugend-Projekt (Super Hopper), hier komplett auf Pixel You umgestellt:
// 3D-Figur und Retro-Pixel-Renderer kommen von Pixel Racing, Gegner-Gesichter und Name des Pixelmonsters aus der App, Eingabe nur über die PXY.
// Steuerung: ◀ ▶ (oder Stick) Spur wechseln · ✕ / ▲ springen · ▼ schnell landen · START Pause.

type Screen = 'title' | 'play' | 'pause' | 'over';

interface Theme {
  name: string;
  sky: number;
  ground: number;
  obstacle: number;
  decor: number;
}
// Die fünf Welten des Originals, jetzt mit deutschen Namen
const THEMES: Theme[] = [
  { name: 'BONBON', sky: 0xffd1dc, ground: 0xe9c9d6, obstacle: 0xff6b6b, decor: 0x98fb98 },
  { name: 'NEON', sky: 0x1a1a2e, ground: 0x24315e, obstacle: 0xe94560, decor: 0x3a7be0 },
  { name: 'ABENDROT', sky: 0xff9a8b, ground: 0xe8607e, obstacle: 0x2c3e50, decor: 0xf9ca24 },
  { name: 'MINZE', sky: 0xd0f2f5, ground: 0xc9e6e2, obstacle: 0x009688, decor: 0x4fb7a6 },
  { name: 'MITTERNACHT', sky: 0x0a0a16, ground: 0x2a2a3a, obstacle: 0xffff00, decor: 0x6a6a86 },
];

const CFG = {
  laneWidth: 2.5,
  gravity: 0.015,
  jumpPower: 0.35,
  baseSpeed: 0.2,
  maxSpeed: 0.6,
  speedInc: 0.0001,
  spawnZ: -60,
  killZ: 10,
};

const fmtM = (n: number) => String(Math.max(0, Math.floor(n)));
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

interface Obstacle {
  group: THREE.Group;
  plane: THREE.Mesh;
  active: boolean;
  lane: number;
  name: string;
}
interface Star {
  mesh: THREE.Mesh;
  active: boolean;
  lane: number;
}

/** Notfall-Gesicht, falls die App keine Gegner liefert (Pixel-Monster mit Augen). */
function fallbackFace(color: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1a0f2e';
  g.fillRect(2, 4, 28, 26);
  g.fillStyle = color;
  g.fillRect(4, 6, 24, 22);
  g.fillStyle = '#fff';
  g.fillRect(8, 12, 6, 6);
  g.fillRect(18, 12, 6, 6);
  g.fillStyle = '#1a0f2e';
  g.fillRect(10, 14, 3, 3);
  g.fillRect(20, 14, 3, 3);
  g.fillRect(10, 22, 12, 2);
  return c;
}

class PixelHopper {
  api: PxyApi;
  r: PxyRenderer;
  hud = new Hud();
  screen: Screen = 'title';
  sel = 0;
  stopped = false;
  attract = true;

  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(60, 240 / 136, 0.1, 100);
  private theme: Theme = THEMES[0];
  private player: THREE.Object3D | null = null;
  private obstacles: Obstacle[] = [];
  private stars: Star[] = [];
  private decor: THREE.Object3D[] = [];
  private dashes: THREE.Mesh[] = [];
  private foeMats: { mat: THREE.MeshBasicMaterial; name: string }[] = [];
  private shadow: THREE.Mesh | null = null;

  // Lauf-Zustand
  private speed = CFG.baseSpeed;
  private score = 0;
  private lane = 0;
  private x = 0;
  private y = 0;
  private vy = 0;
  private jumping = false;
  private t = 0;
  private dead = false;
  private deadT = 0;
  private spawnAcc = 0;
  private flashT = 0;
  private shakeT = 0;
  private autoT = 0;
  private reward = '';
  private newBest = false;

  constructor(api: PxyApi) {
    this.api = api;
    this.r = new PxyRenderer();
    const st = api.store.get() as { pixel?: PixelMode };
    this.r.setMode(st.pixel === 'fein' ? 'fein' : 'pixel');
    api.mount(this.r.canvas);
    api.mount(this.hud.root);
    this.hud.fit();
    this.makeFoeMaterials();
    this.buildWorld(THEMES[Math.floor(Math.random() * THEMES.length)]);
    this.toTitle();
  }

  // ------------------------------------------------------------- Welt
  private makeFoeMaterials() {
    const mk = (c: HTMLCanvasElement, name: string) => {
      const tex = new THREE.CanvasTexture(c);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      this.foeMats.push({ mat: new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), name });
    };
    try {
      this.api.rivals(8).forEach((rv) => {
        const c = rv.face(64);
        if (c) mk(c, rv.name);
      });
    } catch (e) {
      console.error(e);
    }
    if (!this.foeMats.length) ['#ff6b6b', '#9b5cff', '#58d26b', '#ff8a3d'].forEach((col, i) => mk(fallbackFace(col), 'Gegner ' + (i + 1)));
  }

  private disposeScene() {
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (!this.foeMats.some((f) => f.mat === m.material)) {
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[];
        (Array.isArray(mat) ? mat : [mat]).forEach((x) => x.dispose());
      }
    });
  }

  private buildWorld(theme: Theme) {
    this.disposeScene();
    this.theme = theme;
    const sc = (this.scene = new THREE.Scene());
    sc.background = new THREE.Color(theme.sky);
    sc.fog = new THREE.Fog(theme.sky, 10, 50);
    sc.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dl = new THREE.DirectionalLight(0xffffff, 0.6);
    dl.position.set(10, 20, 10);
    sc.add(dl);

    const std = (c: number) => new THREE.MeshStandardMaterial({ color: c, flatShading: true });
    // Boden + Straße
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(100, 200), std(theme.ground));
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -50;
    sc.add(floor);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(CFG.laneWidth * 3 + 0.6, 200), new THREE.MeshStandardMaterial({ color: new THREE.Color(theme.ground).multiplyScalar(0.78), flatShading: true }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, -50);
    sc.add(road);
    // Streifen: laufen mit der Welt mit (Geschwindigkeitsgefühl)
    this.dashes = [];
    const dashGeo = new THREE.BoxGeometry(0.1, 0.02, 2);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < 12; i++) for (const sx of [-1, 1]) {
      const d = new THREE.Mesh(dashGeo, dashMat);
      d.position.set(sx * CFG.laneWidth * 0.5 * 1, 0.03, 8 - i * 6);
      d.position.x = sx * CFG.laneWidth * 0.5 + (sx > 0 ? 0 : 0);
      sc.add(d);
      this.dashes.push(d);
    }
    // Dekoration links und rechts (Bäume und Kristalle), wird beim Vorbeiziehen wiederverwendet
    this.decor = [];
    const trunkMat = std(0x5d4037);
    const leafMat = std(theme.decor);
    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.3, 1.5, 5);
    const leafGeo = new THREE.DodecahedronGeometry(0.8);
    const crystalGeo = new THREE.OctahedronGeometry(0.7);
    for (let i = 0; i < 20; i++) {
      const g = new THREE.Group();
      if (i % 3 === 2) {
        const cr = new THREE.Mesh(crystalGeo, leafMat);
        cr.position.y = 0.9;
        cr.scale.y = 1.8;
        g.add(cr);
      } else {
        const tr = new THREE.Mesh(trunkGeo, trunkMat);
        tr.position.y = 0.75;
        const lv = new THREE.Mesh(leafGeo, leafMat);
        lv.position.y = 1.8;
        g.add(tr, lv);
      }
      this.placeDecor(g, 8 - i * 3.4);
      sc.add(g);
      this.decor.push(g);
    }
    // Gegner-Pool (Billboards mit den Gesichtern deiner Gegner)
    this.obstacles = [];
    const pg = new THREE.PlaneGeometry(1.5, 1.5);
    pg.translate(0, 0.75, 0);
    const shGeo = new THREE.CircleGeometry(0.7, 10);
    const shMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3 });
    for (let i = 0; i < 8; i++) {
      const g = new THREE.Group();
      const plane = new THREE.Mesh(pg, this.foeMats[0].mat);
      plane.rotation.x = -0.5;
      const sh = new THREE.Mesh(shGeo, shMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.04;
      g.add(sh, plane);
      g.visible = false;
      sc.add(g);
      this.obstacles.push({ group: g, plane, active: false, lane: 0, name: '' });
    }
    // Pixel-Sterne
    this.stars = [];
    const starGeo = new THREE.OctahedronGeometry(0.5);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffd335 });
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(starGeo, starMat);
      m.scale.set(1, 1.3, 0.4);
      m.visible = false;
      sc.add(m);
      this.stars.push({ mesh: m, active: false, lane: 0 });
    }
    // Spielfigur: dein Pixelmonster als 3D-Figur (wie die Fahrer in Pixel Racing), blickt nach vorn (−z)
    const line = (this.api.petLine && this.api.petLine()) || 'glut';
    this.player = buildPixelmonRacer(line);
    this.player.rotation.y = Math.PI;
    this.player.scale.setScalar(1.25);
    sc.add(this.player);
    this.shadow = new THREE.Mesh(shGeo, shMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.05;
    sc.add(this.shadow);
    this.camera.position.set(0, 7, 10);
    this.camera.lookAt(0, 0, -5);
  }

  private placeDecor(g: THREE.Object3D, z: number) {
    const side = Math.random() < 0.5 ? -1 : 1;
    g.position.set(side * (5 + Math.random() * 5), 0, z);
    g.rotation.y = Math.random() * 6;
    g.scale.setScalar(rnd(0.8, 1.3));
  }

  // ------------------------------------------------------------- Abläufe
  private resetRun(attract: boolean) {
    this.attract = attract;
    this.speed = attract ? 0.2 : CFG.baseSpeed;
    this.score = 0;
    this.lane = 0;
    this.x = 0;
    this.y = 0;
    this.vy = 0;
    this.jumping = false;
    this.dead = false;
    this.deadT = 0;
    this.spawnAcc = 0;
    this.shakeT = 0;
    this.reward = '';
    this.newBest = false;
    this.obstacles.forEach((o) => ((o.active = false), (o.group.visible = false)));
    this.stars.forEach((s) => ((s.active = false), (s.mesh.visible = false)));
    if (this.player) this.player.rotation.set(0, Math.PI, 0);
  }

  private startRun() {
    this.buildWorld(THEMES[Math.floor(Math.random() * THEMES.length)]);
    this.resetRun(false);
    this.screen = 'play';
    this.hud.clearOverlay();
    this.hud.message('WELT: ' + this.theme.name, 'info', 2.2);
    sfx.start(this.api);
  }

  private best(): number {
    return Number((this.api.store.get() as { best?: number }).best) || 0;
  }

  private onDeath() {
    this.dead = true;
    this.deadT = 0;
    this.flashT = 1;
    this.shakeT = 0.5;
    sfx.hit(this.api);
    if (this.api.vibrate) this.api.vibrate(40);
    const m = Math.floor(this.score);
    const st = this.api.store.get() as { best?: number; pixel?: PixelMode };
    if (m > (st.best || 0)) {
      this.newBest = !!st.best || m > 0;
      st.best = m;
      this.api.store.set(st);
    }
    if (m >= 30) {
      const coins = Math.min(30, 3 + Math.floor(m / 50));
      const res = this.api.reward({ coins, fun: m >= 300 ? 12 : 6, xp: 4, score: m });
      this.reward = res.coins ? `+${res.coins} MÜNZEN` + (res.capped ? ' (TAGESLIMIT)' : '') : res.capped ? 'MÜNZ-LIMIT HEUTE ERREICHT' : '';
    }
  }

  // ------------------------------------------------------------- Menüs
  private titleItems(): MenuItem[] {
    return [
      { id: 'start', label: 'LOSHÜPFEN', hint: '◀ ▶ Spur · ✕ springen · ▼ schnell landen' },
      { id: 'pixel', label: 'PIXEL', value: this.r.mode === 'pixel' ? 'GROB' : 'FEIN', hint: 'GROB: echter Retro-Look, schont den Akku' },
      { id: 'quit', label: 'ZUR PXY' },
    ];
  }
  private pauseItems(): MenuItem[] {
    return [{ id: 'resume', label: 'WEITER' }, { id: 'restart', label: 'NEU STARTEN' }, { id: 'title', label: 'ZUM TITEL' }];
  }
  private overItems(): MenuItem[] {
    return [{ id: 'again', label: 'NOCHMAL' }, { id: 'title', label: 'ZUM TITEL' }];
  }
  private toTitle() {
    this.screen = 'title';
    this.sel = 0;
    this.buildWorld(this.theme);
    this.resetRun(true);
    this.hud.clearLive();
    this.drawTitle();
  }
  private drawTitle() {
    const b = this.best();
    this.hud.menu('', this.titleItems(), this.sel, '', { top: this.hud.title(b ? 'BESTE STRECKE ' + b + ' M' : 'PIXELMON-LAUF'), bottom: true });
  }
  private drawPause() {
    this.hud.menu('PAUSE', this.pauseItems(), this.sel, 'START weiter');
  }
  private drawOver() {
    const m = Math.floor(this.score);
    this.hud.over(this.newBest ? 'NEUER REKORD!' : 'ERWISCHT!', [['STRECKE', m + ' M'], ['BESTE', this.best() + ' M']], this.reward, this.overItems(), this.sel);
  }

  key(k: PxyKey, down: boolean) {
    if (!down || this.stopped) return;
    const nav = (items: MenuItem[]) => {
      const n = items.length;
      if (k === 'up') (this.sel = (this.sel - 1 + n) % n), sfx.menu(this.api);
      if (k === 'down') (this.sel = (this.sel + 1) % n), sfx.menu(this.api);
      return k === 'cross' || k === 'start' ? items[this.sel].id : null;
    };
    if (this.screen === 'title') {
      if ((k === 'left' || k === 'right') && this.titleItems()[this.sel].id === 'pixel') return this.togglePixel();
      const id = nav(this.titleItems());
      if (id === 'start') this.startRun();
      else if (id === 'pixel') this.togglePixel();
      else if (id === 'quit' || k === 'circle') this.api.quit();
      else this.drawTitle();
    } else if (this.screen === 'play') {
      if (this.dead) return;
      if (k === 'left' && this.lane > -1) (this.lane--, sfx.step(this.api));
      else if (k === 'right' && this.lane < 1) (this.lane++, sfx.step(this.api));
      else if ((k === 'up' || k === 'cross') && !this.jumping) {
        this.jumping = true;
        this.vy = CFG.jumpPower;
        sfx.jump(this.api);
      } else if (k === 'down' && this.jumping) this.vy = Math.min(this.vy, -0.35);
      else if (k === 'start' || k === 'circle') {
        this.screen = 'pause';
        this.sel = 0;
        this.drawPause();
      }
    } else if (this.screen === 'pause') {
      const id = nav(this.pauseItems());
      if (id === 'resume' || k === 'circle') {
        this.screen = 'play';
        this.hud.clearOverlay();
      } else if (id === 'restart') this.startRun();
      else if (id === 'title') this.toTitle();
      else this.drawPause();
    } else if (this.screen === 'over') {
      const id = nav(this.overItems());
      if (id === 'again') this.startRun();
      else if (id === 'title' || k === 'circle') this.toTitle();
      else this.drawOver();
    }
  }

  private togglePixel() {
    const m: PixelMode = this.r.mode === 'pixel' ? 'fein' : 'pixel';
    this.r.setMode(m);
    const st = this.api.store.get() as { pixel?: PixelMode };
    st.pixel = m;
    this.api.store.set(st);
    sfx.menu(this.api);
    this.drawTitle();
  }

  // ------------------------------------------------------------- Frame
  frame(dt: number) {
    if (this.stopped) return;
    dt = Math.min(dt, 0.05);
    if (this.screen !== 'pause') this.update(dt);
    if (this.flashT > 0) this.flashT = Math.max(0, this.flashT - dt * 3);
    this.r.flash(this.flashT);
    this.r.setSpeedFx(this.screen === 'play' && !this.dead ? Math.max(0, (this.speed - 0.3) * 2) : 0);
    this.r.render(this.scene, this.camera, dt);
  }

  private update(dt: number) {
    const f = dt * 60;
    this.t += dt;
    const play = this.screen === 'play';
    if (this.dead) {
      this.deadT += dt;
      this.speed = Math.max(0, this.speed - 0.012 * f);
      if (this.deadT > 1.1 && this.screen === 'play') {
        this.screen = 'over';
        this.sel = 0;
        this.drawOver();
      }
    } else if (play) {
      this.score += this.speed * f;
      this.speed = Math.min(CFG.maxSpeed, this.speed + CFG.speedInc * f);
    }

    // Attract (Titel): Pixelmon hüpft von allein durch die leere Welt
    if (this.attract) {
      this.autoT -= dt;
      if (this.autoT <= 0) {
        this.autoT = rnd(0.9, 1.8);
        this.lane = Math.floor(Math.random() * 3) - 1;
        if (!this.jumping && Math.random() < 0.5) (this.jumping = true), (this.vy = CFG.jumpPower);
      }
    }

    // Figur: Spur gleiten, springen, laufen
    const tx = this.lane * CFG.laneWidth;
    this.x += (tx - this.x) * (1 - Math.pow(0.85, f));
    if (this.jumping) {
      this.y += this.vy * f;
      this.vy -= CFG.gravity * f;
      if (this.y <= 0) (this.y = 0), (this.jumping = false);
    } else this.y = this.dead ? 0 : Math.abs(Math.sin(this.t * 15)) * 0.1;
    const p = this.player!;
    p.position.set(this.x, this.y, 0);
    if (this.dead) {
      p.rotation.z += 0.25 * f * (this.deadT < 0.6 ? 1 : 0);
      p.rotation.x = -0.4;
    } else {
      p.rotation.z = (this.x - tx) * 0.12;
      p.rotation.x = this.jumping ? -0.2 : 0;
    }
    if (this.shadow) {
      this.shadow.position.x = this.x;
      this.shadow.scale.setScalar(Math.max(0.4, 1 - this.y * 0.18));
    }

    // Welt bewegen
    const mv = this.speed * 2 * f;
    for (const d of this.dashes) {
      d.position.z += mv;
      if (d.position.z > 9) d.position.z -= 72;
    }
    for (const g of this.decor) {
      g.position.z += mv;
      if (g.position.z > CFG.killZ) this.placeDecor(g, CFG.spawnZ + Math.random() * 6);
    }
    if (this.attract || play) {
      this.spawnAcc += this.speed * f;
      if (this.spawnAcc > 3) {
        this.spawnAcc = 0;
        this.spawnRow();
      }
    }
    // Gegner und Sterne: bewegen, Treffer prüfen
    for (const o of this.obstacles) {
      if (!o.active) continue;
      o.group.position.z += mv;
      if (play && !this.dead && o.group.position.z > -0.8 && o.group.position.z < 0.8) {
        const dx = Math.abs(this.x - o.group.position.x), dy = this.y;
        if (dx < 0.85 && dy < 0.9) {
          this.hud.message(o.name.toUpperCase().slice(0, 18) + '!', 'bad', 1.4);
          this.onDeath();
        }
      }
      if (o.group.position.z > CFG.killZ) (o.active = false), (o.group.visible = false);
    }
    for (const s of this.stars) {
      if (!s.active) continue;
      s.mesh.position.z += mv;
      s.mesh.rotation.y += 0.08 * f;
      if (play && !this.dead && s.mesh.position.z > -0.9 && s.mesh.position.z < 0.9 && Math.abs(this.x - s.mesh.position.x) < 0.9 && Math.abs(this.y + 0.6 - s.mesh.position.y) < 1.4) {
        s.active = false;
        s.mesh.visible = false;
        this.score += 25;
        sfx.star(this.api);
      }
      if (s.mesh.position.z > CFG.killZ) (s.active = false), (s.mesh.visible = false);
    }

    // Kamera: folgt der Spur leicht, wackelt beim Treffer
    this.shakeT = Math.max(0, this.shakeT - dt);
    const sh = this.shakeT > 0 ? this.shakeT * 0.6 : 0;
    this.camera.position.set(this.x * 0.35 + (sh ? rnd(-sh, sh) : 0), 7 + (sh ? rnd(-sh, sh) : 0), 10);
    this.camera.lookAt(this.x * 0.2, 0, -5);

    if (play) this.hud.play({ score: Number(fmtM(this.score)), best: Math.max(this.best(), Math.floor(this.score)), world: this.theme.name, name: this.api.petName().toUpperCase().slice(0, 10) });
  }

  private spawnRow() {
    let used = -9;
    if (!this.attract && Math.random() > 0.3) {
      const o = this.obstacles.find((q) => !q.active);
      if (o) {
        used = Math.floor(Math.random() * 3) - 1;
        const fm = this.foeMats[Math.floor(Math.random() * this.foeMats.length)];
        o.plane.material = fm.mat;
        o.name = fm.name;
        o.lane = used;
        o.group.position.set(used * CFG.laneWidth, 0, CFG.spawnZ);
        o.group.visible = true;
        o.active = true;
      }
    }
    if (Math.random() < 0.28) {
      const s = this.stars.find((q) => !q.active);
      if (s) {
        let l = Math.floor(Math.random() * 3) - 1;
        if (l === used) l = ((l + 2) % 3) - 1;
        s.lane = l;
        s.mesh.position.set(l * CFG.laneWidth, 1.1, CFG.spawnZ);
        s.mesh.visible = true;
        s.active = true;
      }
    }
  }

  stop() {
    this.stopped = true;
    this.disposeScene();
    this.foeMats.forEach((f) => {
      f.mat.map?.dispose();
      f.mat.dispose();
    });
    closeAudio();
    this.r.dispose();
    this.hud.root.remove();
  }
}

let game: PixelHopper | null = null;
const def: PxyGameDef = {
  name: 'Pixel Hopper',
  start(api) {
    game = new PixelHopper(api);
  },
  frame(dt) {
    game?.frame(dt);
  },
  key(k, down) {
    game?.key(k, down);
  },
  stop() {
    game?.stop();
    game = null;
  },
};
if (typeof window.pxyRegisterGame === 'function') window.pxyRegisterGame('pixel-hopper', def);
export { THREE };
