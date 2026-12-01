import { ArrowRight, Sparkles } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { getCurrencyMetadata } from '../currency/currencyService';
import {
  computeCrossRate,
  formatExchangeRateDisplay,
} from '../currency/currencyCalculations';
import type { ExchangeRateSnapshot } from '../currency/currencyTypes';

interface ImportantPair {
  from: string;
  to: string;
}

const IMPORTANT_PAIRS: ImportantPair[] = [
  { from: 'USD', to: 'INR' },
  { from: 'AED', to: 'INR' },
  { from: 'SAR', to: 'INR' },
  { from: 'QAR', to: 'INR' },
  { from: 'KWD', to: 'INR' },
  { from: 'OMR', to: 'INR' },
  { from: 'EUR', to: 'INR' },
  { from: 'GBP', to: 'INR' },
  { from: 'INR', to: 'USD' },
  { from: 'USD', to: 'AED' },
];

interface CurrencyPairCardsProps {
  snapshot: ExchangeRateSnapshot | null;
  isLoading: boolean;
  onSelectPair: (from: string, to: string) => void;
}

export const CurrencyPairCards = ({
  snapshot,
  isLoading,
  onSelectPair,
}: CurrencyPairCardsProps) => {
  return (
    <Card
      title="Important Currency Pairs"
      subtitle="Key international and remittance corridors computed with Decimal.js from live API data"
      badge={
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D6B875]/15 text-[#9A7B38] border border-[#D6B875]/30 text-[10px] font-bold uppercase">
          <Sparkles className="w-3 h-3" />
          10 Key Corridors
        </span>
      }
    >
      {isLoading && !snapshot ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 animate-pulse">
          {IMPORTANT_PAIRS.map((p) => (
            <div
              key={`${p.from}_${p.to}`}
              className="h-24 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {IMPORTANT_PAIRS.map((pair) => {
            const fromMeta = getCurrencyMetadata(pair.from);
            const toMeta = getCurrencyMetadata(pair.to);

            const fromRate =
              snapshot?.rates[pair.from] ??
              (snapshot?.baseCode === pair.from ? 1 : undefined);
            const toRate =
              snapshot?.rates[pair.to] ??
              (snapshot?.baseCode === pair.to ? 1 : undefined);

            const computedRate = snapshot
              ? computeCrossRate(fromRate, toRate)
              : null;

            return (
              <button
                key={`${pair.from}_${pair.to}`}
                type="button"
                onClick={() => onSelectPair(pair.from, pair.to)}
                className="group text-left p-3.5 rounded-xl bg-[#FAFBFD] hover:bg-white border border-[#E5E9F0] hover:border-[#D6B875] shadow-2xs hover:shadow-fintech transition-all flex flex-col justify-between gap-2.5"
                title={`Compare ${pair.from} to ${pair.to}`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#101827]">
                    <span>{fromMeta.flag}</span>
                    <span>{pair.from}</span>
                    <ArrowRight className="w-3 h-3 text-[#D6B875] group-hover:translate-x-0.5 transition-transform" />
                    <span>{toMeta.flag}</span>
                    <span>{pair.to}</span>
                  </div>
                </div>

                <div>
                  <p className="text-base font-extrabold font-mono text-[#101827] tracking-tight">
                    {computedRate
                      ? formatExchangeRateDisplay(computedRate)
                      : 'Unavailable'}
                  </p>
                  <p className="text-[10px] text-[#5A6A80] mt-0.5 truncate">
                    {computedRate
                      ? `1 ${pair.from} = ${formatExchangeRateDisplay(computedRate)} ${pair.to}`
                      : 'Live rate unavailable'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
};
