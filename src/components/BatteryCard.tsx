import type { SensorState } from '../types';
import { decimal, percent } from '../lib/format';
import { Icon } from './Icon';
import { CardHead } from './ui';

function BatteryRing({ value, charging }: { value: number; charging: boolean }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const filled = (Math.min(100, Math.max(0, value)) / 100) * circumference;
  const color = charging ? '#4DE3FF' : value < 20 ? '#FF5D6C' : '#C6FF4D';

  return (
    <svg
      viewBox="0 0 120 120"
      className="battery__ring"
      role="img"
      aria-label={`Batteria al ${value} per cento${charging ? ', in ricarica' : ''}`}
    >
      <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${filled} ${circumference}`}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="64" textAnchor="middle" className="battery__ring-value">
        {value}
      </text>
      <text x="60" y="82" textAnchor="middle" className="battery__ring-unit">
        %
      </text>
    </svg>
  );
}

export function BatteryCard({
  battery,
  onToggleMagnetic,
}: {
  battery: SensorState['battery'];
  onToggleMagnetic: () => void;
}) {
  const value = Math.round(battery.percent);
  const hours = Math.max(0, (battery.percent / 100) * 5.5);

  return (
    <article className="card battery-card">
      <CardHead
        icon="battery"
        title="Batteria e ricarica"
        sub="Unità centrale posteriore"
        aside={battery.charging ? <span className="tag tag--live">In ricarica</span> : null}
      />

      <div className="battery">
        <BatteryRing value={value} charging={battery.charging} />
        <div className="battery__info">
          <p className="battery__value">{percent(battery.percent)}</p>
          <p className="battery__meta">
            {battery.charging
              ? 'Ricarica magnetica in corso'
              : `Autonomia stimata ~${decimal(hours)} h`}
          </p>
          <p className={`magnet${battery.magneticLatched ? ' magnet--on' : ''}`}>
            <Icon name="magnet" size={16} />
            {battery.magneticLatched ? 'Aggancio magnetico allineato' : 'Nessun aggancio magnetico'}
          </p>
          <button type="button" className="btn btn--sm btn--ghost" onClick={onToggleMagnetic}>
            {battery.magneticLatched ? 'Simula sgancio' : 'Simula aggancio magnetico'}
          </button>
        </div>
      </div>

      <p className="battery__note">
        <Icon name="charge" size={15} />
        Ricarica magnetica a scatto, nessun connettore da infilare.
      </p>
    </article>
  );
}
