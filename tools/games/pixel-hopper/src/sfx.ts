// Kleine Töne für Pixel Hopper (Web-Audio, nur wenn die App Ton erlaubt – api.sound()). Kein Dauerton, kein Laden von Dateien.
import type { PxyApi } from '../../pixel-racing/src/pxy/api';

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Ein Piepton, optional mit Tonhöhen-Gleiten. */
export function beep(api: PxyApi, freq: number, dur: number, type: OscillatorType = 'square', gain = 0.12, slideTo = 0, delay = 0) {
  if (!api.sound()) return;
  const a = ac();
  if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  const v = gain * api.volume();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  step: (api: PxyApi) => beep(api, 520, 0.05, 'square', 0.05, 640),
  jump: (api: PxyApi) => beep(api, 330, 0.16, 'square', 0.1, 760),
  star: (api: PxyApi) => {
    beep(api, 880, 0.07, 'square', 0.09);
    beep(api, 1320, 0.12, 'square', 0.09, 0, 0.07);
  },
  hit: (api: PxyApi) => {
    beep(api, 220, 0.3, 'sawtooth', 0.13, 60);
    beep(api, 90, 0.35, 'square', 0.1, 40, 0.05);
  },
  start: (api: PxyApi) => {
    beep(api, 523, 0.08, 'square', 0.09);
    beep(api, 659, 0.08, 'square', 0.09, 0, 0.09);
    beep(api, 784, 0.16, 'square', 0.09, 0, 0.18);
  },
  menu: (api: PxyApi) => beep(api, 700, 0.04, 'square', 0.05),
};

export function closeAudio() {
  try {
    void ctx?.close();
  } catch {
    /* egal */
  }
  ctx = null;
}
