export type RateMode = 'automatic' | 'manual' | 'custom';

export type RateFetchStatus = 'idle' | 'loading' | 'success' | 'error';

export interface CurrencyMetadata {
  code: string;
  name: string;
  country: string;
  flag: string;
  symbol?: string;
  isPriority?: boolean;
}

export interface ExchangeRateSnapshot {
  baseCode: string;
  rates: Record<string, number>;
  provider: string;
  lastUpdatedUtc: string;
  nextUpdateUtc?: string;
  fetchedAt: number;
}

export type RateFetchResult =
  | {
    ok: true;
    data: ExchangeRateSnapshot;
    fromCache: boolean;
  }
  | {
    ok: false;
    error: string;
    cached: ExchangeRateSnapshot | null;
  };

export interface ExchangeRateProvider {
  readonly id: string;
  readonly name: string;
  fetchLatestRates(
    baseCurrency: string,
    signal?: AbortSignal
  ): Promise<ExchangeRateSnapshot>;
}

export interface CurrencyConversionHistoryItem {
  id: string;
  amount: string;
  fromCurrency: string;
  toCurrency: string;
  rate: string;
  convertedAmount: string;
  rateMode: RateMode;
  rateSource: string;
  timestamp: number;
}

export interface FavoriteCurrencyPair {
  id: string;
  from: string;
  to: string;
}

export type ManualPairRatesMap = Record<string, string>;

export interface QuickConversionPair {
  from: string;
  to: string;
  label: string;
  subtitle: string;
}
