import type { AlertPulse, Direction, SensorState, Settings } from '../types';
import { meters } from '../lib/format';
import { obstacleSeverity } from '../lib/agent';
import { Icon, type IconName } from './Icon';
import { CardHead } from './ui';

const RADAR_MAX = 9;
const CENTER = 150;
const RADAR_RADIUS = 92;

const DIRECTIONS: { id: Direction; label: string; icon: IconName; angle: number }[] = [
  { id: 'front', label: 'Avanti', icon: 'front', angle: -90 },
  { id: 'right', label: 'Destra', icon: 'right', angle: 0 },
  { id: 'back', label: 'Dietro', icon: 'back', angle: 90 },
  { id: 'left', label: 'Sinistra', icon: 'left', angle: 180 },
];

const SEVERITY_COLOR: Record<'ok' | 'warning' | 'critical', string> = {
  ok: '#4DE3FF',
  warning: '#FFB43D',
  critical: '#FF5D6C',
};

export function RadarCard({
  state,
  settings,
  pulse,
}: {
  state: SensorState;
  settings: Settings;
  pulse: AlertPulse | null;
}) {
  const threshold = settings.thresholds.minObstacleM;

  const points = DIRECTIONS.map(({ id, angle }) => {
    const distance = Math.min(state.obstacles[id], RADAR_MAX);
    const radius = 24 + (distance / RADAR_MAX) * (RADAR_RADIUS - 24);
    const radians = (angle * Math.PI) / 180;
    return {
      id,
      x: CENTER + Math.cos(radians) * radius,
      y: CENTER + Math.sin(radians) * radius,
      severity: obstacleSeverity(state.obstacles[id], threshold),
    };
  });

  const label = `Ostacoli: avanti ${meters(state.obstacles.front)}, a destra ${meters(
    state.obstacles.right,
  )}, dietro ${meters(state.obstacles.back)}, a sinistra ${meters(state.obstacles.left)}.`;

  return (
    <article className="card radar-card">
      <CardHead
        icon="target"
        title="Sensori perimetrali"
        sub="ToF 360° · quattro direzioni"
        aside={<span className="tag">1 Hz</span>}
      />

      <div className="radar-wrap">
        <svg viewBox="0 0 300 300" className="radar" role="img" aria-label={label}>
          <defs>
            <radialGradient id="radar-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4DE3FF" stopOpacity="0.16" />
              <stop offset="70%" stopColor="#4DE3FF" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#4DE3FF" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="radar-sweep" x1="150" y1="150" x2="150" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C6FF4D" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#C6FF4D" stopOpacity="0" />
            </linearGradient>
          </defs>

          <circle cx={CENTER} cy={CENTER} r="142" fill="url(#radar-halo)" />

          {[0.34, 0.67, 1].map((factor) => (
            <circle
              key={factor}
              cx={CENTER}
              cy={CENTER}
              r={RADAR_RADIUS * factor}
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeDasharray="2 7"
            />
          ))}
          <line x1={CENTER} y1="56" x2={CENTER} y2="244" stroke="rgba(255,255,255,0.07)" />
          <line x1="56" y1={CENTER} x2="244" y2={CENTER} stroke="rgba(255,255,255,0.07)" />

          <g className="radar__sweep">
            <path d={`M${CENTER} ${CENTER} L${CENTER} 52 A98 98 0 0 1 219 81 Z`} fill="url(#radar-sweep)" />
          </g>

          {points.map((point) => {
            const color = SEVERITY_COLOR[point.severity];
            return (
              <g key={point.id}>
                <line
                  x1={CENTER}
                  y1={CENTER}
                  x2={point.x}
                  y2={point.y}
                  stroke={color}
                  strokeWidth="1.4"
                  strokeDasharray="2 5"
                  opacity="0.5"
                />
                <circle cx={point.x} cy={point.y} r="11" fill={color} opacity="0.15" />
                <circle cx={point.x} cy={point.y} r="5.5" fill={color} />
                {pulse?.direction === point.id ? (
                  <circle
                    key={pulse.id}
                    cx={point.x}
                    cy={point.y}
                    r="12"
                    fill="none"
                    stroke={color}
                    strokeWidth="2"
                    className="radar__ping"
                  />
                ) : null}
              </g>
            );
          })}

          <circle
            cx={CENTER}
            cy={CENTER}
            r="15"
            fill="rgba(198,255,77,0.14)"
            stroke="rgba(198,255,77,0.6)"
          />
          <circle cx={CENTER} cy={CENTER} r="5.5" fill="#C6FF4D" />

          <text x={CENTER} y="70" textAnchor="middle" className="radar__scale">
            9 m
          </text>
          <path d="M150 28l-5 8h10l-5-8Z" fill="rgba(255,255,255,0.38)" />
          <path d="M150 272l-5-8h10l-5 8Z" fill="rgba(255,255,255,0.38)" />
          <path d="M28 150l8-5v10l-8-5Z" fill="rgba(255,255,255,0.38)" />
          <path d="M272 150l-8-5v10l8-5Z" fill="rgba(255,255,255,0.38)" />
        </svg>
      </div>

      <div className="radar-legend">
        {DIRECTIONS.map(({ id, label: directionLabel, icon }) => {
          const severity = obstacleSeverity(state.obstacles[id], threshold);
          const lit = severity !== 'ok';
          return (
            <div key={id} className={`radar-cell radar-cell--${severity}`}>
              <span className="radar-cell__dir">
                <Icon name={icon} size={17} />
                {directionLabel}
              </span>
              <span className="radar-cell__value">{meters(state.obstacles[id])}</span>
              <span className={`led${lit ? ' led--on' : ''}`} aria-hidden="true" />
            </div>
          );
        })}
      </div>

      <p className="radar-note">
        <Icon name="led" size={15} />
        LED direzionali attivi su ostacoli entro {meters(threshold * 1.6)}
      </p>
    </article>
  );
}
