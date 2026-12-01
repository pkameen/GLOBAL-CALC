import type { ConversionResult } from '../types';

export function calculateCurrencyConversion(
  amount: number,
  fromRate: number,
  toRate: number,
  fromCurrency: string,
  toCurrency: string
): ConversionResult {
  // fromRate and toRate are relative to base currency (e.g. USD)
  const rate = toRate / fromRate;
  const convertedAmount = amount * rate;

  return {
    from: fromCurrency,
    to: toCurrency,
    amount,
    rate,
    convertedAmount,
    timestamp: Date.now(),
  };
}

export function getRateChange(current: number, previous: number) {
  if (!previous) return { change: 0, percentage: 0, isPositive: true };
  const change = current - previous;
  const percentage = (change / previous) * 100;
  return {
    change,
    percentage,
    isPositive: change >= 0,
  };
}
