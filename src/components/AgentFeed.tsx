import type { AlertLogEntry } from '../types';
import { clock, modeLabel } from '../lib/format';
import { Icon } from './Icon';
import { CardHead } from './ui';

export function AgentFeed({
  entries,
  onOpen,
  onReplay,
}: {
  entries: AlertLogEntry[];
  onOpen: () => void;
  onReplay: (text: string) => void;
}) {
  const recent = entries.filter((entry) => entry.key !== 'boot').slice(0, 3);

  return (
    <article className="card feed">
      <CardHead
        icon="sparkles"
        title="Agente AI"
        sub="Ultimi avvisi generati"
        aside={
          <button type="button" className="btn btn--sm btn--ghost" onClick={onOpen}>
            Apri
            <Icon name="arrowRight" size={15} />
          </button>
        }
      />

      {recent.length === 0 ? (
        <p className="feed__empty">
          Nessun avviso: l’agente resta in ascolto dei sensori e prepara i messaggi solo quando
          serve.
        </p>
      ) : (
        <ul className="feed__list">
          {recent.map((entry) => (
            <li key={entry.id} className={`feed__item feed__item--${entry.severity}`}>
              <span className="feed__dot" aria-hidden="true" />
              <div className="feed__content">
                <p className="feed__text">{entry.text}</p>
                <p className="feed__meta">
                  {clock(entry.at)} · {modeLabel[entry.mode]}
                </p>
              </div>
              <button
                type="button"
                className="feed__replay"
                onClick={() => onReplay(entry.text)}
                aria-label={`Ripeti avviso: ${entry.text}`}
              >
                <Icon name="volume" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="feed__note">
        <Icon name="chip" size={15} />
        Elaborazione on-device · funziona offline
      </p>
    </article>
  );
}
