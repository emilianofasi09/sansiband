import type { AgentAlert, Mode, SensorState, Settings, Severity } from '../types';
import type { IconName } from '../components/Icon';
import { celsiusSpeech, metersSpeech } from './format';

export interface ScenarioResult {
  state: SensorState;
  mode?: Mode;
  settingsPatch?: Partial<Settings>;
  alert: AgentAlert;
}

export interface Scenario {
  id: string;
  label: string;
  hint: string;
  icon: IconName;
  tone: Severity | 'neutral';
  run(state: SensorState): ScenarioResult;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'obstacle-right',
    label: 'Ostacolo a destra a 1,2 m',
    hint: 'Sensore laterale destro · LED direzionale',
    icon: 'right',
    tone: 'critical',
    run(state) {
      return {
        state: { ...state, obstacles: { ...state.obstacles, right: 1.2 } },
        alert: {
          key: 'obstacle:right',
          severity: 'critical',
          text: 'Attenzione: ostacolo a destra a 1,2 metri',
          direction: 'right',
        },
      };
    },
  },
  {
    id: 'animal-front',
    label: 'Animale / pericolo davanti',
    hint: 'Telecamera frontale · fermarsi',
    icon: 'camera',
    tone: 'critical',
    run(state) {
      return {
        state: {
          ...state,
          obstacles: { ...state.obstacles, front: 2.4 },
          camera: {
            kind: 'animal',
            label: 'Animale',
            distance: 2.4,
            confidence: 0.94,
            life: 12,
          },
        },
        alert: {
          key: 'camera:animal',
          severity: 'critical',
          text: 'Animale rilevato davanti a 2,4 metri: fermati',
          direction: 'front',
        },
      };
    },
  },
  {
    id: 'shore-45',
    label: 'Distanza dalla costa 45 m',
    hint: 'Nuoto libero · GPS e distanza riva',
    icon: 'water',
    tone: 'warning',
    run(state) {
      return {
        state: {
          ...state,
          mode: 'swim',
          distanceFromShoreM: 45,
          thermal: { ...state.thermal, waterTempC: 19.2 },
        },
        mode: 'swim',
        alert: {
          key: 'shore',
          severity: 'warning',
          text: `Nuoto libero: ${metersSpeech(45)} dalla riva, acqua a ${celsiusSpeech(19.2)}`,
        },
      };
    },
  },
  {
    id: 'cold-water',
    label: 'Acqua fredda: riscaldamento',
    hint: 'Sonda termica · pettorina in automatico',
    icon: 'flame',
    tone: 'warning',
    run(state) {
      return {
        state: {
          ...state,
          mode: 'swim',
          distanceFromShoreM: 38,
          thermal: { waterTempC: 14.8 },
          vest: { ...state.vest, temperatureC: 33.2, resolved: 'high', cutoff: false },
        },
        mode: 'swim',
        settingsPatch: { vestLevel: 'auto' },
        alert: {
          key: 'water:cold',
          severity: 'warning',
          text: 'Acqua fredda: 14,8 gradi, riscaldamento pettorina attivo',
        },
      };
    },
  },
];

export const RESET_SCENARIO: Scenario = {
  id: 'reset',
  label: 'Ripristina condizioni normali',
  hint: 'Azzera ostacoli e rilevamenti',
  icon: 'refresh',
  tone: 'neutral',
  run(state) {
    return {
      state: {
        ...state,
        obstacles: { front: 5.8, left: 7.2, right: 6.4, back: 8.1 },
        camera: { kind: 'none', label: 'Nessun rilevamento', distance: null, confidence: 0 },
      },
      alert: {
        key: 'reset',
        severity: 'info',
        text: 'Condizioni normali: nessun ostacolo rilevato',
      },
    };
  },
};

export function findScenario(id: string): Scenario | undefined {
  return [...SCENARIOS, RESET_SCENARIO].find((scenario) => scenario.id === id);
}
