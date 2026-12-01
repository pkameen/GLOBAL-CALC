export type FinanceCategoryId =
  | 'gst'
  | 'profit_loss'
  | 'margin_markup'
  | 'discount'
  | 'commission'
  | 'interest'
  | 'loan_emi'
  | 'tax'
  | 'break_even'
  | 'business';

export interface FinanceCategoryMeta {
  id: FinanceCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  iconName:
    | 'Receipt'
    | 'TrendingUp'
    | 'Percent'
    | 'Tag'
    | 'Award'
    | 'Landmark'
    | 'CreditCard'
    | 'FileCheck'
    | 'Scale'
    | 'Briefcase';
}

export type GstMode = 'add' | 'remove' | 'breakdown';
export type GstTaxType = 'intra' | 'inter';

export interface GstCalculationResult {
  valid: boolean;
  error?: string;
  originalAmount: string;
  ratePercent: string;
  cgst: string;
  sgst: string;
  igst: string;
  totalGst: string;
  amountBeforeGst: string;
  finalAmountIncludingGst: string;
}

export interface ProfitLossResult {
  valid: boolean;
  error?: string;
  totalPurchaseValue: string;
  grossSalesValue: string;
  discountAmount: string;
  taxAmount: string;
  totalSalesValue: string;
  totalExpenses: string;
  totalCost: string;
  grossProfit: string;
  netProfit: string;
  isProfit: boolean;
  lossAmount: string;
  grossProfitMarginPercent: string;
  netProfitMarginPercent: string;
  profitPerUnit: string;
  lossPerUnit: string;
}

export interface ProfitMarginResult {
  valid: boolean;
  error?: string;
  costPrice: string;
  sellingPrice: string;
  revenue: string;
  profitAmount: string;
  profitMarginPercent: string;
  markupPercent: string;
}

export interface DiscountResult {
  valid: boolean;
  error?: string;
  originalPrice: string;
  discountAmount: string;
  finalPrice: string;
  effectiveDiscountPercent: string;
  stepBreakdown: { label: string; discountAmt: string; priceAfter: string }[];
}

export interface CommissionResult {
  valid: boolean;
  error?: string;
  totalSales: string;
  commissionAmount: string;
  bonusAmount: string;
  totalEarnings: string;
  commissionPerSale: string;
  effectiveCommissionPercent: string;
}

export type DurationUnit = 'years' | 'months' | 'days';
export type CompoundFrequency = '365' | '12' | '4' | '2' | '1';

export interface InterestResult {
  valid: boolean;
  error?: string;
  principal: string;
  interestEarned: string;
  totalAmount: string;
  effectiveRatePercent: string;
  formulaText: string;
}

export interface AmortizationRow {
  month: number;
  openingBalance: string;
  emi: string;
  principalPaid: string;
  interestPaid: string;
  closingBalance: string;
}

export interface LoanEmiResult {
  valid: boolean;
  error?: string;
  principal: string;
  tenureMonths: number;
  monthlyEmi: string;
  totalInterest: string;
  totalRepayment: string;
  processingFee: string;
  totalLoanCost: string;
  principalPercent: string;
  interestPercent: string;
  schedule: AmortizationRow[];
}

export interface TaxSlabItem {
  id: string;
  minIncome: string;
  maxIncome: string; // empty means unlimited
  ratePercent: string;
}

export interface GeneralTaxResult {
  valid: boolean;
  error?: string;
  taxableBaseAmount: string;
  taxAmount: string;
  totalIncludingTax: string;
  amountExcludingTax: string;
  appliedRatePercent: string;
}

export interface SlabTaxResult {
  valid: boolean;
  error?: string;
  grossIncome: string;
  totalTax: string;
  effectiveTaxRatePercent: string;
  netAfterTax: string;
  slabBreakdown: { rangeLabel: string; ratePercent: string; taxableInSlab: string; taxInSlab: string }[];
}

export interface BreakEvenResult {
  valid: boolean;
  error?: string;
  contributionPerUnit: string;
  contributionMarginPercent: string;
  breakEvenUnits: string;
  breakEvenRevenue: string;
  expectedProfitAtTarget: string;
  marginOfSafetyUnits: string;
  marginOfSafetyPercent: string;
}

export interface BusinessExpenseEntry {
  id: string;
  category: string;
  amount: string;
}

export interface FinanceReportPayload {
  calculatorType: string;
  currency: string;
  inputs: { label: string; value: string }[];
  appliedRates: { label: string; value: string }[];
  breakdown: { label: string; value: string }[];
  finalResults: { label: string; value: string }[];
}

export interface FinanceHistoryRecord {
  id: string;
  category: FinanceCategoryId;
  categoryLabel: string;
  title: string;
  currency: string;
  inputSummary: string;
  resultSummary: string;
  reportPayload: FinanceReportPayload;
  timestamp: number;
}
