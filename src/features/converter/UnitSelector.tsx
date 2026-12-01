import { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronDown, Search, Check, X } from 'lucide-react';
import type { UnitDefinition } from './converterTypes';

interface UnitSelectorProps {
  label: string;
  selectedUnitId: string;
  units: UnitDefinition[];
  onSelectUnit: (unitId: string) => void;
}

export const UnitSelector = ({
  label,
  selectedUnitId,
  units,
  onSelectUnit,
}: UnitSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) || units[0],
    [selectedUnitId, units]
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setQuery('');
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => searchInputRef.current?.focus(), 30);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const filteredUnits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return units;
    return units.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.symbol.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        (u.standard && u.standard.toLowerCase().includes(q))
    );
  }, [query, units]);

  const handleChoose = (id: string) => {
    onSelectUnit(id);
    setIsOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-semibold text-[#4B5565] mb-1.5">
        {label}
      </label>

      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => {
            if (prev) setQuery('');
            return !prev;
          });
        }}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="w-full min-h-[56px] px-3.5 py-2.5 bg-[#F5F7FA] hover:bg-[#EEF2F6] border border-[#E5E9F0] focus:border-[#D6B875] focus:ring-2 focus:ring-[#D6B875]/30 rounded-xl flex items-center justify-between gap-2 text-left transition-all"
      >
        <div className="min-w-0 flex items-center gap-2.5">
          <span className="px-2 py-1 rounded-lg bg-[#101827] text-[#D6B875] text-xs font-extrabold font-mono shrink-0">
            {selectedUnit?.symbol}
          </span>
          <div className="min-w-0">
            <span className="text-sm font-bold text-[#101827] block truncate">
              {selectedUnit?.name}
            </span>
            {selectedUnit?.standard && (
              <span className="text-[10px] font-medium text-[#8392A7] block truncate">
                {selectedUnit.standard}
                {selectedUnit.note ? ` • ${selectedUnit.note}` : ''}
              </span>
            )}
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
          <div className="p-2.5 border-b border-[#F0F3F7] bg-[#FAFBFD]">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#8392A7] absolute left-3 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search unit name or symbol..."
                className="w-full pl-9 pr-8 py-2 bg-white border border-[#E5E9F0] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none focus:border-[#D6B875]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 text-[#8392A7] hover:text-[#101827]"
                  aria-label="Clear unit search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
            {filteredUnits.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#8392A7]">
                No units match "{query}"
              </div>
            ) : (
              filteredUnits.map((u) => {
                const isSelected = u.id === selectedUnit?.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleChoose(u.id)}
                    className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-left transition-colors ${isSelected
                        ? 'bg-[#101827] text-white'
                        : 'hover:bg-[#F5F7FA] text-[#101827]'
                      }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold shrink-0 ${isSelected
                            ? 'bg-[#192536] text-[#D6B875]'
                            : 'bg-[#FAFBFD] border border-[#E5E9F0] text-[#101827]'
                          }`}
                      >
                        {u.symbol}
                      </span>
                      <div className="min-w-0">
                        <span className="text-xs font-bold block truncate">
                          {u.name}
                        </span>
                        {(u.standard || u.note) && (
                          <span
                            className={`text-[10px] block truncate ${isSelected ? 'text-[#CBD5E1]' : 'text-[#8392A7]'
                              }`}
                          >
                            {[u.standard, u.note].filter(Boolean).join(' • ')}
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#D6B875] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
