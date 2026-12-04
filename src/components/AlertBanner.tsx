import type { AlertLogEntry, Severity } from '../types';
import { clock } from '../lib/format';
import { Icon, type IconName } from './Icon';
import { Channels } from './ui';

const SEVERITY_META: Record<Severity, { label: string; icon: IconName }> = {
  info: { label: 'Informazione', icon: 'info' },
  warning: { label: 'Avviso', icon: 'alert' },
  critical: { label: 'Pericolo', icon: 'alert' },
};

export function AlertBanner({
  latest,
  speechSupported,
  onSpeak,
  onOpenAgent,
}: {
  latest: AlertLogEntry | null;
  speechSupported: boolean;
  onSpeak: () => void;
  onOpenAgent: () => void;
}) {
  const severity: Severity = latest?.severity ?? 'info';

  return (
    <>
      <p className="sr-only" aria-live="assertive">
        {latest?.severity === 'critical' ? latest.text : ''}
      </p>
      <p className="sr-only" aria-live="polite">
        {latest && latest.severity !== 'critical' ? latest.text : ''}
      </p>

      <section
        className={`alert ${latest ? `alert--${severity}` : 'alert--idle'}`}
        aria-label="Ultimo avviso dell'agente"
      >
        <div className="alert__icon">
          <Icon name={latest ? SEVERITY_META[severity].icon : 'check'} size={30} />
        </div>

        <div className="alert__body">
          <p className="eyebrow">
            {latest ? `${SEVERITY_META[severity].label} · ${clock(latest.at)}` : 'Agente AI · in ascolto'}
          </p>
          <p className="alert__text">
            {latest?.text ??
              'Nessun pericolo rilevato. Sensori perimetrali, telecamera e GPS stanno monitorando il percorso.'}
          </p>
          {latest ? (
            <Channels channels={latest.channels} />
          ) : (
            <p className="alert__meta">Avvia uno scenario per far parlare il browser.</p>
          )}
        </div>

        <div className="alert__actions">
          <button
            type="button"
            className="btn btn--sm btn--primary"
            onClick={onSpeak}
            disabled={!speechSupported}
            title={
              speechSupported
                ? 'Leggi ad alta voce l’ultimo avviso'
                : 'Sintesi vocale non disponibile in questo browser'
            }
          >
            <Icon name="volume" size={17} />
            Ascolta
          </button>
          <button type="button" className="btn btn--sm btn--ghost" onClick={onOpenAgent}>
            Agente
            <Icon name="arrowRight" size={16} />
          </button>
        </div>
      </section>
    </>
  );
}
