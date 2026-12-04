import type { HeatLevel, SensorState, Settings } from '../types';
import { celsius, heatLevelLabel } from '../lib/format';
import { heatTarget } from '../lib/simulation';
import { HeatLevelPicker } from './HeatLevelPicker';
import { Icon } from './Icon';
import { TempGauge } from './TempGauge';
import { VestZones } from './VestZones';
import { CardHead } from './ui';

export function VestQuickCard({
  state,
  settings,
  onLevelChange,
  onOpenSettings,
}: {
  state: SensorState;
  settings: Settings;
  onLevelChange: (level: HeatLevel) => void;
  onOpenSettings: () => void;
}) {
  const limit = settings.thresholds.vestMaxTempC;

  return (
    <article className="card vest-card">
      <CardHead
        icon="flame"
        title="Pettorina riscaldata"
        sub="Sonda termica in tempo reale"
        aside={
          state.vest.cutoff ? (
            <span className="tag tag--critical">Sicurezza</span>
          ) : (
            <span className="tag tag--accent">{heatLevelLabel[state.vest.requested]}</span>
          )
        }
      />

      <HeatLevelPicker
        value={settings.vestLevel}
        onChange={onLevelChange}
        groupName="vest-level-quick"
      />

      <VestZones zones={state.vest.zones} />

      <TempGauge
        temperature={state.vest.temperatureC}
        limit={limit}
        cutoff={state.vest.cutoff}
      />

      <dl className="vest-facts">
        <div>
          <dt>Livello effettivo</dt>
          <dd>{heatLevelLabel[state.vest.resolved]}</dd>
        </div>
        <div>
          <dt>Target</dt>
          <dd>{state.vest.cutoff ? 'ridotto' : celsius(heatTarget(state.vest.resolved))}</dd>
        </div>
      </dl>

      <button type="button" className="btn btn--ghost btn--block" onClick={onOpenSettings}>
        <Icon name="sliders" size={18} />
        Soglie e sicurezza
      </button>
    </article>
  );
}
