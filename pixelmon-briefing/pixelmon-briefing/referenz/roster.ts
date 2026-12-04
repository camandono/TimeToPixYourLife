import { ANIMAL_POOL, KART_POOL, KartLivery, LIVERIES } from './kartModel';
import { gameContext } from '../pxy/context';

// Fahrerfeld aus der App: du mit deinem Pixelmonster, dazu deine Gegner/Bosse und die Gewohnheits-Bosse.
// Ohne App (oder ohne Gegner) springen die Ersatz-Pixelmon aus LIVERIES ein.

const COLORS = [0xff8a3d, 0x5ce1e6, 0x58d26b, 0x9ffcff, 0xffc8ef, 0x9b6bff, 0xffe14f, 0xff4d6d, 0x7dffb0, 0x3fa9ff];
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
const code = (name: string) => (name.replace(/[^A-Za-zÄÖÜäöüß]/g, '').slice(0, 3) || 'PXL').toUpperCase();

export function playerLivery(): KartLivery {
  const api = gameContext();
  const name = (api && api.petName()) || LIVERIES[0].name;
  return { ...LIVERIES[0], name, code: code(name), face: api ? (s: number) => api.petFace(s) : undefined };
}

/** n Gegner, Bosse zuerst (die stehen im Startfeld vorne). */
export function rivalLiveries(n: number): KartLivery[] {
  const api = gameContext();
  const out: KartLivery[] = [];
  const rivals = api ? api.rivals(n) : [];
  rivals.forEach((r, k) => {
    const c = COLORS[k % COLORS.length];
    out.push({
      name: r.name,
      code: code(r.name),
      number: 2 + k,
      accent: c,
      accent2: 0x1a1030,
      helmet: hex(c),
      helmet2: '#1a1030',
      kart: KART_POOL[k % KART_POOL.length],
      animal: ANIMAL_POOL[k % ANIMAL_POOL.length],
      face: (s: number) => r.face(s),
      boss: !!r.boss,
    });
  });
  for (let k = 1; out.length < n; k++) out.push(LIVERIES[1 + ((k - 1) % (LIVERIES.length - 1))]);
  return out.sort((a, b) => Number(!!b.boss) - Number(!!a.boss));
}
