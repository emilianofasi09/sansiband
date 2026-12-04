import type { AgentAlert, Direction, SensorState, Settings, Severity } from '../types';
import {
  celsiusSpeech,
  directionWord,
  integer,
  metersSpeech,
  percent,
} from './format';
import { activeZoneDirections, nearestObstacle } from './simulation';

const DIRECTION_ORDER: Direction[] = ['front', 'left', 'right', 'back'];

export function obstacleSeverity(distance: number, threshold: number): 'ok' | 'warning' | 'critical' {
  if (distance <= threshold * 0.8) return 'critical';
  if (distance <= threshold * 1.6) return 'warning';
  return 'ok';
}

function severityRank(severity: Severity): number {
  return severity === 'critical' ? 0 : severity === 'warning' ? 1 : 2;
}

/**
 * L'agente legge lo stato dei sensori e restituisce avvisi brevi e prioritari.
 * È volutamente deterministico: la demo funziona offline, senza chiamate esterne.
 */
export function evaluateAlerts(state: SensorState, settings: Settings): AgentAlert[] {
  const alerts: AgentAlert[] = [];
  const { thresholds } = settings;

  for (const direction of DIRECTION_ORDER) {
    const distance = state.obstacles[direction];
    if (distance <= thresholds.minObstacleM) {
      const thermalActive =
        state.vest.requested === 'auto' && (state.vest.zones[direction] ?? 0) > 0.15;
      alerts.push({
        key: `obstacle:${direction}`,
        severity: obstacleSeverity(distance, thresholds.minObstacleM) === 'critical' ? 'critical' : 'warning',
        text: `Attenzione: ostacolo ${directionWord[direction]} a ${metersSpeech(
          distance,
        )}${thermalActive ? ', zona termica attiva' : ''}`,
        direction,
      });
    }
  }

  if (state.camera.kind === 'animal' && state.camera.distance !== null) {
    alerts.push({
      key: 'camera:animal',
      severity: 'critical',
      text: `Animale rilevato davanti a ${metersSpeech(state.camera.distance)}: fermati`,
      direction: 'front',
    });
  }

  if (state.battery.percent <= 20) {
    alerts.push({
      key: 'battery',
      severity: state.battery.percent <= 8 ? 'critical' : 'warning',
      text:
        state.battery.percent <= 8
          ? `Batteria quasi scarica: ${percent(state.battery.percent)}. Aggancia la ricarica magnetica`
          : `Batteria al ${percent(state.battery.percent)}: prepara la ricarica magnetica`,
    });
  }

  if (state.mode === 'swim' && state.distanceFromShoreM > thresholds.maxShoreM) {
    const over = state.distanceFromShoreM > thresholds.maxShoreM * 1.4;
    alerts.push({
      key: 'shore',
      severity: over ? 'critical' : 'warning',
      text: `Nuoto libero: ${metersSpeech(state.distanceFromShoreM)} dalla riva, soglia ${metersSpeech(thresholds.maxShoreM)}`,
    });
  }

  if (state.mode === 'swim' && state.thermal.waterTempC < thresholds.minWaterTempC) {
    alerts.push({
      key: 'water:cold',
      severity: state.thermal.waterTempC < thresholds.minWaterTempC - 4 ? 'critical' : 'warning',
      text: `Acqua a ${celsiusSpeech(state.thermal.waterTempC)}: sotto soglia. Riscaldamento non attivato`,
    });
  }

  if (state.vest.cutoff || state.vest.temperatureC >= thresholds.vestMaxTempC - 0.3) {
    alerts.push({
      key: 'vest:safety',
      severity: 'critical',
      text: `Pettorina a ${celsiusSpeech(state.vest.temperatureC)}: limite di sicurezza raggiunto, potenza ridotta`,
    });
  }

  return alerts.sort((a, b) => severityRank(a.severity) - severityRank(b.severity));
}

export function buildSituationSummary(state: SensorState): string {
  const battery = `Batteria ${percent(state.battery.percent)}.`;
  const activeZones = activeZoneDirections(state.vest.zones);
  const zoneText = activeZones.length
    ? `Zone termiche attive ${activeZones
        .map((direction) => directionWord[direction])
        .join(' e ')}.`
    : '';
  const details = [zoneText, battery].filter(Boolean).join(' ');

  if (state.mode === 'outdoor') {
    const nearest = nearestObstacle(state);
    return `Sport outdoor: quota ${integer(state.altitudeM)} metri, dislivello più ${integer(
      state.elevationGainM,
    )} metri. Ostacolo più vicino ${directionWord[nearest.direction]} a ${metersSpeech(
      nearest.distance,
    )}. ${details}`;
  }

  return `Nuoto libero: ${metersSpeech(state.distanceFromShoreM)} dalla riva, acqua a ${celsiusSpeech(
    state.thermal.waterTempC,
  )}. ${details}`;
}

export function activeAlertText(state: SensorState, settings: Settings): string {
  const [first] = evaluateAlerts(state, settings);
  return first ? first.text : 'Nessun pericolo rilevato. Monitoraggio attivo.';
}
