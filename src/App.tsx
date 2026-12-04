import { useEffect, useState } from 'react';
import type { TabId } from './types';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useSensiband } from './hooks/useSensiband';
import { useTheme } from './hooks/useTheme';
import { MobileTabBar, TabBar } from './components/TabBar';
import { TopBar } from './components/TopBar';
import { AdminPage } from './pages/AdminPage';
import { AgentPage } from './pages/AgentPage';
import { Dashboard } from './pages/Dashboard';
import { ProjectPage } from './pages/ProjectPage';
import { VestPage } from './pages/VestPage';

export default function App() {
  const sb = useSensiband();
  const [tab, setTab] = useState<TabId>('dashboard');
  useTheme(sb.settings.theme);
  const { canInstall, install } = useInstallPrompt();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tab]);

  const hasCritical = sb.log.some((entry) => entry.severity === 'critical');

  return (
    <>
      <a className="skip-link" href="#main">
        Salta al contenuto
      </a>

      <div className="shell">
        <TopBar
          battery={sb.state.battery}
          canInstall={canInstall}
          onInstall={install}
          theme={sb.settings.theme}
          onThemeChange={(theme) => sb.update('theme', theme)}
        />
        <TabBar active={tab} onChange={setTab} />

        <main id="main" className="main" tabIndex={-1}>
          {tab === 'dashboard' ? <Dashboard sb={sb} onNavigate={setTab} /> : null}
          {tab === 'vest' ? <VestPage sb={sb} /> : null}
          {tab === 'agent' ? <AgentPage sb={sb} /> : null}
          {tab === 'project' ? <ProjectPage /> : null}
          {tab === 'admin' ? <AdminPage sb={sb} /> : null}
        </main>
      </div>

      <MobileTabBar active={tab} onChange={setTab} hasCritical={hasCritical} />
    </>
  );
}
