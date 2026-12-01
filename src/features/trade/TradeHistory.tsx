import { useState, useMemo } from 'react';
import {
  Search,
  Edit3,
  Copy,
  Trash2,
  Clock,
  AlertTriangle,
  X,
  Calendar,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { formatDateTime } from '../../utils/formatters';
import { formatTradeAmount } from './tradeCalculations';
import type { SavedTradeRecord, TradeType } from './tradeTypes';

interface TradeHistoryProps {
  records: SavedTradeRecord[];
  editingId: string | null;
  onEdit: (record: SavedTradeRecord) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const TradeHistory = ({
  records,
  editingId,
  onEdit,
  onDuplicate,
  onDelete,
  onClearAll,
}: TradeHistoryProps) => {
  const [searchRef, setSearchRef] = useState('');
  const [filterType, setFilterType] = useState<'all' | TradeType>('all');
  const [filterDate, setFilterDate] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filtered = useMemo(() => {
    const q = searchRef.trim().toLowerCase();
    return records.filter((rec) => {
      const matchesType = filterType === 'all' || rec.tradeType === filterType;
      const matchesDate =
        !filterDate || rec.summary.transactionDate === filterDate;
      const matchesSearch =
        !q ||
        rec.summary.referenceNumber.toLowerCase().includes(q) ||
        rec.summary.productName.toLowerCase().includes(q) ||
        rec.summary.country.toLowerCase().includes(q) ||
        rec.input.info.partyName.toLowerCase().includes(q);
      return matchesType && matchesDate && matchesSearch;
    });
  }, [filterDate, filterType, records, searchRef]);

  return (
    <Card
      title="Saved Trade Calculations"
      subtitle="Locally stored export & import transactions ready for editing or reporting"
      badge={
        <span className="px-2 py-0.5 rounded-full bg-[#F5F7FA] border border-[#E5E9F0] text-[10px] font-bold text-[#5A6A80]">
          {records.length}
        </span>
      }
      action={
        records.length > 0 && !confirmClearAll ? (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setConfirmClearAll(true)}
            icon={<Trash2 className="w-3.5 h-3.5 text-rose-500" />}
            className="text-rose-600 hover:bg-rose-50"
          >
            Clear All
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-4">
        {/* Clear All Confirmation */}
        {confirmClearAll && (
          <div
            role="alertdialog"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>Delete all {records.length} saved trade calculations?</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setConfirmClearAll(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={() => {
                  onClearAll();
                  setConfirmClearAll(false);
                }}
              >
                Confirm Clear
              </Button>
            </div>
          </div>
        )}

        {/* Filters Row */}
        {records.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-[#8392A7] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                placeholder="Search by ref #, product, party..."
                className="w-full pl-9 pr-8 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none focus:border-[#D6B875] focus:bg-white"
              />
              {searchRef && (
                <button
                  type="button"
                  onClick={() => setSearchRef('')}
                  className="absolute right-2.5 top-2 text-[#8392A7] hover:text-[#101827]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="sm:col-span-4 flex rounded-xl bg-[#F5F7FA] p-1 border border-[#E5E9F0]">
              {(['all', 'export', 'import'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterType(t)}
                  className={`flex-1 py-1 rounded-lg text-[11px] font-bold capitalize transition-colors ${
                    filterType === t
                      ? 'bg-[#101827] text-white'
                      : 'text-[#5A6A80] hover:text-[#101827]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="sm:col-span-3 relative flex items-center">
              <Calendar className="w-3.5 h-3.5 text-[#8392A7] absolute left-3 pointer-events-none" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                aria-label="Filter by transaction date"
                className="w-full pl-8 pr-7 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] focus:outline-none focus:border-[#D6B875] focus:bg-white"
              />
              {filterDate && (
                <button
                  type="button"
                  onClick={() => setFilterDate('')}
                  className="absolute right-2 text-[#8392A7] hover:text-[#101827]"
                  aria-label="Clear date filter"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* List or Empty State */}
        {records.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] flex items-center justify-center text-[#8392A7] mx-auto mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-[#101827]">
              No saved trade calculations yet
            </h4>
            <p className="text-xs text-[#5A6A80] mt-1 max-w-sm mx-auto leading-relaxed">
              Enter your export or import figures above and click <strong>Save Trade</strong> to build your transaction ledger.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#8392A7]">
            No trade records match your current search or filters.
          </div>
        ) : (
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {filtered.map((rec) => {
              const isEditingRow = rec.id === editingId;
              const isProfit = !rec.summary.netProfitTxn.startsWith('-');
              const isDeleting = deleteConfirmId === rec.id;

              return (
                <div
                  key={rec.id}
                  className={`p-4 rounded-xl border transition-all space-y-2.5 ${
                    isEditingRow
                      ? 'bg-[#D6B875]/10 border-[#D6B875]'
                      : 'bg-[#FAFBFD] hover:bg-white border-[#E5E9F0] hover:border-[#D6B875]/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          rec.tradeType === 'export'
                            ? 'bg-[#101827] text-[#D6B875]'
                            : 'bg-[#192536] text-[#10B981]'
                        }`}
                      >
                        {rec.tradeType}
                      </span>
                      <span className="text-xs font-extrabold font-mono text-[#101827]">
                        {rec.summary.referenceNumber || 'No Ref #'}
                      </span>
                      {isEditingRow && (
                        <span className="text-[10px] font-bold text-[#B69854]">
                          (Currently Editing)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(rec)}
                        className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-[#E5E9F0]/60 transition-colors"
                        title="Edit calculation"
                        aria-label="Edit trade calculation"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(rec.id)}
                        className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-[#E5E9F0]/60 transition-colors"
                        title="Duplicate calculation"
                        aria-label="Duplicate trade calculation"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(rec.id)}
                        className="p-1.5 rounded-lg text-[#8392A7] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete calculation"
                        aria-label="Delete trade calculation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isDeleting && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between gap-2 text-xs">
                      <span className="text-rose-900 font-semibold">
                        Delete this saved record?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => setDeleteConfirmId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="xs"
                          onClick={() => {
                            onDelete(rec.id);
                            setDeleteConfirmId(null);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-[#8392A7] block">Product</span>
                      <span className="font-semibold text-[#101827] truncate block">
                        {rec.summary.productName || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8392A7] block">
                        Total Cost ({rec.summary.currency})
                      </span>
                      <span className="font-mono font-bold text-[#101827]">
                        {formatTradeAmount(rec.summary.totalCostTxn, rec.summary.currency)}
                      </span>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-[10px] text-[#8392A7] block">
                        Net Profit ({rec.summary.profitMarginPercent}%)
                      </span>
                      <span
                        className={`font-mono font-extrabold ${
                          isProfit ? 'text-[#10B981]' : 'text-rose-600'
                        }`}
                      >
                        {isProfit ? '+' : ''}
                        {formatTradeAmount(rec.summary.netProfitTxn, rec.summary.currency)}{' '}
                        {rec.summary.currency}
                      </span>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-[#E5E9F0]/60 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#8392A7]">
                    <span>
                      Txn Date: {rec.summary.transactionDate || '—'} •{' '}
                      {rec.summary.country || 'Country N/A'}
                    </span>
                    <span>Saved: {formatDateTime(rec.updatedAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
};
