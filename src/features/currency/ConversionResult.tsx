import { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  BookmarkPlus,
  AlertTriangle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { useSettings } from '../settings';
import { getCurrencyMetadata } from './currencyService';
import { formatExchangeRateDisplay } from './currencyCalculations';
import { numberToWords } from '../../utils/numberToWords';
import type { ExchangeRateSnapshot, RateFetchStatus, RateMode } from './currencyTypes';

interface ConversionResultProps {
  amount: string;
  fromCurrency: string;
  toCurrency: string;
  convertedAmount: string;
  effectiveRate: string | null;
  inverseRate: string;
  rateMode: RateMode;
  fetchStatus: RateFetchStatus;
  fetchError: string | null;
  lastUpdatedText: string | null;
  cachedFallback: ExchangeRateSnapshot | null;
  cachedFallbackRate: string | null;
  onUseCachedRateAsManual?: (rate: string) => void;
  onRefreshRates?: () => void;
  onSaveToHistory: () => void;
  canSave: boolean;
}

export const ConversionResult = ({
  amount,
  fromCurrency,
  toCurrency,
  convertedAmount,
  effectiveRate,
  rateMode,
  fetchStatus,
  fetchError,
  lastUpdatedText,
  cachedFallback,
  cachedFallbackRate,
  onUseCachedRateAsManual,
  onRefreshRates,
  onSaveToHistory,
  canSave,
}: ConversionResultProps) => {
  const { settings, formatNumber } = useSettings();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const displayDecimals = settings.currency.currencyDecimalPrecision;
  const formattedAmount = formatNumber(amount || '0', displayDecimals);
  const formattedResult = formatNumber(convertedAmount || '0', displayDecimals);
  const targetMeta = useMemo(() => getCurrencyMetadata(toCurrency), [toCurrency]);
  const currencySymbol = targetMeta.symbol || toCurrency;

  const amountInWords = useMemo(() => {
    if (!canSave || !convertedAmount) return '';
    return numberToWords(convertedAmount, {
      currencyCode: toCurrency,
      currencyName: targetMeta.name,
    });
  }, [canSave, convertedAmount, targetMeta.name, toCurrency]);

  const handleCopy = async () => {
    const textToCopy = `${formattedResult} ${toCurrency}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const el = document.createElement('textarea');
        el.value = textToCopy;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSave = () => {
    onSaveToHistory();
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const isAutoUnavailable =
    rateMode === 'automatic' && fetchStatus === 'error' && !effectiveRate;

  const isEditableEmpty =
    (rateMode === 'manual' || rateMode === 'custom') && !effectiveRate;

  return (
              <div className="relative overflow-hidden rounded-2xl bg-[#101827] text-white p-4 sm:p-5 border border-[#192536] shadow-lg space-y-3">
                {/* Status & Actions Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#192536]">
                  <div className="flex items-center gap-1.5">
                    {rateMode === 'automatic' ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#10B981]/15 border border-[#10B981]/30 text-[10px] font-bold uppercase tracking-wider text-[#10B981]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                        {fetchStatus === 'loading' ? 'Updating...' : 'Live Rate'}
                      </span>
                    ) : (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#D6B875]/20 border border-[#D6B875]/40 text-[10px] font-bold uppercase tracking-wider text-[#D6B875]">
              {rateMode === 'manual' ? 'Manual Rate' : 'Custom Rate'}
            </span>
          )}

          {rateMode === 'automatic' && onRefreshRates && (
            <button
              type="button"
              onClick={onRefreshRates}
              disabled={fetchStatus === 'loading'}
              className="p-1.5 rounded-lg text-[#8392A7] hover:text-white hover:bg-[#192536] transition-colors disabled:opacity-50"
              title="Refresh live exchange rates"
              aria-label="Refresh live exchange rates"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${fetchStatus === 'loading' ? 'animate-spin' : ''}`}
              />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="secondary"
            size="xs"
            disabled={!canSave}
            onClick={handleCopy}
            icon={
              copied ? (
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )
            }
          >
            {copied ? 'Copied' : 'Copy'}
          </Button>

          <Button
            type="button"
            variant="gold"
            size="xs"
            disabled={!canSave}
            onClick={handleSave}
            icon={
              saved ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <BookmarkPlus className="w-3.5 h-3.5" />
              )
            }
          >
            {saved ? 'Saved' : 'Save'}
          </Button>
        </div>
      </div>

                    {/* Main Output */}
                    {isAutoUnavailable ? (
                          <div className="space-y-2.5 py-1">
                            <div className="flex items-start gap-2 text-rose-300 bg-rose-950/40 border border-rose-800/60 rounded-xl p-3 text-xs">
                              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                              <div>
                                  <p className="font-bold text-rose-200">Live rate unavailable</p>
                                  <p className="text-[11px] text-rose-300/90 mt-0.5">
                                    {fetchError || 'Unable to fetch live rates.'}
                                  </p>
                              </div>
                            </div>

          {cachedFallback && cachedFallbackRate && onUseCachedRateAsManual && (
                              <button
                                type="button"
                                onClick={() => onUseCachedRateAsManual(cachedFallbackRate)}
                                className="text-[11px] font-semibold text-[#10B981] hover:underline"
                              >
                                Use cached rate ({formatExchangeRateDisplay(cachedFallbackRate)}) in Manual Mode →
                              </button>
                            )}
                          </div>
                            ) : isEditableEmpty ? (
                            <div className="py-3 text-center text-xs text-[#CBD5E1]">
                              Enter a {rateMode} rate for 1 {fromCurrency} in {toCurrency} above.
                            </div>
                            ) : (
                              <div className="space-y-2.5 animate-result-pop">
                                <div>
                                    <p className="text-xs text-[#8392A7] font-mono">
                                      {formattedAmount} {fromCurrency} =
                                    </p>
                                        <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                                          <span className="text-3xl sm:text-4xl font-extrabold font-mono tracking-tight text-[#D6B875] break-all">
                                            {currencySymbol !== toCurrency ? `${currencySymbol} ` : ''}
                                            {formattedResult}
                                          </span>
                                          <span className="text-base font-bold text-white/90">{toCurrency}</span>
                                        </div>
                                    </div>

                                    {/* Exchange Rate & Last Updated */}
                                    {effectiveRate && (
                                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#192536] text-[11px]">
                                          <span className="font-mono font-semibold text-white">
                                            1 {fromCurrency} = {formatExchangeRateDisplay(effectiveRate)} {toCurrency}
                                          </span>
                                          <span className="inline-flex items-center gap-1 text-[#8392A7]">
                                            <Clock className="w-3 h-3 text-[#D6B875]" />
                                            {rateMode === 'automatic'
                                              ? lastUpdatedText || 'Updating...'
                                              : rateMode === 'manual'
                                                ? 'Manual override'
                                                : 'Custom rate'}
                                          </span>
                                        </div>
          )}

                                        {/* Compact Amount in Words */}
                                        {amountInWords && (
                                          <div className="px-3 py-2 rounded-xl bg-[#192536]/80 border border-[#24344B] text-[11px] text-[#CBD5E1]">
                                            <span className="text-[10px] uppercase tracking-wider text-[#8392A7] font-bold mr-1.5">
                                              In Words:
                                            </span>
                                            <span className="font-medium text-white">{amountInWords}</span>
                                          </div>
                                        )}
                                      </div>
                                    )}
                                </div>
                                );
};
