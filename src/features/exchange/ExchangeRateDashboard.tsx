import {
  RefreshCw,
  Clock,
  Globe2,
  AlertTriangle,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { CurrencySelector } from '../currency/CurrencySelector';
import { getCurrencyMetadata } from '../currency/currencyService';
import {
  computeCrossRate,
  formatExchangeRateDisplay,
} from '../currency/currencyCalculations';
import type {
  CurrencyMetadata,
  ExchangeRateSnapshot,
  RateFetchStatus,
} from '../currency/currencyTypes';

interface ExchangeRateDashboardProps {
  baseCurrency: string;
  currencies: CurrencyMetadata[];
  favoriteCodes: string[];
  snapshot: ExchangeRateSnapshot | null;
  cachedFallback: ExchangeRateSnapshot | null;
  fetchStatus: RateFetchStatus;
  fetchError: string | null;
  isFromCache: boolean;
  onChangeBaseCurrency: (code: string) => void;
  onToggleFavorite: (code: string) => void;
  onRefresh: () => void;
}

export const ExchangeRateDashboard = ({
  baseCurrency,
  currencies,
  favoriteCodes,
  snapshot,
  cachedFallback,
  fetchStatus,
  fetchError,
  isFromCache,
  onChangeBaseCurrency,
  onToggleFavorite,
  onRefresh,
}: ExchangeRateDashboardProps) => {
  const baseMeta = getCurrencyMetadata(baseCurrency);
  const benchmarkCode = baseCurrency === 'INR' ? 'USD' : 'INR';
  const benchmarkMeta = getCurrencyMetadata(benchmarkCode);

  const activeSnapshot = snapshot || cachedFallback;
  const benchmarkRate = activeSnapshot
    ? computeCrossRate(
        activeSnapshot.rates[baseCurrency] ??
          (activeSnapshot.baseCode === baseCurrency ? 1 : undefined),
        activeSnapshot.rates[benchmarkCode]
      )
    : null;

  const isLoadingInitial = fetchStatus === 'loading' && !activeSnapshot;

  return (
    <Card className="rounded-3xl">
      <div className="space-y-5">
        {/* Top Controls: Base Currency Selector & Refresh */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="w-full md:max-w-sm">
            <CurrencySelector
              label="Selected Base Currency"
              selectedCode={baseCurrency}
              currencies={currencies}
              favoriteCodes={favoriteCodes}
              onSelect={onChangeBaseCurrency}
              onToggleFavorite={onToggleFavorite}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {fetchStatus === 'success' && snapshot && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#059669]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isFromCache ? 'Cached Reference Feed' : 'Live Feed Connected'}</span>
              </span>
            )}

            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={onRefresh}
              isLoading={fetchStatus === 'loading'}
              icon={<RefreshCw className="w-4 h-4" />}
            >
              Refresh Rates
            </Button>
          </div>
        </div>

        {/* Error Alert with Retry */}
        {fetchStatus === 'error' && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Unable to fetch live exchange rates</p>
                <p className="text-rose-700 mt-0.5">
                  {fetchError || 'Network or provider error occurred.'}
                  {cachedFallback
                    ? ' Showing last locally cached snapshot separately below.'
                    : ''}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="danger"
              size="xs"
              onClick={onRefresh}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Retry
            </Button>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoadingInitial ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 animate-pulse">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-24 rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] p-4 space-y-2.5"
              >
                <div className="h-3 w-24 bg-[#E5E9F0] rounded" />
                <div className="h-5 w-36 bg-[#CBD5E1]/70 rounded" />
                <div className="h-2.5 w-28 bg-[#E5E9F0] rounded" />
              </div>
            ))}
          </div>
        ) : (
          /* Summary Metrics Strip */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Base Currency Card */}
            <div className="p-4 rounded-2xl bg-[#101827] text-white border border-[#192536]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                Base Currency
              </span>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-2xl leading-none">{baseMeta.flag}</span>
                <span className="text-xl font-extrabold text-[#D6B875]">
                  1 {baseCurrency}
                </span>
              </div>
              <p className="text-[11px] text-[#CBD5E1] mt-1 truncate">
                {baseMeta.name} ({baseMeta.country})
              </p>
            </div>

            {/* Current Reference Benchmark Rate */}
            <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                Reference Rate ({baseCurrency} → {benchmarkCode})
              </span>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="text-lg">{benchmarkMeta.flag}</span>
                <span className="text-xl font-extrabold font-mono text-[#101827]">
                  {benchmarkRate
                    ? `${formatExchangeRateDisplay(benchmarkRate)} ${benchmarkCode}`
                    : 'Unavailable'}
                </span>
              </div>
              <p className="text-[11px] text-[#5A6A80] mt-1">
                {snapshot
                  ? 'Indicative market reference'
                  : cachedFallback
                  ? 'From cached snapshot'
                  : 'Refresh to retrieve rate'}
              </p>
            </div>

            {/* Last Updated Timestamp */}
            <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#D6B875]" />
                Last Updated
              </span>
              <p className="mt-1.5 text-xs font-bold text-[#101827] leading-snug">
                {activeSnapshot?.lastUpdatedUtc || 'Unavailable'}
              </p>
              <p className="text-[11px] text-[#5A6A80] mt-1">
                {activeSnapshot
                  ? `${Object.keys(activeSnapshot.rates).length} currencies active`
                  : 'No active rate snapshot'}
              </p>
            </div>

            {/* API Provider Info */}
            <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] flex items-center gap-1">
                <Globe2 className="w-3 h-3 text-[#10B981]" />
                API Provider
              </span>
              <p className="mt-1.5 text-xs font-bold text-[#101827] truncate">
                {activeSnapshot?.provider || 'ExchangeRate-API (open.er-api.com)'}
              </p>
              <p className="text-[11px] text-[#5A6A80] mt-1 flex items-center gap-1">
                <Database className="w-3 h-3 text-[#8392A7]" />
                <span>
                  {snapshot
                    ? isFromCache
                      ? 'Cached response (15m TTL)'
                      : 'Fresh API response'
                    : cachedFallback
                    ? 'Offline fallback cache'
                    : 'Waiting for provider'}
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
