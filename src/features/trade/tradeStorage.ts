import type {
  MonetaryExpenseField,
  SavedTradeRecord,
  TradeCalculationInput,
} from './tradeTypes';

const TRADE_STORAGE_KEY = 'global_calc_trade_records_v1';

export function emptyExpenseField(
  currency: 'INR' | 'TXN' = 'INR'
): MonetaryExpenseField {
  return { amount: '', currency };
}

export function createEmptyTradeInput(): TradeCalculationInput {
  const today = new Date().toISOString().slice(0, 10);
  return {
    tradeType: 'export',
    info: {
      referenceNumber: '',
      transactionDate: today,
      partyName: '',
      country: '',
      productName: '',
      productGrade: '',
      quantity: '',
      unit: 'KG',
      weightPerUnitKg: '',
      currency: 'USD',
      rateMode: 'automatic',
      manualExchangeRate: '',
    },
    exportCosts: {
      purchaseCost: emptyExpenseField('INR'),
      packagingCost: emptyExpenseField('INR'),
      labourCost: emptyExpenseField('INR'),
      transportationCost: emptyExpenseField('INR'),
      loadingUnloadingCost: emptyExpenseField('INR'),
      documentationCharges: emptyExpenseField('INR'),
      customsClearanceCharges: emptyExpenseField('INR'),
      freightCharges: emptyExpenseField('TXN'),
      insuranceCharges: emptyExpenseField('TXN'),
      otherExpenses: emptyExpenseField('INR'),
      bankCharges: emptyExpenseField('INR'),
      sellingPriceMode: 'total',
      sellingPriceValue: '',
      sellingPriceCurrency: 'TXN',
    },
    importCosts: {
      invoiceValue: emptyExpenseField('TXN'),
      internationalFreight: emptyExpenseField('TXN'),
      insurance: emptyExpenseField('TXN'),
      customsDutyPercent: '',
      portCharges: emptyExpenseField('INR'),
      clearingCharges: emptyExpenseField('INR'),
      transportation: emptyExpenseField('INR'),
      handlingCharges: emptyExpenseField('INR'),
      otherExpenses: emptyExpenseField('INR'),
      bankCharges: emptyExpenseField('INR'),
      sellingPriceMode: 'total',
      sellingPriceValue: '',
      sellingPriceCurrency: 'INR',
    },
  };
}

function safeReadRecords(): SavedTradeRecord[] {
  try {
    const raw = localStorage.getItem(TRADE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWriteRecords(records: SavedTradeRecord[]): void {
  try {
    localStorage.setItem(TRADE_STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.warn('Failed to persist trade calculations to localStorage:', err);
  }
}

/**
 * Storage abstraction for saved trade calculations.
 * Structured cleanly so Firebase RTDB / Firestore sync can be attached later.
 */
export interface TradeStorageProvider {
  list(): SavedTradeRecord[];
  save(record: Omit<SavedTradeRecord, 'id' | 'createdAt' | 'updatedAt'>): SavedTradeRecord[];
  update(
    id: string,
    patch: Omit<SavedTradeRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): SavedTradeRecord[];
  duplicate(id: string): SavedTradeRecord[];
  remove(id: string): SavedTradeRecord[];
  clearAll(): SavedTradeRecord[];
}

export const tradeStorage: TradeStorageProvider = {
  list(): SavedTradeRecord[] {
    return safeReadRecords();
  },

  save(record): SavedTradeRecord[] {
    const current = safeReadRecords();
    const now = Date.now();
    const entry: SavedTradeRecord = {
      ...record,
      id: `trd_${now}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
    };
    const updated = [entry, ...current].slice(0, 200);
    safeWriteRecords(updated);
    return updated;
  },

  update(id, patch): SavedTradeRecord[] {
    const current = safeReadRecords();
    const now = Date.now();
    const updated = current.map((item) =>
      item.id === id
        ? {
            ...item,
            ...patch,
            id: item.id,
            createdAt: item.createdAt,
            updatedAt: now,
          }
        : item
    );
    safeWriteRecords(updated);
    return updated;
  },

  duplicate(id): SavedTradeRecord[] {
    const current = safeReadRecords();
    const target = current.find((item) => item.id === id);
    if (!target) return current;

    const now = Date.now();
    const clonedInput: TradeCalculationInput = JSON.parse(
      JSON.stringify(target.input)
    );
    const origRef = clonedInput.info.referenceNumber.trim();
    const copyRef = origRef ? `${origRef}-COPY` : `COPY-${now.toString().slice(-4)}`;
    clonedInput.info.referenceNumber = copyRef;

    const copyRecord: SavedTradeRecord = {
      ...target,
      id: `trd_${now}_${Math.random().toString(36).slice(2, 7)}`,
      input: clonedInput,
      summary: {
        ...target.summary,
        referenceNumber: copyRef,
      },
      createdAt: now,
      updatedAt: now,
    };

    const updated = [copyRecord, ...current].slice(0, 200);
    safeWriteRecords(updated);
    return updated;
  },

  remove(id): SavedTradeRecord[] {
    const updated = safeReadRecords().filter((item) => item.id !== id);
    safeWriteRecords(updated);
    return updated;
  },

  clearAll(): SavedTradeRecord[] {
    safeWriteRecords([]);
    return [];
  },
};
