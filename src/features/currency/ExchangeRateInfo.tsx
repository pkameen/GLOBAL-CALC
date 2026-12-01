import { Info, ShieldAlert, Globe2, Sliders, Clock, ArrowRight } from 'lucide-react';
import { Card } from '../../components/common/Card';
import {
  calculateDecimalConversion,
  computeCrossRate,
  formatDecimalCurrencyDisplay,
  formatExchangeRateDisplay,
} from './currencyCalculations';
import { getCurrencyMetadata } from './currencyService';
import type { ExchangeRateSnapshot, RateMode } from './currencyTypes';

interface ExchangeRateInfoProps {
  amount: string;
  fromCurrency: string;
  toCurrency: string;
  effectiveRate: string | null;
  rateMode: RateMode;
  snapshot: ExchangeRateSnapshot | null;
  onSelectTargetCurrency: (code: string) => void;
}

const COMPARISON_CODES = ['USD', 'INR', 'EUR', 'GBP', 'AED', 'SAR', 'JPY', 'SGD', 'AUD', 'CAD'];

export const ExchangeRateInfo = ({
  amount,
  fromCurrency,
  toCurrency,
  effectiveRate,
  rateMode,
  snapshot,
  onSelectTargetCurrency,
}: ExchangeRateInfoProps) => {
  const fromMeta = getCurrencyMetadata(fromCurrency);
  const toMeta = getCurrencyMetadata(toCurrency);

  const comparisonList = COMPARISON_CODES.filter((c) => c !== fromCurrency).slice(0, 6);

  const rateSourceText =
    rateMode === 'manual'
      ? 'Manual Custom Input (User Defined)'
      : snapshot?.provider || 'ExchangeRate-API (open.er-api.com)';

  const updatedTimestampText =
    rateMode === 'manual'
      ? 'Custom user override active'
      : snapshot?.lastUpdatedUtc || 'Unavailable';

  return (
    <div className="space-y-6">
      <Card
        title="Exchange Rate Information"
        subtitle="Pair specification, rate provenance, and multi-currency comparison"
        badge={
          <span
            className={
              rateMode === 'manual'
                ? 'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#D6B875]/20 text-[#9A7B38] border border-[#D6B875]/40'
                : 'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-[#059669] border border-emerald-200'
            }
          >
            {rateMode === 'manual' ? 'Manual Mode' : 'Automatic Mode'}
          </span>
        }
      >
        <div className="space-y-5">
          {/* Rate Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                Selected Pair
              </span>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-extrabold text-[#101827]">
                <span>{fromMeta.flag}</span>
                <span>{fromCurrency}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#D6B875]" />
                <span>{toMeta.flag}</span>
                <span>{toCurrency}</span>
              </div>
              <p className="text-[11px] text-[#5A6A80] mt-0.5 truncate">
                {fromMeta.name} to {toMeta.name}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                Current Available Rate
              </span>
              <p className="mt-1 text-sm font-extrabold font-mono text-[#101827]">
                {effectiveRate
                  ? `1 ${fromCurrency} = ${formatExchangeRateDisplay(effectiveRate)} ${toCurrency}`
                  : 'Rate unavailable'}
              </p>
              <p className="text-[11px] text-[#5A6A80] mt-0.5">
                {rateMode === 'manual' ? 'User-entered rate' : 'Mid-market reference'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                Rate Source
              </span>
              <p className="mt-1 text-xs font-bold text-[#101827] flex items-center gap-1.5">
                {rateMode === 'manual' ? (
                  <Sliders className="w-3.5 h-3.5 text-[#D6B875] shrink-0" />
                ) : (
                  <Globe2 className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                )}
                <span className="truncate">{rateSourceText}</span>
              </p>
              <p className="text-[11px] text-[#5A6A80] mt-0.5">
                {rateMode === 'manual' ? 'Manual Override' : 'Public Reference Feed'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAFBFD] border border-[#E5E9F0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#8392A7] block">
                Last Updated Timestamp
              </span>
              <p className="mt-1 text-xs font-bold text-[#101827] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#5A6A80] shrink-0" />
                <span className="truncate">{updatedTimestampText}</span>
              </p>
              <p className="text-[11px] text-[#5A6A80] mt-0.5">
                Status: {rateMode === 'manual' ? 'Manual' : snapshot ? 'Live / Cached' : 'Unavailable'}
              </p>
            </div>
          </div>

          {/* Currency Pair Comparison Interface */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#4B5565] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#D6B875]" />
                <span>
                  Currency Pair Comparison ({formatDecimalCurrencyDisplay(amount || '1', fromCurrency, true)}{' '}
                  {fromCurrency})
                </span>
              </h4>
              <span className="text-[11px] text-[#8392A7]">
                Click any card to set target currency
              </span>
            </div>

            {!snapshot || !snapshot.rates ? (
              <div className="p-4 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0] text-xs text-[#5A6A80] text-center">
                Live reference rates are currently unavailable for multi-currency comparison.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {comparisonList.map((code) => {
                  const meta = getCurrencyMetadata(code);
                  const baseVal = snapshot.rates[fromCurrency] ?? (snapshot.baseCode === fromCurrency ? 1 : undefined);
                  const targetVal = snapshot.rates[code];
                  const pairRate = computeCrossRate(baseVal, targetVal);
                  const conversion = pairRate
                    ? calculateDecimalConversion(amount || '1', pairRate)
                    : null;
                  const isCurrentTarget = code === toCurrency;

                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onSelectTargetCurrency(code)}
                      className={`text-left p-3.5 rounded-xl border transition-all ${
                        isCurrentTarget
                          ? 'bg-[#101827] text-white border-[#D6B875]'
                          : 'bg-white hover:bg-[#FAFBFD] border-[#E5E9F0] hover:border-[#D6B875]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{meta.flag}</span>
                          <span className="text-xs font-extrabold">{code}</span>
                        </div>
                        <span
                          className={`text-[10px] font-mono ${
                            isCurrentTarget ? 'text-[#D6B875]' : 'text-[#8392A7]'
                          }`}
                        >
                          {pairRate ? `1 = ${formatExchangeRateDisplay(pairRate)}` : 'Unavailable'}
                        </span>
                      </div>
                      <p
                        className={`mt-2 text-sm font-extrabold font-mono truncate ${
                          isCurrentTarget ? 'text-[#D6B875]' : 'text-[#101827]'
                        }`}
                      >
                        {conversion?.valid
                          ? `${formatDecimalCurrencyDisplay(conversion.convertedAmount, code)} ${code}`
                          : 'Unavailable'}
                      </p>
                      <p
                        className={`text-[11px] truncate mt-0.5 ${
                          isCurrentTarget ? 'text-[#CBD5E1]' : 'text-[#5A6A80]'
                        }`}
                      >
                        {meta.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Public Reference Rate Disclaimer */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-900">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed text-[11px]">
              <strong className="font-semibold">Market Reference Disclaimer:</strong> Public
              exchange rates are indicative mid-market reference figures and are not necessarily
              bank TT (Telegraphic Transfer), remittance, card network, or actual commercial
              settlement rates. Use <strong>Manual Custom Rate</strong> mode for exact bank or
              contracted FX quotes.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
