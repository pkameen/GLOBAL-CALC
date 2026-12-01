import type { QuantityUnit } from '../trade/tradeTypes';

export type CostingCurrencyChoice = 'BASE' | 'INVOICE';

export type CostingRateMode = 'automatic' | 'manual_tt' | 'custom';

export type PricingMethod = 'fixed_price' | 'target_margin' | 'target_profit';

export type FixedPriceBasis = 'per_kg' | 'per_unit';

export interface ExportProductLine {
  id: string;
  productName: string;
  grade: string;
  quantity: string;
  unit: QuantityUnit;
  purchasePricePerUnit: string;
  sellingPricePerUnit: string;
}

export interface CostingExpenseItem {
  key: string;
  label: string;
  amount: string;
  currency: CostingCurrencyChoice;
}

export interface CustomCostingExpense {
  id: string;
  name: string;
  amount: string;
  currency: CostingCurrencyChoice;
  notes: string;
}

export interface ExportCostingHeader {
  referenceNumber: string;
  costingDate: string;
  exporterName: string;
  buyerName: string;
  destinationCountry: string;
  productName: string;
  productGrade: string;
  productDescription: string;
  quantity: string;
  unit: QuantityUnit;
  numberOfPackages: string;
  packageWeightKg: string;
  netWeightKgOverride: string;
  grossWeightKgOverride: string;
  baseCurrency: string; // Default INR
  invoiceCurrency: string; // Default USD
  rateMode: CostingRateMode;
  manualRate: string; // 1 Invoice Currency = X Base Currency
}

export interface ExportExpenseCategories {
  purchase: CostingExpenseItem[];
  packaging: CostingExpenseItem[];
  domesticLogistics: CostingExpenseItem[];
  documentation: CostingExpenseItem[];
  internationalLogistics: CostingExpenseItem[];
  financial: CostingExpenseItem[];
  customExpenses: CustomCostingExpense[];
}

export interface ExportPricingInput {
  method: PricingMethod;
  fixedPriceBasis: FixedPriceBasis;
  fixedPriceValue: string;
  fixedPriceCurrency: CostingCurrencyChoice;
  targetMarginPercent: string;
  targetProfitAmount: string;
  targetProfitCurrency: CostingCurrencyChoice;
}

export interface ExportCostingSheetInput {
  header: ExportCostingHeader;
  products: ExportProductLine[];
  expenses: ExportExpenseCategories;
  pricing: ExportPricingInput;
}

export interface ComputedProductLine extends ExportProductLine {
  totalPurchaseValueBase: string;
  totalPurchaseValueInvoice: string;
  lineWeightKg: string | null;
}

export interface ComputedCategorySummary {
  key: keyof Omit<ExportExpenseCategories, 'customExpenses'> | 'customExpenses';
  title: string;
  totalBase: string;
  totalInvoice: string;
  items: {
    label: string;
    originalAmount: string;
    originalCurrency: string;
    amountBase: string;
    amountInvoice: string;
    notes?: string;
  }[];
}

export interface ExportCostingResult {
  valid: boolean;
  validationErrors: string[];
  exchangeRateUsed: string | null; // 1 Invoice = X Base
  totalQuantity: string;
  totalNetWeightKg: string;
  totalGrossWeightKg: string;
  numberOfPackages: string;
  productsPurchaseTotalBase: string;
  productsLines: ComputedProductLine[];

  // Category totals in Base Currency (and Invoice Currency)
  totalProductPurchaseCostBase: string;
  totalPackagingCostBase: string;
  totalDomesticLogisticsBase: string;
  totalDocumentationChargesBase: string;
  totalInternationalLogisticsBase: string;
  totalFinancialExpensesBase: string;
  totalOtherExpensesBase: string;
  totalExportExpensesBase: string; // Categories B..G
  totalExportCostBase: string; // Categories A..G
  totalExportCostInvoice: string;

  // Unit costs in Base & Invoice Currency
  costPerKgBase: string | null;
  costPerKgInvoice: string | null;
  costPerPackageBase: string | null;
  costPerPackageInvoice: string | null;
  costPerUnitBase: string | null;
  costPerUnitInvoice: string | null;

  // Selling Price & Profit Analysis
  totalSellingValueBase: string;
  totalSellingValueInvoice: string;
  sellingPricePerUnitBase: string | null;
  sellingPricePerUnitInvoice: string | null;
  sellingPricePerKgBase: string | null;
  sellingPricePerKgInvoice: string | null;
  sellingPricePerPackageBase: string | null;
  sellingPricePerPackageInvoice: string | null;
  grossProfitBase: string;
  grossProfitInvoice: string;
  netProfitBase: string;
  netProfitInvoice: string;
  profitPerKgBase: string | null;
  profitPerKgInvoice: string | null;
  profitMarginPercent: string;
  roiPercent: string;
  breakEvenTotalBase: string;
  breakEvenTotalInvoice: string;
  breakEvenPerKgBase: string | null;
  breakEvenPerUnitBase: string | null;

  categorySummaries: ComputedCategorySummary[];
}

export interface SavedExportCostingRecord {
  id: string;
  input: ExportCostingSheetInput;
  summary: {
    referenceNumber: string;
    costingDate: string;
    exporterName: string;
    buyerName: string;
    destinationCountry: string;
    productName: string;
    baseCurrency: string;
    invoiceCurrency: string;
    exchangeRate: string;
    totalExportCostBase: string;
    totalExportCostInvoice: string;
    totalSellingValueInvoice: string;
    netProfitBase: string;
    netProfitInvoice: string;
    profitMarginPercent: string;
  };
  createdAt: number;
  updatedAt: number;
}
