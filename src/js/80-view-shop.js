/* ================= VIEW: SHOP ================= */
const RAR_ORDER = {C: 0, R: 1, E: 2, L: 3};
function shopItems(grp) {
  const ev = activeEvent();
  if (grp === 'event') return ITEMS.filter(i => i.ev && ev && i.ev === ev.id);
  if (grp === 'outfit') return ITEMS.filter(i => ACC_SLOTS.includes(i.type) && !i.ev);
  if (grp === 'device') return ITEMS.filter(i => (i.type === 'shell' || i.type === 'lcd') && !i.free);
  return ITEMS.filter(i => i.type === grp && !i.ev && !i.free && !i.cooked);
}
function sortItems(arr) { const s = S.ui.shopSort; const a = arr.slice(); if (s === 'price') a.sort((x, y) => x.price - y.price); if (s === 'price_d') a.sort((x, y) => y.price - x.price); if (s === 'name') a.sort((x, y) => x.name.localeCompare(y.name)); if (s === 'rar') a.sort((x, y) => (RAR_ORDER[y.rar] || 0) - (RAR_ORDER[x.rar] || 0)); return a; }
function shopCard(i) { const own = S.owned[i.id]; const cnt = S.inv[i.id]; const rc = i.rar ? RAR[i.rar].c : '#1a1030'; return `<button class="shopit" data-item="${i.id}" style="--rc:${rc}">${shopIsFav(i.id) ? '<span class="sfavmark" aria-label="Favorit">★</span>' : ''}${icItem(i.id)}<span class="nm">${esc(i.name)}</span>${i.rar ? `<span class="rar">${RAR[i.rar].n}</span>` : ''}<span class="pr" style="${own ? 'background:#e2f8e2;color:#1d6b2a' : ''}">${own ? '✓ GEHÖRT DIR' : i.loot ? 'NUR BEUTE' : '● ' + i.price + ' M'}</span>${own ? '<span class="own">✓</span>' : cnt ? `<span class="own">×${cnt}</span>` : ''}${S.seen[i.id] === false ? '<span class="new">NEU</span>' : ''}</button>`; }
/* v3.348 (Andi, F8): Der Shop ist ein reiner Shop. Obergruppen darüber, damit man schneller findet:
   Pixelmon = alles, was das Pixelmonster isst, trägt, spielt oder benutzt · Zuhause & Gerät = Zimmer, Deko, Upgrades fürs Zuhause, Gehäuse/Displays
   Belohnungen = echte Belohnungen fürs eigene Leben (und Event-Items). Kein Inhalt fällt weg, nur die Ebene darüber ist neu.
   v3.349 (Andi): keine großen Obergruppen-Karten zum Aufklappen – alle Bereiche als kleine Knöpfe sofort sichtbar, unter einer
   schmalen Überschrift je Obergruppe (Pixelmon · Zuhause & Gerät · Belohnungen). */
const SHOP_SUPER = [
  {id: 'pet', n: 'Pixelmon', d: 'Essen, Spielzeug, Outfit, Spezial', grps: ['food', 'toy', 'outfit', 'special']},
  {id: 'home', n: 'Zuhause & Gerät', d: 'Hintergründe, Deko, Upgrades, Gehäuse', grps: ['bg', 'deco', 'upg', 'device']},
  {id: 'life', n: 'Belohnungen', d: 'Echte Belohnungen für dich', grps: ['reward', 'event']}];
const shopSuperOf = g => SHOP_SUPER.find(x => x.grps.includes(g)) || SHOP_SUPER[0];
const SHOP_EVENTS = false; // Event-Items im Shop vorerst ausgeblendet (später wieder einschalten)
function viewShop() {
  const ev = SHOP_EVENTS ? activeEvent() : null; if ((!ev && S.ui.shopGrp === 'event') || !SHOP_GROUPS.some(g => g.id === S.ui.shopGrp)) S.ui.shopGrp = SHOP_GROUPS[0].id; const grp = S.ui.shopGrp; const SUP = shopSuperOf(grp); const G = SHOP_GROUPS.find(g => g.id === grp) || SHOP_GROUPS[0];
  let h = tutor('shop') + `<div class="panel"><h3><span>PIXEL-SHOP</span><span class="pill">${ITEMS.filter(i => !i.free && S.owned[i.id]).length}/${ITEMS.filter(i => !i.free && !CONSUMABLE(i.type)).length} GESAMMELT</span></h3>${ev && grp !== 'event' ? `<button class="evline" data-sg="event" style="--ec:${ev.col}">★ ${esc(ev.name)}: limitierte Items →</button>` : ''}
    <div class="shopcats">${SHOP_SUPER.map(x => { const gs = SHOP_GROUPS.filter(g => x.grps.includes(g.id) && (g.id !== 'event' || ev)); return gs.length ? `<div class="shopcat shopcat-${x.id}"><span class="shopcl">${esc(x.n)}</span><div class="shopcc">${gs.map(g => `<button type="button" class="chip ${grp === g.id ? 'on' : ''}" data-sg="${g.id}" aria-pressed="${grp === g.id ? 'true' : 'false'}">${esc(g.n)}</button>`).join('')}</div></div>` : ''; }).join('')}</div>
    ${grp !== 'reward' ? `<div class="row" style="gap:6px"><select id="ssort" style="flex:1"><option value="price" ${S.ui.shopSort === 'price' ? 'selected' : ''}>Preis aufsteigend</option><option value="price_d" ${S.ui.shopSort === 'price_d' ? 'selected' : ''}>Preis absteigend</option><option value="rar" ${S.ui.shopSort === 'rar' ? 'selected' : ''}>Seltenheit</option><option value="name" ${S.ui.shopSort === 'name' ? 'selected' : ''}>Name</option></select><button class="chip sfavbtn ${S.ui.shopFav ? 'on' : ''}" id="sfav" aria-pressed="${S.ui.shopFav ? 'true' : 'false'}">★ FAVORITEN</button></div>` : ''}</div>`;
  if (grp === 'reward') {
    h += `<div class="panel rwpanel">${secHead('ECHTE BELOHNUNGEN', 'Gönn dir im echten Leben etwas – bezahlt mit hart erkämpften Münzen', '<button class="btn sm" id="radd">+ EIGENE</button>')}${S.rewards.map(r => `<div class="item"><div class="grow"><b>${esc(r.title)}</b><br><span class="pr">${r.cost} M</span></div><button class="btn sm ok" data-redeem="${r.id}" ${S.coins < r.cost ? 'disabled' : ''}>Einlösen</button><button class="btn sm" data-rdel="${r.id}">X</button></div>`).join('') || '<p class="muted">Noch keine Belohnungen.</p>'}</div>`;
    return h;
  }
  let items = shopItems(grp); if (S.ui.shopFav) { items = items.filter(i => shopIsFav(i.id)); if (!items.length) return h + `<div class="panel sfavempty"><div class="sfavstar">★</div><b>Noch keine Favoriten in „${esc(G.n)}“</b><p>Tippe ein Item an und markiere es im Fenster mit dem <b>Stern</b>. Mit „★ Favoriten“ siehst du dann nur deine Lieblinge.</p></div>`; } /* v3.220: Favoriten statt „Nur neue“ */
  if (grp === 'device' || grp === 'bg') h += `<button type="button" class="panel shopds" data-shopds="${grp === 'bg' ? 'bg' : 'stk'}"><b>${grp === 'bg' ? 'Eigene Foto-Hintergründe' : 'Sticker, Pixel-Update, eigene Fotos'}</b><small>${grp === 'bg' ? 'Foto machen oder wählen' : 'Alles fürs Gerät'} – jetzt in Gerät &amp; Design</small><em aria-hidden="true">›</em></button>`; /* v3.348 (F2–F4): Gerät-Sachen stehen in Gerät & Design */
  if (G.sub) { let first = true; G.sub.forEach(([k, n]) => { const sub = sortItems(items.filter(i => G.key ? i[G.key] === k : grp === 'food' ? i.kind === k : grp === 'upg' ? i.grp === k : grp === 'deco' ? i.slot === k : i.type === k)); /* v3.210: G.key = Feld der Untergruppe (Deko: Thema, Spielzeug/Spezial: sg) */ if (!sub.length) return; const key = 'shop_' + grp + '_' + k; first = false; /* v3.257: Standard aus foldSec (bis 6 Artikel offen) */
    const nNew = sub.filter(i => i.neu && !S.owned[i.id]).length, nOwn = sub.filter(i => S.owned[i.id]).length; h += `<div class="panel shopfold">${foldSec(key, n, sub.length, `<div class="grid3">${sub.map(shopCard).join('')}</div>`, (nNew ? nNew + ' neu · ' : '') + nOwn + ' gesammelt')}</div>`; }); }
  else h += `<div class="panel"><div class="grid3">${grp === 'bg' ? bgGridHtml(items, shopCard, sortItems) : sortItems(items).map(shopCard).join('')}</div></div>`;
  if (grp === 'outfit') h += `<p class="hint center">Getragene Outfits geben XP-Bonus: gewöhnlich +2 %, selten +4 %, episch +7 %, legendär +12 %.</p>`;
  if (grp === 'food') h += `<p class="hint center">Reisbällchen und Bonbons sind immer gratis.</p>`;
  return h;
}
function bindShop() {
  const on = (sel, f) => document.querySelectorAll(sel).forEach(b => b.onclick = () => f(b));
  on('[data-sg]', b => { S.ui.shopGrp = b.dataset.sg; S.ui.shopLast = Object.assign({}, S.ui.shopLast, {[shopSuperOf(b.dataset.sg).id]: b.dataset.sg}); sfx('sel'); save(); renderView(); });
  on('[data-shopds]', b => designSheet(b.dataset.shopds));
  on('button[data-item]', b => itemModal(b.dataset.item));
  const ss = $('#ssort'); if (ss) ss.onchange = e => { S.ui.shopSort = e.target.value; save(); renderView(); };
  on('#sfav', () => { S.ui.shopFav = !S.ui.shopFav; sfx('sel'); save(); renderView(); });
  on('[data-redeem]', b => { const r = S.rewards.find(x => x.id === b.dataset.redeem); if (S.coins < r.cost) return; S.coins -= r.cost; S.stats.rewards++; track('reward', {name: r.title, cost: r.cost}); sfx('chest'); openModal('Belohnung!', `<div class="center">${icItem('wuerfel', 80)}<p class="bigtxt">${esc(r.title)}</p><p>Du hast es dir verdient!</p></div>`); afterChange(); });
  on('[data-rdel]', b => { const r = S.rewards.find(x => x.id === b.dataset.rdel); if (!r) return; if (!b.dataset.sure) return sureBox(b, `Belohnung <b>${esc(r.title)}</b> löschen? Sie landet im Papierkorb.`, 'Ja, löschen'); const tid = trashPut('reward', r.title, r, r.cost + ' Münzen'); S.rewards = S.rewards.filter(x => x.id !== r.id); save(); renderView(); toast('Belohnung im Papierkorb. ' + trashUndoLink(tid), 8000); });
  on('#radd', () => { const body = openModal('Eigene Belohnung', `<div class="field"><label>Was gönnst du dir?</label><input id="rt" placeholder="z. B. Neues Manga"></div><div class="field"><label>Preis in Münzen</label><input id="rc" type="number" value="100"></div><button class="btn pri" id="rok">Speichern</button>`); $('#rok', body).onclick = () => { const t = $('#rt').value.trim(); if (!t) return; S.rewards.push({id: uid(), title: t, cost: Math.max(1, +$('#rc').value || 100)}); closeModal(); save(); renderView(); }; });
}
const CONSUMABLE = t => t === 'food' || t === 'special';
/* v3.220: Shop-Favoriten – Stern im Item-Fenster, gespeichert in S.shopFav {id: true} */
const shopIsFav = id => !!(S.shopFav && S.shopFav[id]);
function shopFavToggle(id) { S.shopFav = S.shopFav || {}; if (S.shopFav[id]) delete S.shopFav[id]; else S.shopFav[id] = true; save(); return !!S.shopFav[id]; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#ifav'); if (!b) return; const id = b.dataset.id || (window._ifavId); if (!id) return; const on = shopFavToggle(id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); sfx(on ? 'coin' : 'sel'); toast(on ? '★ Als Favorit gemerkt' : 'Favorit entfernt', 1400); if (S.ui.tab === 'shop') renderView(); });
function itemModal(id) {
  const it = ITEM[id]; const own = S.owned[id]; const cons = CONSUMABLE(it.type); const p = S.pet;
  if (S.seen[id] === false) { S.seen[id] = true; save(); }
  const slot = ACC_SLOTS.includes(it.type) ? it.type : null;
  const equipped = it.type === 'deco' ? decoHas(S.deco, id) : slot ? p && p.equip[slot] === id : it.type === 'bg' ? S.settings.bg === id : it.type === 'shell' ? S.settings.shell === id : it.type === 'lcd' ? S.settings.lcd === id : false;
  const typeName = {food: 'Essen', toy: 'Spielzeug', costume: 'Kostüm', head: 'Kopf', face: 'Gesicht', neck: 'Hals', back: 'Rücken', hold: 'In der Hand', aura: 'Aura', bg: 'Hintergrund', shell: 'Gehäuse', lcd: 'Display', upg: 'Upgrade', special: 'Spezial', deco: 'Deko (' + ({wand: 'Wand', boden: 'Boden', decke: 'Decke'}[it.slot] || '') + ')'}[it.type];
  let effect = ''; if (it.eff && it.type === 'food') effect = Object.entries(it.eff).map(([k, v]) => `${{h: 'Hunger', f: 'Laune', he: 'Gesundheit', e: 'Energie', w: 'Gewicht'}[k]} ${v > 0 ? '+' : ''}${v}`).join(' · ');
  if (it.type === 'toy') effect = `Laune +${it.eff.f}${it.eff.d ? ' · Disziplin +' + it.eff.d : ''}${it.eff.he ? ' · Gesundheit +' + it.eff.he : ''}${it.eff.e > 0 ? ' · Energie +' + it.eff.e : ''}${it.eff.b ? ' · Bindung +' + it.eff.b : ''} · alle 2 Std. nutzbar`;
  if (slot && it.rar) effect = `XP-Bonus beim Tragen: +${Math.round(RAR[it.rar].b * 100)} %`; if (it.type === 'costume') effect += '<br>Ersetzt den ganzen Look – Accessoires werden dabei abgelegt.';
  const canTint = has('farbeimer') && own && [...ACC_SLOTS, 'shell'].includes(it.type)   /* v3.258 (Andi): Spielzeug nicht mehr färbbar – draußen gibt es feste Grafiken */ && it.type !== 'aura' && it.type !== 'costume';
  let btns = '';
  if (cons) { btns += `<button class="btn pri" data-buy="1">Kaufen (${it.price})</button><button class="btn" data-buy="3">3× (${it.price * 3})</button>`; if (S.inv[id] > 0) btns += `<button class="btn ok" id="use">${it.type === 'food' ? 'Füttern' : 'Benutzen'}</button>`; }
  else if (!own) btns += it.loot ? '<span class="muted">Nur als Beute (Serien-Truhen, Gegner, Suchtfrei-Stufen)</span>' : `<button class="btn pri" data-buy="1" ${it.req && !has(it.req) ? 'disabled' : ''}>Kaufen (${it.price})</button>`;
  else if (slot || ['bg', 'shell', 'lcd', 'deco'].includes(it.type)) btns += `<button class="btn ${equipped ? '' : 'ok'}" id="equip">${equipped ? 'Ablegen' : slot ? 'Anziehen' : 'Benutzen'}</button>`;
  else if (it.type === 'toy') btns += `<button class="btn ok" id="use">Spielen</button>`;
  if (it.type === 'deco' && own && p && p.stage > 0 && !p.dead) btns += `<button class="btn sec" id="place">📍 Platzieren</button>`;
  if (canTint) btns += `<button class="btn sec" id="tint">Färben</button>`;
  if (modalBackActive()) btns += `<button class="btn sec" id="modback">‹ Zurück</button>`; // v3.166: aus dem Rucksack geöffnet
  const body = openModal(esc(it.name), `<div class="row" style="align-items:flex-start">${icItem(id, 96)}<div class="grow"><span class="pill">${typeName}</span>${it.rar ? ` <span class="pill" style="background:${RAR[it.rar].c}">${RAR[it.rar].n}</span>` : ''}<p>${esc(it.desc || '')}</p>${effect ? `<p class="muted">${effect}</p>` : ''}${it.req && !has(it.req) ? `<p class="muted">Benötigt: ${ITEM[it.req].name}</p>` : ''}${cons && S.inv[id] ? `<p>Im Rucksack: <b>${S.inv[id]}</b></p>` : ''}<p class="px" style="font-size:9px">Du hast ${S.coins} Münzen</p></div><button class="ifav ${shopIsFav(id) ? 'on' : ''}" id="ifav" data-id="${id}" aria-pressed="${shopIsFav(id) ? 'true' : 'false'}" title="Als Favorit merken">★</button></div>${btnRow(btns)}<div id="tintbox"></div>`);
  body.classList.add('shopwin'); body.style.setProperty('--rc', it.rar ? RAR[it.rar].c : '#ff5ca8'); /* v3.216: Kauf-Fenster wie ein kleiner Laden (Markise, Schaufenster, Theke) */
  body.insertAdjacentHTML('afterbegin', '<div class="shopawn" aria-hidden="true"></div>');
  // Direkte Anprobe-Vorschau: so sieht es an deinem Pixelmonster / in deinem Zimmer aus
  if (p && p.stage > 0 && !p.dead && (slot || it.type === 'bg' || it.type === 'deco')) {
    body.querySelector('.shopawn').insertAdjacentHTML('afterend', `<div class="trypv"><canvas id="trycv" width="80" height="64"></canvas><span>${own ? 'VORSCHAU' : 'ANPROBE'}</span></div>`);
    let fr = 0; const tcv = $('#trycv', body); const drawTry = () => { if (!tcv.isConnected) return clearInterval(window._tryIv); const c = tcv.getContext('2d'); c.imageSmoothingEnabled = false; const old = LCD_MODE; LCD_MODE = false;
      const deco = Object.assign({}, S.deco); if (it.type === 'deco') deco[id] = id; const eq = Object.assign({}, p.equip); if (slot) eq[slot] = id;
      drawBG(c, it.type === 'bg' ? id : S.settings.bg, fr, false); const dpos = Object.assign({}, S.decoPos); try { drawDeco(c, fr, false, deco, dpos); } catch (e) { logErr('80:66', e); }
      const m = buildMonster(p.line, p.stage, {mood: 'happy', shiny: p.shiny, frame: fr, look: p.look, step: fr % 8 < 4}); drawPet(c, m, 40, GROUND - m.geo.bottom, eq, fr); LCD_MODE = old; fr++; };
    clearInterval(window._tryIv); window._tryIv = setInterval(() => { if (!tcv.isConnected) return clearInterval(window._tryIv); if (document.hidden || previewStill()) return; drawTry(); }, 150); drawTry();   /* v3.367 K1: Anprobe steht bei „Bewegung reduzieren“ und im Hintergrund */
  }
  body.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => buy(id, +b.dataset.buy));
  const mbk = $('#modback', body); if (mbk) mbk.onclick = () => modalAfterUse();
  const u = $('#use', body); if (u) u.onclick = () => { if (it.type === 'food') feed(id); else if (it.type === 'toy') useToy(id); else useSpecial(id); };
  const eq = $('#equip', body); if (eq) eq.onclick = () => { if (it.type === 'deco') { S.decoPos = S.decoPos || {}; decoToggle(S.deco, S.decoPos, id); } else if (slot) { if (!p || p.stage === 0) return toast('Erst schlüpfen lassen!'); p.equip[slot] = equipped ? null : id; if (!equipped) { const had = slot === 'costume' ? ACC_SLOTS.some(s => s !== 'costume' && p.equip[s]) : !!p.equip.costume; equipExclusive(p.equip, slot, id); if (had) setTimeout(() => toast(slot === 'costume' ? 'Kostüm an – Accessoires wurden abgelegt.' : 'Kostüm ausgezogen.'), 50); } } else if (it.type === 'bg') S.settings.bg = equipped ? 'bg_zimmer' : id; else if (it.type === 'shell') { S.settings.shell = equipped ? 'sh_lila' : id; if (!equipped) setTimeout(() => toast(`Gehäuse gilt für ${S.settings.frame === 'console' ? 'die Konsole' : 'das Ei'}.`), 60); } else S.settings.lcd = equipped ? 'lcd_farbe' : id; sfx('ok'); checkAch(); save(); closeModal(); renderView(); };
  const plc = $('#place', body); if (plc) plc.onclick = () => { // öffnet den Aussehen-Editor mit dieser Deko, direkt zum Verschieben
    if (S.trip) { sfx('no'); return toast(`✈️ ${esc(p.name || 'Dein Pixelmonster')} ist gerade auf Ausflug – das geht wieder, wenn es zurück ist.`); }
    if (!decoHas(S.deco, id)) { S.decoPos = S.decoPos || {}; decoToggle(S.deco, S.decoPos, id); save(); } // v3.67: Platzieren legt die Deko sofort fest
    lookDraft = lookLive(p); // v3.142: Entwurf = gespeicherter Stand (gespeichert wird sofort)
    lookSel = id; sfx('sel'); lookModal('room'); }; // v3.161: die Deko selbst auswählen (vorher der Platzname)
  const tb = $('#tint', body); if (tb) tb.onclick = () => { $('#tintbox').innerHTML = `<div class="field"><label>Farbe wählen</label><div class="row wrap">${TINTS.map(c => `<button data-tc="${c}" class="swatch" style="background:${c}"></button>`).join('')}<button class="btn sm" data-tc="">Original</button></div></div>`; $('#tintbox').querySelectorAll('[data-tc]').forEach(x => x.onclick = () => { if (x.dataset.tc) S.tint[id] = x.dataset.tc; else delete S.tint[id]; sfx('ok'); save(); itemModal(id); renderView(); }); };
}
function buy(id, n = 1) {
  const it = ITEM[id]; const cost = it.price * n; if (S.coins < cost) { sfx('no'); return toast('Nicht genug Münzen. Erledige Quests!'); }
  S.coins -= cost; S.stats.bought += n; track('buy', {item: id, name: it.name, n, cost});
  if (CONSUMABLE(it.type)) S.inv[id] = (S.inv[id] || 0) + n; else { S.owned[id] = true; S.seen[id] = true; }
  if (typeof lifeSoon === 'function') lifeSoon(CONSUMABLE(it.type) ? 'good_item' : 'new_item', 800); // v3.159: Pixelmon freut sich (sobald du wieder bei ihm bist)
  if (ACC_SLOTS.includes(it.type) && it.type !== 'costume' && S.pet && S.pet.stage > 0 && !S.pet.equip[it.type] && !S.pet.equip.costume) S.pet.equip[it.type] = id;
  sfx('buy'); toast(`<b>GEKAUFT!</b> ${esc(it.name)}${n > 1 ? ' ×' + n : ''}`); checkAch(); save(); renderTop(); itemModal(id); renderView();
}
function useSpecial(id) {
  const p = S.pet; if (!(S.inv[id] > 0)) return;
  if (['medizin', 'vitamin', 'elixier'].includes(id)) return medicine(id);
  if (id === 'kryo') { if (!needAlive()) return; S.inv[id]--; p.frozenUntil = now() + 864e5; toast('Eingefroren für 24 Std.'); }
  else if (id === 'xptrank') { S.inv[id]--; S.xpBoostUntil = now() + 36e5; toast('Doppel-XP für 1 Stunde!'); }
  else if (id === 'bruter') { if (!p || p.stage !== 0) return toast('Nur für Eier.'); S.inv[id]--; p.hatchAt = now(); hatch(); }
  else if (id === 'evostein') { if (!needAlive()) return; S.inv[id]--; gainXP(600); toast('+600 XP!'); }
  else if (id === 'wuerfel') { S.inv[id]--; save(); return openChest(true); }
  else if (id === 'phoenix') return toast('Die Phönix-Feder benutzt du im Friedhof.');
  else if (SPECIAL_FX[id]) { const r = SPECIAL_FX[id](p); if (r === false) return; S.inv[id]--; }
  track('buy', {use: id}); sfx('ok'); save(); if (id === 'bruter') closeModal(); else modalAfterUse(); renderView(); // Ei schlüpft: Fenster zu, sonst zurück in den Rucksack
}

