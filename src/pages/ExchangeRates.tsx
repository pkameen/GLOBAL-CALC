import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import {
  RefreshCw,
  Clock,
  Search,
  BookmarkPlus,
  Check,
  AlertTriangle,
  Plus,
  X,
  ArrowLeftRight,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { CurrencySelector } from '../features/currency/CurrencySelector';
import {
  buildCurrencyCatalog,
  fetchLiveExchangeRates,
  getCurrencyMetadata,
} from '../features/currency/currencyService';
import { currencyStorage } from '../features/currency/currencyStorage';
import {
  computeCrossRate,
  formatExchangeRateDisplay,
} from '../features/currency/currencyCalculations';
import type {
  ExchangeRateSnapshot,
  RateFetchStatus,
} from '../features/currency/currencyTypes';
import { centralHistoryService } from '../features/history';
import { useSettings } from '../features/settings';
import { exchangeStorage, getCurrencySymbol } from '../features/exchange';

export const ExchangeRates: React.FC = () => {
  const { settings } = useSettings();
  const [baseCurrency, setBaseCurrency] = useState<string>(
    () =>
      settings.currency.defaultBaseCurrency ||
      settings.general.defaultCurrency ||
      'USD'
  );
  const [targetCurrency, setTargetCurrency] = useState<string>(() =>
    (settings.currency.defaultBaseCurrency || settings.general.defaultCurrency) === 'INR'
      ? 'USD'
      : 'INR'
  );
  const [comparisonTargets, setComparisonTargets] = useState<string[]>(() =>
    exchangeStorage.getComparisonTargets()
  );
  const [favoriteCodes, setFavoriteCodes] = useState<string[]>(() =>
    currencyStorage.getFavoriteCurrencies()
  );
  const [searchQuery, setSearchQuery] = useState('');

  const [snapshot, setSnapshot] = useState<ExchangeRateSnapshot | null>(() =>
    currencyStorage.getCachedRates('USD')
  );
  const [cachedFallback, setCachedFallback] = useState<ExchangeRateSnapshot | null>(null);
  const [fetchStatus, setFetchStatus] = useState<RateFetchStatus>('idle');
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);
  const [snapshotSaved, setSnapshotSaved] = useState(false);

  const loadRates = useCallback(
    async (base: string, forceRefresh = false, signal?: AbortSignal) => {
      setFetchStatus('loading');
      setFetchError(null);

      try {
        const res = await fetchLiveExchangeRates(base, { forceRefresh, signal });
        if (res.ok) {
          setSnapshot(res.data);
          setCachedFallback(null);
          setIsFromCache(res.fromCache);
          setFetchStatus('success');
          setFetchError(null);
          if (!res.fromCache || forceRefresh) {
            exchangeStorage.recordSnapshot(res.data, { forceRecord: forceRefresh });
          }
        } else {
          setSnapshot(null);
          setCachedFallback(res.cached);
          setIsFromCache(false);
          setFetchStatus('error');
          setFetchError(res.error);
        }
      } catch (err) {
        if (axios.isCancel(err) || (err instanceof Error && err.name === 'CanceledError')) {
          return;
        }
        setSnapshot(null);
        setFetchStatus('error');
        setFetchError('Unable to reach the live exchange rate provider.');
      }
    },
    []
  );

  useEffect(() => {
    if (!settings.currency.autoRefreshRates) return;
    const controller = new AbortController();
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        loadRates(baseCurrency, false, controller.signal);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
}, [baseCurrency, loadRates, settings.currency.autoRefreshRates]);

const activeSnapshot = snapshot || cachedFallback;

const currencyCatalog = useMemo(
  () => buildCurrencyCatalog(activeSnapshot?.rates || null),
  [activeSnapshot]
);

const getRate = useCallback(
  (from: string, to: string): string | null => {
    if (!activeSnapshot?.rates) return null;
    if (from === to) return '1';
    const fromVal =
      activeSnapshot.rates[from] ??
      (activeSnapshot.baseCode === from ? 1 : undefined);
    const toVal =
      activeSnapshot.rates[to] ??
      (activeSnapshot.baseCode === to ? 1 : undefined);
    return computeCrossRate(fromVal, toVal);
  },
  [activeSnapshot]
);

const primaryRate = getRate(baseCurrency, targetCurrency);
const inverseRate = getRate(targetCurrency, baseCurrency);
const targetMeta = getCurrencyMetadata(targetCurrency);

const filteredLookupRates = useMemo(() => {
  const q = searchQuery.trim().toLowerCase();
  if (!activeSnapshot?.rates) return [];
  const list = currencyCatalog.filter((c) => {
    if (c.code === baseCurrency || activeSnapshot.rates[c.code] === undefined) {
      return false;
    }
    if (!q) return comparisonTargets.includes(c.code);
    return (
      c.code.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q)
    );
  });
  return list.slice(0, 12).map((c) => ({
    ...c,
    symbol: getCurrencySymbol(c.code),
    rate: getRate(baseCurrency, c.code),
    isCompared: comparisonTargets.includes(c.code),
  }));
}, [activeSnapshot, baseCurrency, comparisonTargets, currencyCatalog, getRate, searchQuery]);

const handleToggleFavorite = (code: string) => {
  const upper = code.toUpperCase();
  setFavoriteCodes((prev) => {
    const exists = prev.includes(upper);
    const next = exists ? prev.filter((c) => c !== upper) : [...prev, upper];
    currencyStorage.saveFavoriteCurrencies(next);
    return next;
  });
};

const handleToggleCompare = (code: string) => {
  if (code === baseCurrency) return;
  setComparisonTargets((prev) => {
    const next = prev.includes(code)
      ? prev.filter((c) => c !== code)
      : [code, ...prev].slice(0, 10);
    exchangeStorage.saveComparisonTargets(next);
    return next;
  });
};

const handleSwapBaseTarget = () => {
  setBaseCurrency(targetCurrency);
  setTargetCurrency(baseCurrency);
};

  const handleSaveSnapshot = () => {
    if (!activeSnapshot) return;
            const watchList = Array.from(new Set([targetCurrency, ...comparisonTargets]))
      .filter((code) => code !== baseCurrency && activeSnapshot.rates[code] !== undefined)
            .slice(0, 8);

    const breakdown = watchList.map((code) => ({
              label: `1 ${baseCurrency} → ${code}`,
            value: formatExchangeRateDisplay(getRate(baseCurrency, code) || '0'),
    }));

            centralHistoryService.save({
              category: 'exchange',
            calculationType: 'FX Rate Lookup',
            title: `${baseCurrency} → ${targetCurrency} Exchange Rate`,
            description: `${activeSnapshot.provider} (${activeSnapshot.lastUpdatedUtc})`,
            inputSummary: `1 ${baseCurrency} = ${primaryRate ? formatExchangeRateDisplay(primaryRate) : '—'} ${targetCurrency}`,
            mainResult: `${primaryRate ? formatExchangeRateDisplay(primaryRate) : '—'} ${targetCurrency}`,
            currencyOrUnit: targetCurrency,
            currency: targetCurrency,
            inputs: [
            {label: 'Base Currency', value: baseCurrency },
            {label: 'Target Currency', value: targetCurrency },
            {label: 'Last Updated', value: activeSnapshot.lastUpdatedUtc },
            ],
      formulas: breakdown.map((b) => `${b.label} = ${b.value}`),
            breakdown,
            outputs: [
            {
              label: `1 ${baseCurrency} in ${targetCurrency}`,
            value: primaryRate ? formatExchangeRateDisplay(primaryRate) : '—',
        },
            ],
            details: {baseCode: baseCurrency, targetCurrency, lastUpdatedUtc: activeSnapshot.lastUpdatedUtc },
            dedupeKey: `fx_lookup_${baseCurrency}_${targetCurrency}_${activeSnapshot.lastUpdatedUtc}`,
    });

            setSnapshotSaved(true);
    setTimeout(() => setSnapshotSaved(false), 1800);
  };

            return (
            <div className="max-w-3xl mx-auto space-y-3">
              <Card className="rounded-3xl">
                <div className="space-y-3">
                  {/* Base & Target Selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-end">
                    <div className="sm:col-span-5">
                      <CurrencySelector
                        label="Base Currency"
                        selectedCode={baseCurrency}
                        currencies={currencyCatalog}
                        favoriteCodes={favoriteCodes}
                        onSelect={setBaseCurrency}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    </div>

                    <div className="sm:col-span-1 flex justify-center">
                      <button
                        type="button"
                        onClick={handleSwapBaseTarget}
                        className="w-full sm:w-11 h-11 sm:h-[56px] rounded-xl bg-[#101827] hover:bg-[#192536] text-[#D6B875] flex items-center justify-center border border-[#192536] transition-all active:scale-95"
                        title="Swap base and target currency"
                        aria-label="Swap base and target currency"
                      >
                        <ArrowLeftRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="sm:col-span-5">
                      <CurrencySelector
                        label="Target Currency"
                        selectedCode={targetCurrency}
                        currencies={currencyCatalog}
                        favoriteCodes={favoriteCodes}
                        onSelect={setTargetCurrency}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    </div>
                  </div>

          {fetchStatus === 'error' && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-2 text-xs text-rose-800"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="truncate">{fetchError || 'Live rates unavailable.'}</span>
                    </div>
                    <Button
                      type="button"
                      variant="danger"
                      size="xs"
                      onClick={() => loadRates(baseCurrency, true)}
                    >
                      Retry
                    </Button>
                  </div>
                )}

          {/* Primary Rate Card */}
          <div className="rounded-2xl bg-[#101827] text-white p-4 sm:p-5 border border-[#192536] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8392A7]">
                {targetMeta.flag} {baseCurrency} → {targetCurrency} Rate
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={() => loadRates(baseCurrency, true)}
                  isLoading={fetchStatus === 'loading'}
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                >
                  Refresh
                </Button>
                <Button
                  type="button"
                  variant="gold"
                  size="xs"
                  disabled={!activeSnapshot}
                  onClick={handleSaveSnapshot}
                  icon={
                    snapshotSaved ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <BookmarkPlus className="w-3.5 h-3.5" />
                    )
                  }
                >
                  {snapshotSaved ? 'Saved' : 'Save'}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-2xl sm:text-3xl font-extrabold font-mono text-[#D6B875]">
                1 {baseCurrency} = {primaryRate ? formatExchangeRateDisplay(primaryRate) : '—'}{' '}
                <span className="text-base text-white">{targetCurrency}</span>
              </p>
              {inverseRate && (
                <span className="text-xs font-mono text-[#CBD5E1]">
                  1 {targetCurrency} = {formatExchangeRateDisplay(inverseRate)} {baseCurrency}
                </span>
              )}
            </div>

            <div className="pt-2 border-t border-[#192536] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8392A7]">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#D6B875]" />
                {activeSnapshot
                  ? `${activeSnapshot.lastUpdatedUtc}${isFromCache ? ' (Cached)' : ''}`
                  : 'Waiting for feed'}
              </span>
              <span className="text-[#10B981]">
                {activeSnapshot?.provider || 'ExchangeRate-API'}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Compact Rate Comparison & Search Lookup */}
      <Card
        title={searchQuery ? 'Search Results' : 'Rate Comparison'}
        subtitle={`Compare ${baseCurrency} against key currencies`}
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8392A7] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any currency by code, name, or country..."
              className="w-full pl-9 pr-8 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-[#8392A7] hover:text-[#101827]"
                aria-label="Clear currency search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {!activeSnapshot ? (
            <p className="text-xs text-[#8392A7] py-4 text-center">
              Rate data unavailable. Click Refresh above.
            </p>
          ) : filteredLookupRates.length === 0 ? (
            <p className="text-xs text-[#8392A7] py-4 text-center">
              No matching currencies found.
            </p>
          ) : (
            <div className="divide-y divide-[#F0F3F7]">
              {filteredLookupRates.map((item) => (
                <div
                  key={item.code}
                  className="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => setTargetCurrency(item.code)}
                    className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-80"
                  >
                    <span className="text-lg leading-none shrink-0">{item.flag}</span>
                    <div className="min-w-0">
                      <span className="font-bold text-[#101827]">
                        {item.code}{' '}
                        <span className="font-normal text-[#8392A7]">({item.symbol})</span>
                      </span>
                      <span className="block text-[11px] text-[#5A6A80] truncate">
                        {item.name}
                      </span>
                    </div>
                  </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-extrabold text-[#101827]">
                        {item.rate ? formatExchangeRateDisplay(item.rate) : '—'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleCompare(item.code)}
                        className={`p-1.5 rounded-lg border transition-colors ${item.isCompared
                            ? 'bg-[#101827] text-[#D6B875] border-[#101827]'
                            : 'bg-[#FAFBFD] text-[#5A6A80] border-[#E5E9F0] hover:text-[#101827]'
                          }`}
                        title={item.isCompared ? 'Remove from comparison' : 'Add to comparison'}
                        aria-label={item.isCompared ? `Remove ${item.code}` : `Compare ${item.code}`}
                      >
                        {item.isCompared ? (
                          <X className="w-3 h-3" />
                        ) : (
                          <Plus className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
              ))}
                </div>
              )}
            </div>
      </Card>
    </div>
  );
};
