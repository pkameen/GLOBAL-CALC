import {
  RefreshCw,
  Globe2,
  Sliders,
  AlertTriangle,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { CurrencySelector } from '../currency/CurrencySelector';
import { formatExchangeRateDisplay } from '../currency/currencyCalculations';
import type {
  CurrencyMetadata,
  ExchangeRateSnapshot,
  RateFetchStatus,
} from '../currency/currencyTypes';
import { sanitizeTradeDecimal } from './tradeCalculations';
import type { ExchangeRateMode } from './tradeTypes';

interface TradeCurrencySelectorProps {
  currency: string;
  rateMode: ExchangeRateMode;
  manualExchangeRate: string;
  liveRateTxnToInr: string | null;
  currencies: CurrencyMetadata[];
  favoriteCodes: string[];
  fetchStatus: RateFetchStatus;
  fetchError: string | null;
  snapshot: ExchangeRateSnapshot | null;
  onChangeCurrency: (code: string) => void;
  onChangeRateMode: (mode: ExchangeRateMode) => void;
  onChangeManualRate: (rate: string) => void;
  onToggleFavorite: (code: string) => void;
  onRefreshRate: () => void;
}

export const TradeCurrencySelector = ({
  currency,
  rateMode,
  manualExchangeRate,
  liveRateTxnToInr,
  currencies,
  favoriteCodes,
  fetchStatus,
  fetchError,
  snapshot,
  onChangeCurrency,
  onChangeRateMode,
  onChangeManualRate,
  onToggleFavorite,
  onRefreshRate,
}: TradeCurrencySelectorProps) => {
  const isInr = currency.toUpperCase() === 'INR';

  const autoBtnClass =
    rateMode === 'automatic'
      ? 'bg-[#101827] text-white shadow-xs'
      : 'text-[#5A6A80] hover:text-[#101827]';

  const manualBtnClass =
    rateMode === 'manual'
      ? 'bg-[#D6B875] text-[#101827] font-bold shadow-xs'
      : 'text-[#5A6A80] hover:text-[#101827]';

  return (
    <div className="p-4 rounded-2xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-6">
          <CurrencySelector
            label="Transaction Currency"
            selectedCode={currency}
            currencies={currencies}
            favoriteCodes={favoriteCodes}
            onSelect={onChangeCurrency}
            onToggleFavorite={onToggleFavorite}
          />
        </div>

        <div className="md:col-span-6 space-y-1.5">
          <span className="block text-xs font-semibold text-[#4B5565]">
            Exchange Rate Mode ({currency} → INR)
          </span>
          <div className="grid grid-cols-2 w-full rounded-xl bg-white p-1 border border-[#E5E9F0] shadow-2xs gap-1">
            <button
              type="button"
              onClick={() => onChangeRateMode('automatic')}
              className={`py-2 px-2 sm:px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${autoBtnClass}`}
            >
              <Globe2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Auto<span className="hidden min-[380px]:inline">matic</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onChangeRateMode('manual')}
              className={`py-2 px-2 sm:px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${manualBtnClass}`}
            >
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                Manual<span className="hidden min-[400px]:inline"> / TT</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Exchange Rate Display / Manual Input */}
      {isInr ? (
        <div className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E9F0] text-xs text-[#5A6A80] flex items-center justify-between">
          <span>Transaction currency is INR (Domestic Base):</span>
          <strong className="font-mono text-[#101827]">1 INR = 1.00 INR</strong>
        </div>
      ) : rateMode === 'automatic' ? (
        <div className="p-3.5 rounded-xl bg-white border border-[#E5E9F0] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                Indicative Reference Rate
              </span>
              {fetchStatus === 'loading' && !liveRateTxnToInr ? (
                <span className="text-xs font-semibold text-[#5A6A80]">
                  Fetching live reference rate...
                </span>
              ) : liveRateTxnToInr ? (
                <p className="text-sm font-extrabold font-mono text-[#101827] mt-0.5">
                  1 {currency} = {formatExchangeRateDisplay(liveRateTxnToInr)} INR
                </p>
              ) : (
                <p className="text-xs font-bold text-rose-600 mt-0.5">
                  Live rate unavailable
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onRefreshRate}
              disabled={fetchStatus === 'loading'}
              className="px-3 py-1.5 rounded-lg border border-[#E5E9F0] hover:border-[#D6B875] text-xs font-semibold text-[#101827] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${fetchStatus === 'loading' ? 'animate-spin' : ''}`}
              />
              <span>Refresh Rate</span>
            </button>
          </div>

          {fetchError && !liveRateTxnToInr && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-2 text-[11px] text-rose-800">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
              <span>
                {fetchError} You can switch to <strong>Manual Bank / TT</strong> mode to enter your exact exchange rate.
              </span>
            </div>
          )}

          <div className="pt-2 border-t border-[#F0F3F7] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8392A7]">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>
                {snapshot?.lastUpdatedUtc
                  ? `Updated: ${snapshot.lastUpdatedUtc}`
                  : 'Timestamp unavailable'}
              </span>
            </span>
            <span className="text-[#9A7B38] font-medium">
              Indicative reference rate only — not a guaranteed bank TT/settlement rate.
            </span>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-xl bg-white border border-[#D6B875]/60 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="trade-manual-rate"
              className="text-xs font-bold text-[#101827] flex items-center gap-2"
            >
              <span>Manual Bank / TT Exchange Rate</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#D6B875]/20 text-[#9A7B38] border border-[#D6B875]/40">
                Custom Override
              </span>
            </label>

            {liveRateTxnToInr && (
              <button
                type="button"
                onClick={() => onChangeManualRate(liveRateTxnToInr)}
                className="text-[11px] font-semibold text-[#10B981] hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Copy Reference ({formatExchangeRateDisplay(liveRateTxnToInr)})</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 bg-[#FAFBFD] border border-[#E5E9F0] focus-within:border-[#D6B875] rounded-xl px-3 py-2">
            <span className="text-xs font-bold font-mono text-[#5A6A80] shrink-0">
              1 {currency} =
            </span>
            <input
              id="trade-manual-rate"
              type="text"
              inputMode="decimal"
              value={manualExchangeRate}
              onChange={(e) => onChangeManualRate(sanitizeTradeDecimal(e.target.value))}
              placeholder="e.g. 85.40"
              className="flex-1 min-w-0 bg-transparent text-base font-extrabold font-mono text-[#101827] focus:outline-none"
            />
            <span className="text-xs font-bold font-mono text-[#101827] shrink-0">
              INR
            </span>
          </div>
          <p className="text-[11px] text-[#5A6A80]">
            Your manual rate is preserved and never overwritten automatically.
          </p>
        </div>
      )}
    </div>
  );
};
