/* ================= KAMPFSCHULE: ATTACKEN LERNEN (v3.355, Sammelauftrag Welle 5 A2/A3) =================
   Ersetzt die alte Trick-Schule (Sitz, Pfote …). Das Pixelmon lernt 22 Attacken in 9 Kategorien. Jede Attacke hat Stufe 0–3:
   Stufe 1 = gelernt, 2 und 3 = stärker. Gelernt wird mit dem Merkspiel (Kommando-Code aus A/B/C, ab Stufe 3 auch D):
   erst mit Spickzettel, dann kurz gezeigt, dann aus dem Kopf. Der Code wird mit jeder Stufe länger und kürzer gezeigt.
   Regeln (Konzept, von Andi bestätigt):
     - In einer Kategorie ist die nächste Attacke erst lernbar, wenn die vorige Stufe 1 hat.
     - Pro Attacke zählen höchstens ATK_DAY gewonnene Runden am Tag (p.atkDay).
     - Draußen läuft eine Lern-Attacke nur mit Stufe ≥ 1 UND offenem Port (atkOutOk, genutzt in 65-welt-zerstoerung.js und im
       Battle Controller). Attacken, die in keiner Kategorie stehen (Bilder, Kritzeln …), sind frei.
     - In der Kampfschule steht kein Wort über draußen.
   Speicher: p.atk = {id: {lv, pr}} (pr = Fortschritt zur nächsten Stufe in %), p.atkDay = {day, n: {id: Anzahl}}.
   Die Arena-Werte der gelernten Attacken stehen in ATK_ARENA (genutzt ab Schritt 3). */
const ATK_CATS = [
  {id: 'heilen', n: 'Heilen', col: '#58d26b', ic: 'heart', L: ['wohlfuehl', 'heilregen', 'aura']},
  {id: 'feuer', n: 'Feuer', col: '#ff7a1f', ic: 'flame', L: ['feuer', 'flammenwand']},
  {id: 'bomben', n: 'Bomben', col: '#ff4d6d', ic: 'bomb', L: ['mini_bombe', 'bombe', 'bomber']},
  {id: 'schneiden', n: 'Schneiden', col: '#9fb4d8', ic: 'sword', L: ['messer', 'laser']},
  {id: 'blitz', n: 'Blitz & Energie', col: '#ffd23f', ic: 'bolt', L: ['blitz', 'energie', 'plasma']},
  {id: 'eis', n: 'Eis & Wasser', col: '#5ce1e6', ic: 'drop', L: ['wasser', 'freeze']},
  {id: 'wucht', n: 'Wucht & Wind', col: '#c9a0ff', ic: 'wind', L: ['wut', 'wirbel', 'splitter']},
  {id: 'natur', n: 'Natur', col: '#3fb950', ic: 'sprout', L: ['ranke', 'dornen']},
  {id: 'magie', n: 'Magie & Chaos', col: '#b06bff', ic: 'star', L: ['magie', 'blackhole']}
];
const ATK_NAMES = {
  wohlfuehl: ['Wohlfühl-Welle', 'Eine warme grüne Welle, die beruhigt und leicht heilt.'], heilregen: ['Heilregen', 'Grüne Tropfen regnen herab und flicken Kratzer.'],
  aura: ['Schutz-Aura', 'Ein Lichtring um das Pixelmon, der alles in der Nähe heilt.'],
  feuer: ['Feuerball', 'Ein Feuerball, der das Ziel in Brand setzt.'], flammenwand: ['Flammenwand', 'Eine Reihe aus Flammen schießt aus dem Boden.'],
  mini_bombe: ['Mini-Bombe', 'Klein, aber laut.'], bombe: ['Bombe', 'Ein ordentlicher Knall.'], bomber: ['Bomben-Flieger', 'Ein kleiner Flieger wirft Bomben ab.'],
  messer: ['Messerhieb', 'Ein schneller, sauberer Schnitt.'], laser: ['Laserschwert', 'Glühende Hiebe in alle Richtungen.'],
  blitz: ['Kettenblitz', 'Ein Blitz springt von Ziel zu Ziel.'], energie: ['Energiestrahl', 'Ein gebündelter Strahl aus reiner Energie.'], plasma: ['Plasma-Sturm', 'Kettenblitze, die sich durch alles fressen.'],
  wasser: ['Wasserstrahl', 'Ein kräftiger Strahl, löscht auch Feuer.'], freeze: ['Tiefkühl-Schlag', 'Alles wird eiskalt und spröde.'],
  wut: ['Wut-Aura', 'Rote Wut, alles bekommt eine Abreibung.'], wirbel: ['Wirbelsturm', 'Ein Sturm, der alles herumwirbelt.'], splitter: ['Splitter-Hagel', 'Alles zerspringt in scharfe Scherben.'],
  ranke: ['Rankenwuchs', 'Ranken wachsen über das Ziel.'], dornen: ['Dornenfalle', 'Spitze Dornen schießen unter dem Ziel hervor.'],
  magie: ['Schwerelos', 'Dinge schweben einfach davon.'], blackhole: ['Schwarzes Loch', 'Alles wird hineingesogen.']
};
const ATK_DAY = 3;
const ATK_ROUNDS = [0, 3, 4, 5];            // gewonnene Runden bis 100 % je Zielstufe
const ATK_LEN = [0, 4, 5, 6];               // Codelänge je Zielstufe
const ATK_FLASH = [0, 1600, 1200, 900];     // Zeigezeit (ms) im Merk-Abschnitt je Zielstufe
const ATK_MS = 1700;                        // Bühnen-Animation
const atkCatOf = id => ATK_CATS.find(c => c.L.includes(id)) || null;
const atkIsLearnable = id => !!atkCatOf(id);
function atkState(p) {
  if (!p) return {}; if (!p.atk || typeof p.atk !== 'object') p.atk = {};
  ATK_CATS.forEach(c => c.L.forEach(id => { const a = p.atk[id]; if (!a || typeof a !== 'object') p.atk[id] = {lv: 0, pr: 0}; else { a.lv = clamp(a.lv | 0, 0, 3); a.pr = clamp(+a.pr || 0, 0, 100); } }));
  return p.atk;
}
const atkLv = (p, id) => (p && p.atk && p.atk[id] ? p.atk[id].lv | 0 : 0);
function atkOpen(p, id) { const c = atkCatOf(id); if (!c) return true; const i = c.L.indexOf(id); return i <= 0 || atkLv(p, c.L[i - 1]) >= 1; }
const atkLearned = p => ATK_CATS.flatMap(c => c.L).filter(id => atkLv(p, id) >= 1);
/* Draußen erlaubt? Freie Aktionen immer; Lern-Attacken erst gelernt und mit offenem Port. */
function atkOutOk(id) {
  if (!atkIsLearnable(id)) return true;
  const p = typeof S !== 'undefined' && S ? S.pet : null; if (!p || atkLv(p, id) < 1) return false;
  return typeof storyUnlocked !== 'function' || storyUnlocked('port');
}
function atkDayN(p, id) { const k = dkey(); if (!p.atkDay || p.atkDay.day !== k) p.atkDay = {day: k, n: {}}; return p.atkDay.n[id] || 0; }
/* Fester Code je Attacke und Zielstufe (gleicher Code bei jedem Versuch – zum Auswendiglernen). Stufe 3 nutzt auch D. */
function atkCode(id, lvT) {
  const keys = lvT >= 3 ? 'ABCD' : 'ABC', n = ATK_LEN[lvT] || 4; let h = 7; for (const ch of id + ':' + lvT) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const out = []; for (let i = 0; i < n; i++) { h = (h * 1103515245 + 12345) >>> 0; let k = keys[(h >>> 8) % keys.length]; if (i > 1 && k === out[i - 1] && k === out[i - 2]) k = keys[(keys.indexOf(k) + 1) % keys.length]; out.push(k); }
  if (lvT >= 3 && !out.includes('D')) out[n - 2] = 'D';
  return out;
}
const codeHtml = (code, hide) => code.map(c => `<i class="kc kc${c} ${hide ? 'hid' : ''}">${hide ? '?' : c}</i>`).join('');
const atkHintMode = pr => pr < 34 ? 'show' : pr < 67 ? 'flash' : 'none';
const atkStars = lv => '<span class="kstars">' + [1, 2, 3].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('') + '</span>';

/* ---------- Oberfläche ---------- */
let _ks = null;   // Bühne {t0, res, id, party}
let _kk = null;   // laufende Eingabe {id, lvT, code, input:[]}
function ksCat() { const c = S.ui.ksCat; return ATK_CATS.find(x => x.id === c) || ATK_CATS[0]; }
function ksHtml() {
  const p = S.pet; atkState(p); const cat = ksCat(), n = atkLearned(p).length, total = ATK_CATS.reduce((a, c) => a + c.L.length, 0);
  return `<div class="trstage"><canvas id="trcv" width="80" height="56"></canvas><div class="trbub" id="trbub"></div></div>
    <div class="trmsg" id="trmsg">Wähle eine Attacke und gib ihren Code ein. Jeder Versuch kostet 3 Energie.</div>
    <div class="tkpad"><div class="tkbox" id="tkcode"></div><div class="tkkeys" id="tkkeys"></div></div>
    <div class="row kshead"><b class="px">ATTACKEN ${n}/${total}</b></div>
    <div class="kscats">${ATK_CATS.map(c => { const ln = c.L.filter(id => atkLv(p, id) >= 1).length;
      return `<button class="kscat ${c.id === cat.id ? 'on' : ''}" data-kcat="${c.id}" style="--kc:${c.col}" aria-label="${c.n}">${typeof pxIcon === 'function' && pxLook() ? pxIcon(c.ic, 18, c.col) : ''}<b>${c.n}</b><small>${ln}/${c.L.length}</small></button>`; }).join('')}</div>
    <div class="trbtns" id="trbtns"></div>`;
}
function ksKeys(lvT) {
  const box = $('#tkkeys'); if (!box) return; const K = lvT >= 3 ? ['A', 'B', 'C', 'D'] : ['A', 'B', 'C'];
  box.classList.toggle('k4', K.length === 4);
  box.innerHTML = K.map(k => `<button class="tkkey" data-tk="${k}" aria-label="Knopf ${k}">${k}</button>`).join('');
  box.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => ksKey(b.dataset.tk));
}
function ksButtons() {
  const box = $('#trbtns'); if (!box) return; const p = S.pet, cat = ksCat();
  box.innerHTML = cat.L.map(id => { const a = p.atk[id], open = atkOpen(p, id), lvT = Math.min(3, a.lv + 1), md = atkHintMode(a.pr), max = a.lv >= 3, nd = atkDayN(p, id);
    const st = !open ? 'erst die vorige lernen' : max ? 'Meister ★' : nd >= ATK_DAY ? 'für heute genug geübt' : `${a.pr} % zu Stufe ${lvT} · ${md === 'show' ? 'mit Spickzettel' : md === 'flash' ? 'Code kurz sehen' : 'aus dem Kopf'}`;
    return `<button class="trbtn ksbtn ${max ? 'done' : ''}" data-ka="${id}" ${open && !max ? '' : 'disabled'} style="--kc:${cat.col}"><b>${open ? ATK_NAMES[id][0] : '???'}</b>${atkStars(a.lv)}<i><i style="width:${max ? 100 : a.pr}%"></i></i><small>${st}</small></button>`; }).join('');
  box.querySelectorAll('[data-ka]').forEach(b => b.onclick = () => ksPick(b.dataset.ka));
  const cb = $('#tkcode'); if (cb && !_kk) { cb.innerHTML = `<b class="tkname">KOMMANDO</b><span class="tkhint">Wähle unten eine Attacke</span>`; ksKeys(1); }
}
function ksRender(box) {
  _ks = null; _kk = null; box.innerHTML = ksHtml();
  box.querySelectorAll('[data-kcat]').forEach(b => b.onclick = () => { S.ui.ksCat = b.dataset.kcat; _kk = null; sfx('sel'); box.querySelectorAll('[data-kcat]').forEach(x => x.classList.toggle('on', x === b)); ksButtons(); });
  ksStage($('#trcv', box)); ksButtons();
}
function ksPick(id) {
  const p = S.pet; atkState(p); const a = p.atk[id]; if (!a || !atkOpen(p, id) || a.lv >= 3) return;
  if (atkDayN(p, id) >= ATK_DAY) { const m = $('#trmsg'); if (m) m.innerHTML = `<b>${ATK_NAMES[id][0]}</b> ist für heute genug geübt. Morgen geht es weiter.`; return sfx('no'); }
  const lvT = a.lv + 1, code = atkCode(id, lvT), mode = atkHintMode(a.pr); _kk = {id, lvT, code, input: []};
  const box = $('#tkcode'); if (box) box.innerHTML = `<b class="tkname">${ATK_NAMES[id][0]} · Stufe ${lvT}</b><span class="tkcode">${codeHtml(code, mode === 'none')}</span><span class="tkin" id="tkin">${code.map(() => '<i></i>').join('')}</span>`;
  ksKeys(lvT);
  if (mode === 'flash') setTimeout(() => { if (_kk && _kk.id === id && !_kk.input.length) document.querySelectorAll('.tkcode .kc').forEach(e => { e.classList.add('hid'); e.textContent = '?'; }); }, ATK_FLASH[lvT]);
  const msg = $('#trmsg'); if (msg) msg.innerHTML = mode === 'show' ? `Drück die Knöpfe in dieser Reihenfolge: <b>${code.join(' · ')}</b>` : mode === 'flash' ? 'Gut merken, der Code verschwindet gleich!' : `Jetzt aus dem Kopf: Wie geht <b>${ATK_NAMES[id][0]}</b>?`;
  document.querySelectorAll('.ksbtn').forEach(b => b.classList.toggle('sel', b.dataset.ka === id)); sfx('sel');
}
function ksKey(k) {
  const p = S.pet; if (!needAlive()) return; if (_ks && _ks.t0 && now() - _ks.t0 < ATK_MS + 200) return;
  if (!_kk) return toast('Wähle zuerst eine Attacke aus der Liste.');
  if (p.sleeping || p.lightOff) return toast('Pssst, es schläft gerade.'); if (p.st.energy < 5) return toast('Zu müde zum Üben. Lass es erst ausruhen.');
  _kk.input.push(k); sfx('pet'); const i = _kk.input.length - 1;
  const pips = $('#tkin'); if (pips) pips.innerHTML = _kk.code.map((_, j) => `<i class="${_kk.input[j] ? 'kc kc' + _kk.input[j] : ''}">${_kk.input[j] || ''}</i>`).join('');
  if (_kk.input[i] !== _kk.code[i]) return ksResult(false);
  if (_kk.input.length === _kk.code.length) return ksResult(true);
}
function ksResult(ok) {
  const p = S.pet, id = _kk.id, lvT = _kk.lvT, a = p.atk[id], nm = ATK_NAMES[id][0]; _kk = null;
  p.st.energy = clamp(p.st.energy - 3, 0, 100);
  _ks = Object.assign(_ks || {}, {t0: now(), res: ok ? 'ok' : 'no', id});
  const bub = $('#trbub'); if (bub) { bub.textContent = nm; bub.classList.add('on'); setTimeout(() => bub.classList.remove('on'), ATK_MS * .6); }
  setTimeout(() => {
    try {
      const msg = $('#trmsg'); let txt = '';
      if (ok) {
        const mode = atkHintMode(a.pr), step = Math.ceil(100 / ATK_ROUNDS[lvT]) + (upgUse('trickpfeife') ? 4 : 0) + Math.floor(p.st.discipline / 25);
        const before = a.pr; a.pr = Math.min(100, a.pr + step); p.atkDay.n[id] = atkDayN(p, id) + 1;
        p.st.discipline = clamp(p.st.discipline + 3, 0, 100); p.st.fun = clamp(p.st.fun + 2, 0, 100); careXP(1); sfx('ok');
        if (a.pr >= 100) { a.lv = lvT; a.pr = 0; const coins = 10 + 5 * lvT; addCoins(coins); S.stats.attacks = (S.stats.attacks || 0) + 1; _ks.party = now(); sfx('fanfare'); track('attack', {id, lv: lvT});
          const c = atkCatOf(id), nx = c.L[c.L.indexOf(id) + 1];
          txt = lvT === 1 ? `<b>Attacke gelernt: ${nm}</b> +${coins} Münzen.${nx ? ` Neu lernbar: <b>${ATK_NAMES[nx][0]}</b>` : ''}` : `<b>${nm} ist jetzt Stufe ${lvT}!</b> +${coins} Münzen.${lvT === 3 ? ' Meisterstufe erreicht.' : ''}`; }
        else { const nmode = atkHintMode(a.pr); txt = `Richtig! <b>${nm}</b> +${a.pr - before} % · Disziplin +3${nmode !== mode ? (nmode === 'flash' ? '<br><small>Ab jetzt siehst du den Code nur noch kurz.</small>' : '<br><small>Ab jetzt ohne Spickzettel, aus dem Kopf!</small>') : ''}`; }
      } else { txt = `Falscher Knopf. Die Attacke verpufft. Schau dir den Code nochmal an.`; sfx('no'); p.st.discipline = clamp(p.st.discipline + 1, 0, 100); }
      track('disc', {kind: 'attack', atk: id, ok: ok ? 1 : 0}); save();
      if (msg) msg.innerHTML = txt; ksButtons(); if (typeof discMeter === 'function') discMeter();
    } catch (e) { logErr('ks:result', e); }
  }, ATK_MS);
}
/* Bühne: Pixelmon links, Trainingspuppe rechts. Erfolg = Geschoss in der Farbe der Kategorie, Puppe wackelt; Fehler = Rauchwölkchen. */
function ksStage(cv) {
  if (!cv) return; const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; const p = S.pet; const g = speciesGeo(p.stage, p.line);
  const draw = () => {
    if (!cv.isConnected) { _ks = null; return; }
    const st = _ks; const t = now(), old = LCD_MODE; LCD_MODE = false; const f = Math.floor(t / 120);
    try {
      R(ctx, 0, 0, 80, 56, '#2a1a4a'); for (let i = 0; i < 6; i++) R(ctx, i * 14 + (f >> 3) % 14 - 7, 4 + (i % 3) * 5, 1, 1, '#7a6aa8');
      R(ctx, 0, 40, 80, 16, '#4a3a72'); for (let x = 0; x < 80; x += 8) R(ctx, x, 40, 4, 1, '#6a5a98'); R(ctx, 0, 48, 80, 8, '#3a2a62');
      R(ctx, 1, 18, 3, 24, '#c9c9d9'); R(ctx, 76, 18, 3, 24, '#c9c9d9'); R(ctx, 1, 18, 3, 2, '#ff3d6e'); R(ctx, 76, 18, 3, 2, '#3fa9ff'); [24, 30, 36].forEach((y, i) => R(ctx, 4, y, 72, 1, ['#ff3d6e', '#ffffff', '#3fa9ff'][i]));   // Ring-Seile: Kampfschule statt Schulhof
      const a = st && st.t0 ? Math.min(1, (t - st.t0) / ATK_MS) : 1, act = st && st.t0 && a < 1, c = st && st.id && atkCatOf(st.id) ? atkCatOf(st.id).col : '#ffd23f';
      const hit = act && st.res === 'ok' && a > .55, wob = hit ? Math.round(Math.sin(t / 40) * 2) : 0;
      // Trainingspuppe
      const dx = 62 + wob; R(ctx, dx - 1, 30, 3, 12, '#8a5a2a'); R(ctx, dx - 5, 20, 11, 12, '#d9b27a'); R(ctx, dx - 4, 21, 9, 1, '#f0d4a0'); R(ctx, dx - 3, 14, 7, 6, '#d9b27a'); R(ctx, dx - 2, 16, 1, 1, '#1a1030'); R(ctx, dx + 2, 16, 1, 1, '#1a1030');
      R(ctx, dx - 2, 24, 5, 5, '#ff3d6e'); R(ctx, dx - 1, 25, 3, 3, '#ffffff'); P(ctx, dx, 26, '#ff3d6e');
      const pose = act ? {mood: st.res === 'ok' ? 'happy' : a > .5 ? 'sad' : 'surprised', armsUp: a < .6, squash: a < .2 ? 1 : 0} : {mood: 'happy', armsUp: false, squash: 0};
      const ox = 22, oy = 47 - g.bottom, bob = act ? 0 : (f % 8 < 4 ? 0 : 1);
      drawPetCached(ctx, p.line, p.stage, {mood: pose.mood, shiny: p.shiny, blink: f % 30 === 0, frame: f, squash: pose.squash, armsUp: pose.armsUp, step: false, look: p.look}, p.equip, ox, oy + bob);
      if (act && st.res === 'ok' && a > .2 && a < .6) { const k = (a - .2) / .4, x = Math.round(ox + 8 + k * (dx - ox - 10)), y = Math.round(oy + g.eyeY - Math.sin(k * Math.PI) * 8);
        R(ctx, x - 2, y - 2, 4, 4, c); P(ctx, x - 1, y - 1, '#ffffff'); for (let i = 1; i < 4; i++) P(ctx, x - i * 3, y + ((i + f) % 3) - 1, c); }
      if (hit && a < .85) for (let i = 0; i < 8; i++) { const an = i / 8 * 6.28, r = (a - .55) * 40; P(ctx, Math.round(dx + Math.cos(an) * r), Math.round(24 + Math.sin(an) * r), i % 2 ? c : '#ffffff'); }
      if (act && st.res === 'no' && a > .3) for (let i = 0; i < 4; i++) R(ctx, ox + 8 + i * 3, Math.round(oy + g.eyeY - (a - .3) * 14 - i), 2, 2, '#8a80a0');
      if (st && st.party && t - st.party < 2500) for (let i = 0; i < 18; i++) P(ctx, (i * 37 + 7) % 80, ((t - st.party) / 30 * (1 + i % 3) + i * 11) % 56, ['#ff5ca8', '#ffcf3f', '#5ce1e6', '#58d26b'][i % 4]);
    } catch (e) { logErr('ks:stage', e); }
    LCD_MODE = old; requestAnimationFrame(draw);
  };
  _ks = _ks || {}; requestAnimationFrame(draw);
}
/* Kampf-Trank (Shop, früher Trick-Trank): alle offenen, nicht gemeisterten Attacken +25 % */
function atkPotion(p) {
  atkState(p); let n = 0; ATK_CATS.forEach(c => c.L.forEach(id => { const a = p.atk[id]; if (atkOpen(p, id) && a.lv < 3) { a.pr = Math.min(99, a.pr + 25); n++; } }));
  return n;
}
/* ---------- Arena (A5): gelernte Attacken als Zusatz-Fähigkeiten im Rundenkampf ----------
   Je Attacke: [Animation im Rundenkampf, Art, Effekte]. Stärke nach Stufe (ATK_POW), Abklingzeit nach Stufe (ATK_CD).
   Liegt zwischen den Rassen-Attacken der Stufen 2 und 7 (9 bis 29), damit Bosse nicht zu leicht werden. Boss-Sets bleiben unverändert. */
const ATK_ARENA = {
  wohlfuehl: ['heil', 'heal', []], heilregen: ['heil', 'heal', ['s:regen:100:2']], aura: ['aura', 'heal', ['s:cleanse']],
  feuer: ['feuer', 'dmg', ['f:burn:40:2']], flammenwand: ['feuer', 'dmg', ['f:burn:60:3']],
  mini_bombe: ['bombe', 'dmg', []], bombe: ['bombe', 'dmg', []], bomber: ['bombe', 'dmg', ['f:defdown:40:2']],
  messer: ['messer', 'dmg', []], laser: ['messer', 'dmg', ['f:defdown:35:2']],
  blitz: ['blitz', 'dmg', ['f:confuse:30:2']], energie: ['energie', 'dmg', []], plasma: ['energie', 'dmg', ['f:confuse:45:2']],
  wasser: ['wasser', 'dmg', ['f:slow:40:2']], freeze: ['wasser', 'dmg', ['f:slow:70:2']],
  wut: ['schlag', 'dmg', ['s:buff:60:2']], wirbel: ['schlag', 'dmg', ['f:confuse:30:2']], splitter: ['schlag', 'dmg', ['f:defdown:45:2']],
  ranke: ['gift', 'dmg', ['f:poison:50:3']], dornen: ['gift', 'dmg', ['f:poison:70:3']],
  magie: ['wirr', 'dmg', ['f:atkdown:40:2']], blackhole: ['energie', 'dmg', ['f:atkdown:60:2']]
};
const ATK_POW = {dmg: [0, 12, 17, 22], heal: [0, 18, 23, 28]};
const ATK_CD = {dmg: [0, 2, 2, 3], heal: [0, 4, 4, 5]};
function atkArenaMoves(p) {
  if (!p) return []; atkState(p);
  return ATK_CATS.flatMap(c => c.L.filter(id => atkLv(p, id) >= 1 && ATK_ARENA[id]).map(id => { const [anim, type, fx] = ATK_ARENA[id], lv = atkLv(p, id);
    return {id: 'atk_' + id, name: ATK_NAMES[id][0], anim, type, pow: ATK_POW[type][lv], stage: 1, cd: ATK_CD[type][lv], fx: fx.slice(), desc: ATK_NAMES[id][1], cat: c.id, col: c.col, lv, learnt: true}; }));
}
