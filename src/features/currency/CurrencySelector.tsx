import { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronDown, Search, Star, X, Check } from 'lucide-react';
import type { CurrencyMetadata } from './currencyTypes';

interface CurrencySelectorProps {
  label: string;
  selectedCode: string;
  currencies: CurrencyMetadata[];
  favoriteCodes: string[];
  onSelect: (code: string) => void;
  onToggleFavorite: (code: string) => void;
  disabled?: boolean;
}

export const CurrencySelector = ({
  label,
  selectedCode,
  currencies,
  favoriteCodes,
  onSelect,
  onToggleFavorite,
  disabled = false,
}: CurrencySelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCurrency = useMemo(
    () =>
      currencies.find((c) => c.code === selectedCode) || {
        code: selectedCode,
        name: selectedCode,
        country: 'International',
        flag: '🌐',
      },
    [currencies, selectedCode]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 30);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return currencies;
    return currencies.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [currencies, query]);

  const favoriteSet = useMemo(() => new Set(favoriteCodes), [favoriteCodes]);

  const favoriteMatches = useMemo(
    () => filtered.filter((c) => favoriteSet.has(c.code)),
    [filtered, favoriteSet]
  );

  const priorityMatches = useMemo(
    () => filtered.filter((c) => c.isPriority && !favoriteSet.has(c.code)),
    [filtered, favoriteSet]
  );

  const otherMatches = useMemo(
    () => filtered.filter((c) => !c.isPriority && !favoriteSet.has(c.code)),
    [filtered, favoriteSet]
  );

  const handleChoose = (code: string) => {
    onSelect(code);
    setIsOpen(false);
    setQuery('');
  };

  const renderRow = (c: CurrencyMetadata) => {
    const isSelected = c.code === selectedCode;
    const isFav = favoriteSet.has(c.code);

    const rowClass = isSelected
      ? 'bg-[#101827] text-white'
      : 'hover:bg-[#F5F7FA] text-[#101827]';

    const subTextClass = isSelected ? 'text-[#CBD5E1]' : 'text-[#5A6A80]';

    return (
      <div
        key={c.code}
        className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl transition-colors ${rowClass}`}
      >
        <button
          type="button"
          onClick={() => handleChoose(c.code)}
          className="flex items-center gap-3 flex-1 min-w-0 text-left min-h-[36px]"
        >
          <span className="text-xl leading-none shrink-0" aria-hidden="true">
            {c.flag}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight">{c.code}</span>
              <span className={`text-xs truncate ${subTextClass}`}>• {c.name}</span>
            </div>
            <p className={`text-[11px] truncate ${subTextClass}`}>{c.country}</p>
          </div>
          {isSelected && <Check className="w-4 h-4 text-[#D6B875] shrink-0" />}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(c.code);
          }}
          className="p-1.5 rounded-lg hover:bg-black/10 transition-colors shrink-0"
          title={isFav ? `Remove ${c.code} from favorites` : `Add ${c.code} to favorites`}
          aria-label={isFav ? `Remove ${c.code} from favorites` : `Add ${c.code} to favorites`}
        >
          <Star
            className={
              isFav
                ? 'w-4 h-4 text-[#D6B875] fill-[#D6B875]'
                : isSelected
                  ? 'w-4 h-4 text-[#8392A7]'
                  : 'w-4 h-4 text-[#CBD5E1] hover:text-[#D6B875]'
            }
          />
        </button>
      </div>
    );
  };

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-semibold text-[#4B5565] mb-1.5">
        {label}
      </label>

      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setIsOpen((prev) => {
            if (prev) setQuery('');
            return !prev;
          });
        }}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="w-full min-h-[56px] px-3.5 py-2.5 bg-[#F5F7FA] hover:bg-[#EEF2F6] border border-[#E5E9F0] focus:border-[#D6B875] focus:ring-2 focus:ring-[#D6B875]/30 rounded-xl flex items-center justify-between gap-2.5 text-left transition-all disabled:opacity-60"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl leading-none shrink-0" aria-hidden="true">
            {selectedCurrency.flag}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-extrabold text-[#101827]">
                {selectedCurrency.code}
              </span>
              <span className="text-xs font-medium text-[#4B5565] truncate">
                {selectedCurrency.name}
              </span>
            </div>
            <p className="text-[11px] text-[#8392A7] truncate">
              {selectedCurrency.country}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#5A6A80] shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''
            }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 mt-2 z-50 bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech-hover overflow-hidden w-full max-w-[calc(100vw-2rem)]"
        >
          {/* Search Bar */}
          <div className="p-2.5 border-b border-[#F0F3F7] bg-[#FAFBFD]">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#8392A7] absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search code, currency or country..."
                className="w-full pl-9 pr-8 py-2 bg-white border border-[#E5E9F0] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none focus:border-[#D6B875]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 text-[#8392A7] hover:text-[#101827]"
                  aria-label="Clear currency search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Currency List */}
          <div className="max-h-72 overflow-y-auto p-1.5 space-y-2">
            {filtered.length === 0 ? (
              <div className="py-8 px-4 text-center text-xs text-[#8392A7]">
                No currencies match "{query}"
              </div>
            ) : (
              <>
                {favoriteMatches.length > 0 && (
                  <div>
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#B69854]">
                      Favorites
                    </div>
                    <div className="space-y-0.5">{favoriteMatches.map(renderRow)}</div>
                  </div>
                )}

                {priorityMatches.length > 0 && (
                  <div>
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8392A7]">
                      Commonly Used Currencies
                    </div>
                    <div className="space-y-0.5">{priorityMatches.map(renderRow)}</div>
                  </div>
                )}

                {otherMatches.length > 0 && (
                  <div>
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8392A7]">
                      All World Currencies ({otherMatches.length})
                    </div>
                    <div className="space-y-0.5">{otherMatches.map(renderRow)}</div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
