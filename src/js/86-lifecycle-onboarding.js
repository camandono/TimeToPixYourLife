/* ================= LEBENSZYKLUS & ONBOARDING ================= */
function buryAndNewEgg() { const p = S.pet; S.graves.push(p); S.gen++; S.pet = null; save(); eggModal(); }
/* v3.349 (Andi, H3): Ei-Auswahl ohne Scrollen – kleine Kacheln (Ei + erwachsene Form + Name), Antippen wählt aus,
   darunter eine Zeile mit Element und Beschreibung, dann „Dieses Ei nehmen“. Vorher: 13 große Karten mit langen Texten. */
function eggModal(first) { first = !!first && !S.onboard && !S.habits.length && !(S.foes || []).length;
  let cur = null; const ids = Object.keys(LINES);
  const body = openModal(first ? 'Wähle dein Ei' : 'Ein neues Ei', `<p class="obintro">${first ? 'Jedes Ei enthält ein anderes Pixelmonster mit eigenem Element. Farbe, Augen und Muster passt du später an.' : 'Ein neuer Anfang. Welches Ei soll es sein?'}</p>
    <div class="eggpick2">${ids.map(id => `<button type="button" data-egg="${id}" aria-pressed="false"><span class="egi">${icMon(id, 0, false, 30)}${icMon(id, 6, false, 40)}</span><b>${esc(LINES[id].name)}</b></button>`).join('')}<button type="button" data-egg="random" aria-pressed="false"><span class="egi">${ic('help', ['#ffcf3f'], 34)}</span><b>Überraschung</b></button></div>
    <div class="eggdesc" id="eggdesc" aria-live="polite"><span class="muted">Tippe ein Ei an.</span></div>
    <button class="btn pri bigbtn" id="eggok" disabled>Ei auswählen</button>`);
  body.closest('.sheet').classList.add('obsheet');
  body.querySelectorAll('[data-egg]').forEach(b => b.onclick = () => { cur = b.dataset.egg; sfx('sel');
    body.querySelectorAll('[data-egg]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    const L = LINES[cur]; $('#eggdesc', body).innerHTML = cur === 'random' ? '<b>Überraschung</b> · ein zufälliges Ei – du erfährst es beim Schlüpfen.' : `<b>${esc(L.name)}</b> · ${esc(L.elem)} – ${esc(L.desc)}`;
    const ok = $('#eggok', body); ok.disabled = false; ok.textContent = cur === 'random' ? 'Überraschungs-Ei nehmen' : `${L.name}-Ei nehmen`; });
  $('#eggok', body).onclick = () => { if (!cur) return; let l = cur; if (l === 'random') l = pick(ids); S.pet = newPet(l); S.pet.gen = S.gen; if (!S.onboard && !S.chestDay) S.chestDay = dkey(); S.onboard = true; track('egg', {line: l}); sfx('hatch'); closeModal(); S.ui.tab = 'pet'; save(); renderTop(); renderView(); obNext('egg'); };   /* v3.275: weiter mit dem Profil (feste Reihenfolge, 40-ui-helpers.js) */
}
/* v3.274: Mehrfachauswahl wirklich nutzbar – ausgewählte Karten werden der Reihe nach angelegt (Warteschlange _sfQueue):
   „Weiter“ öffnet das Formular für die erste Auswahl; addFoeModal kehrt danach (Speichern oder „Zurück“) hierher zurück und
   das nächste Formular folgt. Sind alle abgearbeitet, erscheint die Übersicht mit „Fertig – weiter“.
   v3.275: Schließen (Knopf oder X) führt im Erststart zum nächsten Schritt (Erinnerungen) statt das Fenster neu zu öffnen. */
/* v3.282 (Andi): keine Mehrfachauswahl – ein Tipp auf eine Karte öffnet direkt das Anlegen, danach zurück zu dieser Liste */
function starterFoes() {
  const added = S.foes;
  const body = openModal('Gegner (optional)', `<p>Gibt es schlechte Gewohnheiten, die du besiegen willst? Sie werden in der Arena zu Gegnern. Auch gar nichts ist okay – du kannst sie jederzeit später in der Arena anlegen.</p>
    ${added.length ? `<div class="panel" style="margin:0 0 10px"><b class="px" style="font-size:8px">SCHON HINZUGEFÜGT</b>${added.map(f => `<div class="item">${icFoe(f.look, 32)}<span class="grow">${esc(f.name)}</span><span class="chk on" style="width:24px;height:24px;font-size:9px">✓</span></div>`).join('')}</div>` : ''}
    <p class="muted" style="margin:4px 0 8px">${added.length ? 'Noch einen? Tippe auf eine Karte:' : 'Tippe auf eine Karte, um einen Gegner anzulegen:'}</p>
    <div class="grid2"><button class="gamecard" id="sfa" data-type="addict">${icFoe('smoke', 48)}<div><b class="px" style="font-size:8px">+ SUCHT-MONSTER</b><br><small>Rauchen, Alkohol, Zucker …</small></div></button><button class="gamecard" id="sfh" data-type="habit">${icFoe('couch', 48)}<div><b class="px" style="font-size:8px">+ GEWOHNHEITS-BOSS</b><br><small>Couch, Handy, Aufschieben …</small></div></button></div>
    <button class="btn ${added.length ? 'ok' : ''} bigbtn mt" id="sfskip">${added.length ? 'Fertig – weiter' : 'Überspringen'}</button>`, obOnClose('foes'));
  body.querySelectorAll('[data-type]').forEach(b => { b.onclick = () => { sfx('sel'); addFoeModal(b.dataset.type, true); }; });
  $('#sfskip', body).onclick = () => { closeModal(); if (!S.ui.obStep) finishOnboarding(); };   // im Erststart geht es über das Schließen weiter (obOnClose)
}
function finishOnboarding() { S.onboard = true; obSet(null); save(); renderView(); toast('Tipp aufs Ei, um es zu wärmen!'); popupLater('profile', profileAsk, 4); /* v3.318: vorher Wrapper in 73-patches */ }
function showEvolution() {
  if (evoQueue.length && modalOpenNow()) return setTimeout(showEvolution, 1200); // v3.167: nie über ein offenes Fenster (sonst gilt dessen „geschlossen“-Aktion als erledigt)
  const e = evoQueue.shift(); if (!e) return; const p = S.pet; sfx('evolve');
  const keep = p.lookStage > 0 && e.stage === p.stage;   // v3.257: gewählte Aussehen-Stufe → nach dem Zeigen fragen
  openModal('Entwicklung!', `<div class="center">${icMon(p.line, e.stage, p.shiny, 120, 'happy', p.look).replace('<canvas ', '<canvas data-live="1" ')}<p class="bigtxt">${esc(p.name)} ist jetzt<br>${STAGE_NAMES[e.stage].toUpperCase()}!</p>${e.shiny ? '<p><b>GLANZ-FORM!</b> Perfekte Pflege zahlt sich aus.</p>' : ''}<div class="panel" style="margin:8px 0;text-align:left">${esc(STORY[e.stage])}</div>${keep ? `<p class="muted">Du hast als Aussehen Stufe ${p.lookStage} (${esc(STAGE_NAMES[p.lookStage] || '')}) gewählt. Welche Form soll ${esc(p.name)} zeigen?</p><button class="btn pri" id="evok">✨ Neue Form zeigen</button><button class="btn" id="evkeep" style="margin-top:8px">Bei Stufe ${p.lookStage} bleiben</button>` : '<button class="btn pri" id="evok">Weiter</button>'}</div>`);
  const after = () => { closeModal(); checkAch(); renderTop(); renderView(); if (evoQueue.length) setTimeout(showEvolution, 300); };
  $('#evok').onclick = () => { if (keep) { p.lookStage = 0; save(); } after(); };
  if (keep) $('#evkeep').onclick = () => { toast(`${esc(p.name)} bleibt ${esc(STAGE_NAMES[p.lookStage] || '')} – ändern: Einstellungen → Pixelmonster.`, 3500); after(); };
  renderTop(); renderView();
}
/* v3.349 (Andi, H3): Erinnerungen beim Einrichten – eine Seite ohne Scrollen, sachlich wie eine System-Einstellung:
   die wichtigsten Schalter als Zeilen (mit Uhrzeit, wo es eine gibt). Alles Weitere (Alltag, Morgen/Nacht, Wochenrückblick …)
   steht ausführlich unter Einstellungen → Erinnerungen und behält dort seine Standardwerte. */
const OB_REMIND = [
  ['daily', 'dailyTime', 'Tagesplan', 'Einmal am Tag: was heute ansteht', 'bell'],
  ['streak', 'streakTime', 'Serien-Retter', 'Abends, bevor eine Serie reißt', 'flame'],
  ['due', '', 'Fristen', 'Wenn eine Quest bald fällig ist', 'clock'],
  [['pet', 'rescue'], '', 'Pixelmonster braucht dich', 'Hunger, Müdigkeit, Notfall', 'heart'],
  ['trip', '', 'Zurück vom Ausflug', 'Wenn es wieder da ist', 'arrow'],
  ['quiet', '', 'Nachts nicht stören', 'Ruhe während deiner Schlafzeit', 'moon']];
const OB_ICON = {bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20a2 2 0 004 0"/>', flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 01-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3 0-3-1-5.5.5-8z"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  heart: '<path d="M12 19s-7-4.4-7-9.2A3.8 3.8 0 0112 7.6a3.8 3.8 0 017 2.2C19 14.6 12 19 12 19z"/>', arrow: '<path d="M19 12H6M10.5 7.5L6 12l4.5 4.5"/>', moon: '<path d="M18.5 14.5A7 7 0 019.5 5.5a7 7 0 109 9z"/>',
  bellring: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20a2 2 0 004 0"/>', steps: '<path d="M8 4c1.7 0 2.5 2 2.5 4.5S9.5 13 8 13s-2.5-2-2.5-4.5S6.3 4 8 4zM16 9c1.7 0 2.5 2 2.5 4.5S17.5 18 16 18s-2.5-2-2.5-4.5S14.3 9 16 9zM6.5 15h3v2.5a1.5 1.5 0 01-3 0zM14.5 20h3"/>',
  pin: '<path d="M12 21s-6-6.2-6-11a6 6 0 0112 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>', camera: '<path d="M4 8.5a2 2 0 012-2h2l1.5-2h5l1.5 2h2a2 2 0 012 2V18a2 2 0 01-2 2H6a2 2 0 01-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  finger: '<path d="M8 11a4 4 0 018 0v2M6 9.5a6 6 0 0112 0V13M12 11v5M10 19c1-1 1.5-2.5 1.5-4M14 19.5c.6-1.2 1-3 1-5"/>'};
const obIcon = (k, c) => `<svg class="obi" viewBox="0 0 24 24" aria-hidden="true" style="--obc:${c}"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${OB_ICON[k] || ''}</g></svg>`;
function askReminders(next) {   // next (v3.275): Erststart – danach weiter (Speichern, „Nicht jetzt“ oder X)
  S.settings.notif.asked = true; save();
  const dr = Object.assign({}, notifCfg()); const on = k => Array.isArray(k) ? k.some(x => dr[x]) : !!dr[k];
  const COL = ['#7a5cff', '#ff7a3d', '#e8a400', '#ff4f8b', '#18a8b8', '#5a6aa8'];
  const body = openModal('Erinnerungen einrichten', `<p class="obintro">Wobei soll dich dein Pixelmonster erinnern? Alles lässt sich später unter <b>Einstellungen → Erinnerungen</b> genauer einstellen.</p>
    <div class="oblist">${OB_REMIND.map(([k, tk, n, d, icn], i) => { const id = Array.isArray(k) ? k.join(',') : k; return `<div class="obrow"><span class="obic" style="--obc:${COL[i]}">${obIcon(icn, COL[i])}</span><span class="obtx"><b>${n}</b><small>${d}</small></span>${tk ? `<input type="time" class="obtime" data-rtime="${tk}" value="${esc(dr[tk] || '')}" aria-label="Uhrzeit ${n}"${on(k) ? '' : ' disabled'}>` : ''}<button type="button" class="obsw ${on(k) ? 'on' : ''}" role="switch" aria-checked="${on(k) ? 'true' : 'false'}" aria-label="${n}" data-rt="${id}"><i></i></button></div>`; }).join('')}</div>
    <div class="obfoot"><button class="btn" id="rno">Keine Erinnerungen</button><button class="btn pri grow" id="rsave">Speichern</button></div>`, next || null);
  body.closest('.sheet').classList.add('obsheet', 'obpro'); readable(body);
  body.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { const ks = b.dataset.rt.split(','), v = !ks.some(k => dr[k]); ks.forEach(k => { dr[k] = v; }); sfx('sel');
    b.classList.toggle('on', v); b.setAttribute('aria-checked', v ? 'true' : 'false'); const t = b.parentElement.querySelector('.obtime'); if (t) t.disabled = !v; });
  body.querySelectorAll('[data-rtime]').forEach(t => t.onchange = () => { if (t.value) dr[t.dataset.rtime] = t.value; });
  $('#rsave', body).onclick = async () => {
    const any = ['daily', 'evening', 'streak', 'quest', 'weekly', 'due', 'pet', 'morning', 'night', 'trip', 'rescue', 'steps', 'diary', 'money', 'boss', 'water', 'chest', 'focusR', 'bossEve', 'bday'].some(k => dr[k]);
    Object.assign(S.settings.notif, dr); S.settings.notif.on = any;
    let ok = true; if (any) ok = await askNotifPermission();
    scheduleNotifs(); save(); closeModal();
    toast(!any ? 'Erinnerungen bleiben aus.' : ok ? 'Erinnerungen gespeichert.' : 'Benachrichtigungen sind im System nicht erlaubt – Hinweise in der App funktionieren trotzdem.');
  };
  $('#rno', body).onclick = () => closeModal();
}
function welcome() {   /* v3.275: Erststart = feste Schrittfolge (OB_STEPS in 40-ui-helpers.js), beginnt mit dem Willkommensbild */
  if (S.onboard && S.pet) return;
  if (typeof introNeeded === 'function' && introNeeded()) return void setTimeout(() => { if (introNeeded() && !introActive()) introStart(); }, 0);   // v3.324: erst Kapitel 0 im Retro-PC (nach dem Boot, wenn alle Module geladen sind), danach geht es hier weiter
  if (!S.ui.obStep) obSet(S.pet ? 'profile' : 'welcome');
  obResume();
}
function obWelcome() {
  const body = openModal('Willkommen bei Pixel You', `<div class="center"><div class="row" style="justify-content:center">${icMon('glut', 6, false, 70)}${icMon('welle', 6, false, 70)}${icMon('spross', 6, false, 70)}</div><div class="slogan">TIME TO PIX YOUR LIFE</div><p class="bigtxt">Dein Pixel-Ich wächst mit deinen Gewohnheiten.</p><p>Erledige Quests, trainiere Eigenschaften, besiege schlechte Gewohnheiten in der Arena – und kümmere dich um dein Pixelmonster. Vernachlässigst du es zu lange, kann es sterben.</p><button class="btn pri" id="wgo">Ei aussuchen</button></div>`, obOnClose('welcome'));
  $('#wgo', body).onclick = () => { audio(); bgMusic(); closeModal(); };
}


