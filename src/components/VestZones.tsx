import type { Direction } from '../types';
import { Icon, type IconName } from './Icon';

const ZONES: { id: Direction; label: string; icon: IconName }[] = [
  { id: 'front', label: 'Davanti', icon: 'front' },
  { id: 'left', label: 'Sinistra', icon: 'left' },
  { id: 'right', label: 'Destra', icon: 'right' },
  { id: 'back', label: 'Dietro', icon: 'back' },
];

export function VestZones({ zones }: { zones: Record<Direction, number> }) {
  const activeCount = ZONES.filter((zone) => (zones[zone.id] ?? 0) > 0.15).length;

  return (
    <div className="zones">
      <p className="zones__title">
        <Icon name="flame" size={15} />
        Zone termiche
        <span className="zones__state">
          {activeCount > 0 ? `${activeCount} attive` : 'in attesa'}
        </span>
      </p>

      <div className="zones__grid" role="group" aria-label="Zone termiche della pettorina">
        {ZONES.map((zone) => {
          const intensity = Math.min(1, Math.max(0, zones[zone.id] ?? 0));
          const on = intensity > 0.15;
          return (
            <div
              key={zone.id}
              role="group"
              className={`zone${on ? ' zone--on' : ''}`}
              aria-label={`${zone.label}: ${
                on ? `attiva al ${Math.round(intensity * 100)} per cento` : 'inattiva'
              }`}
            >
              <span className="zone__dir">
                <Icon name={zone.icon} size={15} />
                {zone.label}
              </span>
              <span className="zone__bar" aria-hidden="true">
                <span style={{ width: `${intensity * 100}%` }} />
              </span>
              <span className="zone__value" aria-hidden="true">
                {on ? `${Math.round(intensity * 100)}%` : '—'}
              </span>
            </div>
          );
        })}
      </div>

      <p className="zones__hint">
        Si scalda solo la zona del pericolo: davanti, dietro o ai lati.
      </p>
    </div>
  );
}
