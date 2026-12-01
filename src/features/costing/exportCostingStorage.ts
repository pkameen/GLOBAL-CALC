import type {
  CostingCurrencyChoice,
  CostingExpenseItem,
  ExportCostingSheetInput,
  ExportProductLine,
  SavedExportCostingRecord,
} from './exportCostingTypes';

const COSTING_STORAGE_KEY = 'global_calc_export_costing_v1';

function createExpenseItems(
  defs: { key: string; label: string; currency?: CostingCurrencyChoice }[]
): CostingExpenseItem[] {
  return defs.map((d) => ({
    key: d.key,
    label: d.label,
    amount: '',
    currency: d.currency || 'BASE',
  }));
}

export function createEmptyProductLine(): ExportProductLine {
  return {
    id: `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    productName: '',
    grade: '',
    quantity: '',
    unit: 'KG',
    purchasePricePerUnit: '',
    sellingPricePerUnit: '',
  };
}

export function createEmptyExportCostingInput(): ExportCostingSheetInput {
  const today = new Date().toISOString().slice(0, 10);
  return {
    header: {
      referenceNumber: '',
      costingDate: today,
      exporterName: '',
      buyerName: '',
      destinationCountry: '',
      productName: '',
      productGrade: '',
      productDescription: '',
      quantity: '',
      unit: 'KG',
      numberOfPackages: '',
      packageWeightKg: '',
      netWeightKgOverride: '',
      grossWeightKgOverride: '',
      baseCurrency: 'INR',
      invoiceCurrency: 'USD',
      rateMode: 'automatic',
      manualRate: '',
    },
    products: [createEmptyProductLine()],
    expenses: {
      purchase: createExpenseItems([
        { key: 'product_purchase', label: 'Product purchase amount' },
        { key: 'supplier_charges', label: 'Farmer / Supplier charges' },
        { key: 'procurement_transport', label: 'Procurement transportation' },
        { key: 'procurement_loading', label: 'Loading charges' },
        { key: 'quality_inspection', label: 'Quality inspection' },
        { key: 'sorting_grading', label: 'Sorting and grading' },
        { key: 'wastage_allowance', label: 'Wastage allowance' },
      ]),
      packaging: createExpenseItems([
        { key: 'inner_packaging', label: 'Inner packaging' },
        { key: 'outer_packaging', label: 'Outer packaging' },
        { key: 'pouches_bags_cartons', label: 'Pouches / Bags / Cartons' },
        { key: 'labels', label: 'Labels' },
        { key: 'printing', label: 'Printing' },
        { key: 'packing_labour', label: 'Packing labour' },
        { key: 'packaging_transport', label: 'Packaging transportation' },
      ]),
      domesticLogistics: createExpenseItems([
        { key: 'local_transport', label: 'Local transportation' },
        { key: 'warehouse_charges', label: 'Warehouse charges' },
        { key: 'loading_unloading', label: 'Loading and unloading' },
        { key: 'handling_charges', label: 'Handling charges' },
        { key: 'storage_charges', label: 'Storage charges' },
      ]),
      documentation: createExpenseItems([
        { key: 'doc_charges', label: 'Documentation charges' },
        { key: 'customs_clearance', label: 'Customs clearance' },
        { key: 'inspection_charges', label: 'Inspection charges' },
        { key: 'certificate_origin', label: 'Certificate of Origin' },
        { key: 'phytosanitary', label: 'Phytosanitary certificate' },
        { key: 'other_certificates', label: 'Other certificate charges' },
      ]),
      internationalLogistics: createExpenseItems([
        { key: 'ocean_air_freight', label: 'Ocean / Air Freight', currency: 'INVOICE' },
        { key: 'marine_insurance', label: 'Marine Insurance', currency: 'INVOICE' },
        { key: 'port_charges', label: 'Port charges' },
        { key: 'terminal_handling', label: 'Terminal handling' },
        { key: 'shipping_charges', label: 'Shipping charges', currency: 'INVOICE' },
        { key: 'other_freight', label: 'Other freight expenses' },
      ]),
      financial: createExpenseItems([
        { key: 'bank_charges', label: 'Bank charges' },
        { key: 'tt_charges', label: 'TT charges' },
        { key: 'fx_conversion_expenses', label: 'Currency conversion expenses' },
        { key: 'lc_charges', label: 'LC charges' },
        { key: 'other_financial', label: 'Other financial expenses' },
      ]),
      customExpenses: [],
    },
    pricing: {
      method: 'target_margin',
      fixedPriceBasis: 'per_kg',
      fixedPriceValue: '',
      fixedPriceCurrency: 'INVOICE',
      targetMarginPercent: '15',
      targetProfitAmount: '',
      targetProfitCurrency: 'BASE',
    },
  };
}

function safeRead(): SavedExportCostingRecord[] {
  try {
    const raw = localStorage.getItem(COSTING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWrite(records: SavedExportCostingRecord[]): void {
  try {
    localStorage.setItem(COSTING_STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.warn('Failed to persist export costing records:', err);
  }
}

export interface ExportCostingStorageProvider {
  list(): SavedExportCostingRecord[];
  save(
    record: Omit<SavedExportCostingRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): SavedExportCostingRecord[];
  update(
    id: string,
    patch: Omit<SavedExportCostingRecord, 'id' | 'createdAt' | 'updatedAt'>
  ): SavedExportCostingRecord[];
  duplicate(id: string): SavedExportCostingRecord[];
  remove(id: string): SavedExportCostingRecord[];
  clearAll(): SavedExportCostingRecord[];
}

export const exportCostingStorage: ExportCostingStorageProvider = {
  list(): SavedExportCostingRecord[] {
    return safeRead();
  },

  save(record): SavedExportCostingRecord[] {
    const current = safeRead();
    const now = Date.now();
    const entry: SavedExportCostingRecord = {
      ...record,
      id: `cost_${now}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
    };
    const updated = [entry, ...current].slice(0, 200);
    safeWrite(updated);
    return updated;
  },

  update(id, patch): SavedExportCostingRecord[] {
    const current = safeRead();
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
    safeWrite(updated);
    return updated;
  },

  duplicate(id): SavedExportCostingRecord[] {
    const current = safeRead();
    const target = current.find((item) => item.id === id);
    if (!target) return current;

    const now = Date.now();
    const clonedInput: ExportCostingSheetInput = JSON.parse(
      JSON.stringify(target.input)
    );
    const origRef = clonedInput.header.referenceNumber.trim();
    const copyRef = origRef ? `${origRef}-COPY` : `COST-${now.toString().slice(-4)}`;
    clonedInput.header.referenceNumber = copyRef;

    const copyRecord: SavedExportCostingRecord = {
      ...target,
      id: `cost_${now}_${Math.random().toString(36).slice(2, 7)}`,
      input: clonedInput,
      summary: {
        ...target.summary,
        referenceNumber: copyRef,
      },
      createdAt: now,
      updatedAt: now,
    };

    const updated = [copyRecord, ...current].slice(0, 200);
    safeWrite(updated);
    return updated;
  },

  remove(id): SavedExportCostingRecord[] {
    const updated = safeRead().filter((item) => item.id !== id);
    safeWrite(updated);
    return updated;
  },

  clearAll(): SavedExportCostingRecord[] {
    safeWrite([]);
    return [];
  },
};
