/* ================= VIEW: MEHR ================= */
const MORE = { /* v3.228: Reihenfolge = Anordnung der Kacheln (je Gruppe zwei nebeneinander, Zeile für Zeile) */
  stats: ['Statistik & Verlauf', 'chart', () => statsModal('over'), ['#58d26b', '#3fa9ff', '#ff5ca8'], 'Fortschritt'],
  week: ['Wochenrückblick', 'chart', () => weekReview(true), ['#ffd23f', '#ff8fc7', '#5ce1e6'], 'Fortschritt'],
  ach: ['Erfolge & Album', 'trophy', achModal, ['#c9c9d9', '#c9c9d9', '#ffcf3f'], 'Fortschritt'],
  story: ['Story', 'book', storyModal, ['#fff3d6'], 'Fortschritt'],
  mood: ['Tagebuch', 'diary', () => moodModal(), ['#ff8fc7', '#c8357f', '#ffe14f'], 'Leben'],
  notes: ['Notizen', 'checklist', () => notesModal(), ['#ffe14f', '#c79a1a', '#ffffff'], 'Leben'],
  album: ['Fotoalbum', 'camera', albumModal, ['#3a3a4a', '#5ce1e6'], 'Leben'],
  money: ['Geld & Schatzhort', 'coin', () => moneyModal(), ['#fff', '#fff', '#ffcf3f'], 'Leben'],
  outfit: ['Aussehen & Outfit', 'tshirt', lookModal, ['#9b6bff', '#ffcf3f'], 'Pixelmonster'],
  room: ['Zimmer', 'house', () => lookModal('room'), ['#ffcf3f', '#ff8fc7'], 'Pixelmonster'],
  friends: ['Freundebuch', 'people', friendsModal, ['#ff8fc7', '#5ce1e6'], 'Pixelmonster'],
  inv: ['Rucksack', 'bag', invModal, ['#ff5ca8'], 'Pixelmonster'],
  hotel: ['Pixelmonster-Hotel', 'hotel', hotelModal, ['#ff8fc7'], 'Pixelmonster'],
  grave: ['Friedhof', 'grave', graveyardModal, ['#b0b0c0', '#3fb950'], 'Pixelmonster'],
  /* v3.282 (Andi): „App“ aufgeteilt – Pixel Me & Gerät · System · PX-OS (Retro-PC + Baustelle für kommende Programme) */
  profile: ['Mein Profil', 'smile', () => profileModal(), ['#ffd23f', '#ff8fc7'], 'Pixel Me & Gerät'],
  device: ['Gerät & Design', 'gamer', () => designSheet(), ['#9b6bff', '#5ce1e6'], 'Pixel Me & Gerät'],
  settings: ['Einstellungen', 'gear', () => { settingsSec = null; settingsModal(); }, ['#c9c9d9'], 'System'],
  help: ['Hilfe & FAQ', 'help', helpModal, ['#5ce1e6'], 'System'],
  data: ['Daten', 'suitcase', () => dataModal(), ['#5ce1e6', '#1a1030', '#ffffff'], 'System'],
  firewall: ['Firewall', 'firewall', () => firewallModal(), ['#e0573a', '#ff9a1f', '#ffd23f'], 'System'], /* v3.238 */
  retro: ['Retro-PC', 'retropc', () => rpcModal(), ['#d8cfb4', '#3fdc6a', '#efe8d4'], 'PX-OS'], /* v3.232 */
  bau: ['Baustelle', 'retropc', () => { sfx('no'); toast('Hier wird noch gebaut – bald kommt ein neues PX-OS-Programm.', 2600); }, ['#ffd23f', '#1a1030', '#ffd23f'], 'PX-OS'], /* v3.282: Platzhalter */
  trash: ['Papierkorb', 'bucket', () => trashModal(), ['#c9c2dc', '#7a6a90', '#ffffff'], 'Daten'], /* über „Daten“ erreichbar, keine eigene Kachel */
  dev: ['Entwickler', 'gear', devModal, ['#ffcf3f'], 'App'],
};
/* v3.228: „Daten“ = Backup-Bereich der Einstellungen mit Zugang zum Papierkorb */
function dataModal() { settingsSec = 'BACKUP'; S.ui.dataFrom = 1; settingsModal(); }
/* v3.223: Jede Kachel im Mehr-Reiter hat ein eigenes Motiv (CSS .mt-<id>), eine Farbe und eine kurze Unterzeile; manche zeigen eine Zahl */
const MORE_LOOK = {
  stats: ['#3fa9ff', 'Diagramme & Verlauf'], ach: ['#ffb800', 'Pokale & Sammelalbum', () => `${Object.keys(S.ach || {}).length}/${ACHIEVEMENTS.length}`],
  week: ['#ff8fc7', 'Deine letzten 7 Tage'], story: ['#c08a4a', 'Die Geschichte deines Pixelmonsters'],
  mood: ['#c8357f', 'Einträge & Notizblock', () => { const n = (S.diary || []).filter(e => e.d === dkey()).length; return n ? n + ' heute' : ''; }],
  money: ['#d9a800', 'Haushaltsbuch & Sparziele'], album: ['#2fb8c0', 'Fotos mit Pixelmonster', () => (S.photos || []).length || ''],
  friends: ['#ff5ca8', 'Besucher & Bekanntschaften'], outfit: ['#9b6bff', 'Farben, Muster, Outfits'], room: ['#ff9a1f', 'Hintergrund, Deko, Upgrades'],
  inv: ['#e0457b', 'Futter, Spielzeug, Tränke', () => { const n = Object.values(S.inv || {}).reduce((a, v) => a + (v > 0 ? v : 0), 0); return n || ''; }],
  hotel: ['#18b8a8', 'Weitere Pixelmonster'], grave: ['#8a8aa8', 'Erinnerungen an frühere'],
  device: ['#7a5cd0', 'Ei, Konsole, Muster, Hintergründe'], settings: ['#6a6a86', 'Klang, Erinnerungen, Daten'], profile: ['#e8b400', 'Name, Stadt, Geburtstag'],
  help: ['#2fb8c0', 'Anleitungen & Fragen'], notes: ['#c79a1a', 'Schnell notieren, geschützt'], data: ['#2f8fb0', 'Backup, Wiederherstellen, Papierkorb'], bau: ['#c99700', 'Bald: neues Programm'], retro: ['#3a9a5a', 'Tastatur, Röhre, Disketten'], firewall: ['#e0573a', 'Einbrecher-Fotos & Alarme'], trash: ['#7a6a90', `Gelöschtes ${typeof TRASH_DAYS !== 'undefined' ? TRASH_DAYS : 30} Tage`, () => (typeof trashList === 'function' ? trashList().length : 0) || ''],
};
function moreTile(id, n, spr, c) { const L = MORE_LOOK[id] || ['#9b6bff', '']; let b = ''; try { b = L[2] ? L[2]() : ''; } catch (e) { logErr('more:badge', e); }
  return `<button data-more="${id}" class="mt mt-${id}" style="--mc:${L[0]}"><span class="mtic">${ic(spr, c, 30)}</span><span class="mtx"><b>${n}</b>${L[1] ? `<small>${L[1]}</small>` : ''}</span>${b !== '' && b != null ? `<em class="mtb">${b}</em>` : ''}${id === 'story' && typeof storyNew === 'function' && storyNew() ? '<span class="mnew">NEU</span>' : ''}</button>`; }
/* v3.201: Kopf des Mehr-Reiters – „Hauptquartier“ mit Pixelmonster und kleinen Zahlen (antippbar) */
function moreHero() {
  const p = S.pet, ok = p && p.stage > 0 && !p.dead, achN = Object.keys(S.ach || {}).length, achT = ACHIEVEMENTS.length, dN = (S.diary || []).length, fN = (S.photos || []).length;
  const tile = (id, n, l) => `<button class="mhq-t" data-more="${id}"><b>${n}</b><small>${l}</small></button>`;
  return `<div class="mhq"><div class="mhq-sky"><i class="s1"></i><i class="s2"></i><i class="s3"></i></div><div class="mhq-top"><div class="mhq-sign"><small>WILLKOMMEN IM</small><b>HAUPTQUARTIER</b></div>${ok ? `<div class="mhq-pet">${icPet(p, 60, 'happy')}</div>` : ''}</div>
    <div class="mhq-row">${tile('ach', achN + '/' + achT, 'Erfolge')}${tile('mood', dN, 'Tagebuch')}${tile('album', fN, 'Fotos')}</div></div>`;
}
/* v3.351 (Andi, L7): „System“ ganz unten, darin Daten · Firewall / Hilfe & FAQ · Einstellungen (2×2, links oben beginnend) */
const MORE_ORDER = {System: ['data', 'firewall', 'help', 'settings']};
const moreSort = g => ([a], [b]) => { const O = MORE_ORDER[g]; if (!O) return 0; const i = x => { const n = O.indexOf(x); return n < 0 ? 99 : n; }; return i(a) - i(b); };
function viewMore() { const groups = ['Fortschritt', 'Leben', 'Pixelmonster', 'Pixel Me & Gerät', 'PX-OS', 'System']; const GC = {Fortschritt: '#ffd23f', Leben: '#58d26b', Pixelmonster: '#ff8fc7', 'Pixel Me & Gerät': '#9b6bff', System: '#5ce1e6', 'PX-OS': '#3fdc6a'}; return tutor('more') + moreHero() + (S.dev ? `<div class="panel devmore"><b class="px">ENTWICKLERMODUS AKTIV</b><p class="muted">Du bist im getrennten Testprofil. Dein echtes Profil bleibt unberührt.</p><div class="row" style="gap:6px"><button class="btn pri grow" data-more="dev">Entwickler-Menü</button><button class="btn bad" data-devoff="1">Ausschalten</button></div></div>` : '') + newItemsHtml() + groups.map(g => `<div class="panel morepanel" style="--tc:${GC[g]}"><h3>${esc(g.toUpperCase())}</h3><div class="menu">${Object.entries(MORE).filter(([id, v]) => v[4] === g && id !== 'dev').sort(moreSort(g)).map(([id, [n, spr, , c]]) => moreTile(id, n, spr, c)).join('')}</div></div>`).join(''); }
function invModal() {
  const p = S.pet; const items = ITEMS.filter(i => CONSUMABLE(i.type) && S.inv[i.id] > 0); const toys = ITEMS.filter(i => i.type === 'toy' && S.owned[i.id]); const upg = ITEMS.filter(i => i.type === 'upg' && S.owned[i.id]);
  const row = i => `<button class="bagit" data-ii="${i.id}">${icItem(i.id, 34)}<span class="grow"><b>${esc(i.name)}${S.inv[i.id] ? ` <em>×${S.inv[i.id]}</em>` : ''}</b><small>${esc(i.desc || '')}</small></span><i>›</i></button>`;
  const g = (arr, empty) => arr.length ? `<div class="baglist">${arr.map(row).join('')}</div>` : `<p class="muted">${empty}</p>`;
  const fx = []; const left = t => fmtLeft(t - now()).replace(/^(\d+):/, (m, x) => x >= 60 ? Math.floor(x / 60) + ' Std. ' + (x % 60) + ':' : m);
  if (p && p.frozenUntil > now()) fx.push(['kryo', 'Kryo-Kapsel aktiv', `Eingefroren – Bedürfnisse sinken nicht. Noch ${left(p.frozenUntil)}`]);
  if (p && p.vitaminUntil > now()) fx.push(['vitamin', 'Vitamin-Schutz', `Kein Krankwerden. Noch ${left(p.vitaminUntil)}`]);
  if (S.xpBoostUntil > now()) fx.push(['xptrank', 'Doppel-XP', `Noch ${left(S.xpBoostUntil)}`]);
  const body = openModal('Rucksack', `<p class="hint" style="margin-top:0">Hier liegt alles, was du gekauft oder gefunden hast. Tippe ein Teil an, um es zu benutzen.</p>
    ${fx.length ? `<h4 class="sub">Gerade aktiv</h4><div class="baglist">${fx.map(([id, n, t]) => `<div class="bagit bagfx">${icItem(id, 34)}<span class="grow"><b>${n}</b><small>${t}</small></span></div>`).join('')}</div>` : ''}
    ${typeof fwBagHtml === 'function' ? fwBagHtml() : ''}<h4 class="sub">Verbrauchbar</h4>${g(items, 'Leer – Futter, Tränke und Kapseln gibt es im Shop.')}<h4 class="sub">Spielzeug</h4>${g(toys, 'Noch kein Spielzeug.')}<h4 class="sub">Upgrades</h4>${g(upg, 'Noch keine Upgrades.')}`); readable(body);
  body.querySelectorAll('[data-ii]').forEach(b => b.onclick = () => { modalBackSet(() => invModal()); itemModal(b.dataset.ii); });
  { const fb = body.querySelector('#fwbag'); if (fb) fb.onclick = () => fwModal(); } // v3.187: Datenträger → Update-Fenster // v3.166: nach dem Benutzen zurück in den Rucksack
}

