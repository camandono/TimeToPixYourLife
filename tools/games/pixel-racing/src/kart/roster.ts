import { ANIMAL_POOL, KART_POOL, KartLivery, LIVERIES } from './kartModel';
import { PIXELMON } from './pixelmonDrivers';
import { gameContext } from '../pxy/context';

// Fahrerfeld (v3.303): nur noch Pixelmon als 3D-Fahrer – du mit der Linie deines Pixelmonsters, die Gegner sind die
// übrigen Linien der Reihe nach. Keine Gegner-Bosse und keine Kronen mehr.

const code = (name: string) => (name.replace(/[^A-Za-zÄÖÜäöüß]/g, '').slice(0, 3) || 'PXL').toUpperCase();
const ownLine = () => {
  const api = gameContext();
  const l = api && api.petLine ? api.petLine() : 'glut';
  return PIXELMON[l] ? l : 'glut';
};
const liveryOf = (line: string, k: number): KartLivery => {
  const [name, cols] = PIXELMON[line];
  return {
    name,
    code: code(name),
    number: 2 + k,
    accent: parseInt(cols[0].slice(1), 16),
    accent2: 0x1a1030,
    helmet: cols[0],
    helmet2: cols[2],
    kart: KART_POOL[k % KART_POOL.length],
    animal: ANIMAL_POOL[k % ANIMAL_POOL.length],
    line,
    cols,
  };
};

export function playerLivery(): KartLivery {
  const api = gameContext();
  const name = (api && api.petName()) || LIVERIES[0].name;
  const line = ownLine();
  const cols = PIXELMON[line][1];
  return { ...LIVERIES[0], name, code: code(name), line, cols, accent: parseInt(cols[0].slice(1), 16), helmet: cols[0], helmet2: cols[2] };
}

/** n Gegner: die anderen Pixelmon-Linien der Reihe nach. */
export function rivalLiveries(n: number): KartLivery[] {
  const own = ownLine();
  const lines = Object.keys(PIXELMON).filter((l) => l !== own);
  return Array.from({ length: n }, (_, k) => liveryOf(lines[k % lines.length], k));
}
