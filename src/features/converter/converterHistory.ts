import type {
  ConversionHistoryRecord,
  FavoriteConversionItem,
  MeasurementCategoryId,
} from './converterTypes';

const CONVERTER_HISTORY_KEY = 'global_calc_unit_converter_history_v1';
const CONVERTER_FAVORITES_KEY = 'global_calc_unit_converter_favorites_v1';

const DEFAULT_FAVORITES: FavoriteConversionItem[] = [
  { id: 'weight_kg_g', category: 'weight', fromUnitId: 'kg', toUnitId: 'g', createdAt: 1 },
  { id: 'weight_kg_t', category: 'weight', fromUnitId: 'kg', toUnitId: 't', createdAt: 2 },
  { id: 'volume_L_us_gal', category: 'volume', fromUnitId: 'L', toUnitId: 'us_gal', createdAt: 3 },
];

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
    console.warn(`Failed to write "${key}" to localStorage:`, err);
  }
}

export const conversionHistoryStorage = {
  getHistory(): ConversionHistoryRecord[] {
    const list = safeRead<ConversionHistoryRecord[]>(CONVERTER_HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  },

  addRecord(
    record: Omit<ConversionHistoryRecord, 'id' | 'timestamp'>
  ): ConversionHistoryRecord[] {
    const current = this.getHistory();
    const entry: ConversionHistoryRecord = {
      ...record,
      id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    const updated = [entry, ...current].slice(0, 100);
    safeWrite(CONVERTER_HISTORY_KEY, updated);
    return updated;
  },

  deleteRecord(id: string): ConversionHistoryRecord[] {
    const updated = this.getHistory().filter((item) => item.id !== id);
    safeWrite(CONVERTER_HISTORY_KEY, updated);
    return updated;
  },

  clearAll(): ConversionHistoryRecord[] {
    safeWrite(CONVERTER_HISTORY_KEY, []);
    return [];
  },

  getFavorites(): FavoriteConversionItem[] {
    try {
      const raw = localStorage.getItem(CONVERTER_FAVORITES_KEY);
      if (raw === null) return DEFAULT_FAVORITES;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_FAVORITES;
    } catch {
      return DEFAULT_FAVORITES;
    }
  },

  makeFavoriteId(
    category: MeasurementCategoryId,
    fromUnitId: string,
    toUnitId: string
  ): string {
    return `${category}_${fromUnitId}_${toUnitId}`;
  },

  toggleFavorite(
    category: MeasurementCategoryId,
    fromUnitId: string,
    toUnitId: string
  ): FavoriteConversionItem[] {
    const current = this.getFavorites();
    const id = this.makeFavoriteId(category, fromUnitId, toUnitId);
    const exists = current.some((f) => f.id === id);
    const updated = exists
      ? current.filter((f) => f.id !== id)
      : [
          {
            id,
            category,
            fromUnitId,
            toUnitId,
            createdAt: Date.now(),
          },
          ...current,
        ];
    safeWrite(CONVERTER_FAVORITES_KEY, updated);
    return updated;
  },

  removeFavorite(id: string): FavoriteConversionItem[] {
    const updated = this.getFavorites().filter((f) => f.id !== id);
    safeWrite(CONVERTER_FAVORITES_KEY, updated);
    return updated;
  },
};
