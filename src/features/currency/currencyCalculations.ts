import Decimal from 'decimal.js';
import {
  formatNumberWithSettings,
  settingsService,
} from '../settings/settingsService';

Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

const THREE_DECIMAL_CURRENCIES = new Set(['KWD', 'BHD', 'OMR', 'JOD', 'TND']);
const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'KRW', 'VND', 'CLP', 'ISK', 'UGX']);

export interface DecimalConversionOutput {
  valid: boolean;
  amount: string;
  rate: string;
  convertedAmount: string;
  inverseRate: string;
  error?: string;
}

/**
 * Sanitizes user decimal input (allows digits and a single decimal point).
 */
export function sanitizeDecimalInput(raw: string): string {
  const cleaned = raw.replace(/,/g, '').replace(/[^\d.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot === -1) return cleaned;
  return (
    cleaned.slice(0, firstDot + 1) +
    cleaned.slice(firstDot + 1).replace(/\./g, '')
  );
}

/**
 * Validates that a string is a valid non-negative decimal number.
 */
export function isValidPositiveDecimal(value: string, allowZero = true): boolean {
  const trimmed = value.trim();
  if (!trimmed || !/^(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) {
    return false;
  }
  try {
    const d = new Decimal(trimmed);
    if (!d.isFinite() || d.isNegative()) return false;
    return allowZero ? true : d.greaterThan(0);
  } catch {
    return false;
  }
}

/**
 * Performs exact currency conversion using Decimal.js.
 * Example: 50000 * 92.50 = 4625000
 */
export function calculateDecimalConversion(
  amountInput: string,
  rateInput: string
): DecimalConversionOutput {
  const cleanAmount = amountInput.trim();
  const cleanRate = rateInput.trim();

  if (!cleanAmount) {
    return {
      valid: false,
      amount: '0',
      rate: cleanRate || '0',
      convertedAmount: '0',
      inverseRate: '0',
      error: 'Enter an amount to convert.',
    };
  }

  if (!isValidPositiveDecimal(cleanAmount, true)) {
    return {
      valid: false,
      amount: cleanAmount,
      rate: cleanRate,
      convertedAmount: '0',
      inverseRate: '0',
      error: 'Please enter a valid numeric amount.',
    };
  }

  if (!cleanRate || !isValidPositiveDecimal(cleanRate, false)) {
    return {
      valid: false,
      amount: cleanAmount,
      rate: cleanRate || '0',
      convertedAmount: '0',
      inverseRate: '0',
      error: 'Exchange rate must be greater than zero.',
    };
  }

  try {
    const amountDec = new Decimal(cleanAmount);
    const rateDec = new Decimal(cleanRate);
    const convertedDec = amountDec.times(rateDec);
    const inverseDec = new Decimal(1).dividedBy(rateDec);

    return {
      valid: true,
      amount: amountDec.toString(),
      rate: rateDec.toString(),
      convertedAmount: formatPlainDecimal(convertedDec, 8),
      inverseRate: formatPlainDecimal(inverseDec, 6),
    };
  } catch {
    return {
      valid: false,
      amount: cleanAmount,
      rate: cleanRate,
      convertedAmount: '0',
      inverseRate: '0',
      error: 'Invalid calculation input.',
    };
  }
}

/**
 * Performs exact currency conversion using Decimal.js for signed calculator results
 * (supports zero, negative numbers, decimals, and very large numbers).
 */
export function calculateSignedDecimalConversion(
  amountInput: string,
  rateInput: string
): DecimalConversionOutput {
  const cleanAmount = amountInput.trim().replace(/,/g, '');
  const cleanRate = rateInput.trim();

  if (!cleanAmount || !/^-?(?:\d+\.?\d*|\.\d+)$/.test(cleanAmount)) {
    return {
      valid: false,
      amount: cleanAmount || '0',
      rate: cleanRate || '0',
      convertedAmount: '0',
      inverseRate: '0',
      error: 'Calculator result is not a valid number.',
    };
  }

  if (!cleanRate || !isValidPositiveDecimal(cleanRate, false)) {
    return {
      valid: false,
      amount: cleanAmount,
      rate: cleanRate || '0',
      convertedAmount: '0',
      inverseRate: '0',
      error: 'Exchange rate must be greater than zero.',
    };
  }

  try {
    const amountDec = new Decimal(cleanAmount);
    if (!amountDec.isFinite()) {
      return {
        valid: false,
        amount: cleanAmount,
        rate: cleanRate,
        convertedAmount: '0',
        inverseRate: '0',
        error: 'Calculator result is not finite.',
      };
    }

    const rateDec = new Decimal(cleanRate);
    const convertedDec = amountDec.times(rateDec);
    const inverseDec = new Decimal(1).dividedBy(rateDec);

    return {
      valid: true,
      amount: amountDec.toString(),
      rate: rateDec.toString(),
      convertedAmount: formatPlainDecimal(convertedDec, 8),
      inverseRate: formatPlainDecimal(inverseDec, 6),
    };
  } catch {
    return {
      valid: false,
      amount: cleanAmount,
      rate: cleanRate,
      convertedAmount: '0',
      inverseRate: '0',
      error: 'Invalid calculation input.',
    };
  }
}

/**
 * Computes a cross rate (toRate / fromRate) using Decimal.js.
 */
export function computeCrossRate(
  fromRate: number | undefined,
  toRate: number | undefined
): string | null {
  if (!fromRate || !toRate || fromRate <= 0 || toRate <= 0) {
    return null;
  }
  try {
    const ratio = new Decimal(toRate).dividedBy(new Decimal(fromRate));
    return formatPlainDecimal(ratio, 8);
  } catch {
    return null;
  }
}

function formatPlainDecimal(val: Decimal, maxPrecision: number): string {
  if (val.isZero()) return '0';
  const rounded = val.toDecimalPlaces(maxPrecision, Decimal.ROUND_HALF_UP);
  const str = rounded.toFixed();
  if (!str.includes('.')) return str;
  return str.replace(/\.?0+$/, '') || '0';
}

/**
 * Determines standard fractional display decimals for a given ISO currency.
 */
export function getCurrencyDisplayDecimals(currencyCode: string): number {
  const code = currencyCode.toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(code)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(code)) return 3;
  return 2;
}

/**
 * Formats a Decimal string using locale-aware grouping without losing precision.
 * Uses Indian numbering grouping (en-IN) for INR and standard (en-US) for other currencies.
 */
export function formatDecimalCurrencyDisplay(
  valueStr: string,
  currencyCode: string,
  preserveExtraPrecision = false
): string {
  if (!valueStr || !isValidPositiveDecimal(valueStr, true)) {
    return '0';
  }

  const settings = settingsService.getSettings();
  const code = currencyCode.toUpperCase();
  const defaultDecimals = getCurrencyDisplayDecimals(code);
  const configuredDecimals = settings.currency.currencyDecimalPrecision;

  const dec = new Decimal(valueStr);
  const absDec = dec.abs();

  let targetDecimals =
    ZERO_DECIMAL_CURRENCIES.has(code)
      ? 0
      : Math.max(defaultDecimals, configuredDecimals);
  if (preserveExtraPrecision && !absDec.isZero() && absDec.lessThan(1)) {
    targetDecimals = Math.max(targetDecimals, 4);
  }

  return formatNumberWithSettings(dec.toString(), settings, targetDecimals);
}

/**
 * Formats an exchange rate string cleanly for display (up to 6 decimal places, keeping >= 2 decimals).
 */
export function formatExchangeRateDisplay(rateStr: string): string {
  if (!rateStr || !isValidPositiveDecimal(rateStr, false)) return '—';
  try {
    const dec = new Decimal(rateStr);
    const rounded = dec.toDecimalPlaces(6, Decimal.ROUND_HALF_UP).toFixed(6);
    const [intPart, fracPart = ''] = rounded.split('.');
    const trimmedTail = fracPart.slice(2).replace(/0+$/, '');
    const finalFrac = fracPart.slice(0, 2) + trimmedTail;
    return `${intPart}.${finalFrac}`;
  } catch {
    return rateStr;
  }
}
