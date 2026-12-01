import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeftRight } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { historyService } from '../../services/firebaseService';
import { centralHistoryService } from '../history';
import { useSettings } from '../settings';
import { CurrencySelector } from './CurrencySelector';
import { CurrencyAmountInput } from './CurrencyAmountInput';
import { ConversionResult } from './ConversionResult';
import {
  buildCurrencyCatalog,
  fetchLiveExchangeRates,
} from './currencyService';
import {
  calculateDecimalConversion,
  computeCrossRate,
  formatDecimalCurrencyDisplay,
  formatExchangeRateDisplay,
} from './currencyCalculations';
import { currencyStorage, getPairKey } from './currencyStorage';
import type {
  ExchangeRateSnapshot,
  ManualPairRatesMap,
  RateFetchStatus,
  RateMode,
} from './currencyTypes';

export const CurrencyConverter = () => {
  const [searchParams] = useSearchParams();
  const { settings } = useSettings();

  const initialPrefs = useMemo(
    () =>
      currencyStorage.getPreferences({
        from:
          settings.calculators.currency.defaultSourceCurrency ||
          settings.general.defaultCurrency,
        to: settings.calculators.currency.defaultTargetCurrency,
        mode: settings.calculators.currency.defaultRateMode,
      }),
    [
      settings.calculators.currency.defaultRateMode,
      settings.calculators.currency.defaultSourceCurrency,
      settings.calculators.currency.defaultTargetCurrency,
      settings.general.defaultCurrency,
    ]
  );

  const queryFrom = searchParams.get('from')?.toUpperCase();
  const queryTo = searchParams.get('to')?.toUpperCase();

  const [amount, setAmount] = useState<string>('1000');
  const [fromCurrency, setFromCurrency] = useState<string>(
    queryFrom && /^[A-Z]{3}$/.test(queryFrom) ? queryFrom : initialPrefs.from
  );
  const [toCurrency, setToCurrency] = useState<string>(
    queryTo && /^[A-Z]{3}$/.test(queryTo) ? queryTo : initialPrefs.to
  );
  const [rateMode, setRateMode] = useState<RateMode>(initialPrefs.mode);

  const [manualRatesMap, setManualRatesMap] = useState<ManualPairRatesMap>(() =>
    currencyStorage.getManualRates()
  );
  const [customRatesMap, setCustomRatesMap] = useState<ManualPairRatesMap>(() =>
    currencyStorage.getCustomRates()
  );

  const [snapshot, setSnapshot] = useState<ExchangeRateSnapshot | null>(() =>
    currencyStorage.getCachedRates(
      queryFrom && /^[A-Z]{3}$/.test(queryFrom) ? queryFrom : initialPrefs.from
    )
  );
  const [cachedFallback, setCachedFallback] = useState<ExchangeRateSnapshot | null>(null);
  const [fetchStatus, setFetchStatus] = useState<RateFetchStatus>('idle');
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);

  const [favoriteCodes, setFavoriteCodes] = useState<string[]>(() =>
    currencyStorage.getFavoriteCurrencies()
  );

  useEffect(() => {
    currencyStorage.savePreferences({
      from: fromCurrency,
      to: toCurrency,
      mode: rateMode,
    });
  }, [fromCurrency, toCurrency, rateMode]);

  const loadRates = useCallback(
    async (base: string, forceRefresh = false, signal?: AbortSignal) => {
      setFetchStatus('loading');
      setFetchError(null);

      try {
        const result = await fetchLiveExchangeRates(base, {
          forceRefresh,
          signal,
        });

        if (result.ok) {
          setSnapshot(result.data);
          setCachedFallback(null);
          setIsFromCache(result.fromCache);
          setFetchStatus('success');
          setFetchError(null);
        } else {
          setSnapshot(null);
          setCachedFallback(result.cached);
          setIsFromCache(false);
          setFetchStatus('error');
          setFetchError(result.error);
        }
      } catch (err) {
        if (axios.isCancel(err) || (err instanceof Error && err.name === 'CanceledError')) {
          return;
        }
        setSnapshot(null);
        setFetchStatus('error');
        setFetchError('Unable to reach live exchange rate provider.');
      }
    },
    []
  );

      useEffect(() => {
        if (!settings.currency.autoRefreshRates) {
          return;
        }
        const controller = new AbortController();
        let active = true;

        Promise.resolve().then(() => {
          if (active) {
            loadRates(fromCurrency, false, controller.signal);
          }
        });

        return () => {
          active = false;
          controller.abort();
        };
      }, [fromCurrency, loadRates, settings.currency.autoRefreshRates]);

      const currencyCatalog = useMemo(() => {
        const activeRates = snapshot?.rates || cachedFallback?.rates || null;
        return buildCurrencyCatalog(activeRates);
      }, [cachedFallback, snapshot]);

      const livePairRate = useMemo(() => {
        if (!snapshot || !snapshot.rates) return null;
        if (fromCurrency === toCurrency) return '1';
        const baseVal =
          snapshot.rates[fromCurrency] ??
          (snapshot.baseCode === fromCurrency ? 1 : undefined);
        const targetVal = snapshot.rates[toCurrency];
        return computeCrossRate(baseVal, targetVal);
      }, [fromCurrency, snapshot, toCurrency]);

      const cachedFallbackRate = useMemo(() => {
        if (!cachedFallback || !cachedFallback.rates) return null;
        if (fromCurrency === toCurrency) return '1';
        const baseVal =
          cachedFallback.rates[fromCurrency] ??
          (cachedFallback.baseCode === fromCurrency ? 1 : undefined);
        const targetVal = cachedFallback.rates[toCurrency];
        return computeCrossRate(baseVal, targetVal);
      }, [cachedFallback, fromCurrency, toCurrency]);

      const currentPairKey = getPairKey(fromCurrency, toCurrency);
      const currentManualRate = manualRatesMap[currentPairKey] || '';
      const currentCustomRate = customRatesMap[currentPairKey] || '';

      const effectiveRate = useMemo(() => {
        if (rateMode === 'manual') {
          return currentManualRate.trim() !== '' ? currentManualRate.trim() : null;
        }
        if (rateMode === 'custom') {
          return currentCustomRate.trim() !== '' ? currentCustomRate.trim() : null;
        }
        return livePairRate;
    }, [currentCustomRate, currentManualRate, livePairRate, rateMode]);

  const conversion = useMemo(() => {
    if (!effectiveRate) {
      return {
        valid: false,
        amount: amount || '0',
        rate: '0',
        convertedAmount: '0',
        inverseRate: '0',
      };
    }
    return calculateDecimalConversion(amount || '0', effectiveRate);
  }, [amount, effectiveRate]);

  const targetUnsupportedError = useMemo(() => {
    if (
      rateMode === 'automatic' &&
      fetchStatus === 'success' &&
      snapshot &&
      fromCurrency !== toCurrency &&
      !snapshot.rates[toCurrency]
    ) {
      return `Currency "${toCurrency}" is not available from the live rate feed.`;
    }
    return null;
  }, [fetchStatus, fromCurrency, rateMode, snapshot, toCurrency]);

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const handleManualRateChange = (val: string) => {
    const updated = currencyStorage.saveManualRateForPair(fromCurrency, toCurrency, val);
    setManualRatesMap(updated);
  };

  const handleCustomRateChange = (val: string) => {
    const updated = currencyStorage.saveCustomRateForPair(fromCurrency, toCurrency, val);
    setCustomRatesMap(updated);
  };

  const handleUseCachedRateAsManual = (cachedRate: string) => {
    const updated = currencyStorage.saveManualRateForPair(
      fromCurrency,
      toCurrency,
      cachedRate
    );
    setManualRatesMap(updated);
    setRateMode('manual');
  };

  const handleSaveToHistory = () => {
    if (!conversion.valid || !effectiveRate) return;

    const rateSource =
      rateMode === 'manual'
          ? 'Manual Rate'
          : rateMode === 'custom'
            ? 'Custom Rate'
            : snapshot?.provider || 'open.er-api.com';

      currencyStorage.addHistoryItem({
        amount: conversion.amount,
        fromCurrency,
        toCurrency,
        rate: conversion.rate,
        convertedAmount: conversion.convertedAmount,
        rateMode,
        rateSource,
      });

    const modeTitle =
        rateMode === 'manual' ? 'Manual' : rateMode === 'custom' ? 'Custom' : 'Live';

      historyService.addRecord({
        type: 'currency',
        title: `${fromCurrency} → ${toCurrency} (${modeTitle})`,
        input: `${formatDecimalCurrencyDisplay(conversion.amount, fromCurrency, true)} ${fromCurrency} @ ${formatExchangeRateDisplay(conversion.rate)}`,
        result: `${formatDecimalCurrencyDisplay(conversion.convertedAmount, toCurrency, true)} ${toCurrency}`,
        details: {
          fromCurrency,
          toCurrency,
          amount: conversion.amount,
          rate: conversion.rate,
          convertedAmount: conversion.convertedAmount,
          rateMode,
          rateSource,
        },
      });

      const fromFormatted = formatDecimalCurrencyDisplay(conversion.amount, fromCurrency, true);
      const toFormatted = formatDecimalCurrencyDisplay(conversion.convertedAmount, toCurrency, true);
      const rateFormatted = formatExchangeRateDisplay(conversion.rate);

      centralHistoryService.save({
        category: 'currency',
        calculationType: `${modeTitle} FX Conversion`,
        title: `${fromCurrency} → ${toCurrency} Conversion`,
        description: `Converted ${fromFormatted} ${fromCurrency} to ${toFormatted} ${toCurrency} via ${rateSource}`,
        inputSummary: `${fromFormatted} ${fromCurrency} @ ${rateFormatted}`,
        mainResult: `${toFormatted} ${toCurrency}`,
        currencyOrUnit: toCurrency,
        currency: toCurrency,
        inputs: [
          { label: 'Source Currency', value: fromCurrency },
          { label: 'Target Currency', value: toCurrency },
          { label: 'Amount', value: `${fromFormatted} ${fromCurrency}` },
          { label: 'Exchange Rate', value: rateFormatted },
          { label: 'Rate Source', value: rateSource },
        ],
        formulas: [
          `1 ${fromCurrency} = ${rateFormatted} ${toCurrency}`,
          `${fromFormatted} × ${rateFormatted} = ${toFormatted} ${toCurrency}`,
        ],
        breakdown: [
          { label: 'Rate Mode', value: modeTitle },
          { label: 'Source Provider', value: rateSource },
        ],
        outputs: [{ label: 'Converted Result', value: `${toFormatted} ${toCurrency}` }],
        details: {
          fromCurrency,
          toCurrency,
          amount: conversion.amount,
          rate: conversion.rate,
          convertedAmount: conversion.convertedAmount,
          rateMode,
          rateSource,
        },
        dedupeKey: `fx_${fromCurrency}_${toCurrency}_${conversion.amount}_${conversion.rate}_${rateMode}`,
      });
    };

    const handleToggleFavoriteCurrency = (code: string) => {
      const upper = code.toUpperCase();
      setFavoriteCodes((prev) => {
        const exists = prev.includes(upper);
        const next = exists ? prev.filter((c) => c !== upper) : [...prev, upper];
        currencyStorage.saveFavoriteCurrencies(next);
        return next;
      });
    };

    const lastUpdatedText = snapshot
      ? `${snapshot.lastUpdatedUtc}${isFromCache ? ' (Cached)' : ''}`
      : null;

    return (
            <div className="max-w-xl mx-auto">
              <Card className="rounded-3xl">
                <div className="space-y-3">
                  {/* A & E: Amount Input + Rate Mode */}
                  <CurrencyAmountInput
                    amount={amount}
                    fromCurrency={fromCurrency}
                    toCurrency={toCurrency}
                    rateMode={rateMode}
                    manualRate={currentManualRate}
                    customRate={currentCustomRate}
                    liveRate={livePairRate}
                    onAmountChange={setAmount}
                    onClearAmount={() => setAmount('')}
                    onRateModeChange={setRateMode}
                    onManualRateChange={handleManualRateChange}
                    onCustomRateChange={handleCustomRateChange}
                    onSubmitConvert={handleSaveToHistory}
                  />

                      {/* B, C, D: Source / Swap / Target */}
          <div className="grid grid-cols-1 sm:grid-cols-11 gap-2.5 items-end">
                      <div className="sm:col-span-5 min-w-0">
                        <CurrencySelector
                          label="From"
                          selectedCode={fromCurrency}
                          currencies={currencyCatalog}
                          favoriteCodes={favoriteCodes}
                          onSelect={setFromCurrency}
                          onToggleFavorite={handleToggleFavoriteCurrency}
                        />
                      </div>

                        <div className="sm:col-span-1 flex justify-center">
                          <button
                            type="button"
                            onClick={handleSwapCurrencies}
                            className="w-full sm:w-11 h-11 sm:h-[56px] rounded-xl bg-[#101827] hover:bg-[#192536] text-[#D6B875] flex items-center justify-center gap-1.5 transition-all active:scale-95 border border-[#192536]"
                            title="Swap currencies"
                            aria-label="Swap source and target currencies"
                          >
                            <ArrowLeftRight className="w-4 h-4" />
                            <span className="sm:hidden text-xs font-bold text-white">Swap</span>
                          </button>
                        </div>

            <div className="sm:col-span-5 min-w-0">
                        <CurrencySelector
                          label="To"
                          selectedCode={toCurrency}
                          currencies={currencyCatalog}
                          favoriteCodes={favoriteCodes}
                          onSelect={setToCurrency}
                          onToggleFavorite={handleToggleFavoriteCurrency}
                        />
                      </div>
                  </div>

                    {/* F: Conversion Result + Amount in Words + Copy */}
          <ConversionResult
                    amount={amount}
                    fromCurrency={fromCurrency}
                    toCurrency={toCurrency}
                    convertedAmount={conversion.convertedAmount}
                    effectiveRate={effectiveRate}
                    inverseRate={conversion.inverseRate}
                    rateMode={rateMode}
                    fetchStatus={targetUnsupportedError ? 'error' : fetchStatus}
                    fetchError={targetUnsupportedError || fetchError}
                    lastUpdatedText={lastUpdatedText}
                    cachedFallback={cachedFallback}
                    cachedFallbackRate={cachedFallbackRate}
                    onUseCachedRateAsManual={handleUseCachedRateAsManual}
                    onRefreshRates={() => loadRates(fromCurrency, true)}
                    onSaveToHistory={handleSaveToHistory}
                    canSave={conversion.valid && Boolean(effectiveRate)}
                  />
              </div>
          </Card>
        </div>
        );
};
