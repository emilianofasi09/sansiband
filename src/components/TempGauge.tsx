import { celsius } from '../lib/format';

const clampPercent = (value: number): number => Math.min(100, Math.max(0, value));

export function TempGauge({
  temperature,
  limit,
  cutoff,
}: {
  temperature: number;
  limit: number;
  cutoff: boolean;
}) {
  const fill = clampPercent(((temperature - 15) / 30) * 100);
  const limitPosition = clampPercent(((limit - 15) / 30) * 100);

  return (
    <div className="gauge">
      <div className="gauge__head">
        <span>Temperatura sonda</span>
        <strong>{celsius(temperature)}</strong>
      </div>
      <div className="gauge__track">
        <div className={`gauge__fill${cutoff ? ' is-cut' : ''}`} style={{ width: `${fill}%` }} />
        <span
          className="gauge__limit"
          style={{ left: `${limitPosition}%` }}
          title={`Limite di sicurezza ${celsius(limit)}`}
        />
      </div>
      <div className="gauge__scale">
        <span>15 °C</span>
        <span>limite {celsius(limit)}</span>
        <span>45 °C</span>
      </div>
    </div>
  );
}
