import * as THREE from 'three';
import type { PxyApi, PxyGameDef, PxyKey } from './pxy/api';
import { PxyInput } from './core/pxyInput';
import { PxyRenderer, type PixelMode } from './render/pxyRenderer';
import { Hud, type MenuItem } from './pxy/hud';
import { World } from './game/world';
import { Race, type RaceOptions, type ResultRow } from './game/race';
import { settings } from './core/settings';
import { audio } from './audio/audio';
import { RIG_LABELS, type RigMode } from './game/cameras';
import { moodName } from './render/environment';
import { setGameContext } from './pxy/context';

// PIXEL RACING – das erste Spiel der PXY. Ablauf: Laden → Titel (Rennen läuft im Hintergrund) → Rennen/Zeitjagd → Ergebnis.
// Alles läuft im PXY-Display; Eingabe nur über die PXY (core/pxyInput.ts). Der Rennkern (Physik, KI, Strecke) bleibt unverändert.

type Screen = 'loading' | 'title' | 'options' | 'race' | 'pause' | 'results';

const fmt = (t: number) => {
  if (!isFinite(t) || t <= 0) return '--:--.--';
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
};

let world: World | null = null; // bleibt über mehrere Starts erhalten (Aufbau dauert)

class PixelRacing {
  api: PxyApi;
  r!: PxyRenderer;
  hud = new Hud();
  input: PxyInput;
  race: Race | null = null;
  screen: Screen = 'loading';
  sel = 0;
  lastMode: 'race' | 'timetrial' = 'race';
  results: ResultRow[] | null = null;
  rewardText = '';
  stopped = false;
  private flashT = 0;
  private audioOn = false;

  constructor(api: PxyApi) {
    this.api = api;
    setGameContext(api);
    audio.setBackground(false);
    this.input = new PxyInput(api);
    this.r = new PxyRenderer();
    this.r.setMode((settings.get('pixel') as PixelMode) || 'pixel');
    api.mount(this.r.canvas);
    api.mount(this.hud.root);
    this.hud.fit();
    this.init().catch((e) => {
      console.error(e);
      this.hud.message('Fehler beim Laden', 'bad', 6);
    });
  }

  private async init() {
    const progress = async (p: number, label: string) => {
      if (this.stopped) throw new Error('gestoppt');
      this.hud.loading(p, label);
      await new Promise<void>((res) => setTimeout(res, 16));
    };
    await progress(0.02, 'Pixelwelt erwacht …');
    if (!world) {
      world = new World();
      await world.build(this.r.renderer, 'low', this.r.shadowSize, settings.get('timeOfDay'), progress);
    }
    await progress(0.95, 'Startampel leuchtet …');
    this.startAttract();
    this.toTitle();
  }

  // ------------------------------------------------------------- Abläufe
  private raceOptions(): RaceOptions {
    return {
      laps: settings.get('laps'),
      opponents: settings.get('opponents'),
      difficulty: settings.get('difficulty'),
      catchup: settings.get('catchup'),
      assist: settings.get('steeringAssist'),
      camera: settings.get('camera'),
    };
  }
  private events() {
    return {
      message: (t: string, k?: 'big' | 'info' | 'good' | 'bad' | 'purple', s?: number) => this.hud.message(t, k, s),
      finished: (rows: ResultRow[]) => this.onFinished(rows),
      lapSplit: (t: string, k: 'good' | 'bad' | 'purple') => this.hud.message(t, k, 1.6),
    };
  }
  private startAttract() {
    this.race?.dispose();
    this.race = new Race(world!, 'attract', { ...this.raceOptions(), laps: 99 }, this.events());
    if (this.audioOn) this.race.attachAudio();
  }
  private startRace(mode: 'race' | 'timetrial') {
    this.lastMode = mode;
    this.race?.dispose();
    this.results = null;
    this.rewardText = '';
    this.race = new Race(world!, mode, this.raceOptions(), this.events());
    this.ensureAudio();
    if (this.audioOn) this.race.attachAudio();
    this.screen = 'race';
    this.hud.clearOverlay();
    this.input.clearActions();
  }
  private ensureAudio() {
    if (this.audioOn || !this.api.sound()) return;
    this.audioOn = true;
    audio.init().then(() => {
      audio.setVolume(this.api.volume() * 0.8);
      this.race?.attachAudio();
    });
  }

  private onFinished(rows: ResultRow[]) {
    this.results = rows;
    const me = rows.find((r) => r.isPlayer);
    if (me && this.race?.mode === 'race') {
      const n = rows.length;
      const coins = Math.round(8 + ((n - me.pos) / Math.max(1, n - 1)) * 22); // 1. Platz 30, letzter 8
      const res = this.api.reward({ coins, fun: me.pos <= 3 ? 15 : 8, xp: 6, score: me.pos });
      this.rewardText = res.coins ? `+${res.coins} MÜNZEN` + (res.capped ? ' (TAGESLIMIT)' : '') : res.capped ? 'MÜNZ-LIMIT HEUTE ERREICHT' : '';
      this.saveBest(me.bestLap);
    } else if (me) this.saveBest(me.bestLap);
    setTimeout(() => {
      if (this.stopped || this.screen !== 'race') return;
      this.screen = 'results';
      this.sel = 0;
      this.drawResults();
    }, 2200);
  }
  private saveBest(lap: number) {
    if (!isFinite(lap)) return;
    const st = this.api.store.get() as { best?: number };
    if (!st.best || lap < st.best) {
      st.best = lap;
      this.api.store.set(st);
    }
  }

  // ------------------------------------------------------------- Menüs
  private titleItems(): MenuItem[] {
    return [
      { id: 'race', label: 'PIXELPOKAL', hint: `Pixelwald-Ring · ${settings.get('laps')} Runden gegen ${settings.get('opponents')} Gegner` },
      { id: 'timetrial', label: 'ZEITJAGD', hint: 'Allein gegen die Uhr und deinen Geist' },
      { id: 'options', label: 'OPTIONEN' },
      { id: 'quit', label: 'ZUR PXY' },
    ];
  }
  private optionItems(): MenuItem[] {
    const d = { easy: 'LEICHT', medium: 'MITTEL', hard: 'SCHWER' } as const;
    return [
      { id: 'laps', label: 'RUNDEN', value: String(settings.get('laps')) },
      { id: 'opponents', label: 'GEGNER', value: String(settings.get('opponents')) },
      { id: 'difficulty', label: 'STÄRKE', value: d[settings.get('difficulty')] },
      { id: 'sky', label: 'HIMMEL', value: moodName(settings.get('timeOfDay')).toUpperCase(), hint: 'Stimmung über dem Pixelwald-Ring' },
      { id: 'camera', label: 'KAMERA', value: (RIG_LABELS[settings.get('camera') as RigMode] || 'Verfolger').toUpperCase() },
      { id: 'pixel', label: 'PIXEL', value: this.r.mode === 'pixel' ? 'GROB' : 'FEIN', hint: 'GROB: echter Retro-Look, schont den Akku' },
      { id: 'autoGas', label: 'AUTO-GAS', value: settings.get('autoGas') ? 'AN' : 'AUS' },
      { id: 'back', label: 'ZURÜCK' },
    ];
  }
  private toTitle() {
    this.screen = 'title';
    this.sel = 0;
    this.hud.clearLive();
    const st = this.api.store.get() as { best?: number };
    this.hud.menu('', this.titleItems(), this.sel, '', { top: this.hud.title('BESTE RUNDE ' + fmt(st.best ?? NaN)), bottom: true });
  }
  private drawTitle() {
    const st = this.api.store.get() as { best?: number };
    this.hud.menu('', this.titleItems(), this.sel, '✕ wählen · ▲▼ blättern', { top: this.hud.title('BESTE RUNDE ' + fmt(st.best ?? NaN)), bottom: true });
  }
  private drawOptions() {
    this.hud.menu('OPTIONEN', this.optionItems(), this.sel, '◀ ▶ ändern · ○ zurück');
  }
  private pauseItems(): MenuItem[] {
    return [{ id: 'resume', label: 'WEITER' }, { id: 'restart', label: 'NEU STARTEN' }, { id: 'title', label: 'ZUM TITEL' }];
  }
  private drawPause() {
    this.hud.menu('PAUSE', this.pauseItems(), this.sel, 'START weiter');
  }
  private resultItems(): MenuItem[] {
    return [{ id: 'again', label: 'NOCHMAL' }, { id: 'title', label: 'ZUM TITEL' }];
  }
  private drawResults() {
    const rows = (this.results || []).map((r) => ({ pos: r.pos, name: r.name, time: r.gapText || fmt(r.time), me: r.isPlayer }));
    const me = this.results?.find((r) => r.isPlayer);
    const title = this.lastMode === 'timetrial' ? 'ZEITJAGD' : me ? (me.pos === 1 ? 'SIEG!' : `PLATZ ${me.pos}`) : 'ZIEL';
    this.hud.results(title, rows.slice(0, 8), this.rewardText, this.resultItems(), this.sel);
  }

  private changeOption(id: string, dir: number) {
    const cyc = <T,>(arr: readonly T[], v: T) => arr[(arr.indexOf(v) + dir + arr.length) % arr.length];
    if (id === 'laps') settings.set('laps', cyc([1, 2, 3, 5, 8] as const, settings.get('laps') as 1));
    if (id === 'opponents') settings.set('opponents', cyc([1, 3, 5, 7] as const, settings.get('opponents') as 1));
    if (id === 'difficulty') settings.set('difficulty', cyc(['easy', 'medium', 'hard'] as const, settings.get('difficulty')));
    if (id === 'camera') settings.set('camera', cyc(['chase', 'far', 'cockpit', 'tv'] as const, settings.get('camera')));
    if (id === 'pixel') {
      const m: PixelMode = this.r.mode === 'pixel' ? 'fein' : 'pixel';
      this.r.setMode(m);
      settings.set('pixel', m);
    }
    if (id === 'sky') {
      settings.set('timeOfDay', cyc(['afternoon', 'golden', 'morning', 'noon'] as const, settings.get('timeOfDay')));
      world?.setTimeOfDay(settings.get('timeOfDay'));
    }
    if (id === 'autoGas') settings.set('autoGas', !settings.get('autoGas'));
    this.input.autoGas = !!settings.get('autoGas');
  }

  key(k: PxyKey, down: boolean) {
    if (!down || this.stopped) return;
    const nav = (items: MenuItem[]) => {
      if (k === 'up') this.sel = (this.sel - 1 + items.length) % items.length;
      if (k === 'down') this.sel = (this.sel + 1) % items.length;
      return k === 'cross' || k === 'start' ? items[this.sel].id : null;
    };
    if (this.screen === 'title') {
      this.ensureAudio();
      const id = nav(this.titleItems());
      if (id === 'race' || id === 'timetrial') this.startRace(id);
      else if (id === 'options') {
        this.screen = 'options';
        this.sel = 0;
        this.drawOptions();
      } else if (id === 'quit' || k === 'circle') this.api.quit();
      else this.drawTitle();
    } else if (this.screen === 'options') {
      const items = this.optionItems();
      if (k === 'left' || k === 'right') this.changeOption(items[this.sel].id, k === 'left' ? -1 : 1);
      const id = nav(items);
      if (id === 'back' || k === 'circle') return this.toTitle();
      if (id) this.changeOption(id, 1);
      this.drawOptions();
    } else if (this.screen === 'race') {
      if (k === 'start') {
        this.screen = 'pause';
        this.sel = 0;
        audio.duck(true);
        audio.quietDriving();
        this.drawPause();
      }
    } else if (this.screen === 'pause') {
      const id = nav(this.pauseItems());
      if (id === 'resume' || (k === 'start' && !id) || k === 'circle') {
        this.screen = 'race';
        audio.duck(false);
        this.hud.clearOverlay();
      } else if (id === 'restart') this.startRace(this.lastMode);
      else if (id === 'title') {
        audio.duck(false);
        this.startAttract();
        this.toTitle();
      } else this.drawPause();
    } else if (this.screen === 'results') {
      const id = nav(this.resultItems());
      if (id === 'again') this.startRace(this.lastMode);
      else if (id === 'title' || k === 'circle') {
        this.startAttract();
        this.toTitle();
      } else this.drawResults();
    }
  }

  frame(dt: number) {
    if (this.stopped || !world || !this.race) return;
    const race = this.race;
    this.input.autoGas = !!settings.get('autoGas');
    this.input.update(dt);
    const paused = this.screen === 'pause';
    if (this.screen === 'race' || this.screen === 'results') {
      if (!paused) race.update(dt, this.input);
    } else if (!paused) {
      this.input.clearActions();
      race.update(dt, this.input);
    }
    if (this.screen !== 'race') this.input.clearActions();
    const cam = race.rig.camera;
    world.update(paused ? 0 : dt, cam, race.excitement, this.r.height);
    if (this.screen === 'race') this.drawHud();
    const spd = Math.abs(race.focus.phys.speed);
    this.r.setSpeedFx(this.screen === 'race' ? Math.max(0, (spd - 12) / 12) : 0);
    if (this.flashT > 0) this.flashT = Math.max(0, this.flashT - dt * 3);
    this.r.flash(this.flashT);
    this.r.render(world.scene, cam, dt);
  }

  private drawHud() {
    const race = this.race!;
    const h = race.hud();
    const st = race.standings();
    this.hud.race({
      pos: h.position,
      count: h.count,
      lap: h.lapNo,
      laps: h.laps,
      time: fmt(h.lapTime),
      best: fmt(h.bestLap),
      speed: h.speed * 3.6,
      boost: Math.min(1, h.rpm / 15000),
      ranks: st.map((s) => ({ name: s.isPlayer ? this.api.petName() : s.name, me: s.isPlayer })),
      lights: h.lights,
      go: race.state === 'running' && race.raceTime < 1,
      mode: race.mode,
    });
  }

  stop() {
    this.stopped = true;
    this.race?.dispose();
    this.race = null;
    this.input.dispose();
    audio.setBackground(true);
    this.r.dispose();
    this.hud.root.remove();
  }
}

let game: PixelRacing | null = null;
const def: PxyGameDef = {
  name: 'Pixel Racing',
  start(api) {
    game = new PixelRacing(api);
  },
  frame(dt) {
    game?.frame(dt);
  },
  key(k, down) {
    game?.key(k, down);
  },
  stop() {
    game?.stop();
    game = null;
  },
};
/** Nur zur Fehlersuche (Screenshots in der Entwicklung): Zugriff auf Welt und Spiel. */
(def as PxyGameDef & { debug?: () => unknown }).debug = () => ({ world, game, THREE });
if (typeof window.pxyRegisterGame === 'function') window.pxyRegisterGame('pixel-racing', def);
export { THREE };
