import Decimal from 'decimal.js';
import {
  SETTINGS_SCHEMA_VERSION,
  SETTINGS_STORAGE_KEY,
  createDefaultSettings,
} from './settingsDefaults';
import { sanitizeSettings } from './settingsValidation';
import type {
  AccentColorId,
  GlobalCalcSettings,
  SettingsBackupEnvelope,
  ThemeMode,
} from './settingsTypes';

const LEGACY_SETTINGS_KEY = 'global_calc_settings';

export const APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0';

export const ACCENT_PALETTES: Record<
  AccentColorId,
  { name: string; primary: string; hover: string; soft: string; contrast: string }
> = {
  emerald: {
    name: 'Emerald Green',
    primary: '#10B981',
    hover: '#059669',
    soft: 'rgba(16, 185, 129, 0.14)',
    contrast: '#FFFFFF',
  },
  blue: {
    name: 'Ocean Blue',
    primary: '#2563EB',
    hover: '#1D4ED8',
    soft: 'rgba(37, 99, 235, 0.14)',
    contrast: '#FFFFFF',
  },
  purple: {
    name: 'Royal Purple',
    primary: '#7C3AED',
    hover: '#6D28D9',
    soft: 'rgba(124, 58, 237, 0.14)',
    contrast: '#FFFFFF',
  },
  gold: {
    name: 'Champagne Gold',
    primary: '#D6B875',
    hover: '#B69854',
    soft: 'rgba(214, 184, 117, 0.18)',
    contrast: '#101827',
  },
};

function hasStorage(): boolean {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function resolveEffectiveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // fallback
  }
  return 'light';
}

export function applySettingsToDocument(settings: GlobalCalcSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const effectiveTheme = resolveEffectiveTheme(settings.appearance.theme);

  root.classList.toggle('dark', effectiveTheme === 'dark');
  root.setAttribute('data-theme', effectiveTheme);
  root.setAttribute('data-accent', settings.appearance.accentColor);
  root.setAttribute('data-density', settings.appearance.layoutDensity);
  root.lang = settings.general.preferredLanguage;

  const palette =
    ACCENT_PALETTES[settings.appearance.accentColor] || ACCENT_PALETTES.emerald;
  root.style.setProperty('--gc-accent', palette.primary);
  root.style.setProperty('--gc-accent-hover', palette.hover);
  root.style.setProperty('--gc-accent-soft', palette.soft);
  root.style.setProperty('--gc-accent-contrast', palette.contrast);
}

/**
 * Formats an exact Decimal string according to user number format, separator, and rounding rules
 * without mutating the underlying stored value.
 */
export function formatNumberWithSettings(
  valueStr: string | number,
  settings: GlobalCalcSettings,
  precisionOverride?: number
): string {
  const raw = String(valueStr ?? '').trim();
  if (!raw) return '0';

  const decSep = settings.numbers.decimalSeparator || '.';
  const thouSep =
    settings.numbers.thousandSeparator === 'none'
      ? ''
      : settings.numbers.thousandSeparator;

  try {
    const dec = new Decimal(raw);
    if (!dec.isFinite()) return '0';

    const targetDecimals =
      precisionOverride !== undefined
        ? precisionOverride
        : settings.numbers.roundDisplayedResults
          ? settings.numbers.decimalPlaces
          : Math.min(8, Math.max(settings.numbers.decimalPlaces, 6));

    const roundedStr = settings.numbers.roundDisplayedResults || precisionOverride !== undefined
      ? dec.toDecimalPlaces(targetDecimals, Decimal.ROUND_HALF_UP).toFixed(targetDecimals)
      : dec.toDecimalPlaces(8, Decimal.ROUND_HALF_UP).toFixed().replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');

    const isNeg = roundedStr.startsWith('-');
    const unsigned = isNeg ? roundedStr.slice(1) : roundedStr;
    const [intPart, fracPart] = unsigned.split('.');

    let groupedInt = intPart;
    if (thouSep) {
      if (settings.numbers.numberFormat === 'indian') {
        if (intPart.length > 3) {
          const last3 = intPart.slice(-3);
          const rest = intPart.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, thouSep);
          groupedInt = `${rest}${thouSep}${last3}`;
        }
      } else {
        groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thouSep);
      }
    }

    const sign = isNeg ? '-' : '';
    return fracPart !== undefined && fracPart.length > 0
      ? `${sign}${groupedInt}${decSep}${fracPart}`
      : `${sign}${groupedInt}`;
  } catch {
    return raw;
  }
}

export function formatDateTimeWithSettings(
  dateInput: Date | number | string,
  settings: GlobalCalcSettings,
  includeTime = true
): string {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '—';

  const tz = settings.regional.timeZone || undefined;
  let partsMap: Record<string, string> = {};
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: settings.general.timeFormat === '12h',
    });
    for (const part of formatter.formatToParts(d)) {
      partsMap[part.type] = part.value;
    }
  } catch {
    partsMap = {
      year: String(d.getFullYear()),
      month: String(d.getMonth() + 1).padStart(2, '0'),
      day: String(d.getDate()).padStart(2, '0'),
      hour: String(d.getHours()).padStart(2, '0'),
      minute: String(d.getMinutes()).padStart(2, '0'),
      dayPeriod: d.getHours() >= 12 ? 'PM' : 'AM',
    };
  }

  const yyyy = partsMap.year || '2026';
  const mm = partsMap.month || '01';
  const dd = partsMap.day || '01';

  const dateFmt = settings.general.dateFormat;
  const datePart =
    dateFmt === 'MM/DD/YYYY'
      ? `${mm}/${dd}/${yyyy}`
      : dateFmt === 'YYYY-MM-DD'
        ? `${yyyy}-${mm}-${dd}`
        : `${dd}/${mm}/${yyyy}`;

  if (!includeTime) return datePart;
  const timePart = `${partsMap.hour || '00'}:${partsMap.minute || '00'}${
    partsMap.dayPeriod ? ` ${partsMap.dayPeriod}` : ''
  }`;
  return `${datePart}, ${timePart}`;
}

export const settingsService = {
  getSettings(): GlobalCalcSettings {
    if (!hasStorage()) return createDefaultSettings();

    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        return sanitizeSettings(JSON.parse(raw));
      }

      // One-time seamless migration from legacy key if present
      const legacyRaw = localStorage.getItem(LEGACY_SETTINGS_KEY);
      if (legacyRaw) {
        const migrated = sanitizeSettings(JSON.parse(legacyRaw));
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch {
      // Fallback to clean defaults on corrupt storage
    }

    return createDefaultSettings();
  },

  saveSettings(settings: GlobalCalcSettings): GlobalCalcSettings {
    const clean = sanitizeSettings({
      ...settings,
      schemaVersion: SETTINGS_SCHEMA_VERSION,
      updatedAt: Date.now(),
    });
    if (hasStorage()) {
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(clean));
        // Keep legacy sound & currency keys softly synced for backward compatibility
        localStorage.setItem(
          'global_calc_sound',
          clean.calculators.smart.soundEnabled ? 'true' : 'false'
        );
      } catch (err) {
        console.warn('Failed to persist GLOBAL CALC settings:', err);
      }
    }
    return clean;
  },

  resetSettings(): GlobalCalcSettings {
    const defaults = createDefaultSettings();
    return this.saveSettings(defaults);
  },

  createExportEnvelope(settings: GlobalCalcSettings): SettingsBackupEnvelope {
    return {
      app: 'GLOBAL CALC',
      kind: 'settings',
      schemaVersion: SETTINGS_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      settings,
    };
  },

  clearCachedExchangeRates(): number {
    if (!hasStorage()) return 0;
    let removed = 0;
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k) keys.push(k);
    }
    for (const key of keys) {
      if (
        key.startsWith('global_calc_rates_') ||
        key.startsWith('global_calc_fx_snapshot_v1_')
      ) {
        localStorage.removeItem(key);
        removed++;
      }
    }
    return removed;
  },

  getStorageBreakdown(): {
    settingsBytes: number;
    fxCacheBytes: number;
    historyBytes: number;
    otherBytes: number;
    totalBytes: number;
    fxCacheEntries: number;
  } {
    if (!hasStorage()) {
      return {
        settingsBytes: 0,
        fxCacheBytes: 0,
        historyBytes: 0,
        otherBytes: 0,
        totalBytes: 0,
        fxCacheEntries: 0,
      };
    }

    let settingsBytes = 0;
    let fxCacheBytes = 0;
    let historyBytes = 0;
    let otherBytes = 0;
    let fxCacheEntries = 0;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      const val = localStorage.getItem(key) || '';
      const bytes = (key.length + val.length) * 2;
      if (key === SETTINGS_STORAGE_KEY || key === LEGACY_SETTINGS_KEY) {
        settingsBytes += bytes;
      } else if (
        key.startsWith('global_calc_rates_') ||
        key.startsWith('global_calc_fx_snapshot_v1_')
      ) {
        fxCacheBytes += bytes;
        fxCacheEntries++;
      } else if (key.includes('history') || key.includes('trade_records') || key.includes('export_costing')) {
        historyBytes += bytes;
      } else {
        otherBytes += bytes;
      }
    }

    return {
      settingsBytes,
      fxCacheBytes,
      historyBytes,
      otherBytes,
      totalBytes: settingsBytes + fxCacheBytes + historyBytes + otherBytes,
      fxCacheEntries,
    };
  },
};
