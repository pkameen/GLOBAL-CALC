import Decimal from 'decimal.js';
import {
  formatNumberWithSettings,
  settingsService,
} from '../settings/settingsService';
import type {
  ExpenseBreakdownItem,
  MonetaryExpenseField,
  PricingInputMode,
  QuantityUnit,
  TradeCalculationInput,
  TradeCalculationOutput,
} from './tradeTypes';

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

export const QUANTITY_UNITS: { value: QuantityUnit; label: string; toKgFactor?: string }[] = [
  { value: 'KG', label: 'Kilogram (KG)', toKgFactor: '1' },
  { value: 'Gram', label: 'Gram (g)', toKgFactor: '0.001' },
  { value: 'Metric Ton', label: 'Metric Ton (MT)', toKgFactor: '1000' },
  { value: 'Piece', label: 'Piece (Pcs)' },
  { value: 'Box', label: 'Box' },
  { value: 'Bag', label: 'Bag' },
  { value: 'Carton', label: 'Carton' },
];

export function sanitizeTradeDecimal(raw: string): string {
  const cleaned = raw.replace(/,/g, '').replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');
  if (dot === -1) return cleaned;
  return cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '');
}

function toSafeDecimal(value: string | undefined): Decimal {
  if (!value) return new Decimal(0);
  const trimmed = value.trim();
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

function formatPlain(val: Decimal, decimals = 4): string {
  if (!val.isFinite()) return '0';
  if (val.isZero()) return '0';
  const rounded = val.toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP);
  const str = rounded.toFixed();
  if (!str.includes('.')) return str;
  return str.replace(/\.?0+$/, '') || '0';
}

export function formatTradeAmount(valueStr: string, _currencyCode: string): string {
  const settings = settingsService.getSettings();
  try {
    return formatNumberWithSettings(
      valueStr || '0',
      settings,
      settings.numbers.decimalPlaces
    );
  } catch {
    return '0.00';
  }
}

/**
 * Converts a monetary field (entered in either INR or Transaction Currency) into both TXN and INR.
 */
function convertField(
  field: MonetaryExpenseField,
  txnCurrency: string,
  rateTxnToInr: Decimal
): { orig: Decimal; txn: Decimal; inr: Decimal; origCode: string } {
  const orig = toSafeDecimal(field.amount);
  const isInrTxn = txnCurrency.toUpperCase() === 'INR';

  if (isInrTxn) {
    return { orig, txn: orig, inr: orig, origCode: 'INR' };
  }

  if (field.currency === 'INR') {
    const txn = rateTxnToInr.greaterThan(0)
      ? orig.dividedBy(rateTxnToInr)
      : new Decimal(0);
    return { orig, txn, inr: orig, origCode: 'INR' };
  }

  const inr = orig.times(rateTxnToInr);
  return { orig, txn: orig, inr, origCode: txnCurrency.toUpperCase() };
}

function computeTotalWeightKg(
  qty: Decimal,
  unit: QuantityUnit,
  weightPerUnitKgStr: string
): Decimal | null {
  if (qty.lessThanOrEqualTo(0)) return null;
  const unitMeta = QUANTITY_UNITS.find((u) => u.value === unit);
  if (unitMeta?.toKgFactor) {
    return qty.times(new Decimal(unitMeta.toKgFactor));
  }
  const perUnitKg = toSafeDecimal(weightPerUnitKgStr);
  if (perUnitKg.greaterThan(0)) {
    return qty.times(perUnitKg);
  }
  return null;
}

function resolveRevenueInTxn(
  mode: PricingInputMode,
  priceValueStr: string,
  priceCurrency: 'INR' | 'TXN',
  qty: Decimal,
  txnCurrency: string,
  rateTxnToInr: Decimal
): Decimal {
  const rawPrice = toSafeDecimal(priceValueStr);
  const totalInEnteredCurrency =
    mode === 'per_unit' ? rawPrice.times(qty) : rawPrice;

  if (txnCurrency.toUpperCase() === 'INR' || priceCurrency === 'TXN') {
    return totalInEnteredCurrency;
  }

  return rateTxnToInr.greaterThan(0)
    ? totalInEnteredCurrency.dividedBy(rateTxnToInr)
    : new Decimal(0);
}

/**
 * Performs all Export or Import trade financial calculations using Decimal.js.
 */
export function calculateTradeFinancials(
  input: TradeCalculationInput,
  liveRateTxnToInr: string | null
): TradeCalculationOutput {
  const txnCurrency = input.info.currency.toUpperCase() || 'USD';
  const isInrTxn = txnCurrency === 'INR';

  // Determine effective exchange rate (1 TXN = X INR)
  let effectiveRateStr: string | null = null;
  if (isInrTxn) {
    effectiveRateStr = '1';
  } else if (input.info.rateMode === 'manual') {
    const manualDec = toSafeDecimal(input.info.manualExchangeRate);
    effectiveRateStr = manualDec.greaterThan(0) ? manualDec.toString() : null;
  } else {
    const liveDec = toSafeDecimal(liveRateTxnToInr || undefined);
    effectiveRateStr = liveDec.greaterThan(0) ? liveDec.toString() : null;
  }

  const rateDec = effectiveRateStr ? new Decimal(effectiveRateStr) : new Decimal(0);
  const qty = toSafeDecimal(input.info.quantity);
  const totalWeightKg = computeTotalWeightKg(
    qty,
    input.info.unit,
    input.info.weightPerUnitKg
  );

  const hasValidRate = isInrTxn || rateDec.greaterThan(0);
  let validationMessage: string | undefined;
  if (!hasValidRate) {
    validationMessage =
      input.info.rateMode === 'manual'
        ? `Enter a valid manual exchange rate for 1 ${txnCurrency} in INR.`
        : `Live reference rate for ${txnCurrency} → INR is unavailable. Switch to Manual Mode or retry fetching rates.`;
  } else if (qty.lessThanOrEqualTo(0)) {
    validationMessage = 'Enter a quantity greater than 0 for per-unit and per-KG metrics.';
  }

  const breakdown: ExpenseBreakdownItem[] = [];
  const pushItem = (
    key: string,
    label: string,
    conv: { orig: Decimal; txn: Decimal; inr: Decimal; origCode: string }
  ) => {
    breakdown.push({
      key,
      label,
      originalAmount: formatPlain(conv.orig, 2),
      originalCurrency: conv.origCode,
      amountInTxn: formatPlain(conv.txn, 4),
      amountInInr: formatPlain(conv.inr, 2),
    });
  };

  if (input.tradeType === 'export') {
    const ec = input.exportCosts;
    const purchase = convertField(ec.purchaseCost, txnCurrency, rateDec);
    const packaging = convertField(ec.packagingCost, txnCurrency, rateDec);
    const labour = convertField(ec.labourCost, txnCurrency, rateDec);
    const transport = convertField(ec.transportationCost, txnCurrency, rateDec);
    const loading = convertField(ec.loadingUnloadingCost, txnCurrency, rateDec);
    const docs = convertField(ec.documentationCharges, txnCurrency, rateDec);
    const customs = convertField(ec.customsClearanceCharges, txnCurrency, rateDec);
    const freight = convertField(ec.freightCharges, txnCurrency, rateDec);
    const insurance = convertField(ec.insuranceCharges, txnCurrency, rateDec);
    const other = convertField(ec.otherExpenses, txnCurrency, rateDec);
    const bank = convertField(ec.bankCharges, txnCurrency, rateDec);

    pushItem('purchaseCost', 'Product Purchase Cost', purchase);
    pushItem('packagingCost', 'Packaging Cost', packaging);
    pushItem('labourCost', 'Labour Cost', labour);
    pushItem('transportationCost', 'Transportation Cost', transport);
    pushItem('loadingUnloadingCost', 'Loading & Unloading', loading);
    pushItem('documentationCharges', 'Documentation Charges', docs);
    pushItem('customsClearanceCharges', 'Customs / Clearance Charges', customs);
    pushItem('freightCharges', 'Freight Charges', freight);
    pushItem('insuranceCharges', 'Insurance Charges', insurance);
    pushItem('otherExpenses', 'Other Expenses', other);
    pushItem('bankCharges', 'Bank Charges', bank);

    const totalPurchaseTxn = purchase.txn;
    const totalPackagingTxn = packaging.txn;
    const totalLogisticsTxn = transport.txn
      .plus(loading.txn)
      .plus(freight.txn)
      .plus(insurance.txn);

    const totalExportExpensesTxn = packaging.txn
      .plus(labour.txn)
      .plus(totalLogisticsTxn)
      .plus(docs.txn)
      .plus(customs.txn)
      .plus(other.txn)
      .plus(bank.txn);

    const totalExportCostTxn = totalPurchaseTxn.plus(totalExportExpensesTxn);
    const totalCostInr = totalExportCostTxn.times(rateDec);

    const totalRevenueTxn = resolveRevenueInTxn(
      ec.sellingPriceMode,
      ec.sellingPriceValue,
      ec.sellingPriceCurrency,
      qty,
      txnCurrency,
      rateDec
    );
    const totalRevenueInr = totalRevenueTxn.times(rateDec);

    const grossProfitTxn = totalRevenueTxn.minus(totalPurchaseTxn).minus(totalPackagingTxn);
    const netProfitTxn = totalRevenueTxn.minus(totalExportCostTxn);
    const netProfitInr = netProfitTxn.times(rateDec);

    const profitMargin = totalRevenueTxn.greaterThan(0)
      ? netProfitTxn.dividedBy(totalRevenueTxn).times(100)
      : new Decimal(0);

    const roi = totalExportCostTxn.greaterThan(0)
      ? netProfitTxn.dividedBy(totalExportCostTxn).times(100)
      : new Decimal(0);

    const costPerUnitTxn = qty.greaterThan(0)
      ? totalExportCostTxn.dividedBy(qty)
      : new Decimal(0);
    const costPerUnitInr = costPerUnitTxn.times(rateDec);

    const profitPerUnitTxn = qty.greaterThan(0)
      ? netProfitTxn.dividedBy(qty)
      : new Decimal(0);

    const sellingPerUnitTxn = qty.greaterThan(0)
      ? totalRevenueTxn.dividedBy(qty)
      : new Decimal(0);

    const costPerKgTxn =
      totalWeightKg && totalWeightKg.greaterThan(0)
        ? totalExportCostTxn.dividedBy(totalWeightKg)
        : null;
    const costPerKgInr = costPerKgTxn ? costPerKgTxn.times(rateDec) : null;

    const sellingPerKgTxn =
      totalWeightKg && totalWeightKg.greaterThan(0)
        ? totalRevenueTxn.dividedBy(totalWeightKg)
        : null;

    const breakEvenPerUnitTxn = costPerUnitTxn;
    const breakEvenPerKgTxn = costPerKgTxn;

    return {
      valid: hasValidRate,
      validationMessage,
      exchangeRateUsed: effectiveRateStr,
      totalWeightKg: totalWeightKg ? formatPlain(totalWeightKg, 4) : null,
      quantityNum: formatPlain(qty, 4),

      totalPurchaseCostTxn: formatPlain(totalPurchaseTxn, 4),
      totalPackagingCostTxn: formatPlain(totalPackagingTxn, 4),
      totalLogisticsCostTxn: formatPlain(totalLogisticsTxn, 4),
      totalExportExpensesTxn: formatPlain(totalExportExpensesTxn, 4),
      totalExportCostTxn: formatPlain(totalExportCostTxn, 4),

      totalCifValueTxn: '0',
      customsDutyAmountTxn: '0',
      totalImportExpensesTxn: '0',
      landedCostTxn: '0',
      totalCostInInr: formatPlain(totalCostInr, 2),

      totalInvestmentTxn: formatPlain(totalExportCostTxn, 4),
      totalInvestmentInr: formatPlain(totalCostInr, 2),
      totalRevenueTxn: formatPlain(totalRevenueTxn, 4),
      totalRevenueInr: formatPlain(totalRevenueInr, 2),
      totalExpensesTxn: formatPlain(totalExportExpensesTxn, 4),
      grossProfitTxn: formatPlain(grossProfitTxn, 4),
      netProfitTxn: formatPlain(netProfitTxn, 4),
      netProfitInr: formatPlain(netProfitInr, 2),
      profitMarginPercent: formatPlain(profitMargin, 2),
      roiPercent: formatPlain(roi, 2),
      costPerUnitTxn: formatPlain(costPerUnitTxn, 4),
      costPerUnitInr: formatPlain(costPerUnitInr, 2),
      profitPerUnitTxn: formatPlain(profitPerUnitTxn, 4),
      costPerKgTxn: costPerKgTxn ? formatPlain(costPerKgTxn, 4) : null,
      costPerKgInr: costPerKgInr ? formatPlain(costPerKgInr, 2) : null,
      sellingPricePerUnitTxn: formatPlain(sellingPerUnitTxn, 4),
      sellingPricePerKgTxn: sellingPerKgTxn ? formatPlain(sellingPerKgTxn, 4) : null,
      breakEvenTotalTxn: formatPlain(totalExportCostTxn, 4),
      breakEvenPerUnitTxn: formatPlain(breakEvenPerUnitTxn, 4),
      breakEvenPerKgTxn: breakEvenPerKgTxn ? formatPlain(breakEvenPerKgTxn, 4) : null,

      breakdown,
    };
  }

  // IMPORT CALCULATION WORKFLOW
  const ic = input.importCosts;
  const invoice = convertField(ic.invoiceValue, txnCurrency, rateDec);
  const freight = convertField(ic.internationalFreight, txnCurrency, rateDec);
  const insurance = convertField(ic.insurance, txnCurrency, rateDec);
  const cifTxn = invoice.txn.plus(freight.txn).plus(insurance.txn);

  const dutyPercent = toSafeDecimal(ic.customsDutyPercent);
  const dutyAmountTxn = cifTxn.times(dutyPercent).dividedBy(100);
  const dutyAmountInr = dutyAmountTxn.times(rateDec);

  const port = convertField(ic.portCharges, txnCurrency, rateDec);
  const clearing = convertField(ic.clearingCharges, txnCurrency, rateDec);
  const transport = convertField(ic.transportation, txnCurrency, rateDec);
  const handling = convertField(ic.handlingCharges, txnCurrency, rateDec);
  const other = convertField(ic.otherExpenses, txnCurrency, rateDec);
  const bank = convertField(ic.bankCharges, txnCurrency, rateDec);

  pushItem('invoiceValue', 'Product Invoice Value', invoice);
  pushItem('internationalFreight', 'International Freight', freight);
  pushItem('insurance', 'Marine / Transit Insurance', insurance);
  breakdown.push({
    key: 'customsDutyAmount',
    label: `Customs Duty Estimate (${formatPlain(dutyPercent, 2)}% of CIF)`,
    originalAmount: formatPlain(dutyAmountTxn, 2),
    originalCurrency: txnCurrency,
    amountInTxn: formatPlain(dutyAmountTxn, 4),
    amountInInr: formatPlain(dutyAmountInr, 2),
  });
  pushItem('portCharges', 'Port Charges', port);
  pushItem('clearingCharges', 'Clearing Charges', clearing);
  pushItem('transportation', 'Domestic Transportation', transport);
  pushItem('handlingCharges', 'Handling Charges', handling);
  pushItem('otherExpenses', 'Other Expenses', other);
  pushItem('bankCharges', 'Bank Charges', bank);

  const totalImportExpensesTxn = freight.txn
    .plus(insurance.txn)
    .plus(dutyAmountTxn)
    .plus(port.txn)
    .plus(clearing.txn)
    .plus(transport.txn)
    .plus(handling.txn)
    .plus(other.txn)
    .plus(bank.txn);

  const landedCostTxn = invoice.txn.plus(totalImportExpensesTxn);
  const totalCostInInr = landedCostTxn.times(rateDec);

  const totalRevenueTxn = resolveRevenueInTxn(
    ic.sellingPriceMode,
    ic.sellingPriceValue,
    ic.sellingPriceCurrency,
    qty,
    txnCurrency,
    rateDec
  );
  const totalRevenueInr = totalRevenueTxn.times(rateDec);

  const grossProfitTxn = totalRevenueTxn.minus(invoice.txn);
  const netProfitTxn = totalRevenueTxn.minus(landedCostTxn);
  const netProfitInr = netProfitTxn.times(rateDec);

  const profitMargin = totalRevenueTxn.greaterThan(0)
    ? netProfitTxn.dividedBy(totalRevenueTxn).times(100)
    : new Decimal(0);

  const roi = landedCostTxn.greaterThan(0)
    ? netProfitTxn.dividedBy(landedCostTxn).times(100)
    : new Decimal(0);

  const costPerUnitTxn = qty.greaterThan(0)
    ? landedCostTxn.dividedBy(qty)
    : new Decimal(0);
  const costPerUnitInr = costPerUnitTxn.times(rateDec);

  const profitPerUnitTxn = qty.greaterThan(0)
    ? netProfitTxn.dividedBy(qty)
    : new Decimal(0);

  const sellingPerUnitTxn = qty.greaterThan(0)
    ? totalRevenueTxn.dividedBy(qty)
    : new Decimal(0);

  const costPerKgTxn =
    totalWeightKg && totalWeightKg.greaterThan(0)
      ? landedCostTxn.dividedBy(totalWeightKg)
      : null;
  const costPerKgInr = costPerKgTxn ? costPerKgTxn.times(rateDec) : null;

  const sellingPerKgTxn =
    totalWeightKg && totalWeightKg.greaterThan(0)
      ? totalRevenueTxn.dividedBy(totalWeightKg)
      : null;

  return {
    valid: hasValidRate,
    validationMessage,
    exchangeRateUsed: effectiveRateStr,
    totalWeightKg: totalWeightKg ? formatPlain(totalWeightKg, 4) : null,
    quantityNum: formatPlain(qty, 4),

    totalPurchaseCostTxn: '0',
    totalPackagingCostTxn: '0',
    totalLogisticsCostTxn: '0',
    totalExportExpensesTxn: '0',
    totalExportCostTxn: '0',

    totalCifValueTxn: formatPlain(cifTxn, 4),
    customsDutyAmountTxn: formatPlain(dutyAmountTxn, 4),
    totalImportExpensesTxn: formatPlain(totalImportExpensesTxn, 4),
    landedCostTxn: formatPlain(landedCostTxn, 4),
    totalCostInInr: formatPlain(totalCostInInr, 2),

    totalInvestmentTxn: formatPlain(landedCostTxn, 4),
    totalInvestmentInr: formatPlain(totalCostInInr, 2),
    totalRevenueTxn: formatPlain(totalRevenueTxn, 4),
    totalRevenueInr: formatPlain(totalRevenueInr, 2),
    totalExpensesTxn: formatPlain(totalImportExpensesTxn, 4),
    grossProfitTxn: formatPlain(grossProfitTxn, 4),
    netProfitTxn: formatPlain(netProfitTxn, 4),
    netProfitInr: formatPlain(netProfitInr, 2),
    profitMarginPercent: formatPlain(profitMargin, 2),
    roiPercent: formatPlain(roi, 2),
    costPerUnitTxn: formatPlain(costPerUnitTxn, 4),
    costPerUnitInr: formatPlain(costPerUnitInr, 2),
    profitPerUnitTxn: formatPlain(profitPerUnitTxn, 4),
    costPerKgTxn: costPerKgTxn ? formatPlain(costPerKgTxn, 4) : null,
    costPerKgInr: costPerKgInr ? formatPlain(costPerKgInr, 2) : null,
    sellingPricePerUnitTxn: formatPlain(sellingPerUnitTxn, 4),
    sellingPricePerKgTxn: sellingPerKgTxn ? formatPlain(sellingPerKgTxn, 4) : null,
    breakEvenTotalTxn: formatPlain(landedCostTxn, 4),
    breakEvenPerUnitTxn: formatPlain(costPerUnitTxn, 4),
    breakEvenPerKgTxn: costPerKgTxn ? formatPlain(costPerKgTxn, 4) : null,

    breakdown,
  };
}
