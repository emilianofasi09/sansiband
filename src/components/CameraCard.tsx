import type { CameraDetection } from '../types';
import { meters } from '../lib/format';
import { Icon } from './Icon';
import { CardHead } from './ui';

export function CameraCard({ detection }: { detection: CameraDetection }) {
  const distance = detection.distance;
  const active = detection.kind !== 'none' && distance !== null;
  const confidence = detection.confidence > 0 ? `${Math.round(detection.confidence * 100)}%` : '—';

  return (
    <article className="card camera-card">
      <CardHead
        icon="camera"
        title="Telecamera frontale"
        sub="Ostacoli, persone e fauna"
        aside={<span className="tag">120°</span>}
      />

      <div className={`camera-view${active ? ' is-active' : ''}`}>
        <div className="camera-view__scan" aria-hidden="true" />
        <span className="camera-view__corner camera-view__corner--tl" aria-hidden="true" />
        <span className="camera-view__corner camera-view__corner--tr" aria-hidden="true" />
        <span className="camera-view__corner camera-view__corner--bl" aria-hidden="true" />
        <span className="camera-view__corner camera-view__corner--br" aria-hidden="true" />

        {active && distance !== null ? (
          <div className={`detect detect--${detection.kind}`}>
            <span className="detect__label">
              {detection.label} · {meters(distance)}
            </span>
          </div>
        ) : (
          <p className="camera-view__clear">
            <Icon name="check" size={18} />
            Campo libero
          </p>
        )}

        <div className="camera-view__hud">
          <span>AI-VISION · SIM</span>
          <span>{confidence}</span>
        </div>
      </div>

      <dl className="camera-facts">
        <div>
          <dt>Rilevamento</dt>
          <dd>{detection.label}</dd>
        </div>
        <div>
          <dt>Distanza</dt>
          <dd>{distance !== null ? meters(distance) : '—'}</dd>
        </div>
        <div>
          <dt>Confidenza</dt>
          <dd>{confidence}</dd>
        </div>
      </dl>
    </article>
  );
}
