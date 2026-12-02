/* ==========================================================================
   Pixelmon-Leben · reagiert auf das, was du tust (v3.159, Konzept docs/11 Pakete A1 + A4 + Kategorie-Sprüche)
   1) WARTESCHLANGE lifeSoon(trigger): Viele Momente passieren außerhalb des Pixel-Reiters (Shop, Quests, Pflege-Fenster).
      Das Pixelmon reagiert, sobald du wieder bei ihm bist (bis 10 Min. später), sonst sofort. Angebunden (vorher nie ausgelöst):
        Entwicklung → level_up (Freudensprung) · Kauf → new_item / good_item · Baden fertig → care_done · Spielzeug → toy_play ·
        Schnee/Schneesturm → weather_cold (Niesen) · Rückkehr nach ≥ 2 Tagen → long_ignored (beleidigt) und danach joy (freut sich).
      (Wecken, Loben, Schimpfen und Geburtstag liefen schon über die alten Animationen → LIFE_LEGACY.)
   2) QUEST-SPRUCH lifeQuestNote(h): Nach dem Abhaken kommentiert das Pixelmon passend zur Kategorie (Sport, Lernen, Finanzen …).
   3) BABYSPRACHE babyTalk(text, p): Stufe 1–2 plappert – jetzt PASSEND zum Inhalt („Mampf? 🍙“, „Uaah … 😴“) statt zufällig; Stufe 3 spricht
      weiter in kurzen Kindersätzen, ab Stufe 4 ganze Sätze. Aufruf im vorhandenen Babysprache-Wrapper (62-speech-daily-scenes.js, BABBLE).
   ========================================================================== */
const LIFESOON_KEEP = 10 * 60000;
const _lifeQ = { list: [], note: null, timer: 0 };
function lifeSoon(trigger, delayMs = 0) {
  if (!S || !S.pet || typeof lifeEvent !== 'function') return;
  _lifeQ.list = _lifeQ.list.filter(x => x.trig !== trigger).slice(-2);
  _lifeQ.list.push({ trig: trigger, at: Date.now() + delayMs, until: Date.now() + delayMs + LIFESOON_KEEP });
}
/* v3.205: sofort reagieren, wenn möglich – sonst die alte Engine-Animation (z. B. Pixelmon-Leben aus) */
function lifeNow(trigger, fallback) {
  try { if (lifeOn() && pfxCanRun() && !(typeof _pfx !== 'undefined' && _pfx && _pfx.source !== 'game') && lifeEvent(trigger, 2, 'reaction')) return true; } catch (e) { logErr('lifenow:' + trigger, e); }
  if (fallback) anim = { type: fallback, t0: now() }; return false;
}
function lifeSoonFree() { return !(typeof screenCovered === 'function' && screenCovered()) && lifeOn() && !pixelWorldPaused() && pfxCanRun() && !(typeof _pfx !== 'undefined' && _pfx) && !(anim && !anim.idle) && !document.querySelector('#mod') && !document.hidden && !(typeof bsodOn !== 'undefined' && bsodOn) && !(typeof vrHigher === 'function' && vrHigher('reaction', ['window', 'intro', 'bubble'])); }
function lifeSoonStep() {
  try {
    const t = Date.now(); _lifeQ.list = _lifeQ.list.filter(x => x.until > t);
    if (_lifeQ.note && _lifeQ.note.until < t) _lifeQ.note = null;
    if (!lifeSoonFree()) return;
    const i = _lifeQ.list.findIndex(x => x.at <= t);
    if (i >= 0) { const x = _lifeQ.list.splice(i, 1)[0]; lifeEvent(x.trig, 2, 'reaction'); if (x.trig === 'long_ignored') lifeSoon('joy', 6000); return; }
    if (_lifeQ.note && !(_say.until > now())) { const n = _lifeQ.note; _lifeQ.note = null; petSay(n.text, true); }
  } catch (e) { logErr('lifesoon', e); }
}
_lifeQ.timer = setInterval(lifeSoonStep, 3000);

/* Rückkehr nach langer Abwesenheit: letzter Besuch in S.lastVisit (wird nach dem Start gesetzt) */
setTimeout(() => { try { if (!S) return; const prev = S.lastVisit || 0; S.lastVisit = Date.now(); if (prev && Date.now() - prev > 2 * 864e5) lifeSoon('long_ignored', 4000); save(); } catch (e) { logErr('lifesoon:visit', e); } }, 3000);

/* Quest-Spruch passend zur Kategorie */
const LIFE_CAT_SAY = {
  fit: ['Sport gemacht? Stark! 💪', 'Ich mach mit! Hopp hopp! 🏃', 'Muskeln wie ein Drache! 💪', 'Du bewegst dich, ich hüpf mit!', 'Puh, ich bin vom Zuschauen schon ganz außer Atem!'],
  health: ['Gesund bleiben – super! 🍎', 'Gut auf dich aufgepasst! 💚', 'Dein Körper sagt Danke!', 'Gut geschlafen und gut gepflegt – so geht das!', 'Ein Hoch auf dich und deine Gesundheit!'],
  food: ['Mjam, gut gegessen? 🥗', 'Gesund und lecker! 😋', 'Lecker-Punkte gesammelt! 🍙', 'Wasser getrunken? Ich prost dir zu!', 'Gutes Essen macht gute Laune!'],
  mind: ['Schön durchgeatmet … 🧘', 'Kopf frei – sehr gut! ☁️', 'Ommm … ich fühl mich ruhig.', 'Ganz ruhig … wie ein Pixel im Mondschein.', 'Kopf aufgeräumt, Herz entspannt.'],
  crea: ['Wie kreativ! 🎨', 'Kunst! Ich bin beeindruckt! ✨', 'Mach mir auch was Schönes! 🖍️', 'Das sieht nach Fantasie aus! Mehr davon!', 'Du bist ein echter Pixel-Künstler!'],
  learn: ['Schlau, schlau! 📚', 'Wieder was gelernt! 🧠', 'Du wirst immer klüger! 🎓', 'Dein Gehirn macht gerade Liegestütze!', 'Wissen ist wie Münzen – je mehr, desto besser!'],
  money: ['Kassensturz gemacht – stark! 💰', 'Gut gewirtschaftet! 🪙', 'Ordnung im Geldbeutel! 💶', 'Jede Münze zählt!', 'Dein Sparschwein grinst bestimmt.'],
  social: ['Schön, Zeit mit anderen! 🤗', 'Freunde sind wichtig! 💕', 'Grüß schön von mir! 👋', 'Gemeinsam ist alles schöner!', 'Ich freu mich, wenn du Freunde triffst!'],
  home: ['Alles sauber! ✨', 'Ordnung muss sein! 🧹', 'Gemütlich hier jetzt! 🏠', 'Blitzeblank! Ich seh mich fast im Boden.', 'Aufgeräumt fühlt sich alles leichter an.']
};
/* v3.248: mehr Quest-Sprüche je Kategorie (ohne Emojis) und Auswahl mit Gedächtnis statt nur „nicht zweimal hintereinander“ */
Object.entries({
  fit: ['Bewegung! Mein Lieblingswort nach Keks.', 'Sportlich, sportlich. Ich bin beeindruckt.', 'Du hast dich bewegt, ich hab mitgefiebert.', 'Fit wie ein Turnschuh-Pixel!'],
  health: ['Gut für dich gesorgt. Das ist das Wichtigste.', 'Gesundheit zuerst. Richtig so.', 'Selbstfürsorge ist auch eine Heldentat.', 'Dein zukünftiges Ich sagt Danke.'],
  food: ['Gut gegessen ist halb gewonnen.', 'Lecker und sinnvoll. Die beste Kombi.', 'Ich hab beim Zuschauen Hunger bekommen.', 'Futter für den Körper, Punkte für dich.'],
  mind: ['Einmal tief durchatmen. Herrlich.', 'Ruhe im Kopf ist Gold wert.', 'Du hast dir Zeit für dich genommen. Schön.', 'Achtsam sein steht dir gut.'],
  crea: ['Du hast etwas erschaffen. Das ist großartig.', 'Kreativ sein macht die Welt bunter.', 'Ich will das unbedingt sehen!', 'Aus Ideen werden Pixel. Und aus Pixeln werde ich.'],
  learn: ['Wissen ist die beste Ausrüstung.', 'Schon wieder schlauer geworden. Unglaublich.', 'Lernen ist wie Leveln, nur im Kopf.', 'Neues Wissen freigeschaltet!'],
  money: ['Den Überblick behalten ist eine Superkraft.', 'Ordnung bei den Finanzen. Sehr erwachsen.', 'Dein Geld weiß jetzt, wo es hingehört.', 'Ein kluger Schritt fürs Konto.'],
  social: ['Zeit mit anderen ist nie verschwendet.', 'Menschen machen das Leben schöner.', 'Ich hoffe, ihr hattet Spaß.', 'Kontakt halten ist wichtig. Gut gemacht.'],
  home: ['Ein ordentliches Zuhause ist ein ruhiger Kopf.', 'Alles an seinem Platz. Wie bei mir im Display.', 'Sauber! Ich will gleich einziehen.', 'Haushalt besiegt!']
}).forEach(([k, v]) => { LIFE_CAT_SAY[k] = (LIFE_CAT_SAY[k] || []).concat(v); });
let _lifeCatLast = '';
function lifeQuestNote(h) {
  try {
    if (!h || !S.pet || S.pet.stage === 0) return;
    const L = LIFE_CAT_SAY[h.cat] || ['Geschafft! Weiter so! ⭐', 'Wieder eine Quest erledigt! 🎉', 'Super gemacht! 👏', 'Erledigt. Sehr gut.', 'Noch eine geschafft!', 'Das hat gesessen.'];
    const text = sayFill(sayPick('cat_' + (h.cat || '_'), L) || L[0]); _lifeCatLast = text;
    _lifeQ.note = { text, until: Date.now() + LIFESOON_KEEP };
  } catch (e) { logErr('lifesoon:note', e); }
}

/* Babysprache: Stufe 1–2 – Laut passend zum Inhalt, Emojis bleiben (damit man versteht, was gemeint ist); sonst ein Laut aus BABBLE */
const BABY_TALK = [
  [/hunger|essen|mampf|lecker|frühstück|futter|snack|mjam|kuchen|pizza/i, ['Mjam mjam!', 'Mampf?', 'Hamm!']],
  [/müde|schlaf|gähn|bett|gute nacht|zzz/i, ['Uaah …', 'Heia …', 'Mmh … 💤']],
  [/nein|hey|grr|böse|blöd|nicht|stopp|weg/i, ['Bäh!', 'Nö nö!', 'Grrr!']],
  [/\?/, ['Gu?', 'Hä?', 'Uuh?']],
  [/danke|lieb|schön|toll|super|juhu|yay|freu|hurra|stark/i, ['Gugu! Hihi!', 'Dada! 💕', 'Juhuu!']]
];
/* v3.248: mehr Babylaute für Spielen, Kälte, Baden und Begrüßung */
BABY_TALK.push(
  [/spiel|spaß|ball|tanz|hüpf|wackel/i, ['Hopp hopp!', 'Hihi! Nochma!', 'Wiii!']],
  [/kalt|schnee|winter|brr/i, ['Brrr!', 'Kaaalt!', 'Uuh, brr!']],
  [/bad|wasch|sauber|dusch|schaum/i, ['Plitsch!', 'Blubbi!', 'Sauba!']],
  [/hallo|hey|da bist|willkommen|morgen/i, ['Daaa!', 'Hallo-lo!', 'Hiii!']]
);
function babyTalk(text, p) {
  if (!p || p.stage < 1 || p.stage > 2 || typeof text !== 'string') return text;
  const emo = (text.match(/\p{Extended_Pictographic}/gu) || []).slice(0, 2).join('');
  const hit = BABY_TALK.find(([re]) => re.test(text)), L = hit ? hit[1] : null;
  if (!L) return emo ? pick(BABBLE).replace(/\s*\p{Extended_Pictographic}/gu, '') + ' ' + emo : pick(BABBLE);
  return L[Math.floor(Math.random() * L.length)] + (emo ? ' ' + emo : '');
}
