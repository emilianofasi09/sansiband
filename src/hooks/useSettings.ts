import { useCallback, useEffect, useState } from 'react';
import type { Settings, Thresholds } from '../types';
import { DEFAULT_THRESHOLDS, loadSettings, saveSettings } from '../lib/settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(loadSettings);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const update = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const patch = useCallback((partial: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const updateThreshold = useCallback(<K extends keyof Thresholds>(key: K, value: number) => {
    setSettings((prev) => ({ ...prev, thresholds: { ...prev.thresholds, [key]: value } }));
  }, []);

  const resetThresholds = useCallback(() => {
    setSettings((prev) => ({ ...prev, thresholds: { ...DEFAULT_THRESHOLDS } }));
  }, []);

  return { settings, update, patch, updateThreshold, resetThresholds };
}
