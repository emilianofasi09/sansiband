import { useCallback, useEffect, useRef, useState } from 'react';
import type { Mode, SensorState, Settings } from '../types';
import type { Scenario, ScenarioResult } from '../lib/scenarios';
import { SimulatedSource } from '../lib/sensorSource';

export interface ScenarioOutcome extends ScenarioResult {
  mode: Mode;
}

export function useSensorStream(settings: Settings) {
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [source] = useState(
    () => new SimulatedSource(settings.mode, () => settingsRef.current),
  );
  const [state, setState] = useState<SensorState>(() => source.current);

  useEffect(() => {
    source.start(setState);
    return () => source.stop();
  }, [source]);

  useEffect(() => {
    source.setMode(settings.mode);
  }, [source, settings.mode]);

  useEffect(() => {
    source.sync(settings);
  }, [source, settings]);

  const runScenario = useCallback(
    (scenario: Scenario, allowModeSwitch: boolean): ScenarioOutcome => {
      const base = source.current;
      const result = scenario.run(base);
      const mode = allowModeSwitch && result.mode ? result.mode : base.mode;
      source.apply({ ...result.state, mode });
      return { ...result, mode };
    },
    [source],
  );

  const toggleMagnetic = useCallback(() => {
    source.toggleMagnetic();
  }, [source]);

  return { state, runScenario, toggleMagnetic };
}
