import type { CalculationRecord } from '../../types';
import type { CurrencyConversionHistoryItem } from '../currency/currencyTypes';
import type { StoredRateSnapshotEntry } from '../exchange/exchangeStorage';
import type { SavedTradeRecord } from '../trade/tradeTypes';
import type { SavedExportCostingRecord } from '../costing/exportCostingTypes';
import type { ConversionHistoryRecord } from '../converter/converterTypes';
import type { FinanceHistoryRecord } from '../finance/financeTypes';
import { settingsService } from '../settings/settingsService';
import type {
  CreateHistoryRecordInput,
  HistoryCategory,
  HistoryQueryFilter,
  StorageUsageStats,
  UnifiedHistoryRecord,
} from './historyTypes';

const UNIFIED_STORAGE_KEY = 'global_calc_unified_history_v1';
const LEGACY_MIGRATION_FLAG = 'global_calc_unified_migrated_v1';
const SCHEMA_VERSION = 1;
const MAX_RECORDS = 1000;
const ESTIMATED_LOCAL_STORAGE_LIMIT = 5 * 1024 * 1024; // ~5 MB standard browser quota

interface StoredEnvelope {
  schemaVersion: number;
  updatedAt: number;
  records: UnifiedHistoryRecord[];
}

export const HISTORY_CATEGORY_LABELS: Record<HistoryCategory, string> = {
  calculator: 'Smart Calculator',
  currency: 'Currency Converter',
  exchange: 'Exchange Rate Intelligence',
  trade: 'International Trade',
  costing: 'Export Costing',
  converter: 'Unit Converter',
  finance: 'Finance & Tax',
};

function toDateParts(ts: number): { date: string; time: string } {
  const d = new Date(ts);
  if (isNaN(d.getTime())) {
    const now = new Date();
    return {
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 8),
    };
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return {
    date: `${yyyy}-${mm}-${dd}`,
    time: `${hh}:${min}:${ss}`,
  };
}

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function readEnvelope(): StoredEnvelope {
  const parsed = safeParseJson<StoredEnvelope | UnifiedHistoryRecord[]>(
    localStorage.getItem(UNIFIED_STORAGE_KEY)
  );
  if (!parsed) {
    return { schemaVersion: SCHEMA_VERSION, updatedAt: Date.now(), records: [] };
  }
  if (Array.isArray(parsed)) {
    return {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: Date.now(),
      records: parsed.filter(isValidUnifiedRecord),
    };
  }
  if (typeof parsed === 'object' && Array.isArray(parsed.records)) {
    return {
      schemaVersion: parsed.schemaVersion || SCHEMA_VERSION,
      updatedAt: parsed.updatedAt || Date.now(),
      records: parsed.records.filter(isValidUnifiedRecord),
    };
  }
  return { schemaVersion: SCHEMA_VERSION, updatedAt: Date.now(), records: [] };
}

function writeEnvelope(records: UnifiedHistoryRecord[]): void {
  try {
    const payload: StoredEnvelope = {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: Date.now(),
      records: records.slice(0, MAX_RECORDS),
    };
    localStorage.setItem(UNIFIED_STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Failed to write unified calculation history:', err);
  }
}

export function isValidUnifiedRecord(item: unknown): item is UnifiedHistoryRecord {
  if (!item || typeof item !== 'object') return false;
  const r = item as Partial<UnifiedHistoryRecord>;
  const validCategories: HistoryCategory[] = [
    'calculator',
    'currency',
    'exchange',
    'trade',
    'costing',
    'converter',
    'finance',
  ];
  return (
    typeof r.id === 'string' &&
    r.id.length > 0 &&
    typeof r.category === 'string' &&
    validCategories.includes(r.category as HistoryCategory) &&
    typeof r.title === 'string' &&
    typeof r.mainResult === 'string' &&
    typeof r.timestamp === 'number' &&
    Number.isFinite(r.timestamp)
  );
}

function normalizeRecord(input: CreateHistoryRecordInput, customId?: string): UnifiedHistoryRecord {
  const ts = input.timestamp || Date.now();
  const { date, time } = toDateParts(ts);
  return {
    id: customId || `uh_${ts}_${Math.random().toString(36).slice(2, 7)}`,
    category: input.category,
    calculationType: input.calculationType,
    title: input.title,
    description: input.description || input.inputSummary,
    inputSummary: input.inputSummary,
    mainResult: input.mainResult,
    currencyOrUnit: input.currencyOrUnit,
    currency: input.currency,
    unit: input.unit,
    date,
    time,
    timestamp: ts,
    notes: input.notes || '',
    inputs: input.inputs || [{ label: 'Input Summary', value: input.inputSummary }],
    formulas: input.formulas || [],
    breakdown: input.breakdown || [],
    outputs: input.outputs || [{ label: 'Result', value: input.mainResult }],
    details: input.details,
    sourceId: input.sourceId,
    dedupeKey: input.dedupeKey,
  };
}

/**
 * Safely imports existing legacy records from module-specific localStorage keys
 * once without deleting or duplicating existing data.
 */
function migrateLegacyRecordsIfNeeded(existing: UnifiedHistoryRecord[]): UnifiedHistoryRecord[] {
  if (localStorage.getItem(LEGACY_MIGRATION_FLAG) === 'done') {
    return existing;
  }

  const seenSourceIds = new Set(
    existing.map((r) => r.sourceId).filter((id): id is string => Boolean(id))
  );
  const migrated: UnifiedHistoryRecord[] = [...existing];

  const pushUnique = (rec: UnifiedHistoryRecord) => {
    if (rec.sourceId && seenSourceIds.has(rec.sourceId)) return;
    if (rec.sourceId) seenSourceIds.add(rec.sourceId);
    migrated.push(rec);
  };

  // 1. Legacy global_calc_history
  const legacyGlobal = safeParseJson<CalculationRecord[]>(
    localStorage.getItem('global_calc_history')
  );
  if (Array.isArray(legacyGlobal)) {
    for (const item of legacyGlobal) {
      if (!item || !item.id || !item.type) continue;
      const cat: HistoryCategory =
        item.type === 'calculator' ||
          item.type === 'currency' ||
          item.type === 'trade' ||
          item.type === 'costing' ||
          item.type === 'converter' ||
          item.type === 'finance'
          ? item.type
          : 'calculator';
      pushUnique(
        normalizeRecord(
          {
            category: cat,
            calculationType: HISTORY_CATEGORY_LABELS[cat],
            title: item.title || HISTORY_CATEGORY_LABELS[cat],
            description: item.input || '',
            inputSummary: item.input || '',
            mainResult: item.result || '',
            currencyOrUnit: String(item.details?.currency || item.details?.toCurrency || '—'),
            timestamp: item.timestamp || Date.now(),
            details: item.details,
            sourceId: `legacy_${item.id}`,
          },
          `mig_${item.id}`
        )
      );
    }
  }

  // 2. Currency Converter specific history
  const currHist = safeParseJson<CurrencyConversionHistoryItem[]>(
    localStorage.getItem('global_calc_currency_history_v1')
  );
  if (Array.isArray(currHist)) {
    for (const c of currHist) {
      if (!c?.id) continue;
      pushUnique(
        normalizeRecord({
          category: 'currency',
          calculationType: c.rateMode === 'manual' ? 'Manual FX Conversion' : 'Live FX Conversion',
          title: `${c.fromCurrency} → ${c.toCurrency}`,
          description: `${c.amount} ${c.fromCurrency} @ ${c.rate}`,
          inputSummary: `${c.amount} ${c.fromCurrency} @ ${c.rate}`,
          mainResult: `${c.convertedAmount} ${c.toCurrency}`,
          currencyOrUnit: `${c.fromCurrency} → ${c.toCurrency}`,
          currency: c.toCurrency,
          inputs: [
            { label: 'Amount', value: `${c.amount} ${c.fromCurrency}` },
            { label: 'Rate Mode', value: c.rateMode },
            { label: 'Rate Source', value: c.rateSource },
          ],
          formulas: [`1 ${c.fromCurrency} = ${c.rate} ${c.toCurrency}`],
          outputs: [{ label: 'Converted Amount', value: `${c.convertedAmount} ${c.toCurrency}` }],
          timestamp: c.timestamp,
          sourceId: `curr_${c.id}`,
        })
      );
    }
  }

  // 3. Exchange Rate snapshots
  const exchHist = safeParseJson<StoredRateSnapshotEntry[]>(
    localStorage.getItem('global_calc_exchange_snapshots_v1')
  );
  if (Array.isArray(exchHist)) {
    for (const s of exchHist) {
      if (!s?.id) continue;
      pushUnique(
        normalizeRecord({
          category: 'exchange',
          calculationType: 'Exchange Rate Snapshot',
          title: `FX Snapshot (${s.baseCode})`,
          description: `${s.currencyCount} currencies • ${s.lastUpdatedUtc}`,
          inputSummary: `Base: ${s.baseCode} (${s.provider})`,
          mainResult: `${s.currencyCount} currencies captured`,
          currencyOrUnit: s.baseCode,
          currency: s.baseCode,
          inputs: [
            { label: 'Base Currency', value: s.baseCode },
            { label: 'API Provider', value: s.provider },
          ],
          breakdown: Object.entries(s.sampleRates || {}).map(([k, v]) => ({
            label: `1 ${s.baseCode} → ${k}`,
            value: String(v),
          })),
          outputs: [{ label: 'API Updated', value: s.lastUpdatedUtc }],
          timestamp: s.capturedAt,
          sourceId: `exch_${s.id}`,
        })
      );
    }
  }

  // 4. Trade Calculator saved records
  const tradeHist = safeParseJson<SavedTradeRecord[]>(
    localStorage.getItem('global_calc_trade_records_v1')
  );
  if (Array.isArray(tradeHist)) {
    for (const t of tradeHist) {
      if (!t?.id) continue;
      pushUnique(
        normalizeRecord({
          category: 'trade',
          calculationType: t.tradeType === 'export' ? 'Export Trade' : 'Import Trade',
          title: `${t.summary.referenceNumber || 'Trade'} — ${t.summary.productName}`,
          description: `${t.tradeType.toUpperCase()} • ${t.summary.country || 'International'}`,
          inputSummary: `Cost ${t.summary.totalCostTxn} ${t.summary.currency}`,
          mainResult: `Profit ${t.summary.netProfitTxn} ${t.summary.currency} (${t.summary.profitMarginPercent}%)`,
          currencyOrUnit: t.summary.currency,
          currency: t.summary.currency,
          timestamp: t.updatedAt || t.createdAt,
          sourceId: `trade_${t.id}`,
        })
      );
    }
  }

  // 5. Export Costing records
  const costHist = safeParseJson<SavedExportCostingRecord[]>(
    localStorage.getItem('global_calc_export_costing_v1')
  );
  if (Array.isArray(costHist)) {
    for (const ec of costHist) {
      if (!ec?.id) continue;
      pushUnique(
        normalizeRecord({
          category: 'costing',
          calculationType: 'Export Costing Sheet',
          title: `${ec.summary.referenceNumber || 'Costing'} — ${ec.summary.productName}`,
          description: `To ${ec.summary.destinationCountry || 'Export'} • Cost ${ec.summary.totalExportCostBase} ${ec.summary.baseCurrency}`,
          inputSummary: `Cost ${ec.summary.totalExportCostBase} ${ec.summary.baseCurrency}`,
          mainResult: `Invoice ${ec.summary.totalSellingValueInvoice} ${ec.summary.invoiceCurrency} (${ec.summary.profitMarginPercent}%)`,
          currencyOrUnit: `${ec.summary.baseCurrency} / ${ec.summary.invoiceCurrency}`,
          currency: ec.summary.invoiceCurrency,
          timestamp: ec.updatedAt || ec.createdAt,
          sourceId: `cost_${ec.id}`,
        })
      );
    }
  }

  // 6. Unit Converter history
  const unitHist = safeParseJson<ConversionHistoryRecord[]>(
    localStorage.getItem('global_calc_unit_converter_history_v1')
  );
  if (Array.isArray(unitHist)) {
    for (const u of unitHist) {
      if (!u?.id) continue;
      pushUnique(
        normalizeRecord({
          category: 'converter',
          calculationType: `${u.categoryLabel} Conversion`,
          title: `${u.fromSymbol} → ${u.toSymbol}`,
          description: `${u.amount} ${u.fromUnitName} to ${u.toUnitName}`,
          inputSummary: `${u.amount} ${u.fromSymbol}`,
          mainResult: `${u.formattedResult} ${u.toSymbol}`,
          currencyOrUnit: `${u.fromSymbol} → ${u.toSymbol}`,
          unit: `${u.fromSymbol} → ${u.toSymbol}`,
          timestamp: u.timestamp,
          sourceId: `unit_${u.id}`,
        })
      );
    }
  }

  // 7. Finance & Tax history
  const finHist = safeParseJson<FinanceHistoryRecord[]>(
    localStorage.getItem('global_calc_finance_history_v1')
  );
  if (Array.isArray(finHist)) {
    for (const f of finHist) {
      if (!f?.id) continue;
      pushUnique(
        normalizeRecord({
          category: 'finance',
          calculationType: f.reportPayload?.calculatorType || f.categoryLabel,
          title: f.title,
          description: f.inputSummary,
          inputSummary: f.inputSummary,
          mainResult: f.resultSummary,
          currencyOrUnit: f.currency,
          currency: f.currency,
          inputs: f.reportPayload?.inputs,
          breakdown: f.reportPayload?.breakdown,
          outputs: f.reportPayload?.finalResults,
          timestamp: f.timestamp,
          sourceId: `fin_${f.id}`,
        })
      );
    }
  }

  migrated.sort((a, b) => b.timestamp - a.timestamp);
  writeEnvelope(migrated);
  try {
    localStorage.setItem(LEGACY_MIGRATION_FLAG, 'done');
  } catch {
    // ignore
  }
  return migrated;
}

/**
 * Centralized Calculation History Service for GLOBAL CALC.
 * Browser-local private storage with versioned schema and cloud-sync-ready interface.
 */
export const centralHistoryService = {
  getAll(): UnifiedHistoryRecord[] {
    const env = readEnvelope();
    const records = migrateLegacyRecordsIfNeeded(env.records);
    return records.sort((a, b) => b.timestamp - a.timestamp);
  },

  getById(id: string): UnifiedHistoryRecord | undefined {
    return this.getAll().find((r) => r.id === id);
  },

  save(input: CreateHistoryRecordInput): UnifiedHistoryRecord {
    const privacy = settingsService.getSettings().privacy;
    if (!privacy.keepHistory) {
      return normalizeRecord(input);
    }

    const current = this.getAll();

    // Prevent duplicate saves on component rerenders or rapid double clicks
    if (input.dedupeKey) {
      const existingDup = current.find(
        (r) =>
          r.dedupeKey === input.dedupeKey &&
          Math.abs((input.timestamp || Date.now()) - r.timestamp) < 60_000
      );
      if (existingDup) return existingDup;
    }

    const latest = current[0];
    if (
      latest &&
      latest.category === input.category &&
      latest.title === input.title &&
      latest.inputSummary === input.inputSummary &&
      latest.mainResult === input.mainResult &&
      Math.abs((input.timestamp || Date.now()) - latest.timestamp) < 1500
    ) {
      return latest;
    }

    const newRec = normalizeRecord(input);
    const limit =
      privacy.maxHistoryRecords === 'unlimited'
        ? undefined
        : privacy.maxHistoryRecords;
    const combined = [newRec, ...current];
    const updated = limit ? combined.slice(0, limit) : combined;
    writeEnvelope(updated);
    return newRec;
  },

  updateMetadata(
    id: string,
    patch: Partial<Pick<UnifiedHistoryRecord, 'title' | 'notes' | 'description'>>
  ): UnifiedHistoryRecord[] {
    const current = this.getAll();
    const updated = current.map((rec) =>
      rec.id === id ? { ...rec, ...patch } : rec
    );
    writeEnvelope(updated);
    return updated;
  },

  duplicate(id: string): UnifiedHistoryRecord[] {
    const current = this.getAll();
    const target = current.find((r) => r.id === id);
    if (!target) return current;

    const now = Date.now();
    const { date, time } = toDateParts(now);
    const cloned: UnifiedHistoryRecord = {
      ...JSON.parse(JSON.stringify(target)),
      id: `uh_${now}_${Math.random().toString(36).slice(2, 7)}`,
      title: `${target.title} (Copy)`,
      date,
      time,
      timestamp: now,
      sourceId: undefined,
      dedupeKey: undefined,
    };

    const updated = [cloned, ...current].slice(0, MAX_RECORDS);
    writeEnvelope(updated);
    return updated;
  },

  deleteRecord(id: string): UnifiedHistoryRecord[] {
    const updated = this.getAll().filter((r) => r.id !== id);
    writeEnvelope(updated);
    return updated;
  },

  deleteMany(ids: string[]): UnifiedHistoryRecord[] {
    const idSet = new Set(ids);
    const updated = this.getAll().filter((r) => !idSet.has(r.id));
    writeEnvelope(updated);
    return updated;
  },

  clearAll(): UnifiedHistoryRecord[] {
    writeEnvelope([]);
    return [];
  },

  query(records: UnifiedHistoryRecord[], filter: HistoryQueryFilter): UnifiedHistoryRecord[] {
    const q = (filter.search || '').trim().toLowerCase();
    const cat = filter.category || 'all';
    const from = filter.fromDate || '';
    const to = filter.toDate || '';
    const order = filter.sortOrder || 'newest';

    const filtered = records.filter((r) => {
      if (cat !== 'all' && r.category !== cat) return false;
      if (from && r.date < from) return false;
      if (to && r.date > to) return false;
      if (q) {
        const hay = `${r.title} ${r.calculationType} ${r.description} ${r.inputSummary} ${r.mainResult} ${r.currencyOrUnit} ${r.notes || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) =>
      order === 'oldest' ? a.timestamp - b.timestamp : b.timestamp - a.timestamp
    );
  },

  getStorageStats(records?: UnifiedHistoryRecord[]): StorageUsageStats {
    const list = records || this.getAll();
    const byCategory: Record<HistoryCategory, number> = {
      calculator: 0,
      currency: 0,
      exchange: 0,
      trade: 0,
      costing: 0,
      converter: 0,
      finance: 0,
    };
    for (const r of list) {
      byCategory[r.category] = (byCategory[r.category] || 0) + 1;
    }

    const rawHistory = localStorage.getItem(UNIFIED_STORAGE_KEY) || '';
    const historyBytes = new Blob([rawHistory]).size;

    let totalBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k) {
          const v = localStorage.getItem(k) || '';
          totalBytes += k.length + v.length;
        }
      }
    } catch {
      totalBytes = historyBytes;
    }

    const usagePercent = Math.min(
      100,
      Number(((totalBytes / ESTIMATED_LOCAL_STORAGE_LIMIT) * 100).toFixed(2))
    );

    return {
      totalRecords: list.length,
      byCategory,
      historyBytes,
      totalLocalStorageBytes: totalBytes,
      estimatedLimitBytes: ESTIMATED_LOCAL_STORAGE_LIMIT,
      usagePercent,
      isNearLimit: usagePercent >= 75,
    };
  },

  validateBackupPayload(rawJson: string): {
    valid: boolean;
    error?: string;
    records: UnifiedHistoryRecord[];
    skippedCount: number;
  } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      return { valid: false, error: 'Invalid JSON file format.', records: [], skippedCount: 0 };
    }

    let rawList: unknown[] = [];
    if (Array.isArray(parsed)) {
      rawList = parsed;
    } else if (
      parsed &&
      typeof parsed === 'object' &&
      Array.isArray((parsed as { records?: unknown[] }).records)
    ) {
      rawList = (parsed as { records: unknown[] }).records;
    } else {
      return {
        valid: false,
        error: 'Backup file does not match the GLOBAL CALC backup schema.',
        records: [],
        skippedCount: 0,
      };
    }

    const validRecords: UnifiedHistoryRecord[] = [];
    let skipped = 0;
    for (const entry of rawList) {
      if (isValidUnifiedRecord(entry)) {
        const parts = toDateParts(entry.timestamp);
        validRecords.push({
          ...entry,
          date: entry.date || parts.date,
          time: entry.time || parts.time,
          inputs: Array.isArray(entry.inputs) ? entry.inputs : [],
          formulas: Array.isArray(entry.formulas) ? entry.formulas : [],
          breakdown: Array.isArray(entry.breakdown) ? entry.breakdown : [],
          outputs: Array.isArray(entry.outputs) ? entry.outputs : [],
        });
      } else {
        skipped++;
      }
    }

    if (validRecords.length === 0 && rawList.length > 0) {
      return {
        valid: false,
        error: 'No valid GLOBAL CALC history records found in the backup file.',
        records: [],
        skippedCount: skipped,
      };
    }

    return {
      valid: true,
      records: validRecords,
      skippedCount: skipped,
    };
  },

  importBackup(
    records: UnifiedHistoryRecord[],
    mode: 'merge' | 'replace'
  ): UnifiedHistoryRecord[] {
    if (mode === 'replace') {
      const sorted = [...records].sort((a, b) => b.timestamp - a.timestamp).slice(0, MAX_RECORDS);
      writeEnvelope(sorted);
      return sorted;
    }

    const current = this.getAll();
    const map = new Map<string, UnifiedHistoryRecord>();
    current.forEach((r) => map.set(r.id, r));
    records.forEach((r) => {
      if (!map.has(r.id)) {
        map.set(r.id, r);
      }
    });
    const merged = Array.from(map.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, MAX_RECORDS);
    writeEnvelope(merged);
    return merged;
  },
};
