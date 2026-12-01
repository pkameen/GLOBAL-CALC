import { useState, useEffect } from 'react';
import {
  History as HistoryIcon,
  Trash2,
  ArrowUpRight,
  Copy,
  Check,
  Clock,
  AlertTriangle,
  X,
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import type { CalculationRecord } from '../../types';
import type { CalculatorCurrencySnapshotPayload } from './CalculatorCurrencyPanel';
import { formatDateTime } from '../../utils/formatters';

interface CalculatorHistoryProps {
  isOpen: boolean;
  history: CalculationRecord[];
  onClose: () => void;
  onReuseResult: (result: string) => void;
  onDeleteRecord: (id: string) => void;
  onClearHistory: () => void;
}

export const CalculatorHistory = ({
  isOpen,
  history,
  onClose,
  onReuseResult,
  onDeleteRecord,
  onClearHistory,
}: CalculatorHistoryProps) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

      useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
          if (e.key === 'Escape') {
            onClose();
          }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
      }, [isOpen, onClose]);

      if (!isOpen) return null;

          const handleCopy= async (id: string, text: string) => {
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
    setTimeout(() => setCopiedId(null), 1800);
  } catch {
    // Ignore clipboard permission errors
  }
};

const handleConfirmClear = () => {
  onClearHistory();
  setConfirmClear(false);
};

return (
  <div
    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#101827]/60 backdrop-blur-xs p-0 sm:p-4 animate-backdrop-in"
    onClick={onClose}
    role="dialog"
    aria-modal="true"
    aria-label="Calculator History"
  >
        <div
          className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E5E9F0] shadow-2xl overflow-hidden flex flex-col max-h-[82vh] pb-[env(safe-area-inset-bottom,0px)] sm:pb-0 animate-modal-in"
          onClick={(e) => e.stopPropagation()}
        >
              {/* Modal Header */}
              <div className="px-4 py-3.5 border-b border-[#F0F3F7] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HistoryIcon className="w-4 h-4 text-[#D6B875]" />
                  <h3 className="text-sm font-bold text-[#101827]">
                    Calculator History ({history.length})
                  </h3>
                </div>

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
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-[#F5F7FA]"
                    aria-label="Close history"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

                  {/* Clear All Confirmation */}
                  {confirmClear && history.length > 0 && (
          <div
            role="alertdialog"
            aria-label="Confirm clear calculation history"
            className="m-3 p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2"
          >
            <div className="flex items-start gap-2 text-xs text-rose-900">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="font-semibold">
                Clear all {history.length} saved calculator{' '}
                {history.length === 1 ? 'record' : 'records'}?
              </p>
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

                  {/* History List */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {history.length === 0 ? (
            <div className="py-10 text-center px-4">
              <Clock className="w-7 h-7 text-[#CBD5E1] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#101827]">No calculations yet</p>
              <p className="text-xs text-[#5A6A80] mt-0.5">
                Completed calculations appear here for quick reuse.
              </p>
            </div>
                  ) : (
                      history.map((item) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-[#FAFBFD] hover:bg-[#F5F7FA] border border-[#E5E9F0] hover:border-[#D6B875]/60 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                              <span className="text-xs text-[#5A6A80] font-mono break-all">
                                {item.input} =
                              </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopy(item.id, item.result)}
                                className="p-1.5 rounded-lg text-[#5A6A80] hover:text-[#101827] hover:bg-white transition-colors"
                                title="Copy result"
                                aria-label={`Copy result ${item.result}`}
                              >
                                {copiedId === item.id ? (
                                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onReuseResult(item.result);
                                  onClose();
                                }}
                                className="p-1.5 rounded-lg text-[#B69854] hover:bg-white transition-colors"
                                title="Reuse result"
                                aria-label={`Reuse result ${item.result}`}
                              >
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteRecord(item.id)}
                                className="p-1.5 rounded-lg text-[#8392A7] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Delete record"
                                aria-label={`Delete record ${item.input}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onReuseResult(item.result);
                          onClose();
                        }}
                        className="text-lg font-extrabold font-mono text-[#101827] hover:text-[#B69854] text-left break-all transition-colors"
                        title="Click to insert into calculator"
                      >
                        {item.result}
                      </button>
                      <span className="text-[10px] text-[#8392A7] shrink-0">
                        {formatDateTime(item.timestamp)}
                      </span>
                    </div>

                    {Boolean(item.details?.currencyConversion) && (() => {
                      const fx = item.details?.currencyConversion as CalculatorCurrencySnapshotPayload;
                      return (
                        <div className="mt-2 pt-1.5 border-t border-[#E5E9F0] flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                          <span className="px-1.5 py-0.5 rounded bg-[#101827] text-[#D6B875] font-bold">
                            {fx.baseCurrency} ({fx.rateMode})
                          </span>
                          {fx.conversions.slice(0, 4).map((c) => (
                            <span
                              key={c.targetCurrency}
                              className="px-1.5 py-0.5 rounded bg-white border border-[#E5E9F0] text-[#101827]"
                              title={`Rate: 1 ${fx.baseCurrency} = ${c.rateUsed} ${c.targetCurrency}`}
                            >
                              {c.targetCurrency} {c.formattedAmount}
                            </span>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                ))
          )}
              </div>
      </div>
        </div>
      );
};
