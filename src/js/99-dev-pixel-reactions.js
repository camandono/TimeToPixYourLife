/* ==========================================================================
   DEV Pixel-FX · REAKTIONEN (kurze, kontextbezogene Antworten des echten Pixelmons)
   Ideen stammen aus v3.121 (Freude, Schreck, Neugier, Schmollen, Lachen, Hüpfer, Winken, Gähnen,
   Strecken, Niesen, Freudensprung, Wut) – hier mit Gesichtsausdrücken, Requisiten, Staub und Schatten
   komplett neu gebaut. Katalog-Metadaten: 98-dev-pixel-content.js (runner 'pfx').
   Jede Funktion bekommt t (Sekunden) und den Anker a (Geometrie des Monsters in diesem Frame).
   ========================================================================== */
const PFX_SIDES = [-1, 1];

/* Gliedmaßen-/Kopf-Bausteine (v3.124). Posen liefern armL/armR (0…1), legL/legR (Pixel), turn (-1 links … +1 rechts), nod (-1 Nacken … +1 Kinn runter).
   Wo es keine Arme/Beine gibt (Qualle, Elefant-Arme, Stufe 1–2), bleibt der Rest der Pose lesbar: Gesicht, Kopf, Hüpfen, Requisiten. */
function pfxStompLegs(t, hits, lead = 0.2, lift = 2) { // Beine heben sich abwechselnd, direkt vor jedem Aufstampfen (hits = Zeitpunkte)
  for (let i = 0; i < hits.length; i++) if (t >= hits[i] - lead && t < hits[i]) return i % 2 ? { legL: 0, legR: lift } : { legL: lift, legR: 0 };
  return { legL: 0, legR: 0 };
}
Object.assign(PFX_GLYPH, { X: ['#.#', '#.#', '.#.', '#.#', '#.#'], V: ['..#', '..#', '#.#', '.#.', '...'] }); // für „Nein“-/„Ja“-Blase

/* gemeinsame Bausteine */
function pfxLieDir(t) { return t < 0.75 ? 1 : (Math.floor((t - 0.75) / 0.7) % 2 ? -1 : 1); } // Wälz-Richtung: wechselt alle 0,7 s
function pfxLandingDust(c, t, a, tl) { // Staub links/rechts der Füße, 3 Bilder à 0,1 s
  const k = Math.floor((t - tl) / 0.1);
  if (k < 0 || k > 2) return;
  PFX_SIDES.forEach(s => pfxDust(c, a.ox + s * (a.g.brx - 1), GROUND, k, s));
}
function pfxRise(c, rows, x, y0, t, start, life, rise, sway = 1) { // Symbol, das nach oben schwebt (auf Zweien)
  const k = (t - start) / life; if (k < 0 || k > 1) return;
  const y = Math.round(y0 - k * rise), x2 = x + ((pfxTick(t, 6) % 2) ? sway : 0);
  if (y < PFX_TOP) return;
  pfxSpr(c, rows, Math.round(x2), y);
}
function pfxTears(c, t, a, t0, t1) { // Freudentränen fliegen im Bogen aus den Augen
  if (t < t0 || t > t1) return;
  PFX_SIDES.forEach((s, j) => {
    const k = ((t - t0) * 2 + j * 0.5) % 1, ex = s < 0 ? a.eyeL : a.eyeR;
    const x = ex + s * Math.round(k * 6), y = a.eye - Math.round(k * 3) + Math.round(k * k * 9);
    pfxPx(c, x, y, 'b'); pfxPx(c, x, y + 1, 'C'); pfxPx(c, x - s, y, 'c');
  });
}
function pfxAnger(c, t, a, side, big = false) { // Zornes-Symbol am Kopf, blinkt auf Zweien
  if (pfxTick(t, 8) % 4 === 3) return;
  const sp = pfxSpot(a, 6, 6, side, 0), nudge = pfxTick(t, 8) % 2 ? 1 : 0;
  pfxSpr(c, PFX_SPRITES.anger, sp.x + (side > 0 ? nudge : -nudge), sp.y);
}
function pfxSteam(c, t, a, t0, t1) { // dampfende Pünktchen links/rechts vom Kopf
  if (t < t0 || t > t1) return;
  PFX_SIDES.forEach((s, j) => {
    const k = ((t - t0) * 2.4 + j * 0.5) % 1, y = Math.round(a.top + 6 - k * 9);
    if (y < PFX_TOP) return;
    pfxSpr(c, PFX_SPRITES.steam, a.ox + s * (a.g.rx + 1 + Math.round(k * 2)) - 1, y);
  });
}

Object.assign(PFX_DEFS, {

  /* 😊 Freude · drei Hüpfer, Herzchen steigen auf, Staub bei jeder Landung */
  'react-happy': {
    dur: 1.8, sound: 'happy',
    pose(t) {
      const h = pfxHops(t, 0.1, 3, 0.4, 4), air = h.air > 0.5;
      const landing = (h.idx >= 0 && (h.local < 0.12 || h.local > 0.88)) || t < 0.1;
      const ar = h.air > 1.5 ? 1 : landing ? 0 : 0.5;                    // Arme: in der Luft hoch, beim Landen runter
      return { dy: -h.air, armL: ar, armR: ar, legL: air ? 1 : 0, legR: air ? 1 : 0, turn: air ? [-1, 1, 0][h.idx] : 0, mood: 'happy', squash: landing ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      for (let i = 0; i < 3; i++) {
        const s = i % 2 ? 1 : -1;
        pfxRise(c, PFX_SPRITES.heartS, a.ox + s * (a.g.rx + 3 + (i === 2 ? -5 : 0)) - 2, a.top + 6, t, 0.35 + i * 0.3, 1.0, 13);
      }
      [0.5, 0.9, 1.3].forEach(tl => pfxLandingDust(c, t, a, tl));
      const h = pfxHops(t, 0.1, 3, 0.4, 4);
      if (h.air > 2.2 && pfxTick(t) % 2) pfxSpr(c, PFX_SPRITES.sparkleS, a.ox + (h.idx % 2 ? 1 : -1) * (a.g.rx + 3) - 1, Math.max(PFX_TOP, a.top + 2));
    }
  },

  /* 😮 Erschrecken · Hochschrecken, „!“-Blase, Schocklinien, Schweißtropfen, zitternde Hocke */
  'react-surprise': {
    dur: 1.2, sound: 'no',
    pose(t) { // Hochschrecken, zurückweichen, Blick zur Gefahr (rechts), Hände abwehrend, zitternd
      const base = t < 0.12 ? -1 : t < 1.0 ? -2 : t < 1.1 ? -1 : 0;
      if (t < 0.12) return { dy: -3, dx: base, mood: 'surprised', armL: 1, armR: 1, legL: 2, legR: 1, turn: 1 };
      const tremble = t < 1.0 ? (pfxTick(t, 16) % 2 ? 1 : -1) : 0;
      return { dy: t < 0.25 ? -1 : 0, dx: base + (t > 0.25 ? tremble : 0), mood: 'surprised', squash: t > 0.2 ? 1 : 0, armL: t < 0.45 ? 1 : t < 1.0 ? 0.6 : 0, armR: t < 0.45 ? 1 : t < 1.0 ? 0.6 : 0, legL: t < 0.3 ? 2 : 0, turn: t < 1.0 ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t < 0.55 && (t < 0.25 || pfxTick(t) % 2 === 0)) { // Schocklinien
        const y = Math.max(PFX_TOP, a.top + 3);
        [[-2, 0], [-3, -1], [-4, -2]].forEach(([dx, dy]) => pfxPx(c, a.ox - a.g.rx + dx, y + dy, 'k'));
        [[2, 0], [3, -1], [4, -2]].forEach(([dx, dy]) => pfxPx(c, a.ox + a.g.rx + dx, y + dy, 'k'));
      }
      if (t > 0.05 && t < 1.05) { const sp = pfxSpot(a, 9, 11, 1, 1); pfxBubble(c, sp.x, sp.y - (t < 0.2 ? 1 : 0), '!', 'r', t < 0.12 ? 0.3 : 1); }
      if (t > 0.4 && t < 1.1) { // Schweißtropfen rutscht am Kopf herunter
        const y = Math.min(a.eye + 6, a.top + 4 + Math.floor((t - 0.4) * 9));
        pfxSpr(c, PFX_SPRITES.drop, a.ox + a.g.rx - 3, y);
      }
    }
  },

  /* 👀 Neugierig · schaut links, dann rechts, „?“-Blase wippt, Glitzern im Auge */
  'react-curious': {
    dur: 1.8, sound: 'sel',
    pose(t) { // Kopf dreht erst nach links, dann nach rechts; Füße tippeln, am Ende ein „Aha“-Arm
      const look = t > 0.25 && t < 1.4, k = pfxTick(t, 6) % 2;
      const turn = t < 0.25 ? 0 : t < 0.8 ? -1 : t < 1.4 ? 1 : 0;
      return { turn, dx: look ? turn : 0, mood: 'idle', squash: 0, dy: look && k ? -1 : 0, legL: look && k ? 1 : 0, legR: look && !k ? 1 : 0, armL: 0, armR: t > 0.95 && t < 1.5 ? 0.6 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.15 && t < 1.6) { const sp = pfxSpot(a, 9, 11, 1, 1); pfxBubble(c, sp.x, sp.y - (pfxTick(t, 4) % 2), '?', 'b', t < 0.25 ? 0.3 : 1); }
      if (t > 1.0 && t < 1.4 && pfxTick(t) % 2) pfxSpr(c, PFX_SPRITES.sparkleS, a.eyeR + 1, a.eye - 3);
    }
  },

  /* 😤 Schmollen · stampft, Zorn-Symbol, Dampf, Staub bei jedem Stampfer */
  'react-grumble': {
    dur: 1.8, sound: 'no',
    pose(t) { // wendet sich beleidigt ab (Kopf nach links) und stampft abwechselnd mit den Beinen auf
      const hits = [0.35, 0.75, 1.15];
      return Object.assign({ mood: 'angry', turn: t > 0.15 && t < 1.55 ? -1 : 0, dx: t < 0.9 ? (pfxTick(t, 14) % 2 ? 1 : -1) : 0, squash: hits.some(h => t >= h && t < h + 0.08) ? 1 : 0, armL: 0, armR: 0 }, pfxStompLegs(t, hits));
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.1 && t < 1.6) pfxAnger(c, t, a, -1);
      pfxSteam(c, t, a, 0.25, 1.5);
      [0.35, 0.75, 1.15].forEach(tl => pfxLandingDust(c, t, a, tl));
    }
  },

  /* 😂 Lachen · wippt und schüttelt sich, „HA HA“, Freudentränen fliegen */
  'react-laugh': {
    dur: 3.8, sound: 'happy',
    pose(t) { // Bauch halten (Arme tief, abwechselnd klopfend), Kopf in den Nacken, Füße tippeln
      const lol = t > 0.15 && t < 3.3, big = pfxArc(t, 0.05, 0.3, 3), k = pfxTick(t, 9) % 2;
      return { mood: 'happy', armL: lol ? (k ? 0.5 : 0.2) : 1, armR: lol ? (k ? 0.2 : 0.5) : 1, nod: lol && k ? -1 : 0, legL: lol && k ? 1 : 0, legR: lol && !k ? 1 : 0,
        dy: -big - (lol && k ? 1 : 0), dx: lol ? (pfxTick(t, 9) % 4 < 2 ? 1 : -1) : 0, squash: lol && k ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      pfxTears(c, t, a, 0.3, 3.3);
      if (t > 0.2 && t < 3.4 && pfxTick(t, 5) % 3 !== 2) {
        const side = Math.floor(t / 0.6) % 2 ? -1 : 1, sp = pfxSpot(a, 7, 5, side, 1);
        pfxText(c, 'HA', sp.x, sp.y - (pfxTick(t, 10) % 2), 'r');
      }
    }
  },

  /* 🤣 Lachkrampf am Boden · kippt um, wälzt sich, strampelt mit den Beinen, trommelt mit den Armen, steht kichernd wieder auf.
     Nutzt als Erste die Einzelgliedmaßen (armL/armR/legL/legR) und die Liegepose (rot). Auslöser: Bluescreen-Streich. */
  'react-laughfloor': {
    dur: 4.7, sound: 'laugh',
    pose(t) {
      const D = Math.PI / 2, Q = Math.PI / 8, q = r => Math.round(r / Q) * Q;
      const dir = pfxLieDir(t);
      if (t < 0.45) return { mood: 'happy', armsUp: true, dx: pfxTick(t, 14) % 2 ? 1 : -1, dy: -(pfxTick(t, 9) % 2), squash: pfxTick(t, 9) % 2 };
      if (t < 0.75) return { mood: 'happy', armsUp: true, rot: q(D * (t - 0.45) / 0.3), squash: 0 };
      if (t < 3.8) {
        const a = pfxTick(t, 9) % 2, thump = pfxTick(t, 9) % 2 ? 1 : 0;
        return { mood: 'happy', rot: dir * D, armL: a ? 1 : 0, armR: a ? 0 : 1, legL: a ? 2 : 0, legR: a ? 0 : 2, dy: -thump, nod: thump ? -1 : 0, squash: 0 };
      }
      if (t < 4.3) return { mood: 'happy', rot: q(dir * D * (1 - (t - 3.8) / 0.5)), armL: 1, armR: 1, squash: 0 };
      return { mood: 'happy', armsUp: true, dy: -pfxArc(t, 4.3, 0.3, 2), squash: t < 4.38 ? 1 : 0 };
    },
    back(c, t, a) {
      if (t > 0.55 && t < 4.1) { const L = pfxLie(a.g, a.ox, 1); for (let i = -L.hh; i <= L.hh; i++) if ((Math.round(i) + a.ox) % 2 === 0) pfxPx(c, L.cx + Math.round(i), GROUND, 'k'); }
      else pfxBackShadow(c, t, a);
    },
    front(c, t, a) {
      const L = pfxLie(a.g, a.ox, 1), dir = pfxLieDir(t);
      [0.75, 1.45, 2.15, 2.85].forEach(tl => { const k = Math.floor((t - tl) / 0.1); if (k >= 0 && k <= 2) PFX_SIDES.forEach(s => pfxDust(c, L.cx + s * (L.hh + 1), GROUND, k, s)); });
      if (t > 0.8 && t < 3.7) {
        const hx = L.cx + dir * L.hh;   // Kopfende: dort fliegen die Freudentränen
        [0, 1].forEach(j => { const k = ((t - 0.8) * 2 + j * 0.5) % 1, x = hx + dir * 2 + dir * Math.round(k * 4), y = GROUND - L.half - 2 - Math.round(k * 4) + Math.round(k * k * 9); pfxPx(c, x, y, 'b'); pfxPx(c, x, y + 1, 'C'); });
        if (pfxTick(t, 5) % 3 !== 2) { const side = Math.floor(t / 0.6) % 2 ? -1 : 1; pfxText(c, 'HA', clamp(L.cx + side * 8 - 3, 2, W - 10), clamp(GROUND - 2 * L.half - 9 - (pfxTick(t, 10) % 2), 11, 50), 'r'); }
      }
    }
  },

  /* 🐾 Kleiner Hüpfer · Anlauf-Hocke, ein Sprung, Landung mit Staub */
  'react-hop': {
    dur: 1.1, sound: 'ok',
    pose(t) { // Anlauf-Hocke (Kopf duckt), Sprung mit angezogenen Beinen und schwingenden Armen
      const air = pfxArc(t, 0.12, 0.5, 4), up = air > 0, crouch = t < 0.12 || (t > 0.62 && t < 0.74);
      return { dy: -air, mood: up ? 'happy' : null, squash: crouch ? 1 : 0, armL: up ? 0.7 : crouch ? 0.2 : 0, armR: up ? 0.7 : crouch ? 0.2 : 0, legL: up ? 1 : 0, legR: up ? 1 : 0, nod: t < 0.12 ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) { pfxLandingDust(c, t, a, 0.62); }
  },

  /* 👋 Winken · Arm schwenkt (falls vorhanden), drei Schwung-Bögen wachsen nach außen, Glitzer */
  'react-wave': {
    dur: 1.6, sound: 'sel',
    pose(t) { // EIN Arm (rechts) winkt hoch/halbhoch, der Kopf dreht sich zur Winkseite, kleines Wippen
      const w = t > 0.15 && t < 1.4, k = pfxTick(t, 7) % 2 === 0;
      return { mood: 'happy', turn: w ? 1 : 0, armL: 0, armR: w ? (k ? 1 : 0.5) : 0, dy: w && !k ? -1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.15 && t < 1.4) {
        const n = pfxTick(t, 9) % 4, y = clamp(a.top + Math.round(a.h * 0.22), 11, 40), x = a.right + 5;
        for (let i = 0; i < Math.min(3, n + 1); i++) {            // Bogen i: ')' in Tinte, Innenseite gelb
          const bx = x + i * 3;
          [[0, 0], [1, 1], [1, 2], [1, 3], [0, 4]].forEach(([dx, dy]) => pfxPx(c, bx + dx, y + dy, 'k'));
          [[0, 1], [0, 2], [0, 3]].forEach(([dx, dy]) => pfxPx(c, bx + dx, y + dy, 'y'));
        }
      }
      if (t > 1.1 && t < 1.55 && pfxTick(t) % 2) pfxSpr(c, PFX_SPRITES.sparkleL, a.right + 3, clamp(a.top + 1, 11, 30));
    }
  },

  /* 🥱 Gähnen · Maul auf, Arme hoch, Tränchen, ein „Z“ schwebt weg */
  'react-yawn': {
    dur: 2.1, sound: 'sel',
    pose(t) { // Arme heben sich langsam, Kopf in den Nacken beim Gähnen, danach nickt er müde nach unten
      const open = t > 0.25 && t < 1.3, up = t > 0.5 && t < 1.15, ar = up ? 1 : t > 0.35 && t < 1.3 ? 0.5 : 0;
      return { mood: open ? 'yawn' : 'tired', armL: ar, armR: ar, nod: open ? -1 : t >= 1.3 && t < 1.8 ? 1 : 0, dy: up ? -1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.9 && t < 1.7) { const y = a.eye + 1 + Math.floor((t - 0.9) * 4); pfxPx(c, a.eyeR + 1, y, 'C'); pfxPx(c, a.eyeR + 1, y + 1, 'c'); }
      if (t > 1.1 && t < 2.1) {
        const sp = pfxSpot(a, 9, 9, 1, 0), k = (t - 1.1) / 1.0, y = Math.max(11, sp.y + 3 - Math.round(k * 6));
        pfxText(c, 'Z', sp.x + Math.round(k * 2), y + 4, 'u');
        if (k > 0.3) pfxText(c, 'Z', sp.x + 5 + Math.round(k * 3), Math.max(11, y - 3), 'b');
      }
    }
  },

  /* 🙆 Strecken · Hocke, dann maximal lang mit Streckstrichen, zufriedenes Glitzern */
  'react-stretch': {
    dur: 1.6, sound: 'ok',
    pose(t) { // Hocke, dann auf Zehenspitzen mit senkrechten Armen und Kopf im Nacken, Arme sinken ab
      if (t < 0.35) return { squash: 1, mood: 'tired', armL: 0, armR: 0, nod: 1 };
      if (t < 1.05) return { dy: -1, armL: 1, armR: 1, legL: 1, legR: 1, nod: t > 0.55 ? -1 : 0, mood: 'happy' };
      return { mood: 'happy', armL: t < 1.25 ? 0.4 : 0, armR: t < 1.25 ? 0.4 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.4 && t < 1.05) PFX_SIDES.forEach(s => [0, 1].forEach(j => { // zwei Striche je Seite, laufen nach oben
        const y = a.eye + 4 - ((pfxTick(t, 10) + j * 2) % 4) * 3 - j * 2;
        if (y > 10) { const x = a.ox + s * (a.g.brx + 2 + j * 2); pfxRect(c, x, y, 1, 5 - j, 'k'); pfxRect(c, x + s, y + 1, 1, 3 - j, 'S'); }
      }));
      if (t > 1.0 && t < 1.5 && pfxTick(t) % 2) pfxSpr(c, PFX_SPRITES.sparkleL, a.right + 3, Math.max(PFX_TOP, a.top + 1));
    }
  },

  /* 🤧 Niesen · Luft holen, Pusch zurück, Tröpfchen spritzen in Bögen */
  'react-sneeze': {
    dur: 1.5, sound: 'spray',
    pose(t) { // Luft holen (Kopf in den Nacken, Arme hoch), Kopf schnellt nach vorn, Arme zucken, Nachbeben
      if (t < 0.5) return { squash: t > 0.15 ? 1 : 0, mood: 'tired', dy: t > 0.3 ? -1 : 0, nod: -1, armL: t > 0.3 ? 0.5 : 0, armR: t > 0.3 ? 0.5 : 0 };
      if (t < 0.62) return { dx: -2, mood: 'yawn', nod: 1, armL: 1, armR: 1, legL: 1 };
      if (t < 0.85) return { dx: -1, mood: 'tired', squash: 1, nod: 1, armL: 0.3, armR: 0.3 };
      return { mood: t < 1.1 ? 'tired' : null, nod: t < 1.1 ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.1 && t < 0.5) { const k = pfxTick(t, 10) % 3; PFX_SIDES.forEach(s => { pfxPx(c, a.ox + s * (5 - k), a.nose - 1, 'k'); pfxPx(c, a.ox + s * (7 - k), a.nose - 2, 'S'); }); }
      if (t >= 0.5 && t < 0.62 && pfxTick(t, 24) % 2 === 0) pfxSpr(c, PFX_SPRITES.sparkleS, a.right + 1, a.nose - 1);
      if (t >= 0.5 && t < 0.95) {
        const k = (t - 0.5) / 0.45, rnd = pfxRng(7);
        for (let i = 0; i < 8; i++) {
          const v = 5 + rnd() * 9, ang = (rnd() - 0.45) * 1.3;
          const x = Math.round(a.right + 1 + k * v), y = Math.round(a.nose + Math.sin(ang) * k * v * 0.7 + k * k * 6);
          pfxPx(c, x, y, i % 2 ? 'b' : 'C'); if (i % 3 === 0) pfxPx(c, x, y + 1, 'b');
        }
      }
    }
  },

  /* 🤸 Freudensprung · hoher Sprung, Glitzer kreist ums Monster, Druckwelle beim Landen */
  'react-spinjump': {
    dur: 1.5, sound: 'fanfare',
    pose(t) { // hoher Hocksprung: beide Arme hoch, Beine angezogen, Kopf „kreist“ (links–Mitte–rechts–Mitte)
      const air = pfxArc(t, 0.12, 0.75, 6);
      return { dy: -air, armL: 1, armR: 1, legL: air > 1 ? 2 : 0, legR: air > 1 ? 2 : 0, turn: air > 0.5 ? [-1, 0, 1, 0][pfxTick(t, 10) % 4] : 0, mood: 'happy', squash: (t < 0.12 || (t > 0.87 && t < 1.0)) ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.12 && t < 0.9) {
        const cx = a.ox, cy = (a.top + a.feet) / 2, rx = a.g.brx + 4, ry = a.h / 2 + 2;
        for (let i = 0; i < 4; i++) {
          const ang = (t - 0.12) * 11 + i * Math.PI / 2;
          const x = Math.round(cx + Math.cos(ang) * rx), y = Math.round(cy + Math.sin(ang) * ry * 0.55);
          if (y > 10) pfxSpr(c, (i + pfxTick(t, 8)) % 2 ? PFX_SPRITES.sparkleS : PFX_SPRITES.sparkleL, x - 1, y - 1);
        }
      }
      const k = Math.floor((t - 0.87) / 0.1);          // Druckwelle am Boden: Staubreihe wandert nach außen
      if (k >= 0 && k <= 3) PFX_SIDES.forEach(s => { pfxPx(c, a.ox + s * (a.g.brx + k * 3), GROUND, 's'); pfxPx(c, a.ox + s * (a.g.brx + k * 3 + 1), GROUND - 1, 'c'); pfxPx(c, a.ox + s * (a.g.brx + k * 3), GROUND - 2, 's'); });
    }
  },

  /* 😡 Wütend werden · tobt, Zornsymbole, Dampf, rotes Dither-Fenster, Funken */
  'react-rage': {
    dur: 4.2, sound: 'rage',
    pose(t) { // tobt: Fäuste im Wechsel, abwechselnd aufstampfen, Kopf schüttelt sich
      const amp = Math.max(0, Math.min(1, t / 0.6) * Math.min(1, (4.0 - t) / 0.5)), k = pfxTick(t, 9) % 2, m = pfxTick(t, 12) % 2;
      return {
        mood: 'angry', dx: Math.round((Math.sin(t * 7.3) * 11 + Math.sin(t * 17) * 3) * amp),
        dy: -Math.round(Math.abs(Math.sin(t * 9)) * 4 * amp), armL: k ? 1 : 0.2, armR: k ? 0.2 : 1, legL: m ? 2 : 0, legR: m ? 0 : 2,
        turn: amp > 0.3 ? (pfxTick(t, 10) % 2 ? 1 : -1) : 0, squash: pfxTick(t, 11) % 4 === 0 ? 1 : 0
      };
    },
    back(c, t, a) {
      pfxBackShadow(c, t, a);
      const red = typeof pfxReduced === 'function' && pfxReduced(); const part = red && (red.all || red.particles);
      if (!part && t > 0.3 && t < 3.9 && pfxTick(t, 6) % 3 !== 2) pfxRingBorder(c, 'r', pfxTick(t, 6));
    },
    front(c, t, a) {
      if (t > 0.2 && t < 4.0) { pfxAnger(c, t, a, 1); pfxAnger(c, t + 0.1, a, -1); }
      pfxSteam(c, t, a, 0.3, 3.9);
      const rnd = pfxRng(11 + pfxTick(t, 8));
      for (let i = 0; i < 5; i++) { const x = a.ox + Math.round((rnd() - 0.5) * (a.g.brx * 2 + 8)), y = a.top + Math.round(rnd() * a.h * 0.8) - 2; if (y > 10) pfxPx(c, x, y, i % 2 ? 'o' : 'y'); }
    }
  },

  /* 🙅 Nein · schüttelt den Kopf (Gesicht wandert links/rechts), eine Hand wehrt ab, „X“-Blase */
  'react-no': {
    dur: 1.4, sound: 'no',
    pose(t) {
      const sh = t > 0.15 && t < 1.15;
      return { mood: 'idle', turn: sh ? (Math.floor((t - 0.15) / 0.13) % 2 ? 1 : -1) : 0, armL: 0, armR: sh ? 0.8 : 0, dx: 0, squash: 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.1 && t < 1.25) { const sp = pfxSpot(a, 9, 11, 1, 1); pfxBubble(c, sp.x, sp.y - (pfxTick(t, 6) % 2), 'X', 'r', t < 0.2 ? 0.3 : 1); }
    }
  },

  /* 🙆 Ja · nickt zweimal (Gesicht wandert hoch/runter), fröhliche Augen, Haken-Blase */
  'react-yes': {
    dur: 1.4, sound: 'ok',
    pose(t) {
      const nk = t > 0.15 && t < 1.0, down = nk && Math.floor((t - 0.15) / 0.17) % 2 === 0;
      return { mood: 'happy', nod: down ? 1 : 0, dy: down ? 0 : (nk ? -1 : 0), armL: 0, armR: 0, squash: 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      if (t > 0.1 && t < 1.25) { const sp = pfxSpot(a, 9, 11, 1, 1); pfxBubble(c, sp.x, sp.y - (pfxTick(t, 6) % 2), 'V', 'g', t < 0.2 ? 0.3 : 1); }
    }
  }

});

/* ---------- v3.130: Gesichtsteile in den Reaktionen (Blick, Lider, Mund, Wangen, Nase) ----------
   face(t, pose) ergänzt die Pose um Gesichtswerte (siehe faceParts/faceMouth in 23-creatures.js). Bewegungslogik bleibt unverändert. */
const PFX_REACT_FACE = {
  'react-happy': (t, p) => ({ mouth: p.dy < -1 ? 'wide' : 'smile', mouthOpen: 2, cheek: 1 }),
  'react-surprise': t => ({ mouth: 'o', mouthOpen: t < 0.4 ? 3 : 2, gazeX: 1, gazeY: t < 0.3 ? -1 : 0, nose: t < 0.6 ? 'scrunch' : null }),
  'react-curious': (t, p) => ({ gazeX: p.turn ? Math.sign(p.turn) : (t > 1.4 ? 0 : -1), gazeY: t > 1.0 && t < 1.4 ? -1 : 0, mouth: t > 0.9 && t < 1.5 ? 'whistle' : 'flat', nose: t > 0.3 && t < 0.9 ? 'sniff' : null }),
  'react-grumble': t => ({ mouth: 'frown', cheek: 2, cheekCol: 'hot', nose: 'scrunch', gazeX: -1, lid: t > 1.2 ? 0.5 : 0 }),
  'react-laugh': t => ({ mouth: 'wide', mouthOpen: pfxTick(t, 8) % 2 ? 3 : 2, cheek: 2 }),
  'react-laughfloor': t => ({ mouth: t > 4.3 ? 'tongue' : 'wide', mouthOpen: pfxTick(t, 7) % 2 ? 3 : 2, cheek: 2, lid: t > 4.3 ? 0.5 : 0 }),
  'react-hop': (t, p) => ({ mouth: p.dy < 0 ? 'o' : 'smile', mouthOpen: 1 }),
  'react-wave': (t, p) => ({ mouth: p.armR > 0.8 ? 'grin' : 'smile', wink: t > 0.6 && t < 0.9 ? 1 : 0, cheek: 1 }),
  'react-yawn': t => ({ lid: t < 0.4 || t > 1.6 ? 0.5 : 0, nose: t > 0.4 && t < 1.2 ? 'scrunch' : null }),
  'react-stretch': t => ({ lid: t < 0.35 ? 0.5 : 0, mouth: t < 0.35 ? 'flat' : t < 1.05 ? 'o' : 'smile', mouthOpen: 2 }),
  'react-sneeze': t => t < 0.5 ? { nose: 'scrunch', lid: t > 0.2 ? 0.5 : 0, mouth: 'o', mouthOpen: t > 0.3 ? 2 : 1 }
    : t < 0.62 ? { lid: 1, mouth: 'wide', mouthOpen: 3, nose: 'scrunch' } : { nose: 'drip', mouth: 'flat', lid: 0.5 },
  'react-spinjump': (t, p) => ({ mouth: p.dy < -1 ? 'wide' : 'grin', mouthOpen: 3, cheek: 1 }),
  'react-rage': t => ({ mouth: pfxTick(t, 6) % 2 ? 'grin' : 'wide', mouthOpen: 2, cheek: 2, cheekCol: 'hot', nose: 'scrunch' }),
  'react-no': (t, p) => ({ mouth: 'frown', gazeX: p.turn ? Math.sign(p.turn) : 0, lid: t > 1.0 ? 0.5 : 0 }),
  'react-yes': t => ({ mouth: t > 0.2 ? 'grin' : 'smile', cheek: 1 })
};
Object.keys(PFX_REACT_FACE).forEach(id => { if (PFX_DEFS[id]) PFX_DEFS[id].face = PFX_REACT_FACE[id]; });

/* Clownsnase (Item „clownnase“ oder Clown-Kostüm): die Nase spielt mit – blinkt, glüht und hupt („HUP!“ + Ton). */
const PFX_CLOWN = { // Zeitpunkte zum Hupen und wie die Nase leuchtet
  'react-sneeze': { honk: [0.52], glow: 'flash' }, 'react-surprise': { honk: [0.05], glow: 'flash' },
  'react-laugh': { honk: [0.4, 1.6, 2.8], glow: 'blink' }, 'react-laughfloor': { honk: [0.6, 2.0, 3.4], glow: 'blink' },
  'react-happy': { honk: [0.62], glow: 'blink' }, 'react-spinjump': { honk: [0.75], glow: 'blink' },
  'react-rage': { honk: [0.6, 1.6, 2.6], glow: 'hot' }, 'react-yes': { honk: [0.3], glow: 'blink' }, 'react-wave': { honk: [], glow: 'blink' },
  'react-grumble': { honk: [], glow: 'hot' }, 'react-no': { honk: [], glow: 'none' }, 'react-curious': { honk: [], glow: 'blink' }
};
function pfxClownFx(c, t, a, id, st) {
  const cfg = PFX_CLOWN[id]; if (!cfg || !a.clown) return;
  const pose = (PFX_DEFS[id] && PFX_DEFS[id]._last) || {}, f = pfxFace(a, pose), x = a.ox + f.dx, y = a.p.equip && a.p.equip.costume === 'k_clown' ? a.eye + 3 + f.dy : a.eye + 3 + f.dy;
  const on = cfg.glow === 'blink' ? pfxTick(t, 6) % 2 === 0 : cfg.glow === 'hot' || (cfg.glow === 'flash' && cfg.honk.some(h => t > h && t < h + 0.3));
  if (on) { pfxPx(c, x - 1, y - 1, '#ffffff'); if (cfg.glow === 'hot') { pfxPx(c, x + 1, y - 1, '#ffe14f'); pfxPx(c, x, y - 2, '#ff8a00'); } }
  for (const h of cfg.honk) {
    if (t < h || t > h + 0.45) continue;
    const k = Math.min(2, Math.floor((t - h) / 0.12));
    PFX_SIDES.forEach(s => { pfxPx(c, x + s * (3 + k), y - 1 - k, 'k'); pfxPx(c, x + s * (3 + k), y + 1 + k, 'k'); });
    const lx = a.ox - a.g.rx - 18, tx = lx >= 1 ? lx : a.ox + a.g.rx + 3; pfxText(c, 'HUP!', clamp(tx, 1, W - 17), clamp(y - 3, 10, H - 7), 'r'); // seitlich auf Nasenhöhe, kollidiert nicht mit Blasen über dem Kopf
    if (st && !(st.honked || (st.honked = {}))[h]) { st.honked[h] = 1; if (typeof lifeSnd === 'function') lifeSnd('honk'); }
  }
}
Object.keys(PFX_CLOWN).forEach(id => { const d = PFX_DEFS[id]; if (!d) return; const f0 = d.front; d.front = function (c, t, a) { if (f0) f0.call(this, c, t, a); pfxClownFx(c, t, a, id, _pfx); }; });

/* ---------- v3.142: 🏋️ Training · Hantel stemmen (ersetzt das alte Engine-„Federn“, bei dem man nichts sah) ----------
   Hocke + Griff, drei Wiederholungen mit Zählern „1! 2! 3!“ (Hantel über dem Kopf, Arme hoch), ab der 2. Wiederholung
   Schweißtropfen und rote Wangen, dann Hantel abstellen (Staub) und Muskel-Pose mit Glitzer. Hantel passt sich der Breite an. */
const PFX_TRAIN_REPS = [0.45, 1.05, 1.65]; // Beginn jeder Wiederholung (0,6 s: 0,25 hoch · 0,2 oben · 0,15 runter)
function pfxTrainPhase(t) { // → {rep, lift 0…1}
  for (let i = 0; i < PFX_TRAIN_REPS.length; i++) { const u = t - PFX_TRAIN_REPS[i]; if (u < 0 || u >= 0.6) continue;
    return {rep: i, lift: u < 0.25 ? u / 0.25 : u < 0.45 ? 1 : 1 - (u - 0.45) / 0.15}; }
  return {rep: t < PFX_TRAIN_REPS[0] ? -1 : t < 2.25 ? 2 : 3, lift: 0};
}
function pfxBarbell(c, a, y, put) { // Stange über die Körperbreite, je Seite zwei Gewichtsscheiben
  const hw = a.g.brx + 3, x0 = a.ox - hw, x1 = a.ox + hw;
  pfxRect(c, x0, y, x1 - x0 + 1, 1, 's'); pfxPx(c, x0 + 2, y, 'S'); pfxPx(c, x1 - 2, y, 'S');
  PFX_SIDES.forEach(s => { const px = s < 0 ? x0 - 1 : x1 - 1; pfxRect(c, px, y - 3, 3, 7, 'k'); pfxRect(c, px + (s < 0 ? -2 : 2), y - 2, 2, 5, 'k');
    pfxRect(c, px + 1, y - 2, 1, 5, 'u'); pfxPx(c, px + 1, y - 2, 'w'); pfxRect(c, px + (s < 0 ? -1 : 3), y - 1, 1, 3, 'S'); });
  if (put) PFX_SIDES.forEach(s => pfxDust(c, s < 0 ? x0 - 3 : x1 + 3, GROUND, put - 1, s));
}
Object.assign(PFX_DEFS, {
  'react-train': {
    dur: 3.4, sound: 'hit',
    pose(t) {
      const {rep, lift} = pfxTrainPhase(t);
      if (t < 0.45) return { squash: t > 0.15 ? 1 : 0, mood: 'idle', armL: 0, armR: 0, nod: 1 };          // in die Hocke, Stange greifen
      if (rep <= 2 && t < 2.25) return { dy: lift > 0.9 ? -1 : 0, squash: lift < 0.15 ? 1 : 0, armL: lift > 0.5 ? 1 : 0.5, armR: lift > 0.5 ? 1 : 0.5, legL: lift > 0.9 ? 1 : 0, legR: lift > 0.9 ? 1 : 0, mood: 'idle', nod: lift > 0.9 ? -1 : 0 };
      if (t < 2.55) return { squash: 1, armL: 0, armR: 0, mood: 'idle' };                                // abstellen
      const k = pfxTick(t, 5) % 2;                                                                    // Muskel-Pose, abwechselnd
      return { mood: 'happy', armL: k ? 1 : 0.5, armR: k ? 0.5 : 1, turn: k ? -1 : 1, dy: t > 2.7 && t < 2.9 ? -1 : 0 };
    },
    face(t) {
      const {rep, lift} = pfxTrainPhase(t);
      if (t < 0.45) return { mouth: 'flat', gazeY: 1, lid: 0.4 };
      if (t < 2.25) return { mouth: lift > 0.3 ? 'grin' : 'flat', mouthOpen: 1, cheek: rep >= 1 ? 2 : 1, cheekCol: rep >= 1 ? 'hot' : undefined, nose: lift > 0.3 ? 'scrunch' : null, lid: lift > 0.9 ? 0.85 : 0, gazeY: lift > 0.9 ? -1 : 0 };
      if (t < 2.55) return { mouth: 'o', mouthOpen: 2, cheek: 1 };
      return { mouth: 'grin', mouthOpen: 2, cheek: 1, wink: t > 2.9 && t < 3.2 ? 1 : 0 };
    },
    back: pfxBackShadow,
    front(c, t, a) {
      const {rep, lift} = pfxTrainPhase(t);
      if (t < 2.25) { // Hantel: unten auf Handhöhe, oben über dem Kopf
        const lo = Math.min(GROUND - 4, a.hand + 3), hi = Math.max(11, a.top - 3), y = Math.round(lo + (hi - lo) * Math.max(0, lift));
        pfxBarbell(c, a, t < 0.45 ? Math.min(GROUND - 4, lo + 2) : y);
        if (rep >= 0 && lift > 0.85) { const tx = a.ox <= W / 2 ? a.right + 5 : a.left - 13; pfxText(c, (rep + 1) + '!', clamp(tx, 1, W - 9), clamp(a.eye + 2, 12, GROUND - 7), rep === 2 ? 'r' : 'k'); } // Zähler seitlich auf Augenhöhe, nicht in den Gewichten
        if (rep >= 1 && lift > 0.3) PFX_SIDES.forEach((s, i) => { const k = (pfxTick(t, 8) + i * 2) % 5; const x = a.ox + s * (a.g.rx + 1), y0 = a.eye - 2 + k; if (y0 > 10) { pfxPx(c, x, y0, 'C'); pfxPx(c, x, y0 + 1, 'b'); } });
      } else if (t < 3.4) { // Hantel liegt am Boden, Staub beim Abstellen, Glitzer bei der Muskel-Pose
        const put = t < 2.55 ? 1 + Math.min(2, Math.floor((t - 2.25) / 0.1)) : 0;
        pfxBarbell(c, a, GROUND - 4, put);
        if (t > 2.6 && pfxTick(t, 6) % 2) PFX_SIDES.forEach(s => pfxSpr(c, PFX_SPRITES.sparkleS, a.ox + s * (a.g.rx + 4) - 1, clamp(a.top + 2, 11, 40)));
        if (t > 2.65) pfxText(c, 'STARK!', clamp(a.ox - 11, 1, W - 24), clamp(a.top - 8, 11, 40), 'r');
      }
    }
  }
});
