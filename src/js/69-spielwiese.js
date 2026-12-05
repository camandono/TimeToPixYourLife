/* ================= SPIELWIESE (v3.277, PROTOTYP – Idee von Andi) =================
   v3.278: zwei Phasen – BAUEN (erzeugen, verschieben) → „💾 Speichern & los“ → SPIELEN (👾, 🎮; nichts wird mehr verschoben oder neu gezeichnet,
   damit Zerstörung und Pixelmonster stabile Elemente sehen). „✏️ Bauen“ bricht die Zerstörung ab und geht zurück.
   Programm „Spielwiese“ im Retro-PC (PX-OS): Der PC geht aus und es erscheint eine leere Vollbild-Fläche (ohne Reiter-Leiste und
   ohne Android-Leisten). Oben eine kleine Werkzeugleiste: Elemente gezielt erzeugen (Knopf, Kachel, Shop-Item, Panel, Chip, Text)
   oder „🎲 ×10“ zufällig; „👾“ holt das Pixelmonster heraus (Magischer Port), „🎮“ öffnet den Battle Controller,
   „🧹“ leert, „↺“ lädt die letzte Szene, „‹ PX-OS“ führt zurück in den PC. Die Elemente lassen sich mit dem Finger verschieben.
   Technik: Die Spielwiese wird IN #view gezeichnet (renderView → playRender, 42-render-shell.js) und benutzt dieselben Klassen wie die
   App (.btn, .mt, .shopit, .panel, .chip …) – Zerstörung, Physik und Pixelmonster wirken dort ohne Sonderlogik.
   Die Werkzeugleiste ist nie Ziel (CZ_SKIP: .playbar). Letzte Szene: S.ui.playLast (nur Art + Lage). */
const PLAY_KINDS = {
  btn: { n: 'Knopf', html: (i) => `<button class="btn pri">${pick(['Los!', 'Speichern', 'Weiter', 'Kaufen', 'Start', 'Fertig'])}</button>` },
  mt: { n: 'Kachel', html: (i) => `<button class="mt" style="--mc:${pick(['#ff8fc7', '#5ce1e6', '#ffd23f', '#58d26b'])}"><span class="mtic">${ic(pick(['diary', 'help', 'smile']), ['#ffd23f', '#ff8fc7'], 30)}</span><span class="mtx"><b>${pick(['Tagebuch', 'Story', 'Fotos', 'Notizen'])}</b><small>Spielwiese</small></span></button>` },
  item: { n: 'Shop-Item', html: (i) => `<button class="shopit"><span class="px" style="font-size:26px">${pick(['🍎', '🍌', '🧸', '🎈', '🍕', '⚽'])}</span><span class="nm">${pick(['Apfel', 'Banane', 'Teddy', 'Ballon', 'Pizza', 'Ball'])}</span><span class="pr">${5 + i % 9} M</span></button>` },
  panel: { n: 'Panel', html: () => `<div class="panel" style="width:200px;margin:0"><h3>${pick(['ZIMMER', 'NOTIZEN', 'WERKSTATT'])}</h3><p class="hint">Ein ganzer Kasten zum Kaputtmachen.</p></div>` },
  chip: { n: 'Chip', html: () => `<button class="chip">${pick(['Alle', 'Neu', 'Favoriten', 'Heute'])}</button>` },
  text: { n: 'Text', html: () => `<button class="btn sec">${pick(['PIXEL YOU', 'Hallo Welt', 'Chaos!', 'Buchstabensalat'])}</button>` }
};
const _play = { on: false, els: [], edit: true };   // v3.278 (Andi): erst bauen (edit), dann „Speichern & los“ – erst dann wird gespielt
const playOn = () => _play.on;
function playOpen() {
  _play.on = true; _play.els = []; _play.edit = true; document.body.classList.add('playopen'); if (typeof saverSysBars === 'function') saverSysBars(true);
  if (typeof closeModal === 'function') closeModal(); renderView(); window.scrollTo(0, 0);
  if (typeof toast === 'function') toast('Spielwiese: Elemente erzeugen und verschieben, dann „Speichern & los“.', 2800);
}
function playClose(back) {
  if (typeof _cz !== 'undefined' && _cz && typeof czAbort === 'function') czAbort(); if (typeof btClose === 'function') btClose();
  S.ui.playLast = _play.els.map(e => ({ k: e.k, x: e.x, y: e.y })); save();
  _play.on = false; document.body.classList.remove('playopen'); if (typeof saverSysBars === 'function') saverSysBars(false); renderView();
  if (back && typeof rpcModal === 'function') rpcModal();
}
function playAdd(k, x, y) {
  const K = PLAY_KINDS[k]; if (!K) return; const area = document.getElementById('playarea'); if (!area) return;
  const W = area.clientWidth || innerWidth, H = area.clientHeight || innerHeight; const e = { k, x: x != null ? x : Math.round(Math.random() * (W - 170)) + 6, y: y != null ? y : Math.round(Math.random() * (H - 110)) + 6, html: K.html(_play.els.length) };
  _play.els.push(e); const d = document.createElement('div'); d.innerHTML = playElHtml(e, _play.els.length - 1); area.appendChild(d.firstChild);   // nur anhängen – vorhandene bleiben dieselben Elemente
}
const playElHtml = (e, i) => `<div class="playel" data-pi="${i}" style="left:${e.x}px;top:${e.y}px">${e.html}</div>`;
function playMode(edit) {   // Bauen ↔ Spielen. Beim Bauen ruht jede Zerstörung, beim Spielen ist Verschieben aus.
  _play.edit = edit; if (edit) { if (typeof _cz !== 'undefined' && _cz) czAbort(); if (typeof btClose === 'function') btClose(); }
  else { S.ui.playLast = _play.els.map(e => ({ k: e.k, x: e.x, y: e.y })); save(); if (typeof walkOut === 'function' && walkOut() && typeof walkScan === 'function' && S.walk && S.walk.o) walkScan(S.walk.o, performance.now(), true); }
  const v = document.querySelector('.playv'); if (v) v.classList.toggle('playlive', !edit);
}
function playPaint() {
  const area = document.getElementById('playarea'); if (!area) return;
  area.innerHTML = _play.els.map(playElHtml).join('');
}
function playRender(v) {
  if (!v) return;
  v.innerHTML = `<div class="playv"><div class="playbar"><span class="pbedit">${Object.entries(PLAY_KINDS).map(([k, K]) => `<button data-pk="${k}">+ ${K.n}</button>`).join('')}<button data-pa="rnd">🎲 ×10</button><button data-pa="clr">🧹</button><button data-pa="last">↺</button><button data-pa="go" class="pbgo">💾 Speichern &amp; los</button></span><span class="pblive"><button data-pa="pet">👾 Monster</button><button data-pa="pad">🎮 Pad</button><button data-pa="edit">✏️ Bauen</button></span><button data-pa="back">‹ PX-OS</button></div><div id="playarea"></div></div>`;
  playPaint();
  v.querySelector('.playbar').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; sfx('sel');
    if (b.dataset.pk) return playAdd(b.dataset.pk); const a = b.dataset.pa;
    if (a === 'rnd') { for (let i = 0; i < 10; i++) playAdd(pick(Object.keys(PLAY_KINDS))); return; }
    if (a === 'clr') { if (typeof _cz !== 'undefined' && _cz) czAbort(); _play.els = []; return playPaint(); }
    if (a === 'last') { _play.els = []; (S.ui.playLast || []).forEach(e => playAdd(e.k, e.x, e.y)); return; }
    if (a === 'go') { if (!_play.els.length) return toast('Erst ein paar Elemente erzeugen.'); return playMode(false); }
    if (a === 'edit') return playMode(true);
    if (a === 'pet') { if (typeof walkOut === 'function' && walkOut()) return toast('Dein Pixelmonster ist schon da.'); if (typeof walkStart === 'function') walkStart(); return; }
    if (a === 'pad') { if (typeof btOpen === 'function') btOpen(); return; }   // v3.298: neuer Battle Controller
    if (a === 'back') return playClose(true); };
  const area = document.getElementById('playarea');   // Elemente verschieben (nicht während einer Zerstörung)
  area.addEventListener('pointerdown', ev => { const el = ev.target.closest('.playel'); if (!el || !_play.edit) return; const e = _play.els[+el.dataset.pi]; if (!e) return;
    const x0 = ev.clientX, y0 = ev.clientY, ex = e.x, ey = e.y; ev.preventDefault();
    const mv = m => { e.x = ex + m.clientX - x0; e.y = ey + m.clientY - y0; el.style.left = e.x + 'px'; el.style.top = e.y + 'px'; };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); });
}
FAQ.push(['Was ist die Spielwiese?', 'Ein Programm im Retro-PC (Prototyp): eine leere Fläche, auf der du Knöpfe, Kacheln, Items und mehr erzeugst und verschiebst. Dann holst du mit 👾 dein Pixelmonster dazu und lässt es mit dem Battle Controller (🎮) alles zerlegen. „‹ PX-OS“ führt zurück.']);
