import type { SensorState, ThemeMode } from '../types';
import { integer } from '../lib/format';
import { Icon, type IconName } from './Icon';

const THEMES: { id: ThemeMode; label: string; short: string; icon: IconName }[] = [
  { id: 'light', label: 'Tema chiaro', short: 'Chiaro', icon: 'sun' },
  { id: 'dark', label: 'Tema scuro', short: 'Scuro', icon: 'moon' },
  { id: 'system', label: 'Tema automatico dal dispositivo', short: 'Auto', icon: 'device' },
];

export function BrandMark() {
  return (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="brand-line" x1="8" y1="29" x2="32" y2="11" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C6FF4D" />
          <stop offset="1" stopColor="#4DE3FF" />
        </linearGradient>
      </defs>
      <path
        d="M8.5 28A12 12 0 1 1 31.5 28"
        fill="none"
        stroke="url(#brand-line)"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <circle cx="20" cy="10.5" r="2.3" fill="#4DE3FF" />
      <circle cx="8.5" cy="28" r="1.9" fill="#C6FF4D" />
      <circle cx="31.5" cy="28" r="1.9" fill="#C6FF4D" />
      <rect x="16.5" y="19" width="7" height="2.4" rx="1.2" fill="#C6FF4D" />
    </svg>
  );
}

export function TopBar({
  battery,
  canInstall,
  onInstall,
  theme,
  onThemeChange,
}: {
  battery: SensorState['battery'];
  canInstall: boolean;
  onInstall: () => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand__mark">
          <BrandMark />
        </span>
        <span className="brand__text">
          <span className="brand__name">SensiBand</span>
          <span className="brand__tag">Inclusione nello sport · PWA</span>
        </span>
      </div>

      <div className="topbar__actions">
        <div className="theme-switch" role="group" aria-label="Tema dell’interfaccia">
          {THEMES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`theme-switch__btn${theme === item.id ? ' is-active' : ''}`}
              aria-pressed={theme === item.id}
              title={item.label}
              onClick={() => onThemeChange(item.id)}
            >
              <Icon name={item.icon} size={17} />
              <span className="theme-switch__label">{item.short}</span>
            </button>
          ))}
        </div>
        <span className="tag tag--live">Demo live</span>
        <div
          className={`battery-pill${battery.charging ? ' battery-pill--charging' : ''}`}
          aria-label={`Batteria ${integer(battery.percent)} per cento${
            battery.charging ? ', in ricarica magnetica' : ''
          }`}
        >
          <Icon name={battery.charging ? 'charge' : 'battery'} size={18} />
          <span>{integer(battery.percent)}%</span>
        </div>
        {canInstall ? (
          <button type="button" className="btn btn--sm btn--primary" onClick={onInstall}>
            <Icon name="install" size={18} />
            Installa
          </button>
        ) : null}
      </div>
    </header>
  );
}
