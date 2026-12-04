import type { Settings, Thresholds } from '../types';

export const STORAGE_KEY = 'sensiband.settings.v1';

export const DEFAULT_THRESHOLDS: Thresholds = {
  minObstacleM: 1.5,
  thermalTriggerM: 2,
  maxShoreM: 75,
  minWaterTempC: 19,
  vestMaxTempC: 38,
};

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  mode: 'outdoor',
  autoMode: true,
  profile: 'combined',
  ttsEnabled: true,
  vestLevel: 'auto',
  thresholds: DEFAULT_THRESHOLDS,
};

export interface ThresholdMeta {
  key: keyof Thresholds;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  hint: string;
}

export const THRESHOLD_META: ThresholdMeta[] = [
  {
    key: 'minObstacleM',
    label: 'Distanza minima ostacoli',
    min: 0.5,
    max: 5,
    step: 0.1,
    unit: 'm',
    hint: 'Sotto questa distanza parte l’avviso immediato sui sensori perimetrali.',
  },
  {
    key: 'thermalTriggerM',
    label: 'Attivazione zona termica',
    min: 0.5,
    max: 5,
    step: 0.1,
    unit: 'm',
    hint: 'Entro questa distanza si scalda solo la zona termica corrispondente alla direzione del pericolo.',
  },
  {
    key: 'maxShoreM',
    label: 'Distanza massima dalla riva',
    min: 20,
    max: 200,
    step: 5,
    unit: 'm',
    hint: 'Attiva il richiamo di rientro durante il nuoto libero.',
  },
  {
    key: 'minWaterTempC',
    label: 'Temperatura minima acqua',
    min: 10,
    max: 26,
    step: 0.5,
    unit: '°C',
    hint: 'Sotto questa temperatura l’agente suggerisce o attiva il riscaldamento.',
  },
  {
    key: 'vestMaxTempC',
    label: 'Limite sicurezza pettorina',
    min: 32,
    max: 42,
    step: 0.5,
    unit: '°C',
    hint: 'Oltre questo valore la centralina riduce la potenza per evitare surriscaldamenti.',
  },
];

function isMode(value: unknown): value is Settings['mode'] {
  return value === 'outdoor' || value === 'swim';
}

function isTheme(value: unknown): value is Settings['theme'] {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function loadSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    const thresholds = { ...DEFAULT_THRESHOLDS, ...(parsed.thresholds ?? {}) };
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      theme: isTheme(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme,
      mode: isMode(parsed.mode) ? parsed.mode : DEFAULT_SETTINGS.mode,
      thresholds: {
        minObstacleM: Number(thresholds.minObstacleM) || DEFAULT_THRESHOLDS.minObstacleM,
        thermalTriggerM: Number(thresholds.thermalTriggerM) || DEFAULT_THRESHOLDS.thermalTriggerM,
        maxShoreM: Number(thresholds.maxShoreM) || DEFAULT_THRESHOLDS.maxShoreM,
        minWaterTempC: Number(thresholds.minWaterTempC) || DEFAULT_THRESHOLDS.minWaterTempC,
        vestMaxTempC: Number(thresholds.vestMaxTempC) || DEFAULT_THRESHOLDS.vestMaxTempC,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* storage non disponibile: la demo continua in memoria */
  }
}
