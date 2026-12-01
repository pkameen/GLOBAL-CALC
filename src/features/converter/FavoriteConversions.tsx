import { Star, ArrowRight, X } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { getCategoryById, getUnitById } from './unitDefinitions';
import type {
  FavoriteConversionItem,
  MeasurementCategoryId,
} from './converterTypes';

interface FavoriteConversionsProps {
  favorites: FavoriteConversionItem[];
  activeCategory: MeasurementCategoryId;
  activeFromId: string;
  activeToId: string;
  onSelectFavorite: (
    category: MeasurementCategoryId,
    fromUnitId: string,
    toUnitId: string
  ) => void;
  onRemoveFavorite: (id: string) => void;
}

export const FavoriteConversions = ({
  favorites,
  activeCategory,
  activeFromId,
  activeToId,
  onSelectFavorite,
  onRemoveFavorite,
}: FavoriteConversionsProps) => {
  return (
    <Card
      title="Favorite Conversions"
      subtitle="Quick access to saved unit pairs"
      badge={<Star className="w-4 h-4 text-[#D6B875] fill-[#D6B875]" />}
    >
      {favorites.length === 0 ? (
        <p className="text-xs text-[#8392A7] py-4 text-center">
          No favorites saved yet. Click the star icon on the conversion card to save a unit pair.
        </p>
      ) : (
        <div className="space-y-2">
          {favorites.map((fav) => {
            const fromUnit = getUnitById(fav.fromUnitId);
            const toUnit = getUnitById(fav.toUnitId);
            const cat = getCategoryById(fav.category);
            if (!fromUnit || !toUnit) return null;

            const isCurrent =
              fav.category === activeCategory &&
              fav.fromUnitId === activeFromId &&
              fav.toUnitId === activeToId;

            return (
              <div
                key={fav.id}
                className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-[#D6B875]/15 border-[#D6B875]'
                    : 'bg-[#FAFBFD] hover:bg-white border-[#E5E9F0] hover:border-[#D6B875]/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    onSelectFavorite(fav.category, fav.fromUnitId, fav.toUnitId)
                  }
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#101827]">
                    <span>{fromUnit.symbol}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#D6B875]" />
                    <span>{toUnit.symbol}</span>
                  </div>
                  <p className="text-[10px] text-[#5A6A80] truncate mt-0.5">
                    {cat.label} • {fromUnit.name} to {toUnit.name}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveFavorite(fav.id)}
                  className="p-1.5 rounded-lg text-[#8392A7] hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                  title="Remove favorite"
                  aria-label={`Remove favorite ${fromUnit.symbol} to ${toUnit.symbol}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
