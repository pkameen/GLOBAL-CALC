import { useState, useMemo } from 'react';
import {
  History as HistoryIcon,
  Search,
  Copy,
  Check,
  Trash2,
  Clock,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { formatDateTime } from '../../utils/formatters';
import { FINANCE_CATEGORIES } from './financeConstants';
import type { FinanceCategoryId, FinanceHistoryRecord } from './financeTypes';

interface FinanceHistoryProps {
  records: FinanceHistoryRecord[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const FinanceHistory = ({
  records,
  onDelete,
  onClearAll,
}: FinanceHistoryProps) => {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | FinanceCategoryId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      const matchCat = filterCat === 'all' || r.category === filterCat;
      const matchQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.inputSummary.toLowerCase().includes(q) ||
        r.resultSummary.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [filterCat, records, search]);

  const handleCopy = async (id: string, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement('textarea');
        el.value = text;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <Card
      title="Finance & Tax Calculation History"
      subtitle="Locally saved calculations across all 10 financial modules"
      badge={
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F7FA] border border-[#E5E9F0] text-[10px] font-bold text-[#5A6A80]">
          <HistoryIcon className="w-3 h-3" />
          {records.length}
        </span>
      }
      action={
        records.length > 0 && !confirmClear ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setConfirmClear(true)}
            icon={<Trash2 className="w-3.5 h-3.5 text-rose-500" />}
            className="text-rose-600 hover:bg-rose-50"
          >
            Clear All
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {confirmClear && (
          <div
            role="alertdialog"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="flex items-start gap-2 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>Clear all {records.length} saved finance calculations?</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
              >
                Confirm Clear
              </Button>
            </div>
          </div>
        )}

        {records.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-7 relative">
              <Search className="w-4 h-4 text-[#8392A7] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved finance calculations..."
                className="w-full pl-9 pr-8 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none focus:border-[#D6B875] focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-2 text-[#8392A7] hover:text-[#101827]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="sm:col-span-5">
              <select
                value={filterCat}
                onChange={(e) =>
                  setFilterCat(e.target.value as 'all' | FinanceCategoryId)
                }
                aria-label="Filter by calculator category"
                className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] focus:outline-none focus:border-[#D6B875]"
              >
                <option value="all">All Categories</option>
                {FINANCE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {records.length === 0 ? (
          <div className="py-10 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] flex items-center justify-center text-[#8392A7] mx-auto mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-[#101827]">
              No finance calculations saved yet
            </h4>
            <p className="text-xs text-[#5A6A80] mt-1 max-w-sm mx-auto">
              Use any calculator above and click <strong>Save Calculation</strong> to record results here.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#8392A7]">
            No records match your search or category filter.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-[#FAFBFD] hover:bg-white border border-[#E5E9F0] hover:border-[#D6B875]/60 transition-all space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#101827] text-[#D6B875] shrink-0">
                      {item.categoryLabel}
                    </span>
                    <span className="text-xs font-extrabold text-[#101827] truncate">
                      {item.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.resultSummary)}
                      className="p-1 rounded text-[#8392A7] hover:text-[#101827] transition-colors"
                      title="Copy result"
                      aria-label="Copy result"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="p-1 rounded text-[#8392A7] hover:text-rose-600 transition-colors"
                      title="Delete record"
                      aria-label="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-[#5A6A80] font-mono">
                  {item.inputSummary}
                </p>
                <p className="text-sm font-extrabold text-[#10B981] font-mono">
                  {item.resultSummary}
                </p>
                <div className="pt-1 border-t border-[#E5E9F0]/60 flex justify-between text-[10px] text-[#8392A7]">
                  <span>Currency: {item.currency}</span>
                  <span>{formatDateTime(item.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
