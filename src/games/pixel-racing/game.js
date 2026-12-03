/* PXY-Spiel „Pixel Racing“ (pixel-racing) – gebaut aus tools/games/pixel-racing mit tools/games/build.mjs. Nicht von Hand ändern. */
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // pxy-lib:three
  var require_three = __commonJS({
    "pxy-lib:three"(exports, module) {
      module.exports = window.PXY_LIB && window.PXY_LIB["three"];
    }
  });

  // pixel-racing/src/pxy-main.ts
  var THREE17 = __toESM(require_three(), 1);

  // pixel-racing/src/core/math.ts
  var TAU = Math.PI * 2;
  var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  var clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  var lerp = (a, b, t) => a + (b - a) * t;
  function smoothstep(e0, e1, x) {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }
  var damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
  function wrapAngle(a) {
    a = (a + Math.PI) % TAU;
    if (a < 0) a += TAU;
    return a - Math.PI;
  }
  var dampAngle = (a, b, lambda, dt) => a + wrapAngle(b - a) * (1 - Math.exp(-lambda * dt));
  var lerpAngle = (a, b, t) => a + wrapAngle(b - a) * t;
  function moveTowards(v, target, maxDelta) {
    if (Math.abs(target - v) <= maxDelta) return target;
    return v + Math.sign(target - v) * maxDelta;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash2(x, y) {
    let h = x * 374761393 + y * 668265263 | 0;
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }
  function valueNoise(x, y) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi);
    const b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1);
    const d = hash2(xi + 1, yi + 1);
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  }
  function fbm(x, y, octaves = 4, lacunarity = 2, gain = 0.5) {
    let amp = 0.5;
    let freq = 1;
    let sum = 0;
    let norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += amp * valueNoise(x * freq, y * freq);
      norm += amp;
      amp *= gain;
      freq *= lacunarity;
    }
    return sum / norm;
  }
  function noise1(t, seed = 0) {
    return valueNoise(t, seed * 17.13) * 2 - 1;
  }

  // pixel-racing/src/core/pxyInput.ts
  var KEY_ACTIONS = {
    start: ["pause"],
    select: ["camera"],
    triangle: ["reset"],
    cross: ["confirm"],
    circle: ["back"],
    left: ["left"],
    right: ["right"],
    up: ["up"],
    down: ["down"],
    l: ["replayPrev"],
    r: ["replayNext"]
  };
  var PxyInput = class {
    constructor(api) {
      __publicField(this, "api", api);
      __publicField(this, "controls", { steer: 0, throttle: 0, brake: 0 });
      __publicField(this, "lookBack", false);
      __publicField(this, "autoGas", false);
      __publicField(this, "queue", /* @__PURE__ */ new Set());
      __publicField(this, "steer", 0);
      __publicField(this, "gas", 0);
      __publicField(this, "brk", 0);
      __publicField(this, "off", null);
      this.off = api.onInput((k, down) => {
        if (!down) return;
        (KEY_ACTIONS[k] || []).forEach((a) => this.queue.add(a));
      });
    }
    dispose() {
      this.off?.();
      this.off = null;
    }
    consume(a) {
      if (!this.queue.has(a)) return false;
      this.queue.delete(a);
      return true;
    }
    clearActions() {
      this.queue.clear();
    }
    pushAction(a) {
      this.queue.add(a);
    }
    rumble(_weak, _strong, ms) {
      try {
        if (this.api.vibrate) this.api.vibrate(Math.min(60, ms * 0.2));
      } catch {
      }
    }
    update(dt) {
      const a = this.api.axis();
      const target = Math.max(-1, Math.min(1, a.x));
      const returning = target === 0 || Math.sign(target) !== Math.sign(this.steer);
      this.steer = moveTowards(this.steer, target, dt * (returning ? 7.5 : 4.2));
      this.gas = moveTowards(this.gas, this.api.down("cross") || this.autoGas ? 1 : 0, dt * 6);
      this.brk = moveTowards(this.brk, this.api.down("square") || this.api.down("down") ? 1 : 0, dt * 5);
      this.controls.steer = this.steer;
      this.controls.throttle = this.brk > 0.5 ? 0 : this.gas;
      this.controls.brake = this.brk;
      this.lookBack = this.api.down("l");
    }
  };

  // pixel-racing/src/render/pxyRenderer.ts
  var THREE = __toESM(require_three(), 1);
  var PIXEL_RES = { pixel: [240, 136], fein: [480, 272] };
  var RetroShader = {
    uniforms: {
      tScene: { value: null },
      uRes: { value: new THREE.Vector2(240, 136) },
      uLevels: { value: 7 },
      uSat: { value: 1.25 },
      uExposure: { value: 1 },
      uFlash: { value: 0 },
      uSpeed: { value: 0 },
      uTime: { value: 0 }
    },
    vertexShader: (
      /* glsl */
      `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`
    ),
    fragmentShader: (
      /* glsl */
      `
    uniform sampler2D tScene;
    uniform vec2 uRes;
    uniform float uLevels, uSat, uExposure, uFlash, uSpeed, uTime;
    varying vec2 vUv;
    vec3 aces(vec3 x) { x *= uExposure; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    float bayer(vec2 p) {
      vec2 q = mod(floor(p), 4.0);
      int i = int(q.x + q.y * 4.0);
      int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
      return (float(m[i]) + 0.5) / 16.0 - 0.5;
    }
    void main() {
      vec2 px = floor(vUv * uRes);
      vec2 uv = (px + 0.5) / uRes;
      vec2 d = uv - vec2(0.5, 0.55);
      // Tempo: Streifen nach au\xDFen (in Pixelschritten)
      float s = uSpeed * 0.035 * smoothstep(0.2, 0.75, length(d));
      vec3 col = texture2D(tScene, uv).rgb;
      if (s > 0.001) { col = (col + texture2D(tScene, uv - d * s).rgb + texture2D(tScene, uv - d * s * 2.0).rgb) / 3.0; }
      col = toSRGB(aces(col));
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = clamp(mix(vec3(l), col, uSat), 0.0, 1.0);
      col = floor(col * uLevels + 0.5 + bayer(px) * 0.9) / uLevels;
      float v = smoothstep(0.98, 0.45, length(d * vec2(1.0, 1.3)));
      col *= mix(0.72, 1.0, v);
      col = mix(col, vec3(1.0), uFlash);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`
    )
  };
  var PxyRenderer = class {
    constructor() {
      __publicField(this, "renderer");
      __publicField(this, "canvas");
      __publicField(this, "rt");
      __publicField(this, "quad");
      __publicField(this, "postScene", new THREE.Scene());
      __publicField(this, "postCam", new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));
      __publicField(this, "mat");
      __publicField(this, "mode", "pixel");
      /** Für Partikel-Größen (Bildschirmhöhe in Pixeln). */
      __publicField(this, "height", 136);
      __publicField(this, "shadowSize", 1024);
      this.canvas = document.createElement("canvas");
      this.canvas.className = "pxr-canvas";
      Object.assign(this.canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", imageRendering: "pixelated", display: "block" });
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, powerPreference: "default", stencil: false, alpha: false });
      const r = this.renderer;
      r.setPixelRatio(1);
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.BasicShadowMap;
      r.outputColorSpace = THREE.LinearSRGBColorSpace;
      this.rt = new THREE.WebGLRenderTarget(240, 136, { type: THREE.HalfFloatType, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, depthBuffer: true });
      this.mat = new THREE.ShaderMaterial({ ...RetroShader, uniforms: THREE.UniformsUtils.clone(RetroShader.uniforms), depthTest: false, depthWrite: false });
      this.mat.uniforms.tScene.value = this.rt.texture;
      this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
      this.quad.frustumCulled = false;
      this.postScene.add(this.quad);
      this.setMode("pixel");
    }
    setMode(m) {
      this.mode = m;
      const [w, h] = PIXEL_RES[m];
      this.height = h;
      this.renderer.setSize(w, h, false);
      this.rt.setSize(w, h);
      this.mat.uniforms.uRes.value.set(w, h);
      this.mat.uniforms.uLevels.value = m === "pixel" ? 7 : 10;
    }
    setSpeedFx(speed01) {
      this.mat.uniforms.uSpeed.value = speed01;
    }
    flash(v) {
      this.mat.uniforms.uFlash.value = v;
    }
    render(scene, camera, dt) {
      const [w, h] = PIXEL_RES[this.mode];
      if (camera.aspect !== w / h) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      this.mat.uniforms.uTime.value += dt;
      const r = this.renderer;
      r.setRenderTarget(this.rt);
      r.render(scene, camera);
      r.setRenderTarget(null);
      r.render(this.postScene, this.postCam);
    }
    dispose() {
      this.rt.dispose();
      this.mat.dispose();
      this.quad.geometry.dispose();
      this.renderer.dispose();
      try {
        this.renderer.forceContextLoss();
      } catch {
      }
      this.canvas.remove();
    }
  };

  // pixel-racing/src/pxy/hud.ts
  var esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var CSS = `
.pxr{position:absolute;inset:0;pointer-events:none;font-family:'Press Start 2P',monospace;color:#fff;overflow:hidden;image-rendering:pixelated;-webkit-font-smoothing:none}
.pxr *{box-sizing:border-box}
.pxr .pr-px-in{position:absolute;left:0;top:0;width:480px;height:272px;transform-origin:0 0}
.pxr .pr-tl,.pxr .pr-tr,.pxr .pr-bl,.pxr .pr-br{position:absolute;text-shadow:2px 2px 0 #1a0f2e,-1px -1px 0 #1a0f2e}
.pxr .pr-tl{left:10px;top:9px}.pxr .pr-tr{right:10px;top:9px;text-align:right}.pxr .pr-bl{left:10px;bottom:9px}.pxr .pr-br{right:10px;bottom:9px;text-align:right}
.pxr .pr-pos{font-size:22px;color:#ffd335;line-height:1}.pxr .pr-pos small{font-size:10px;color:#fff}
.pxr .pr-lap{font-size:9px;margin-top:5px}.pxr .pr-t{font-size:9px;color:#9ff3f8}.pxr .pr-best{font-size:7px;color:#ff9ad0;margin-top:4px}
.pxr .pr-spd{font-size:16px;color:#ffd335}.pxr .pr-spd small{font-size:7px;color:#fff}
.pxr .pr-bar{width:70px;height:6px;margin-top:4px;background:#1a0f2e;border:1px solid #fff}.pxr .pr-bar i{display:block;height:100%;background:linear-gradient(90deg,#24dbe5,#ff4fa3)}
.pxr .pr-ranks{position:absolute;right:8px;top:44px;font-size:6px;line-height:9px;text-align:right;text-shadow:1px 1px 0 #1a0f2e}
.pxr .pr-ranks .pr-me{color:#ffd335}
.pxr .pr-msg{position:absolute;left:0;right:0;top:92px;text-align:center;font-size:14px;line-height:1.4;text-shadow:3px 3px 0 #1a0f2e}
.pxr .pr-msg.pr-big{font-size:34px;color:#ffd335;top:96px}.pxr .pr-msg.pr-good{color:#7dff9a}.pxr .pr-msg.pr-bad{color:#ff7a8a}.pxr .pr-msg.pr-purple{color:#d59bff}.pxr .pr-msg.pr-info{font-size:8px;top:200px}
.pxr .pr-panel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);min-width:236px;max-width:440px;padding:12px 14px;background:rgba(26,15,46,.86);border:3px solid #fff;box-shadow:0 0 0 3px #1a0f2e,6px 6px 0 3px rgba(0,0,0,.35)}
.pxr .pr-panel h2{margin:0 0 10px;font-size:11px;color:#ffd335;text-align:center;font-weight:400;letter-spacing:1px}
.pxr .pr-panel .pr-it{display:flex;justify-content:space-between;gap:16px;font-size:8px;line-height:16px;padding:0 6px 0 14px;position:relative;color:#d8d0f0}
.pxr .pr-panel .pr-it.pr-on{color:#fff;background:rgba(255,79,163,.35)}
.pxr .pr-panel .pr-it.pr-on::before{content:'\u25B6';position:absolute;left:2px;color:#ffd335}
.pxr .pr-panel .pr-it b{font-weight:400;color:#9ff3f8}
.pxr .pr-panel .pr-hint{margin-top:8px;font-size:6px;line-height:10px;color:#b9aedb;text-align:center}
.pxr .pr-title{position:absolute;left:0;right:0;top:26px;text-align:center}
.pxr .pr-title b{display:block;font-size:30px;font-weight:400;color:#ffd335;text-shadow:3px 3px 0 #ff4fa3,6px 6px 0 #1a0f2e;letter-spacing:2px}
.pxr .pr-title i{display:block;margin-top:10px;font-style:normal;font-size:8px;color:#9ff3f8;text-shadow:2px 2px 0 #1a0f2e}
.pxr .pr-menu{top:auto;bottom:16px;transform:translateX(-50%)}
.pxr table{border-collapse:collapse;font-size:7px;line-height:12px;margin:0 auto}
.pxr td{padding:0 6px}.pxr tr.me td{color:#ffd335}
.pxr .pr-reward{margin-top:8px;text-align:center;font-size:8px;color:#7dff9a}
.pxr .pr-load{position:absolute;left:60px;right:60px;top:150px;height:10px;border:2px solid #fff;background:#1a0f2e}.pxr .pr-load i{display:block;height:100%;background:linear-gradient(90deg,#ff4fa3,#ffd335,#24dbe5);width:0}
.pxr .pr-loadt{position:absolute;left:0;right:0;top:172px;text-align:center;font-size:7px;color:#d8d0f0}
.pxr .pr-lights{position:absolute;left:50%;top:36px;transform:translateX(-50%);display:flex;gap:6px}
.pxr .pr-lights i{width:16px;height:16px;border:2px solid #fff;background:#1a0f2e}.pxr .pr-lights i.pr-on{background:#ff3d5a;box-shadow:0 0 0 2px #1a0f2e}
.pxr .pr-lights.pr-go i{background:#5dff86}
`;
  var Hud = class {
    constructor() {
      __publicField(this, "root");
      __publicField(this, "inner");
      __publicField(this, "live");
      __publicField(this, "msgEl");
      __publicField(this, "overlay");
      __publicField(this, "msgTimer", 0);
      __publicField(this, "sig", "");
      this.root = document.createElement("div");
      this.root.className = "pxr";
      const st = document.createElement("style");
      st.textContent = CSS;
      this.root.appendChild(st);
      this.inner = document.createElement("div");
      this.inner.className = "pr-px-in";
      this.root.appendChild(this.inner);
      this.live = document.createElement("div");
      this.msgEl = document.createElement("div");
      this.overlay = document.createElement("div");
      this.inner.append(this.live, this.msgEl, this.overlay);
      new ResizeObserver(() => this.fit()).observe(this.root);
    }
    /** Die Schicht skaliert mit dem Display (das Display selbst ist in der PXY skaliert). */
    fit() {
      const w = this.root.clientWidth || 480;
      this.inner.style.transform = `scale(${w / 480})`;
    }
    clearLive() {
      this.live.innerHTML = "";
      this.sig = "";
    }
    race(h) {
      const ranks = h.ranks.slice(0, 8).map((r, i) => `<div class="${r.me ? "pr-me" : ""}">${i + 1}. ${esc(r.name)}</div>`).join("");
      const lights = h.lights > 0 || h.go ? `<div class="pr-lights${h.go ? " pr-go" : ""}">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= h.lights ? "pr-on" : ""}"></i>`).join("")}</div>` : "";
      const html = (h.mode === "race" ? `<div class="pr-tl"><div class="pr-pos">${h.pos}<small>/${h.count}</small></div><div class="pr-lap">RUNDE ${Math.min(h.lap, h.laps)}/${h.laps}</div></div>` : `<div class="pr-tl"><div class="pr-lap">ZEITJAGD</div><div class="pr-lap">RUNDE ${h.lap}</div></div>`) + `<div class="pr-tr"><div class="pr-t">${h.time}</div><div class="pr-best">BESTE ${h.best}</div></div><div class="pr-br"><div class="pr-spd">${Math.round(h.speed)}<small> PX/H</small></div><div class="pr-bar"><i style="width:${Math.round(h.boost * 100)}%"></i></div></div>` + (h.mode === "race" ? `<div class="pr-ranks">${ranks}</div>` : "") + lights;
      if (html === this.sig) return;
      this.sig = html;
      this.live.innerHTML = html;
    }
    message(text, kind = "info", seconds = 2) {
      this.msgEl.className = "pr-msg pr-" + kind;
      this.msgEl.textContent = text;
      clearTimeout(this.msgTimer);
      this.msgTimer = window.setTimeout(() => this.msgEl.textContent = "", seconds * 1e3);
    }
    loading(p, label) {
      this.overlay.innerHTML = `<div class="pr-title"><b>PIXEL RACING</b><i>PIXELMON GRAND PRIX</i></div><div class="pr-load"><i style="width:${Math.round(p * 100)}%"></i></div><div class="pr-loadt">${esc(label)}</div>`;
    }
    title(sub) {
      return `<div class="pr-title"><b>PIXEL RACING</b><i>${esc(sub)}</i></div>`;
    }
    menu(title, items, sel, hint = "", opts = {}) {
      const its = items.map((it, i) => `<div class="pr-it${i === sel ? " pr-on" : ""}"><span>${esc(it.label)}</span>${it.value != null ? `<b>${esc(it.value)}</b>` : ""}</div>`).join("");
      const cur = items[sel]?.hint || hint;
      this.overlay.innerHTML = (opts.top || "") + `<div class="pr-panel${opts.bottom ? " pr-menu" : ""}">${title ? `<h2>${esc(title)}</h2>` : ""}${its}${cur ? `<div class="pr-hint">${esc(cur)}</div>` : ""}</div>`;
    }
    results(title, rows, reward, items, sel) {
      const tb = `<table>${rows.map((r) => `<tr class="${r.me ? "pr-me" : ""}"><td>${r.pos}.</td><td>${esc(r.name)}</td><td>${esc(r.time)}</td></tr>`).join("")}</table>`;
      const its = items.map((it, i) => `<div class="pr-it${i === sel ? " pr-on" : ""}"><span>${esc(it.label)}</span></div>`).join("");
      this.overlay.innerHTML = `<div class="pr-panel"><h2>${esc(title)}</h2>${tb}${reward ? `<div class="pr-reward">${esc(reward)}</div>` : ""}<div style="height:6px"></div>${its}</div>`;
    }
    clearOverlay() {
      this.overlay.innerHTML = "";
    }
  };

  // pixel-racing/src/game/world.ts
  var THREE10 = __toESM(require_three(), 1);

  // pixel-racing/src/track/track.ts
  var THREE2 = __toESM(require_three(), 1);

  // pixel-racing/src/track/terrain.ts
  var CIRCUIT_CENTER = { x: 20, z: -5 };
  var POND = { x: -32, z: -28, r: 19 };
  function rawHeight(x, z) {
    let h = 2.4 * Math.sin(x * 0.0105 + 0.6) * Math.cos(z * 0.0125 - 0.4);
    h += 2.6 * (fbm(x * 35e-4 + 10.3, z * 35e-4 - 3.1, 3) - 0.5);
    const r = Math.hypot(x - CIRCUIT_CENTER.x, z - CIRCUIT_CENTER.z);
    const far = smoothstep(240, 620, r);
    h += far * (18 + 70 * fbm(x * 24e-4 + 4.2, z * 24e-4 + 7.7, 5));
    return h;
  }
  var POND_LEVEL = rawHeight(POND.x, POND.z) - 0.35;
  function pondRadius(angle) {
    return POND.r * (1 + 0.18 * Math.sin(angle * 3 + 0.7) + 0.08 * Math.sin(angle * 5 + 2.1));
  }
  function baseHeight(x, z) {
    const h = rawHeight(x, z);
    const dx = x - POND.x;
    const dz = z - POND.z;
    const d = Math.hypot(dx, dz);
    if (d > POND.r * 1.9) return h;
    const R2 = pondRadius(Math.atan2(dz, dx));
    const inside = 1 - smoothstep(R2 * 0.55, R2 * 1.08, d);
    const bed = POND_LEVEL - 1.2 * inside;
    const bank = smoothstep(R2 * 0.95, R2 * 1.6, d);
    return Math.min(h, bed + (h - bed) * bank + (inside > 0 ? 0 : 0));
  }

  // pixel-racing/src/track/track.ts
  var newProj = () => ({
    index: -1,
    t: 0,
    s: 0,
    lateral: 0,
    height: 0,
    tx: 0,
    tz: 1,
    nx: 1,
    nz: 0,
    halfWidth: 5,
    wallL: 10,
    wallR: 10,
    kerbL: 0,
    kerbR: 0,
    curvature: 0
  });
  var KERB_WIDTH = 1.05;
  var KERB_HEIGHT = 0.035;
  var Track = class {
    constructor(name, points) {
      __publicField(this, "name");
      __publicField(this, "N");
      __publicField(this, "length");
      __publicField(this, "ds");
      __publicField(this, "px");
      __publicField(this, "py");
      __publicField(this, "pz");
      __publicField(this, "tx");
      __publicField(this, "tz");
      __publicField(this, "nx");
      __publicField(this, "nz");
      __publicField(this, "hw");
      __publicField(this, "wallL");
      __publicField(this, "wallR");
      __publicField(this, "curv");
      __publicField(this, "kerbL");
      __publicField(this, "kerbR");
      __publicField(this, "wallTypeL");
      // 0 = tyre stack, 1 = concrete + fence
      __publicField(this, "wallTypeR");
      __publicField(this, "bounds", { minX: Infinity, maxX: -Infinity, minZ: Infinity, maxZ: -Infinity });
      __publicField(this, "grid", /* @__PURE__ */ new Map());
      __publicField(this, "cell", 12);
      this.name = name;
      const cps = points.map((p) => new THREE2.Vector3(p[0], 0, p[1]));
      const curve = new THREE2.CatmullRomCurve3(cps, true, "centripetal");
      curve.arcLengthDivisions = 4e3;
      const len = curve.getLength();
      const N = Math.round(len / 1);
      this.N = N;
      this.length = len;
      this.ds = len / N;
      const spaced = curve.getSpacedPoints(N);
      const f = () => new Float32Array(N);
      this.px = f();
      this.py = f();
      this.pz = f();
      this.tx = f();
      this.tz = f();
      this.nx = f();
      this.nz = f();
      this.hw = f();
      this.wallL = f();
      this.wallR = f();
      this.curv = f();
      this.kerbL = f();
      this.kerbR = f();
      this.wallTypeL = new Uint8Array(N);
      this.wallTypeR = new Uint8Array(N);
      const nCP = points.length;
      const cpVal = (k, field) => points[(k % nCP + nCP) % nCP][field];
      const catmull = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
      const runL = f();
      const runR = f();
      for (let i = 0; i < N; i++) {
        const p = spaced[i];
        this.px[i] = p.x;
        this.pz[i] = p.z;
        const tt = curve.getUtoTmapping(i / N, 0) * nCP;
        const k = Math.floor(tt);
        const fr = tt - k;
        const interp = (field) => catmull(cpVal(k - 1, field), cpVal(k, field), cpVal(k + 1, field), cpVal(k + 2, field), fr);
        this.hw[i] = interp(2) / 2;
        runL[i] = interp(3);
        runR[i] = interp(4);
        this.py[i] = baseHeight(p.x, p.z);
        this.bounds.minX = Math.min(this.bounds.minX, p.x);
        this.bounds.maxX = Math.max(this.bounds.maxX, p.x);
        this.bounds.minZ = Math.min(this.bounds.minZ, p.z);
        this.bounds.maxZ = Math.max(this.bounds.maxZ, p.z);
      }
      for (let pass = 0; pass < 3; pass++) this.circularAverage(this.py, 14);
      for (let i = 0; i < N; i++) {
        const a = this.wrap(i - 1);
        const b = this.wrap(i + 1);
        let dx = this.px[b] - this.px[a];
        let dz = this.pz[b] - this.pz[a];
        const l = Math.hypot(dx, dz) || 1;
        dx /= l;
        dz /= l;
        this.tx[i] = dx;
        this.tz[i] = dz;
        this.nx[i] = dz;
        this.nz[i] = -dx;
      }
      for (let i = 0; i < N; i++) {
        const a = this.wrap(i - 2);
        const b = this.wrap(i + 2);
        const ha = Math.atan2(this.tx[a], this.tz[a]);
        const hb = Math.atan2(this.tx[b], this.tz[b]);
        this.curv[i] = wrapAngle(hb - ha) / (4 * this.ds);
      }
      this.circularAverage(this.curv, 3);
      this.buildKerbs();
      this.buildWalls(runL, runR);
      for (let i = 0; i < N; i++) {
        const key = this.key(Math.floor(this.px[i] / this.cell), Math.floor(this.pz[i] / this.cell));
        let arr = this.grid.get(key);
        if (!arr) this.grid.set(key, arr = []);
        arr.push(i);
      }
    }
    wrap(i) {
      return (i % this.N + this.N) % this.N;
    }
    wrapS(s) {
      return (s % this.length + this.length) % this.length;
    }
    /** Signed shortest distance a→b along the loop. */
    deltaS(a, b) {
      let d = b - a;
      if (d > this.length / 2) d -= this.length;
      if (d < -this.length / 2) d += this.length;
      return d;
    }
    key(ix, iz) {
      return (ix + 2048) * 4096 + (iz + 2048);
    }
    circularAverage(arr, radius) {
      const N = this.N;
      const src = arr.slice();
      let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += src[this.wrap(k)];
      for (let i = 0; i < N; i++) {
        arr[i] = sum / (2 * radius + 1);
        sum += src[this.wrap(i + radius + 1)] - src[this.wrap(i - radius)];
      }
    }
    circularOp(arr, radius, op) {
      const src = arr.slice();
      for (let i = 0; i < this.N; i++) {
        let v = src[i];
        for (let k = -radius; k <= radius; k++) v = op(v, src[this.wrap(i + k)]);
        arr[i] = v;
      }
    }
    buildKerbs() {
      const N = this.N;
      const inL = new Uint8Array(N);
      const inR = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        const k = this.curv[i];
        const a = Math.abs(k);
        if (a > 1 / 50) {
          if (k > 0) inL[i] = 1;
          else inR[i] = 1;
        }
        if (a > 1 / 26) {
          if (k > 0) inR[i] = 1;
          else inL[i] = 1;
        }
      }
      const post = (m, out) => {
        const d = new Uint8Array(N);
        for (let i = 0; i < N; i++) if (m[i]) for (let k = -5; k <= 5; k++) d[this.wrap(i + k)] = 1;
        for (let i = 0; i < N; i++) {
          if (!d[i] || d[this.wrap(i - 1)]) continue;
          let len = 0;
          while (d[this.wrap(i + len)] && len < N) len++;
          const w = len < 10 ? 0 : KERB_WIDTH;
          for (let k = 0; k < len; k++) out[this.wrap(i + k)] = w;
        }
      };
      post(inL, this.kerbL);
      post(inR, this.kerbR);
    }
    buildWalls(runL, runR) {
      const N = this.N;
      for (let i = 0; i < N; i++) {
        const k = this.curv[i];
        const extra = 7 * smoothstep(1 / 90, 1 / 22, Math.abs(k));
        this.wallL[i] = this.hw[i] + runL[i] + (k < 0 ? extra : extra * 0.2);
        this.wallR[i] = this.hw[i] + runR[i] + (k > 0 ? extra : extra * 0.2);
      }
      this.circularOp(this.wallL, 10, Math.max);
      this.circularOp(this.wallR, 10, Math.max);
      this.circularAverage(this.wallL, 8);
      this.circularAverage(this.wallR, 8);
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j += 1) {
          const sd = Math.abs(this.deltaS(i * this.ds, j * this.ds));
          if (sd < 45) continue;
          const dx = this.px[j] - this.px[i];
          const dz = this.pz[j] - this.pz[i];
          if (Math.abs(dx) > 50 || Math.abs(dz) > 50) continue;
          const along = dx * this.nx[i] + dz * this.nz[i];
          const perp = Math.abs(dx * this.tx[i] + dz * this.tz[i]);
          if (perp > 12) continue;
          const minWall = this.hw[i] + 2;
          if (along > 0) this.wallL[i] = Math.max(minWall, Math.min(this.wallL[i], along * 0.5 - 0.5));
          else this.wallR[i] = Math.max(minWall, Math.min(this.wallR[i], -along * 0.5 - 0.5));
        }
      }
      this.circularOp(this.wallL, 4, Math.min);
      this.circularOp(this.wallR, 4, Math.min);
      this.circularAverage(this.wallL, 4);
      this.circularAverage(this.wallR, 4);
      for (let i = 0; i < N; i++) {
        const onMain = this.pz[i] > 68 && this.px[i] > -72 && this.px[i] < 132;
        this.wallTypeL[i] = onMain ? 1 : 0;
        this.wallTypeR[i] = onMain ? 1 : 0;
      }
    }
    /**
     * Projects a world XZ point onto the centreline. `hint` is the previous
     * sample index (or -1) which makes the common case O(1).
     */
    project(x, z, hint, out) {
      let best = -1;
      let bestD = Infinity;
      if (hint >= 0) {
        for (let k = -24; k <= 24; k++) {
          const i = this.wrap(hint + k);
          const dx = this.px[i] - x;
          const dz = this.pz[i] - z;
          const d = dx * dx + dz * dz;
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        }
      }
      if (best < 0 || bestD > 22 * 22) {
        best = -1;
        bestD = Infinity;
        const cx = Math.floor(x / this.cell);
        const cz = Math.floor(z / this.cell);
        for (let r = 1; r <= 3 && best < 0; r++) {
          for (let ix = cx - r; ix <= cx + r; ix++)
            for (let iz = cz - r; iz <= cz + r; iz++) {
              const arr = this.grid.get(this.key(ix, iz));
              if (!arr) continue;
              for (const i of arr) {
                const dx = this.px[i] - x;
                const dz = this.pz[i] - z;
                const d = dx * dx + dz * dz;
                if (d < bestD) {
                  bestD = d;
                  best = i;
                }
              }
            }
        }
        if (best < 0) {
          for (let i = 0; i < this.N; i++) {
            const dx = this.px[i] - x;
            const dz = this.pz[i] - z;
            const d = dx * dx + dz * dz;
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          }
        }
      }
      let segI = best;
      let segT = 0;
      let segD = Infinity;
      for (const i of [this.wrap(best - 1), best]) {
        const j = this.wrap(i + 1);
        const ax = this.px[i];
        const az = this.pz[i];
        const bx = this.px[j] - ax;
        const bz = this.pz[j] - az;
        const l2 = bx * bx + bz * bz || 1;
        let t = ((x - ax) * bx + (z - az) * bz) / l2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = ax + bx * t - x;
        const qz = az + bz * t - z;
        const d = qx * qx + qz * qz;
        if (d < segD) {
          segD = d;
          segI = i;
          segT = t;
        }
      }
      return this.fill(segI, segT, x, z, out);
    }
    fill(i, t, x, z, out) {
      const j = this.wrap(i + 1);
      const u = 1 - t;
      const cx = this.px[i] * u + this.px[j] * t;
      const cz = this.pz[i] * u + this.pz[j] * t;
      let tx = this.tx[i] * u + this.tx[j] * t;
      let tz = this.tz[i] * u + this.tz[j] * t;
      const l = Math.hypot(tx, tz) || 1;
      tx /= l;
      tz /= l;
      out.index = i;
      out.t = t;
      out.s = this.wrapS((i + t) * this.ds);
      out.tx = tx;
      out.tz = tz;
      out.nx = tz;
      out.nz = -tx;
      out.lateral = (x - cx) * out.nx + (z - cz) * out.nz;
      out.height = this.py[i] * u + this.py[j] * t;
      out.halfWidth = this.hw[i] * u + this.hw[j] * t;
      out.wallL = this.wallL[i] * u + this.wallL[j] * t;
      out.wallR = this.wallR[i] * u + this.wallR[j] * t;
      out.kerbL = Math.min(this.kerbL[i], this.kerbL[j]);
      out.kerbR = Math.min(this.kerbR[i], this.kerbR[j]);
      out.curvature = this.curv[i] * u + this.curv[j] * t;
      return out;
    }
    /**
     * Like project() but only searches the spatial grid within `cells` cells;
     * returns false (without the expensive brute-force fallback) if nothing is near.
     */
    projectNear(x, z, out, cells = 3) {
      let best = -1;
      let bestD = Infinity;
      const cx = Math.floor(x / this.cell);
      const cz = Math.floor(z / this.cell);
      for (let ix = cx - cells; ix <= cx + cells; ix++)
        for (let iz = cz - cells; iz <= cz + cells; iz++) {
          const arr = this.grid.get(this.key(ix, iz));
          if (!arr) continue;
          for (const i of arr) {
            const dx = this.px[i] - x;
            const dz = this.pz[i] - z;
            const d = dx * dx + dz * dz;
            if (d < bestD) {
              bestD = d;
              best = i;
            }
          }
        }
      if (best < 0) return false;
      this.project(x, z, best, out);
      return true;
    }
    /** Sample the centreline at distance s (with optional lateral offset). */
    pointAt(s, lateral = 0, out = new THREE2.Vector3()) {
      s = this.wrapS(s);
      const f = s / this.ds;
      const i = Math.floor(f) % this.N;
      const j = this.wrap(i + 1);
      const t = f - Math.floor(f);
      const u = 1 - t;
      const nx = this.nx[i] * u + this.nx[j] * t;
      const nz = this.nz[i] * u + this.nz[j] * t;
      out.set(
        this.px[i] * u + this.px[j] * t + nx * lateral,
        this.py[i] * u + this.py[j] * t,
        this.pz[i] * u + this.pz[j] * t + nz * lateral
      );
      return out;
    }
    headingAt(s) {
      const i = Math.floor(this.wrapS(s) / this.ds) % this.N;
      return Math.atan2(this.tx[i], this.tz[i]);
    }
    indexAt(s) {
      return Math.floor(this.wrapS(s) / this.ds) % this.N;
    }
    /** Surface height at a point (the road is laterally flat; kerbs are raised). */
    surfaceAt(proj, lateral) {
      const a = Math.abs(lateral);
      if (a <= proj.halfWidth) return { kind: 0, height: proj.height };
      const kerbW = lateral > 0 ? proj.kerbL : proj.kerbR;
      if (kerbW > 0 && a <= proj.halfWidth + kerbW) {
        const k = (a - proj.halfWidth) / kerbW;
        return { kind: 1, height: proj.height + KERB_HEIGHT * Math.min(1, k * 1.6) };
      }
      return { kind: 2, height: proj.height - 0.02 };
    }
  };

  // pixel-racing/src/track/trackData.ts
  var SAKURA_CIRCUIT = {
    name: "Sakura Kart Circuit",
    startIndex: 0,
    points: [
      // Main straight, heading west — start/finish at the first point
      [20, 80, 11, 7, 6],
      [-30, 80, 11, 7, 6],
      [-68, 79.5, 10.5, 7, 6],
      // T1 "Ichi" — right-hander onto the western esses
      [-94, 72, 10, 5, 5],
      [-107, 55, 9.5, 5, 5],
      // Western esses, climbing
      [-110, 32, 9, 5, 5],
      [-104, 11, 9, 5, 5],
      [-111, -12, 9, 5, 5],
      [-106, -35, 9, 5, 5],
      [-107, -55, 9, 5, 5],
      // T4 "Sakura" — long sweeping right onto the back straight
      [-99, -75, 9.5, 5, 5],
      [-81, -88, 9.5, 5, 5],
      [-58, -92.5, 10, 5, 5],
      // Back straight, over the crest and under the bridge
      [-10, -93, 10, 5, 5],
      [40, -90, 10, 5, 5],
      [84, -92, 10, 5, 5],
      // Hairpin "Fuji" — tight right, 180°
      [104, -90, 10.5, 5, 5],
      [118, -84.5, 10.5, 5, 5],
      [123, -72, 10.5, 5, 5],
      [116, -60.5, 10.5, 5, 5],
      [100, -57.5, 10, 5, 5],
      // Short run west
      [80, -57.5, 9, 5, 5],
      // T7 — left, dropping into the infield
      [62, -52, 9, 5, 5],
      [54, -38, 9, 5, 5],
      [53, -15, 9, 5, 5],
      [51, 0, 9, 5, 5],
      // T8 — left, flicking east
      [57, 14, 9, 5, 5],
      [72, 21.5, 9, 5, 5],
      [100, 22, 9.5, 5, 5],
      // T9 "Carousel" — long right-hander back onto the main straight
      [122, 25, 10, 5, 5],
      [142, 33, 10, 5, 5],
      [152, 51, 10, 5, 5],
      [145, 70, 10.5, 5, 5],
      [125, 79.5, 11, 7, 6],
      [80, 80.5, 11, 7, 6]
    ]
  };

  // pixel-racing/src/track/racingLine.ts
  function curv3(ax, az, bx, bz, cx, cz) {
    const x1 = bx - ax;
    const z1 = bz - az;
    const x2 = cx - bx;
    const z2 = cz - bz;
    const cross = x1 * z2 - z1 * x2;
    const l1 = Math.hypot(x1, z1);
    const l2 = Math.hypot(x2, z2);
    const l3 = Math.hypot(cx - ax, cz - az);
    return 2 * cross / Math.max(1e-9, l1 * l2 * l3);
  }
  function computeRacingLine(track, opts = {}) {
    const N = track.N;
    const margin = opts.margin ?? 1.2;
    const mu = opts.mu ?? 1.2;
    const vmax = opts.vmax ?? 24.2;
    const off = new Float32Array(N);
    const X = (i, o = off[i]) => track.px[i] + track.nx[i] * o;
    const Z = (i, o = off[i]) => track.pz[i] + track.nz[i] * o;
    const lim = (i) => Math.max(0, track.hw[i] - margin);
    for (const step of [48, 24, 12, 6, 3, 2, 1]) {
      const idx = [];
      for (let i = 0; i < N; i += step) idx.push(i);
      const M = idx.length;
      const iters = step === 1 ? 160 : 90;
      for (let it = 0; it < iters; it++) {
        for (let k = 0; k < M; k++) {
          const pp = idx[(k - 2 + M) % M];
          const p = idx[(k - 1 + M) % M];
          const i = idx[k];
          const n = idx[(k + 1) % M];
          const nn = idx[(k + 2) % M];
          const cPrev = curv3(X(pp), Z(pp), X(p), Z(p), X(i), Z(i));
          const cNext = curv3(X(i), Z(i), X(n), Z(n), X(nn), Z(nn));
          const target = (cPrev + cNext) * 0.5;
          const o0 = off[i];
          const c0 = curv3(X(p), Z(p), X(i, o0), Z(i, o0), X(n), Z(n));
          const d = 0.01;
          const c1 = curv3(X(p), Z(p), X(i, o0 + d), Z(i, o0 + d), X(n), Z(n));
          const deriv = (c1 - c0) / d;
          if (Math.abs(deriv) < 1e-9) continue;
          let o = o0 + (target - c0) / deriv * 0.8;
          const L = lim(i);
          o = clamp(o, -L, L);
          off[i] = o;
        }
      }
      if (step > 1) {
        for (let k = 0; k < M; k++) {
          const a = idx[k];
          const b = idx[(k + 1) % M];
          const span = (b - a + N) % N || N;
          for (let j = 1; j < span; j++) {
            const i = (a + j) % N;
            const t = j / span;
            const px = lerp(X(a), X(b), t);
            const pz = lerp(Z(a), Z(b), t);
            const o = (px - track.px[i]) * track.nx[i] + (pz - track.pz[i]) * track.nz[i];
            off[i] = clamp(o, -lim(i), lim(i));
          }
        }
      }
    }
    for (let pass = 0; pass < 4; pass++) {
      const src = off.slice();
      for (let i = 0; i < N; i++) {
        const v = (src[track.wrap(i - 2)] + src[track.wrap(i - 1)] * 2 + src[i] * 3 + src[track.wrap(i + 1)] * 2 + src[track.wrap(i + 2)]) / 9;
        off[i] = clamp(v, -lim(i), lim(i));
      }
    }
    const x = new Float32Array(N);
    const z = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      x[i] = X(i);
      z[i] = Z(i);
    }
    const curvature = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = track.wrap(i - 4);
      const b = track.wrap(i + 4);
      curvature[i] = curv3(x[a], z[a], x[i], z[i], x[b], z[b]);
    }
    const g = 9.81;
    const speed = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const k = Math.abs(curvature[i]);
      speed[i] = Math.min(vmax, Math.sqrt(mu * g / Math.max(k, 1e-4)));
    }
    const segLen = (i, j) => Math.hypot(x[j] - x[i], z[j] - z[i]);
    const accel = (v) => Math.max(0.35, 3 - 0.095 * v);
    const decel = 5;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < N; i++) {
        const prev = track.wrap(i - 1);
        const vLim = Math.sqrt(speed[prev] ** 2 + 2 * accel(speed[prev]) * segLen(prev, i));
        if (speed[i] > vLim) speed[i] = vLim;
      }
      for (let i = N - 1; i >= 0; i--) {
        const next = track.wrap(i + 1);
        const vLim = Math.sqrt(speed[next] ** 2 + 2 * decel * segLen(i, next));
        if (speed[i] > vLim) speed[i] = vLim;
      }
    }
    const brakeZones = [];
    for (let i = 0; i < N; i++) {
      const prev = track.wrap(i - 1);
      const next = track.wrap(i + 1);
      const peak = speed[prev] <= speed[i] + 1e-4 && speed[next] < speed[i] - 1e-3;
      if (!peak) continue;
      let minV = speed[i];
      for (let k = 1; k < 150; k++) {
        const v = speed[track.wrap(i + k)];
        if (v < minV) minV = v;
        else if (v > minV + 0.3) break;
      }
      if (speed[i] - minV > 4) brakeZones.push(i);
    }
    return { offset: off, x, z, curvature, speed, brakeZones };
  }

  // pixel-racing/src/track/trackBuilder.ts
  var THREE5 = __toESM(require_three(), 1);

  // pixel-racing/src/render/textures.ts
  var THREE3 = __toESM(require_three(), 1);
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    return { c, ctx };
  }
  function toTexture(c, opts = {}) {
    const t = new THREE3.CanvasTexture(c);
    if (opts.repeat) {
      t.wrapS = t.wrapT = THREE3.RepeatWrapping;
    }
    t.colorSpace = opts.srgb === false ? THREE3.NoColorSpace : THREE3.SRGBColorSpace;
    t.anisotropy = opts.aniso ?? 8;
    t.needsUpdate = true;
    return t;
  }
  function heightToNormal(height, w, h, strength) {
    const { c, ctx } = canvas(w, h);
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const l = height[y * w + (x - 1 + w) % w];
        const r = height[y * w + (x + 1) % w];
        const u = height[(y - 1 + h) % h * w + x];
        const d = height[(y + 1) % h * w + x];
        let nx = (l - r) * strength;
        let ny = (u - d) * strength;
        let nz = 1;
        const len = Math.hypot(nx, ny, nz);
        nx /= len;
        ny /= len;
        nz /= len;
        const i = (y * w + x) * 4;
        img.data[i] = (nx * 0.5 + 0.5) * 255;
        img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
        img.data[i + 2] = (nz * 0.5 + 0.5) * 255;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return toTexture(c, { repeat: true, srgb: false });
  }
  var cache = /* @__PURE__ */ new Map();
  function cached(key, make) {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key);
  }
  function asphalt() {
    return cached("asphalt", () => {
      const S = 512;
      const { c, ctx } = canvas(S, S);
      const rough = canvas(S, S);
      const img = ctx.createImageData(S, S);
      const rimg = rough.ctx.createImageData(S, S);
      const height = new Float32Array(S * S);
      const rand = rng(1337);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const nx = x / S;
          const ny = y / S;
          const n1 = tileNoise(nx, ny, 8);
          const n2 = tileNoise(nx, ny, 32);
          const n3 = tileNoise(nx, ny, 96);
          const speck = rand();
          let v = 0.2 + n1 * 0.05 + n2 * 0.05 + n3 * 0.08;
          let hgt = n3 * 0.5 + n2 * 0.3;
          if (speck > 0.93) {
            v += 0.12 * rand();
            hgt += 0.5;
          } else if (speck < 0.05) {
            v -= 0.07;
            hgt -= 0.3;
          }
          const i = (y * S + x) * 4;
          const g = Math.max(0, Math.min(1, v));
          img.data[i] = g * 255 * 0.98;
          img.data[i + 1] = g * 255;
          img.data[i + 2] = g * 255 * 1.04;
          img.data[i + 3] = 255;
          height[y * S + x] = hgt;
          const r = 0.78 + (speck > 0.93 ? -0.25 : 0) + n2 * 0.1;
          rimg.data[i] = rimg.data[i + 1] = rimg.data[i + 2] = Math.min(255, r * 255);
          rimg.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      rough.ctx.putImageData(rimg, 0, 0);
      return {
        map: toTexture(c, { repeat: true }),
        normalMap: heightToNormal(height, S, S, 2.2),
        roughnessMap: toTexture(rough.c, { repeat: true, srgb: false })
      };
    });
  }
  function tileNoise(x, y, period) {
    const a = valueNoise(x * period, y * period);
    const b = valueNoise((x - 1) * period, y * period);
    const c = valueNoise(x * period, (y - 1) * period);
    const d = valueNoise((x - 1) * period, (y - 1) * period);
    return a * (1 - x) * (1 - y) + b * x * (1 - y) + c * (1 - x) * y + d * x * y;
  }
  function grassDetail() {
    return cached("grass", () => {
      const S = 512;
      const { c, ctx } = canvas(S, S);
      const img = ctx.createImageData(S, S);
      const rand = rng(99);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const nx = x / S;
          const ny = y / S;
          const n = tileNoise(nx, ny, 16) * 0.5 + tileNoise(nx, ny, 64) * 0.5;
          const blade = rand();
          let v = 0.78 + n * 0.3 + (blade - 0.5) * 0.22;
          const i = (y * S + x) * 4;
          v = Math.max(0, Math.min(1.2, v));
          img.data[i] = Math.min(255, v * 205);
          img.data[i + 1] = Math.min(255, v * 225);
          img.data[i + 2] = Math.min(255, v * 190);
          img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      return toTexture(c, { repeat: true });
    });
  }
  function carbon() {
    return cached("carbon", () => {
      const S = 256;
      const { c, ctx } = canvas(S, S);
      const cell = 16;
      for (let y = 0; y < S / cell; y++) {
        for (let x = 0; x < S / cell; x++) {
          const horizontal = (x + y >> 1) % 2 === 0;
          const g = ctx.createLinearGradient(
            x * cell,
            y * cell,
            horizontal ? x * cell : (x + 1) * cell,
            horizontal ? (y + 1) * cell : y * cell
          );
          g.addColorStop(0, "#0d0d0f");
          g.addColorStop(0.5, horizontal ? "#34353a" : "#26272b");
          g.addColorStop(1, "#0d0d0f");
          ctx.fillStyle = g;
          ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
      return toTexture(c, { repeat: true });
    });
  }
  function kerb() {
    return cached("kerb", () => {
      const { c, ctx } = canvas(64, 256);
      ctx.fillStyle = "#f3f3f0";
      ctx.fillRect(0, 0, 64, 256);
      ctx.fillStyle = "#d3161e";
      ctx.fillRect(0, 0, 64, 128);
      const img = ctx.getImageData(0, 0, 64, 256);
      const rand = rng(5);
      for (let i = 0; i < img.data.length; i += 4) {
        const k = 0.88 + rand() * 0.12;
        img.data[i] *= k;
        img.data[i + 1] *= k;
        img.data[i + 2] *= k;
      }
      ctx.putImageData(img, 0, 0);
      return toTexture(c, { repeat: true });
    });
  }
  function checker(cols = 12, rows = 2) {
    return cached(`checker${cols}x${rows}`, () => {
      const cw = 32;
      const { c, ctx } = canvas(cols * cw, rows * cw);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          ctx.fillStyle = (x + y) % 2 ? "#111" : "#f5f5f5";
          ctx.fillRect(x * cw, y * cw, cw, cw);
        }
      const t = toTexture(c);
      t.magFilter = THREE3.NearestFilter;
      return t;
    });
  }
  function tireSidewall() {
    return cached("sidewall", () => {
      const W = 2048;
      const H = 96;
      const { c, ctx } = canvas(W, H);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(235,235,235,0.92)";
      ctx.textBaseline = "middle";
      for (let k = 0; k < 2; k++) {
        const x0 = k * (W / 2);
        ctx.font = 'italic 900 64px "Titillium Web", Arial, sans-serif';
        ctx.fillText("GR KART", x0 + 90, H / 2 + 4);
        ctx.font = '600 34px "Titillium Web", Arial, sans-serif';
        ctx.fillText("SLICK \xB7 11x7.10-5", x0 + 470, H / 2 + 4);
        ctx.fillStyle = "#e0001b";
        ctx.fillRect(x0 + 60, 18, 18, H - 36);
        ctx.fillStyle = "rgba(235,235,235,0.92)";
      }
      const t = toTexture(c);
      t.wrapS = THREE3.RepeatWrapping;
      return t;
    });
  }
  function numberPlate(num, accent) {
    const { c, ctx } = canvas(256, 256);
    ctx.fillStyle = "#fbfbf9";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(256, 0);
    ctx.lineTo(256, 40);
    ctx.lineTo(0, 64);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(256, 40);
    ctx.lineTo(256, 52);
    ctx.lineTo(0, 76);
    ctx.fill();
    ctx.fillStyle = "#111";
    ctx.font = 'italic 900 150px "Titillium Web", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(num), 128, 160);
    return toTexture(c);
  }
  function helmet(accent, second) {
    const W = 512;
    const H = 256;
    const { c, ctx } = canvas(W, H);
    ctx.fillStyle = "#f7f7f5";
    ctx.fillRect(0, 0, W, H);
    for (const side of [0.25, 0.75]) {
      const cx = side * W;
      const dir = side < 0.5 ? 1 : -1;
      ctx.save();
      ctx.translate(cx, H * 0.52);
      ctx.scale(dir, 1);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-120, 30);
      ctx.quadraticCurveTo(0, -40, 120, -10);
      ctx.lineTo(120, 12);
      ctx.quadraticCurveTo(0, -12, -120, 52);
      ctx.fill();
      ctx.fillStyle = second;
      ctx.beginPath();
      ctx.moveTo(-120, 58);
      ctx.quadraticCurveTo(0, -4, 120, 18);
      ctx.lineTo(120, 26);
      ctx.quadraticCurveTo(0, 8, -120, 68);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, 10);
    return toTexture(c);
  }
  function banner(text, bg, fg, accent, w = 1024, h = 128) {
    return cached(`banner:${text}:${bg}:${fg}:${accent}:${w}`, () => {
      const { c, ctx } = canvas(w, h);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (accent) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(h * 0.9, 0);
        ctx.lineTo(h * 0.55, h);
        ctx.lineTo(0, h);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w, 0);
        ctx.lineTo(w - h * 0.55, 0);
        ctx.lineTo(w - h * 0.9, h);
        ctx.lineTo(w, h);
        ctx.fill();
      }
      ctx.fillStyle = fg;
      ctx.font = `italic 900 ${Math.round(h * 0.62)}px "Titillium Web", Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, h / 2 + h * 0.04);
      return toTexture(c);
    });
  }
  function softDot() {
    return cached("softdot", () => {
      const S = 64;
      const { c, ctx } = canvas(S, S);
      const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.4, "rgba(255,255,255,0.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
      return toTexture(c);
    });
  }
  function smokePuff() {
    return cached("smoke", () => {
      const S = 128;
      const { c, ctx } = canvas(S, S);
      const img = ctx.createImageData(S, S);
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const dx = x / S - 0.5;
          const dy = y / S - 0.5;
          const r = Math.hypot(dx, dy) * 2;
          const n = fbm(x / 22, y / 22, 4);
          const a = Math.max(0, 1 - r) ** 1.6 * (0.55 + n * 0.9);
          const i = (y * S + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
          img.data[i + 3] = Math.min(255, a * 255);
        }
      ctx.putImageData(img, 0, 0);
      return toTexture(c);
    });
  }
  function fence() {
    return cached("fence", () => {
      const S = 128;
      const { c, ctx } = canvas(S, S);
      ctx.clearRect(0, 0, S, S);
      ctx.strokeStyle = "rgba(200,205,210,1)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(S, S);
      ctx.moveTo(S, 0);
      ctx.lineTo(0, S);
      ctx.stroke();
      const t = toTexture(c, { repeat: true });
      return t;
    });
  }
  function rubberBand() {
    return cached("rubber", () => {
      const W = 64;
      const H = 256;
      const { c, ctx } = canvas(W, H);
      const img = ctx.createImageData(W, H);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const u = x / (W - 1);
          const edge = Math.sin(u * Math.PI) ** 1.5;
          const n = valueNoise(x / 6, y / 10) * 0.5 + valueNoise(x / 2, y / 3) * 0.5;
          const a = edge * (0.55 + n * 0.45);
          const i = (y * W + x) * 4;
          img.data[i] = img.data[i + 1] = img.data[i + 2] = 10;
          img.data[i + 3] = a * 255;
        }
      ctx.putImageData(img, 0, 0);
      return toTexture(c, { repeat: true });
    });
  }
  function brakeDisc() {
    return cached("disc", () => {
      const S = 256;
      const { c, ctx } = canvas(S, S);
      const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.2, S / 2, S / 2, S / 2);
      g.addColorStop(0, "#666");
      g.addColorStop(0.3, "#b8b8b8");
      g.addColorStop(0.98, "#9a9a9a");
      g.addColorStop(1, "#555");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#222";
      for (let ring = 0; ring < 2; ring++) {
        const r = S * (0.33 + ring * 0.09);
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * Math.PI * 2 + ring * 0.17;
          ctx.beginPath();
          ctx.arc(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.beginPath();
      ctx.arc(S / 2, S / 2, S * 0.18, 0, Math.PI * 2);
      ctx.fill();
      return toTexture(c);
    });
  }
  function paintedText(text, w = 512, h = 128) {
    return cached(`paint:${text}:${w}x${h}`, () => {
      const { c, ctx } = canvas(w, h);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(245,245,245,0.9)";
      ctx.font = `italic 900 ${Math.round(h * 0.8)}px "Titillium Web", Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, h / 2);
      return toTexture(c);
    });
  }

  // pixel-racing/src/render/chunks.ts
  var THREE4 = __toESM(require_three(), 1);
  function chunkedInstances(geo, mat, items, cell, name) {
    const cells = /* @__PURE__ */ new Map();
    for (const it of items) {
      const key = `${Math.floor(it.matrix.elements[12] / cell)},${Math.floor(it.matrix.elements[14] / cell)}`;
      let list = cells.get(key);
      if (!list) cells.set(key, list = []);
      list.push(it);
    }
    const out = [];
    for (const list of cells.values()) {
      const mesh = new THREE4.InstancedMesh(geo, mat, list.length);
      list.forEach((it, k) => {
        mesh.setMatrixAt(k, it.matrix);
        if (it.color) mesh.setColorAt(k, it.color);
      });
      mesh.name = name;
      mesh.computeBoundingSphere();
      out.push(mesh);
    }
    return out;
  }

  // pixel-racing/src/track/trackBuilder.ts
  var GRID_SLOTS = 8;
  var gridSlot = (k) => ({ s: -7 - k * 5.5, lateral: k % 2 === 0 ? 2.4 : -2.4 });
  var StartLights = class {
    constructor() {
      __publicField(this, "group", new THREE5.Group());
      __publicField(this, "mats", []);
      const podGeo = new THREE5.BoxGeometry(0.42, 1, 0.28);
      const podMat = new THREE5.MeshStandardMaterial({ color: 1118483, roughness: 0.6 });
      const lensGeo = new THREE5.CircleGeometry(0.13, 20);
      for (let c = 0; c < 5; c++) {
        const mat = new THREE5.MeshStandardMaterial({ color: 2229252, emissive: 0, roughness: 0.3 });
        this.mats.push(mat);
        const pod = new THREE5.Mesh(podGeo, podMat);
        pod.position.set((c - 2) * 0.62, 0, 0);
        this.group.add(pod);
        for (const y of [0.22, -0.22]) {
          const lens = new THREE5.Mesh(lensGeo, mat);
          lens.position.set((c - 2) * 0.62, y, -0.145);
          lens.rotation.y = Math.PI;
          this.group.add(lens);
        }
      }
    }
    /** n = number of red columns lit (0..5); green = all green (formation). */
    set(n, green = false) {
      this.mats.forEach((m, i) => {
        const on = green || i < n;
        m.emissive.setHex(on ? green ? 1703770 : 16715808 : 0);
        m.emissiveIntensity = on ? 4.5 : 0;
        m.color.setHex(on ? green ? 1703770 : 16719920 : 2229252);
      });
    }
  };
  function strip(track, columns, vScale, dyBase = 0) {
    const N = track.N;
    const pos = [];
    const uv = [];
    const idx = [];
    let prevRow = -1;
    let prevCount = 0;
    for (let r = 0; r <= N; r++) {
      const i = r % N;
      const cols = columns(i);
      if (!cols) {
        prevRow = -1;
        continue;
      }
      const base = pos.length / 3;
      const v = r * track.ds / vScale;
      for (const c of cols) {
        pos.push(track.px[i] + track.nx[i] * c.lat, track.py[i] + c.dy + dyBase, track.pz[i] + track.nz[i] * c.lat);
        uv.push(c.u, v);
      }
      if (prevRow >= 0 && prevCount === cols.length) {
        for (let k = 0; k < cols.length - 1; k++) {
          const a = prevRow + k;
          const b = prevRow + k + 1;
          const c = base + k;
          const d = base + k + 1;
          idx.push(a, c, b, b, c, d);
        }
      }
      prevRow = base;
      prevCount = cols.length;
    }
    if (!idx.length) return null;
    const g = new THREE5.BufferGeometry();
    g.setAttribute("position", new THREE5.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE5.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const n = g.getAttribute("normal");
    let up = 0;
    for (let k = 0; k < n.count; k++) up += n.getY(k);
    if (up < 0) {
      for (let k = 0; k < idx.length; k += 3) {
        const t = idx[k + 1];
        idx[k + 1] = idx[k + 2];
        idx[k + 2] = t;
      }
      g.setIndex(idx);
      g.computeVertexNormals();
    }
    return g;
  }
  function wallPath(track, side, extra, spacing, filter) {
    const out = [];
    let carry = 0;
    for (let i = 0; i < track.N; i++) {
      const j = track.wrap(i + 1);
      const wi = side > 0 ? track.wallL[i] : track.wallR[i];
      const wj = side > 0 ? track.wallL[j] : track.wallR[j];
      const ax = track.px[i] + track.nx[i] * (wi + extra) * side;
      const az = track.pz[i] + track.nz[i] * (wi + extra) * side;
      const bx = track.px[j] + track.nx[j] * (wj + extra) * side;
      const bz = track.pz[j] + track.nz[j] * (wj + extra) * side;
      const segL = Math.hypot(bx - ax, bz - az);
      let d = carry;
      while (d < segL) {
        const t = d / segL;
        if (!filter || filter(i)) {
          out.push({
            x: lerp(ax, bx, t),
            y: lerp(track.py[i], track.py[j], t),
            z: lerp(az, bz, t),
            heading: Math.atan2(bx - ax, bz - az),
            i
          });
        }
        d += spacing;
      }
      carry = d - segL;
    }
    return out;
  }
  function buildTrack(track, line, quality) {
    const group = new THREE5.Group();
    group.name = "track";
    const proj = newProj();
    const terrainHeightAt = (x, z) => {
      const hBase = baseHeight(x, z);
      if (!track.projectNear(x, z, proj, 4)) return hBase;
      const lat = proj.lateral;
      const a = Math.abs(lat);
      const wall = lat > 0 ? proj.wallL : proj.wallR;
      const road2 = proj.height - (a < proj.halfWidth + 1.2 ? 0.08 : 0.03);
      return lerp(road2, hBase, smoothstep(wall + 1.5, wall + 22, a));
    };
    const asphalt2 = asphalt();
    const roadMaterial = new THREE5.MeshStandardMaterial({
      map: asphalt2.map,
      normalMap: asphalt2.normalMap,
      normalScale: new THREE5.Vector2(0.35, 0.35),
      roughnessMap: asphalt2.roughnessMap,
      roughness: 1,
      color: 10263708,
      envMapIntensity: 0.55
    });
    const roadGeo = strip(
      track,
      (i) => {
        const hw = track.hw[i];
        const cols = [];
        for (let k = 0; k <= 6; k++) {
          const lat = lerp(-hw, hw, k / 6);
          cols.push({ lat, dy: 0, u: lat / 5 });
        }
        return cols;
      },
      5
    );
    const road = new THREE5.Mesh(roadGeo, roadMaterial);
    road.receiveShadow = true;
    road.name = "road";
    group.add(road);
    const rubber = strip(
      track,
      (i) => {
        const o = line.offset[i];
        return [
          { lat: o - 0.95, dy: 6e-3, u: 0 },
          { lat: o + 0.95, dy: 6e-3, u: 1 }
        ];
      },
      6
    );
    const rubberMat = new THREE5.MeshStandardMaterial({
      map: rubberBand(),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      roughness: 0.7,
      polygonOffset: true,
      polygonOffsetFactor: -1
    });
    const rubberMesh = new THREE5.Mesh(rubber, rubberMat);
    rubberMesh.receiveShadow = true;
    group.add(rubberMesh);
    const lineMat = new THREE5.MeshStandardMaterial({ color: 15921902, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
    for (const side of [1, -1]) {
      const g = strip(
        track,
        (i) => {
          const hw = track.hw[i];
          return [
            { lat: side * (hw - 0.34), dy: 8e-3, u: 0 },
            { lat: side * (hw - 0.2), dy: 8e-3, u: 1 }
          ];
        },
        5
      );
      const m = new THREE5.Mesh(g, lineMat);
      m.receiveShadow = true;
      group.add(m);
    }
    const kerbMat = new THREE5.MeshStandardMaterial({ map: kerb(), roughness: 0.55 });
    for (const side of [1, -1]) {
      const g = strip(
        track,
        (i) => {
          const w = side > 0 ? track.kerbL[i] : track.kerbR[i];
          const j = track.wrap(i + 1);
          const wn = side > 0 ? track.kerbL[j] : track.kerbR[j];
          const wp = side > 0 ? track.kerbL[track.wrap(i - 1)] : track.kerbR[track.wrap(i - 1)];
          if (w <= 0 && wn <= 0 && wp <= 0) return null;
          const ww = Math.max(w, 1e-3);
          const hw = track.hw[i];
          const taper = w > 0 ? 1 : 0;
          return [
            { lat: side * (hw - 0.02), dy: 4e-3, u: 0 },
            { lat: side * (hw + ww * 0.35), dy: KERB_HEIGHT * 0.65 * taper, u: 0.35 },
            { lat: side * (hw + ww), dy: KERB_HEIGHT * taper, u: 1 },
            { lat: side * (hw + ww + 0.06), dy: -0.03, u: 1 }
          ];
        },
        2.4
      );
      if (g) {
        const m = new THREE5.Mesh(g, kerbMat);
        m.receiveShadow = true;
        m.castShadow = false;
        group.add(m);
      }
    }
    {
      const s0 = 0;
      const i0 = track.indexAt(s0);
      const hw = track.hw[i0];
      const heading = track.headingAt(s0);
      const g = new THREE5.PlaneGeometry(hw * 2, 1);
      g.rotateX(-Math.PI / 2);
      const tex = checker(22, 2);
      const m = new THREE5.Mesh(g, new THREE5.MeshStandardMaterial({ map: tex, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -3 }));
      const p = track.pointAt(s0);
      m.position.set(p.x, p.y + 0.01, p.z);
      m.rotation.y = heading;
      m.receiveShadow = true;
      group.add(m);
      const barGeo = new THREE5.PlaneGeometry(1.5, 0.14);
      barGeo.rotateX(-Math.PI / 2);
      const sideGeo = new THREE5.PlaneGeometry(0.12, 1.2);
      sideGeo.rotateX(-Math.PI / 2);
      for (let k = 0; k < GRID_SLOTS; k++) {
        const slot = gridSlot(k);
        const sp = track.pointAt(slot.s + 1.05, slot.lateral);
        const bar = new THREE5.Mesh(barGeo, lineMat);
        bar.position.set(sp.x, sp.y + 0.01, sp.z);
        bar.rotation.y = track.headingAt(slot.s);
        group.add(bar);
        for (const sx of [-0.72, 0.72]) {
          const sp2 = track.pointAt(slot.s + 0.5, slot.lateral + sx);
          const b2 = new THREE5.Mesh(sideGeo, lineMat);
          b2.position.set(sp2.x, sp2.y + 0.01, sp2.z);
          b2.rotation.y = track.headingAt(slot.s);
          group.add(b2);
        }
      }
      const nameGeo = new THREE5.PlaneGeometry(8, 2);
      nameGeo.rotateX(-Math.PI / 2);
      const nm = new THREE5.Mesh(
        nameGeo,
        new THREE5.MeshStandardMaterial({ map: paintedText("SAKURA", 1024, 256), transparent: true, depthWrite: false, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 })
      );
      const np = track.pointAt(40);
      nm.position.set(np.x, np.y + 0.012, np.z);
      nm.rotation.y = track.headingAt(40) + Math.PI;
      group.add(nm);
    }
    const terrain = buildTerrain(track, terrainHeightAt, quality);
    group.add(terrain);
    buildBarriers(track, group, quality);
    const startLights = new StartLights();
    {
      const i0 = track.indexAt(0);
      const p = track.pointAt(0);
      const heading = track.headingAt(0);
      const g = new THREE5.Group();
      g.position.copy(p);
      g.rotation.y = heading;
      const wl = track.wallL[i0] + 1;
      const wr = track.wallR[i0] + 1;
      const steel = new THREE5.MeshStandardMaterial({ color: 2829617, metalness: 0.6, roughness: 0.45 });
      const red = new THREE5.MeshStandardMaterial({ color: 13635610, roughness: 0.4 });
      for (const lat of [wl, -wr]) {
        const pil = new THREE5.Mesh(new THREE5.BoxGeometry(0.6, 6.4, 0.6), steel);
        pil.position.set(lat, 3.2, 0);
        pil.castShadow = true;
        g.add(pil);
      }
      const span = wl + wr + 0.6;
      const beam = new THREE5.Mesh(new THREE5.BoxGeometry(span, 1.3, 0.9), red);
      beam.position.set((wl - wr) / 2, 5.9, 0);
      beam.castShadow = true;
      g.add(beam);
      for (const [zOff, rot] of [
        [-0.46, Math.PI],
        [0.46, 0]
      ]) {
        const ban = new THREE5.Mesh(new THREE5.PlaneGeometry(span * 0.96, 1.1), new THREE5.MeshStandardMaterial({ map: banner("SAKURA KART CIRCUIT", "#111", "#fff", "#e0001b", 2048, 128), roughness: 0.5 }));
        ban.position.set((wl - wr) / 2, 5.9, zOff);
        ban.rotation.y = rot;
        g.add(ban);
      }
      startLights.group.position.set(0, 4.55, -0.1);
      g.add(startLights.group);
      group.add(g);
    }
    {
      let bi = 0;
      let bd = Infinity;
      for (let i = 0; i < track.N; i++) {
        const d = (track.px[i] - 15) ** 2 + (track.pz[i] + 92) ** 2;
        if (d < bd) {
          bd = d;
          bi = i;
        }
      }
      const p = new THREE5.Vector3(track.px[bi], track.py[bi], track.pz[bi]);
      const heading = Math.atan2(track.tx[bi], track.tz[bi]);
      const g = new THREE5.Group();
      g.position.copy(p);
      g.rotation.y = heading;
      const wl = track.wallL[bi] + 1.6;
      const wr = track.wallR[bi] + 1.6;
      const concrete = new THREE5.MeshStandardMaterial({ color: 13223615, roughness: 0.85 });
      for (const lat of [wl, -wr]) {
        const pil = new THREE5.Mesh(new THREE5.BoxGeometry(1.1, 6.2, 1.4), concrete);
        pil.position.set(lat, 3.1, 0);
        pil.castShadow = true;
        pil.receiveShadow = true;
        g.add(pil);
      }
      const span = wl + wr + 1.1;
      const deck = new THREE5.Mesh(new THREE5.BoxGeometry(span, 1.5, 2.2), new THREE5.MeshStandardMaterial({ color: 1710879, roughness: 0.6 }));
      deck.position.set((wl - wr) / 2, 6.6, 0);
      deck.castShadow = true;
      g.add(deck);
      const rail = new THREE5.Mesh(new THREE5.BoxGeometry(span, 0.9, 0.08), new THREE5.MeshStandardMaterial({ color: 14680091, roughness: 0.5 }));
      rail.position.set((wl - wr) / 2, 7.8, 1.06);
      g.add(rail);
      const rail2 = rail.clone();
      rail2.position.z = -1.06;
      g.add(rail2);
      const b1 = new THREE5.Mesh(
        new THREE5.PlaneGeometry(span * 0.95, 1.3),
        new THREE5.MeshStandardMaterial({ map: banner("CLAUDE OPUS 5.5", "#0e0e10", "#f4efe6", "#d97757", 2048, 128), roughness: 0.5, emissive: 16777215, emissiveIntensity: 0.05, emissiveMap: banner("CLAUDE OPUS 5.5", "#0e0e10", "#f4efe6", "#d97757", 2048, 128) })
      );
      b1.position.set((wl - wr) / 2, 6.6, -1.11);
      b1.rotation.y = Math.PI;
      g.add(b1);
      const b2 = new THREE5.Mesh(new THREE5.PlaneGeometry(span * 0.95, 1.3), new THREE5.MeshStandardMaterial({ map: banner("GR KART \xB7 215cc", "#f5f5f3", "#111", "#e0001b", 2048, 128), roughness: 0.5 }));
      b2.position.set((wl - wr) / 2, 6.6, 1.11);
      g.add(b2);
      group.add(g);
    }
    {
      const boardMat = (txt) => new THREE5.MeshStandardMaterial({ map: banner(txt, "#f5f5f3", "#111", void 0, 256, 256), roughness: 0.6 });
      const post = new THREE5.MeshStandardMaterial({ color: 10066329, roughness: 0.6 });
      for (const zi of line.brakeZones) {
        const k = track.curv[track.wrap(zi + 25)];
        const side = k < 0 ? 1 : -1;
        for (const [dist, label] of [
          [16, "50"],
          [34, "100"]
        ]) {
          const i = track.wrap(zi - Math.round(dist / track.ds) + 18);
          const lat = side * (track.hw[i] + 1.6);
          const x = track.px[i] + track.nx[i] * lat;
          const z = track.pz[i] + track.nz[i] * lat;
          const y = track.py[i];
          const b = new THREE5.Mesh(new THREE5.PlaneGeometry(0.75, 0.75), boardMat(label));
          b.position.set(x, y + 1, z);
          b.rotation.y = Math.atan2(track.tx[i], track.tz[i]) + Math.PI;
          b.castShadow = true;
          group.add(b);
          const pl = new THREE5.Mesh(new THREE5.CylinderGeometry(0.03, 0.03, 0.7, 6), post);
          pl.position.set(x, y + 0.35, z);
          group.add(pl);
        }
      }
    }
    const cameraSpots = [];
    for (let s = 10; s < track.length; s += 48) {
      const i = track.indexAt(s);
      const k = track.curv[track.wrap(i + 12)];
      const side = k < 0 ? 1 : -1;
      const fenced = (side > 0 ? track.wallTypeL[i] : track.wallTypeR[i]) === 1;
      const lat = side * ((side > 0 ? track.wallL[i] : track.wallR[i]) + (fenced ? 1.2 : 3.5));
      const x = track.px[i] + track.nx[i] * lat;
      const z = track.pz[i] + track.nz[i] * lat;
      const y = fenced ? track.py[i] + 6.2 : terrainHeightAt(x, z) + 3.2 + s % 3;
      cameraSpots.push({ pos: new THREE5.Vector3(x, y, z), s });
    }
    return { group, startLights, cameraSpots, terrainHeightAt, roadMaterial };
  }
  function buildTerrain(track, heightAt, quality) {
    const SEG = quality === "low" ? 200 : quality === "medium" ? 290 : 360;
    const A = 500;
    const B = 2300;
    const warp = (u) => Math.sign(u) * (A * Math.abs(u) + B * Math.abs(u) ** 5);
    const n = SEG + 1;
    const pos = new Float32Array(n * n * 3);
    const col = new Float32Array(n * n * 3);
    const uv = new Float32Array(n * n * 2);
    const proj = newProj();
    const c = new THREE5.Color();
    const lawnA = new THREE5.Color(6265406);
    const lawnB = new THREE5.Color(7317834);
    const grassA = new THREE5.Color(5933622);
    const grassB = new THREE5.Color(8824396);
    const dry = new THREE5.Color(10985568);
    const forest = new THREE5.Color(3034407);
    const forest2 = new THREE5.Color(4022060);
    const gravel = new THREE5.Color(12757894);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = CIRCUIT_CENTER.x + warp(i / SEG * 2 - 1);
        const z = CIRCUIT_CENTER.z + warp(j / SEG * 2 - 1);
        const k = j * n + i;
        const h = heightAt(x, z);
        pos[k * 3] = x;
        pos[k * 3 + 1] = h;
        pos[k * 3 + 2] = z;
        uv[k * 2] = x / 3;
        uv[k * 2 + 1] = z / 3;
        const r = Math.hypot(x - CIRCUIT_CENTER.x, z - CIRCUIT_CENTER.z);
        const nz = fbm(x * 0.02, z * 0.02, 3);
        c.copy(grassA).lerp(grassB, nz);
        c.lerp(dry, smoothstep(0.62, 0.8, fbm(x * 8e-3 + 5, z * 8e-3, 3)) * 0.5);
        if (track.projectNear(x, z, proj, 3)) {
          const a = Math.abs(proj.lateral);
          const wall = proj.lateral > 0 ? proj.wallL : proj.wallR;
          if (a < wall + 1) {
            const stripe = Math.floor(proj.s / 6) % 2 === 0;
            c.copy(stripe ? lawnA : lawnB).lerp(grassA, nz * 0.25);
            const outside = Math.sign(proj.lateral) === -Math.sign(proj.curvature);
            if (outside && Math.abs(proj.curvature) > 1 / 32 && a > proj.halfWidth + 2.2 && a < wall - 0.6) {
              c.copy(gravel).multiplyScalar(0.9 + nz * 0.2);
            }
          }
        }
        const f = smoothstep(200, 420, r);
        if (f > 0) {
          const fc = forest.clone().lerp(forest2, fbm(x * 0.01, z * 0.01, 3));
          c.lerp(fc, f);
        }
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
      }
    }
    const idx = [];
    for (let j = 0; j < SEG; j++)
      for (let i = 0; i < SEG; i++) {
        const a = j * n + i;
        const b = a + 1;
        const cc = a + n;
        const d = cc + 1;
        idx.push(a, cc, b, b, cc, d);
      }
    const g = new THREE5.BufferGeometry();
    g.setAttribute("position", new THREE5.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE5.BufferAttribute(col, 3));
    g.setAttribute("uv", new THREE5.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat = new THREE5.MeshStandardMaterial({ vertexColors: true, map: grassDetail(), roughness: 0.95, metalness: 0 });
    const mesh = new THREE5.Mesh(g, mat);
    mesh.receiveShadow = true;
    mesh.name = "terrain";
    return mesh;
  }
  function buildBarriers(track, group, quality) {
    const sideTex = (() => {
      const cnv = document.createElement("canvas");
      cnv.width = 16;
      cnv.height = 64;
      const ctx = cnv.getContext("2d");
      ctx.fillStyle = "#d8d8d8";
      ctx.fillRect(0, 0, 16, 64);
      for (let k = 0; k < 3; k++) {
        const y = k * 21.33;
        const g = ctx.createLinearGradient(0, y, 0, y + 21.33);
        g.addColorStop(0, "#6a6a6a");
        g.addColorStop(0.18, "#d8d8d8");
        g.addColorStop(0.82, "#cfcfcf");
        g.addColorStop(1, "#5a5a5a");
        ctx.fillStyle = g;
        ctx.fillRect(0, y, 16, 21.33);
      }
      const t = new THREE5.CanvasTexture(cnv);
      t.colorSpace = THREE5.SRGBColorSpace;
      return t;
    })();
    const topTex = (() => {
      const cnv = document.createElement("canvas");
      cnv.width = cnv.height = 64;
      const ctx = cnv.getContext("2d");
      ctx.fillStyle = "#111";
      ctx.fillRect(0, 0, 64, 64);
      ctx.fillStyle = "#d0d0d0";
      ctx.beginPath();
      ctx.arc(32, 32, 32, 0, Math.PI * 2);
      ctx.arc(32, 32, 17, 0, Math.PI * 2, true);
      ctx.fill();
      const t = new THREE5.CanvasTexture(cnv);
      t.colorSpace = THREE5.SRGBColorSpace;
      return t;
    })();
    const stackGeo = new THREE5.CylinderGeometry(0.3, 0.3, 0.64, quality === "low" ? 8 : 12, 1);
    stackGeo.translate(0, 0.32, 0);
    stackGeo.groups = stackGeo.groups.filter((gr) => gr.materialIndex !== 2);
    const mats = [new THREE5.MeshStandardMaterial({ map: sideTex, roughness: 0.9 }), new THREE5.MeshStandardMaterial({ map: topTex, roughness: 0.9 })];
    const tyres = [];
    const rand = rng(42);
    for (const side of [1, -1]) {
      const pts = wallPath(track, side, 0.32, 0.6, (i) => (side > 0 ? track.wallTypeL[i] : track.wallTypeR[i]) === 0);
      pts.forEach((p, n) => {
        const curvy = Math.abs(track.curv[p.i]) > 1 / 45;
        let c = 1907999;
        if (curvy && Math.floor(n / 2) % 4 === 0) c = n % 2 ? 15921906 : 13703716;
        tyres.push({ x: p.x, y: p.y, z: p.z, c });
        if (curvy && rand() < 0.9) {
          const hx = Math.cos(p.heading) * side;
          const hz = -Math.sin(p.heading) * side;
          tyres.push({ x: p.x + hx * 0.6, y: p.y, z: p.z + hz * 0.6, c: 1907999 });
        }
      });
    }
    const stacks = tyres.map((t) => ({
      matrix: new THREE5.Matrix4().makeRotationY(rand() * Math.PI).setPosition(t.x, t.y - 0.05, t.z),
      color: new THREE5.Color(t.c)
    }));
    for (const inst of chunkedInstances(stackGeo, mats, stacks, 60, "tyres")) {
      inst.castShadow = true;
      inst.receiveShadow = true;
      group.add(inst);
    }
    const m = new THREE5.Matrix4();
    const adTex = (() => {
      const cnv = document.createElement("canvas");
      cnv.width = 2048;
      cnv.height = 128;
      const ctx = cnv.getContext("2d");
      const ads = [
        ["CLAUDE OPUS 5.5", "#1a1a1d", "#f1ece3"],
        ["GR KART", "#e0001b", "#ffffff"],
        ["SAKURA KART CIRCUIT", "#ffffff", "#111111"],
        ["215cc \xB7 4-STROKE", "#111111", "#e0001b"]
      ];
      ads.forEach(([t2, bg, fg], k) => {
        ctx.fillStyle = bg;
        ctx.fillRect(k * 512, 0, 512, 128);
        ctx.fillStyle = fg;
        ctx.font = 'italic 900 58px "Titillium Web", Arial, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(t2, k * 512 + 256, 68, 480);
      });
      const t = new THREE5.CanvasTexture(cnv);
      t.colorSpace = THREE5.SRGBColorSpace;
      t.wrapS = THREE5.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    })();
    const concreteMat = new THREE5.MeshStandardMaterial({ color: 12434099, roughness: 0.9 });
    const adMat = new THREE5.MeshStandardMaterial({ map: adTex, roughness: 0.6 });
    const fenceMat = new THREE5.MeshStandardMaterial({
      map: fence(),
      alphaTest: 0.5,
      side: THREE5.DoubleSide,
      metalness: 0.6,
      roughness: 0.5,
      transparent: false
    });
    const postGeo = new THREE5.CylinderGeometry(0.05, 0.05, 3.2, 6);
    postGeo.translate(0, 1.6, 0);
    const posts = [];
    for (const side of [1, -1]) {
      let run = [];
      const flush = () => {
        if (run.length > 3) buildWallRun(track, run, side, concreteMat, adMat, fenceMat, group, posts);
        run = [];
      };
      for (let i = 0; i < track.N; i++) {
        const t = side > 0 ? track.wallTypeL[i] : track.wallTypeR[i];
        if (t === 1) run.push(i);
        else flush();
      }
      flush();
    }
    const postMesh = new THREE5.InstancedMesh(postGeo, new THREE5.MeshStandardMaterial({ color: 7830400, metalness: 0.7, roughness: 0.4 }), posts.length);
    posts.forEach((p, k) => postMesh.setMatrixAt(k, m.makeTranslation(p.x, p.y, p.z)));
    postMesh.castShadow = true;
    group.add(postMesh);
  }
  function buildWallRun(track, run, side, concreteMat, adMat, fenceMat, group, posts) {
    const wallPos = [];
    const adPos = [];
    const adUv = [];
    const fencePos = [];
    const fenceUv = [];
    let dist = 0;
    let lastPost = -10;
    const T = 0.3;
    const H = 0.95;
    const wallIdx = [];
    const quadIdx = (arr, base) => arr.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    const adIdx = [];
    const fenceIdx = [];
    let prev = null;
    run.forEach((i) => {
      const w = (side > 0 ? track.wallL[i] : track.wallR[i]) + 0.05;
      const nx = track.nx[i] * side;
      const nz = track.nz[i] * side;
      const x = track.px[i] + nx * w;
      const z = track.pz[i] + nz * w;
      const y = track.py[i] - 0.1;
      const cur = new THREE5.Vector3(x, y, z);
      if (prev) dist += cur.distanceTo(prev);
      prev = cur;
      const base = wallPos.length / 3;
      wallPos.push(x, y, z, x, y + H, z, x + nx * T, y + H, z + nz * T, x + nx * T, y, z + nz * T);
      if (base > 0) {
        const p = base - 4;
        for (let k = 0; k < 3; k++) {
          const a = p + k;
          const b = p + k + 1;
          const c = base + k;
          const d = base + k + 1;
          wallIdx.push(a, b, c, b, d, c);
        }
      }
      const ab = adPos.length / 3;
      adPos.push(x - nx * 0.01, y + 0.12, z - nz * 0.01, x - nx * 0.01, y + H - 0.08, z - nz * 0.01);
      adUv.push(side * dist / 32, 0, side * dist / 32, 1);
      if (ab > 0) quadIdx(adIdx, ab - 2);
      const fb = fencePos.length / 3;
      fencePos.push(x + nx * 0.15, y + H, z + nz * 0.15, x + nx * 0.15, y + H + 2.3, z + nz * 0.15);
      fenceUv.push(dist / 0.9, 0, dist / 0.9, 2.3 / 0.9);
      if (fb > 0) quadIdx(fenceIdx, fb - 2);
      if (dist - lastPost > 4) {
        posts.push(new THREE5.Vector3(x + nx * 0.15, y, z + nz * 0.15));
        lastPost = dist;
      }
    });
    const mk = (pos, idx, mat, uv) => {
      const g = new THREE5.BufferGeometry();
      g.setAttribute("position", new THREE5.Float32BufferAttribute(pos, 3));
      if (uv) g.setAttribute("uv", new THREE5.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new THREE5.Mesh(g, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return m;
    };
    const wallMat = concreteMat.clone();
    wallMat.side = THREE5.DoubleSide;
    mk(wallPos, wallIdx, wallMat);
    const adMatDS = adMat.clone();
    adMatDS.side = THREE5.DoubleSide;
    adMatDS.polygonOffset = true;
    adMatDS.polygonOffsetFactor = -1;
    mk(adPos, adIdx, adMatDS, adUv);
    const f = mk(fencePos, fenceIdx, fenceMat, fenceUv);
    f.castShadow = false;
  }

  // pixel-racing/src/track/scenery.ts
  var THREE7 = __toESM(require_three(), 1);

  // ../../../../../tmp/three/examples/jsm/utils/BufferGeometryUtils.js
  var import_three = __toESM(require_three(), 1);
  function mergeGeometries(geometries, useGroups = false) {
    const isIndexed = geometries[0].index !== null;
    const attributesUsed = new Set(Object.keys(geometries[0].attributes));
    const morphAttributesUsed = new Set(Object.keys(geometries[0].morphAttributes));
    const attributes = {};
    const morphAttributes = {};
    const morphTargetsRelative = geometries[0].morphTargetsRelative;
    const mergedGeometry = new import_three.BufferGeometry();
    let offset = 0;
    for (let i = 0; i < geometries.length; ++i) {
      const geometry = geometries[i];
      let attributesCount = 0;
      if (isIndexed !== (geometry.index !== null)) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.");
        return null;
      }
      for (const name in geometry.attributes) {
        if (!attributesUsed.has(name)) {
          console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + '. All geometries must have compatible attributes; make sure "' + name + '" attribute exists among all geometries, or in none of them.');
          return null;
        }
        if (attributes[name] === void 0) attributes[name] = [];
        attributes[name].push(geometry.attributes[name]);
        attributesCount++;
      }
      if (attributesCount !== attributesUsed.size) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ". Make sure all geometries have the same number of attributes.");
        return null;
      }
      if (morphTargetsRelative !== geometry.morphTargetsRelative) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ". .morphTargetsRelative must be consistent throughout all geometries.");
        return null;
      }
      for (const name in geometry.morphAttributes) {
        if (!morphAttributesUsed.has(name)) {
          console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ".  .morphAttributes must be consistent throughout all geometries.");
          return null;
        }
        if (morphAttributes[name] === void 0) morphAttributes[name] = [];
        morphAttributes[name].push(geometry.morphAttributes[name]);
      }
      if (useGroups) {
        let count;
        if (isIndexed) {
          count = geometry.index.count;
        } else if (geometry.attributes.position !== void 0) {
          count = geometry.attributes.position.count;
        } else {
          console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " + i + ". The geometry must have either an index or a position attribute");
          return null;
        }
        mergedGeometry.addGroup(offset, count, i);
        offset += count;
      }
    }
    if (isIndexed) {
      let indexOffset = 0;
      const mergedIndex = [];
      for (let i = 0; i < geometries.length; ++i) {
        const index = geometries[i].index;
        for (let j = 0; j < index.count; ++j) {
          mergedIndex.push(index.getX(j) + indexOffset);
        }
        indexOffset += geometries[i].attributes.position.count;
      }
      mergedGeometry.setIndex(mergedIndex);
    }
    for (const name in attributes) {
      const mergedAttribute = mergeAttributes(attributes[name]);
      if (!mergedAttribute) {
        console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + name + " attribute.");
        return null;
      }
      mergedGeometry.setAttribute(name, mergedAttribute);
    }
    for (const name in morphAttributes) {
      const numMorphTargets = morphAttributes[name][0].length;
      if (numMorphTargets === 0) continue;
      mergedGeometry.morphAttributes = mergedGeometry.morphAttributes || {};
      mergedGeometry.morphAttributes[name] = [];
      for (let i = 0; i < numMorphTargets; ++i) {
        const morphAttributesToMerge = [];
        for (let j = 0; j < morphAttributes[name].length; ++j) {
          morphAttributesToMerge.push(morphAttributes[name][j][i]);
        }
        const mergedMorphAttribute = mergeAttributes(morphAttributesToMerge);
        if (!mergedMorphAttribute) {
          console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " + name + " morphAttribute.");
          return null;
        }
        mergedGeometry.morphAttributes[name].push(mergedMorphAttribute);
      }
    }
    return mergedGeometry;
  }
  function mergeAttributes(attributes) {
    let TypedArray;
    let itemSize;
    let normalized;
    let gpuType = -1;
    let arrayLength = 0;
    for (let i = 0; i < attributes.length; ++i) {
      const attribute = attributes[i];
      if (TypedArray === void 0) TypedArray = attribute.array.constructor;
      if (TypedArray !== attribute.array.constructor) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.");
        return null;
      }
      if (itemSize === void 0) itemSize = attribute.itemSize;
      if (itemSize !== attribute.itemSize) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.");
        return null;
      }
      if (normalized === void 0) normalized = attribute.normalized;
      if (normalized !== attribute.normalized) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.");
        return null;
      }
      if (gpuType === -1) gpuType = attribute.gpuType;
      if (gpuType !== attribute.gpuType) {
        console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.");
        return null;
      }
      arrayLength += attribute.count * itemSize;
    }
    const array = new TypedArray(arrayLength);
    const result = new import_three.BufferAttribute(array, itemSize, normalized);
    let offset = 0;
    for (let i = 0; i < attributes.length; ++i) {
      const attribute = attributes[i];
      if (attribute.isInterleavedBufferAttribute) {
        const tupleOffset = offset / itemSize;
        for (let j = 0, l = attribute.count; j < l; j++) {
          for (let c = 0; c < itemSize; c++) {
            const value = attribute.getComponent(j, c);
            result.setComponent(j + tupleOffset, c, value);
          }
        }
      } else {
        array.set(attribute.array, offset);
      }
      offset += attribute.count * itemSize;
    }
    if (gpuType !== void 0) {
      result.gpuType = gpuType;
    }
    return result;
  }

  // pixel-racing/src/render/loft.ts
  var THREE6 = __toESM(require_three(), 1);
  function nonIndexed(g) {
    return g.index ? g.toNonIndexed() : g;
  }
  function superellipse(a, b, n, segments, start = 0, end = Math.PI * 2) {
    const pts = [];
    const closed = Math.abs(end - start - Math.PI * 2) < 1e-6;
    const count = closed ? segments : segments + 1;
    for (let i = 0; i < count; i++) {
      const t = start + (end - start) * i / segments;
      const c = Math.cos(t);
      const s = Math.sin(t);
      pts.push(
        new THREE6.Vector2(
          a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n),
          b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)
        )
      );
    }
    return pts;
  }
  function interpolateRings(keys, steps) {
    if (keys.length < 2) return keys;
    const n = keys[0].length;
    const curves = [];
    for (let j = 0; j < n; j++) {
      curves.push(new THREE6.CatmullRomCurve3(keys.map((r) => r[j]), false, "catmullrom", 0.5));
    }
    const total = (keys.length - 1) * steps;
    const out = [];
    for (let i = 0; i <= total; i++) {
      const t = i / total;
      out.push(curves.map((c) => c.getPoint(t)));
    }
    return out;
  }
  function loftRings(rings, opts = {}) {
    const closedRing = opts.closedRing ?? true;
    const nR = rings.length;
    const nP = rings[0].length;
    const positions = [];
    const uvs = [];
    const colors = [];
    const indices = [];
    const cols = closedRing ? nP + 1 : nP;
    const useColor = !!opts.colorFn;
    const white = new THREE6.Color(1, 1, 1);
    for (let i = 0; i < nR; i++) {
      for (let j = 0; j < cols; j++) {
        const p = rings[i][j % nP];
        positions.push(p.x, p.y, p.z);
        uvs.push(j / (cols - 1), i / (nR - 1));
        if (useColor) {
          const c = opts.colorFn(i, j % nP, p) ?? white;
          colors.push(c.r, c.g, c.b);
        }
      }
    }
    for (let i = 0; i < nR - 1; i++) {
      for (let j = 0; j < cols - 1; j++) {
        const a = i * cols + j;
        const b = a + 1;
        const c = a + cols;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE6.BufferGeometry();
    geo.setAttribute("position", new THREE6.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE6.Float32BufferAttribute(uvs, 2));
    if (useColor) geo.setAttribute("color", new THREE6.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const centroids = rings.map((r) => r.reduce((acc, p) => acc.add(p), new THREE6.Vector3()).divideScalar(r.length));
    const nAttr = geo.getAttribute("normal");
    let score = 0;
    const tmp = new THREE6.Vector3();
    for (let i = 0; i < nR; i++) {
      for (let j = 0; j < cols; j++) {
        const k = i * cols + j;
        tmp.fromArray(positions, k * 3).sub(centroids[i]);
        score += tmp.x * nAttr.getX(k) + tmp.y * nAttr.getY(k) + tmp.z * nAttr.getZ(k);
      }
    }
    if (score < 0) {
      for (let k = 0; k < indices.length; k += 3) {
        const t = indices[k + 1];
        indices[k + 1] = indices[k + 2];
        indices[k + 2] = t;
      }
      geo.setIndex(indices);
      geo.computeVertexNormals();
    }
    fixSeamNormals(geo, nR, cols, closedRing);
    const parts = [geo];
    if (opts.capStart) {
      const out = centroids[0].clone().sub(centroids[Math.min(1, nR - 1)]);
      parts.push(capRing(rings[0], out, useColor ? opts.colorFn(0, 0, rings[0][0]) : null));
    }
    if (opts.capEnd) {
      const out = centroids[nR - 1].clone().sub(centroids[Math.max(0, nR - 2)]);
      parts.push(capRing(rings[nR - 1], out, useColor ? opts.colorFn(nR - 1, 0, rings[nR - 1][0]) : null));
    }
    if (parts.length === 1) return geo;
    return mergeSimple(parts, useColor);
  }
  function fixSeamNormals(geo, nR, cols, closedRing) {
    if (!closedRing) return;
    const n = geo.getAttribute("normal");
    for (let i = 0; i < nR; i++) {
      const a = i * cols;
      const b = i * cols + cols - 1;
      const x = n.getX(a) + n.getX(b);
      const y = n.getY(a) + n.getY(b);
      const z = n.getZ(a) + n.getZ(b);
      const l = Math.hypot(x, y, z) || 1;
      n.setXYZ(a, x / l, y / l, z / l);
      n.setXYZ(b, x / l, y / l, z / l);
    }
  }
  function capRing(ring, outward, color) {
    const center = new THREE6.Vector3();
    ring.forEach((p) => center.add(p));
    center.divideScalar(ring.length);
    const positions = [center.x, center.y, center.z];
    ring.forEach((p) => positions.push(p.x, p.y, p.z));
    const acc = new THREE6.Vector3();
    const e1 = new THREE6.Vector3();
    const e2 = new THREE6.Vector3();
    for (let j = 0; j < ring.length; j++) {
      e1.copy(ring[j]).sub(center);
      e2.copy(ring[(j + 1) % ring.length]).sub(center);
      acc.add(e1.cross(e2));
    }
    const flip = acc.dot(outward) < 0;
    const idx = [];
    for (let j = 0; j < ring.length; j++) {
      const a = 1 + j;
      const b = 1 + (j + 1) % ring.length;
      if (flip) idx.push(0, b, a);
      else idx.push(0, a, b);
    }
    const g = new THREE6.BufferGeometry();
    g.setAttribute("position", new THREE6.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new THREE6.Float32BufferAttribute(new Array((ring.length + 1) * 2).fill(0.5), 2));
    if (color) {
      const cols = [];
      for (let i = 0; i <= ring.length; i++) cols.push(color.r, color.g, color.b);
      g.setAttribute("color", new THREE6.Float32BufferAttribute(cols, 3));
    }
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function mergeSimple(parts, withColor) {
    const positions = [];
    const normals = [];
    const uvs = [];
    const colors = [];
    const indices = [];
    let offset = 0;
    for (const g of parts) {
      const p = g.getAttribute("position");
      const n = g.getAttribute("normal");
      const uv = g.getAttribute("uv");
      const c = g.getAttribute("color");
      for (let i = 0; i < p.count; i++) {
        positions.push(p.getX(i), p.getY(i), p.getZ(i));
        normals.push(n.getX(i), n.getY(i), n.getZ(i));
        uvs.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
        if (withColor) colors.push(c ? c.getX(i) : 1, c ? c.getY(i) : 1, c ? c.getZ(i) : 1);
      }
      const idx = g.getIndex();
      if (idx) for (let i = 0; i < idx.count; i++) indices.push(idx.getX(i) + offset);
      else for (let i = 0; i < p.count; i++) indices.push(i + offset);
      offset += p.count;
    }
    const out = new THREE6.BufferGeometry();
    out.setAttribute("position", new THREE6.Float32BufferAttribute(positions, 3));
    out.setAttribute("normal", new THREE6.Float32BufferAttribute(normals, 3));
    out.setAttribute("uv", new THREE6.Float32BufferAttribute(uvs, 2));
    if (withColor) out.setAttribute("color", new THREE6.Float32BufferAttribute(colors, 3));
    out.setIndex(indices);
    return out;
  }
  function sweep(path, profile, upHint = new THREE6.Vector3(0, 1, 0), opts = {}) {
    const rings = [];
    const n = path.length;
    const closedPath = !!opts.closedPath;
    for (let i = 0; i < n; i++) {
      const prev = path[closedPath ? (i - 1 + n) % n : Math.max(0, i - 1)];
      const next = path[closedPath ? (i + 1) % n : Math.min(n - 1, i + 1)];
      const t = next.clone().sub(prev).normalize();
      const side = new THREE6.Vector3().crossVectors(upHint, t).normalize();
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      const up = new THREE6.Vector3().crossVectors(t, side).normalize();
      rings.push(profile.map((p) => path[i].clone().addScaledVector(side, p.x).addScaledVector(up, p.y)));
    }
    if (closedPath) rings.push(rings[0].map((p) => p.clone()));
    return loftRings(rings, opts);
  }
  function polarRing(inner, outer, segments = 64) {
    const positions = [];
    const uvs = [];
    const idx = [];
    for (let i = 0; i <= segments; i++) {
      const a = i / segments * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      positions.push(c * inner, s * inner, 0, c * outer, s * outer, 0);
      uvs.push(i / segments, 0, i / segments, 1);
    }
    for (let i = 0; i < segments; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const g = new THREE6.BufferGeometry();
    g.setAttribute("position", new THREE6.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new THREE6.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function tube(points, radius, radial = 8, closed = false, tension = 0.5) {
    const curve = new THREE6.CatmullRomCurve3(points, closed, "catmullrom", tension);
    const len = curve.getLength();
    return new THREE6.TubeGeometry(curve, Math.max(4, Math.ceil(len / 0.03)), radius, radial, closed);
  }
  var v3 = (x, y, z) => new THREE6.Vector3(x, y, z);

  // pixel-racing/src/track/scenery.ts
  var GRANDSTAND = { x0: -52, x1: 48, z: 96.5 };
  var FOREST_CELL = 180;
  var PIT = { x: -18, z: 53, w: 74, d: 11 };
  var sharedUniforms = { uTime: { value: 0 }, uExcite: { value: 0 } };
  function windify(mat, strength = 0.06) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = sharedUniforms.uTime;
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;").replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 ip = vec3(0.0);
        #endif
        float h = max(0.0, transformed.y - 1.0);
        float sw = sin(uTime * 1.4 + ip.x * 0.07 + ip.z * 0.05) + 0.4 * sin(uTime * 3.1 + ip.z * 0.2);
        transformed.x += sw * ${strength.toFixed(3)} * h;
        transformed.z += sw * ${(strength * 0.6).toFixed(3)} * h;`
      );
    };
    return mat;
  }
  function buildScenery(track, heightAt, quality) {
    const group = new THREE7.Group();
    group.name = "scenery";
    const rand = rng(2026);
    const exclusions = [];
    {
      const rows = 11;
      const depth = 0.9;
      const rise = 0.46;
      const shape = new THREE7.Shape();
      shape.moveTo(0, -1.5);
      let sy = 0.9;
      shape.lineTo(0, sy);
      for (let r = 0; r < rows; r++) {
        shape.lineTo((r + 1) * depth, sy);
        if (r < rows - 1) {
          sy += rise;
          shape.lineTo((r + 1) * depth, sy);
        }
      }
      const top = sy;
      shape.lineTo(rows * depth, top + 2.4);
      shape.lineTo(rows * depth + 0.4, top + 2.4);
      shape.lineTo(rows * depth + 0.4, -1.5);
      shape.closePath();
      const len = GRANDSTAND.x1 - GRANDSTAND.x0;
      const geo = new THREE7.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
      geo.rotateY(-Math.PI / 2);
      const baseY = heightAt((GRANDSTAND.x0 + GRANDSTAND.x1) / 2, GRANDSTAND.z + 4);
      const stand = new THREE7.Mesh(geo, new THREE7.MeshStandardMaterial({ color: 12170926, roughness: 0.85 }));
      stand.position.set(GRANDSTAND.x1, baseY, GRANDSTAND.z);
      stand.castShadow = true;
      stand.receiveShadow = true;
      group.add(stand);
      const seatGeos = [];
      for (let r = 0; r < rows; r++) {
        const g = new THREE7.BoxGeometry(len - 1, 0.12, 0.36);
        g.translate((GRANDSTAND.x0 + GRANDSTAND.x1) / 2, baseY + 0.96 + r * rise, GRANDSTAND.z + r * depth + 0.55);
        seatGeos.push(g);
      }
      const seats = new THREE7.Mesh(mergeGeometries(seatGeos), new THREE7.MeshStandardMaterial({ color: 13112350, roughness: 0.6 }));
      seats.receiveShadow = true;
      group.add(seats);
      const roofY = baseY + top + 5.2;
      const roof = new THREE7.Mesh(new THREE7.BoxGeometry(len + 2, 0.35, rows * depth + 3), new THREE7.MeshStandardMaterial({ color: 10132899, roughness: 0.7, metalness: 0.3 }));
      roof.position.set((GRANDSTAND.x0 + GRANDSTAND.x1) / 2, roofY, GRANDSTAND.z + rows * depth / 2 + 0.2);
      roof.rotation.x = -0.06;
      roof.castShadow = true;
      group.add(roof);
      const fascia = new THREE7.Mesh(
        new THREE7.PlaneGeometry(len + 2, 1.4),
        new THREE7.MeshStandardMaterial({ map: banner("SAKURA KART CIRCUIT  \xB7  GR KART  \xB7  CLAUDE OPUS 5.5", "#e0001b", "#fff", "#111", 4096, 128), roughness: 0.5 })
      );
      fascia.position.set((GRANDSTAND.x0 + GRANDSTAND.x1) / 2, roofY - 0.3, GRANDSTAND.z - 1.35);
      fascia.rotation.y = Math.PI;
      group.add(fascia);
      const colGeo = new THREE7.CylinderGeometry(0.16, 0.16, roofY - baseY, 8);
      const colMat = new THREE7.MeshStandardMaterial({ color: 3356219, metalness: 0.6, roughness: 0.4 });
      for (let x = GRANDSTAND.x0 + 2; x <= GRANDSTAND.x1 - 2; x += 12) {
        const c2 = new THREE7.Mesh(colGeo, colMat);
        c2.position.set(x, (roofY + baseY) / 2, GRANDSTAND.z + rows * depth + 0.2);
        c2.castShadow = true;
        group.add(c2);
      }
      exclusions.push({ x0: GRANDSTAND.x0 - 4, x1: GRANDSTAND.x1 + 4, z0: GRANDSTAND.z - 3, z1: GRANDSTAND.z + rows * depth + 6 });
      const body = new THREE7.CapsuleGeometry(0.19, 0.42, 2, 6);
      body.translate(0, 0.4, 0);
      const head = new THREE7.SphereGeometry(0.12, 8, 6);
      head.translate(0, 0.95, 0);
      const skin = new THREE7.Color(15319707);
      const hc = new Float32Array(head.getAttribute("position").count * 3);
      for (let i = 0; i < hc.length; i += 3) {
        hc[i] = skin.r;
        hc[i + 1] = skin.g;
        hc[i + 2] = skin.b;
      }
      head.setAttribute("color", new THREE7.BufferAttribute(hc, 3));
      const bc = new Float32Array(body.getAttribute("position").count * 3).fill(1);
      body.setAttribute("color", new THREE7.BufferAttribute(bc, 3));
      const person = mergeGeometries([nonIndexed(body), nonIndexed(head)]);
      const crowdMat = new THREE7.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
      crowdMat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = sharedUniforms.uTime;
        shader.uniforms.uExcite = sharedUniforms.uExcite;
        shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;\nuniform float uExcite;").replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          float hsh = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453);
          float jump = max(0.0, sin(uTime * (4.0 + hsh * 5.0) + hsh * 6.28));
          transformed.y += jump * (0.03 + uExcite * 0.28);
          transformed.x += sin(uTime * 1.3 + hsh * 20.0) * 0.03;`
        );
      };
      const perRow = quality === "low" ? 40 : quality === "medium" ? 70 : 95;
      const count = perRow * rows;
      const crowd = new THREE7.InstancedMesh(person, crowdMat, count);
      const palette = [14680091, 16777215, 1710618, 3042303, 16761856, 1291115, 16738816, 10173695, 15921906, 14680091];
      const m = new THREE7.Matrix4();
      const c = new THREE7.Color();
      let k = 0;
      for (let r = 0; r < rows; r++) {
        for (let i = 0; i < perRow; i++) {
          if (rand() < 0.14) continue;
          const x = GRANDSTAND.x0 + 1.2 + (len - 2.4) * (i + rand() * 0.6) / perRow;
          const y = baseY + 0.9 + r * rise;
          const z = GRANDSTAND.z + r * depth + 0.62;
          const s = 0.9 + rand() * 0.2;
          m.makeRotationY(Math.PI + (rand() - 0.5) * 0.6);
          m.scale(new THREE7.Vector3(s, s, s));
          m.setPosition(x, y, z);
          crowd.setMatrixAt(k, m);
          crowd.setColorAt(k, c.setHex(palette[Math.floor(rand() * palette.length)]).multiplyScalar(0.75 + rand() * 0.3));
          k++;
        }
      }
      crowd.count = k;
      crowd.castShadow = quality !== "low";
      crowd.receiveShadow = true;
      group.add(crowd);
    }
    {
      const baseY = heightAt(PIT.x, PIT.z + 4);
      const facade = makeFacadeTexture();
      const mats = [
        new THREE7.MeshStandardMaterial({ color: 15263457, roughness: 0.7 }),
        new THREE7.MeshStandardMaterial({ color: 15263457, roughness: 0.7 }),
        new THREE7.MeshStandardMaterial({ color: 2763824, roughness: 0.6 }),
        new THREE7.MeshStandardMaterial({ color: 15263457, roughness: 0.7 }),
        new THREE7.MeshStandardMaterial({ map: facade, roughness: 0.25, metalness: 0.35 }),
        new THREE7.MeshStandardMaterial({ color: 14210768, roughness: 0.7 })
      ];
      const bld = new THREE7.Mesh(new THREE7.BoxGeometry(PIT.w, 7.5, PIT.d), mats);
      bld.position.set(PIT.x, baseY + 3.75 - 0.5, PIT.z);
      bld.castShadow = true;
      bld.receiveShadow = true;
      group.add(bld);
      const roof = new THREE7.Mesh(new THREE7.BoxGeometry(PIT.w + 3, 0.4, PIT.d + 5), new THREE7.MeshStandardMaterial({ color: 1710878, roughness: 0.5 }));
      roof.position.set(PIT.x, baseY + 7.3, PIT.z + 2);
      roof.castShadow = true;
      group.add(roof);
      const sign = new THREE7.Mesh(
        new THREE7.PlaneGeometry(26, 2.6),
        new THREE7.MeshStandardMaterial({ map: banner("GR KART", "#e0001b", "#ffffff", "#111", 1024, 128), roughness: 0.4, emissive: 16777215, emissiveIntensity: 0.08, emissiveMap: banner("GR KART", "#e0001b", "#ffffff", "#111", 1024, 128) })
      );
      sign.position.set(PIT.x - 18, baseY + 9.1, PIT.z + 2.2);
      group.add(sign);
      const sign2 = new THREE7.Mesh(new THREE7.PlaneGeometry(30, 2.6), new THREE7.MeshStandardMaterial({ map: banner("SAKURA KART CIRCUIT", "#111", "#ffffff", "#e0001b", 1024, 96), roughness: 0.4 }));
      sign2.position.set(PIT.x + 16, baseY + 9.1, PIT.z + 2.2);
      group.add(sign2);
      const signBack = new THREE7.Mesh(new THREE7.BoxGeometry(60, 2.8, 0.3), new THREE7.MeshStandardMaterial({ color: 1118481 }));
      signBack.position.set(PIT.x - 1, baseY + 9.1, PIT.z + 2);
      group.add(signBack);
      const tower = new THREE7.Mesh(new THREE7.BoxGeometry(7, 15, 7), mats[0]);
      tower.position.set(PIT.x - PIT.w / 2 - 2, baseY + 7, PIT.z);
      tower.castShadow = true;
      group.add(tower);
      const glass = new THREE7.Mesh(new THREE7.BoxGeometry(7.6, 3, 7.6), new THREE7.MeshStandardMaterial({ color: 1780796, metalness: 0.9, roughness: 0.08 }));
      glass.position.set(PIT.x - PIT.w / 2 - 2, baseY + 13.2, PIT.z);
      group.add(glass);
      exclusions.push({ x0: PIT.x - PIT.w / 2 - 8, x1: PIT.x + PIT.w / 2 + 4, z0: PIT.z - PIT.d / 2 - 16, z1: PIT.z + PIT.d / 2 + 5 });
      const tentColors = [14680091, 16777215, 1402367, 16761856, 1291115, 2236962];
      for (let i = 0; i < 7; i++) {
        const x = PIT.x - 30 + i * 9.5;
        const z = PIT.z - 13;
        const y = heightAt(x, z);
        const tg = new THREE7.Group();
        tg.position.set(x, y, z);
        const top = new THREE7.Mesh(new THREE7.ConeGeometry(3.4, 1.6, 4, 1), new THREE7.MeshStandardMaterial({ color: tentColors[i % tentColors.length], roughness: 0.7 }));
        top.rotation.y = Math.PI / 4;
        top.position.y = 3.2;
        top.castShadow = true;
        tg.add(top);
        for (const [lx, lz] of [
          [-2.3, -2.3],
          [2.3, -2.3],
          [-2.3, 2.3],
          [2.3, 2.3]
        ]) {
          const leg = new THREE7.Mesh(new THREE7.CylinderGeometry(0.05, 0.05, 2.5, 5), new THREE7.MeshStandardMaterial({ color: 10066329 }));
          leg.position.set(lx, 1.25, lz);
          tg.add(leg);
        }
        group.add(tg);
      }
      for (let i = 0; i < 5; i++) {
        const x = PIT.x - 26 + i * 12 + rand() * 3;
        const z = PIT.z - 22 - rand() * 4;
        const van = new THREE7.Mesh(new THREE7.BoxGeometry(1.8, 1.9, 4.7), new THREE7.MeshStandardMaterial({ color: [16777215, 14211288, 2236962, 9048086][i % 4], roughness: 0.35, metalness: 0.4 }));
        van.position.set(x, heightAt(x, z) + 1.1, z);
        van.rotation.y = (rand() - 0.5) * 0.3;
        van.castShadow = true;
        group.add(van);
      }
    }
    {
      const flagMat = (tex) => {
        const mat = new THREE7.MeshStandardMaterial({ map: tex, side: THREE7.DoubleSide, roughness: 0.7 });
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uTime = sharedUniforms.uTime;
          shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTime;").replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            float fx = (position.x + 0.9);
            transformed.z += sin(fx * 3.2 - uTime * 7.0 + modelMatrix[3][0]) * 0.13 * fx;
            transformed.y += sin(fx * 2.1 - uTime * 5.0) * 0.04 * fx;`
          );
        };
        return mat;
      };
      const texes = [
        checker(6, 4),
        banner("GR", "#e0001b", "#fff", "#111", 256, 160),
        banner("OPUS 5.5", "#1a1a1d", "#f1ece3", "#d97757", 512, 320),
        banner("\u685C", "#ffffff", "#e0001b", void 0, 256, 160)
      ];
      const poleGeo = new THREE7.CylinderGeometry(0.05, 0.06, 7, 6);
      const poleMat = new THREE7.MeshStandardMaterial({ color: 13619151, metalness: 0.8, roughness: 0.3 });
      for (let i = 0; i < 8; i++) {
        const x = -30 + i * 9;
        const z = 92.5;
        const y = heightAt(x, z + 2);
        const pole = new THREE7.Mesh(poleGeo, poleMat);
        pole.position.set(x, y + 3.5, z + 1.2);
        group.add(pole);
        const fg = new THREE7.PlaneGeometry(1.8, 1.1, 14, 6);
        const f = new THREE7.Mesh(fg, flagMat(texes[i % texes.length]));
        f.position.set(x - 0.9, y + 6.3, z + 1.2);
        f.castShadow = true;
        group.add(f);
      }
    }
    {
      const pts = [];
      for (let i = 0; i < 96; i++) {
        const a = i / 96 * Math.PI * 2;
        const r = pondRadius(a) * 1.02;
        pts.push(new THREE7.Vector2(POND.x + Math.cos(a) * r, POND.z + Math.sin(a) * r));
      }
      const shape = new THREE7.Shape(pts.map((p) => new THREE7.Vector2(p.x, -p.y)));
      const g = new THREE7.ShapeGeometry(shape, 8);
      g.rotateX(-Math.PI / 2);
      const water = new THREE7.Mesh(
        g,
        new THREE7.MeshPhysicalMaterial({
          color: 1919573,
          roughness: 0.04,
          metalness: 0.1,
          clearcoat: 1,
          normalMap: makeWaterNormals(),
          normalScale: new THREE7.Vector2(0.25, 0.25),
          transparent: true,
          opacity: 0.92
        })
      );
      water.position.y = POND_LEVEL;
      water.receiveShadow = true;
      water.name = "water";
      water.material.normalMap.repeat.set(0.08, 0.08);
      group.add(water);
      const vermilion = new THREE7.MeshStandardMaterial({ color: 14694427, roughness: 0.5 });
      const black = new THREE7.MeshStandardMaterial({ color: 1381653, roughness: 0.5 });
      const torii = new THREE7.Group();
      const tx = POND.x + 4;
      const tz = POND.z + pondRadius(Math.atan2(1, 0)) * 0.55;
      torii.position.set(tx, POND_LEVEL - 0.2, tz);
      torii.rotation.y = 0.35;
      for (const sx of [-2.1, 2.1]) {
        const p = new THREE7.Mesh(new THREE7.CylinderGeometry(0.28, 0.33, 6.2, 12), vermilion);
        p.position.set(sx, 3.1, 0);
        p.castShadow = true;
        torii.add(p);
        const base = new THREE7.Mesh(new THREE7.CylinderGeometry(0.36, 0.36, 0.5, 12), black);
        base.position.set(sx, 0.25, 0);
        torii.add(base);
      }
      const nuki = new THREE7.Mesh(new THREE7.BoxGeometry(5.4, 0.35, 0.3), vermilion);
      nuki.position.y = 4.7;
      torii.add(nuki);
      const kasagiShape = new THREE7.Shape();
      kasagiShape.moveTo(-3.8, 0.25);
      kasagiShape.quadraticCurveTo(0, -0.05, 3.8, 0.25);
      kasagiShape.lineTo(3.9, 0.62);
      kasagiShape.quadraticCurveTo(0, 0.3, -3.9, 0.62);
      kasagiShape.closePath();
      const kasagiGeo = new THREE7.ExtrudeGeometry(kasagiShape, { depth: 0.5, bevelEnabled: false });
      kasagiGeo.translate(0, 0, -0.25);
      const kasagi = new THREE7.Mesh(kasagiGeo, black);
      kasagi.position.y = 5.75;
      kasagi.castShadow = true;
      torii.add(kasagi);
      const shimaki = new THREE7.Mesh(new THREE7.BoxGeometry(7.2, 0.4, 0.45), vermilion);
      shimaki.position.y = 5.85;
      torii.add(shimaki);
      const gakuzuka = new THREE7.Mesh(new THREE7.BoxGeometry(0.3, 0.9, 0.2), black);
      gakuzuka.position.y = 5.2;
      torii.add(gakuzuka);
      group.add(torii);
    }
    const trees = buildForest(track, heightAt, exclusions, quality);
    group.add(trees);
    const fuji = buildFuji();
    group.add(fuji);
    group.add(buildRanges());
    return {
      group,
      fuji,
      update(time, excitement) {
        sharedUniforms.uTime.value = time;
        sharedUniforms.uExcite.value += (excitement - sharedUniforms.uExcite.value) * 0.05;
      }
    };
  }
  function makeFacadeTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#e9e7e2";
    ctx.fillRect(0, 0, 1024, 128);
    const g = ctx.createLinearGradient(0, 8, 0, 56);
    g.addColorStop(0, "#2b4a63");
    g.addColorStop(1, "#0f1c28");
    ctx.fillStyle = g;
    ctx.fillRect(0, 10, 1024, 44);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (let x = 0; x < 1024; x += 32) ctx.fillRect(x, 10, 2, 44);
    for (let i = 0; i < 10; i++) {
      const x = 14 + i * 101;
      ctx.fillStyle = i % 3 === 1 ? "#1d1f22" : "#bfc2c6";
      ctx.fillRect(x, 66, 84, 60);
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      for (let y = 68; y < 126; y += 5) ctx.fillRect(x, y, 84, 1);
      ctx.fillStyle = "#e0001b";
      ctx.fillRect(x, 62, 84, 3);
      ctx.fillStyle = "#111";
      ctx.font = "bold 12px Arial";
      ctx.fillText(`${i + 1}`, x + 38, 76);
    }
    const t = new THREE7.CanvasTexture(c);
    t.colorSpace = THREE7.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function makeWaterNormals() {
    const S = 256;
    const c = document.createElement("canvas");
    c.width = c.height = S;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(S, S);
    const h = (x, y) => {
      const u = x / S;
      const v = y / S;
      return Math.sin((u * 6 + v * 3) * Math.PI * 2) * 0.5 + Math.sin((u * 2 - v * 7) * Math.PI * 2) * 0.35 + Math.sin((u * 11 + v * 9) * Math.PI * 2) * 0.15;
    };
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const dx = h(x + 1, y) - h(x - 1, y);
        const dy = h(x, y + 1) - h(x, y - 1);
        const n = new THREE7.Vector3(-dx * 3, -dy * 3, 1).normalize();
        const i = (y * S + x) * 4;
        img.data[i] = (n.x * 0.5 + 0.5) * 255;
        img.data[i + 1] = (n.y * 0.5 + 0.5) * 255;
        img.data[i + 2] = (n.z * 0.5 + 0.5) * 255;
        img.data[i + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    const t = new THREE7.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE7.RepeatWrapping;
    return t;
  }
  function buildForest(track, heightAt, exclusions, quality) {
    const g = new THREE7.Group();
    g.name = "forest";
    const rand = rng(77);
    const proj = newProj();
    const maxTrees = quality === "low" ? 1100 : quality === "medium" ? 2200 : 3400;
    const pineFoliage = mergeGeometries(
      [0, 1, 2].map((k) => {
        const cg = new THREE7.ConeGeometry(2.4 - k * 0.6, 3.2 - k * 0.5, 8, 1);
        cg.translate(0, 2.6 + k * 1.6, 0);
        return nonIndexed(cg);
      })
    );
    const lumpy = (radius, detail, seed) => {
      const ig = new THREE7.IcosahedronGeometry(radius, detail);
      const p = ig.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        const y = p.getY(i);
        const z = p.getZ(i);
        const n = 0.82 + 0.36 * valueNoise(x * 1.3 + seed, z * 1.3 + y * 0.7);
        p.setXYZ(i, x * n, y * n * 0.85, z * n);
      }
      ig.computeVertexNormals();
      return ig;
    };
    const broadFoliage = lumpy(2.3, 1, 3);
    broadFoliage.translate(0, 4.2, 0);
    const cherryParts = [lumpy(1.7, 1, 1), lumpy(1.4, 1, 5), lumpy(1.5, 1, 9), lumpy(1.2, 1, 13)];
    cherryParts[0].translate(0, 3.8, 0);
    cherryParts[1].translate(1.3, 3.4, 0.4);
    cherryParts[2].translate(-1.2, 3.5, -0.3);
    cherryParts[3].translate(0.2, 4.6, 0.9);
    const cherryFoliage = mergeGeometries(cherryParts.map(nonIndexed));
    cherryFoliage.computeVertexNormals();
    const trunk = new THREE7.CylinderGeometry(0.16, 0.26, 3.2, 6);
    trunk.translate(0, 1.6, 0);
    const types = [
      { foliage: pineFoliage, color: 3103276, trunk: 4863270, list: [], colors: [] },
      { foliage: broadFoliage, color: 5209907, trunk: 5718061, list: [], colors: [] },
      { foliage: cherryFoliage, color: 16037576, trunk: 3877412, list: [], colors: [] }
    ];
    const inExcl = (x, z) => exclusions.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
    let placed = 0;
    let tries = 0;
    while (placed < maxTrees && tries < maxTrees * 30) {
      tries++;
      const r = Math.pow(rand(), 0.75) * 430;
      const a = rand() * Math.PI * 2;
      const x = CIRCUIT_CENTER.x + Math.cos(a) * r * 1.05;
      const z = CIRCUIT_CENTER.z + Math.sin(a) * r;
      const forest = fbm(x * 0.012 + 3, z * 0.012 - 7, 3);
      const nearPond = Math.hypot(x - POND.x, z - POND.z);
      const pondRim = nearPond < POND.r * 1.9 && nearPond > POND.r * 1.25;
      const clump = smoothstep(0.4, 0.62, forest);
      const density = r > 190 ? 0.04 + clump * 0.96 : clump * 0.75 + 0.02;
      if (!pondRim && rand() > density) continue;
      if (nearPond < POND.r * 1.25) continue;
      if (inExcl(x, z)) continue;
      if (track.projectNear(x, z, proj, 3)) {
        const wall = proj.lateral > 0 ? proj.wallL : proj.wallR;
        if (Math.abs(proj.lateral) < wall + 5) continue;
      }
      if (z > 70 && z < 130 && x > -70 && x < 70) continue;
      const y = heightAt(x, z);
      let t = 1;
      if (pondRim) t = 2;
      else if (r > 230) t = rand() < 0.65 ? 0 : 1;
      else t = rand() < 0.28 ? 2 : rand() < 0.5 ? 0 : 1;
      const s = (0.75 + rand() * 0.6) * (r > 250 ? 1.35 : 1);
      const mtx = new THREE7.Matrix4().compose(
        new THREE7.Vector3(x, y - 0.1, z),
        new THREE7.Quaternion().setFromAxisAngle(new THREE7.Vector3(0, 1, 0), rand() * Math.PI * 2),
        new THREE7.Vector3(s, s * (0.85 + rand() * 0.35), s)
      );
      types[t].list.push(mtx);
      types[t].colors.push(rand());
      placed++;
    }
    const trunkMatBase = new THREE7.MeshStandardMaterial({ roughness: 0.9 });
    for (const ty of types) {
      if (!ty.list.length) continue;
      const fMat = windify(new THREE7.MeshStandardMaterial({ roughness: 0.85, flatShading: false }), ty.foliage === cherryFoliage ? 0.04 : 0.05);
      const tMat = trunkMatBase.clone();
      tMat.color.setHex(ty.trunk);
      const foliage = ty.list.map((matrix, k) => {
        const v = ty.colors[k];
        return { matrix, color: new THREE7.Color(ty.color).offsetHSL((v - 0.5) * 0.04, (v - 0.5) * 0.15, (v - 0.5) * 0.12) };
      });
      for (const fol of chunkedInstances(ty.foliage, fMat, foliage, FOREST_CELL, "foliage")) {
        fol.castShadow = true;
        fol.receiveShadow = true;
        g.add(fol);
      }
      for (const tr of chunkedInstances(trunk, tMat, ty.list.map((matrix) => ({ matrix })), FOREST_CELL, "trunks")) {
        tr.castShadow = true;
        g.add(tr);
      }
    }
    return g;
  }
  function buildFuji() {
    const H = 1e3;
    const R2 = 3300;
    const rTop = 170;
    const prof = [];
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const h = t * H;
      const r = rTop + (R2 - rTop) * Math.pow(1 - t, 2.3);
      prof.push(new THREE7.Vector2(r, h));
    }
    prof.push(new THREE7.Vector2(rTop * 0.75, H - 14));
    prof.push(new THREE7.Vector2(0.1, H - 18));
    const g = new THREE7.LatheGeometry(prof, 160);
    const p = g.getAttribute("position");
    const colors = new Float32Array(p.count * 3);
    const snow = new THREE7.Color(16054267);
    const rock = new THREE7.Color(6122114);
    const forest = new THREE7.Color(3954022);
    const haze = new THREE7.Color(10466764);
    const c = new THREE7.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const ang = Math.atan2(z, x);
      const hn = y / H;
      const gully = valueNoise(ang * 22, hn * 3) * 0.6 + valueNoise(ang * 55, hn * 6) * 0.4;
      const k = 1 + (gully - 0.5) * 0.05 * smoothstep(0.2, 0.9, hn);
      p.setXYZ(i, x * k, y, z * k);
      const snowLine = 0.58 + (gully - 0.5) * 0.4;
      if (hn > snowLine) c.copy(snow).multiplyScalar(0.92 + gully * 0.08);
      else if (hn > 0.3) c.copy(rock).lerp(forest, smoothstep(0.55, 0.3, hn));
      else c.copy(forest);
      c.lerp(haze, 0.2 + (1 - hn) * 0.28);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE7.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    const mesh = new THREE7.Mesh(g, new THREE7.MeshLambertMaterial({ vertexColors: true, fog: false }));
    mesh.position.set(CIRCUIT_CENTER.x - 3700, -30, CIRCUIT_CENTER.z - 1350);
    mesh.name = "fuji";
    return mesh;
  }
  function buildRanges() {
    const g = new THREE7.Group();
    const fujiAng = Math.atan2(-1350, -3700);
    const layers = [
      { r: 1500, h: 120, col: 5073755, haze: 0.45 },
      { r: 2600, h: 240, col: 6256784, haze: 0.62 }
    ];
    layers.forEach((L, li) => {
      const seg = 256;
      const pos = [];
      const col = [];
      const idx = [];
      const base = new THREE7.Color(L.col);
      const haze = new THREE7.Color(11124176);
      for (let i = 0; i <= seg; i++) {
        const a = i / seg * Math.PI * 2;
        let d = Math.abs(Math.atan2(Math.sin(a - fujiAng), Math.cos(a - fujiAng)));
        const clear = smoothstep(0.08, 0.35, d);
        const n = fbm(Math.cos(a) * 3 + li * 10, Math.sin(a) * 3, 5);
        const h = (0.25 + n * 0.9) * L.h * (li === 0 ? 1 : clear * 0.8 + 0.2);
        const x = CIRCUIT_CENTER.x + Math.cos(a) * L.r;
        const z = CIRCUIT_CENTER.z + Math.sin(a) * L.r;
        const x2 = CIRCUIT_CENTER.x + Math.cos(a) * (L.r + 500);
        const z2 = CIRCUIT_CENTER.z + Math.sin(a) * (L.r + 500);
        pos.push(x, -20, z, x2, h, z2, x2 + Math.cos(a) * 600, -20, z2 + Math.sin(a) * 600);
        const c = base.clone().lerp(haze, L.haze);
        const cTop = c.clone().lerp(haze, 0.15);
        col.push(c.r, c.g, c.b, cTop.r, cTop.g, cTop.b, c.r, c.g, c.b);
        d = 0;
      }
      for (let i = 0; i < seg; i++) {
        const a = i * 3;
        const b = (i + 1) * 3;
        idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
      }
      const geo = new THREE7.BufferGeometry();
      geo.setAttribute("position", new THREE7.Float32BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE7.Float32BufferAttribute(col, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const m = new THREE7.Mesh(geo, new THREE7.MeshLambertMaterial({ vertexColors: true, fog: false, side: THREE7.DoubleSide }));
      g.add(m);
    });
    return g;
  }

  // pixel-racing/src/render/environment.ts
  var THREE8 = __toESM(require_three(), 1);

  // ../../../../../tmp/three/examples/jsm/objects/Sky.js
  var import_three2 = __toESM(require_three(), 1);
  var Sky = class _Sky extends import_three2.Mesh {
    /**
     * Constructs a new skydome.
     */
    constructor() {
      const shader = _Sky.SkyShader;
      const material = new import_three2.ShaderMaterial({
        name: shader.name,
        uniforms: import_three2.UniformsUtils.clone(shader.uniforms),
        vertexShader: shader.vertexShader,
        fragmentShader: shader.fragmentShader,
        side: import_three2.BackSide,
        depthWrite: false
      });
      super(new import_three2.BoxGeometry(1, 1, 1), material);
      this.isSky = true;
    }
  };
  Sky.SkyShader = {
    name: "SkyShader",
    uniforms: {
      "turbidity": { value: 2 },
      "rayleigh": { value: 1 },
      "mieCoefficient": { value: 5e-3 },
      "mieDirectionalG": { value: 0.8 },
      "sunPosition": { value: new import_three2.Vector3() },
      "cloudScale": { value: 2e-4 },
      "cloudSpeed": { value: 2e-5 },
      "cloudCoverage": { value: 0.4 },
      "cloudDensity": { value: 0.4 },
      "cloudElevation": { value: 0.5 },
      "showSunDisc": { value: 1 },
      "time": { value: 0 }
    },
    vertexShader: (
      /* glsl */
      `
		uniform vec3 sunPosition;
		uniform float rayleigh;
		uniform float turbidity;
		uniform float mieCoefficient;

		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying float vSunfade;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		// constants for atmospheric scattering
		const float e = 2.71828182845904523536028747135266249775724709369995957;
		const float pi = 3.141592653589793238462643383279502884197169;

		// wavelength of used primaries, according to preetham
		const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
		// this pre-calculation replaces older TotalRayleigh(vec3 lambda) function:
		// (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
		const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

		// mie stuff
		// K coefficient for the primaries
		const float v = 4.0;
		const vec3 K = vec3( 0.686, 0.678, 0.666 );
		// MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
		const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

		// earth shadow hack
		// cutoffAngle = pi / 1.95;
		const float cutoffAngle = 1.6110731556870734;
		const float steepness = 1.5;
		const float EE = 1000.0;

		float sunIntensity( float zenithAngleCos ) {
			zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
			return EE * max( 0.0, 1.0 - pow( e, -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
		}

		vec3 totalMie( float T ) {
			float c = ( 0.2 * T ) * 10E-18;
			return 0.434 * c * MieConst;
		}

		void main() {

			vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
			vWorldPosition = worldPosition.xyz;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			gl_Position.z = gl_Position.w; // set z to camera.far

			vSunDirection = normalize( sunPosition );

			vSunE = sunIntensity( vSunDirection.y );

			vSunfade = 1.0 - clamp( 1.0 - exp( ( sunPosition.y / 450000.0 ) ), 0.0, 1.0 );

			float rayleighCoefficient = rayleigh - ( 1.0 * ( 1.0 - vSunfade ) );

			// extinction (absorption + out scattering)
			// rayleigh coefficients
			vBetaR = totalRayleigh * rayleighCoefficient;

			// mie coefficients
			vBetaM = totalMie( turbidity ) * mieCoefficient;

		}`
    ),
    fragmentShader: (
      /* glsl */
      `
		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		uniform float mieDirectionalG;
		uniform float cloudScale;
		uniform float cloudSpeed;
		uniform float cloudCoverage;
		uniform float cloudDensity;
		uniform float cloudElevation;
		uniform float showSunDisc;
		uniform float time;

		// gradient at a lattice corner; sinless hash so every GPU produces the same clouds
		vec2 gradient( vec2 i ) {
			vec3 p = fract( i.xyx * vec3( 0.1031, 0.1030, 0.0973 ) );
			p += dot( p, p.yzx + 33.33 );
			return fract( ( p.xx + p.yz ) * p.zy ) * 2.0 - 1.0;
		}

		// 2D gradient noise: isotropic lobes like Perlin at value-noise cost
		float noise( vec2 p ) {
			vec2 i = floor( p );
			vec2 f = fract( p );
			vec2 u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); // quintic fade
			float a = dot( gradient( i ), f );
			float b = dot( gradient( i + vec2( 1.0, 0.0 ) ), f - vec2( 1.0, 0.0 ) );
			float c = dot( gradient( i + vec2( 0.0, 1.0 ) ), f - vec2( 0.0, 1.0 ) );
			float d = dot( gradient( i + vec2( 1.0, 1.0 ) ), f - vec2( 1.0, 1.0 ) );
			return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y ) * 1.6; // ~[-1,1]
		}

		// fbm; per-octave drift makes clouds billow instead of scrolling as a rigid stamp
		float fbm( vec2 p, float drift ) {
			float result = 0.0;
			float amplitude = 1.0;
			for ( int i = 0; i < 4; i ++ ) {
				result += amplitude * noise( p );
				amplitude *= 0.5;
				p = p * 2.0 + drift;
			}
			return result;
		}

		// constants for atmospheric scattering
		const float pi = 3.141592653589793238462643383279502884197169;

		const float n = 1.0003; // refractive index of air
		const float N = 2.545E25; // number of molecules per unit volume for air at 288.15K and 1013mb (sea level -45 celsius)

		// optical length at zenith for molecules
		const float rayleighZenithLength = 8.4E3;
		const float mieZenithLength = 1.25E3;
		// 66 arc seconds -> degrees, and the cosine of that
		const float sunAngularDiameterCos = 0.999956676946448443553574619906976478926848692873900859324;

		// 3.0 / ( 16.0 * pi )
		const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
		// 1.0 / ( 4.0 * pi )
		const float ONE_OVER_FOURPI = 0.07957747154594767;

		float rayleighPhase( float cosTheta ) {
			return THREE_OVER_SIXTEENPI * ( 1.0 + pow( cosTheta, 2.0 ) );
		}

		float hgPhase( float cosTheta, float g ) {
			float g2 = pow( g, 2.0 );
			float inverse = 1.0 / pow( 1.0 - 2.0 * g * cosTheta + g2, 1.5 );
			return ONE_OVER_FOURPI * ( ( 1.0 - g2 ) * inverse );
		}

		void main() {

			vec3 direction = normalize( vWorldPosition - cameraPosition );

			// optical length
			// cutoff angle at 90 to avoid singularity in next formula.
			float zenithAngle = acos( max( 0.0, direction.y ) );
			float inverse = 1.0 / ( cos( zenithAngle ) + 0.15 * pow( 93.885 - ( ( zenithAngle * 180.0 ) / pi ), -1.253 ) );
			float sR = rayleighZenithLength * inverse;
			float sM = mieZenithLength * inverse;

			// combined extinction factor
			vec3 Fex = exp( -( vBetaR * sR + vBetaM * sM ) );

			// in scattering
			float cosTheta = dot( direction, vSunDirection );

			float rPhase = rayleighPhase( cosTheta * 0.5 + 0.5 );
			vec3 betaRTheta = vBetaR * rPhase;

			float mPhase = hgPhase( cosTheta, mieDirectionalG );
			vec3 betaMTheta = vBetaM * mPhase;

			vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );
			Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - vSunDirection.y, 5.0 ), 0.0, 1.0 ) );

			// nightsky
			float theta = acos( direction.y ); // elevation --> y-axis, [-pi/2, pi/2]
			float phi = atan( direction.z, direction.x ); // azimuth --> x-axis [-pi/2, pi/2]
			vec2 uv = vec2( phi, theta ) / vec2( 2.0 * pi, pi ) + vec2( 0.5, 0.0 );
			vec3 L0 = vec3( 0.1 ) * Fex;

			// composition + solar disc
			float sundisc = clamp( ( cosTheta - sunAngularDiameterCos ) * 50000.0, 0.0, 1.0 ) * showSunDisc;
			vec3 sundiscColor = ( 760.0 * sundisc ) * min( vSunE * Fex, 80.0 );

			vec3 texColor = ( Lin + L0 ) * 0.04 + sundiscColor + vec3( 0.0, 0.0003, 0.00075 );

			// Clouds
			if ( direction.y > 0.0 && cloudCoverage > 0.0 ) {

				// Project to cloud plane (higher elevation = clouds appear lower/closer)
				float elevation = mix( 1.0, 0.1, cloudElevation );
				vec2 cloudUV = direction.xz / ( direction.y * elevation );
				cloudUV *= cloudScale;
				cloudUV += time * cloudSpeed;

				// Cloud density field
				float evolve = time * cloudSpeed * 300.0;
				float cloudNoise = clamp( fbm( cloudUV * 1000.0, evolve ) * 0.7 + 0.5, 0.0, 1.0 );

				// Large-scale coverage variation: clear gaps next to dense banks
				float region = noise( cloudUV * 300.0 ) * 0.37 + 0.5;
				float cov = clamp( cloudCoverage + ( region - 0.5 ) * 0.6, 0.0, 1.0 );

				// Carve clouds where noise rises above the coverage level
				float threshold = 1.0 - cov;
				float cloudMask = smoothstep( threshold, threshold + 0.3, cloudNoise );

				// Fade clouds near horizon (adjusted by elevation)
				float horizonFade = smoothstep( 0.0, 0.03 + 0.06 * cloudElevation, direction.y );
				cloudMask *= horizonFade;

				// Cloud lighting from the sky's own radiance
				float dayFactor = smoothstep( -0.08, 0.3, vSunDirection.y );
				vec3 sunColor = vSunE * Fex * 0.22 * 0.04; // 0.22 ~ albedo/pi, 0.04 = exposure; the aerial composite adds the eye-leg extinction
				vec3 skyAmbient = Lin * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

				// Beer-powder self-shadow from the sampled density
				float depth = max( 0.0, cloudNoise - threshold );
				float beer = exp( depth * -4.0 );
				float powder = 1.0 - beer * beer; // beer*beer == exp(-8*depth)
				float shade = mix( 0.45, 1.0, clamp( beer * powder * 2.6, 0.0, 1.0 ) ); // 2.6 = 1/0.385, normalizes beer*powder peak to 1

				// Henyey-Greenstein forward lobe ( g = 0.7 ): silver lining on rims toward the sun
				float silver = clamp( 0.51 / pow( 1.49 - cosTheta * 1.4, 1.5 ), 0.0, 3.0 ); // 0.51=1-g^2, 1.49=1+g^2, 1.4=2g
				float edge = cloudMask * ( 1.0 - cloudMask ) * 4.0;

				vec3 cloudColor = skyAmbient + sunColor * shade;
				cloudColor += sunColor * silver * edge * 0.6;
				cloudColor *= max( dayFactor, 0.03 );

				// Cloud opacity via Beer's law: density sets how solid the clouds get
				float alpha = ( 1.0 - exp( depth * cloudDensity * -12.0 ) ) * horizonFade;

				// Occlude the sun disc/glow behind opaque cloud
				texColor -= L0 * 0.04 * alpha;

				// Composite through the atmosphere so distant clouds dissolve into haze
				vec3 cloudAerial = mix( texColor, cloudColor, Fex );
				texColor = mix( texColor, cloudAerial, alpha );

			}

			gl_FragColor = vec4( texColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`
    )
  };

  // pixel-racing/src/render/environment.ts
  var PRESETS = {
    morning: {
      elevation: 16,
      azimuth: 70,
      turbidity: 2.6,
      rayleigh: 1.1,
      mie: 25e-4,
      sunColor: 16769728,
      sunIntensity: 2.6,
      hemiSky: 12572927,
      hemiGround: 5925695,
      hemiIntensity: 0.55,
      fog: 12570850,
      fogDensity: 7e-4,
      exposure: 0.85,
      clouds: 0.35
    },
    noon: {
      elevation: 62,
      azimuth: 12,
      turbidity: 2.2,
      rayleigh: 0.9,
      mie: 2e-3,
      sunColor: 16774890,
      sunIntensity: 3.1,
      hemiSky: 13624575,
      hemiGround: 6254400,
      hemiIntensity: 0.6,
      fog: 12440294,
      fogDensity: 6e-4,
      exposure: 0.68,
      clouds: 0.3
    },
    afternoon: {
      elevation: 30,
      azimuth: 322,
      turbidity: 2.4,
      rayleigh: 1.15,
      mie: 22e-4,
      sunColor: 16773340,
      sunIntensity: 2.9,
      hemiSky: 13163775,
      hemiGround: 6253372,
      hemiIntensity: 0.55,
      fog: 12176866,
      fogDensity: 65e-5,
      exposure: 0.72,
      clouds: 0.38
    },
    golden: {
      elevation: 6.5,
      azimuth: 250,
      turbidity: 6,
      rayleigh: 2.2,
      mie: 6e-3,
      sunColor: 16756848,
      sunIntensity: 2.6,
      hemiSky: 11122912,
      hemiGround: 5982771,
      hemiIntensity: 0.45,
      fog: 14270374,
      fogDensity: 9e-4,
      exposure: 0.92,
      clouds: 0.42
    }
  };
  var Environment = class {
    constructor(renderer, scene) {
      __publicField(this, "renderer", renderer);
      __publicField(this, "scene", scene);
      __publicField(this, "sky", new Sky());
      __publicField(this, "sun", new THREE8.DirectionalLight(16777215, 3));
      __publicField(this, "hemi", new THREE8.HemisphereLight(16777215, 4473924, 0.5));
      __publicField(this, "sunDir", new THREE8.Vector3());
      __publicField(this, "fog", new THREE8.FogExp2(13421772, 1e-3));
      __publicField(this, "preset");
      __publicField(this, "pmrem");
      __publicField(this, "envRT", null);
      __publicField(this, "shadowSize", 2048);
      this.sky.scale.setScalar(12e3);
      this.sky.name = "sky";
      scene.add(this.sky);
      this.sun.castShadow = true;
      this.sun.shadow.bias = -4e-4;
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
      this.pmrem = new THREE8.PMREMGenerator(renderer);
    }
    setShadowQuality(size) {
      if (size === this.shadowSize && this.sun.shadow.map) return;
      this.shadowSize = size;
      this.sun.shadow.mapSize.set(size, size);
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
    apply(tod) {
      const p = PRESETS[tod];
      this.preset = p;
      const phi = THREE8.MathUtils.degToRad(90 - p.elevation);
      const theta = THREE8.MathUtils.degToRad(p.azimuth);
      this.sunDir.setFromSphericalCoords(1, phi, theta);
      const u = this.sky.material.uniforms;
      u.turbidity.value = p.turbidity;
      u.rayleigh.value = p.rayleigh;
      u.mieCoefficient.value = p.mie;
      u.mieDirectionalG.value = 0.8;
      u.sunPosition.value.copy(this.sunDir);
      if (u.cloudCoverage) {
        u.cloudCoverage.value = p.clouds;
        u.cloudDensity.value = 0.45;
        u.cloudScale.value = 22e-5;
        u.cloudElevation.value = 0.55;
      }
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
    /** Renders the sky alone into a PMREM cube for image-based lighting. */
    bakeEnvironment() {
      const envScene = new THREE8.Scene();
      const sky2 = new Sky();
      sky2.scale.setScalar(1e3);
      const u2 = sky2.material.uniforms;
      const u = this.sky.material.uniforms;
      for (const k of Object.keys(u)) {
        if (u2[k] && u[k].value !== void 0) {
          const v = u[k].value;
          u2[k].value = v && typeof v.clone === "function" ? v.clone() : v;
        }
      }
      if (u2.showSunDisc) u2.showSunDisc.value = 0;
      envScene.add(sky2);
      const ground = new THREE8.Mesh(
        new THREE8.CircleGeometry(900, 32).rotateX(-Math.PI / 2),
        new THREE8.MeshBasicMaterial({ color: new THREE8.Color(this.preset.hemiGround).multiplyScalar(0.6) })
      );
      ground.position.y = -5;
      envScene.add(ground);
      this.envRT?.dispose();
      this.envRT = this.pmrem.fromScene(envScene, 0.02, 0.1, 2e3);
      this.scene.environment = this.envRT.texture;
      this.scene.environmentIntensity = 0.85;
      sky2.geometry.dispose();
      sky2.material.dispose();
    }
    /** Keep the shadow frustum centred on the focus point (texel-snapped). */
    follow(focus) {
      const d = 120;
      const cam = this.sun.shadow.camera;
      const texel = (cam.right - cam.left) / this.shadowSize;
      const lightDir = this.sunDir;
      const up = Math.abs(lightDir.y) > 0.99 ? new THREE8.Vector3(0, 0, 1) : new THREE8.Vector3(0, 1, 0);
      const right = new THREE8.Vector3().crossVectors(up, lightDir).normalize();
      const up2 = new THREE8.Vector3().crossVectors(lightDir, right).normalize();
      const a = Math.round(focus.dot(right) / texel) * texel;
      const b = Math.round(focus.dot(up2) / texel) * texel;
      const c = focus.dot(lightDir);
      const snapped = right.multiplyScalar(a).add(up2.multiplyScalar(b)).add(lightDir.clone().multiplyScalar(c));
      this.sun.target.position.copy(snapped);
      this.sun.position.copy(snapped).addScaledVector(this.sunDir, d);
      this.sun.target.updateMatrixWorld();
    }
    update(time) {
      const u = this.sky.material.uniforms;
      if (u.time) u.time.value = time;
    }
  };

  // pixel-racing/src/render/particles.ts
  var THREE9 = __toESM(require_three(), 1);
  var Particles = class {
    constructor(max, texture, additive = false) {
      __publicField(this, "points");
      __publicField(this, "max");
      __publicField(this, "pos");
      __publicField(this, "vel");
      __publicField(this, "life");
      __publicField(this, "maxLife");
      __publicField(this, "size0");
      __publicField(this, "size1");
      __publicField(this, "alpha0");
      __publicField(this, "grav");
      __publicField(this, "drag");
      __publicField(this, "sizeAttr");
      __publicField(this, "alphaAttr");
      __publicField(this, "colAttr");
      __publicField(this, "rotAttr");
      __publicField(this, "cursor", 0);
      __publicField(this, "material");
      __publicField(this, "tmpC", new THREE9.Color());
      this.max = max;
      this.pos = new Float32Array(max * 3);
      this.vel = new Float32Array(max * 3);
      this.life = new Float32Array(max);
      this.maxLife = new Float32Array(max).fill(1);
      this.size0 = new Float32Array(max);
      this.size1 = new Float32Array(max);
      this.alpha0 = new Float32Array(max);
      this.grav = new Float32Array(max);
      this.drag = new Float32Array(max);
      const g = new THREE9.BufferGeometry();
      g.setAttribute("position", new THREE9.BufferAttribute(this.pos, 3).setUsage(THREE9.DynamicDrawUsage));
      this.sizeAttr = new THREE9.BufferAttribute(new Float32Array(max), 1).setUsage(THREE9.DynamicDrawUsage);
      this.alphaAttr = new THREE9.BufferAttribute(new Float32Array(max), 1).setUsage(THREE9.DynamicDrawUsage);
      this.colAttr = new THREE9.BufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE9.DynamicDrawUsage);
      this.rotAttr = new THREE9.BufferAttribute(new Float32Array(max), 1);
      for (let i = 0; i < max; i++) this.rotAttr.setX(i, Math.random() * Math.PI * 2);
      g.setAttribute("aSize", this.sizeAttr);
      g.setAttribute("aAlpha", this.alphaAttr);
      g.setAttribute("aColor", this.colAttr);
      g.setAttribute("aRot", this.rotAttr);
      this.material = new THREE9.ShaderMaterial({
        uniforms: {
          map: { value: texture },
          uScale: { value: 600 },
          fogColor: { value: new THREE9.Color() },
          fogDensity: { value: 0 }
        },
        vertexShader: (
          /* glsl */
          `
        attribute float aSize;
        attribute float aAlpha;
        attribute vec3 aColor;
        attribute float aRot;
        uniform float uScale;
        varying float vAlpha;
        varying vec3 vColor;
        varying float vRot;
        varying float vDepth;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uScale / max(0.1, -mv.z);
          vAlpha = aAlpha;
          vColor = aColor;
          vRot = aRot;
          vDepth = -mv.z;
        }`
        ),
        fragmentShader: (
          /* glsl */
          `
        uniform sampler2D map;
        uniform vec3 fogColor;
        uniform float fogDensity;
        varying float vAlpha;
        varying vec3 vColor;
        varying float vRot;
        varying float vDepth;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float c = cos(vRot), s = sin(vRot);
          p = mat2(c, -s, s, c) * p + 0.5;
          vec4 t = texture2D(map, p);
          float fog = 1.0 - exp(-fogDensity * fogDensity * vDepth * vDepth);
          vec3 col = mix(vColor, fogColor, fog);
          gl_FragColor = vec4(col * t.rgb, t.a * vAlpha);
          if (gl_FragColor.a < 0.004) discard;
          #include <colorspace_fragment>
        }`
        ),
        transparent: true,
        depthWrite: false,
        blending: additive ? THREE9.AdditiveBlending : THREE9.NormalBlending
      });
      this.points = new THREE9.Points(g, this.material);
      this.points.frustumCulled = false;
      this.points.renderOrder = 5;
    }
    emit(x, y, z, vx, vy, vz, o) {
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.max;
      this.pos[i * 3] = x;
      this.pos[i * 3 + 1] = y;
      this.pos[i * 3 + 2] = z;
      this.vel[i * 3] = vx;
      this.vel[i * 3 + 1] = vy;
      this.vel[i * 3 + 2] = vz;
      this.life[i] = o.life;
      this.maxLife[i] = o.life;
      this.size0[i] = o.size0;
      this.size1[i] = o.size1;
      this.alpha0[i] = o.alpha;
      this.grav[i] = o.gravity ?? 0;
      this.drag[i] = o.drag ?? 1.5;
      const c = typeof o.color === "number" ? this.tmpC.setHex(o.color) : o.color;
      this.colAttr.setXYZ(i, c.r, c.g, c.b);
    }
    update(dt, camera, viewportH, fog) {
      this.material.uniforms.uScale.value = viewportH / (2 * Math.tan(THREE9.MathUtils.degToRad(camera.fov) / 2));
      if (fog) {
        this.material.uniforms.fogColor.value.copy(fog.color);
        this.material.uniforms.fogDensity.value = fog.density;
      }
      const sizes = this.sizeAttr.array;
      const alphas = this.alphaAttr.array;
      for (let i = 0; i < this.max; i++) {
        if (this.life[i] <= 0) {
          alphas[i] = 0;
          continue;
        }
        this.life[i] -= dt;
        const t = 1 - Math.max(0, this.life[i]) / this.maxLife[i];
        const k = Math.exp(-this.drag[i] * dt);
        this.vel[i * 3] *= k;
        this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * k - this.grav[i] * dt;
        this.vel[i * 3 + 2] *= k;
        this.pos[i * 3] += this.vel[i * 3] * dt;
        this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
        this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
        sizes[i] = this.size0[i] + (this.size1[i] - this.size0[i]) * t;
        alphas[i] = this.alpha0[i] * (t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9);
      }
      this.points.geometry.getAttribute("position").needsUpdate = true;
      this.sizeAttr.needsUpdate = true;
      this.alphaAttr.needsUpdate = true;
      this.colAttr.needsUpdate = true;
    }
    clear() {
      this.life.fill(0);
    }
  };
  var SkidMarks = class {
    constructor(max = 4e3) {
      __publicField(this, "mesh");
      __publicField(this, "max");
      __publicField(this, "pos");
      __publicField(this, "alpha");
      __publicField(this, "birth");
      __publicField(this, "cursor", 0);
      __publicField(this, "last", /* @__PURE__ */ new Map());
      __publicField(this, "time", 0);
      __publicField(this, "posAttr");
      __publicField(this, "alphaAttr");
      __publicField(this, "birthAttr");
      __publicField(this, "dirty", false);
      this.max = max;
      this.pos = new Float32Array(max * 4 * 3);
      this.alpha = new Float32Array(max * 4);
      this.birth = new Float32Array(max * 4).fill(-1e3);
      const idx = new Uint32Array(max * 6);
      for (let i = 0; i < max; i++) {
        const v = i * 4;
        idx.set([v, v + 2, v + 1, v + 1, v + 2, v + 3], i * 6);
      }
      const g = new THREE9.BufferGeometry();
      this.posAttr = new THREE9.BufferAttribute(this.pos, 3).setUsage(THREE9.DynamicDrawUsage);
      this.alphaAttr = new THREE9.BufferAttribute(this.alpha, 1).setUsage(THREE9.DynamicDrawUsage);
      this.birthAttr = new THREE9.BufferAttribute(this.birth, 1).setUsage(THREE9.DynamicDrawUsage);
      g.setAttribute("position", this.posAttr);
      g.setAttribute("aAlpha", this.alphaAttr);
      g.setAttribute("aBirth", this.birthAttr);
      g.setIndex(new THREE9.BufferAttribute(idx, 1));
      const mat = new THREE9.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: (
          /* glsl */
          `
        attribute float aAlpha;
        attribute float aBirth;
        uniform float uTime;
        varying float vA;
        void main() {
          float age = uTime - aBirth;
          vA = aAlpha * (1.0 - smoothstep(25.0, 60.0, age));
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`
        ),
        fragmentShader: (
          /* glsl */
          `
        varying float vA;
        void main() { gl_FragColor = vec4(0.03, 0.03, 0.035, vA * 0.75); }`
        ),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4
      });
      this.mesh = new THREE9.Mesh(g, mat);
      this.mesh.frustumCulled = false;
      this.mesh.renderOrder = 1;
    }
    /** Adds a skid segment for a wheel identified by `key`. */
    add(key, x, y, z, heading, width, intensity) {
      const lx = Math.cos(heading) * width * 0.5;
      const lz = -Math.sin(heading) * width * 0.5;
      const prev = this.last.get(key);
      if (!prev) {
        this.last.set(key, { x, y, z, lx, lz, a: intensity });
        return;
      }
      const d = Math.hypot(x - prev.x, z - prev.z);
      if (d < 0.18) return;
      if (d > 2) {
        this.last.set(key, { x, y, z, lx, lz, a: intensity });
        return;
      }
      const i = this.cursor;
      this.cursor = (this.cursor + 1) % this.max;
      const o = i * 12;
      const yy = y + 0.012;
      const py = prev.y + 0.012;
      this.pos.set([prev.x - prev.lx, py, prev.z - prev.lz, prev.x + prev.lx, py, prev.z + prev.lz, x - lx, yy, z - lz, x + lx, yy, z + lz], o);
      this.alpha.set([prev.a, prev.a, intensity, intensity], i * 4);
      this.birth.fill(this.time, i * 4, i * 4 + 4);
      this.last.set(key, { x, y, z, lx, lz, a: intensity });
      this.dirty = true;
    }
    lift(key) {
      this.last.delete(key);
    }
    update(dt) {
      this.time += dt;
      this.mesh.material.uniforms.uTime.value = this.time;
      if (this.dirty) {
        this.posAttr.needsUpdate = true;
        this.alphaAttr.needsUpdate = true;
        this.birthAttr.needsUpdate = true;
        this.dirty = false;
      }
    }
    clear() {
      this.alpha.fill(0);
      this.alphaAttr.needsUpdate = true;
      this.last.clear();
    }
  };

  // pixel-racing/src/core/debug.ts
  var DEBUG = new URLSearchParams(location.search).has("debug");

  // pixel-racing/src/game/world.ts
  var World = class {
    constructor() {
      __publicField(this, "scene", new THREE10.Scene());
      __publicField(this, "track");
      __publicField(this, "line");
      __publicField(this, "visuals");
      __publicField(this, "scenery");
      __publicField(this, "env");
      __publicField(this, "smoke");
      __publicField(this, "sparks");
      __publicField(this, "dirt");
      __publicField(this, "skids");
      /** Tall structures (grandstand, pit building, tower, gantry, bridge) for camera checks. */
      __publicField(this, "obstacles", []);
      __publicField(this, "time", 0);
      __publicField(this, "timings", {});
    }
    async build(renderer, quality, shadowSize, tod, progress0) {
      let t0 = performance.now();
      let lastLabel = "start";
      const progress = async (p, label) => {
        const now = performance.now();
        this.timings[lastLabel] = Math.round(now - t0);
        t0 = now;
        lastLabel = label;
        await progress0(p, label);
      };
      await progress(0.05, "Sampling the Sakura circuit");
      this.track = new Track(SAKURA_CIRCUIT.name, SAKURA_CIRCUIT.points);
      await progress(0.12, "Optimising the racing line");
      this.line = computeRacingLine(this.track);
      await progress(0.22, "Paving asphalt, kerbs and terrain");
      this.visuals = buildTrack(this.track, this.line, quality);
      this.scene.add(this.visuals.group);
      await progress(0.5, "Planting sakura and pines");
      this.scenery = buildScenery(this.track, this.visuals.terrainHeightAt, quality);
      this.scene.add(this.scenery.group);
      this.obstacles = tallBoxes(this.visuals.group, this.scenery.group);
      await progress(0.72, "Lighting the sky over Mt. Fuji");
      this.env = new Environment(renderer, this.scene);
      this.env.setShadowQuality(shadowSize);
      this.env.apply(tod);
      await progress(0.8, "Mixing tyre smoke");
      this.smoke = new Particles(quality === "low" ? 600 : 1600, smokePuff());
      this.dirt = new Particles(600, softDot());
      this.sparks = new Particles(400, softDot(), true);
      this.skids = new SkidMarks(quality === "low" ? 1500 : 4e3);
      this.scene.add(this.smoke.points, this.dirt.points, this.sparks.points, this.skids.mesh);
      await progress(0.84, "Tuning 215 cc engines");
      if (DEBUG) console.info("[world] build timings (ms)", this.timings);
    }
    setTimeOfDay(tod) {
      this.env.apply(tod);
    }
    update(dt, camera, excitement, viewportH) {
      this.time += dt;
      this.scenery.update(this.time, excitement);
      this.env.update(this.time);
      this.smoke.update(dt, camera, viewportH, this.env.fog);
      this.dirt.update(dt, camera, viewportH, this.env.fog);
      this.sparks.update(dt, camera, viewportH);
      this.skids.update(dt);
    }
    clearFx() {
      this.smoke.clear();
      this.dirt.clear();
      this.sparks.clear();
      this.skids.clear();
    }
  };
  function tallBoxes(...groups) {
    const out = [];
    const size = new THREE10.Vector3();
    for (const g of groups) {
      g.updateMatrixWorld(true);
      g.traverse((o) => {
        const m = o;
        if (!m.isMesh || m.isInstancedMesh) return;
        const b = new THREE10.Box3().setFromObject(m);
        if (b.max.y > 5 && b.getSize(size).length() < 150) out.push(b);
      });
    }
    return out;
  }

  // pixel-racing/src/game/race.ts
  var THREE16 = __toESM(require_three(), 1);

  // pixel-racing/src/kart/kartModel.ts
  var THREE12 = __toESM(require_three(), 1);

  // ../../../../../tmp/three/examples/jsm/geometries/RoundedBoxGeometry.js
  var import_three3 = __toESM(require_three(), 1);
  var _tempNormal = new import_three3.Vector3();
  function getUv(faceDirVector, normal, uvAxis, projectionAxis, radius, sideLength) {
    const totArcLength = 2 * Math.PI * radius / 4;
    const centerLength = Math.max(sideLength - 2 * radius, 0);
    const halfArc = Math.PI / 4;
    _tempNormal.copy(normal);
    _tempNormal[projectionAxis] = 0;
    _tempNormal.normalize();
    const arcUvRatio = 0.5 * totArcLength / (totArcLength + centerLength);
    const arcAngleRatio = 1 - _tempNormal.angleTo(faceDirVector) / halfArc;
    if (Math.sign(_tempNormal[uvAxis]) === 1) {
      return arcAngleRatio * arcUvRatio;
    } else {
      const lenUv = centerLength / (totArcLength + centerLength);
      return lenUv + arcUvRatio + arcUvRatio * (1 - arcAngleRatio);
    }
  }
  var RoundedBoxGeometry = class _RoundedBoxGeometry extends import_three3.BoxGeometry {
    /**
     * Constructs a new rounded box geometry.
     *
     * @param {number} [width=1] - The width. That is, the length of the edges parallel to the X axis.
     * @param {number} [height=1] - The height. That is, the length of the edges parallel to the Y axis.
     * @param {number} [depth=1] - The depth. That is, the length of the edges parallel to the Z axis.
     * @param {number} [segments=2] - Number of segments that form the rounded corners.
     * @param {number} [radius=0.1] - The radius of the rounded corners.
     */
    constructor(width = 1, height = 1, depth = 1, segments = 2, radius = 0.1) {
      const totalSegments = segments * 2 + 1;
      radius = Math.min(width / 2, height / 2, depth / 2, radius);
      super(1, 1, 1, totalSegments, totalSegments, totalSegments);
      this.type = "RoundedBoxGeometry";
      this.parameters = {
        width,
        height,
        depth,
        segments,
        radius
      };
      if (totalSegments === 1) return;
      const geometry2 = this.toNonIndexed();
      this.index = null;
      this.attributes.position = geometry2.attributes.position;
      this.attributes.normal = geometry2.attributes.normal;
      this.attributes.uv = geometry2.attributes.uv;
      const position = new import_three3.Vector3();
      const normal = new import_three3.Vector3();
      const box = new import_three3.Vector3(width, height, depth).divideScalar(2).subScalar(radius);
      const positions = this.attributes.position.array;
      const normals = this.attributes.normal.array;
      const uvs = this.attributes.uv.array;
      const faceTris = positions.length / 6;
      const faceDirVector = new import_three3.Vector3();
      const halfSegmentSize = 0.5 / totalSegments;
      for (let i = 0, j = 0; i < positions.length; i += 3, j += 2) {
        position.fromArray(positions, i);
        normal.copy(position);
        normal.x -= Math.sign(normal.x) * halfSegmentSize;
        normal.y -= Math.sign(normal.y) * halfSegmentSize;
        normal.z -= Math.sign(normal.z) * halfSegmentSize;
        normal.normalize();
        positions[i + 0] = box.x * Math.sign(position.x) + normal.x * radius;
        positions[i + 1] = box.y * Math.sign(position.y) + normal.y * radius;
        positions[i + 2] = box.z * Math.sign(position.z) + normal.z * radius;
        normals[i + 0] = normal.x;
        normals[i + 1] = normal.y;
        normals[i + 2] = normal.z;
        const side = Math.floor(i / faceTris);
        switch (side) {
          case 0:
            faceDirVector.set(1, 0, 0);
            uvs[j + 0] = getUv(faceDirVector, normal, "z", "y", radius, depth);
            uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "z", radius, height);
            break;
          case 1:
            faceDirVector.set(-1, 0, 0);
            uvs[j + 0] = 1 - getUv(faceDirVector, normal, "z", "y", radius, depth);
            uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "z", radius, height);
            break;
          case 2:
            faceDirVector.set(0, 1, 0);
            uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "z", radius, width);
            uvs[j + 1] = getUv(faceDirVector, normal, "z", "x", radius, depth);
            break;
          case 3:
            faceDirVector.set(0, -1, 0);
            uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "z", radius, width);
            uvs[j + 1] = 1 - getUv(faceDirVector, normal, "z", "x", radius, depth);
            break;
          case 4:
            faceDirVector.set(0, 0, 1);
            uvs[j + 0] = 1 - getUv(faceDirVector, normal, "x", "y", radius, width);
            uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "x", radius, height);
            break;
          case 5:
            faceDirVector.set(0, 0, -1);
            uvs[j + 0] = getUv(faceDirVector, normal, "x", "y", radius, width);
            uvs[j + 1] = 1 - getUv(faceDirVector, normal, "y", "x", radius, height);
            break;
        }
      }
    }
    /**
     * Factory method for creating an instance of this class from the given
     * JSON object.
     *
     * @param {Object} data - A JSON object representing the serialized geometry.
     * @returns {RoundedBoxGeometry} A new instance.
     */
    static fromJSON(data) {
      return new _RoundedBoxGeometry(
        data.width,
        data.height,
        data.depth,
        data.segments,
        data.radius
      );
    }
  };

  // pixel-racing/src/kart/kartSpecs.ts
  var DIM = {
    length: 1.82,
    width: 1.16,
    height: 0.67,
    wheelbase: 1.045,
    frontAxleZ: 1.045 / 2,
    rearAxleZ: -1.045 / 2,
    frontTireR: 0.127,
    // 10x4.50-5
    frontTireW: 0.114,
    rearTireR: 0.14,
    // 11x7.10-5
    rearTireW: 0.18,
    rimR: 0.066,
    frontTrackHalf: 0.465,
    rearTrackHalf: 0.49
  };

  // pixel-racing/src/kart/driverModel.ts
  var THREE11 = __toESM(require_three(), 1);
  var Y_AXIS = new THREE11.Vector3(0, 1, 0);
  var DriverModel = class {
    constructor(livery, mats) {
      __publicField(this, "group", new THREE11.Group());
      __publicField(this, "torso", new THREE11.Group());
      __publicField(this, "head", new THREE11.Group());
      __publicField(this, "helmetMesh");
      __publicField(this, "arms", []);
      __publicField(this, "legs", []);
      /** Kart-space position of the hip centre (driver origin). */
      __publicField(this, "hip", new THREE11.Vector3(-0.04, 0.15, -0.23));
      __publicField(this, "scale", 1);
      __publicField(this, "tmpA", new THREE11.Vector3());
      __publicField(this, "tmpB", new THREE11.Vector3());
      __publicField(this, "tmpC", new THREE11.Vector3());
      __publicField(this, "lean", 0);
      __publicField(this, "headTilt", 0);
      const suitMat = new THREE11.MeshStandardMaterial({ color: livery.suit, roughness: 0.75, vertexColors: true });
      const limbMat = new THREE11.MeshStandardMaterial({ color: livery.suit, roughness: 0.75 });
      const accentMat = new THREE11.MeshStandardMaterial({ color: livery.accent, roughness: 0.55 });
      const gloveMat = new THREE11.MeshStandardMaterial({ color: livery.accent, roughness: 0.6 });
      this.group.position.copy(this.hip);
      this.group.add(this.torso);
      const spineDir = new THREE11.Vector3(0, 0.42, -0.14).normalize();
      const rings = [];
      const specs = [
        // t along spine (m), half-width, half-depth
        [-0.04, 0.12, 0.09],
        [0.02, 0.165, 0.11],
        [0.12, 0.15, 0.1],
        [0.24, 0.17, 0.11],
        [0.34, 0.19, 0.105],
        [0.41, 0.17, 0.09],
        [0.45, 0.07, 0.06]
      ];
      const side = new THREE11.Vector3(1, 0, 0);
      const fwd = new THREE11.Vector3().crossVectors(side, spineDir).normalize();
      const seg = 22;
      for (const [t, a, b] of specs) {
        const c = spineDir.clone().multiplyScalar(t);
        const ring = [];
        for (let i = 0; i < seg; i++) {
          const ang = i / seg * Math.PI * 2;
          const cs = Math.cos(ang);
          const sn = Math.sin(ang);
          const x = a * Math.sign(cs) * Math.pow(Math.abs(cs), 2 / 2.6);
          const y = b * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / 2.6);
          ring.push(c.clone().addScaledVector(side, x).addScaledVector(fwd, y));
        }
        rings.push(ring);
      }
      const black = new THREE11.Color(1381653);
      const white = new THREE11.Color(16777215);
      const accent = new THREE11.Color(livery.accent);
      const torsoGeo = buildRingMesh(rings, (ri, pi) => {
        const ang = pi / seg * Math.PI * 2;
        const sideAmt = Math.abs(Math.cos(ang));
        if (ri >= 4) return black;
        if (sideAmt > 0.86) return black;
        if (ri === 2 && Math.sin(ang) > 0.2) return accent;
        return white;
      });
      const torsoMesh = new THREE11.Mesh(torsoGeo, suitMat);
      torsoMesh.castShadow = true;
      this.torso.add(torsoMesh);
      const neckTop = spineDir.clone().multiplyScalar(0.5);
      this.head.position.copy(neckTop);
      this.torso.add(this.head);
      const neck = new THREE11.Mesh(new THREE11.CylinderGeometry(0.05, 0.055, 0.09, 12), mats.black);
      neck.position.set(0, -0.02, 0);
      this.head.add(neck);
      const hGeo = new THREE11.SphereGeometry(0.135, 32, 24);
      hGeo.scale(0.93, 1, 1.08);
      const helmetMat = new THREE11.MeshPhysicalMaterial({
        map: helmet(livery.helmet, livery.helmet2),
        roughness: 0.25,
        clearcoat: 0.8,
        clearcoatRoughness: 0.12
      });
      this.helmetMesh = new THREE11.Mesh(hGeo, helmetMat);
      this.helmetMesh.rotation.y = Math.PI / 2;
      this.helmetMesh.position.set(0, 0.13, 0.01);
      this.helmetMesh.castShadow = true;
      this.head.add(this.helmetMesh);
      const visorGeo = new THREE11.SphereGeometry(0.139, 28, 10, Math.PI / 2 - 0.95, 1.9, 1.28, 0.5);
      visorGeo.scale(0.93, 1, 1.08);
      const visor = new THREE11.Mesh(
        visorGeo,
        new THREE11.MeshPhysicalMaterial({
          color: 790034,
          metalness: 0.7,
          roughness: 0.06,
          iridescence: 1,
          iridescenceIOR: 1.6,
          iridescenceThicknessRange: [250, 700],
          envMapIntensity: 1.6
        })
      );
      visor.position.copy(this.helmetMesh.position);
      this.head.add(visor);
      const chin = new THREE11.Mesh(new THREE11.BoxGeometry(0.06, 0.02, 0.02), accentMat);
      chin.position.set(0, 0.03, 0.14);
      this.head.add(chin);
      this.helmetMesh.userData.hideInCockpit = true;
      visor.userData.hideInCockpit = true;
      chin.userData.hideInCockpit = true;
      const mkLimb = (root, l1, l2, r1, r2, endGeo, endMat, pole, parent) => {
        const upper = new THREE11.Mesh(new THREE11.CapsuleGeometry(r1, l1 - r1, 4, 10), limbMat);
        const lower = new THREE11.Mesh(new THREE11.CapsuleGeometry(r2, l2 - r2, 4, 10), limbMat);
        const end = new THREE11.Mesh(endGeo, endMat);
        [upper, lower, end].forEach((m) => {
          m.castShadow = true;
          parent.add(m);
        });
        return { upper, lower, end, l1, l2, root, pole };
      };
      const glove = new THREE11.SphereGeometry(1, 12, 8);
      glove.scale(0.042, 0.036, 0.058);
      const boot = new RoundedBoxGeometry(0.085, 0.075, 0.2, 2, 0.025);
      boot.translate(0, 0, 0.06);
      const bootMat = new THREE11.MeshStandardMaterial({ color: livery.accent, roughness: 0.5 });
      for (const s of [1, -1]) {
        this.arms.push(
          mkLimb(new THREE11.Vector3(0.175 * s, 0.37, -0.15), 0.31, 0.3, 0.047, 0.04, glove, gloveMat, new THREE11.Vector3(0.9 * s, -0.8, 0.1), this.group)
        );
      }
      for (const s of [1, -1]) {
        this.legs.push(
          mkLimb(new THREE11.Vector3(0.085 * s, 0, 0.03), 0.43, 0.41, 0.066, 0.05, boot, bootMat, new THREE11.Vector3(0.25 * s, 1, 0.2), this.group)
        );
      }
    }
    setHeight(cm) {
      this.scale = cm / 175;
      this.group.scale.setScalar(this.scale);
    }
    /**
     * @param hands kart-space grip targets [left, right]
     * @param feet kart-space pedal targets [left, right]
     */
    update(hands, feet, latG, longG, dt) {
      const k = 1 - Math.exp(-8 * dt);
      this.lean += (clamp(latG * 0.11, -0.2, 0.2) - this.lean) * k;
      this.headTilt += (clamp(-latG * 0.16, -0.3, 0.3) - this.headTilt) * k;
      this.torso.rotation.set(clamp(-longG * 0.05, -0.08, 0.08), 0, this.lean);
      this.head.rotation.set(0, 0, this.headTilt);
      this.torso.updateMatrix();
      const inv = 1 / this.scale;
      for (let i = 0; i < 2; i++) {
        const arm = this.arms[i];
        const root = this.tmpA.copy(arm.root).applyMatrix4(this.torso.matrix);
        const target = this.tmpC.copy(hands[i]).sub(this.hip).multiplyScalar(inv);
        this.solve(arm, root, target);
        const leg = this.legs[i];
        const lroot = this.tmpA.copy(leg.root);
        const ltarget = this.tmpC.copy(feet[i]).sub(this.hip).multiplyScalar(inv);
        this.solve(leg, lroot, ltarget, true);
      }
    }
    solve(limb, A, C, isLeg = false) {
      const { l1, l2 } = limb;
      const d = this.tmpB.copy(C).sub(A);
      let dist = d.length();
      const straight = (l1 + l2) * 0.98;
      if (!isLeg && dist > straight) {
        A.addScaledVector(d, Math.min(dist - straight, 0.05) / dist);
        dist = d.copy(C).sub(A).length();
      }
      dist = clamp(dist, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
      const dir = d.normalize();
      const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
      const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
      const pole = limb.pole.clone().addScaledVector(dir, -limb.pole.dot(dir)).normalize();
      const B = A.clone().addScaledVector(dir, a).addScaledVector(pole, h);
      const end = A.clone().addScaledVector(dir, dist);
      placeBone(limb.upper, A, B);
      placeBone(limb.lower, B, end);
      limb.end.position.copy(end);
      if (isLeg) {
        limb.end.rotation.set(-0.75, 0, 0);
      } else {
        limb.end.quaternion.setFromUnitVectors(new THREE11.Vector3(0, 0, 1), end.clone().sub(B).normalize());
      }
    }
  };
  function placeBone(mesh, a, b) {
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    const dir = b.clone().sub(a);
    const len = dir.length();
    if (len < 1e-5) return;
    mesh.quaternion.setFromUnitVectors(Y_AXIS, dir.divideScalar(len));
  }
  function buildRingMesh(rings, color) {
    const nR = rings.length;
    const nP = rings[0].length;
    const pos = [];
    const col = [];
    const idx = [];
    for (let i = 0; i < nR; i++)
      for (let j = 0; j < nP; j++) {
        const p = rings[i][j];
        pos.push(p.x, p.y, p.z);
        const c = color(i, j);
        col.push(c.r, c.g, c.b);
      }
    for (let i = 0; i < nR - 1; i++)
      for (let j = 0; j < nP; j++) {
        const a = i * nP + j;
        const b = i * nP + (j + 1) % nP;
        const c = a + nP;
        const d = b + nP;
        idx.push(a, b, c, b, d, c);
      }
    const addCap = (ri, flip) => {
      const center = rings[ri].reduce((acc, p) => acc.add(p), new THREE11.Vector3()).divideScalar(nP);
      const ci = pos.length / 3;
      pos.push(center.x, center.y, center.z);
      const c = color(ri, 0);
      col.push(c.r, c.g, c.b);
      for (let j = 0; j < nP; j++) {
        const a = ri * nP + j;
        const b = ri * nP + (j + 1) % nP;
        if (flip) idx.push(ci, b, a);
        else idx.push(ci, a, b);
      }
    };
    addCap(0, true);
    addCap(nR - 1, false);
    const g = new THREE11.BufferGeometry();
    g.setAttribute("position", new THREE11.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE11.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const n = g.getAttribute("normal");
    let score = 0;
    for (let i = 0; i < nR; i++) {
      const center = rings[i].reduce((acc, p) => acc.add(p), new THREE11.Vector3()).divideScalar(nP);
      for (let j = 0; j < nP; j++) {
        const k = i * nP + j;
        score += (pos[k * 3] - center.x) * n.getX(k) + (pos[k * 3 + 1] - center.y) * n.getY(k) + (pos[k * 3 + 2] - center.z) * n.getZ(k);
      }
    }
    if (score < 0) {
      for (let k = 0; k < idx.length; k += 3) {
        const t = idx[k + 1];
        idx[k + 1] = idx[k + 2];
        idx[k + 2] = t;
      }
      g.setIndex(idx);
      g.computeVertexNormals();
    }
    g.setAttribute("uv", new THREE11.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    return g;
  }

  // pixel-racing/src/kart/kartModel.ts
  var LIVERIES = [
    { name: "You", code: "YOU", number: 1, accent: 14680091, accent2: 1118481, helmet: "#e0001b", helmet2: "#111111" },
    { name: "Haruto Sato", code: "SAT", number: 7, accent: 1402367, accent2: 662080, helmet: "#1565ff", helmet2: "#ffd400" },
    { name: "Mia Keller", code: "KEL", number: 22, accent: 16761856, accent2: 1118481, helmet: "#ffc400", helmet2: "#111111" },
    { name: "Yuki Tanaka", code: "TAN", number: 11, accent: 1291115, accent2: 736037, helmet: "#13b36b", helmet2: "#ffffff" },
    { name: "Lucas Moreau", code: "MOR", number: 4, accent: 16738816, accent2: 2822656, helmet: "#ff6a00", helmet2: "#1b1b1b" },
    { name: "Aiko Mori", code: "AIK", number: 31, accent: 10173695, accent2: 1837110, helmet: "#9b3cff", helmet2: "#ff4fa3" },
    { name: "Diego Ruiz", code: "RUI", number: 16, accent: 47060, accent2: 340026, helmet: "#00b7d4", helmet2: "#ffffff" },
    { name: "Sofia Rossi", code: "ROS", number: 9, accent: 16727950, accent2: 3803679, helmet: "#ff3f8e", helmet2: "#111111" }
  ];
  var hex = (n) => "#" + n.toString(16).padStart(6, "0");
  function makeMaterials(livery) {
    return {
      bodyVC: new THREE12.MeshPhysicalMaterial({
        color: 15000799,
        roughness: 0.46,
        clearcoat: 0.3,
        clearcoatRoughness: 0.3,
        envMapIntensity: 0.75,
        vertexColors: true
      }),
      frame: new THREE12.MeshPhysicalMaterial({
        color: 12784156,
        roughness: 0.28,
        metalness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.1
      }),
      black: new THREE12.MeshStandardMaterial({ color: 1250069, roughness: 0.55 }),
      seat: new THREE12.MeshPhysicalMaterial({ color: 1315862, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.3, side: THREE12.DoubleSide }),
      carbon: new THREE12.MeshPhysicalMaterial({ map: carbon(), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 }),
      rubber: new THREE12.MeshStandardMaterial({ color: 1710619, roughness: 0.88 }),
      rim: new THREE12.MeshStandardMaterial({ color: 2039843, metalness: 0.75, roughness: 0.33 }),
      steel: new THREE12.MeshStandardMaterial({ color: 14080220, metalness: 1, roughness: 0.2 }),
      alu: new THREE12.MeshStandardMaterial({ color: 10725035, metalness: 0.9, roughness: 0.38 }),
      engine: new THREE12.MeshStandardMaterial({ color: 2631980, metalness: 0.45, roughness: 0.48 }),
      tank: new THREE12.MeshPhysicalMaterial({
        color: 15921124,
        roughness: 0.25,
        transparent: true,
        opacity: 0.82,
        clearcoat: 0.4
      }),
      fuel: new THREE12.MeshStandardMaterial({ color: 13214785, roughness: 0.3, transparent: true, opacity: 0.55 }),
      accent: new THREE12.MeshStandardMaterial({ color: livery.accent, roughness: 0.4 }),
      yellow: new THREE12.MeshStandardMaterial({ color: 16765466, roughness: 0.5 }),
      mirror: new THREE12.MeshStandardMaterial({ color: 16777215, metalness: 1, roughness: 0.02 }),
      sidewall: new THREE12.MeshStandardMaterial({
        map: tireSidewall(),
        transparent: true,
        roughness: 0.7,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2
      }),
      disc: new THREE12.MeshStandardMaterial({ map: brakeDisc(), metalness: 0.8, roughness: 0.35 }),
      number: new THREE12.MeshStandardMaterial({ map: numberPlate(livery.number, hex(livery.accent)), roughness: 0.45 })
    };
  }
  var KartModel = class {
    constructor(livery, detail = "race", withDriver = true) {
      __publicField(this, "root", new THREE12.Group());
      // world transform
      __publicField(this, "body", new THREE12.Group());
      // pitch/roll
      __publicField(this, "parts", {});
      __publicField(this, "explodeOffsets", {});
      __publicField(this, "basePos", {});
      __publicField(this, "steerPivots", []);
      __publicField(this, "frontSpin", []);
      __publicField(this, "rearSpin", new THREE12.Group());
      __publicField(this, "steerColumn", new THREE12.Group());
      __publicField(this, "steeringWheel", new THREE12.Group());
      __publicField(this, "pedalGroup", new THREE12.Group());
      __publicField(this, "throttlePedal", new THREE12.Group());
      __publicField(this, "brakePedal", new THREE12.Group());
      __publicField(this, "driver", null);
      __publicField(this, "mats");
      __publicField(this, "livery");
      __publicField(this, "detail");
      __publicField(this, "frontAngle", 0);
      __publicField(this, "rearAngle", 0);
      __publicField(this, "vib", 0);
      __publicField(this, "columnTilt", 0);
      // extra tilt (rad) for driver-fit adjustment
      __publicField(this, "pedalSlide", 0);
      // metres, + = towards driver
      __publicField(this, "tmpV", new THREE12.Vector3());
      __publicField(this, "hands", [new THREE12.Vector3(), new THREE12.Vector3()]);
      __publicField(this, "feet", [new THREE12.Vector3(), new THREE12.Vector3()]);
      // ---------------------------------------------------------------- runtime
      __publicField(this, "explodeT", 0);
      this.livery = livery;
      this.detail = detail;
      this.mats = makeMaterials(livery);
      this.root.add(this.body);
      this.root.name = `kart-${livery.code}`;
      this.buildChassis();
      this.buildBodywork();
      this.buildSeatAndFloor();
      this.buildEngine();
      this.buildRearAxle();
      this.buildFrontWheels();
      this.buildSteering();
      this.buildPedals();
      this.buildExtras();
      if (withDriver) {
        this.driver = new DriverModel(
          { suit: 16185076, accent: livery.accent, helmet: livery.helmet, helmet2: livery.helmet2 },
          { black: this.mats.black }
        );
        this.addPart("driver", this.driver.group, v3(0, 0.9, -0.3));
      }
      this.root.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = detail === "showroom";
        }
      });
      if (detail !== "showroom") {
        this.mergeStatic();
        this.rearSpin.children.filter((c) => !c.isMesh).forEach(flatten);
        [...this.frontSpin, this.rearSpin, this.steeringWheel, this.steerColumn].forEach(collapse);
      }
      if (detail === "ghost") this.applyGhost();
      this.update({ steerAngle: 0, speed: 0, throttle: 0, brake: 0, latG: 0, longG: 0, pitch: 0, roll: 0, rpm: 0 }, 0);
    }
    addPart(name, obj, explode, parent = this.body) {
      obj.name = name;
      this.parts[name] = obj;
      this.explodeOffsets[name] = explode;
      this.basePos[name] = obj.position.clone();
      parent.add(obj);
    }
    group(name, explode, ...meshes) {
      const g = new THREE12.Group();
      meshes.forEach((m) => g.add(m));
      this.addPart(name, g, explode);
      return g;
    }
    // ---------------------------------------------------------------- chassis
    buildChassis() {
      const m = this.mats.frame;
      const R2 = 0.015;
      const geos = [];
      const mirror = (pts) => pts.map((p) => v3(-p.x, p.y, p.z));
      const both = (pts, r = R2) => {
        geos.push(tube(pts, r));
        geos.push(tube(mirror(pts), r));
      };
      both([v3(0.13, 0.06, 0.74), v3(0.19, 0.058, 0.58), v3(0.24, 0.058, 0.3), v3(0.29, 0.06, -0.08), v3(0.33, 0.07, -0.38), v3(0.31, 0.085, -0.62)]);
      both([v3(0.24, 0.06, 0.36), v3(0.42, 0.1, 0.32), v3(0.46, 0.105, 0), v3(0.45, 0.1, -0.26), v3(0.33, 0.07, -0.34)], 0.012);
      geos.push(tube([v3(-0.4, 0.125, 0.5225), v3(-0.3, 0.1, 0.52), v3(0, 0.07, 0.52), v3(0.3, 0.1, 0.52), v3(0.4, 0.125, 0.5225)], R2));
      geos.push(tube([v3(-0.13, 0.06, 0.74), v3(0, 0.055, 0.77), v3(0.13, 0.06, 0.74)], R2));
      geos.push(tube([v3(-0.3, 0.09, 0.62), v3(-0.22, 0.1, 0.8), v3(0, 0.1, 0.84), v3(0.22, 0.1, 0.8), v3(0.3, 0.09, 0.62)], 0.011));
      geos.push(tube([v3(-0.29, 0.06, -0.08), v3(0, 0.055, -0.08), v3(0.29, 0.06, -0.08)], R2));
      geos.push(tube([v3(-0.33, 0.07, -0.38), v3(0, 0.065, -0.38), v3(0.33, 0.07, -0.38)], R2));
      geos.push(
        tube([v3(-0.31, 0.085, -0.62), v3(-0.46, 0.13, -0.78), v3(-0.2, 0.15, -0.86), v3(0.2, 0.15, -0.86), v3(0.46, 0.13, -0.78), v3(0.31, 0.085, -0.62)], 0.013)
      );
      both([v3(0.2, 0.07, -0.38), v3(0.19, 0.25, -0.44), v3(0.17, 0.4, -0.47)], 0.01);
      both([v3(0.12, 0.06, 0.56), v3(0.03, 0.14, 0.51)], 0.012);
      both([v3(0.24, 0.058, 0.3), v3(0.05, 0.056, 0.1)], 0.011);
      const chassis = new THREE12.Mesh(mergeGeometries(geos.map(nonIndexed)), m);
      const hangerGeo = new RoundedBoxGeometry(0.02, 0.1, 0.08, 1, 8e-3);
      const hangers = [];
      for (const x of [-0.31, 0.31]) {
        const h = new THREE12.Mesh(hangerGeo, m);
        h.position.set(x, 0.12, -0.5225);
        hangers.push(h);
      }
      this.group("chassis", v3(0, 0, 0), chassis, ...hangers);
    }
    // --------------------------------------------------------------- bodywork
    buildBodywork() {
      const accent = new THREE12.Color(this.livery.accent);
      const accent2 = new THREE12.Color(this.livery.accent2);
      const white = new THREE12.Color(1, 1, 1);
      const SEG = this.detail === "showroom" ? 56 : 40;
      const podKeys = [
        // z,     cx,    cy,    a,     b,     n
        [0.39, 0.47, 0.125, 0.03, 0.035, 2.4],
        [0.365, 0.472, 0.135, 0.078, 0.07, 3],
        [0.3, 0.476, 0.145, 0.1, 0.085, 3.8],
        [0.15, 0.481, 0.158, 0.106, 0.098, 4.2],
        [-0.03, 0.484, 0.19, 0.106, 0.128, 4.2],
        [-0.18, 0.484, 0.235, 0.1, 0.165, 4],
        [-0.29, 0.478, 0.27, 0.085, 0.15, 3.6],
        [-0.36, 0.47, 0.325, 0.07, 0.085, 3.2],
        [-0.42, 0.462, 0.36, 0.05, 0.045, 2.6],
        [-0.445, 0.458, 0.365, 0.02, 0.02, 2.2]
      ];
      const podRings = podKeys.map(
        ([z, cx, cy, a, b, n]) => superellipse(a, b, n, SEG).map((p) => {
          const groove = p.x > a * 0.55 ? 0.011 * Math.exp(-(((p.y + 0.012) / 0.022) ** 2)) : 0;
          return v3(cx + p.x - groove, cy + p.y, z);
        })
      );
      const podSteps = this.detail === "showroom" ? 10 : 6;
      const podRingCount = (podKeys.length - 1) * podSteps + 1;
      const podColor = (ri, pi) => {
        const t = pi / SEG * Math.PI * 2;
        const along = ri / (podRingCount - 1);
        if (along < 0.08) return white;
        const lo = 0.1 + along * 0.1;
        if (t > lo * Math.PI && t < (lo + 0.13) * Math.PI) return accent;
        if (t > (lo + 0.13) * Math.PI && t < (lo + 0.16) * Math.PI) return accent2;
        return white;
      };
      const podGeoL = loftRings(interpolateRings(podRings, podSteps), { capStart: true, capEnd: true, colorFn: podColor });
      const podL = new THREE12.Mesh(podGeoL, this.mats.bodyVC);
      const podR = new THREE12.Mesh(mirrorX(podGeoL), this.mats.bodyVC);
      const numGeo = new THREE12.PlaneGeometry(0.12, 0.12);
      const numL = new THREE12.Mesh(numGeo, this.mats.number);
      numL.position.set(0.5885, 0.23, -0.2);
      numL.rotation.y = Math.PI / 2;
      const numR = new THREE12.Mesh(numGeo, this.mats.number);
      numR.position.set(-0.5885, 0.23, -0.2);
      numR.rotation.y = -Math.PI / 2;
      this.group("podL", v3(0.55, 0.12, 0), podL, numL);
      this.group("podR", v3(-0.55, 0.12, 0), podR, numR);
      const noseRings = [];
      const nxs = [-0.57, -0.555, -0.52, -0.45, -0.33, -0.18, 0, 0.18, 0.33, 0.45, 0.52, 0.555, 0.57];
      for (const x of nxs) {
        const s = x / 0.56;
        const ax = Math.abs(x);
        const end = ax > 0.54 ? ax > 0.56 ? 0.25 : 0.7 : 1;
        const zc = 0.8 - 0.05 * s ** 4;
        const dz = (0.112 - 0.045 * s * s) * end;
        const yc = 0.14 + 0.065 * s ** 4;
        const dy = (0.082 - 8e-3 * s * s) * end;
        noseRings.push(
          superellipse(dz, dy, 3.4, SEG).map((p) => {
            const shear = -p.x * 0.34;
            const scoop = p.x > 0 && p.y > 0 ? 0.012 * Math.sin(p.y / dy * Math.PI) * (1 - Math.abs(s)) : 0;
            return v3(x, yc + p.y + shear * (p.y > 0 ? 1 : 0.25), zc + p.x - scoop);
          })
        );
      }
      const noseColor = (_ri, _pi, p) => {
        if (p.y > 0.18 && Math.abs(p.x) < 0.05) return accent;
        if (p.y > 0.18 && Math.abs(p.x) < 0.064) return accent2;
        return white;
      };
      const nose = new THREE12.Mesh(loftRings(interpolateRings(noseRings, this.detail === "showroom" ? 7 : 4), { capStart: true, capEnd: true, colorFn: noseColor }), this.mats.bodyVC);
      this.group("nose", v3(0, 0.12, 0.55), nose);
      const fairKeys = [
        // z,    half-width, top y, bottom y
        [0.675, 0.17, 0.25, 0.165],
        [0.62, 0.225, 0.305, 0.14],
        [0.54, 0.258, 0.375, 0.13],
        [0.46, 0.27, 0.44, 0.135],
        [0.395, 0.255, 0.485, 0.17],
        [0.355, 0.22, 0.5, 0.235]
      ];
      const TH = 0.014;
      const HS = this.detail === "showroom" ? 28 : 18;
      const fairRings = fairKeys.map(([z, w, yt, yb]) => {
        const h = yt - yb;
        const taper = (p, hh) => v3(p.x * (1 - 0.32 * Math.max(0, p.y / hh) ** 1.5), yb + p.y, z);
        const outer = superellipse(w, h, 3.6, HS, 0, Math.PI).map((p) => taper(p, h));
        const inner = superellipse(w - TH, h - TH, 3.6, HS, 0, Math.PI).map((p) => taper(p, h - TH)).reverse();
        return [...outer, ...inner];
      });
      const fairColor = (_ri, _pi, p) => {
        if (p.z > 0.43 && p.z < 0.5 && p.y > 0.33) return accent;
        if (p.z >= 0.5 && p.z < 0.52 && p.y > 0.3) return accent2;
        return white;
      };
      const fairing = new THREE12.Mesh(loftRings(interpolateRings(fairRings, this.detail === "showroom" ? 8 : 5), { colorFn: fairColor }), this.mats.bodyVC);
      const fairMatDS = this.mats.bodyVC.clone();
      fairMatDS.side = THREE12.DoubleSide;
      fairing.material = fairMatDS;
      const plate = new THREE12.Mesh(new THREE12.PlaneGeometry(0.13, 0.13), this.mats.number);
      plate.position.set(0, 0.302, 0.632);
      plate.rotation.x = -0.82;
      this.group("fairing", v3(0, 0.42, 0.28), fairing, plate);
      const bRings = [];
      const bxs = [-0.585, -0.57, -0.52, -0.4, -0.2, 0, 0.2, 0.4, 0.52, 0.57, 0.585];
      for (const x of bxs) {
        const s = x / 0.56;
        const end = Math.abs(x) > 0.56 ? Math.abs(x) > 0.58 ? 0.3 : 0.75 : 1;
        const zc = -0.83 + 0.075 * s ** 4;
        const dz = 0.074 * end;
        const yc = 0.165 + 0.035 * s * s;
        const dy = (0.095 + 0.025 * s * s) * end;
        bRings.push(superellipse(dz, dy, 3.4, SEG).map((p) => v3(x, yc + p.y, zc + p.x)));
      }
      const bColor = (_ri, pi, p) => {
        const t = pi / SEG;
        if (Math.abs(p.x) < 0.5 && t > 0.3 && t < 0.345) return accent;
        if (Math.abs(p.x) < 0.5 && t >= 0.345 && t < 0.36) return accent2;
        return white;
      };
      const bumper = new THREE12.Mesh(loftRings(interpolateRings(bRings, this.detail === "showroom" ? 6 : 3), { capStart: true, capEnd: true, colorFn: bColor }), this.mats.bodyVC);
      this.group("bumper", v3(0, 0.1, -0.55), bumper);
    }
    // ---------------------------------------------------- seat, floor, tank
    buildSeatAndFloor() {
      const spine = [v3(-0.04, 0.12, 0.04), v3(-0.04, 0.128, -0.1), v3(-0.04, 0.14, -0.24), v3(-0.04, 0.2, -0.36), v3(-0.04, 0.35, -0.43), v3(-0.04, 0.52, -0.48), v3(-0.04, 0.625, -0.5)];
      const depth = [0.05, 0.072, 0.08, 0.09, 0.1, 0.09, 0.07];
      const width = [0.165, 0.185, 0.198, 0.2, 0.2, 0.2, 0.19];
      const HS = 12;
      const rings = spine.map((p, i) => {
        const prev = spine[Math.max(0, i - 1)];
        const next = spine[Math.min(spine.length - 1, i + 1)];
        const T = next.clone().sub(prev).normalize();
        const N = v3(0, -T.z, T.y).normalize();
        const X = v3(1, 0, 0);
        const W = width[i];
        const D = depth[i];
        const outer = [];
        const inner = [];
        for (let k = 0; k <= HS; k++) {
          const t = k / HS * Math.PI;
          const cx = -Math.cos(t);
          const sy = -Math.sin(t);
          outer.push(p.clone().addScaledVector(X, cx * W).addScaledVector(N, sy * D));
          inner.push(p.clone().addScaledVector(X, cx * (W - 8e-3)).addScaledVector(N, sy * (D - 8e-3)));
        }
        return [...outer, ...inner.reverse()];
      });
      const seat = new THREE12.Mesh(loftRings(interpolateRings(rings, 4)), this.mats.seat);
      const guard = new THREE12.Mesh(new RoundedBoxGeometry(0.012, 0.16, 0.16, 1, 5e-3), this.mats.seat);
      guard.position.set(0.17, 0.42, -0.46);
      guard.rotation.x = 0.35;
      this.group("seat", v3(0, 0.55, -0.1), seat, guard);
      const floor = new THREE12.Mesh(
        flatPlate(
          [
            [-0.17, 0.72],
            [0.17, 0.72],
            [0.27, -0.2],
            [-0.27, -0.2]
          ],
          6e-3
        ),
        this.mats.carbon
      );
      floor.position.y = 0.045;
      this.group("floor", v3(0, -0.1, 0), floor);
      const tank = new THREE12.Mesh(new RoundedBoxGeometry(0.12, 0.13, 0.19, 3, 0.03), this.mats.tank);
      tank.position.set(0, 0.125, 0.34);
      const fuel = new THREE12.Mesh(new RoundedBoxGeometry(0.1, 0.07, 0.17, 2, 0.02), this.mats.fuel);
      fuel.position.set(0, 0.095, 0.34);
      const cap = new THREE12.Mesh(new THREE12.CylinderGeometry(0.022, 0.022, 0.02, 16), this.mats.black);
      cap.position.set(0, 0.2, 0.38);
      this.group("tank", v3(0, 0.3, 0.15), fuel, tank, cap);
      const box = new THREE12.Mesh(new RoundedBoxGeometry(0.11, 0.07, 0.15, 2, 0.01), this.mats.black);
      box.position.set(0.23, 0.095, 0.1);
      const transponder = new THREE12.Mesh(new RoundedBoxGeometry(0.05, 0.03, 0.07, 1, 6e-3), this.mats.yellow);
      transponder.position.set(0.23, 0.145, 0.1);
      this.group("weightbox", v3(0.32, 0.12, 0.15), box, transponder);
    }
    // ------------------------------------------------------------------ engine
    buildEngine() {
      const M = this.mats;
      const g = new THREE12.Group();
      const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
        const mesh = new THREE12.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.rotation.set(rx, ry, rz);
        g.add(mesh);
        return mesh;
      };
      add(new RoundedBoxGeometry(0.2, 0.012, 0.26, 1, 4e-3), M.alu, 0.31, 0.075, -0.23);
      add(new RoundedBoxGeometry(0.17, 0.15, 0.22, 3, 0.025), M.alu, 0.31, 0.155, -0.23);
      const cyl = new THREE12.Group();
      cyl.position.set(0.3, 0.25, -0.13);
      cyl.rotation.x = -0.55;
      g.add(cyl);
      const barrel = new THREE12.Mesh(new THREE12.CylinderGeometry(0.045, 0.045, 0.14, 16), M.alu);
      barrel.position.y = 0.05;
      cyl.add(barrel);
      for (let i = 0; i < 6; i++) {
        const fin = new THREE12.Mesh(new RoundedBoxGeometry(0.13, 6e-3, 0.12, 1, 3e-3), M.alu);
        fin.position.y = 0 + i * 0.022;
        cyl.add(fin);
      }
      const headCover = new THREE12.Mesh(new RoundedBoxGeometry(0.12, 0.05, 0.11, 2, 0.015), M.engine);
      headCover.position.y = 0.145;
      cyl.add(headCover);
      add(new RoundedBoxGeometry(0.19, 0.13, 0.2, 4, 0.04), M.black, 0.32, 0.3, -0.29);
      add(new THREE12.CylinderGeometry(0.058, 0.058, 0.07, 24), M.black, 0.3, 0.37, -0.02, 0, 0, Math.PI / 2);
      add(new THREE12.CylinderGeometry(0.06, 0.06, 8e-3, 24), M.accent, 0.338, 0.37, -0.02, 0, 0, Math.PI / 2);
      const carb = add(new RoundedBoxGeometry(0.05, 0.045, 0.05, 1, 8e-3), M.alu, 0.3, 0.33, -0.07);
      carb.name = "carb";
      add(new THREE12.SphereGeometry(0.014, 12, 8), M.black, 0.35, 0.34, -0.07);
      add(new THREE12.CylinderGeometry(0.05, 0.05, 0.19, 20), M.steel, 0.25, 0.29, -0.47, 0, 0, Math.PI / 2);
      add(new THREE12.CylinderGeometry(0.052, 0.052, 0.01, 20), M.alu, 0.155, 0.29, -0.47, 0, 0, Math.PI / 2);
      add(new THREE12.CylinderGeometry(0.052, 0.052, 0.01, 20), M.alu, 0.345, 0.29, -0.47, 0, 0, Math.PI / 2);
      g.add(new THREE12.Mesh(tube([v3(0.28, 0.33, -0.2), v3(0.25, 0.36, -0.3), v3(0.26, 0.33, -0.42)], 0.014), M.steel));
      add(new THREE12.CylinderGeometry(0.014, 0.014, 0.05, 12), M.steel, 0.21, 0.27, -0.53, Math.PI / 2 - 0.3, 0, 0);
      add(new THREE12.CylinderGeometry(0.02, 0.02, 0.07, 12), M.tank, 0.38, 0.27, -0.14);
      add(new THREE12.CylinderGeometry(0.03, 0.03, 0.025, 20), M.black, 0.205, 0.165, -0.24, 0, 0, Math.PI / 2);
      this.addPart("engine", g, v3(0.45, 0.42, 0));
      const beltPath = beltLoop(0.165, -0.24, 0.036, DIM.rearTireR, DIM.rearAxleZ, 0.088);
      const belt = new THREE12.Mesh(
        sweep(
          beltPath.map((p) => v3(0.2, p.y, p.x)),
          [new THREE12.Vector2(-3e-3, -0.011), new THREE12.Vector2(3e-3, -0.011), new THREE12.Vector2(3e-3, 0.011), new THREE12.Vector2(-3e-3, 0.011)],
          v3(1, 0, 0),
          { closedPath: true }
        ),
        this.mats.black
      );
      const tensioner = new THREE12.Mesh(new THREE12.CylinderGeometry(0.018, 0.018, 0.026, 16), this.mats.alu);
      tensioner.rotation.z = Math.PI / 2;
      tensioner.position.set(0.2, 0.108, -0.39);
      const arm = new THREE12.Mesh(new RoundedBoxGeometry(0.01, 0.012, 0.07, 1, 3e-3), this.mats.black);
      arm.position.set(0.215, 0.12, -0.36);
      arm.rotation.x = 0.4;
      this.group("belt", v3(0.2, 0.18, -0.08), belt, tensioner, arm);
    }
    // --------------------------------------------------------- rear axle/wheels
    buildRearAxle() {
      const M = this.mats;
      this.rearSpin.position.set(0, DIM.rearTireR, DIM.rearAxleZ);
      const axle = new THREE12.Mesh(new THREE12.CylinderGeometry(0.02, 0.02, 1.08, 16), M.steel);
      axle.rotation.z = Math.PI / 2;
      this.rearSpin.add(axle);
      const disc = new THREE12.Mesh(new THREE12.CylinderGeometry(0.085, 0.085, 8e-3, 32), [M.alu, M.disc, M.disc]);
      disc.rotation.z = Math.PI / 2;
      disc.position.x = -0.2;
      this.rearSpin.add(disc);
      const sprocket = new THREE12.Mesh(new THREE12.CylinderGeometry(0.086, 0.086, 0.024, 40), M.alu);
      sprocket.rotation.z = Math.PI / 2;
      sprocket.position.x = 0.2;
      this.rearSpin.add(sprocket);
      const sprocketHub = new THREE12.Mesh(new THREE12.CylinderGeometry(0.04, 0.04, 0.03, 20), M.black);
      sprocketHub.rotation.z = Math.PI / 2;
      sprocketHub.position.x = 0.2;
      this.rearSpin.add(sprocketHub);
      for (const s of [1, -1]) {
        const hub = new THREE12.Mesh(new THREE12.CylinderGeometry(0.032, 0.032, 0.07, 16), M.alu);
        hub.rotation.z = Math.PI / 2;
        hub.position.x = s * 0.37;
        this.rearSpin.add(hub);
        const pin = new THREE12.Mesh(new THREE12.CylinderGeometry(6e-3, 6e-3, 0.05, 8), M.frame);
        pin.position.set(s * 0.37, 0.034, 0);
        this.rearSpin.add(pin);
      }
      const wl = this.makeWheel(DIM.rearTireR, DIM.rearTireW, 1);
      wl.position.x = DIM.rearTrackHalf;
      const wr = this.makeWheel(DIM.rearTireR, DIM.rearTireW, -1);
      wr.position.x = -DIM.rearTrackHalf;
      this.rearSpin.add(wl, wr);
      this.parts["wheelRL"] = wl;
      this.parts["wheelRR"] = wr;
      this.explodeOffsets["wheelRL"] = v3(0.35, 0, 0);
      this.explodeOffsets["wheelRR"] = v3(-0.35, 0, 0);
      this.basePos["wheelRL"] = wl.position.clone();
      this.basePos["wheelRR"] = wr.position.clone();
      this.addPart("axle", this.rearSpin, v3(0, 0, -0.32));
      const caliper = new THREE12.Mesh(new RoundedBoxGeometry(0.03, 0.05, 0.06, 1, 8e-3), M.black);
      caliper.position.set(-0.2, DIM.rearTireR + 0.075, DIM.rearAxleZ + 0.02);
      const calRed = new THREE12.Mesh(new RoundedBoxGeometry(0.032, 0.02, 0.04, 1, 5e-3), M.frame);
      calRed.position.copy(caliper.position).add(v3(0, 0.02, 0));
      this.group("caliper", v3(0, 0.05, -0.32), caliper, calRed);
    }
    // ------------------------------------------------------------ front wheels
    buildFrontWheels() {
      for (const s of [1, -1]) {
        const pivot = new THREE12.Group();
        pivot.position.set(s * 0.4, DIM.frontTireR, DIM.frontAxleZ);
        const upright = new THREE12.Mesh(new RoundedBoxGeometry(0.025, 0.09, 0.04, 1, 6e-3), this.mats.frame);
        upright.position.set(0, 0.01, 0);
        pivot.add(upright);
        const stub = new THREE12.Mesh(new THREE12.CylinderGeometry(0.012, 0.012, 0.08, 10), this.mats.steel);
        stub.rotation.z = Math.PI / 2;
        stub.position.x = s * 0.035;
        pivot.add(stub);
        const steerArm = new THREE12.Mesh(new RoundedBoxGeometry(0.012, 0.012, 0.07, 1, 4e-3), this.mats.alu);
        steerArm.position.set(-s * 0.02, 0.03, -0.045);
        steerArm.rotation.y = s * 0.4;
        pivot.add(steerArm);
        const spin = this.makeWheel(DIM.frontTireR, DIM.frontTireW, s);
        spin.position.x = s * (DIM.frontTrackHalf - 0.4);
        pivot.add(spin);
        this.steerPivots.push(pivot);
        this.frontSpin.push(spin);
        this.addPart(s > 0 ? "wheelFL" : "wheelFR", pivot, v3(s * 0.38, 0, 0.12));
      }
      const rods = new THREE12.Mesh(
        mergeGeometries([
          nonIndexed(tube([v3(0.02, 0.15, 0.49), v3(0.38, 0.155, 0.475)], 6e-3)),
          nonIndexed(tube([v3(-0.02, 0.15, 0.49), v3(-0.38, 0.155, 0.475)], 6e-3))
        ]),
        this.mats.steel
      );
      this.group("tierods", v3(0, 0.1, 0.2), rods);
    }
    makeWheel(R2, W, side) {
      const hw = W / 2;
      const Ri = DIM.rimR;
      const segs = this.detail === "showroom" ? 48 : 28;
      const prof = [
        [Ri + 3e-3, -hw * 0.8],
        [Ri + 0.016, -hw * 0.94],
        [Ri + (R2 - Ri) * 0.45, -hw],
        [R2 - 0.016, -hw * 0.97],
        [R2 - 5e-3, -hw * 0.88],
        [R2, -hw * 0.7],
        [R2, hw * 0.7],
        [R2 - 5e-3, hw * 0.88],
        [R2 - 0.016, hw * 0.97],
        [Ri + (R2 - Ri) * 0.45, hw],
        [Ri + 0.016, hw * 0.94],
        [Ri + 3e-3, hw * 0.8]
      ].map(([r, y]) => new THREE12.Vector2(r, y));
      const tireGeo = new THREE12.LatheGeometry(prof, segs);
      tireGeo.rotateZ(Math.PI / 2);
      const g = new THREE12.Group();
      const tire = new THREE12.Mesh(tireGeo, this.mats.rubber);
      g.add(tire);
      const rimProf = [
        [Ri - 4e-3, -hw * 0.82],
        [Ri, -hw * 0.8],
        [Ri, hw * 0.8],
        [Ri - 4e-3, hw * 0.84],
        [Ri * 0.75, hw * 0.7],
        [Ri * 0.45, hw * 0.55],
        [0.028, hw * 0.62],
        [1e-3, hw * 0.62]
      ].map(([r, y]) => new THREE12.Vector2(r, y));
      const rimGeo = new THREE12.LatheGeometry(rimProf, segs);
      rimGeo.rotateZ(Math.PI / 2);
      if (side > 0) rimGeo.rotateY(Math.PI);
      const rim = new THREE12.Mesh(rimGeo, this.mats.rim);
      g.add(rim);
      for (let i = 0; i < 3; i++) {
        const a = i / 3 * Math.PI * 2;
        const bolt = new THREE12.Mesh(new THREE12.CylinderGeometry(7e-3, 7e-3, 0.012, 6), this.mats.steel);
        bolt.rotation.z = Math.PI / 2;
        bolt.position.set(side * hw * 0.6, Math.cos(a) * 0.04, Math.sin(a) * 0.04);
        g.add(bolt);
      }
      const deco = new THREE12.Mesh(polarRing(Ri + 0.012, R2 - 0.02, segs), this.mats.sidewall);
      deco.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      deco.position.x = side * (hw + 35e-4);
      deco.renderOrder = 2;
      deco.castShadow = false;
      g.add(deco);
      return g;
    }
    // ---------------------------------------------------------------- steering
    buildSteering() {
      const col = this.steerColumn;
      col.position.set(0, 0.13, 0.5);
      col.rotation.x = -0.73;
      const column = new THREE12.Mesh(new THREE12.CylinderGeometry(0.011, 0.011, 0.5, 12), this.mats.steel);
      column.position.y = 0.25;
      col.add(column);
      const clamp1 = new THREE12.Mesh(new RoundedBoxGeometry(0.05, 0.03, 0.04, 1, 6e-3), this.mats.black);
      clamp1.position.y = 0.3;
      col.add(clamp1);
      const w = this.steeringWheel;
      w.position.y = 0.52;
      col.add(w);
      const s = new THREE12.Shape();
      s.moveTo(-0.15, 0.055);
      s.quadraticCurveTo(-0.162, 0.1, -0.11, 0.096);
      s.lineTo(0.11, 0.096);
      s.quadraticCurveTo(0.162, 0.1, 0.15, 0.055);
      s.lineTo(0.14, -0.05);
      s.quadraticCurveTo(0.13, -0.1, 0.08, -0.086);
      s.lineTo(0.03, -0.062);
      s.lineTo(-0.03, -0.062);
      s.lineTo(-0.08, -0.086);
      s.quadraticCurveTo(-0.13, -0.1, -0.14, -0.05);
      s.closePath();
      for (const sx of [1, -1]) {
        const h = new THREE12.Path();
        h.moveTo(sx * 0.117, 0.058);
        h.lineTo(sx * 0.048, 0.058);
        h.lineTo(sx * 0.048, -0.036);
        h.quadraticCurveTo(sx * 0.09, -0.066, sx * 0.112, -0.034);
        h.closePath();
        s.holes.push(h);
      }
      const wheelGeo = new THREE12.ExtrudeGeometry(s, {
        depth: 0.012,
        bevelEnabled: true,
        bevelThickness: 5e-3,
        bevelSize: 5e-3,
        bevelSegments: 2,
        curveSegments: 10
      });
      wheelGeo.translate(0, 0, -6e-3);
      wheelGeo.rotateX(Math.PI / 2);
      const wheelMesh = new THREE12.Mesh(wheelGeo, this.mats.frame);
      w.add(wheelMesh);
      for (const sx of [1, -1]) {
        const grip = new THREE12.Mesh(new THREE12.CapsuleGeometry(0.018, 0.085, 4, 10), this.mats.black);
        grip.rotation.x = Math.PI / 2;
        grip.position.set(sx * 0.134, 4e-3, 8e-3);
        w.add(grip);
      }
      const hub = new THREE12.Mesh(new THREE12.CylinderGeometry(0.036, 0.04, 0.035, 20), this.mats.black);
      hub.position.y = 0.012;
      w.add(hub);
      const badge = new THREE12.Mesh(new THREE12.CylinderGeometry(0.022, 0.022, 4e-3, 20), this.mats.accent);
      badge.position.y = 0.031;
      w.add(badge);
      const disp = new THREE12.Mesh(new RoundedBoxGeometry(0.07, 0.01, 0.035, 1, 3e-3), this.mats.black);
      disp.position.set(0, 0.02, 0.062);
      w.add(disp);
      this.addPart("steering", col, v3(0, 0.55, 0.1));
    }
    buildPedals() {
      const P = this.pedalGroup;
      P.position.set(0, 0, 0.56);
      const rail = new THREE12.Mesh(new RoundedBoxGeometry(0.03, 0.015, 0.22, 1, 4e-3), this.mats.black);
      rail.position.set(0, 0.055, -0.02);
      P.add(rail);
      const mk = (pedal, x, mat) => {
        pedal.position.set(x, 0.06, 0.02);
        const arm = new THREE12.Mesh(new RoundedBoxGeometry(0.014, 0.12, 0.014, 1, 4e-3), this.mats.alu);
        arm.position.y = 0.06;
        pedal.add(arm);
        const plate = new THREE12.Mesh(new RoundedBoxGeometry(0.06, 0.1, 0.012, 1, 4e-3), mat);
        plate.position.set(0, 0.11, -5e-3);
        pedal.add(plate);
        pedal.rotation.x = 0.55;
        P.add(pedal);
      };
      mk(this.brakePedal, 0.11, this.mats.black);
      mk(this.throttlePedal, -0.11, this.mats.alu);
      this.addPart("pedals", P, v3(0, 0.12, 0.38));
    }
    buildExtras() {
      const mirrors = new THREE12.Group();
      for (const s of [1, -1]) {
        mirrors.add(new THREE12.Mesh(tube([v3(s * 0.2, 0.42, 0.41), v3(s * 0.26, 0.52, 0.43), v3(s * 0.31, 0.6, 0.42)], 6e-3), this.mats.black));
        const head = new THREE12.Mesh(new RoundedBoxGeometry(0.1, 0.06, 0.025, 2, 0.01), this.mats.black);
        head.position.set(s * 0.33, 0.62, 0.42);
        head.rotation.y = s * 0.25;
        mirrors.add(head);
        const glass = new THREE12.Mesh(new THREE12.PlaneGeometry(0.086, 0.046), this.mats.mirror);
        glass.position.set(s * 0.33 + s * 3e-3, 0.62, 0.406);
        glass.rotation.y = Math.PI + s * 0.25;
        mirrors.add(glass);
      }
      this.addPart("mirrors", mirrors, v3(0, 0.35, 0.12));
    }
    // --------------------------------------------------------------- merging
    /** Merge static meshes by material to cut draw calls for race karts. */
    mergeStatic() {
      const dynamic = /* @__PURE__ */ new Set([this.rearSpin, this.steerColumn, this.pedalGroup, ...this.steerPivots]);
      if (this.driver) dynamic.add(this.driver.group);
      const buckets = /* @__PURE__ */ new Map();
      const toRemove = [];
      this.body.updateMatrixWorld(true);
      const inv = new THREE12.Matrix4().copy(this.body.matrixWorld).invert();
      this.body.traverse((o) => {
        const mesh = o;
        if (!mesh.isMesh || Array.isArray(mesh.material)) return;
        let p = mesh.parent;
        while (p && p !== this.body) {
          if (dynamic.has(p)) return;
          p = p.parent;
        }
        const mat = mesh.material;
        let geo = mesh.geometry.clone();
        geo.applyMatrix4(new THREE12.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
        if (geo.index) geo = geo.toNonIndexed();
        if (!geo.getAttribute("uv")) geo.setAttribute("uv", new THREE12.Float32BufferAttribute(new Float32Array(geo.getAttribute("position").count * 2), 2));
        for (const name of Object.keys(geo.attributes)) if (!["position", "normal", "uv", "color"].includes(name)) geo.deleteAttribute(name);
        const key = mat.uuid + (geo.getAttribute("color") ? ":c" : "");
        if (!buckets.has(key)) buckets.set(key, { mat, geos: [] });
        buckets.get(key).geos.push(geo);
        toRemove.push(mesh);
      });
      toRemove.forEach((m) => m.parent?.remove(m));
      const merged = new THREE12.Group();
      merged.name = "merged";
      for (const { mat, geos } of buckets.values()) {
        const g = mergeGeometries(geos);
        if (!g) continue;
        const mesh = new THREE12.Mesh(g, mat);
        mesh.castShadow = true;
        if (mat.transparent) mesh.renderOrder = 1;
        merged.add(mesh);
      }
      this.body.add(merged);
    }
    applyGhost() {
      const ghostMat = new THREE12.MeshStandardMaterial({
        color: 8377599,
        emissive: 2785279,
        emissiveIntensity: 0.6,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        roughness: 0.4
      });
      this.root.traverse((o) => {
        const m = o;
        if (m.isMesh) {
          m.material = ghostMat;
          m.castShadow = false;
          m.receiveShadow = false;
        }
      });
    }
    setExplode(t) {
      this.explodeT = t;
      for (const name of Object.keys(this.parts)) {
        const obj = this.parts[name];
        const base = this.basePos[name];
        const off = this.explodeOffsets[name];
        if (!base || !off) continue;
        obj.position.copy(base).addScaledVector(off, t);
      }
      this.body.position.y = 0.3 * t;
    }
    setCockpitView(on) {
      if (!this.driver) return;
      this.driver.group.traverse((o) => {
        if (o.userData.hideInCockpit) o.visible = !on;
      });
    }
    update(s, dt) {
      this.frontAngle += s.speed / DIM.frontTireR * dt;
      this.rearAngle += s.speed / DIM.rearTireR * dt;
      for (const p of this.steerPivots) p.rotation.y = s.steerAngle;
      for (const w of this.frontSpin) w.rotation.x = this.frontAngle;
      this.rearSpin.rotation.x = this.rearAngle;
      this.steerColumn.rotation.x = -0.73 + this.columnTilt;
      this.steeringWheel.rotation.y = s.steerAngle * 3.2;
      this.pedalGroup.position.z = 0.56 - this.pedalSlide;
      this.throttlePedal.rotation.x = 0.55 + s.throttle * 0.35;
      this.brakePedal.rotation.x = 0.55 + s.brake * 0.25;
      const lift = clamp((Math.abs(s.latG) - 0.9) * 0.05, 0, 0.035) * Math.sign(s.latG);
      this.vib += dt * (20 + s.rpm * 0.012);
      const buzz = s.rpm > 0 ? Math.sin(this.vib * 6.1) * 6e-4 * (0.3 + s.throttle) : 0;
      const kerbShake = (s.onKerb ?? 0) * Math.sin(this.vib * 3.3) * 6e-3;
      this.body.rotation.set(s.pitch - s.longG * 6e-3 + buzz, 0, s.roll + s.latG * 0.012 + lift + kerbShake, "YXZ");
      if (this.driver) {
        this.steerColumn.updateMatrix();
        this.steeringWheel.updateMatrix();
        const m = new THREE12.Matrix4().multiplyMatrices(this.steerColumn.matrix, this.steeringWheel.matrix);
        this.hands[0].set(0.134, 0.02, 8e-3).applyMatrix4(m);
        this.hands[1].set(-0.134, 0.02, 8e-3).applyMatrix4(m);
        const pz = 0.56 - this.pedalSlide;
        this.feet[0].set(0.11, 0.155 - s.brake * 0.01, pz - 0.03 + s.brake * 0.02);
        this.feet[1].set(-0.11, 0.155 - s.throttle * 0.012, pz - 0.03 + s.throttle * 0.025);
        if (this.explodeT > 0) {
          const st = this.explodeOffsets["steering"];
          for (const h of this.hands) h.addScaledVector(st, -this.explodeT);
        }
        this.driver.update(this.hands, this.feet, s.latG, s.longG, Math.max(dt, 1 / 120));
      }
    }
    /** World-space position of the driver's eyes (for cockpit camera). */
    eyeLocal(out) {
      return out.set(-0.04, 0.8, -0.36);
    }
    dispose() {
      this.root.traverse((o) => {
        const m = o;
        if (m.isMesh) m.geometry.dispose();
      });
    }
  };
  function flatten(group) {
    const parent = group.parent;
    group.updateMatrix();
    for (const child of [...group.children]) {
      child.applyMatrix4(group.matrix);
      parent.add(child);
    }
    parent.remove(group);
  }
  function collapse(group) {
    const buckets = /* @__PURE__ */ new Map();
    const remove = /* @__PURE__ */ new Map();
    const add = (mat, g, m) => {
      if (!buckets.has(mat)) buckets.set(mat, []), remove.set(mat, []);
      buckets.get(mat).push(g);
      remove.get(mat).push(m);
    };
    for (const child of group.children) {
      const m = child;
      if (!m.isMesh) continue;
      m.updateMatrix();
      let g = m.geometry.clone().applyMatrix4(m.matrix);
      if (g.index) g = g.toNonIndexed();
      if (!g.getAttribute("uv")) g.setAttribute("uv", new THREE12.Float32BufferAttribute(new Float32Array(g.getAttribute("position").count * 2), 2));
      for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
      if (!Array.isArray(m.material)) add(m.material, g, m);
      else if (g.groups.length) for (const grp of g.groups) add(m.material[grp.materialIndex ?? 0], sliceGroup(g, grp.start, grp.count), m);
    }
    const removed = /* @__PURE__ */ new Set();
    const kept = /* @__PURE__ */ new Set();
    for (const [mat, geos] of buckets) {
      const meshes = remove.get(mat);
      if (geos.length < 2 && !Array.isArray(meshes[0].material)) {
        kept.add(meshes[0]);
        continue;
      }
      const merged = mergeGeometries(geos);
      if (!merged) {
        meshes.forEach((r) => kept.add(r));
        continue;
      }
      const mesh = new THREE12.Mesh(merged, mat);
      mesh.castShadow = !mat.transparent;
      mesh.renderOrder = mat.transparent ? 2 : 0;
      group.add(mesh);
      meshes.forEach((r) => removed.add(r));
    }
    for (const r of removed) if (!kept.has(r)) group.remove(r);
  }
  function sliceGroup(g, start, count) {
    const out = new THREE12.BufferGeometry();
    for (const [name, attr] of Object.entries(g.attributes)) {
      const a = attr;
      out.setAttribute(name, new THREE12.BufferAttribute(a.array.slice(start * a.itemSize, (start + count) * a.itemSize), a.itemSize));
    }
    return out;
  }
  function mirrorX(geo) {
    const g = geo.clone();
    g.scale(-1, 1, 1);
    const idx = g.getIndex();
    if (idx) {
      const arr = idx.array;
      for (let i = 0; i < arr.length; i += 3) {
        const t = arr[i + 1];
        arr[i + 1] = arr[i + 2];
        arr[i + 2] = t;
      }
      idx.needsUpdate = true;
    }
    g.computeVertexNormals();
    return g;
  }
  function flatPlate(outline, thickness) {
    const shape = new THREE12.Shape(outline.map(([x, z]) => new THREE12.Vector2(x, -z)));
    const g = new THREE12.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  }
  function beltLoop(y1, z1, r1, y2, z2, r2) {
    const pts = [];
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2;
      pts.push(new THREE12.Vector2(z1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1));
      pts.push(new THREE12.Vector2(z2 + Math.cos(a) * r2, y2 + Math.sin(a) * r2));
    }
    pts.sort((a, b) => a.x - b.x || a.y - b.y);
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (const p of pts) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
      lower.push(p);
    }
    const upper = [];
    for (let i = pts.length - 1; i >= 0; i--) {
      const p = pts[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
      upper.push(p);
    }
    const hull = lower.slice(0, -1).concat(upper.slice(0, -1));
    const out = [];
    const curve = new THREE12.CatmullRomCurve3(hull.map((p) => v3(p.x, p.y, 0)), true, "centripetal");
    for (const p of curve.getSpacedPoints(120).slice(0, -1)) out.push(new THREE12.Vector2(p.x, p.y));
    return out;
  }

  // pixel-racing/src/audio/audio.ts
  var THREE13 = __toESM(require_three(), 1);

  // pixel-racing/src/audio/engineWorklet.ts
  var ENGINE_WORKLET = (
    /* js */
    `
class Biquad {
  constructor() { this.b0 = 0; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.x1 = 0; this.x2 = 0; this.y1 = 0; this.y2 = 0; }
  bandpass(fc, q, sr) {
    const w = 2 * Math.PI * Math.min(fc, sr * 0.45) / sr;
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    this.b0 = alpha / a0; this.b1 = 0; this.b2 = -alpha / a0;
    this.a1 = -2 * Math.cos(w) / a0; this.a2 = (1 - alpha) / a0;
  }
  lowpass(fc, q, sr) {
    const w = 2 * Math.PI * Math.min(fc, sr * 0.45) / sr;
    const alpha = Math.sin(w) / (2 * q);
    const cs = Math.cos(w);
    const a0 = 1 + alpha;
    this.b0 = (1 - cs) / 2 / a0; this.b1 = (1 - cs) / a0; this.b2 = (1 - cs) / 2 / a0;
    this.a1 = -2 * cs / a0; this.a2 = (1 - alpha) / a0;
  }
  run(x) {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

class KartEngine extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'rpm', defaultValue: 1750, minValue: 0, maxValue: 12000, automationRate: 'k-rate' },
      { name: 'throttle', defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
      { name: 'gain', defaultValue: 0.5, minValue: 0, maxValue: 4, automationRate: 'k-rate' },
      { name: 'limiter', defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
      { name: 'tone', defaultValue: 1, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
    ];
  }
  constructor() {
    super();
    this.phase = Math.random();
    this.env = 0;
    this.intake = 0;
    this.seed = (Math.random() * 4294967295) >>> 0;
    this.rpm = 1750;
    this.thr = 0;
    this.muffler = new Biquad();
    this.pipe = new Biquad();
    this.air = new Biquad();
    this.lp = new Biquad();
    this.dcX = 0; this.dcY = 0;
    this.pop = 0;
    this.blockCount = 0;
    // returning true from process() keeps a processor alive even once its node is dropped,
    // so the main thread sends 'stop' when it is done with a voice
    this.alive = true;
    this.port.onmessage = () => { this.alive = false; };
  }
  rand() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  fire(limiter) {
    let amp = 0.3 + 0.7 * this.thr;
    amp *= 0.82 + 0.36 * this.rand();
    if (limiter > 0.5 && this.rand() < 0.6) amp *= 0.08;
    // overrun: unburnt fuel popping in the pipe
    if (this.thr < 0.05 && this.rpm > 3300 && this.rand() < 0.07) this.pop = 1.0 + this.rand();
    this.env += amp;
    this.intake += 0.25 + 0.75 * this.thr;
  }
  process(inputs, outputs, params) {
    if (!this.alive) return false;
    const out = outputs[0][0];
    if (!out) return true;
    const sr = sampleRate;
    const targetRpm = params.rpm[0];
    const targetThr = params.throttle[0];
    const gain = params.gain[0];
    const limiter = params.limiter[0];
    const tone = params.tone[0];
    if ((this.blockCount++ & 3) === 0) {
      this.muffler.bandpass(105 + this.rpm * 0.006, 2.2, sr);
      this.pipe.bandpass(330 + this.rpm * 0.05, 3.2, sr);
      this.air.bandpass(1500 + this.rpm * 0.12, 1.4, sr);
      this.lp.lowpass(1400 + tone * 3200, 0.8, sr);
    }
    for (let i = 0; i < out.length; i++) {
      this.rpm += (targetRpm - this.rpm) * 0.0025;
      this.thr += (targetThr - this.thr) * 0.004;
      const f = this.rpm / 120; // firing frequency
      this.phase += f / sr;
      if (this.phase >= 1) { this.phase -= 1; this.fire(limiter); }
      const tau = Math.max(0.0018, 0.13 / Math.max(f, 1));
      this.env *= Math.exp(-1 / (tau * sr));
      this.intake *= Math.exp(-1 / (0.002 * sr));
      const n = this.rand() * 2 - 1;
      const pulse = this.env * (0.75 + 0.25 * n);
      const crank = Math.sin(this.phase * 4 * Math.PI) * 0.06;
      let y = this.muffler.run(pulse) * 2.6 + this.pipe.run(pulse) * 1.5 + this.air.run(this.intake * n) * (0.1 + 0.35 * this.thr) * tone + pulse * 0.35 + crank;
      if (this.pop > 0.01) {
        y += (this.rand() * 2 - 1) * this.pop * 0.9;
        this.pop *= 0.9985;
      }
      y = this.lp.run(y);
      y = Math.tanh(y * 1.6);
      // DC blocker
      const dc = y - this.dcX + 0.995 * this.dcY;
      this.dcX = y; this.dcY = dc;
      out[i] = dc * gain;
    }
    return true;
  }
}
registerProcessor('kart-engine', KartEngine);
`
  );

  // pixel-racing/src/audio/audio.ts
  var EngineVoice = class {
    constructor(ctx, dest, spatial) {
      __publicField(this, "ctx", ctx);
      __publicField(this, "node");
      __publicField(this, "out");
      __publicField(this, "panner");
      this.node = new AudioWorkletNode(ctx, "kart-engine", { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1] });
      this.out = ctx.createGain();
      this.out.gain.value = 0;
      this.node.connect(this.out);
      if (spatial) {
        this.panner = new PannerNode(ctx, {
          panningModel: "equalpower",
          distanceModel: "inverse",
          refDistance: 3.5,
          maxDistance: 400,
          rolloffFactor: 1.3
        });
        this.out.connect(this.panner).connect(dest);
      } else {
        this.panner = null;
        this.out.connect(dest);
      }
    }
    p(name) {
      return this.node.parameters.get(name);
    }
    set(rpm, throttle, limiter, gain, tone = 1) {
      const t = this.ctx.currentTime;
      this.p("rpm").setTargetAtTime(rpm, t, 0.02);
      this.p("throttle").setTargetAtTime(throttle, t, 0.02);
      this.p("limiter").setValueAtTime(limiter ? 1 : 0, t);
      this.p("tone").setTargetAtTime(tone, t, 0.05);
      this.out.gain.setTargetAtTime(gain, t, 0.05);
    }
    position(x, y, z) {
      if (!this.panner) return;
      const t = this.ctx.currentTime;
      this.panner.positionX.setTargetAtTime(x, t, 0.02);
      this.panner.positionY.setTargetAtTime(y, t, 0.02);
      this.panner.positionZ.setTargetAtTime(z, t, 0.02);
    }
    /** Hand the voice to a different kart: drop to silence and jump to the new position so it fades in there. */
    handover(x, y, z) {
      const t = this.ctx.currentTime;
      this.out.gain.cancelScheduledValues(t);
      this.out.gain.setValueAtTime(0, t);
      if (!this.panner) return;
      for (const [p, v] of [[this.panner.positionX, x], [this.panner.positionY, y], [this.panner.positionZ, z]]) {
        p.cancelScheduledValues(t);
        p.setValueAtTime(v, t);
      }
    }
    dispose() {
      this.node.port.postMessage("stop");
      this.node.disconnect();
      this.out.disconnect();
      this.panner?.disconnect();
    }
  };
  var AudioEngine = class {
    constructor() {
      __publicField(this, "ctx", null);
      __publicField(this, "master");
      __publicField(this, "sfx");
      __publicField(this, "engines");
      __publicField(this, "ready", false);
      __publicField(this, "muted", false);
      __publicField(this, "volume", 0.8);
      __publicField(this, "noise");
      __publicField(this, "thud");
      __publicField(this, "squeal");
      __publicField(this, "wind");
      __publicField(this, "grass");
      __publicField(this, "crowd");
      __publicField(this, "crowdPanner");
      __publicField(this, "kerbOsc");
      __publicField(this, "kerbGain");
      __publicField(this, "squealOsc");
      __publicField(this, "squealOscGain");
      __publicField(this, "initPromise", null);
      __publicField(this, "suspendedForBackground", false);
    }
    /** Must be called from a user gesture. */
    init() {
      if (this.initPromise) return this.initPromise;
      this.initPromise = this.doInit();
      return this.initPromise;
    }
    async doInit() {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx({ latencyHint: "interactive" });
      this.ctx = ctx;
      const blob = new Blob([ENGINE_WORKLET], { type: "application/javascript" });
      const url = URL.createObjectURL(blob);
      try {
        await ctx.audioWorklet.addModule(url);
      } catch (e) {
        console.warn("AudioWorklet unavailable", e);
        return;
      }
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 4e-3;
      comp.release.value = 0.2;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(comp).connect(ctx.destination);
      this.sfx = ctx.createGain();
      this.sfx.connect(this.master);
      this.engines = ctx.createGain();
      this.engines.gain.value = 0.9;
      this.engines.connect(this.master);
      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      let b = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b = 0.97 * b + 0.03 * w;
        d[i] = w * 0.6 + b * 2.2;
      }
      const tl = Math.floor(ctx.sampleRate * 0.5);
      this.thud = ctx.createBuffer(1, tl, ctx.sampleRate);
      const td = this.thud.getChannelData(0);
      let lp = 0;
      for (let i = 0; i < tl; i++) {
        const t = i / ctx.sampleRate;
        lp += (Math.random() * 2 - 1 - lp) * 0.08;
        td[i] = (lp * 2.2 * Math.exp(-t * 18) + Math.sin(2 * Math.PI * (70 - 40 * t) * t) * Math.exp(-t * 9) * 0.8) * 0.9;
      }
      this.squeal = this.loop("bandpass", 1100, 5);
      this.wind = this.loop("lowpass", 500, 0.7);
      this.grass = this.loop("lowpass", 180, 1);
      this.crowd = this.loop("bandpass", 850, 0.6, false);
      this.crowdPanner = new PannerNode(ctx, { panningModel: "equalpower", distanceModel: "inverse", refDistance: 25, rolloffFactor: 1.2 });
      this.crowd.gain.disconnect();
      this.crowd.gain.connect(this.crowdPanner).connect(this.sfx);
      this.crowdPanner.positionX.value = -2;
      this.crowdPanner.positionY.value = 4;
      this.crowdPanner.positionZ.value = 101;
      this.crowd.gain.gain.value = 0.05;
      this.squealOsc = ctx.createOscillator();
      this.squealOsc.type = "sawtooth";
      this.squealOsc.frequency.value = 900;
      const sqf = ctx.createBiquadFilter();
      sqf.type = "bandpass";
      sqf.frequency.value = 1300;
      sqf.Q.value = 3;
      this.squealOscGain = ctx.createGain();
      this.squealOscGain.gain.value = 0;
      this.squealOsc.connect(sqf).connect(this.squealOscGain).connect(this.sfx);
      this.squealOsc.start();
      this.kerbOsc = ctx.createOscillator();
      this.kerbOsc.type = "square";
      this.kerbOsc.frequency.value = 20;
      const kf = ctx.createBiquadFilter();
      kf.type = "lowpass";
      kf.frequency.value = 260;
      this.kerbGain = ctx.createGain();
      this.kerbGain.gain.value = 0;
      this.kerbOsc.connect(kf).connect(this.kerbGain).connect(this.sfx);
      this.kerbOsc.start();
      this.ready = true;
      if (ctx.state === "suspended") await ctx.resume();
    }
    loop(type, freq, q, connect = true) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      src.loopStart = Math.random();
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter).connect(gain);
      if (connect) gain.connect(this.sfx);
      src.start(0, Math.random() * 1.5);
      return { src, filter, gain };
    }
    createEngine(spatial) {
      if (!this.ready || !this.ctx) return null;
      return new EngineVoice(this.ctx, this.engines, spatial);
    }
    setListener(cam) {
      if (!this.ctx) return;
      const l = this.ctx.listener;
      const p = new THREE13.Vector3();
      const f = new THREE13.Vector3();
      const u = new THREE13.Vector3();
      cam.getWorldPosition(p);
      cam.getWorldDirection(f);
      u.set(0, 1, 0).applyQuaternion(cam.quaternion);
      const t = this.ctx.currentTime;
      if (l.positionX) {
        l.positionX.setTargetAtTime(p.x, t, 0.02);
        l.positionY.setTargetAtTime(p.y, t, 0.02);
        l.positionZ.setTargetAtTime(p.z, t, 0.02);
        l.forwardX.setTargetAtTime(f.x, t, 0.02);
        l.forwardY.setTargetAtTime(f.y, t, 0.02);
        l.forwardZ.setTargetAtTime(f.z, t, 0.02);
        l.upX.setTargetAtTime(u.x, t, 0.02);
        l.upY.setTargetAtTime(u.y, t, 0.02);
        l.upZ.setTargetAtTime(u.z, t, 0.02);
      } else {
        l.setPosition(p.x, p.y, p.z);
      }
    }
    /** Per-frame surface/tyre sounds for the focused kart. */
    setDriving(o) {
      if (!this.ready || !this.ctx) return;
      const t = this.ctx.currentTime;
      const v = Math.abs(o.speed);
      const slide = clamp(o.slide, 0, 1) * clamp(v / 6, 0, 1) * (1 - o.grass);
      this.squeal.gain.gain.setTargetAtTime(slide * 0.22 + (o.locked ? 0.1 : 0), t, 0.04);
      this.squeal.filter.frequency.setTargetAtTime(900 + slide * 700, t, 0.05);
      this.squealOscGain.gain.setTargetAtTime(slide > 0.35 ? (slide - 0.35) * 0.05 : 0, t, 0.05);
      this.squealOsc.frequency.setTargetAtTime(780 + slide * 260 + Math.random() * 40, t, 0.03);
      this.wind.gain.gain.setTargetAtTime(clamp(v / 24, 0, 1) ** 2 * 0.18, t, 0.1);
      this.wind.filter.frequency.setTargetAtTime(300 + v * 45, t, 0.1);
      this.grass.gain.gain.setTargetAtTime(o.grass * clamp(v / 8, 0, 1) * 0.7, t, 0.05);
      this.kerbGain.gain.setTargetAtTime(o.kerb > 0 ? clamp(v / 10, 0, 1) * 0.16 : 0, t, 0.02);
      this.kerbOsc.frequency.setTargetAtTime(Math.max(8, v / 1.2), t, 0.02);
    }
    quietDriving() {
      this.setDriving({ speed: 0, slide: 0, kerb: 0, grass: 0, locked: false });
    }
    impact(strength, x, y, z) {
      if (!this.ready || !this.ctx) return;
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this.thud;
      src.playbackRate.value = 0.8 + Math.random() * 0.5;
      const g = ctx.createGain();
      g.gain.value = clamp(strength / 8, 0.08, 1.1);
      if (x !== void 0) {
        const p = new PannerNode(ctx, { panningModel: "equalpower", refDistance: 4, rolloffFactor: 1.2, positionX: x, positionY: y, positionZ: z });
        src.connect(g).connect(p).connect(this.sfx);
      } else src.connect(g).connect(this.sfx);
      src.start();
    }
    beep(freq, dur = 0.18, vol = 0.25) {
      if (!this.ready || !this.ctx) return;
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq;
      const g = ctx.createGain();
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.setValueAtTime(vol, t + dur - 0.03);
      g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g).connect(this.sfx);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
    click() {
      if (!this.ready || !this.ctx) return;
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      o.type = "triangle";
      const t = ctx.currentTime;
      o.frequency.setValueAtTime(1400, t);
      o.frequency.exponentialRampToValueAtTime(700, t + 0.05);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(1e-3, t + 0.07);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 0.08);
    }
    setCrowd(excitement) {
      if (!this.ready || !this.ctx) return;
      const t = this.ctx.currentTime;
      this.crowd.gain.gain.setTargetAtTime(0.04 + excitement * 0.5, t, 0.3);
      this.crowd.filter.frequency.setTargetAtTime(700 + excitement * 600, t, 0.3);
    }
    setVolume(v) {
      this.volume = v;
      if (this.master) this.master.gain.value = this.muted ? 0 : v;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
      return this.muted;
    }
    /** Suspend the whole graph while the tab is hidden; resume only what we suspended. */
    setBackground(hidden) {
      const ctx = this.ctx;
      if (!ctx) return;
      if (hidden && ctx.state === "running") {
        this.suspendedForBackground = true;
        ctx.suspend();
      } else if (!hidden && this.suspendedForBackground) {
        this.suspendedForBackground = false;
        ctx.resume();
      }
    }
    duck(on) {
      if (!this.ready || !this.ctx) return;
      this.engines.gain.setTargetAtTime(on ? 0.25 : 0.9, this.ctx.currentTime, 0.2);
    }
  };
  var audio = new AudioEngine();

  // pixel-racing/src/kart/kartPhysics.ts
  var G = 9.81;
  var KART_PARAMS = {
    mass: 83 + 72,
    // kart (spec) + driver
    wheelbase: DIM.wheelbase,
    cgToFront: 0.6025,
    // ~58% rear weight bias
    cgToRear: 0.4425,
    cgHeight: 0.28,
    inertia: 40,
    mu: 1.42,
    frontGrip: 0.95,
    rearGrip: 1.1,
    // Tyre curves. Rear cornering stiffness per unit load is kept ~20% above the
    // front so the kart has a positive understeer gradient (stable at speed),
    // while the rear's lower shape factor keeps grip past the peak (catchable slides).
    B: 12,
    C: 1.45,
    Br: 14,
    Cr: 1.35,
    E: 0.12,
    maxSteer: 0.42,
    cdA: 0.58,
    crr: 0.016,
    wheelR: DIM.rearTireR,
    gear: 3.7,
    idleRpm: 1750,
    clutchIn: 2500,
    clutchLock: 3100,
    limiter: 6150,
    brakeMax: 700,
    halfLength: 0.91,
    halfWidth: 0.58
  };
  var TORQUE = [
    [0, 0],
    [1500, 11.5],
    [2500, 15.8],
    [3500, 18.6],
    [4200, 19.1],
    [5e3, 17.6],
    [5800, 15.2],
    [6400, 12.8]
  ];
  function torqueAt(rpm) {
    if (rpm <= TORQUE[0][0]) return TORQUE[0][1];
    for (let i = 1; i < TORQUE.length; i++) {
      if (rpm <= TORQUE[i][0]) {
        const [r0, t0] = TORQUE[i - 1];
        const [r1, t1] = TORQUE[i];
        return lerp(t0, t1, (rpm - r0) / (r1 - r0));
      }
    }
    return TORQUE[TORQUE.length - 1][1];
  }
  function magic(alpha, B, C, E) {
    const x = B * alpha;
    return Math.sin(C * Math.atan(x - E * (x - Math.atan(x))));
  }
  var SURF_MU = [1, 0.9, 0.55];
  var SURF_RR = [0, 4e-3, 0.11];
  var WHEELS = [
    { x: DIM.frontTrackHalf, z: DIM.frontAxleZ + 0.08 },
    { x: -DIM.frontTrackHalf, z: DIM.frontAxleZ + 0.08 },
    { x: DIM.rearTrackHalf, z: DIM.rearAxleZ + 0.08 },
    { x: -DIM.rearTrackHalf, z: DIM.rearAxleZ + 0.08 }
  ];
  var CG_OFFSET = 0.08;
  var KartPhysics = class {
    constructor() {
      __publicField(this, "p", KART_PARAMS);
      // State (CG position in world)
      __publicField(this, "x", 0);
      __publicField(this, "y", 0);
      __publicField(this, "z", 0);
      __publicField(this, "heading", 0);
      __publicField(this, "vx", 0);
      __publicField(this, "vz", 0);
      __publicField(this, "yawRate", 0);
      __publicField(this, "steer", 0);
      __publicField(this, "rpm", KART_PARAMS.idleRpm);
      // Previous step (for render interpolation)
      __publicField(this, "prevX", 0);
      __publicField(this, "prevY", 0);
      __publicField(this, "prevZ", 0);
      __publicField(this, "prevHeading", 0);
      // Outputs / telemetry
      __publicField(this, "speed", 0);
      // signed forward speed
      __publicField(this, "latG", 0);
      __publicField(this, "longG", 0);
      __publicField(this, "slipF", 0);
      __publicField(this, "slipR", 0);
      __publicField(this, "rearSliding", 0);
      // 0..1 rear tyres beyond the peak / locked
      __publicField(this, "wheelLocked", false);
      __publicField(this, "limiterHit", false);
      __publicField(this, "throttle", 0);
      __publicField(this, "brake", 0);
      __publicField(this, "pitch", 0);
      __publicField(this, "roll", 0);
      __publicField(this, "onKerb", 0);
      __publicField(this, "onGrass", 0);
      __publicField(this, "wheelKinds", [0, 0, 0, 0]);
      __publicField(this, "impact", 0);
      // last wall impact speed (m/s), consumed by FX
      __publicField(this, "impactX", 0);
      __publicField(this, "impactZ", 0);
      __publicField(this, "frozen", false);
      __publicField(this, "reversing", false);
      __publicField(this, "stoppedTime", 0);
      __publicField(this, "axFiltered", 0);
      __publicField(this, "proj", newProj());
      __publicField(this, "assist", false);
    }
    setPose(x, z, heading, track) {
      this.x = this.prevX = x;
      this.z = this.prevZ = z;
      this.heading = this.prevHeading = heading;
      this.vx = this.vz = this.yawRate = this.steer = 0;
      this.speed = 0;
      this.rpm = this.p.idleRpm;
      this.proj.index = -1;
      track.project(x, z, -1, this.proj);
      this.y = this.prevY = this.proj.height;
    }
    step(dt, ctrl, track) {
      const P = this.p;
      this.prevX = this.x;
      this.prevY = this.y;
      this.prevZ = this.z;
      this.prevHeading = this.heading;
      const sinH = Math.sin(this.heading);
      const cosH = Math.cos(this.heading);
      let u = this.vx * sinH + this.vz * cosH;
      let w = this.vx * cosH - this.vz * sinH;
      const absU = Math.abs(u);
      this.throttle = ctrl.throttle;
      this.brake = ctrl.brake;
      const speedFactor = clamp(absU / 21, 0, 1);
      const maxSteer = lerp(P.maxSteer, P.maxSteer * (this.assist ? 0.37 : 0.4), speedFactor);
      let target = -ctrl.steer * maxSteer;
      if (this.assist && absU > 4) {
        const slideAngle = Math.atan2(w, absU);
        target += clamp(slideAngle * 0.55, -0.18, 0.18) * (1 - Math.abs(ctrl.steer) * 0.5);
      }
      this.steer = moveTowards(this.steer, target, dt * 2.6);
      const delta = this.steer;
      track.project(this.x, this.z, this.proj.index, this.proj);
      const pr = this.proj;
      let muF = 0;
      let muR = 0;
      let rr = 0;
      let kerb2 = 0;
      let grass = 0;
      const hts = [0, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        const wh = WHEELS[k];
        const ox = wh.z * sinH + wh.x * cosH;
        const oz = wh.z * cosH - wh.x * sinH;
        const lat = pr.lateral + ox * pr.nx + oz * pr.nz;
        const surf = track.surfaceAt(pr, lat);
        this.wheelKinds[k] = surf.kind;
        hts[k] = surf.height;
        const mu = SURF_MU[surf.kind];
        if (k < 2) muF += mu * 0.5;
        else muR += mu * 0.5;
        rr += SURF_RR[surf.kind] * 0.25;
        if (surf.kind === 1) kerb2 += 0.25;
        if (surf.kind === 2) grass += 0.25;
      }
      this.onKerb = kerb2;
      this.onGrass = grass;
      const L = P.wheelbase;
      const mg = P.mass * G;
      const transfer = P.mass * this.axFiltered * P.cgHeight / L;
      const FzF = Math.max(50, mg * P.cgToRear / L - transfer);
      const FzR = Math.max(50, mg * P.cgToFront / L + transfer);
      const uSafe = Math.max(absU, 3.5);
      const dir = u >= 0 ? 1 : -1;
      const alphaF = Math.atan2(w + P.cgToFront * this.yawRate, uSafe) - delta * dir;
      const alphaR = Math.atan2(w - P.cgToRear * this.yawRate, uSafe);
      this.slipF = alphaF;
      this.slipR = alphaR;
      const axleRpm = absU / P.wheelR * 60 / (2 * Math.PI);
      const coupledRpm = axleRpm * P.gear;
      let driveF = 0;
      const thr = this.frozen ? ctrl.throttle : ctrl.throttle;
      const freeRpm = lerp(P.idleRpm, 4600, thr);
      const clutch = clamp((Math.max(coupledRpm, this.rpm) - P.clutchIn) / (P.clutchLock - P.clutchIn), 0, 1);
      if (this.frozen) {
        this.rpm = moveTowards(this.rpm, lerp(P.idleRpm, 5600, thr), dt * (thr > this.rpm / 6e3 ? 9e3 : 5e3));
      } else if (coupledRpm >= P.clutchLock) {
        this.rpm = coupledRpm;
      } else {
        const target2 = Math.max(coupledRpm, thr > 0.05 ? Math.min(freeRpm, 3600) : P.idleRpm);
        this.rpm = moveTowards(this.rpm, target2, dt * 7e3);
      }
      this.limiterHit = false;
      if (this.rpm > P.limiter) {
        this.limiterHit = true;
      }
      if (!this.frozen && !this.reversing) {
        const tq = this.limiterHit ? 0 : torqueAt(this.rpm) * thr;
        driveF = tq * P.gear * 0.92 * clutch / P.wheelR;
        if (thr < 0.05 && coupledRpm >= P.clutchLock) driveF -= this.rpm / 6e3 * 38;
      }
      if (u < -0.3 && !this.reversing) driveF = Math.max(driveF, 0);
      if (absU < 0.4 && ctrl.brake > 0.6 && ctrl.throttle < 0.05) this.stoppedTime += dt;
      else if (ctrl.throttle > 0.05 || ctrl.brake < 0.1) this.stoppedTime = 0;
      this.reversing = this.stoppedTime > 0.45;
      let brakeF = 0;
      if (!this.reversing) {
        brakeF = ctrl.brake * P.brakeMax;
        if (this.assist) brakeF = Math.min(brakeF, 0.85 * P.mu * P.rearGrip * muR * FzR);
      }
      let FxR = driveF;
      if (this.reversing) FxR = u > -2.2 ? -170 : 0;
      else if (absU > 0.05) FxR -= brakeF * dir;
      else FxR = Math.abs(FxR) > brakeF ? FxR - Math.sign(FxR) * brakeF : 0;
      const rearMax = P.mu * P.rearGrip * muR * FzR;
      this.wheelLocked = false;
      if (Math.abs(FxR) > rearMax) {
        if (brakeF > 0 && absU > 1) this.wheelLocked = true;
        FxR = Math.sign(FxR) * rearMax * 0.92;
      }
      const latCapR = Math.sqrt(Math.max(0, rearMax * rearMax - FxR * FxR));
      let FyR = -magic(alphaR, P.Br, P.Cr, P.E) * rearMax;
      FyR = clamp(FyR, -latCapR, latCapR);
      if (this.wheelLocked) FyR *= 0.4;
      const frontMax = P.mu * P.frontGrip * muF * FzF;
      const FyF = -magic(alphaF, P.B, P.C, P.E) * frontMax;
      this.rearSliding = clamp(Math.max(Math.abs(alphaR) / 0.2 - 0.45, 0) + (this.wheelLocked ? 0.8 : 0) + Math.abs(FxR) / Math.max(1, rearMax) * (driveF > rearMax * 0.95 ? 0.5 : 0), 0, 1);
      const drag = 0.5 * 1.2 * P.cdA * u * absU;
      const rolling = (P.crr + rr) * mg * (absU > 0.2 ? dir : u / 0.2);
      const scrub = Math.abs(this.yawRate) * absU * 3.2 * dir;
      const slope = (hts[0] + hts[1] - hts[2] - hts[3]) / (2 * (WHEELS[0].z - WHEELS[2].z));
      const gravity = -mg * slope;
      const Fx = FxR - FyF * Math.sin(delta) - drag - rolling - scrub + gravity;
      const Fy = FyR + FyF * Math.cos(delta);
      const torque = P.cgToFront * FyF * Math.cos(delta) - P.cgToRear * FyR;
      const ax = Fx / P.mass;
      const ay = Fy / P.mass;
      this.vx += (ax * sinH + ay * cosH) * dt;
      this.vz += (ax * cosH - ay * sinH) * dt;
      this.yawRate += torque / P.inertia * dt;
      u = this.vx * sinH + this.vz * cosH;
      w = this.vx * cosH - this.vz * sinH;
      if (this.assist && absU > 3) {
        const rRef = clamp(u * Math.tan(delta) / L, -(P.mu * G) / Math.max(absU, 1), P.mu * G / Math.max(absU, 1));
        const slide = clamp((Math.abs(alphaR) - 0.1) * 7, 0, 1);
        this.yawRate += (rRef - this.yawRate) * slide * 5 * dt;
      }
      const lowK = clamp(1 - Math.abs(u) / 3, 0, 1);
      if (lowK > 0) {
        const kin = u * Math.tan(delta) / L;
        this.yawRate = lerp(this.yawRate, kin, lowK * 0.5);
        w *= 1 - lowK * 0.35;
      }
      if (grass > 0 && absU > 3) {
        this.yawRate += (Math.random() - 0.5) * grass * 0.9 * dt * absU;
      }
      if (Math.abs(u) < 0.15 && thr < 0.05 && !this.reversing) {
        u *= 0.8;
        w *= 0.8;
      }
      this.vx = u * sinH + w * cosH;
      this.vz = u * cosH - w * sinH;
      this.heading += this.yawRate * dt;
      this.x += this.vx * dt;
      this.z += this.vz * dt;
      this.axFiltered += (ax - this.axFiltered) * Math.min(1, dt * 10);
      this.longG += (ax / G - this.longG) * Math.min(1, dt * 8);
      this.latG += (ay / G - this.latG) * Math.min(1, dt * 8);
      this.speed = u;
      this.collideWalls(track);
      track.project(this.x, this.z, this.proj.index, this.proj);
      const hAvg = (hts[0] + hts[1] + hts[2] + hts[3]) / 4;
      this.y = hAvg;
      this.pitch = -Math.atan(slope);
      const rollSlope = (hts[0] + hts[2] - hts[1] - hts[3]) / (4 * DIM.rearTrackHalf);
      this.roll = Math.atan(rollSlope);
    }
    collideWalls(track) {
      const pr = track.project(this.x, this.z, this.proj.index, this.proj);
      const rel = this.heading - Math.atan2(pr.tx, pr.tz);
      const ext = Math.abs(this.p.halfLength * Math.sin(rel)) + Math.abs(this.p.halfWidth * Math.cos(rel));
      let pen = 0;
      let nSign = 0;
      if (pr.lateral + ext > pr.wallL) {
        pen = pr.lateral + ext - pr.wallL;
        nSign = 1;
      } else if (pr.lateral - ext < -pr.wallR) {
        pen = -pr.wallR - (pr.lateral - ext);
        nSign = -1;
      }
      if (nSign === 0) return;
      const nx = pr.nx * nSign;
      const nz = pr.nz * nSign;
      this.x -= nx * pen;
      this.z -= nz * pen;
      const vn = this.vx * nx + this.vz * nz;
      if (vn > 0) {
        const rest = 0.28;
        this.vx -= nx * vn * (1 + rest);
        this.vz -= nz * vn * (1 + rest);
        const fr = 1 - Math.min(0.35, vn * 0.05);
        this.vx *= fr;
        this.vz *= fr;
        const tangentHeading = Math.atan2(pr.tx, pr.tz);
        let d = this.heading - tangentHeading;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) > Math.PI / 2) d = d - Math.sign(d) * Math.PI;
        this.yawRate += -d * Math.min(4, vn * 0.6) + (Math.random() - 0.5) * vn * 0.3;
        if (vn > this.impact) {
          this.impact = vn;
          this.impactX = this.x + nx * this.p.halfWidth;
          this.impactZ = this.z + nz * this.p.halfWidth;
        }
      }
    }
    /** Speed in km/h. */
    get kmh() {
      return Math.abs(this.speed) * 3.6;
    }
  };

  // pixel-racing/src/game/ai.ts
  var AIDriver = class {
    constructor(profile) {
      __publicField(this, "profile", profile);
      __publicField(this, "lateral", 0);
      // offset relative to the racing line
      __publicField(this, "lateralTarget", 0);
      __publicField(this, "mistake", 0);
      __publicField(this, "mistakeKind", 0);
      __publicField(this, "wobble", Math.random() * 100);
      __publicField(this, "startDelay");
      __publicField(this, "catchup", 1);
      __publicField(this, "needsReset", false);
      __publicField(this, "stuckTime", 0);
      __publicField(this, "controls", { steer: 0, throttle: 0, brake: 0 });
      this.startDelay = profile.reaction;
    }
    resetStart() {
      this.startDelay = this.profile.reaction;
    }
    update(dt, me, all, track, line, racing) {
      const P = me.phys;
      const c = this.controls;
      if (!racing) {
        c.steer = 0;
        c.brake = 1;
        c.throttle = Math.random() < 0.02 ? 0.6 : c.throttle * 0.95;
        return c;
      }
      if (this.startDelay > 0) {
        this.startDelay -= dt;
        c.throttle = 0.2;
        c.brake = 0;
        c.steer = 0;
        return c;
      }
      const v = Math.max(0, P.speed);
      const s = P.proj.s;
      if (Math.abs(P.speed) < 1) this.stuckTime += dt;
      else this.stuckTime = Math.max(0, this.stuckTime - dt * 2);
      if (this.stuckTime > 3) {
        this.stuckTime = 0;
        this.needsReset = true;
      }
      const sinH = Math.sin(P.heading);
      const cosH = Math.cos(P.heading);
      let lift = 1;
      let vCap = Infinity;
      let wantLat = null;
      const myLat = P.proj.lateral;
      for (const o of all) {
        if (o === me || o.isGhost) continue;
        const dx2 = o.phys.x - P.x;
        const dz2 = o.phys.z - P.z;
        if (Math.abs(dx2) > 20 || Math.abs(dz2) > 20) continue;
        const ahead = dx2 * sinH + dz2 * cosH;
        const side = dx2 * cosH - dz2 * sinH;
        const closing = v - o.phys.speed;
        if (ahead > 0.4 && ahead < 14 && Math.abs(side) < 1.9 && closing > -0.4) {
          const oLat = o.phys.proj.lateral;
          const hw2 = P.proj.halfWidth;
          const roomL = hw2 - oLat - 1.5;
          const roomR = oLat + hw2 - 1.5;
          const nextK = line.curvature[track.indexAt(s + 18)];
          let dir = 0;
          if (roomL > 1.2 && (nextK > 4e-3 || roomR < 1.2 || Math.abs(nextK) <= 4e-3 && myLat > oLat)) dir = 1;
          else if (roomR > 1.2) dir = -1;
          if (dir !== 0) {
            const lineOff = line.offset[track.indexAt(s + ahead)];
            wantLat = oLat + dir * 1.75 - lineOff;
          }
          if (Math.abs(side) < 1.35 && ahead < 9) {
            vCap = Math.min(vCap, Math.max(0, o.phys.speed) + (ahead - 2.8) * (1.1 + this.profile.aggression * 0.6));
          }
          if (ahead < 4.5 && Math.abs(side) < 1.3 && closing > -0.2) {
            lift = Math.min(lift, clamp(lerp(0.1, 0.55, this.profile.aggression) + (ahead - 1.8) * 0.2, 0, 1));
          }
        }
        if (Math.abs(ahead) < 1.4 && Math.abs(side) < 1.6) {
          this.lateralTarget -= Math.sign(side) * dt * 1.6;
        }
      }
      if (wantLat !== null) this.lateralTarget = moveTowards(this.lateralTarget, wantLat, dt * 3.5);
      else this.lateralTarget = moveTowards(this.lateralTarget, 0, dt * 0.55);
      this.lateralTarget = clamp(this.lateralTarget, -5, 5);
      this.lateral = moveTowards(this.lateral, this.lateralTarget, dt * 1.9);
      if (this.mistake > 0) this.mistake -= dt;
      else if (Math.random() < (1 - this.profile.consistency) * 0.25 * dt) {
        this.mistake = 0.5 + Math.random() * 0.6;
        this.mistakeKind = Math.random() < 0.6 ? 0 : 1;
      }
      const Ld = 3.6 + v * 0.36;
      const sa = s + Ld;
      const ia = track.indexAt(sa);
      const ib = track.wrap(ia + 1);
      const fr = track.wrapS(sa) / track.ds - Math.floor(track.wrapS(sa) / track.ds);
      const hw = track.hw[ia];
      const latPos = clamp(line.offset[ia] + this.lateral, -hw + 0.95, hw - 0.95);
      const baseX = lerp(track.px[ia], track.px[ib], fr);
      const baseZ = lerp(track.pz[ia], track.pz[ib], fr);
      const tx = baseX + track.nx[ia] * latPos;
      const tz = baseZ + track.nz[ia] * latPos;
      const dx = tx - P.x;
      const dz = tz - P.z;
      const fwd = dx * sinH + dz * cosH;
      const left = dx * cosH - dz * sinH;
      const alpha = Math.atan2(left, Math.max(0.5, fwd));
      const delta = Math.atan(2 * KART_PARAMS.wheelbase * Math.sin(alpha) / Ld);
      const speedFactor = clamp(v / 21, 0, 1);
      const maxSteer = lerp(KART_PARAMS.maxSteer, KART_PARAMS.maxSteer * 0.4, speedFactor);
      this.wobble += dt;
      let steer = -delta / maxSteer;
      steer += P.yawRate * 0.02 * (v / 10);
      if (this.mistake > 0 && this.mistakeKind === 1) steer += Math.sin(this.wobble * 9) * 0.25;
      steer += Math.sin(this.wobble * 0.7) * 0.02 * (1 - this.profile.consistency);
      c.steer = clamp(steer, -1, 1);
      const decel = 4.2;
      let vt = Infinity;
      for (let d = 0; d <= 44; d += 2) {
        const vl = line.speed[track.indexAt(s + d + 1)] * this.profile.skill * this.catchup;
        vt = Math.min(vt, Math.sqrt(vl * vl + 2 * decel * Math.max(0, d - v * 0.12)));
      }
      if (this.mistake > 0 && this.mistakeKind === 0) vt *= 1.1;
      vt = Math.min(vt, Math.max(2, vCap));
      const kAhead = Math.abs(line.curvature[track.indexAt(s + 10)]);
      vt *= 1 - clamp(Math.abs(this.lateral) * 0.04 * clamp(kAhead * 25, 0, 1), 0, 0.15);
      if (P.onGrass > 0.3) vt = Math.min(vt, 12);
      const err = vt - v;
      if (err > 0.3) {
        c.throttle = clamp(err * 1.1 + 0.4, 0, 1);
        c.brake = 0;
      } else if (err < -0.25) {
        c.throttle = 0;
        c.brake = clamp(-err * 0.9 + 0.2, 0.2, 0.95);
        if (Math.abs(P.latG) > 0.7) c.brake *= clamp(1.6 - Math.abs(P.latG), 0.35, 1);
      } else {
        c.throttle = 0.6;
        c.brake = 0;
      }
      c.throttle *= lift;
      if (lift < 0.5 && err < 0.5) c.brake = Math.max(c.brake, 0.25);
      if (P.rearSliding > 0.55) c.throttle *= 0.6;
      const rel = Math.abs(Math.atan2(Math.sin(P.heading - track.headingAt(s)), Math.cos(P.heading - track.headingAt(s))));
      if (rel > 1.6 && v < 3) {
        c.throttle = 0.6;
        c.steer = -Math.sign(left) || 1;
      }
      return c;
    }
  };

  // pixel-racing/src/game/cameras.ts
  var THREE14 = __toESM(require_three(), 1);
  var RIG_LABELS = {
    chase: "Chase cam",
    far: "Far chase",
    cockpit: "Helmet cam",
    tv: "TV cam",
    heli: "Heli cam",
    orbit: "Orbit cam",
    bumper: "Bumper cam"
  };
  var CameraRig = class {
    constructor(track, spots) {
      __publicField(this, "track", track);
      __publicField(this, "spots", spots);
      __publicField(this, "camera", new THREE14.PerspectiveCamera(62, 1, 0.05, 9e3));
      __publicField(this, "mode", "chase");
      __publicField(this, "shake", 0);
      __publicField(this, "pos", new THREE14.Vector3());
      __publicField(this, "look", new THREE14.Vector3());
      __publicField(this, "yaw", 0);
      __publicField(this, "initialized", false);
      __publicField(this, "tvIndex", -1);
      __publicField(this, "time", 0);
      __publicField(this, "orbitAngle", 0);
      __publicField(this, "tmp", new THREE14.Vector3());
      __publicField(this, "tmp2", new THREE14.Vector3());
      __publicField(this, "fovBase", 62);
      __publicField(this, "lookBack", false);
      __publicField(this, "groundAt", null);
      /** Boxes around buildings the heli camera must not sit in or shoot through. */
      __publicField(this, "obstacles", []);
      __publicField(this, "ray", new THREE14.Ray());
      __publicField(this, "tmp3", new THREE14.Vector3());
      __publicField(this, "tmp4", new THREE14.Vector3());
    }
    setMode(m) {
      if (m !== this.mode) {
        this.mode = m;
        this.initialized = false;
        this.tvIndex = -1;
      }
    }
    cut() {
      this.initialized = false;
      this.tvIndex = -1;
    }
    addShake(v) {
      this.shake = Math.min(1.5, this.shake + v);
    }
    update(dt, target) {
      this.time += dt;
      const cam = this.camera;
      const kp = target.renderPos;
      const h = target.renderHeading;
      const fx = Math.sin(h);
      const fz = Math.cos(h);
      const speed = Math.abs(target.phys.speed);
      this.shake = Math.max(0, this.shake - dt * 2.2);
      const surfaceShake = target.phys.onKerb * 0.25 + target.phys.onGrass * 0.35;
      const sh = Math.min(1.2, this.shake + surfaceShake * clamp(speed / 12, 0, 1));
      target.model.setCockpitView(this.mode === "cockpit" && !this.lookBack);
      switch (this.mode) {
        case "chase":
        case "far": {
          const far = this.mode === "far";
          const back = far ? 4.7 : 3.05;
          const up = far ? 1.85 : 1.12;
          const vx = target.phys.vx;
          const vz = target.phys.vz;
          let desiredYaw = h;
          if (speed > 3) {
            const velYaw = Math.atan2(vx, vz);
            desiredYaw = h + clamp(wrapAngle(velYaw - h), -0.6, 0.6) * 0.55;
          }
          if (this.lookBack) desiredYaw = h + Math.PI;
          if (!this.initialized) this.yaw = desiredYaw;
          this.yaw = dampAngle(this.yaw, desiredYaw, this.lookBack ? 30 : 6.5, dt);
          const dx = Math.sin(this.yaw);
          const dz = Math.cos(this.yaw);
          const desired = this.tmp.set(kp.x - dx * back, kp.y + up, kp.z - dz * back);
          if (!this.initialized) {
            this.pos.copy(desired);
            this.initialized = true;
          }
          this.pos.x = damp(this.pos.x, desired.x, 14, dt);
          this.pos.z = damp(this.pos.z, desired.z, 14, dt);
          this.pos.y = damp(this.pos.y, desired.y, 7, dt);
          if (this.groundAt) this.pos.y = Math.max(this.pos.y, this.groundAt(this.pos.x, this.pos.z) + 0.35);
          cam.position.copy(this.pos);
          this.look.set(kp.x + dx * 1.8, kp.y + (far ? 0.5 : 0.42), kp.z + dz * 1.8);
          cam.lookAt(this.look);
          cam.fov = this.fovBase + clamp(speed * 0.55, 0, 14);
          break;
        }
        case "bumper": {
          cam.position.set(kp.x + fx * 0.3, kp.y + 0.55, kp.z + fz * 0.3);
          cam.lookAt(kp.x + fx * 10, kp.y + 0.35, kp.z + fz * 10);
          cam.fov = 70 + clamp(speed * 0.4, 0, 10);
          break;
        }
        case "cockpit": {
          const body = target.model.body;
          body.updateMatrixWorld();
          const eye = this.tmp.set(-0.04 + clamp(-target.phys.latG * 0.02, -0.04, 0.04), 0.79, -0.33);
          body.localToWorld(eye);
          cam.position.copy(eye);
          const lookLocal = this.tmp2.set(-0.04 + clamp(target.phys.latG * 0.35, -0.8, 0.8), 0.62, this.lookBack ? -8 : 8);
          body.localToWorld(lookLocal);
          cam.up.set(0, 1, 0);
          cam.lookAt(lookLocal);
          cam.rotateZ(clamp(-target.phys.latG * 0.035, -0.06, 0.06));
          cam.fov = 74 + clamp(speed * 0.3, 0, 8);
          cam.near = 0.03;
          break;
        }
        case "tv": {
          const s = target.phys.proj.s;
          let best = this.tvIndex;
          const cur = best >= 0 ? this.spots[best] : null;
          const curD = cur ? this.track.deltaS(s, cur.s) : Infinity;
          if (!cur || curD < -26 || curD > 60) {
            let bd = Infinity;
            this.spots.forEach((sp2, i) => {
              const dd = this.track.deltaS(s, sp2.s);
              const score = Math.abs(dd - 16);
              if (dd > -5 && score < bd) {
                bd = score;
                best = i;
              }
            });
            if (best !== this.tvIndex) this.initialized = false;
            this.tvIndex = best;
          }
          const sp = this.spots[this.tvIndex];
          cam.position.copy(sp.pos);
          const tgt = this.tmp.set(kp.x, kp.y + 0.4, kp.z);
          if (!this.initialized) {
            this.look.copy(tgt);
            this.initialized = true;
          }
          this.look.x = damp(this.look.x, tgt.x, 9, dt);
          this.look.y = damp(this.look.y, tgt.y, 9, dt);
          this.look.z = damp(this.look.z, tgt.z, 9, dt);
          cam.lookAt(this.look);
          const dist = cam.position.distanceTo(tgt);
          cam.fov = clamp(THREE14.MathUtils.radToDeg(2 * Math.atan(3.6 / dist)), 7, 55);
          break;
        }
        case "heli": {
          const a = this.time * 0.12;
          const r = 26;
          const desired = this.tmp.set(kp.x + Math.cos(a) * r, kp.y + 16, kp.z + Math.sin(a) * r);
          if (!this.blocked(this.tmp4.set(kp.x, kp.y + 40, kp.z), kp)) for (let k = 0; k < 8 && this.blocked(desired, kp); k++) desired.y += 3;
          if (!this.initialized) {
            this.pos.copy(desired);
            this.look.copy(kp);
            this.initialized = true;
          }
          this.pos.lerp(desired, 1 - Math.exp(-2 * dt));
          this.look.lerp(kp, 1 - Math.exp(-5 * dt));
          cam.position.copy(this.pos);
          cam.lookAt(this.look);
          cam.fov = 38;
          break;
        }
        case "orbit": {
          this.orbitAngle += dt * 0.25;
          const r = 5.2;
          cam.position.set(kp.x + Math.cos(this.orbitAngle) * r, kp.y + 1.5 + Math.sin(this.time * 0.3) * 0.4, kp.z + Math.sin(this.orbitAngle) * r);
          cam.lookAt(kp.x, kp.y + 0.4, kp.z);
          cam.fov = 45;
          break;
        }
      }
      if (this.mode !== "cockpit") cam.near = 0.05;
      if (sh > 1e-3 && this.mode !== "tv" && this.mode !== "heli") {
        const t = this.time * 38;
        cam.position.x += noise1(t, 1) * 0.02 * sh;
        cam.position.y += noise1(t, 2) * 0.025 * sh;
        cam.rotateZ(noise1(t, 3) * 6e-3 * sh);
      }
      cam.updateProjectionMatrix();
    }
    blocked(from, to) {
      const d = this.tmp2.copy(to).sub(from);
      const len = d.length();
      this.ray.set(from, d.divideScalar(len));
      for (const b of this.obstacles) {
        if (b.containsPoint(from)) return true;
        const hit = this.ray.intersectBox(b, this.tmp3);
        if (hit && hit.distanceTo(from) < len) return true;
      }
      return false;
    }
  };

  // pixel-racing/src/game/collisions.ts
  var R = 0.56;
  var OFF = 0.4;
  function collideKarts(karts, contacts) {
    const n = karts.length;
    for (let i = 0; i < n; i++) {
      const A = karts[i];
      for (let j = i + 1; j < n; j++) {
        const B = karts[j];
        const dx0 = B.x - A.x;
        const dz0 = B.z - A.z;
        if (dx0 * dx0 + dz0 * dz0 > 4.5) continue;
        let best = 0;
        let nx = 0;
        let nz = 0;
        let cx = 0;
        let cz = 0;
        const sa = Math.sin(A.heading);
        const ca = Math.cos(A.heading);
        const sb = Math.sin(B.heading);
        const cb = Math.cos(B.heading);
        for (const oa of [OFF, -OFF]) {
          const ax = A.x + sa * oa;
          const az = A.z + ca * oa;
          for (const ob of [OFF, -OFF]) {
            const bx = B.x + sb * ob;
            const bz = B.z + cb * ob;
            const dx = bx - ax;
            const dz = bz - az;
            const d = Math.hypot(dx, dz);
            const pen = 2 * R - d;
            if (pen > best && d > 1e-5) {
              best = pen;
              nx = dx / d;
              nz = dz / d;
              cx = (ax + bx) / 2;
              cz = (az + bz) / 2;
            }
          }
        }
        if (best <= 0) continue;
        const mA = A.p.mass;
        const mB = B.p.mass;
        const inv = 1 / (mA + mB);
        A.x -= nx * best * mB * inv;
        A.z -= nz * best * mB * inv;
        B.x += nx * best * mA * inv;
        B.z += nz * best * mA * inv;
        const rax = cx - A.x;
        const raz = cz - A.z;
        const rbx = cx - B.x;
        const rbz = cz - B.z;
        const vax = A.vx + A.yawRate * raz;
        const vaz = A.vz - A.yawRate * rax;
        const vbx = B.vx + B.yawRate * rbz;
        const vbz = B.vz - B.yawRate * rbx;
        const rvx = vbx - vax;
        const rvz = vbz - vaz;
        const vn = rvx * nx + rvz * nz;
        if (vn >= 0) continue;
        const e = 0.35;
        const raXn = raz * nx - rax * nz;
        const rbXn = rbz * nx - rbx * nz;
        const IA = A.p.inertia;
        const IB = B.p.inertia;
        const denom = 1 / mA + 1 / mB + raXn * raXn / IA + rbXn * rbXn / IB;
        const J = -(1 + e) * vn / denom;
        const jx = J * nx;
        const jz = J * nz;
        A.vx -= jx / mA;
        A.vz -= jz / mA;
        B.vx += jx / mB;
        B.vz += jz / mB;
        A.yawRate -= (raz * jx - rax * jz) / IA * 0.32;
        B.yawRate += (rbz * jx - rbx * jz) / IB * 0.32;
        const tx = -nz;
        const tz = nx;
        const vt = rvx * tx + rvz * tz;
        const jt = Math.max(-Math.abs(J) * 0.25, Math.min(Math.abs(J) * 0.25, -vt / (1 / mA + 1 / mB) * 0.3));
        A.vx -= jt * tx / mA;
        A.vz -= jt * tz / mA;
        B.vx += jt * tx / mB;
        B.vz += jt * tz / mB;
        contacts.push({ a: i, b: j, x: cx, y: (A.y + B.y) / 2 + 0.25, z: cz, strength: -vn });
      }
    }
  }

  // pixel-racing/src/game/racer.ts
  var THREE15 = __toESM(require_three(), 1);
  var Racer = class {
    constructor(id, livery, isPlayer, ai, detail = "race") {
      __publicField(this, "id");
      __publicField(this, "name");
      __publicField(this, "code");
      __publicField(this, "livery");
      __publicField(this, "isPlayer");
      __publicField(this, "isGhost", false);
      __publicField(this, "phys", new KartPhysics());
      __publicField(this, "model");
      __publicField(this, "ai");
      __publicField(this, "controls", { steer: 0, throttle: 0, brake: 0 });
      __publicField(this, "voice", null);
      // timing
      __publicField(this, "dist", 0);
      // continuous progress along the track (m), 0 = start line
      __publicField(this, "lastS", 0);
      __publicField(this, "lapStart", 0);
      __publicField(this, "lapTimes", []);
      __publicField(this, "bestLap", Infinity);
      __publicField(this, "finished", false);
      __publicField(this, "finishTime", Infinity);
      __publicField(this, "position", 1);
      __publicField(this, "gap", NaN);
      // seconds behind the leader at the last 10 m marker; NaN until the first one past the line
      __publicField(this, "wrongWay", 0);
      __publicField(this, "stuckTime", 0);
      __publicField(this, "lastMarker", -1);
      __publicField(this, "sectorTimes", []);
      // visuals
      __publicField(this, "visual", { steerAngle: 0, speed: 0, throttle: 0, brake: 0, latG: 0, longG: 0, pitch: 0, roll: 0, rpm: 0, onKerb: 0 });
      __publicField(this, "renderPos", new THREE15.Vector3());
      __publicField(this, "renderHeading", 0);
      __publicField(this, "trackLength", 1);
      this.id = id;
      this.livery = livery;
      this.name = livery.name;
      this.code = livery.code;
      this.isPlayer = isPlayer;
      this.ai = ai;
      this.model = new KartModel(livery, detail, true);
      if (detail === "ghost") this.isGhost = true;
    }
    get lap() {
      return Math.floor(this.dist / this.trackLength);
    }
    placeOnTrack(track, s, lateral) {
      this.trackLength = track.length;
      const p = track.pointAt(s, lateral);
      const h = track.headingAt(s);
      this.phys.setPose(p.x - Math.sin(h) * CG_OFFSET, p.z - Math.cos(h) * CG_OFFSET, h, track);
      this.lastS = this.phys.proj.s;
      this.dist = track.deltaS(0, this.lastS);
      this.lastMarker = Math.floor(this.dist / 10);
      this.syncVisual(1, 0);
    }
    /** Called after each physics step: continuous progress + lap events. Returns completed lap index or -1. */
    trackProgress(track) {
      const s = this.phys.proj.s;
      const d = track.deltaS(this.lastS, s);
      this.lastS = s;
      const before = Math.floor(this.dist / track.length);
      this.dist += d;
      const after = Math.floor(this.dist / track.length);
      const rel = Math.abs(Math.atan2(Math.sin(this.phys.heading - track.headingAt(s)), Math.cos(this.phys.heading - track.headingAt(s))));
      if (rel > 1.9 && Math.abs(this.phys.speed) > 2) this.wrongWay += 1 / 240;
      else this.wrongWay = Math.max(0, this.wrongWay - 2 / 240);
      return after > before ? after : -1;
    }
    resetToTrack(track) {
      const pr = this.phys.proj;
      const s = pr.s;
      const lat = Math.max(-pr.halfWidth + 1.5, Math.min(pr.halfWidth - 1.5, pr.lateral));
      const p = track.pointAt(s, lat);
      const h = track.headingAt(s);
      const keepDist = this.dist;
      this.phys.setPose(p.x, p.z, h, track);
      this.dist = keepDist;
      this.lastS = this.phys.proj.s;
      this.stuckTime = 0;
      this.wrongWay = 0;
    }
    /** Interpolates the physics state into the visual model. */
    syncVisual(alpha, dt) {
      const P = this.phys;
      const h = lerpAngle(P.prevHeading, P.heading, alpha);
      const x = lerp(P.prevX, P.x, alpha);
      const y = lerp(P.prevY, P.y, alpha);
      const z = lerp(P.prevZ, P.z, alpha);
      this.renderHeading = h;
      this.renderPos.set(x + Math.sin(h) * CG_OFFSET, y, z + Math.cos(h) * CG_OFFSET);
      this.model.root.position.copy(this.renderPos);
      this.model.root.rotation.y = h;
      const v = this.visual;
      v.steerAngle = P.steer;
      v.speed = P.speed;
      v.throttle = P.throttle;
      v.brake = P.brake;
      v.latG = P.latG;
      v.longG = P.longG;
      v.pitch = P.pitch;
      v.roll = P.roll;
      v.rpm = P.rpm;
      v.onKerb = P.onKerb;
      this.model.update(v, dt);
    }
    /** Applies a recorded replay/ghost state to the visual model. */
    applyVisual(x, y, z, h, v, dt) {
      this.renderHeading = h;
      this.renderPos.set(x + Math.sin(h) * CG_OFFSET, y, z + Math.cos(h) * CG_OFFSET);
      this.model.root.position.copy(this.renderPos);
      this.model.root.rotation.y = h;
      Object.assign(this.visual, v);
      this.model.update(this.visual, dt);
    }
    /** World positions of the two rear contact patches. */
    rearWheels(out) {
      const h = this.renderHeading;
      const s = Math.sin(h);
      const c = Math.cos(h);
      const z = DIM.rearAxleZ;
      for (let k = 0; k < 2; k++) {
        const x = k === 0 ? DIM.rearTrackHalf : -DIM.rearTrackHalf;
        out[k].set(this.renderPos.x + z * s + x * c, this.renderPos.y, this.renderPos.z + z * c - x * s);
      }
      return out;
    }
    dispose() {
      this.model.dispose();
      this.voice = null;
    }
  };

  // pixel-racing/src/core/settings.ts
  var DEFAULTS = {
    quality: "low",
    laps: 3,
    opponents: 7,
    difficulty: "medium",
    timeOfDay: "afternoon",
    units: "kmh",
    volume: 0.8,
    camera: "chase",
    steeringAssist: true,
    catchup: true,
    showFps: false,
    fpsCap: 60,
    tiltSteer: false,
    autoGas: false,
    playerName: "YOU",
    pixel: "pixel"
  };
  var KEY = "pxy.pixelracing.settings.v1";
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
    } catch {
    }
    return { ...DEFAULTS };
  }
  var SettingsStore = class {
    constructor() {
      __publicField(this, "data", load());
      __publicField(this, "listeners", []);
    }
    get(k) {
      return this.data[k];
    }
    set(k, v) {
      if (this.data[k] === v) return;
      this.data[k] = v;
      try {
        localStorage.setItem(KEY, JSON.stringify(this.data));
      } catch {
      }
      for (const l of this.listeners) l(this.data, k);
    }
    onChange(l) {
      this.listeners.push(l);
    }
  };
  var settings = new SettingsStore();
  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
    }
  }

  // pixel-racing/src/game/replay.ts
  var REPLAY_HZ = 30;
  var F = 16;
  var ReplayRecorder = class {
    constructor(count) {
      __publicField(this, "frames", []);
      __publicField(this, "count");
      __publicField(this, "acc", 0);
      __publicField(this, "duration", 0);
      this.count = count;
    }
    /** Call every physics step; samples at REPLAY_HZ. */
    step(dt, racers) {
      this.acc += dt;
      if (this.acc < 1 / REPLAY_HZ) return;
      this.acc -= 1 / REPLAY_HZ;
      const f = new Float32Array(this.count * F);
      racers.forEach((r, k) => {
        const p = r.phys;
        const o = k * F;
        f[o] = p.x;
        f[o + 1] = p.y;
        f[o + 2] = p.z;
        f[o + 3] = p.heading;
        f[o + 4] = p.steer;
        f[o + 5] = p.speed;
        f[o + 6] = p.rpm;
        f[o + 7] = p.throttle;
        f[o + 8] = p.brake;
        f[o + 9] = p.latG;
        f[o + 10] = p.longG;
        f[o + 11] = p.pitch;
        f[o + 12] = p.roll;
        f[o + 13] = p.rearSliding;
        f[o + 14] = p.onGrass;
        f[o + 15] = p.onKerb + (p.limiterHit ? 10 : 0);
      });
      this.frames.push(f);
      this.duration = this.frames.length / REPLAY_HZ;
    }
    /** Samples kart k at time t (seconds). */
    sample(k, t, out) {
      const n = this.frames.length;
      if (!n) return out;
      const ft = Math.max(0, Math.min(n - 1.001, t * REPLAY_HZ));
      const i = Math.floor(ft);
      const a = ft - i;
      const A = this.frames[i];
      const B = this.frames[Math.min(n - 1, i + 1)];
      const o = k * F;
      const L = (j) => lerp(A[o + j], B[o + j], a);
      out.x = L(0);
      out.y = L(1);
      out.z = L(2);
      out.heading = lerpAngle(A[o + 3], B[o + 3], a);
      out.v.steerAngle = L(4);
      out.v.speed = L(5);
      out.v.rpm = L(6);
      out.v.throttle = L(7);
      out.v.brake = L(8);
      out.v.latG = L(9);
      out.v.longG = L(10);
      out.v.pitch = L(11);
      out.v.roll = L(12);
      out.sliding = L(13);
      out.grass = L(14);
      const kerbRaw = A[o + 15];
      out.limiter = kerbRaw >= 10;
      out.v.onKerb = kerbRaw % 10;
      return out;
    }
  };
  var newSample = () => ({
    x: 0,
    y: 0,
    z: 0,
    heading: 0,
    sliding: 0,
    grass: 0,
    limiter: false,
    v: { steerAngle: 0, speed: 0, throttle: 0, brake: 0, latG: 0, longG: 0, pitch: 0, roll: 0, rpm: 0, onKerb: 0 }
  });
  var GHOST_HZ = 20;
  var GF = 8;
  var GHOST_KEY = "pxy.pixelracing.ghost.v1";
  var GhostLap = class _GhostLap {
    constructor() {
      __publicField(this, "data", []);
      __publicField(this, "time", Infinity);
      __publicField(this, "acc", 0);
    }
    record(dt, t, r, lapDist) {
      this.acc += dt;
      if (this.acc < 1 / GHOST_HZ) return;
      this.acc = 0;
      const p = r.phys;
      this.data.push(t, p.x, p.y, p.z, p.heading, p.steer, p.speed, lapDist);
    }
    /** Lap time at which the ghost had covered `dist` metres (for live delta). */
    timeAtDist(dist) {
      const n = this.data.length / GF;
      if (n < 2) return NaN;
      let lo = 0;
      let hi = n - 1;
      if (dist <= this.data[7]) return this.data[0];
      if (dist >= this.data[(n - 1) * GF + 7]) return this.data[(n - 1) * GF];
      while (hi - lo > 1) {
        const mid = lo + hi >> 1;
        if (this.data[mid * GF + 7] <= dist) lo = mid;
        else hi = mid;
      }
      const da = this.data[lo * GF + 7];
      const db = this.data[hi * GF + 7];
      const a = db > da ? (dist - da) / (db - da) : 0;
      return lerp(this.data[lo * GF], this.data[hi * GF], a);
    }
    reset() {
      this.data = [];
      this.acc = 0;
    }
    /** Interpolated state at lap time t. */
    sample(t) {
      const n = this.data.length / GF;
      if (n < 2) return null;
      let lo = 0;
      let hi = n - 1;
      while (hi - lo > 1) {
        const mid = lo + hi >> 1;
        if (this.data[mid * GF] <= t) lo = mid;
        else hi = mid;
      }
      const A = lo * GF;
      const B = hi * GF;
      const ta = this.data[A];
      const tb = this.data[B];
      const a = tb > ta ? Math.max(0, Math.min(1, (t - ta) / (tb - ta))) : 0;
      const d = this.data;
      return {
        x: lerp(d[A + 1], d[B + 1], a),
        y: lerp(d[A + 2], d[B + 2], a),
        z: lerp(d[A + 3], d[B + 3], a),
        heading: lerpAngle(d[A + 4], d[B + 4], a),
        steer: lerp(d[A + 5], d[B + 5], a),
        speed: lerp(d[A + 6], d[B + 6], a),
        done: t > this.data[(n - 1) * GF]
      };
    }
    save() {
      const arr = new Float32Array(this.data);
      const bytes = new Uint8Array(arr.buffer);
      let bin = "";
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      storageSet(GHOST_KEY, JSON.stringify({ time: this.time, d: btoa(bin) }));
    }
    static load() {
      const raw = storageGet(GHOST_KEY);
      if (!raw) return null;
      try {
        const o = JSON.parse(raw);
        const bin = atob(o.d);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const g = new _GhostLap();
        g.data = Array.from(new Float32Array(bytes.buffer));
        g.time = o.time;
        return g;
      } catch {
        return null;
      }
    }
  };

  // pixel-racing/src/game/race.ts
  var FIXED = 1 / 240;
  var ENGINE_VOICES = 4;
  var SKILL = { easy: 0.85, medium: 0.925, hard: 0.985 };
  var Race = class {
    constructor(world2, mode, opts, events) {
      __publicField(this, "world", world2);
      __publicField(this, "mode", mode);
      __publicField(this, "opts", opts);
      __publicField(this, "events", events);
      __publicField(this, "racers", []);
      __publicField(this, "player", null);
      __publicField(this, "focus");
      __publicField(this, "rig");
      __publicField(this, "state", "intro");
      __publicField(this, "stateTime", 0);
      __publicField(this, "raceTime", 0);
      __publicField(this, "lights", 0);
      __publicField(this, "holdTime", 0);
      __publicField(this, "acc", 0);
      __publicField(this, "contacts", []);
      __publicField(this, "voices", []);
      __publicField(this, "markerTimes", /* @__PURE__ */ new Map());
      __publicField(this, "recorder", null);
      __publicField(this, "replayTime", 0);
      __publicField(this, "replaySpeed", 1);
      __publicField(this, "replayPaused", false);
      __publicField(this, "replayAuto", true);
      __publicField(this, "replayShotTime", 0);
      __publicField(this, "sample", newSample());
      __publicField(this, "ghost", null);
      __publicField(this, "ghostRacer", null);
      __publicField(this, "ghostRec", new GhostLap());
      __publicField(this, "bestSectors", []);
      __publicField(this, "curSectors", []);
      __publicField(this, "lastDelta", NaN);
      __publicField(this, "excitement", 0.2);
      __publicField(this, "userCam");
      __publicField(this, "directorTime", 0);
      __publicField(this, "finishShown", false);
      __publicField(this, "finishTimer", 0);
      __publicField(this, "lapEvent", /* @__PURE__ */ new Map());
      __publicField(this, "fxAcc", /* @__PURE__ */ new Map());
      __publicField(this, "wheelTmp", [new THREE16.Vector3(), new THREE16.Vector3()]);
      __publicField(this, "stuckHintShown", 0);
      __publicField(this, "results", null);
      this.rig = new CameraRig(world2.track, world2.visuals.cameraSpots);
      this.rig.groundAt = world2.visuals.terrainHeightAt;
      this.rig.obstacles = world2.obstacles;
      this.userCam = opts.camera === "tv" ? "tv" : opts.camera;
      this.setup();
    }
    // --------------------------------------------------------------- setup
    setup() {
      const track = this.world.track;
      const rand = rng((Date.now() & 65535) + 7);
      const count = this.mode === "timetrial" ? 1 : this.mode === "attract" ? 8 : 1 + clamp(this.opts.opponents, 0, 7);
      const playerSlot = this.mode === "race" ? Math.min(count - 1, 4) : -1;
      const aiLiveries = this.mode === "attract" ? [{ ...LIVERIES[0], name: "Kenta Arai", code: "ARA" }, ...LIVERIES.slice(1)] : LIVERIES.slice(1);
      let aiIdx = 0;
      for (let slot = 0; slot < count; slot++) {
        const isPlayer = this.mode !== "attract" && (this.mode === "timetrial" || slot === playerSlot);
        const livery = isPlayer ? LIVERIES[0] : aiLiveries[aiIdx++ % aiLiveries.length];
        const base = this.mode === "attract" ? 0.95 : SKILL[this.opts.difficulty];
        const ai = isPlayer ? null : new AIDriver({
          skill: Math.min(0.99, base + (rand() - 0.5) * 0.035 + (count - slot) * 2e-3),
          aggression: 0.15 + rand() * 0.75,
          consistency: 0.86 + rand() * 0.12,
          reaction: 0.12 + rand() * 0.28
        });
        const r = new Racer(slot, livery, isPlayer, ai);
        if (isPlayer) {
          r.name = "You";
          this.player = r;
          r.phys.assist = this.opts.assist;
          if (this.opts.autopilot) r.ai = new AIDriver({ skill: 0.95, aggression: 0.5, consistency: 0.97, reaction: 0.15 });
        }
        const gs = gridSlot(slot);
        if (this.mode === "timetrial") r.placeOnTrack(track, -60, 0);
        else r.placeOnTrack(track, gs.s, gs.lateral);
        this.world.scene.add(r.model.root);
        this.racers.push(r);
        this.lapEvent.set(r, -1);
      }
      this.focus = this.player ?? this.racers[0];
      if (this.mode === "timetrial") {
        this.ghost = GhostLap.load();
        if (this.ghost) this.spawnGhost();
      }
      this.recorder = this.mode === "attract" ? null : new ReplayRecorder(this.racers.length);
      if (this.mode === "attract") {
        this.state = "running";
        this.world.visuals.startLights.set(0);
        this.rig.setMode("tv");
      } else {
        this.state = "intro";
        this.rig.setMode("heli");
        this.world.visuals.startLights.set(0);
      }
      this.world.clearFx();
    }
    spawnGhost() {
      if (this.ghostRacer) return;
      const g = new Racer(99, LIVERIES[0], false, null, "ghost");
      g.isGhost = true;
      this.ghostRacer = g;
      g.model.root.visible = false;
      this.world.scene.add(g.model.root);
    }
    attachAudio() {
      if (!audio.ready) return;
      while (this.voices.length < Math.min(ENGINE_VOICES, this.racers.length)) {
        const v = audio.createEngine(true);
        if (!v) return;
        this.voices.push(v);
      }
    }
    /** Give the engine voices to the karts nearest the camera; the focused kart always has one. */
    assignVoices() {
      const cam = this.rig.camera.position;
      const ranked = this.racers.map((r) => ({ r, d: r === this.focus ? -1 : r.renderPos.distanceTo(cam) * (r.voice ? 0.8 : 1) })).sort((a, b) => a.d - b.d);
      const keep = new Set(ranked.slice(0, this.voices.length).map((x) => x.r));
      for (const r of this.racers) if (r.voice && !keep.has(r)) r.voice = null;
      const held = new Set(this.racers.map((r) => r.voice));
      const free = this.voices.filter((v) => !held.has(v));
      for (const r of keep) {
        if (r.voice) continue;
        const v = free.pop();
        if (!v) break;
        v.handover(r.renderPos.x, r.renderPos.y + 0.3, r.renderPos.z);
        r.voice = v;
      }
    }
    // ------------------------------------------------------------ main loop
    update(dt, input) {
      this.stateTime += dt;
      if (this.state === "replay") {
        this.updateReplay(dt, input);
        return;
      }
      if (this.state === "intro") {
        this.lights = 0;
        if (this.stateTime > 4.2 || input.consume("confirm")) this.toCountdown();
      } else if (this.state === "countdown") {
        const n = Math.min(5, Math.floor(this.stateTime / 0.9) + 1);
        if (n !== this.lights && this.stateTime < 4.5) {
          this.lights = n;
          this.world.visuals.startLights.set(n);
          audio.beep(520, 0.16, 0.2);
        }
        if (this.stateTime > 4.5 + this.holdTime) {
          this.lights = 0;
          this.world.visuals.startLights.set(0);
          this.state = "running";
          this.stateTime = 0;
          this.raceTime = 0;
          this.racers.forEach((r) => r.lapStart = 0);
          audio.beep(1040, 0.5, 0.28);
          this.excitement = 1;
          this.events.message("GO!", "big", 1.2);
          input.rumble(0.3, 0.6, 250);
        }
      }
      if (this.player && !this.player.finished) {
        const c = input.controls;
        this.player.controls.steer = c.steer;
        this.player.controls.throttle = c.throttle;
        this.player.controls.brake = c.brake;
        if (input.consume("reset") && (this.state === "running" || this.state === "finished")) {
          this.player.resetToTrack(this.world.track);
          this.events.message("Marshal assist \u2014 back on track", "info", 1.6);
        }
      }
      if (input.consume("camera") && this.player && this.state !== "finished") {
        const order = ["chase", "far", "cockpit", "bumper", "tv"];
        this.userCam = order[(order.indexOf(this.userCam) + 1) % order.length];
        this.rig.setMode(this.userCam);
        this.events.message(RIG_LABELS[this.userCam], "info", 1);
      }
      this.rig.lookBack = input.lookBack && !!this.player;
      this.acc += Math.min(dt, 0.1);
      while (this.acc >= FIXED) {
        this.fixedStep(FIXED);
        this.acc -= FIXED;
      }
      const alpha = this.acc / FIXED;
      for (const r of this.racers) r.syncVisual(alpha, dt);
      this.updateGhost(dt);
      this.fx(dt, input);
      this.director(dt);
      this.rig.update(dt, this.focus);
      this.world.env.follow(this.focus.renderPos);
      this.updateAudio();
      this.excitement = Math.max(0.15, this.excitement - dt * 0.25);
      if (this.player && this.state === "running" && !this.player.finished) {
        const P = this.player.phys;
        if (this.player.wrongWay > 1.2) this.events.message("WRONG WAY", "bad", 0.3);
        if (Math.abs(P.speed) < 0.6 && this.player.controls.throttle > 0.5) this.player.stuckTime += dt;
        else this.player.stuckTime = 0;
        if (this.player.stuckTime > 2.5 && performance.now() - this.stuckHintShown > 4e3) {
          this.stuckHintShown = performance.now();
          this.events.message("Stuck? Press R to reset", "info", 2.5);
        }
      }
      if (this.state === "finished") {
        this.finishTimer += dt;
        const allDone = this.racers.every((r) => r.finished);
        if (!this.finishShown && (this.finishTimer > 3.2 || allDone && this.finishTimer > 1.5)) {
          this.finishShown = true;
          this.results = this.buildResults();
          this.events.finished(this.results);
        }
      }
    }
    toCountdown() {
      this.state = "countdown";
      this.stateTime = 0;
      this.holdTime = 0.4 + Math.random() * 1.1;
      this.rig.setMode(this.userCam);
      this.racers.forEach((r) => r.ai?.resetStart());
      if (this.mode === "timetrial") {
        this.state = "running";
        this.raceTime = 0;
        this.events.message("Time Trial \u2014 the clock starts at the line", "info", 2.5);
      }
    }
    skipIntro() {
      if (this.state === "intro") this.toCountdown();
    }
    fixedStep(dt) {
      const track = this.world.track;
      const racing = this.state === "running" || this.state === "finished";
      if (racing) this.raceTime += dt;
      for (const r of this.racers) {
        if (r.ai) {
          r.controls = r.ai.update(dt, r, this.racers, track, this.world.line, racing);
          if (r.ai.needsReset) {
            r.ai.needsReset = false;
            r.resetToTrack(track);
          }
        }
        r.phys.frozen = !racing;
        r.phys.step(dt, r.controls, track);
      }
      this.contacts.length = 0;
      collideKarts(
        this.racers.map((r) => r.phys),
        this.contacts
      );
      if (!racing) return;
      for (const r of this.racers) {
        const completed = r.trackProgress(track);
        if (completed >= 0) this.onLine(r, completed);
        this.updateMarkers(r);
      }
      this.recorder?.step(dt, this.racers);
      if (this.mode === "timetrial" && this.player && this.player.dist >= 0) {
        const lapDist = this.player.dist - this.player.lap * track.length;
        this.ghostRec.record(dt, this.raceTime - this.player.lapStart, this.player, lapDist);
        this.sectorCheck(this.player, lapDist);
      }
      if (this.opts.catchup && this.player && this.mode === "race") {
        for (const r of this.racers) {
          if (!r.ai || r === this.player) continue;
          const gap = r.dist - this.player.dist;
          r.ai.catchup = clamp(1 - gap * 6e-4, 0.955, 1.035);
        }
      }
    }
    onLine(r, completed) {
      const prev = this.lapEvent.get(r) ?? -1;
      if (completed <= prev) return;
      this.lapEvent.set(r, completed);
      if (this.mode === "timetrial") {
        if (!r.isPlayer) return;
        if (completed === 0) {
          r.lapStart = this.raceTime;
          this.ghostRec.reset();
          this.curSectors = [];
          this.events.message("Lap started", "info", 1);
          return;
        }
        const lapTime2 = this.raceTime - r.lapStart;
        r.lapTimes.push(lapTime2);
        r.lapStart = this.raceTime;
        const prevBest = this.ghost?.time ?? Infinity;
        if (lapTime2 < prevBest) {
          this.ghostRec.time = lapTime2;
          this.ghostRec.save();
          this.ghost = this.ghostRec;
          this.ghostRec = new GhostLap();
          this.bestSectors = this.curSectors.slice();
          this.spawnGhost();
          this.events.message(`NEW BEST  ${fmt(lapTime2)}`, "purple", 3);
        } else {
          this.events.message(`LAP  ${fmt(lapTime2)}   (+${(lapTime2 - prevBest).toFixed(3)})`, "info", 2.5);
          this.ghostRec.reset();
        }
        r.bestLap = Math.min(r.bestLap, lapTime2);
        this.curSectors = [];
        return;
      }
      if (completed === 0) return;
      const lapTime = this.raceTime - r.lapStart;
      r.lapTimes.push(lapTime);
      r.lapStart = this.raceTime;
      const wasBest = lapTime < r.bestLap;
      r.bestLap = Math.min(r.bestLap, lapTime);
      const overallBest = Math.min(...this.racers.map((x) => x.bestLap));
      if (this.mode === "attract") return;
      if (completed >= this.opts.laps && !r.finished) {
        r.finished = true;
        r.finishTime = this.raceTime;
        if (r.isPlayer) {
          this.state = "finished";
          this.finishTimer = 0;
          this.excitement = 1;
          const pos = this.positionOf(r);
          this.events.message(pos === 1 ? "WINNER!" : `FINISHED  P${pos}`, "big", 3);
          r.ai = new AIDriver({ skill: 0.7, aggression: 0, consistency: 1, reaction: 0 });
          this.rig.setMode("tv");
        }
        return;
      }
      if (r.isPlayer) {
        const lapNo = completed + 1;
        const tag = lapTime <= overallBest + 1e-6 ? "purple" : wasBest ? "good" : "info";
        this.events.lapSplit?.(`Lap ${completed}  ${fmt(lapTime)}`, tag === "info" ? "good" : tag);
        if (lapNo === this.opts.laps) this.events.message("FINAL LAP", "big", 2);
        else this.events.message(`LAP ${lapNo} / ${this.opts.laps}`, "info", 1.6);
      }
    }
    sectorCheck(r, lapDist) {
      const L = this.world.track.length;
      const idx = this.curSectors.length;
      if (idx >= 2) return;
      const boundary = (idx + 1) * L / 3;
      if (lapDist >= boundary) {
        const t = this.raceTime - r.lapStart;
        this.curSectors.push(t);
        const ref = this.bestSectors[idx];
        if (ref !== void 0) {
          const d = t - ref;
          this.events.lapSplit?.(`S${idx + 1}  ${d < 0 ? "\u2212" : "+"}${Math.abs(d).toFixed(3)}`, d < 0 ? "good" : "bad");
        }
      }
    }
    updateMarkers(r) {
      const m = Math.floor(r.dist / 10);
      if (m <= r.lastMarker) return;
      for (let k = Math.max(0, r.lastMarker + 1); k <= m; k++) {
        if (!this.markerTimes.has(k)) this.markerTimes.set(k, this.raceTime);
      }
      r.lastMarker = m;
      if (m >= 0) r.gap = this.raceTime - (this.markerTimes.get(m) ?? this.raceTime);
    }
    positionOf(r) {
      return this.order().indexOf(r) + 1;
    }
    order() {
      return this.racers.filter((r) => !r.isGhost).slice().sort((a, b) => {
        if (a.finished && b.finished) return a.finishTime - b.finishTime;
        if (a.finished) return -1;
        if (b.finished) return 1;
        return b.dist - a.dist;
      });
    }
    standings() {
      const ord = this.order();
      return ord.map((r, i) => ({
        code: r.isPlayer ? "YOU" : r.code,
        name: r.name,
        color: r.livery.accent,
        gap: i === 0 ? 0 : r.finished ? r.finishTime - ord[0].finishTime : r.gap,
        isPlayer: r.isPlayer,
        finished: r.finished,
        lap: Math.max(1, Math.min(this.opts.laps, r.lap + 1))
      }));
    }
    buildResults() {
      const ord = this.order();
      const leader = ord[0];
      const avgSpeed = leader.dist / Math.max(1, this.raceTime);
      const total = this.opts.laps * this.world.track.length;
      return ord.map((r, i) => {
        let time = r.finishTime;
        let est = false;
        if (!r.finished) {
          time = this.raceTime + (total - r.dist) / Math.max(5, avgSpeed * 0.98);
          est = true;
        }
        const gap = i === 0 ? fmt(time) : `+${(time - (leader.finished ? leader.finishTime : time)).toFixed(3)}`;
        return {
          pos: i + 1,
          name: r.isPlayer ? "You" : r.name,
          code: r.code,
          color: r.livery.accent,
          time,
          bestLap: r.bestLap,
          isPlayer: r.isPlayer,
          gapText: est ? gap + "*" : gap
        };
      });
    }
    // ------------------------------------------------------------- effects
    fx(dt, input) {
      for (const r of this.racers) {
        this.fxFor(r, dt, r.phys.rearSliding, r.phys.onGrass, r.phys.wheelLocked);
        const P = r.phys;
        if (P.impact > 1.2) {
          this.spark(P.impactX, P.y + 0.3, P.impactZ, P.impact);
          audio.impact(P.impact, P.impactX, P.y, P.impactZ);
          if (r === this.focus) {
            this.rig.addShake(Math.min(1.2, P.impact * 0.18));
            if (r.isPlayer) input.rumble(Math.min(1, P.impact * 0.12), 0.4, 180);
          }
        }
        P.impact = 0;
      }
      for (const c of this.contacts) {
        if (c.strength < 0.8) continue;
        this.spark(c.x, c.y, c.z, c.strength);
        audio.impact(c.strength * 0.8, c.x, c.y, c.z);
        const ra = this.racers[c.a];
        const rb = this.racers[c.b];
        if (ra === this.focus || rb === this.focus) {
          this.rig.addShake(Math.min(0.8, c.strength * 0.15));
          if (ra.isPlayer || rb.isPlayer) input.rumble(0.5, 0.3, 120);
        }
      }
    }
    fxFor(r, dt, sliding, grass, locked) {
      const w = this.world;
      const speed = Math.abs(r.visual.speed);
      const wheels = r.rearWheels(this.wheelTmp);
      const acc = (this.fxAcc.get(r) ?? 0) + dt;
      this.fxAcc.set(r, acc);
      const smokeOn = (sliding > 0.35 || locked) && speed > 4 && grass < 0.5;
      if (smokeOn) {
        const intensity = clamp(sliding, 0.3, 1);
        for (let k = 0; k < 2; k++) {
          w.skids.add(`${r.id}:${k}`, wheels[k].x, wheels[k].y, wheels[k].z, r.renderHeading, 0.17, intensity);
        }
        if (acc > 0.035) {
          for (let k = 0; k < 2; k++) {
            w.smoke.emit(
              wheels[k].x,
              wheels[k].y + 0.12,
              wheels[k].z,
              r.phys.vx * 0.25 + (Math.random() - 0.5) * 1.2,
              0.5 + Math.random() * 0.6,
              r.phys.vz * 0.25 + (Math.random() - 0.5) * 1.2,
              { life: 1.4 + Math.random() * 1.2, size0: 0.5, size1: 2.6 + intensity * 1.5, color: 14606046, alpha: 0.28 * intensity, drag: 1.4, gravity: -0.15 }
            );
          }
          this.fxAcc.set(r, 0);
        }
      } else {
        w.skids.lift(`${r.id}:0`);
        w.skids.lift(`${r.id}:1`);
      }
      if (grass > 0.2 && speed > 3 && acc > 0.02) {
        for (let k = 0; k < 2; k++) {
          const col = Math.random() < 0.5 ? 7035450 : 5208626;
          w.dirt.emit(
            wheels[k].x,
            wheels[k].y + 0.05,
            wheels[k].z,
            -r.phys.vx * 0.15 + (Math.random() - 0.5) * 2,
            1.5 + Math.random() * 2.5,
            -r.phys.vz * 0.15 + (Math.random() - 0.5) * 2,
            { life: 0.6 + Math.random() * 0.5, size0: 0.14, size1: 0.1, color: col, alpha: 0.95, gravity: 9, drag: 0.6 }
          );
          w.smoke.emit(wheels[k].x, wheels[k].y + 0.1, wheels[k].z, (Math.random() - 0.5) * 0.8, 0.5, (Math.random() - 0.5) * 0.8, {
            life: 1.2,
            size0: 0.4,
            size1: 1.8,
            color: 12101508,
            alpha: 0.22,
            drag: 1.5
          });
        }
        this.fxAcc.set(r, 0);
      }
    }
    spark(x, y, z, strength) {
      const n = Math.min(40, Math.floor(strength * 5));
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 2 + Math.random() * 5;
        this.world.sparks.emit(x, y, z, Math.cos(a) * sp, 1 + Math.random() * 4, Math.sin(a) * sp, {
          life: 0.25 + Math.random() * 0.35,
          size0: 0.07,
          size1: 0.02,
          color: Math.random() < 0.5 ? 16757575 : 16769674,
          alpha: 1,
          gravity: 9.8,
          drag: 0.8
        });
      }
    }
    // ------------------------------------------------------------- ghost
    updateGhost(dt) {
      const g = this.ghostRacer;
      if (!g || !this.ghost || !this.player) return;
      const t = this.raceTime - this.player.lapStart;
      const onLap = this.player.dist >= 0 && this.state === "running";
      const s = onLap ? this.ghost.sample(t) : null;
      if (!s || s.done) {
        g.model.root.visible = false;
        this.lastDelta = NaN;
        return;
      }
      g.model.root.visible = true;
      g.applyVisual(s.x, s.y, s.z, s.heading, { steerAngle: s.steer, speed: s.speed, throttle: 0.5, brake: 0, latG: 0, longG: 0, pitch: 0, roll: 0, rpm: 4e3 }, dt);
      const lapDist = this.player.dist - this.player.lap * this.world.track.length;
      const gt = this.ghost.timeAtDist(lapDist);
      this.lastDelta = isNaN(gt) ? NaN : t - gt;
    }
    // ------------------------------------------------------------- camera director
    director(dt) {
      if (this.state === "intro") {
        this.focus = this.player ?? this.racers[0];
        if (this.stateTime < 2.2) this.rig.setMode("heli");
        else this.rig.setMode("orbit");
        return;
      }
      if (this.mode !== "attract") return;
      this.directorTime -= dt;
      if (this.directorTime <= 0) {
        this.directorTime = 6 + Math.random() * 5;
        const ord = this.order();
        this.focus = ord[Math.floor(Math.pow(Math.random(), 1.6) * ord.length)];
        const shots = ["tv", "tv", "heli", "chase", "bumper", "tv", "far", "cockpit"];
        this.rig.setMode(shots[Math.floor(Math.random() * shots.length)]);
        this.rig.cut();
      }
    }
    // ------------------------------------------------------------- audio
    updateAudio() {
      if (!audio.ready) return;
      this.attachAudio();
      this.assignVoices();
      const cockpit = this.rig.mode === "cockpit";
      for (const r of this.racers) {
        if (!r.voice) continue;
        const P = r.phys;
        const isFocus = r === this.focus;
        r.voice.set(P.rpm, P.throttle, P.limiterHit, isFocus ? 0.62 : 0.45, isFocus && cockpit ? 0.55 : 1);
        r.voice.position(r.renderPos.x, r.renderPos.y + 0.3, r.renderPos.z);
      }
      const f = this.focus.phys;
      audio.setDriving({ speed: f.speed, slide: f.rearSliding, kerb: f.onKerb, grass: f.onGrass, locked: f.wheelLocked });
      audio.setCrowd(this.excitement * (this.mode === "attract" ? 0.5 : 1));
      audio.setListener(this.rig.camera);
    }
    // ------------------------------------------------------------- replay
    startReplay() {
      if (!this.recorder || this.recorder.frames.length < 10) return false;
      this.state = "replay";
      this.replayTime = 0;
      this.replayPaused = false;
      this.replaySpeed = 1;
      this.replayAuto = true;
      this.replayShotTime = 0;
      this.focus = this.player ?? this.order()[0];
      this.world.clearFx();
      if (this.ghostRacer) this.ghostRacer.model.root.visible = false;
      return true;
    }
    cycleReplayFocus(dir) {
      const list = this.racers.filter((r) => !r.isGhost);
      const i = list.indexOf(this.focus);
      this.focus = list[(i + dir + list.length) % list.length];
      this.rig.cut();
    }
    setReplayCamera(mode) {
      if (mode === "auto") {
        this.replayAuto = true;
        this.replayShotTime = 0;
      } else {
        this.replayAuto = false;
        this.rig.setMode(mode);
      }
    }
    updateReplay(dt, input) {
      const rec = this.recorder;
      if (input.consume("replayToggle")) this.replayPaused = !this.replayPaused;
      if (input.consume("replayNext")) this.cycleReplayFocus(1);
      if (input.consume("replayPrev")) this.cycleReplayFocus(-1);
      const step = this.replayPaused ? 0 : dt * this.replaySpeed;
      this.replayTime += step;
      if (this.replayTime > rec.duration) this.replayTime = 0;
      for (let k = 0; k < this.racers.length; k++) {
        const r = this.racers[k];
        const s = rec.sample(k, this.replayTime, this.sample);
        r.applyVisual(s.x, s.y, s.z, s.heading, s.v, step);
        r.phys.x = s.x;
        r.phys.z = s.z;
        r.phys.y = s.y;
        r.phys.heading = s.heading;
        r.phys.speed = s.v.speed;
        r.phys.rpm = s.v.rpm;
        r.phys.throttle = s.v.throttle;
        r.phys.latG = s.v.latG;
        r.phys.onGrass = s.grass;
        r.phys.onKerb = s.v.onKerb ?? 0;
        r.phys.rearSliding = s.sliding;
        r.phys.limiterHit = s.limiter;
        r.phys.vx = Math.sin(s.heading) * s.v.speed;
        r.phys.vz = Math.cos(s.heading) * s.v.speed;
        this.world.track.project(s.x, s.z, r.phys.proj.index, r.phys.proj);
        if (step > 0) this.fxFor(r, step, s.sliding, s.grass, false);
      }
      if (this.replayAuto) {
        this.replayShotTime -= dt;
        if (this.replayShotTime <= 0) {
          this.replayShotTime = 4 + Math.random() * 4;
          const shots = ["tv", "tv", "tv", "chase", "heli", "cockpit", "bumper", "far"];
          this.rig.setMode(shots[Math.floor(Math.random() * shots.length)]);
          this.rig.cut();
        }
      }
      this.rig.update(dt, this.focus);
      this.world.env.follow(this.focus.renderPos);
      if (this.replayPaused) {
        for (const r of this.racers) r.voice?.set(r.phys.rpm, 0, false, 0);
        audio.quietDriving();
      } else this.updateAudio();
    }
    // ------------------------------------------------------------- HUD data
    hud() {
      const p = this.player;
      const track = this.world.track;
      const lapNo = p ? clamp(p.lap + 1, 1, this.opts.laps) : 1;
      const running = this.state === "running" || this.state === "finished";
      let lapTime = 0;
      if (p && running) {
        if (this.mode === "timetrial") lapTime = p.dist >= 0 ? this.raceTime - p.lapStart : 0;
        else lapTime = p.finished ? p.lapTimes[p.lapTimes.length - 1] ?? 0 : this.raceTime - p.lapStart;
      }
      return {
        lapNo,
        laps: this.opts.laps,
        position: p ? this.positionOf(p) : 1,
        count: this.racers.filter((r) => !r.isGhost).length,
        lapTime,
        lastLap: p?.lapTimes[p.lapTimes.length - 1] ?? NaN,
        bestLap: this.mode === "timetrial" ? this.ghost?.time ?? NaN : p?.bestLap ?? NaN,
        raceTime: this.raceTime,
        speed: p ? Math.abs(p.phys.speed) : 0,
        rpm: p ? p.phys.rpm : 0,
        throttle: p?.phys.throttle ?? 0,
        brake: p?.phys.brake ?? 0,
        latG: p?.phys.latG ?? 0,
        longG: p?.phys.longG ?? 0,
        limiter: p?.phys.limiterHit ?? false,
        delta: this.lastDelta,
        lights: this.state === "countdown" ? this.lights : 0,
        trackLength: track.length
      };
    }
    dispose() {
      for (const r of this.racers) {
        this.world.scene.remove(r.model.root);
        r.dispose();
      }
      if (this.ghostRacer) {
        this.world.scene.remove(this.ghostRacer.model.root);
        this.ghostRacer.dispose();
      }
      this.racers = [];
      for (const v of this.voices) v.dispose();
      this.voices = [];
      audio.quietDriving();
    }
  };
  function fmt(t) {
    const m = Math.floor(t / 60);
    const s = t - m * 60;
    return `${m}:${s.toFixed(3).padStart(6, "0")}`;
  }

  // pixel-racing/src/pxy/context.ts
  var current = null;
  var setGameContext = (api) => current = api;

  // pixel-racing/src/pxy-main.ts
  var fmt2 = (t) => {
    if (!isFinite(t) || t <= 0) return "--:--.--";
    const m = Math.floor(t / 60), s = t - m * 60;
    return `${m}:${s.toFixed(2).padStart(5, "0")}`;
  };
  var world = null;
  var PixelRacing = class {
    constructor(api) {
      __publicField(this, "api");
      __publicField(this, "r");
      __publicField(this, "hud", new Hud());
      __publicField(this, "input");
      __publicField(this, "race", null);
      __publicField(this, "screen", "loading");
      __publicField(this, "sel", 0);
      __publicField(this, "lastMode", "race");
      __publicField(this, "results", null);
      __publicField(this, "rewardText", "");
      __publicField(this, "stopped", false);
      __publicField(this, "flashT", 0);
      __publicField(this, "audioOn", false);
      this.api = api;
      setGameContext(api);
      audio.setBackground(false);
      this.input = new PxyInput(api);
      this.r = new PxyRenderer();
      this.r.setMode(settings.get("pixel") || "pixel");
      api.mount(this.r.canvas);
      api.mount(this.hud.root);
      this.hud.fit();
      this.init().catch((e) => {
        console.error(e);
        this.hud.message("Fehler beim Laden", "bad", 6);
      });
    }
    async init() {
      const progress = async (p, label) => {
        if (this.stopped) throw new Error("gestoppt");
        this.hud.loading(p, label);
        await new Promise((res) => setTimeout(res, 16));
      };
      await progress(0.02, "Pixelwelt erwacht \u2026");
      if (!world) {
        world = new World();
        await world.build(this.r.renderer, "low", this.r.shadowSize, "afternoon", progress);
      }
      await progress(0.95, "Startampel leuchtet \u2026");
      this.startAttract();
      this.toTitle();
    }
    // ------------------------------------------------------------- Abläufe
    raceOptions() {
      return {
        laps: settings.get("laps"),
        opponents: settings.get("opponents"),
        difficulty: settings.get("difficulty"),
        catchup: settings.get("catchup"),
        assist: settings.get("steeringAssist"),
        camera: settings.get("camera")
      };
    }
    events() {
      return {
        message: (t, k, s) => this.hud.message(t, k, s),
        finished: (rows) => this.onFinished(rows),
        lapSplit: (t, k) => this.hud.message(t, k, 1.6)
      };
    }
    startAttract() {
      this.race?.dispose();
      this.race = new Race(world, "attract", { ...this.raceOptions(), laps: 99 }, this.events());
      if (this.audioOn) this.race.attachAudio();
    }
    startRace(mode) {
      this.lastMode = mode;
      this.race?.dispose();
      this.results = null;
      this.rewardText = "";
      this.race = new Race(world, mode, this.raceOptions(), this.events());
      this.ensureAudio();
      if (this.audioOn) this.race.attachAudio();
      this.screen = "race";
      this.hud.clearOverlay();
      this.input.clearActions();
    }
    ensureAudio() {
      if (this.audioOn || !this.api.sound()) return;
      this.audioOn = true;
      audio.init().then(() => {
        audio.setVolume(this.api.volume() * 0.8);
        this.race?.attachAudio();
      });
    }
    onFinished(rows) {
      this.results = rows;
      const me = rows.find((r) => r.isPlayer);
      if (me && this.race?.mode === "race") {
        const n = rows.length;
        const coins = Math.round(8 + (n - me.pos) / Math.max(1, n - 1) * 22);
        const res = this.api.reward({ coins, fun: me.pos <= 3 ? 15 : 8, xp: 6, score: me.pos });
        this.rewardText = res.coins ? `+${res.coins} M\xDCNZEN` + (res.capped ? " (TAGESLIMIT)" : "") : res.capped ? "M\xDCNZ-LIMIT HEUTE ERREICHT" : "";
        this.saveBest(me.bestLap);
      } else if (me) this.saveBest(me.bestLap);
      setTimeout(() => {
        if (this.stopped || this.screen !== "race") return;
        this.screen = "results";
        this.sel = 0;
        this.drawResults();
      }, 2200);
    }
    saveBest(lap) {
      if (!isFinite(lap)) return;
      const st = this.api.store.get();
      if (!st.best || lap < st.best) {
        st.best = lap;
        this.api.store.set(st);
      }
    }
    // ------------------------------------------------------------- Menüs
    titleItems() {
      return [
        { id: "race", label: "PIXELPOKAL", hint: `${settings.get("laps")} Runden gegen ${settings.get("opponents")} Gegner` },
        { id: "timetrial", label: "ZEITJAGD", hint: "Allein gegen die Uhr und deinen Geist" },
        { id: "options", label: "OPTIONEN" },
        { id: "quit", label: "ZUR PXY" }
      ];
    }
    optionItems() {
      const d = { easy: "LEICHT", medium: "MITTEL", hard: "SCHWER" };
      return [
        { id: "laps", label: "RUNDEN", value: String(settings.get("laps")) },
        { id: "opponents", label: "GEGNER", value: String(settings.get("opponents")) },
        { id: "difficulty", label: "ST\xC4RKE", value: d[settings.get("difficulty")] },
        { id: "camera", label: "KAMERA", value: RIG_LABELS[settings.get("camera")] || "HINTEN" },
        { id: "pixel", label: "PIXEL", value: this.r.mode === "pixel" ? "GROB" : "FEIN", hint: "GROB: echter Retro-Look, schont den Akku" },
        { id: "autoGas", label: "AUTO-GAS", value: settings.get("autoGas") ? "AN" : "AUS" },
        { id: "back", label: "ZUR\xDCCK" }
      ];
    }
    toTitle() {
      this.screen = "title";
      this.sel = 0;
      this.hud.clearLive();
      const st = this.api.store.get();
      this.hud.menu("", this.titleItems(), this.sel, "", { top: this.hud.title("BESTE RUNDE " + fmt2(st.best ?? NaN)), bottom: true });
    }
    drawTitle() {
      const st = this.api.store.get();
      this.hud.menu("", this.titleItems(), this.sel, "\u2715 w\xE4hlen \xB7 \u25B2\u25BC bl\xE4ttern", { top: this.hud.title("BESTE RUNDE " + fmt2(st.best ?? NaN)), bottom: true });
    }
    drawOptions() {
      this.hud.menu("OPTIONEN", this.optionItems(), this.sel, "\u25C0 \u25B6 \xE4ndern \xB7 \u25CB zur\xFCck");
    }
    pauseItems() {
      return [{ id: "resume", label: "WEITER" }, { id: "restart", label: "NEU STARTEN" }, { id: "title", label: "ZUM TITEL" }];
    }
    drawPause() {
      this.hud.menu("PAUSE", this.pauseItems(), this.sel, "START weiter");
    }
    resultItems() {
      return [{ id: "again", label: "NOCHMAL" }, { id: "title", label: "ZUM TITEL" }];
    }
    drawResults() {
      const rows = (this.results || []).map((r) => ({ pos: r.pos, name: r.name, time: r.gapText || fmt2(r.time), me: r.isPlayer }));
      const me = this.results?.find((r) => r.isPlayer);
      const title = this.lastMode === "timetrial" ? "ZEITJAGD" : me ? me.pos === 1 ? "SIEG!" : `PLATZ ${me.pos}` : "ZIEL";
      this.hud.results(title, rows.slice(0, 8), this.rewardText, this.resultItems(), this.sel);
    }
    changeOption(id, dir) {
      const cyc = (arr, v) => arr[(arr.indexOf(v) + dir + arr.length) % arr.length];
      if (id === "laps") settings.set("laps", cyc([1, 2, 3, 5, 8], settings.get("laps")));
      if (id === "opponents") settings.set("opponents", cyc([1, 3, 5, 7], settings.get("opponents")));
      if (id === "difficulty") settings.set("difficulty", cyc(["easy", "medium", "hard"], settings.get("difficulty")));
      if (id === "camera") settings.set("camera", cyc(["chase", "far", "cockpit", "tv"], settings.get("camera")));
      if (id === "pixel") {
        const m = this.r.mode === "pixel" ? "fein" : "pixel";
        this.r.setMode(m);
        settings.set("pixel", m);
      }
      if (id === "autoGas") settings.set("autoGas", !settings.get("autoGas"));
      this.input.autoGas = !!settings.get("autoGas");
    }
    key(k, down) {
      if (!down || this.stopped) return;
      const nav = (items) => {
        if (k === "up") this.sel = (this.sel - 1 + items.length) % items.length;
        if (k === "down") this.sel = (this.sel + 1) % items.length;
        return k === "cross" || k === "start" ? items[this.sel].id : null;
      };
      if (this.screen === "title") {
        this.ensureAudio();
        const id = nav(this.titleItems());
        if (id === "race" || id === "timetrial") this.startRace(id);
        else if (id === "options") {
          this.screen = "options";
          this.sel = 0;
          this.drawOptions();
        } else if (id === "quit" || k === "circle") this.api.quit();
        else this.drawTitle();
      } else if (this.screen === "options") {
        const items = this.optionItems();
        if (k === "left" || k === "right") this.changeOption(items[this.sel].id, k === "left" ? -1 : 1);
        const id = nav(items);
        if (id === "back" || k === "circle") return this.toTitle();
        if (id) this.changeOption(id, 1);
        this.drawOptions();
      } else if (this.screen === "race") {
        if (k === "start") {
          this.screen = "pause";
          this.sel = 0;
          audio.duck(true);
          audio.quietDriving();
          this.drawPause();
        }
      } else if (this.screen === "pause") {
        const id = nav(this.pauseItems());
        if (id === "resume" || k === "start" && !id || k === "circle") {
          this.screen = "race";
          audio.duck(false);
          this.hud.clearOverlay();
        } else if (id === "restart") this.startRace(this.lastMode);
        else if (id === "title") {
          audio.duck(false);
          this.startAttract();
          this.toTitle();
        } else this.drawPause();
      } else if (this.screen === "results") {
        const id = nav(this.resultItems());
        if (id === "again") this.startRace(this.lastMode);
        else if (id === "title" || k === "circle") {
          this.startAttract();
          this.toTitle();
        } else this.drawResults();
      }
    }
    frame(dt) {
      if (this.stopped || !world || !this.race) return;
      const race = this.race;
      this.input.autoGas = !!settings.get("autoGas");
      this.input.update(dt);
      const paused = this.screen === "pause";
      if (this.screen === "race" || this.screen === "results") {
        if (!paused) race.update(dt, this.input);
      } else if (!paused) {
        this.input.clearActions();
        race.update(dt, this.input);
      }
      if (this.screen !== "race") this.input.clearActions();
      const cam = race.rig.camera;
      world.update(paused ? 0 : dt, cam, race.excitement, this.r.height);
      if (this.screen === "race") this.drawHud();
      const spd = Math.abs(race.focus.phys.speed);
      this.r.setSpeedFx(this.screen === "race" ? Math.max(0, (spd - 12) / 12) : 0);
      if (this.flashT > 0) this.flashT = Math.max(0, this.flashT - dt * 3);
      this.r.flash(this.flashT);
      this.r.render(world.scene, cam, dt);
    }
    drawHud() {
      const race = this.race;
      const h = race.hud();
      const st = race.standings();
      this.hud.race({
        pos: h.position,
        count: h.count,
        lap: h.lapNo,
        laps: h.laps,
        time: fmt2(h.lapTime),
        best: fmt2(h.bestLap),
        speed: h.speed * 3.6,
        boost: Math.min(1, h.rpm / 15e3),
        ranks: st.map((s) => ({ name: s.isPlayer ? this.api.petName() : s.name, me: s.isPlayer })),
        lights: h.lights,
        go: race.state === "running" && race.raceTime < 1,
        mode: race.mode
      });
    }
    stop() {
      this.stopped = true;
      this.race?.dispose();
      this.race = null;
      this.input.dispose();
      audio.setBackground(true);
      this.r.dispose();
      this.hud.root.remove();
    }
  };
  var game = null;
  var def = {
    name: "Pixel Racing",
    start(api) {
      game = new PixelRacing(api);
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
    }
  };
  if (typeof window.pxyRegisterGame === "function") window.pxyRegisterGame("pixel-racing", def);
})();
