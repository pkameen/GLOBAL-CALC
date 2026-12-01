/**
 * Canonical Number-to-Words utility for GLOBAL CALC.
 * Shared across Smart Calculator Voice/Speak and Currency Converter Amount-in-Words.
 * Uses string-based chunking to preserve exact precision on large numbers.
 */

const ONES = [
  '',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];

const TENS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];

const SCALES = [
  '',
  'thousand',
  'million',
  'billion',
  'trillion',
  'quadrillion',
  'quintillion',
  'sextillion',
  'septillion',
  'octillion',
];

const DIGIT_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
];

interface CurrencyWordConfig {
  majorSingular: string;
  majorPlural: string;
  minorSingular: string;
  minorPlural: string;
  minorDecimals: number;
}

const CURRENCY_WORD_MAP: Record<string, CurrencyWordConfig> = {
  USD: { majorSingular: 'US dollar', majorPlural: 'US dollars', minorSingular: 'cent', minorPlural: 'cents', minorDecimals: 2 },
  INR: { majorSingular: 'Indian rupee', majorPlural: 'Indian rupees', minorSingular: 'paisa', minorPlural: 'paise', minorDecimals: 2 },
  EUR: { majorSingular: 'euro', majorPlural: 'euros', minorSingular: 'cent', minorPlural: 'cents', minorDecimals: 2 },
  GBP: { majorSingular: 'British pound', majorPlural: 'British pounds', minorSingular: 'penny', minorPlural: 'pence', minorDecimals: 2 },
  AED: { majorSingular: 'UAE dirham', majorPlural: 'UAE dirhams', minorSingular: 'fil', minorPlural: 'fils', minorDecimals: 2 },
  SAR: { majorSingular: 'Saudi riyal', majorPlural: 'Saudi riyals', minorSingular: 'halala', minorPlural: 'halalas', minorDecimals: 2 },
  QAR: { majorSingular: 'Qatari riyal', majorPlural: 'Qatari riyals', minorSingular: 'dirham', minorPlural: 'dirhams', minorDecimals: 2 },
  KWD: { majorSingular: 'Kuwaiti dinar', majorPlural: 'Kuwaiti dinars', minorSingular: 'fil', minorPlural: 'fils', minorDecimals: 3 },
  OMR: { majorSingular: 'Omani rial', majorPlural: 'Omani rials', minorSingular: 'baisa', minorPlural: 'baisa', minorDecimals: 3 },
  BHD: { majorSingular: 'Bahraini dinar', majorPlural: 'Bahraini dinars', minorSingular: 'fil', minorPlural: 'fils', minorDecimals: 3 },
  JPY: { majorSingular: 'Japanese yen', majorPlural: 'Japanese yen', minorSingular: 'sen', minorPlural: 'sen', minorDecimals: 0 },
  CNY: { majorSingular: 'Chinese yuan', majorPlural: 'Chinese yuan', minorSingular: 'fen', minorPlural: 'fen', minorDecimals: 2 },
  CAD: { majorSingular: 'Canadian dollar', majorPlural: 'Canadian dollars', minorSingular: 'cent', minorPlural: 'cents', minorDecimals: 2 },
  AUD: { majorSingular: 'Australian dollar', majorPlural: 'Australian dollars', minorSingular: 'cent', minorPlural: 'cents', minorDecimals: 2 },
  SGD: { majorSingular: 'Singapore dollar', majorPlural: 'Singapore dollars', minorSingular: 'cent', minorPlural: 'cents', minorDecimals: 2 },
  CHF: { majorSingular: 'Swiss franc', majorPlural: 'Swiss francs', minorSingular: 'rappen', minorPlural: 'rappen', minorDecimals: 2 },
  MYR: { majorSingular: 'Malaysian ringgit', majorPlural: 'Malaysian ringgit', minorSingular: 'sen', minorPlural: 'sen', minorDecimals: 2 },
  PKR: { majorSingular: 'Pakistani rupee', majorPlural: 'Pakistani rupees', minorSingular: 'paisa', minorPlural: 'paise', minorDecimals: 2 },
  BDT: { majorSingular: 'Bangladeshi taka', majorPlural: 'Bangladeshi taka', minorSingular: 'poisha', minorPlural: 'poisha', minorDecimals: 2 },
  LKR: { majorSingular: 'Sri Lankan rupee', majorPlural: 'Sri Lankan rupees', minorSingular: 'cent', minorPlural: 'cents', minorDecimals: 2 },
  NPR: { majorSingular: 'Nepalese rupee', majorPlural: 'Nepalese rupees', minorSingular: 'paisa', minorPlural: 'paise', minorDecimals: 2 },
  ZAR: { majorSingular: 'South African rand', majorPlural: 'South African rand', minorSingular: 'cent', minorPlural: 'cents', minorDecimals: 2 },
};

function convertHundreds(num: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(num / 100);
  const remainder = num % 100;

  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} hundred`);
  }

  if (remainder > 0) {
    if (remainder < 20) {
      parts.push(ONES[remainder]);
    } else {
      const tensDigit = Math.floor(remainder / 10);
      const onesDigit = remainder % 10;
      parts.push(onesDigit > 0 ? `${TENS[tensDigit]}-${ONES[onesDigit]}` : TENS[tensDigit]);
    }
  }

  return parts.join(' ');
}

function integerStringToWords(intDigits: string): string {
  const trimmed = intDigits.replace(/^0+/, '') || '0';
  if (trimmed === '0') return 'zero';

  // Split into 3-digit groups from right to left
  const groups: number[] = [];
  for (let i = trimmed.length; i > 0; i -= 3) {
    const start = Math.max(0, i - 3);
    groups.push(Number(trimmed.slice(start, i)));
  }

  if (groups.length > SCALES.length) {
    // Fallback for extraordinarily huge numbers: read digit by digit
    return trimmed
      .split('')
      .map((d) => DIGIT_WORDS[Number(d)] ?? d)
      .join(' ');
  }

  const parts: string[] = [];
  for (let idx = groups.length - 1; idx >= 0; idx--) {
    const chunk = groups[idx];
    if (chunk === 0) continue;
    const chunkWords = convertHundreds(chunk);
    const scale = SCALES[idx];
    parts.push(scale ? `${chunkWords} ${scale}` : chunkWords);
  }

  return parts.join(' ');
}

function capitalizeFirst(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function resolveCurrencyConfig(currencyCode: string, currencyName?: string): CurrencyWordConfig {
  const code = currencyCode.toUpperCase();
  if (CURRENCY_WORD_MAP[code]) {
    return CURRENCY_WORD_MAP[code];
  }
  const baseName = currencyName?.trim() || code;
  return {
    majorSingular: baseName,
    majorPlural: baseName.endsWith('s') ? baseName : `${baseName}s`,
    minorSingular: 'cent',
    minorPlural: 'cents',
    minorDecimals: 2,
  };
}

export interface NumberToWordsOptions {
  currencyCode?: string;
  currencyName?: string;
}

/**
 * Converts a numeric string or number into natural English words.
 * Supports negative values, decimals, large numbers, and optional currency wording.
 */
export function numberToWords(
  input: string | number,
  options?: NumberToWordsOptions
): string {
  const raw = String(input ?? '').trim().replace(/,/g, '');
  if (!raw || raw === 'Error' || raw === 'NaN' || raw === 'Infinity' || raw === '-Infinity') {
    return '';
  }

  // Strip trailing '%' if calculator currently displays a percentage token
  const isPercent = raw.endsWith('%');
  const clean = isPercent ? raw.slice(0, -1).trim() : raw;

  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(clean)) {
    return '';
  }

  const isNegative = clean.startsWith('-');
  const unsigned = isNegative ? clean.slice(1) : clean;
  const [rawInt = '0', rawFrac = ''] = unsigned.split('.');
  const intDigits = rawInt.replace(/^0+/, '') || '0';
  const fracTrimmed = rawFrac.replace(/0+$/, '');
  const isZero = intDigits === '0' && fracTrimmed === '';

  const prefix = isNegative && !isZero ? 'negative ' : '';

  // Currency-style wording when currencyCode is specified (and not percentage)
  if (options?.currencyCode && !isPercent) {
    const cfg = resolveCurrencyConfig(options.currencyCode, options.currencyName);
    const majorWords = integerStringToWords(intDigits);
    const majorLabel = intDigits === '1' ? cfg.majorSingular : cfg.majorPlural;

    if (cfg.minorDecimals === 0 || fracTrimmed === '') {
      return capitalizeFirst(`${prefix}${majorWords} ${majorLabel}`);
    }

    if (rawFrac.length <= cfg.minorDecimals) {
      const paddedMinor = rawFrac.padEnd(cfg.minorDecimals, '0');
      const minorInt = paddedMinor.replace(/^0+/, '') || '0';
      if (minorInt === '0') {
        return capitalizeFirst(`${prefix}${majorWords} ${majorLabel}`);
      }
      const minorWords = integerStringToWords(minorInt);
      const minorLabel = minorInt === '1' ? cfg.minorSingular : cfg.minorPlural;
      return capitalizeFirst(
        `${prefix}${majorWords} ${majorLabel} and ${minorWords} ${minorLabel}`
      );
    }

    // High-precision fractional currency values (e.g. > 2 decimal places)
    const decimalWords = fracTrimmed
      .split('')
      .map((d) => DIGIT_WORDS[Number(d)] ?? d)
      .join(' ');
    return capitalizeFirst(`${prefix}${majorWords} point ${decimalWords} ${cfg.majorPlural}`);
  }

  // Standard numerical reading
  const intWords = integerStringToWords(intDigits);
  let phrase = `${prefix}${intWords}`;

  if (fracTrimmed.length > 0) {
    const decimalWords = fracTrimmed
      .split('')
      .map((d) => DIGIT_WORDS[Number(d)] ?? d)
      .join(' ');
    phrase = `${phrase} point ${decimalWords}`;
  }

  if (isPercent) {
    phrase = `${phrase} percent`;
  }

  return capitalizeFirst(phrase);
}
