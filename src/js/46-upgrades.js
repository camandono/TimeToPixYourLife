/* ================= UPGRADES: NEUE UPGRADES, SICHTBARE WIRKUNG (v3.252) =================
 * Acht neue Upgrades mit echter Wirkung (Quests, Tagebuch, Sprüche, Sticker, Draußen, Musik) und eigene 10×10-Bilder.
 * upgUse(id) ersetzt has(id) an den Stellen, an denen ein Upgrade WIRKT: zählt mit (S.upgUse) und meldet sich einmal am Tag kurz
 * (abschaltbar: Einstellungen → Gerät → „Upgrade-Meldungen“). Die Liste im Aussehen-Editor zeigt „heute gewirkt“. */
Object.assign(SPR, {
  pinnwand: ["kkkkkkkkkk", "k11111111k", "k1ww1ww21k", "k1ww1ww11k", "k1111w211k", "k12w1ww11k", "k11w1ww11k", "k11111111k", "kkkkkkkkkk", ".k......k."],
  glocke: ["....kk....", "...k22k...", "..k1111k..", "..k1w11k..", ".k1w1111k.", ".k111111k.", "k11111111k", "kkkkkkkkkk", "....k2k...", ".....k...."],
  schild: ["kkkkkkkkkk", "k11122211k", "k11222221k", "k1222w221k", "k1222w221k", ".k12w221k.", ".k122221k.", "..k1221k..", "...k11k...", "....kk...."],
  feder: ["........kk", ".......k1k", "......k11k", ".....k1w1k", "....k1w1k.", "...k1w1k..", "..k1w1k...", ".k2kkk....", "k2k.......", "kk........"],
  spruchbuch: ["..........", ".kkkkkkkk.", "k11111111k", "k1wwkwww1k", "k1wwwwww1k", "k1wkwwkw1k", "k1wwwwww1k", "k11111111k", ".kkkkkkkk.", ".........."],
  album: [".kkkkkkkk.", ".k111111k.", ".k1w22w1k.", ".k1w22w1k.", ".k111111k.", ".k133331k.", ".k1w33w1k.", ".k111111k.", ".kkkkkkkk.", ".........."],
  seil: ["..kkkkkk..", ".k111111k.", "k11kkkk11k", "k1k1111k1k", "k1k1kk1k1k", "k1k1kk1k1k", "k1k111k11k", "k11kkk11k.", ".k11111k..", "..kkkkk..."],
  jukebox: ["..kkkkkk..", ".k111111k.", "k1wwwwww1k", "k1w2222w1k", "k1w2kk2w1k", "k1wwwwww1k", "k13w3w3w1k", "k1wwwwww1k", "k11111111k", "kkkkkkkkkk"]
});
[
 ['pinnwand', 'Quest-Pinnwand', 300, 'pinnwand', ['#c8955a', '#ff5ca8'], 'Hängt im Zimmer und zeigt, wie viele Quests heute noch offen sind.', 'quest'],
 ['weckglocke', 'Wecker-Glöckchen', 280, 'glocke', ['#ffcf3f', '#c99700'], 'Einmal am Tag erinnert dich dein Pixelmonster per Sprechblase an eine offene Quest.', 'quest'],
 ['serienschild', 'Serien-Schild', 600, 'schild', ['#9aa3b8', '#3fa9ff'], 'Einmal pro Woche rettet es eine Serie, wenn du einen Tag verpasst hast.', 'quest'],
 ['feder', 'Tagebuch-Feder', 250, 'feder', ['#ffffff', '#5ce1e6'], 'Dein Pixelmonster schreibt zu deinem Tagebuch-Eintrag, was du heute geschafft hast.', 'extra'],
 ['spruchbuch', 'Sprüche-Buch', 260, 'spruchbuch', ['#7a5af0'], 'Schaltet Witze und Zocker-Sprüche für dein Pixelmonster frei.', 'extra'],
 ['albumdeluxe', 'Sticker-Album-Deluxe', 300, 'album', ['#ff8fd0', '#ffcf3f', '#5ce1e6'], 'Bis zu 20 statt 12 Sticker pro Gerät.', 'extra'],
 ['kletterseil', 'Kletterseil', 350, 'seil', ['#c8955a'], 'Draußen klettert dein Pixelmonster höher und öfter.', 'extra'],
 ['jukebox', 'Jukebox', 400, 'jukebox', ['#e83a3a', '#ffcf3f', '#5ce1e6'], 'Vier neue eigene 8-Bit-Lieder für die Musik-Auswahl.', 'extra'],
].forEach(([id, name, price, spr, c, desc, grp]) => I({id, name, price, type: 'upg', spr, c, desc, grp, neu: 1}));
ITEMS.forEach(i => { if (!ITEM[i.id]) ITEM[i.id] = i; });

/* ---------- Wirkung sichtbar machen ---------- */
const UPG_NOTE = {
  muenzmagnet: 'Münz-Magnet: +5 % Münzen', napf: 'Großer Napf: Essen wirkt 20 % stärker', reisekoffer: 'Reisekoffer: +50 % Münzen vom Ausflug', seife: 'Seifenschaum-Plus: +15 Hygiene',
  regentonne: 'Regentonne: Garten doppelt gegossen', samenglueck: 'Samen-Glück: Samen zurückbekommen', kuschelkissen: 'Kuschelkissen: +50 % Laune beim Kuscheln', trainingsmatte: 'Trainingsmatte: weniger Energie verbraucht',
  trickpfeife: 'Kampf-Pfeife: Attacken lernen schneller', kuehlschrank: 'Kühlschrank: ein Snack liegt im Rucksack', schrittmedaille: 'Schritt-Medaille: doppelte Belohnung', fokuslampe: 'Fokus-Lampe: höheres Fokus-XP-Limit',
  sternkarte: 'Sternenkarte: Ausflug 25 % kürzer', traumfaenger: 'Traumfänger: Nickerchen lädt doppelt', xpkristall: 'XP-Kristall: +10 % XP', serienschild: 'Serien-Schild hat deine Serie gerettet!',
};
function upgUse(id) {
  if (!has(id)) return false;
  try {
    const k = dkey(); S.upgUse = S.upgUse || {}; const u = S.upgUse[id] && S.upgUse[id].d === k ? S.upgUse[id] : (S.upgUse[id] = {d: k, n: 0});
    u.n++;
    if (u.n === 1 && UPG_NOTE[id] && S.settings.upgNotes !== false && !(typeof vrUserBusy === 'function' && vrUserBusy(3000)) && typeof toast === 'function') setTimeout(() => toast(UPG_NOTE[id], 2200), 400);
  } catch (e) { logErr('upg:use', e); }
  return true;
}
const upgUsedToday = id => { const u = S.upgUse && S.upgUse[id]; return u && u.d === dkey() ? u.n : 0; };

/* ---------- Quest-Pinnwand: offene Quests im Zimmer ---------- */
const UPG_DIGIT = {0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'],
  5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111']};
function upgOpenQuests() { try { const k = dkey(); return (S.habits || []).filter(h => !h.archived && isSched(h, k) && !doneOn(h, k)).length; } catch (e) { return 0; } }
function upgDrawPinnwand(ctx, x, y) {
  drawSpr(ctx, 'pinnwand', x, y, ITEM.pinnwand.c); const n = upgOpenQuests();
  R(ctx, x + 2, y + 2, 6, 6, n ? '#fff7d6' : '#d8f5d0');
  if (!n) { [[3, 5], [4, 6], [5, 5], [6, 4], [7, 3]].forEach(([dx, dy]) => P(ctx, x + dx - 1, y + dy, '#3fb950')); return; }
  const g = UPG_DIGIT[Math.min(9, n)]; g.forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') P(ctx, x + 3 + i, y + 2 + j, '#e8303a'); }));
}

/* ---------- Wecker-Glöckchen: einmal am Tag an eine offene Quest erinnern ---------- */
function upgBellTick() {
  try {
    if (!has('weckglocke') || !S.pet || S.pet.stage < 1 || S.pet.dead || S.pet.sleeping || S.ui.tab !== 'pet' || document.hidden) return;
    const k = dkey(), h = new Date().getHours(); if (S.bellDay === k || h < 7 || h >= 22) return;
    const open = (S.habits || []).filter(x => !x.archived && isSched(x, k) && !doneOn(x, k)); if (!open.length) return;
    const q = open.sort((a, b) => String(a.time || a.rem || '99').localeCompare(String(b.time || b.rem || '99')))[0];
    if (typeof petSay === 'function' && petSay([`Nicht vergessen: ${String(q.name || 'deine Quest').slice(0, 40)}!`, 'wave'], true)) { S.bellDay = k; save(); }
  } catch (e) { logErr('upg:bell', e); }
}
setInterval(upgBellTick, 20000);

/* ---------- Serien-Schild: einmal pro Woche einen verpassten Tag retten ---------- */
function upgShieldCheck() {
  try {
    if (!has('serienschild')) return; const k = dkey(), yk = kAdd(k, -1); S.shieldDays = S.shieldDays || {};
    if (S.shieldChecked === k || S.shieldDays[yk]) return; S.shieldChecked = k;
    if (S.shieldLast && kAdd(S.shieldLast, 7) > k) return;
    if (isRest(yk) || (S.hard && S.hard[yk])) return;
    const missed = (S.habits || []).filter(h => !h.archived && h.type !== 'once' && isSched(h, yk) && !doneOn(h, yk)); if (!missed.length) return;
    S.shieldDays[yk] = true; if (!missed.some(h => streakOf(h) > 0)) { delete S.shieldDays[yk]; return; }
    S.shieldLast = k; upgUse('serienschild'); save();
  } catch (e) { logErr('upg:shield', e); }
}
setInterval(upgShieldCheck, 60000); setTimeout(upgShieldCheck, 4000);

/* ---------- Tagebuch-Feder: was heute geschafft wurde ---------- */
function upgQuill(day) {
  try {
    const k = day || dkey(); const done = (S.habits || []).filter(h => isSched(h, k) && doneOn(h, k)).map(h => String(h.name || '').trim()).filter(Boolean);
    if (!done.length) return 'Heute war ein Ruhetag für Quests. Morgen packen wir es an.';
    const list = done.length <= 3 ? done.join(', ') : done.slice(0, 3).join(', ') + ` und ${done.length - 3} weitere`;
    return `Heute geschafft: ${list}.`;
  } catch (e) { logErr('upg:quill', e); return ''; }
}

/* ---------- Jukebox: vier eigene Lieder (selbst komponiert, nur mit Upgrade in der Auswahl) ---------- */
Object.assign(SONGS, {
  jb_regen: {n: 'Regentropfen-Walzer (Jukebox)', juke: 1, bpm: 132, lead: 'p25', mel: 'E5 - G5 - C6 - B5 - G5 - E5 - D5 - - - F5 - A5 - D6 - C6 - A5 - F5 - E5 - - - G5 - B5 - D6 - C6 - B5 - G5 - A5 - - - G5 - E5 - C5 - - - - - - -', bass: 'C3 - G3 - A2 - E3 - D3 - A3 - F2 - C3 - G2 - D3 - E3 - B2 - C3 - G2 - C3 - - -', drum: 'x---o-o-'},
  jb_werkstatt: {n: 'Werkstatt-Groove (Jukebox)', juke: 1, bpm: 124, lead: 'p25', mel: 'A4 - C5 - D5 - E5 G5 E5 - D5 - C5 - A4 - - - G4 - A4 - C5 - D5 E5 D5 - C5 - A4 - G4 - - - A4 - C5 - D5 - E5 G5 A5 - G5 - E5 - D5 - C5 - D5 - E5 - A4 - - - - - - -', bass: 'A2 - A3 - A2 - A3 - F2 - F3 - G2 - G3 -', drum: 'x-o-x-oo'},
  jb_stern: {n: 'Sternschnuppe (Jukebox)', juke: 1, bpm: 100, lead: 'p25', mel: 'G5 - - - E5 - D5 - C5 - - - D5 - E5 - G5 - A5 - G5 - E5 - D5 - - - - - - - C6 - - - B5 - A5 - G5 - - - E5 - G5 - A5 - G5 - E5 - D5 - C5 - - - - - - -', bass: 'C3 - - - G2 - - - A2 - - - F2 - - -', drum: 'x-------o-------'},
  jb_morgen: {n: 'Guten-Morgen-Marsch (Jukebox)', juke: 1, bpm: 140, lead: 'p25', mel: 'C5 - C5 E5 G5 - E5 - F5 - A5 - G5 - - - E5 - E5 G5 C6 - B5 - A5 - G5 - E5 - - - D5 - F5 - A5 - G5 - F5 - E5 - D5 - C5 - - - - - - -', bass: 'C3 G3 C3 G3 F2 C3 G2 D3', drum: 'x-o-x-o-'},
});
const songAllowed = ([k, v]) => !v.juke || has('jukebox');
