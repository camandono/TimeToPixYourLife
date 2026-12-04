// HUD und Menüs von Pixel Racing – eine HTML-Schicht über dem 3D-Bild im PXY-Display.
// Alle Maße in Display-Pixeln (480 × 272); die PXY skaliert das Display als Ganzes. Schrift: die Pixel-Schriften der App.
// Texte kommen nur aus dem Spiel selbst oder aus der App (Namen) und werden immer über textContent/esc gesetzt.

export interface MenuItem {
  id: string;
  label: string;
  value?: string;
  hint?: string;
}

const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const CSS = `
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
.pxr .pr-panel .pr-it.pr-on::before{content:'▶';position:absolute;left:2px;color:#ffd335}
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

export class Hud {
  root: HTMLDivElement;
  private inner: HTMLDivElement;
  private live: HTMLDivElement;
  private msgEl: HTMLDivElement;
  private overlay: HTMLDivElement;
  private msgTimer = 0;
  private sig = '';

  constructor() {
    this.root = document.createElement('div');
    this.root.className = 'pxr';
    const st = document.createElement('style');
    st.textContent = CSS;
    this.root.appendChild(st);
    this.inner = document.createElement('div');
    this.inner.className = 'pr-px-in';
    this.root.appendChild(this.inner);
    this.live = document.createElement('div');
    this.msgEl = document.createElement('div');
    this.overlay = document.createElement('div');
    this.inner.append(this.live, this.msgEl, this.overlay);
    new ResizeObserver(() => this.fit()).observe(this.root);
  }

  /** Die Schicht skaliert mit dem Display (das Display selbst ist in der PXY skaliert). */
  fit() {
    const w = this.root.clientWidth || 480;
    this.inner.style.transform = `scale(${w / 480})`;
  }

  clearLive() {
    this.live.innerHTML = '';
    this.sig = '';
  }

  race(h: { pos: number; count: number; lap: number; laps: number; time: string; best: string; speed: number; boost: number; ranks: { name: string; me: boolean }[]; lights: number; go: boolean; mode: string }) {
    const ranks = h.ranks.slice(0, 8).map((r, i) => `<div class="${r.me ? 'pr-me' : ''}">${i + 1}. ${esc(r.name)}</div>`).join('');
    const lights = h.lights > 0 || h.go ? `<div class="pr-lights${h.go ? ' pr-go' : ''}">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= h.lights ? 'pr-on' : ''}"></i>`).join('')}</div>` : '';
    const html =
      (h.mode === 'race' ? `<div class="pr-tl"><div class="pr-pos">${h.pos}<small>/${h.count}</small></div><div class="pr-lap">RUNDE ${Math.min(h.lap, h.laps)}/${h.laps}</div></div>` : `<div class="pr-tl"><div class="pr-lap">ZEITJAGD</div><div class="pr-lap">RUNDE ${h.lap}</div></div>`) +
      `<div class="pr-tr"><div class="pr-t">${h.time}</div><div class="pr-best">BESTE ${h.best}</div></div>` +
      `<div class="pr-br"><div class="pr-spd">${Math.round(h.speed)}<small> PX/H</small></div><div class="pr-bar"><i style="width:${Math.round(h.boost * 100)}%"></i></div></div>` +
      (h.mode === 'race' ? `<div class="pr-ranks">${ranks}</div>` : '') +
      lights;
    if (html === this.sig) return;
    this.sig = html;
    this.live.innerHTML = html;
  }

  message(text: string, kind = 'info', seconds = 2) {
    this.msgEl.className = 'pr-msg pr-' + kind;
    this.msgEl.textContent = text;
    clearTimeout(this.msgTimer);
    this.msgTimer = window.setTimeout(() => (this.msgEl.textContent = ''), seconds * 1000);
  }

  loading(p: number, label: string) {
    this.overlay.innerHTML = `<div class="pr-title"><b>PIXEL RACING</b><i>PIXELMON GRAND PRIX</i></div><div class="pr-load"><i style="width:${Math.round(p * 100)}%"></i></div><div class="pr-loadt">${esc(label)}</div>`;
  }

  title(sub: string) {
    return `<div class="pr-title"><b>PIXEL RACING</b><i>${esc(sub)}</i></div>`;
  }

  menu(title: string, items: MenuItem[], sel: number, hint = '', opts: { top?: string; bottom?: boolean } = {}) {
    const its = items.map((it, i) => `<div class="pr-it${i === sel ? ' pr-on' : ''}"><span>${esc(it.label)}</span>${it.value != null ? `<b>${esc(it.value)}</b>` : ''}</div>`).join('');
    const cur = items[sel]?.hint || hint;
    this.overlay.innerHTML = (opts.top || '') + `<div class="pr-panel${opts.bottom ? ' pr-menu' : ''}">${title ? `<h2>${esc(title)}</h2>` : ''}${its}${cur ? `<div class="pr-hint">${esc(cur)}</div>` : ''}</div>`;
  }

  results(title: string, rows: { pos: number; name: string; time: string; me: boolean }[], reward: string, items: MenuItem[], sel: number) {
    const tb = `<table>${rows.map((r) => `<tr class="${r.me ? 'pr-me' : ''}"><td>${r.pos}.</td><td>${esc(r.name)}</td><td>${esc(r.time)}</td></tr>`).join('')}</table>`;
    const its = items.map((it, i) => `<div class="pr-it${i === sel ? ' pr-on' : ''}"><span>${esc(it.label)}</span></div>`).join('');
    this.overlay.innerHTML = `<div class="pr-panel"><h2>${esc(title)}</h2>${tb}${reward ? `<div class="pr-reward">${esc(reward)}</div>` : ''}<div style="height:6px"></div>${its}</div>`;
  }

  clearOverlay() {
    this.overlay.innerHTML = '';
  }
}
