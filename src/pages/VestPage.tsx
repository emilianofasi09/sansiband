import type { CSSProperties } from 'react';
import type { SensiBand } from '../hooks/useSensiband';
import type { ThresholdMeta } from '../lib/settings';
import { THRESHOLD_META } from '../lib/settings';
import { celsius, decimal, heatLevelLabel, integer } from '../lib/format';
import { heatTarget } from '../lib/simulation';
import { HeatLevelPicker } from '../components/HeatLevelPicker';
import { Icon } from '../components/Icon';
import { TempGauge } from '../components/TempGauge';
import { VestZones } from '../components/VestZones';
import { CardHead } from '../components/ui';

function formatThreshold(value: number, unit: string): string {
  const text = Number.isInteger(value) ? integer(value) : decimal(value);
  return `${text} ${unit}`;
}

function ThresholdSlider({
  meta,
  value,
  onChange,
}: {
  meta: ThresholdMeta;
  value: number;
  onChange: (value: number) => void;
}) {
  const percentage = ((value - meta.min) / (meta.max - meta.min)) * 100;
  const display = formatThreshold(value, meta.unit);

  return (
    <label className="slider">
      <span className="slider__row">
        <span className="slider__label">{meta.label}</span>
        <span className="slider__value">{display}</span>
      </span>
      <input
        type="range"
        min={meta.min}
        max={meta.max}
        step={meta.step}
        value={value}
        aria-valuetext={display}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--pct': `${percentage}%` } as CSSProperties}
      />
      <span className="slider__hint">{meta.hint}</span>
    </label>
  );
}

export function VestPage({ sb }: { sb: SensiBand }) {
  const { state, settings } = sb;
  const limit = settings.thresholds.vestMaxTempC;
  const target = state.vest.cutoff ? 'ridotto' : celsius(heatTarget(state.vest.resolved));

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Pettorina in neoprene</p>
          <h1 className="page-title">Pettorina riscaldata</h1>
          <p className="page-sub">
            Controllo del riscaldamento, sonda termica e soglie di sicurezza anti-surriscaldamento.
          </p>
        </div>
        <div className="page-meta">
          <span className={`tag ${state.vest.cutoff ? 'tag--critical' : 'tag--accent'}`}>
            {heatLevelLabel[settings.vestLevel]}
          </span>
          <span className="page-meta__time">
            <Icon name="flame" size={15} />
            {celsius(state.vest.temperatureC)}
          </span>
        </div>
      </div>

      <div className="page-grid">
        <section className="card" aria-labelledby="vest-control-title">
          <CardHead
            icon="flame"
            title="Controllo riscaldamento"
            sub="Livello richiesto e risposta della sonda"
            aside={
              <span className="tag tag--accent">{heatLevelLabel[settings.vestLevel]}</span>
            }
          />
          <h2 id="vest-control-title" className="sr-only">
            Livello di riscaldamento
          </h2>

          <HeatLevelPicker
            value={settings.vestLevel}
            onChange={(level) => sb.update('vestLevel', level)}
            groupName="vest-level-page"
          />

          <p className="hint">
            <Icon name="flame" size={15} />
            Con “Pericolo” si scalda solo la zona in direzione del pericolo rilevato. La temperatura
            dell’acqua non attiva la pettorina.
          </p>

          <VestZones zones={state.vest.zones} />

          <div className="vest-readout">
            <div>
              <span>Sonda</span>
              <strong>{celsius(state.vest.temperatureC)}</strong>
            </div>
            <div>
              <span>Target</span>
              <strong>{target}</strong>
            </div>
            <div>
              <span>Acqua</span>
              <strong>{celsius(state.thermal.waterTempC)}</strong>
            </div>
          </div>

          <TempGauge
            temperature={state.vest.temperatureC}
            limit={limit}
            cutoff={state.vest.cutoff}
          />

          {state.vest.cutoff ? (
            <p className="warning-note">
              <Icon name="shield" size={17} />
              Limite di sicurezza raggiunto: la centralina riduce la potenza e riprende al
              raffreddamento.
            </p>
          ) : (
            <p className="hint">
              <Icon name="shield" size={15} />
              Anti-surriscaldamento attivo: intervento automatico a {celsius(limit)}.
            </p>
          )}
        </section>

        <section className="card" aria-labelledby="thresholds-title">
          <CardHead
            icon="sliders"
            title="Soglie di sicurezza"
            sub="Le modifiche sono salvate su questo dispositivo"
            aside={
              <button type="button" className="btn btn--sm btn--ghost" onClick={sb.resetThresholds}>
                <Icon name="refresh" size={16} />
                Reset
              </button>
            }
          />
          <h2 id="thresholds-title" className="sr-only">
            Soglie di allerta
          </h2>

          <div className="sliders">
            {THRESHOLD_META.map((meta) => (
              <ThresholdSlider
                key={meta.key}
                meta={meta}
                value={settings.thresholds[meta.key]}
                onChange={(value) => sb.updateThreshold(meta.key, value)}
              />
            ))}
          </div>

          <p className="hint">
            <Icon name="check" size={15} />
            Le soglie alimentano direttamente l’agente di avvisi: nessun salvataggio manuale.
          </p>
        </section>
      </div>

      <section className="card safety-strip" aria-label="Riepilogo tutele attive">
        <div className="safety-item">
          <Icon name="shield" size={22} />
          <div>
            <span>Limite pettorina</span>
            <strong>{celsius(limit)}</strong>
          </div>
        </div>
        <div className="safety-item">
          <Icon name="front" size={22} />
          <div>
            <span>Ostacoli</span>
            <strong>≤ {formatThreshold(settings.thresholds.minObstacleM, 'm')}</strong>
          </div>
        </div>
        <div className="safety-item">
          <Icon name="flame" size={22} />
          <div>
            <span>Zona termica</span>
            <strong>≤ {formatThreshold(settings.thresholds.thermalTriggerM, 'm')}</strong>
          </div>
        </div>
        <div className="safety-item">
          <Icon name="water" size={22} />
          <div>
            <span>Rientro riva</span>
            <strong>{formatThreshold(settings.thresholds.maxShoreM, 'm')}</strong>
          </div>
        </div>
        <div className="safety-item">
          <Icon name="droplet" size={22} />
          <div>
            <span>Acqua minima</span>
            <strong>{celsius(settings.thresholds.minWaterTempC)}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
