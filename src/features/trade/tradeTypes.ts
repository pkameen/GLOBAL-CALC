export type TradeType = 'export' | 'import';

export type QuantityUnit =
  | 'KG'
  | 'Gram'
  | 'Metric Ton'
  | 'Piece'
  | 'Box'
  | 'Bag'
  | 'Carton';

export type ExpenseCurrencyType = 'INR' | 'TXN';

export type ExchangeRateMode = 'automatic' | 'manual';

export type PricingInputMode = 'per_unit' | 'total';

export interface MonetaryExpenseField {
  amount: string;
  currency: ExpenseCurrencyType;
}

export interface TradeInformation {
  referenceNumber: string;
  transactionDate: string;
  partyName: string; // Buyer (export) or Seller (import)
  country: string;
  productName: string;
  productGrade: string;
  quantity: string;
  unit: QuantityUnit;
  weightPerUnitKg: string; // Optional weight per discrete unit (Piece/Box/Bag/Carton)
  currency: string;
  rateMode: ExchangeRateMode;
  manualExchangeRate: string; // 1 TXN = X INR
}

export interface ExportCostsInput {
  purchaseCost: MonetaryExpenseField;
  packagingCost: MonetaryExpenseField;
  labourCost: MonetaryExpenseField;
  transportationCost: MonetaryExpenseField;
  loadingUnloadingCost: MonetaryExpenseField;
  documentationCharges: MonetaryExpenseField;
  customsClearanceCharges: MonetaryExpenseField;
  freightCharges: MonetaryExpenseField;
  insuranceCharges: MonetaryExpenseField;
  otherExpenses: MonetaryExpenseField;
  bankCharges: MonetaryExpenseField;
  sellingPriceMode: PricingInputMode;
  sellingPriceValue: string;
  sellingPriceCurrency: ExpenseCurrencyType;
}

export interface ImportCostsInput {
  invoiceValue: MonetaryExpenseField;
  internationalFreight: MonetaryExpenseField;
  insurance: MonetaryExpenseField;
  customsDutyPercent: string; // Editable user-entered estimate, never hardcoded
  portCharges: MonetaryExpenseField;
  clearingCharges: MonetaryExpenseField;
  transportation: MonetaryExpenseField;
  handlingCharges: MonetaryExpenseField;
  otherExpenses: MonetaryExpenseField;
  bankCharges: MonetaryExpenseField;
  sellingPriceMode: PricingInputMode;
  sellingPriceValue: string;
  sellingPriceCurrency: ExpenseCurrencyType;
}

export interface TradeCalculationInput {
  tradeType: TradeType;
  info: TradeInformation;
  exportCosts: ExportCostsInput;
  importCosts: ImportCostsInput;
}

export interface ExpenseBreakdownItem {
  key: string;
  label: string;
  originalAmount: string;
  originalCurrency: string;
  amountInTxn: string;
  amountInInr: string;
}

export interface TradeCalculationOutput {
  valid: boolean;
  validationMessage?: string;
  exchangeRateUsed: string | null; // 1 TXN = X INR
  totalWeightKg: string | null;
  quantityNum: string;

  // Export-specific metrics (in TXN and INR)
  totalPurchaseCostTxn: string;
  totalPackagingCostTxn: string;
  totalLogisticsCostTxn: string;
  totalExportExpensesTxn: string;
  totalExportCostTxn: string;

  // Import-specific metrics (in TXN and INR)
  totalCifValueTxn: string;
  customsDutyAmountTxn: string;
  totalImportExpensesTxn: string;
  landedCostTxn: string;
  totalCostInInr: string;

  // Shared Financial & Profit Analysis (in TXN)
  totalInvestmentTxn: string;
  totalInvestmentInr: string;
  totalRevenueTxn: string;
  totalRevenueInr: string;
  totalExpensesTxn: string;
  grossProfitTxn: string;
  netProfitTxn: string;
  netProfitInr: string;
  profitMarginPercent: string;
  roiPercent: string;
  costPerUnitTxn: string;
  costPerUnitInr: string;
  profitPerUnitTxn: string;
  costPerKgTxn: string | null;
  costPerKgInr: string | null;
  sellingPricePerUnitTxn: string;
  sellingPricePerKgTxn: string | null;
  breakEvenTotalTxn: string;
  breakEvenPerUnitTxn: string;
  breakEvenPerKgTxn: string | null;

  breakdown: ExpenseBreakdownItem[];
}

export interface SavedTradeRecord {
  id: string;
  tradeType: TradeType;
  input: TradeCalculationInput;
  summary: {
    referenceNumber: string;
    transactionDate: string;
    productName: string;
    country: string;
    currency: string;
    exchangeRate: string;
    totalTransactionValueTxn: string;
    totalCostTxn: string;
    totalCostInr: string;
    netProfitTxn: string;
    profitMarginPercent: string;
  };
  createdAt: number;
  updatedAt: number;
}
