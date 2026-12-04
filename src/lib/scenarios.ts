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
    hint: 'Sensore destro · zona termica destra',
    icon: 'right',
    tone: 'critical',
    run(state) {
      return {
        state: {
          ...state,
          obstacles: { ...state.obstacles, right: 1.2 },
          vest: { ...state.vest, zones: { ...state.vest.zones, right: 0.9 } },
        },
        alert: {
          key: 'obstacle:right',
          severity: 'critical',
          text: 'Ostacolo a destra a 1,2 metri: zona termica attiva',
          direction: 'right',
        },
      };
    },
  },
  {
    id: 'animal-front',
    label: 'Animale / pericolo davanti',
    hint: 'Telecamera · zona termica davanti',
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
          vest: { ...state.vest, zones: { ...state.vest.zones, front: 0.9 } },
        },
        alert: {
          key: 'camera:animal',
          severity: 'critical',
          text: 'Animale davanti a 2,4 metri: fermati, zona termica attiva',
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
    id: 'obstacle-back',
    label: 'Ostacolo dietro a 1,4 m',
    hint: 'Sensore posteriore · zona termica dietro',
    icon: 'back',
    tone: 'critical',
    run(state) {
      return {
        state: {
          ...state,
          obstacles: { ...state.obstacles, back: 1.4 },
          vest: { ...state.vest, zones: { ...state.vest.zones, back: 0.9 } },
        },
        alert: {
          key: 'obstacle:back',
          severity: 'critical',
          text: 'Ostacolo dietro a 1,4 metri: zona termica attiva',
          direction: 'back',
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
