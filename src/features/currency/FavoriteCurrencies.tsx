import { useState } from 'react';
import { Star, Plus, X, ArrowRight } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { getCurrencyMetadata } from './currencyService';
import type { CurrencyMetadata, FavoriteCurrencyPair } from './currencyTypes';

interface FavoriteCurrenciesProps {
  fromCurrency: string;
  toCurrency: string;
  currencies: CurrencyMetadata[];
  favoriteCodes: string[];
  favoritePairs: FavoriteCurrencyPair[];
  onToggleFavoriteCurrency: (code: string) => void;
  onSelectCurrencyAsTarget: (code: string) => void;
  onSelectPair: (from: string, to: string) => void;
  onAddCurrentPair: () => void;
  onRemovePair: (id: string) => void;
}

export const FavoriteCurrencies = ({
  fromCurrency,
  toCurrency,
  currencies,
  favoriteCodes,
  favoritePairs,
  onToggleFavoriteCurrency,
  onSelectCurrencyAsTarget,
  onSelectPair,
  onAddCurrentPair,
  onRemovePair,
}: FavoriteCurrenciesProps) => {
  const [selectedToAdd, setSelectedToAdd] = useState<string>('');

  const currentPairExists = favoritePairs.some(
    (p) => p.from === fromCurrency && p.to === toCurrency
  );

  const nonFavoriteOptions = currencies.filter(
    (c) => !favoriteCodes.includes(c.code)
  );

  const handleAddCurrency = (code: string) => {
    if (!code) return;
    onToggleFavoriteCurrency(code);
    setSelectedToAdd('');
  };

  return (
    <Card
      title="Favorite Currencies & Pairs"
      subtitle="Saved locally for quick selection"
      badge={
        <Star className="w-4 h-4 text-[#D6B875] fill-[#D6B875]" />
      }
    >
      <div className="space-y-5">
        {/* Favorite Currencies Chips */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#4B5565] uppercase tracking-wider">
              Favorite Currencies ({favoriteCodes.length})
            </span>

            {nonFavoriteOptions.length > 0 && (
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Add currency to favorites"
                  value={selectedToAdd}
                  onChange={(e) => handleAddCurrency(e.target.value)}
                  className="px-2.5 py-1.5 bg-[#F5F7FA] border border-[#E5E9F0] rounded-lg text-xs font-medium text-[#101827] focus:outline-none focus:border-[#D6B875] max-w-[180px]"
                >
                  <option value="">+ Add currency...</option>
                  {nonFavoriteOptions.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {favoriteCodes.length === 0 ? (
            <p className="text-xs text-[#8392A7] py-2">
              No favorite currencies saved yet. Star any currency in the selector or add one above.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {favoriteCodes.map((code) => {
                const meta = getCurrencyMetadata(code);
                const isActive = code === fromCurrency || code === toCurrency;
                const chipClass = isActive
                  ? 'bg-[#101827] text-white border-[#101827]'
                  : 'bg-[#FAFBFD] hover:bg-[#F5F7FA] text-[#101827] border-[#E5E9F0] hover:border-[#D6B875]';

                return (
                  <div
                    key={code}
                    className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl border text-xs font-semibold transition-all ${chipClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCurrencyAsTarget(code)}
                      className="inline-flex items-center gap-1.5"
                      title={`Set ${code} as target currency`}
                    >
                      <span>{meta.flag}</span>
                      <span>{code}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavoriteCurrency(code)}
                      className="p-0.5 rounded hover:bg-black/15 text-[#8392A7] hover:text-rose-400 transition-colors"
                      aria-label={`Remove ${code} from favorites`}
                      title={`Remove ${code}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Favorite Currency Pairs */}
        <div className="pt-4 border-t border-[#F0F3F7] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#4B5565] uppercase tracking-wider">
              Saved Currency Pairs ({favoritePairs.length})
            </span>

            {!currentPairExists && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={onAddCurrentPair}
                icon={<Plus className="w-3 h-3 text-[#D6B875]" />}
              >
                Save {fromCurrency} → {toCurrency}
              </Button>
            )}
          </div>

          {favoritePairs.length === 0 ? (
            <p className="text-xs text-[#8392A7] py-2">
              No favorite pairs saved. Save your active pair above for instant access.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {favoritePairs.map((pair) => {
                const fromMeta = getCurrencyMetadata(pair.from);
                const toMeta = getCurrencyMetadata(pair.to);
                const isCurrent =
                  pair.from === fromCurrency && pair.to === toCurrency;

                const pairClass = isCurrent
                  ? 'bg-[#D6B875]/20 border-[#D6B875] text-[#101827]'
                  : 'bg-[#FAFBFD] hover:bg-white border-[#E5E9F0] hover:border-[#D6B875] text-[#101827]';

                return (
                  <div
                    key={pair.id}
                    className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${pairClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPair(pair.from, pair.to)}
                      className="inline-flex items-center gap-1.5"
                      title={`Switch converter to ${pair.from} → ${pair.to}`}
                    >
                      <span>{fromMeta.flag}</span>
                      <span>{pair.from}</span>
                      <ArrowRight className="w-3 h-3 text-[#D6B875]" />
                      <span>{toMeta.flag}</span>
                      <span>{pair.to}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemovePair(pair.id)}
                      className="p-0.5 rounded hover:bg-black/10 text-[#8392A7] hover:text-rose-600 transition-colors"
                      aria-label={`Remove pair ${pair.from} to ${pair.to}`}
                      title="Remove favorite pair"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
