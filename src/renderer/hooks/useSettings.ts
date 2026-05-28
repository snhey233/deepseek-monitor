import { useState, useEffect, useCallback } from 'react';
import type { AppSettings, ApiStatusInfo } from '../../shared/types';

const defaultSettings: AppSettings = {
  apiKey: '',
  pollIntervalMs: 300000,
  lowBalanceThreshold: 10,
  currency: 'CNY',
  minimizeToTray: true,
  launchAtStartup: false,
  theme: 'dark',
};

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [maskedKey, setMaskedKey] = useState('');
  const [apiStatus, setApiStatus] = useState<ApiStatusInfo>({ status: 'unconfigured', message: null, lastPollTime: null });
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async () => {
    try {
      const [s, key, status] = await Promise.all([
        window.electronAPI.getSettings(),
        window.electronAPI.getMaskedApiKey(),
        window.electronAPI.getApiStatus(),
      ]);
      setSettings(s);
      setMaskedKey(key);
      setApiStatus(status);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const updateApiKey = useCallback(async (key: string) => {
    await window.electronAPI.setApiKey(key);
    await fetchSettings();
  }, [fetchSettings]);

  const updateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    await window.electronAPI.setSettings(partial);
    await fetchSettings();
  }, [fetchSettings]);

  const checkNow = useCallback(async () => {
    await window.electronAPI.forcePoll();
    await fetchSettings();
  }, [fetchSettings]);

  const exportData = useCallback(async () => {
    return await window.electronAPI.exportData();
  }, []);

  const clearData = useCallback(async () => {
    await window.electronAPI.clearData();
    await fetchSettings();
  }, [fetchSettings]);

  return { settings, maskedKey, apiStatus, loading, updateApiKey, updateSettings, checkNow, exportData, clearData };
}
