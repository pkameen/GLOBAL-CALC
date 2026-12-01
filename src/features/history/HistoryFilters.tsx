import { Search, X, RotateCcw, Calendar, ArrowUpDown } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { HISTORY_CATEGORY_LABELS } from './historyService';
import type { HistoryCategory, HistoryQueryFilter } from './historyTypes';

interface HistoryFiltersProps {
  filter: HistoryQueryFilter;
  onChange: (next: HistoryQueryFilter) => void;
  onReset: () => void;
}

export const HistoryFilters = ({
  filter,
  onChange,
  onReset,
}: HistoryFiltersProps) => {
  const categories: { id: 'all' | HistoryCategory; label: string }[] = [
    { id: 'all', label: 'All Categories' },
    { id: 'calculator', label: HISTORY_CATEGORY_LABELS.calculator },
    { id: 'currency', label: HISTORY_CATEGORY_LABELS.currency },
    { id: 'exchange', label: HISTORY_CATEGORY_LABELS.exchange },
    { id: 'trade', label: HISTORY_CATEGORY_LABELS.trade },
    { id: 'costing', label: HISTORY_CATEGORY_LABELS.costing },
    { id: 'converter', label: HISTORY_CATEGORY_LABELS.converter },
    { id: 'finance', label: HISTORY_CATEGORY_LABELS.finance },
  ];

  const hasActiveFilters = Boolean(
    filter.search ||
      (filter.category && filter.category !== 'all') ||
      filter.fromDate ||
      filter.toDate ||
      filter.sortOrder === 'oldest'
  );

  return (
    <Card>
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          {/* Search */}
          <div className="md:col-span-4">
            <label
              htmlFor="hist-search"
              className="block text-[11px] font-semibold text-[#4B5565] mb-1"
            >
              Search Title, Reference or Result
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#8392A7] absolute left-3 top-2.5 pointer-events-none" />
              <input
                id="hist-search"
                type="text"
                value={filter.search || ''}
                onChange={(e) => onChange({ ...filter, search: e.target.value })}
                placeholder="Search records..."
                className="w-full pl-9 pr-8 py-2 bg-[#F5F7FA] focus:bg-white border border-[#E5E9F0] focus:border-[#D6B875] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none"
              />
              {filter.search && (
                <button
                  type="button"
                  onClick={() => onChange({ ...filter, search: '' })}
                  className="absolute right-2.5 top-2 text-[#8392A7] hover:text-[#101827]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="md:col-span-3">
            <label
              htmlFor="hist-cat"
              className="block text-[11px] font-semibold text-[#4B5565] mb-1"
            >
              Calculator Category
            </label>
            <select
              id="hist-cat"
              value={filter.category || 'all'}
              onChange={(e) =>
                onChange({
                  ...filter,
                  category: e.target.value as 'all' | HistoryCategory,
                })
              }
              className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs font-semibold text-[#101827] focus:outline-none focus:border-[#D6B875]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* From Date */}
          <div className="md:col-span-2">
            <label
              htmlFor="hist-from"
              className="block text-[11px] font-semibold text-[#4B5565] mb-1"
            >
              From Date
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-[#8392A7] absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                id="hist-from"
                type="date"
                value={filter.fromDate || ''}
                onChange={(e) => onChange({ ...filter, fromDate: e.target.value })}
                className="w-full pl-8 pr-2 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] focus:outline-none focus:border-[#D6B875]"
              />
            </div>
          </div>

          {/* To Date */}
          <div className="md:col-span-2">
            <label
              htmlFor="hist-to"
              className="block text-[11px] font-semibold text-[#4B5565] mb-1"
            >
              To Date
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-[#8392A7] absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                id="hist-to"
                type="date"
                value={filter.toDate || ''}
                onChange={(e) => onChange({ ...filter, toDate: e.target.value })}
                className="w-full pl-8 pr-2 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] focus:outline-none focus:border-[#D6B875]"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="md:col-span-1 flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...filter,
                  sortOrder: filter.sortOrder === 'oldest' ? 'newest' : 'oldest',
                })
              }
              title={`Sort: ${filter.sortOrder === 'oldest' ? 'Oldest First' : 'Newest First'}`}
              className="w-full px-2.5 py-2 rounded-xl bg-[#101827] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 hover:bg-[#192536] transition-colors"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#D6B875]" />
              <span>{filter.sortOrder === 'oldest' ? 'Old' : 'New'}</span>
            </button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onReset}
              icon={<RotateCcw className="w-3 h-3" />}
            >
              Reset Filters
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};
