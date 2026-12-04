import type { HeatLevel } from '../types';
import { heatLevelLabel } from '../lib/format';

const LEVELS: HeatLevel[] = ['off', 'low', 'medium', 'high', 'auto'];

export function HeatLevelPicker({
  value,
  onChange,
  groupName,
}: {
  value: HeatLevel;
  onChange: (level: HeatLevel) => void;
  groupName: string;
}) {
  return (
    <div className="heat-levels" role="radiogroup" aria-label="Livello di riscaldamento della pettorina">
      {LEVELS.map((level) => (
        <label key={level} className="heat-level">
          <input
            type="radio"
            name={groupName}
            value={level}
            checked={value === level}
            onChange={() => onChange(level)}
          />
          <span>{heatLevelLabel[level]}</span>
        </label>
      ))}
    </div>
  );
}
