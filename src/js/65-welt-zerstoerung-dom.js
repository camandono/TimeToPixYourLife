/* ================= ZERSTÖRUNG: DOM-MUTATION & FRAGMENT-EBENE (v3.274 modular) =================
   Elemente verändern (nur Optik, alles gemerkt: czRec/czRecApply/czRecReset), Kopie mit eingefrorenen Stilen, Ebene #czlayer. */
/* ---------- Elemente verändern (nur Optik, alles gemerkt) ---------- */
function czRec(el) {
  const C = _cz; if (!C) return null; let r = C.recs.get(el); if (r) return r;
  if (el.closest && el.closest('#czlayer')) return null;
  if (el.closest && el.closest('.playbar, #btlpad')) return null;   // v3.278: Werkzeugleiste der Spielwiese + Combo-Pad nie beschädigen   // v3.267: Bruchstücke (liegen in #czlayer) bekommen nie eine Akte – czRecApply überschrieb ihre Lage und das Teil „spawnte“ an der Ursprungsstelle wieder auf
  if (C.recs.size >= (czWild() ? CZ_WILD.maxEls : CZ_CFG.maxEls)) return null; for (const k of C.recs.keys()) if (k.contains(el) || (el.contains(k) && !czLayerDone(C, el))) return null;   // nie verschachtelt – v3.276: außer die vordere Ebene ist fertig (Ebenen-Wechsel)
  const bb = el.getBoundingClientRect();
  const st = el.style; r = { el, orig: { transform: st.transform, transition: st.transition, filter: st.filter, clipPath: st.clipPath, transformOrigin: st.transformOrigin, willChange: st.willChange },
    tx: 0, ty: 0, rot: 0, vx: 0, vy: 0, vr: 0, rest: { tx: 0, ty: 0, rot: 0 }, mode: 'spring', burn: 0, wet: 0, gray: 0, hue: null, lit: 0, shake: 0, base: bb, mass: clamp(26000 / Math.max(1, bb.width * bb.height), .18, 1), czdark: false, inTop: typeof czInTop === 'function' && czInTop(el) };   // große Teile (Ei, Panels) bewegen sich weniger; v3.291: inTop = Kopfleiste
  st.transition = 'none'; st.willChange = 'transform'; C.recs.set(el, r); return r;
}
function czNudge(r, dx, dy, dr) { const m = r.mass || 1; r.rest.tx = clamp(r.rest.tx + dx * m, -46, 46); r.rest.ty = clamp(r.rest.ty + dy * m, -40, 40); r.rest.rot = clamp(r.rest.rot + dr * m, -.22, .22); }
function czRecApply(r, ts) {
  const el = r.el; if (!el.isConnected) return; const sh = r.shake > 0 ? Math.sin(ts / 18 + r.base.left) * r.shake * 3 : 0;
  const tf = `translate(${(r.tx + sh).toFixed(1)}px,${r.ty.toFixed(1)}px) rotate(${r.rot.toFixed(4)}rad)`;
  if (r._tf !== tf) { r._tf = tf; el.style.transform = tf; }   // v3.267: DOM nur anfassen, wenn sich etwas geändert hat
  const f = []; if (r.burn > .01) f.push(`sepia(${(r.burn * .8).toFixed(2)})`, `brightness(${(1 - r.burn * .62).toFixed(2)})`, `contrast(${(1 + r.burn * .3).toFixed(2)})`);
  if (r.gray > .01) f.push(`grayscale(${r.gray.toFixed(2)})`); if (r.hue != null && r.hueA > .01) f.push(`sepia(${r.hueA.toFixed(2)})`, `saturate(${(1 + r.hueA * 3).toFixed(2)})`, `hue-rotate(${Math.round((r.hue - 40) * r.hueA)}deg)`);
  if (r.wet > .01) f.push(`saturate(${(1 + r.wet * .4).toFixed(2)})`, `brightness(${(1 + r.wet * .06).toFixed(2)})`); if (r.lit > .01) f.push(`brightness(${(1 + r.lit * 1.6).toFixed(2)})`);
  const fs = f.join(' '); if (r._ff !== fs) { r._ff = fs; el.style.filter = fs; }
  // v3.283: czdark persistieren – Klasse auf Element setzen/entfernen basierend auf r.czdark
  if (r.czdark) { if (!el.classList.contains('czdark')) el.classList.add('czdark'); }
  else { if (el.classList.contains('czdark')) el.classList.remove('czdark'); }
}
function czRecReset(r) { const el = r.el, o = r.orig; if (!el) return; Object.keys(o).forEach(k => { el.style[k] = o[k] || ''; }); if (r.czdark) el.classList.add('czdark'); else el.classList.remove('czdark'); }
/* Tiefe Kopie mit eingefrorenen Stilen (sieht aus wie das Original, auch ohne die Eltern-Selektoren) */
function czDeepClone(el) {
  const c = el.cloneNode(true), src = [el, ...el.querySelectorAll('*')], dst = [c, ...c.querySelectorAll('*')];
  src.forEach((s, i) => { const d = dst[i]; if (!d) return; try { const cs = getComputedStyle(s); let t = ''; for (let k = 0; k < cs.length; k++) { const n = cs[k]; t += n + ':' + cs.getPropertyValue(n) + ';'; } d.style.cssText = t; } catch (e) { logErr('cz:clone', e); }
    d.removeAttribute('id'); d.removeAttribute('data-dp'); if (s.tagName === 'CANVAS' && s.width) { try { d.width = s.width; d.height = s.height; d.getContext('2d').drawImage(s, 0, 0); } catch (e) { logErr('cz:cv', e); } } });
  c.setAttribute('aria-hidden', 'true'); return c;
}
function czLayer() { let l = document.getElementById('czlayer'); if (!l) { l = document.createElement('div'); l.id = 'czlayer'; document.body.appendChild(l); } return l; }
