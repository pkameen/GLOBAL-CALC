export type HistoryCategory =
  | 'calculator'
  | 'currency'
  | 'exchange'
  | 'trade'
  | 'costing'
  | 'converter'
  | 'finance';

export interface HistoryKeyValue {
  label: string;
  value: string;
}

export interface UnifiedHistoryRecord {
  id: string;
  category: HistoryCategory;
  calculationType: string;
  title: string;
  description: string;
  inputSummary: string;
  mainResult: string;
  currencyOrUnit: string;
  currency?: string;
  unit?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM:SS
  timestamp: number;
  notes?: string;
  inputs: HistoryKeyValue[];
  formulas: string[];
  breakdown: HistoryKeyValue[];
  outputs: HistoryKeyValue[];
  details?: Record<string, unknown>;
  sourceId?: string;
  dedupeKey?: string;
}

export interface CreateHistoryRecordInput {
  category: HistoryCategory;
  calculationType: string;
  title: string;
  description?: string;
  inputSummary: string;
  mainResult: string;
  currencyOrUnit: string;
  currency?: string;
  unit?: string;
  notes?: string;
  inputs?: HistoryKeyValue[];
  formulas?: string[];
  breakdown?: HistoryKeyValue[];
  outputs?: HistoryKeyValue[];
  details?: Record<string, unknown>;
  timestamp?: number;
  sourceId?: string;
  dedupeKey?: string;
}

export interface HistoryQueryFilter {
  search?: string;
  category?: 'all' | HistoryCategory;
  fromDate?: string;
  toDate?: string;
  sortOrder?: 'newest' | 'oldest';
}

export type ReportTypeId =
  | 'all'
  | 'currency'
  | 'trade'
  | 'costing'
  | 'converter'
  | 'finance'
  | 'profit_loss_summary';

export interface HistoryBackupPayload {
  app: 'GLOBAL CALC';
  schemaVersion: number;
  exportedAt: string;
  recordCount: number;
  records: UnifiedHistoryRecord[];
}

export interface StorageUsageStats {
  totalRecords: number;
  byCategory: Record<HistoryCategory, number>;
  historyBytes: number;
  totalLocalStorageBytes: number;
  estimatedLimitBytes: number;
  usagePercent: number;
  isNearLimit: boolean;
}
