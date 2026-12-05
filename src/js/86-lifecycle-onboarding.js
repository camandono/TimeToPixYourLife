/* ================= LEBENSZYKLUS & ONBOARDING ================= */
function buryAndNewEgg() { const p = S.pet; S.graves.push(p); S.gen++; S.pet = null; save(); eggModal(); }
function eggModal(first) { first = !!first && !S.onboard && !S.habits.length && !(S.foes || []).length;
  const body = openModal(first ? 'Wähle dein Ei' : 'Ein neues Ei', `<p>${first ? 'Dein Pixel-Ich! Jedes Ei enthält ein anderes Pixelmonster mit eigenem Element. Später kannst du Farbe, Augen und Muster anpassen.' : 'Ein neuer Anfang. Welches Ei soll es sein?'}</p><div class="eggpick">${Object.entries(LINES).map(([id, L]) => `<button data-egg="${id}"><div class="row">${icMon(id, 0, false, 48)}${icMon(id, 6, false, 56)}</div><b class="px" style="font-size:8px">${L.name}</b><span class="muted">${L.elem} – ${L.desc}</span></button>`).join('')}<button data-egg="random">${ic('help', ['#ffcf3f'], 48)}<b class="px" style="font-size:8px">Überraschung</b><span class="muted">Zufälliges Ei</span></button></div>`);
  body.querySelectorAll('[data-egg]').forEach(b => b.onclick = () => { let l = b.dataset.egg; if (l === 'random') l = pick(Object.keys(LINES)); S.pet = newPet(l); S.pet.gen = S.gen; if (!S.onboard && !S.chestDay) S.chestDay = dkey(); S.onboard = true; track('egg', {line: l}); sfx('hatch'); closeModal(); S.ui.tab = 'pet'; save(); renderTop(); renderView(); obNext('egg'); });   /* v3.275: weiter mit dem Profil (feste Reihenfolge, 40-ui-helpers.js) */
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
function askReminders(next) {   // next (v3.275): Erststart – danach weiter (Speichern, „Nicht jetzt“ oder X)
  S.settings.notif.asked = true; save();
  // Entwurf: erst „Speichern“ übernimmt die Auswahl in die Einstellungen (Einstellungen → Erinnerungen zeigt dieselben Schalter ausführlich)
  const dr = Object.assign({}, notifCfg());
  // [Titel, Zeilen mit Uhrzeit [Schlüssel, Zeit-Schlüssel, Name], Schalter ohne Uhrzeit [Schlüssel, Name], Gruppen-Knopf?]
  const GROUPS = [
    ['✅ QUESTS', [['daily', 'dailyTime', 'Tägliche Erinnerung'], ['evening', 'eveningTime', 'Abend-Check'], ['streak', 'streakTime', '🔥 Serien-Retter']], [['quest', 'Einzelne Quests'], ['weekly', 'Wochenrückblick'], ['due', '⏰ Fristen']], true],
    ['👾 PIXELMONSTER', [], [['pet', 'Bedürfnis-Alarme'], ['morning', 'Guten Morgen'], ['night', 'Gute Nacht'], ['trip', 'Zurück vom Ausflug'], ['rescue', '🆘 Rettungs-Alarm']], true],
    ['🌱 ALLTAG', [['steps', 'stepsTime', 'Bewegung'], ['diary', 'diaryTime', 'Tagebuch'], ['money', 'moneyTime', 'Haushaltsbuch'], ['boss', 'bossTime', 'Arena']], [['water', 'Trinken 💧'], ['chest', 'Glückstruhe'], ['focusR', 'Fokus-Runde'], ['bossEve', 'Arena am Abend'], ['bday', 'Geburtstag']], true],
    ['🌙 RUHE', [], [['quiet', 'Nachts nicht stören'], ['quietWe', 'Wochenende entspannt'], ['petInApp', 'Hinweise in der App']], false],
  ];
  const NOT_A_REMINDER = ['quiet', 'quietWe', 'petInApp'];
  const chip = (k, lbl) => `<button class="chip ${dr[k] ? 'on' : ''}" data-rt="${k}">${dr[k] ? '✓ ' : ''}${lbl}</button>`;
  const body = openModal('Erinnerungen einrichten', `<p class="muted">Wann und wobei soll dich dein Pixelmonster erinnern? Tippe an, was du möchtest – alles lässt sich später in den Einstellungen ändern.</p><div id="rsbox"></div>${btnRow('<button class="btn pri" id="rsave">Speichern</button><button class="btn" id="rno">Keine Erinnerungen</button>')}`, next || null);
  readable(body);
  const box = $('#rsbox', body);
  const paint = () => {
    box.innerHTML = GROUPS.map(([title, rows, chips, grpBtn]) => {
      const keys = rows.map(r => r[0]).concat(chips.map(c => c[0]));
      const any = keys.some(k => dr[k]);
      const times = rows.filter(r => dr[r[0]]);
      return `<h4 class="ngrp">${title}${grpBtn ? `<button class="ngbtn ${any ? '' : 'off'}" data-rg="${keys.join(',')}">${any ? 'alle aus' : 'alle an'}</button>` : ''}</h4>`
        + `<div class="chips" style="flex-wrap:wrap;overflow:visible;padding:2px 0 4px">${rows.map(([k, , lbl]) => chip(k, lbl)).concat(chips.map(([k, lbl]) => chip(k, lbl))).join('')}</div>`
        + times.map(([, tk, lbl]) => `<div class="nrow rstime"><span class="grow">🕒 ${lbl}</span><input type="time" class="ntime" data-rtime="${tk}" value="${dr[tk]}"></div>`).join('')
        + (title.includes('ALLTAG') && dr.water ? `<div class="optrow">${[1, 2, 3].map(h => `<button data-rwater="${h}" class="opt ${(dr.waterEvery || 2) === h ? 'on' : ''}">alle ${h} Std.</button>`).join('')}</div>` : '');
    }).join('');
  };
  box.onclick = e => {
    const b = e.target.closest('[data-rt],[data-rg],[data-rwater]'); if (!b) return; sfx('sel');
    if (b.dataset.rt) dr[b.dataset.rt] = !dr[b.dataset.rt];
    else if (b.dataset.rg) { const ks = b.dataset.rg.split(','); const any = ks.some(k => dr[k]); ks.forEach(k => { dr[k] = !any; }); }
    else dr.waterEvery = +b.dataset.rwater;
    paint();
  };
  box.onchange = e => { const t = e.target.dataset && e.target.dataset.rtime; if (t) dr[t] = e.target.value || dr[t]; };
  paint();
  $('#rsave', body).onclick = async () => {
    const any = GROUPS.some(g => g[1].concat(g[2]).some(r => !NOT_A_REMINDER.includes(r[0]) && dr[r[0]]));
    Object.assign(S.settings.notif, dr); S.settings.notif.on = any;
    let ok = true; if (any) ok = await askNotifPermission();
    scheduleNotifs(); save(); closeModal();
    toast(!any ? 'Erinnerungen bleiben aus.' : ok ? '🔔 Erinnerungen gespeichert.' : 'Benachrichtigungen sind im System nicht erlaubt – Hinweise in der App funktionieren trotzdem.');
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


