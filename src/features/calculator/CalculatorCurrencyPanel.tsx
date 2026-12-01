import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axios from 'axios';
import {
  ChevronDown,
  ChevronUp,
  ArrowLeftRight,
  RefreshCw,
  Copy,
  Check,
  Plus,
  X,
  Globe2,
  Sliders,
  Sparkles,
  Clock,
  AlertTriangle,
  FileText,
  BookmarkPlus,
  Search,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useSettings } from '../settings';
import {
  buildCurrencyCatalog,
  fetchLiveExchangeRates,
  getCurrencyMetadata,
} from '../currency/currencyService';
import {
  calculateSignedDecimalConversion,
  computeCrossRate,
  formatExchangeRateDisplay,
  sanitizeDecimalInput,
} from '../currency/currencyCalculations';
import { currencyStorage, getPairKey } from '../currency/currencyStorage';
import type {
  ExchangeRateSnapshot,
  ManualPairRatesMap,
  RateFetchStatus,
  RateMode,
} from '../currency/currencyTypes';
import { numberToWords } from '../../utils/numberToWords';

export interface CalculatorCurrencyConversionItem {
  targetCurrency: string;
  rateUsed: string;
  convertedAmount: string;
  formattedAmount: string;
}

export interface CalculatorCurrencySnapshotPayload {
  expression: string;
  result: string;
  baseCurrency: string;
  targetCurrencies: string[];
  rateMode: RateMode;
  rateSource: string;
  lastUpdatedUtc: string | null;
  conversions: CalculatorCurrencyConversionItem[];
  timestamp: number;
}

interface CalculatorCurrencyPanelProps {
  completedResult: string | null;
  completedExpression: string | null;
  error: string | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onSaveWithCurrency: (payload: CalculatorCurrencySnapshotPayload) => void;
  onSnapshotChange?: (payload: CalculatorCurrencySnapshotPayload | null) => void;
}

export const CalculatorCurrencyPanel = ({
  completedResult,
  completedExpression,
  error,
  isExpanded,
  onToggleExpand,
  onSaveWithCurrency,
  onSnapshotChange,
}: CalculatorCurrencyPanelProps) => {
  const { settings, formatNumber } = useSettings();
  const smartCfg = settings.calculators.smart;

  const initialPrefs = useMemo(
    () =>
      currencyStorage.getSmartCalcCurrencyPrefs({
        baseCurrency: smartCfg.defaultBaseCurrency || 'INR',
        targets: smartCfg.preferredTargetCurrencies,
        rateMode: smartCfg.defaultRateMode || 'automatic',
        settingsUpdatedAt: settings.updatedAt,
      }),
    [
      settings.updatedAt,
      smartCfg.defaultBaseCurrency,
      smartCfg.defaultRateMode,
      smartCfg.preferredTargetCurrencies,
    ]
  );

  const [baseCurrency, setBaseCurrency] = useState<string>(initialPrefs.baseCurrency);
  const [targetCurrencies, setTargetCurrencies] = useState<string[]>(initialPrefs.targets);
  const [rateMode, setRateMode] = useState<RateMode>(initialPrefs.rateMode);

  const [manualRatesMap, setManualRatesMap] = useState<ManualPairRatesMap>(() =>
    currencyStorage.getManualRates()
  );
  const [customRatesMap, setCustomRatesMap] = useState<ManualPairRatesMap>(() =>
    currencyStorage.getCustomRates()
  );

  const [snapshot, setSnapshot] = useState<ExchangeRateSnapshot | null>(() =>
    currencyStorage.getCachedRates(initialPrefs.baseCurrency)
  );
  const [fetchStatus, setFetchStatus] = useState<RateFetchStatus>('idle');
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);

  const [basePickerOpen, setBasePickerOpen] = useState(false);
  const [baseQuery, setBaseQuery] = useState('');
  const [addPickerOpen, setAddPickerOpen] = useState(false);
  const [addQuery, setAddQuery] = useState('');
  const [expandedWordsCodes, setExpandedWordsCodes] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState(false);

  const latestRequestIdRef = useRef(0);
  const activeBaseRef = useRef(baseCurrency);
  const basePickerRef = useRef<HTMLDivElement>(null);
  const addPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeBaseRef.current = baseCurrency;
  }, [baseCurrency]);

  // Persist user's active calculator currency preferences
  useEffect(() => {
    currencyStorage.saveSmartCalcCurrencyPrefs({
      baseCurrency,
      targets: targetCurrencies,
      rateMode,
    });
  }, [baseCurrency, targetCurrencies, rateMode]);

  // Click outside for searchable currency popovers
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (basePickerRef.current && !basePickerRef.current.contains(e.target as Node)) {
        setBasePickerOpen(false);
        setBaseQuery('');
      }
      if (addPickerRef.current && !addPickerRef.current.contains(e.target as Node)) {
        setAddPickerOpen(false);
        setAddQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const loadRates = useCallback(
    async (base: string, forceRefresh = false, signal?: AbortSignal) => {
      const requestId = ++latestRequestIdRef.current;
      setFetchStatus('loading');
      setFetchError(null);

      try {
        const res = await fetchLiveExchangeRates(base, { forceRefresh, signal });
        if (signal?.aborted || requestId !== latestRequestIdRef.current) return;
        if (activeBaseRef.current !== base) return;

        if (res.ok) {
          setSnapshot(res.data);
          setIsFromCache(res.fromCache);
          setFetchStatus('success');
          setFetchError(null);
        } else {
          setSnapshot(res.cached);
          setIsFromCache(Boolean(res.cached));
          setFetchStatus('error');
          setFetchError(res.error);
        }
      } catch (err) {
        if (
          axios.isCancel(err) ||
          (err instanceof Error && err.name === 'CanceledError') ||
          signal?.aborted ||
          requestId !== latestRequestIdRef.current
        ) {
          return;
        }
        setFetchStatus('error');
        setFetchError('Unable to reach live exchange rate provider.');
      }
    },
    []
  );

  // Fetch live rates only when panel is expanded in automatic mode (or base changes while expanded)
  useEffect(() => {
    if (!isExpanded || rateMode !== 'automatic' || !smartCfg.showConvertedValues) {
      return;
    }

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
  }, [baseCurrency, isExpanded, loadRates, rateMode, smartCfg.showConvertedValues]);

  const currencyCatalog = useMemo(
    () => buildCurrencyCatalog(snapshot?.rates || null),
    [snapshot]
  );

  const baseMeta = useMemo(() => getCurrencyMetadata(baseCurrency), [baseCurrency]);
  const precision = smartCfg.currencyDecimalPrecision ?? 2;

  const isValidResult = useMemo(() => {
    if (error || completedResult === null) return false;
    const clean = completedResult.trim().replace(/,/g, '');
    return /^-?(?:\d+\.?\d*|\.\d+)$/.test(clean);
  }, [completedResult, error]);

  const formattedBaseAmount = useMemo(() => {
    if (!isValidResult || completedResult === null) return null;
    return formatNumber(completedResult, precision);
  }, [completedResult, formatNumber, isValidResult, precision]);

  const resolveLiveRateForTarget = useCallback(
    (targetCode: string): string | null => {
      if (baseCurrency === targetCode) return '1';
      if (!snapshot?.rates) return null;
      const baseVal =
        snapshot.rates[baseCurrency] ??
        (snapshot.baseCode === baseCurrency ? 1 : undefined);
      const targetVal =
        snapshot.rates[targetCode] ??
        (snapshot.baseCode === targetCode ? 1 : undefined);
      return computeCrossRate(baseVal, targetVal);
    },
    [baseCurrency, snapshot]
  );

  const convertedRows = useMemo(() => {
    return targetCurrencies
      .filter((code) => code !== baseCurrency)
      .map((code) => {
        const meta = getCurrencyMetadata(code);
        const pairKey = getPairKey(baseCurrency, code);
        const liveRate = resolveLiveRateForTarget(code);

        const activeRate =
          rateMode === 'manual'
            ? manualRatesMap[pairKey]?.trim() || null
            : rateMode === 'custom'
              ? customRatesMap[pairKey]?.trim() || null
              : liveRate;

        const conversion =
          isValidResult && completedResult !== null && activeRate
            ? calculateSignedDecimalConversion(completedResult, activeRate)
            : null;

        const formattedAmount =
          conversion && conversion.valid
            ? formatNumber(conversion.convertedAmount, precision)
            : null;

        const words =
          smartCfg.showAmountInWords && conversion && conversion.valid
            ? numberToWords(conversion.convertedAmount, {
              currencyCode: code,
              currencyName: meta.name,
            })
            : '';

        return {
          code,
          meta,
          symbol: meta.symbol || code,
          pairKey,
          liveRate,
          activeRate,
          editableRate:
            rateMode === 'manual'
              ? manualRatesMap[pairKey] || ''
              : customRatesMap[pairKey] || '',
          convertedAmount: conversion?.valid ? conversion.convertedAmount : null,
          formattedAmount,
          words,
        };
      });
  }, [
    baseCurrency,
    completedResult,
    customRatesMap,
    formatNumber,
    isValidResult,
    manualRatesMap,
    precision,
    rateMode,
    resolveLiveRateForTarget,
    smartCfg.showAmountInWords,
    targetCurrencies,
  ]);

  const currentSnapshotPayload = useMemo<CalculatorCurrencySnapshotPayload | null>(() => {
    if (!isValidResult || completedResult === null || !smartCfg.showConvertedValues) {
      return null;
    }

    const validConversions: CalculatorCurrencyConversionItem[] = convertedRows
      .filter((r) => r.activeRate && r.convertedAmount !== null && r.formattedAmount !== null)
      .map((r) => ({
        targetCurrency: r.code,
        rateUsed: r.activeRate!,
        convertedAmount: r.convertedAmount!,
        formattedAmount: r.formattedAmount!,
      }));

    if (validConversions.length === 0) return null;

    return {
      expression: completedExpression || completedResult,
      result: completedResult,
      baseCurrency,
      targetCurrencies: validConversions.map((c) => c.targetCurrency),
      rateMode,
      rateSource:
        rateMode === 'manual'
          ? 'Manual Rate'
          : rateMode === 'custom'
            ? 'User-Defined Custom Rate'
            : snapshot?.provider || 'open.er-api.com',
      lastUpdatedUtc: rateMode === 'automatic' ? snapshot?.lastUpdatedUtc || null : null,
      conversions: validConversions,
      timestamp: snapshot?.fetchedAt || 0,
    };
  }, [
    baseCurrency,
    completedExpression,
    completedResult,
    convertedRows,
    isValidResult,
    rateMode,
    smartCfg.showConvertedValues,
    snapshot,
  ]);

  useEffect(() => {
    onSnapshotChange?.(currentSnapshotPayload);
  }, [currentSnapshotPayload, onSnapshotChange]);

  const handleCopy = async (key: string, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleCopyAll = () => {
    if (!isValidResult || formattedBaseAmount === null) return;
    const validRows = convertedRows.filter((r) => r.formattedAmount !== null && r.activeRate);
    if (validRows.length === 0) return;

    const modeMeta =
      rateMode === 'automatic'
        ? `Automatic / Live${snapshot?.lastUpdatedUtc ? ` • ${snapshot.lastUpdatedUtc}` : ''}`
        : rateMode === 'manual'
          ? 'Manual Rate'
          : 'User-Defined Custom Rate';

    const lines = [
      'Calculator Result:',
      `${baseCurrency} ${formattedBaseAmount}`,
      '',
      `Converted Values (${modeMeta}):`,
      ...validRows.map(
        (r) =>
          `${r.code} ${r.formattedAmount} (1 ${baseCurrency} = ${formatExchangeRateDisplay(r.activeRate!)} ${r.code})`
      ),
    ];

    handleCopy('ALL', lines.join('\n'));
  };

  const handleRateInputChange = (targetCode: string, val: string) => {
    const clean = sanitizeDecimalInput(val);
    if (rateMode === 'manual') {
      setManualRatesMap(
        currencyStorage.saveManualRateForPair(baseCurrency, targetCode, clean)
      );
    } else if (rateMode === 'custom') {
      setCustomRatesMap(
        currencyStorage.saveCustomRateForPair(baseCurrency, targetCode, clean)
      );
    }
  };

  const handleSwapBaseAndTarget = (targetCode: string) => {
    setTargetCurrencies((prev) =>
      Array.from(
        new Set(prev.map((c) => (c === targetCode ? baseCurrency : c)))
      ).filter((c) => c !== targetCode)
    );
    setBaseCurrency(targetCode);
  };

  const handleAddTargetCurrency = (code: string) => {
    const upper = code.toUpperCase();
    if (upper === baseCurrency) return;
    setTargetCurrencies((prev) => (prev.includes(upper) ? prev : [...prev, upper]));
    setAddPickerOpen(false);
    setAddQuery('');
  };

  const handleRemoveTargetCurrency = (code: string) => {
    setTargetCurrencies((prev) => prev.filter((c) => c !== code));
  };

  const toggleAllWords = () => {
    const anyOpen = convertedRows.some((r) => expandedWordsCodes[r.code]);
    if (anyOpen) {
      setExpandedWordsCodes({});
    } else {
      const next: Record<string, boolean> = {};
      convertedRows.forEach((r) => {
        next[r.code] = true;
      });
      setExpandedWordsCodes(next);
    }
  };

  const filteredBaseOptions = useMemo(() => {
    const q = baseQuery.trim().toLowerCase();
    if (!q) return currencyCatalog;
    return currencyCatalog.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [baseQuery, currencyCatalog]);

  const availableTargetOptions = useMemo(() => {
    const q = addQuery.trim().toLowerCase();
    return currencyCatalog.filter((c) => {
      if (c.code === baseCurrency || targetCurrencies.includes(c.code)) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
      );
    });
  }, [addQuery, baseCurrency, currencyCatalog, targetCurrencies]);

  if (!smartCfg.showConvertedValues) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech overflow-visible">
      {/* Compact Collapsible Header */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFBFD] rounded-2xl transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#101827] text-[#D6B875] flex items-center justify-center shrink-0">
            <Globe2 className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#101827] block">
              Convert Result
            </span>
            <span className="text-[11px] font-mono text-[#5A6A80] truncate block">
              {error
                ? 'Calculation error'
                : formattedBaseAmount !== null
                  ? `${baseMeta.symbol || baseCurrency} ${formattedBaseAmount} ${baseCurrency} → ${convertedRows.length} currencies`
                  : `Base: ${baseCurrency} • ${targetCurrencies.length} currencies`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-xs font-semibold text-[#5A6A80]">
          <span className="hidden sm:inline text-[11px]">
            {isExpanded ? 'Hide' : 'Expand'}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Collapsible Multi-Currency Workspace */}
      {isExpanded && (
        <div className="px-3.5 pb-4 pt-3 border-t border-[#F0F3F7] space-y-3 animate-page-in">
          {/* Base Amount + Searchable Base Currency Selector */}
          <div className="p-3 rounded-xl bg-[#101827] text-white flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                Base Amount
              </span>
              {error ? (
                <p className="text-xs font-semibold text-rose-300 mt-0.5">
                  Invalid calculation ({error})
                </p>
              ) : formattedBaseAmount !== null ? (
                <p className="text-lg sm:text-xl font-extrabold font-mono text-[#D6B875] break-all">
                  {baseMeta.symbol && baseMeta.symbol !== baseCurrency
                    ? `${baseMeta.symbol}`
                    : `${baseCurrency} `}
                  {formattedBaseAmount}{' '}
                  <span className="text-xs font-bold text-white/80">{baseCurrency}</span>
                </p>
              ) : (
                <p className="text-xs text-[#CBD5E1] mt-0.5">
                  Press = to convert a completed result
                </p>
              )}
            </div>

            {/* Searchable Base Currency Picker */}
            <div ref={basePickerRef} className="relative">
              <button
                type="button"
                onClick={() => setBasePickerOpen((prev) => !prev)}
                className="px-2.5 py-1.5 rounded-lg bg-[#192536] hover:bg-[#223247] border border-[#2A3B52] text-xs font-bold text-white inline-flex items-center gap-1.5"
                aria-label="Change base currency"
              >
                <span>{baseMeta.flag}</span>
                <span>{baseCurrency}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#D6B875]" />
              </button>

              {basePickerOpen && (
                  <div className="absolute right-0 mt-1.5 w-[min(16rem,calc(100vw-3rem))] bg-white text-[#101827] rounded-xl border border-[#E5E9F0] shadow-xl z-50 overflow-hidden">
                    <div className="p-2 border-b border-[#F0F3F7] bg-[#FAFBFD]">
                      <div className="relative flex items-center">
                        <Search className="w-3.5 h-3.5 text-[#8392A7] absolute left-2.5 pointer-events-none" />
                        <input
                          type="text"
                          autoFocus
                          value={baseQuery}
                          onChange={(e) => setBaseQuery(e.target.value)}
                          placeholder="Search base currency..."
                          className="w-full pl-8 pr-2 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs text-[#101827] focus:outline-none focus:border-[#D6B875]"
                        />
                      </div>
                    </div>
                    <div className="max-h-56 overflow-y-auto p-1 space-y-0.5">
                      {filteredBaseOptions.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setBaseCurrency(c.code);
                            setBasePickerOpen(false);
                            setBaseQuery('');
                          }}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between gap-2 ${c.code === baseCurrency
                              ? 'bg-[#101827] text-white'
                              : 'hover:bg-[#F5F7FA]'
                            }`}
                        >
                          <span className="truncate">
                            {c.flag} <strong>{c.code}</strong> — {c.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
              )}
                </div>
          </div>

            {/* Exchange Rate Mode Bar */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Calculator currency rate mode"
                className="grid grid-cols-3 w-full sm:w-auto rounded-xl bg-[#F5F7FA] p-0.5 border border-[#E5E9F0]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={rateMode === 'automatic'}
                  onClick={() => setRateMode('automatic')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-all ${rateMode === 'automatic'
                      ? 'bg-[#101827] text-white shadow-xs'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                    }`}
                >
                  <Globe2 className="w-3 h-3" />
                  <span>Live</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rateMode === 'manual'}
                  onClick={() => setRateMode('manual')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-all ${rateMode === 'manual'
                      ? 'bg-[#D6B875] text-[#101827] font-bold shadow-xs'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                    }`}
                >
                  <Sliders className="w-3 h-3" />
                  <span>Manual</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rateMode === 'custom'}
                  onClick={() => setRateMode('custom')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-all ${rateMode === 'custom'
                      ? 'bg-[#10B981] text-white font-bold shadow-xs'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                    }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Custom</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[#5A6A80]">
                {rateMode === 'automatic' ? (
                  <>
                    <Clock className="w-3 h-3 text-[#D6B875]" />
                    <span className="truncate max-w-[160px]">
                      {fetchStatus === 'loading'
                        ? 'Updating...'
                        : snapshot?.lastUpdatedUtc
                          ? `${snapshot.lastUpdatedUtc}${isFromCache ? ' (Cached)' : ''}`
                          : 'No live rate yet'}
                    </span>
                    <button
                      type="button"
                      onClick={() => loadRates(baseCurrency, true)}
                      disabled={fetchStatus === 'loading'}
                      className="p-1 rounded-lg hover:bg-[#F5F7FA] text-[#101827] disabled:opacity-50"
                      title="Refresh live exchange rates"
                      aria-label="Refresh live exchange rates"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${fetchStatus === 'loading' ? 'animate-spin' : ''}`}
                      />
                    </button>
                  </>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-[#FAFBFD] border border-[#E5E9F0] text-[10px] font-bold text-[#101827]">
                    {rateMode === 'manual' ? 'Manual Rate' : 'User-Defined Custom Rate'}
                  </span>
                )}
              </div>
            </div>

            {rateMode === 'automatic' && fetchStatus === 'error' && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  <span className="truncate">{fetchError || 'Live rates unavailable.'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => loadRates(baseCurrency, true)}
                  className="font-bold underline shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Compact Converted Currencies List */}
            <div className="space-y-1.5">
              {convertedRows.map((row) => {
                const showWords = Boolean(expandedWordsCodes[row.code]);
                return (
                  <div
                    key={row.code}
                    className="p-2.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] hover:border-[#D6B875]/60 transition-colors space-y-1.5"
                  >
                      <div className="flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-2">
                        {/* Left: Flag + Code + Rate */}
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base leading-none shrink-0" aria-hidden="true">
                            {row.meta.flag}
                          </span>
                          <div className="min-w-0">
                            <span className="text-xs font-extrabold text-[#101827] block leading-tight">
                              {row.code}
                            </span>
                            {rateMode === 'automatic' && (
                                <span className="text-[10px] font-mono tabular-nums text-[#8392A7] block truncate">
                                  {row.activeRate
                                    ? `1 ${baseCurrency} = ${formatExchangeRateDisplay(row.activeRate)}`
                                    : 'Rate unavailable'}
                                </span>
                        )}
                              </div>
                    </div>

                          {/* Right: Value + Actions */}
                              <div className="flex items-center justify-between min-[380px]:justify-end gap-1.5 shrink-0">
                                <div className="min-[380px]:text-right">
                                  {row.formattedAmount !== null ? (
                                      <span className="text-xs sm:text-sm font-extrabold font-mono tabular-nums text-[#101827]">
                                        {row.symbol !== row.code ? `${row.symbol} ` : `${row.code} `}
                                        {row.formattedAmount}
                                      </span>
                                      ) : (
                                      <span className="text-[11px] font-semibold text-[#8392A7]">
                                        {!isValidResult ? '—' : 'Rate unavailable'}
                                      </span>
                        )}
                                    </div>

                                    <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
                                      {/* Swap base with this target */}
                                      <button
                                        type="button"
                                        onClick={() => handleSwapBaseAndTarget(row.code)}
                                        className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-white transition-colors"
                                        title={`Set ${row.code} as base currency`}
                                        aria-label={`Swap ${baseCurrency} and ${row.code}`}
                                      >
                                        <ArrowLeftRight className="w-3.5 h-3.5" />
                                      </button>

                        {/* Words Toggle */}
                                        {smartCfg.showAmountInWords && row.words && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setExpandedWordsCodes((prev) => ({
                                                ...prev,
                                                [row.code]: !prev[row.code],
                                              }))
                                            }
                                            className={`p-1.5 rounded-lg transition-colors ${showWords
                                                ? 'bg-[#101827] text-[#D6B875]'
                                                : 'text-[#5A6A80] hover:text-[#101827] hover:bg-white'
                                              }`}
                                            title="Show amount in words"
                                            aria-label={`Toggle amount in words for ${row.code}`}
                                          >
                                            <FileText className="w-3.5 h-3.5" />
                                          </button>
                                        )}

                                        {/* Copy Converted Amount */ }
                                        < button
                          type="button"
                                      disabled={row.formattedAmount === null}
                                      onClick={() =>
                                        row.formattedAmount !== null &&
                                        handleCopy(
                                          `val_${row.code}`,
                                          `${row.symbol !== row.code ? row.symbol + ' ' : ''}${row.formattedAmount} ${row.code}`
                                        )
                                      }
                                      className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-white disabled:opacity-40 transition-colors"
                                      title={`Copy ${row.code} value`}
                                      aria-label={`Copy ${row.code} converted value`}
                        >
                                      {copiedKey === `val_${row.code}` ? (
                                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>

                                  {/* Remove Target */}
                                  {convertedRows.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveTargetCurrency(row.code)}
                                      className="p-1.5 rounded-lg text-[#8392A7] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                      title={`Remove ${row.code}`}
                                      aria-label={`Remove ${row.code}`}
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Manual / Custom Inline Rate Editor */}
                            {(rateMode === 'manual' || rateMode === 'custom') && (
                              <div className="flex items-center gap-1.5 pt-1 border-t border-[#E5E9F0]/70">
                                <span className="text-[10px] font-mono text-[#5A6A80] shrink-0">
                                  1 {baseCurrency} =
                                </span>
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  value={row.editableRate}
                                  onChange={(e) => handleRateInputChange(row.code, e.target.value)}
                                  placeholder={
                                    rateMode === 'custom' ? 'Custom rate' : 'Manual rate'
                                  }
                                  aria-label={`${rateMode} rate for ${baseCurrency} to ${row.code}`}
                                  className="flex-1 min-w-0 px-2 py-1 bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-lg text-xs font-mono font-bold text-[#101827] focus:outline-none"
                                />
                                <span className="text-[10px] font-mono font-bold text-[#101827] shrink-0">
                                  {row.code}
                                </span>
                                {row.liveRate && (
                                  <button
                                    type="button"
                                    onClick={() => handleRateInputChange(row.code, row.liveRate!)}
                                    className="text-[10px] font-semibold text-[#10B981] hover:underline shrink-0"
                                    title="Prefill with live rate"
                                  >
                                    Use Live
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Collapsible Amount in Words */}
                            {smartCfg.showAmountInWords && showWords && row.words && (
                              <div className="pt-1.5 border-t border-[#E5E9F0]/70 flex items-start justify-between gap-2 text-[11px] text-[#4B5565]">
                                <span className="leading-snug">{row.words}</span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(`words_${row.code}`, row.words)}
                                  className="px-1.5 py-0.5 rounded bg-white border border-[#E5E9F0] text-[10px] font-semibold text-[#101827] hover:border-[#D6B875] inline-flex items-center gap-1 shrink-0"
                                  title="Copy amount in words"
                                >
                                  {copiedKey === `words_${row.code}` ? (
                                    <Check className="w-3 h-3 text-[#10B981]" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                  <span>{copiedKey === `words_${row.code}` ? 'Copied' : 'Words'}</span>
                                </button>
                              </div>
                            )}
                          </div>
                          );
            })}
                        </div>

                        {/* Footer Controls: Add Currency, Toggle All Words, Copy All, Save */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F0F3F7]">
                          {/* Add Currency Searchable Popover */}
                          <div ref={addPickerRef} className="relative">
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              onClick={() => setAddPickerOpen((prev) => !prev)}
                              icon={<Plus className="w-3.5 h-3.5 text-[#D6B875]" />}
                            >
                              Add Currency
                            </Button>

                            {addPickerOpen && (
                <div className="absolute left-0 bottom-full mb-1.5 w-[min(16rem,calc(100vw-3rem))] bg-white rounded-xl border border-[#E5E9F0] shadow-xl z-50 overflow-hidden">
                  <div className="p-2 border-b border-[#F0F3F7] bg-[#FAFBFD]">
                    <div className="relative flex items-center">
                      <Search className="w-3.5 h-3.5 text-[#8392A7] absolute left-2.5 pointer-events-none" />
                      <input
                        type="text"
                        autoFocus
                        value={addQuery}
                        onChange={(e) => setAddQuery(e.target.value)}
                        placeholder="Search currency or country..."
                        className="w-full pl-8 pr-2 py-1.5 bg-white border border-[#E5E9F0] rounded-lg text-xs text-[#101827] focus:outline-none focus:border-[#D6B875]"
                      />
                    </div>
                  </div>
                  <div className="max-h-56 overflow-y-auto p-1 space-y-0.5">
                    {availableTargetOptions.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#8392A7]">
                        No matching currencies
                      </p>
                    ) : (
                      availableTargetOptions.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleAddTargetCurrency(c.code)}
                          className="w-full px-2.5 py-1.5 rounded-lg text-left text-xs hover:bg-[#F5F7FA] flex items-center gap-2"
                        >
                          <span>{c.flag}</span>
                          <span className="font-bold text-[#101827]">{c.code}</span>
                          <span className="text-[#5A6A80] truncate">{c.name}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {smartCfg.showAmountInWords && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={!isValidResult}
                  onClick={toggleAllWords}
                  icon={<FileText className="w-3.5 h-3.5" />}
                >
                  Words
                </Button>
              )}

              <Button
                type="button"
                variant="secondary"
                size="xs"
                disabled={!currentSnapshotPayload}
                onClick={handleCopyAll}
                icon={
                  copiedKey === 'ALL' ? (
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )
                }
              >
                {copiedKey === 'ALL' ? 'Copied All' : 'Copy All'}
              </Button>

              <Button
                type="button"
                variant="gold"
                size="xs"
                disabled={!currentSnapshotPayload}
                onClick={() => {
                  if (!currentSnapshotPayload) return;
                  onSaveWithCurrency({
                    ...currentSnapshotPayload,
                    timestamp: Date.now(),
                  });
                  setSavedSnapshot(true);
                  setTimeout(() => setSavedSnapshot(false), 1800);
                }}
                icon={
                  savedSnapshot ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <BookmarkPlus className="w-3.5 h-3.5" />
                  )
                }
              >
                {savedSnapshot ? 'Saved' : 'Save'}
              </Button>
            </div>
          </div>
                        </div>
      )}
                      </div>
                      );
};
