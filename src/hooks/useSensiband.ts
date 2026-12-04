import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AgentAlert,
  AlertChannel,
  AlertLogEntry,
  AlertPulse,
  Severity,
} from '../types';
import { buildSituationSummary, evaluateAlerts } from '../lib/agent';
import { findScenario } from '../lib/scenarios';
import { useSensorStream } from './useSensorStream';
import { useSettings } from './useSettings';
import { useSpeech } from './useSpeech';

function triggerHaptic(severity: Severity): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  const pattern =
    severity === 'critical'
      ? [140, 70, 140, 70, 240]
      : severity === 'warning'
        ? [90, 60, 90]
        : [45];
  navigator.vibrate(pattern);
}

export function useSensiband() {
  const { settings, update, patch, updateThreshold, resetThresholds } = useSettings();
  const {
    state,
    runScenario,
    toggleMagnetic,
    paused,
    setPaused,
    stepOnce,
    resetState,
    applyState,
  } = useSensorStream(settings);
  const speech = useSpeech();

  const [log, setLog] = useState<AlertLogEntry[]>(() => [
    {
      id: 'boot',
      key: 'boot',
      severity: 'info',
      text: 'SensiBand avviata: monitoraggio sensori attivo in modalità simulazione.',
      at: Date.now(),
      mode: settings.mode,
      channels: ['tts'],
    },
  ]);
  const [pulse, setPulse] = useState<AlertPulse | null>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const cooldowns = useRef(new Map<string, number>());

  const emit = useCallback(
    (alert: AgentAlert, options?: { force?: boolean }) => {
      const current = settingsRef.current;
      const now = Date.now();
      const last = cooldowns.current.get(alert.key) ?? 0;
      const cooldown = alert.severity === 'critical' ? 6000 : 14000;
      if (!options?.force && now - last < cooldown) return;
      cooldowns.current.set(alert.key, now);

      const wantsTts = current.profile !== 'haptic' && current.ttsEnabled;
      const channels: AlertChannel[] = [];
      if (wantsTts) channels.push('tts');
      if (current.profile !== 'audio') {
        channels.push('haptic', 'led');
        triggerHaptic(alert.severity);
      }

      setLog((prev) =>
        [
          {
            id: `${now}-${prev.length}`,
            ...alert,
            at: now,
            mode: current.mode,
            channels,
          },
          ...prev,
        ].slice(0, 40),
      );
      setPulse({ id: now, severity: alert.severity, direction: alert.direction });

      if (wantsTts) speech.speak(alert.text, { interrupt: alert.severity === 'critical' });
    },
    [speech],
  );

  useEffect(() => {
    for (const alert of evaluateAlerts(state, settingsRef.current)) emit(alert);
  }, [state, emit]);

  const fireScenario = useCallback(
    (id: string) => {
      const scenario = findScenario(id);
      if (!scenario) return;
      const current = settingsRef.current;
      const outcome = runScenario(scenario, current.autoMode);
      if (outcome.settingsPatch) patch(outcome.settingsPatch);
      if (outcome.mode !== current.mode) patch({ mode: outcome.mode });
      emit(outcome.alert, { force: true });
    },
    [runScenario, patch, emit],
  );

  const speakSituation = useCallback(() => {
    emit(
      {
        key: 'situation',
        severity: 'info',
        text: buildSituationSummary(state),
      },
      { force: true },
    );
  }, [state, emit]);

  const replayAlert = useCallback(
    (text: string) => {
      speech.speak(text, { interrupt: true });
    },
    [speech],
  );

  const pushTestAlert = useCallback(
    (severity: Severity, text: string) => {
      emit({ key: `test:${severity}:${Date.now()}`, severity, text }, { force: true });
    },
    [emit],
  );

  const resetCooldowns = useCallback(() => {
    cooldowns.current.clear();
  }, []);

  return {
    settings,
    state,
    log,
    pulse,
    speech,
    latest: log[0] ?? null,
    update,
    patch,
    updateThreshold,
    resetThresholds,
    fireScenario,
    toggleMagnetic,
    speakSituation,
    replayAlert,
    pushTestAlert,
    resetCooldowns,
    paused,
    setPaused,
    stepOnce,
    resetState,
    applyState,
  };
}

export type SensiBand = ReturnType<typeof useSensiband>;
