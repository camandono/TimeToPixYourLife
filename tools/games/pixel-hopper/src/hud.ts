// HUD und Menüs von Pixel Hopper – eine HTML-Schicht über dem 3D-Bild im PXY-Display (480 × 272, wie bei Pixel Racing, eigene Klassen mit Präfix ph-).
// Texte kommen aus dem Spiel oder der App (Namen) und werden immer maskiert gesetzt.

export interface MenuItem {
  id: string;
  label: string;
  value?: string;
  hint?: string;
}

const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const CSS = `
.phud{position:absolute;inset:0;pointer-events:none;font-family:'Press Start 2P',monospace;color:#fff;overflow:hidden;image-rendering:pixelated;-webkit-font-smoothing:none}
.phud *{box-sizing:border-box}
.phud .ph-in{position:absolute;left:0;top:0;width:480px;height:272px;transform-origin:0 0}
.phud .ph-tl,.phud .ph-tr,.phud .ph-bl{position:absolute;text-shadow:2px 2px 0 #1a0f2e,-1px -1px 0 #1a0f2e}
.phud .ph-tl{left:10px;top:9px}.phud .ph-tr{right:10px;top:9px;text-align:right}.phud .ph-bl{left:10px;bottom:9px}
.phud .ph-sc{font-size:22px;color:#ffd335;line-height:1}.phud .ph-sc small{font-size:8px;color:#fff;margin-left:4px}
.phud .ph-lb{font-size:7px;color:#9ff3f8;margin-bottom:5px}.phud .ph-best{font-size:8px;color:#ff9ad0}
.phud .ph-world{font-size:7px;color:#fff;opacity:.85}
.phud .ph-msg{position:absolute;left:0;right:0;top:84px;text-align:center;font-size:12px;line-height:1.5;text-shadow:3px 3px 0 #1a0f2e}
.phud .ph-msg.ph-big{font-size:26px;color:#ffd335;top:92px}.phud .ph-msg.ph-good{color:#7dff9a}.phud .ph-msg.ph-bad{color:#ff7a8a}.phud .ph-msg.ph-info{font-size:8px;color:#9ff3f8}
.phud .ph-panel{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);min-width:236px;max-width:440px;padding:12px 14px;background:rgba(26,15,46,.86);border:3px solid #fff;box-shadow:0 0 0 3px #1a0f2e,4px 4px 0 3px #1a0f2e}
.phud .ph-panel h2{margin:0 0 10px;font-size:11px;color:#ffd335;text-align:center;font-weight:400;letter-spacing:1px}
.phud .ph-it{display:flex;justify-content:space-between;gap:16px;font-size:8px;line-height:16px;padding:0 6px 0 14px;position:relative;color:#d8d0f0}
.phud .ph-it.ph-on{color:#fff;background:rgba(255,79,163,.35)}
.phud .ph-it.ph-on::before{content:'▶';position:absolute;left:2px;color:#ffd335}
.phud .ph-it b{font-weight:400;color:#9ff3f8}
.phud .ph-hint{margin-top:8px;font-size:6px;line-height:10px;color:#b9aedb;text-align:center}
.phud .ph-title{position:absolute;left:0;right:0;top:22px;text-align:center}
.phud .ph-title b{display:block;font-size:28px;font-weight:400;color:#ffd335;text-shadow:3px 3px 0 #ff4fa3,6px 6px 0 #1a0f2e;letter-spacing:2px}
.phud .ph-title i{display:block;margin-top:10px;font-style:normal;font-size:8px;color:#9ff3f8;text-shadow:2px 2px 0 #1a0f2e}
.phud .ph-menu{top:auto;bottom:14px;transform:translateX(-50%)}
.phud .ph-stat{display:flex;justify-content:space-between;font-size:8px;line-height:15px;color:#fff}.phud .ph-stat b{font-weight:400;color:#ffd335}
.phud .ph-reward{margin:6px 0 4px;text-align:center;font-size:8px;color:#7dff9a}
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
    this.root.className = 'phud';
    const st = document.createElement('style');
    st.textContent = CSS;
    this.root.appendChild(st);
    this.inner = document.createElement('div');
    this.inner.className = 'ph-in';
    this.root.appendChild(this.inner);
    this.live = document.createElement('div');
    this.msgEl = document.createElement('div');
    this.overlay = document.createElement('div');
    this.inner.append(this.live, this.msgEl, this.overlay);
    new ResizeObserver(() => this.fit()).observe(this.root);
  }

  /** Die Schicht skaliert mit dem Display. */
  fit() {
    this.inner.style.transform = `scale(${(this.root.clientWidth || 480) / 480})`;
  }

  clearLive() {
    this.live.innerHTML = '';
    this.sig = '';
  }

  play(h: { score: number; best: number; world: string; name: string }) {
    const html =
      `<div class="ph-tl"><div class="ph-lb">STRECKE</div><div class="ph-sc">${h.score}<small>M</small></div></div>` +
      `<div class="ph-tr"><div class="ph-lb">BESTE</div><div class="ph-best">${h.best}</div></div>` +
      `<div class="ph-bl"><div class="ph-world">${esc(h.name)} · ${esc(h.world)}</div></div>`;
    if (html === this.sig) return;
    this.sig = html;
    this.live.innerHTML = html;
  }

  message(text: string, kind = 'info', seconds = 2) {
    this.msgEl.className = 'ph-msg ph-' + kind;
    this.msgEl.textContent = text;
    clearTimeout(this.msgTimer);
    this.msgTimer = window.setTimeout(() => (this.msgEl.textContent = ''), seconds * 1000);
  }

  title(sub: string) {
    return `<div class="ph-title"><b>PIXEL HOPPER</b><i>${esc(sub)}</i></div>`;
  }

  menu(title: string, items: MenuItem[], sel: number, hint = '', opts: { top?: string; bottom?: boolean } = {}) {
    const its = items.map((it, i) => `<div class="ph-it${i === sel ? ' ph-on' : ''}"><span>${esc(it.label)}</span>${it.value != null ? `<b>${esc(it.value)}</b>` : ''}</div>`).join('');
    const cur = items[sel]?.hint || hint;
    this.overlay.innerHTML = (opts.top || '') + `<div class="ph-panel${opts.bottom ? ' ph-menu' : ''}">${title ? `<h2>${esc(title)}</h2>` : ''}${its}${cur ? `<div class="ph-hint">${esc(cur)}</div>` : ''}</div>`;
  }

  over(title: string, stats: [string, string][], reward: string, items: MenuItem[], sel: number) {
    const st = stats.map(([a, b]) => `<div class="ph-stat"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('');
    const its = items.map((it, i) => `<div class="ph-it${i === sel ? ' ph-on' : ''}"><span>${esc(it.label)}</span></div>`).join('');
    this.overlay.innerHTML = `<div class="ph-panel"><h2>${esc(title)}</h2>${st}${reward ? `<div class="ph-reward">${esc(reward)}</div>` : ''}<div style="height:6px"></div>${its}</div>`;
  }

  clearOverlay() {
    this.overlay.innerHTML = '';
  }
}
