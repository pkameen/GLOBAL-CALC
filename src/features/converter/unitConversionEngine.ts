import Decimal from 'decimal.js';
import type { UnitConversionResult, UnitDefinition } from './converterTypes';

Decimal.set({ precision: 34, rounding: Decimal.ROUND_HALF_UP });

const VALID_DECIMAL_REGEX = /^-?(?:\d+\.?\d*|\.\d+)$/;

/**
 * Sanitizes numeric input allowing an optional leading minus sign and single decimal point.
 */
export function sanitizeSignedDecimalInput(raw: string): string {
  const trimmed = raw.replace(/,/g, '').replace(/[^\d.-]/g, '');
  const isNeg = trimmed.startsWith('-');
  const unsigned = trimmed.replace(/-/g, '');
  const dotIdx = unsigned.indexOf('.');
  const cleanUnsigned =
    dotIdx === -1
      ? unsigned
      : unsigned.slice(0, dotIdx + 1) + unsigned.slice(dotIdx + 1).replace(/\./g, '');
  return `${isNeg ? '-' : ''}${cleanUnsigned}`;
}

export function sanitizeUnsignedDecimalInput(raw: string): string {
  const unsigned = raw.replace(/,/g, '').replace(/[^\d.]/g, '');
  const dotIdx = unsigned.indexOf('.');
  return dotIdx === -1
    ? unsigned
    : unsigned.slice(0, dotIdx + 1) + unsigned.slice(dotIdx + 1).replace(/\./g, '');
}

/**
 * Computes a unit's exact Decimal conversion factor to its category base unit.
 */
function getToBaseFactor(unit: UnitDefinition): Decimal {
  const num = new Decimal(unit.toBaseNum);
  if (unit.toBaseDen) {
    return num.dividedBy(new Decimal(unit.toBaseDen));
  }
  return num;
}

/**
 * Formats a Decimal result cleanly without NaN, Infinity, or floating-point noise.
 */
export function formatConverterDecimal(val: Decimal, maxDecimals = 8): string {
  if (!val.isFinite()) return '0';
  if (val.isZero()) return '0';

  const absVal = val.abs();
  if (absVal.greaterThanOrEqualTo('1e15') || absVal.lessThan('1e-8')) {
    return val.toSignificantDigits(10).toString();
  }

  const rounded = val.toDecimalPlaces(maxDecimals, Decimal.ROUND_HALF_UP);
  const fixed = rounded.toFixed();
  const cleanFixed = fixed.includes('.')
    ? fixed.replace(/\.?0+$/, '') || '0'
    : fixed;

  const isNeg = cleanFixed.startsWith('-');
  const unsigned = isNeg ? cleanFixed.slice(1) : cleanFixed;
  const [intPart, fracPart] = unsigned.split('.');

  let groupedInt = intPart;
  try {
    groupedInt = new Intl.NumberFormat('en-US').format(BigInt(intPart));
  } catch {
    groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  return `${isNeg ? '-' : ''}${groupedInt}${fracPart !== undefined ? `.${fracPart}` : ''}`;
}

export function toPlainDecimalString(val: Decimal, maxDecimals = 10): string {
  if (!val.isFinite() || val.isZero()) return '0';
  const absVal = val.abs();
  if (absVal.greaterThanOrEqualTo('1e15') || absVal.lessThan('1e-8')) {
    return val.toSignificantDigits(12).toString();
  }
  const str = val.toDecimalPlaces(maxDecimals, Decimal.ROUND_HALF_UP).toFixed();
  if (!str.includes('.')) return str === '-0' ? '0' : str;
  const cleaned = str.replace(/\.?0+$/, '') || '0';
  return cleaned === '-0' ? '0' : cleaned;
}

/**
 * Converts temperature values using exact thermodynamic formulas.
 */
function convertTemperature(
  value: Decimal,
  fromId: string,
  toId: string
): { result: Decimal; formula: string; inverseFormula: string; warning?: string } {
  const kelvinOffset = new Decimal('273.15');
  const nine = new Decimal(9);
  const five = new Decimal(5);
  const thirtyTwo = new Decimal(32);

  // Convert source -> Kelvin for absolute zero warning check
  let inKelvin: Decimal;
  if (fromId === 'C') {
    inKelvin = value.plus(kelvinOffset);
  } else if (fromId === 'F') {
    inKelvin = value.minus(thirtyTwo).times(five).dividedBy(nine).plus(kelvinOffset);
  } else {
    inKelvin = value;
  }

  const warning = inKelvin.isNegative()
    ? 'Note: Value is below absolute zero (0 K / -273.15 °C).'
    : undefined;

  if (fromId === toId) {
    return {
      result: value,
      formula: `Value stays unchanged (${fromId} = ${toId})`,
      inverseFormula: `Value stays unchanged (${toId} = ${fromId})`,
      warning,
    };
  }

  let result: Decimal;
  let formula = '';
  let inverseFormula = '';

  if (fromId === 'C' && toId === 'F') {
    result = value.times(nine).dividedBy(five).plus(thirtyTwo);
    formula = '(°C × 9/5) + 32 = °F';
    inverseFormula = '(°F − 32) × 5/9 = °C';
  } else if (fromId === 'F' && toId === 'C') {
    result = value.minus(thirtyTwo).times(five).dividedBy(nine);
    formula = '(°F − 32) × 5/9 = °C';
    inverseFormula = '(°C × 9/5) + 32 = °F';
  } else if (fromId === 'C' && toId === 'K') {
    result = value.plus(kelvinOffset);
    formula = '°C + 273.15 = K';
    inverseFormula = 'K − 273.15 = °C';
  } else if (fromId === 'K' && toId === 'C') {
    result = value.minus(kelvinOffset);
    formula = 'K − 273.15 = °C';
    inverseFormula = '°C + 273.15 = K';
  } else if (fromId === 'F' && toId === 'K') {
    result = value.minus(thirtyTwo).times(five).dividedBy(nine).plus(kelvinOffset);
    formula = '((°F − 32) × 5/9) + 273.15 = K';
    inverseFormula = '((K − 273.15) × 9/5) + 32 = °F';
  } else {
    // K -> F
    result = value.minus(kelvinOffset).times(nine).dividedBy(five).plus(thirtyTwo);
    formula = '((K − 273.15) × 9/5) + 32 = °F';
    inverseFormula = '((°F − 32) × 5/9) + 273.15 = K';
  }

  return { result, formula, inverseFormula, warning };
}

/**
 * Main Decimal.js conversion engine supporting all 12 measurement categories.
 */
export function convertMeasurement(
  amountRaw: string,
  fromUnit: UnitDefinition,
  toUnit: UnitDefinition
): UnitConversionResult {
  const trimmed = amountRaw.trim();
  if (!trimmed || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
    return {
      valid: false,
      inputValue: amountRaw,
      outputValue: '0',
      formattedOutput: '0',
      formulaText: 'Enter a valid numeric amount to see the conversion formula.',
      inverseFormulaText: '',
      unitRatioText: '',
      error: trimmed === '' ? 'Enter a value to convert.' : 'Enter a valid decimal number.',
    };
  }

  if (!VALID_DECIMAL_REGEX.test(trimmed)) {
    return {
      valid: false,
      inputValue: amountRaw,
      outputValue: '0',
      formattedOutput: '0',
      formulaText: '',
      inverseFormulaText: '',
      unitRatioText: '',
      error: 'Invalid numeric format.',
    };
  }

  if (fromUnit.category !== toUnit.category) {
    return {
      valid: false,
      inputValue: amountRaw,
      outputValue: '0',
      formattedOutput: '0',
      formulaText: '',
      inverseFormulaText: '',
      unitRatioText: '',
      error: `Cannot convert between different categories (${fromUnit.category} and ${toUnit.category}).`,
    };
  }

  try {
    const inputDec = new Decimal(trimmed);
    if (!inputDec.isFinite()) {
      throw new Error('Non-finite value');
    }

    if (fromUnit.category === 'temperature') {
      const tempRes = convertTemperature(inputDec, fromUnit.id, toUnit.id);
      return {
        valid: true,
        inputValue: toPlainDecimalString(inputDec),
        outputValue: toPlainDecimalString(tempRes.result),
        formattedOutput: formatConverterDecimal(tempRes.result, 6),
        formulaText: tempRes.formula,
        inverseFormulaText: tempRes.inverseFormula,
        unitRatioText: tempRes.formula,
        warning: tempRes.warning,
      };
    }

    // Standard base-unit conversion architecture
    const fromFactor = getToBaseFactor(fromUnit);
    const toFactor = getToBaseFactor(toUnit);

    if (toFactor.isZero()) {
      throw new Error('Zero target conversion factor');
    }

    const forwardMultiplier = fromFactor.dividedBy(toFactor);
    const reverseMultiplier = toFactor.dividedBy(fromFactor);
    const outputDec = inputDec.times(forwardMultiplier);

    const warning = inputDec.isNegative()
      ? 'Negative measurement entered; physical quantities are typically non-negative.'
      : undefined;

    return {
      valid: true,
      inputValue: toPlainDecimalString(inputDec),
      outputValue: toPlainDecimalString(outputDec),
      formattedOutput: formatConverterDecimal(outputDec, 8),
      formulaText: `Multiply ${fromUnit.symbol} by ${formatConverterDecimal(forwardMultiplier, 10)} to get ${toUnit.symbol}`,
      inverseFormulaText: `1 ${toUnit.symbol} = ${formatConverterDecimal(reverseMultiplier, 10)} ${fromUnit.symbol}`,
      unitRatioText: `1 ${fromUnit.symbol} = ${formatConverterDecimal(forwardMultiplier, 10)} ${toUnit.symbol}`,
      warning,
    };
  } catch {
    return {
      valid: false,
      inputValue: amountRaw,
      outputValue: '0',
      formattedOutput: '0',
      formulaText: '',
      inverseFormulaText: '',
      unitRatioText: '',
      error: 'Unable to compute conversion for the provided input.',
    };
  }
}
