import Decimal from 'decimal.js';
import { QUANTITY_UNITS } from '../trade/tradeCalculations';
import type { QuantityUnit } from '../trade/tradeTypes';
import type {
  ComputedCategorySummary,
  ComputedProductLine,
  CostingCurrencyChoice,
  CostingExpenseItem,
  ExportCostingResult,
  ExportCostingSheetInput,
} from './exportCostingTypes';

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

function toDec(val: string | undefined): Decimal {
  if (!val) return new Decimal(0);
  const trimmed = val.trim();
  if (!trimmed || !/^(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) {
    return new Decimal(0);
  }
  try {
    const d = new Decimal(trimmed);
    return d.isFinite() && !d.isNegative() ? d : new Decimal(0);
  } catch {
    return new Decimal(0);
  }
}

function fmt(val: Decimal, decimals = 4): string {
  if (!val.isFinite()) return '0';
  if (val.isZero()) return '0';
  const str = val.toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP).toFixed();
  if (!str.includes('.')) return str;
  return str.replace(/\.?0+$/, '') || '0';
}

function unitWeightFactor(unit: QuantityUnit): Decimal | null {
  const found = QUANTITY_UNITS.find((u) => u.value === unit);
  return found?.toKgFactor ? new Decimal(found.toKgFactor) : null;
}

function convertToBaseAndInvoice(
  amountStr: string,
  choice: CostingCurrencyChoice,
  baseCurrency: string,
  invoiceCurrency: string,
  rateInvoiceToBase: Decimal
): { orig: Decimal; origCode: string; base: Decimal; invoice: Decimal } {
  const orig = toDec(amountStr);
  const sameCurrency = baseCurrency.toUpperCase() === invoiceCurrency.toUpperCase();

  if (sameCurrency) {
    return {
      orig,
      origCode: baseCurrency.toUpperCase(),
      base: orig,
      invoice: orig,
    };
  }

  if (choice === 'INVOICE') {
    const base = orig.times(rateInvoiceToBase);
    return {
      orig,
      origCode: invoiceCurrency.toUpperCase(),
      base,
      invoice: orig,
    };
  }

  const invoice = rateInvoiceToBase.greaterThan(0)
    ? orig.dividedBy(rateInvoiceToBase)
    : new Decimal(0);

  return {
    orig,
    origCode: baseCurrency.toUpperCase(),
    base: orig,
    invoice,
  };
}

/**
 * Pure Decimal.js export costing engine.
 * Calculates multi-product purchase values, all 7 expense categories,
 * unit/KG/package costs, and 3 mathematically exact pricing methods.
 */
export function calculateExportCostingSheet(
  input: ExportCostingSheetInput,
  liveRateInvoiceToBase: string | null
): ExportCostingResult {
  const { header, products, expenses, pricing } = input;
  const baseCurr = header.baseCurrency.toUpperCase() || 'INR';
  const invoiceCurr = header.invoiceCurrency.toUpperCase() || 'USD';
  const sameCurrency = baseCurr === invoiceCurr;

  const validationErrors: string[] = [];

  // Resolve effective exchange rate: 1 Invoice Currency = X Base Currency
  let effectiveRateStr: string | null = null;
  if (sameCurrency) {
    effectiveRateStr = '1';
  } else if (header.rateMode === 'automatic') {
    const liveDec = toDec(liveRateInvoiceToBase || undefined);
    effectiveRateStr = liveDec.greaterThan(0) ? liveDec.toString() : null;
    if (!effectiveRateStr) {
      validationErrors.push(
        `Live reference rate for ${invoiceCurr} → ${baseCurr} is unavailable. Switch to Manual Bank/TT or Custom mode to enter a rate.`
      );
    }
  } else {
    const manualDec = toDec(header.manualRate);
    effectiveRateStr = manualDec.greaterThan(0) ? manualDec.toString() : null;
    if (!effectiveRateStr) {
      validationErrors.push(
        `Enter a valid exchange rate for 1 ${invoiceCurr} in ${baseCurr}.`
      );
    }
  }

  const rateDec = effectiveRateStr ? new Decimal(effectiveRateStr) : new Decimal(0);

  // Compute multi-product line totals
  let productsQtySum = new Decimal(0);
  let productsWeightKgSum = new Decimal(0);
  let productsPurchaseSumBase = new Decimal(0);

  const productsLines: ComputedProductLine[] = products.map((line) => {
    const qty = toDec(line.quantity);
    const unitPriceBase = toDec(line.purchasePricePerUnit);
    const totalBase = qty.times(unitPriceBase);
    const totalInvoice = rateDec.greaterThan(0)
      ? totalBase.dividedBy(rateDec)
      : new Decimal(0);

    const factor = unitWeightFactor(line.unit);
    const lineWeightKg = factor ? qty.times(factor) : null;

    productsQtySum = productsQtySum.plus(qty);
    if (lineWeightKg) {
      productsWeightKgSum = productsWeightKgSum.plus(lineWeightKg);
    }
    productsPurchaseSumBase = productsPurchaseSumBase.plus(totalBase);

    return {
      ...line,
      totalPurchaseValueBase: fmt(totalBase, 2),
      totalPurchaseValueInvoice: fmt(totalInvoice, 4),
      lineWeightKg: lineWeightKg ? fmt(lineWeightKg, 4) : null,
    };
  });

  // Resolve Total Quantity, Packages, Net Weight, Gross Weight
  const headerQty = toDec(header.quantity);
  const totalQuantity = headerQty.greaterThan(0) ? headerQty : productsQtySum;

  const numPackages = toDec(header.numberOfPackages);
  const pkgWeight = toDec(header.packageWeightKg);

  const headerUnitFactor = unitWeightFactor(header.unit);
  let derivedNetKg = new Decimal(0);
  if (toDec(header.netWeightKgOverride).greaterThan(0)) {
    derivedNetKg = toDec(header.netWeightKgOverride);
  } else if (headerQty.greaterThan(0) && headerUnitFactor) {
    derivedNetKg = headerQty.times(headerUnitFactor);
  } else if (productsWeightKgSum.greaterThan(0)) {
    derivedNetKg = productsWeightKgSum;
  } else if (numPackages.greaterThan(0) && pkgWeight.greaterThan(0)) {
    derivedNetKg = numPackages.times(pkgWeight);
  }

  let derivedGrossKg = new Decimal(0);
  if (toDec(header.grossWeightKgOverride).greaterThan(0)) {
    derivedGrossKg = toDec(header.grossWeightKgOverride);
  } else if (numPackages.greaterThan(0) && pkgWeight.greaterThan(0)) {
    derivedGrossKg = numPackages.times(pkgWeight);
  } else {
    derivedGrossKg = derivedNetKg;
  }

  // Helper to evaluate a standard expense category
  const evaluateCategory = (
    key: ComputedCategorySummary['key'],
    title: string,
    items: CostingExpenseItem[],
    extraProductPurchaseBase?: Decimal
  ): { summary: ComputedCategorySummary; totalBase: Decimal } => {
    let catBase = new Decimal(0);
    let catInvoice = new Decimal(0);

    const mappedItems = items.map((item) => {
      // If this is the primary product_purchase item and user has product lines with purchase totals
      let effectiveAmountStr = item.amount;
      let effectiveChoice = item.currency;
      let label = item.label;

      if (
        item.key === 'product_purchase' &&
        extraProductPurchaseBase &&
        extraProductPurchaseBase.greaterThan(0) &&
        toDec(item.amount).isZero()
      ) {
        effectiveAmountStr = extraProductPurchaseBase.toString();
        effectiveChoice = 'BASE';
        label = `${item.label} (from product lines)`;
      }

      const conv = convertToBaseAndInvoice(
        effectiveAmountStr,
        effectiveChoice,
        baseCurr,
        invoiceCurr,
        rateDec
      );
      catBase = catBase.plus(conv.base);
      catInvoice = catInvoice.plus(conv.invoice);

      return {
        label,
        originalAmount: fmt(conv.orig, 2),
        originalCurrency: conv.origCode,
        amountBase: fmt(conv.base, 2),
        amountInvoice: fmt(conv.invoice, 4),
      };
    });

    return {
      summary: {
        key,
        title,
        totalBase: fmt(catBase, 2),
        totalInvoice: fmt(catInvoice, 4),
        items: mappedItems,
      },
      totalBase: catBase,
    };
  };

  const catA = evaluateCategory(
    'purchase',
    'A. Product Purchase Cost',
    expenses.purchase,
    productsPurchaseSumBase
  );
  const catB = evaluateCategory('packaging', 'B. Packaging Cost', expenses.packaging);
  const catC = evaluateCategory(
    'domesticLogistics',
    'C. Domestic Logistics',
    expenses.domesticLogistics
  );
  const catD = evaluateCategory(
    'documentation',
    'D. Export Documentation',
    expenses.documentation
  );
  const catE = evaluateCategory(
    'internationalLogistics',
    'E. International Logistics',
    expenses.internationalLogistics
  );
  const catF = evaluateCategory(
    'financial',
    'F. Financial Expenses',
    expenses.financial
  );

  // Category G: Custom Other Expenses
  let catGBase = new Decimal(0);
  let catGInvoice = new Decimal(0);
  const customItems = expenses.customExpenses.map((c) => {
    const conv = convertToBaseAndInvoice(
      c.amount,
      c.currency,
      baseCurr,
      invoiceCurr,
      rateDec
    );
    catGBase = catGBase.plus(conv.base);
    catGInvoice = catGInvoice.plus(conv.invoice);
    return {
      label: c.name.trim() || 'Custom Expense',
      originalAmount: fmt(conv.orig, 2),
      originalCurrency: conv.origCode,
      amountBase: fmt(conv.base, 2),
      amountInvoice: fmt(conv.invoice, 4),
      notes: c.notes,
    };
  });

  const catGSummary: ComputedCategorySummary = {
    key: 'customExpenses',
    title: 'G. Other Expenses',
    totalBase: fmt(catGBase, 2),
    totalInvoice: fmt(catGInvoice, 4),
    items: customItems,
  };

  const totalPurchaseBase = catA.totalBase;
  const totalPackagingBase = catB.totalBase;
  const totalDomesticBase = catC.totalBase;
  const totalDocsBase = catD.totalBase;
  const totalIntlBase = catE.totalBase;
  const totalFinBase = catF.totalBase;
  const totalOtherBase = catGBase;

  const totalExportExpensesBase = totalPackagingBase
    .plus(totalDomesticBase)
    .plus(totalDocsBase)
    .plus(totalIntlBase)
    .plus(totalFinBase)
    .plus(totalOtherBase);

  const totalExportCostBase = totalPurchaseBase.plus(totalExportExpensesBase);
  const totalExportCostInvoice = rateDec.greaterThan(0)
    ? totalExportCostBase.dividedBy(rateDec)
    : new Decimal(0);

  // Unit costs
  const costPerKgBase = derivedNetKg.greaterThan(0)
    ? totalExportCostBase.dividedBy(derivedNetKg)
    : null;
  const costPerKgInvoice =
    costPerKgBase && rateDec.greaterThan(0)
      ? costPerKgBase.dividedBy(rateDec)
      : null;

  const costPerPackageBase = numPackages.greaterThan(0)
    ? totalExportCostBase.dividedBy(numPackages)
    : null;
  const costPerPackageInvoice =
    costPerPackageBase && rateDec.greaterThan(0)
      ? costPerPackageBase.dividedBy(rateDec)
      : null;

  const costPerUnitBase = totalQuantity.greaterThan(0)
    ? totalExportCostBase.dividedBy(totalQuantity)
    : null;
  const costPerUnitInvoice =
    costPerUnitBase && rateDec.greaterThan(0)
      ? costPerUnitBase.dividedBy(rateDec)
      : null;

  // Selling Price & Profit Calculations (3 Methods)
  let totalSellingBase = new Decimal(0);

  if (pricing.method === 'fixed_price') {
    const conv = convertToBaseAndInvoice(
      pricing.fixedPriceValue,
      pricing.fixedPriceCurrency,
      baseCurr,
      invoiceCurr,
      rateDec
    );
    if (pricing.fixedPriceBasis === 'per_kg') {
      totalSellingBase = derivedNetKg.greaterThan(0)
        ? conv.base.times(derivedNetKg)
        : new Decimal(0);
    } else {
      totalSellingBase = totalQuantity.greaterThan(0)
        ? conv.base.times(totalQuantity)
        : new Decimal(0);
    }
  } else if (pricing.method === 'target_margin') {
    const marginPct = toDec(pricing.targetMarginPercent);
    if (marginPct.greaterThanOrEqualTo(100)) {
      validationErrors.push(
        'Target Profit Margin % must be strictly less than 100%.'
      );
      totalSellingBase = new Decimal(0);
    } else {
      // Exact Margin Formula: Revenue = Cost / (1 - Margin/100)
      const divisor = new Decimal(1).minus(marginPct.dividedBy(100));
      totalSellingBase = divisor.greaterThan(0)
        ? totalExportCostBase.dividedBy(divisor)
        : totalExportCostBase;
    }
  } else {
    // Method 3: Target Profit Amount -> Revenue = Cost + Target Net Profit
    const convProfit = convertToBaseAndInvoice(
      pricing.targetProfitAmount,
      pricing.targetProfitCurrency,
      baseCurr,
      invoiceCurr,
      rateDec
    );
    totalSellingBase = totalExportCostBase.plus(convProfit.base);
  }

  const totalSellingInvoice = rateDec.greaterThan(0)
    ? totalSellingBase.dividedBy(rateDec)
    : new Decimal(0);

  const grossProfitBase = totalSellingBase.minus(totalPurchaseBase);
  const grossProfitInvoice = rateDec.greaterThan(0)
    ? grossProfitBase.dividedBy(rateDec)
    : new Decimal(0);

  const netProfitBase = totalSellingBase.minus(totalExportCostBase);
  const netProfitInvoice = rateDec.greaterThan(0)
    ? netProfitBase.dividedBy(rateDec)
    : new Decimal(0);

  const profitPerKgBase = derivedNetKg.greaterThan(0)
    ? netProfitBase.dividedBy(derivedNetKg)
    : null;
  const profitPerKgInvoice =
    profitPerKgBase && rateDec.greaterThan(0)
      ? profitPerKgBase.dividedBy(rateDec)
      : null;

  const profitMarginPercent = totalSellingBase.greaterThan(0)
    ? netProfitBase.dividedBy(totalSellingBase).times(100)
    : new Decimal(0);

  const roiPercent = totalExportCostBase.greaterThan(0)
    ? netProfitBase.dividedBy(totalExportCostBase).times(100)
    : new Decimal(0);

  const sellingPerUnitBase = totalQuantity.greaterThan(0)
    ? totalSellingBase.dividedBy(totalQuantity)
    : null;
  const sellingPerUnitInvoice =
    sellingPerUnitBase && rateDec.greaterThan(0)
      ? sellingPerUnitBase.dividedBy(rateDec)
      : null;

  const sellingPerKgBase = derivedNetKg.greaterThan(0)
    ? totalSellingBase.dividedBy(derivedNetKg)
    : null;
  const sellingPerKgInvoice =
    sellingPerKgBase && rateDec.greaterThan(0)
      ? sellingPerKgBase.dividedBy(rateDec)
      : null;

  const sellingPerPackageBase = numPackages.greaterThan(0)
    ? totalSellingBase.dividedBy(numPackages)
    : null;
  const sellingPerPackageInvoice =
    sellingPerPackageBase && rateDec.greaterThan(0)
      ? sellingPerPackageBase.dividedBy(rateDec)
      : null;

  return {
    valid: validationErrors.length === 0,
    validationErrors,
    exchangeRateUsed: effectiveRateStr,
    totalQuantity: fmt(totalQuantity, 4),
    totalNetWeightKg: fmt(derivedNetKg, 4),
    totalGrossWeightKg: fmt(derivedGrossKg, 4),
    numberOfPackages: fmt(numPackages, 0),
    productsPurchaseTotalBase: fmt(productsPurchaseSumBase, 2),
    productsLines,

    totalProductPurchaseCostBase: fmt(totalPurchaseBase, 2),
    totalPackagingCostBase: fmt(totalPackagingBase, 2),
    totalDomesticLogisticsBase: fmt(totalDomesticBase, 2),
    totalDocumentationChargesBase: fmt(totalDocsBase, 2),
    totalInternationalLogisticsBase: fmt(totalIntlBase, 2),
    totalFinancialExpensesBase: fmt(totalFinBase, 2),
    totalOtherExpensesBase: fmt(totalOtherBase, 2),
    totalExportExpensesBase: fmt(totalExportExpensesBase, 2),
    totalExportCostBase: fmt(totalExportCostBase, 2),
    totalExportCostInvoice: fmt(totalExportCostInvoice, 4),

    costPerKgBase: costPerKgBase ? fmt(costPerKgBase, 4) : null,
    costPerKgInvoice: costPerKgInvoice ? fmt(costPerKgInvoice, 4) : null,
    costPerPackageBase: costPerPackageBase ? fmt(costPerPackageBase, 4) : null,
    costPerPackageInvoice: costPerPackageInvoice
      ? fmt(costPerPackageInvoice, 4)
      : null,
    costPerUnitBase: costPerUnitBase ? fmt(costPerUnitBase, 4) : null,
    costPerUnitInvoice: costPerUnitInvoice ? fmt(costPerUnitInvoice, 4) : null,

    totalSellingValueBase: fmt(totalSellingBase, 2),
    totalSellingValueInvoice: fmt(totalSellingInvoice, 4),
    sellingPricePerUnitBase: sellingPerUnitBase
      ? fmt(sellingPerUnitBase, 4)
      : null,
    sellingPricePerUnitInvoice: sellingPerUnitInvoice
      ? fmt(sellingPerUnitInvoice, 4)
      : null,
    sellingPricePerKgBase: sellingPerKgBase ? fmt(sellingPerKgBase, 4) : null,
    sellingPricePerKgInvoice: sellingPerKgInvoice
      ? fmt(sellingPerKgInvoice, 4)
      : null,
    sellingPricePerPackageBase: sellingPerPackageBase
      ? fmt(sellingPerPackageBase, 4)
      : null,
    sellingPricePerPackageInvoice: sellingPerPackageInvoice
      ? fmt(sellingPerPackageInvoice, 4)
      : null,
    grossProfitBase: fmt(grossProfitBase, 2),
    grossProfitInvoice: fmt(grossProfitInvoice, 4),
    netProfitBase: fmt(netProfitBase, 2),
    netProfitInvoice: fmt(netProfitInvoice, 4),
    profitPerKgBase: profitPerKgBase ? fmt(profitPerKgBase, 4) : null,
    profitPerKgInvoice: profitPerKgInvoice ? fmt(profitPerKgInvoice, 4) : null,
    profitMarginPercent: fmt(profitMarginPercent, 2),
    roiPercent: fmt(roiPercent, 2),
    breakEvenTotalBase: fmt(totalExportCostBase, 2),
    breakEvenTotalInvoice: fmt(totalExportCostInvoice, 4),
    breakEvenPerKgBase: costPerKgBase ? fmt(costPerKgBase, 4) : null,
    breakEvenPerUnitBase: costPerUnitBase ? fmt(costPerUnitBase, 4) : null,

    categorySummaries: [
      catA.summary,
      catB.summary,
      catC.summary,
      catD.summary,
      catE.summary,
      catF.summary,
      catGSummary,
    ],
  };
}
