import Decimal from 'decimal.js';
import {
  formatNumberWithSettings,
  settingsService,
} from '../settings/settingsService';
import type {
  AmortizationRow,
  BreakEvenResult,
  BusinessExpenseEntry,
  CommissionResult,
  CompoundFrequency,
  DiscountResult,
  DurationUnit,
  GeneralTaxResult,
  GstCalculationResult,
  GstMode,
  GstTaxType,
  InterestResult,
  LoanEmiResult,
  ProfitLossResult,
  ProfitMarginResult,
  SlabTaxResult,
  TaxSlabItem,
} from './financeTypes';

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  CNY: '¥',
  AED: 'AED ',
  SAR: 'SAR ',
  QAR: 'QAR ',
  KWD: 'KWD ',
  OMR: 'OMR ',
  SGD: 'S$',
  AUD: 'A$',
  CAD: 'C$',
  CHF: 'CHF ',
};

export function sanitizeFinanceInput(raw: string, allowNegative = false): string {
  const cleaned = raw.replace(/,/g, '').replace(allowNegative ? /[^\d.-]/g : /[^\d.]/g, '');
  const isNeg = allowNegative && cleaned.startsWith('-');
  const unsigned = cleaned.replace(/-/g, '');
  const dotIdx = unsigned.indexOf('.');
  const cleanUnsigned =
    dotIdx === -1
      ? unsigned
      : unsigned.slice(0, dotIdx + 1) + unsigned.slice(dotIdx + 1).replace(/\./g, '');
  return `${isNeg ? '-' : ''}${cleanUnsigned}`;
}

function parseDec(val: string | undefined): Decimal | null {
  if (!val) return null;
  const t = val.trim();
  if (!t || !/^-?(?:\d+\.?\d*|\.\d+)$/.test(t)) return null;
  try {
    const d = new Decimal(t);
    return d.isFinite() ? d : null;
  } catch {
    return null;
  }
}

function safeDec(val: string | undefined): Decimal {
  return parseDec(val) ?? new Decimal(0);
}

export function fmtDec(val: Decimal, decimals = 2): string {
  if (!val.isFinite()) return '0';
  if (val.isZero()) return '0';
  const str = val.toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toFixed();
  if (!str.includes('.')) return str === '-0' ? '0' : str;
  const cleaned = str.replace(/\.?0+$/, '') || '0';
  return cleaned === '-0' ? '0' : cleaned;
}

export function formatFinanceCurrency(
  valueStr: string,
  currencyCode = 'INR',
  decimals?: number
): string {
  const code = currencyCode.toUpperCase() || 'INR';
  const symbol = CURRENCY_SYMBOLS[code] || `${code} `;
  const settings = settingsService.getSettings();
  const targetDec = decimals ?? settings.numbers.decimalPlaces;

  try {
    const d = new Decimal(valueStr || '0');
    const isNeg = d.isNegative();
    const absStr = d.abs().toString();
    const formatted = formatNumberWithSettings(absStr, settings, targetDec);
    return `${isNeg ? '-' : ''}${symbol}${formatted}`;
  } catch {
    return `${symbol}0.00`;
  }
}

/**
 * 1. GST Calculator (Add, Remove, Breakdown; Intra-State CGST+SGST vs Inter-State IGST)
 */
export function calculateGST(params: {
  amount: string;
  ratePercent: string;
  mode: GstMode;
  taxType: GstTaxType;
}): GstCalculationResult {
  const amt = parseDec(params.amount);
  const rate = parseDec(params.ratePercent);

  if (!amt || amt.isNegative()) {
    return {
      valid: false,
      error: 'Enter a valid non-negative amount.',
      originalAmount: '0',
      ratePercent: params.ratePercent || '0',
      cgst: '0',
      sgst: '0',
      igst: '0',
      totalGst: '0',
      amountBeforeGst: '0',
      finalAmountIncludingGst: '0',
    };
  }

  if (!rate || rate.isNegative() || rate.greaterThan(100)) {
    return {
      valid: false,
      error: 'Enter a GST rate between 0% and 100%.',
      originalAmount: fmtDec(amt, 2),
      ratePercent: params.ratePercent || '0',
      cgst: '0',
      sgst: '0',
      igst: '0',
      totalGst: '0',
      amountBeforeGst: '0',
      finalAmountIncludingGst: '0',
    };
  }

  const hundred = new Decimal(100);
  let beforeGst: Decimal;
  let totalGst: Decimal;
  let finalInclGst: Decimal;

  if (params.mode === 'add') {
    beforeGst = amt;
    totalGst = amt.times(rate).dividedBy(hundred);
    finalInclGst = beforeGst.plus(totalGst);
  } else {
    // 'remove' or 'breakdown' on GST-inclusive invoice value
    finalInclGst = amt;
    const divisor = new Decimal(1).plus(rate.dividedBy(hundred));
    beforeGst = amt.dividedBy(divisor);
    totalGst = finalInclGst.minus(beforeGst);
  }

  const cgst = params.taxType === 'intra' ? totalGst.dividedBy(2) : new Decimal(0);
  const sgst = params.taxType === 'intra' ? totalGst.dividedBy(2) : new Decimal(0);
  const igst = params.taxType === 'inter' ? totalGst : new Decimal(0);

  return {
    valid: true,
    originalAmount: fmtDec(amt, 2),
    ratePercent: fmtDec(rate, 2),
    cgst: fmtDec(cgst, 2),
    sgst: fmtDec(sgst, 2),
    igst: fmtDec(igst, 2),
    totalGst: fmtDec(totalGst, 2),
    amountBeforeGst: fmtDec(beforeGst, 2),
    finalAmountIncludingGst: fmtDec(finalInclGst, 2),
  };
}

/**
 * 2. Profit & Loss Calculator
 */
export function calculateProfitLoss(params: {
  purchaseCost: string;
  sellingPrice: string;
  quantity: string;
  additionalExpenses: string;
  discount: string;
  taxPercent: string;
}): ProfitLossResult {
  const purchase = safeDec(params.purchaseCost);
  const selling = safeDec(params.sellingPrice);
  const qty = safeDec(params.quantity);
  const extraExp = safeDec(params.additionalExpenses);
  const discount = safeDec(params.discount);
  const taxPct = safeDec(params.taxPercent);

  if (purchase.isNegative() || selling.isNegative() || qty.lessThanOrEqualTo(0) || extraExp.isNegative() || discount.isNegative() || taxPct.isNegative()) {
    return {
      valid: false,
      error: 'Enter non-negative values and a quantity greater than 0.',
      totalPurchaseValue: '0',
      grossSalesValue: '0',
      discountAmount: '0',
      taxAmount: '0',
      totalSalesValue: '0',
      totalExpenses: '0',
      totalCost: '0',
      grossProfit: '0',
      netProfit: '0',
      isProfit: true,
      lossAmount: '0',
      grossProfitMarginPercent: '0',
      netProfitMarginPercent: '0',
      profitPerUnit: '0',
      lossPerUnit: '0',
    };
  }

  const totalPurchaseValue = purchase.times(qty);
  const grossSalesValue = selling.times(qty);
  const appliedDiscount = Decimal.min(discount, grossSalesValue);
  const totalSalesValue = grossSalesValue.minus(appliedDiscount);
  const taxAmount = totalSalesValue.times(taxPct).dividedBy(100);
  const totalExpenses = extraExp.plus(taxAmount);
  const totalCost = totalPurchaseValue.plus(totalExpenses);

  const grossProfit = totalSalesValue.minus(totalPurchaseValue);
  const netProfit = totalSalesValue.minus(totalCost);
  const isProfit = netProfit.greaterThanOrEqualTo(0);
  const lossAmount = isProfit ? new Decimal(0) : netProfit.abs();

  const grossMargin = totalSalesValue.greaterThan(0)
    ? grossProfit.dividedBy(totalSalesValue).times(100)
    : new Decimal(0);

  const netMargin = totalSalesValue.greaterThan(0)
    ? netProfit.dividedBy(totalSalesValue).times(100)
    : new Decimal(0);

  const profitPerUnit = isProfit ? netProfit.dividedBy(qty) : new Decimal(0);
  const lossPerUnit = isProfit ? new Decimal(0) : lossAmount.dividedBy(qty);

  return {
    valid: true,
    totalPurchaseValue: fmtDec(totalPurchaseValue, 2),
    grossSalesValue: fmtDec(grossSalesValue, 2),
    discountAmount: fmtDec(appliedDiscount, 2),
    taxAmount: fmtDec(taxAmount, 2),
    totalSalesValue: fmtDec(totalSalesValue, 2),
    totalExpenses: fmtDec(totalExpenses, 2),
    totalCost: fmtDec(totalCost, 2),
    grossProfit: fmtDec(grossProfit, 2),
    netProfit: fmtDec(netProfit, 2),
    isProfit,
    lossAmount: fmtDec(lossAmount, 2),
    grossProfitMarginPercent: fmtDec(grossMargin, 2),
    netProfitMarginPercent: fmtDec(netMargin, 2),
    profitPerUnit: fmtDec(profitPerUnit, 4),
    lossPerUnit: fmtDec(lossPerUnit, 4),
  };
}

/**
 * 3A. Profit Margin Mode: Profit Margin = (Profit / Selling Price) × 100
 */
export function calculateProfitMarginMode(params: {
  costPrice: string;
  sellingPrice: string;
}): ProfitMarginResult {
  const cost = parseDec(params.costPrice);
  const sell = parseDec(params.sellingPrice);

  if (!cost || !sell || cost.isNegative() || sell.lessThanOrEqualTo(0)) {
    return {
      valid: false,
      error: 'Cost price must be >= 0 and Selling price must be > 0.',
      costPrice: '0',
      sellingPrice: '0',
      revenue: '0',
      profitAmount: '0',
      profitMarginPercent: '0',
      markupPercent: '0',
    };
  }

  const profit = sell.minus(cost);
  const marginPct = profit.dividedBy(sell).times(100);
  const markupPct = cost.greaterThan(0)
    ? profit.dividedBy(cost).times(100)
    : new Decimal(0);

  return {
    valid: true,
    costPrice: fmtDec(cost, 2),
    sellingPrice: fmtDec(sell, 2),
    revenue: fmtDec(sell, 2),
    profitAmount: fmtDec(profit, 2),
    profitMarginPercent: fmtDec(marginPct, 2),
    markupPercent: fmtDec(markupPct, 2),
  };
}

/**
 * 3B. Markup Mode: Selling Price = Cost × (1 + Markup% / 100)
 */
export function calculateMarkupMode(params: {
  costPrice: string;
  markupPercent: string;
}): ProfitMarginResult {
  const cost = parseDec(params.costPrice);
  const markup = parseDec(params.markupPercent);

  if (!cost || !markup || cost.lessThanOrEqualTo(0) || markup.isNegative()) {
    return {
      valid: false,
      error: 'Enter a cost price > 0 and non-negative markup %.',
      costPrice: '0',
      sellingPrice: '0',
      revenue: '0',
      profitAmount: '0',
      profitMarginPercent: '0',
      markupPercent: '0',
    };
  }

  const markupAmount = cost.times(markup).dividedBy(100);
  const sellingPrice = cost.plus(markupAmount);
  const marginPct = sellingPrice.greaterThan(0)
    ? markupAmount.dividedBy(sellingPrice).times(100)
    : new Decimal(0);

  return {
    valid: true,
    costPrice: fmtDec(cost, 2),
    sellingPrice: fmtDec(sellingPrice, 2),
    revenue: fmtDec(sellingPrice, 2),
    profitAmount: fmtDec(markupAmount, 2),
    profitMarginPercent: fmtDec(marginPct, 2),
    markupPercent: fmtDec(markup, 2),
  };
}

/**
 * 4. Discount Calculator (Percentage, Fixed Amount, and Successive Discounts)
 */
export function calculateDiscount(params: {
  originalPrice: string;
  mode: 'percentage' | 'fixed' | 'successive';
  discountPercentages: string[]; // For percentage (1st item) or successive (all items)
  fixedDiscountAmount: string;
  additionalFixedDiscount: string;
}): DiscountResult {
  const price = parseDec(params.originalPrice);
  if (!price || price.lessThanOrEqualTo(0)) {
    return {
      valid: false,
      error: 'Enter an original price greater than 0.',
      originalPrice: '0',
      discountAmount: '0',
      finalPrice: '0',
      effectiveDiscountPercent: '0',
      stepBreakdown: [],
    };
  }

  let runningPrice = price;
  const steps: { label: string; discountAmt: string; priceAfter: string }[] = [];

  if (params.mode === 'fixed') {
    const fixedAmt = safeDec(params.fixedDiscountAmount);
    if (fixedAmt.isNegative() || fixedAmt.greaterThan(price)) {
      return {
        valid: false,
        error: 'Fixed discount must be between 0 and the original price.',
        originalPrice: fmtDec(price, 2),
        discountAmount: '0',
        finalPrice: fmtDec(price, 2),
        effectiveDiscountPercent: '0',
        stepBreakdown: [],
      };
    }
    runningPrice = price.minus(fixedAmt);
    steps.push({
      label: 'Fixed Discount',
      discountAmt: fmtDec(fixedAmt, 2),
      priceAfter: fmtDec(runningPrice, 2),
    });
  } else {
    const list =
      params.mode === 'percentage'
        ? [params.discountPercentages[0] || '0']
        : params.discountPercentages;

    for (let idx = 0; idx < list.length; idx++) {
      const pct = safeDec(list[idx]);
      if (pct.isNegative() || pct.greaterThan(100)) {
        return {
          valid: false,
          error: 'Each discount percentage must be between 0% and 100%.',
          originalPrice: fmtDec(price, 2),
          discountAmount: '0',
          finalPrice: fmtDec(price, 2),
          effectiveDiscountPercent: '0',
          stepBreakdown: [],
        };
      }
      if (pct.isZero() && list.length > 1) continue;
      const stepDiscount = runningPrice.times(pct).dividedBy(100);
      runningPrice = runningPrice.minus(stepDiscount);
      steps.push({
        label: `Discount #${idx + 1} (${fmtDec(pct, 2)}%)`,
        discountAmt: fmtDec(stepDiscount, 2),
        priceAfter: fmtDec(runningPrice, 2),
      });
    }
  }

  const extraFixed = safeDec(params.additionalFixedDiscount);
  if (extraFixed.greaterThan(0)) {
    const appliedExtra = Decimal.min(extraFixed, runningPrice);
    runningPrice = runningPrice.minus(appliedExtra);
    steps.push({
      label: 'Additional Fixed Discount',
      discountAmt: fmtDec(appliedExtra, 2),
      priceAfter: fmtDec(runningPrice, 2),
    });
  }

  const totalDiscountAmt = price.minus(runningPrice);
  const effectivePct = totalDiscountAmt.dividedBy(price).times(100);

  return {
    valid: true,
    originalPrice: fmtDec(price, 2),
    discountAmount: fmtDec(totalDiscountAmt, 2),
    finalPrice: fmtDec(runningPrice, 2),
    effectiveDiscountPercent: fmtDec(effectivePct, 2),
    stepBreakdown: steps,
  };
}

/**
 * 5. Commission Calculator
 */
export function calculateCommission(params: {
  model: 'percentage' | 'fixed' | 'hybrid';
  totalSales: string;
  commissionPercent: string;
  fixedCommissionPerSale: string;
  numberOfSales: string;
  bonus: string;
}): CommissionResult {
  const sales = safeDec(params.totalSales);
  const pct = safeDec(params.commissionPercent);
  const fixedPerSale = safeDec(params.fixedCommissionPerSale);
  const count = safeDec(params.numberOfSales);
  const bonus = safeDec(params.bonus);

  if (sales.isNegative() || pct.isNegative() || fixedPerSale.isNegative() || count.isNegative() || bonus.isNegative()) {
    return {
      valid: false,
      error: 'Values must be non-negative.',
      totalSales: '0',
      commissionAmount: '0',
      bonusAmount: '0',
      totalEarnings: '0',
      commissionPerSale: '0',
      effectiveCommissionPercent: '0',
    };
  }

  let baseCommission = new Decimal(0);
  if (params.model === 'percentage') {
    baseCommission = sales.times(pct).dividedBy(100);
  } else if (params.model === 'fixed') {
    baseCommission = fixedPerSale.times(count.greaterThan(0) ? count : new Decimal(1));
  } else {
    baseCommission = sales
      .times(pct)
      .dividedBy(100)
      .plus(fixedPerSale.times(count.greaterThan(0) ? count : new Decimal(1)));
  }

  const totalEarnings = baseCommission.plus(bonus);
  const commissionPerSale = count.greaterThan(0)
    ? totalEarnings.dividedBy(count)
    : totalEarnings;
  const effectivePct = sales.greaterThan(0)
    ? totalEarnings.dividedBy(sales).times(100)
    : new Decimal(0);

  return {
    valid: true,
    totalSales: fmtDec(sales, 2),
    commissionAmount: fmtDec(baseCommission, 2),
    bonusAmount: fmtDec(bonus, 2),
    totalEarnings: fmtDec(totalEarnings, 2),
    commissionPerSale: fmtDec(commissionPerSale, 2),
    effectiveCommissionPercent: fmtDec(effectivePct, 2),
  };
}

function durationToYears(duration: Decimal, unit: DurationUnit): Decimal {
  if (unit === 'months') return duration.dividedBy(12);
  if (unit === 'days') return duration.dividedBy(365);
  return duration;
}

/**
 * 6A. Simple Interest Calculator: SI = P × R × T / 100
 */
export function calculateSimpleInterest(params: {
  principal: string;
  annualRate: string;
  duration: string;
  durationUnit: DurationUnit;
}): InterestResult {
  const P = parseDec(params.principal);
  const R = parseDec(params.annualRate);
  const dur = parseDec(params.duration);

  if (!P || !R || !dur || P.isNegative() || R.isNegative() || dur.lessThanOrEqualTo(0)) {
    return {
      valid: false,
      error: 'Enter valid Principal (>= 0), Rate (>= 0), and Duration (> 0).',
      principal: '0',
      interestEarned: '0',
      totalAmount: '0',
      effectiveRatePercent: '0',
      formulaText: 'SI = (P × R × T) ÷ 100',
    };
  }

  const T = durationToYears(dur, params.durationUnit);
  const interest = P.times(R).times(T).dividedBy(100);
  const total = P.plus(interest);
  const effPct = P.greaterThan(0) ? interest.dividedBy(P).times(100) : new Decimal(0);

  return {
    valid: true,
    principal: fmtDec(P, 2),
    interestEarned: fmtDec(interest, 2),
    totalAmount: fmtDec(total, 2),
    effectiveRatePercent: fmtDec(effPct, 2),
    formulaText: `SI = (${fmtDec(P, 2)} × ${fmtDec(R, 2)}% × ${fmtDec(T, 4)} yrs) = ${fmtDec(interest, 2)}`,
  };
}

/**
 * 6B. Compound Interest Calculator: A = P × (1 + r/n)^(n × t)
 */
export function calculateCompoundInterestExact(params: {
  principal: string;
  annualRate: string;
  frequency: CompoundFrequency;
  duration: string;
  durationUnit: 'years' | 'months';
}): InterestResult {
  const P = parseDec(params.principal);
  const R = parseDec(params.annualRate);
  const dur = parseDec(params.duration);

  if (!P || !R || !dur || P.isNegative() || R.isNegative() || dur.lessThanOrEqualTo(0)) {
    return {
      valid: false,
      error: 'Enter valid Principal (>= 0), Rate (>= 0), and Duration (> 0).',
      principal: '0',
      interestEarned: '0',
      totalAmount: '0',
      effectiveRatePercent: '0',
      formulaText: 'A = P × (1 + r/n)^(n×t)',
    };
  }

  const n = new Decimal(params.frequency);
  const t = durationToYears(dur, params.durationUnit);
  const r = R.dividedBy(100);

  const periodFactor = new Decimal(1).plus(r.dividedBy(n));
  const exponent = n.times(t);
  const amount = P.times(periodFactor.pow(exponent));
  const interest = amount.minus(P);
  const effPct = P.greaterThan(0) ? interest.dividedBy(P).times(100) : new Decimal(0);

  return {
    valid: true,
    principal: fmtDec(P, 2),
    interestEarned: fmtDec(interest, 2),
    totalAmount: fmtDec(amount, 2),
    effectiveRatePercent: fmtDec(effPct, 2),
    formulaText: `A = ${fmtDec(P, 2)} × (1 + ${fmtDec(r, 4)}/${n.toString()})^(${fmtDec(exponent, 2)}) = ${fmtDec(amount, 2)}`,
  };
}

/**
 * 7. Loan EMI Calculator with zero-interest handling and amortization schedule
 */
export function calculateLoanEMI(params: {
  loanAmount: string;
  annualRate: string;
  duration: string;
  durationUnit: 'months' | 'years';
  processingFee: string;
}): LoanEmiResult {
  const P = parseDec(params.loanAmount);
  const R = parseDec(params.annualRate);
  const dur = parseDec(params.duration);
  const fee = safeDec(params.processingFee);

  const totalMonthsRaw =
    dur && params.durationUnit === 'years' ? dur.times(12) : dur;
  const N = totalMonthsRaw ? Math.round(totalMonthsRaw.toNumber()) : 0;

  if (!P || !R || P.lessThanOrEqualTo(0) || R.isNegative() || N <= 0 || fee.isNegative()) {
    return {
      valid: false,
      error: 'Enter loan amount > 0, rate >= 0, duration > 0, and fee >= 0.',
      principal: '0',
      tenureMonths: 0,
      monthlyEmi: '0',
      totalInterest: '0',
      totalRepayment: '0',
      processingFee: '0',
      totalLoanCost: '0',
      principalPercent: '0',
      interestPercent: '0',
      schedule: [],
    };
  }

  let emi: Decimal;
  if (R.isZero()) {
    emi = P.dividedBy(N);
  } else {
    const r = R.dividedBy(1200);
    const factor = new Decimal(1).plus(r).pow(N);
    emi = P.times(r).times(factor).dividedBy(factor.minus(1));
  }

  const schedule: AmortizationRow[] = [];
  let balance = P;
  let totalInterestAcc = new Decimal(0);
  let totalRepaidAcc = new Decimal(0);
  const monthlyRate = R.dividedBy(1200);

  for (let m = 1; m <= N; m++) {
    const interestForMonth = R.isZero()
      ? new Decimal(0)
      : balance.times(monthlyRate);
    let principalForMonth = emi.minus(interestForMonth);
    let installment = emi;

    if (m === N || principalForMonth.greaterThan(balance)) {
      principalForMonth = balance;
      installment = principalForMonth.plus(interestForMonth);
    }

    const closing = balance.minus(principalForMonth);
    totalInterestAcc = totalInterestAcc.plus(interestForMonth);
    totalRepaidAcc = totalRepaidAcc.plus(installment);

    schedule.push({
      month: m,
      openingBalance: fmtDec(balance, 2),
      emi: fmtDec(installment, 2),
      principalPaid: fmtDec(principalForMonth, 2),
      interestPaid: fmtDec(interestForMonth, 2),
      closingBalance: fmtDec(closing.isNegative() ? new Decimal(0) : closing, 2),
    });

    balance = closing;
  }

  const totalLoanCost = totalRepaidAcc.plus(fee);
  const principalPct = totalRepaidAcc.greaterThan(0)
    ? P.dividedBy(totalRepaidAcc).times(100)
    : new Decimal(100);
  const interestPct = new Decimal(100).minus(principalPct);

  return {
    valid: true,
    principal: fmtDec(P, 2),
    tenureMonths: N,
    monthlyEmi: fmtDec(emi, 2),
    totalInterest: fmtDec(totalInterestAcc, 2),
    totalRepayment: fmtDec(totalRepaidAcc, 2),
    processingFee: fmtDec(fee, 2),
    totalLoanCost: fmtDec(totalLoanCost, 2),
    principalPercent: fmtDec(principalPct, 2),
    interestPercent: fmtDec(interestPct, 2),
    schedule,
  };
}

/**
 * 8A. Configurable General Tax Calculator (Inclusive / Exclusive)
 */
export function calculateGeneralTax(params: {
  amount: string;
  taxPercent: string;
  mode: 'exclusive' | 'inclusive';
}): GeneralTaxResult {
  const amt = parseDec(params.amount);
  const rate = parseDec(params.taxPercent);

  if (!amt || !rate || amt.isNegative() || rate.isNegative() || rate.greaterThan(100)) {
    return {
      valid: false,
      error: 'Enter a valid non-negative amount and tax rate (0–100%).',
      taxableBaseAmount: '0',
      taxAmount: '0',
      totalIncludingTax: '0',
      amountExcludingTax: '0',
      appliedRatePercent: '0',
    };
  }

  let baseAmt: Decimal;
  let taxAmt: Decimal;
  let totalIncl: Decimal;

  if (params.mode === 'exclusive') {
    baseAmt = amt;
    taxAmt = amt.times(rate).dividedBy(100);
    totalIncl = baseAmt.plus(taxAmt);
  } else {
    totalIncl = amt;
    const divisor = new Decimal(1).plus(rate.dividedBy(100));
    baseAmt = amt.dividedBy(divisor);
    taxAmt = totalIncl.minus(baseAmt);
  }

  return {
    valid: true,
    taxableBaseAmount: fmtDec(baseAmt, 2),
    taxAmount: fmtDec(taxAmt, 2),
    totalIncludingTax: fmtDec(totalIncl, 2),
    amountExcludingTax: fmtDec(baseAmt, 2),
    appliedRatePercent: fmtDec(rate, 2),
  };
}

/**
 * 8B. Progressive Slab Tax Modeler (using separated user-editable slabs)
 */
export function calculateSlabTax(params: {
  grossIncome: string;
  slabs: TaxSlabItem[];
}): SlabTaxResult {
  const income = parseDec(params.grossIncome);
  if (!income || income.isNegative()) {
    return {
      valid: false,
      error: 'Enter a valid non-negative income.',
      grossIncome: '0',
      totalTax: '0',
      effectiveTaxRatePercent: '0',
      netAfterTax: '0',
      slabBreakdown: [],
    };
  }

  let totalTax = new Decimal(0);
  const breakdown: SlabTaxResult['slabBreakdown'] = [];

  for (const slab of params.slabs) {
    const min = safeDec(slab.minIncome);
    const hasMax = slab.maxIncome.trim() !== '';
    const max = hasMax ? safeDec(slab.maxIncome) : null;
    const rate = safeDec(slab.ratePercent);

    if (income.lessThanOrEqualTo(min)) {
      breakdown.push({
        rangeLabel: hasMax ? `${fmtDec(min, 0)} – ${fmtDec(max!, 0)}` : `Above ${fmtDec(min, 0)}`,
        ratePercent: fmtDec(rate, 2),
        taxableInSlab: '0',
        taxInSlab: '0',
      });
      continue;
    }

    const upperBound = max ? Decimal.min(income, max) : income;
    const taxable = Decimal.max(new Decimal(0), upperBound.minus(min));
    const tax = taxable.times(rate).dividedBy(100);
    totalTax = totalTax.plus(tax);

    breakdown.push({
      rangeLabel: hasMax ? `${fmtDec(min, 0)} – ${fmtDec(max!, 0)}` : `Above ${fmtDec(min, 0)}`,
      ratePercent: fmtDec(rate, 2),
      taxableInSlab: fmtDec(taxable, 2),
      taxInSlab: fmtDec(tax, 2),
    });
  }

  const effRate = income.greaterThan(0)
    ? totalTax.dividedBy(income).times(100)
    : new Decimal(0);

  return {
    valid: true,
    grossIncome: fmtDec(income, 2),
    totalTax: fmtDec(totalTax, 2),
    effectiveTaxRatePercent: fmtDec(effRate, 2),
    netAfterTax: fmtDec(income.minus(totalTax), 2),
    slabBreakdown: breakdown,
  };
}

/**
 * 9. Break-even Calculator
 */
export function calculateBreakEven(params: {
  fixedCosts: string;
  variableCostPerUnit: string;
  sellingPricePerUnit: string;
  targetSalesUnits: string;
}): BreakEvenResult {
  const fixed = parseDec(params.fixedCosts);
  const variable = parseDec(params.variableCostPerUnit);
  const selling = parseDec(params.sellingPricePerUnit);
  const targetUnits = safeDec(params.targetSalesUnits);

  if (!fixed || !variable || !selling || fixed.isNegative() || variable.isNegative() || selling.isNegative() || targetUnits.isNegative()) {
    return {
      valid: false,
      error: 'Enter valid non-negative costs, selling price, and target volume.',
      contributionPerUnit: '0',
      contributionMarginPercent: '0',
      breakEvenUnits: '0',
      breakEvenRevenue: '0',
      expectedProfitAtTarget: '0',
      marginOfSafetyUnits: '0',
      marginOfSafetyPercent: '0',
    };
  }

  const contribution = selling.minus(variable);
  if (contribution.lessThanOrEqualTo(0)) {
    return {
      valid: false,
      error: 'Selling price per unit must exceed variable cost per unit to achieve break-even.',
      contributionPerUnit: fmtDec(contribution, 2),
      contributionMarginPercent: '0',
      breakEvenUnits: 'N/A',
      breakEvenRevenue: 'N/A',
      expectedProfitAtTarget: fmtDec(contribution.times(targetUnits).minus(fixed), 2),
      marginOfSafetyUnits: '0',
      marginOfSafetyPercent: '0',
    };
  }

  const contribMargin = selling.greaterThan(0)
    ? contribution.dividedBy(selling).times(100)
    : new Decimal(0);
  const beUnits = fixed.dividedBy(contribution);
  const beRevenue = beUnits.times(selling);
  const targetProfit = contribution.times(targetUnits).minus(fixed);
  const mosUnits = targetUnits.minus(beUnits);
  const mosPct = targetUnits.greaterThan(0)
    ? mosUnits.dividedBy(targetUnits).times(100)
    : new Decimal(0);

  return {
    valid: true,
    contributionPerUnit: fmtDec(contribution, 2),
    contributionMarginPercent: fmtDec(contribMargin, 2),
    breakEvenUnits: fmtDec(beUnits, 2),
    breakEvenRevenue: fmtDec(beRevenue, 2),
    expectedProfitAtTarget: fmtDec(targetProfit, 2),
    marginOfSafetyUnits: fmtDec(mosUnits, 2),
    marginOfSafetyPercent: fmtDec(mosPct, 2),
  };
}

/**
 * 10. Business Financial Calculators
 */
export function calculateBusinessRevenue(unitPrice: string, quantity: string): string {
  return fmtDec(safeDec(unitPrice).times(safeDec(quantity)), 2);
}

export function calculateBusinessExpensesTotal(entries: BusinessExpenseEntry[]): string {
  const sum = entries.reduce(
    (acc, item) => acc.plus(safeDec(item.amount)),
    new Decimal(0)
  );
  return fmtDec(sum, 2);
}

export function calculateCashFlow(
  opening: string,
  inflow: string,
  outflow: string
): { netCashFlow: string; closingBalance: string } {
  const op = safeDec(opening);
  const inf = safeDec(inflow);
  const out = safeDec(outflow);
  const net = inf.minus(out);
  return {
    netCashFlow: fmtDec(net, 2),
    closingBalance: fmtDec(op.plus(net), 2),
  };
}

export function calculateROI(
  initialInvestment: string,
  netReturn: string
): { valid: boolean; roiPercent: string; totalValue: string; error?: string } {
  const inv = parseDec(initialInvestment);
  const ret = parseDec(netReturn);
  if (!inv || !ret || inv.lessThanOrEqualTo(0)) {
    return {
      valid: false,
      roiPercent: '0',
      totalValue: '0',
      error: 'Initial investment must be greater than 0.',
    };
  }
  const roi = ret.dividedBy(inv).times(100);
  return {
    valid: true,
    roiPercent: fmtDec(roi, 2),
    totalValue: fmtDec(inv.plus(ret), 2),
  };
}

export function calculateWorkingCapitalAndRatio(
  currentAssets: string,
  currentLiabilities: string
): {
  workingCapital: string;
  currentRatio: string | null;
  error?: string;
} {
  const assets = safeDec(currentAssets);
  const liabilities = safeDec(currentLiabilities);
  const wc = assets.minus(liabilities);

  if (liabilities.lessThanOrEqualTo(0)) {
    return {
      workingCapital: fmtDec(wc, 2),
      currentRatio: null,
      error: 'Current liabilities must be > 0 to compute Current Ratio.',
    };
  }

  return {
    workingCapital: fmtDec(wc, 2),
    currentRatio: fmtDec(assets.dividedBy(liabilities), 2),
  };
}
