import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import {
  settingsService,
  applySettingsToDocument,
  formatNumberWithSettings,
  formatDateTimeWithSettings,
  resolveEffectiveTheme,
} from './settingsService';
import { translate, type TranslationKey } from './i18n';
import type { GlobalCalcSettings } from './settingsTypes';

interface SettingsContextValue {
  settings: GlobalCalcSettings;
  effectiveTheme: 'light' | 'dark';
  updateSettings: (
    updater:
      | GlobalCalcSettings
      | ((prev: GlobalCalcSettings) => GlobalCalcSettings)
  ) => void;
  resetSettings: () => GlobalCalcSettings;
  importSettings: (next: GlobalCalcSettings) => GlobalCalcSettings;
  formatNumber: (value: string | number, precisionOverride?: number) => string;
  formatDateTime: (value: Date | number | string, includeTime?: boolean) => string;
  t: (key: TranslationKey, fallback?: string) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<GlobalCalcSettings>(() =>
    settingsService.getSettings()
  );

  // Sync system color-scheme listener when 'system' theme is active
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    try {
      return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const effectiveTheme: 'light' | 'dark' = useMemo(() => {
    if (settings.appearance.theme === 'system') {
      return systemPrefersDark ? 'dark' : 'light';
    }
    return resolveEffectiveTheme(settings.appearance.theme);
  }, [settings.appearance.theme, systemPrefersDark]);

  // Apply theme, accent palette, layout density, and language to DOM
  useEffect(() => {
    applySettingsToDocument(settings);
  }, [settings, effectiveTheme]);

  const updateSettings = useCallback(
    (
      updater:
        | GlobalCalcSettings
        | ((prev: GlobalCalcSettings) => GlobalCalcSettings)
    ) => {
      setSettings((prev) => {
        const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
        return settingsService.saveSettings(nextRaw);
      });
    },
    []
  );

  const resetSettings = useCallback(() => {
    const defaults = settingsService.resetSettings();
    setSettings(defaults);
    return defaults;
  }, []);

  const importSettings = useCallback((next: GlobalCalcSettings) => {
    const saved = settingsService.saveSettings(next);
    setSettings(saved);
    return saved;
  }, []);

  const formatNumber = useCallback(
    (value: string | number, precisionOverride?: number) =>
      formatNumberWithSettings(value, settings, precisionOverride),
    [settings]
  );

  const formatDateTime = useCallback(
    (value: Date | number | string, includeTime = true) =>
      formatDateTimeWithSettings(value, settings, includeTime),
    [settings]
  );

  const t = useCallback(
    (key: TranslationKey, fallback?: string) =>
      translate(settings.general.preferredLanguage, key, fallback),
    [settings.general.preferredLanguage]
  );

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      effectiveTheme,
      updateSettings,
      resetSettings,
      importSettings,
      formatNumber,
      formatDateTime,
      t,
    }),
    [
      settings,
      effectiveTheme,
      updateSettings,
      resetSettings,
      importSettings,
      formatNumber,
      formatDateTime,
      t,
    ]
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
};

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used inside a SettingsProvider');
  }
  return ctx;
}
