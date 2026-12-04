import type { CameraDetection, Direction, HeatLevel, Mode, ObstacleReadings, SensorState, Settings } from '../types';

const DIRECTIONS: Direction[] = ['front', 'left', 'right', 'back'];

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const random = (min: number, max: number): number => min + Math.random() * (max - min);

const round1 = (value: number): number => Math.round(value * 10) / 10;
const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Temperatura target della pettorina per ogni livello (auto escluso). */
export const HEAT_TARGETS: Record<Exclude<HeatLevel, 'auto'>, number> = {
  off: 22,
  low: 29.5,
  medium: 33,
  high: 36.5,
};

export function createInitialState(mode: Mode): SensorState {
  return {
    timestamp: Date.now(),
    mode,
    battery: { percent: 84, charging: false, magneticLatched: false },
    obstacles: { front: 4.6, left: 6.2, right: 3.4, back: 7.1 },
    camera: { kind: 'none', label: 'Nessun rilevamento', distance: null, confidence: 0 },
    environment: { airTempC: 14.2, humidity: 58, pressureHpa: 1013 },
    thermal: { waterTempC: 18.7 },
    altitudeM: 512,
    elevationGainM: 0,
    distanceFromShoreM: 24,
    gps: { lat: 44.4949, lng: 11.3426, satellites: 11, accuracyM: 3.4 },
    vest: {
      requested: 'auto',
      resolved: 'off',
      temperatureC: 22.4,
      cutoff: false,
      zones: { front: 0, left: 0, right: 0, back: 0 },
    },
    signal: 4,
  };
}

export function levelFromIntensity(intensity: number): Exclude<HeatLevel, 'auto'> {
  if (intensity <= 0.05) return 'off';
  if (intensity < 0.45) return 'low';
  if (intensity < 0.8) return 'medium';
  return 'high';
}

export function activeZoneDirections(zones: Record<Direction, number>): Direction[] {
  return DIRECTIONS.filter((direction) => (zones[direction] ?? 0) > 0.15);
}

/**
 * Intensità termica per direzione: dipende solo dai pericoli rilevati dai sensori
 * e dalla telecamera, mai dalla temperatura dell'acqua.
 */
export function hazardIntensity(
  state: SensorState,
  settings: Settings,
  direction: Direction,
): number {
  const trigger = settings.thresholds.thermalTriggerM;
  const candidates = [state.obstacles[direction]];
  if (direction === 'front' && state.camera.kind !== 'none' && state.camera.distance !== null) {
    candidates.push(state.camera.distance);
  }
  const nearest = Math.min(...candidates);
  let intensity = nearest < trigger ? (trigger - nearest) / Math.max(0.75, trigger - 0.5) : 0;
  if (direction === 'front' && state.camera.kind !== 'none') {
    intensity = Math.max(intensity, 0.85);
  }
  return clamp(intensity, 0, 1);
}

export function heatTarget(level: Exclude<HeatLevel, 'auto'>): number {
  return HEAT_TARGETS[level];
}

function deriveCamera(front: number): CameraDetection {
  if (front <= 2.8) {
    return { kind: 'obstacle', label: 'Ostacolo', distance: front, confidence: 0.93 };
  }
  return { kind: 'none', label: 'Nessun rilevamento', distance: null, confidence: 0 };
}

export function nearestObstacle(state: SensorState): { direction: Direction; distance: number } {
  return DIRECTIONS.reduce(
    (nearest, direction) => {
      const distance = state.obstacles[direction];
      return distance < nearest.distance ? { direction, distance } : nearest;
    },
    { direction: 'front' as Direction, distance: state.obstacles.front },
  );
}

/**
 * Un passo di simulazione (1 Hz). Il flusso è deterministico nella struttura e
 * rumoroso nei valori, così da sembrare un dispositivo reale senza improvvisi salti.
 */
export function tick(state: SensorState, settings: Settings): SensorState {
  const obstacles: ObstacleReadings = { ...state.obstacles };

  for (const direction of DIRECTIONS) {
    let distance = obstacles[direction];
    // Un ostacolo ravvicinato resta rilevato per qualche secondo, poi esce dal campo.
    if (distance < 2.2) {
      distance += Math.random() < 0.62 ? random(-0.05, 0.05) : random(0.24, 0.38);
    } else {
      distance += random(-0.26, 0.26);
    }
    distance = clamp(distance, 0.7, 9.9);
    if (distance > 3.2 && Math.random() < 0.008) distance = random(1.3, 2.5);
    obstacles[direction] = round1(distance);
  }

  let camera: CameraDetection;
  if (state.camera.kind === 'animal' || state.camera.kind === 'person') {
    const life = (state.camera.life ?? 0) - 1;
    camera =
      life > 0
        ? {
            ...state.camera,
            life,
            distance: state.camera.distance !== null ? round1(state.camera.distance + 0.06) : null,
          }
        : deriveCamera(obstacles.front);
  } else {
    camera = deriveCamera(obstacles.front);
  }

  const charging = state.battery.magneticLatched && state.battery.percent < 100;
  const batteryPercent = clamp(state.battery.percent + (charging ? 0.08 : -0.006), 0, 100);

  const vestState = { ...state, obstacles, camera };
  const manualIntensity =
    settings.vestLevel === 'off'
      ? 0
      : settings.vestLevel === 'low'
        ? 0.35
        : settings.vestLevel === 'medium'
          ? 0.65
          : settings.vestLevel === 'high'
            ? 0.9
            : 0;

  const zones: Record<Direction, number> = { ...state.vest.zones };
  for (const direction of DIRECTIONS) {
    const targetIntensity =
      settings.vestLevel === 'auto'
        ? hazardIntensity(vestState, settings, direction)
        : manualIntensity;
    const previous = zones[direction] ?? 0;
    zones[direction] = round2(
      clamp(
        targetIntensity >= previous
          ? previous + (targetIntensity - previous) * 0.55
          : previous - 0.16,
        0,
        1,
      ),
    );
  }

  const peak = Math.max(...DIRECTIONS.map((direction) => zones[direction]));
  const resolved = settings.vestLevel === 'auto' ? levelFromIntensity(peak) : settings.vestLevel;

  let cutoff = state.vest.cutoff;
  const max = settings.thresholds.vestMaxTempC;
  if (state.vest.temperatureC >= max) cutoff = true;
  else if (cutoff && state.vest.temperatureC <= max - 2) cutoff = false;

  const target = cutoff ? HEAT_TARGETS.off : HEAT_TARGETS[resolved];
  const vestTemp = clamp(
    state.vest.temperatureC + (target - state.vest.temperatureC) * 0.06 + random(-0.05, 0.05),
    10,
    46,
  );

  const altitudeChange =
    state.mode === 'outdoor' ? random(-0.12, 0.18) : random(-0.06, 0.08);
  const altitudeM = clamp(state.altitudeM + altitudeChange, 0, 3000);
  const elevationGainM =
    state.mode === 'outdoor' ? state.elevationGainM + Math.max(0, altitudeChange) : state.elevationGainM;

  const distanceFromShoreM =
    state.mode === 'swim'
      ? clamp(state.distanceFromShoreM + random(-0.05, 0.16), 2, 500)
      : state.distanceFromShoreM;

  const airTarget = state.mode === 'swim' ? 23.5 : 14.2;
  const airTempC = clamp(
    state.environment.airTempC +
      (airTarget - state.environment.airTempC) * 0.008 +
      random(-0.04, 0.04),
    -5,
    45,
  );
  const waterTempC = clamp(
    state.thermal.waterTempC + (19.4 - state.thermal.waterTempC) * 0.004 + random(-0.03, 0.03),
    5,
    32,
  );

  const satellites = Math.round(clamp(state.gps.satellites + random(-0.4, 0.4), 6, 14));

  return {
    ...state,
    timestamp: Date.now(),
    obstacles,
    camera,
    battery: {
      ...state.battery,
      percent: batteryPercent,
      charging,
    },
    environment: {
      airTempC: round1(airTempC),
      humidity: Math.round(clamp(state.environment.humidity + random(-0.6, 0.6), 30, 95)),
      pressureHpa: round1(state.environment.pressureHpa + random(-0.08, 0.08)),
    },
    thermal: { waterTempC: round1(waterTempC) },
    altitudeM: round1(altitudeM),
    elevationGainM: round1(elevationGainM),
    distanceFromShoreM: round1(distanceFromShoreM),
    gps: {
      ...state.gps,
      satellites,
      accuracyM: round1(clamp(5.8 - satellites * 0.25 + random(-0.3, 0.3), 1.2, 12)),
      lat: state.gps.lat + random(-0.00002, 0.00002),
      lng: state.gps.lng + random(-0.00002, 0.00002),
    },
    vest: {
      requested: settings.vestLevel,
      resolved,
      temperatureC: round1(vestTemp),
      cutoff,
      zones,
    },
    signal: clamp(4 - Math.round(random(0, 1.2)), 2, 4),
  };
}
