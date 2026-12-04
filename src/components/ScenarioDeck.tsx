import { SCENARIOS, RESET_SCENARIO } from '../lib/scenarios';
import { Icon } from './Icon';
import { CardHead } from './ui';

export function ScenarioDeck({ onFire }: { onFire: (id: string) => void }) {
  return (
    <section className="card scenarios" aria-labelledby="scenarios-title">
      <CardHead
        icon="play"
        title="Simula scenario"
        sub="Test live di sensori, TTS e feedback tattile"
        aside={
          <button
            type="button"
            className="btn btn--sm btn--ghost"
            onClick={() => onFire(RESET_SCENARIO.id)}
          >
            <Icon name="refresh" size={16} />
            Ripristina
          </button>
        }
      />

      <h2 id="scenarios-title" className="sr-only">
        Scenari di dimostrazione
      </h2>

      <div className="scenario-grid">
        {SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            className={`scenario scenario--${scenario.tone}`}
            onClick={() => onFire(scenario.id)}
          >
            <span className="scenario__icon">
              <Icon name={scenario.icon} size={22} />
            </span>
            <span className="scenario__body">
              <span className="scenario__label">{scenario.label}</span>
              <span className="scenario__hint">{scenario.hint}</span>
            </span>
            <span className="scenario__play" aria-hidden="true">
              <Icon name="play" size={12} />
            </span>
          </button>
        ))}
      </div>

      <p className="scenarios__note">
        <Icon name="volume" size={15} />
        Ogni scenario aggiorna i dati, attiva l’agente e parla tramite Web Speech API.
      </p>
    </section>
  );
}
