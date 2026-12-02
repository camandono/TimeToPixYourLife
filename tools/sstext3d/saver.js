/* PixelYou – 3D-Text-Bildschirmschoner (Update 2.0)
 *
 * Basis: „sstext3d.scr“ von Nicu Surdu (ISC-Lizenz, https://github.com/surdu/sstext3d.scr) – dem Windows-XP-3D-Text-Schoner
 * nachempfunden. Logik (Chrom-Material mit Umgebungskarte, vier Animationen, Abprallen an den Bildschirmrändern) ist übernommen;
 * angepasst für die App:
 *   - zeichnet in ein eigenes Vollbild-Element über der GANZEN App (nicht im Gerät/LCD), schließt per Antippen / Esc / Zurück-Taste
 *   - Text zur Laufzeit änderbar, Umlaute werden umgeschrieben (die Schrift hat keine), höchstens 20 Zeichen
 *   - Hochformat: Text wird passend zur Bildschirmbreite verkleinert; Tempo hängt von der Bildschirmgröße und der Zeit ab (nicht von der Bildrate)
 *   - sauberes Aufräumen (Renderer, Geometrie, Texturen, Listener) – kein Dauerbetrieb im Hintergrund
 * Gebaut mit tools/sstext3d/build.js → src/vendor/sstext3d.min.js (Build der App bettet die Datei ein). Hier NICHT die App-Dateien ändern.
 */
import * as THREE from "three";
import * as TWEEN from "@tweenjs/tween.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import posx from "./assets/textures/posx.png";
import negx from "./assets/textures/negx.png";
import posy from "./assets/textures/posy.png";
import negy from "./assets/textures/negy.png";
import posz from "./assets/textures/posz.png";
import negz from "./assets/textures/negz.png";
import fontObject from "./assets/fonts/helvetiker_regular.typeface.json";

const MAX_LEN = 20;
const DEFAULT_TEXT = "Send Pix";
const ANIMS = ["spin", "seesaw", "wobble", "tumble"];
const FONT_SIZES = { small: 0.7, normal: 1, large: 1.3 }; // Multiplikator für die Grundgröße
const rad = (d) => (d * Math.PI) / 180;
const rnd = (a, b) => Math.random() * (b - a) + a;

/* Die mitgelieferte Schrift (Helvetiker) kennt nur Latein-Grundzeichen: Umlaute umschreiben, Unbekanntes weglassen. */
const MAP = { "ä": "ae", "ö": "oe", "ü": "ue", "Ä": "Ae", "Ö": "Oe", "Ü": "Ue", "ß": "ss", "€": "E", "„": '"', "“": '"', "”": '"', "’": "'", "‘": "'" };
let _font = null;
function font() { return _font || (_font = new FontLoader().parse(fontObject)); }
function cleanText(s) {
	let t = String(s == null ? "" : s).replace(/[\r\n\t]+/g, " ").replace(/[äöüÄÖÜß€„“”’‘]/g, (c) => MAP[c]);
	const g = font().data.glyphs;
	t = Array.from(t).filter((c) => g[c] !== undefined).join("").replace(/\s+/g, " ").trim();
	return t.slice(0, MAX_LEN).trim() || DEFAULT_TEXT;
}

class Saver {
	constructor(o) {
		this.o = o; this.text = cleanText(o.text);
		this.anim = ANIMS.includes(o.animation) ? o.animation : "spin";
		this.rotSpeed = Math.min(3, Math.max(0.3, +o.rotationSpeed || 1));
		this.fontSizeMul = FONT_SIZES[o.fontSize] || 1; // small/normal/large
		this.safeArea = o.safeArea || { top: 0, bottom: 0, left: 0, right: 0 };
		this.running = false; this.changingDirection = false; this.fit = 1; this.raf = 0; this.last = 0; this.t0 = 0;
		this.direction = new THREE.Vector3();

		this.camera = new THREE.PerspectiveCamera(50, 1, 1, 1500);
		this.camera.position.set(0, 0, 200); this.camera.lookAt(0, 0, 0);
		this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x000000);
		const dir = new THREE.DirectionalLight(0xffffff, 1); dir.position.set(0, 40, 70).normalize(); this.scene.add(dir);

		this.envMap = new THREE.CubeTextureLoader().load([posx, negx, posy, negy, posz, negz]);
		this.envMap.encoding = THREE.sRGBEncoding;
		this.material = new THREE.MeshPhysicalMaterial({ envMap: this.envMap, metalness: 0.7, roughness: 0, color: new THREE.Color(0xffffff) });
		this.group = new THREE.Group(); this.scene.add(this.group);
		this.box = new THREE.Box3();

		this.renderer = new THREE.WebGLRenderer({ antialias: true }); // wirft, wenn WebGL fehlt → vom Aufrufer abgefangen
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		this.makeMesh();
	}
	size() {
		// Nutze visuelle viewport-API für korrekte Größe inkl. Safe Areas (Android Nav-Bar, iOS Notch)
		const vv = window.visualViewport || window;
		const w = Math.max(1, vv.width || window.innerWidth);
		const h = Math.max(1, vv.height || window.innerHeight);
		return [w, h];
	}
	// Effektive Zeichenfläche (abzüglich Safe Areas für Rand-Erkennung)
	effectiveSize() {
		const [w, h] = this.size();
		return [w - this.safeArea.left - this.safeArea.right, h - this.safeArea.top - this.safeArea.bottom];
	}
	visible() { const h = 2 * Math.tan(rad(this.camera.fov / 2)) * this.camera.position.z, [w, ph] = this.size(); return [h * (w / ph), h]; } // sichtbare Breite/Höhe bei z = 0 (Welteinheiten)
	resize() {
		const [w, h] = this.size();
		this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.renderer.setSize(w, h);
		this.refit();
	}
	/* Hochformat: Text so verkleinern, dass er (auch gedreht) in die Breite passt und noch Platz zum Wandern hat. Quer bleibt es wie im Original. */
	refit() {
		if (!this.radius) return;
		const [vw] = this.visible();
		// Skaliere so dass Text in 72% der sichtbaren Breite passt, multipliziert mit fontSizeMul
		const k = (vw * 0.72) / (2 * this.radius) * this.fontSizeMul;
		this.fit = Math.min(1, k); this.group.scale.setScalar(this.fit);
	}
	makeMesh() {
		if (this.mesh) { this.group.remove(this.mesh); this.mesh.geometry.dispose(); }
		const f = this.text.length / 20;
		// Grundgröße 20, skaliert mit fontSizeMul
		const baseSize = (20 - 10 * f) * this.fontSizeMul;
		const geo = new TextGeometry(this.text, { font: font(), size: baseSize, height: baseSize });
		geo.computeBoundingBox();
		const b = geo.boundingBox, w = b.max.x - b.min.x, h = b.max.y - b.min.y, d = b.max.z - b.min.z;
		geo.translate(w / -2, h / -2, d / -2); // Drehpunkt in die Mitte
		this.radius = Math.sqrt(w * w + h * h + d * d) / 2;
		this.mesh = new THREE.Mesh(geo, this.material); this.group.add(this.mesh);
		this.refit();
	}
	setText(t) { const n = cleanText(t); if (n === this.text) return; this.text = n; this.makeMesh(); }

	start() {
		const c = document.createElement("div");
		c.id = "pxsaver3d"; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Bildschirmschoner: " + this.text);
		c.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;width:100%;height:100%;z-index:2147483000;background:#000;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden";
		const cv = this.renderer.domElement; cv.style.cssText = "display:block;width:100%;height:100%";
		c.appendChild(cv);
		if (this.o.hint) {
			const h = document.createElement("div");
			h.textContent = this.o.hint;
			h.style.cssText = "position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 22px);text-align:center;font:14px/1.3 system-ui,sans-serif;color:rgba(255,255,255,.7);pointer-events:none;transition:opacity 1.2s ease;opacity:1";
			c.appendChild(h); this.hintEl = h; this.hintT = setTimeout(() => { h.style.opacity = "0"; }, 3500);
		}
		this.t0 = performance.now();
		this.onDown = () => { if (performance.now() - this.t0 > 500) this.stop(); }; // erste halbe Sekunde ignorieren (der Tipp, der den Schoner gestartet hat)
		this.onKey = (e) => { if (e.key === "Escape") this.stop(); };
		this.onResize = () => this.resize();
		c.addEventListener("pointerdown", this.onDown);
		window.addEventListener("keydown", this.onKey);
		window.addEventListener("resize", this.onResize);
		document.body.appendChild(c); this.el = c;
		document.body.classList.add("SS3dTextActive");
		try { if (navigator.wakeLock) navigator.wakeLock.request("screen").then((l) => { this.wl = l; if (!this.running) l.release(); }).catch(() => {}); } catch (e) { /* nicht überall verfügbar */ }

		this.running = true; this.resize();
		this.group.position.set(0, 0, 0); this.group.rotation.set(0, 0, 0);
		const [vw, vh] = this.visible(); this.speed = 0.28 * Math.min(vw, vh); // Welteinheiten pro Sekunde
		this.direction = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), 0).normalize();
		({ spin: () => this.spinAnimation(), seesaw: () => this.seesawAnimation(), wobble: () => this.wobbleAnimation(), tumble: () => this.tumbleAnimation() })[this.anim]();
		this.last = performance.now();
		this.raf = requestAnimationFrame(() => this.render());
	}
	stop() {
		if (!this.running && !this.el) return;
		this.running = false; cancelAnimationFrame(this.raf);
		TWEEN.removeAll();
		clearTimeout(this.hintT);
		window.removeEventListener("keydown", this.onKey); window.removeEventListener("resize", this.onResize);
		document.body.classList.remove("SS3dTextActive");
		if (this.el) { this.el.removeEventListener("pointerdown", this.onDown); this.el.remove(); this.el = null; }
		try { if (this.wl) this.wl.release(); } catch (e) { /* schon frei */ }
		if (this.mesh) this.mesh.geometry.dispose();
		this.material.dispose(); this.envMap.dispose(); this.renderer.dispose();
		try { this.renderer.forceContextLoss(); } catch (e) { /* egal */ }
		const cb = this.o.onStop; this.o.onStop = null; if (cb) cb();
	}

	screen(v) { const [w, h] = this.size(), r = v.clone().project(this.camera); r.x = r.x * (w / 2) + w / 2; r.y = -(r.y * (h / 2)) + h / 2; return r; }
	moveAnimation(dt) {
		this.box.setFromObject(this.group);
		const front = new THREE.Vector3().copy(this.box.min); front.z = this.box.max.z;
		const lt = this.screen(front), rb = this.screen(this.box.max), ce = this.screen(this.box.getCenter(new THREE.Vector3()));
		// Effektive Größe für Rand-Erkennung (abzüglich Safe Areas)
		const [W, H] = this.effectiveSize();
		const offsetX = this.safeArea.left;
		const offsetY = this.safeArea.top;
		const wEx = lt.x <= offsetX || rb.x >= W + offsetX;
		const hEx = rb.y <= offsetY || lt.y >= H + offsetY;
		const cwEx = ce.x <= offsetX || ce.x >= W + offsetX;
		const chEx = ce.y <= offsetY || ce.y >= H + offsetY;
		if (wEx || hEx) {
			if (!this.changingDirection) { this.direction.reflect(wEx ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)); this.changingDirection = true; }
		} else this.changingDirection = false;
		if (cwEx || chEx) this.direction.reflect(cwEx ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)); // Ecke getroffen: Mitte darf nie raus
		this.group.position.addScaledVector(this.direction, this.speed * dt);
	}
	spinAnimation() {
		new TWEEN.Tween({ y: 0 }).to({ y: rad(360) }, 7500 * this.rotSpeed).onUpdate((r) => { this.group.rotation.y = r.y; }).repeat(Infinity).start();
	}
	seesawAnimation() {
		new TWEEN.Tween({ y: rad(45) }).to({ y: rad(-45) }, 3000 * this.rotSpeed).easing(TWEEN.Easing.Sinusoidal.InOut).onUpdate((r) => { this.group.rotation.y = r.y; }).repeat(Infinity).yoyo(true).start();
	}
	wobbleAnimation() {
		const dur = 2000 * this.rotSpeed;
		new TWEEN.Tween({ y: rad(45) }).to({ y: rad(-45) }, dur).easing((a) => a * (2 - a))
			.chain(new TWEEN.Tween({ z: rad(30) }).to({ z: rad(-30) }, dur).easing((a) => a * a).onUpdate((r) => { this.group.rotation.z = r.z; }).repeat(Infinity).yoyo(true).start())
			.onUpdate((r) => { this.group.rotation.y = r.y; }).repeat(Infinity).yoyo(true).start();
	}
	tumbleAnimation() {
		const dur = 5000 * this.rotSpeed;
		new TWEEN.Tween({ y: 0 }).to({ y: rad(360) }, dur).onStart(() => {
			new TWEEN.Tween({ x: 0 }).to({ x: rad(360) }, dur * 1.2).onUpdate((r) => { this.group.rotation.x = r.x; }).repeat(Infinity).start();
			new TWEEN.Tween({ z: 0 }).to({ z: rad(360) }, dur * 1.5).onUpdate((r) => { this.group.rotation.z = r.z; }).repeat(Infinity).start();
		}).onUpdate((r) => { this.group.rotation.y = r.y; }).repeat(Infinity).yoyo(true).start();
	}
	render() {
		if (!this.running) return;
		const t = performance.now(), dt = Math.min(0.05, (t - this.last) / 1000); this.last = t;
		this.moveAnimation(dt); TWEEN.update();
		this.renderer.clear(); this.renderer.render(this.scene, this.camera);
		this.raf = requestAnimationFrame(() => this.render());
	}
}

let cur = null;
window.PXSaver3D = {
	cleanText, DEFAULT_TEXT, MAX_LEN, ANIMS, FONT_SIZES,
	supported() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } },
	running() { return !!cur; },
	/** Startet den Schoner über der ganzen App. Gibt true zurück, false wenn WebGL nicht geht (nichts bleibt zurück). */
	start(o) {
		if (cur) return true;
		try {
			const s = new Saver(Object.assign({}, o, { onStop: () => { cur = null; if (o && o.onStop) o.onStop(); } }));
			cur = s; s.start(); return true;
		} catch (e) {
			if (cur) { try { cur.stop(); } catch (x) { /* aufräumen */ } }
			cur = null; if (o && o.onError) o.onError(e); return false;
		}
	},
	stop() { if (cur) cur.stop(); },
};
