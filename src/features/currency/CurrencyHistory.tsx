import { useState, useMemo } from 'react';
import {
  History as HistoryIcon,
  Search,
  Trash2,
  RotateCcw,
  Clock,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import {
  formatDecimalCurrencyDisplay,
  formatExchangeRateDisplay,
} from './currencyCalculations';
import { formatDateTime } from '../../utils/formatters';
import type { CurrencyConversionHistoryItem } from './currencyTypes';

interface CurrencyHistoryProps {
  history: CurrencyConversionHistoryItem[];
  onReuseConversion: (item: CurrencyConversionHistoryItem) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
}

export const CurrencyHistory = ({
  history,
  onReuseConversion,
  onDeleteEntry,
  onClearAll,
}: CurrencyHistoryProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [isMobileCollapsed, setIsMobileCollapsed] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.fromCurrency.toLowerCase().includes(q) ||
        item.toCurrency.toLowerCase().includes(q) ||
        item.amount.toLowerCase().includes(q) ||
        item.convertedAmount.toLowerCase().includes(q) ||
        item.rateMode.toLowerCase().includes(q)
    );
  }, [history, searchQuery]);

  const handleConfirmClear = () => {
    onClearAll();
    setConfirmClear(false);
  };

  return (
    <Card
      title="Conversion History"
      subtitle="Stored locally with rate mode audit"
      badge={
        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F7FA] text-[#5A6A80] border border-[#E5E9F0]">
          <HistoryIcon className="w-3 h-3" />
          {history.length}
        </span>
      }
      action={
        <div className="flex items-center gap-1.5">
          {history.length > 0 && !confirmClear && (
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
          )}
          <button
            type="button"
            onClick={() => setIsMobileCollapsed((prev) => !prev)}
            className="md:hidden p-1.5 rounded-lg border border-[#E5E9F0] text-[#5A6A80] hover:text-[#101827]"
            aria-label={isMobileCollapsed ? 'Expand conversion history' : 'Collapse conversion history'}
          >
            {isMobileCollapsed ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>
        </div>
      }
      className="h-full flex flex-col"
    >
      <div className={isMobileCollapsed ? 'hidden md:block space-y-4' : 'space-y-4'}>
        {/* Clear Confirmation */}
        {confirmClear && history.length > 0 && (
          <div
            role="alertdialog"
            aria-label="Confirm clear conversion history"
            className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5"
          >
            <div className="flex items-start gap-2 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Clear all conversion history?</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  This removes all {history.length} saved currency conversion records.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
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
                onClick={handleConfirmClear}
              >
                Confirm Clear
              </Button>
            </div>
          </div>
        )}

        {/* Search Input */}
        {history.length > 0 && (
          <div className="relative">
            <Search className="w-4 h-4 text-[#8392A7] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search currency, amount, or mode..."
              className="w-full pl-9 pr-8 py-2 bg-[#F5F7FA] border border-[#E5E9F0] rounded-xl text-xs text-[#101827] placeholder-[#8392A7] focus:outline-none focus:border-[#D6B875] focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-[#8392A7] hover:text-[#101827]"
                aria-label="Clear history search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* History Items */}
        <div className="max-h-[480px] overflow-y-auto space-y-2.5 pr-1 -mr-1">
          {history.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] flex items-center justify-center text-[#8392A7] mx-auto mb-3">
                <Clock className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-bold text-[#101827]">
                No saved conversions yet
              </h4>
              <p className="text-xs text-[#5A6A80] mt-1 max-w-xs mx-auto leading-relaxed">
                Click <strong>Save History</strong> on any conversion to record the exact rate, mode, and converted amount.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#8392A7]">
              No conversion records match "{searchQuery}".
            </div>
          ) : (
            filtered.map((item) => {
              const isManual = item.rateMode === 'manual';
              const badgeClass = isManual
                ? 'bg-[#D6B875]/20 text-[#9A7B38] border-[#D6B875]/40'
                : 'bg-emerald-50 text-[#059669] border-emerald-200';

              return (
                <div
                  key={item.id}
                  className="group p-3.5 rounded-xl bg-[#FAFBFD] hover:bg-[#F5F7FA] border border-[#E5E9F0] hover:border-[#D6B875]/60 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${badgeClass}`}
                    >
                      {isManual ? 'Manual Rate' : 'Automatic Live'}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onReuseConversion(item)}
                        className="p-1 rounded text-[#B69854] hover:text-[#101827] hover:bg-[#D6B875]/20 transition-colors"
                        title="Reuse this conversion"
                        aria-label="Reuse conversion"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(item.id)}
                        className="p-1 rounded text-[#8392A7] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete entry"
                        aria-label="Delete conversion record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onReuseConversion(item)}
                    className="w-full text-left block"
                  >
                    <p className="text-xs font-mono text-[#5A6A80]">
                      {formatDecimalCurrencyDisplay(item.amount, item.fromCurrency, true)}{' '}
                      {item.fromCurrency} →
                    </p>
                    <p className="text-base font-extrabold font-mono text-[#101827] mt-0.5 break-all">
                      {formatDecimalCurrencyDisplay(item.convertedAmount, item.toCurrency, true)}{' '}
                      {item.toCurrency}
                    </p>
                  </button>

                  <div className="pt-1.5 border-t border-[#E5E9F0]/70 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#8392A7]">
                    <span className="font-mono">
                      1 {item.fromCurrency} = {formatExchangeRateDisplay(item.rate)} {item.toCurrency}
                    </span>
                    <span>{formatDateTime(item.timestamp)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </Card>
  );
};
