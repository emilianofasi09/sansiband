export type Mode = 'outdoor' | 'swim';
export type ThemeMode = 'light' | 'dark' | 'system';
export type FeedbackProfile = 'audio' | 'haptic' | 'combined';
export type HeatLevel = 'off' | 'low' | 'medium' | 'high' | 'auto';
export type Severity = 'info' | 'warning' | 'critical';
export type Direction = 'front' | 'left' | 'right' | 'back';
export type AlertChannel = 'tts' | 'haptic' | 'led';

export interface ObstacleReadings {
  front: number;
  left: number;
  right: number;
  back: number;
}

export interface CameraDetection {
  kind: 'none' | 'obstacle' | 'animal' | 'person';
  label: string;
  distance: number | null;
  confidence: number;
  /** Secondi di persistenza residui per rilevamenti non geometrici (fauna, persone). */
  life?: number;
}

export interface SensorState {
  timestamp: number;
  mode: Mode;
  battery: {
    percent: number;
    charging: boolean;
    magneticLatched: boolean;
  };
  obstacles: ObstacleReadings;
  camera: CameraDetection;
  environment: {
    airTempC: number;
    humidity: number;
    pressureHpa: number;
  };
  thermal: {
    waterTempC: number;
  };
  altitudeM: number;
  elevationGainM: number;
  distanceFromShoreM: number;
  gps: {
    lat: number;
    lng: number;
    satellites: number;
    accuracyM: number;
  };
  vest: {
    requested: HeatLevel;
    resolved: Exclude<HeatLevel, 'auto'>;
    temperatureC: number;
    cutoff: boolean;
    /** Intensità 0–1 delle quattro zone termiche, per direzione del pericolo. */
    zones: Record<Direction, number>;
  };
  signal: number;
}

export interface Thresholds {
  minObstacleM: number;
  thermalTriggerM: number;
  maxShoreM: number;
  minWaterTempC: number;
  vestMaxTempC: number;
}

export interface Settings {
  theme: ThemeMode;
  mode: Mode;
  autoMode: boolean;
  profile: FeedbackProfile;
  ttsEnabled: boolean;
  vestLevel: HeatLevel;
  thresholds: Thresholds;
}

export interface AgentAlert {
  key: string;
  severity: Severity;
  text: string;
  direction?: Direction;
}

export interface AlertLogEntry extends AgentAlert {
  id: string;
  at: number;
  mode: Mode;
  channels: AlertChannel[];
}

export interface AlertPulse {
  id: number;
  severity: Severity;
  direction?: Direction;
}

export type TabId = 'dashboard' | 'vest' | 'agent' | 'project' | 'admin';
