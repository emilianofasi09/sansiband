import type { FeedbackProfile, Mode, TabId } from '../types';
import type { SensiBand } from '../hooks/useSensiband';
import { clock, modeLabel } from '../lib/format';
import { AlertBanner } from '../components/AlertBanner';
import { AgentFeed } from '../components/AgentFeed';
import { BatteryCard } from '../components/BatteryCard';
import { CameraCard } from '../components/CameraCard';
import { Icon, type IconName } from '../components/Icon';
import { MetricsGrid } from '../components/MetricsGrid';
import { RadarCard } from '../components/RadarCard';
import { ScenarioDeck } from '../components/ScenarioDeck';
import { Toggle } from '../components/ui';
import { VestQuickCard } from '../components/VestQuickCard';

const MODES: { id: Mode; label: string; desc: string; icon: IconName }[] = [
  { id: 'outdoor', label: 'Sport Outdoor', desc: 'Quota, dislivello, ostacoli', icon: 'mountain' },
  { id: 'swim', label: 'Nuoto Libero', desc: 'Distanza riva, acqua, calore', icon: 'water' },
];

const PROFILES: { id: FeedbackProfile; label: string; desc: string; icon: IconName }[] = [
  { id: 'audio', label: 'Audio', desc: 'Sintesi vocale italiana', icon: 'volume' },
  { id: 'haptic', label: 'Vibrazione + LED', desc: 'Silenzioso, per sordi', icon: 'vibrate' },
  { id: 'combined', label: 'Combinato', desc: 'Voce, vibrazione e LED', icon: 'accessibility' },
];

export function Dashboard({ sb, onNavigate }: { sb: SensiBand; onNavigate: (tab: TabId) => void }) {
  const { state, settings, speech } = sb;
  const latest = sb.latest?.key === 'boot' ? null : sb.latest;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Monitoraggio live</p>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Sensori, telecamera e pettorina in tempo reale.</p>
        </div>
        <div className="page-meta">
          <span className="tag tag--live">Simulazione attiva</span>
          <span className="page-meta__time">
            <Icon name="clock" size={15} />
            {clock(state.timestamp)}
          </span>
        </div>
      </div>

      <AlertBanner
        latest={latest}
        speechSupported={speech.supported}
        onSpeak={() => (latest ? sb.replayAlert(latest.text) : sb.speakSituation())}
        onOpenAgent={() => onNavigate('agent')}
      />

      <div className="dash-grid">
        <div className="dash-col">
          <section className="card controls" aria-labelledby="controls-title">
            <header className="card__head">
              <div>
                <h2 className="card__title" id="controls-title">
                  <span className="card__icon">
                    <Icon name="sliders" size={20} />
                  </span>
                  Modalità e feedback
                </h2>
                <p className="card__sub">La dashboard cambia insieme alla modalità scelta.</p>
              </div>
              <span className="tag">{modeLabel[state.mode]}</span>
            </header>

            <div className="control-block">
              <span className="field-label" id="mode-label">
                Modalità sportiva
              </span>
              <div className="choices choices--2" role="radiogroup" aria-labelledby="mode-label">
                {MODES.map((mode) => (
                  <label key={mode.id} className="choice">
                    <input
                      type="radio"
                      name="sport-mode"
                      value={mode.id}
                      checked={settings.mode === mode.id}
                      onChange={() => sb.update('mode', mode.id)}
                    />
                    <span className="choice__icon">
                      <Icon name={mode.icon} size={22} />
                    </span>
                    <span className="choice__body">
                      <span className="choice__title">{mode.label}</span>
                      <span className="choice__desc">{mode.desc}</span>
                    </span>
                  </label>
                ))}
              </div>
              <Toggle
                checked={settings.autoMode}
                onChange={(checked) => sb.update('autoMode', checked)}
                label={
                  settings.autoMode
                    ? 'Cambio automatico in acqua'
                    : 'Cambio manuale: la modalità resta quella scelta'
                }
              />
            </div>

            <div className="control-block">
              <span className="field-label" id="profile-label">
                Profilo utente e feedback
              </span>
              <div className="choices choices--3" role="radiogroup" aria-labelledby="profile-label">
                {PROFILES.map((profile) => (
                  <label key={profile.id} className="choice">
                    <input
                      type="radio"
                      name="feedback-profile"
                      value={profile.id}
                      checked={settings.profile === profile.id}
                      onChange={() => sb.update('profile', profile.id)}
                    />
                    <span className="choice__icon">
                      <Icon name={profile.icon} size={22} />
                    </span>
                    <span className="choice__body">
                      <span className="choice__title">{profile.label}</span>
                      <span className="choice__desc">{profile.desc}</span>
                    </span>
                  </label>
                ))}
              </div>
              {settings.profile === 'haptic' ? (
                <Toggle
                  checked={settings.ttsEnabled}
                  onChange={(checked) => sb.update('ttsEnabled', checked)}
                  label="Lettura vocale automatica (profilo senza audio)"
                />
              ) : (
                <Toggle
                  checked={settings.ttsEnabled}
                  onChange={(checked) => sb.update('ttsEnabled', checked)}
                  label="Lettura vocale automatica degli avvisi"
                />
              )}
            </div>
          </section>

          <div className="pair">
            <RadarCard state={state} settings={settings} pulse={sb.pulse} />
            <CameraCard detection={state.camera} />
          </div>

          <MetricsGrid state={state} settings={settings} />

          <ScenarioDeck onFire={sb.fireScenario} />
        </div>

        <aside className="dash-col dash-col--rail">
          <VestQuickCard
            state={state}
            settings={settings}
            onLevelChange={(level) => sb.update('vestLevel', level)}
            onOpenSettings={() => onNavigate('vest')}
          />

          <BatteryCard
            battery={state.battery}
            onToggleMagnetic={sb.toggleMagnetic}
          />

          <AgentFeed
            entries={sb.log}
            onOpen={() => onNavigate('agent')}
            onReplay={sb.replayAlert}
          />

          <article className="card device">
            <header className="card__head">
              <div>
                <h2 className="card__title">
                  <span className="card__icon">
                    <Icon name="chip" size={20} />
                  </span>
                  Sorgente dati
                </h2>
                <p className="card__sub">Pronta per hardware reale</p>
              </div>
              <span className="tag tag--accent">Sim</span>
            </header>
            <dl className="device__list">
              <div>
                <dt>Simulatore locale</dt>
                <dd>1 aggiornamento/s</dd>
              </div>
              <div>
                <dt>Target hardware</dt>
                <dd>ESP32-S3 · Raspberry Pi</dd>
              </div>
              <div>
                <dt>Protocollo</dt>
                <dd>WebSocket · JSON</dd>
              </div>
              <div>
                <dt>Elaborazione</dt>
                <dd>on-device PWA</dd>
              </div>
            </dl>
          </article>
        </aside>
      </div>
    </div>
  );
}
