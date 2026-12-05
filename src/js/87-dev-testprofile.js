/* ================= ENTWICKLER / TESTKONTO ================= */
let _devLiveT = 0;
function devLiveEnsure() { if (S.ui.tab !== 'pet') { S.ui.tab = 'pet'; renderNav(); renderView(); } }
function devLiveStart() { clearInterval(_devLiveT); _devLiveT = setInterval(() => { const c = $('#devlcd'); if (!c) return clearInterval(_devLiveT); const src = typeof lctx !== 'undefined' && lctx && lctx.canvas; if (!src) return; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 80, 64); x.drawImage(src, 0, 0, 80, 64); }, 90); }
function devNav(body) { const secs = [...body.querySelectorAll('.devsec h3')]; if (!secs.length || body.querySelector('.devnav')) return; const nav = document.createElement('div'); nav.className = 'devnav';
  secs.forEach((h, i) => { h.id = 'dvs' + i; const b = document.createElement('button'); b.textContent = '#' + h.textContent.replace(/\(.*?\)/g, '').replace(/&/g, ' und ').trim().toLowerCase().split(/\s+/).filter(Boolean).map(w => w === 'xp' ? 'XP' : w[0].toUpperCase() + w.slice(1)).join(''); b.onclick = () => { const sh = body.closest('.sheet'); const live = body.querySelector('.devlive'); sh.scrollTo({top: h.closest('.devsec').offsetTop - (live ? live.offsetHeight + 60 : 20), behavior: 'smooth'}); }; nav.appendChild(b); });
  const live = body.querySelector('.devlive'); live.after(nav); }
function devModal() {
  devLiveEnsure();
  const p = S.pet; const live = p && !p.dead && p.stage > 0; const k = dkey();
  const B = (id, t, cls = '') => `<button class="btn ${cls}" data-dv="${id}">${t}</button>`;
  const sec = (t, html) => `<div class="panel devsec"><h3>${t}</h3><div class="devgrid">${html}</div></div>`;
  const ANIMS = ['hop', 'wave', 'dance', 'yawn', 'look', 'stretch', 'sneeze', 'spinjump', 'grumble', 'rage', 'laugh', 'duck', 'happy', 'sparkle', 'eat', 'pet', 'quest', 'train', 'no', 'bday'];
  const info = p ? `${esc(p.name || 'Ei')} · Stufe ${p.stage}/10 · ${p.xp} XP${p.stage < 10 ? ' (nächste bei ' + STAGE_XP[p.stage + 1] + ')' : ''} · ${p.sleeping ? 'schläft' : 'wach'}${S.petPause ? ' · PAUSE' : ''}` : 'kein Pixelmonster';
  const X = devExtraSecs(B, sec);
  const body = openModal('Entwickler', `<div class="devlive"><canvas id="devlcd" width="80" height="64"></canvas><small>LIVE-DISPLAY · Animationen, Szenen & Sounds laufen hier, das Menü bleibt offen</small></div><p class="hint">Versteckter Testbereich (im Reiter Mehr 7× aufs Logo tippen schaltet ihn ein und aus). Status: <b>${info}</b></p>
   ${sec('TESTKONTEN (nur im Testprofil, überschreibt es)', DEV_PRESETS.map(x => `<button class="btn devpre" data-dv="pre:${x.id}"><b>${x.n}</b><small>${x.d}</small></button>`).join(''))}
   ${sec('KONTO & DATEN', B('test', 'Volles Testkonto laden (wie „Volles Konto“)', 'pri') + B('devcopy', 'Testprofil = Kopie meines echten Profils') + B('fill', 'Zufalls-Daten: letzte 90 Tage') + B('coins', '+1000 Münzen') + B('all', 'Alle Items freischalten') + B('backup', 'Backup jetzt erstellen'))}
   ${sec('ZEITREISE (TAGESWECHSEL)', `<p class="hint">${DEV_OFF ? `Aktuelle App-Zeit: <b>${new Date().toLocaleString('de-DE', {weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'})}</b> (${(DEV_OFF / 864e5).toFixed(1).replace('.', ',')} Tage voraus)` : 'Springt wirklich in die Zukunft: Die App startet neu und erlebt den Tageswechsel wie echt – danach zeigt ein Protokoll, was passiert ist.'}</p>` + B('tt1', '⏭ +1 Tag (gleiche Uhrzeit)') + B('ttdone', '⏭ Heute alles erledigen, dann +1 Tag') + B('ttmorn', '☀️ Morgen früh kurz nach dem Aufwachen') + B('tt3', '⏭ +3 Tage nichts gemacht') + B('ttmonth', '📅 Zum 1. des nächsten Monats') + (DEV_OFF ? B('ttreset', '↩ Zurück zur echten Zeit', 'pri') : ''))}
   ${X.jump}
   ${sec('MONSTER & XP', B('xp', '+300 XP') + B('next', 'Nächste Stufe') + B('max', 'Stufe 10 (Legende)') + B('needs', 'Bedürfnisse leeren + Häufchen') + B('fullst', 'Alle Bedürfnisse voll') + B('sick', 'Krank machen') + B('heal', 'Gesund machen') + B('die', 'Pixelmonster sterben lassen', 'bad'))}
   ${typeof devMonSec === 'function' ? devMonSec(B, sec) : ''}
   ${sec('EI', B('newegg', 'Neues Ei (5-Min-Timer)') + B('hatch', 'Ei sofort schlüpfen') + B('egg10', 'Ei: 10 Sek. bis Schlupf') + B('bdaytest', 'Geburtstag jetzt feiern') + B('morntest', 'Morgenruhe-Pop-up zeigen'))}
   ${X.quest}
   ${X.arena}
   ${X.trip}
   ${X.story}
   ${X.look}
   ${typeof rpcDevSec === 'function' ? rpcDevSec(B, sec) : ''}
   ${sec('ZEIT & SCHLAF', B('time', '3 Std. vorspulen') + B('day', 'Neuer Tag: Check-in + Truhe zurücksetzen') + B('sleepnow', 'Schlafenszeit jetzt starten') + B('sleepdef', 'Schlafrhythmus auf Standard') + B('elow', 'Energie 20 % (Wecken testen)') + B('ehigh', 'Energie 90 %') + B('pause', S.petPause ? 'Pixelmonster-Pause beenden' : 'Pixelmonster-Pause starten'))}
   ${sec('WETTER (TEST)', `<select id="dvwx" class="devsel"><option value="">Echtes Wetter</option>${Object.entries(WX).map(([k, v]) => `<option value="${k}" ${S.ui.wxForce === k ? 'selected' : ''}>${v.i} ${v.n}</option>`).join('')}</select>` + B('wxset', '▶ Wetter setzen'))}
   ${sec('ANIMATIONEN & SPASS', `<select id="dvanim" class="devsel">${ANIMS.map(a => `<option>${a}</option>`).join('')}</select>` + B('anim', '▶ Animation abspielen') + B('rage', 'Wutanfall (alt)') + B('disco', 'START: Disco') + B('bsodreset', 'Bluescreen-Easter-Egg wieder scharf') + `<select id="dvscene" class="devsel">${SCENES.map(s => `<option value="${s.id}">${s.st[0]}–${s.st[1]}${s.line ? ' ' + LINES[s.line].name : ''}: ${esc(s.n)}</option>`).join('')}</select>` + B('scene', '▶ Alltagsszene abspielen') + B('shake', 'Handy schütteln (Test)') + B('focus2', 'Lernen: Fokus 2 Min.') + B('focusend', 'Lernen: sofort fertig'))}
   ${sec('GERÄUSCHE', B('slab', '🎛️ Sound-Labor öffnen (alle Geräusche + selbst basteln)', 'pri') + [['eat', 'Essen'], ['drink', 'Trinken'], ['poop', 'Häufchen'], ['fly', 'Fliegen'], ['clean', 'Baden'], ['snore', 'Schnarchen'], ['wake', 'Aufwachen'], ['sneeze', 'Niesen'], ['cough', 'Husten'], ['purr', 'Schnurren'], ['giggle', 'Kichern'], ['shake', 'Schütteln'], ['step', 'Tapsen'], ['rain', 'Regen'], ['thunder', 'Donner']].map(([k, n]) => B('ps:' + k, '▶ ' + n)).join(''))}
   ${sec('GARTEN', B('gseed', '+5 von jedem Samen') + B('gwater', 'Alle Beete voll gießen') + B('gripe', 'Alles sofort erntereif') + B('gbeds', 'Alle 4 Beete freischalten'))}
   ${sec('SCHRITTE', B('st5', 'Heute +5000 Schritte') + B('stgoal', 'Heute Schrittziel erreichen') + B('st14', 'Schritte: 14 Tage zufällig') + B('stclr', 'Schritte löschen'))}
   ${sec('TAGEBUCH & ALLTAG', B('hard', S.hard[k] ? 'Schwerer Tag: AUS' : 'Schwerer Tag heute: AN') + B('diary', '+10 Tagebuch-Seiten (alte Tage)') + B('wins', '+5 kleine Siege'))}
   ${X.widget}
   ${sec('ERINNERUNGEN', B('notif', 'Test-Benachrichtigung in 10 Sek.') + B('tut', 'Einführungen zurücksetzen'))}
   ${sec('ENTWICKLER', '<p class="hint">Ein- und Ausschalten nur im Reiter <b>Mehr</b>: Feld „Entwicklermodus“ oder 7× aufs Logo.</p>')}`); devLiveStart(); devNav(body);
  readable(body);
  body.querySelectorAll('[data-dv]').forEach(b => b.onclick = () => {
    if (b.dataset.dv === 'slab') { soundLab(); return; } if (b.dataset.dv.startsWith('ps:')) { audio(); psnd(b.dataset.dv.slice(3), null, true); return; }
    if (/^tt/.test(b.dataset.dv)) { devTimeTravel(b.dataset.dv); return; }
    if (b.dataset.dv.startsWith('pre:')) { if (!inDevProfile()) return toast('Nur im Testprofil möglich.'); if (!b.dataset.sure) { b.dataset.sure = 1; b.querySelector('small').textContent = 'Testprofil wird überschrieben – nochmal tippen'; return; } devLoadPreset(b.dataset.dv.slice(4)); return; }
    if (typeof devMonAction === 'function' && devMonAction(b.dataset.dv)) return;
    if (b.dataset.dv.startsWith('rpc:') && typeof rpcDev === 'function') { rpcDev(b.dataset.dv.slice(4)); return; } /* v3.232 Retro-PC */
    if (typeof devExtra === 'function' && devExtra(b.dataset.dv, b)) return;
    if (b.dataset.dv === 'morntest') { _mornShown = false; morningCheck(true); return; }
    if (b.dataset.dv === 'wxset') { S.ui.wxForce = $('#dvwx').value || null; _wxLastKind = null; save(); devLiveEnsure(); wxReact(); toast(S.ui.wxForce ? `Test-Wetter: ${WX[S.ui.wxForce].i} ${WX[S.ui.wxForce].n}` : 'Echtes Wetter aktiv.'); return; }
    if (b.dataset.dv === 'bdaytest') { const p = S.pet; if (!p || p.stage === 0) return toast('Erst schlüpfen lassen!'); S.ui.forceBday = true; devLiveEnsure(); anim = {type: 'bday', t0: now()}; sfx('evolve'); toast(`<b>ALLES GUTE!</b> (Test) ${esc(p.name)} ist ${petAge(p)} Tage alt.`, 4000); setTimeout(() => { S.ui.forceBday = false; }, 15000); return; }
    const p = S.pet; const a = b.dataset.dv; const live = p && !p.dead && p.stage > 0; let msg = 'Erledigt.', close = false;
    const sure = t => { if (b.dataset.sure) return true; b.dataset.sure = 1; b.textContent = t; return false; };
    if (a === 'devcopy') { if (!sure('Testprofil überschreiben? Nochmal tippen')) return; devCopyMain(); return; }
    if (a === 'test') { if (!inDevProfile()) return toast('Nur im Testprofil möglich.'); if (!sure('Testprofil überschreiben? Nochmal tippen')) return; S = buildTestAccount(); devFill90(); devExtras(); _savedEv = -1; _savedPh = ''; saveNow(); closeModal(); boot(); toast('Testkonto geladen!'); return; }
    if (a === 'fill') { if (!sure('Füllt nur leere Tage auf – nochmal tippen')) return; const n = devFill90() + devExtras(); msg = `${n} Einträge für 90 Tage erzeugt.`; }
    if (a === 'backup') { if (isNativeApp()) autoBackup(true); else shareBackup(); return; }
    if (a === 'wsync') { _wLast = ''; widgetSync(true); widgetPending(); msg = pwPlugin() ? 'Widget aktualisiert.' : 'Widget gibt es nur in der Handy-App.'; }
    if (a === 'coins') addCoins(1000); if (a === 'all') ITEMS.forEach(i => { if (!CONSUMABLE(i.type)) S.owned[i.id] = true; else S.inv[i.id] = (S.inv[i.id] || 0) + 3; });
    if (['xp', 'next', 'max', 'needs', 'fullst', 'sick', 'heal', 'die', 'elow', 'ehigh', 'anim', 'rage'].includes(a) && !live) return toast('Dafür braucht es ein geschlüpftes Pixelmonster.');
    if (a === 'xp') gainXP(300);
    if (a === 'next') { if (p.stage >= 10) return toast('Schon Legende!'); p.xp = Math.max(p.xp, STAGE_XP[p.stage + 1]); while (p.stage < 10 && p.xp >= STAGE_XP[p.stage + 1]) evolve(p); }
    if (a === 'max') { p.xp = Math.max(p.xp, STAGE_XP[10]); while (p.stage < 10 && p.xp >= STAGE_XP[p.stage + 1]) evolve(p); }
    if (a === 'needs') { Object.assign(p.st, {hunger: 10, fun: 10, hygiene: 20, energy: 15}); addPoop(p); addPoop(p); refreshDirt(p); }
    if (a === 'fullst') { Object.assign(p.st, {hunger: 100, fun: 100, hygiene: 100, energy: 100, health: 100}); p.poops = []; p.sick = false; refreshDirt(p); }
    if (a === 'sick') p.sick = true; if (a === 'heal') { p.sick = false; p.st.health = 100; }
    if (a === 'die') { if (!sure('Wirklich sterben lassen?')) return; die(p, 'Test'); }
    if (a === 'newegg') { if (!sure('Aktuelles Pixelmonster ins Hotel – nochmal tippen')) return; if (live) S.hotel.push(p); const e = newPet(pick(Object.keys(LINES))); e.gen = S.gen; S.pet = e; S.ui.tab = 'pet'; msg = 'Neues Ei gelegt.'; }
    if (a === 'hatch') { if (p && p.stage === 0) { p.hatchAt = now(); hatch(); } else return toast('Gerade ist kein Ei da.'); }
    if (a === 'egg10') { if (p && p.stage === 0) p.hatchAt = now() + 10000; else return toast('Gerade ist kein Ei da.'); }
    if (a === 'time' && p) { p.lastTick -= 3 * 36e5; simulate(); }
    if (a === 'day') { delete S.checkin[k]; S.chestDay = ''; S.checkinSkip = ''; msg = 'Check-in und Truhe sind wieder offen.'; }
    if (a === 'sleepnow') { const s = sleepCfg(); const d = new Date(); const m = d.getHours() * 60 + d.getMinutes(); s.bedM = (m + 1439) % 1440; s.wakeM = (m + 120) % 1440; s.weBedM = s.bedM; s.weWakeM = s.wakeM; if (p) p.awakeUntil = 0; simulate(); msg = 'Schlafenszeit läuft jetzt 2 Std. (Einstellungen → Schlaf & Tagesbeginn zum Zurückstellen).'; }
    if (a === 'sleepdef') { Object.assign(S.settings, {bedM: 1320, wakeM: 420, weBedM: 1380, weWakeM: 510}); if (p) p.awakeUntil = 0; simulate(); }
    if (a === 'elow') p.st.energy = 20; if (a === 'ehigh') p.st.energy = 90;
    if (a === 'pause') togglePetPause();
    if (a === 'anim') { devLiveEnsure(); anim = {type: $('#dvanim').value, t0: now()}; return; }
    if (a === 'rage' || a === 'disco') { devLiveEnsure(); setTimeout(() => { const el = document.querySelector(`[data-ss="${a === 'rage' ? 'select' : 'start'}"]`); if (el) el.click(); else if (a === 'disco') discoNext(); else anim = {type: 'rage', t0: now(), idle: true}; }, 150); return; }
    if (a === 'scene') { const id = $('#dvscene').value; devLiveEnsure(); setTimeout(() => { anim = null; if (SCENE[id].bday) S.ui.forceBday = true; startScene(id, true); setTimeout(() => { S.ui.forceBday = false; }, 9000); }, 200); return; }
    if (a === 'shake') { devLiveEnsure(); setTimeout(() => { _shk.cool = 0; triggerShake('dev'); }, 200); return; }
    if (a === 'focus2') { if (!live) return toast('Dafür braucht es ein geschlüpftes Pixelmonster.'); S.focus = {start: now(), dur: 2}; devLiveEnsure(); msg = 'Pixelmonster lernt jetzt 2 Minuten.'; }
    if (a === 'focusend') { if (!S.focus) return toast('Gerade läuft kein Fokus.'); S.focus.start = now() - S.focus.dur * 6e4 - 1000; save(); closeModal(); checkFocus(); return; }
    if (a === 'bsodreset') { if (p) p.bsodDone = false; msg = 'Bluescreen kann wieder auftauchen (erste 30 Min. nach Schlupf).'; }
    const G = ['gseed', 'gwater', 'gripe', 'gbeds'].includes(a) ? gardenState() : null;
    if (a === 'gseed') Object.keys(PLANTS).forEach(id => G.seeds[id] = (G.seeds[id] || 0) + 5);
    if (a === 'gwater') G.beds.forEach(x => { if (x) { x.water = PLANTS[x.seed].water; x.last = now(); } });
    if (a === 'gripe') G.beds.forEach(x => { if (x) { x.water = PLANTS[x.seed].water; x.planted = now() - PLANTS[x.seed].days * 864e5 - 1000; x.last = now(); } });
    if (a === 'gbeds') G.open = G.beds.length;
    if (a.startsWith('st')) { stepsCfg(); }
    if (a === 'st5') { S.steps[k] = (S.steps[k] || 0) + 5000; checkStepGoal(); }
    if (a === 'stgoal') { S.steps[k] = Math.max(S.steps[k] || 0, stepsCfg().goal); checkStepGoal(); }
    if (a === 'st14') for (let i = 1; i <= 14; i++) S.steps[kAdd(k, -i)] = rint(2500, 13000);
    if (a === 'stclr') S.steps = {};
    if (a === 'hard') { if (S.hard[k]) delete S.hard[k]; else { S.hard[k] = true; track('hard'); } }
    if (a === 'diary') msg = devDiary(10) + ' Tagebuch-Seiten erzeugt.';
    if (a === 'wins') for (let i = 0; i < 5; i++) { const d = kAdd(k, -rint(0, 20)); S.wins.push({d, t: pick(['Wäsche gewaschen', 'Arzt angerufen', 'Keller aufgeräumt', 'Früh aufgestanden', 'Rechnung bezahlt']), ts: fromKey(d).getTime() + 18 * 36e5}); }
    if (a === 'notif') { const ln = LN(); if (ln) { ln.schedule({notifications: [{id: 99001, title: 'Pixel You Test', body: 'Benachrichtigungen funktionieren! 🎉', schedule: {at: new Date(Date.now() + 10000)}}]}).catch(e => toast('Fehler: ' + e.message)); msg = 'Kommt in 10 Sek. – App ruhig schließen.'; } else if (window.Notification) { Notification.requestPermission().then(r => { if (r === 'granted') setTimeout(() => new Notification('Pixel You Test', {body: 'Benachrichtigungen funktionieren!'}), 10000); }); msg = 'Browser-Test in 10 Sek.'; } else msg = 'Keine Benachrichtigungen verfügbar.'; }
    if (a === 'tut') S.tut = {};
    _qeCache = {n: -1, list: []}; save(); if (close) closeModal(); renderTop(); renderNav(); renderView(); updateStepChip && updateStepChip(); toast(msg); if (!close && $('#mod') && modalTitle === 'Entwickler') devModal();
  });
}
function devDiary(n) {
  if (!Array.isArray(S.diary)) S.diary = []; const k = dkey(); let c = 0;
  const T = ['Heute war richtig produktiv, alle wichtigen Quests erledigt.', 'Lange gezockt mit den Jungs – hat gutgetan.', 'Etwas müde, aber der Spaziergang hat geholfen.', 'Neue Idee für ein Projekt gehabt!', 'Stressiger Arbeitstag, abends Ruhe gefunden.', 'Sport gemacht und danach super geschlafen.', 'Mein Pixelmonster hat heute nur gegessen und gelacht.', 'Wenig geschafft, aber das ist okay.'];
  for (let i = 0; i < n; i++) { const d = kAdd(k, -rint(1, 60)); S.diary.push({id: uid(), ti: Math.random() < .5 ? pick(['Ein guter Tag', 'Puh!', 'Endlich Wochenende', 'Kleine Siege', 'Regentag', 'Neue Idee']) : '', pp: typeof DIARY_PAPERS !== 'undefined' ? pick(DIARY_PAPERS)[0] : 'linie', st: typeof DIARY_STICKERS !== 'undefined' && Math.random() < .6 ? [pick(DIARY_STICKERS)] : [], t: fromKey(d).getTime() + rint(18, 22) * 36e5, d, m: rint(0, 4), e: pick(['low', 'normal', 'high']), text: pick(T), tags: [pick(['Arbeit', 'Freunde', 'Sport', 'Gaming', 'Familie'])], grat: Math.random() < .5 ? ['Kaffee', 'Sonne'] : [], kind: 'page'}); c++; }
  S.diary.sort((a, b) => b.t - a.t); return c;
}
function devExtras() {
  // Daten für die neueren Funktionen: Schritte, schwere Tage, Mini-Quests, Tagebuch, Garten
  const k = dkey(); let n = 0; stepsCfg(); const ML = allMini();
  for (let i = 90; i >= 1; i--) {
    const d = kAdd(k, -i);
    if (S.steps[d] == null && Math.random() < .85) { S.steps[d] = rint(1500, 14000); n++; }
    if (Math.random() < .1 && !S.hard[d]) { S.hard[d] = true; n++; if (ML.length) { S.mini[d] = ML.slice(0, rint(1, Math.min(3, ML.length))).map(m => m.id); n++; } }
  }
  n += devDiary(12);
  const G = gardenState(); if (!G.beds.some(Boolean)) { const ids = Object.keys(PLANTS); G.beds[0] = {seed: ids[0], planted: now() - 2 * 864e5, water: 2, last: now()}; G.beds[1] = {seed: ids[1] || ids[0], planted: now() - 864e5, water: 1, last: now()}; n += 2; }
  return n;
}
function devFill90() {
  // Erzeugt zufällige, aber realistische Einträge für die letzten 90 Tage. Vorhandene Tage bleiben unangetastet.
  const today = dkey(); let n = 0; const p = S.pet;
  if (!S.habits.some(h => h.type !== 'once')) [['fit', 0], ['health', 0], ['food', 0], ['mind', 0], ['learn', 0], ['home', 0]].forEach(([c, i]) => { const pr = PRESETS[c][i]; S.habits.push({id: uid(), name: pr.t, cat: c, type: pr.type || 'check', rank: pr.r, mini: pr.mini || '', target: pr.target || 0, unit: pr.unit || '', step: pr.step || 1, days: pr.days || [], due: '', checklist: [], created: now() - 91 * 864e5, log: {}, rew: {}}); });
  const evAt = (d, k, data) => { const t = fromKey(d).getTime() + rint(7, 22) * 36e5 + rint(0, 59) * 6e4; S.events.push(Object.assign({t, d, k, fake: 1}, data)); n++; };
  const habitFoes = S.foes.filter(f => !f.addict && !f.defeated);
  for (let i = 90; i >= 1; i--) {
    const d = kAdd(today, -i); const low = Math.random() < 0.15; const wd = fromKey(d).getDay(); const zeal = wd === 0 || wd === 6 ? 0.55 : 0.72;
    if (!S.checkin[d] && Math.random() < 0.8) { S.checkin[d] = {energy: low ? 'low' : pick(['normal', 'normal', 'high'])}; n++; }
    if (!S.moods[d] && Math.random() < 0.75) { S.moods[d] = {m: low ? rint(2, 4) : rint(0, 2), note: Math.random() < 0.15 ? pick(['Guter Tag!', 'Viel Arbeit.', 'Mit Freunden gezockt.', 'Müde, aber okay.', 'Sport war super.']) : ''}; n++; }
    S.habits.forEach(h => {
      if (h.type === 'once' || (h.log || {})[d]) return; if (h.days && h.days.length && !h.days.includes(wd)) return;
      if (Math.random() >= (low ? 0.45 : zeal)) return;
      const r = RANKS[h.rank] || RANKS.C; h.log = h.log || {}; h.rew = h.rew || {}; h.log[d] = h.type === 'count' ? (h.target || rint(1, 4)) : 1; h.rew[d] = {xp: r.xp, coins: r.c, n: 1};
      if (p && p.traits && p.traits[h.cat] !== undefined) p.traits[h.cat] += r.xp; S.stats.totalDone++; S.stats.coinsEarned += r.c;
      evAt(d, 'quest', {hid: h.id, name: h.name, cat: h.cat, rank: h.rank, xp: r.xp, coins: r.c, low: low ? 1 : 0});
    });
    for (let j = 0, m = rint(1, 4); j < m; j++) { const k = pick(['feed', 'feed', 'pet', 'clean', 'poop', 'toy']); evAt(d, k, {}); if (k === 'feed') S.stats.feeds++; if (k === 'clean') S.stats.cleans++; if (k === 'poop') S.stats.poops++; }
    if (Math.random() < 0.3) { evAt(d, 'game', {name: pick(['Pixel-Regen', 'Stick Bridge', 'Pixel-Snake']), score: rint(3, 30), coins: rint(10, 50)}); S.stats.games++; }
    habitFoes.forEach(f => { if (Math.random() < 0.55) { evAt(d, 'resist', {foe: f.name}); S.stats.resists++; } else if (Math.random() < 0.15) { evAt(d, 'relapse', {foe: f.name}); S.stats.relapses++; } });
    if (Math.random() < 0.08) { S.wins.push({d, t: pick(['Wäsche gewaschen', 'Arzt angerufen', 'Keller aufgeräumt', 'Früh aufgestanden']), ts: fromKey(d).getTime() + 18 * 36e5}); n++; }
  }
  S.events.sort((a, b) => a.t - b.t); _qeCache = {n: -1, list: []}; return n;
}
function buildTestAccount() {
  const T = defaultState(); const today = dkey(); const old = S; S = T; // track() schreibt in S
  T.onboard = true; T.coins = 2500; T.dev = true; T.tut = {pet: true, quests: true, arena: true, shop: true, more: true}; T.settings.notif.asked = true;
  const picks = [['fit', 0], ['fit', 5], ['health', 0], ['food', 0], ['food', 1], ['mind', 0], ['crea', 0], ['learn', 0], ['learn', 1], ['money', 0], ['social', 0], ['home', 0], ['home', 3]];
  picks.forEach(([c, i]) => { const pr = PRESETS[c][i]; T.habits.push({id: uid(), name: pr.t, cat: c, type: pr.type || 'check', rank: pr.r, mini: pr.mini || '', target: pr.target || 0, unit: pr.unit || '', step: pr.step || 1, days: pr.days || [], due: '', checklist: [], created: now() - 60 * 864e5, log: {}, rew: {}}); });
  T.habits.push({id: uid(), name: 'Steuererklärung', cat: 'money', type: 'once', rank: 'A', mini: 'Belege sammeln', due: kAdd(today, 5), checklist: [{t: 'Belege sammeln', done: true}, {t: 'Formular ausfüllen', done: false}, {t: 'Abschicken', done: false}], created: now(), log: {}});
  const p = newPet('glut'); p.name = 'Funki'; p.stage = 1; p.born = now() - 58 * 864e5; p.lastTick = now(); T.pet = p; S.pet = p;
  const evAt = (d, k, data) => { const h = rint(7, 22); const t = fromKey(d).getTime() + h * 36e5 + rint(0, 59) * 6e4; T.events.push(Object.assign({t, d, k}, data)); };
  for (let i = 58; i >= 1; i--) {
    const d = kAdd(today, -i); const lowDay = Math.random() < 0.15; if (Math.random() < 0.8) T.checkin[d] = {energy: lowDay ? 'low' : pick(['normal', 'normal', 'high'])};
    if (Math.random() < 0.7) { const m = rint(0, 4); T.moods[d] = {m: lowDay ? rint(2, 4) : rint(0, 2), note: Math.random() < 0.2 ? pick(['Guter Tag!', 'Viel Arbeit.', 'Mit Freunden gezockt.', 'Müde, aber okay.']) : ''}; void m; }
    T.habits.forEach(h => { if (h.type === 'once') return; const sch = !h.days || !h.days.length || h.days.includes(fromKey(d).getDay()); if (!sch) return; if (Math.random() < (lowDay ? 0.45 : 0.72)) { const r = RANKS[h.rank]; if (h.type === 'count') h.log[d] = h.target || rint(1, 4); else h.log[d] = 1; p.xp += r.xp; p.traits[h.cat] += r.xp; T.stats.totalDone++; T.stats.coinsEarned += r.c; h.rew[d] = {xp: r.xp, coins: r.c, n: 1}; evAt(d, 'quest', {hid: h.id, name: h.name, cat: h.cat, rank: h.rank, xp: r.xp, coins: r.c, low: lowDay ? 1 : 0}); } });
    for (let j = 0; j < rint(1, 4); j++) evAt(d, pick(['feed', 'feed', 'pet', 'clean', 'poop', 'toy']), {});
    if (Math.random() < 0.3) evAt(d, 'game', {name: 'Pixel-Regen', score: rint(5, 30), coins: rint(10, 50)});
    if (Math.random() < 0.5) { const a = +(rnd(3, 60)).toFixed(2); const c = pick(['Lebensmittel', 'Freizeit & Gaming', 'Transport', 'Sonstiges']); T.money.push({id: uid(), d, a, t: 'out', c, n: pick(['Rewe', 'Tanken', 'Steam', 'Döner', '']) }); }
    if (Math.random() < 0.08) T.wins.push({d, t: pick(['Wäsche gewaschen', 'Arzt angerufen', 'Keller aufgeräumt', 'Früh aufgestanden']), ts: fromKey(d).getTime() + 18 * 36e5});
  }
  T.events.sort((a, b) => a.t - b.t);
  T.money.push({id: uid(), d: kAdd(today, -20), a: 2400, t: 'in', c: 'Lohn / Gehalt', n: 'Gehalt'});
  T.fixed = [{id: uid(), n: 'Miete', a: 650, t: 'out', c: 'Wohnen & Miete'}, {id: uid(), n: 'Handy', a: 25, t: 'out', c: 'Handy & Internet'}, {id: uid(), n: 'Gehalt', a: 2400, t: 'in', c: 'Lohn / Gehalt'}];
  T.budgets = {'Lebensmittel': 300, 'Freizeit & Gaming': 120}; T.goals = [{id: uid(), n: 'Neue Grafikkarte', t: 600, s: 240}, {id: uid(), n: 'Urlaub', t: 1500, s: 900}];
  p.xp = 2300; while (p.stage < 10 && p.xp >= STAGE_XP[p.stage + 1]) p.stage++; T.stats.maxStage = p.stage; T.stats.hatched = 2; p.weight = baseWeight(p.stage); p.bond = 130; p.st = {hunger: 55, fun: 70, hygiene: 60, energy: 80, health: 90, discipline: 60};
  p.look = {col: null, eye: '#36157a', pat: 'stars', blush: true};
  ['partyhut', 'sonnenbrille', 'schal', 'umhang', 'holzschwert', 'aura_sterne', 'krone', 'katzenohren', 'kopfhoerer', 'monokel', 'jetpack', 'gitarre', 'regenbogenschal', 'bg_dojo', 'bg_polar', 'bg_stadt', 'bg_weltall', 'sh_mint', 'sh_clear', 'lcd_pastell', 'schlauch', 'spuelung', 'farbeimer', 'ball', 'teddy', 'konsole'].forEach(id => T.owned[id] = true);
  p.equip = {head: 'katzenohren', face: 'sonnenbrille', neck: 'regenbogenschal', back: 'umhang', hold: 'holzschwert', aura: 'aura_sterne'};
  T.inv = {apfel: 3, pizza: 2, power: 2, medizin: 1, kryo: 1, phoenix: 1, xptrank: 1};
  T.foes = [
    {id: uid(), fid: 'smoke', name: 'Rauch-Dämon', look: 'smoke', addict: true, d: 'Rauchen aufhören', unit: 'Zigaretten', perDay: 15, cost: 8, runStart: kAdd(today, -18), credited: today, cleanPast: 21, tier: 1, slips: [{d: kAdd(today, -18), note: 'Party'}], bestRun: 21, created: now()},
    {id: uid(), fid: 'couch', name: 'Couch-Troll', look: 'couch', addict: false, cat: 'fit', maxHp: 150, hp: 62, lvl: 1, defeated: false, lastHit: kAdd(today, -1), created: now(), d: 'Weniger rumliegen'},
    {id: uid(), fid: 'phone', name: 'Doomscroll-Dämon', look: 'phone', addict: false, cat: 'mind', maxHp: 150, hp: 0, lvl: 1, defeated: true, wonAt: kAdd(today, -6), lastHit: '', created: now(), d: 'Weniger am Handy hängen'},
  ];
  T.trophies = [{name: 'Rauch-Dämon (7 Tage)', d: kAdd(today, -32)}, {name: 'Doomscroll-Dämon', d: kAdd(today, -6)}];
  T.stats = Object.assign(T.stats, {feeds: 64, cleans: 31, poops: 58, games: 14, bestCatch: 27, bestBridge: 3, focusMin: 125, bosses: 2, resists: 23, relapses: 4, cravings: 6, bought: 26, bestStreak: 12, deaths: 1, comebacks: 1, rewards: 2});
  const ghost = newPet('welle'); Object.assign(ghost, {name: 'Blubbi', stage: 4, xp: 300, dead: true, cause: 'Hunger', died: now() - 62 * 864e5, born: now() - 80 * 864e5}); T.graves.push(ghost);
  const guest = newPet('spross'); Object.assign(guest, {name: 'Moosi', stage: 3, xp: 150, born: now() - 20 * 864e5}); T.hotel.push(guest);
  T.gen = 2; p.gen = 2; T.chestDay = ''; p.bdayY = petYears(p);
  T.owned.d_regal = T.owned.d_lichterkette = T.owned.d_aquarium = T.owned.d_katzenbaum = T.owned.d_uhr = true; T.deco = {wand: 'd_regal', boden: 'd_katzenbaum', decke: 'd_lichterkette'};
  T.friends = [{id: uid(), name: 'Mochi', line: 'welle', stage: 4, col: '#ff8fc7', met: kAdd(today, -30), visits: 4}, {id: uid(), name: 'Bolt', line: 'funke', stage: 6, col: null, met: kAdd(today, -12), visits: 2}, {id: uid(), name: 'Nori', line: 'spross', stage: 3, col: '#c06bff', met: kAdd(today, -3), visits: 1}];
  T.stats.trips = 5; T.stats.cooked = 3; T.stats.bdays = 1; T.inv.k_eintopf = 1;
  S = old; return T;
}

/* ===== v3.209: Mehrere Testkonten mit unterschiedlichen Datenständen (nur im Testprofil) ===== */
const DEV_PRESETS = [
  { id: 'neu', n: '🥚 Ganz neu', d: 'Leerer Spielstand – Start-Einführung und Ei von vorn' },
  { id: 'start', n: '🐣 Erste Tage', d: 'Frisch geschlüpft, 3 Quests, 2 Tage Verlauf, alle Einführungen offen' },
  { id: 'leer', n: '📭 Leere Bereiche', d: 'Pixelmonster Stufe 4, aber keine Quests, Gegner, Tagebuch, Fotos – für Leer-Zustände' },
  { id: 'voll', n: '📚 Volles Konto', d: '58 + 90 Tage Verlauf, Gegner, Garten, Geld, Freunde (bisheriges Testkonto)' },
  { id: 'krise', n: '🚑 Krise', d: 'Krank, Häufchen, Bedürfnisse leer, Update verschlafen (Virus + Wurm), volle Gegner, kaum Münzen' },
  { id: 'profi', n: '👑 Legende', d: 'Stufe 10, alles freigeschaltet, alle Updates, viele Erfolge, 30 Tagebuchseiten' }
];
function devPresetState(id) {
  const k = dkey(), seen = { pet: true, quests: true, arena: true, shop: true, more: true };
  if (id === 'neu') { const T = defaultState(); T.dev = true; return T; }
  if (id === 'start' || id === 'leer') {
    const T = defaultState(), old = S; S = T; T.dev = true; T.onboard = true; T.settings.notif.asked = true;
    const p = newPet(id === 'start' ? 'glut' : 'welle'); p.name = id === 'start' ? 'Krümel' : 'Pixi'; p.born = now() - (id === 'start' ? 2 : 12) * 864e5; p.lastTick = now();
    if (id === 'start') { p.stage = 1; p.xp = 20; T.coins = 60; [['fit', 0], ['food', 0], ['learn', 0]].forEach(([c, i]) => { const pr = PRESETS[c][i]; T.habits.push({ id: uid(), name: pr.t, cat: c, type: pr.type || 'check', rank: pr.r, mini: pr.mini || '', target: pr.target || 0, unit: pr.unit || '', step: pr.step || 1, days: pr.days || [], due: '', checklist: [], log: {}, created: kAdd(k, -2) }); }); T.tut = {}; }
    else { p.stage = 4; p.xp = STAGE_XP[4]; T.coins = 300; T.tut = seen; T.profile = { name: 'Test', bday: '', since: k }; }
    p.weight = baseWeight(p.stage); T.pet = p; T.stats.hatched = 1; T.stats.maxStage = p.stage; S = old; return T;
  }
  const old = S; S = buildTestAccount(); devFill90(); devExtras(); const T = S; S = old; T.dev = true; T.profile = T.profile || { name: 'Test', bday: '', since: k };
  if (id === 'krise') { const p = T.pet; p.sick = true; Object.assign(p.st, { hunger: 8, fun: 12, hygiene: 10, energy: 14, health: 35 }); p.poops = [{ x: 22, t: now() }, { x: 58, t: now() }, { x: 40, t: now() }]; T.coins = 5;
    T.foes.forEach(f => { if (!f.addict) { f.hp = f.maxHp; f.defeated = false; } }); T.fw = { ver: 1, due: 2, dueAt: now() - 4 * 864e5, code: 3, blank: false, ready: 0, virusSince: now() - 864e5, said: {}, wormN: 0 }; }
  if (id === 'profi') { const p = T.pet; p.xp = STAGE_XP[10]; p.stage = 10; p.weight = baseWeight(10); T.stats.maxStage = 10; T.coins = 99999;
    ITEMS.forEach(i => { if (!CONSUMABLE(i.type)) T.owned[i.id] = true; else T.inv[i.id] = (T.inv[i.id] || 0) + 3; }); T.fw = { ver: 5, due: 0, dueAt: 0, code: 0, blank: false, ready: 0, virusSince: 0, said: {}, wormN: 0 };
    Object.assign(T.stats, { walks: 12, golf: 3, ropes: 11, zaps: 4, cleaned: 2, raBoom: 1, zettel: 1 }); }
  return T;
}
function devLoadPreset(id) {
  try { const T = devPresetState(id); S = T; if (id === 'profi') { devDiary(30); try { checkAch(); } catch (e) { logErr('87:ach', e); } }
    S.dev = true; _savedEv = -1; _savedPh = ''; saveNow(); closeModal(); boot(); toast('Testkonto geladen: <b>' + (DEV_PRESETS.find(x => x.id === id) || {}).n + '</b>', 3500); track('dev_preset', { id }); }
  catch (e) { logErr('87:preset:' + id, e); toast('Testkonto konnte nicht geladen werden.'); }
}

