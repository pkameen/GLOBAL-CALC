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
import { formatTradeAmount } from '../trade/tradeCalculations';
import type { SavedExportCostingRecord } from './exportCostingTypes';

interface ExportCostingHistoryProps {
  records: SavedExportCostingRecord[];
  editingId: string | null;
  onEdit: (record: SavedExportCostingRecord) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const ExportCostingHistory = ({
  records,
  editingId,
  onEdit,
  onDuplicate,
  onDelete,
  onClearAll,
}: ExportCostingHistoryProps) => {
  const [searchRef, setSearchRef] = useState('');
  const [filterCountry, setFilterCountry] = useState('');
  const [filterProduct, setFilterProduct] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const uniqueCountries = useMemo(
    () =>
      Array.from(
        new Set(
          records
            .map((r) => r.summary.destinationCountry.trim())
            .filter(Boolean)
        )
      ).sort(),
    [records]
  );

  const filtered = useMemo(() => {
    const qRef = searchRef.trim().toLowerCase();
    const qProd = filterProduct.trim().toLowerCase();
    const qCountry = filterCountry.trim().toLowerCase();

    return records.filter((rec) => {
      const matchRef =
        !qRef || rec.summary.referenceNumber.toLowerCase().includes(qRef);
      const matchCountry =
        !qCountry ||
        rec.summary.destinationCountry.toLowerCase() === qCountry;
      const matchProduct =
        !qProd || rec.summary.productName.toLowerCase().includes(qProd);
      const matchDate = !filterDate || rec.summary.costingDate === filterDate;
      return matchRef && matchCountry && matchProduct && matchDate;
    });
  }, [filterCountry, filterDate, filterProduct, records, searchRef]);

  return (
    <Card
      title="Saved Export Costing Sheets"
      subtitle="Locally stored costing sheets with reference, destination, product, and date filters"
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
        {confirmClearAll && (
          <div
            role="alertdialog"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>Delete all {records.length} saved export costing sheets?</span>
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

        {/* Filters */}
        {records.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8392A7] absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                placeholder="Search reference #..."
                className="w-full pl-9 pr-8 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none focus:border-[#D6B875] focus:bg-white"
              />
              {searchRef && (
                <button
                  type="button"
                  onClick={() => setSearchRef('')}
                  className="absolute right-2.5 top-2 text-[#8392A7] hover:text-[#101827]"
                  aria-label="Clear reference search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div>
              <select
                value={filterCountry}
                onChange={(e) => setFilterCountry(e.target.value)}
                aria-label="Filter by destination country"
                className="w-full px-3 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] focus:outline-none focus:border-[#D6B875] focus:bg-white"
              >
                <option value="">All Destination Countries</option>
                {uniqueCountries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <input
                type="text"
                value={filterProduct}
                onChange={(e) => setFilterProduct(e.target.value)}
                placeholder="Filter by product..."
                className="w-full px-3 pr-8 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none focus:border-[#D6B875] focus:bg-white"
              />
              {filterProduct && (
                <button
                  type="button"
                  onClick={() => setFilterProduct('')}
                  className="absolute right-2.5 top-2 text-[#8392A7] hover:text-[#101827]"
                  aria-label="Clear product filter"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative flex items-center">
              <Calendar className="w-3.5 h-3.5 text-[#8392A7] absolute left-3 pointer-events-none" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                aria-label="Filter by costing date"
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
              No export costing records saved yet
            </h4>
            <p className="text-xs text-[#5A6A80] mt-1 max-w-sm mx-auto leading-relaxed">
              Complete your consignment and expense details above, then click <strong>Save Costing</strong> to store records locally.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#8392A7]">
            No costing records match your current search or filters.
          </div>
        ) : (
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {filtered.map((rec) => {
              const isEditingRow = rec.id === editingId;
              const isProfit = !rec.summary.netProfitBase.startsWith('-');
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
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#101827] text-[#D6B875]">
                        {rec.summary.invoiceCurrency} / {rec.summary.baseCurrency}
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
                        title="Edit costing sheet"
                        aria-label="Edit costing sheet"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicate(rec.id)}
                        className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-[#E5E9F0]/60 transition-colors"
                        title="Duplicate costing sheet"
                        aria-label="Duplicate costing sheet"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(rec.id)}
                        className="p-1.5 rounded-lg text-[#8392A7] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete costing sheet"
                        aria-label="Delete costing sheet"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isDeleting && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between gap-2 text-xs">
                      <span className="text-rose-900 font-semibold">
                        Delete this saved costing sheet?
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

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-[#8392A7] block">Product</span>
                      <span className="font-semibold text-[#101827] truncate block">
                        {rec.summary.productName || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8392A7] block">
                        Destination
                      </span>
                      <span className="font-semibold text-[#101827] truncate block">
                        {rec.summary.destinationCountry || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#8392A7] block">
                        Export Cost ({rec.summary.baseCurrency})
                      </span>
                      <span className="font-mono font-bold text-[#101827]">
                        {formatTradeAmount(
                          rec.summary.totalExportCostBase,
                          rec.summary.baseCurrency
                        )}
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
                        {formatTradeAmount(
                          rec.summary.netProfitBase,
                          rec.summary.baseCurrency
                        )}{' '}
                        {rec.summary.baseCurrency}
                      </span>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-[#E5E9F0]/60 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#8392A7]">
                    <span>
                      Date: {rec.summary.costingDate || '—'} • Invoice:{' '}
                      {formatTradeAmount(
                        rec.summary.totalSellingValueInvoice,
                        rec.summary.invoiceCurrency
                      )}{' '}
                      {rec.summary.invoiceCurrency}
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
