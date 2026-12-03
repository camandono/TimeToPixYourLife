import { moveTowards } from './math';
import type { PxyApi } from '../pxy/api';

// Eingabe für Pixel Racing: liest NUR das PXY-Eingabe-Modell (Touch-Tasten, Tastatur, Bluetooth-Gamepad laufen dort zusammen).
// Belegung (docs/21-pxy-konsole.md): ◀ ▶ / Nub lenken · ✕ Gas · □ Bremse (▼ auch) · △ zurück auf die Strecke · L Rückspiegel
// · SELECT Kamera · START Pause · ○ zurück/abbrechen.

export interface DriveControls {
  steer: number; // -1 (links) .. +1 (rechts)
  throttle: number; // 0..1
  brake: number; // 0..1
}

export type Action = 'pause' | 'camera' | 'reset' | 'confirm' | 'back' | 'left' | 'right' | 'up' | 'down' | 'replayPrev' | 'replayNext' | 'replayToggle' | 'hud' | 'mute';

const KEY_ACTIONS: Record<string, Action[]> = {
  start: ['pause'], select: ['camera'], triangle: ['reset'], cross: ['confirm'], circle: ['back'],
  left: ['left'], right: ['right'], up: ['up'], down: ['down'], l: ['replayPrev'], r: ['replayNext'],
};

export class PxyInput {
  controls: DriveControls = { steer: 0, throttle: 0, brake: 0 };
  lookBack = false;
  autoGas = false;
  private queue = new Set<Action>();
  private steer = 0;
  private gas = 0;
  private brk = 0;
  private off: (() => void) | null = null;

  constructor(private api: PxyApi) {
    this.off = api.onInput((k, down) => {
      if (!down) return;
      (KEY_ACTIONS[k] || []).forEach((a) => this.queue.add(a));
    });
  }
  dispose() {
    this.off?.();
    this.off = null;
  }
  consume(a: Action) {
    if (!this.queue.has(a)) return false;
    this.queue.delete(a);
    return true;
  }
  clearActions() {
    this.queue.clear();
  }
  pushAction(a: Action) {
    this.queue.add(a);
  }
  rumble(_weak: number, _strong: number, ms: number) {
    // kurzes Vibrieren am Handy (nur wenn die App es erlaubt – das entscheidet navigator.vibrate über die zentrale Sperre der App)
    try {
      if (this.api.vibrate) this.api.vibrate(Math.min(60, ms * 0.2));
    } catch {
      /* egal */
    }
  }
  update(dt: number) {
    const a = this.api.axis();
    // digitale Tasten wie ein Daumen auf dem Stick anfahren lassen; der Nub ist analog
    const target = Math.max(-1, Math.min(1, a.x));
    const returning = target === 0 || Math.sign(target) !== Math.sign(this.steer);
    this.steer = moveTowards(this.steer, target, dt * (returning ? 7.5 : 4.2));
    this.gas = moveTowards(this.gas, this.api.down('cross') || this.autoGas ? 1 : 0, dt * 6);
    this.brk = moveTowards(this.brk, this.api.down('square') || this.api.down('down') ? 1 : 0, dt * 5);
    this.controls.steer = this.steer;
    this.controls.throttle = this.brk > 0.5 ? 0 : this.gas;
    this.controls.brake = this.brk;
    this.lookBack = this.api.down('l');
  }
}
