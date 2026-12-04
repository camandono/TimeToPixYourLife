// Schnittstelle, die die PXY-Konsole jedem Spiel gibt (src/js/67-pxy-konsole.js pxyApi + 67-pxy-spiele.js pxyApiExtra).
// Hier nur als Typ – zur Laufzeit kommt das Objekt aus der App.

export type PxyKey = 'up' | 'down' | 'left' | 'right' | 'cross' | 'circle' | 'square' | 'triangle' | 'l' | 'r' | 'select' | 'start' | 'home';

export interface PxyRival {
  name: string;
  look: string;
  /** true = einer deiner aktiven Gegner aus der App (im Spiel ein Boss mit Krone). */
  boss?: boolean;
  face(size?: number): HTMLCanvasElement | null;
}

export interface PxyReward {
  coins: number;
  capped: boolean;
  xp: number;
}

export interface PxyApi {
  id: string;
  W: number; // Display 480
  H: number; // Display 272
  gameW: number;
  gameH: number;
  ctx: CanvasRenderingContext2D | null;
  present(): void;
  down(k: PxyKey): boolean;
  axis(): { x: number; y: number };
  onInput(fn: (k: PxyKey, down: boolean, src: string) => void): () => void;
  mount(el: HTMLElement): boolean;
  petFace(size?: number): HTMLCanvasElement | null;
  petName(): string;
  /** Linie deines Pixelmonsters (glut, welle, … haufen) – bestimmt das 3D-Modell des Fahrers. */
  petLine?(): string;
  rivals(n?: number): PxyRival[];
  store: { get(): Record<string, unknown>; set(v: Record<string, unknown>): boolean };
  reward(r: { coins?: number; fun?: number; xp?: number; score?: number }): PxyReward;
  sound(): boolean;
  volume(): number;
  reduced(): boolean;
  asset(path: string): string;
  quit(): void;
  vibrate?(ms: number): void;
}

export interface PxyGameDef {
  name: string;
  start(api: PxyApi): void;
  frame(dt: number, api: PxyApi): void;
  key?(k: PxyKey, down: boolean, api: PxyApi): void;
  stop?(api: PxyApi): void;
}

declare global {
  interface Window {
    pxyRegisterGame?(id: string, def: PxyGameDef): boolean;
  }
}
