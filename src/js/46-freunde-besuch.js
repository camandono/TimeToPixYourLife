/* ================= FREUNDE EINLADEN (v3.363, Sammelauftrag D1/D2) =================
   D1: Im Freundebuch lädst du einen bereits getroffenen Freund ein. Er kommt ins Display (nur Zimmer/Konsole, nie draußen) und bleibt
       bis zum Abend (GUEST_EVENING Uhr; wer nach GUEST_EVENING-2 einlädt, hat ihn bis zum nächsten Abend). Höchstens GUEST_MAX gleichzeitig.
       Er hat Mimik und Gestik (schaut, blinzelt, lacht, winkt), löst aber selbst keine Animationen aus. Antippen = er winkt zurück.
       Geht das Pixelmon durch den Magischen Port hinaus, geht der Freund nach Hause (guestsLeave('port') aus walkStart).
       Freunde werden nie traurig und gehen nie wegen verpasster Tage (docs/11, Motivation ohne Druck).
   D2: Ab und zu (GUEST_MOMENT_MS) ein kurzer gemeinsamer Moment aus dem Register GUEST_MOMENTS. Einzige Wirkung: Laune +2, höchstens
       GUEST_FUN_MAX-mal am Tag (S.guestFun). Kein anderer Spielstand ändert sich.
   Spielstand: S.guests = [{id (Freund), until, at}], S.guestFun = {d, n}. Laufzeit (Mimik, Moment) nur in _gs. */
const GUEST_MAX = 2, GUEST_EVENING = 21, GUEST_MOMENT_MS = [28000, 55000], GUEST_FUN_MAX = 5;
const GUEST_SLOTS = [12, 68];
/* Register der gemeinsamen Momente: dur (s), mood/arms von Gast und Pixelmon, fx = was dazwischen gezeichnet wird, petAnim = Engine-Geste */
const GUEST_MOMENTS = {
  herz: { dur: 2.6, mood: 'happy', fx: 'hearts', petAnim: 'happy', say: ['hat dich lieb', 'kuschelt kurz'] },
  jubel: { dur: 2.0, mood: 'happy', arms: true, jump: true, fx: 'stars', petAnim: 'happy', say: ['jubelt mit', 'freut sich mit'] },
  abklatschen: { dur: 1.6, mood: 'surprised', arms: true, fx: 'clap', say: ['klatscht ab'] },
  kichern: { dur: 2.4, mood: 'happy', fx: 'notes', say: ['kichert', 'lacht mit'] },
  winken: { dur: 1.8, mood: 'happy', arms: true, fx: null, say: ['winkt'] },
};
const _gs = { next: 0, cur: null, face: {} };
function guestUntil(t = now()) { const d = new Date(t), e = new Date(t); e.setHours(GUEST_EVENING, 0, 0, 0); if (d.getHours() >= GUEST_EVENING - 2) e.setDate(e.getDate() + 1); return +e; }
function guestList() { if (!Array.isArray(S.guests)) S.guests = []; const t = now(); S.guests = S.guests.filter(g => g && g.until > t && (S.friends || []).some(f => f.id === g.id)); return S.guests; }
const guestFriend = g => (S.friends || []).find(f => f.id === g.id);
/* v3.365 (Andi): ältere Spielstände können Freunde mit einer Art haben, die es nicht mehr gibt → als aktuelle Art zeichnen */
const guestLine = l => (typeof LINES !== 'undefined' && LINES[l]) ? l : 'glut';
const guestIs = id => guestList().some(g => g.id === id);
function guestBlock() {   // Grund, warum gerade niemand eingeladen werden kann (oder '')
  const p = S.pet; if (!p || p.dead || p.stage === 0) return 'Erst wenn dein Pixelmon geschlüpft ist.';
  if (S.walk) return 'Dein Pixelmon ist gerade draußen. Freunde kommen nur ins Zimmer.';
  if (S.trip) return 'Dein Pixelmon ist gerade auf Reisen.';
  if (guestList().length >= GUEST_MAX) return `Höchstens ${GUEST_MAX} Freunde gleichzeitig.`;
  return '';
}
function guestInvite(id) {
  const f = (S.friends || []).find(x => x.id === id); if (!f || guestIs(id)) return false; const why = guestBlock(); if (why) { sfx('no'); toast(why); return false; }
  S.visitor = null; guestList().push({ id, until: guestUntil(), at: now() }); _gs.next = performance.now() + 6000; sfx('call');
  track('guest', { name: f.name }); save(); toast(`${esc(f.name)} kommt zu Besuch und bleibt bis heute Abend.`, 3200); return true;
}
function guestSend(id) { const f = (S.friends || []).find(x => x.id === id); S.guests = guestList().filter(g => g.id !== id); save(); if (f) toast(`${esc(f.name)} geht nach Hause. Bis bald!`, 2400); }
function guestsLeave(why) {
  const L = guestList(); if (!L.length) return 0; const names = L.map(g => (guestFriend(g) || {}).name).filter(Boolean);
  S.guests = []; _gs.cur = null; save();
  if (names.length) toast(`${names.map(esc).join(' und ')} ${names.length > 1 ? 'gehen' : 'geht'} nach Hause${why === 'port' ? ' – dein Pixelmon ist ja draußen' : ''}. Bis bald!`, 3200);
  return names.length;
}
/* Mimik/Gestik: je Gast ein ruhiger Wechsel, der nichts auslöst */
function guestFace(g, i, t) {
  const F = _gs.face[g.id] || (_gs.face[g.id] = { until: 0, mood: 'idle', arms: false, look: 0 });
  if (t > F.until) { const r = Math.random(); F.mood = r < .45 ? 'happy' : r < .75 ? 'idle' : r < .9 ? 'surprised' : 'sleep'; F.arms = Math.random() < .15; F.look = Math.random() < .5 ? 1 : 0; F.until = t + (F.mood === 'sleep' ? 260 : 1800 + Math.random() * 2600); }
  return F;
}
function guestMomentTick(t, n, st = _gs) {   // st: _gs (eingeladene Gäste) oder _vs (zufälliger Besuch, v3.365)
  const p = S.pet; if (st.cur && t > st.cur.end) st.cur = null; if (st.cur || !n) return;
  if (!st.next) st.next = t + rint(...GUEST_MOMENT_MS); if (t < st.next) return; st.next = t + rint(...GUEST_MOMENT_MS);
  if (!p || p.sleeping || p.lightOff || mode !== 'normal' || anim || document.hidden || (typeof pixelWorldPaused === 'function' && pixelWorldPaused())) return;
  const id = pick(Object.keys(GUEST_MOMENTS)), M = GUEST_MOMENTS[id], gi = rint(0, n - 1); st.cur = { id, gi, t0: t, end: t + M.dur * 1000 };
  if (M.petAnim) anim = { type: M.petAnim, t0: now() };
  const k = dkey(); if (!S.guestFun || S.guestFun.d !== k) S.guestFun = { d: k, n: 0 };
  if (S.guestFun.n < GUEST_FUN_MAX) { S.guestFun.n++; p.st.fun = clamp(p.st.fun + 2, 0, 100); }
  if (typeof sfx === 'function') sfx(id === 'abklatschen' ? 'pop' : 'sel');
}
function drawGuests(ctx, ox, oy, pg, headTop) {
  try {
    const L = guestList(); if (!L.length) return; const t = performance.now(), p = S.pet; if (S.walk || S.trip || !p) return;
    guestMomentTick(t, L.length); const C = _gs.cur, M = C ? GUEST_MOMENTS[C.id] : null, e = C ? (t - C.t0) / (C.end - C.t0) : 0;
    L.slice(0, GUEST_MAX).forEach((g, i) => {
      const f = guestFriend(g); if (!f) return; let x = GUEST_SLOTS[i]; if (Math.abs(x - ox) < 14) x = ox < 40 ? Math.min(72, ox + 22) : Math.max(8, ox - 22);
      const F = guestFace(g, i, t), inM = M && C.gi === i, mood = inM ? M.mood : F.mood, arms = inM ? !!M.arms : F.arms || (_gs.wave && _gs.wave.id === g.id && t < _gs.wave.end);
      const m = buildMonster(guestLine(f.line), Math.min(f.stage, 3), { mood, frame: FRAME, look: { col: f.col }, armsUp: arms, step: false, blink: mood === 'sleep' });
      const jump = inM && M.jump ? Math.round(Math.abs(Math.sin(e * Math.PI * 3)) * 4) : 0, by = GROUND - m.geo.bottom - jump - (FRAME % 16 < 8 ? 0 : 1);
      drawPet(ctx, m, x, by, {}, FRAME);
      if (inM && M.fx) guestFx(ctx, M.fx, x, by + m.geo.top, ox, headTop, e);
    });
  } catch (er) { logErr('guest:draw', er); }
}
function guestFx(ctx, fx, gx, gy, px, py, e) {
  const mx = Math.round((gx + px) / 2), my = Math.min(gy, py) - 4;
  if (fx === 'hearts') for (let i = 0; i < 3; i++) drawMiniHeart(ctx, mx - 6 + i * 5, my - Math.round(((e * 14) + i * 4) % 12));
  else if (fx === 'stars') for (let i = 0; i < 8; i++) { const a = i * .8 + e * 6; P(ctx, Math.round(mx + Math.cos(a) * (6 + e * 10)), Math.round(my + Math.sin(a) * 4), ['#ffe14f', '#ff5ca8', '#5ce1e6'][i % 3]); }
  else if (fx === 'clap') { if (e > .35 && e < .7) { const c = '#ffe14f'; P(ctx, mx, my, '#ffffff'); [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2]].forEach(([dx, dy]) => P(ctx, mx + dx, my + dy, c)); } }
  else if (fx === 'notes') for (let i = 0; i < 2; i++) { const nx = gx + 4 + i * 4, ny = gy - 3 - Math.round((e * 10 + i * 3) % 8); R(ctx, nx, ny, 1, 3, '#9b6bff'); R(ctx, nx - 1, ny + 2, 2, 1, '#9b6bff'); P(ctx, nx + 1, ny, '#9b6bff'); }
}
function guestTap(pt) {
  const L = guestList(); if (!L.length || pt.y < 30) return false; const ox = typeof petPos === 'function' ? petPos().x : 40;
  for (let i = 0; i < Math.min(L.length, GUEST_MAX); i++) { let x = GUEST_SLOTS[i]; if (Math.abs(x - ox) < 14) x = ox < 40 ? Math.min(72, ox + 22) : Math.max(8, ox - 22);
    if (Math.abs(pt.x - x) <= 8) { const f = guestFriend(L[i]); _gs.wave = { id: L[i].id, end: performance.now() + 1400 }; sfx('sel'); if (f) toast(`${esc(f.name)} winkt dir zu.`, 1600); return true; } }
  return false;
}
/* Freundebuch-Knopf je Freund (72-patches: friendsModal) */
function guestBtnHtml(f) {
  if (guestIs(f.id)) { const g = guestList().find(x => x.id === f.id); return `<span class="gstate">Zu Besuch bis ${new Date(g.until).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr</span><button type="button" class="btn sm gbtn" data-gsend="${f.id}">Nach Hause</button>`; }
  const why = guestBlock(); return `<button type="button" class="btn sm gbtn${why ? '' : ' pri'}" data-ginv="${f.id}"${why ? ` aria-disabled="true" title="${esc(why)}"` : ''}>Einladen</button>`;
}
function guestBind(body, re) {
  body.querySelectorAll('[data-ginv]').forEach(b => b.onclick = () => { if (guestInvite(b.dataset.ginv)) re(); });
  body.querySelectorAll('[data-gsend]').forEach(b => b.onclick = () => { guestSend(b.dataset.gsend); re(); });
}
FAQ.push(['Kann ich Freunde einladen?', `Ja. Im Freundebuch steht bei jedem Freund, den dein Pixelmon schon getroffen hat, „Einladen“. Er kommt ins Display und bleibt bis zum Abend, höchstens ${GUEST_MAX} gleichzeitig. Ab und zu haben die beiden einen kleinen gemeinsamen Moment. Geht dein Pixelmon durch den Magischen Port hinaus, gehen die Freunde nach Hause. Freunde sind nie traurig, wenn du keine Zeit hast.`]);

/* ================= v3.365 (Andi: „Besuche kommen zu oft und stehen nur wie ein Sticker da“) =================
   Zufälliger Besuch: höchstens einer alle VISIT_GAP Tage (am zweiten Tag zur Hälfte, ab dem dritten sicher möglich), dann pro Takt
   (15 s auf dem Pixel-Reiter) VISIT_CHANCE. Der Gast läuft von links herein, hat dieselbe Mimik wie eingeladene Freunde, reagiert auf
   die Laune des Pixelmons (tröstet, wenn es traurig, krank oder hungrig ist), gähnt abends, hat gemeinsame Momente (GUEST_MOMENTS)
   und läuft am Ende wieder hinaus, statt zu verschwinden. Antippen begrüßt ihn wie bisher (greetVisitor: Freundebuch + Geschenk). */
const VISIT_GAP = 2, VISIT_CHANCE = .015, VISIT_WALK = 1600, VISIT_X = 13;
const _vs = { next: 0, cur: null, face: {} };
function visitAllowed() {
  const k = dkey(), last = S.visitLast || ''; if (S.visitDay === k && (S.visitN || 0) >= 1) return false;
  if (!last) return true; const d = typeof daysBetween === 'function' ? daysBetween(new Date(last), new Date(k)) : 3;
  if (d >= VISIT_GAP + 1) return true; if (d === VISIT_GAP) return mnHashDay(k) % 2 === 0; return false;
}
const mnHashDay = k => [...String(k)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
function visitorX(v, t) {   // hereinlaufen, stehen, hinauslaufen (Anzeige-Koordinate im LCD)
  const tin = (now() - (v.t0 || 0)) / VISIT_WALK, tout = (v.until - now()) / VISIT_WALK;
  if (tin < 1) return Math.round(-10 + (VISIT_X + 10) * tin); if (tout < 1) return Math.round(-10 + (VISIT_X + 10) * Math.max(0, tout)); return VISIT_X;
}
function visitorDraw(ctx, ox, headTop) {
  const v = S.visitor; if (!v) return; const p = S.pet, t = performance.now();
  if (now() > v.until) { S.visitor = null; _vs.cur = null; return; }
  const x = visitorX(v, t), walking = x !== VISIT_X; let F = guestFace({ id: 'visit:' + v.name }, 0, t);
  const sad = p && (p.sick || (typeof needs === 'function' && needs(p).length >= 3) || p.st.fun < 25), late = new Date().getHours() >= 21;
  if (!walking) guestMomentTick(t, 1, _vs); const C = _vs.cur, M = C ? GUEST_MOMENTS[C.id] : null, e = C ? (t - C.t0) / (C.end - C.t0) : 0;
  let mood = M ? M.mood : sad ? (F.mood === 'happy' ? 'sad' : F.mood) : late && Math.random() < .002 ? 'sleep' : F.mood, arms = M ? !!M.arms : F.arms;
  if (walking) { mood = 'happy'; arms = false; }
  const m = buildMonster(guestLine(v.line), Math.min(v.stage, 3), { mood, frame: FRAME, look: { col: v.col }, step: walking && FRAME % 8 < 4, armsUp: arms, blink: mood === 'sleep' });
  const jump = M && M.jump ? Math.round(Math.abs(Math.sin(e * Math.PI * 3)) * 4) : 0, oy = GROUND - m.geo.bottom - jump - (walking && FRAME % 8 < 4 ? 1 : 0);
  drawPet(ctx, m, x, oy, {}, FRAME);
  if (M && M.fx) guestFx(ctx, M.fx, x, oy + m.geo.top, ox, headTop, e);
  else if (sad && !walking && FRAME % 24 < 12) drawMiniHeart(ctx, Math.round((x + ox) / 2), Math.min(oy + m.geo.top, headTop) - 4);   // tröstet
  else if (!walking && FRAME % 10 < 6 && !M) drawMiniHeart(ctx, x - 3, oy + m.geo.top - 6);
}
