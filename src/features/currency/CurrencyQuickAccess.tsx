import { ArrowRight, Zap } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { QUICK_CONVERSION_PAIRS, getCurrencyMetadata } from './currencyService';
import { computeCrossRate, formatExchangeRateDisplay } from './currencyCalculations';
import type { ExchangeRateSnapshot } from './currencyTypes';

interface CurrencyQuickAccessProps {
  fromCurrency: string;
  toCurrency: string;
  snapshot: ExchangeRateSnapshot | null;
  onSelectPair: (from: string, to: string) => void;
}

export const CurrencyQuickAccess = ({
  fromCurrency,
  toCurrency,
  snapshot,
  onSelectPair,
}: CurrencyQuickAccessProps) => {
  return (
    <Card
      title="Quick Currency Conversions"
      subtitle="Instant one-click corridor selection with live market rates when available"
      badge={
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D6B875]/15 text-[#9A7B38] text-[10px] font-bold uppercase border border-[#D6B875]/30">
          <Zap className="w-3 h-3" />
          Key Corridors
        </span>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {QUICK_CONVERSION_PAIRS.map((pair) => {
          const fromMeta = getCurrencyMetadata(pair.from);
          const toMeta = getCurrencyMetadata(pair.to);
          const isSelected =
            fromCurrency === pair.from && toCurrency === pair.to;

          const fromRate =
            snapshot?.rates[pair.from] ??
            (snapshot?.baseCode === pair.from ? 1 : undefined);
          const toRate =
            snapshot?.rates[pair.to] ??
            (snapshot?.baseCode === pair.to ? 1 : undefined);

          const computedRate =
            snapshot ? computeCrossRate(fromRate, toRate) : null;

          const cardClass = isSelected
            ? 'bg-[#101827] text-white border-[#D6B875] shadow-md'
            : 'bg-[#FAFBFD] hover:bg-white text-[#101827] border-[#E5E9F0] hover:border-[#D6B875] shadow-2xs';

          return (
            <button
              key={pair.label}
              type="button"
              onClick={() => onSelectPair(pair.from, pair.to)}
              className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2 ${cardClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-sm font-extrabold">
                  <span>{fromMeta.flag}</span>
                  <span>{pair.from}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D6B875]" />
                  <span>{toMeta.flag}</span>
                  <span>{pair.to}</span>
                </div>
                {isSelected && (
                  <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#D6B875] text-[#101827]">
                    Active
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between gap-2 pt-1.5 border-t border-black/5">
                <span
                  className={`text-[11px] truncate ${
                    isSelected ? 'text-[#CBD5E1]' : 'text-[#5A6A80]'
                  }`}
                >
                  {pair.subtitle}
                </span>
                <span
                  className={`text-xs font-mono font-bold shrink-0 ${
                    computedRate
                      ? isSelected
                        ? 'text-[#D6B875]'
                        : 'text-[#10B981]'
                      : isSelected
                      ? 'text-[#8392A7]'
                      : 'text-[#8392A7]'
                  }`}
                >
                  {computedRate
                    ? formatExchangeRateDisplay(computedRate)
                    : 'Rate unavailable'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
};
