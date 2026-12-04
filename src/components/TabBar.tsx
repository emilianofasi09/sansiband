import type { TabId } from '../types';
import { Icon, type IconName } from './Icon';

const TABS: { id: TabId; label: string; icon: IconName }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'vest', label: 'Pettorina', icon: 'vest' },
  { id: 'agent', label: 'Agente AI', icon: 'sparkles' },
  { id: 'project', label: 'Progetto', icon: 'trophy' },
  { id: 'admin', label: 'Test', icon: 'flask' },
];

export function TabBar({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
}) {
  return (
    <nav className="tabbar" aria-label="Sezioni della web app">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`tabbar__item${active === tab.id ? ' is-active' : ''}`}
          aria-current={active === tab.id ? 'page' : undefined}
          onClick={() => onChange(tab.id)}
        >
          <Icon name={tab.icon} size={20} />
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

export function MobileTabBar({
  active,
  onChange,
  hasCritical,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
  hasCritical: boolean;
}) {
  return (
    <nav className="mobile-tabs" aria-label="Sezioni della web app">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={`mobile-tabs__item${active === tab.id ? ' is-active' : ''}`}
          aria-current={active === tab.id ? 'page' : undefined}
          onClick={() => onChange(tab.id)}
        >
          <span className="mobile-tabs__icon">
            <Icon name={tab.icon} size={23} />
            {tab.id === 'agent' && hasCritical ? <span className="mobile-tabs__dot" /> : null}
          </span>
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}
