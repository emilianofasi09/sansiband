import type { SensiBand } from '../hooks/useSensiband';
import {
  celsius,
  clock,
  directionWord,
  integer,
  meters,
  modeLabel,
  percent,
} from '../lib/format';
import { activeZoneDirections, nearestObstacle } from '../lib/simulation';
import { Icon } from '../components/Icon';
import { Channels, Toggle } from '../components/ui';

export function AgentPage({ sb }: { sb: SensiBand }) {
  const { state, settings, speech } = sb;
  const latest = sb.latest?.key === 'boot' ? null : sb.latest;
  const nearest = nearestObstacle(state);
  const activeZones = activeZoneDirections(state.vest.zones);
  const zoneLabel = activeZones.length
    ? activeZones.map((direction) => directionWord[direction]).join(' e ')
    : 'inattive';
  const ttsActive = speech.supported && settings.ttsEnabled && settings.profile !== 'haptic';

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Assistente integrato</p>
          <h1 className="page-title">Agente AI SensiBand</h1>
          <p className="page-sub">
            Legge lo stato dei sensori e genera avvisi brevi, immediati e prioritari.
          </p>
        </div>
        <div className="page-meta">
          <span className="tag tag--accent">On-device</span>
          <span className="page-meta__time">
            <Icon name="clock" size={15} />
            {clock(state.timestamp)}
          </span>
        </div>
      </div>

      <div className="agent-layout">
        <section className="card" aria-labelledby="agent-console-title">
          <header className="card__head">
            <div>
              <h2 className="card__title" id="agent-console-title">
                <span className="card__icon">
                  <Icon name="sparkles" size={20} />
                </span>
                Stato → avviso
              </h2>
              <p className="card__sub">Sintesi vocale italiana tramite Web Speech API</p>
            </div>
            <span className={`tag ${speech.speaking ? 'tag--live' : ''}`}>
              {speech.speaking ? 'In lettura' : 'In ascolto'}
            </span>
          </header>

          <div className="agent-console">
            <p className="agent-console__line">
              <span className="agent-console__tag">input</span>
              {modeLabel[state.mode]} · batteria {percent(state.battery.percent)} · ostacolo più
              vicino {directionWord[nearest.direction]} {meters(nearest.distance)} · zone termiche{' '}
              {zoneLabel}
            </p>
            <p className="agent-console__line agent-console__line--out">
              <span className="agent-console__tag agent-console__tag--out">output</span>
              {latest?.text ?? 'In attesa di eventi dai sensori…'}
              <span className="caret" aria-hidden="true" />
            </p>
          </div>

          <div className="agent-actions">
            <button type="button" className="btn btn--primary" onClick={sb.speakSituation}>
              <Icon name="sparkles" size={18} />
              Genera avviso
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => (latest ? sb.replayAlert(latest.text) : sb.speakSituation())}
            >
              <Icon name="volume" size={18} />
              {latest ? 'Ripeti ultimo' : 'Descrivi situazione'}
            </button>
            <Toggle
              checked={settings.ttsEnabled}
              onChange={(checked) => sb.update('ttsEnabled', checked)}
              label="Lettura vocale automatica"
            />
          </div>

          {!speech.supported ? (
            <p className="warning-note">
              <Icon name="info" size={17} />
              Questo browser non supporta la sintesi vocale: gli avvisi restano visivi, con
              vibrazione e LED.
            </p>
          ) : null}
          {speech.supported && !ttsActive ? (
            <p className="hint">
              <Icon name="volume" size={15} />
              {settings.profile === 'haptic'
                ? 'Profilo senza audio attivo: gli avvisi arrivano con vibrazione e LED.'
                : 'Lettura automatica disattivata: usa “Ripeti” per ascoltare un avviso.'}
            </p>
          ) : null}

          <h3 className="subhead">Ingressi dell’agente</h3>
          <ul className="input-grid">
            <li>
              <span>Modalità</span>
              <strong>{modeLabel[state.mode]}</strong>
            </li>
            <li>
              <span>Batteria</span>
              <strong>
                {percent(state.battery.percent)}
                {state.battery.charging ? ' · in ricarica' : ''}
              </strong>
            </li>
            <li>
              <span>Sensori perimetrali</span>
              <strong>
                {meters(state.obstacles.front)} / {meters(state.obstacles.right)} /{' '}
                {meters(state.obstacles.back)} / {meters(state.obstacles.left)}
              </strong>
            </li>
            <li>
              <span>Telecamera</span>
              <strong>{state.camera.label}</strong>
            </li>
            <li>
              <span>Acqua</span>
              <strong>{celsius(state.thermal.waterTempC)}</strong>
            </li>
            <li>
              <span>Distanza riva</span>
              <strong>{meters(state.distanceFromShoreM)}</strong>
            </li>
            <li>
              <span>Pettorina</span>
              <strong>
                {activeZones.length ? `${zoneLabel} · ` : 'nessuna zona · '}
                {celsius(state.vest.temperatureC)}
              </strong>
            </li>
            <li>
              <span>Soglie attive</span>
              <strong>
                ostacoli {meters(settings.thresholds.minObstacleM)} · riva{' '}
                {integer(settings.thresholds.maxShoreM)} m
              </strong>
            </li>
          </ul>
        </section>

        <section className="card log-card" aria-labelledby="log-title">
          <header className="card__head">
            <div>
              <h2 className="card__title" id="log-title">
                <span className="card__icon">
                  <Icon name="clock" size={20} />
                </span>
                Registro avvisi
              </h2>
              <p className="card__sub">
                {sb.log.length === 1 ? '1 evento' : `${sb.log.length} eventi`} · ultimi per primi
              </p>
            </div>
            <span className="tag">{settings.profile === 'audio' ? 'Voce' : 'Multi-canale'}</span>
          </header>

          <ol className="log">
            {sb.log.map((entry) => (
              <li key={entry.id} className={`log__item log__item--${entry.severity}`}>
                <span className="log__dot" aria-hidden="true" />
                <div className="log__body">
                  <p className="log__text">{entry.text}</p>
                  <p className="log__meta">
                    {clock(entry.at)} · {modeLabel[entry.mode]}
                  </p>
                  <Channels channels={entry.channels} />
                </div>
                <button
                  type="button"
                  className="log__replay"
                  onClick={() => sb.replayAlert(entry.text)}
                  aria-label={`Ripeti: ${entry.text}`}
                >
                  <Icon name="volume" size={17} />
                </button>
              </li>
            ))}
          </ol>

          <p className="hint">
            <Icon name="chip" size={15} />
            L’agente gira interamente nella PWA: nessun dato lascia il dispositivo.
          </p>
        </section>
      </div>
    </div>
  );
}
