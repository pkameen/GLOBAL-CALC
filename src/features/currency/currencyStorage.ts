import type {
  CurrencyConversionHistoryItem,
  ExchangeRateSnapshot,
  FavoriteCurrencyPair,
  ManualPairRatesMap,
  RateMode,
} from './currencyTypes';

const HISTORY_KEY = 'global_calc_currency_history_v1';
const FAVORITE_CURRENCIES_KEY = 'global_calc_currency_favorites_v1';
const FAVORITE_PAIRS_KEY = 'global_calc_currency_favorite_pairs_v1';
const MANUAL_RATES_KEY = 'global_calc_manual_rates_v1';
const CUSTOM_RATES_KEY = 'global_calc_custom_rates_v1';
const PREFS_KEY = 'global_calc_currency_prefs_v1';
const SMART_CALC_CURRENCY_PREFS_KEY = 'global_calc_smart_calc_fx_v1';
const RATE_CACHE_PREFIX = 'global_calc_fx_snapshot_v1_';

const DEFAULT_FAVORITE_CURRENCIES = ['USD', 'INR', 'AED', 'EUR', 'GBP', 'SAR'];

const DEFAULT_FAVORITE_PAIRS: FavoriteCurrencyPair[] = [
  { id: 'USD_INR', from: 'USD', to: 'INR' },
  { id: 'AED_INR', from: 'AED', to: 'INR' },
  { id: 'EUR_INR', from: 'EUR', to: 'INR' },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Unable to persist "${key}" to localStorage:`, err);
  }
}

export function getPairKey(from: string, to: string): string {
  return `${from.toUpperCase()}_${to.toUpperCase()}`;
}

export const currencyStorage = {
  // Exchange rate snapshot cache per base currency
  getCachedRates(baseCurrency: string): ExchangeRateSnapshot | null {
    return safeReadJson<ExchangeRateSnapshot | null>(
      `${RATE_CACHE_PREFIX}${baseCurrency.toUpperCase()}`,
      null
    );
  },

  saveCachedRates(snapshot: ExchangeRateSnapshot): void {
    safeWriteJson(
      `${RATE_CACHE_PREFIX}${snapshot.baseCode.toUpperCase()}`,
      snapshot
    );
  },

  // Conversion history
  getHistory(): CurrencyConversionHistoryItem[] {
    const list = safeReadJson<CurrencyConversionHistoryItem[]>(HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  },

  addHistoryItem(
    item: Omit<CurrencyConversionHistoryItem, 'id' | 'timestamp'>
  ): CurrencyConversionHistoryItem[] {
    const current = this.getHistory();
    const newItem: CurrencyConversionHistoryItem = {
      ...item,
      id: `fx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    const updated = [newItem, ...current].slice(0, 100);
    safeWriteJson(HISTORY_KEY, updated);
    return updated;
  },

  deleteHistoryItem(id: string): CurrencyConversionHistoryItem[] {
    const updated = this.getHistory().filter((item) => item.id !== id);
    safeWriteJson(HISTORY_KEY, updated);
    return updated;
  },

  clearHistory(): CurrencyConversionHistoryItem[] {
    safeWriteJson(HISTORY_KEY, []);
    return [];
  },

  // Favorite currencies
  getFavoriteCurrencies(): string[] {
    try {
      const raw = localStorage.getItem(FAVORITE_CURRENCIES_KEY);
      if (raw === null) return DEFAULT_FAVORITE_CURRENCIES;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_FAVORITE_CURRENCIES;
    } catch {
      return DEFAULT_FAVORITE_CURRENCIES;
    }
  },

  saveFavoriteCurrencies(codes: string[]): void {
    safeWriteJson(FAVORITE_CURRENCIES_KEY, codes);
  },

  // Favorite currency pairs
  getFavoritePairs(): FavoriteCurrencyPair[] {
    try {
      const raw = localStorage.getItem(FAVORITE_PAIRS_KEY);
      if (raw === null) return DEFAULT_FAVORITE_PAIRS;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_FAVORITE_PAIRS;
    } catch {
      return DEFAULT_FAVORITE_PAIRS;
    }
  },

  saveFavoritePairs(pairs: FavoriteCurrencyPair[]): void {
    safeWriteJson(FAVORITE_PAIRS_KEY, pairs);
  },

  // Manual custom rates per currency pair
  getManualRates(): ManualPairRatesMap {
    return safeReadJson<ManualPairRatesMap>(MANUAL_RATES_KEY, {});
  },

  getManualRateForPair(from: string, to: string): string {
    const map = this.getManualRates();
    return map[getPairKey(from, to)] || '';
  },

  saveManualRateForPair(from: string, to: string, rate: string): ManualPairRatesMap {
    const map = this.getManualRates();
    const key = getPairKey(from, to);
    const updated = { ...map };
    if (rate.trim() === '') {
      delete updated[key];
    } else {
      updated[key] = rate.trim();
    }
    safeWriteJson(MANUAL_RATES_KEY, updated);
    return updated;
  },

  // Custom user-defined rates per currency pair (stored independently from Manual)
  getCustomRates(): ManualPairRatesMap {
    return safeReadJson<ManualPairRatesMap>(CUSTOM_RATES_KEY, {});
  },

  saveCustomRateForPair(from: string, to: string, rate: string): ManualPairRatesMap {
    const map = this.getCustomRates();
    const key = getPairKey(from, to);
    const updated = { ...map };
    if (rate.trim() === '') {
      delete updated[key];
    } else {
      updated[key] = rate.trim();
    }
    safeWriteJson(CUSTOM_RATES_KEY, updated);
    return updated;
  },

  // User converter preferences
    getPreferences(fallback ?: { from: string; to: string; mode: RateMode }): {
      from: string;
      to: string;
      mode: RateMode;
    } {
      return safeReadJson<{ from: string; to: string; mode: RateMode }>(
        PREFS_KEY,
        fallback || {
          from: 'USD',
          to: 'INR',
          mode: 'automatic',
        }
      );
    },

    savePreferences(prefs: { from: string; to: string; mode: RateMode }): void {
      safeWriteJson(PREFS_KEY, prefs);
    },

  getSmartCalcCurrencyPrefs(fallback: {
    baseCurrency: string;
    targets: string[];
    rateMode: RateMode;
    settingsUpdatedAt?: number;
  }): {
    baseCurrency: string;
    targets: string[];
    rateMode: RateMode;
  } {
    const stored = safeReadJson<{
      baseCurrency?: string;
      targets?: string[];
      rateMode?: RateMode;
      updatedAt?: number;
    } | null>(SMART_CALC_CURRENCY_PREFS_KEY, null);
    if (!stored) return fallback;
    if (
      fallback.settingsUpdatedAt &&
      (!stored.updatedAt || fallback.settingsUpdatedAt > stored.updatedAt)
    ) {
      return fallback;
    }
    return {
      baseCurrency:
        typeof stored.baseCurrency === 'string' && /^[A-Za-z]{3}$/.test(stored.baseCurrency)
          ? stored.baseCurrency.toUpperCase()
          : fallback.baseCurrency,
      targets:
        Array.isArray(stored.targets) && stored.targets.length > 0
          ? stored.targets.map((c) => c.toUpperCase())
          : fallback.targets,
      rateMode:
        stored.rateMode === 'automatic' ||
        stored.rateMode === 'manual' ||
        stored.rateMode === 'custom'
          ? stored.rateMode
          : fallback.rateMode,
    };
  },

  saveSmartCalcCurrencyPrefs(prefs: {
    baseCurrency: string;
    targets: string[];
    rateMode: RateMode;
  }): void {
    safeWriteJson(SMART_CALC_CURRENCY_PREFS_KEY, {
      ...prefs,
      updatedAt: Date.now(),
    });
  },
};
