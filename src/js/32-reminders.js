/* ================= ERINNERUNGEN ================= */
const LN = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
let webTimers = [];
async function askNotifPermission() {
  try {
    if (LN()) { const r = await LN().requestPermissions(); return r.display === 'granted'; }
    if ('Notification' in window) { const r = await Notification.requestPermission(); return r === 'granted'; }
  } catch (e) { logErr('32:8', e); }
  return false;
}
function notifyNow(title, body) { try { if ('Notification' in window && Notification.permission === 'granted' && document.hidden) new Notification(title, {body}); } catch (e) { logErr('32:11', e); } }
function notifCfg() { const n = S.settings.notif; const D = {daily: true, dailyTime: '19:00', evening: false, eveningTime: '21:00', boss: false, bossTime: '20:00', pet: false, petInApp: true, quest: true, streak: true, streakTime: '21:30', weekly: true, morning: false, night: false, trip: true, water: false, waterEvery: 2, steps: false, stepsTime: '17:00', diary: false, diaryTime: '21:30', money: false, moneyTime: '20:30', quiet: true, quietWe: false, rescue: true, due: true};
  for (const [k, v] of Object.entries(D)) if (n[k] === undefined) n[k] = v; return n; }
async function scheduleNotifs() {
  webTimers.forEach(clearTimeout); webTimers = []; if (inDevProfile()) return;
  const n = notifCfg();
  const cancelAll = async () => { try { if (LN()) { const p = await LN().getPending(); if (p.notifications.length) await LN().cancel({notifications: p.notifications.map(x => ({id: x.id}))}); } } catch (e) { logErr('32:17', e); } };
  if (!n.on) return cancelAll();
  const list = []; const base = new Date(); const today = dkey(); const t0 = base.getTime();
  const dayAt = (i, hhmm) => { const [h, m] = (hhmm || '12:00').split(':').map(Number); const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i, h, m, 0, 0); return d; };
  const kOf = d => fmtD(new Date(d.getTime() - (S.settings.dayStart || 0) * 36e5));
  const pn = S.pet && S.pet.name ? S.pet.name : 'Dein Pixelmonster'; const alive = S.pet && !S.pet.dead && S.pet.stage > 0;
  const openOn = k => S.habits.filter(h => !h.archived && (h.type === 'once' ? (!h.doneDate && (!h.due || h.due <= k) && !(h.snooze && h.snooze > k)) : isSched(h, k)) && !doneOn(h, k));
  const add = (id, title, body, at) => { if (at.getTime() <= t0 + 30000) return; if (n.quiet && inBedAt(at)) return; if (n.quietWe && [0, 6].includes(at.getDay()) && id < 900) return; list.push({id, title, body, at}); };
  for (let i = 0; i < 7; i++) {
    const dA = dayAt(i, '12:00'), k = kOf(dA); const open = openOn(k); const isToday = k === today;
    if (n.daily && (!isToday || open.length)) add(100 + i, 'Pixel You', isToday ? `${open.length} ${open.length === 1 ? 'Quest wartet' : 'Quests warten'} – ${pick([pn + ' glaubt an dich!', 'eine reicht schon für den Anfang.', 'Pixel für Pixel.'])}` : pick([pn + ' glaubt an dich – eine Quest reicht schon.', 'Kurzer Check: Was schaffst du heute?', 'Deine Quests warten! Pixel für Pixel.']), dayAt(i, n.dailyTime));
    if (n.evening && (!isToday || open.length)) add(200 + i, 'Abend-Check', isToday ? `Noch ${open.length} offen – auch eine Mini-Version zählt.` : 'Noch offene Quests? Auch eine Mini-Version zählt.', dayAt(i, n.eveningTime));
    if (n.boss && S.foes.some(f => !f.defeated)) add(300 + i, 'Arena', 'Schon widerstanden heute? Deine Gegner warten.', dayAt(i, n.bossTime));
    if (n.diary && !(isToday && (S.diary || []).some(e => e.d === today))) add(500 + i, 'Tagebuch', pick(['Wie war dein Tag? Ein Satz reicht.', 'Drei gute Dinge von heute?', 'Kurz festhalten, was heute los war.']), dayAt(i, n.diaryTime));
    if (n.money) add(520 + i, 'Haushaltsbuch', 'Heute etwas ausgegeben? Kurz eintragen.', dayAt(i, n.moneyTime));
    if (n.weekly && dA.getDay() === 0) add(540 + i, 'Deine Woche', 'Sonntags-Rückblick: Schau dir an, was du diese Woche geschafft hast! 📊', dayAt(i, '18:00'));
    if (alive && (n.morning || n.night)) { const X = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i - 1); const {b, w} = sleepWin(X); const bedT = X.getTime() + (b < 720 ? 1440 + b : b) * 60000; const wakeT = bedT + ((w - b + 1440) % 1440 || 1440) * 60000;
      if (n.morning) { const q = n.quiet; n.quiet = false; add(560 + i, 'Guten Morgen ☀️', S.settings.morningCalm !== false ? `Morgenruhe vorbei – ${pn} freut sich jetzt auf dich!` : `${pn} ist wach und sagt Hallo!`, new Date(wakeT + (S.settings.morningCalm !== false ? (S.settings.morningMin || 60) : 0) * 60000)); n.quiet = q; }
      if (n.night) { const Y = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i); const {b: b2} = sleepWin(Y); const bt = Y.getTime() + (b2 < 720 ? 1440 + b2 : b2) * 60000 - 30 * 60000; add(580 + i, 'Gleich Schlafenszeit 🌙', `In 30 Min. geht ${pn} ins Bett – Handy weglegen und Licht aus nicht vergessen.`, new Date(bt)); } }
    if (n.water) { const W0 = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i - 1); const {b, w} = sleepWin(W0); const wake = W0.getTime() + (b < 720 ? 1440 + b : b) * 60000 + ((w - b + 1440) % 1440 || 1440) * 60000; let j = 0;
      if (i < 3) for (let t = wake + 90 * 60000; t < wake + 15 * 36e5 && j < 9; t += (n.waterEvery || 2) * 36e5, j++) add(600 + i * 10 + j, 'Trinken 💧', pick(['Ein Glas Wasser?', `${pn} trinkt mit – prost! 💧`, 'Kurze Trinkpause.']), new Date(t)); }
  }
  // einzelne Quests mit eigener Uhrzeit (3 Tage im Voraus)
  if (n.quest) { let q = 0; S.habits.filter(h => h.remind && !h.archived).forEach(h => { for (let i = 0; i < 3 && q < 60; i++) { const at = dayAt(i, h.remind), k = kOf(at); const due = h.type === 'once' ? (!h.doneDate && (!h.due || h.due <= k) && !(h.snooze && h.snooze > k)) : isSched(h, k); if (!due || doneOn(h, k)) continue; add(1000 + q, '🔔 ' + h.name, h.desc ? h.desc + (h.mini ? ` · Mini: ${h.mini}` : '') : h.mini ? `Zeit dafür! Mini-Version: ${h.mini}` : 'Zeit für deine Quest.', at); q++; } }); }
  // Serien-Retter: heute noch offen, Serie ab 3 Tagen
  if (n.streak) { const risky = openOn(today).map(h => [h, streakOf(h)]).filter(([, st]) => st >= 3).sort((a, b) => b[1] - a[1]); if (risky.length) { const [h, st] = risky[0]; add(900, '🔥 Serie in Gefahr!', `${st} Tage „${h.name}“ – heute noch abhaken${risky.length > 1 ? ` (und ${risky.length - 1} weitere)` : ''}!`, dayAt(0, n.streakTime)); } }
  // Schritte: Ziel noch nicht erreicht
  if (n.steps && typeof stepsCfg === 'function') { const C = stepsCfg(); const left = C.goal - stepsToday(); if (left > 0) add(910, '👣 Bewegung', `Noch ${fmtN(left)} Schritte bis zum Tagesziel – kleine Runde?`, dayAt(0, n.stepsTime)); }
  // Ausflug zurück
  if (n.trip && S.trip) add(920, '✈️ Zurück vom Ausflug', `${pn} ist wieder da und hat Souvenirs dabei!`, new Date(S.trip.start + S.trip.dur * 6e4 + 30000));
  if (n.rescue && alive && !S.petPause && !S.trip) { let at = now() + 36 * 36e5, g = 0; while (inBedAt(new Date(at)) && g++ < 12) at -= 36e5; const q = n.quiet; n.quiet = false; add(930, `🆘 ${pn} wird schwach`, `Du warst lange nicht da – schau bald vorbei, sonst ist es zu spät!`, new Date(at)); n.quiet = q; }
  if (n.pet && alive && !S.petPause && !S.trip) {
    const rate = (S.settings.gentle ? 0.5 : 1); const p = S.pet;
    add(400, pn + ' hat Hunger', 'Schau mal kurz vorbei.', new Date(now() + Math.max(0.5, (p.st.hunger - 25) / (6 * rate)) * 36e5));
    add(401, pn + ' langweilt sich', 'Lust auf ein Minispiel?', new Date(now() + Math.max(0.6, (p.st.fun - 20) / (5 * rate)) * 36e5));
    add(402, 'Häufchen-Alarm', 'Auf dem Display riecht es etwas …', new Date(now() + 3.2 * 36e5));
    if (p.st.health < 60) add(403, pn + ' geht es nicht gut', 'Bitte kümmere dich um dein Pixelmonster.', new Date(now() + 2 * 36e5));
  }
  try { const d0 = new Date(), at = (h, m, plus = 0) => { let x = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + plus, h, m); return x; };
    if (n.focusR) { for (let i = 0; i < 3; i++) { const x = at(10, 0, i); if (x.getDay() % 6) add(992 + i, 'Zeit für eine Fokus-Runde?', 'Handy weg, Timer an – dein Pixelmonster lernt mit.', x); } }
    if (n.bossEve && (S.foes || []).some(f => !f.addict && !f.defeated)) { const open = S.foes.filter(f => !f.addict && !f.defeated && f.lastHit !== dkey()); const x = at(20, 30); if (open.length) add(995, 'Heute schon widerstanden?', `${open.map(f => f.name).slice(0, 2).join(' & ')} ${open.length > 1 ? 'warten' : 'wartet'} noch in der Arena.`, x); }
    if (n.tripBack && S.trip && S.trip.start) { const end = new Date(S.trip.start + (S.trip.dur || 60) * 6e4); add(996, `${S.pet && S.pet.name ? S.pet.name : 'Dein Pixelmonster'} ist zurück!`, 'Mit Souvenirs und einer Postkarte im Gepäck.', end); }
  } catch (e) { logErr('32:59', e); }
  try { if (n.chest) { const d0 = new Date(); let at = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), 12, 30); if (at.getTime() < t0 || S.chestDay === dkey()) at = new Date(at.getTime() + 864e5); add(991, 'Deine Glückstruhe wartet!', 'Heute schon reingeschaut? Tippe zum Öffnen.', at); } } catch (e) { logErr('32:60', e); }
  try { const P = S.profile; if (P && P.bday && n.bday !== false) { const [, bm, bd] = P.bday.split('-').map(Number); let at = new Date(new Date().getFullYear(), bm - 1, bd, 9, 0); if (at.getTime() < t0) at = new Date(at.getFullYear() + 1, bm - 1, bd, 9, 0); if (at.getTime() - t0 < 40 * 864e5) add(990, `Alles Gute zum Geburtstag, ${P.name || 'du'}!`, `${S.pet && S.pet.name ? S.pet.name : 'Dein Pixelmonster'} hat eine Überraschung für dich vorbereitet.`, at); } } catch (e) { logErr('32:61', e); }
  // v3.71: Fristen – Vorwarnung (3 Tage / 1 Tag vorher), am Fälligkeitstag und einmal nach Ablauf
  try { if (n.due && typeof dueItems === 'function') { const items = dueItems(); const nm = x => (x.kind === 'p' ? '📁 ' : '📌 ') + x.name; const sum = L => L.slice(0, 2).map(nm).join(' & ') + (L.length > 2 ? ` und ${L.length - 2} weitere` : '');
    for (let i = 0; i < 7; i++) { const k = kOf(dayAt(i, '12:00')); const on = off => items.filter(x => kDays(k, x.due) === off);
      const a3 = on(3), a1 = on(1), a0 = on(0), am = on(-1);
      if (a3.length) add(1500 + i * 5, '⏳ Frist in 3 Tagen', sum(a3), dayAt(i, '09:00'));
      if (a1.length) add(1501 + i * 5, '⏳ Morgen fällig', sum(a1), dayAt(i, '18:00'));
      if (a0.length) { let at = dayAt(i, '09:00'); if (i === 0 && at.getTime() <= t0 + 30000) at = dayAt(0, '18:00'); add(1502 + i * 5, '🟠 Heute fällig', sum(a0), at); }
      if (am.length) add(1503 + i * 5, '🔴 Frist abgelaufen', sum(am) + ' – noch offen. Es ist nicht zu spät!', dayAt(i, '09:00')); } } } catch (e) { logErr('32:69', e); }
  try { if (LN()) { await cancelAll(); if (list.length) await LN().schedule({notifications: list.map(x => ({id: x.id, title: x.title, body: x.body, largeIcon: 'ic_large_pixelyou', schedule: {at: x.at, allowWhileIdle: true}}))}); return; } } catch (e) { logErr('32:70', e); }
  list.forEach(x => { const ms = x.at - now(); if (ms > 0 && ms < 864e5) webTimers.push(setTimeout(() => notifyNow(x.title, x.body), ms)); });
  return list;
}

