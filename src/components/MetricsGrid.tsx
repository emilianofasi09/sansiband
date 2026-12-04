import type { Direction, SensorState, Settings } from '../types';
import { obstacleSeverity } from '../lib/agent';
import {
  celsius,
  decimal,
  directionWord,
  integer,
  modeLabel,
} from '../lib/format';
import { activeZoneDirections, nearestObstacle } from '../lib/simulation';
import { Icon, type IconName } from './Icon';

interface Metric {
  id: string;
  label: string;
  icon: IconName;
  value: string;
  unit?: string;
  foot: string;
  tone?: 'warning' | 'critical';
}

const DIRECTION_ICON: Record<Direction, IconName> = {
  front: 'front',
  left: 'left',
  right: 'right',
  back: 'back',
};

function batteryMetric(state: SensorState): Metric {
  return {
    id: 'battery',
    label: 'Batteria',
    icon: state.battery.charging ? 'charge' : 'battery',
    value: integer(state.battery.percent),
    unit: '%',
    foot: state.battery.charging
      ? 'Ricarica magnetica in corso'
      : 'Ricarica magnetica non attiva',
    tone: state.battery.percent <= 20 ? 'warning' : undefined,
  };
}

function vestMetric(state: SensorState, settings: Settings): Metric {
  const active = activeZoneDirections(state.vest.zones);
  const zoneText =
    active.length > 0
      ? `Zona ${active.map((direction) => directionWord[direction]).join(', ')} attiva`
      : 'Nessuna zona attiva';

  return {
    id: 'vest',
    label: 'Pettorina',
    icon: 'flame',
    value: decimal(state.vest.temperatureC),
    unit: '°C',
    foot: `${zoneText} · limite ${celsius(settings.thresholds.vestMaxTempC)}`,
    tone: state.vest.cutoff ? 'critical' : undefined,
  };
}

function gpsMetric(state: SensorState): Metric {
  return {
    id: 'gps',
    label: 'GPS',
    icon: 'gps',
    value: integer(state.gps.satellites),
    unit: 'sat',
    foot: `±${decimal(state.gps.accuracyM)} m · ${state.gps.lat.toFixed(4)}, ${state.gps.lng.toFixed(4)}`,
  };
}

function outdoorMetrics(state: SensorState, settings: Settings): Metric[] {
  const nearest = nearestObstacle(state);
  const severity = obstacleSeverity(nearest.distance, settings.thresholds.minObstacleM);

  return [
    {
      id: 'altitude',
      label: 'Quota e dislivello',
      icon: 'mountain',
      value: integer(state.altitudeM),
      unit: 'm',
      foot: `Dislivello +${integer(state.elevationGainM)} m · barometro ${decimal(
        state.environment.pressureHpa,
      )} hPa`,
    },
    {
      id: 'obstacle',
      label: 'Ostacolo più vicino',
      icon: DIRECTION_ICON[nearest.direction],
      value: decimal(nearest.distance),
      unit: 'm',
      foot: `${directionWord[nearest.direction]} · sensore ToF`,
      tone: severity === 'critical' ? 'critical' : severity === 'warning' ? 'warning' : undefined,
    },
    {
      id: 'air',
      label: 'Temperatura aria',
      icon: 'thermometer',
      value: decimal(state.environment.airTempC),
      unit: '°C',
      foot: `Umidità ${integer(state.environment.humidity)}% · BME280`,
    },
    gpsMetric(state),
    batteryMetric(state),
    vestMetric(state, settings),
  ];
}

function swimMetrics(state: SensorState, settings: Settings): Metric[] {
  const shoreOver = state.distanceFromShoreM > settings.thresholds.maxShoreM;
  const waterCold = state.thermal.waterTempC < settings.thresholds.minWaterTempC;

  return [
    {
      id: 'shore',
      label: 'Distanza dalla riva',
      icon: 'water',
      value: integer(state.distanceFromShoreM),
      unit: 'm',
      foot: `Soglia ${integer(settings.thresholds.maxShoreM)} m · GPS e boe`,
      tone: shoreOver ? 'warning' : undefined,
    },
    {
      id: 'water',
      label: 'Temperatura acqua',
      icon: 'droplet',
      value: decimal(state.thermal.waterTempC),
      unit: '°C',
      foot: `Soglia minima ${celsius(settings.thresholds.minWaterTempC)} · sonda`,
      tone: waterCold ? 'warning' : undefined,
    },
    vestMetric(state, settings),
    batteryMetric(state),
    {
      id: 'air',
      label: 'Aria e ambiente',
      icon: 'thermometer',
      value: decimal(state.environment.airTempC),
      unit: '°C',
      foot: `Umidità ${integer(state.environment.humidity)}% · ${decimal(
        state.environment.pressureHpa,
      )} hPa`,
    },
    gpsMetric(state),
  ];
}

export function MetricsGrid({ state, settings }: { state: SensorState; settings: Settings }) {
  const metrics = state.mode === 'outdoor' ? outdoorMetrics(state, settings) : swimMetrics(state, settings);

  return (
    <section className="metrics" aria-label={`Dati rilevati in modalità ${modeLabel[state.mode]}`}>
      {metrics.map((metric) => (
        <article key={metric.id} className={`metric${metric.tone ? ` metric--${metric.tone}` : ''}`}>
          <div className="metric__top">
            <span className="metric__label">
              <Icon name={metric.icon} size={18} />
              {metric.label}
            </span>
          </div>
          <p className="metric__value">
            {metric.value}
            {metric.unit ? <span className="metric__unit">{metric.unit}</span> : null}
          </p>
          <p className="metric__foot">{metric.foot}</p>
        </article>
      ))}
    </section>
  );
}
