import { fetchLiveExchangeRates } from '../features/currency/currencyService';
import type { ExchangeRatesData } from '../types';

    /**
     * Compatibility wrapper delegating strictly to the canonical currency service.
     * Never fabricates or returns hardcoded fake exchange rates when API requests fail.
     */
    export async function fetchExchangeRates(
      baseCurrency: string = 'USD'
    ): Promise<ExchangeRatesData | null> {
      const res = await fetchLiveExchangeRates(baseCurrency);
      if (res.ok) {
        return {
          base: res.data.baseCode,
          date: res.data.lastUpdatedUtc,
          time_last_update_utc: res.data.lastUpdatedUtc,
          rates: res.data.rates,
        };
      }
        if (res.cached) {
          return {
            base: res.cached.baseCode,
            date: res.cached.lastUpdatedUtc,
            time_last_update_utc: res.cached.lastUpdatedUtc,
            rates: res.cached.rates,
          };
        }
        return null;
      }
