/* ================= SPRECHBLASEN: DAS MONSTER REDET ================= */
// Gelegentlich, nie durchgehend: bei knappen Bedürfnissen, besonderen Momenten und manchmal einfach so.
let _say = {text: '', until: 0, lastAny: 0, lastRandom: 0, nextRandom: now() + rint(3, 6) * 60000};
const SAY = {
  hunger: [['Mein Bauch knurrt lauter als ich … 🍙', 'grumble'], ['Hast du was zu essen? Irgendwas? 🥺', 'look'], ['Ich könnte ein ganzes Sushi-Boot essen!', 'grumble'], ['Ich hab Hunger wie ein Pixel-Bär!', 'grumble'], ['Ein kleiner Snack wäre jetzt super …', 'look']],
  fun: [['Mir ist sooo langweilig … 🥱', 'look'], ['Spielst du mit mir? Bitte bitte! ⚽', 'hop'], ['Ich zähl schon die Pixel an der Wand …', 'look'], ['Ich hab alle Wolken gezählt. Zweimal.', 'look'], ['Kitzelst du mich mal? Oder spielen wir was?', 'hop']],
  hygiene: [['Ich riech schon selbst ein bisschen 🙈', 'sneeze'], ['Badezeit? Ich hätte nichts dagegen 🫧', 'look'], ['Ich glaub, eine Fliege mag mich zu sehr …', 'look'], ['Schaumparty? Ich bin dabei!', 'hop']],
  energy: [['*gääähn* … ich bin so müde 😴', 'yawn'], ['Kurz die Augen zu machen … nur kurz …', 'yawn'], ['Meine Augen machen von allein zu …', 'yawn'], ['Ich brauch ein Nickerchen, dann bin ich wieder fit.', 'yawn']],
  sick: [['Mir geht\'s gar nicht gut … 🤒', 'grumble'], ['Hatschi! Ich glaub, ich brauch Medizin 💊', 'sneeze'], ['Ich fühl mich ganz wackelig … kümmerst du dich um mich?', 'look']],
  poop: [['Ähm … da liegt was. Nicht hingucken! 💩', 'look'], ['Ups. Das war ich nicht. Okay, doch.', 'look'], ['Wer räumt hier mal auf? Ich hab ja keine Hände dafür … fast.', 'look']],
  quest: [['Stark gemacht! 💪', 'hop'], ['Ich spür, wie ich wachse! ✨', 'spinjump'], ['Noch eine Quest? Wir sind on fire! 🔥', 'dance'], ['Du bist mein Held! 🦸', 'wave'], ['Das hat sich gelohnt! 🌟', 'hop'], ['Wieder eine geschafft! Ich bin stolz auf dich!', 'hop'], ['Abgehakt! Das fühlt sich gut an, oder?', 'wave'], ['Zack, erledigt! Du bist schneller als ein Pixel!', 'spinjump']],
  allDone: [['ALLE QUESTS GESCHAFFT! Party! 🎉', 'dance'], ['Heute haben wir alles erledigt – unglaublich! 🏆', 'spinjump'], ['Alles erledigt! Jetzt hast du dir eine Pause verdient.', 'dance']],
  back: [['Da bist du ja wieder! Ich hab dich vermisst 🥰', 'wave'], ['Hallo hallo! Schön, dass du da bist 👋', 'wave'], ['Juhu, Besuch! Und es bist sogar du!', 'wave'], ['Ich hab extra auf dich gewartet!', 'hop']],
  morning: [['Guten Morgen! Heute wird ein guter Tag ☀️', 'stretch'], ['Morgen! Erstmal strecken … mmh 🙆', 'stretch'], ['Guten Morgen! Ich hab schon die Sonne geweckt.', 'stretch'], ['Aufstehen, Schlafmütze … ach, du bist ja schon wach!', 'wave']],
  evening: [['Der Tag war gut, oder? 🌙', 'yawn'], ['Bald Schlafenszeit … noch eine kleine Quest? 🌛', 'look'], ['Was war heute das Schönste?', 'look'], ['Der Mond kommt gleich. Ich wink ihm schon mal.', 'wave']],
  friday: [['Freitag! Das Wochenende ruft 🎉', 'dance'], ['Freitag! Ich hab schon die Tanzschuhe an.', 'dance']],
  monday: [['Montag … wir schaffen das zusammen 💪', 'stretch'], ['Montag! Neue Woche, neue Quests!', 'hop']],
  tap: [['Hihi, das kitzelt!', 'laugh'], ['Hallo du! 👋', 'wave'], ['Ich hab dich lieb ♥', 'hop'], ['Boop! 👉', 'hop'], ['Na, was machen wir heute?', 'look'], ['Nochmal! Nochmal!', 'hop'], ['Hey, das ist mein Bauch!', 'laugh']],
  random: [['Wusstest du, dass ich aus ganz vielen Pixeln bestehe? 🤓', 'look'], ['Ich hab heute schon dreimal gegähnt. Rekord!', 'yawn'], ['*summt eine 8-Bit-Melodie* ♪', 'dance'], ['Wenn ich groß bin, werd ich Legende! 👑', 'spinjump'], ['Wenn ich einen Wunsch frei hätte, wär es … noch ein Wunsch!', 'laugh'], ['Ich übe gerade, nicht zu blinzeln. Mist, verloren.', 'look'], ['Weißt du, was Pixel am liebsten essen? Bit-Kekse!', 'laugh'], ['Heute ist ein guter Tag für eine kleine Quest.', 'wave'], ['Ich hab einen neuen Tanz erfunden. Er heißt: Wackeln.', 'dance'], ['Hast du heute schon gelacht? Ich schon, über mich!', 'laugh'], ['Manchmal denk ich ganz doll nach. Über Kekse.', 'look'], ['Kleine Schritte sind auch Schritte!', 'hop'],
    ['Ich hab geträumt, ich wär ein Pixel-Eis 🍦', 'look'], ['Psst … ich glaub, der Schrank schaut mich an 👀', 'look'], ['Ich hab heimlich Tanzschritte geübt!', 'dance'], ['Trinkst du genug Wasser? 💧', 'look'], ['Gemeinsam sind wir unbesiegbar! 🛡️', 'wave'],
    ['Wie spät ist es eigentlich in Pixelzeit? ⏰', 'look'], ['Ich zähl bis 10 … 1, 2, … ach egal 😆', 'laugh'], ['Bin ich heute nicht besonders hübsch? ✨', 'spinjump']],
  wearing: [['Wie steht mir mein Outfit? 😎', 'spinjump'], ['Modisch unterwegs heute! 💅', 'wave'], ['Findest du nicht, ich seh heute richtig schick aus?', 'spinjump']],
  weekend: [['Wochenende! Zeit für Lieblingssachen.', 'dance'], ['Heute dürfen wir trödeln. Ein bisschen.', 'stretch'], ['Wochenende heißt: Quests in Ruhe!', 'wave']],
  afternoon: [['Nachmittagstief? Ein Glas Wasser hilft!', 'look'], ['Halbzeit! Der Tag ist schon halb geschafft.', 'hop']],
  night: [['Du bist ja noch wach … ich auch, irgendwie.', 'yawn'], ['Psst, es ist schon spät. Schlaf ist auch eine Quest!', 'yawn']],
  foe: [['Der Gegner wartet … zusammen packen wir den!', 'wave'], ['Ich hab schon mal Muskeln gemacht. Für den Gegner!', 'hop']],
  streak: [['Wir sind schon so viele Tage dran! Nicht aufhören!', 'spinjump'], ['Deine Serie wächst und wächst!', 'hop']],
  low: [['Wenig Energie heute? Dann machen wir es klein 🌱', 'wave'], ['Jeder kleine Schritt zählt, versprochen 💛', 'hop'], ['Heute reicht auch eine Mini-Quest. Ich bin trotzdem stolz.', 'wave']],
};
const SAY_LINE = {
  glut: [['Ich übe Feuerspucken … *hust* … nur Rauch 💨', 'sneeze'], ['Drachen sammeln Schätze. Ich sammle Quests! 💰', 'spinjump']],
  welle: [['Blubb blubb … ich schwebe einfach weiter 🫧', 'look'], ['Meine Tentakel sind heute extra wackelig!', 'dance']],
  spross: [['Ich glaub, auf meinem Hut wächst was 🍄', 'look'], ['Sporen-Alarm! Hatschi! 🌫️', 'sneeze']],
  funke: [['Bieeep bop … Nachricht vom Mutterschiff: Mach weiter! 🛸', 'wave'], ['Auf meinem Planeten gibt es keine Montage 👽', 'laugh']],
  schatten: [['Buuuh! … hab ich dich erschreckt? 👻', 'laugh'], ['Ich bin nicht unsichtbar, nur schüchtern 🫣', 'look']],
  kristall: [['Ich funkel heute besonders schön ✨', 'spinjump'], ['Steinhart und trotzdem kuschelig 💎', 'hop']],
};
function talkOn() { return S.settings.talk !== false; }
// Sagt etwas: Text + passende Animation. force = wichtige Momente (ignoriert Abkühlzeit)
function petSay(entry, force) {
  const p = S.pet; if (!p || p.stage === 0 || p.dead || !talkOn() || S.petPause) return false; if (typeof pfxTvBusy === 'function' && pfxTvBusy()) return false; /* v3.160: Fernseher läuft – nichts übers Video */ if (typeof diaryOpen === 'function' && diaryOpen()) return false; /* v3.366 (G2): beim Tagebuch-Schreiben keine Sprechblasen, auch nicht erzwungen */ if (!force && (p.sleeping || p.lightOff)) return false;
  if (!force && now() - _say.lastAny < talkLvl().gap) return false; /* v3.248: Gesprächigkeit */ if (_say.until > now() && !force) return false;
  const [raw, an] = Array.isArray(entry) ? entry : [entry, null]; const text = sayFill(raw); /* v3.248: {name}/{pet} */
  _say.text = text; _say.until = now() + Math.max(3500, Math.min(7000, text.length * 85)); _say.lastAny = now();
  if (an && !anim && !(p.sleeping || p.lightOff)) anim = {type: an, t0: now(), idle: true};
  sfx('sel'); showBubble(); return true;
}
function petSayFrom(key, force) { const L = SAY[key] || SAY_LINE[key]; if (!L || !L.length) return false; const e = sayPick(key, L); /* v3.248: mit Gedächtnis, keine Wiederholung */ return e ? petSay(e, force) : false; }
/* v3.199: Sprechblase antippen → der Text wandert in die Symbolleiste oben im Display (Laufschrift); Leiste antippen → wieder Blase.
   Die Wahl bleibt (S.ui.sayDock), bis man wieder umschaltet. Nach Ablauf verschwindet der Text, die Symbole sind wieder da. */
const SAY_DOCK_EXTRA = 4000;   // so lange bleibt der Text in der Leiste länger stehen als die Blase (ms)
function sayDockToggle(on) { S.ui.sayDock = !!on; if (on) _say.until = Math.max(_say.until, now() + SAY_DOCK_EXTRA); save(); sfx('sel'); showBubble(); }
function showBubble() {
  const slot = $('#lcdslot'); if (!slot) return; let b = slot.querySelector('.petbub'), d = slot.querySelector('.petdock'); const p = S.pet, dock = !!(S.ui && S.ui.sayDock);
  const live = _say.text && S.ui.tab === 'pet' && !(typeof pfxTvBusy === 'function' && pfxTvBusy());
  if (!live || (dock ? _say.until + SAY_DOCK_EXTRA : _say.until) < now()) { if (b) b.remove(); if (d) d.remove(); return; }
  if (dock) { // Text in der Symbolleiste
    if (b) b.remove();
    if (!d) { d = document.createElement('div'); d.className = 'petdock'; d.title = 'Antippen: als Sprechblase zeigen'; d.onclick = e => { e.stopPropagation(); sayDockToggle(false); }; d.innerHTML = '<i></i><span><b></b></span>'; slot.appendChild(d); }
    const t = d.querySelector('b'); if (t.textContent !== _say.text) { t.textContent = _say.text; d.classList.remove('pop', 'run'); void d.offsetWidth; d.classList.add('pop');
      requestAnimationFrame(() => { const sp = d.querySelector('span'), over = t.scrollWidth - sp.clientWidth; d.classList.toggle('run', over > 4); d.style.setProperty('--run', -Math.max(0, over + 12) + 'px'); d.style.setProperty('--runt', Math.max(4, Math.round(over / 22)) + 's'); }); }
    return;
  }
  if (d) d.remove();
  if (!b) { b = document.createElement('div'); b.className = 'petbub'; b.title = 'Antippen: Text in die Leiste oben'; b.onclick = e => { e.stopPropagation(); sayDockToggle(true); }; slot.appendChild(b); }
  if (b.dataset.t !== _say.text) { b.dataset.t = _say.text; b.textContent = _say.text; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  b.classList.toggle('long', _say.text.length > 60);
  const W = slot.clientWidth, Hh = slot.clientHeight, bw = Math.min(b.offsetWidth, W - 8); const cx = (p ? clamp(p.x / 80, 0.1, 0.9) : .5) * W;
  const left = clamp(cx - bw / 2, 4, Math.max(4, W - bw - 4)); b.style.left = Math.round(left) + 'px';
  b.style.setProperty('--ax', Math.round(clamp(cx - left, 14, bw - 14)) + 'px');
  b.style.top = b.offsetHeight > Hh * .62 ? '3px' : '';
}
// Bedürfnis-Kommentare: einmal pro Absturz, erst wieder wenn es sich erholt hat
function needTalk() {
  const p = S.pet; if (!p || p.stage === 0 || p.dead || p.sleeping || p.lightOff) return; p.said = p.said || {};
  const checks = [['hunger', p.st.hunger < 25, p.st.hunger > 55], ['fun', p.st.fun < 25, p.st.fun > 55], ['hygiene', p.st.hygiene < 25 || (p.poops || []).length >= 2, p.st.hygiene > 55 && !(p.poops || []).length], ['energy', p.st.energy < 18, p.st.energy > 50], ['sick', !!p.sick, !p.sick]];
  for (const [k, low, ok] of checks) { if (ok) delete p.said[k]; else if (low && !p.said[k]) { if (petSayFrom(k === 'hygiene' && (p.poops || []).length >= 2 ? 'poop' : k)) { p.said[k] = now(); const ns = {hunger: 'growl', fun: 'sigh', energy: 'wake'}[k]; if (ns && typeof psnd === 'function' && S.ui.tab === 'pet') psnd(ns, 'needs'); return; } } } // v3.181: Magenknurren/Seufzen/Gähnen
}
function randomTalk() {
  const p = S.pet; if (!p || p.stage === 0 || p.dead || p.sleeping || p.lightOff || S.ui.tab !== 'pet' || $('#mod')) return;
  if (now() < _say.nextRandom) return; const rk = typeof restlessK === 'function' ? restlessK() : 1; const tl = talkLvl(); _say.nextRandom = now() + rint(4, 9) * 60000 / rk / tl.every; if (Math.random() > (rk > 1 ? Math.max(.8, tl.p) : tl.p)) return; /* v3.248: Gesprächigkeit */
  const d = new Date(), h = d.getHours(), wd = d.getDay(); const pool = [];
  if (h >= 6 && h < 10 && p.saidMorning !== dkey()) { p.saidMorning = dkey(); return petSayFrom('morning'); }
  if (h >= 20) pool.push('evening'); if (wd === 5) pool.push('friday'); if (wd === 1 && h < 14) pool.push('monday');
  if (wd === 0 || wd === 6) pool.push('weekend'); if (h >= 13 && h < 17) pool.push('afternoon'); if (h >= 23 || h < 5) pool.push('night'); // v3.192: mehr Situationen
  if ((S.foes || []).some(f => !f.addict && !f.defeated && f.hp > 0)) pool.push('foe');
  if (typeof streakOf === 'function' && (S.habits || []).some(x => !x.archived && x.type !== 'once' && streakOf(x) >= 3)) pool.push('streak');
  if (Object.values(p.equip || {}).some(Boolean)) pool.push('wearing'); if (typeof lowEnergy === 'function' && lowEnergy()) pool.push('low');
  sayContexts(pool, p, h, wd); /* v3.248: Mittag, Jahreszeit, offene Quests, Laune, Stufe, Name … */
  pool.push(p.line, p.line, 'random', 'random', 'random');
  petSayFrom(pick(pool));
}
function petTalkTick() { if (pixelWorldPaused() || document.hidden || (typeof screenCovered === 'function' && screenCovered())) return; /* v3.256: im Hintergrund nicht plappern (Akku) */ try { if (!(typeof sceneActive === 'function' && sceneActive())) { needTalk(); randomTalk(); } showBubble(); } catch (e) { logErr('62:71', e); } }
setInterval(petTalkTick, 5000);

/* ===== Babys plappern nur, Kinder sprechen in kurzen Sätzen ===== */
const BABBLE = ['Ba! 🍼', 'Buu?', 'Gaga!', 'Mamm-mamm …', 'Hihi!', 'Uuh? 👀', 'Da! Da!', 'Bla-ba-bu!', 'Ööh … 💤'];
/* v3.161: EINE Stelle für die Stimme je Stufe – gilt für alles, was das Pixelmon sagt (petSay, Animationen, Display-Effekte, Fernseher):
   Stufe 1–2 Babysprache (Laut passend zum Inhalt, Emojis bleiben), Stufe 3 kurzer Kindersatz (erste 4 Wörter), ab Stufe 4 ganzer Satz. */
function petVoice(text, p = S.pet) {
  if (!p || typeof text !== 'string' || !text) return text;
  if (p.stage >= 1 && p.stage <= 2) return typeof babyTalk === 'function' ? babyTalk(text, p) : pick(BABBLE);
  if (p.stage === 3) { const emo = (text.match(/\p{Extended_Pictographic}/gu) || []).slice(0, 1).join(''); const w = text.replace(/\p{Extended_Pictographic}/gu, '').split(/[.!?…]/).map(x => x.trim()).find(Boolean) || ''; const s = w.split(/\s+/).slice(0, 4).join(' '); return s ? s.replace(/[,;:–-]+$/, '') + '!' + (emo ? ' ' + emo : '') : text; }
  return text;
}
{ const _ps = petSay; petSay = function (entry, force) { const [t, an] = Array.isArray(entry) ? entry : [entry, null]; return _ps([petVoice(sayFill(t)), an], force); }; }

/* ===== Handy schütteln: Raum wackelt, Pixelmonster wirbelt herum und liegt dann benommen da ===== */
let _shk = {last: 0, hits: [], prev: null, cool: 0};
function triggerShake(src) {
  const p = S.pet; if (!p || p.stage === 0 || p.dead || S.trip || S.focus || S.petPause) return false; if (now() < _shk.cool) return false;
  if (S.ui.tab !== 'pet' || $('#mod')) return false;
  if (p.sleeping || p.lightOff) { toast('Pssst – es schläft. Bitte nicht schütteln! 😴'); _shk.cool = now() + 8000; return false; }
  _shk.cool = now() + 12000; if (typeof endScene === 'function') endScene(); anim = {type: 'shake', t0: now()}; sfx('hit'); if (typeof psnd === 'function') psnd('shake'); try { if (navigator.vibrate && S.settings.vib) navigator.vibrate([60, 40, 60, 40, 120]); } catch (e) { logErr('62:85', e); }
  const box = document.querySelector('.lcdbox'); if (box) { box.classList.remove('quake'); void box.offsetWidth; box.classList.add('quake'); setTimeout(() => box.classList.remove('quake'), 1700); }
  p.st.fun = clamp(p.st.fun - 2, 0, 100); track('shake', {src: src || 'motion'}); S.stats.shakes = (S.stats.shakes || 0) + 1; save();
  setTimeout(() => { try { petSay(sayPick('shake', SAY_SHAKE), true); /* v3.248: mehr Auswahl, siehe 62-sprueche.js */ } catch (e) { logErr('62:88', e); } }, 2200);
  return true;
}
window.addEventListener('devicemotion', e => {
  const a = e.accelerationIncludingGravity || e.acceleration; if (!a || a.x == null) return;
  const t = now(); const cur = [a.x, a.y, a.z]; if (_shk.prev) { const d = Math.abs(cur[0] - _shk.prev[0]) + Math.abs(cur[1] - _shk.prev[1]) + Math.abs(cur[2] - _shk.prev[2]); if (d > 22) { _shk.hits = _shk.hits.filter(x => t - x < 900); _shk.hits.push(t); if (_shk.hits.length >= 4) { _shk.hits = []; if (!(S && S.walk)) triggerShake('motion'); /* v3.259: draußen (Magischer Port) reagiert nur das Pixelmonster draußen (walkMotion), nicht das Display */ } } }
  _shk.prev = cur;
});
function drawShaken(ctx, p, g, at) {
  const o = {shiny: p.shiny, blink: false, frame: FRAME, squash: 0, step: false, look: p.look}; const cy = (g.top + g.bottom) / 2;
  if (at < 1.7) { // herumwirbeln
    const x = 40 + Math.sin(at * 8.5) * 22 + Math.sin(at * 23) * 4, y = GROUND - g.bottom - Math.abs(Math.sin(at * 6.5)) * 16;
    ctx.save(); ctx.translate(Math.round(x), Math.round(y + cy)); ctx.rotate(at * 13); drawPetCached(ctx, p.line, p.stage, Object.assign({mood: 'sad', armsUp: true}, o), p.equip, 0, -cy); ctx.restore();
    for (let i = 0; i < 3; i++) P(ctx, Math.round(x) + (i - 1) * 7, Math.round(y) - 2 - (FRAME + i) % 4, '#ffffff');
    return;
  }
  const lieT = at - 1.7; const getUp = at > 5.2 ? Math.min(1, (at - 5.2) / 0.5) : 0; const rot = (Math.PI / 2) * (1 - getUp);
  const x = 40, gy = GROUND - g.rx - 1; const hx = x - (g.top - cy) * Math.sin(rot) * 0 + Math.round(Math.cos(Math.PI / 2 - rot) * (cy - g.top)), hy = gy - 2; void hx;
  ctx.save(); ctx.translate(x, rot > .05 ? gy : GROUND - g.bottom + cy); ctx.rotate(rot); drawPetCached(ctx, p.line, p.stage, Object.assign({mood: lieT < 0.25 ? 'sad' : 'tired', armsUp: false}, o), p.equip, 0, -cy); ctx.restore();
  if (lieT < 0.25) { for (let i = 0; i < 5; i++) P(ctx, x - 14 + i * 7, GROUND + 1 - (i % 2), '#c9b8a0'); } // Staubwolke
  if (getUp < 1) { // Vögelchen und Sterne kreisen um den Kopf
    const headX = x + Math.round((cy - g.top) * 0.85), headY = gy - Math.round(g.ry) - 3;
    for (let i = 0; i < 3; i++) { const a = at * 3.2 + i * (Math.PI * 2 / 3); const bx = headX + Math.round(Math.cos(a) * 9), by = headY + Math.round(Math.sin(a) * 3);
      if (i === 2) { P(ctx, bx, by, '#ffe14f'); P(ctx, bx - 1, by, '#fff6c8'); P(ctx, bx + 1, by, '#fff6c8'); P(ctx, bx, by - 1, '#fff6c8'); P(ctx, bx, by + 1, '#fff6c8'); continue; }
      const up = Math.floor(at * 10 + i) % 2; const dir = Math.sin(a) > 0 ? -1 : 1;
      R(ctx, bx - 1, by, 3, 2, i ? '#7ab8ff' : '#ffcf3f'); P(ctx, bx + dir * 2, by, '#ff8a00'); P(ctx, bx + dir, by, '#1a1030');
      P(ctx, bx - 1, by - 1 - up, i ? '#5a9ae8' : '#e8b020'); P(ctx, bx, by - 1 - up, i ? '#5a9ae8' : '#e8b020'); P(ctx, bx - dir, by + 2, '#ff8a00'); }
  }
}

/* ===== Handy neigen ===== */
const _tilt = {g: 0, t: 0};
window.addEventListener('deviceorientation', e => { if (e.gamma == null) return; _tilt.g = _tilt.g * 0.7 + e.gamma * 0.3; _tilt.t = now(); });
/* ================= ALLTAGSSZENEN: DAS MONSTER LEBT SEIN EIGENES LEBEN ================= */
// Ab und zu (alle paar Minuten) spielt dein Pixelmonster von selbst eine kleine Szene – passend zu Stufe, Wesen und Tageszeit.
// Regel: Immer nur EINE Sache gleichzeitig – keine Szene während Sprechblase, Animation, Schütteln, Neigen oder Antippen.
let _scn = {id: null, t0: 0, dur: 0, x: 34, next: now() + rint(2, 4) * 60000, last: ''};
const sceneActive = () => !!_scn.id && now() - _scn.t0 < _scn.dur * 1000;
function endScene() { if (!_scn.id) return; _scn.id = null; _scn.next = Math.max(_scn.next, now() + rint(3, 6) * 60000); }
// Pixelmonster in Pose zeichnen
function poseP(ctx, p, g, o = {}) {
  const x = Math.round(o.x != null ? o.x : _scn.x), base = GROUND - g.bottom + (o.dy || 0); const cy = base + (g.top + g.bottom) / 2;
  const opt = {mood: o.mood || 'idle', shiny: p.shiny, blink: o.blink != null ? o.blink : FRAME % 37 < 2, frame: FRAME, squash: o.squash || 0, armsUp: !!o.armsUp, step: !!o.step, look: p.look};
  const eq = o.noHold ? Object.assign({}, p.equip, {hold: null}) : p.equip;
  if (o.rot || o.flip) { ctx.save(); ctx.translate(x, cy); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1); drawPetCached(ctx, p.line, p.stage, opt, eq, 0, base - cy); ctx.restore(); }
  else drawPetCached(ctx, p.line, p.stage, opt, eq, x, base);
  return {x, base, top: base + g.top, cy, hx: x + g.brx + 2, hy: base + g.armY, eyeY: base + g.eyeY, mouthY: base + g.eyeY + (p.stage >= 4 ? 5 : 3)};
}
const tri01 = a => a < .5 ? a * 2 : 2 - a * 2;
const hop = (t, sp = 6, h = 3) => -Math.round(Math.abs(Math.sin(t * sp)) * h);
function sparkPx(ctx, x, y, c = '#ffe14f') { P(ctx, x, y, '#ffffff'); P(ctx, x - 1, y, c); P(ctx, x + 1, y, c); P(ctx, x, y - 1, c); P(ctx, x, y + 1, c); }
function heartPx(ctx, x, y) { drawMiniHeart(ctx, x, y); }
function notePx(ctx, x, y, c = '#1a1030') { R(ctx, x, y - 3, 1, 4, c); R(ctx, x - 1, y, 2, 2, c); R(ctx, x + 1, y - 3, 2, 1, c); }
const hourIn = (a, b) => { const h = new Date().getHours(); return a <= b ? h >= a && h < b : h >= a || h < b; };

const SCENES = [
  /* ---------- Baby 1–2 ---------- */
  {id: 'schwanz', n: 'Jagt den eigenen Schatten', st: [1, 2], dur: 5, say: ['Hihi!', 'Daaa!'], draw(c, p, g, t) { const a = t * 5; _scn.x = 40 + Math.round(Math.cos(a) * 10); const fall = t > 4; poseP(c, p, g, {flip: Math.sin(a) > 0, mood: fall ? 'happy' : 'idle', step: true, dy: fall ? 1 : hop(t, 8, 1), rot: fall ? .35 : 0}); R(c, 40 + Math.round(Math.cos(a - .9) * 10) - 3, GROUND + 1, 6, 1, '#00000033'); if (fall) sparkPx(c, _scn.x + 6, GROUND - 12); }},
  {id: 'schmetterling', n: 'Spielt mit einem Schmetterling', st: [1, 2], dur: 6, draw(c, p, g, t) { const bx = 40 + Math.round(Math.sin(t * 1.3) * 22), by = 22 + Math.round(Math.sin(t * 3.1) * 6); _scn.x += Math.sign(bx - _scn.x) * .25; _scn.x = clamp(_scn.x, 14, 66); const r = poseP(c, p, g, {armsUp: Math.floor(t * 3) % 2 === 0, mood: 'happy', dy: hop(t, 4, 2), flip: bx < _scn.x}); const w = Math.floor(t * 8) % 2; P(c, bx, by, '#1a1030'); P(c, bx, by + 1, '#1a1030'); R(c, bx - 2, by - (w ? 1 : 0), 2, w ? 2 : 1, '#ff8fc7'); R(c, bx + 1, by - (w ? 1 : 0), 2, w ? 2 : 1, '#ffcf3f'); void r; }},
  {id: 'einnicken', n: 'Schläft im Sitzen ein', st: [1, 2], dur: 6, draw(c, p, g, t) { const tilt = t < 4 ? Math.min(.6, t * .15) : 0; const r = poseP(c, p, g, {mood: t < 4 ? (t > 1 ? 'sleep' : 'tired') : 'sad', rot: tilt, squash: 1, dy: 1}); if (t > 1 && t < 4) { const z = Math.floor(t * 2) % 3; P(c, r.x + 8 + z * 2, r.top - 2 - z * 3, '#7ab8ff'); P(c, r.x + 9 + z * 2, r.top - 2 - z * 3, '#7ab8ff'); } if (t >= 4 && t < 4.6) { sparkPx(c, r.x, r.top - 4, '#ffcf3f'); } }},
  {id: 'fliege', n: 'Nuckelt und staunt eine Fliege an', st: [1, 2], dur: 6, draw(c, p, g, t) { const fx = 34 + Math.round(Math.sin(t * 4) * 9 + Math.sin(t * 9) * 3), fy = 24 + Math.round(Math.cos(t * 5) * 5); const r = poseP(c, p, g, {mood: 'idle', blink: false}); P(c, r.x, r.mouthY, '#ffd2a8'); P(c, r.x, r.mouthY + 1, '#ffd2a8'); P(c, fx, fy, '#1a1030'); if (FRAME % 2) { P(c, fx - 1, fy - 1, '#c9e8ff'); P(c, fx + 1, fy - 1, '#c9e8ff'); } }},
  {id: 'babyball', n: 'Rollt einen Ball und stolpert hinterher', st: [1, 2], dur: 6, draw(c, p, g, t) { const bx = 26 + Math.round(t * 7) % 44; _scn.x = clamp(bx - 8, 12, 64); const trip = t > 4.3 && t < 5.3; poseP(c, p, g, {step: true, mood: trip ? 'sad' : 'happy', rot: trip ? .5 : 0, dy: trip ? 2 : hop(t, 6, 1)}); const b = new PixBuf(); b.ell(0, 0, 2, 2, '#ff5a36'); b.set(-1, -1, '#ffffff'); b.set(1, 1, '#ffffff'); b.outline(OUT); b.draw(c, bx, GROUND - 3); }},
  /* ---------- Kind 3–5 ---------- */
  {id: 'turm', n: 'Baut einen Bauklötzchen-Turm', st: [3, 5], dur: 7, say: ['Gleich ist er fertig …', 'Noch einer … noch einer …'], draw(c, p, g, t) { _scn.x = 26; const n = Math.min(5, Math.floor(t * 1.2)), fall = t > 5; const r = poseP(c, p, g, {armsUp: !fall && Math.floor(t * 2) % 2 === 0, mood: fall ? 'sad' : 'happy'}); const cols = ['#ff3d3d', '#3fa9ff', '#ffcf3f', '#58d26b', '#9b6bff']; for (let i = 0; i < n; i++) { const fx = fall ? Math.round((t - 5) * (8 + i * 4)) : 0, fy = fall ? Math.min(i * 4, Math.round((t - 5) ** 2 * 20)) : 0; R(c, 46 + fx + (i % 2), GROUND - 4 - i * 4 + fy, 5, 4, cols[i]); R(c, 46 + fx + (i % 2), GROUND - 4 - i * 4 + fy, 5, 1, '#ffffff55'); } void r; }},
  {id: 'kreide', n: 'Malt mit Kreide', st: [3, 5], dur: 7, say: ['Das bist du! 🎨', 'Schau mal, schau mal!'], draw(c, p, g, t) { _scn.x = 28; const done = Math.min(1, t / 5); const r = poseP(c, p, g, {armsUp: t > 5.3, mood: 'happy', squash: t < 5 ? 1 : 0, dy: t < 5 ? 1 : 0}); const pts = [[44, 54], [47, 51], [51, 50], [55, 51], [58, 54], [55, 55], [51, 53], [47, 55]]; pts.slice(0, Math.ceil(done * pts.length)).forEach(([x, y], i) => { P(c, x, y, ['#ffffff', '#ff8fc7', '#ffe14f'][i % 3]); P(c, x + 1, y, '#ffffff'); }); if (done >= 1) { P(c, 49, 52, '#1a1030'); P(c, 53, 52, '#1a1030'); } if (t < 5) R(c, r.hx, r.hy, 1, 3, '#ffffff'); }},
  {id: 'comic', n: 'Liest ein Comic und lacht', st: [3, 5], dur: 7, say: ['HAHAHA, der Hund kann Skateboard fahren!', 'Hihi, gleich kommt die beste Stelle …'], draw(c, p, g, t) { const laugh = t > 3.5; const r = poseP(c, p, g, {mood: laugh ? 'happy' : 'idle', dy: laugh ? hop(t, 14, 1) : 0, rot: laugh ? Math.sin(t * 20) * .08 : 0}); const bx = r.x - 5, by = r.base + g.armY - 2; R(c, bx, by, 11, 7, '#ffffff'); R(c, bx + 5, by, 1, 7, '#c9c9d9'); R(c, bx + 1, by + 1, 3, 2, '#ff5a36'); R(c, bx + 7, by + 1, 3, 2, '#3fa9ff'); R(c, bx + 1, by + 4, 4, 1, '#1a1030'); R(c, bx + 6, by + 4, 3, 1, '#1a1030'); if (laugh) { P(c, r.x + 9, r.top + 2, '#7ad3ff'); P(c, r.x - 9, r.top + 3, '#7ad3ff'); } }},
  {id: 'blasen', n: 'Pustet Seifenblasen', st: [3, 5], dur: 7, draw(c, p, g, t) { _scn.x = 30; const r = poseP(c, p, g, {mood: t % 2 < 1 ? 'chomp' : 'happy', dy: t > 4 ? hop(t, 5, 3) : 0, armsUp: t > 4}); for (let i = 0; i < 5; i++) { const bt = t - i * .6; if (bt < 0) continue; const x = r.x + 6 + Math.round(bt * 7), y = r.mouthY - Math.round(bt * 5) + Math.round(Math.sin(bt * 3 + i) * 2); if (y < 10 || x > 78) continue; const b = new PixBuf(); b.ell(0, 0, 1.5, 1.5, null); [[0, -2], [-2, 0], [2, 0], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, bb]) => b.set(a, bb, '#bfe8ff')); b.set(-1, -1, '#ffffff'); b.draw(c, x, y); } }},
  {id: 'verstecken', n: 'Spielt Verstecken', st: [3, 5], dur: 7, say: ['Du findest mich NIE!', 'Ich bin gaaaanz unsichtbar …'], draw(c, p, g, t) { _scn.x = 56; const peek = t > 4.5 && t < 6; const r = poseP(c, p, g, {flip: true, mood: peek ? 'happy' : 'idle', dy: peek ? -2 : 1, squash: peek ? 0 : 1}); R(c, 46, GROUND - 14, 16, 14, '#c98a4a'); R(c, 46, GROUND - 14, 16, 2, '#e0a86a'); R(c, 46, GROUND - 7, 16, 1, '#a0623a'); R(c, 52, GROUND - 11, 4, 2, '#8a5a34'); if (peek) sparkPx(c, r.x - 8, r.top, '#ffe14f'); }},
  {id: 'seil', n: 'Springt Seil', st: [3, 5], dur: 7, draw(c, p, g, t) { const ph = (t * 3) % 1, tangled = t > 5.2; const r = poseP(c, p, g, {dy: tangled ? 0 : (ph < .5 ? -Math.round(Math.sin(ph * 2 * Math.PI) * 5) : 0), armsUp: false, mood: tangled ? 'sad' : 'happy', squash: tangled ? 1 : 0}); const top = r.top - 3, bot = GROUND + 1, w = g.brx + 5; if (tangled) { for (let i = -w; i <= w; i++) P(c, r.x + i, r.cy + Math.round(Math.sin(i) * 2), '#ff5ca8'); } else { const y = ph < .5 ? Math.round(top + (bot - top) * ph * 2) : Math.round(bot - (bot - top) * (ph - .5) * 2); for (let i = -w; i <= w; i++) P(c, r.x + i, y + Math.round((1 - (i / w) ** 2) * 2), '#ff5ca8'); } }},
  /* ---------- Teen/Junior 4–5 ---------- */
  {id: 'kopfhoerer', n: 'Tanzt mit Kopfhörern', st: [4, 5], dur: 7, say: ['🎵 Ich bin so ein Ohrwurm …', 'Du hörst das nicht? Schade, ist ein Banger.'], draw(c, p, g, t) { const r = poseP(c, p, g, {dy: -(Math.floor(t * 4) % 2), armsUp: Math.floor(t * 2) % 2 === 0, mood: 'happy', x: _scn.x + Math.round(Math.sin(t * 4) * 2)}); for (let i = -g.rx; i <= g.rx; i++) P(c, r.x + i, r.top - 1 - Math.round(2 * (1 - Math.abs(i) / g.rx)), '#2a2a2a'); R(c, r.x - g.rx - 2, r.eyeY - 1, 2, 4, '#ff5ca8'); R(c, r.x + g.rx + 1, r.eyeY - 1, 2, 4, '#ff5ca8'); for (let i = 0; i < 2; i++) notePx(c, r.x + (i ? 12 : -13), r.top + 6 - Math.round(((t * 6 + i * 4) % 10)), i ? '#9b6bff' : '#ff5ca8'); }},
  {id: 'zocken', n: 'Zockt auf der Mini-Konsole', st: [4, 5], dur: 8, say: ['Nur noch ein Level!', 'Grrr! Wer hat diesen Boss programmiert?!', 'NEUER REKORD! 🏆'], draw(c, p, g, t) { const win = t > 6; const r = poseP(c, p, g, {mood: win ? 'happy' : (t > 4 ? 'sad' : 'idle'), armsUp: win, dy: win ? hop(t, 8, 3) : 1, squash: win ? 0 : 1}); if (!win) { const x = r.x - 4, y = r.base + g.armY - 1; R(c, x, y, 8, 6, '#c9c9d9'); R(c, x + 1, y + 1, 6, 3, (FRAME % 6 < 3) ? '#9bbc0f' : '#8bac0f'); P(c, x + 1, y + 4, '#ff5ca8'); P(c, x + 6, y + 4, '#1a1030'); } else { sparkPx(c, r.x - 10, r.top); sparkPx(c, r.x + 10, r.top + 2); } }},
  {id: 'selfie', n: 'Macht ein Selfie', st: [4, 5], dur: 6, say: ['Cheese! ✌️', 'Mein Profilbild braucht ein Update.'], draw(c, p, g, t) { const flash = t > 3 && t < 3.3; const r = poseP(c, p, g, {mood: 'happy', armsUp: t > 2, blink: flash}); const hx = r.x + g.brx + 3, hy = r.top + 2; R(c, hx, hy, 4, 6, '#2a2a3a'); R(c, hx + 1, hy + 1, 2, 3, '#7ad3ff'); if (t > 2 && t < 3) { P(c, r.x - g.brx - 3, r.cy - 4, '#ffffff'); P(c, r.x - g.brx - 4, r.cy - 5, '#ffffff'); } if (flash) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(0, 9, W, H - 9); } }},
  {id: 'skate', n: 'Versucht einen Skateboard-Trick', st: [4, 5], dur: 7, say: ['Kickflip! … fast.', 'Hast du das gesehen?! Nein? Gut so.'], draw(c, p, g, t) { const x = 10 + Math.round(t * 9); const air = t > 3 && t < 4.2, fail = Math.floor(t0Rand('skate') * 2) === 0 && t > 4.2; const dy = air ? -Math.round(Math.sin((t - 3) / 1.2 * Math.PI) * 8) : 0; const r = poseP(c, p, g, {x: Math.min(x, 64), dy: dy - 2, mood: fail ? 'sad' : 'happy', armsUp: air, rot: fail ? .6 : 0}); const bx = Math.min(x, 64) + (fail ? 8 : 0), by = GROUND - 1 + (air ? dy : 0); R(c, bx - 6, by, 12, 1, '#ff6b3d'); P(c, bx - 4, by + 1, '#3a3a4a'); P(c, bx + 4, by + 1, '#3a3a4a'); void r; }},
  {id: 'handy', n: 'Tippt auf dem Handy', st: [4, 5], dur: 7, say: ['Oh, ein Video von einer Katze, die niest!', 'Muss nur kurz was liken …'], draw(c, p, g, t) { _scn.x = 40; const r = poseP(c, p, g, {rot: Math.PI / 2 * .95, mood: 'happy', dy: 4}); R(c, r.x + 6, GROUND - 7, 3, 5, '#2a2a3a'); P(c, r.x + 7, GROUND - 6, '#7ad3ff'); for (let i = 0; i < 2; i++) { const ht = (t * 1.2 + i * .5) % 1.6; heartPx(c, r.x + 8 + i * 4, GROUND - 12 - Math.round(ht * 10)); } }},
  /* ---------- Erwachsen 6–7 ---------- */
  {id: 'kaffee', n: 'Morgenkaffee', st: [6, 10], hours: [5, 12], dur: 7, say: ['Erst Kaffee, dann Welt retten. ☕', 'Mmmh … jetzt bin ich ein Pixelmonster.'], draw(c, p, g, t) { const awake = t > 4; const r = poseP(c, p, g, {mood: awake ? 'happy' : 'tired', armsUp: awake && t > 5, dy: awake ? hop(t, 6, 1) : 0}); const mx = r.hx - 1, my = r.hy - 2; R(c, mx, my, 4, 4, '#ffffff'); R(c, mx + 4, my + 1, 1, 2, '#ffffff'); R(c, mx, my, 4, 1, '#7a4a2a'); for (let i = 0; i < 2; i++) P(c, mx + 1 + i + Math.round(Math.sin(t * 4 + i)), my - 2 - ((FRAME + i * 3) % 5), '#e0d8f0'); if (awake && t < 4.5) sparkPx(c, r.x, r.top - 3); }},
  {id: 'giessen', n: 'Gießt eine Pflanze', st: [6, 10], dur: 7, draw(c, p, g, t) { _scn.x = 30; const r = poseP(c, p, g, {mood: 'happy'}); const grow = Math.min(1, Math.max(0, (t - 2) / 3)); R(c, 52, GROUND - 6, 8, 6, '#c96a3a'); R(c, 51, GROUND - 7, 10, 2, '#a8542a'); const h = 4 + Math.round(grow * 8); R(c, 55, GROUND - 7 - h, 2, h, '#3fb950'); R(c, 52, GROUND - 7 - h + 2, 3, 2, '#58d26b'); R(c, 57, GROUND - 7 - h + 4, 3, 2, '#58d26b'); if (grow >= 1) { R(c, 54, GROUND - 7 - h - 2, 4, 2, '#ff8fc7'); P(c, 55, GROUND - 7 - h - 1, '#ffe14f'); } if (t < 5) { R(c, r.hx, r.hy - 2, 5, 3, '#3fa9ff'); R(c, r.hx + 5, r.hy - 3, 2, 1, '#3fa9ff'); for (let i = 0; i < 3; i++) P(c, r.hx + 7 + i, r.hy - 2 + ((FRAME + i) % 4) + i, '#7ad3ff'); } }},
  {id: 'putzen', n: 'Staubwischen', st: [6, 10], dur: 7, say: ['Wer hat hier so viel Pixelstaub verteilt?!', 'Hatschi!'], draw(c, p, g, t) { const sneeze = t > 5 && t < 5.6; _scn.x = 30 + Math.round(Math.sin(t * 1.5) * 10); const r = poseP(c, p, g, {mood: sneeze ? 'chomp' : 'idle', squash: sneeze ? 1 : 0, rot: sneeze ? -.15 : 0}); const dx = r.hx + Math.round(Math.sin(t * 10) * 2), dy = r.hy - 6; R(c, dx, dy + 2, 1, 6, '#a0623a'); R(c, dx - 2, dy - 1, 5, 4, '#ff8fc7'); R(c, dx - 1, dy - 2, 3, 1, '#ffd0e8'); for (let i = 0; i < 4; i++) P(c, dx - 3 + ((FRAME + i * 3) % 8), dy + 4 + (i % 3), '#d8c8b0'); }},
  {id: 'kochen', n: 'Wendet Pfannkuchen', st: [6, 10], dur: 7, say: ['Und … HOPP!', 'Der Pfannkuchen hat ein Eigenleben.'], draw(c, p, g, t) { _scn.x = 32; const r = poseP(c, p, g, {mood: 'happy', armsUp: t > 2.5 && t < 3}); const px = r.hx + 1, py = r.hy; R(c, px, py, 7, 2, '#3a3a4a'); R(c, px - 3, py + 1, 3, 1, '#7a4a2a'); const fl = t > 2.5 && t < 4.2 ? (t - 2.5) / 1.7 : t >= 4.2 ? 1 : 0; const fy = py - 1 - Math.round(Math.sin(fl * Math.PI) * 16); const ok = t0Rand('pf') > .25; const fx = px + 3 + (fl >= 1 && !ok ? 6 : 0); R(c, fx - 2, fl >= 1 && !ok ? GROUND - 1 : fy, 5, 1, fl > .3 && fl < .7 ? '#c98a4a' : '#f2c14e'); if (fl >= 1 && !ok) sparkPx(c, fx, GROUND - 4, '#ffcf3f'); }},
  {id: 'zeitung', n: 'Liest Zeitung', st: [6, 10], dur: 7, say: ['Hm. „Pixelmonster schafft alle Quests“ – das bin ja ich!', 'Interessant. Sehr interessant.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'idle'}); const x = r.x - 7, y = r.eyeY + 1; const turn = t % 3 < .4; R(c, x, y, 14, 9, '#f4f2ea'); R(c, x + 7, y, 1, 9, '#c9c9c0'); for (let i = 0; i < 3; i++) { R(c, x + 1, y + 2 + i * 2, 5, 1, '#8a8a8a'); R(c, x + 8, y + 2 + i * 2, 5, 1, '#8a8a8a'); } R(c, x + 1, y + 1, 4, 1, '#1a1030'); if (turn) R(c, x + 7, y - 1, 6, 10, '#ffffff'); }},
  {id: 'sport', n: 'Macht Liegestütze', st: [6, 10], dur: 7, say: ['… 18 … 19 … 20! 💪', 'Stärke-Training für die Quests von morgen.'], draw(c, p, g, t) { _scn.x = 40; const down = Math.floor(t * 1.6) % 2; const r = poseP(c, p, g, {rot: Math.PI / 2 * .9, dy: down ? 4 : 2, mood: t > 5 ? 'tired' : 'idle'}); if (t > 3) for (let i = 0; i < 2; i++) P(c, r.x + 7 + i * 3, r.base - 2 + ((FRAME + i * 2) % 4), '#7ad3ff'); }},
  {id: 'telefon', n: 'Telefoniert aufgeregt', st: [6, 10], dur: 7, say: ['… UND DANN hat er einfach …! Ja! Genau!', 'Nein, DU legst zuerst auf!'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: Math.floor(t * 2) % 3 === 0 ? 'chomp' : 'happy', armsUp: Math.floor(t * 3) % 2 === 0, x: _scn.x + Math.round(Math.sin(t * 2) * 3), flip: Math.floor(t / 2) % 2 === 1}); R(c, r.x + g.rx - 1, r.eyeY - 1, 2, 5, '#ff5ca8'); if (Math.floor(t * 4) % 2) { P(c, r.x - g.rx - 3, r.top + 2, '#1a1030'); P(c, r.x - g.rx - 4, r.top, '#1a1030'); } }},
  /* ---------- Champion–Legende 8–10 ---------- */
  {id: 'autogramm', n: 'Gibt Autogramme', st: [8, 10], dur: 7, say: ['Für wen darf ich unterschreiben?', 'Nicht drängeln, jeder bekommt eins! ✨'], draw(c, p, g, t) { _scn.x = 30; const r = poseP(c, p, g, {mood: 'happy', armsUp: Math.floor(t * 2) % 2 === 0}); [[58, 0], [66, 1], [74, 0]].forEach(([x, k], i) => { const y = GROUND - 1 + hop(t + i, 5, 2); const b = new PixBuf(); b.ell(0, 0, 3, 3, ['#ff8fd0', '#7ae0ff', '#c8ff3f'][i]); b.outline(OUT); b.set(-1, 0, OUT); b.set(1, 0, OUT); b.draw(c, x, y - 3); if (Math.floor(t * 3 + i) % 2) R(c, x + 3, y - 9, 1, 3, '#ffffff'); void k; }); if (Math.floor(t * 2) % 2) { R(c, r.hx, r.hy - 3, 4, 5, '#ffffff'); R(c, r.hx + 1, r.hy - 1, 2, 1, '#3fa9ff'); } }},
  {id: 'riesenhantel', n: 'Stemmt eine Riesenhantel', st: [8, 10], dur: 7, say: ['Leicht wie eine Feder! … fast.', 'HNNNGGG!'], draw(c, p, g, t) { const up = t > 2.5 && t < 5.5; const r = poseP(c, p, g, {armsUp: up, mood: up ? 'happy' : 'tired', squash: up ? 0 : 1, rot: !up && t < 2.5 ? Math.sin(t * 20) * .05 : 0}); const y = up ? r.top - 4 : r.hy; R(c, r.x - 14, y, 29, 1, '#9a9aaa'); R(c, r.x - 17, y - 3, 4, 7, '#3a3a4a'); R(c, r.x + 14, y - 3, 4, 7, '#3a3a4a'); if (up) { sparkPx(c, r.x - 18, y - 6); sparkPx(c, r.x + 18, y - 6); } }},
  {id: 'schweben', n: 'Meditiert schwebend', st: [8, 10], dur: 8, say: ['Ommmm … 🧘', 'Ich bin eins mit dem Display.'], draw(c, p, g, t) { const lift = Math.min(8, Math.round(t * 3)) - (t > 7 ? Math.round((t - 7) * 8) : 0); const r = poseP(c, p, g, {dy: -lift + Math.round(Math.sin(t * 2)), mood: 'sleep', squash: 1}); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t; P(c, r.x + Math.round(Math.cos(a) * (g.brx + 6)), r.cy + Math.round(Math.sin(a) * 4), i % 2 ? '#c9b8ff' : '#7ae0ff'); } R(c, r.x - 6, GROUND, 12, 1, '#00000022'); }},
  {id: 'pokale', n: 'Poliert die Pokale', st: [8, 10], dur: 7, draw(c, p, g, t) { _scn.x = 28; poseP(c, p, g, {mood: 'happy', armsUp: Math.floor(t * 4) % 2 === 0}); [[48, '#ffcf3f'], [56, '#c9c9d9'], [64, '#c98a4a']].forEach(([x, col], i) => { R(c, x, GROUND - 3, 5, 3, '#5e3a1e'); R(c, x + 1, GROUND - 9, 3, 6, col); R(c, x, GROUND - 10, 5, 2, col); P(c, x - 1, GROUND - 9, col); P(c, x + 5, GROUND - 9, col); if ((Math.floor(t * 2) + i) % 3 === 0) sparkPx(c, x + 3, GROUND - 12); }); }},
  {id: 'teleskop', n: 'Schaut durchs Teleskop', st: [8, 10], dur: 8, say: ['Da! Eine Sternschnuppe! Wünsch dir was!', 'Irgendwo da oben wohnt mein Alien-Cousin.'], draw(c, p, g, t) { _scn.x = 28; const r = poseP(c, p, g, {mood: t > 4 ? 'happy' : 'idle', armsUp: t > 4.5}); c.fillStyle = 'rgba(10,8,40,.35)'; c.fillRect(0, 9, W, 30); R(c, 44, GROUND - 6, 1, 6, '#5e3a1e'); R(c, 50, GROUND - 6, 1, 6, '#5e3a1e'); for (let i = 0; i < 12; i++) P(c, 40 + i, GROUND - 7 - Math.round(i * .8), '#c9c9d9'); P(c, 52, GROUND - 17, '#bfe8ff'); if (t > 3.5 && t < 5.5) { const k = (t - 3.5) / 2; for (let i = 0; i < 6; i++) P(c, 74 - Math.round(k * 40) + i, 12 + Math.round(k * 12) - Math.round(i * .4), i ? '#fff6c8' : '#ffffff'); } void r; }},
  {id: 'unterricht', n: 'Gibt einem Baby Unterricht', st: [8, 10], dur: 8, say: ['Also, Kleines: Erst die Quest, dann der Snack.', 'Gut gemacht! Fast so gut wie ich damals.'], draw(c, p, g, t) { _scn.x = 26; const r = poseP(c, p, g, {mood: 'happy', armsUp: Math.floor(t) % 2 === 0}); const bm = buildMonster(p.line, 1, {mood: t > 5 ? 'happy' : 'idle', frame: FRAME, look: p.look}); const by = GROUND - bm.geo.bottom + (t > 5 ? hop(t, 8, 2) : 0); drawPet(c, bm, 58, by, {}, FRAME); R(c, 40, GROUND - 22, 14, 9, '#2f6a4a'); R(c, 39, GROUND - 23, 16, 1, '#8a5a34'); stxt(c, t > 3 ? '1+1' : 'A', 41, GROUND - 20, '#ffffff'); if (t > 5) heartPx(c, 60, by + bm.geo.top - 6); void r; }},
  /* ---------- Je Wesen (ab 4) ---------- */
  {id: 'marshmallow', n: 'Röstet Marshmallows mit eigenem Feuer', st: [4, 10], line: 'glut', dur: 8, say: ['Perfekt goldbraun … ups. Kohle.', 'Wer braucht schon ein Lagerfeuer?'], draw(c, p, g, t) { _scn.x = 32; const r = poseP(c, p, g, {mood: t > 2 && t < 4 ? 'chomp' : (t > 5 ? 'sad' : 'happy')}); const sx = r.hx + 8, sy = r.hy - 4; for (let i = 0; i < 9; i++) P(c, r.hx + i, r.hy - Math.round(i * .5), '#a0623a'); const burnt = t > 4.5; R(c, sx, sy - 1, 3, 3, burnt ? '#2a2a2a' : (t > 3 ? '#e8b070' : '#fff6e0')); if (t > 2 && t < 4) for (let i = 0; i < 5; i++) P(c, r.x + g.rx + 1 + i, r.mouthY - 1 + ((FRAME + i) % 3) - 1, ['#ff3d3d', '#ff8a00', '#ffe14f'][i % 3]); if (burnt) { P(c, sx + 1, sy - 3 - (FRAME % 3), '#8a8a8a'); P(c, sx, sy - 5 - (FRAME % 3), '#aaaaaa'); } }},
  {id: 'fisch', n: 'Blubbert mit einem Fisch', st: [4, 10], line: 'welle', dur: 7, say: ['Blubb blubb – das heißt „Hallo“ auf Fisch.', 'Mein Freund Flossi! 🐟'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', dy: Math.round(Math.sin(t * 2) * 2)}); const fx = 78 - Math.round(t * 10) % 90, fy = r.cy - 4 + Math.round(Math.sin(t * 3) * 3); R(c, fx, fy, 5, 3, '#ffcf3f'); P(c, fx + 5, fy + 1, '#ffcf3f'); P(c, fx + 6, fy, '#ffcf3f'); P(c, fx + 6, fy + 2, '#ffcf3f'); P(c, fx + 1, fy + 1, '#1a1030'); for (let i = 0; i < 4; i++) P(c, r.x - 2 + i * 2, r.top - ((FRAME + i * 4) % 14), '#bfe8ff'); }},
  {id: 'sporen', n: 'Sporen-Nieser lässt Mini-Pilze sprießen', st: [4, 10], line: 'spross', dur: 7, say: ['Hatschi! … oh. Hallo, ihr Kleinen.', 'Upsi, ich hab schon wieder Nachwuchs gestreut.'], draw(c, p, g, t) { const sn = t > 1.5 && t < 2; const r = poseP(c, p, g, {mood: sn ? 'chomp' : 'happy', squash: sn ? 1 : 0, rot: sn ? -.1 : 0}); if (t > 1.5) for (let i = 0; i < 8; i++) { const k = Math.min(1, (t - 1.5) * 1.2); P(c, r.x + Math.round(Math.cos(i) * k * 20), r.top + Math.round(Math.sin(i * 1.7) * 4 + k * 10), i % 2 ? '#c8ff3f' : '#fff6c8'); } if (t > 3) [[14, 0], [24, .3], [56, .6], [66, .9]].forEach(([x, d]) => { const h = Math.min(4, Math.round((t - 3 - d) * 4)); if (h <= 0) return; R(c, x, GROUND - h, 1, h, '#fff3d6'); R(c, x - 1, GROUND - h - 1, 3, 1, '#e83a3a'); P(c, x, GROUND - h - 2, '#e83a3a'); }); }},
  {id: 'funken', n: 'Funkt nach Hause', st: [4, 10], line: 'funke', dur: 8, say: ['Hallo Mutterschiff, alles bestens hier! 📡', 'Nein Mama, ich esse genug Sternenfrüchte.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', armsUp: t > 5}); for (let k = 0; k < 3; k++) { const rr = ((t * 8 + k * 4) % 12); for (let a = -1; a <= 1; a += .25) P(c, r.x + Math.round(Math.sin(a) * rr), r.top - 4 - Math.round(Math.cos(a) * rr * .6), '#7ae0ff'); } if (t > 4) { const ux = 66 - Math.round(Math.sin((t - 4) * 1.5) * 4), uy = 16; R(c, ux - 4, uy, 9, 2, '#9a9aaa'); R(c, ux - 2, uy - 2, 5, 2, '#bfe8ff'); P(c, ux - 3, uy + 2, FRAME % 4 < 2 ? '#ffe14f' : '#ff4fd8'); P(c, ux + 3, uy + 2, FRAME % 4 < 2 ? '#ff4fd8' : '#ffe14f'); } }},
  {id: 'buh', n: 'Wird unsichtbar und erschreckt dich', st: [4, 10], line: 'schatten', dur: 7, say: ['BUH! … Hab ich dich erschreckt? 👻', 'Huhu, hier drüben!'], draw(c, p, g, t) { const fade = t < 2 ? 1 - t / 2 : t < 4 ? 0 : 1; _scn.x = t < 3 ? 30 : 56; if (fade > 0.05) { c.globalAlpha = fade; poseP(c, p, g, {mood: t > 4 ? 'chomp' : 'happy', armsUp: t > 4 && t < 5.5, dy: t > 4 && t < 4.6 ? -4 : 0}); c.globalAlpha = 1; } if (t > 4 && t < 5) { sparkPx(c, 56 - 10, 24); sparkPx(c, 56 + 10, 20); } }},
  {id: 'polieren', n: 'Poliert sich selbst', st: [4, 10], line: 'kristall', dur: 7, say: ['Glanz ist alles. ✨', 'Spieglein, Spieglein … ach, ich weiß es schon.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', armsUp: Math.floor(t * 4) % 2 === 0}); const lx = Math.round(((t * 18) % 100)) - 10; for (let y = 10; y < GROUND; y++) { const x = lx + Math.round((y - 10) * .3); RB.forEach((col, i) => P(c, x + i, y, col)); } sparkPx(c, r.x - 4 + (FRAME % 8), r.top + 3, '#ffffff'); }},
  /* ---------- Tageszeit (ab 3) ---------- */
  {id: 'wecker', n: 'Haut auf den Wecker', st: [3, 10], hours: [6, 10], dur: 7, say: ['Noch fünf Minuten …', 'Wer hat den Morgen erfunden?! 😴'], draw(c, p, g, t) { _scn.x = 34; const ring = t < 2.5, hit = t > 2.5 && t < 3; const r = poseP(c, p, g, {mood: t < 3 ? 'tired' : 'sleep', rot: Math.PI / 2 * .9, dy: 3, armsUp: hit}); const wx = 54 + (ring ? (FRAME % 2 ? 1 : -1) : 0); R(c, wx, GROUND - 6, 6, 6, '#ff3d3d'); R(c, wx + 1, GROUND - 5, 4, 4, '#ffffff'); P(c, wx + 3, GROUND - 4, '#1a1030'); P(c, wx + 3, GROUND - 3, '#1a1030'); R(c, wx - 1, GROUND - 7, 2, 1, '#ffcf3f'); R(c, wx + 5, GROUND - 7, 2, 1, '#ffcf3f'); if (ring) { P(c, wx - 2, GROUND - 9, '#1a1030'); P(c, wx + 7, GROUND - 9, '#1a1030'); } if (hit) sparkPx(c, wx + 3, GROUND - 9); if (t > 3.5) { const z = Math.floor(t * 2) % 3; P(c, r.x + z * 2, r.top - 3 - z * 2, '#7ab8ff'); } }},
  {id: 'zaehne', n: 'Putzt Zähne', st: [3, 10], hours: [19, 24], dur: 7, say: ['Schrubb, schrubb, schrubb …', 'Pixelmonster mit Karies? Nicht mit mir!'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'chomp'}); const bx = r.x + 2 + Math.round(Math.sin(t * 14) * 2); R(c, bx, r.mouthY, 7, 1, '#3fa9ff'); R(c, bx - 1, r.mouthY - 1, 2, 1, '#ffffff'); for (let i = 0; i < 4; i++) P(c, r.x - 3 + i * 2 + Math.round(Math.sin(FRAME + i)), r.mouthY + 1 + (i % 2), '#ffffff'); if (t > 5) P(c, r.x - 4, r.mouthY + 3 + ((FRAME) % 3), '#ffffff'); }},
  {id: 'regentag', n: 'Spielt Regentag mit Schirm', st: [3, 10], dur: 7, rare: .5, say: ['Drinnen regnet es zwar nicht – aber sicher ist sicher. ☔', 'Ich übe schon mal für den Herbst.'], draw(c, p, g, t) { const r = poseP(c, p, g, {mood: 'happy', step: true, x: 30 + Math.round(Math.sin(t) * 12)}); const ux = r.x + 1, uy = r.top - 3; R(c, ux, uy, 1, 8, '#3a3a4a'); for (let i = -6; i <= 6; i++) { const h = 3 - Math.floor(Math.abs(i) / 2); R(c, ux + i, uy - 3 + Math.floor(Math.abs(i) / 3), 1, Math.max(1, h), Math.abs(i) % 4 < 2 ? '#3fa9ff' : '#ffffff'); } for (let i = 0; i < 12; i++) { const x = (i * 13 + FRAME * 2) % W, y = 10 + ((i * 7 + FRAME * 3) % 46); if (Math.abs(x - ux) > 7 || y > uy + 4) P(c, x, y, '#7ab8ff'); } }},
  {id: 'geburtstag', n: 'Feiert Geburtstag', st: [2, 10], bday: true, dur: 8, say: ['Heute ist MEIN Tag! 🎂', 'Darf ich mir was wünschen? … Hab ich schon!'], draw(c, p, g, t) { _scn.x = 30; const blown = t > 4; const r = poseP(c, p, g, {mood: t > 3 && t < 4 ? 'chomp' : 'happy', armsUp: blown, dy: blown ? hop(t, 7, 3) : 0}); R(c, 46, GROUND - 7, 14, 7, '#fff3d6'); R(c, 46, GROUND - 7, 14, 2, '#ff8fc7'); R(c, 48, GROUND - 4, 10, 1, '#ff5ca8'); [49, 53, 57].forEach(x => { R(c, x, GROUND - 11, 1, 4, '#7ad3ff'); if (!blown) { P(c, x, GROUND - 12, FRAME % 2 ? '#ffe14f' : '#ff8a00'); } else P(c, x, GROUND - 13 - (FRAME % 3), '#c9c9d9'); }); if (blown) for (let i = 0; i < 10; i++) P(c, (i * 17 + FRAME * 2) % W, 10 + ((i * 11 + FRAME * 3) % 40), ['#ff5ca8', '#ffe14f', '#5ce1e6', '#58d26b'][i % 4]); void r; }},
];
const SCENE = Object.fromEntries(SCENES.map(s => [s.id, s]));
const _t0r = {}; function t0Rand(k) { const key = k + _scn.t0; if (_t0r[key] == null) _t0r[key] = Math.random(); return _t0r[key]; }
function isBirthday(p) { const b = new Date(p.born), n = new Date(); return b.getDate() === n.getDate() && b.getMonth() === n.getMonth() && petYears(p) > 0 || (S.ui.forceBday === true); }
function sceneEligible(sc, p) { if (p.stage < sc.st[0] || p.stage > sc.st[1]) return false; if (sc.line && sc.line !== p.line) return false; if (sc.hours && !hourIn(sc.hours[0], sc.hours[1])) return false; if (sc.bday && !isBirthday(p)) return false; return true; }
function canStartScene() {
  const p = S.pet; if (!p || p.stage === 0 || p.dead || S.ui.tab !== 'pet' || $('#mod') || mode !== 'normal' || S.petPause || S.trip || S.focus || p.sleeping || p.lightOff || p.sick) return false;
  if (typeof _pfx !== 'undefined' && _pfx) return false; // v3.127: nie neben einer Reaktion/Alltagsszene
  if (typeof _life !== 'undefined' && Date.now() - _life.lastEnd < 20000) return false;
  if (anim || (typeof bsodOn !== 'undefined' && bsodOn) || (typeof discoOn !== 'undefined' && discoOn)) return false;
  if (typeof _say !== 'undefined' && (_say.until > now() || now() - _say.lastAny < 20000)) return false; // keine Szene direkt nach/neben einer Sprechblase
  if (typeof _tilt !== 'undefined' && Math.abs(_tilt.g) > 12 && now() - _tilt.t < 1500) return false;
  return true;
}
function startScene(id, force) {
  const p = S.pet; if (!force && !canStartScene()) return false;
  let sc = id ? SCENE[id] : null;
  if (!sc) { const pool = SCENES.filter(s => sceneEligible(s, p) && s.id !== _scn.last && (s.rare ? Math.random() < s.rare : true)); const own = pool.filter(s => s.line || s.hours || s.bday); sc = own.length && Math.random() < .45 ? pick(own) : pick(pool); }
  if (!sc) return false;
  anim = null; _scn = Object.assign(_scn, {id: sc.id, t0: now(), dur: sc.dur, x: clamp(Math.round(p.x), 16, 64), last: sc.id});
  track('scene', {name: sc.n});
  if (sc.say && Math.random() < .55) setTimeout(() => { if (_scn.id === sc.id) try { petSay([pick(sc.say), null], true); } catch (e) { logErr('62:209', e); } }, rint(900, 2200));
  return true;
}
function sceneTick() { // aus dem Render-Takt
  if (_scn.id) { if (!sceneActive() || S.ui.tab !== 'pet') { const p = S.pet; endScene(); if (p) p.x = clamp(_scn.x, 12, 68); } return; }
  if (typeof screenCovered === 'function' && screenCovered()) return; // v3.257
  if (now() >= _scn.next && canStartScene()) { if (!startScene()) _scn.next = now() + 60000; else _scn.next = now() + rint(3, 7) * 60000; }
}
function drawSceneFrame(ctx, p) { const g = speciesGeo(p.stage, p.line); const sc = SCENE[_scn.id]; if (!sc) return; const t = (now() - _scn.t0) / 1000; try { sc.draw(ctx, p, g, t, FRAME); } catch (e) { endScene(); } }

