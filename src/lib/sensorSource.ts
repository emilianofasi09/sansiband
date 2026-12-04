import type {
  CameraDetection,
  Mode,
  ObstacleReadings,
  SensorState,
  Settings,
} from '../types';
import { createInitialState, levelFromIntensity, tick } from './simulation';

export type SourceStatus = 'connecting' | 'open' | 'closed' | 'error';

/**
 * Formato del frame accettato dal gateway (ESP32-S3 / Raspberry Pi) su WebSocket.
 * Ogni gruppo è opzionale e viene fuso con l'ultimo stato noto.
 *
 * { "mode": "swim", "obstacles": { "right": 1.2 },
 *   "battery": { "percent": 72, "magneticLatched": true },
 *   "camera": { "kind": "animal", "label": "Animale", "distance": 2.4, "confidence": 0.94 },
 *   "thermal": { "waterTempC": 18.1 }, "distanceFromShoreM": 42 }
 */
export type SensorFrame = {
  mode?: Mode;
  obstacles?: Partial<ObstacleReadings>;
  battery?: Partial<SensorState['battery']>;
  camera?: Partial<CameraDetection>;
  environment?: Partial<SensorState['environment']>;
  thermal?: Partial<SensorState['thermal']>;
  vest?: Partial<SensorState['vest']>;
  gps?: Partial<SensorState['gps']>;
  altitudeM?: number;
  elevationGainM?: number;
  distanceFromShoreM?: number;
  signal?: number;
};

function parseFrame(data: unknown): SensorFrame | null {
  try {
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed as SensorFrame;
  } catch {
    return null;
  }
}

export function applyFrame(base: SensorState, frame: SensorFrame): SensorState {
  return {
    ...base,
    timestamp: Date.now(),
    mode: frame.mode === 'swim' || frame.mode === 'outdoor' ? frame.mode : base.mode,
    obstacles: { ...base.obstacles, ...(frame.obstacles ?? {}) },
    battery: { ...base.battery, ...(frame.battery ?? {}) },
    camera: { ...base.camera, ...(frame.camera ?? {}) },
    environment: { ...base.environment, ...(frame.environment ?? {}) },
    thermal: { ...base.thermal, ...(frame.thermal ?? {}) },
    vest: { ...base.vest, ...(frame.vest ?? {}) },
    gps: { ...base.gps, ...(frame.gps ?? {}) },
    altitudeM: frame.altitudeM ?? base.altitudeM,
    elevationGainM: frame.elevationGainM ?? base.elevationGainM,
    distanceFromShoreM: frame.distanceFromShoreM ?? base.distanceFromShoreM,
    signal: frame.signal ?? base.signal,
  };
}

/** Sorgente locale: 1 aggiornamento al secondo, scenari iniettati a comando. */
export class SimulatedSource {
  readonly kind = 'simulator' as const;
  private timer: ReturnType<typeof setInterval> | null = null;
  private listener: ((state: SensorState) => void) | null = null;
  private state: SensorState;
  private paused = false;

  constructor(mode: Mode, private readonly getSettings: () => Settings) {
    this.state = createInitialState(mode);
  }

  get current(): SensorState {
    return this.state;
  }

  start(listener: (state: SensorState) => void): void {
    this.stop();
    this.listener = listener;
    listener(this.state);
    this.timer = setInterval(() => {
      if (this.paused) return;
      this.state = tick(this.state, this.getSettings());
      this.emit();
    }, 1000);
  }

  stop(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.listener = null;
  }

  setMode(mode: Mode): void {
    if (this.state.mode === mode) return;
    this.state = { ...this.state, mode, timestamp: Date.now() };
    this.emit();
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  stepOnce(): void {
    this.state = tick(this.state, this.getSettings());
    this.emit();
  }

  reset(): void {
    this.state = createInitialState(this.state.mode);
    this.sync(this.getSettings());
  }

  sync(settings: Settings): void {
    const peak = Math.max(...Object.values(this.state.vest.zones));
    this.state = {
      ...this.state,
      vest: {
        ...this.state.vest,
        requested: settings.vestLevel,
        resolved:
          settings.vestLevel === 'auto' ? levelFromIntensity(peak) : settings.vestLevel,
      },
    };
    this.emit();
  }

  apply(next: SensorState): void {
    this.state = { ...next, timestamp: Date.now() };
    this.emit();
  }

  toggleMagnetic(): void {
    this.state = {
      ...this.state,
      battery: { ...this.state.battery, magneticLatched: !this.state.battery.magneticLatched },
    };
    this.emit();
  }

  private emit(): void {
    this.listener?.(this.state);
  }
}

/** Sorgente hardware: si collega a un gateway che invia frame JSON via WebSocket. */
export class WebSocketSource {
  readonly kind = 'websocket' as const;
  private socket: WebSocket | null = null;
  private latest: SensorState;

  constructor(private readonly url: string, initial: SensorState) {
    this.latest = initial;
  }

  start(listener: (state: SensorState) => void, onStatus?: (status: SourceStatus) => void): void {
    this.stop();
    onStatus?.('connecting');
    const socket = new WebSocket(this.url);
    this.socket = socket;

    socket.addEventListener('open', () => onStatus?.('open'));
    socket.addEventListener('message', (event: MessageEvent<string>) => {
      const frame = parseFrame(event.data);
      if (!frame) return;
      this.latest = applyFrame(this.latest, frame);
      listener(this.latest);
    });
    socket.addEventListener('error', () => onStatus?.('error'));
    socket.addEventListener('close', () => onStatus?.('closed'));
  }

  stop(): void {
    this.socket?.close();
    this.socket = null;
  }
}
