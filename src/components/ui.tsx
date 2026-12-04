import type { ReactNode } from 'react';
import type { AlertChannel } from '../types';
import { Icon, type IconName } from './Icon';

export function CardHead({
  icon,
  title,
  sub,
  aside,
}: {
  icon: IconName;
  title: string;
  sub?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="card__head">
      <div>
        <h2 className="card__title">
          <span className="card__icon">
            <Icon name={icon} size={20} />
          </span>
          {title}
        </h2>
        {sub ? <p className="card__sub">{sub}</p> : null}
      </div>
      {aside ? <div className="card__aside">{aside}</div> : null}
    </header>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="switch">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="switch__track" aria-hidden="true" />
      <span className="switch__label">{label}</span>
    </label>
  );
}

const CHANNEL_META: Record<AlertChannel, { label: string; icon: IconName }> = {
  tts: { label: 'Voce', icon: 'volume' },
  haptic: { label: 'Vibrazione', icon: 'vibrate' },
  led: { label: 'LED', icon: 'led' },
};

export function Channels({ channels }: { channels: AlertChannel[] }) {
  if (channels.length === 0) {
    return <span className="channel channel--muted">Solo avviso visivo</span>;
  }
  return (
    <ul className="channels" aria-label="Canali di feedback">
      {channels.map((channel) => (
        <li key={channel} className="channel">
          <Icon name={CHANNEL_META[channel].icon} size={14} />
          {CHANNEL_META[channel].label}
        </li>
      ))}
    </ul>
  );
}

export function Chip({ icon, children }: { icon: IconName; children: ReactNode }) {
  return (
    <span className="chip">
      <Icon name={icon} size={15} />
      {children}
    </span>
  );
}
