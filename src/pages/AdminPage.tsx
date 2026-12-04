import type { CSSProperties } from 'react';
import type { CameraDetection, Direction, FeedbackProfile, Mode, SensorState } from '../types';
import type { SensiBand } from '../hooks/useSensiband';
import {
  celsius,
  directionWord,
  integer,
  meters,
  percent,
  profileLabel,
} from '../lib/format';
import { levelFromIntensity, nearestObstacle } from '../lib/simulation';
import { HeatLevelPicker } from '../components/HeatLevelPicker';
import { Icon, type IconName } from '../components/Icon';
import { CardHead, Toggle } from '../components/ui';

const MODES: { id: Mode; title: string; icon: IconName }[] = [
  { id: 'outdoor', title: 'Sport Outdoor', icon: 'mountain' },
  { id: 'swim', title: 'Nuoto Libero', icon: 'water' },
];

const PROFILES: { id: FeedbackProfile; title: string; icon: IconName }[] = [
  { id: 'audio', title: 'Audio', icon: 'volume' },
  { id: 'haptic', title: 'Vibrazione + LED', icon: 'vibrate' },
  { id: 'combined', title: 'Combinato', icon: 'accessibility' },
];

const DIRECTIONS: { id: Direction; label: string; icon: IconName }[] = [
  { id: 'front', label: 'Davanti', icon: 'front' },
  { id: 'left', label: 'Sinistra', icon: 'left' },
  { id: 'right', label: 'Destra', icon: 'right' },
  { id: 'back', label: 'Dietro', icon: 'back' },
];

const CAMERA_KINDS: { id: CameraDetection['kind']; label: string }[] = [
  { id: 'none', label: 'Nessuno' },
  { id: 'obstacle', label: 'Ostacolo' },
  { id: 'animal', label: 'Animale' },
  { id: 'person', label: 'Persona' },
];

function AdminSlider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const percentage = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <label className="slider">
      <span className="slider__row">
        <span className="slider__label">{label}</span>
        <span className="slider__value">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={display}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--pct': `${percentage}%` } as CSSProperties}
      />
    </label>
  );
}

export function AdminPage({ sb }: { sb: SensiBand }) {
  const { state, settings } = sb;
  const canVibrate =
    typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  const nearest = nearestObstacle(state);
  const peak = Math.max(...Object.values(state.vest.zones));

  const apply = (patch: Partial<SensorState>) => sb.applyState({ ...state, ...patch });

  const setObstacle = (direction: Direction, value: number) =>
    apply({ obstacles: { ...state.obstacles, [direction]: value } });

  const setZone = (direction: Direction, value: number) => {
    const zones = { ...state.vest.zones, [direction]: value };
    apply({
      vest: {
        ...state.vest,
        zones,
        resolved: levelFromIntensity(Math.max(...Object.values(zones))),
      },
    });
  };

  const clearZones = () =>
    apply({
      vest: {
        ...state.vest,
        zones: { front: 0, left: 0, right: 0, back: 0 },
        resolved: settings.vestLevel === 'auto' ? 'off' : settings.vestLevel,
      },
    });

  const setTemperature = (value: number) =>
    apply({
      vest: {
        ...state.vest,
        temperatureC: value,
        cutoff: value >= settings.thresholds.vestMaxTempC,
      },
    });

  const setBattery = (value: number) =>
    apply({
      battery: {
        ...state.battery,
        percent: value,
        charging: state.battery.magneticLatched && value < 100,
      },
    });

  const setCamera = (kind: CameraDetection['kind'], distance: number) => {
    const camera: CameraDetection =
      kind === 'none'
        ? { kind: 'none', label: 'Nessun rilevamento', distance: null, confidence: 0 }
        : {
            kind,
            label: kind === 'animal' ? 'Animale' : kind === 'person' ? 'Persona' : 'Ostacolo',
            distance,
            confidence: 0.92,
            life: kind === 'obstacle' ? undefined : 20,
          };
    apply({ camera });
  };

  const testBattery = () => setBattery(7);
  const testObstacle = () =>
    apply({
      obstacles: { ...state.obstacles, front: 0.9 },
      vest: { ...state.vest, zones: { ...state.vest.zones, front: 0.9 } },
    });
  const testColdWater = () => {
    sb.patch({ mode: 'swim' });
    sb.applyState({ ...state, mode: 'swim', thermal: { waterTempC: 14.8 } });
  };
  const testShore = () => {
    sb.patch({ mode: 'swim' });
    sb.applyState({ ...state, mode: 'swim', distanceFromShoreM: 160 });
  };
  const testCutoff = () =>
    apply({
      vest: {
        ...state.vest,
        temperatureC: Math.min(46, settings.thresholds.vestMaxTempC + 0.5),
        cutoff: true,
      },
    });

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Console di prova</p>
          <h1 className="page-title">Modalità test</h1>
          <p className="page-sub">
            Prova ogni sensore, zona termica e canale di feedback senza hardware collegato.
          </p>
        </div>
        <div className="page-meta">
          <span className={`tag ${sb.paused ? 'tag--warning' : 'tag--live'}`}>
            {sb.paused ? 'Simulazione in pausa' : 'Simulazione attiva'}
          </span>
          <span className="page-meta__time">
            <Icon name="flask" size={15} />
            Admin
          </span>
        </div>
      </div>

      <section className="card admin-banner">
        <Icon name="flask" size={24} />
        <div>
          <p className="admin-banner__title">Tutte le funzioni, un comando alla volta</p>
          <p className="admin-banner__text">
            Metti in pausa la simulazione per mantenere i valori impostati. Ogni modifica resta
            valida solo per questa sessione e non tocca le soglie salvate.
          </p>
        </div>
        <span className="tag tag--warning">Solo demo</span>
      </section>

      <div className="page-grid">
        <section className="card">
          <CardHead icon="play" title="Simulazione" sub="Pausa, passo singolo e reset" />
          <div className="admin-actions">
            <button
              type="button"
              className="btn btn--sm btn--primary"
              onClick={() => sb.setPaused(!sb.paused)}
            >
              <Icon name={sb.paused ? 'play' : 'clock'} size={17} />
              {sb.paused ? 'Riprendi' : 'Pausa'}
            </button>
            <button
              type="button"
              className="btn btn--sm"
              onClick={sb.stepOnce}
              disabled={!sb.paused}
            >
              +1 s
            </button>
            <button type="button" className="btn btn--sm btn--ghost" onClick={sb.resetState}>
              <Icon name="refresh" size={16} />
              Reset stato
            </button>
          </div>
          <Toggle checked={sb.paused} onChange={sb.setPaused} label="Blocca i valori simulati" />

          <span className="field-label">Modalità sportiva</span>
          <div className="choices choices--2" role="radiogroup" aria-label="Modalità sportiva">
            {MODES.map((mode) => (
              <label key={mode.id} className="choice">
                <input
                  type="radio"
                  name="admin-mode"
                  value={mode.id}
                  checked={settings.mode === mode.id}
                  onChange={() => sb.patch({ mode: mode.id })}
                />
                <span className="choice__icon">
                  <Icon name={mode.icon} size={22} />
                </span>
                <span className="choice__body">
                  <span className="choice__title">{mode.title}</span>
                </span>
              </label>
            ))}
          </div>

          <span className="field-label">Profilo feedback</span>
          <div className="choices choices--3" role="radiogroup" aria-label="Profilo feedback">
            {PROFILES.map((profile) => (
              <label key={profile.id} className="choice">
                <input
                  type="radio"
                  name="admin-profile"
                  value={profile.id}
                  checked={settings.profile === profile.id}
                  onChange={() => sb.patch({ profile: profile.id })}
                />
                <span className="choice__icon">
                  <Icon name={profile.icon} size={22} />
                </span>
                <span className="choice__body">
                  <span className="choice__title">{profile.title}</span>
                </span>
              </label>
            ))}
          </div>

          <Toggle
            checked={settings.ttsEnabled}
            onChange={(checked) => sb.patch({ ttsEnabled: checked })}
            label="Lettura vocale automatica"
          />
        </section>

        <section className="card">
          <CardHead
            icon="front"
            title="Ostacoli"
            sub="Distanza per direzione"
            aside={<span className="tag">{meters(nearest.distance)}</span>}
          />
          {DIRECTIONS.map((direction) => (
            <AdminSlider
              key={direction.id}
              label={`Sensore ${direction.label.toLowerCase()}`}
              value={state.obstacles[direction.id]}
              min={0.7}
              max={9.9}
              step={0.1}
              display={meters(state.obstacles[direction.id])}
              onChange={(value) => setObstacle(direction.id, value)}
            />
          ))}
          <div className="admin-actions">
            <button
              type="button"
              className="btn btn--sm btn--ghost"
              onClick={() =>
                apply({ obstacles: { front: 6, left: 6, right: 6, back: 6 } })
              }
            >
              <Icon name="refresh" size={16} />
              Riporta a 6 m
            </button>
            <span className="admin-hint">
              Più vicino: {directionWord[nearest.direction]} a {meters(nearest.distance)}
            </span>
          </div>
          <p className="hint">
            <Icon name="info" size={15} />
            Sotto la soglia ostacoli parte l’avviso; entro la soglia termica si attiva la zona
            corrispondente.
          </p>
        </section>

        <section className="card">
          <CardHead
            icon="camera"
            title="Telecamera frontale"
            sub="Rilevamento simulato davanti all’atleta"
            aside={<span className="tag">{state.camera.label}</span>}
          />
          <label className="field-label" htmlFor="admin-camera">
            Tipo di rilevamento
          </label>
          <select
            id="admin-camera"
            className="select"
            value={state.camera.kind}
            onChange={(event) =>
              setCamera(
                event.target.value as CameraDetection['kind'],
                state.camera.distance ?? 2.4,
              )
            }
          >
            {CAMERA_KINDS.map((kind) => (
              <option key={kind.id} value={kind.id}>
                {kind.label}
              </option>
            ))}
          </select>
          <AdminSlider
            label="Distanza rilevamento"
            value={state.camera.distance ?? 2.4}
            min={0.8}
            max={8}
            step={0.1}
            display={meters(state.camera.distance ?? 2.4)}
            onChange={(value) => setCamera(state.camera.kind, value)}
          />
          <p className="hint">
            <Icon name="info" size={15} />
            Animale e persona generano un avviso critico e attivano la zona davanti.
          </p>
        </section>

        <section className="card">
          <CardHead icon="battery" title="Ambiente e batteria" sub="Valori trasmessi dal gateway" />
          <AdminSlider
            label="Batteria"
            value={state.battery.percent}
            min={0}
            max={100}
            step={1}
            display={percent(state.battery.percent)}
            onChange={setBattery}
          />
          <Toggle
            checked={state.battery.magneticLatched}
            onChange={() => sb.toggleMagnetic()}
            label={
              state.battery.magneticLatched
                ? 'Ricarica magnetica agganciata'
                : 'Ricarica magnetica sganciata'
            }
          />
          <AdminSlider
            label="Temperatura acqua"
            value={state.thermal.waterTempC}
            min={5}
            max={30}
            step={0.5}
            display={celsius(state.thermal.waterTempC)}
            onChange={(value) => apply({ thermal: { waterTempC: value } })}
          />
          <AdminSlider
            label="Distanza dalla riva"
            value={state.distanceFromShoreM}
            min={0}
            max={250}
            step={1}
            display={meters(state.distanceFromShoreM)}
            onChange={(value) => apply({ distanceFromShoreM: value })}
          />
          <AdminSlider
            label="Quota"
            value={state.altitudeM}
            min={0}
            max={3000}
            step={10}
            display={`${integer(state.altitudeM)} m`}
            onChange={(value) => apply({ altitudeM: value })}
          />
          <div className="admin-actions">
            <button type="button" className="btn btn--sm btn--ghost" onClick={testBattery}>
              Batteria scarica
            </button>
            <button type="button" className="btn btn--sm btn--ghost" onClick={testColdWater}>
              Acqua fredda
            </button>
            <button type="button" className="btn btn--sm btn--ghost" onClick={testShore}>
              Fuori costa
            </button>
            <button type="button" className="btn btn--sm btn--ghost" onClick={testObstacle}>
              Ostacolo davanti
            </button>
          </div>
        </section>

        <section className="card">
          <CardHead
            icon="flame"
            title="Pettorina e zone"
            sub="Intensità termica per direzione"
            aside={<span className="tag tag--accent">{percent(peak * 100)}</span>}
          />
          <HeatLevelPicker
            value={settings.vestLevel}
            onChange={(level) => sb.update('vestLevel', level)}
            groupName="vest-level-admin"
          />
          {DIRECTIONS.map((direction) => (
            <AdminSlider
              key={direction.id}
              label={`Zona ${direction.label.toLowerCase()}`}
              value={state.vest.zones[direction.id]}
              min={0}
              max={1}
              step={0.05}
              display={percent(state.vest.zones[direction.id] * 100)}
              onChange={(value) => setZone(direction.id, value)}
            />
          ))}
          <AdminSlider
            label="Temperatura sonda"
            value={state.vest.temperatureC}
            min={15}
            max={40}
            step={0.5}
            display={celsius(state.vest.temperatureC)}
            onChange={setTemperature}
          />
          <div className="admin-actions">
            <button type="button" className="btn btn--sm btn--ghost" onClick={clearZones}>
              <Icon name="refresh" size={16} />
              Azzera zone
            </button>
            <button type="button" className="btn btn--sm btn--ghost" onClick={testCutoff}>
              <Icon name="shield" size={16} />
              Limite sicurezza
            </button>
          </div>
          <p className="hint">
            <Icon name="flame" size={15} />
            Con “Pericolo” l’intensità segue il pericolo; in pausa puoi impostarla a mano.
          </p>
        </section>

        <section className="card">
          <CardHead
            icon="volume"
            title="Feedback e avvisi"
            sub={`Profilo: ${profileLabel[settings.profile]}`}
          />
          <div className="admin-actions">
            <button
              type="button"
              className="btn btn--sm"
              onClick={() =>
                sb.replayAlert(
                  'SensiBand, prova della voce. Ostacolo a destra a un metro e due.',
                )
              }
            >
              <Icon name="volume" size={17} />
              Voce di prova
            </button>
            <button type="button" className="btn btn--sm btn--ghost" onClick={sb.speech.cancel}>
              <Icon name="close" size={16} />
              Stop voce
            </button>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => navigator.vibrate([140, 70, 220])}
              disabled={!canVibrate}
            >
              <Icon name="vibrate" size={17} />
              Vibrazione
            </button>
          </div>
          {!canVibrate ? (
            <p className="hint">
              <Icon name="info" size={15} />
              La vibrazione non è disponibile in questo browser.
            </p>
          ) : null}

          <div className="admin-actions">
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => sb.pushTestAlert('info', 'Test informazione: monitoraggio sensori attivo')}
            >
              Avviso info
            </button>
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => sb.pushTestAlert('warning', 'Test avviso: ostacolo a un metro e otto')}
            >
              Avviso warning
            </button>
            <button
              type="button"
              className="btn btn--sm btn--danger"
              onClick={() => sb.pushTestAlert('critical', 'Test critico: ostacolo davanti a un metro')}
            >
              Avviso critico
            </button>
          </div>

          <div className="admin-actions">
            <button type="button" className="btn btn--sm btn--ghost" onClick={sb.resetCooldowns}>
              <Icon name="refresh" size={16} />
              Sblocca avvisi
            </button>
            <span className="admin-hint">
              TTS {settings.ttsEnabled ? 'attivo' : 'disattivato'} · vibrazione{' '}
              {settings.profile === 'audio' ? 'disattivata' : 'attiva'}
            </span>
          </div>

          <button type="button" className="btn btn--block btn--primary" onClick={sb.speakSituation}>
            <Icon name="sparkles" size={18} />
            Genera riepilogo situazione
          </button>
          <p className="hint">
            <Icon name="info" size={15} />
            L’agente è deterministico e funziona offline: nessuna chiave API.
          </p>
        </section>

        <section className="card admin-wide">
          <CardHead
            icon="signal"
            title="Stato sensori"
            sub="Payload completo usato da dashboard, pettorina e agente"
            aside={<span className="tag">{new Date(state.timestamp).toLocaleTimeString('it-IT')}</span>}
          />
          <details className="admin-state">
            <summary>Apri il JSON dello stato corrente</summary>
            <pre>{JSON.stringify(state, null, 2)}</pre>
          </details>
        </section>
      </div>
    </div>
  );
}
