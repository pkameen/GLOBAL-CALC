import type { FinanceHistoryRecord } from './financeTypes';

const FINANCE_HISTORY_KEY = 'global_calc_finance_history_v1';

function safeRead(): FinanceHistoryRecord[] {
  try {
    const raw = localStorage.getItem(FINANCE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWrite(records: FinanceHistoryRecord[]): void {
  try {
    localStorage.setItem(FINANCE_HISTORY_KEY, JSON.stringify(records));
  } catch (err) {
    console.warn('Failed to persist finance history:', err);
  }
}

/**
 * Storage abstraction for Finance & Tax calculations.
 * Structured cleanly for future Firebase synchronization.
 */
export const financeHistoryStorage = {
  list(): FinanceHistoryRecord[] {
    return safeRead();
  },

  add(
    record: Omit<FinanceHistoryRecord, 'id' | 'timestamp'>
  ): FinanceHistoryRecord[] {
    const current = safeRead();
    const entry: FinanceHistoryRecord = {
      ...record,
      id: `fin_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
    };
    const updated = [entry, ...current].slice(0, 150);
    safeWrite(updated);
    return updated;
  },

  remove(id: string): FinanceHistoryRecord[] {
    const updated = safeRead().filter((item) => item.id !== id);
    safeWrite(updated);
    return updated;
  },

  clearAll(): FinanceHistoryRecord[] {
    safeWrite([]);
    return [];
  },
};
