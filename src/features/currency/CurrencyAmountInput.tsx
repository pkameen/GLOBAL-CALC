import { X, Sliders, Globe2, Sparkles, RotateCcw } from 'lucide-react';
import { sanitizeDecimalInput } from './currencyCalculations';
import type { RateMode } from './currencyTypes';

interface CurrencyAmountInputProps {
  amount: string;
  fromCurrency: string;
  toCurrency: string;
  rateMode: RateMode;
  manualRate: string;
  customRate: string;
  liveRate: string | null;
  onAmountChange: (value: string) => void;
  onClearAmount: () => void;
  onRateModeChange: (mode: RateMode) => void;
  onManualRateChange: (value: string) => void;
  onCustomRateChange: (value: string) => void;
  onSubmitConvert?: () => void;
}

export const CurrencyAmountInput = ({
  amount,
  fromCurrency,
  toCurrency,
  rateMode,
  manualRate,
  customRate,
  liveRate,
  onAmountChange,
  onClearAmount,
  onRateModeChange,
  onManualRateChange,
  onCustomRateChange,
  onSubmitConvert,
}: CurrencyAmountInputProps) => {
  const activeEditableRate = rateMode === 'custom' ? customRate : manualRate;
  const handleEditableRateChange =
    rateMode === 'custom' ? onCustomRateChange : onManualRateChange;

  return (
      <div className="space-y-3.5">
        {/* Clean Amount Input */}
        <div>
          <label
            htmlFor="currency-amount-input"
            className="block text-xs font-semibold text-[#4B5565] mb-1.5"
          >
            Amount ({fromCurrency})
          </label>

          <div className="relative flex items-center">
              <span className="absolute left-3 text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-lg bg-[#101827] text-[#D6B875] select-none">
                {fromCurrency}
              </span>
              <input
                id="currency-amount-input"
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={(e) => onAmountChange(sanitizeDecimalInput(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && onSubmitConvert) {
                    e.preventDefault();
                    onSubmitConvert();
                  }
                }}
                placeholder="0.00"
                className="w-full pl-18 pr-10 py-3 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] focus:ring-2 focus:ring-[#D6B875]/30 rounded-xl text-2xl sm:text-3xl font-extrabold font-mono text-[#101827] focus:outline-none transition-all"
              />
              {amount && (
                <button
                  type="button"
                  onClick={onClearAmount}
                  className="absolute right-2.5 p-1.5 rounded-lg text-[#8392A7] hover:text-[#101827] hover:bg-[#E5E9F0]/60 transition-colors"
                  aria-label="Clear amount"
                  title="Clear amount"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
          </div>
        </div>

            {/* Exchange Rate Mode Selector (Automatic / Manual / Custom) */}
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0] space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#4B5565]">
                  Exchange Rate Mode
                </span>

                  <div
                    role="tablist"
                    aria-label="Exchange rate mode"
                    className="grid grid-cols-3 rounded-xl bg-white p-0.5 border border-[#E5E9F0] w-full sm:w-auto"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={rateMode === 'automatic'}
                      onClick={() => onRateModeChange('automatic')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-all ${rateMode === 'automatic'
                          ? 'bg-[#101827] text-white shadow-xs'
                          : 'text-[#5A6A80] hover:text-[#101827]'
                        }`}
                    >
                      <Globe2 className="w-3.5 h-3.5" />
                      <span>Live</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={rateMode === 'manual'}
                      onClick={() => onRateModeChange('manual')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-all ${rateMode === 'manual'
                          ? 'bg-[#D6B875] text-[#101827] font-bold shadow-xs'
                          : 'text-[#5A6A80] hover:text-[#101827]'
                        }`}
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>Manual</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={rateMode === 'custom'}
                      onClick={() => onRateModeChange('custom')}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-all ${rateMode === 'custom'
                          ? 'bg-[#10B981] text-white font-bold shadow-xs'
                          : 'text-[#5A6A80] hover:text-[#101827]'
                        }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Custom</span>
                    </button>
                  </div>
                </div>

                    {(rateMode === 'manual' || rateMode === 'custom') && (
                      <div className="pt-2 border-t border-[#E5E9F0] space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor="manual-rate-input"
                            className="text-[11px] font-semibold text-[#101827]"
                          >
                            {rateMode === 'manual' ? 'Manual Rate' : 'Custom Rate'} (1 {fromCurrency} → {toCurrency})
                          </label>

                          {liveRate && (
                            <button
                              type="button"
                              onClick={() => handleEditableRateChange(liveRate)}
                              className="text-[11px] font-semibold text-[#10B981] hover:underline inline-flex items-center gap-1"
                              title="Copy current live rate into this mode"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Use Live ({liveRate})</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2 bg-white border border-[#D6B875]/60 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[#D6B875]/30">
                          <span className="text-xs font-bold text-[#5A6A80] shrink-0 font-mono">
                            1 {fromCurrency} =
                          </span>
                          <input
                            id="manual-rate-input"
                            type="text"
                            inputMode="decimal"
                            value={activeEditableRate}
                            onChange={(e) => handleEditableRateChange(sanitizeDecimalInput(e.target.value))}
                            placeholder="Enter rate"
                            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base font-extrabold font-mono text-[#101827] focus:outline-none"
                          />
                          <span className="text-xs font-bold text-[#101827] shrink-0 font-mono">
                            {toCurrency}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
    </div>
              );
};
