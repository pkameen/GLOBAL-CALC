import { getCurrencyMetadata } from '../currency/currencyService';
import type { ExchangeRateSnapshot } from '../currency/currencyTypes';

const SNAPSHOT_HISTORY_KEY = 'global_calc_exchange_snapshots_v1';
const COMPARISON_TARGETS_KEY = 'global_calc_exchange_comparison_targets_v1';
const MAX_STORED_SNAPSHOTS = 30;

export const HIGHLIGHTED_CURRENCY_CODES = new Set<string>([
  'INR',
  'USD',
  'AED',
  'SAR',
  'QAR',
  'KWD',
  'OMR',
  'BHD',
  'EUR',
  'GBP',
  'CNY',
  'JPY',
  'SGD',
  'MYR',
  'AUD',
  'CAD',
  'CHF',
  'BDT',
  'LKR',
  'NPR',
]);

const TRACKED_SNAPSHOT_CODES = [
  'INR',
  'USD',
  'AED',
  'SAR',
  'QAR',
  'KWD',
  'OMR',
  'BHD',
  'EUR',
  'GBP',
  'CNY',
  'JPY',
  'SGD',
  'MYR',
  'AUD',
  'CAD',
  'CHF',
  'BDT',
  'LKR',
  'NPR',
];

export interface StoredRateSnapshotEntry {
  id: string;
  baseCode: string;
  provider: string;
  lastUpdatedUtc: string;
  capturedAt: number;
  currencyCount: number;
  sampleRates: Record<string, number>;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to store "${key}" in localStorage:`, err);
  }
}

/**
 * Resolves a currency symbol using metadata or Intl.NumberFormat narrowSymbol.
 */
export function getCurrencySymbol(code: string): string {
  const upper = code.toUpperCase();
  const meta = getCurrencyMetadata(upper);
  if (meta.symbol) return meta.symbol;

  try {
    const parts = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: upper,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const currencyPart = parts.find((p) => p.type === 'currency');
    if (currencyPart?.value) return currencyPart.value;
  } catch {
    // Fallback to code
  }

  return upper;
}

export const exchangeStorage = {
  getSnapshots(): StoredRateSnapshotEntry[] {
    const data = safeRead<StoredRateSnapshotEntry[]>(SNAPSHOT_HISTORY_KEY, []);
    return Array.isArray(data) ? data : [];
  },

  recordSnapshot(
    snapshot: ExchangeRateSnapshot,
    options?: { forceRecord?: boolean }
  ): StoredRateSnapshotEntry[] {
    const existing = this.getSnapshots();
    const latest = existing[0];

    // Avoid duplicate entries if same base + API timestamp was just recorded unless user explicitly refreshed
    if (
      !options?.forceRecord &&
      latest &&
      latest.baseCode === snapshot.baseCode &&
      latest.lastUpdatedUtc === snapshot.lastUpdatedUtc
    ) {
      return existing;
    }

    const sampleRates: Record<string, number> = {};
    for (const code of TRACKED_SNAPSHOT_CODES) {
      if (snapshot.rates[code] !== undefined) {
        sampleRates[code] = snapshot.rates[code];
      }
    }

    const entry: StoredRateSnapshotEntry = {
      id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      baseCode: snapshot.baseCode,
      provider: snapshot.provider,
      lastUpdatedUtc: snapshot.lastUpdatedUtc,
      capturedAt: Date.now(),
      currencyCount: Object.keys(snapshot.rates).length,
      sampleRates,
    };

    const updated = [entry, ...existing].slice(0, MAX_STORED_SNAPSHOTS);
    safeWrite(SNAPSHOT_HISTORY_KEY, updated);
    return updated;
  },

  deleteSnapshot(id: string): StoredRateSnapshotEntry[] {
    const updated = this.getSnapshots().filter((s) => s.id !== id);
    safeWrite(SNAPSHOT_HISTORY_KEY, updated);
    return updated;
  },

  clearSnapshots(): StoredRateSnapshotEntry[] {
    safeWrite(SNAPSHOT_HISTORY_KEY, []);
    return [];
  },

  getComparisonTargets(): string[] {
    const saved = safeRead<string[]>(COMPARISON_TARGETS_KEY, [
      'INR',
      'EUR',
      'GBP',
      'AED',
    ]);
    return Array.isArray(saved) && saved.length > 0
      ? saved
      : ['INR', 'EUR', 'GBP', 'AED'];
  },

  saveComparisonTargets(codes: string[]): void {
    safeWrite(COMPARISON_TARGETS_KEY, codes);
  },
};
